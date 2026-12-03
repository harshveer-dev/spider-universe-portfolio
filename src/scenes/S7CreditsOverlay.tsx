import { useState } from 'react';
import { useStore } from '../state/useStore';

const TECH_CREDITS = [
  'Vite + React + TypeScript',
  'Three.js + React Three Fiber + Drei',
  '@react-three/postprocessing',
  'GSAP ScrollTrigger + Lenis',
  'Framer Motion + Zustand + Howler',
  'Tailwind CSS + Custom GLSL Shaders',
] as const;

export default function S7CreditsOverlay() {
  const scrollProgress = useStore((s) => s.scrollProgress);
  const scrollToProgress = useStore((s) => s.scrollToProgress);
  const setWebRunnerOpen = useStore((s) => s.setWebRunnerOpen);
  const navigate = useStore((s) => s.navigate);
  const [eggDecoded, setEggDecoded] = useState(false);

  if (scrollProgress < 0.968) {
    return null;
  }

  return (
    <section
      aria-label="S7 Post-Credits and Easter Egg"
      className="pointer-events-none fixed inset-0 z-25 flex items-center justify-center px-4"
    >
      <div className="pointer-events-auto w-full max-w-xl rounded border border-white/15 bg-[var(--void)]/90 p-5 text-center shadow-2xl backdrop-blur-md sm:p-6">
        <p
          className="text-[10px] tracking-[0.28em] text-[var(--neon-cyan)]"
          style={{ fontFamily: 'var(--font-tech)' }}
        >
          ACT VII // END CREDITS
        </p>
        <h2
          className="mt-1 text-3xl tracking-[0.08em] text-[var(--web-white)] sm:text-5xl"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          VEER — A CREATIVE DEVELOPER FILM
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-1.5 text-xs text-[var(--web-white)]/80 sm:grid-cols-2">
          {TECH_CREDITS.map((item) => (
            <div key={item} className="rounded border border-white/10 bg-white/5 px-2.5 py-1.5">
              {item}
            </div>
          ))}
        </div>

        <p className="mt-3 text-xs text-[var(--web-white)]/65">
          Special thanks to the open-source Three.js &amp; shader craft community.
        </p>

        {/* Post-credits hidden easter egg */}
        <div className="mt-4 border-t border-white/10 pt-3">
          {!eggDecoded ? (
            <button
              type="button"
              data-spider-sense="true"
              onClick={() => setEggDecoded(true)}
              className="rounded border border-[var(--glitch-accent)]/60 bg-[var(--glitch-accent)]/15 px-3.5 py-1.5 text-[10px] tracking-[0.22em] text-[var(--web-white)] transition hover:bg-[var(--glitch-accent)]/30"
              style={{ fontFamily: 'var(--font-tech)' }}
            >
              // DECRYPT POST-CREDITS SIGNAL 042
            </button>
          ) : (
            <div className="rounded border border-[var(--neon-cyan)]/45 bg-[var(--navy)]/75 p-3 text-left">
              <p
                className="text-[10px] tracking-[0.22em] text-[var(--neon-cyan)]"
                style={{ fontFamily: 'var(--font-tech)' }}
              >
                ENCRYPTED TRANSMISSION UNLOCKED
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--web-white)]/90">
                &ldquo;Eight hidden spiders are woven across Acts 0 through VII. Collect all 8 (or input Konami ↑↑↓↓←→←→BA) to unlock Earth-042.&rdquo;
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setWebRunnerOpen(true)}
                  className="rounded border border-[var(--spider-red)]/60 bg-[var(--spider-red)]/20 px-2.5 py-1 text-[10px] tracking-[0.16em] text-white"
                  style={{ fontFamily: 'var(--font-tech)' }}
                >
                  PLAY WEB RUNNER
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/secret')}
                  className="rounded border border-[var(--neon-cyan)]/60 bg-[var(--neon-cyan)]/15 px-2.5 py-1 text-[10px] tracking-[0.16em] text-[var(--neon-cyan)]"
                  style={{ fontFamily: 'var(--font-tech)' }}
                >
                  INSPECT VAULT
                </button>
              </div>
            </div>
          )}

          <div className="mt-3">
            <button
              type="button"
              onClick={() => scrollToProgress?.(0.06)}
              className="rounded border border-white/20 px-3 py-1 text-[10px] tracking-[0.18em] text-[var(--web-white)]/80 hover:border-[var(--spider-red)] hover:text-white"
              style={{ fontFamily: 'var(--font-tech)' }}
            >
              ↺ REPLAY FILM
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
