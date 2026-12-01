import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AGENCY, CHECKIN_LABELS, CHECKLIST, giftById } from '../data/defaults';
import type { ActivityKind } from '../data/types';
import { formatTimestamp } from '../lib/dates';
import { emailMessage, firstName, packageUrl, slugFor, validatePackage, whatsappMessage, type Issues } from '../lib/derive';
import { useDemo } from '../state/store';
import { Button, Dialog, Icon, useFeedback } from '../components/ui';
import { Monogram } from '../components/illustrations';
import { ResetDialog } from '../components/DemoToolbar';
import { Editor } from './Editor';
import { Tour, useTour, type TourStep } from '../components/Tour';

/* ---------- Live preview ---------- */

function PreviewPane() {
  const [view, setView] = useState<'envelope' | 'inside'>('envelope');
  const [nonce, setNonce] = useState(0);
  const seg = (active: boolean) => `min-h-[40px] rounded-full px-4 text-sm font-semibold transition-colors ${active ? 'bg-ink text-ivory' : 'text-ink hover:bg-ink/5'}`;
  return (
    <div className="flex flex-col items-center">
      <div className="mb-3 flex w-full max-w-[25.5rem] flex-wrap items-center justify-between gap-2">
        <div role="group" aria-label="Preview starting point" className="flex rounded-full border border-line-strong bg-paper p-0.5">
          <button type="button" aria-pressed={view === 'envelope'} onClick={() => { setView('envelope'); setNonce((n) => n + 1); }} className={seg(view === 'envelope')}>
            Envelope
          </button>
          <button type="button" aria-pressed={view === 'inside'} onClick={() => { setView('inside'); setNonce((n) => n + 1); }} className={seg(view === 'inside')}>
            Inside
          </button>
        </div>
        <button type="button" onClick={() => setNonce((n) => n + 1)} className="flex min-h-[40px] items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-ink-soft hover:bg-ink/5 hover:text-ink">
          <Icon name="reset" size={15} /> Restart
        </button>
      </div>
      <div className="relative w-full max-w-[25.5rem] rounded-[2.6rem] bg-ink p-2.5 shadow-lift">
        <div aria-hidden="true" className="absolute left-1/2 top-2.5 z-10 h-5 w-24 -translate-x-1/2 rounded-b-2xl bg-ink" />
        <iframe
          key={`${view}-${nonce}`}
          title="Live candidate package preview"
          src={`${import.meta.env.BASE_URL}welcome/preview?preview=1&view=${view}`}
          className="block h-[min(46rem,calc(100dvh-12.5rem))] min-h-[30rem] w-full rounded-[2.1rem] bg-ivory"
        />
      </div>
      <p className="mt-3 max-w-[24rem] text-center text-xs leading-relaxed text-ink-soft">
        Live mobile preview — edits appear instantly. Anything you tap in here is not recorded as candidate activity.
      </p>
    </div>
  );
}

/* ---------- Delivery previews ---------- */

function EmailDialog({ open, onClose, onSend }: { open: boolean; onClose: () => void; onSend: () => void }) {
  const { pkg } = useDemo();
  const { copy } = useFeedback();
  const link = packageUrl(pkg);
  const mail = emailMessage(pkg, link);
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Email preview"
      kicker="Delivery message"
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={() => copy(`Subject: ${mail.subject}\n\n${mail.text}`, 'Email text copied')}>
            <Icon name="copy" /> Copy email text
          </Button>
          <Button onClick={onSend}>
            <Icon name="send" size={16} /> Simulate send…
          </Button>
        </>
      }
    >
      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        <dl className="space-y-1 border-b border-line bg-ivory/60 px-5 py-4 text-sm">
          {[
            ['From', mail.from],
            ['To', mail.to],
            ['Subject', mail.subject],
          ].map(([k, v]) => (
            <div key={k} className="grid grid-cols-[4.2rem_1fr] gap-2">
              <dt className="text-ink-soft">{k}</dt>
              <dd className={`break-words ${k === 'Subject' ? 'font-semibold' : ''}`}>{v}</dd>
            </div>
          ))}
        </dl>
        <div className="px-5 py-6 sm:px-8">
          <div className="mb-5 flex items-center gap-2.5">
            <Monogram size={28} />
            <span className="font-serif text-lg">{AGENCY.name}</span>
          </div>
          {mail.paragraphs.map((p, i) => {
            if (p.includes(link)) {
              return (
                <div key={i} className="my-5 rounded-xl bg-accent-wash p-4">
                  <p className="font-serif text-lg">Open your next chapter here:</p>
                  <p className="mt-1 break-all font-semibold text-accent-strong underline underline-offset-4">{link}</p>
                </div>
              );
            }
            return (
              <p key={i} className="mb-3.5 whitespace-pre-line leading-relaxed last:mb-0">
                {p}
              </p>
            );
          })}
        </div>
      </div>
      <p className="mt-3 text-xs text-ink-soft">Preview only. This demo never sends real email.</p>
    </Dialog>
  );
}

