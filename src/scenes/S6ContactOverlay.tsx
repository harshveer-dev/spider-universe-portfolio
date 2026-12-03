import { useState, type FormEvent } from 'react';
import { useStore } from '../state/useStore';

const SOCIAL_LINKS = [
  { label: 'GITHUB', href: 'https://github.com' },
  { label: 'LINKEDIN', href: 'https://linkedin.com' },
  { label: 'X / TWITTER', href: 'https://x.com' },
  { label: 'EMAIL', href: 'mailto:veer@spiderverse.dev' },
] as const;

export default function S6ContactOverlay() {
  const scrollProgress = useStore((s) => s.scrollProgress);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (scrollProgress < 0.898 || scrollProgress > 0.972) {
    return null;
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  return (
    <section
      aria-label="S6 Dawn Rooftop Contact"
      className="pointer-events-none fixed inset-0 z-25 flex items-center justify-center px-4 md:justify-end md:pr-12"
    >
      <div className="pointer-events-auto w-full max-w-md rounded border border-[#FFB347]/35 bg-[#0D0A10]/88 p-4 shadow-2xl backdrop-blur-md sm:p-5">
        <p
          className="text-[10px] tracking-[0.26em] text-[#FFB347]"
          style={{ fontFamily: 'var(--font-tech)' }}
        >
          ACT VI // DAWN TRANSMISSION
        </p>
        <h2
          className="mt-1 text-3xl leading-none tracking-[0.06em] text-[var(--web-white)] sm:text-4xl"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          SEND A SIGNAL
        </h2>

        {submitted ? (
          <div className="mt-4 rounded border border-[#FFB347]/40 bg-[#FFB347]/10 p-4">
            <p
              className="text-xs tracking-[0.18em] text-[#FFB347]"
              style={{ fontFamily: 'var(--font-tech)' }}
            >
              SIGNAL RECEIVED // STAND BY
            </p>
            <p className="mt-1.5 text-sm text-[var(--web-white)]/85">
              Thanks, {name}. Your transmission has been logged for Veer.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setName('');
                setEmail('');
                setMessage('');
              }}
              className="mt-3 rounded border border-white/20 px-3 py-1 text-[10px] tracking-[0.18em] text-white hover:border-[#FFB347]"
              style={{ fontFamily: 'var(--font-tech)' }}
            >
              SEND ANOTHER
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-2.5">
            <label className="flex flex-col gap-1 text-[11px] tracking-[0.14em] text-[var(--web-white)]/75">
              <span>NAME</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Peter / Miles / Gwen"
                className="rounded border border-white/15 bg-black/50 px-3 py-1.5 text-sm text-white placeholder:text-white/30 focus:border-[#FFB347] focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1 text-[11px] tracking-[0.14em] text-[var(--web-white)]/75">
              <span>EMAIL</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@multiverse.dev"
                className="rounded border border-white/15 bg-black/50 px-3 py-1.5 text-sm text-white placeholder:text-white/30 focus:border-[#FFB347] focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1 text-[11px] tracking-[0.14em] text-[var(--web-white)]/75">
              <span>MESSAGE</span>
              <textarea
                rows={2}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Let's build something unforgettable..."
                className="resize-none rounded border border-white/15 bg-black/50 px-3 py-1.5 text-sm text-white placeholder:text-white/30 focus:border-[#FFB347] focus:outline-none"
              />
            </label>
            <button
              type="submit"
              data-spider-sense="true"
              className="mt-1 rounded border border-[#FFB347] bg-[#FFB347]/20 px-4 py-2 text-xs font-bold tracking-[0.2em] text-[#FFB347] transition hover:bg-[#FFB347]/35"
              style={{ fontFamily: 'var(--font-tech)' }}
            >
              TRANSMIT SIGNAL →
            </button>
          </form>
        )}

        <div className="mt-3 flex flex-wrap gap-2 border-t border-white/10 pt-3">
          {SOCIAL_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target={link.href.startsWith('http') ? '_blank' : undefined}
              rel={link.href.startsWith('http') ? 'noreferrer' : undefined}
              data-spider-sense="true"
              className="rounded border border-white/15 px-2.5 py-1 text-[10px] tracking-[0.16em] text-[var(--web-white)]/80 transition hover:border-[#FFB347] hover:text-[#FFB347]"
              style={{ fontFamily: 'var(--font-tech)' }}
            >
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
