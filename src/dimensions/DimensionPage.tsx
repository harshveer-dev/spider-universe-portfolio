import { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { Bloom, ChromaticAberration, EffectComposer, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { SceneErrorBoundary } from '../components/SceneErrorBoundary';
import { getDimensionLore } from './loreLoader';
import { DIMENSIONS, getDimensionById, type DimensionId } from './themes';
import { useStore } from '../state/useStore';
import { ParticleModel } from '../three/ParticleModel';
import { checkWebGLSupport } from '../utils/webglSupport';

interface DimensionPageProps {
  dimensionId: DimensionId;
}

export default function DimensionPage({ dimensionId }: DimensionPageProps) {
  const theme = getDimensionById(dimensionId);
  const lore = useMemo(() => getDimensionLore(theme.id), [theme.id]);
  const qualityTier = useStore((s) => s.qualityTier);
  const reducedMotion = useStore((s) => s.reducedMotion);
  const staticFallback = useStore((s) => s.staticFallback);
  const muted = useStore((s) => s.muted);
  const toggleMute = useStore((s) => s.toggleMute);
  const startPortalExit = useStore((s) => s.startPortalExit);
  const startPortalEnter = useStore((s) => s.startPortalEnter);

  const caOffset = useMemo(
    () =>
      new THREE.Vector2(
        reducedMotion ? 0 : theme.effectStyle === 'glitch' ? 0.0028 : 0.0011,
        reducedMotion ? 0 : 0.0007
      ),
    [reducedMotion, theme.effectStyle]
  );

  const webglCheck = useMemo(() => checkWebGLSupport(), []);
  const showStaticHero = staticFallback || !webglCheck.supported;

  // TODO(asset): Wire per-dimension ambient audio track in Phase 7 (useAudio).
  return (
    <div
      className="relative min-h-screen w-full overflow-x-hidden"
      style={{
        backgroundColor: theme.bg,
        color: theme.text,
        fontFamily: theme.fontBody,
      }}
    >
      {/* Dimension-specific atmospheric backdrop overlay */}
      {theme.effectStyle === 'halftone' && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 opacity-20"
          style={{
            backgroundImage: `radial-gradient(${theme.colorB} 1.5px, transparent 1.5px)`,
            backgroundSize: '18px 18px',
          }}
        />
      )}

      {/* Top Navigation & Back-to-Multiverse Reverse Portal */}
      <header className="relative z-20 mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 pt-6 md:px-8">
        <div>
          <p
            className="text-[11px] tracking-[0.28em]"
            style={{ fontFamily: 'var(--font-tech)', color: theme.colorB }}
          >
            {theme.designation}
          </p>
          <h1
            className="mt-1 text-4xl tracking-[0.06em] sm:text-6xl"
            style={{ fontFamily: theme.fontDisplay, color: theme.text }}
          >
            {theme.name}
          </h1>
          <p className="text-xs opacity-75 sm:text-sm">{theme.tagline}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className="rounded border px-3 py-1.5 text-[10px] tracking-[0.18em] opacity-85"
            style={{
              fontFamily: 'var(--font-tech)',
              borderColor: `${theme.colorB}55`,
              backgroundColor: theme.surface,
            }}
          >
            {theme.ambientLabel}
          </span>

          <button
            type="button"
            onClick={toggleMute}
            aria-pressed={muted}
            className="rounded border px-3 py-2 text-[10px] font-bold tracking-[0.18em] transition"
            style={{
              fontFamily: 'var(--font-tech)',
              borderColor: `${theme.colorB}66`,
              backgroundColor: theme.surface,
              color: theme.text,
            }}
          >
            {muted ? 'MUTED' : 'SOUND ON'}
          </button>

          <button
            type="button"
            onClick={startPortalExit}
            className="rounded border px-4 py-2 text-xs font-bold tracking-[0.18em] transition hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              fontFamily: 'var(--font-tech)',
              borderColor: theme.colorA,
              backgroundColor: `${theme.colorA}28`,
              color: theme.text,
            }}
          >
            ← BACK TO MULTIVERSE
          </button>
        </div>
      </header>

      {/* Main Layout: Hero ParticleDissolve Model + Original Lore */}
      <main className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-5 py-8 lg:grid-cols-12 md:px-8">
        {/* Interactive 3D Dimension Particle Hero (or Static Fallback) */}
        <section
          aria-label={`${theme.name} interactive particle model`}
          className="relative h-[420px] overflow-hidden rounded-lg border lg:col-span-6 lg:h-[520px]"
          style={{
            borderColor: `${theme.colorA}44`,
            backgroundColor: theme.surface,
          }}
        >
          {showStaticHero ? (
            <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
              <div
                className="flex h-44 w-44 items-center justify-center rounded-full border-2"
                style={{
                  borderColor: theme.colorA,
                  boxShadow: `0 0 42px ${theme.colorA}55`,
                }}
              >
                <span
                  className="text-xl tracking-[0.16em]"
                  style={{ fontFamily: theme.fontDisplay, color: theme.colorB }}
                >
                  {theme.name.toUpperCase()}
                </span>
              </div>
              <p className="mt-4 text-xs opacity-80">
                {webglCheck.supported ? 'STATIC LITE MODE ACTIVE' : 'WEBGL UNAVAILABLE // STATIC VIEW'}
              </p>
            </div>
          ) : (
            <SceneErrorBoundary sceneName={theme.name} compact>
              <Canvas
                dpr={[1, 1.75]}
                camera={{ position: [0, 0.2, 4.6], fov: 46 }}
                gl={{
                  antialias: true,
                  preserveDrawingBuffer: true,
                  powerPreference: 'high-performance',
                }}
              >
                <color attach="background" args={[theme.bg]} />
                <ambientLight intensity={0.5} />
                <pointLight position={[2, 2, 4]} intensity={14} color={theme.colorA} />
                <ParticleModel
                  source="glb"
                  glbUrl="/models/spider-sentinel.glb"
                  count={theme.particleCountDesktop}
                  radius={theme.particleRadius}
                  strength={theme.particleStrength}
                  returnSpeed={theme.particleReturnSpeed}
                  colorA={theme.colorA}
                  colorB={theme.colorB}
                  scale={1.15}
                />
                {qualityTier !== 'low' && (
                  <EffectComposer multisampling={0}>
                    <Bloom intensity={0.75} luminanceThreshold={0.65} mipmapBlur />
                    <ChromaticAberration
                      offset={caOffset}
                      radialModulation={false}
                      modulationOffset={0.2}
                    />
                    <Vignette eskil={false} offset={0.25} darkness={0.72} />
                  </EffectComposer>
                )}
              </Canvas>
            </SceneErrorBoundary>
          )}

          <p
            className="pointer-events-none absolute bottom-3 left-3 rounded bg-black/75 px-2.5 py-1 text-[10px] tracking-[0.18em]"
            style={{ fontFamily: 'var(--font-tech)', color: theme.colorB }}
          >
            {showStaticHero ? 'STATIC DIMENSION VIEW' : 'HOVER OR TAP & HOLD TO DISSOLVE'}
          </p>
        </section>

        {/* Lore Sections: Origin, Powers, Personality */}
        <section aria-label={`${theme.name} original lore`} className="flex flex-col gap-4 lg:col-span-6">
          {[
            { label: '01 // ORIGIN', copy: lore.origin, accent: theme.colorA },
            { label: '02 // POWERS', copy: lore.powers, accent: theme.colorB },
            { label: '03 // PERSONALITY', copy: lore.personality, accent: theme.colorA },
          ].map((entry) => (
            <article
              key={entry.label}
              className="rounded-lg border p-5 backdrop-blur-sm"
              style={{
                borderColor: `${entry.accent}44`,
                backgroundColor: `${theme.surface}DD`,
              }}
            >
              <h2
                className="mb-2 text-xs tracking-[0.24em]"
                style={{ fontFamily: 'var(--font-tech)', color: entry.accent }}
              >
                {entry.label}
              </h2>
              <p className="text-sm leading-relaxed opacity-90 sm:text-base">{entry.copy}</p>
            </article>
          ))}
        </section>
      </main>

      {/* Quick Dimension Switcher Footer */}
      <footer className="relative z-20 mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 py-6 md:px-8">
        <span className="text-[11px] tracking-[0.2em] opacity-65" style={{ fontFamily: 'var(--font-tech)' }}>
          JUMP TO ANOTHER REALM
        </span>
        <div className="flex flex-wrap gap-2">
          {DIMENSIONS.map((d) => (
            <button
              key={d.id}
              type="button"
              disabled={d.id === theme.id}
              onClick={() => startPortalEnter(d.id)}
              className="rounded border px-3 py-1 text-[10px] tracking-[0.16em] transition disabled:opacity-40"
              style={{
                fontFamily: 'var(--font-tech)',
                borderColor: d.id === theme.id ? d.colorA : 'rgba(255,255,255,0.16)',
              }}
            >
              {d.name}
            </button>
          ))}
        </div>
      </footer>
    </div>
  );
}
