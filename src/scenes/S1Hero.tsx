import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CityInstanced } from '../three/CityInstanced';
import { useStore } from '../state/useStore';

const RAIN_VERTEX = /* glsl */ `
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aTip;

  uniform float uTime;
  uniform float uSpanY;

  varying float vTip;

  void main() {
    vTip = aTip;
    vec3 pos = position;
    float fall = mod(aPhase + uTime * aSpeed, uSpanY);
    pos.y = uSpanY - fall - 2.0;
    pos.y -= aTip * 1.15;
    pos.x -= aTip * 0.14;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const RAIN_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;

  varying float vTip;

  void main() {
    float alpha = mix(0.08, 0.55, vTip) * uOpacity;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

export default function S1Hero() {
  const qualityTier = useStore((s) => s.qualityTier);
  const themeMode = useStore((s) => s.themeMode);
  const reducedMotion = useStore((s) => s.reducedMotion);

  const rainCount = qualityTier === 'high' ? 850 : qualityTier === 'medium' ? 450 : 180;

  const { rainGeo, rainMat } = useMemo(() => {
    const positions = new Float32Array(rainCount * 2 * 3);
    const phases = new Float32Array(rainCount * 2);
    const speeds = new Float32Array(rainCount * 2);
    const tips = new Float32Array(rainCount * 2);

    for (let i = 0; i < rainCount; i++) {
      const x = (Math.sin(i * 78.233) * 0.5) * 42;
      const z = 28 - ((i * 0.6180339) % 1) * 52;
      const phase = ((i * 13.37) % 24);
      const speed = 16 + (i % 7) * 2.1;

      for (let v = 0; v < 2; v++) {
        const idx = i * 2 + v;
        positions[idx * 3] = x;
        positions[idx * 3 + 1] = 0;
        positions[idx * 3 + 2] = z;
        phases[idx] = phase;
        speeds[idx] = speed;
        tips[idx] = v;
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
    geo.setAttribute('aTip', new THREE.BufferAttribute(tips, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: RAIN_VERTEX,
      fragmentShader: RAIN_FRAGMENT,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uSpanY: { value: 24 },
        uColor: { value: new THREE.Color('#9EC7FF') },
        uOpacity: { value: 0.8 },
      },
    });

    return { rainGeo: geo, rainMat: mat };
  }, [rainCount]);

  useEffect(() => {
    return () => {
      rainGeo.dispose();
      rainMat.dispose();
    };
  }, [rainGeo, rainMat]);

  useFrame(({ clock }) => {
    const { scrollProgress, reducedMotion: rm } = useStore.getState();
    rainMat.uniforms.uTime.value = rm ? 0 : clock.getElapsedTime();
    // Rain fades smoothly as camera enters S2 Origin macro chamber
    const rainActive = 1 - THREE.MathUtils.smoothstep(scrollProgress, 0.19, 0.27);
    rainMat.uniforms.uOpacity.value = rm ? 0.35 * rainActive : 0.85 * rainActive;
  });

  const primaryAccent = themeMode === 'symbiote' ? '#7B2CFF' : '#E0182D';
  const secondaryAccent = themeMode === 'symbiote' ? '#E8ECF5' : '#19E6FF';

  return (
    <group>
      {/* Instanced night skyline framing S1 & S3 */}
      <CityInstanced zStart={28} zEnd={-56} count={84} />

      {/* GPU Rain Streaks */}
      {!reducedMotion && <lineSegments geometry={rainGeo} material={rainMat} />}

      {/* Hero Wet Rooftop Platform // TODO(asset): Replace with sculpted rooftop + water puddles */}
      <group position={[0, 0, 5]}>
        <mesh position={[0, 1.35, 0]}>
          <boxGeometry args={[10, 2.7, 8]} />
          <meshStandardMaterial color="#090D1C" roughness={0.22} metalness={0.68} />
        </mesh>

        {/* Rooftop parapet edge glow */}
        <mesh position={[0, 2.75, 3.9]}>
          <boxGeometry args={[10.1, 0.14, 0.25]} />
          <meshStandardMaterial
            color={secondaryAccent}
            emissive={secondaryAccent}
            emissiveIntensity={1.6}
          />
        </mesh>

        {/* Original Rooftop HVAC / Antenna Props // TODO(asset) */}
        <mesh position={[-3.2, 3.25, -1.6]}>
          <boxGeometry args={[1.9, 1.1, 1.6]} />
          <meshStandardMaterial color="#0E1428" roughness={0.5} metalness={0.5} />
        </mesh>
        <mesh position={[3.8, 4.9, -2.5]}>
          <cylinderGeometry args={[0.04, 0.08, 4.6, 8]} />
          <meshStandardMaterial color="#1D2645" metalness={0.7} roughness={0.35} />
        </mesh>
        <mesh position={[3.8, 7.25, -2.5]}>
          <sphereGeometry args={[0.14, 8, 8]} />
          <meshStandardMaterial
            color={primaryAccent}
            emissive={primaryAccent}
            emissiveIntensity={3.2}
          />
        </mesh>

        {/* Original Hero Silhouette Perched on Rooftop Edge // TODO(asset): Replace with GLB hero suit */}
        <group position={[0, 2.72, 2.8]}>
          {/* Torso */}
          <mesh position={[0, 0.72, 0]} rotation={[0.25, 0, 0]}>
            <capsuleGeometry args={[0.24, 0.55, 6, 12]} />
            <meshStandardMaterial color="#0A0D18" roughness={0.45} metalness={0.3} />
          </mesh>
          {/* Head + glowing spider eyes */}
          <mesh position={[0, 1.32, 0.14]}>
            <sphereGeometry args={[0.2, 12, 12]} />
            <meshStandardMaterial color="#0A0D18" roughness={0.4} metalness={0.35} />
          </mesh>
          <mesh position={[-0.075, 1.34, 0.31]} rotation={[0, -0.2, 0.25]}>
            <boxGeometry args={[0.09, 0.035, 0.02]} />
            <meshStandardMaterial
              color={secondaryAccent}
              emissive={secondaryAccent}
              emissiveIntensity={2.8}
            />
          </mesh>
          <mesh position={[0.075, 1.34, 0.31]} rotation={[0, 0.2, -0.25]}>
            <boxGeometry args={[0.09, 0.035, 0.02]} />
            <meshStandardMaterial
              color={secondaryAccent}
              emissive={secondaryAccent}
              emissiveIntensity={2.8}
            />
          </mesh>
          {/* Neon S-Web crest behind hero */}
          <mesh position={[0, 1.4, -2.2]}>
            <torusGeometry args={[1.45, 0.04, 8, 6]} />
            <meshStandardMaterial
              color={primaryAccent}
              emissive={primaryAccent}
              emissiveIntensity={2.1}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}
