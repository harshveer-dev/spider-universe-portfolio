import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../state/useStore';

/**
 * S7 Post-Credits (0.97 - 1.00):
 * Celestial S-web monolith emblem rotating slowly above the dusk skyline.
 */
export default function S7Credits() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const { reducedMotion } = useStore.getState();
    if (!groupRef.current || reducedMotion) return;
    const t = clock.getElapsedTime();
    groupRef.current.rotation.y = t * 0.25;
    groupRef.current.rotation.x = Math.sin(t * 0.4) * 0.12;
  });

  return (
    <group ref={groupRef} position={[0, 6.4, -128]}>
      <pointLight position={[0, 0, 4]} intensity={14} distance={24} color="#E8ECF5" />

      <mesh rotation={[Math.PI / 3, 0, 0]}>
        <torusGeometry args={[2.9, 0.05, 10, 48]} />
        <meshStandardMaterial color="#E8ECF5" emissive="#E8ECF5" emissiveIntensity={1.1} />
      </mesh>

      <mesh rotation={[-Math.PI / 4, 0.5, 0]}>
        <torusGeometry args={[2.2, 0.04, 10, 48]} />
        <meshStandardMaterial color="#19E6FF" emissive="#19E6FF" emissiveIntensity={1.4} />
      </mesh>

      {/* Center obsidian emblem // TODO(asset) */}
      <mesh>
        <octahedronGeometry args={[0.95, 0]} />
        <meshStandardMaterial
          color="#0B1026"
          emissive="#E0182D"
          emissiveIntensity={1.25}
          wireframe
        />
      </mesh>
    </group>
  );
}
