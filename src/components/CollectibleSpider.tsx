import { useStore, type SceneId } from '../state/useStore';

interface HidingSpot {
  top?: string;
  bottom?: string;
  left?: string;
  right?: string;
  hint: string;
}

const SPIDER_SPOTS: Record<SceneId, HidingSpot> = {
  S0: { top: '24%', left: '14%', hint: 'Loader Threshold Spider' },
  S1: { top: '28%', right: '11%', hint: 'Rooftop Antenna Spider' },
  S2: { bottom: '26%', left: '10%', hint: 'Origin Thread Spider' },
  S3: { top: '34%', left: '8%', hint: 'Skyline Billboard Spider' },
  S4: { top: '24%', right: '14%', hint: 'Multiverse Rift Spider' },
  S5: { bottom: '28%', right: '9%', hint: 'Climax Shard Spider' },
  S6: { bottom: '25%', left: '14%', hint: 'Dawn Gargoyle Spider' },
  S7: { top: '26%', right: '16%', hint: 'Post-Credits Orbit Spider' },
};

/**
 * Places 1 hidden collectible spider per active scene (8 total across S0-S7).
 */
export function CollectibleSpider() {
  const activeScene = useStore((s) => s.activeScene);
  const collectedSpiders = useStore((s) => s.collectedSpiders);
  const collectSpider = useStore((s) => s.collectSpider);

  const sceneId = activeScene.id;
  const alreadyFound = collectedSpiders.includes(sceneId);
  if (alreadyFound) {
    return null;
  }

  const spot = SPIDER_SPOTS[sceneId];

  return (
    <button
      type="button"
      data-spider-sense="true"
      onClick={() => collectSpider(sceneId)}
      title={`Hidden collectible: ${spot.hint}`}
      aria-label={`Collect hidden spider for ${activeScene.chapter} (${spot.hint})`}
      className="fixed z-35 flex h-9 w-9 items-center justify-center rounded-full border border-[#19E6FF]/35 bg-[#05060A]/65 text-[#19E6FF] opacity-65 backdrop-blur-sm transition hover:scale-125 hover:border-[#E0182D] hover:text-[#E0182D] hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-[#19E6FF]"
      style={{
        top: spot.top,
        bottom: spot.bottom,
        left: spot.left,
        right: spot.right,
      }}
    >
      <svg viewBox="0 0 28 28" className="h-5 w-5" aria-hidden="true">
        <circle cx="14" cy="11" r="3" fill="currentColor" />
        <ellipse cx="14" cy="17.5" rx="3.8" ry="4.5" fill="currentColor" />
        <path
          d="M11 11 L4 6 M11 13 L3 13 M11 15 L4 20 M11 17 L6 24 M17 11 L24 6 M17 13 L25 13 M17 15 L24 20 M17 17 L22 24"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    </button>
  );
}
