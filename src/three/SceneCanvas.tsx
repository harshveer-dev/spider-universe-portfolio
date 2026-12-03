import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  Bloom,
  ChromaticAberration,
  EffectComposer,
  Noise,
  Vignette,
} from '@react-three/postprocessing';
import type { BloomEffect, ChromaticAberrationEffect } from 'postprocessing';
import * as THREE from 'three';
import {
  CanvasSceneErrorBanner,
  Scene3DErrorBoundary,
  SceneErrorBoundary,
  SceneSuspenseFallback,
} from '../components/SceneErrorBoundary';
import { StaticBackdrop } from '../components/StaticBackdrop';
import S1Hero from '../scenes/S1Hero';
import { PlaceholderStage } from './PlaceholderStage';
import { SpiderSwarm3D } from './SpiderSwarm3D';
import { useStore } from '../state/useStore';
import { checkWebGLSupport } from '../utils/webglSupport';

const S2Origin = lazy(() => import('../scenes/S2Origin'));
const S3WebSwing = lazy(() => import('../scenes/S3WebSwing'));
const S4Hub = lazy(() => import('../scenes/S4Hub'));
const S5Climax = lazy(() => import('../scenes/S5Climax'));
const S6Contact = lazy(() => import('../scenes/S6Contact'));
const S7Credits = lazy(() => import('../scenes/S7Credits'));

function Scene3DSuspenseBeacon({ label }: { label: string }) {
  useEffect(() => {
    useStore.getState().setLazySceneLoading(label);
    return () => useStore.getState().setLazySceneLoading(null);
  }, [label]);

  return (
    <mesh position={[0, 3, 0]}>
      <octahedronGeometry args={[0.55, 0]} />
      <meshBasicMaterial color="#19E6FF" wireframe />
    </mesh>
  );
}

function PostEffects() {
  const qualityTier = useStore((s) => s.qualityTier);
  const reducedMotion = useStore((s) => s.reducedMotion);
  const caRef = useRef<ChromaticAberrationEffect>(null);
  const bloomRef = useRef<BloomEffect>(null);

  const baseOffset = useMemo(() => new THREE.Vector2(0.0008, 0.0005), []);

  useFrame((_, delta) => {
    const {
      scrollVelocity,
      scrollProgress,
      reducedMotion: rm,
      themeMode: mode,
      portalTransition,
      qualityTier: qt,
    } = useStore.getState();

    const portalSurge = portalTransition.active
      ? Math.sin(portalTransition.progress * Math.PI)
      : 0;

    const caEffect = caRef.current;
    if (caEffect) {
      if (rm) {
        caEffect.offset.set(0, 0);
      } else {
        const base = mode === 'symbiote' ? 0.0016 : 0.00075;
        const inSwing = scrollProgress >= 0.34 && scrollProgress <= 0.62 ? 1.0 : 0.35;
        const inClimax = scrollProgress >= 0.8 && scrollProgress <= 0.9 ? 0.0038 : 0;
        const velBoost = Math.min(0.0075, Math.abs(scrollVelocity) * 0.016) * inSwing;
        const portalBoost = portalSurge * 0.022;
        const targetX = base + velBoost + portalBoost + inClimax;
        const targetY = (base + velBoost + portalBoost + inClimax) * 0.65;
        caEffect.offset.x = THREE.MathUtils.damp(caEffect.offset.x, targetX, 8, delta);
        caEffect.offset.y = THREE.MathUtils.damp(caEffect.offset.y, targetY, 8, delta);
      }
    }

    const bloom = bloomRef.current;
    if (bloom) {
      const baseBloom = qt === 'high' ? 0.72 : 0.42;
      bloom.intensity = THREE.MathUtils.damp(
        bloom.intensity,
        baseBloom + portalSurge * 2.1,
        8,
        delta
      );
    }
  });

  if (qualityTier === 'low') {
    return null;
  }

  return (
    <EffectComposer multisampling={0}>
      <Bloom
        ref={bloomRef}
        intensity={qualityTier === 'high' ? 0.72 : 0.42}
        luminanceThreshold={0.7}
        mipmapBlur
      />
      <Noise opacity={qualityTier === 'high' ? 0.025 : 0} />
      <ChromaticAberration
        ref={caRef}
        offset={reducedMotion ? new THREE.Vector2(0, 0) : baseOffset}
        radialModulation
        modulationOffset={0.18}
      />
      <Vignette eskil={false} offset={0.22} darkness={0.72} />
    </EffectComposer>
  );
}

