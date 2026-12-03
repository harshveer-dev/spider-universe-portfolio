import { useEffect, useRef } from 'react';
import { computeCameraFov } from '../camera/cameraRail';
import { useStore } from '../state/useStore';
import { S3_SKILL_NODES } from './s3Skills';

export default function S3SkillOverlay() {
  const scrollProgress = useStore((s) => s.scrollProgress);
  const reducedMotion = useStore((s) => s.reducedMotion);
  const blurLayerRef = useRef<HTMLDivElement>(null);
  const fovBadgeRef = useRef<HTMLSpanElement>(null);

  // Drive radial motion-blur lines + live FOV readout without 60fps React re-renders.
  useEffect(() => {
    return useStore.subscribe((state) => {
      const inWindow = state.scrollProgress >= 0.345 && state.scrollProgress <= 0.605;
      const speedNorm = state.reducedMotion
        ? 0
        : Math.min(1, Math.abs(state.scrollVelocity) * 2.8);

      if (blurLayerRef.current) {
        blurLayerRef.current.style.opacity = inWindow ? (speedNorm * 0.78).toFixed(3) : '0';
        blurLayerRef.current.style.transform = `scale(${(1.06 - speedNorm * 0.05).toFixed(3)})`;
      }

      if (fovBadgeRef.current) {
        const fov = Math.round(
          computeCameraFov(50, state.scrollVelocity, state.scrollProgress, state.reducedMotion)
        );
        fovBadgeRef.current.textContent = `FOV ${fov}°`;
      }
    });
  }, []);

  if (scrollProgress < 0.348 || scrollProgress > 0.605) {
    return null;
  }

  const activeSkill =
    S3_SKILL_NODES.find(
      (s) => scrollProgress >= s.progressStart && scrollProgress < s.progressEnd
    ) ?? S3_SKILL_NODES[S3_SKILL_NODES.length - 1];

  return (
    <>
      {/* Radial Velocity Motion Blur Vignette Overlay */}
      {!reducedMotion && (
        <div
          ref={blurLayerRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-20 transition-opacity duration-150"
          style={{
            opacity: 0,
            background:
              'repeating-conic-gradient(from 0deg at 50% 50%, rgba(25,230,255,0.12) 0deg 1.2deg, transparent 1.2deg 9deg)',
            WebkitMaskImage:
              'radial-gradient(circle at 50% 50%, transparent 40%, rgba(0,0,0,0.95) 88%)',
            maskImage:
              'radial-gradient(circle at 50% 50%, transparent 40%, rgba(0,0,0,0.95) 88%)',
          }}
        />
      )}

      {/* Accessible Skill Readout & FOV Telemetry */}
      <section
        aria-label="S3 Web Swing Skills"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 z-25 flex justify-center px-4"
        style={{ bottom: 'calc(var(--letterbox-h, 0px) + 74px)' }}
      >
        <div className="flex w-full max-w-lg items-center justify-between gap-4 rounded border border-white/15 bg-[var(--void)]/85 px-4 py-2.5 backdrop-blur-md">
          <div>
            <p
              className="text-[10px] tracking-[0.24em]"
              style={{ fontFamily: 'var(--font-tech)', color: activeSkill.accent }}
            >
              {activeSkill.indexLabel}
            </p>
            <h2
              className="text-xl leading-none tracking-[0.08em] text-[var(--web-white)] sm:text-2xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {activeSkill.title}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--web-white)]/75">{activeSkill.subtitle}</p>
          </div>

          <div className="shrink-0 text-right">
            <span
              ref={fovBadgeRef}
              className="inline-block rounded border border-white/15 px-2 py-1 text-[10px] tracking-[0.18em] text-[var(--neon-cyan)]"
              style={{ fontFamily: 'var(--font-tech)' }}
            >
              FOV 50°
            </span>
          </div>
        </div>
      </section>
    </>
  );
}
