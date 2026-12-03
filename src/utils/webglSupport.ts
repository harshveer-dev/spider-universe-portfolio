export interface WebGLCheckResult {
  supported: boolean;
  contextName: 'webgl2' | 'webgl' | null;
  reason: string | null;
}

let cachedResult: WebGLCheckResult | null = null;

/**
 * Checks whether the browser can allocate a live WebGL2/WebGL context.
 * Immediately releases the test context to preserve GPU context slots.
 */
export function checkWebGLSupport(): WebGLCheckResult {
  if (cachedResult) return cachedResult;

  if (typeof document === 'undefined') {
    return { supported: false, contextName: null, reason: 'DOM document unavailable.' };
  }

  try {
    const testCanvas = document.createElement('canvas');
    const gl2 = testCanvas.getContext('webgl2');
    if (gl2) {
      gl2.getExtension('WEBGL_lose_context')?.loseContext();
      cachedResult = { supported: true, contextName: 'webgl2', reason: null };
      return cachedResult;
    }

    const gl1 =
      testCanvas.getContext('webgl') ||
      (testCanvas.getContext('experimental-webgl') as WebGLRenderingContext | null);
    if (gl1) {
      gl1.getExtension('WEBGL_lose_context')?.loseContext();
      cachedResult = { supported: true, contextName: 'webgl', reason: null };
      return cachedResult;
    }

    cachedResult = {
      supported: false,
      contextName: null,
      reason: 'Browser returned null for both WebGL2 and WebGL contexts.',
    };
  } catch (err) {
    cachedResult = {
      supported: false,
      contextName: null,
      reason: err instanceof Error ? err.message : 'WebGL context creation threw an error.',
    };
  }

  return cachedResult;
}

export function isWebGLAvailable(): boolean {
  return checkWebGLSupport().supported;
}
