import { useEffect, useRef } from 'react';
import { SCENE_CHAPTERS, useStore } from '../state/useStore';
import { capturePosterFrame } from '../utils/posterScreenshot';

const TOTAL_FILM_SECONDS = 180;

function formatTimecode(progress: number): string {
  const totalSec = Math.min(
    TOTAL_FILM_SECONDS,
    Math.max(0, Math.round(progress * TOTAL_FILM_SECONDS))
  );
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `00:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function HUD() {
  const activeScene = useStore((s) => s.activeScene);
  const timecodeSecond = useStore((s) => Math.floor(s.scrollProgress * TOTAL_FILM_SECONDS));
  const letterboxEnabled = useStore((s) => s.letterboxEnabled);
  const themeMode = useStore((s) => s.themeMode);
  const debugPanelOpen = useStore((s) => s.debugPanelOpen);
  const muted = useStore((s) => s.muted);
  const staticFallback = useStore((s) => s.staticFallback);
  const collectedCount = useStore((s) => s.collectedSpiders.length);
  const secretUnlocked = useStore((s) => s.secretUnlocked);
  const fps = useStore((s) => s.fps);
  const qualityTier = useStore((s) => s.qualityTier);
  const toggleLetterbox = useStore((s) => s.toggleLetterbox);
  const toggleThemeMode = useStore((s) => s.toggleThemeMode);
  const toggleDebugPanel = useStore((s) => s.toggleDebugPanel);
  const toggleStaticFallback = useStore((s) => s.toggleStaticFallback);
  const toggleMute = useStore((s) => s.toggleMute);
  const navigate = useStore((s) => s.navigate);
  const scrollToProgress = useStore((s) => s.scrollToProgress);

  const progressFillRef = useRef<HTMLDivElement>(null);
  const progressTextRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const syncBar = (p: number) => {
      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }
      if (progressTextRef.current) {
        progressTextRef.current.textContent = `${Math.round(p * 100)
          .toString()
          .padStart(3, '0')}%`;
      }
    };

    syncBar(useStore.getState().scrollProgress);
    return useStore.subscribe((state) => {
      syncBar(state.scrollProgress);
    });
  }, []);

  const displayTimecode = formatTimecode(timecodeSecond / TOTAL_FILM_SECONDS);
  const vaultReady = secretUnlocked || collectedCount >= SCENE_CHAPTERS.length;

  return (
    <header
      className="pointer-events-none fixed inset-0 z-40 flex flex-col justify-between px-4 transition-[padding] duration-300 md:px-8"
      style={{
        paddingTop: 'calc(var(--letterbox-h, 0px) + 12px)',
        paddingBottom: 'calc(var(--letterbox-h, 0px) + 12px)',
      }}
    >
      {/* Top Telemetry Bar */}
      <div className="flex items-start justify-between gap-2">
        {/* Original S-web mark + Active Chapter */}
        <div className="pointer-events-auto flex items-center gap-3 rounded border border-white/10 bg-[var(--void)]/75 px-3 py-2 backdrop-blur-md">
          <svg
            viewBox="0 0 36 36"
            className="h-7 w-7 shrink-0 text-[var(--accent-primary)]"
            role="img"
            aria-label="SPIDERVERSE original S-web emblem"
          >
            <polygon
              points="18,2 32,10 32,26 18,34 4,26 4,10"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M24 10 L13 10 L10 15 L23 18 L26 23 L23 27 L12 27"
              fill="none"
              stroke="#E8ECF5"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M18 2 L18 34 M4 10 L32 26 M32 10 L4 26"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.35"
              strokeWidth="0.9"
            />
          </svg>

          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <span
                className="text-xs tracking-[0.22em] text-[var(--accent-secondary)]"
                style={{ fontFamily: 'var(--font-tech)' }}
              >
                {activeScene.chapter}
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)]" />
              <span className="text-[11px] uppercase tracking-[0.16em] text-[var(--web-white)]/80">
                {activeScene.id}
              </span>
            </div>
            <h1
              className="mt-0.5 text-lg leading-none tracking-[0.08em] text-[var(--web-white)] md:text-2xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {activeScene.title}
            </h1>
            <p className="hidden text-[11px] tracking-[0.12em] text-[var(--web-white)]/85 sm:block">
              {activeScene.subtitle}
            </p>
          </div>
        </div>

        {/* Timecode + Global Controls */}
        <div className="pointer-events-auto flex flex-col items-end gap-1.5">
          <div className="flex items-center gap-2.5 rounded border border-white/10 bg-[var(--void)]/80 px-3 py-1.5 backdrop-blur-md">
            <div className="text-right">
              <div
                className="text-sm font-bold tracking-[0.16em] text-[var(--web-white)] md:text-base"
                style={{ fontFamily: 'var(--font-tech)' }}
                aria-label="Film timecode"
              >
                {displayTimecode}
              </div>
              <div className="flex items-center justify-end gap-2 text-[10px] tracking-[0.14em] text-[var(--web-white)]/80">
                <span ref={progressTextRef}>000%</span>
                <span>·</span>
                <span>{staticFallback ? 'LITE' : `${fps} FPS`}</span>
                <span className="hidden sm:inline">· {qualityTier.toUpperCase()}</span>
              </div>
            </div>
          </div>

          <div className="flex max-w-[260px] flex-wrap justify-end gap-1 sm:max-w-none">
            <button
              type="button"
              onClick={toggleMute}
              aria-pressed={muted}
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              className="rounded border border-white/15 bg-[var(--void)]/80 px-2 py-1 text-[10px] tracking-[0.14em] text-[var(--web-white)]/90 transition hover:border-[var(--neon-cyan)]"
              style={{ fontFamily: 'var(--font-tech)' }}
            >
              {muted ? 'MUTED' : 'SOUND'}
            </button>
            <button
              type="button"
              onClick={toggleLetterbox}
              aria-pressed={letterboxEnabled}
              aria-label="Toggle 2.39:1 letterbox bars"
              className="rounded border border-white/15 bg-[var(--void)]/80 px-2 py-1 text-[10px] tracking-[0.14em] text-[var(--web-white)]/85 transition hover:border-[var(--accent-secondary)]"
              style={{ fontFamily: 'var(--font-tech)' }}
            >
              2.39:1
            </button>
            <button
              type="button"
              onClick={toggleThemeMode}
              aria-pressed={themeMode === 'symbiote'}
              aria-label="Switch between Classic and Symbiote palette"
              className="rounded border border-white/15 bg-[var(--void)]/80 px-2 py-1 text-[10px] tracking-[0.14em] text-[var(--web-white)]/85 transition hover:border-[var(--accent-primary)]"
              style={{ fontFamily: 'var(--font-tech)' }}
            >
              {themeMode === 'symbiote' ? 'SYMBIOTE' : 'CLASSIC'}
            </button>
            <button
              type="button"
              onClick={capturePosterFrame}
              aria-label="Export poster screenshot with timecode"
              className="hidden rounded border border-white/15 bg-[var(--void)]/80 px-2 py-1 text-[10px] tracking-[0.14em] text-[var(--web-white)]/85 transition hover:border-[var(--neon-cyan)] sm:inline-block"
              style={{ fontFamily: 'var(--font-tech)' }}
            >
              POSTER
            </button>
            <button
              type="button"
              onClick={() => navigate('/episodes')}
              aria-label="Open Episodes dev-log"
              className="rounded border border-white/15 bg-[var(--void)]/80 px-2 py-1 text-[10px] tracking-[0.14em] text-[var(--web-white)]/85 transition hover:border-[var(--neon-cyan)]"
              style={{ fontFamily: 'var(--font-tech)' }}
            >
              EPISODES
            </button>
            <button
              type="button"
              onClick={() => navigate('/secret')}
              aria-label={`Spider collectibles ${collectedCount} of 8`}
              className={`rounded border px-2 py-1 text-[10px] tracking-[0.14em] transition ${
                vaultReady
                  ? 'border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/20 text-[var(--neon-cyan)]'
                  : 'border-white/15 bg-[var(--void)]/80 text-[var(--web-white)]/80 hover:border-[var(--spider-red)]'
              }`}
              style={{ fontFamily: 'var(--font-tech)' }}
            >
              🕷 {collectedCount}/8
            </button>
            <button
              type="button"
              onClick={toggleStaticFallback}
              aria-pressed={staticFallback}
              aria-label="Toggle lightweight static backdrop mode"
              className="rounded border border-white/15 bg-[var(--void)]/80 px-2 py-1 text-[10px] tracking-[0.14em] text-[var(--web-white)]/90 transition hover:border-[var(--neon-cyan)]"
              style={{ fontFamily: 'var(--font-tech)' }}
            >
              {staticFallback ? 'LITE' : '3D'}
            </button>
            <button
              type="button"
              onClick={toggleDebugPanel}
              aria-pressed={debugPanelOpen}
              aria-label="Toggle ParticleModel Leva tuner"
              className="hidden rounded border border-white/15 bg-[var(--void)]/80 px-2 py-1 text-[10px] tracking-[0.14em] text-[var(--web-white)]/85 transition hover:border-[var(--neon-cyan)] sm:inline-block"
              style={{ fontFamily: 'var(--font-tech)' }}
            >
              TUNER
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Chapter Rail Scrubber */}
      <nav
        id="chapter-nav"
        aria-label="Film chapter timeline"
        className="pointer-events-auto flex flex-col gap-2 rounded border border-white/10 bg-[var(--void)]/75 px-3 py-2 backdrop-blur-md"
      >
        <div className="relative h-1 w-full overflow-hidden rounded-full bg-white/10">
          <div
            ref={progressFillRef}
            className="h-full w-full origin-left bg-gradient-to-r from-[var(--spider-red)] via-[var(--neon-cyan)] to-[var(--gold-dawn)]"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>

        <div className="flex items-center justify-between gap-1 overflow-x-auto">
          {SCENE_CHAPTERS.map((scene) => {
            const isActive = scene.id === activeScene.id;
            const targetP = scene.start === 0 ? 0 : scene.start + 0.008;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => scrollToProgress?.(targetP)}
                aria-current={isActive ? 'step' : undefined}
                aria-label={`Jump to ${scene.chapter}: ${scene.title}`}
                className={`flex shrink-0 items-center gap-1.5 rounded px-2 py-1 text-[10px] tracking-[0.14em] transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--neon-cyan)] ${
                  isActive
                    ? 'bg-white/14 text-[var(--web-white)]'
                    : 'text-[var(--web-white)]/75 hover:text-[var(--web-white)]'
                }`}
                style={{ fontFamily: 'var(--font-tech)' }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor: isActive ? scene.accent : 'rgba(232,236,245,0.28)',
                  }}
                />
                <span>{scene.id}</span>
                <span className="hidden lg:inline">{scene.title}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
