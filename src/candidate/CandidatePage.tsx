import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AGENCY } from '../data/defaults';
import type { SectionId } from '../data/types';
import { firstName } from '../lib/derive';
import { useDemo } from '../state/store';
import { Monogram, Seal } from '../components/illustrations';
import { Icon } from '../components/ui';
import { EnvelopeScreen } from './Envelope';
import { Tour, tourSeen, useTour, type TourStep } from '../components/Tour';
import { FirstDayPass, Hero, People, WelcomeNote } from './SectionsA';
import { Checklist, Documents, Gifts, useChecklist } from './SectionsB';
import { Journey, QuickAnswers } from './SectionsC';

const NAV: Array<{ id: SectionId; href: string; label: string }> = [
  { id: 'note', href: '#welcome-note', label: 'Welcome note' },
  { id: 'firstDay', href: '#first-day', label: 'First-day pass' },
  { id: 'people', href: '#people', label: 'Your people' },
  { id: 'gifts', href: '#gift', label: 'Your gift' },
  { id: 'documents', href: '#documents', label: 'Documents' },
  { id: 'answers', href: '#answers', label: 'Quick answers' },
  { id: 'journey', href: '#journey', label: 'The journey' },
];

function Header() {
  const { pkg } = useDemo();
  const { done, total, left } = useChecklist();
  return (
    <header className="no-print sticky top-0 z-40 border-b border-line/80 bg-ivory/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-2.5 sm:px-8">
        <a href="#top" className="flex min-h-[44px] items-center gap-2.5 rounded-full pr-2">
          <Monogram size={30} />
          <span className="leading-tight">
            <span className="block font-serif text-[1.02rem]">{AGENCY.name}</span>
            <span className="block text-[0.7rem] text-ink-soft">Prepared for {pkg.candidateName || 'you'}</span>
          </span>
        </a>
        {pkg.sections.checklist && total > 0 && (
          <a href="#checklist" className="flex min-h-[40px] items-center gap-2 rounded-full border border-line-strong bg-paper px-3.5 text-sm font-semibold transition-colors hover:border-ink/50">
            <span aria-hidden="true" className={`grid h-5 w-5 place-items-center rounded-full ${left === 0 ? 'bg-ink text-ivory' : 'border-[1.5px] border-accent-strong'}`}>
              {left === 0 && <Icon name="check" size={12} />}
            </span>
            <span>
              {done}/{total} <span className="hidden sm:inline">ready for day one</span>
              <span className="sm:hidden">ready</span>
            </span>
          </a>
        )}
      </div>
    </header>
  );
}

