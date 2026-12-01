import { useEffect, useRef, useState } from 'react';
import { AGENCY } from '../data/defaults';
import { firstName } from '../lib/derive';
import { useDemo } from '../state/store';
import { Button, Icon } from '../components/ui';
import { Monogram, Seal } from '../components/illustrations';

type Phase = 'closed' | 'opening' | 'leaving';

export function EnvelopeScreen({ onOpened }: { onOpened: () => void }) {
  const { pkg } = useDemo();
  const [phase, setPhase] = useState<Phase>('closed');
  const timers = useRef<number[]>([]);
  const first = firstName(pkg.candidateName);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const finish = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    onOpened();
  };

  const open = () => {
    if (phase !== 'closed') return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return finish();
    setPhase('opening');
    timers.current.push(window.setTimeout(() => setPhase('leaving'), 1500), window.setTimeout(finish, 1950));
  };

  const busy = phase !== 'closed';

  return (
    <main className="on-dark relative flex min-h-dvh flex-col overflow-hidden bg-ink text-ivory">
      <div aria-hidden="true" className="grain pointer-events-none absolute inset-0 opacity-60 mix-blend-overlay" />
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[46%] h-[70vmin] w-[110vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(246,242,234,0.16),transparent)]" />

      <header className="relative z-10 flex items-center justify-between px-5 pt-5 sm:px-10 sm:pt-8">
        <div className="flex items-center gap-2.5">
          <Monogram size={30} />
          <div className="leading-tight">
            <p className="font-serif text-[1.05rem]">{AGENCY.name}</p>
            <p className="text-[0.7rem] tracking-wide text-ivory/65">{AGENCY.tagline}</p>
          </div>
        </div>
        <p className="kicker hidden text-ivory/60 sm:block">A welcome package</p>
      </header>

      <div className={`env-scene relative z-10 flex flex-1 flex-col items-center justify-center px-5 pb-28 pt-8 text-center ${phase === 'leaving' ? 'is-leaving' : ''}`}>
        <div className={`env-intro flex flex-col items-center ${busy ? 'is-dim' : ''}`}>
        <h1 className="rise max-w-[15ch] text-[2.5rem] font-normal leading-[1.02] sm:text-6xl lg:text-[4.4rem]">
          {first}, your next chapter <em className="text-accent-light">starts here.</em>
        </h1>
        <p className="rise rise-1 mt-5 max-w-md text-[1.05rem] leading-relaxed text-ivory/80">A few thoughtful things to help you feel at home before your first day.</p>
        </div>

        <div className="rise rise-2 mt-10 sm:mt-12">
          <div className={`env ${busy ? 'is-opening' : 'float-soft'}`} aria-hidden="true">
            <div className="env-back" />
            <div className="env-card">
              <p className="kicker text-accent-strong" style={{ fontSize: 'clamp(0.5rem, 1.6vw, 0.7rem)' }}>
                Welcome
              </p>
              <p className="mt-1 font-serif italic text-ink" style={{ fontSize: 'clamp(1.2rem, 5vw, 2rem)' }}>
                You’re in, {first}.
              </p>
            </div>
            <div className="env-front" />
            <svg className="env-front-lines" viewBox="0 0 100 100" preserveAspectRatio="none">
              <path d="M0 100 50 54 100 100" fill="none" stroke="#203331" strokeOpacity="0.1" strokeWidth="0.4" vectorEffect="non-scaling-stroke" />
              <path d="M0 0 50 54 100 0" fill="none" stroke="#203331" strokeOpacity="0.14" strokeWidth="0.4" vectorEffect="non-scaling-stroke" />
            </svg>
            <div className="env-label text-ink">
              <p className="font-serif leading-none" style={{ fontSize: 'clamp(1.25rem, 5.4vw, 2rem)' }}>
                {pkg.candidateName || 'For you'}
              </p>
              <p className="mt-2 inline-flex items-center gap-2 font-serif italic text-accent-strong" style={{ fontSize: 'clamp(0.72rem, 2.6vw, 0.95rem)' }}>
                <span className="h-px w-5 bg-accent" />
                Prepared especially for you
                <span className="h-px w-5 bg-accent" />
              </p>
            </div>
            <div className="env-flap">
              <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                <path d="M0 0 50 100 100 0" fill="none" stroke="#203331" strokeOpacity="0.28" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
              </svg>
            </div>
            <div className="env-seal">
              <Seal className="h-full w-full drop-shadow-[0_3px_4px_rgba(0,0,0,0.3)]" />
            </div>
          </div>
        </div>

        <div className="rise rise-3 mt-10 flex min-h-[54px] flex-col items-center gap-3">
          {!busy ? (
            <Button variant="light" size="lg" onClick={open} autoFocus>
              Open my welcome package
              <Icon name="arrow" />
            </Button>
          ) : (
            <Button variant="outline-light" onClick={finish}>
              Skip animation
            </Button>
          )}
        </div>
        <p className="sr-only" role="status" aria-live="polite">
          {busy ? 'Opening your welcome package…' : `An envelope addressed to ${pkg.candidateName}, sealed by ${AGENCY.name}. Prepared especially for you.`}
        </p>
      </div>
    </main>
  );
}
