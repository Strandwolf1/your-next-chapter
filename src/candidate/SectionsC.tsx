import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { AGENCY, CHECKIN_LABELS } from '../data/defaults';
import type { CheckinResponse, Question } from '../data/types';
import { formatTimestamp } from '../lib/dates';
import { firstName, journeyDates, personFirst, quickAnswers, type AnswerId } from '../lib/derive';
import { useDemo } from '../state/store';
import { Button, Dialog, Icon, SectionHeading } from '../components/ui';
import { Avatar, JourneyMark } from '../components/illustrations';

/* ---------- G. Quick answers ---------- */

const MAX_QUESTION = 500;

function AskDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { pkg, addQuestion, preview } = useDemo();
  const recruiter = firstName(pkg.people.recruiter.name);
  const [text, setText] = useState('');
  const [replyBy, setReplyBy] = useState<Question['replyBy']>('email');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const errId = useId();

  useEffect(() => {
    if (open) {
      setText('');
      setError('');
      setSent(false);
      setReplyBy('email');
    }
  }, [open]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = text.trim();
    if (value.length < 10) {
      setError(value.length === 0 ? 'Type your question first — even a short one is fine.' : 'Add a little more detail so the answer can be useful (at least 10 characters).');
      fieldRef.current?.focus();
      return;
    }
    addQuestion({ text: value, replyBy });
    setSent(true);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={sent ? 'Saved in the demo' : `Ask ${recruiter} a question`}
      kicker={sent ? 'Thank you' : 'No question is too small'}
      footer={
        sent ? (
          <Button onClick={onClose} autoFocus>
            Done
          </Button>
        ) : (
          <>
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" form="ask-form">
              <Icon name="send" size={16} /> Save my question
            </Button>
          </>
        )
      }
    >
      {sent ? (
        <div className="pop" role="status">
          <p className="font-serif text-xl leading-snug">“{text.trim()}”</p>
          <p className="mt-4 rounded-xl border border-line bg-ivory p-4 text-sm leading-relaxed">
            <strong className="font-semibold">This is a demo, so nothing was actually sent.</strong>{' '}
            {preview
              ? 'You’re in the studio preview, so this question wasn’t recorded at all.'
              : `Your question was saved in this browser and now appears in the recruiter studio. In a live package it would reach ${recruiter} directly, with a reply by ${replyBy === 'call' ? 'phone' : replyBy === 'whatsapp' ? 'WhatsApp' : 'email'}.`}
          </p>
        </div>
      ) : (
        <form id="ask-form" onSubmit={submit} noValidate>
          <div className="mb-5 flex items-center gap-3">
            <Avatar style={pkg.people.recruiter.avatar} size={48} />
            <p className="text-sm leading-snug text-ink-soft">
              <span className="block font-semibold text-ink">{pkg.people.recruiter.name}</span>
              {pkg.people.recruiter.role}, {AGENCY.name}
            </p>
          </div>
          <label htmlFor="ask-text" className="mb-1.5 block text-sm font-semibold">
            Your question
          </label>
          <textarea
            id="ask-text"
            ref={fieldRef}
            data-autofocus
            rows={4}
            maxLength={MAX_QUESTION}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (error) setError('');
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={`${errId} ask-count`}
            placeholder="e.g. Is there somewhere to store a bicycle?"
            className="field"
          />
          <div className="mt-1.5 flex items-start justify-between gap-4 text-xs">
            <p id={errId} role="alert" className="min-h-[1.2em] font-medium text-[#a23b2a]">
              {error}
            </p>
            <p id="ask-count" className="shrink-0 tabular-nums text-ink-soft">
              {text.length}/{MAX_QUESTION}
            </p>
          </div>
          <fieldset className="mt-4">
            <legend className="mb-2 text-sm font-semibold">How should {recruiter} reply?</legend>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['email', 'Email'],
                  ['whatsapp', 'WhatsApp'],
                  ['call', 'A quick call'],
                ] as const
              ).map(([v, label]) => (
                <label key={v} className={`flex min-h-[44px] cursor-pointer items-center rounded-full border px-4 text-sm font-medium transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent-strong ${replyBy === v ? 'border-ink bg-ink text-ivory' : 'border-line-strong bg-white hover:border-ink/50'}`}>
                  <input type="radio" name="reply-by" value={v} checked={replyBy === v} onChange={() => setReplyBy(v)} className="sr-only" />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
        </form>
      )}
    </Dialog>
  );
}

