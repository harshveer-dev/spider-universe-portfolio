import { useMemo } from 'react';
import { useStore } from '../state/useStore';

interface EpisodeEntry {
  slug: string;
  title: string;
  meta: string;
  paragraphs: string[];
  bullets: string[];
}

const EPISODE_FILES = import.meta.glob('/content/episodes/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

function parseEpisode(slug: string, raw: string): EpisodeEntry {
  const lines = raw.split(/\r?\n/);
  const headingLine = lines.find((l) => l.startsWith('# ')) ?? `# ${slug}`;
  const metaLine = lines.find((l) => l.startsWith('**Date:**')) ?? '';
  const paragraphs = lines.filter(
    (l) => l.trim() && !l.startsWith('# ') && !l.startsWith('**Date:**') && !l.startsWith('- ')
  );
  const bullets = lines
    .filter((l) => l.startsWith('- '))
    .map((l) => l.slice(2).trim());

  return {
    slug,
    title: headingLine.replace(/^#\s+/, ''),
    meta: metaLine.replace(/\*\*/g, ''),
    paragraphs,
    bullets,
  };
}

export default function EpisodesPage() {
  const navigate = useStore((s) => s.navigate);

  const episodes = useMemo(() => {
    return Object.entries(EPISODE_FILES)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([path, raw]) => parseEpisode(path.split('/').pop() ?? path, raw));
  }, []);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] px-5 py-10 text-[var(--web-white)] md:px-10">
      <div className="mx-auto max-w-4xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-6">
          <div>
            <p
              className="text-xs tracking-[0.26em] text-[var(--neon-cyan)]"
              style={{ fontFamily: 'var(--font-tech)' }}
            >
              DEV-LOG ARCHIVE // /CONTENT/EPISODES/*.MD
            </p>
            <h1
              className="mt-1 text-4xl tracking-[0.06em] sm:text-6xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              EPISODES
            </h1>
          </div>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="rounded border border-[var(--spider-red)] bg-[var(--spider-red)]/15 px-4 py-2 text-xs font-bold tracking-[0.18em] text-white transition hover:bg-[var(--spider-red)]/30"
            style={{ fontFamily: 'var(--font-tech)' }}
          >
            ← BACK TO FILM
          </button>
        </header>

        <main className="mt-8 flex flex-col gap-6">
          {episodes.map((ep) => (
            <article
              key={ep.slug}
              className="rounded-lg border border-white/15 bg-[var(--navy)]/45 p-6 backdrop-blur-sm"
            >
              <p
                className="text-[11px] tracking-[0.18em] text-[var(--neon-cyan)]"
                style={{ fontFamily: 'var(--font-tech)' }}
              >
                {ep.meta}
              </p>
              <h2
                className="mt-1 text-2xl tracking-[0.05em] sm:text-3xl"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {ep.title}
              </h2>
              {ep.paragraphs.map((p, idx) => (
                <p key={idx} className="mt-3 text-sm leading-relaxed text-[var(--web-white)]/85 sm:text-base">
                  {p}
                </p>
              ))}
              {ep.bullets.length > 0 && (
                <ul className="mt-4 space-y-1.5 border-t border-white/10 pt-3 text-sm text-[var(--web-white)]/80">
                  {ep.bullets.map((b, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--spider-red)]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </main>
      </div>
    </div>
  );
}
