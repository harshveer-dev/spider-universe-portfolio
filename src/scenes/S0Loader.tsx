import { useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../state/useStore';

const SPOKE_COUNT = 12;
const RING_RADII = [36, 62, 88, 114];
const CENTER = 140;

export default function S0Loader() {
  const loadPercent = useStore((s) => s.loadPercent);
  const introComplete = useStore((s) => s.introComplete);
  const scrollProgress = useStore((s) => s.scrollProgress);
  const reducedMotion = useStore((s) => s.reducedMotion);
  const setLoadPercent = useStore((s) => s.setLoadPercent);
  const completeIntro = useStore((s) => s.completeIntro);
  const scrollToProgress = useStore((s) => s.scrollToProgress);

  const introDismissed = useStore((s) => s.introDismissed);

  useEffect(() => {
    void import('../utils/assetLoader').then((m) => m.recordDocumentFonts());
  }, []);

  useEffect(() => {
    if (introComplete) return;

    const failsafeId = window.setTimeout(() => {
      if (!useStore.getState().introComplete) {
        console.warn(
          '[SPIDERVERSE] Loader failsafe (8000ms) triggered — completing intro with fallback/placeholder assets.'
        );
        useStore.getState().triggerLoaderFailsafe();
      }
    }, 8000);

    if (reducedMotion) {
      setLoadPercent(100);
      return () => window.clearTimeout(failsafeId);
    }

    let frame = 0;
    const start = performance.now();
    const minSweepMs = 550;
    const softCapMs = 2000;

    const tick = (now: number) => {
      const elapsed = now - start;
      const sweepPct = Math.min(88, Math.round((elapsed / minSweepMs) * 88));
      const store = useStore.getState();
      const stageReady = store.canvasReady || store.staticFallback || elapsed >= softCapMs;

      if (stageReady && elapsed >= minSweepMs) {
        setLoadPercent(100);
        return;
      }

      const nextPct =
        elapsed >= minSweepMs
          ? Math.min(96, 88 + Math.round(((elapsed - minSweepMs) / (softCapMs - minSweepMs)) * 8))
          : sweepPct;
      setLoadPercent(nextPct);
      frame = window.requestAnimationFrame(tick);
    };

    frame = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(failsafeId);
    };
  }, [introComplete, reducedMotion, setLoadPercent]);

  useEffect(() => {
    if (!introComplete || introDismissed) return;
    const dismissTimer = window.setTimeout(
      () => useStore.getState().dismissIntro(),
      reducedMotion ? 0 : 280
    );
    return () => window.clearTimeout(dismissTimer);
  }, [introComplete, introDismissed, reducedMotion]);

  const webGeometry = useMemo(() => {
    const spokes = Array.from({ length: SPOKE_COUNT }, (_, idx) => {
      const angle = (idx / SPOKE_COUNT) * Math.PI * 2 - Math.PI / 2;
      const x2 = CENTER + Math.cos(angle) * 124;
      const y2 = CENTER + Math.sin(angle) * 124;
      return { id: idx, x2, y2 };
    });

    const rings = RING_RADII.map((radius, rIdx) => {
      const pts: string[] = [];
      for (let i = 0; i <= SPOKE_COUNT; i++) {
        const angle = (i / SPOKE_COUNT) * Math.PI * 2 - Math.PI / 2;
        const x = CENTER + Math.cos(angle) * radius;
        const y = CENTER + Math.sin(angle) * radius;
        pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      return { id: rIdx, d: pts.join(' '), circumference: 2 * Math.PI * radius };
    });

    return { spokes, rings };
  }, []);

  // Dismiss S0Loader automatically once intro finishes so S1 reveals immediately at top of reel.
  if (introDismissed || (scrollProgress >= 0.055 && introComplete)) {
    return null;
  }

  const scrollFade = Math.max(0, 1 - Math.max(0, scrollProgress - 0.01) / 0.038);
  const effectiveOpacity = introComplete ? 0 : scrollFade;
  const drawRatio = Math.min(1, loadPercent / 100);

  const handleSkip = () => {
    completeIntro();
    if (scrollToProgress) {
      scrollToProgress(0.065);
    } else if (typeof window !== 'undefined') {
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      window.scrollTo({ top: maxScroll * 0.065, behavior: 'auto' });
    }
  };

  return (
    <motion.section
      aria-label="S0 Web Matrix Loader"
      className="pointer-events-none fixed inset-0 z-35 flex flex-col items-center justify-center px-6"
      style={{
        opacity: effectiveOpacity,
        backgroundColor: introComplete ? 'rgba(5, 6, 10, 0)' : 'rgba(5, 6, 10, 0.94)',
        transition: 'opacity 320ms ease, background-color 320ms ease',
      }}
    >
      <div className="relative flex flex-col items-center">
        <svg
          viewBox="0 0 280 280"
          className="h-52 w-52 sm:h-64 sm:w-64"
          role="img"
          aria-label={`Loading web drawing at ${loadPercent} percent`}
        >
          {/* Radial spoke strands draw 0% -> 45% */}
          {webGeometry.spokes.map((spoke) => {
            const spokeProgress = Math.min(1, drawRatio / 0.45);
            const len = 124;
            return (
              <line
                key={spoke.id}
                x1={CENTER}
                y1={CENTER}
                x2={spoke.x2}
                y2={spoke.y2}
                stroke="#19E6FF"
                strokeOpacity="0.55"
                strokeWidth="1.2"
                strokeDasharray={len}
                strokeDashoffset={len * (1 - spokeProgress)}
              />
            );
          })}

          {/* Concentric web rings draw 30% -> 100% */}
          {webGeometry.rings.map((ring, idx) => {
            const startAt = 0.28 + idx * 0.16;
            const ringProgress = Math.min(1, Math.max(0, (drawRatio - startAt) / 0.26));
            return (
              <path
                key={ring.id}
                d={ring.d}
                fill="none"
                stroke="#E8ECF5"
                strokeOpacity="0.65"
                strokeWidth="1.25"
                strokeDasharray={ring.circumference}
                strokeDashoffset={ring.circumference * (1 - ringProgress)}
              />
            );
          })}

          {/* Original S-web emblem in the hub */}
          <polygon
            points="140,114 163,127 163,153 140,166 117,153 117,127"
            fill="#05060A"
            stroke="#E0182D"
            strokeWidth="2"
          />
          <path
            d="M148 124 L133 124 L129 132 L147 137 L151 146 L146 154 L131 154"
            fill="none"
            stroke="#E8ECF5"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <div className="mt-3 flex flex-col items-center gap-2 text-center">
          <div
            className="text-2xl tracking-[0.26em] text-[var(--web-white)] sm:text-3xl"
            style={{ fontFamily: 'var(--font-tech)' }}
          >
            {String(loadPercent).padStart(3, '0')}%
          </div>

          <p
            className="text-[11px] tracking-[0.28em] text-[var(--neon-cyan)]"
            style={{ fontFamily: 'var(--font-tech)' }}
          >
            {introComplete
              ? 'REEL READY · SCROLL TO PLAY'
              : 'SPINNING NEURAL WEB MATRIX'}
          </p>

          <button
            type="button"
            onClick={handleSkip}
            className="pointer-events-auto mt-1 rounded border border-white/20 bg-[var(--void)]/85 px-4 py-1.5 text-[10px] tracking-[0.22em] text-[var(--web-white)] transition hover:border-[var(--spider-red)] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--neon-cyan)]"
            style={{ fontFamily: 'var(--font-tech)' }}
          >
            SKIP INTRO
          </button>
        </div>
      </div>
    </motion.section>
  );
}
