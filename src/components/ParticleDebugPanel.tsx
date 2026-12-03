import { useEffect } from 'react';
import { button, Leva, useControls } from 'leva';
import {
  DEFAULT_PARTICLE_CONFIG,
  useStore,
  type ParticleSourceMode,
} from '../state/useStore';

export default function ParticleDebugPanel() {
  const debugPanelOpen = useStore((s) => s.debugPanelOpen);
  const activeScene = useStore((s) => s.activeScene);
  const setParticleConfig = useStore((s) => s.setParticleConfig);
  const scrollToProgress = useStore((s) => s.scrollToProgress);

  const shouldShow = debugPanelOpen || activeScene.id === 'S4';

  const [values, set] = useControls(
    'ParticleModel Tuner',
    () => ({
      source: {
        value: DEFAULT_PARTICLE_CONFIG.source as ParticleSourceMode,
        options: {
          'Spider-Sentinel (.glb)': 'glb',
          'TorusKnot (Placeholder)': 'torusknot',
        },
      },
      count: { value: DEFAULT_PARTICLE_CONFIG.count, min: 20000, max: 120000, step: 4000 },
      radius: { value: DEFAULT_PARTICLE_CONFIG.radius, min: 0.4, max: 3.0, step: 0.05 },
      strength: { value: DEFAULT_PARTICLE_CONFIG.strength, min: 1.0, max: 24.0, step: 0.5 },
      returnSpeed: { value: DEFAULT_PARTICLE_CONFIG.returnSpeed, min: 1.0, max: 14.0, step: 0.25 },
      colorA: { value: DEFAULT_PARTICLE_CONFIG.colorA },
      colorB: { value: DEFAULT_PARTICLE_CONFIG.colorB },
      'Jump to S4 Hub': button(() => scrollToProgress?.(0.69)),
      'Reset Defaults': button(() => set(DEFAULT_PARTICLE_CONFIG)),
    }),
    [scrollToProgress]
  );

  useEffect(() => {
    setParticleConfig({
      source: values.source as ParticleSourceMode,
      count: values.count,
      radius: values.radius,
      strength: values.strength,
      returnSpeed: values.returnSpeed,
      colorA: values.colorA,
      colorB: values.colorB,
    });
  }, [
    values.source,
    values.count,
    values.radius,
    values.strength,
    values.returnSpeed,
    values.colorA,
    values.colorB,
    setParticleConfig,
  ]);

  if (!shouldShow) {
    return null;
  }

  const isNarrow = typeof window !== 'undefined' && window.innerWidth < 768;

  return (
    <div
      className="fixed left-4 z-50 w-64 sm:w-72 md:left-8"
      style={{ top: 'calc(var(--letterbox-h, 0px) + 92px)' }}
    >
      <Leva
        fill
        flat
        collapsed={isNarrow && !debugPanelOpen}
        titleBar={{ title: 'PARTICLE DISSOLVE LAB', drag: false }}
        theme={{
          colors: {
            elevation1: '#05060A',
            elevation2: '#0B1026',
            elevation3: '#141D3D',
            accent1: '#E0182D',
            accent2: '#19E6FF',
            accent3: '#E8ECF5',
            highlight1: '#E8ECF5',
            highlight2: '#A5B4D4',
            highlight3: '#19E6FF',
          },
          radii: { xs: '2px', sm: '4px', lg: '6px' },
          fonts: { mono: 'var(--font-tech)' },
        }}
      />
    </div>
  );
}
