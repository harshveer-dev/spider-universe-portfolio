import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CityInstanced } from '../three/CityInstanced';
import { NeonBillboard } from '../three/NeonBillboard';
import { useStore } from '../state/useStore';
import { S3_SKILL_NODES } from './s3Skills';

const STREAK_VERTEX = /* glsl */ `
  attribute float aTail;
  uniform float uVelocity;
  varying float vTail;

  void main() {
    vTail = aTail;
    vec3 pos = position;
    pos.z -= aTail * (1.2 + uVelocity * 5.5);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const STREAK_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vTail;

  void main() {
    float alpha = mix(0.65, 0.04, vTail) * uOpacity;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

export default function S3WebSwing() {
  const themeMode = useStore((s) => s.themeMode);
  const reducedMotion = useStore((s) => s.reducedMotion);

  const { streakGeo, streakMat, tetherGeo } = useMemo(() => {
    const streakCount = 150;
    const positions = new Float32Array(streakCount * 2 * 3);
    const tails = new Float32Array(streakCount * 2);

    for (let i = 0; i < streakCount; i++) {
      const angle = (i * 2.39996) % (Math.PI * 2);
      const radius = 5.4 + (i % 5) * 1.1;
      const x = Math.cos(angle) * radius;
      const y = 5.5 + Math.sin(angle) * (radius * 0.52);
      const z = -12 - (i / streakCount) * 44;

      for (let v = 0; v < 2; v++) {
        const idx = i * 2 + v;
        positions[idx * 3] = x;
        positions[idx * 3 + 1] = y;
        positions[idx * 3 + 2] = z;
        tails[idx] = v;
      }
    }

    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    sGeo.setAttribute('aTail', new THREE.BufferAttribute(tails, 1));

    const sMat = new THREE.ShaderMaterial({
      vertexShader: STREAK_VERTEX,
      fragmentShader: STREAK_FRAGMENT,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uVelocity: { value: 0 },
        uOpacity: { value: 0 },
        uColor: { value: new THREE.Color('#19E6FF') },
      },
    });

    // Diagonal silk tether anchors stretching from swing path up to skyscrapers
    const tPositions = new Float32Array([
      -2.0, 5.2, -16, -9.8, 22.0, -21,
      2.0, 5.8, -25, 10.2, 24.5, -31,
      -2.2, 6.2, -35, -10.4, 25.0, -41,
      1.8, 5.5, -45, 9.8, 23.0, -51,
    ]);
    const tGeo = new THREE.BufferGeometry();
    tGeo.setAttribute('position', new THREE.BufferAttribute(tPositions, 3));

    return { streakGeo: sGeo, streakMat: sMat, tetherGeo: tGeo };
  }, []);

  useEffect(() => {
    streakMat.uniforms.uColor.value.set(
      themeMode === 'symbiote' ? '#7B2CFF' : '#19E6FF'
    );
  }, [themeMode, streakMat]);

  useEffect(() => {
    return () => {
      streakGeo.dispose();
      streakMat.dispose();
      tetherGeo.dispose();
    };
  }, [streakGeo, streakMat, tetherGeo]);

  useFrame(() => {
    const { scrollProgress, scrollVelocity, reducedMotion: rm } = useStore.getState();
    const inS3 =
      THREE.MathUtils.smoothstep(scrollProgress, 0.34, 0.38) *
      (1 - THREE.MathUtils.smoothstep(scrollProgress, 0.58, 0.62));
    const speedNorm = rm ? 0 : Math.min(1, Math.abs(scrollVelocity) * 3.2);
    streakMat.uniforms.uVelocity.value = speedNorm;
    streakMat.uniforms.uOpacity.value = inS3 * (0.12 + speedNorm * 0.78);
  });

  return (
    <group>
      {/* Secondary deeper skyscraper skyline layer framing the S3 swing avenue */}
      <CityInstanced
        zStart={-6}
        zEnd={-64}
        count={92}
        minLaneOffset={14.5}
        laneSpread={18}
        minHeight={20}
        maxHeight={48}
        seedOffset={300}
      />

      {/* Glowing silk web-tether anchor cables */}
      <lineSegments geometry={tetherGeo}>
        <lineBasicMaterial color="#E8ECF5" transparent opacity={0.55} />
      </lineSegments>

      {/* Velocity-scaled 3D speed streaks */}
      {!reducedMotion && <lineSegments geometry={streakGeo} material={streakMat} />}

      {/* Staggered Skill Neon Billboards */}
      {S3_SKILL_NODES.map((skill) => (
        <NeonBillboard
          key={skill.indexLabel}
          indexLabel={skill.indexLabel}
          title={skill.title}
          subtitle={skill.subtitle}
          accent={
            themeMode === 'symbiote' && skill.accent === '#E0182D'
              ? '#7B2CFF'
              : skill.accent
          }
          position={skill.position}
          rotation={skill.rotation}
        />
      ))}
    </group>
  );
}