function LazySceneDirector() {
  const p = useStore((s) => s.scrollProgress);
  const activeScene = useStore((s) => s.activeScene);

  // Lazy-mount each scene around its active scroll range to cap GPU draw calls and defer chunks.
  const showS1 = p <= 0.28;
  const showS2 = p >= 0.14 && p <= 0.42;
  const showS3 = p >= 0.29 && p <= 0.66;
  const showS4 = p >= 0.54 && p <= 0.86;
  const showS5 = p >= 0.74 && p <= 0.95;
  const showS6 = p >= 0.84;
  const showS7 = p >= 0.91;

  return (
    <>
      {showS1 && (
        <Scene3DErrorBoundary sceneId="S1">
          <S1Hero />
        </Scene3DErrorBoundary>
      )}
      <Suspense fallback={<Scene3DSuspenseBeacon label={activeScene.title} />}>
        {showS2 && (
          <Scene3DErrorBoundary sceneId="S2">
            <S2Origin />
          </Scene3DErrorBoundary>
        )}
        {showS3 && (
          <Scene3DErrorBoundary sceneId="S3">
            <S3WebSwing />
          </Scene3DErrorBoundary>
        )}
        {showS4 && (
          <Scene3DErrorBoundary sceneId="S4">
            <S4Hub />
          </Scene3DErrorBoundary>
        )}
        {showS5 && (
          <Scene3DErrorBoundary sceneId="S5">
            <S5Climax />
          </Scene3DErrorBoundary>
        )}
        {showS6 && (
          <Scene3DErrorBoundary sceneId="S6">
            <S6Contact />
          </Scene3DErrorBoundary>
        )}
        {showS7 && (
          <Scene3DErrorBoundary sceneId="S7">
            <S7Credits />
          </Scene3DErrorBoundary>
        )}
      </Suspense>
    </>
  );
}

export default function SceneCanvas() {
  const setStaticFallback = useStore((s) => s.setStaticFallback);
  const setWebglReason = useStore((s) => s.setWebglReason);
  const setCanvasReady = useStore((s) => s.setCanvasReady);
  const lazySceneLoading = useStore((s) => s.lazySceneLoading);
  const qualityTier = useStore((s) => s.qualityTier);
  const [retryKey, setRetryKey] = useState(0);
  const maxDpr = qualityTier === 'high' ? 1.5 : qualityTier === 'medium' ? 1.25 : 1;

  const webglCheck = useMemo(() => checkWebGLSupport(), []);

  useEffect(() => {
    if (!webglCheck.supported) {
      console.warn('[SPIDERVERSE] WebGL context check failed:', webglCheck.reason);
      setWebglReason(webglCheck.reason ?? 'WebGL context creation returned null.');
      setStaticFallback(true);
      setCanvasReady(true);
    }
  }, [webglCheck, setWebglReason, setStaticFallback, setCanvasReady]);

  if (!webglCheck.supported) {
    return <StaticBackdrop webglUnavailableReason={webglCheck.reason} />;
  }

  return (
    <SceneErrorBoundary
      sceneName="WebGL Stage"
      onSkipIntro={() => {
        setRetryKey((k) => k + 1);
      }}
    >
      <div className="fixed inset-0 z-0 h-full w-full" aria-hidden="true">
        <Canvas
          key={retryKey}
          dpr={[1, maxDpr]}
          camera={{ position: [0, 3.2, 34], fov: 50, near: 0.1, far: 280 }}
          onCreated={({ gl }) => {
            gl.domElement.dataset.mainCanvas = 'true';
            setCanvasReady(true);
            gl.domElement.addEventListener(
              'webglcontextlost',
              (e) => {
                e.preventDefault();
                setWebglReason('WebGL GPU context was lost.');
                setStaticFallback(true);
              },
              { once: true }
            );
          }}
          gl={{
            antialias: true,
            preserveDrawingBuffer: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
        >
          <Scene3DErrorBoundary sceneId="Stage">
            <PlaceholderStage />
          </Scene3DErrorBoundary>
          <Scene3DErrorBoundary sceneId="SpiderSwarm3D">
            <SpiderSwarm3D />
          </Scene3DErrorBoundary>
          <LazySceneDirector />
          <Scene3DErrorBoundary sceneId="PostEffects">
            <PostEffects />
          </Scene3DErrorBoundary>
        </Canvas>
      </div>
      {lazySceneLoading && <SceneSuspenseFallback label={lazySceneLoading} />}
      <CanvasSceneErrorBanner onRetry={() => setRetryKey((k) => k + 1)} />
    </SceneErrorBoundary>
  );
}
