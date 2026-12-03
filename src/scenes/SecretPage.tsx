import { SCENE_CHAPTERS, useStore } from '../state/useStore';

export default function SecretPage() {
  const collectedSpiders = useStore((s) => s.collectedSpiders);
  const secretUnlocked = useStore((s) => s.secretUnlocked);
  const navigate = useStore((s) => s.navigate);
  const setWebRunnerOpen = useStore((s) => s.setWebRunnerOpen);

  const unlocked = secretUnlocked || collectedSpiders.length >= SCENE_CHAPTERS.length;

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] px-5 py-10 text-[var(--web-white)] md:px-10">
      <div className="mx-auto max-w-4xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-6">
          <div>
            <p
              className="text-xs tracking-[0.26em] text-[var(--glitch-accent)]"
              style={{ fontFamily: 'var(--font-tech)' }}
            >
              EARTH-042 // CLASSIFIED VAULT
            </p>
            <h1
              className="mt-1 text-4xl tracking-[0.06em] sm:text-6xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {unlocked ? 'THE SPIDER VAULT' : 'VAULT LOCKED'}
            </h1>
          </div>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="rounded border border-[var(--neon-cyan)]/60 bg-[var(--neon-cyan)]/10 px-4 py-2 text-xs font-bold tracking-[0.18em] text-white hover:bg-[var(--neon-cyan)]/25"
            style={{ fontFamily: 'var(--font-tech)' }}
          >
            ← BACK TO FILM
          </button>
        </header>

        {!unlocked ? (
          <div className="mt-8 rounded-lg border border-white/15 bg-[var(--navy)]/45 p-6 text-center">
            <p
              className="text-lg tracking-[0.14em] text-[var(--spider-red)]"
              style={{ fontFamily: 'var(--font-tech)' }}
            >
              COLLECTED {collectedSpiders.length} / {SCENE_CHAPTERS.length} HIDDEN SPIDERS
            </p>
            <p className="mt-2 text-sm text-[var(--web-white)]/75">
              Find the hidden spider in every act (S0–S7) or enter the classic Konami code to breach Earth-042.
            </p>
          </div>
        ) : (
          <div className="mt-8 flex flex-col gap-6">
            <div className="rounded-lg border border-[var(--neon-cyan)]/40 bg-[var(--navy)]/55 p-6">
              <p
                className="text-xs tracking-[0.22em] text-[var(--neon-cyan)]"
                style={{ fontFamily: 'var(--font-tech)' }}
              >
                ACCESS GRANTED // BONUS ARCADE & CODEX
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[var(--web-white)]/85 sm:text-base">
                You traced every hidden thread across the 900vh timeline. Launch the Web Runner simulator below or inspect the 8-Act relic matrix.
              </p>
              <button
                type="button"
                onClick={() => setWebRunnerOpen(true)}
                className="mt-4 rounded border border-[var(--spider-red)] bg-[var(--spider-red)]/20 px-4 py-2 text-xs font-bold tracking-[0.2em] text-white hover:bg-[var(--spider-red)]/35"
                style={{ fontFamily: 'var(--font-tech)' }}
              >
                PLAY WEB RUNNER MINI-GAME →
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {SCENE_CHAPTERS.map((scene) => {
                const found = collectedSpiders.includes(scene.id);
                return (
                  <div
                    key={scene.id}
                    className={`rounded border p-3 ${
                      found
                        ? 'border-[var(--neon-cyan)]/50 bg-[var(--navy)]/60'
                        : 'border-white/10 bg-white/5 opacity-55'
                    }`}
                  >
                    <p
                      className="text-[10px] tracking-[0.2em]"
                      style={{ fontFamily: 'var(--font-tech)', color: scene.accent }}
                    >
                      {scene.chapter} · {scene.id}
                    </p>
                    <p className="mt-1 text-sm font-medium">{scene.title}</p>
                    <p className="mt-1 text-[10px] tracking-[0.14em] text-white/60">
                      {found ? 'COLLECTED' : 'UNFOUND'}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
