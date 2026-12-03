import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../state/useStore';

interface CaptionBeat {
  id: number;
  start: number;
  end: number;
  speaker: string;
  line: string;
}

const ORIGIN_CAPTIONS: readonly CaptionBeat[] = [
  {
    id: 0,
    start: 0.2,
    end: 0.238,
    speaker: 'ORIGIN // THREAD 01',
    line: 'Every universe begins with a single luminous thread spun into the void.',
  },
  {
    id: 1,
    start: 0.238,
    end: 0.275,
    speaker: 'VEER // ARCHITECT',
    line: 'I build real-time 3D worlds, custom shaders, and tactile interfaces that answer every gesture.',
  },
  {
    id: 2,
    start: 0.275,
    end: 0.312,
    speaker: 'SIGNAL // TENSION',
    line: 'When engineering precision meets comic-frame kinetics, pixels stop feeling flat...',
  },
  {
    id: 3,
    start: 0.312,
    end: 0.352,
    speaker: 'AWAKENING // ACT II',
    line: '...and an ordinary portfolio becomes a living spider world.',
  },
];

export default function S2OriginCaptions() {
  const scrollProgress = useStore((s) => s.scrollProgress);
  const reducedMotion = useStore((s) => s.reducedMotion);

  if (scrollProgress < 0.2 || scrollProgress > 0.352) {
    return null;
  }

  const activeBeat =
    ORIGIN_CAPTIONS.find((c) => scrollProgress >= c.start && scrollProgress < c.end) ??
    ORIGIN_CAPTIONS[ORIGIN_CAPTIONS.length - 1];

  return (
    <section
      aria-label="S2 Origin Story Subtitles"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 z-25 flex justify-center px-4"
      style={{ bottom: 'calc(var(--letterbox-h, 0px) + 74px)' }}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={activeBeat.id}
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.32 }}
          className="max-w-xl rounded border border-white/15 bg-[var(--void)]/88 px-5 py-3 text-center shadow-2xl backdrop-blur-md"
        >
          <p
            className="mb-1 text-[10px] tracking-[0.26em] text-[var(--accent-secondary)]"
            style={{ fontFamily: 'var(--font-tech)' }}
          >
            {activeBeat.speaker}
          </p>
          <p className="text-sm leading-relaxed text-[var(--web-white)] sm:text-base">
            {activeBeat.line}
          </p>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
