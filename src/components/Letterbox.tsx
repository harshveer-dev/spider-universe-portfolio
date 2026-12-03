import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../state/useStore';

function computeBarHeight(): string {
  if (typeof window === 'undefined') return '0px';
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (w < 768) {
    return `${Math.round(Math.min(48, Math.max(28, h * 0.055)))}px`;
  }
  const scopeHeight = Math.max(0, (h - w / 2.39) / 2);
  const clamped = Math.min(h * 0.18, scopeHeight);
  return `${Math.round(clamped)}px`;
}

export function Letterbox() {
  const letterboxEnabled = useStore((s) => s.letterboxEnabled);
  const introComplete = useStore((s) => s.introComplete);
  const reducedMotion = useStore((s) => s.reducedMotion);

  // S0 behavior: bars remain open while web loader draws, then slide in once loaded/scrolled.
  const barsVisible = letterboxEnabled && (introComplete || reducedMotion);

  useEffect(() => {
    const syncCssVar = () => {
      const value = barsVisible ? computeBarHeight() : '0px';
      document.documentElement.style.setProperty('--letterbox-h', value);
    };

    syncCssVar();
    window.addEventListener('resize', syncCssVar);
    return () => window.removeEventListener('resize', syncCssVar);
  }, [barsVisible]);

  const transition = reducedMotion
    ? { duration: 0.01 }
    : { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40">
      <motion.div
        className="absolute inset-x-0 top-0 border-b border-white/10 bg-[#020306]"
        initial={false}
        animate={{
          height: barsVisible ? 'var(--letterbox-h, 0px)' : '0px',
          opacity: barsVisible ? 1 : 0,
        }}
        transition={transition}
      />
      <motion.div
        className="absolute inset-x-0 bottom-0 border-t border-white/10 bg-[#020306]"
        initial={false}
        animate={{
          height: barsVisible ? 'var(--letterbox-h, 0px)' : '0px',
          opacity: barsVisible ? 1 : 0,
        }}
        transition={transition}
      />
    </div>
  );
}