function PackageView({ justOpened }: { justOpened: boolean }) {
  const { pkg, replayEnvelope } = useDemo();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const s = pkg.sections;
  const first = firstName(pkg.candidateName);

  useEffect(() => {
    if (justOpened) {
      window.scrollTo(0, 0);
      headingRef.current?.focus({ preventScroll: true });
    }
  }, [justOpened]);

  const nav = NAV.filter((n) => s[n.id]);
  const noteAndChecklist = s.note || s.checklist;
  const docsAndAnswers = s.documents || s.answers;
  const nothing = !Object.values(s).some(Boolean);

  return (
    <div id="top" className="min-h-dvh bg-ivory">
      <a href="#main" className="sr-only-focusable fixed left-3 top-3 z-50 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-ivory">
        Skip to your package
      </a>
      <Header />
      <main id="main" className="overflow-x-clip">
        <Hero headingRef={headingRef} />

        {nav.length > 0 && (
          <nav aria-label="Inside your package" className="rise rise-4 mx-auto max-w-6xl px-5 sm:px-8">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-2 border-y border-line py-4">
              <span className="kicker mr-2 text-ink-soft">Inside</span>
              {nav.map((n) => (
                <a key={n.id} href={n.href} className="flex min-h-[40px] items-center rounded-full border border-line-strong bg-paper px-3.5 text-sm font-medium transition-colors hover:border-ink hover:bg-white">
                  {n.label}
                </a>
              ))}
            </div>
          </nav>
        )}

        <div className="mx-auto max-w-6xl space-y-20 px-5 py-16 sm:space-y-28 sm:px-8 sm:py-24">
          {nothing && (
            <p className="paper rounded-2xl border border-line p-8 text-center font-serif text-xl">
              {firstName(pkg.people.recruiter.name)} is still packing your parcel. Check back soon, {first}.
            </p>
          )}

          {noteAndChecklist && (
            <div className={`grid items-start gap-8 lg:gap-12 ${s.note && s.checklist ? 'lg:grid-cols-[1.25fr_0.75fr]' : ''}`}>
              {s.note && <WelcomeNote />}
              {s.checklist && (
                <div className={s.note ? 'lg:sticky lg:top-24' : 'mx-auto w-full max-w-xl'}>
                  <Checklist />
                </div>
              )}
            </div>
          )}

          {s.firstDay && <FirstDayPass />}
          {s.people && <People />}
          {s.gifts && <Gifts />}

          {docsAndAnswers && (
            <div className={`grid items-start gap-14 lg:gap-12 ${s.documents && s.answers ? 'lg:grid-cols-2' : 'max-w-3xl'}`}>
              {s.documents && <Documents />}
              {s.answers && <QuickAnswers />}
            </div>
          )}

          {s.journey && <Journey />}
        </div>
      </main>

      <footer className="on-dark relative overflow-hidden bg-ink text-ivory">
        <div aria-hidden="true" className="grain pointer-events-none absolute inset-0 opacity-50 mix-blend-overlay" />
        <div className="relative mx-auto flex max-w-6xl flex-col items-center px-5 pb-28 pt-16 text-center sm:px-8">
          <Seal className="h-20 w-20" />
          <p className="mt-6 max-w-[20ch] font-serif text-[2rem] leading-tight sm:text-[2.6rem]">
            Go well, {first}. <em className="text-accent-light">We’ll be cheering you on.</em>
          </p>
          <p className="mt-5 text-sm text-ivory/75">
            {AGENCY.name} · {AGENCY.tagline}
          </p>
          <button type="button" onClick={() => { window.scrollTo(0, 0); replayEnvelope(); }} className="mt-6 min-h-[44px] rounded-full border border-ivory/30 px-5 text-sm font-semibold transition-colors hover:bg-ivory/10">
            Seal the envelope and open it again
          </button>
          <p className="mt-8 max-w-xl text-xs leading-relaxed text-ivory/60">
            This is a product demonstration. People, companies, contact details and addresses are fictional. Nothing is sent, ordered or charged — your progress is stored only in this browser.
          </p>
        </div>
      </footer>
    </div>
  );
}

const CANDIDATE_HINT: TourStep[] = [
  {
    anchors: ['[data-tour="to-studio"]'],
    title: 'This is what your candidate sees',
    body: 'Have a look around: tick off the checklist, choose a gift, ask a question. Then tap Studio here to see how it all shows up for you as the recruiter.',
  },
];

export default function CandidatePage() {
  const { state, pkg, preview, markOpened } = useDemo();
  const [params] = useSearchParams();
  const [justOpened, setJustOpened] = useState(false);
  const startInside = preview && params.get('view') === 'inside';
  const autoOpened = useRef(false);

  useEffect(() => {
    if (startInside && !autoOpened.current) {
      autoOpened.current = true;
      markOpened();
    }
  }, [startInside, markOpened]);

  useEffect(() => {
    document.title = `${firstName(pkg.candidateName)}’s welcome package · ${AGENCY.name}`;
  }, [pkg.candidateName]);

  const opened = Boolean(state.progress.openedAt) || (startInside && !autoOpened.current);
  // Shown once, and only to someone who arrived through the studio tour.
  const hint = useTour('candidate', opened && !preview && tourSeen('studio'), 1400);
  if (!opened)
    return (
      <EnvelopeScreen
        onOpened={() => {
          setJustOpened(true);
          markOpened();
        }}
      />
    );
  return (
    <>
      <PackageView justOpened={justOpened} />
      <Tour steps={CANDIDATE_HINT} open={hint.open} onClose={hint.close} label="Demo tip" />
    </>
  );
}