function WhatsAppDialog({ open, onClose, onSend }: { open: boolean; onClose: () => void; onSend: () => void }) {
  const { pkg } = useDemo();
  const { copy } = useFeedback();
  const link = packageUrl(pkg);
  const text = whatsappMessage(pkg, link);
  const [before, after] = text.split(link);
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="WhatsApp message preview"
      kicker="Delivery message"
      footer={
        <>
          <Button variant="secondary" onClick={() => copy(text, 'WhatsApp message copied')}>
            <Icon name="copy" /> Copy message
          </Button>
          <Button onClick={onSend}>
            <Icon name="send" size={16} /> Simulate send…
          </Button>
        </>
      }
    >
      <div className="rounded-2xl bg-[#e9e2d5] p-4 sm:p-6">
        <p className="mx-auto mb-4 w-fit rounded-full bg-white/70 px-3 py-1 text-xs text-ink-soft">
          To {pkg.candidateName} · {pkg.candidatePhone}
        </p>
        <div className="ml-auto max-w-[26rem] rounded-2xl rounded-tr-sm bg-[#dcefd3] p-3.5 text-[0.97rem] leading-relaxed text-ink shadow-sm">
          <p className="break-words">
            {before}
            <span className="break-all font-semibold underline underline-offset-2">{link}</span>
            {after}
          </p>
          <p className="mt-1 text-right text-[0.7rem] text-ink-soft">Draft · not sent</p>
        </div>
      </div>
      <p className="mt-3 text-xs text-ink-soft">Preview only. This demo never sends real WhatsApp messages.</p>
    </Dialog>
  );
}

type Channel = 'email' | 'whatsapp';

function SendDialog({ open, onClose, errors }: { open: boolean; onClose: () => void; errors: Issues }) {
  const { pkg, recordSend } = useDemo();
  const { toast } = useFeedback();
  const [channels, setChannels] = useState<Record<Channel, boolean>>({ email: true, whatsapp: true });
  const [error, setError] = useState('');
  const issues = Object.values(errors);

  useEffect(() => {
    if (open) setError('');
  }, [open]);

  const send = () => {
    const chosen = (Object.keys(channels) as Channel[]).filter((c) => channels[c]);
    if (chosen.length === 0) return setError('Choose at least one channel to simulate.');
    recordSend(chosen);
    onClose();
    toast(`Simulated send complete — ${chosen.length === 2 ? 'email and WhatsApp' : chosen[0] === 'email' ? 'email' : 'WhatsApp'} logged`);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Simulate sending the package"
      kicker="Nothing leaves this browser"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={send} disabled={issues.length > 0}>
            <Icon name="send" size={16} /> Simulate send
          </Button>
        </>
      }
    >
      {issues.length > 0 ? (
        <div role="alert" className="rounded-xl border border-[#e3b9ae] bg-[#fbeeea] p-4">
          <p className="font-semibold text-[#8a2f20]">
            Fix {issues.length} field{issues.length === 1 ? '' : 's'} before sending:
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[#8a2f20]">
            {issues.slice(0, 6).map((m, i) => (
              <li key={i}>{m}</li>
            ))}
          </ul>
        </div>
      ) : (
        <>
          <p className="leading-relaxed text-ink-soft">
            This records a pretend delivery to {firstName(pkg.candidateName)} in the activity log so you can show the full flow. No email or message is actually sent.
          </p>
          <fieldset className="mt-5 space-y-2.5">
            <legend className="mb-2 text-sm font-semibold">Channels</legend>
            {(
              [
                ['email', 'Email', pkg.candidateEmail, 'mail'],
                ['whatsapp', 'WhatsApp', pkg.candidatePhone, 'chat'],
              ] as const
            ).map(([id, label, target, icon]) => (
              <label key={id} className={`flex min-h-[56px] cursor-pointer items-center gap-3 rounded-xl border p-3 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent-strong ${channels[id] ? 'border-ink bg-white' : 'border-line-strong bg-ivory/60'}`}>
                <input type="checkbox" checked={channels[id]} onChange={(e) => { setChannels((c) => ({ ...c, [id]: e.target.checked })); setError(''); }} className="h-5 w-5 accent-[#203331]" />
                <Icon name={icon} />
                <span className="min-w-0">
                  <span className="block font-semibold leading-tight">{label}</span>
                  <span className="block break-all text-sm text-ink-soft">{target}</span>
                </span>
              </label>
            ))}
          </fieldset>
          <p role="alert" className="mt-2 min-h-[1.2em] text-sm font-semibold text-[#a23b2a]">
            {error}
          </p>
        </>
      )}
    </Dialog>
  );
}

