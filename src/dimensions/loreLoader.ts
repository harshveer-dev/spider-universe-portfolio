import type { DimensionId } from './themes';
import neonDriftRaw from './lore/neon-drift.md?raw';
import halftoneRiotRaw from './lore/halftone-riot.md?raw';
import blackThreadRaw from './lore/black-thread.md?raw';
import classicWeaveRaw from './lore/classic-weave.md?raw';
import dustRealmRaw from './lore/dust-realm.md?raw';

export interface DimensionLore {
  origin: string;
  powers: string;
  personality: string;
}

const RAW_LORE: Record<DimensionId, string> = {
  'neon-drift': neonDriftRaw,
  'halftone-riot': halftoneRiotRaw,
  'black-thread': blackThreadRaw,
  'classic-weave': classicWeaveRaw,
  'dust-realm': dustRealmRaw,
};

function parseLoreMarkdown(raw: string): DimensionLore {
  const extract = (heading: string): string => {
    const pattern = new RegExp(`##\\s+${heading}\\s*\\r?\\n([\\s\\S]*?)(?=\\r?\\n##\\s+|$)`, 'i');
    const match = raw.match(pattern);
    return match ? match[1].trim() : '';
  };

  return {
    origin: extract('Origin'),
    powers: extract('Powers'),
    personality: extract('Personality'),
  };
}

export function getDimensionLore(id: DimensionId): DimensionLore {
  return parseLoreMarkdown(RAW_LORE[id] ?? RAW_LORE['classic-weave']);
}
