import { useEffect, useState } from 'react';
import { CHECKLIST, GIFTS, giftById } from '../data/defaults';
import type { GiftId } from '../data/types';
import { buildDocument, DOC_IDS, docToText, firstName, NUMBER_WORDS, slugFor, type DocId } from '../lib/derive';
import { downloadFile } from '../lib/ics';
import { useDemo } from '../state/store';
import { Button, Dialog, Icon, SectionHeading, useFeedback, useSeen } from '../components/ui';
import { GiftArt } from '../components/illustrations';
import { DocView } from '../components/DocView';
import { useAutoTick } from './useAutoTick';
import { openPrint } from './SectionsA';

export function useChecklist() {
  const { pkg, state } = useDemo();
  const items = CHECKLIST.filter((c) => pkg.sections[c.section]);
  const done = items.filter((c) => state.progress.checklist[c.id]).length;
  return { items, done, total: items.length, left: items.length - done };
}

/* ---------- D. Checklist ---------- */

export function Checklist() {
  const { state, setChecklist } = useDemo();
  const { items, done, total, left } = useChecklist();
  const complete = total > 0 && left === 0;
  const message = complete
    ? 'You’re ready for your next chapter. We’ll be cheering you on.'
    : `${NUMBER_WORDS[left] ?? left} little thing${left === 1 ? '' : 's'} left before your first day.`;

  return (
    <section id="checklist" aria-labelledby="checklist-title" className="scroll-mt-24 rounded-[1.75rem] border border-line bg-ivory p-6 shadow-card sm:p-8">
      <p className="kicker text-accent-strong">Ready for day one</p>
      <h2 id="checklist-title" className="mt-2 text-[1.7rem] font-medium leading-tight">
        Your checklist
      </h2>

      <div className={`mt-5 rounded-2xl p-4 transition-colors duration-500 ${complete ? 'bg-ink text-ivory' : 'bg-cream/70'}`} role="status" aria-live="polite">
        {complete && (
          <div aria-hidden="true" className="mb-2 flex gap-2">
            {['var(--accent-light)', '#A8B5A0', '#F6F2EA', 'var(--accent-light)', '#A8B5A0'].map((c, i) => (
              <span key={i} className="fleck h-2.5 w-2.5 rounded-[3px]" style={{ background: c, animationDelay: `${i * 90}ms`, ['--r' as string]: `${(i - 2) * 22}deg` }} />
            ))}
          </div>
        )}
        <p className={`font-serif text-[1.2rem] leading-snug ${complete ? 'italic' : ''}`}>{message}</p>
        <div className="mt-3 flex items-center gap-3">
          <div className={`h-1.5 flex-1 overflow-hidden rounded-full ${complete ? 'bg-ivory/20' : 'bg-ink/10'}`} role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-label="Checklist progress">
            <div className={`h-full rounded-full transition-[width] duration-700 ease-out ${complete ? 'bg-accent-light' : 'bg-accent-strong'}`} style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
          </div>
          <span className={`text-xs font-semibold tabular-nums ${complete ? 'text-ivory/80' : 'text-ink-soft'}`}>
            {done} of {total}
          </span>
        </div>
      </div>

      <ul className="mt-4 divide-y divide-line">
        {items.map((item) => {
          const checked = Boolean(state.progress.checklist[item.id]);
          return (
            <li key={item.id} className="flex items-center gap-1">
              <label className="group flex min-h-[52px] flex-1 cursor-pointer items-center gap-3.5 py-2.5">
                <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => setChecklist(item.id, e.target.checked, 'manual')} />
                <span
                  aria-hidden="true"
                  className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-[1.5px] transition-all duration-300 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent-strong ${
                    checked ? 'border-ink bg-ink text-ivory' : 'border-line-strong bg-white group-hover:border-ink'
                  }`}
                >
                  {checked && <Icon name="check" size={14} className="pop" />}
                </span>
                <span>
                  <span className={`block font-medium leading-snug transition-colors ${checked ? 'text-ink-soft line-through decoration-ink/30' : ''}`}>{item.label}</span>
                  {!checked && <span className="block text-xs text-ink-soft">{item.how}</span>}
                </span>
              </label>
              <a href={`#${item.target}`} aria-label={`Go to: ${item.label}`} className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink">
                <Icon name="arrow" size={16} />
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ---------- E. Gifts ---------- */

export function Gifts() {
  const { pkg, state, chooseGift, preview } = useDemo();
  const { toast } = useFeedback();
  const available = GIFTS.filter((g) => pkg.gifts[g.id]);
  const saved = state.progress.gift;
  const savedValid = saved && pkg.gifts[saved.id] ? saved.id : null;
  const [editing, setEditing] = useState(!savedValid);
  const [pending, setPending] = useState<GiftId | null>(savedValid);
  const lapsed = Boolean(saved && !savedValid);

  useEffect(() => {
    // Keep local UI honest if the recruiter changes availability or the demo is reset.
    if (!savedValid) setEditing(true);
    if (pending && !pkg.gifts[pending]) setPending(null);
    if (!saved) setPending((p) => (p && pkg.gifts[p] ? p : null));
  }, [savedValid, saved, pending, pkg.gifts]);

  const confirm = () => {
    if (!pending) return;
    chooseGift(pending);
    setEditing(false);
    toast(preview ? `${giftById(pending).name} selected (preview only — not recorded)` : `${giftById(pending).name} saved for the demo`);
  };

  const chosen = savedValid ? giftById(savedValid) : null;

  return (
    <section id="gift" aria-labelledby="gift-title" className="scroll-mt-24">
      <div className="relative overflow-hidden rounded-[2rem] bg-sage-soft px-5 py-10 sm:px-10 sm:py-14">
        <div aria-hidden="true" className="grain pointer-events-none absolute inset-0 opacity-70" />
        <div className="relative">
          <SectionHeading id="gift-title" kicker="A little something from us" title="Choose a welcome gift." intro="Our way of saying well done. Pick the one that feels most like you — you can change your mind." />

          {!editing && chosen ? (
            <div className="pop paper mt-9 grid items-center gap-6 rounded-[1.5rem] border border-line p-6 shadow-card sm:grid-cols-[13rem_1fr] sm:p-8" role="status">
              <GiftArt id={chosen.id} className="mx-auto w-44" />
              <div>
                <p className="kicker flex items-center gap-2 text-accent-strong">
                  <Icon name="check" size={15} /> Reserved for you
                </p>
                <h3 className="mt-2 text-[2rem] font-medium leading-tight">{chosen.name}</h3>
                <p className="mt-2 text-ink-soft">
                  {chosen.description} {chosen.detail}
                </p>
                <p className="mt-4 rounded-xl border border-line bg-ivory p-3.5 text-sm leading-relaxed text-ink">
                  <strong className="font-semibold">Saved for this demo.</strong> Your selection is stored in this browser and now sits inside your package above. No payment is taken and no real order is placed.
                </p>
                <Button
                  variant="secondary"
                  className="mt-5"
                  onClick={() => {
                    setPending(chosen.id);
                    setEditing(true);
                  }}
                >
                  Change my choice
                </Button>
              </div>
            </div>
          ) : available.length === 0 ? (
            <p className="paper mt-9 rounded-2xl border border-line p-6 text-ink-soft">
              {firstName(pkg.people.recruiter.name)} is still choosing a few options for you. Check back soon.
            </p>
          ) : (
            <>
              {lapsed && (
                <p className="mt-6 rounded-xl border border-line bg-ivory p-3.5 text-sm" role="status">
                  Your earlier choice is no longer on offer — please pick another.
                </p>
              )}
              <fieldset className="mt-9">
                <legend className="sr-only">Choose one welcome gift</legend>
                <div className="grid gap-4 md:grid-cols-3">
                  {available.map((g, i) => {
                    const selected = pending === g.id;
                    return (
                      <label
                        key={g.id}
                        className={`paper group relative flex cursor-pointer flex-col rounded-[1.5rem] border p-5 transition-all duration-300 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent-strong sm:p-6 ${
                          selected ? 'border-ink shadow-lift md:-translate-y-1.5' : 'border-line shadow-card hover:border-line-strong md:hover:-translate-y-0.5'
                        }`}
                      >
                        <input type="radio" name="welcome-gift" value={g.id} checked={selected} onChange={() => setPending(g.id)} className="sr-only" />
                        <span className="flex items-center justify-between">
                          <span className="font-serif text-sm italic text-ink-soft">No. {i + 1}</span>
                          <span aria-hidden="true" className={`grid h-6 w-6 place-items-center rounded-full border-[1.5px] transition-colors ${selected ? 'border-ink bg-ink text-ivory' : 'border-line-strong bg-white'}`}>
                            {selected && <Icon name="check" size={14} />}
                          </span>
                        </span>
                        <GiftArt id={g.id} className={`mx-auto my-2 w-40 transition-transform duration-500 ${selected ? 'scale-105' : 'group-hover:scale-[1.03]'}`} />
                        <span className="font-serif text-[1.5rem] leading-tight">{g.name}</span>
                        <span className="kicker mt-1 text-accent-strong">{g.object}</span>
                        <span className="mt-3 text-[0.95rem] leading-relaxed text-ink-soft">
                          {g.description} {g.detail}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button onClick={confirm} disabled={!pending} aria-describedby="gift-hint">
                  {pending ? `Confirm ${giftById(pending).name}` : 'Choose a gift to confirm'}
                </Button>
                {savedValid && (
                  <Button variant="ghost" onClick={() => { setPending(savedValid); setEditing(false); }}>
                    Keep {giftById(savedValid).name}
                  </Button>
                )}
                <p id="gift-hint" className="text-sm text-ink-soft">
                  A demo reservation only — nothing is ordered or charged.
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

/* ---------- F. Starter documents ---------- */

export function Documents() {
  const { pkg } = useDemo();
  const { toast } = useFeedback();
  const tick = useAutoTick();
  const [openId, setOpenId] = useState<DocId | null>(null);
  const docs = DOC_IDS.map((id) => buildDocument(id, pkg));
  const active = openId ? docs.find((d) => d.id === openId)! : null;

  const open = (id: DocId) => {
    setOpenId(id);
    if (id === 'first-day-guide') tick('read-guide');
  };
  const ref = useSeen<HTMLElement>(() => tick('read-guide'), true, 1200, 0.3);

  return (
    <section ref={ref} id="documents" aria-labelledby="documents-title" className="scroll-mt-24">
      <p className="kicker mb-3 flex items-center gap-3 text-accent-strong">
        <span className="h-px w-8 bg-accent" aria-hidden="true" />
        Your starter documents
      </p>
      <h2 id="documents-title" className="text-[1.9rem] font-medium leading-tight sm:text-[2.2rem]">
        Three short reads.
      </h2>
      <ul className="mt-6 space-y-3">
        {docs.map((d, i) => (
          <li key={d.id}>
            <button type="button" onClick={() => open(d.id)} className="paper group flex w-full items-center gap-4 rounded-2xl border border-line p-4 text-left shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-lift sm:p-5">
              <span aria-hidden="true" className="relative grid h-16 w-12 shrink-0 place-items-center rounded-md border border-line-strong bg-white font-serif text-lg italic text-accent-strong shadow-sm">
                {i + 1}
                <span className="absolute inset-x-2 bottom-2.5 h-px bg-line-strong" />
                <span className="absolute inset-x-2 bottom-1.5 h-px bg-line" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-serif text-[1.25rem] leading-tight">{d.title}</span>
                <span className="mt-1 block text-sm leading-snug text-ink-soft">{d.summary}</span>
                <span className="mt-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-soft/90">{d.readTime}</span>
              </span>
              <span className="hidden items-center gap-1 text-sm font-semibold text-accent-strong sm:flex">
                Read <Icon name="arrow" size={16} className="transition-transform group-hover:translate-x-0.5" />
              </span>
            </button>
          </li>
        ))}
      </ul>

      <Dialog
        open={Boolean(active)}
        onClose={() => setOpenId(null)}
        title={active?.title ?? ''}
        kicker={active?.kicker}
        size="lg"
        footer={
          active && (
            <>
              <Button
                variant="secondary"
                onClick={() => {
                  downloadFile(`${active.id}-${slugFor(pkg)}.txt`, docToText(active), 'text/plain;charset=utf-8');
                  toast('Text file downloaded (.txt)');
                }}
              >
                <Icon name="download" /> Download as text (.txt)
              </Button>
              <Button onClick={() => openPrint(active.id)}>
                <Icon name="print" /> Print or save as PDF
              </Button>
            </>
          )
        }
      >
        {active && <DocView doc={active} showHeader={false} />}
      </Dialog>
    </section>
  );
}
