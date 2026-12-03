import { create } from 'zustand';
import { getCurrentPath, pushRoutePath } from '../app/routes';
import { getDimensionById, type DimensionId } from '../dimensions/themes';
import {
  getSceneForProgress,
  loadCollectedSpiders,
  persistCollectedSpiders,
  SCENE_CHAPTERS,
  type SceneChapter,
  type SceneId,
} from './scenes';

export { SCENE_CHAPTERS, getSceneForProgress, type SceneChapter, type SceneId };

export type ThemeMode = 'classic' | 'symbiote';
export type QualityTier = 'high' | 'medium' | 'low';
export type ParticleSourceMode = 'torusknot' | 'glb';

export interface ParticleConfig {
  source: ParticleSourceMode;
  count: number;
  radius: number;
  strength: number;
  returnSpeed: number;
  colorA: string;
  colorB: string;
}

export interface PortalTransitionState {
  active: boolean;
  direction: 'enter' | 'exit';
  dimensionId: DimensionId | null;
  progress: number;
  accent: string;
  divePosition: [number, number, number] | null;
}

export const DEFAULT_PARTICLE_CONFIG: ParticleConfig = {
  source: 'glb',
  count: 72000,
  radius: 1.3,
  strength: 10.0,
  returnSpeed: 5.5,
  colorA: '#E0182D',
  colorB: '#19E6FF',
};

export interface AppState {
  currentPath: string;
  scrollProgress: number;
  scrollVelocity: number;
  activeScene: SceneChapter;
  activeHubDimensionId: DimensionId;
  pendingReturnProgress: number | null;
  portalTransition: PortalTransitionState;
  loadPercent: number;
  introComplete: boolean;
  introDismissed: boolean;
  canvasReady: boolean;
  loaderFailsafeTriggered: boolean;
  lazySceneLoading: string | null;
  letterboxEnabled: boolean;
  themeMode: ThemeMode;
  reducedMotion: boolean;
  qualityTier: QualityTier;
  fps: number;
  staticFallback: boolean;
  webglReason: string | null;
  sceneError: { sceneId: string; message: string } | null;
  loadedAssets: string[];
  failedAssets: string[];
  debugPanelOpen: boolean;
  particleConfig: ParticleConfig;
  muted: boolean;
  audioUnlocked: boolean;
  collectedSpiders: SceneId[];
  secretUnlocked: boolean;
  webRunnerOpen: boolean;
  toastMessage: string | null;
  scrollToProgress: ((targetProgress: number) => void) | null;
  setCurrentPath: (path: string) => void;
  navigate: (path: string) => void;
  setActiveHubDimensionId: (id: DimensionId) => void;
  startPortalEnter: (id: DimensionId, divePos?: [number, number, number]) => void;
  startPortalExit: () => void;
  setPortalProgress: (progress: number) => void;
  finishPortalTransition: () => void;
  clearPendingReturnProgress: () => void;
  setScrollProgress: (progress: number) => void;
  setScrollVelocity: (velocity: number) => void;
  setLoadPercent: (percent: number) => void;
  completeIntro: () => void;
  dismissIntro: () => void;
  setCanvasReady: (ready: boolean) => void;
  triggerLoaderFailsafe: () => void;
  setLazySceneLoading: (label: string | null) => void;
  toggleLetterbox: () => void;
  setLetterboxEnabled: (enabled: boolean) => void;
  toggleThemeMode: () => void;
  setThemeMode: (mode: ThemeMode) => void;
  setReducedMotion: (reduced: boolean) => void;
  setQualityTier: (tier: QualityTier) => void;
  setFps: (fps: number) => void;
  toggleStaticFallback: () => void;
  setStaticFallback: (enabled: boolean) => void;
  setWebglReason: (reason: string | null) => void;
  setSceneError: (error: { sceneId: string; message: string } | null) => void;
  recordAssetLoaded: (assetPath: string) => void;
  recordAssetFailed: (assetPath: string) => void;
  toggleDebugPanel: () => void;
  setParticleConfig: (patch: Partial<ParticleConfig>) => void;
  toggleMute: () => void;
  unlockAudio: () => void;
  collectSpider: (sceneId: SceneId) => void;
  unlockSecret: () => void;
  setWebRunnerOpen: (open: boolean) => void;
  showToast: (msg: string) => void;
  clearToast: () => void;
  setScrollToHandler: (fn: ((targetProgress: number) => void) | null) => void;
}

const initialSpiders = loadCollectedSpiders();

