import { useEffect, useState } from 'react';
import { useStore } from '../state/useStore';
import { checkWebGLSupport } from '../utils/webglSupport';

/**
 * Development-only telemetry overlay toggled with the 'D' key.
 * Displays loader progress %, loaded/failed asset lists, current scrollProgress, and FPS.
 */
export function DevDebugOverlay() {
  const [open, setOpen] = useState(false);

  const loadPercent = useStore((s) => s.loadPercent);
  const introComplete = useStore((s) => s.introComplete);
  const loaderFailsafeTriggered = useStore((s) => s.loaderFailsafeTriggered);
  const loadedAssets = useStore((s) => s.loadedAssets);
  const failedAssets = useStore((s) => s.failedAssets);
  const scrollProgress = useStore((s) => s.scrollProgress);
  const activeScene = useStore((s) => s.activeScene);
  const fps = useStore((s) => s.fps);
  const qualityTier = useStore((s) => s.qualityTier);
  const staticFallback = useStore((s) => s.staticFallback);

  useEffect(() => {
    if (!import.meta.env.DEV) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')
      ) {
        return;
      }
      if (e.key.toLowerCase() === 'd') {
        setOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!import.meta.env.DEV || !open) {
    return null;
  }

  const webgl = checkWebGLSupport();

  return (
    <aside
      aria-label="Development Debug Overlay"
      className="pointer-events-auto fixed bottom-16 left-4 z-50 w-80 max-w-[92vw] rounded border border-[var(--neon-cyan)]/50 bg-[var(--void)]/95 p-3.5 text-[11px] text-[var(--web-white)] shadow-2xl backdrop-blur-md md:left-8"
      style={{ fontFamily: 'var(--font-tech)' }}
    >
      <div className="flex items-center justify-between border-b border-white/10 pb-2">
        <span className="tracking-[0.2em] text-[var(--neon-cyan)]">DEV DEBUG [D]</span>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded border border-white/20 px-1.5 py-0.5 text-[9px] tracking-[0.14em] text-white/80 hover:border-white/50"
        >
          CLOSE
        </button>
      </div>

      <dl className="mt-2.5 grid grid-cols-2 gap-x-2 gap-y-1 text-[10px]">
        <dt className="text-white/55">LOADER</dt>
        <dd className="text-right">
          {loadPercent}% {introComplete ? '(DONE)' : '(LOADING)'}
          {loaderFailsafeTriggered ? ' · FAILSAFE' : ''}
        </dd>

        <dt className="text-white/55">SCROLL PROGRESS</dt>
        <dd className="text-right">{scrollProgress.toFixed(4)}</dd>

        <dt className="text-white/55">SCENE</dt>
        <dd className="text-right">
          {activeScene.id} · {activeScene.chapter}
        </dd>

        <dt className="text-white/55">FPS / TIER</dt>
        <dd className="text-right">
          {fps} FPS · {qualityTier.toUpperCase()}
        </dd>

        <dt className="text-white/55">WEBGL</dt>
        <dd className="text-right">
          {staticFallback
            ? 'FALLBACK'
            : webgl.supported
              ? (webgl.contextName ?? 'OK').toUpperCase()
              : 'UNAVAILABLE'}
        </dd>
      </dl>

      <div className="mt-2.5 border-t border-white/10 pt-2 text-[10px]">
        <p className="tracking-[0.14em] text-[var(--neon-cyan)]">
          LOADED ASSETS ({loadedAssets.length})
        </p>
        <ul className="mt-1 max-h-20 overflow-y-auto text-[9px] text-white/75">
          {loadedAssets.length === 0 ? (
            <li className="text-white/40">Procedural / pending asset records...</li>
          ) : (
            loadedAssets.map((item) => (
              <li key={item} className="truncate">
                ✓ {item}
              </li>
            ))
          )}
        </ul>

        <p className="mt-2 tracking-[0.14em] text-[var(--spider-red)]">
          FAILED ASSETS ({failedAssets.length})
        </p>
        <ul className="mt-1 max-h-16 overflow-y-auto text-[9px] text-[var(--spider-red)]/90">
          {failedAssets.length === 0 ? (
            <li className="text-white/45">None</li>
          ) : (
            failedAssets.map((item) => (
              <li key={item} className="truncate">
                ✕ {item}
              </li>
            ))
          )}
        </ul>
      </div>
    </aside>
  );
}
