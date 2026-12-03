import { DIMENSIONS, getDimensionById } from '../dimensions/themes';
import { useStore } from '../state/useStore';
import { ParticleModel } from '../three/ParticleModel';
import { PortalCard } from '../three/PortalCard';

interface CardSlot {
  position: [number, number, number];
  rotationY: number;
}

const HUB_SLOTS: readonly CardSlot[] = [
  { position: [-6.6, 4.15, -73.4], rotationY: 0.42 },
  { position: [-3.4, 4.65, -75.4], rotationY: 0.2 },
  { position: [0, 4.9, -76.2], rotationY: 0 },
  { position: [3.4, 4.65, -75.4], rotationY: -0.2 },
  { position: [6.6, 4.15, -73.4], rotationY: -0.42 },
] as const;

/**
 * S4 Multiverse Hub (0.60 - 0.80):
 * Renders 5 floating Dimension Portal cards and ONE active ParticleModel
 * whose colors & spring physics adapt to the focused dimension.
 */
export default function S4Hub() {
  const scrollProgress = useStore((s) => s.scrollProgress);
  const activeHubDimensionId = useStore((s) => s.activeHubDimensionId);
  const setActiveHubDimensionId = useStore((s) => s.setActiveHubDimensionId);
  const startPortalEnter = useStore((s) => s.startPortalEnter);
  const particleConfig = useStore((s) => s.particleConfig);
  const debugPanelOpen = useStore((s) => s.debugPanelOpen);

  const nearS4 = scrollProgress >= 0.55 && scrollProgress <= 0.86;
  if (!nearS4) {
    return null;
  }

  const activeTheme = getDimensionById(activeHubDimensionId);

  // Let Leva TUNER overrides win when explicitly opened; otherwise inherit focused dimension theme.
  const colorA = debugPanelOpen ? particleConfig.colorA : activeTheme.colorA;
  const colorB = debugPanelOpen ? particleConfig.colorB : activeTheme.colorB;
  const radius = debugPanelOpen ? particleConfig.radius : activeTheme.particleRadius;
  const strength = debugPanelOpen ? particleConfig.strength : activeTheme.particleStrength;
  const returnSpeed = debugPanelOpen
    ? particleConfig.returnSpeed
    : activeTheme.particleReturnSpeed;

  return (
    <group>
      <pointLight
        position={[0, 7, -70]}
        intensity={22}
        distance={38}
        color={activeTheme.colorA}
      />

      {/* Five Multiverse Dimension Portal Cards */}
      {DIMENSIONS.map((dim, idx) => {
        const slot = HUB_SLOTS[idx];
        return (
          <PortalCard
            key={dim.id}
            dimension={dim}
            position={slot.position}
            rotationY={slot.rotationY}
            isSelected={dim.id === activeHubDimensionId}
            onSelect={(selected) => setActiveHubDimensionId(selected.id)}
            onEnterPortal={(selected, pos) => startPortalEnter(selected.id, pos)}
          />
        );
      })}

      {/* One heavy ParticleModel active at a time in front of the hub */}
      <ParticleModel
        source={particleConfig.source}
        glbUrl="/models/spider-sentinel.glb"
        count={particleConfig.count}
        radius={radius}
        strength={strength}
        returnSpeed={returnSpeed}
        colorA={colorA}
        colorB={colorB}
        position={[0, 4.1, -70.6]}
        scale={1.08}
      />
    </group>
  );
}
