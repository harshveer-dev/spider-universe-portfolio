import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  CAMERA_POSITION_CURVE,
  computeCameraBank,
  computeCameraFov,
  sampleCameraRail,
} from '../camera/cameraRail';
import { useStore } from '../state/useStore';

export function PlaceholderStage() {
  const { camera, scene } = useThree();
  const ambientLightRef = useRef<THREE.AmbientLight>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const currentBankRef = useRef(0);

  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const targetLookAt = useMemo(() => new THREE.Vector3(), []);
  const diveTarget = useMemo(() => new THREE.Vector3(), []);
  const currentLookAt = useMemo(() => new THREE.Vector3(0, 2.2, 22), []);
  const nightBg = useMemo(() => new THREE.Color('#05060A'), []);
  const symbioteBg = useMemo(() => new THREE.Color('#0A0A0F'), []);
  const dawnBg = useMemo(() => new THREE.Color('#231618'), []);
  const workingBg = useMemo(() => new THREE.Color('#05060A'), []);
  const nightLightColor = useMemo(() => new THREE.Color('#19E6FF'), []);
  const dawnLightColor = useMemo(() => new THREE.Color('#FFB347'), []);

  // Build visible spline guide line along the camera rail.
  const railLine = useMemo(() => {
    const pts = CAMERA_POSITION_CURVE.getPoints(150).map(
      (pt) => new THREE.Vector3(pt.x, Math.max(0.15, pt.y - 2.3), pt.z)
    );
    const geometry = new THREE.BufferGeometry().setFromPoints(pts);
    const material = new THREE.LineBasicMaterial({
      color: '#19E6FF',
      transparent: true,
      opacity: 0.36,
    });
    return new THREE.Line(geometry, material);
  }, []);

  // Subtle ambient dust motes for depth perception.
  const dustGeometry = useMemo(() => {
    const count = 260;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = Math.sin(i * 12.9898) * 0.5 * 34;
      positions[i * 3 + 1] = ((i * 7.13) % 14) + 0.5;
      positions[i * 3 + 2] = 32 - (i / count) * 165;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  const themeMode = useStore((s) => s.themeMode);
  const primaryAccent = themeMode === 'symbiote' ? '#7B2CFF' : '#E0182D';

  useEffect(() => {
    railLine.material.color.set(themeMode === 'symbiote' ? '#E8ECF5' : '#19E6FF');
  }, [themeMode, railLine]);

  useEffect(() => {
    return () => {
      railLine.geometry.dispose();
      railLine.material.dispose();
      dustGeometry.dispose();
    };
  }, [railLine, dustGeometry]);

  useFrame((_, delta) => {
    const {
      scrollProgress,
      scrollVelocity,
      themeMode: currentTheme,
      reducedMotion,
      portalTransition,
    } = useStore.getState();

    sampleCameraRail(scrollProgress, targetPos, targetLookAt);

    // Dive camera directly into clicked dimension card during S4 portal enter
    let portalFovBoost = 0;
    if (
      portalTransition.active &&
      portalTransition.direction === 'enter' &&
      portalTransition.divePosition &&
      !reducedMotion
    ) {
      diveTarget.set(...portalTransition.divePosition);
      const diveLerp = THREE.MathUtils.smoothstep(portalTransition.progress, 0.0, 0.85);
      targetPos.lerp(diveTarget, diveLerp);
      targetLookAt.lerp(diveTarget, diveLerp);
      portalFovBoost = diveLerp * 22;
    }

    const dampFactor = reducedMotion ? 24 : 8.5;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetPos.x, dampFactor, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetPos.y, dampFactor, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetPos.z, dampFactor, delta);

    currentLookAt.x = THREE.MathUtils.damp(currentLookAt.x, targetLookAt.x, dampFactor, delta);
    currentLookAt.y = THREE.MathUtils.damp(currentLookAt.y, targetLookAt.y, dampFactor, delta);
    currentLookAt.z = THREE.MathUtils.damp(currentLookAt.z, targetLookAt.z, dampFactor, delta);
    camera.lookAt(currentLookAt);

    // Apply subtle pendulum roll/bank during S3 Web Swing arcs
    const desiredBank = computeCameraBank(scrollProgress, scrollVelocity, reducedMotion);
    currentBankRef.current = THREE.MathUtils.damp(currentBankRef.current, desiredBank, 6.5, delta);
    if (Math.abs(currentBankRef.current) > 0.0005) {
      camera.rotateZ(currentBankRef.current);
    }

    if (camera instanceof THREE.PerspectiveCamera) {
      const desiredFov =
        computeCameraFov(50, scrollVelocity, scrollProgress, reducedMotion) + portalFovBoost;
      if (Math.abs(camera.fov - desiredFov) > 0.05) {
        camera.fov = THREE.MathUtils.damp(camera.fov, desiredFov, 7, delta);
        camera.updateProjectionMatrix();
      }
    }

    // Smooth atmospheric transition: night void/symbiote -> golden dawn in S6 (0.90 - 0.97).
    const baseBg = currentTheme === 'symbiote' ? symbioteBg : nightBg;
    const dawnMix = THREE.MathUtils.smoothstep(scrollProgress, 0.88, 0.96);
    const postCreditsReturn = THREE.MathUtils.smoothstep(scrollProgress, 0.97, 1.0);
    const effectiveDawn = dawnMix * (1 - postCreditsReturn * 0.75);

    workingBg.copy(baseBg).lerp(dawnBg, effectiveDawn);
    scene.background = workingBg;
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(workingBg);
    }

    if (keyLightRef.current) {
      keyLightRef.current.color.copy(nightLightColor).lerp(dawnLightColor, effectiveDawn);
      keyLightRef.current.intensity = 1.6 + effectiveDawn * 1.1;
    }
    if (ambientLightRef.current) {
      ambientLightRef.current.intensity = 0.45 + effectiveDawn * 0.35;
    }
  });

  return (
    <>
      <fogExp2 attach="fog" args={['#05060A', 0.021]} />
      <ambientLight ref={ambientLightRef} intensity={0.45} color="#0B1026" />
      <directionalLight
        ref={keyLightRef}
        position={[14, 24, 18]}
        intensity={1.6}
        color="#19E6FF"
      />
      <pointLight position={[0, 8, 6]} intensity={14} distance={36} color={primaryAccent} />
      <pointLight position={[0, 8, -112]} intensity={24} distance={48} color="#FFB347" />

      {/* Ground grid plane // TODO(asset): Replace with full city ground & rooftop props */}
      <gridHelper args={[260, 80, '#1B254B', '#0B1026']} position={[0, -0.5, -45]} />

      {/* Camera spline visual guide */}
      <primitive object={railLine} />

      {/* Ambient floating dust motes */}
      <points geometry={dustGeometry}>
        <pointsMaterial size={0.09} color="#E8ECF5" transparent opacity={0.45} sizeAttenuation />
      </points>

      {/* S0 Loader threshold ring // TODO(asset) */}
      <mesh position={[0, 2.5, 22]} rotation={[0, 0, Math.PI / 8]}>
        <torusGeometry args={[2.6, 0.05, 8, 8]} />
        <meshStandardMaterial color="#19E6FF" emissive="#19E6FF" emissiveIntensity={1.6} />
      </mesh>
    </>
  );
}
