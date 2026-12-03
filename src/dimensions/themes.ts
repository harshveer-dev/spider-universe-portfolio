export type DimensionId =
  | 'neon-drift'
  | 'halftone-riot'
  | 'black-thread'
  | 'classic-weave'
  | 'dust-realm';

export interface DimensionTheme {
  id: DimensionId;
  name: string;
  tagline: string;
  designation: string;
  bg: string;
  surface: string;
  colorA: string;
  colorB: string;
  text: string;
  fontDisplay: string;
  fontBody: string;
  effectStyle: 'cyberpunk' | 'halftone' | 'glitch' | 'heroic' | 'dust';
  particleCountDesktop: number;
  particleRadius: number;
  particleStrength: number;
  particleReturnSpeed: number;
  ambientLabel: string;
}

/**
 * Exact 5 DIMENSIONS defined in PROJECT_BIBLE.md with original names, palettes, and typography.
 */
export const DIMENSIONS: readonly DimensionTheme[] = [
  {
    id: 'neon-drift',
    name: 'Neon Drift',
    tagline: 'Cyberpunk Skyline Frequency',
    designation: 'REALM // 2099-ND',
    bg: '#040814',
    surface: '#0A132B',
    colorA: '#19E6FF',
    colorB: '#FF2EE6',
    text: '#E8ECF5',
    fontDisplay: 'var(--font-tech)',
    fontBody: 'var(--font-body)',
    effectStyle: 'cyberpunk',
    particleCountDesktop: 76000,
    particleRadius: 1.35,
    particleStrength: 11.5,
    particleReturnSpeed: 6.2,
    ambientLabel: 'SYNTHWAVE RAIN // 118 BPM PULSE',
  },
  {
    id: 'halftone-riot',
    name: 'Halftone Riot',
    tagline: 'Punk Print Zine Rebellion',
    designation: 'REALM // 1977-HR',
    bg: '#130508',
    surface: '#240910',
    colorA: '#E0182D',
    colorB: '#FFE135',
    text: '#FFF8E8',
    fontDisplay: 'var(--font-comic)',
    fontBody: 'var(--font-body)',
    effectStyle: 'halftone',
    particleCountDesktop: 70000,
    particleRadius: 1.4,
    particleStrength: 13.0,
    particleReturnSpeed: 7.0,
    ambientLabel: 'ANALOG RIOT // FUZZ BASS DRONE',
  },
  {
    id: 'black-thread',
    name: 'Black Thread',
    tagline: 'Symbiote Void Resonance',
    designation: 'REALM // NULL-BT',
    bg: '#0A0A0F',
    surface: '#14111F',
    colorA: '#7B2CFF',
    colorB: '#E8ECF5',
    text: '#E8ECF5',
    fontDisplay: 'var(--font-glitch)',
    fontBody: 'var(--font-body)',
    effectStyle: 'glitch',
    particleCountDesktop: 84000,
    particleRadius: 1.5,
    particleStrength: 14.0,
    particleReturnSpeed: 4.5,
    ambientLabel: 'SUB-BASS TENDRIL // GLITCH STATIC',
  },
  {
    id: 'classic-weave',
    name: 'Classic Weave',
    tagline: 'Heroic Crimson & Cobalt',
    designation: 'REALM // PRIME-CW',
    bg: '#060B1A',
    surface: '#0B1633',
    colorA: '#E0182D',
    colorB: '#2D7BFF',
    text: '#E8ECF5',
    fontDisplay: 'var(--font-display)',
    fontBody: 'var(--font-body)',
    effectStyle: 'heroic',
    particleCountDesktop: 72000,
    particleRadius: 1.25,
    particleStrength: 10.0,
    particleReturnSpeed: 5.8,
    ambientLabel: 'ORCHESTRAL BRASS // NIGHT WIND',
  },
  {
    id: 'dust-realm',
    name: 'Dust Realm',
    tagline: 'Sepia Wastes & Ember Ash',
    designation: 'REALM // ASH-DR',
    bg: '#16110B',
    surface: '#261C12',
    colorA: '#D6A868',
    colorB: '#8C5A32',
    text: '#F3E7D4',
    fontDisplay: 'var(--font-display)',
    fontBody: 'var(--font-body)',
    effectStyle: 'dust',
    particleCountDesktop: 64000,
    particleRadius: 1.55,
    particleStrength: 7.2,
    particleReturnSpeed: 2.8,
    ambientLabel: 'CANYON GALE // SEPIA SILENCE',
  },
] as const;

export function getDimensionById(id: string | null | undefined): DimensionTheme {
  return DIMENSIONS.find((d) => d.id === id) ?? DIMENSIONS[3];
}
