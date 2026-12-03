import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../state/useStore';

interface CityBuildingSpec {
  x: number;
  z: number;
  width: number;
  height: number;
  depth: number;
  seed: number;
}

interface CityInstancedProps {
  /** Z range start/end for city skyline towers. */
  zStart?: number;
  zEnd?: number;
  count?: number;
  minLaneOffset?: number;
  laneSpread?: number;
  minHeight?: number;
  maxHeight?: number;
  seedOffset?: number;
}

const VERTEX_SHADER = /* glsl */ `
  attribute float aSeed;
  varying vec2 vUv;
  varying vec3 vNormalDir;
  varying float vSeed;
  varying float vDepth;

  void main() {
    vUv = uv;
    vSeed = aSeed;
    vNormalDir = normalize(mat3(instanceMatrix) * normal);
    vec4 worldPosition = modelMatrix * instanceMatrix * vec4(position, 1.0);
    vec4 mvPosition = viewMatrix * worldPosition;
    vDepth = -mvPosition.z;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uLightning;
  uniform vec3 uPrimaryNeon;
  uniform vec3 uSecondaryNeon;
  uniform vec3 uFogColor;
  uniform float uFogDensity;

  varying vec2 vUv;
  varying vec3 vNormalDir;
  varying float vSeed;
  varying float vDepth;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    vec3 baseCol = vec3(0.025, 0.036, 0.085);
    float sideMask = step(0.15, abs(vNormalDir.x) + abs(vNormalDir.z));

    vec2 grid = vec2(floor(vUv.x * 10.0), floor(vUv.y * 28.0));
    vec2 cellUv = fract(vec2(vUv.x * 10.0, vUv.y * 28.0));
    float windowBox =
      step(0.22, cellUv.x) * step(cellUv.x, 0.78) *
      step(0.24, cellUv.y) * step(cellUv.y, 0.76);

    float litRand = hash(grid + vSeed * 37.0);
    float litMask = step(0.64, litRand) * windowBox * sideMask;

    vec3 winColor = mix(vec3(0.75, 0.85, 1.0), uSecondaryNeon, step(0.84, litRand));
    winColor = mix(winColor, uPrimaryNeon, step(0.94, litRand));

    float roofBand = smoothstep(0.94, 0.99, vUv.y) * sideMask;
    float accentPulse = 0.75 + 0.25 * sin(uTime * 1.8 + vSeed * 12.0);
    vec3 neonColor = mix(uSecondaryNeon, uPrimaryNeon, step(0.5, fract(vSeed * 4.3)));

    vec3 color = baseCol;
    color += winColor * litMask * 0.92;
    color += neonColor * roofBand * 1.45 * accentPulse;
    color += vec3(0.28, 0.36, 0.52) * uLightning * (0.35 + 0.65 * abs(vNormalDir.y));

    float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * vDepth * vDepth);
    color = mix(color, uFogColor, clamp(fogFactor, 0.0, 1.0));

    gl_FragColor = vec4(color, 1.0);
  }
`;

// TODO(asset): Replace procedural shader towers with Draco-compressed hero skyline silhouettes.
export function CityInstanced({
  zStart = 28,
  zEnd = -56,
  count = 84,
  minLaneOffset = 8.4,
  laneSpread = 14.0,
  minHeight = 14,
  maxHeight = 38,
  seedOffset = 0,
}: CityInstancedProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const themeMode = useStore((s) => s.themeMode);

  const buildings = useMemo<CityBuildingSpec[]>(() => {
    const list: CityBuildingSpec[] = [];
    const heightRange = Math.max(1, maxHeight - minHeight);
    for (let i = 0; i < count; i++) {
      const idx = i + seedOffset;
      const t = i / Math.max(1, count - 1);
      const side = i % 2 === 0 ? -1 : 1;
      const laneRatio = ((idx * 37) % 100) / 100;
      const laneOffset = minLaneOffset + laneRatio * laneSpread;
      const z = THREE.MathUtils.lerp(zStart, zEnd, t) + (((idx * 19) % 5) - 2) * 0.7;
      const height = minHeight + ((idx * 53) % heightRange);
      list.push({
        x: side * laneOffset,
        z,
        width: 2.8 + (idx % 3) * 1.15,
        height,
        depth: 2.8 + ((idx * 7) % 3) * 1.05,
        seed: (idx * 0.6180339) % 1,
      });
    }
    return list;
  }, [count, zStart, zEnd, minLaneOffset, laneSpread, minHeight, maxHeight, seedOffset]);

  const geometry = useMemo(() => {
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const seeds = new Float32Array(count);
    buildings.forEach((b, idx) => {
      seeds[idx] = b.seed;
    });
    geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 1));
    return geo;
  }, [buildings, count]);

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uLightning: { value: 0 },
        uPrimaryNeon: { value: new THREE.Color('#E0182D') },
        uSecondaryNeon: { value: new THREE.Color('#19E6FF') },
        uFogColor: { value: new THREE.Color('#05060A') },
        uFogDensity: { value: 0.021 },
      },
    });
  }, []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();

    buildings.forEach((b, idx) => {
      dummy.position.set(b.x, b.height * 0.5 - 2.5, b.z);
      dummy.scale.set(b.width, b.height, b.depth);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [buildings]);

  useEffect(() => {
    material.uniforms.uPrimaryNeon.value.set(
      themeMode === 'symbiote' ? '#7B2CFF' : '#E0182D'
    );
    material.uniforms.uSecondaryNeon.value.set(
      themeMode === 'symbiote' ? '#E8ECF5' : '#19E6FF'
    );
    material.uniforms.uFogColor.value.set(
      themeMode === 'symbiote' ? '#0A0A0F' : '#05060A'
    );
  }, [themeMode, material]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame(({ clock }) => {
    const { reducedMotion } = useStore.getState();
    const t = clock.getElapsedTime();
    material.uniforms.uTime.value = reducedMotion ? 0 : t;

    if (!reducedMotion) {
      const cycle = t % 9.5;
      const flash =
        cycle > 8.8 && cycle < 9.02
          ? Math.sin(((cycle - 8.8) / 0.22) * Math.PI)
          : cycle > 9.1 && cycle < 9.24
            ? Math.sin(((cycle - 9.1) / 0.14) * Math.PI) * 0.75
            : 0;
      material.uniforms.uLightning.value = flash;
    } else {
      material.uniforms.uLightning.value = 0;
    }
  });

  return <instancedMesh ref={meshRef} args={[geometry, material, count]} frustumCulled={false} />;
}
