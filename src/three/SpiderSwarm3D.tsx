import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../state/useStore';

const SPIDER_COUNT = 18;

interface SpiderPathSpec {
  center: [number, number, number];
  radiusX: number;
  radiusY: number;
  speed: number;
  phase: number;
  plane: 'xy' | 'xz';
}

// TODO(asset): Replace procedural instanced spider capsules with detailed low-poly spider mesh.
export function SpiderSwarm3D() {
  const bodyRef = useRef<THREE.InstancedMesh>(null);
  const legRingRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const paths = useMemo<SpiderPathSpec[]>(() => {
    const anchors: [number, number, number][] = [
      [0, 2.8, 6.2],
      [-0.2, 2.45, -10.3],
      [-7.2, 7.5, -24],
      [7.2, 6.8, -36],
      [0, 4.9, -76],
      [-2.8, 3.6, -112],
    ];
    return Array.from({ length: SPIDER_COUNT }, (_, i) => {
      const anchor = anchors[i % anchors.length];
      return {
        center: [
          anchor[0] + ((i % 3) - 1) * 1.1,
          anchor[1] + ((i % 2) - 0.5) * 0.8,
          anchor[2] + (((i * 7) % 5) - 2) * 0.6,
        ],
        radiusX: 0.7 + (i % 4) * 0.45,
        radiusY: 0.45 + (i % 3) * 0.35,
        speed: 0.55 + (i % 5) * 0.16,
        phase: i * 1.37,
        plane: i % 2 === 0 ? 'xy' : 'xz',
      };
    });
  }, []);

  useFrame(({ clock }) => {
    const { reducedMotion, qualityTier } = useStore.getState();
    const body = bodyRef.current;
    const legs = legRingRef.current;
    if (!body || !legs || qualityTier === 'low') return;

    const t = reducedMotion ? 0 : clock.getElapsedTime();

    paths.forEach((p, idx) => {
      const theta = t * p.speed + p.phase;
      const dx = Math.cos(theta) * p.radiusX;
      const dy = Math.sin(theta * 1.3) * p.radiusY;

      const x = p.center[0] + dx;
      const y = p.plane === 'xy' ? p.center[1] + dy : p.center[1];
      const z = p.plane === 'xz' ? p.center[2] + dy : p.center[2];

      dummy.position.set(x, y, z);
      dummy.rotation.set(0, -theta, p.plane === 'xy' ? theta : 0);
      dummy.scale.set(0.11, 0.08, 0.16);
      dummy.updateMatrix();
      body.setMatrixAt(idx, dummy.matrix);

      dummy.scale.set(0.24, 0.05, 0.24);
      dummy.rotation.y = theta * 4;
      dummy.updateMatrix();
      legs.setMatrixAt(idx, dummy.matrix);
    });

    body.instanceMatrix.needsUpdate = true;
    legs.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh ref={bodyRef} args={[undefined, undefined, SPIDER_COUNT]}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#0A0E1C" emissive="#E0182D" emissiveIntensity={0.45} />
      </instancedMesh>
      <instancedMesh ref={legRingRef} args={[undefined, undefined, SPIDER_COUNT]}>
        <torusGeometry args={[1, 0.14, 4, 8]} />
        <meshStandardMaterial
          color="#19E6FF"
          emissive="#19E6FF"
          emissiveIntensity={0.85}
          wireframe
        />
      </instancedMesh>
    </group>
  );
}
