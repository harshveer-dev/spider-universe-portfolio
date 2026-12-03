import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { Scene3DErrorBoundary } from '../components/SceneErrorBoundary';
import { loadGLTFWithFallback } from '../utils/assetLoader';
import { createParticleGpuRig } from './particleGpuRig';
import { sampleSurfacePoints } from './particleSampler';
import { useStore } from '../state/useStore';
import renderVertShader from './shaders/particleRenderVert.glsl?raw';
import renderFragShader from './shaders/particleRenderFrag.glsl?raw';

export interface ParticleModelProps {
  source?: 'torusknot' | 'glb';
  glbUrl?: string;
  count?: number;
  radius?: number;
  strength?: number;
  returnSpeed?: number;
  colorA?: string;
  colorB?: string;
  scale?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
}

function GlbSourceLoader({
  url,
  onReady,
}: {
  url: string;
  onReady: (scene: THREE.Object3D | null) => void;
}) {
  useEffect(() => {
    let mounted = true;
    loadGLTFWithFallback(url).then((scene) => {
      if (mounted) {
        onReady(scene);
      }
    });
    return () => {
      mounted = false;
    };
  }, [url, onReady]);

  return null;
}

function ParticleCloudCore({
  sourceObject,
  count,
  radius,
  strength,
  returnSpeed,
  colorA,
  colorB,
  scale,
  position,
  rotation,
}: {
  sourceObject: THREE.BufferGeometry | THREE.Object3D;
  count: number;
  radius: number;
  strength: number;
  returnSpeed: number;
  colorA: string;
  colorB: string;
  scale: number;
  position: [number, number, number];
  rotation: [number, number, number];
}) {
  const { gl } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const embersRef = useRef<THREE.Points>(null);

  const cursorLocalRef = useRef(new THREE.Vector3());
  const cursorActiveRef = useRef(0);
  const targetCursorActiveRef = useRef(0);

  const sampled = useMemo(
    () => sampleSurfacePoints(sourceObject, count, 2.7),
    [sourceObject, count]
  );

  // Build GPUComputationRenderer ping-pong FBOs (with static DataTexture fallback)
  const { simRig, fallbackHomeTex } = useMemo(
    () => createParticleGpuRig(gl, sampled, radius, strength, returnSpeed),
    [gl, sampled]
  );

  // Point geometry + render shader material
  const { pointsGeo, renderMat } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const dummyPositions = new Float32Array(sampled.count * 3);
    for (let i = 0; i < sampled.count; i++) {
      dummyPositions[i * 3] = sampled.homeArray[i * 4];
      dummyPositions[i * 3 + 1] = sampled.homeArray[i * 4 + 1];
      dummyPositions[i * 3 + 2] = sampled.homeArray[i * 4 + 2];
    }
    geo.setAttribute('position', new THREE.BufferAttribute(dummyPositions, 3));
    geo.setAttribute('aRefUv', new THREE.BufferAttribute(sampled.refUvs, 2));
    geo.setAttribute('aColorMix', new THREE.BufferAttribute(sampled.colorMix, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: renderVertShader,
      fragmentShader: renderFragShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uPositionTex: { value: fallbackHomeTex },
        uHomeTex: { value: fallbackHomeTex },
        uPointSize: { value: sampled.count > 40000 ? 1.55 : 2.15 },
        uPixelRatio: { value: Math.min(1.75, window.devicePixelRatio || 1) },
        uColorA: { value: new THREE.Color(colorA) },
        uColorB: { value: new THREE.Color(colorB) },
      },
    });

    return { pointsGeo: geo, renderMat: mat };
  }, [sampled, fallbackHomeTex]);

  // Ambient drifting embers surrounding the model
  const embersGeo = useMemo(() => {
    const emberCount = 160;
    const pos = new Float32Array(emberCount * 3);
    for (let i = 0; i < emberCount; i++) {
      const a = i * 2.39996;
      const r = 1.45 + ((i * 19) % 10) * 0.14;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = (((i * 0.37) % 1) - 0.5) * 3.4;
      pos[i * 3 + 2] = Math.sin(a) * r * 0.65;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);

  useEffect(() => {
    renderMat.uniforms.uColorA.value.set(colorA);
    renderMat.uniforms.uColorB.value.set(colorB);
  }, [colorA, colorB, renderMat]);

  useEffect(() => {
    return () => {
      pointsGeo.dispose();
      renderMat.dispose();
      embersGeo.dispose();
      fallbackHomeTex.dispose();
      if (simRig) {
        simRig.gpu.dispose();
      }
    };
  }, [pointsGeo, renderMat, embersGeo, fallbackHomeTex, simRig]);

  const updateCursorFromEvent = (e: ThreeEvent<PointerEvent>) => {
    if (!groupRef.current) return;
    cursorLocalRef.current.copy(e.point);
    groupRef.current.worldToLocal(cursorLocalRef.current);
    cursorLocalRef.current.z = 0.25;
    targetCursorActiveRef.current = 1;
  };

  useFrame(({ clock }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.033);
    const { reducedMotion } = useStore.getState();
    const t = reducedMotion ? 0 : clock.getElapsedTime();

    cursorActiveRef.current = THREE.MathUtils.damp(
      cursorActiveRef.current,
      targetCursorActiveRef.current,
      targetCursorActiveRef.current > 0.5 ? 18 : 7.5,
      dt
    );

    if (groupRef.current && !reducedMotion) {
      groupRef.current.rotation.y = rotation[1] + Math.sin(t * 0.45) * 0.16;
    }

    if (embersRef.current && !reducedMotion) {
      embersRef.current.rotation.y = t * 0.14;
      embersRef.current.position.y = Math.sin(t * 0.8) * 0.12;
    }

    if (simRig) {
      const velU = simRig.velVar.material.uniforms;
      velU.uTime.value = t;
      velU.uDelta.value = dt;
      velU.uRadius.value = radius;
      velU.uStrength.value = strength;
      velU.uReturnSpeed.value = returnSpeed;
      velU.uCursorLocal.value.copy(cursorLocalRef.current);
      velU.uCursorActive.value = cursorActiveRef.current;

      const posU = simRig.posVar.material.uniforms;
      posU.uDelta.value = dt;
      posU.uRadius.value = radius;
      posU.uCursorLocal.value.copy(cursorLocalRef.current);
      posU.uCursorActive.value = cursorActiveRef.current;

      simRig.gpu.compute();
      renderMat.uniforms.uPositionTex.value = simRig.gpu.getCurrentRenderTarget(
        simRig.posVar
      ).texture;
    }
  });

  return (
    <group ref={groupRef} position={position} rotation={rotation} scale={scale}>
      <points geometry={pointsGeo} material={renderMat} frustumCulled={false} />

      <points ref={embersRef} geometry={embersGeo}>
        <pointsMaterial
          size={0.042}
          color="#FFB347"
          transparent
          opacity={0.45}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* Invisible cursor raycast plane in front of the model (desktop hover + touch tap/hold) */}
      <mesh
        position={[0, 0, 1.05]}
        onPointerMove={updateCursorFromEvent}
        onPointerDown={updateCursorFromEvent}
        onPointerUp={() => {
          targetCursorActiveRef.current = 0;
        }}
        onPointerLeave={() => {
          targetCursorActiveRef.current = 0;
        }}
        onPointerOut={() => {
          targetCursorActiveRef.current = 0;
        }}
      >
        <planeGeometry args={[5.2, 5.2]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

export function ParticleModel({
  source = 'torusknot',
  glbUrl = '/models/spider-sentinel.glb',
  count,
  radius = 1.25,
  strength = 9.5,
  returnSpeed = 5.5,
  colorA = '#E0182D',
  colorB = '#19E6FF',
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: ParticleModelProps) {
  const qualityTier = useStore((s) => s.qualityTier);
  const [glbScene, setGlbScene] = useState<THREE.Object3D | null>(null);

  const isNarrow = typeof window !== 'undefined' && window.innerWidth < 768;
  const maxAllowed = isNarrow || qualityTier === 'low' ? 20000 : 120000;
  const defaultCount = isNarrow || qualityTier === 'low' ? 20000 : 72000;
  const effectiveCount = Math.min(maxAllowed, Math.max(5000, count ?? defaultCount));

  // TODO(asset): TorusKnot placeholder geometry when source === 'torusknot'
  const torusKnotGeo = useMemo(() => new THREE.TorusKnotGeometry(0.92, 0.28, 180, 28), []);
  useEffect(() => () => torusKnotGeo.dispose(), [torusKnotGeo]);

  const activeSource: THREE.BufferGeometry | THREE.Object3D =
    source === 'glb' && glbScene ? glbScene : torusKnotGeo;

  return (
    <>
      {source === 'glb' && <GlbSourceLoader url={glbUrl} onReady={setGlbScene} />}
      <Scene3DErrorBoundary sceneId="ParticleModel">
        <ParticleCloudCore
          sourceObject={activeSource}
          count={effectiveCount}
          radius={radius}
          strength={strength}
          returnSpeed={returnSpeed}
          colorA={colorA}
          colorB={colorB}
          scale={scale}
          position={position}
          rotation={rotation}
        />
      </Scene3DErrorBoundary>
    </>
  );
}
