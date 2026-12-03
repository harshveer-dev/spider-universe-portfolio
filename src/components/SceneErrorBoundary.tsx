import { Component, type ReactNode } from 'react';
import { useStore } from '../state/useStore';

interface SceneErrorBoundaryProps {
  sceneName: string;
  children: ReactNode;
  compact?: boolean;
  onSkipIntro?: () => void;
}

interface SceneErrorBoundaryState {
  error: Error | null;
}

/**
 * DOM-safe ErrorBoundary wrapping <Canvas> and every lazy overlay/route.
 * Displays a concise error card with both Retry and Skip Intro recovery actions.
 */
export class SceneErrorBoundary extends Component<
  SceneErrorBoundaryProps,
  SceneErrorBoundaryState
> {
  state: SceneErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): SceneErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error) {
    console.warn(`[SPIDERVERSE] Scene "${this.props.sceneName}" encountered an error:`, error);
  }

  private handleRetry = () => {
    this.setState({ error: null });
  };

  private handleSkip = () => {
    const store = useStore.getState();
    store.completeIntro();
    store.scrollToProgress?.(0.065);
    this.props.onSkipIntro?.();
    this.setState({ error: null });
  };

  render() {
    if (!this.state.error) {
      return this.props.children;
    }

    const wrapperClass = this.props.compact
      ? 'pointer-events-auto fixed bottom-20 left-1/2 z-50 w-[min(92vw,420px)] -translate-x-1/2'
      : 'pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-[var(--void)]/90 px-4';

    return (
      <div role="alert" className={wrapperClass}>
        <div className="w-full max-w-md rounded border border-[var(--spider-red)]/55 bg-[var(--navy)]/95 p-5 text-center text-[var(--web-white)] shadow-2xl backdrop-blur-md">
          <p
            className="text-[10px] tracking-[0.26em] text-[var(--spider-red)]"
            style={{ fontFamily: 'var(--font-tech)' }}
          >
            SCENE RECOVERY // {this.props.sceneName.toUpperCase()}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-[var(--web-white)]/85 sm:text-sm">
            {this.state.error.message || 'A rendering error interrupted this scene.'}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={this.handleSkip}
              className="rounded border border-[var(--neon-cyan)]/70 bg-[var(--neon-cyan)]/15 px-3.5 py-1.5 text-[10px] font-bold tracking-[0.2em] text-[var(--neon-cyan)] transition hover:bg-[var(--neon-cyan)]/25"
              style={{ fontFamily: 'var(--font-tech)' }}
            >
              SKIP INTRO
            </button>
            <button
              type="button"
              onClick={this.handleRetry}
              className="rounded border border-white/25 bg-white/10 px-3.5 py-1.5 text-[10px] font-bold tracking-[0.2em] text-[var(--web-white)] transition hover:bg-white/20"
              style={{ fontFamily: 'var(--font-tech)' }}
            >
              RETRY
            </button>
          </div>
        </div>
      </div>
    );
  }
}

interface Scene3DErrorBoundaryProps {
  sceneId: string;
  children: ReactNode;
}

interface Scene3DErrorBoundaryState {
  hasError: boolean;
}

/**
 * R3F-safe ErrorBoundary used inside <Canvas>.
 * Never returns DOM elements inside the Three.js scene graph; instead reports error state
 * to the DOM banner so the remaining 3D timeline continues cleanly.
 */
export class Scene3DErrorBoundary extends Component<
  Scene3DErrorBoundaryProps,
  Scene3DErrorBoundaryState
> {
  state: Scene3DErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): Scene3DErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.warn(`[SPIDERVERSE] 3D scene ${this.props.sceneId} failed:`, error);
    useStore.getState().setSceneError({
      sceneId: this.props.sceneId,
      message: error.message || '3D geometry or shader failed to initialize.',
    });
  }

  componentDidUpdate(prevProps: Scene3DErrorBoundaryProps) {
    if (prevProps.sceneId !== this.props.sceneId && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

export function SceneSuspenseFallback({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-24 left-1/2 z-40 -translate-x-1/2 rounded border border-[var(--neon-cyan)]/45 bg-[var(--void)]/90 px-4 py-2 text-[10px] tracking-[0.24em] text-[var(--neon-cyan)] backdrop-blur-md"
      style={{ fontFamily: 'var(--font-tech)' }}
    >
      LOADING {label.toUpperCase()}...
    </div>
  );
}

/**
 * Displays recoverable 3D scene errors reported from inside <Canvas> with Skip Intro / Retry.
 */
export function CanvasSceneErrorBanner({ onRetry }: { onRetry: () => void }) {
  const sceneError = useStore((s) => s.sceneError);
  const setSceneError = useStore((s) => s.setSceneError);
  const completeIntro = useStore((s) => s.completeIntro);
  const scrollToProgress = useStore((s) => s.scrollToProgress);

  if (!sceneError) return null;

  return (
    <div
      role="alert"
      className="pointer-events-auto fixed bottom-24 left-1/2 z-50 w-[min(92vw,420px)] -translate-x-1/2 rounded border border-[var(--spider-red)]/60 bg-[var(--void)]/95 p-4 text-center text-[var(--web-white)] shadow-2xl backdrop-blur-md"
    >
      <p
        className="text-[10px] tracking-[0.24em] text-[var(--spider-red)]"
        style={{ fontFamily: 'var(--font-tech)' }}
      >
        3D STAGE RECOVERY // {sceneError.sceneId}
      </p>
      <p className="mt-1.5 text-xs text-[var(--web-white)]/85">{sceneError.message}</p>
      <div className="mt-3 flex justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            completeIntro();
            scrollToProgress?.(0.065);
            setSceneError(null);
          }}
          className="rounded border border-[var(--neon-cyan)]/70 bg-[var(--neon-cyan)]/15 px-3 py-1 text-[10px] font-bold tracking-[0.18em] text-[var(--neon-cyan)]"
          style={{ fontFamily: 'var(--font-tech)' }}
        >
          SKIP INTRO
        </button>
        <button
          type="button"
          onClick={() => {
            setSceneError(null);
            onRetry();
          }}
          className="rounded border border-white/25 bg-white/10 px-3 py-1 text-[10px] font-bold tracking-[0.18em] text-[var(--web-white)]"
          style={{ fontFamily: 'var(--font-tech)' }}
        >
          RETRY
        </button>
      </div>
    </div>
  );
}
