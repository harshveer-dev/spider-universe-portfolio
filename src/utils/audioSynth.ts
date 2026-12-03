import type { DimensionId } from '../dimensions/themes';

function encodeWavMono16(samples: Float32Array, sampleRate = 22050): string {
  const numSamples = samples.length;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  for (let i = 0; i < numSamples; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }

  const blob = new Blob([buffer], { type: 'audio/wav' });
  return URL.createObjectURL(blob);
}

// TODO(asset): Replace synthesized WAV buffers with mastered CC0 / original /public/audio/*.mp3 stems.
export function buildRainAmbienceWav(): string {
  const sr = 22050;
  const len = sr * 3;
  const out = new Float32Array(len);
  let lp = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    lp = lp * 0.92 + white * 0.08;
    const hum = Math.sin((i / sr) * Math.PI * 2 * 55) * 0.035;
    out[i] = lp * 0.24 + hum;
  }
  return encodeWavMono16(out, sr);
}

export function buildWhooshWav(): string {
  const sr = 22050;
  const len = Math.floor(sr * 0.55);
  const out = new Float32Array(len);
  let lp = 0;
  for (let i = 0; i < len; i++) {
    const t = i / len;
    const env = Math.sin(t * Math.PI);
    const white = Math.random() * 2 - 1;
    lp = lp * (0.85 - env * 0.35) + white * (0.15 + env * 0.35);
    const sweep = Math.sin((i / sr) * Math.PI * 2 * (120 + env * 220)) * 0.14;
    out[i] = (lp * 0.38 + sweep) * env;
  }
  return encodeWavMono16(out, sr);
}

export function buildPortalHitWav(): string {
  const sr = 22050;
  const len = Math.floor(sr * 0.95);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const env = Math.exp(-t * 3.8);
    const sub = Math.sin(t * Math.PI * 2 * (140 - t * 95)) * 0.48;
    const shimmer = Math.sin(t * Math.PI * 2 * (520 + t * 260)) * 0.18;
    out[i] = (sub + shimmer) * env;
  }
  return encodeWavMono16(out, sr);
}

export function buildChimeWav(): string {
  const sr = 22050;
  const len = Math.floor(sr * 0.4);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const env = Math.exp(-t * 9);
    out[i] =
      (Math.sin(t * Math.PI * 2 * 660) * 0.28 +
        Math.sin(t * Math.PI * 2 * 990) * 0.22) *
      env;
  }
  return encodeWavMono16(out, sr);
}

export function buildDimensionDroneWav(id: DimensionId): string {
  const sr = 22050;
  const len = sr * 3;
  const out = new Float32Array(len);

  const rootFreq: Record<DimensionId, number> = {
    'neon-drift': 110,
    'halftone-riot': 98,
    'black-thread': 65,
    'classic-weave': 130.81,
    'dust-realm': 82.41,
  };
  const f0 = rootFreq[id] ?? 110;

  for (let i = 0; i < len; i++) {
    const t = i / sr;
    const pulse = id === 'neon-drift' ? 0.5 + 0.5 * Math.sin(t * Math.PI * 4) : 1;
    const fifth = Math.sin(t * Math.PI * 2 * (f0 * 1.5)) * 0.08;
    const fundamental = Math.sin(t * Math.PI * 2 * f0) * 0.14;
    const octave = Math.sin(t * Math.PI * 2 * (f0 * 2)) * 0.05 * pulse;
    // Smooth loop crossfade near ends
    const edgeFade = Math.min(1, Math.min(t / 0.08, (3 - t) / 0.08));
    out[i] = (fundamental + fifth + octave) * edgeFade;
  }
  return encodeWavMono16(out, sr);
}
