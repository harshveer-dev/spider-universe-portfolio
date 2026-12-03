import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { getDimensionById } from '../dimensions/themes';
import { useStore } from '../state/useStore';
import { isWebGLAvailable } from '../utils/webglSupport';
import portalTearFrag from '../three/shaders/portalTear.glsl?raw';

const QUAD_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export default function PortalTransition() {
  const portal = useStore((s) => s.portalTransition);
  const reducedMotion = useStore((s) => s.reducedMotion);
  const setPortalProgress = useStore((s) => s.setPortalProgress);
  const finishPortalTransition = useStore((s) => s.finishPortalTransition);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Run ~1.5s portal tear animation timeline (0.2s if reducedMotion)
  useEffect(() => {
    if (!portal.active) return;

    const durationMs = reducedMotion ? 220 : portal.direction === 'enter' ? 1450 : 1150;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / durationMs);
      setPortalProgress(p);
      if (p < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        finishPortalTransition();
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [portal.active, portal.direction, reducedMotion, setPortalProgress, finishPortalTransition]);

  // Render full-screen GLSL portal tear shader onto dedicated lightweight WebGL quad
  useEffect(() => {
    if (!portal.active || !canvasRef.current || !isWebGLAvailable()) return;

    const canvas = canvasRef.current;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
    } catch (err) {
      console.warn('[SPIDERVERSE] PortalTransition WebGL init failed; using CSS fade fallback.', err);
      return;
    }
    renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const dim = getDimensionById(portal.dimensionId);

    const material = new THREE.ShaderMaterial({
      vertexShader: QUAD_VERT,
      fragmentShader: portalTearFrag,
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uProgress: { value: 0 },
        uDirection: { value: portal.direction === 'enter' ? 1 : -1 },
        uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
        uColorA: { value: new THREE.Color(dim.colorA) },
        uColorB: { value: new THREE.Color(dim.colorB) },
      },
    });

    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    scene.add(quad);

    const handleResize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      material.uniforms.uResolution.value.set(window.innerWidth, window.innerHeight);
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    let raf = 0;
    const t0 = performance.now();
    const draw = (now: number) => {
      const state = useStore.getState().portalTransition;
      material.uniforms.uTime.value = (now - t0) / 1000;
      material.uniforms.uProgress.value = state.progress;
      renderer.render(scene, camera);
      raf = window.requestAnimationFrame(draw);
    };
    raf = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', handleResize);
      quad.geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, [portal.active, portal.dimensionId, portal.direction]);

  if (!portal.active) {
    return null;
  }

  const dim = getDimensionById(portal.dimensionId);

  return (
    <div
      role="dialog"
      aria-label={`Portal transition ${portal.direction === 'enter' ? 'to' : 'from'} ${dim.name}`}
      className="fixed inset-0 z-50 flex flex-col items-center justify-end pb-20"
    >
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />

      <div className="relative z-10 flex flex-col items-center gap-2 text-center">
        <p
          className="text-xs tracking-[0.28em] text-white"
          style={{ fontFamily: 'var(--font-tech)' }}
        >
          {portal.direction === 'enter'
            ? `TEARING REALITY // ${dim.name.toUpperCase()}`
            : 'RETURNING TO MULTIVERSE HUB'}
        </p>

        <button
          type="button"
          onClick={finishPortalTransition}
          className="rounded border border-white/25 bg-[var(--void)]/85 px-4 py-1.5 text-[10px] tracking-[0.2em] text-white transition hover:border-[var(--neon-cyan)]"
          style={{ fontFamily: 'var(--font-tech)' }}
        >
          SKIP PORTAL
        </button>
      </div>
    </div>
  );
}
