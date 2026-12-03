import { useStore } from '../state/useStore';

export default function S1HeroTitle() {
  const scrollProgress = useStore((s) => s.scrollProgress);
  const introComplete = useStore((s) => s.introComplete);
  const introDismissed = useStore((s) => s.introDismissed);
  const themeMode = useStore((s) => s.themeMode);

  if ((!introDismissed && scrollProgress < 0.045) || scrollProgress > 0.21) {
    return null;
  }

  // Visible immediately once S0 dismisses at top (p >= 0) and fades smoothly across 0.165 -> 0.20.
  const enterAlpha =
    introComplete && introDismissed
      ? 1
      : Math.min(1, Math.max(0, (scrollProgress - 0.04) / 0.035));
  const exitAlpha = Math.min(1, Math.max(0, (0.2 - scrollProgress) / 0.035));
  const opacity = Math.min(enterAlpha, exitAlpha);

  const primaryGlow = themeMode === 'symbiote' ? '#7B2CFF' : '#E0182D';
  const secondaryGlow = themeMode === 'symbiote' ? '#E8ECF5' : '#19E6FF';

  return (
    <section
      aria-label="Hero Title Card"
      className="pointer-events-none fixed inset-0 z-25 flex flex-col items-center justify-center px-6 text-center"
      style={{ opacity }}
    >
      <div className="max-w-3xl">
        <p
          className="mb-2 text-[10px] tracking-[0.38em] text-[var(--accent-secondary)] sm:text-xs"
          style={{ fontFamily: 'var(--font-tech)' }}
        >
          PRODUCTION REEL // MULTIVERSE EDITION
        </p>

        <h2
          className="text-6xl leading-[0.88] tracking-[0.1em] text-[var(--web-white)] sm:text-8xl md:text-9xl"
          style={{
            fontFamily: 'var(--font-display)',
            textShadow: `-2px 0 18px ${primaryGlow}, 2px 0 18px ${secondaryGlow}`,
          }}
        >
          VEER
        </h2>

        <div className="mx-auto my-3 flex max-w-md items-center justify-center gap-3">
          <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[var(--accent-primary)]" />
          <span className="h-2 w-2 rotate-45 border border-[var(--accent-secondary)] bg-[var(--void)]" />
          <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[var(--accent-secondary)]" />
        </div>

        <p
          className="text-xs font-medium tracking-[0.26em] text-[var(--web-white)]/90 sm:text-sm md:text-base"
          style={{ fontFamily: 'var(--font-tech)' }}
        >
          VEER - A CREATIVE DEVELOPER FILM
        </p>
      </div>
    </section>
  );
}
