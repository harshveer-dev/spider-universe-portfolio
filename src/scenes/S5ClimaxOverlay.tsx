import { useStore } from '../state/useStore';

interface StatMilestone {
  label: string;
  target: number;
  suffix: string;
  accent: string;
}

const ACHIEVEMENTS: readonly StatMilestone[] = [
  { label: 'INTERACTIVE BUILDS', target: 42, suffix: '+', accent: '#19E6FF' },
  { label: 'FRAME RATE TARGET', target: 60, suffix: ' FPS', accent: '#E0182D' },
  { label: 'PARALLEL REALMS', target: 5, suffix: '', accent: '#7B2CFF' },
  { label: 'GPU PARTICLES', target: 120, suffix: 'K', accent: '#FFB347' },
];

const TIMELINE_BEATS = [
  { year: '2022', role: 'WEB ARCHITECTURE' },
  { year: '2024', role: 'SPATIAL 3D & WEBGL' },
  { year: '2025', role: 'SHADER PIPELINES' },
  { year: '2026', role: 'SPIDERVERSE FILM' },
] as const;

export default function S5ClimaxOverlay() {
  const scrollProgress = useStore((s) => s.scrollProgress);
  const reducedMotion = useStore((s) => s.reducedMotion);

  if (scrollProgress < 0.798 || scrollProgress > 0.905) {
    return null;
  }

  const localT = Math.min(1, Math.max(0, (scrollProgress - 0.8) / 0.085));
  const wipeWidth = Math.min(100, Math.round(localT * 100));
  const glitchShift = reducedMotion ? 0 : Math.sin(scrollProgress * 320) * 3;

  return (
    <section
      aria-label="S5 Climax Achievements and Timeline"
      className="pointer-events-none fixed inset-0 z-25 flex flex-col items-center justify-center px-4"
    >
      {/* Comic halftone diagonal wipe bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-1/2 -z-10 h-44 -translate-y-1/2 opacity-20"
        style={{
          clipPath: `inset(0 ${100 - wipeWidth}% 0 0)`,
          backgroundImage: 'radial-gradient(#E0182D 2px, transparent 2px)',
          backgroundSize: '14px 14px',
        }}
      />

      <div className="pointer-events-auto w-full max-w-3xl rounded border border-white/15 bg-[var(--void)]/88 p-5 shadow-2xl backdrop-blur-md sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p
            className="text-[10px] tracking-[0.28em] text-[var(--spider-red)]"
            style={{ fontFamily: 'var(--font-tech)' }}
          >
            ACT V // CLIMAX TELEMETRY
          </p>
          <span
            className="text-[10px] tracking-[0.2em] text-[var(--neon-cyan)]"
            style={{ fontFamily: 'var(--font-tech)' }}
          >
            HALFTONE WIPE {wipeWidth}%
          </span>
        </div>

        <h2
          className="mt-1 text-3xl tracking-[0.06em] text-[var(--web-white)] sm:text-5xl"
          style={{
            fontFamily: 'var(--font-display)',
            textShadow: `${glitchShift}px 0 0 #E0182D, ${-glitchShift}px 0 0 #19E6FF`,
          }}
        >
          IMPACT ACROSS EVERY FRAME
        </h2>

        {/* Count-Up Achievements Grid */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {ACHIEVEMENTS.map((item) => {
            const val = Math.round(item.target * Math.min(1, localT * 1.25));
            return (
              <div
                key={item.label}
                data-spider-sense="true"
                className="rounded border border-white/10 bg-[var(--navy)]/60 p-3 transition hover:border-white/35"
              >
                <div
                  className="text-2xl leading-none sm:text-3xl"
                  style={{ fontFamily: 'var(--font-tech)', color: item.accent }}
                >
                  {val}
                  {item.suffix}
                </div>
                <p className="mt-1.5 text-[10px] tracking-[0.16em] text-[var(--web-white)]/75">
                  {item.label}
                </p>
              </div>
            );
          })}
        </div>

        {/* Career Timeline Milestones */}
        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/10 pt-3 sm:grid-cols-4">
          {TIMELINE_BEATS.map((beat, idx) => {
            const unlocked = localT >= idx * 0.22;
            return (
              <div
                key={beat.year}
                className={`rounded border px-2.5 py-2 transition-opacity duration-300 ${
                  unlocked
                    ? 'border-[var(--neon-cyan)]/35 bg-white/5 opacity-100'
                    : 'border-white/5 opacity-35'
                }`}
              >
                <span
                  className="text-[10px] tracking-[0.2em] text-[var(--neon-cyan)]"
                  style={{ fontFamily: 'var(--font-tech)' }}
                >
                  {beat.year}
                </span>
                <p className="mt-0.5 text-xs font-medium text-[var(--web-white)]">{beat.role}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
