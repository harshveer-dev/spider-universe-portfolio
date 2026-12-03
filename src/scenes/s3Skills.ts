export interface SkillNode {
  indexLabel: string;
  title: string;
  subtitle: string;
  accent: string;
  progressStart: number;
  progressEnd: number;
  position: [number, number, number];
  rotation: [number, number, number];
}

export const S3_SKILL_NODES: readonly SkillNode[] = [
  {
    indexLabel: 'SKILL // 01',
    title: 'THREE.JS / WEBGL',
    subtitle: 'GLSL Shaders · R3F · GPU Instancing',
    accent: '#19E6FF',
    progressStart: 0.35,
    progressEnd: 0.4,
    position: [-6.4, 5.6, -18],
    rotation: [0, 0.52, 0],
  },
  {
    indexLabel: 'SKILL // 02',
    title: 'REACT & TYPESCRIPT',
    subtitle: 'Modular Architecture · 60FPS State UI',
    accent: '#E0182D',
    progressStart: 0.4,
    progressEnd: 0.44,
    position: [6.4, 5.2, -24.5],
    rotation: [0, -0.52, 0],
  },
  {
    indexLabel: 'SKILL // 03',
    title: 'GSAP & LENIS',
    subtitle: 'Scroll Choreography · Kinetic Curves',
    accent: '#19E6FF',
    progressStart: 0.44,
    progressEnd: 0.485,
    position: [-6.6, 6.4, -31],
    rotation: [0, 0.48, 0],
  },
  {
    indexLabel: 'SKILL // 04',
    title: 'CREATIVE SHADERS',
    subtitle: 'Particle Fields · Post-FX · Dissolve',
    accent: '#7B2CFF',
    progressStart: 0.485,
    progressEnd: 0.525,
    position: [6.4, 7.2, -37.5],
    rotation: [0, -0.48, 0],
  },
  {
    indexLabel: 'SKILL // 05',
    title: 'FULL-STACK SYSTEMS',
    subtitle: 'APIs · Edge Runtime · Asset Pipelines',
    accent: '#E0182D',
    progressStart: 0.525,
    progressEnd: 0.565,
    position: [-6.4, 5.4, -44],
    rotation: [0, 0.52, 0],
  },
  {
    indexLabel: 'SKILL // 06',
    title: 'SPATIAL UX & AUDIO',
    subtitle: 'Accessible Motion · Adaptive Quality',
    accent: '#FFB347',
    progressStart: 0.565,
    progressEnd: 0.605,
    position: [6.4, 6.2, -50.5],
    rotation: [0, -0.52, 0],
  },
] as const;
