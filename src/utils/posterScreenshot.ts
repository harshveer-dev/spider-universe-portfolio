import { useStore } from '../state/useStore';

function formatTimecode(progress: number): string {
  const sec = Math.min(180, Math.max(0, Math.round(progress * 180)));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `00:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Captures the active WebGL frame and exports a 1440x900 cinema-poster PNG
 * complete with 2.39:1 letterbox bars, chapter title, and live 00:MM:SS timecode.
 */
export function capturePosterFrame(): boolean {
  const sourceCanvas =
    document.querySelector('canvas[data-main-canvas="true"]') ??
    document.querySelector('canvas');
  const { activeScene, scrollProgress, themeMode, showToast } = useStore.getState();

  const width = 1440;
  const height = 900;
  const barHeight = Math.round((height - width / 2.39) / 2);

  const poster = document.createElement('canvas');
  poster.width = width;
  poster.height = height;
  const ctx = poster.getContext('2d');
  if (!ctx) return false;

  ctx.fillStyle = themeMode === 'symbiote' ? '#0A0A0F' : '#05060A';
  ctx.fillRect(0, 0, width, height);

  if (
    sourceCanvas instanceof HTMLCanvasElement &&
    sourceCanvas.width > 0 &&
    sourceCanvas.height > 0
  ) {
    try {
      ctx.drawImage(sourceCanvas, 0, 0, width, height);
    } catch {
      // Fall back cleanly to stylized poster backdrop if WebGL buffer is unavailable.
    }
  }

  // Subtle vignette
  const vig = ctx.createRadialGradient(width / 2, height / 2, 260, width / 2, height / 2, 840);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(5,6,10,0.65)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);

  // 2.39:1 Cinema Bars
  ctx.fillStyle = '#020306';
  ctx.fillRect(0, 0, width, barHeight);
  ctx.fillRect(0, height - barHeight, width, barHeight);

  // Top & Bottom Poster Typography
  const timecode = formatTimecode(scrollProgress);
  ctx.fillStyle = '#19E6FF';
  ctx.font = '700 20px Orbitron, monospace';
  ctx.fillText(`SPIDERVERSE // ${activeScene.chapter} — ${activeScene.title}`, 56, 86);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#E8ECF5';
  ctx.fillText(timecode, width - 56, 86);

  ctx.textAlign = 'left';
  ctx.font = '400 48px "Bebas Neue", Impact, sans-serif';
  ctx.fillStyle = '#E8ECF5';
  ctx.fillText('VEER — A CREATIVE DEVELOPER FILM', 56, height - 54);

  ctx.textAlign = 'right';
  ctx.font = '700 16px Orbitron, monospace';
  ctx.fillStyle = '#E0182D';
  ctx.fillText(`${themeMode.toUpperCase()} EDITION`, width - 56, height - 62);

  const url = poster.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = `spiderverse-${activeScene.id.toLowerCase()}-${timecode.replace(/:/g, '-')}.png`;
  link.href = url;
  link.click();

  showToast(`POSTER CAPTURED // ${activeScene.chapter} (${timecode})`);
  return true;
}
