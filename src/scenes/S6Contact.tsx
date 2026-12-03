import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../state/useStore';

// TODO(asset): Replace procedural gargoyle primitive silhouette with Blender sculpted GLB.
function GargoyleSilhouette() {
  return (
    <group position={[-3.3, 3.6, 2.2]} rotation={[0, 0.42, 0]}>
      {/* Stone plinth */}
      <mesh position={[0, -0.35, 0]}>
        <boxGeometry args={[1.45, 0.7, 1.45]} />
        <meshStandardMaterial color="#141118" roughness={0.85} />
      </mesh>
      {/* Hunched torso */}
      <mesh position={[0, 0.48, 0.05]} rotation={[0.32, 0, 0]}>
        <dodecahedronGeometry args={[0.52, 0]} />
        <meshStandardMaterial color="#0C0A10" roughness={0.75} metalness={0.18} />
      </mesh>
      {/* Horned head silhouette */}
      <mesh position={[0, 1.05, 0.25]}>
        <icosahedronGeometry args={[0.3, 0]} />
        <meshStandardMaterial color="#0C0A10" roughness={0.7} />
      </mesh>
      <mesh position={[-0.16, 1.32, 0.2]} rotation={[0.2, 0, 0.32]}>
        <coneGeometry args={[0.07, 0.34, 4]} />
        <meshStandardMaterial color="#0C0A10" roughness={0.7} />
      </mesh>
      <mesh position={[0.16, 1.32, 0.2]} rotation={[0.2, 0, -0.32]}>
        <coneGeometry args={[0.07, 0.34, 4]} />
        <meshStandardMaterial color="#0C0A10" roughness={0.7} />
      </mesh>
      {/* Folded angular stone wings */}
      <mesh position={[-0.65, 0.85, -0.25]} rotation={[-0.25, -0.45, 0.35]}>
        <coneGeometry args={[0.38, 1.55, 3]} />
        <meshStandardMaterial color="#100D16" roughness={0.8} />
      </mesh>
      <mesh position={[0.65, 0.85, -0.25]} rotation={[-0.25, 0.45, -0.35]}>
        <coneGeometry args={[0.38, 1.55, 3]} />
        <meshStandardMaterial color="#100D16" roughness={0.8} />
      </mesh>
    </group>
  );
}

/**
 * S6 Ending (0.90 - 0.97):
 * Golden dawn rooftop overlooking rising sun disc with gargoyle silhouette.
 */
export default function S6Contact() {
  const sunRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const { scrollProgress, reducedMotion } = useStore.getState();
    if (!sunRef.current) return;
    const t = reducedMotion ? 0 : clock.getElapsedTime();
    const dawnLift = THREE.MathUtils.smoothstep(scrollProgress, 0.89, 0.96);
    sunRef.current.position.y = 3.5 + dawnLift * 3.2 + Math.sin(t * 0.5) * 0.08;
  });

  return (
    <group position={[0, 0, -114]}>
      <pointLight position={[0, 8, -7]} intensity={28} distance={54} color="#FFB347" />
      <directionalLight position={[-6, 12, -16]} intensity={1.5} color="#FFB347" />

      {/* Rising Dawn Horizon Sun Disc */}
      <mesh ref={sunRef} position={[-2.4, 5.4, -14]}>
        <circleGeometry args={[5.5, 48]} />
        <meshBasicMaterial color="#FFB347" transparent opacity={0.82} />
      </mesh>

      {/* Rooftop Deck & Parapet // TODO(asset) */}
      <mesh position={[0, 1.6, 0]}>
        <boxGeometry args={[12.5, 3.2, 8]} />
        <meshStandardMaterial color="#14111A" roughness={0.78} metalness={0.22} />
      </mesh>
      <mesh position={[0, 3.35, 3.85]}>
        <boxGeometry args={[12.6, 0.35, 0.4]} />
        <meshStandardMaterial
          color="#1D1724"
          emissive="#FFB347"
          emissiveIntensity={0.25}
          roughness={0.6}
        />
      </mesh>

      <GargoyleSilhouette />
    </group>
  );
}