/* ---------- Engagement + activity ---------- */

function Stat({ label, value, sub, on }: { label: string; value: string; sub?: string; on: boolean }) {
  return (
    <div className={`rounded-xl border p-3.5 ${on ? 'border-line-strong bg-white' : 'border-line bg-ivory/50'}`}>
      <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-soft">
        <span aria-hidden="true" className={`h-2 w-2 rounded-full ${on ? 'bg-accent' : 'bg-line-strong'}`} />
        {label}
      </dt>
      <dd className="mt-1.5">
        <span className={`block font-serif text-[1.15rem] leading-tight ${on ? '' : 'text-ink-soft'}`}>{value}</span>
        {sub && <span className="mt-0.5 block text-xs text-ink-soft">{sub}</span>}
      </dd>
    </div>
  );
}

function Engagement() {
  const { state, pkg } = useDemo();
  const p = state.progress;
  const items = CHECKLIST.filter((c) => pkg.sections[c.section]);
  const done = items.filter((c) => p.checklist[c.id]).length;
  const gift = p.gift ? giftById(p.gift.id) : null;
  const replyLabel = { email: 'email', whatsapp: 'WhatsApp', call: 'a call' } as const;
  return (
    <section aria-labelledby="engagement-h" data-tour="engagement" className="paper rounded-2xl border border-line p-5 shadow-card sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="engagement-h" className="text-[1.3rem] font-medium leading-tight">
          Candidate engagement
        </h2>
        <p className="text-xs text-ink-soft">Live from this demo — updates as you use the candidate package.</p>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-2.5 xl:grid-cols-5" aria-live="polite">
        <Stat label="Opened" on={Boolean(p.openedAt)} value={p.openedAt ? 'Package opened' : 'Not yet'} sub={p.openedAt ? formatTimestamp(p.openedAt) : 'Envelope still sealed'} />
        <Stat label="Checklist" on={done > 0} value={`${done} of ${items.length}`} sub={done === items.length && items.length > 0 ? 'Ready for day one' : 'items complete'} />
        <Stat label="Gift" on={Boolean(gift)} value={gift ? gift.name : 'Not chosen'} sub={gift ? `${gift.object} · demo reservation` : undefined} />
        <Stat label="Questions" on={p.questions.length > 0} value={String(p.questions.length)} sub={p.questions.length === 1 ? 'question submitted' : 'questions submitted'} />
        <Stat label="Check-in" on={Boolean(p.checkin)} value={p.checkin ? CHECKIN_LABELS[p.checkin.response] : 'No response'} sub={p.checkin ? `Week-one preview · ${formatTimestamp(p.checkin.at)}` : 'Week-one preview'} />
      </dl>
      {p.questions.length > 0 && (
        <div className="mt-4 border-t border-line pt-4">
          <h3 className="font-sans text-sm font-semibold">Questions from {firstName(pkg.candidateName)}</h3>
          <ul className="mt-2 space-y-2">
            {p.questions.map((q) => (
              <li key={q.id} className="rounded-xl border border-line bg-white p-3.5">
                <p className="font-serif text-[1.05rem] leading-snug">“{q.text}”</p>
                <p className="mt-1 text-xs text-ink-soft">
                  {formatTimestamp(q.at)} · prefers a reply by {replyLabel[q.replyBy]}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

const KIND_STYLE: Record<ActivityKind, { dot: string; label: string }> = {
  system: { dot: 'bg-line-strong', label: 'Studio' },
  edit: { dot: 'bg-line-strong', label: 'Studio' },
  send: { dot: 'bg-ink', label: 'Simulated delivery' },
  candidate: { dot: 'bg-accent', label: 'Candidate' },
};

function ActivityLog() {
  const { state } = useDemo();
  const [all, setAll] = useState(false);
  const entries = all ? state.activity : state.activity.slice(0, 5);
  return (
    <section aria-labelledby="activity-h" className="paper rounded-2xl border border-line p-5 shadow-card sm:p-6">
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="activity-h" className="text-[1.3rem] font-medium leading-tight">
          Demo activity log
        </h2>
        <p className="text-xs text-ink-soft">{state.activity.length} event{state.activity.length === 1 ? '' : 's'}</p>
      </div>
      <ol className="mt-4 space-y-3" aria-live="polite">
        {entries.map((e) => (
          <li key={e.id} className="grid grid-cols-[auto_1fr] gap-x-3">
            <span aria-hidden="true" className={`mt-[0.55rem] h-2 w-2 rounded-full ${KIND_STYLE[e.kind].dot}`} />
            <p className="text-[0.93rem] leading-snug">
              {e.text}
              <span className="block text-xs text-ink-soft">
                {KIND_STYLE[e.kind].label} · {formatTimestamp(e.at)}
              </span>
            </p>
          </li>
        ))}
      </ol>
      {state.activity.length > 5 && (
        <button type="button" onClick={() => setAll((a) => !a)} aria-expanded={all} className="mt-3 min-h-[40px] rounded-full px-3 text-sm font-semibold text-accent-strong hover:bg-ink/5">
          {all ? 'Show recent only' : `Show all ${state.activity.length} events`}
        </button>
      )}
    </section>
  );
}

/* ---------- Page ---------- */

export default function StudioPage() {
  const { pkg, state, logActivity } = useDemo();
  const { copy } = useFeedback();
  const navigate = useNavigate();
  const [dialog, setDialog] = useState<null | 'email' | 'whatsapp' | 'send' | 'reset'>(null);
  const [pane, setPane] = useState<'edit' | 'preview'>('edit');
  const { errors, warnings } = useMemo(() => validatePackage(pkg), [pkg]);
  const errorKeys = Object.keys(errors);
  const sent = state.delivery.sentAt;
  const tour = useTour('studio', true);
  const who = firstName(pkg.candidateName) || 'your candidate';
  const tourSteps: TourStep[] = useMemo(
    () => [
      {
        anchors: ['[data-tour="title"]'],
        title: 'Welcome to the studio',
        body: `You’ve just placed ${who}${pkg.employer ? ` at ${pkg.employer}` : ''}. This is where you put together a personal welcome package to send before their first day. Here’s a 30-second tour.`,
      },
      {
        anchors: ['[data-tour="edit"]', '[data-tour="toggle"]'],
        title: 'Make it personal',
        body: 'Change anything in the editor: the role, the first-day details, your welcome note, the people they’ll meet, the gift options and even the colour.',
      },
      {
        anchors: ['[data-tour="preview"]', '[data-tour="toggle"]'],
        title: 'See it as you type',
        body: `The live preview shows exactly what ${who} will see on their phone. It updates the moment you change something.`,
      },
      {
        anchors: ['[data-tour="deliver"]'],
        title: 'Send it your way',
        body: `Preview the email or WhatsApp message that carries ${who}’s link, then press Simulate send. This is a demo, so nothing is really sent.`,
      },
      {
        anchors: ['[data-tour="engagement"]', '[data-tour="toggle"]'],
        title: 'See how it lands',
        body: `Once ${who} opens the package, this fills in: whether they opened it, what they’ve ticked off, the gift they chose and any question they asked you.`,
      },
      {
        anchors: ['[data-tour="open-candidate"]'],
        title: `Now try it as ${who}`,
        body: 'Open the package the way your candidate would. When you’re done, use the Demo bar at the bottom of the screen to come back here.',
      },
    ],
    [who, pkg.employer],
  );

  useEffect(() => {
    document.title = `Studio · ${pkg.candidateName || 'Welcome package'} · ${AGENCY.name}`;
  }, [pkg.candidateName]);

  const focusFirstError = () => {
    setPane('edit');
    window.setTimeout(() => {
      const el = document.getElementById(`f-${errorKeys[0]}`);
      el?.scrollIntoView({ block: 'center' });
      el?.focus({ preventScroll: true });
    }, 50);
  };

  const tab = (active: boolean) => `min-h-[44px] flex-1 rounded-full px-4 text-sm font-semibold transition-colors ${active ? 'bg-ink text-ivory' : 'text-ink'}`;

  return (
    <div className="min-h-dvh bg-cream/50 pb-28">
      <header className="border-b border-line bg-ivory">
        <div className="mx-auto max-w-[92rem] px-4 py-5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <div className="flex items-center gap-3" data-tour="title">
              <Monogram size={38} />
              <div>
                <p className="kicker text-accent-strong">{AGENCY.name} · Studio</p>
                <h1 className="text-[1.6rem] font-medium leading-tight sm:text-[2rem]">
                  Welcome package for {pkg.candidateName.trim() || 'your candidate'}
                </h1>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className={`inline-flex min-h-[32px] items-center gap-2 rounded-full border px-3 font-semibold ${sent ? 'border-ink bg-ink text-ivory' : 'border-line-strong bg-paper text-ink-soft'}`}>
                <span aria-hidden="true" className={`h-2 w-2 rounded-full ${sent ? 'bg-accent-light' : 'bg-line-strong'}`} />
                {sent ? `Sent (simulated) · ${formatTimestamp(sent)}` : 'Draft · not sent'}
              </span>
              {errorKeys.length > 0 ? (
                <button type="button" onClick={focusFirstError} className="inline-flex min-h-[32px] items-center rounded-full border border-[#e3b9ae] bg-[#fbeeea] px-3 font-semibold text-[#8a2f20] hover:bg-[#f7e0da]">
                  {errorKeys.length} field{errorKeys.length === 1 ? '' : 's'} need attention
                </button>
              ) : (
                <span className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-line-strong bg-paper px-3 font-semibold text-ink-soft">
                  <Icon name="check" size={14} /> Ready to send
                </span>
              )}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <Button data-tour="open-candidate" onClick={() => navigate(`/welcome/${slugFor(pkg)}`)}>
              <Icon name="eye" /> Preview candidate package
            </Button>
            <Button
              variant="secondary"
              onClick={async () => {
                await copy(packageUrl(pkg), 'Demo link copied');
                logActivity('system', 'Demo link copied from the studio.');
              }}
            >
              <Icon name="link" /> Copy demo link
            </Button>
            <div className="flex flex-wrap gap-2" data-tour="deliver">
            <Button variant="secondary" onClick={() => setDialog('email')}>
              <Icon name="mail" /> Preview email
            </Button>
            <Button variant="secondary" onClick={() => setDialog('whatsapp')}>
              <Icon name="chat" /> Preview WhatsApp message
            </Button>
            <Button variant="secondary" onClick={() => setDialog('send')}>
              <Icon name="send" size={16} /> Simulate send
            </Button>
            </div>
            <Button variant="ghost" onClick={() => setDialog('reset')}>
              <Icon name="reset" size={16} /> Reset demo
            </Button>
            <Button variant="ghost" onClick={tour.start}>
              <Icon name="chat" size={16} /> How it works
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[92rem] px-4 pt-5 sm:px-8 lg:hidden">
        <div role="group" aria-label="Studio view" data-tour="toggle" className="flex rounded-full border border-line-strong bg-paper p-1">
          <button type="button" aria-pressed={pane === 'edit'} onClick={() => setPane('edit')} className={tab(pane === 'edit')}>
            Edit package
          </button>
          <button type="button" aria-pressed={pane === 'preview'} onClick={() => setPane('preview')} className={tab(pane === 'preview')}>
            Live preview
          </button>
        </div>
      </div>

      <main className="mx-auto grid max-w-[92rem] items-start gap-8 px-4 py-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_27rem] xl:gap-12">
        <div className={`min-w-0 space-y-5 ${pane === 'edit' ? '' : 'hidden lg:block'}`}>
          <Engagement />
          <ActivityLog />
          <div className="flex items-center gap-3 pt-3" data-tour="edit">
            <h2 className="text-[1.6rem] font-medium">Edit the package</h2>
            <span aria-hidden="true" className="h-px flex-1 bg-line-strong" />
          </div>
          <Editor errors={errors} warnings={warnings} />
        </div>
        <aside aria-label="Live candidate preview" data-tour="preview" className={`lg:sticky lg:top-5 ${pane === 'preview' ? '' : 'hidden lg:block'}`}>
          <PreviewPane />
        </aside>
      </main>

      <EmailDialog open={dialog === 'email'} onClose={() => setDialog(null)} onSend={() => setDialog('send')} />
      <WhatsAppDialog open={dialog === 'whatsapp'} onClose={() => setDialog(null)} onSend={() => setDialog('send')} />
      <SendDialog open={dialog === 'send'} onClose={() => setDialog(null)} errors={errors} />
      <ResetDialog open={dialog === 'reset'} onClose={() => setDialog(null)} />
      <Tour steps={tourSteps} open={tour.open && dialog === null} onClose={tour.close} finalAction={{ label: `Open as ${who}`, onClick: () => navigate(`/welcome/${slugFor(pkg)}`) }} />
    </div>
  );
}
