import { useEffect, useRef } from 'react';
import { useStore, type QualityTier } from '../state/useStore';

/**
 * Adaptive quality monitor: measures rolling FPS using requestAnimationFrame
 * and steps qualityTier down (high -> medium -> low) if FPS sustains < 42fps.
 */
export function usePerformanceMonitor(): void {
  const lowFramesRef = useRef(0);

  useEffect(() => {
    // Initialize narrow viewports or low-core mobile devices at medium tier for smooth 30+ FPS.
    const cores = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 4 : 4;
    const isNarrow = typeof window !== 'undefined' && window.innerWidth < 768;
    if ((isNarrow || cores <= 4) && useStore.getState().qualityTier === 'high') {
      useStore.getState().setQualityTier('medium');
    }

    let rafId = 0;
    let frameCount = 0;
    let windowStart = performance.now();

    const tick = (now: number) => {
      frameCount += 1;
      const elapsed = now - windowStart;

      if (elapsed >= 1000) {
        const measuredFps = Math.round((frameCount * 1000) / elapsed);
        const store = useStore.getState();
        store.setFps(measuredFps);

        if (measuredFps < 38) {
          lowFramesRef.current += 1;
          if (lowFramesRef.current >= 2) {
            const nextTier: QualityTier =
              store.qualityTier === 'high' ? 'medium' : 'low';
            if (store.qualityTier !== nextTier) {
              store.setQualityTier(nextTier);
            }
            lowFramesRef.current = 0;
          }
        } else {
          lowFramesRef.current = 0;
        }

        frameCount = 0;
        windowStart = now;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);
}
