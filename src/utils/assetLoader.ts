import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { useStore } from '../state/useStore';

const gltfCache = new Map<string, Promise<THREE.Group | null>>();
const textureCache = new Map<string, Promise<THREE.Texture | null>>();
let managerHooked = false;

export function attachGlobalAssetTracking(): void {
  if (managerHooked) return;
  managerHooked = true;

  const prevError = THREE.DefaultLoadingManager.onError;
  THREE.DefaultLoadingManager.onError = (url: string) => {
    console.warn(`[SPIDERVERSE] Three LoadingManager error for "${url}" — using placeholder.`);
    useStore.getState().recordAssetFailed(url);
    prevError?.(url);
  };
}

/**
 * Loads a GLB/GLTF model with timeout + full error recovery.
 * Logs a clear warning and returns `null` if missing/corrupt so callers render primitive placeholders.
 */
export function loadGLTFWithFallback(url: string, timeoutMs = 6500): Promise<THREE.Group | null> {
  attachGlobalAssetTracking();
  const cached = gltfCache.get(url);
  if (cached) return cached;

  const loader = new GLTFLoader();
  const promise = new Promise<THREE.Group | null>((resolve) => {
    let settled = false;
    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      console.warn(
        `[SPIDERVERSE] Timed out loading model "${url}" after ${timeoutMs}ms — falling back to placeholder (// TODO(asset)).`
      );
      useStore.getState().recordAssetFailed(url);
      resolve(null);
    }, timeoutMs);

    loader
      .loadAsync(url)
      .then((gltf) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        if (!gltf?.scene) {
          console.warn(
            `[SPIDERVERSE] Model "${url}" contained no scene graph — falling back to placeholder (// TODO(asset)).`
          );
          useStore.getState().recordAssetFailed(url);
          resolve(null);
          return;
        }
        useStore.getState().recordAssetLoaded(url);
        resolve(gltf.scene);
      })
      .catch((err) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        console.warn(
          `[SPIDERVERSE] Failed to load model "${url}" — falling back to primitive placeholder (// TODO(asset)).`,
          err
        );
        useStore.getState().recordAssetFailed(url);
        resolve(null);
      });
  });

  gltfCache.set(url, promise);
  return promise;
}

/**
 * Loads a Texture with error recovery so missing textures never suspend or crash scenes.
 */
export function loadTextureWithFallback(url: string): Promise<THREE.Texture | null> {
  attachGlobalAssetTracking();
  const cached = textureCache.get(url);
  if (cached) return cached;

  const loader = new THREE.TextureLoader();
  const promise = loader
    .loadAsync(url)
    .then((tex) => {
      useStore.getState().recordAssetLoaded(url);
      return tex;
    })
    .catch((err) => {
      console.warn(
        `[SPIDERVERSE] Failed to load texture "${url}" — falling back to procedural material (// TODO(asset)).`,
        err
      );
      useStore.getState().recordAssetFailed(url);
      return null;
    });

  textureCache.set(url, promise);
  return promise;
}

export async function recordDocumentFonts(): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return;
  try {
    await document.fonts.ready;
    const { recordAssetLoaded, recordAssetFailed } = useStore.getState();
    document.fonts.forEach((face) => {
      const label = `font:${face.family}:${face.weight}`;
      if (face.status === 'loaded') {
        recordAssetLoaded(label);
      } else if (face.status === 'error') {
        console.warn(`[SPIDERVERSE] Failed to load font "${label}" — using system fallback.`);
        recordAssetFailed(label);
      }
    });
  } catch (err) {
    console.warn('[SPIDERVERSE] Font readiness check failed — continuing with fallbacks.', err);
  }
}
