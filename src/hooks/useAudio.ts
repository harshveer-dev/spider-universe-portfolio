import { useEffect, useRef } from 'react';
import { Howl, Howler } from 'howler';
import { parseRoute } from '../app/routes';
import type { DimensionId } from '../dimensions/themes';
import { useStore } from '../state/useStore';
import {
  buildChimeWav,
  buildDimensionDroneWav,
  buildPortalHitWav,
  buildRainAmbienceWav,
  buildWhooshWav,
} from '../utils/audioSynth';

interface SoundBank {
  urls: string[];
  rain: Howl;
  whoosh: Howl;
  portal: Howl;
  chime: Howl;
  dimensions: Record<DimensionId, Howl>;
}

function createSoundBank(): SoundBank {
  const rainUrl = buildRainAmbienceWav();
  const whooshUrl = buildWhooshWav();
  const portalUrl = buildPortalHitWav();
  const chimeUrl = buildChimeWav();

  const dimIds: DimensionId[] = [
    'neon-drift',
    'halftone-riot',
    'black-thread',
    'classic-weave',
    'dust-realm',
  ];
  const dimUrls: string[] = [];
  const dimensions = {} as Record<DimensionId, Howl>;

  for (const id of dimIds) {
    const u = buildDimensionDroneWav(id);
    dimUrls.push(u);
    dimensions[id] = new Howl({ src: [u], format: ['wav'], loop: true, volume: 0.35 });
  }

  return {
    urls: [rainUrl, whooshUrl, portalUrl, chimeUrl, ...dimUrls],
    rain: new Howl({ src: [rainUrl], format: ['wav'], loop: true, volume: 0.28 }),
    whoosh: new Howl({ src: [whooshUrl], format: ['wav'], volume: 0.35 }),
    portal: new Howl({ src: [portalUrl], format: ['wav'], volume: 0.45 }),
    chime: new Howl({ src: [chimeUrl], format: ['wav'], volume: 0.4 }),
    dimensions,
  };
}

/**
 * Manages Howler spatial/scene audio.
 * Audio initializes and unlocks strictly after the first user gesture.
 */
export function useAudio(): void {
  const bankRef = useRef<SoundBank | null>(null);
  const audioUnlocked = useStore((s) => s.audioUnlocked);
  const muted = useStore((s) => s.muted);
  const currentPath = useStore((s) => s.currentPath);
  const portalActive = useStore((s) => s.portalTransition.active);
  const collectedCount = useStore((s) => s.collectedSpiders.length);

  const lastWhooshMsRef = useRef(0);
  const prevPortalRef = useRef(false);
  const prevCollectedRef = useRef(collectedCount);

  // Unlock audio strictly on user gesture
  useEffect(() => {
    const unlock = () => {
      if (!bankRef.current) {
        bankRef.current = createSoundBank();
      }
      if (!useStore.getState().audioUnlocked) {
        useStore.getState().unlockAudio();
      }
      Howler.mute(useStore.getState().muted);
    };

    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  // Sync Howler global mute state only after user gesture unlocks audio
  useEffect(() => {
    if (!audioUnlocked) return;
    Howler.mute(muted);
  }, [audioUnlocked, muted]);

  // Switch between rain ambience (home timeline) and per-dimension synth drones
  useEffect(() => {
    const bank = bankRef.current;
    if (!audioUnlocked || !bank) return;

    const route = parseRoute(currentPath);
    Object.values(bank.dimensions).forEach((track) => {
      if (track.playing()) track.stop();
    });

    if (route.page === 'dimension') {
      if (bank.rain.playing()) bank.rain.pause();
      const dimTrack = bank.dimensions[route.dimensionId];
      if (dimTrack && !dimTrack.playing()) dimTrack.play();
    } else {
      if (!bank.rain.playing()) bank.rain.play();
    }
  }, [audioUnlocked, currentPath]);

  // Portal tear hit SFX
  useEffect(() => {
    const bank = bankRef.current;
    if (audioUnlocked && bank && portalActive && !prevPortalRef.current) {
      bank.portal.play();
    }
    prevPortalRef.current = portalActive;
  }, [audioUnlocked, portalActive]);

  // Collectible spider chime SFX
  useEffect(() => {
    const bank = bankRef.current;
    if (audioUnlocked && bank && collectedCount > prevCollectedRef.current) {
      bank.chime.play();
    }
    prevCollectedRef.current = collectedCount;
  }, [audioUnlocked, collectedCount]);

  // Velocity-triggered S3 web-swing whoosh & S6 dawn rain fade
  useEffect(() => {
    return useStore.subscribe((state) => {
      const bank = bankRef.current;
      if (!state.audioUnlocked || state.muted || !bank) return;

      const rainVol = state.scrollProgress > 0.88 ? 0.08 : 0.28;
      if (Math.abs(bank.rain.volume() - rainVol) > 0.04) {
        bank.rain.volume(rainVol);
      }

      if (
        state.scrollProgress >= 0.35 &&
        state.scrollProgress <= 0.6 &&
        Math.abs(state.scrollVelocity) > 0.08
      ) {
        const now = performance.now();
        if (now - lastWhooshMsRef.current > 750) {
          lastWhooshMsRef.current = now;
          bank.whoosh.play();
        }
      }
    });
  }, []);

  // Cleanup generated Blob URLs & Howl instances on unmount
  useEffect(() => {
    return () => {
      const bank = bankRef.current;
      if (!bank) return;
      bank.rain.unload();
      bank.whoosh.unload();
      bank.portal.unload();
      bank.chime.unload();
      Object.values(bank.dimensions).forEach((h) => h.unload());
      bank.urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);
}