export function QuickAnswers() {
  const { pkg, state } = useDemo();
  const answers = quickAnswers(pkg);
  const [active, setActive] = useState<AnswerId>('wear');
  const [asking, setAsking] = useState(false);
  const current = answers.find((a) => a.id === active)!;
  const recruiter = personFirst(pkg, 'recruiter');
  const questions = state.progress.questions;

  return (
    <section id="answers" aria-labelledby="answers-title" className="scroll-mt-24">
      <p className="kicker mb-3 flex items-center gap-3 text-accent-strong">
        <span className="h-px w-8 bg-accent" aria-hidden="true" />
        Quick answers
      </p>
      <h2 id="answers-title" className="text-[1.9rem] font-medium leading-tight sm:text-[2.2rem]">
        A little less first-day uncertainty.
      </h2>
      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Common questions">
        {answers.map((a) => (
          <button
            key={a.id}
            type="button"
            aria-pressed={active === a.id}
            aria-controls="answer-panel"
            onClick={() => setActive(a.id)}
            className={`min-h-[44px] rounded-full border px-4 text-[0.95rem] font-medium transition-colors duration-200 ${active === a.id ? 'border-ink bg-ink text-ivory' : 'border-line-strong bg-paper text-ink hover:border-ink/60'}`}
          >
            {a.question}
          </button>
        ))}
      </div>
      <div id="answer-panel" aria-live="polite" className="paper mt-4 rounded-2xl border border-line p-5 shadow-card sm:p-6">
        <div key={current.id} className="pop">
          <p className="font-serif text-[1.25rem] italic leading-snug text-accent-strong">{current.question}</p>
          <p className="mt-2.5 leading-relaxed">{current.answer}</p>
          {current.list && (
            <ul className="mt-2.5 space-y-1.5">
              {current.list.map((li, i) => (
                <li key={i} className="flex gap-3 leading-relaxed">
                  <span aria-hidden="true" className="mt-[0.7em] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  {li}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button onClick={() => setAsking(true)}>
          <Icon name="chat" /> Ask {recruiter} a question
        </Button>
        <p className="text-sm text-ink-soft">Something else on your mind? {recruiter} is still in your corner.</p>
      </div>

      {questions.length > 0 && (
        <div className="mt-5 rounded-2xl border border-dashed border-line-strong p-4">
          <p className="kicker text-ink-soft">
            Your question{questions.length === 1 ? '' : 's'} · saved in the demo
          </p>
          <ul className="mt-2 space-y-2">
            {questions.map((q) => (
              <li key={q.id} className="text-[0.95rem] leading-snug">
                <span className="font-serif italic">“{q.text}”</span> <span className="whitespace-nowrap text-xs text-ink-soft">· {formatTimestamp(q.at)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <AskDialog open={asking} onClose={() => setAsking(false)} />
    </section>
  );
}

/* ---------- H. First-month journey ---------- */

export function Journey() {
  const { pkg, state, setCheckin, preview } = useDemo();
  const [active, setActive] = useState(0);
  const [choice, setChoice] = useState<CheckinResponse | null>(state.progress.checkin?.response ?? null);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const dates = journeyDates(pkg);
  const recruiter = personFirst(pkg, 'recruiter');
  const buddy = personFirst(pkg, 'buddy');
  const saved = state.progress.checkin;

  useEffect(() => {
    if (!saved) setChoice(null);
  }, [saved]);

  const steps = [
    {
      title: 'Before you start',
      when: `Now · ${dates.before}`,
      preview: false,
      body: `This package is yours to keep and come back to. If a question pops up — about your contract, your first day or simply nerves — ${recruiter} is a message away. The evening before you start, ${recruiter} will send a short good-luck note.`,
    },
    {
      title: 'Your first day',
      when: dates.day,
      preview: false,
      body: `${buddy} meets you at ${pkg.meetingPoint} at ${pkg.arrivalTime}, and your welcome meeting with ${personFirst(pkg, 'manager')} follows at ${pkg.meetingTime}. Nobody expects you to remember every name. Your only job is to arrive, be curious and enjoy it.`,
    },
    {
      title: 'End of week one',
      when: dates.week,
      preview: true,
      body: `On Friday, ${recruiter} will send a one-tap check-in. It takes ten seconds, it’s confidential to ${AGENCY.name}, and it decides how we follow up. Here’s what it will look like:`,
    },
    {
      title: 'Your first month',
      when: dates.month,
      preview: true,
      body: `Around the four-week mark, ${recruiter} will invite you to a relaxed twenty-minute call: what’s going well, what surprised you and whether there’s anything you’d like support with. After that, we’re simply here whenever you need us.`,
    },
  ];

  const onKey = (e: KeyboardEvent, i: number) => {
    const delta = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const next = (i + delta + steps.length) % steps.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  const step = steps[active];

  return (
    <section id="journey" aria-labelledby="journey-title" className="scroll-mt-24">
      <SectionHeading id="journey-title" kicker="The first-month journey" title="We’re with you well past day one." intro="A placement is the beginning of a relationship. Here’s how we’ll stay close." />

      <div className="mt-10">
        <div role="tablist" aria-label="Your first-month milestones" className="relative grid gap-2 sm:grid-cols-4 sm:gap-0">
          <div aria-hidden="true" className="absolute bottom-6 left-[1.6rem] top-6 w-px bg-line-strong sm:bottom-auto sm:left-[12.5%] sm:right-[12.5%] sm:top-[1.6rem] sm:h-px sm:w-auto" />
          {steps.map((s, i) => {
            const selected = active === i;
            return (
              <button
                key={s.title}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                role="tab"
                id={`journey-tab-${i}`}
                aria-selected={selected}
                aria-controls="journey-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(i)}
                onKeyDown={(e) => onKey(e, i)}
                className="group relative flex items-center gap-4 rounded-2xl p-1 text-left sm:flex-col sm:gap-3 sm:px-2 sm:pb-3 sm:text-center"
              >
                <span className={`relative z-10 grid h-[3.2rem] w-[3.2rem] shrink-0 place-items-center rounded-full border transition-all duration-300 ${selected ? 'border-ink bg-ink text-ivory shadow-lift' : 'border-line-strong bg-paper text-ink group-hover:border-ink'}`}>
                  <JourneyMark step={i as 0 | 1 | 2 | 3} className="h-7 w-7" />
                </span>
                <span>
                  <span className={`block font-serif text-[1.15rem] leading-tight ${selected ? '' : 'text-ink'}`}>{s.title}</span>
                  <span className="mt-0.5 block text-xs font-semibold uppercase tracking-wider text-ink-soft">{s.when}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div id="journey-panel" role="tabpanel" aria-labelledby={`journey-tab-${active}`} tabIndex={0} className="paper mt-6 rounded-[1.5rem] border border-line p-6 shadow-card sm:p-9">
          <div key={active} className="pop">
            <div className="flex flex-wrap items-center gap-3">
              <h3 className="text-[1.6rem] font-medium leading-tight">{step.title}</h3>
              {step.preview && <span className="kicker rounded-full bg-accent-soft px-2.5 py-1 text-accent-strong">Preview of a future check-in</span>}
            </div>
            <p className="mt-3 max-w-[62ch] leading-relaxed text-ink">{step.body}</p>

            {active === 2 && (
              <div className="mt-6 rounded-2xl border border-line bg-ivory p-5 sm:p-6">
                <fieldset>
                  <legend className="font-serif text-[1.35rem] leading-snug">How is your first week feeling?</legend>
                  <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
                    {(Object.keys(CHECKIN_LABELS) as CheckinResponse[]).map((r) => (
                      <label key={r} className={`flex min-h-[52px] cursor-pointer items-center gap-3 rounded-xl border px-4 font-medium transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent-strong ${choice === r ? 'border-ink bg-ink text-ivory' : 'border-line-strong bg-white hover:border-ink/60'}`}>
                        <input type="radio" name="checkin" value={r} checked={choice === r} onChange={() => setChoice(r)} className="sr-only" />
                        <span aria-hidden="true" className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-[1.5px] ${choice === r ? 'border-ivory' : 'border-line-strong'}`}>
                          {choice === r && <span className="h-2 w-2 rounded-full bg-ivory" />}
                        </span>
                        {CHECKIN_LABELS[r]}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <Button onClick={() => choice && setCheckin(choice)} disabled={!choice || saved?.response === choice}>
                    {saved?.response === choice && choice ? 'Demo response saved' : 'Save my demo response'}
                  </Button>
                  <p className="text-sm text-ink-soft" role="status" aria-live="polite">
                    {saved
                      ? preview
                        ? `“${CHECKIN_LABELS[saved.response]}” selected — preview only, not recorded.`
                        : `Saved in the demo: “${CHECKIN_LABELS[saved.response]}”. The recruiter studio now shows this response.`
                      : 'This is a preview. Saving stores your answer in this browser only.'}
                  </p>
                </div>
              </div>
            )}

            {active === 3 && (
              <p className="mt-5 flex items-center gap-3 rounded-xl border border-dashed border-line-strong p-4 text-sm text-ink-soft">
                <Avatar style={pkg.people.recruiter.avatar} size={40} />
                <span>
                  The invitation will come from <strong className="font-semibold text-ink">{pkg.people.recruiter.name}</strong> around {dates.month}. Nothing is scheduled in this demo.
                </span>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
