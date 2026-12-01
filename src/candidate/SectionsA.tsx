import { useEffect, useId, useState } from 'react';
import { AGENCY } from '../data/defaults';
import type { PersonKey } from '../data/types';
import { countdown, formatDayMonth, formatLongDate } from '../lib/dates';
import { bringList, firstName, fullAddress, personFirst, slugFor, type DocId } from '../lib/derive';
import { buildFirstDayIcs, downloadFile } from '../lib/ics';
import { useDemo } from '../state/store';
import { Button, Icon, SectionHeading, useFeedback, useNow, useSeen } from '../components/ui';
import { Avatar, Parcel, Seal } from '../components/illustrations';
import { useAutoTick } from './useAutoTick';

export function openPrint(doc: DocId) {
  const url = `${import.meta.env.BASE_URL}print/${doc}?auto=1`;
  const w = window.open(url, '_blank');
  if (!w) window.location.assign(url);
}

/* ---------- Hero ---------- */

function Countdown() {
  const { pkg } = useDemo();
  const now = useNow();
  const c = countdown(pkg.startDate, pkg.arrivalTime, now);
  const date = formatLongDate(pkg.startDate);
  let big: string;
  let label: string;
  let sub: string;
  if (c.kind === 'invalid') {
    big = '—';
    label = 'Start date to be confirmed';
    sub = `${firstName(pkg.people.recruiter.name)} will let you know as soon as it’s set.`;
  } else if (c.kind === 'started') {
    big = '✓';
    label = 'Your next chapter has begun';
    sub = c.daysAgo === 0 ? 'Today is day one. Enjoy every minute.' : `You started on ${date}. We’re still here.`;
  } else if (c.kind === 'today') {
    big = 'Today';
    label = 'is the day';
    sub = c.hours > 0 ? `${c.hours} h ${c.minutes} min until you arrive at ${pkg.arrivalTime}.` : `${Math.max(1, c.minutes)} min until you arrive at ${pkg.arrivalTime}.`;
  } else if (c.calendarDays === 1) {
    big = 'Tomorrow';
    label = 'is the day';
    sub = `Arrive at ${pkg.arrivalTime} — ${personFirst(pkg, 'buddy')} will be waiting.`;
  } else {
    big = String(c.calendarDays);
    label = 'days until your first day';
    sub = `${date} · ${pkg.arrivalTime} SAST`;
  }
  const numeric = /^\d+$/.test(big);
  return (
    <div className="paper relative w-full max-w-[19rem] rounded-2xl border border-line p-5 shadow-lift" role="timer" aria-label={`${big} ${label}. ${sub}`}>
      <p className="kicker text-accent-strong">Counting down</p>
      <div className="mt-2 flex items-end gap-3">
        <span className={`font-serif leading-[0.85] tracking-tight text-ink ${numeric ? 'text-[4.2rem]' : 'text-[2.6rem] leading-none'}`}>{big}</span>
        <span className="max-w-[9ch] pb-1 text-sm font-medium leading-tight text-ink-soft">{label}</span>
      </div>
      <p className="mt-3 border-t border-line pt-3 text-sm text-ink-soft">{sub}</p>
    </div>
  );
}

