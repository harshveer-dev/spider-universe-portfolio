import * as THREE from 'three';
import type { SceneId } from '../state/useStore';

export interface CameraControlPoint {
  scene: SceneId;
  progress: number;
  label: string;
  position: [number, number, number];
  lookAt: [number, number, number];
}

/**
 * Documented camera control points across the master scroll timeline (p: 0 -> 1).
 * Every scene lies along this single unified CatmullRomCurve3 spline.
 */
export const CAMERA_CONTROL_POINTS: readonly CameraControlPoint[] = [
  {
    scene: 'S0',
    progress: 0.0,
    label: 'S0 Loader Threshold',
    position: [0, 3.2, 34],
    lookAt: [0, 2.2, 22],
  },
  {
    scene: 'S1',
    progress: 0.08,
    label: 'S1 Skyline Push-In',
    position: [0, 4.4, 24],
    lookAt: [0, 3.4, 10],
  },
  {
    scene: 'S1',
    progress: 0.17,
    label: 'S1 Rooftop Hero Reveal',
    position: [2.2, 4.8, 14],
    lookAt: [0, 3.2, 4],
  },
  {
    scene: 'S2',
    progress: 0.26,
    label: 'S2 Origin Macro Web Approach',
    position: [-2.6, 2.6, 4.5],
    lookAt: [-0.8, 2.2, -5],
  },
  {
    scene: 'S2',
    progress: 0.34,
    label: 'S2 Origin Core Orbit',
    position: [-1.4, 2.4, -3.2],
    lookAt: [0, 2.5, -12],
  },
  {
    scene: 'S3',
    progress: 0.38,
    label: 'S3 Web Swing Rooftop Leap',
    position: [3.2, 7.4, -13],
    lookAt: [1.2, 5.2, -23],
  },
  {
    scene: 'S3',
    progress: 0.44,
    label: 'S3 Web Swing Left Pendulum Swoop',
    position: [-4.4, 4.2, -23.5],
    lookAt: [-1.6, 5.1, -34],
  },
  {
    scene: 'S3',
    progress: 0.5,
    label: 'S3 Web Swing Right Canyon Apex',
    position: [4.8, 8.6, -34],
    lookAt: [1.4, 5.8, -44],
  },
  {
    scene: 'S3',
    progress: 0.56,
    label: 'S3 Web Swing Low Corridor Dive',
    position: [-4.2, 4.8, -45.5],
    lookAt: [-0.8, 5.0, -56],
  },
  {
    scene: 'S3',
    progress: 0.6,
    label: 'S3 Web Swing Exit Ascent',
    position: [1.8, 6.0, -53],
    lookAt: [0, 4.4, -64],
  },
  {
    scene: 'S4',
    progress: 0.68,
    label: 'S4 Multiverse Hub Vista',
    position: [0, 5.2, -58],
    lookAt: [0, 3.8, -74],
  },
  {
    scene: 'S4',
    progress: 0.77,
    label: 'S4 Multiverse Hub Center',
    position: [-1.8, 4.4, -67],
    lookAt: [0, 3.6, -84],
  },
  {
    scene: 'S5',
    progress: 0.85,
    label: 'S5 Climax Glitch Surge',
    position: [2.4, 3.2, -82],
    lookAt: [0, 3.0, -96],
  },
  {
    scene: 'S6',
    progress: 0.93,
    label: 'S6 Ending Dawn Rooftop',
    position: [0, 4.6, -98],
    lookAt: [0, 4.2, -114],
  },
  {
    scene: 'S7',
    progress: 1.0,
    label: 'S7 Post-Credits Ascent',
    position: [0, 9.2, -110],
    lookAt: [0, 6.4, -128],
  },
] as const;

export const CAMERA_POSITION_CURVE = new THREE.CatmullRomCurve3(
  CAMERA_CONTROL_POINTS.map((cp) => new THREE.Vector3(...cp.position)),
  false,
  'catmullrom',
  0.48
);

export const CAMERA_LOOKAT_CURVE = new THREE.CatmullRomCurve3(
  CAMERA_CONTROL_POINTS.map((cp) => new THREE.Vector3(...cp.lookAt)),
  false,
  'catmullrom',
  0.48
);

/**
 * Maps master scroll progress p (0 -> 1) non-uniformly to spline parameter u (0 -> 1)
 * using piecewise-linear interpolation over the documented control point progress values.
 */
function mapProgressToSplineU(p: number): number {
  const clamped = Math.min(1, Math.max(0, p));
  const totalSegments = CAMERA_CONTROL_POINTS.length - 1;
  if (clamped <= 0) return 0;
  if (clamped >= 1) return 1;

  for (let i = 0; i < totalSegments; i++) {
    const curr = CAMERA_CONTROL_POINTS[i];
    const next = CAMERA_CONTROL_POINTS[i + 1];
    if (clamped >= curr.progress && clamped <= next.progress) {
      const span = Math.max(1e-5, next.progress - curr.progress);
      const localT = (clamped - curr.progress) / span;
      return (i + localT) / totalSegments;
    }
  }
  return 1;
}

/**
 * Samples position and lookAt target along the unified camera rail without heap allocations.
 */
export function sampleCameraRail(
  p: number,
  outPosition: THREE.Vector3,
  outLookAt: THREE.Vector3
): void {
  const u = mapProgressToSplineU(p);
  CAMERA_POSITION_CURVE.getPointAt(u, outPosition);
  CAMERA_LOOKAT_CURVE.getPointAt(u, outLookAt);
}

/**
 * Computes dynamic FOV boosted by scroll velocity, especially intense during S3 Web Swing (0.35 - 0.60).
 */
export function computeCameraFov(
  baseFov: number,
  scrollVelocity: number,
  progress: number,
  reducedMotion: boolean
): number {
  if (reducedMotion) return baseFov;
  const speed = Math.min(1, Math.abs(scrollVelocity) * 2.8);
  const inSwingWindow = progress >= 0.35 && progress <= 0.6 ? 1.0 : 0.35;
  return baseFov + speed * 20 * inSwingWindow;
}

/**
 * Computes subtle camera roll/bank angle during S3 pendulum arcs (0.35 - 0.60).
 */
export function computeCameraBank(
  progress: number,
  scrollVelocity: number,
  reducedMotion: boolean
): number {
  if (reducedMotion || progress < 0.34 || progress > 0.62) return 0;
  const swingBlend =
    THREE.MathUtils.smoothstep(progress, 0.34, 0.39) *
    (1 - THREE.MathUtils.smoothstep(progress, 0.57, 0.62));
  const localT = (progress - 0.35) / 0.25;
  const arcWave = Math.sin(localT * Math.PI * 3.0);
  const velocityBoost = 1 + Math.min(0.65, Math.abs(scrollVelocity) * 1.6);
  return arcWave * 0.13 * swingBlend * velocityBoost;
}
