import { useEffect, useRef, useState } from 'react';
import { useStore } from '../state/useStore';

const BEST_SCORE_KEY = 'spiderverse_webrunner_best_v1';

interface Obstacle {
  x: number;
  gapY: number;
  gapH: number;
  passed: boolean;
}

/**
 * Playable HTML5 Canvas "Web Runner" easter-egg mini-game.
 */
export default function WebRunnerGame() {
  const setWebRunnerOpen = useStore((s) => s.setWebRunnerOpen);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => {
    if (typeof window === 'undefined') return 0;
    return Number(window.localStorage.getItem(BEST_SCORE_KEY) || 0);
  });
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setWebRunnerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setWebRunnerOpen]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 640;
    const h = 360;
    let playerY = h * 0.5;
    let velY = 0;
    let frame = 0;
    let alive = true;
    let currentScore = 0;
    let grappleTimer = 0;
    const obstacles: Obstacle[] = [];

    const swingPulse = () => {
      if (!alive) {
        playerY = h * 0.5;
        velY = 0;
        obstacles.length = 0;
        currentScore = 0;
        alive = true;
        setScore(0);
        setGameOver(false);
        return;
      }
      velY = -6.2;
      grappleTimer = 10;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        swingPulse();
      }
    };
    canvas.addEventListener('pointerdown', swingPulse);
    window.addEventListener('keydown', handleKeyDown);

    let raf = 0;
    const tick = () => {
      frame += 1;
      ctx.fillStyle = '#05060A';
      ctx.fillRect(0, 0, w, h);

      // Skyline grid lines
      ctx.strokeStyle = 'rgba(25, 230, 255, 0.1)';
      for (let gx = -(frame * 3) % 48; gx < w; gx += 48) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }

      if (alive) {
        velY += 0.34;
        playerY += velY;
        if (playerY < 14 || playerY > h - 14) {
          alive = false;
          setGameOver(true);
        }

        if (frame % 75 === 0) {
          obstacles.push({
            x: w + 24,
            gapY: 65 + Math.random() * (h - 190),
            gapH: 112,
            passed: false,
          });
        }

        for (let i = obstacles.length - 1; i >= 0; i--) {
          const ob = obstacles[i];
          ob.x -= 3.6;

          ctx.fillStyle = '#E0182D';
          ctx.fillRect(ob.x, 0, 20, ob.gapY);
          ctx.fillRect(ob.x, ob.gapY + ob.gapH, 20, h - (ob.gapY + ob.gapH));

          const hitX = ob.x < 104 && ob.x + 20 > 76;
          const hitY = playerY - 10 < ob.gapY || playerY + 10 > ob.gapY + ob.gapH;
          if (hitX && hitY) {
            alive = false;
            setGameOver(true);
          }

          if (!ob.passed && ob.x + 20 < 76) {
            ob.passed = true;
            currentScore += 1;
            setScore(currentScore);
            setBest((prev) => {
              const next = Math.max(prev, currentScore);
              window.localStorage.setItem(BEST_SCORE_KEY, String(next));
              return next;
            });
          }

          if (ob.x < -40) obstacles.splice(i, 1);
        }
      }

      // Draw web grapple strand when swinging
      if (grappleTimer > 0) {
        grappleTimer -= 1;
        ctx.strokeStyle = '#E8ECF5';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(90, playerY);
        ctx.lineTo(155, 0);
        ctx.stroke();
      }

      // Player runner node
      ctx.fillStyle = '#19E6FF';
      ctx.beginPath();
      ctx.arc(90, playerY, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#E0182D';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      raf = window.requestAnimationFrame(tick);
    };

    raf = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(raf);
      canvas.removeEventListener('pointerdown', swingPulse);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <div
      role="dialog"
      aria-label="Web Runner Mini-Game"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
    >
      <div className="w-full max-w-2xl rounded-lg border border-[#19E6FF]/45 bg-[#05060A] p-4 shadow-2xl">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <p
              className="text-[10px] tracking-[0.24em] text-[#19E6FF]"
              style={{ fontFamily: 'var(--font-tech)' }}
            >
              EASTER EGG MINI-GAME // SHIFT+W
            </p>
            <h2
              className="text-2xl tracking-[0.06em] text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              WEB RUNNER — SCORE {score} · BEST {best}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setWebRunnerOpen(false)}
            className="rounded border border-white/25 px-3 py-1 text-[11px] tracking-[0.18em] text-white hover:border-[#E0182D]"
            style={{ fontFamily: 'var(--font-tech)' }}
          >
            CLOSE [ESC]
          </button>
        </div>

        <canvas
          ref={canvasRef}
          width={640}
          height={360}
          className="w-full cursor-pointer rounded border border-white/15 bg-[#05060A]"
        />

        <p className="mt-2 text-center text-xs text-white/70">
          {gameOver
            ? 'COLLISION DETECTED — CLICK OR PRESS SPACE TO RE-LAUNCH'
            : 'CLICK, TAP, OR PRESS SPACE TO WEB-SWING BETWEEN LASER TOWERS'}
        </p>
      </div>
    </div>
  );
}
