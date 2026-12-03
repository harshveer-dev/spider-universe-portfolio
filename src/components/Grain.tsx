import { useEffect, useState } from 'react';
import { useStore } from '../state/useStore';

/**
 * Generates a small 128x128 monochrome noise tile once so CSS background-repeat
 * renders crisp 35mm film grain with zero per-frame JS work.
 */
function createNoiseDataUrl(): string {
  if (typeof document === 'undefined') return '';
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const img = ctx.createImageData(size, size);
  const data = img.data;
  for (let i = 0; i < data.length; i += 4) {
    const shade = Math.floor(Math.random() * 255);
    data[i] = shade;
    data[i + 1] = shade;
    data[i + 2] = shade;
    data[i + 3] = 28;
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL('image/png');
}

export function Grain() {
  const reducedMotion = useStore((s) => s.reducedMotion);
  const [tileUrl, setTileUrl] = useState('');

  useEffect(() => {
    setTileUrl(createNoiseDataUrl());
  }, []);

  return (
    <>
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-30 opacity-45 mix-blend-soft-light ${
          reducedMotion ? '' : 'film-grain-animate'
        }`}
        style={{
          backgroundImage: tileUrl ? `url(${tileUrl})` : undefined,
          backgroundRepeat: 'repeat',
          backgroundSize: '128px 128px',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, transparent 58%, rgba(5, 6, 10, 0.58) 100%)',
        }}
      />
    </>
  );
}
