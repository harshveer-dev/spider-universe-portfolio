import { useEffect, useRef, useState } from 'react';
import { useStore } from '../state/useStore';

const TRAIL_COUNT = 8;

interface Point {
  x: number;
  y: number;
}

export function Cursor() {
  const reducedMotion = useStore((s) => s.reducedMotion);
  const themeMode = useStore((s) => s.themeMode);
  const [enabled, setEnabled] = useState(false);

  const ringRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const syncPointer = () => setEnabled(finePointer.matches);
    syncPointer();
    finePointer.addEventListener('change', syncPointer);
    return () => finePointer.removeEventListener('change', syncPointer);
  }, []);

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove('spider-cursor-active');
      return;
    }

    document.documentElement.classList.add('spider-cursor-active');

    const target: Point = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5 };
    const ringPos: Point = { ...target };
    const trail: Point[] = Array.from({ length: TRAIL_COUNT }, () => ({ ...target }));
    let isHoveringInteractive = false;
    let isVisible = false;
    let rafId = 0;

    const handleMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      target.x = e.clientX;
      target.y = e.clientY;
      isVisible = true;

      const el = e.target as HTMLElement | null;
      isHoveringInteractive = Boolean(
        el?.closest('a, button, input, textarea, [role="button"], [data-interactive]')
      );
    };

    const handleLeave = () => {
      isVisible = false;
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    const animate = () => {
      const followRate = reducedMotion ? 1 : 0.28;
      ringPos.x += (target.x - ringPos.x) * followRate;
      ringPos.y += (target.y - ringPos.y) * followRate;

      trail[0].x += (target.x - trail[0].x) * 0.45;
      trail[0].y += (target.y - trail[0].y) * 0.45;
      for (let i = 1; i < TRAIL_COUNT; i++) {
        trail[i].x += (trail[i - 1].x - trail[i].x) * 0.36;
        trail[i].y += (trail[i - 1].y - trail[i].y) * 0.36;
      }

      if (ringRef.current) {
        const scale = isHoveringInteractive ? 1.42 : 1;
        ringRef.current.style.opacity = isVisible ? '1' : '0';
        ringRef.current.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%) scale(${scale})`;
        ringRef.current.dataset.hover = isHoveringInteractive ? 'true' : 'false';
      }

      if (pathRef.current) {
        if (!isVisible || reducedMotion) {
          pathRef.current.setAttribute('d', '');
        } else {
          let d = `M ${trail[0].x.toFixed(1)} ${trail[0].y.toFixed(1)}`;
          for (let i = 1; i < TRAIL_COUNT; i++) {
            d += ` L ${trail[i].x.toFixed(1)} ${trail[i].y.toFixed(1)}`;
          }
          pathRef.current.setAttribute('d', d);
        }
      }

      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      document.documentElement.classList.remove('spider-cursor-active');
    };
  }, [enabled, reducedMotion]);

  if (!enabled) return null;

  const strandColor = themeMode === 'symbiote' ? '#7B2CFF' : '#19E6FF';

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      <svg className="absolute inset-0 h-full w-full">
        <path
          ref={pathRef}
          fill="none"
          stroke={strandColor}
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeOpacity="0.58"
          strokeDasharray="3 3"
        />
      </svg>

      {/* Spider-eye outer geometric reticle */}
      <div
        ref={ringRef}
        data-hover="false"
        className="spider-cursor-ring fixed top-0 left-0 flex h-9 w-9 items-center justify-center opacity-0 transition-opacity duration-200"
      >
        <svg viewBox="0 0 36 36" className="h-full w-full">
          <polygon
            points="18,2 33,12 28,31 8,31 3,12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeOpacity="0.9"
          />
          <path
            d="M11 16 L16 18 L11 20 M25 16 L20 18 L25 20"
            fill="none"
            stroke="#E8ECF5"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="18" cy="18" r="1.8" fill="#E8ECF5" />
        </svg>
      </div>
    </div>
  );
}
