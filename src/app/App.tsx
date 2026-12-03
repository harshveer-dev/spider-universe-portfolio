import { lazy, Suspense, useEffect, useRef } from 'react';
import { CollectibleSpider } from '../components/CollectibleSpider';
import { Cursor } from '../components/Cursor';
import { DevDebugOverlay } from '../components/DevDebugOverlay';
import { Grain } from '../components/Grain';
import { HUD } from '../components/HUD';
import { Letterbox } from '../components/Letterbox';
import {
  SceneErrorBoundary,
  SceneSuspenseFallback,
} from '../components/SceneErrorBoundary';
import { SpiderSense } from '../components/SpiderSense';
import { SpiderSwarm } from '../components/SpiderSwarm';
import { StaticBackdrop } from '../components/StaticBackdrop';
import { useAudio } from '../hooks/useAudio';
import { useEasterEggs } from '../hooks/useEasterEggs';
import { usePerformanceMonitor } from '../hooks/usePerformanceMonitor';
import { useScrollProgress } from '../hooks/useScrollProgress';
import S0Loader from '../scenes/S0Loader';
import { SCENE_CHAPTERS, useStore } from '../state/useStore';
import { getCurrentPath, parseRoute } from './routes';

const SceneCanvas = lazy(() => import('../three/SceneCanvas'));
const S1HeroTitle = lazy(() => import('../scenes/S1HeroTitle'));
const S2OriginCaptions = lazy(() => import('../scenes/S2OriginCaptions'));
const S3SkillOverlay = lazy(() => import('../scenes/S3SkillOverlay'));
const S4HubOverlay = lazy(() => import('../scenes/S4HubOverlay'));
const S5ClimaxOverlay = lazy(() => import('../scenes/S5ClimaxOverlay'));
const S6ContactOverlay = lazy(() => import('../scenes/S6ContactOverlay'));
const S7CreditsOverlay = lazy(() => import('../scenes/S7CreditsOverlay'));
const ParticleDebugPanel = lazy(() => import('../components/ParticleDebugPanel'));
const PortalTransition = lazy(() => import('../components/PortalTransition'));
const DimensionPage = lazy(() => import('../dimensions/DimensionPage'));
const EpisodesPage = lazy(() => import('../scenes/EpisodesPage'));
const SecretPage = lazy(() => import('../scenes/SecretPage'));
const WebRunnerGame = lazy(() => import('../components/WebRunnerGame'));

function HomeTimelineView() {
  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const scrollProgress = useStore((s) => s.scrollProgress);
  const activeScene = useStore((s) => s.activeScene);
  const debugPanelOpen = useStore((s) => s.debugPanelOpen);
  const staticFallback = useStore((s) => s.staticFallback);

  useScrollProgress(scrollTrackRef);

  return (
    <>
      {staticFallback ? (
        <StaticBackdrop />
      ) : (
        <SceneErrorBoundary sceneName="3D Canvas">
          <Suspense fallback={<SceneSuspenseFallback label="3D Stage" />}>
            <SceneCanvas />
          </Suspense>
        </SceneErrorBoundary>
      )}

      <SceneErrorBoundary sceneName="S0 Loader" compact>
        <S0Loader />
      </SceneErrorBoundary>

      {scrollProgress <= 0.24 && (
        <SceneErrorBoundary sceneName="S1 Hero Title" compact>
          <Suspense fallback={<SceneSuspenseFallback label="S1 Hero Title" />}>
            <S1HeroTitle />
          </Suspense>
        </SceneErrorBoundary>
      )}

      {scrollProgress >= 0.16 && scrollProgress <= 0.39 && (
        <SceneErrorBoundary sceneName="S2 Origin" compact>
          <Suspense fallback={<SceneSuspenseFallback label="S2 Origin" />}>
            <S2OriginCaptions />
          </Suspense>
        </SceneErrorBoundary>
      )}

      {scrollProgress >= 0.32 && scrollProgress <= 0.64 && (
        <SceneErrorBoundary sceneName="S3 Web Swing" compact>
          <Suspense fallback={<SceneSuspenseFallback label="S3 Web Swing" />}>
            <S3SkillOverlay />
          </Suspense>
        </SceneErrorBoundary>
      )}

      {scrollProgress >= 0.56 && scrollProgress <= 0.84 && (
        <SceneErrorBoundary sceneName="S4 Multiverse Hub" compact>
          <Suspense fallback={<SceneSuspenseFallback label="S4 Multiverse Hub" />}>
            <S4HubOverlay />
          </Suspense>
        </SceneErrorBoundary>
      )}

      {scrollProgress >= 0.76 && scrollProgress <= 0.94 && (
        <SceneErrorBoundary sceneName="S5 Climax" compact>
          <Suspense fallback={<SceneSuspenseFallback label="S5 Climax" />}>
            <S5ClimaxOverlay />
          </Suspense>
        </SceneErrorBoundary>
      )}

      {scrollProgress >= 0.86 && scrollProgress <= 0.99 && (
        <SceneErrorBoundary sceneName="S6 Contact" compact>
          <Suspense fallback={<SceneSuspenseFallback label="S6 Contact" />}>
            <S6ContactOverlay />
          </Suspense>
        </SceneErrorBoundary>
      )}

      {scrollProgress >= 0.93 && (
        <SceneErrorBoundary sceneName="S7 Credits" compact>
          <Suspense fallback={<SceneSuspenseFallback label="S7 Credits" />}>
            <S7CreditsOverlay />
          </Suspense>
        </SceneErrorBoundary>
      )}

      {(debugPanelOpen || activeScene.id === 'S4') && (
        <SceneErrorBoundary sceneName="Particle Debug Panel" compact>
          <Suspense fallback={<SceneSuspenseFallback label="Particle Lab" />}>
            <ParticleDebugPanel />
          </Suspense>
        </SceneErrorBoundary>
      )}

      <CollectibleSpider />
      <Letterbox />
      <HUD />

      <main
        ref={scrollTrackRef}
        aria-label="SPIDERVERSE scroll timeline"
        className="pointer-events-none relative z-10 h-[900vh] w-full"
      >
        {SCENE_CHAPTERS.map((scene) => {
          const spanVh = (scene.end - scene.start) * 900;
          const topVh = scene.start * 900;
          return (
            <section
              key={scene.id}
              id={`scene-${scene.id.toLowerCase()}`}
              aria-label={`${scene.chapter}: ${scene.title}`}
              aria-current={activeScene.id === scene.id ? 'true' : undefined}
              className="absolute inset-x-0"
              style={{ top: `${topVh}vh`, height: `${spanVh}vh` }}
            />
          );
        })}
      </main>
    </>
  );
}