export function Hero({ headingRef }: { headingRef: React.RefObject<HTMLHeadingElement> }) {
  const { pkg, state } = useDemo();
  const first = firstName(pkg.candidateName);
  const giftId = state.progress.gift && pkg.gifts[state.progress.gift.id] && pkg.sections.gifts ? state.progress.gift.id : null;
  return (
    <section aria-labelledby="hero-title" className="relative mx-auto grid max-w-6xl gap-10 px-5 pb-14 pt-10 sm:px-8 sm:pt-16 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-6 lg:pb-24">
      <div>
        <p className="rise kicker flex items-center gap-3 text-accent-strong">
          <span className="h-px w-8 bg-accent" aria-hidden="true" />
          Your welcome package
        </p>
        <h1 id="hero-title" ref={headingRef} tabIndex={-1} className="rise rise-1 mt-5 text-[3.4rem] font-normal leading-[0.95] tracking-[-0.03em] outline-none sm:text-[5.2rem] lg:text-[6.2rem]">
          You’re in, <em className="font-normal text-accent-strong">{first}.</em>
        </h1>
        <p className="rise rise-2 mt-6 max-w-[22ch] font-serif text-[1.55rem] leading-snug text-ink sm:text-[1.9rem]">
          Your next chapter at {pkg.employer || 'your new company'} begins soon.
        </p>
        <dl className="rise rise-3 mt-9 grid max-w-xl grid-cols-1 gap-x-8 border-t border-line-strong sm:grid-cols-3">
          {[
            ['Role', pkg.role],
            ['With', `${pkg.employer}, ${pkg.city}`],
            ['Starting', formatLongDate(pkg.startDate)],
          ].map(([k, v]) => (
            <div key={k} className="border-b border-line py-3.5 sm:border-b-0">
              <dt className="kicker text-ink-soft">{k}</dt>
              <dd className="mt-1 font-medium leading-snug">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="rise rise-2 relative mx-auto w-full max-w-md lg:max-w-none">
        <div aria-hidden="true" className="absolute left-1/2 top-[44%] h-[78%] w-[88%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-sage-soft" />
        <Parcel gift={giftId} name={first} className="relative w-full" />
        <div className="relative -mt-8 flex justify-center sm:absolute sm:-bottom-6 sm:left-0 sm:mt-0">
          <Countdown />
        </div>
      </div>
    </section>
  );
}

/* ---------- A. Personal welcome note ---------- */

export function WelcomeNote() {
  const { pkg } = useDemo();
  const tick = useAutoTick();
  const ref = useSeen<HTMLDivElement>(() => tick('read-note'), true, 1200, 0.4);
  const r = pkg.people.recruiter;
  return (
    <div ref={ref} id="welcome-note" className="paper relative scroll-mt-24 rounded-[1.75rem] border border-line p-7 shadow-card sm:p-11 lg:-rotate-[0.6deg]">
      <Seal className="absolute -right-3 -top-5 h-20 w-20 rotate-12 drop-shadow-md sm:-right-5 sm:h-24 sm:w-24" />
      <p className="kicker text-accent-strong">A note from {firstName(r.name)}</p>
      <span aria-hidden="true" className="mt-3 block font-serif text-[5rem] leading-[0.6] text-accent">
        “
      </span>
      <blockquote className="max-w-[40ch] whitespace-pre-line font-serif text-[1.3rem] leading-[1.5] text-ink sm:text-[1.5rem]">{pkg.welcomeMessage}</blockquote>
      <div className="mt-8 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="font-script text-[3.6rem] leading-[0.95] text-ink" aria-hidden="true">
            {r.name}
          </p>
          <p className="mt-2 text-sm text-ink-soft">
            <span className="font-semibold text-ink">{r.name}</span> · {r.role}, {r.organisation}
          </p>
        </div>
        <Avatar style={r.avatar} size={60} />
      </div>
    </div>
  );
}

/* ---------- B. First-day pass ---------- */

function PassField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="kicker text-ivory/65">{label}</dt>
      <dd className="mt-1.5 leading-snug">{children}</dd>
    </div>
  );
}

export function FirstDayPass() {
  const { pkg } = useDemo();
  const { toast, copy } = useFeedback();
  const tick = useAutoTick();
  const ref = useSeen<HTMLDivElement>(() => tick('review-details'), true, 1200, 0.3);
  const d = formatDayMonth(pkg.startDate);
  const address = fullAddress(pkg);
  const buddy = pkg.people.buddy;
  const manager = pkg.people.manager;

  const addToCalendar = () => {
    const ics = buildFirstDayIcs(pkg);
    if (!ics) return toast('The start date isn’t confirmed yet, so there’s nothing to add.');
    downloadFile(`first-day-${slugFor(pkg)}-${pkg.startDate}.ics`, ics, 'text/calendar;charset=utf-8');
    toast('Calendar file downloaded (.ics) — open it to add the event.');
    tick('review-details');
  };

  return (
    <section id="first-day" aria-labelledby="first-day-title" className="scroll-mt-24">
      <SectionHeading id="first-day-title" kicker="Your first-day pass" title="Everything for day one, in one place." intro={`${personFirst(pkg, 'buddy')} will meet you at ${pkg.meetingPoint}. You won’t have to figure out the first coffee alone.`} />

      <div ref={ref} className="on-dark relative mt-9 overflow-hidden rounded-[1.75rem] bg-ink text-ivory shadow-lift">
        <div aria-hidden="true" className="grain pointer-events-none absolute inset-0 opacity-50 mix-blend-overlay" />
        <div className="relative grid lg:grid-cols-[17rem_auto_1fr]">
          {/* Stub */}
          <div className="flex flex-row items-end justify-between gap-4 p-6 sm:p-8 lg:flex-col lg:items-start lg:justify-between">
            <div>
              <p className="kicker text-accent-light">{d.weekday}</p>
              <p className="mt-1 font-serif text-[5.5rem] leading-[0.85] tracking-tight sm:text-[7rem]">{d.day}</p>
              <p className="mt-2 font-serif text-2xl">
                {d.month} <span className="text-ivory/60">{d.year}</span>
              </p>
            </div>
            <div className="text-right lg:text-left">
              <div aria-hidden="true" className="mb-2 flex h-9 items-stretch justify-end gap-[3px] lg:justify-start">
                {[3, 1, 2, 1, 4, 1, 1, 3, 2, 1, 2, 4, 1, 2, 1, 3].map((w, i) => (
                  <span key={i} className="bg-ivory/70" style={{ width: w }} />
                ))}
              </div>
              <p className="font-mono text-[0.68rem] tracking-[0.2em] text-ivory/60">ADMIT ONE · DAY 01</p>
            </div>
          </div>
          {/* Perforation */}
          <div aria-hidden="true" className="perforation h-4 w-full lg:h-auto lg:w-4" />
          {/* Main */}
          <div className="p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="kicker text-ivory/65">First-day pass · {pkg.employer}</p>
                <h3 className="mt-2 text-[1.7rem] font-normal leading-tight sm:text-[2.1rem]">
                  {pkg.role}
                  <span className="text-ivory/60"> at </span>
                  {pkg.employer}
                </h3>
              </div>
              <Seal className="hidden h-16 w-16 shrink-0 sm:block" />
            </div>
            <dl className="mt-7 grid gap-x-8 gap-y-6 sm:grid-cols-2">
              <PassField label="Arrive">
                <span className="font-serif text-[2.4rem] leading-none">{pkg.arrivalTime}</span>
                <span className="ml-2 text-sm text-ivory/65">SAST</span>
              </PassField>
              <PassField label="Welcome meeting">
                <span className="font-serif text-[2.4rem] leading-none">{pkg.meetingTime}</span>
                <span className="ml-2 text-sm text-ivory/65">with {firstName(manager.name)}</span>
              </PassField>
              <PassField label="Where">
                <address className="not-italic">
                  {pkg.employer}
                  <br />
                  {pkg.addressLine1}
                  <br />
                  {pkg.addressLine2}
                  <br />
                  {pkg.city}, {pkg.postalCode}
                </address>
                <span className="mt-1.5 inline-block rounded-full border border-ivory/25 px-2 py-0.5 text-[0.68rem] uppercase tracking-wider text-ivory/65">Fictional demo address</span>
              </PassField>
              <PassField label="Who will meet you">
                <span className="flex items-center gap-3">
                  <Avatar style={buddy.avatar} size={44} />
                  <span>
                    <span className="block font-semibold">{buddy.name}</span>
                    <span className="block text-sm text-ivory/70">At {pkg.meetingPoint}</span>
                  </span>
                </span>
              </PassField>
            </dl>
          </div>
        </div>

        {/* Practical details */}
        <div className="relative grid gap-px border-t border-ivory/15 bg-ivory/15 md:grid-cols-3">
          {[
            { k: 'What to wear', body: <p>{pkg.dress}</p> },
            {
              k: 'What to bring',
              body: (
                <ul className="space-y-1.5">
                  {bringList(pkg).map((b, i) => (
                    <li key={i} className="flex gap-2.5">
                      <span aria-hidden="true" className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-accent-light" />
                      {b}
                    </li>
                  ))}
                </ul>
              ),
            },
            {
              k: 'Parking & entrance',
              body: (
                <>
                  <p>{pkg.parking}</p>
                  <p className="mt-2">{pkg.entrance}</p>
                </>
              ),
            },
          ].map((c) => (
            <div key={c.k} className="bg-ink p-6 text-[0.95rem] leading-relaxed text-ivory/85 sm:p-8">
              <h4 className="kicker mb-3 text-accent-light">{c.k}</h4>
              {c.body}
            </div>
          ))}
        </div>

        <div className="relative flex flex-col gap-2.5 border-t border-ivory/15 p-5 sm:flex-row sm:flex-wrap sm:items-center sm:p-6">
          <Button variant="light" onClick={addToCalendar}>
            <Icon name="calendar" /> Add to calendar
          </Button>
          <Button variant="outline-light" onClick={() => openPrint('first-day-guide')}>
            <Icon name="print" /> Print my first-day guide
          </Button>
          <Button variant="outline-light" onClick={() => copy(`${pkg.employer}, ${address}`, 'Address copied to your clipboard')}>
            <Icon name="copy" /> Copy address
          </Button>
          <p className="text-xs text-ivory/60 sm:ml-auto">Times shown in South African Standard Time.</p>
        </div>
      </div>
    </section>
  );
}

/* ---------- C. Meet your people ---------- */

const CARD_STYLE: Record<PersonKey, { wrap: string; tag: string; span: string }> = {
  manager: { wrap: 'paper border-line', tag: 'Your manager', span: 'lg:col-span-5' },
  buddy: { wrap: 'bg-accent-wash border-accent-soft', tag: 'Your onboarding buddy', span: 'lg:col-span-4' },
  recruiter: { wrap: 'bg-sage-soft border-sage/60', tag: 'Your recruiter', span: 'lg:col-span-3' },
};

function PersonCard({ who, open, onToggle }: { who: PersonKey; open: boolean; onToggle: () => void }) {
  const { pkg } = useDemo();
  const { copy } = useFeedback();
  const p = pkg.people[who];
  const style = CARD_STYLE[who];
  const panelId = useId();
  return (
    <article className={`${style.wrap} ${style.span} flex flex-col rounded-[1.5rem] border shadow-card transition-shadow duration-300 ${open ? 'shadow-lift' : ''}`}>
      <button type="button" onClick={onToggle} aria-expanded={open} aria-controls={panelId} className="group flex w-full flex-1 flex-col rounded-[1.5rem] p-6 text-left sm:p-7">
        <span className="flex w-full items-start justify-between gap-3">
          <Avatar style={p.avatar} size={who === 'manager' ? 88 : 72} />
          <span className="kicker rounded-full border border-ink/15 bg-white/50 px-2.5 py-1 text-ink-soft">{style.tag}</span>
        </span>
        <span className="mt-5 block font-serif text-[1.6rem] leading-tight">{p.name}</span>
        <span className="mt-1 block text-sm text-ink-soft">
          {p.role}
          {who !== 'buddy' ? `, ${p.organisation}` : ''}
        </span>
        <span className={`mt-4 block font-serif italic leading-snug text-ink ${who === 'manager' ? 'text-[1.45rem]' : 'text-[1.2rem]'}`}>“{p.message}”</span>
        <span className="mt-auto flex items-center gap-1.5 pt-5 text-sm font-semibold text-accent-strong">
          {open ? 'Close introduction' : `Meet ${firstName(p.name)}`}
          <Icon name="down" size={16} className={`transition-transform duration-300 ${open ? 'rotate-180' : 'group-hover:translate-y-0.5'}`} />
        </span>
      </button>
      <div id={panelId} hidden={!open} className="px-6 pb-6 sm:px-7 sm:pb-7">
        <div className="pop border-t border-ink/10 pt-5">
          <p className="leading-relaxed text-ink">{p.bio}</p>
          <p className="mt-4 rounded-xl bg-white/60 p-3.5 text-sm leading-relaxed">
            <span className="kicker mb-1 block text-accent-strong">Good to know</span>
            {p.detail}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <span className="break-all text-ink-soft">{p.email}</span>
            <Button variant="secondary" size="sm" onClick={() => copy(p.email, `${firstName(p.name)}’s email copied`)}>
              <Icon name="copy" size={15} /> Copy email
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}

export function People() {
  const { pkg } = useDemo();
  const tick = useAutoTick();
  const [open, setOpen] = useState<Record<PersonKey, boolean>>({ manager: false, buddy: false, recruiter: false });
  const [met, setMet] = useState<Record<PersonKey, boolean>>({ manager: false, buddy: false, recruiter: false });

  // Ticks once the section has been on screen for a moment, or as soon as both introductions are opened.
  const ref = useSeen<HTMLElement>(() => tick('meet-people'), true, 1200, 0.3);
  useEffect(() => {
    if (met.manager && met.buddy) tick('meet-people');
  }, [met, tick]);

  const toggle = (k: PersonKey) => {
    setOpen((o) => ({ ...o, [k]: !o[k] }));
    setMet((m) => ({ ...m, [k]: true }));
  };

  return (
    <section ref={ref} id="people" aria-labelledby="people-title" className="scroll-mt-24">
      <SectionHeading id="people-title" kicker="Meet your people" title="Three friendly faces before you walk in." intro={`${personFirst(pkg, 'manager')} and ${personFirst(pkg, 'buddy')} are expecting you at ${pkg.employer}. ${personFirst(pkg, 'recruiter')} from ${AGENCY.name} stays close too.`} />
      <div className="mt-9 grid items-start gap-5 lg:grid-cols-12">
        {(['manager', 'buddy', 'recruiter'] as const).map((k) => (
          <PersonCard key={k} who={k} open={open[k]} onToggle={() => toggle(k)} />
        ))}
      </div>
    </section>
  );
}
