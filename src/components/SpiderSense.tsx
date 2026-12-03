import { useEffect, useRef, useState } from 'react';
import { useStore } from '../state/useStore';

const SENSE_RADIUS_PX = 96;

/**
 * Spider-Sense proximity ripple/tingle overlay:
 * Activates electric comic arcs around the cursor when approaching interactive elements.
 */
export function SpiderSense() {
  const reducedMotion = useStore((s) => s.reducedMotion);
  const themeMode = useStore((s) => s.themeMode);
  const [finePointer, setFinePointer] = useState(false);

  const rippleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setFinePointer(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!finePointer || reducedMotion) return;

    let mouseX = -999;
    let mouseY = -999;
    let activeIntensity = 0;
    let targetIntensity = 0;
    let lastSampleMs = 0;
    let rafId = 0;

    const sampleTargets = () => {
      let minDist = Infinity;
      const targets = document.querySelectorAll(
        'button, a, [role="button"], input, textarea, [data-spider-sense="true"]'
      );

      for (let i = 0; i < targets.length; i++) {
        const rect = targets[i].getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        const clampedX = Math.max(rect.left, Math.min(mouseX, rect.right));
        const clampedY = Math.max(rect.top, Math.min(mouseY, rect.bottom));
        const dist = Math.hypot(mouseX - clampedX, mouseY - clampedY);
        if (dist < minDist) minDist = dist;
      }

      targetIntensity = minDist < SENSE_RADIUS_PX ? 1 - minDist / SENSE_RADIUS_PX : 0;
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      mouseX = e.clientX;
      mouseY = e.clientY;
      const now = performance.now();
      if (now - lastSampleMs >= 64) {
        lastSampleMs = now;
        sampleTargets();
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const measureProximity = () => {
      activeIntensity += (targetIntensity - activeIntensity) * 0.22;

      if (rippleRef.current) {
        const pulse = 0.92 + Math.sin(performance.now() * 0.022) * 0.1;
        const scale = (0.7 + activeIntensity * 0.75) * pulse;
        rippleRef.current.style.opacity =
          activeIntensity > 0.04 ? (activeIntensity * 0.95).toFixed(3) : '0';
        rippleRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
      }

      rafId = window.requestAnimationFrame(measureProximity);
    };

    rafId = window.requestAnimationFrame(measureProximity);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, [finePointer, reducedMotion]);

  if (!finePointer || reducedMotion) {
    return null;
  }

  const boltColor = themeMode === 'symbiote' ? '#7B2CFF' : '#E0182D';

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      <div
        ref={rippleRef}
        className="fixed top-0 left-0 h-20 w-20 opacity-0"
        style={{ color: boltColor }}
      >
        <svg viewBox="0 0 80 80" className="h-full w-full">
          <circle
            cx="40"
            cy="40"
            r="26"
            fill="none"
            stroke="#19E6FF"
            strokeWidth="1"
            strokeOpacity="0.55"
            strokeDasharray="4 6"
          />
          {/* Top-left & top-right comic tingle arcs */}
          <path
            d="M14 26 L8 18 L17 17 L13 9"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M66 26 L72 18 L63 17 L67 9"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M22 64 L16 70 L25 71"
            fill="none"
            stroke="#19E6FF"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M58 64 L64 70 L55 71"
            fill="none"
            stroke="#19E6FF"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}
