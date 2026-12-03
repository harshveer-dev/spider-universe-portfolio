import { DIMENSIONS, getDimensionById } from '../dimensions/themes';
import { useStore } from '../state/useStore';

export default function S4HubOverlay() {
  const scrollProgress = useStore((s) => s.scrollProgress);
  const activeHubDimensionId = useStore((s) => s.activeHubDimensionId);
  const setActiveHubDimensionId = useStore((s) => s.setActiveHubDimensionId);
  const startPortalEnter = useStore((s) => s.startPortalEnter);

  if (scrollProgress < 0.598 || scrollProgress > 0.805) {
    return null;
  }

  const activeDim = getDimensionById(activeHubDimensionId);

  return (
    <section
      aria-label="S4 Multiverse Dimension Selector"
      className="pointer-events-none fixed inset-x-0 z-25 flex flex-col items-center gap-2 px-4"
      style={{ bottom: 'calc(var(--letterbox-h, 0px) + 74px)' }}
    >
      <div className="pointer-events-auto flex w-full max-w-2xl flex-col gap-2 rounded border border-white/15 bg-[var(--void)]/88 p-3 backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p
              className="text-[10px] tracking-[0.24em]"
              style={{ fontFamily: 'var(--font-tech)', color: activeDim.colorB }}
            >
              {activeDim.designation}
            </p>
            <h2
              className="text-xl leading-none tracking-[0.06em] sm:text-2xl"
              style={{ fontFamily: activeDim.fontDisplay, color: activeDim.text }}
            >
              {activeDim.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => startPortalEnter(activeDim.id)}
            className="rounded border px-3.5 py-1.5 text-[11px] font-bold tracking-[0.2em] transition hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--neon-cyan)]"
            style={{
              fontFamily: 'var(--font-tech)',
              borderColor: activeDim.colorA,
              backgroundColor: `${activeDim.colorA}24`,
              color: activeDim.text,
            }}
          >
            ENTER PORTAL →
          </button>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pt-1">
          {DIMENSIONS.map((dim) => {
            const selected = dim.id === activeDim.id;
            return (
              <button
                key={dim.id}
                type="button"
                onClick={() => setActiveHubDimensionId(dim.id)}
                aria-pressed={selected}
                className={`shrink-0 rounded border px-2.5 py-1 text-[10px] tracking-[0.14em] transition ${
                  selected
                    ? 'bg-white/14 text-white'
                    : 'border-white/10 bg-white/5 text-white/65 hover:text-white'
                }`}
                style={{
                  fontFamily: 'var(--font-tech)',
                  borderColor: selected ? dim.colorA : undefined,
                }}
              >
                {dim.name}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