export function App() {
  const themeMode = useStore((s) => s.themeMode);
  const currentPath = useStore((s) => s.currentPath);
  const portalActive = useStore((s) => s.portalTransition.active);
  const webRunnerOpen = useStore((s) => s.webRunnerOpen);
  const toastMessage = useStore((s) => s.toastMessage);
  const clearToast = useStore((s) => s.clearToast);
  const setCurrentPath = useStore((s) => s.setCurrentPath);

  usePerformanceMonitor();
  useAudio();
  useEasterEggs();

  useEffect(() => {
    document.documentElement.dataset.theme = themeMode;
  }, [themeMode]);

  useEffect(() => {
    const handlePopState = () => setCurrentPath(getCurrentPath());
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [setCurrentPath]);

  useEffect(() => {
    if (!toastMessage) return;
    const id = window.setTimeout(clearToast, 3400);
    return () => window.clearTimeout(id);
  }, [toastMessage, clearToast]);

  const parsedRoute = parseRoute(currentPath);

  return (
    <div className="relative min-h-screen bg-[var(--bg-primary)] text-[var(--web-white)] selection:bg-[var(--spider-red)] selection:text-white">
      <a
        href="#chapter-nav"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded focus:border focus:border-[var(--neon-cyan)] focus:bg-[var(--void)] focus:px-3 focus:py-2 focus:text-xs focus:text-white"
        style={{ fontFamily: 'var(--font-tech)' }}
      >
        SKIP TO CHAPTER TIMELINE
      </a>

      <SceneErrorBoundary sceneName={`Route ${parsedRoute.page}`}>
        <Suspense fallback={<SceneSuspenseFallback label={`${parsedRoute.page} View`} />}>
          {parsedRoute.page === 'dimension' && (
            <DimensionPage dimensionId={parsedRoute.dimensionId} />
          )}
          {parsedRoute.page === 'episodes' && <EpisodesPage />}
          {parsedRoute.page === 'secret' && <SecretPage />}
          {parsedRoute.page === 'home' && <HomeTimelineView />}
        </Suspense>
      </SceneErrorBoundary>

      <SpiderSwarm />
      <Grain />
      <Cursor />
      <SpiderSense />

      {portalActive && (
        <SceneErrorBoundary sceneName="Portal Transition" compact>
          <Suspense fallback={<SceneSuspenseFallback label="Multiverse Portal" />}>
            <PortalTransition />
          </Suspense>
        </SceneErrorBoundary>
      )}

      {webRunnerOpen && (
        <SceneErrorBoundary sceneName="Web Runner" compact>
          <Suspense fallback={<SceneSuspenseFallback label="Web Runner" />}>
            <WebRunnerGame />
          </Suspense>
        </SceneErrorBoundary>
      )}

      {import.meta.env.DEV && <DevDebugOverlay />}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed top-6 left-1/2 z-50 -translate-x-1/2 rounded border border-[var(--neon-cyan)]/60 bg-[var(--void)]/92 px-4 py-2 text-center text-[11px] tracking-[0.2em] text-[var(--neon-cyan)] shadow-xl backdrop-blur-md"
          style={{ fontFamily: 'var(--font-tech)' }}
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default App;
