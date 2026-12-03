import { useEffect, useRef } from 'react';
import { useStore } from '../state/useStore';

interface Vec2 {
  x: number;
  y: number;
}

interface CanvasSpider {
  x: number;
  y: number;
  angle: number;
  speed: number;
  scale: number;
  phase: number;
  edge: number; // 0=top, 1=right, 2=bottom, 3=left
  target: Vec2;
}

function pickEdgePoint(edge: number, w: number, h: number): Vec2 {
  const pad = 18;
  switch (edge % 4) {
    case 0:
      return { x: pad + Math.random() * Math.max(40, w - pad * 2), y: pad + Math.random() * 24 };
    case 1:
      return { x: w - pad - Math.random() * 24, y: pad + Math.random() * Math.max(40, h - pad * 2) };
    case 2:
      return { x: pad + Math.random() * Math.max(40, w - pad * 2), y: h - pad - Math.random() * 24 };
    default:
      return { x: pad + Math.random() * 24, y: pad + Math.random() * Math.max(40, h - pad * 2) };
  }
}

/**
 * Analytical 2-bone planar IK solver for each spider leg segment.
 */
function solveTwoBoneIK(
  root: Vec2,
  foot: Vec2,
  lenA: number,
  lenB: number,
  bendSign: number
): Vec2 {
  const dx = foot.x - root.x;
  const dy = foot.y - root.y;
  const dist = Math.min(lenA + lenB - 0.01, Math.max(0.01, Math.hypot(dx, dy)));
  const baseAngle = Math.atan2(dy, dx);
  const cosAngle =
    (lenA * lenA + dist * dist - lenB * lenB) / Math.max(0.001, 2 * lenA * dist);
  const clampedCos = Math.min(1, Math.max(-1, cosAngle));
  const kneeAngle = baseAngle + bendSign * Math.acos(clampedCos);
  return {
    x: root.x + Math.cos(kneeAngle) * lenA,
    y: root.y + Math.sin(kneeAngle) * lenA,
  };
}

/**
 * 2D canvas procedural spider swarm crawling along viewport edges with 2-bone IK legs.
 */
export function SpiderSwarm() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const spiderCount = width < 768 ? 2 : 5;
    const spiders: CanvasSpider[] = Array.from({ length: spiderCount }, (_, idx) => {
      const edge = idx % 4;
      const start = pickEdgePoint(edge, width, height);
      return {
        x: start.x,
        y: start.y,
        angle: 0,
        speed: 22 + (idx % 3) * 8,
        scale: 0.72 + (idx % 3) * 0.14,
        phase: idx * 1.4,
        edge,
        target: pickEdgePoint(edge, width, height),
      };
    });

    let rafId = 0;
    let lastTime = performance.now();

    const drawSpider = (sp: CanvasSpider, accentColor: string, strideTime: number) => {
      ctx.save();
      ctx.translate(sp.x, sp.y);
      ctx.rotate(sp.angle);
      ctx.scale(sp.scale, sp.scale);

      // 8 IK legs (4 per side)
      ctx.strokeStyle = 'rgba(232, 236, 245, 0.34)';
      ctx.lineWidth = 1.1;

      const legAttachments = [-3.5, -1.2, 1.2, 3.5];
      for (let side = -1; side <= 1; side += 2) {
        for (let i = 0; i < 4; i++) {
          const root: Vec2 = { x: legAttachments[i], y: side * 2.2 };
          const gait = Math.sin(strideTime * 8 + i * 1.6 + (side > 0 ? Math.PI : 0));
          const foot: Vec2 = {
            x: legAttachments[i] * 2.1 + gait * 2.4,
            y: side * (11.5 - Math.abs(i - 1.5) * 1.4),
          };
          const knee = solveTwoBoneIK(root, foot, 6.8, 7.2, side);

          ctx.beginPath();
          ctx.moveTo(root.x, root.y);
          ctx.lineTo(knee.x, knee.y);
          ctx.lineTo(foot.x, foot.y);
          ctx.stroke();
        }
      }

      // Abdomen + Cephalothorax
      ctx.fillStyle = 'rgba(11, 16, 38, 0.75)';
      ctx.beginPath();
      ctx.ellipse(-3.6, 0, 3.8, 2.7, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(2.2, 0, 2.3, 1.9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tiny glowing S-dot crest
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.arc(-3.6, 0, 1.0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const { reducedMotion, qualityTier, themeMode } = useStore.getState();
      ctx.clearRect(0, 0, width, height);

      if (!reducedMotion && qualityTier !== 'low') {
        const accent = themeMode === 'symbiote' ? '#7B2CFF' : '#E0182D';
        const t = now / 1000;

        for (const sp of spiders) {
          const dx = sp.target.x - sp.x;
          const dy = sp.target.y - sp.y;
          const dist = Math.hypot(dx, dy);

          if (dist < 10) {
            if (Math.random() < 0.35) sp.edge = (sp.edge + 1) % 4;
            sp.target = pickEdgePoint(sp.edge, width, height);
          } else {
            const desiredAngle = Math.atan2(dy, dx);
            sp.angle += Math.atan2(Math.sin(desiredAngle - sp.angle), Math.cos(desiredAngle - sp.angle)) * Math.min(1, dt * 6);
            sp.x += Math.cos(sp.angle) * sp.speed * dt;
            sp.y += Math.sin(sp.angle) * sp.speed * dt;
          }

          drawSpider(sp, accent, t + sp.phase);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-25 h-full w-full opacity-75"
    />
  );
}