export const useStore = create<AppState>((set, get) => ({
  currentPath: getCurrentPath(),
  scrollProgress: 0,
  scrollVelocity: 0,
  activeScene: SCENE_CHAPTERS[0],
  activeHubDimensionId: 'black-thread',
  pendingReturnProgress: null,
  portalTransition: {
    active: false, direction: 'enter', dimensionId: null, progress: 0, accent: '#19E6FF', divePosition: null,
  },
  loadPercent: 0, introComplete: false, introDismissed: false, canvasReady: false, loaderFailsafeTriggered: false, lazySceneLoading: null,
  letterboxEnabled: true, themeMode: 'classic', reducedMotion: false, qualityTier: 'high', fps: 60, staticFallback: false, webglReason: null,
  sceneError: null, loadedAssets: [], failedAssets: [], debugPanelOpen: false, particleConfig: DEFAULT_PARTICLE_CONFIG,
  muted: false, audioUnlocked: false, collectedSpiders: initialSpiders, secretUnlocked: initialSpiders.length >= SCENE_CHAPTERS.length,
  webRunnerOpen: false, toastMessage: null, scrollToProgress: null,

  setCurrentPath: (path) => set({ currentPath: path }),
  navigate: (path) => {
    pushRoutePath(path);
    set({ currentPath: path });
  },
  setActiveHubDimensionId: (id) => set({ activeHubDimensionId: id }),

  startPortalEnter: (id, divePos) => {
    const dim = getDimensionById(id);
    set({
      activeHubDimensionId: id,
      portalTransition: {
        active: true,
        direction: 'enter',
        dimensionId: id,
        progress: 0,
        accent: dim.colorA,
        divePosition: divePos ?? [0, 4.4, -74],
      },
    });
  },

  startPortalExit: () => {
    const currentId = get().activeHubDimensionId;
    const dim = getDimensionById(currentId);
    set({
      portalTransition: {
        active: true,
        direction: 'exit',
        dimensionId: currentId,
        progress: 0,
        accent: dim.colorB,
        divePosition: null,
      },
    });
  },

  setPortalProgress: (progress) =>
    set((state) => ({ portalTransition: { ...state.portalTransition, progress } })),

  finishPortalTransition: () => {
    const { portalTransition } = get();
    if (!portalTransition.active) return;

    if (portalTransition.direction === 'enter' && portalTransition.dimensionId) {
      const nextPath = `/dimension/${portalTransition.dimensionId}`;
      pushRoutePath(nextPath);
      set({
        currentPath: nextPath,
        introComplete: true,
        portalTransition: { ...portalTransition, active: false, progress: 0 },
      });
    } else {
      pushRoutePath('/');
      set({
        currentPath: '/',
        pendingReturnProgress: 0.7,
        introComplete: true,
        portalTransition: { ...portalTransition, active: false, progress: 0 },
      });
    }
  },

  clearPendingReturnProgress: () => set({ pendingReturnProgress: null }),

  setScrollProgress: (progress) => {
    const clamped = Math.min(1, Math.max(0, progress));
    const nextScene = getSceneForProgress(clamped);
    set((state) => ({
      scrollProgress: clamped,
      activeScene: state.activeScene.id === nextScene.id ? state.activeScene : nextScene,
      introComplete: state.introComplete || clamped > 0.02,
    }));
  },

  setScrollVelocity: (velocity) => set({ scrollVelocity: velocity }),
  setLoadPercent: (percent) =>
    set((state) => ({
      loadPercent: Math.min(100, Math.max(0, percent)),
      introComplete: state.introComplete || percent >= 100,
    })),
  completeIntro: () => set({ loadPercent: 100, introComplete: true, introDismissed: true }),
  dismissIntro: () => set({ introDismissed: true }),
  setCanvasReady: (canvasReady) => set({ canvasReady }),
  triggerLoaderFailsafe: () =>
    set({
      loadPercent: 100,
      introComplete: true,
      introDismissed: true,
      loaderFailsafeTriggered: true,
    }),
  setLazySceneLoading: (lazySceneLoading) => set({ lazySceneLoading }),
  toggleLetterbox: () => set((s) => ({ letterboxEnabled: !s.letterboxEnabled })),
  setLetterboxEnabled: (enabled) => set({ letterboxEnabled: enabled }),
  toggleThemeMode: () =>
    set((s) => ({ themeMode: s.themeMode === 'classic' ? 'symbiote' : 'classic' })),
  setThemeMode: (mode) => set({ themeMode: mode }),
  setReducedMotion: (reduced) => set({ reducedMotion: reduced }),
  setQualityTier: (tier) => set({ qualityTier: tier }),
  setFps: (fps) => set({ fps }),
  toggleStaticFallback: () => set((s) => ({ staticFallback: !s.staticFallback })),
  setStaticFallback: (enabled) => set({ staticFallback: enabled }),
  setWebglReason: (webglReason) => set({ webglReason }),
  setSceneError: (sceneError) => set({ sceneError }),
  recordAssetLoaded: (assetPath) =>
    set((s) =>
      s.loadedAssets.includes(assetPath)
        ? s
        : {
            loadedAssets: [...s.loadedAssets, assetPath],
            failedAssets: s.failedAssets.filter((p) => p !== assetPath),
          }
    ),
  recordAssetFailed: (assetPath) =>
    set((s) =>
      s.failedAssets.includes(assetPath)
        ? s
        : { failedAssets: [...s.failedAssets, assetPath] }
    ),
  toggleDebugPanel: () => set((s) => ({ debugPanelOpen: !s.debugPanelOpen })),
  setParticleConfig: (patch) =>
    set((s) => ({ particleConfig: { ...s.particleConfig, ...patch } })),
  toggleMute: () => set((s) => ({ muted: !s.muted })),
  unlockAudio: () => set({ audioUnlocked: true }),
  collectSpider: (sceneId) => {
    const prev = get().collectedSpiders;
    if (prev.includes(sceneId)) return;
    const next = [...prev, sceneId];
    persistCollectedSpiders(next);
    const unlocked = next.length >= SCENE_CHAPTERS.length;
    set({
      collectedSpiders: next,
      secretUnlocked: get().secretUnlocked || unlocked,
      toastMessage: unlocked
        ? 'ALL 8 SPIDERS COLLECTED // SECRET VAULT UNLOCKED'
        : `SPIDER RELIC ${next.length}/8 COLLECTED (${sceneId})`,
    });
  },
  unlockSecret: () => set({ secretUnlocked: true }),
  setWebRunnerOpen: (open) => set({ webRunnerOpen: open }),
  showToast: (msg) => set({ toastMessage: msg }),
  clearToast: () => set({ toastMessage: null }),
  setScrollToHandler: (fn) => set({ scrollToProgress: fn }),
}));
