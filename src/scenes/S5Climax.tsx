import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../state/useStore';

const SHARD_COUNT = 42;

/**
 * S5 Climax (0.80 - 0.90):
 * Kinetic instanced shatter shards, concentric glitch rings, and radial burst streaks.
 */
export default function S5Climax() {
  const shardsRef = useRef<THREE.InstancedMesh>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const themeMode = useStore((s) => s.themeMode);

  const shardSpecs = useMemo(() => {
    return Array.from({ length: SHARD_COUNT }, (_, i) => {
      const angle = (i / SHARD_COUNT) * Math.PI * 2;
      const radius = 2.4 + (i % 5) * 1.15;
      const zOffset = ((i % 7) - 3) * 1.6;
      return {
        angle,
        radius,
        yBase: Math.sin(i * 1.7) * 2.2,
        zOffset,
        scale: 0.22 + (i % 4) * 0.14,
        speed: 0.6 + (i % 5) * 0.25,
      };
    });
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    const mesh = shardsRef.current;
    if (!mesh) return;
    shardSpecs.forEach((s, idx) => {
      dummy.position.set(Math.cos(s.angle) * s.radius, s.yBase, s.zOffset);
      dummy.scale.setScalar(s.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [shardSpecs, dummy]);

  useFrame(({ clock }) => {
    const { scrollProgress, reducedMotion } = useStore.getState();
    if (scrollProgress < 0.76 || scrollProgress > 0.93) return;

    const t = reducedMotion ? 0 : clock.getElapsedTime();
    const localProgress = THREE.MathUtils.clamp((scrollProgress - 0.8) / 0.1, 0, 1);

    const mesh = shardsRef.current;
    if (mesh) {
      shardSpecs.forEach((s, idx) => {
        const orbitAngle = s.angle + t * s.speed * 0.45 + localProgress * 1.8;
        const burstRadius = s.radius + Math.sin(localProgress * Math.PI) * 2.1;
        dummy.position.set(
          Math.cos(orbitAngle) * burstRadius,
          s.yBase + Math.sin(t * s.speed + idx) * 0.35,
          s.zOffset
        );
        dummy.rotation.set(t * s.speed, orbitAngle, t * 0.5);
        dummy.scale.setScalar(s.scale * (0.85 + Math.sin(localProgress * Math.PI) * 0.4));
        dummy.updateMatrix();
        mesh.setMatrixAt(idx, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }

    if (ringARef.current) {
      ringARef.current.rotation.z = t * 1.1;
      ringARef.current.rotation.x = Math.sin(t * 0.7) * 0.35;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.z = -t * 1.5;
      ringBRef.current.rotation.y = Math.cos(t * 0.9) * 0.4;
    }
  });

  const primary = themeMode === 'symbiote' ? '#7B2CFF' : '#E0182D';

  return (
    <group position={[0, 3.1, -95]}>
      <pointLight position={[0, 1.5, 4]} intensity={24} distance={28} color={primary} />

      {/* Central kinetic geometric core // TODO(asset) */}
      <mesh ref={ringARef}>
        <torusGeometry args={[2.6, 0.055, 8, 6]} />
        <meshStandardMaterial color={primary} emissive={primary} emissiveIntensity={2.3} />
      </mesh>
      <mesh ref={ringBRef}>
        <torusGeometry args={[3.4, 0.04, 8, 24]} />
        <meshStandardMaterial color="#19E6FF" emissive="#19E6FF" emissiveIntensity={1.9} />
      </mesh>

      {/* Instanced shatter shards */}
      <instancedMesh ref={shardsRef} args={[undefined, undefined, SHARD_COUNT]}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color="#0B1026"
          emissive="#7B2CFF"
          emissiveIntensity={1.2}
          roughness={0.3}
          metalness={0.75}
        />
      </instancedMesh>
    </group>
  );
}
