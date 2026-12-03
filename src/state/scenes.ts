export type SceneId = 'S0' | 'S1' | 'S2' | 'S3' | 'S4' | 'S5' | 'S6' | 'S7';

export interface SceneChapter {
  id: SceneId;
  chapter: string;
  title: string;
  subtitle: string;
  start: number;
  end: number;
  accent: string;
}

/**
 * Single source of truth for scroll timeline ranges matching PROJECT_BIBLE.md.
 */
export const SCENE_CHAPTERS: readonly SceneChapter[] = [
  {
    id: 'S0',
    chapter: 'ACT 0',
    title: 'LOADER',
    subtitle: 'WEB MATRIX INITIALIZATION',
    start: 0.0,
    end: 0.05,
    accent: '#19E6FF',
  },
  {
    id: 'S1',
    chapter: 'ACT I',
    title: 'TITLE / HERO',
    subtitle: 'VEER — A CREATIVE DEVELOPER FILM',
    start: 0.05,
    end: 0.2,
    accent: '#E0182D',
  },
  {
    id: 'S2',
    chapter: 'ACT II',
    title: 'ORIGIN',
    subtitle: 'MACRO SPIDER & GROWING WEB',
    start: 0.2,
    end: 0.35,
    accent: '#19E6FF',
  },
  {
    id: 'S3',
    chapter: 'ACT III',
    title: 'WEB SWING',
    subtitle: 'SKYLINE VELOCITY CORRIDOR',
    start: 0.35,
    end: 0.6,
    accent: '#E0182D',
  },
  {
    id: 'S4',
    chapter: 'ACT IV',
    title: 'MULTIVERSE HUB',
    subtitle: 'FIVE PARALLEL DIMENSIONS',
    start: 0.6,
    end: 0.8,
    accent: '#7B2CFF',
  },
  {
    id: 'S5',
    chapter: 'ACT V',
    title: 'CLIMAX',
    subtitle: 'GLITCH & TIMELINE IMPACT',
    start: 0.8,
    end: 0.9,
    accent: '#E0182D',
  },
  {
    id: 'S6',
    chapter: 'ACT VI',
    title: 'ENDING',
    subtitle: 'DAWN ROOFTOP & CONTACT',
    start: 0.9,
    end: 0.97,
    accent: '#FFB347',
  },
  {
    id: 'S7',
    chapter: 'ACT VII',
    title: 'POST-CREDITS',
    subtitle: 'TECH, THANKS & EASTER EGG',
    start: 0.97,
    end: 1.0,
    accent: '#E8ECF5',
  },
] as const;

export function getSceneForProgress(p: number): SceneChapter {
  const clamped = Math.min(1, Math.max(0, p));
  for (let i = SCENE_CHAPTERS.length - 1; i >= 0; i--) {
    if (clamped >= SCENE_CHAPTERS[i].start) {
      return SCENE_CHAPTERS[i];
    }
  }
  return SCENE_CHAPTERS[0];
}

const COLLECTIBLE_STORAGE_KEY = 'spiderverse_collectibles_v1';

export function loadCollectedSpiders(): SceneId[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(COLLECTIBLE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SceneId[]) : [];
  } catch {
    return [];
  }
}

export function persistCollectedSpiders(ids: SceneId[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(COLLECTIBLE_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota / private mode errors
  }
}
