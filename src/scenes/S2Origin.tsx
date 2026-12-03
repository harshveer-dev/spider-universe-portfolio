import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WebStrands } from '../three/WebStrands';
import { useStore } from '../state/useStore';

const LEG_ANGLES = [
  [-0.95, 0.35],
  [-0.48, 0.55],
  [0.48, 0.55],
  [0.95, 0.35],
] as const;

// TODO(asset): Replace procedural macro spider with detailed Blender/CC0 arachnid GLB + Draco.
function MacroSpider() {
  const spiderRef = useRef<THREE.Group>(null);
  const legRefs = useRef<(THREE.Group | null)[]>([]);
  const themeMode = useStore((s) => s.themeMode);

  const accent = themeMode === 'symbiote' ? '#7B2CFF' : '#E0182D';
  const eyeColor = themeMode === 'symbiote' ? '#E8ECF5' : '#19E6FF';

  useFrame(({ clock }) => {
    const { reducedMotion } = useStore.getState();
    const t = reducedMotion ? 0 : clock.getElapsedTime();

    if (spiderRef.current) {
      spiderRef.current.position.y = Math.sin(t * 1.4) * 0.11;
      spiderRef.current.rotation.z = Math.sin(t * 0.7) * 0.06;
    }

    legRefs.current.forEach((leg, idx) => {
      if (!leg) return;
      const side = idx < 4 ? -1 : 1;
      const wave = Math.sin(t * 2.8 + idx * 0.9) * 0.14;
      leg.rotation.z = side * (0.35 + wave);
    });
  });

  return (
    <group ref={spiderRef} position={[0, 0, 0.32]} scale={0.78}>
      {/* Cephalothorax */}
      <mesh position={[0, 0.18, 0.18]}>
        <icosahedronGeometry args={[0.26, 1]} />
        <meshStandardMaterial color="#0A0E1B" roughness={0.35} metalness={0.65} />
      </mesh>

      {/* Abdomen + Original S-web glowing marking */}
      <mesh position={[0, -0.35, 0.08]} scale={[0.92, 1.35, 0.85]}>
        <dodecahedronGeometry args={[0.38, 1]} />
        <meshStandardMaterial color="#070912" roughness={0.3} metalness={0.7} />
      </mesh>
      <mesh position={[0, -0.34, 0.41]} rotation={[0, 0, Math.PI / 4]}>
        <ringGeometry args={[0.09, 0.15, 4]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={2.6}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Dual optical spider eyes */}
      <mesh position={[-0.09, 0.34, 0.38]}>
        <sphereGeometry args={[0.045, 8, 8]} />
        <meshStandardMaterial color={eyeColor} emissive={eyeColor} emissiveIntensity={3} />
      </mesh>
      <mesh position={[0.09, 0.34, 0.38]}>
        <sphereGeometry args={[0.045, 8, 8]} />
        <meshStandardMaterial color={eyeColor} emissive={eyeColor} emissiveIntensity={3} />
      </mesh>

      {/* 8 Articulated geometric legs */}
      {[-1, 1].map((side, sideIdx) =>
        LEG_ANGLES.map(([zAngle, lift], legIdx) => {
          const refIndex = sideIdx * 4 + legIdx;
          return (
            <group
              key={`${side}-${legIdx}`}
              ref={(el) => {
                legRefs.current[refIndex] = el;
              }}
              position={[side * 0.2, 0.18 - legIdx * 0.08, 0.15]}
              rotation={[lift, side * zAngle * 0.45, side * 0.4]}
            >
              {/* Femur */}
              <mesh position={[side * 0.34, 0.18, 0]} rotation={[0, 0, side * -0.55]}>
                <cylinderGeometry args={[0.024, 0.032, 0.72, 6]} />
                <meshStandardMaterial color="#121933" metalness={0.75} roughness={0.35} />
              </mesh>
              {/* Tibia */}
              <mesh position={[side * 0.74, -0.14, 0.06]} rotation={[0.15, 0, side * 0.38]}>
                <cylinderGeometry args={[0.015, 0.025, 0.78, 6]} />
                <meshStandardMaterial
                  color="#182245"
                  emissive={eyeColor}
                  emissiveIntensity={0.35}
                  metalness={0.8}
                  roughness={0.3}
                />
              </mesh>
            </group>
          );
        })
      )}
    </group>
  );
}

export default function S2Origin() {
  const themeMode = useStore((s) => s.themeMode);
  const [webGrowth, setWebGrowth] = useState(0.05);
  const lastReportedGrowth = useRef(0.05);

  useFrame(() => {
    const p = useStore.getState().scrollProgress;
    // Grow web progressively across S2 (0.18 -> 0.35)
    const nextGrowth = THREE.MathUtils.clamp((p - 0.18) / 0.16, 0.04, 1);
    if (Math.abs(nextGrowth - lastReportedGrowth.current) > 0.008) {
      lastReportedGrowth.current = nextGrowth;
      setWebGrowth(nextGrowth);
    }
  });

  const webColor = themeMode === 'symbiote' ? '#A46BFF' : '#E8ECF5';

  return (
    <group position={[-0.2, 2.45, -10.5]} rotation={[0.08, -0.14, 0]}>
      <pointLight
        position={[0, 1.5, 3.5]}
        intensity={18}
        distance={16}
        color={themeMode === 'symbiote' ? '#7B2CFF' : '#19E6FF'}
      />
      <WebStrands
        growth={webGrowth}
        radius={4.8}
        spokes={16}
        rings={12}
        color={webColor}
        swayStrength={0.08}
      />
      <MacroSpider />
    </group>
  );
}
