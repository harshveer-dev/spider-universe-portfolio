import { useStore } from '../state/useStore';

interface StaticBackdropProps {
  webglUnavailableReason?: string | null;
}

/**
 * Lightweight 2D atmospheric fallback backdrop used when WebGL is unavailable,
 * lost on low-memory mobile GPUs, or toggled manually via HUD "LITE" mode.
 */
export function StaticBackdrop({ webglUnavailableReason = null }: StaticBackdropProps) {
  const activeScene = useStore((s) => s.activeScene);
  const themeMode = useStore((s) => s.themeMode);
  const storeWebglReason = useStore((s) => s.webglReason);
  const setWebglReason = useStore((s) => s.setWebglReason);
  const completeIntro = useStore((s) => s.completeIntro);

  const displayReason = webglUnavailableReason ?? storeWebglReason;

  const isDawn = activeScene.id === 'S6';
  const primaryGlow = isDawn
    ? '#FFB347'
    : themeMode === 'symbiote'
      ? '#7B2CFF'
      : activeScene.accent;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-colors duration-700"
      style={{
        background: isDawn
          ? 'radial-gradient(circle at 50% 62%, rgba(255,179,71,0.34), #191217 55%, #05060A 100%)'
          : `radial-gradient(circle at 50% 42%, ${primaryGlow}24, #0B1026 52%, #05060A 100%)`,
      }}
    >
      {/* Subtle geometric web grid */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(25,230,255,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(25,230,255,0.16) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Comic halftone vignette accent */}
      <div
        className="absolute inset-0 opacity-15"
        style={{
          backgroundImage: `radial-gradient(${primaryGlow} 1.2px, transparent 1.2px)`,
          backgroundSize: '20px 20px',
        }}
      />

      {displayReason && (
        <div className="pointer-events-auto fixed bottom-20 left-1/2 z-30 w-[min(92vw,460px)] -translate-x-1/2 rounded border border-[var(--neon-cyan)]/45 bg-[var(--void)]/90 px-4 py-3 text-center backdrop-blur-md">
          <p
            className="text-[10px] tracking-[0.22em] text-[var(--neon-cyan)]"
            style={{ fontFamily: 'var(--font-tech)' }}
          >
            STATIC HERO MODE // WEBGL UNAVAILABLE
          </p>
          <p className="mt-1 text-xs text-[var(--web-white)]/80">
            3D WebGL is unavailable in this browser ({displayReason}). Timeline chapters and lore remain interactive.
          </p>
          <button
            type="button"
            onClick={() => {
              setWebglReason(null);
              completeIntro();
            }}
            className="mt-2.5 rounded border border-white/25 bg-white/10 px-3 py-1 text-[10px] tracking-[0.18em] text-[var(--web-white)] hover:bg-white/20"
            style={{ fontFamily: 'var(--font-tech)' }}
          >
            DISMISS NOTICE
          </button>
        </div>
      )}
    </div>
  );
}
