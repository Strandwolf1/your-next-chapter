import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CHECKIN_LABELS, CHECKLIST, createInitialState, defaultPackage, emptyProgress, giftById, uid } from '../data/defaults';
import type { ActivityKind, ChecklistId, CheckinResponse, DemoState, GiftId, PackageData, Question } from '../data/types';
import { firstName } from '../lib/derive';

const STORAGE_KEY = 'your-next-chapter:demo-state:v1';

function load(): DemoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState;
      if (parsed && parsed.version === 1 && parsed.pkg) return hydrate(parsed);
    }
  } catch {
    /* storage unavailable or corrupt — start fresh */
  }
  return createInitialState();
}

/** Fill any keys missing from older saved state so new fields never crash the UI. */
function hydrate(s: DemoState): DemoState {
  const base = defaultPackage();
  return {
    ...s,
    pkg: {
      ...base,
      ...s.pkg,
      people: { ...base.people, ...s.pkg.people },
      sections: { ...base.sections, ...s.pkg.sections },
      gifts: { ...base.gifts, ...s.pkg.gifts },
      bring: Array.isArray(s.pkg.bring) ? s.pkg.bring : base.bring,
    },
    progress: { ...emptyProgress(), ...s.progress },
    delivery: s.delivery ?? { sentAt: null, channels: [] },
    activity: Array.isArray(s.activity) ? s.activity : [],
  };
}

function save(s: DemoState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    /* quota or privacy mode — the demo still works for this session */
  }
}

function log(s: DemoState, kind: ActivityKind, text: string): DemoState {
  const entry = { id: uid(), at: new Date().toISOString(), kind, text };
  return { ...s, activity: [entry, ...s.activity].slice(0, 80) };
}

export interface DemoApi {
  state: DemoState;
  pkg: PackageData;
  /** True inside the studio's live preview: candidate actions are not recorded. */
  preview: boolean;
  updatePkg: (updater: (p: PackageData) => PackageData) => void;
  markOpened: () => void;
  replayEnvelope: () => void;
  setChecklist: (id: ChecklistId, done: boolean, source?: 'manual' | 'auto') => void;
  chooseGift: (id: GiftId) => void;
  clearGift: () => void;
  addQuestion: (q: Omit<Question, 'id' | 'at'>) => void;
  setCheckin: (r: CheckinResponse) => void;
  recordSend: (channels: Array<'email' | 'whatsapp'>) => void;
  logActivity: (kind: ActivityKind, text: string) => void;
  reset: () => void;
}

const Ctx = createContext<DemoApi | null>(null);

export function DemoProvider({ children, preview = false }: { children: ReactNode; preview?: boolean }) {
  const [state, setState] = useState<DemoState>(() => {
    const s = load();
    // The preview always starts from a clean candidate slate so recruiters see the first-time experience.
    return preview ? { ...s, progress: emptyProgress() } : s;
  });
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      if (!preview) save(state);
      return;
    }
    if (!preview) save(state);
  }, [state, preview]);

  // Keep tabs (and the studio's preview iframe) in sync.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY || !e.newValue) return;
      try {
        const next = hydrate(JSON.parse(e.newValue) as DemoState);
        setState((cur) => {
          if (!preview) return next;
          const resetHappened = next.resetToken !== cur.resetToken;
          return { ...next, progress: resetHappened ? emptyProgress() : cur.progress };
        });
      } catch {
        /* ignore malformed writes */
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [preview]);

  const updatePkg = useCallback((updater: (p: PackageData) => PackageData) => {
    setState((s) => ({ ...s, pkg: updater(s.pkg) }));
  }, []);

  const candidateAction = useCallback(
    (fn: (s: DemoState) => DemoState) => {
      setState((s) => {
        const next = fn(s);
        // In preview, keep local progress but don't write engagement to the activity log.
        return preview ? { ...next, activity: s.activity } : next;
      });
    },
    [preview],
  );

  const api = useMemo<DemoApi>(() => {
    const who = (s: DemoState) => firstName(s.pkg.candidateName);
    return {
      state,
      pkg: state.pkg,
      preview,
      updatePkg,
      markOpened: () =>
        candidateAction((s) =>
          s.progress.openedAt
            ? s
            : log({ ...s, progress: { ...s.progress, openedAt: new Date().toISOString() } }, 'candidate', `${who(s)} opened the welcome package.`),
        ),
      replayEnvelope: () => candidateAction((s) => ({ ...s, progress: { ...s.progress, openedAt: null } })),
      setChecklist: (id, done, source = 'manual') =>
        candidateAction((s) => {
          const already = Boolean(s.progress.checklist[id]);
          if (already === done) return s;
          const checklist = { ...s.progress.checklist };
          if (done) checklist[id] = new Date().toISOString();
          else delete checklist[id];
          const label = CHECKLIST.find((c) => c.id === id)?.label ?? id;
          const next = { ...s, progress: { ...s.progress, checklist } };
          return log(next, 'candidate', done ? `Checklist: “${label}” completed${source === 'auto' ? ' while reading' : ''}.` : `Checklist: “${label}” unticked.`);
        }),
      chooseGift: (id) =>
        candidateAction((s) => {
          const changed = s.progress.gift && s.progress.gift.id !== id;
          const next = {
            ...s,
            progress: {
              ...s.progress,
              gift: { id, at: new Date().toISOString() },
              checklist: { ...s.progress.checklist, 'choose-gift': s.progress.checklist['choose-gift'] ?? new Date().toISOString() },
            },
          };
          return log(next, 'candidate', `${who(s)} ${changed ? 'changed their gift to' : 'chose'} ${giftById(id).name} (demo reservation).`);
        }),
      clearGift: () =>
        candidateAction((s) => {
          const checklist = { ...s.progress.checklist };
          delete checklist['choose-gift'];
          return log({ ...s, progress: { ...s.progress, gift: null, checklist } }, 'candidate', `${who(s)} reopened the gift choice.`);
        }),
      addQuestion: (q) =>
        candidateAction((s) => {
          const question: Question = { ...q, id: uid(), at: new Date().toISOString() };
          return log({ ...s, progress: { ...s.progress, questions: [question, ...s.progress.questions] } }, 'candidate', `${who(s)} asked ${firstName(s.pkg.people.recruiter.name)} a question.`);
        }),
      setCheckin: (r) =>
        candidateAction((s) =>
          log({ ...s, progress: { ...s.progress, checkin: { response: r, at: new Date().toISOString() } } }, 'candidate', `Week-one check-in preview answered: “${CHECKIN_LABELS[r]}”.`),
        ),
      recordSend: (channels) =>
        setState((s) => {
          let next: DemoState = { ...s, delivery: { sentAt: new Date().toISOString(), channels } };
          if (channels.includes('email')) next = log(next, 'send', `Simulated email delivered to ${s.pkg.candidateEmail}. Nothing actually left this browser.`);
          if (channels.includes('whatsapp')) next = log(next, 'send', `Simulated WhatsApp message delivered to ${s.pkg.candidatePhone}. Nothing actually left this browser.`);
          return next;
        }),
      logActivity: (kind, text) => setState((s) => log(s, kind, text)),
      reset: () => setState(() => createInitialState()),
    };
  }, [state, preview, updatePkg, candidateAction]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useDemo(): DemoApi {
  const v = useContext(Ctx);
  if (!v) throw new Error('useDemo must be used inside DemoProvider');
  return v;
}
