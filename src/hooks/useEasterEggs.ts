import { useEffect, useRef } from 'react';
import { useStore } from '../state/useStore';

const KONAMI_SEQUENCE = [
  'arrowup',
  'arrowup',
  'arrowdown',
  'arrowdown',
  'arrowleft',
  'arrowright',
  'arrowleft',
  'arrowright',
  'b',
  'a',
] as const;

/**
 * Registers global easter eggs:
 * - Konami code -> unlocks Secret Vault + enables Symbiote Overdrive + triggers toast
 * - Shift+W -> launches Web Runner mini-game
 * - Shift+E -> navigates to Episodes dev-log
 */
export function useEasterEggs(): void {
  const indexRef = useRef(0);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }

      const key = e.key.toLowerCase();

      // Secret key shortcuts
      if (e.shiftKey && key === 'w') {
        e.preventDefault();
        useStore.getState().setWebRunnerOpen(true);
        return;
      }
      if (e.shiftKey && key === 'e') {
        e.preventDefault();
        useStore.getState().navigate('/episodes');
        return;
      }

      // Konami code detector
      const expected = KONAMI_SEQUENCE[indexRef.current];
      if (key === expected) {
        indexRef.current += 1;
        if (indexRef.current === KONAMI_SEQUENCE.length) {
          indexRef.current = 0;
          const store = useStore.getState();
          store.setThemeMode('symbiote');
          store.unlockSecret();
          store.showToast('KONAMI OVERDRIVE // SECRET VAULT & WEB RUNNER UNLOCKED');
        }
      } else {
        indexRef.current = key === KONAMI_SEQUENCE[0] ? 1 : 0;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
}
