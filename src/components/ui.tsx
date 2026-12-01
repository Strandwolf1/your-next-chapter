import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { copyText } from '../lib/clipboard';

/* ---------- Button ---------- */

type Variant = 'primary' | 'secondary' | 'ghost' | 'light' | 'outline-light';

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-ink text-ivory hover:bg-ink-deep shadow-[0_8px_20px_-12px_rgba(32,51,49,0.8)]',
  secondary: 'bg-paper text-ink border border-line-strong hover:border-ink/50 hover:bg-white',
  ghost: 'text-ink hover:bg-ink/5',
  light: 'bg-ivory text-ink hover:bg-white',
  'outline-light': 'border border-ivory/35 text-ivory hover:bg-ivory/10',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: 'sm' | 'md' | 'lg' }) {
  const sizes = { sm: 'min-h-[40px] px-3.5 text-sm', md: 'min-h-[44px] px-5 text-[0.95rem]', lg: 'min-h-[54px] px-7 text-base' };
  return (
    <button
      type="button"
      {...rest}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-semibold leading-tight transition-[background-color,border-color,transform,opacity] duration-200 active:translate-y-px disabled:opacity-50 ${sizes[size]} ${VARIANTS[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

/* ---------- Icons ---------- */

const paths: Record<string, ReactNode> = {
  calendar: <><rect x="3.5" y="5" width="17" height="15" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></>,
  print: <><path d="M7 8V3.5h10V8M7 17H5a1.5 1.5 0 0 1-1.5-1.5v-6A1.5 1.5 0 0 1 5 8h14a1.5 1.5 0 0 1 1.5 1.5v6A1.5 1.5 0 0 1 19 17h-2" /><rect x="7" y="14" width="10" height="6.5" rx="1" /></>,
  copy: <><rect x="8.5" y="8.5" width="12" height="12" rx="2.5" /><path d="M15.5 8.5V6A2.5 2.5 0 0 0 13 3.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5" /></>,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
  down: <path d="m6 9 6 6 6-6" />,
  download: <><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5" /><path d="M4.5 19.5h15" /></>,
  mail: <><rect x="3.5" y="5.5" width="17" height="13" rx="2.5" /><path d="m4 7 8 6 8-6" /></>,
  chat: <path d="M4.5 18.5 5.6 15A7.5 7.5 0 1 1 9 18.2l-4.5.3Z" />,
  send: <path d="M20.5 3.5 10 14m10.5-10.5-6.5 17-4-8-8-4 18.500-5Z" />,
  eye: <><path d="M2.5 12S6 5.5 12 5.5 21.500 12 21.500 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="2.8" /></>,
  link: <><path d="M10 14a4.5 4.5 0 0 0 6.400 0l3-3a4.500 4.500 0 0 0-6.400-6.400l-1 1" /><path d="M14 10a4.5 4.5 0 0 0-6.400 0l-3 3A4.500 4.500 0 0 0 11 19.400l1-1" /></>,
  reset: <><path d="M4 12a8 8 0 1 0 2.600-5.900" /><path d="M4 4.500V9h4.500" /></>,
  pin: <><path d="M12 21s6.500-5.600 6.500-11a6.500 6.500 0 0 0-13 0c0 5.400 6.500 11 6.500 11Z" /><circle cx="12" cy="10" r="2.300" /></>,
  clock: <><circle cx="12" cy="12" r="8.500" /><path d="M12 7.500V12l3 2" /></>,
  gift: <><rect x="4" y="10" width="16" height="10.500" rx="1.500" /><path d="M3 7h18v3H3zM12 7v13.500M12 7c-1.500-3.500-5.500-3.500-5.500-1S9 7 12 7Zm0 0c1.500-3.500 5.500-3.500 5.500-1S15 7 12 7Z" /></>,
  doc: <><path d="M6.500 3.500h7l4.500 4.500v12.500h-11.500z" /><path d="M13.500 3.500V8H18M9 12.500h6M9 16h6" /></>,
  phone: <rect x="7" y="2.500" width="10" height="19" rx="2.500" />,
  edit: <path d="M4 20h4l10.500-10.500a2.100 2.100 0 0 0-3-3L5 17v3ZM14 8l3 3" />,
  sparkle: <path d="M12 3.500 13.800 10l6.700 2-6.700 2L12 20.500 10.200 14l-6.700-2 6.700-2L12 3.500Z" />,
};

export function Icon({ name, size = 18, className = '' }: { name: keyof typeof paths | string; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`shrink-0 ${className}`}>
      {paths[name]}
    </svg>
  );
}

/* ---------- Dialog (native <dialog> for focus trapping, Esc and inert background) ---------- */

export function Dialog({
  open,
  onClose,
  title,
  kicker,
  children,
  footer,
  size = 'md',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  kicker?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      returnTo.current = document.activeElement as HTMLElement | null;
      d.showModal();
      d.querySelector<HTMLElement>('[data-autofocus]')?.focus();
      const root = document.documentElement;
      const prev = root.style.overflow;
      root.style.overflow = 'hidden';
      return () => {
        root.style.overflow = prev;
        if (d.open) d.close();
        returnTo.current?.focus?.();
      };
    }
  }, [open]);

  if (!open) return null;
  const widths = { sm: 'sm:max-w-md', md: 'sm:max-w-xl', lg: 'sm:max-w-3xl' };
  return (
    <dialog
      ref={ref}
      className="ync-dialog"
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onMouseDown={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className={`ync-dialog-panel paper flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-line shadow-lift sm:rounded-3xl ${widths[size]}`}>
        <header className="flex items-start justify-between gap-4 border-b border-line px-5 pb-4 pt-5 sm:px-7">
          <div className="min-w-0">
            {kicker && <p className="kicker mb-1 text-accent-strong">{kicker}</p>}
            <h2 id={titleId} className="text-2xl font-medium leading-tight sm:text-[1.7rem]">
              {title}
            </h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="-mr-1.5 -mt-1 grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink">
            <Icon name="close" size={20} />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">{children}</div>
        {footer && <footer className="flex flex-wrap items-center justify-end gap-2.5 border-t border-line bg-ivory/70 px-5 py-4 sm:px-7">{footer}</footer>}
      </div>
    </dialog>
  );
}

/* ---------- Toasts + clipboard with a manual-copy fallback ---------- */

interface Toast {
  id: number;
  text: string;
}

interface FeedbackApi {
  toast: (text: string) => void;
  copy: (text: string, successLabel: string) => Promise<void>;
}

const FeedbackCtx = createContext<FeedbackApi>({ toast: () => {}, copy: async () => {} });
export const useFeedback = () => useContext(FeedbackCtx);

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [manual, setManual] = useState<string | null>(null);
  const counter = useRef(0);
  const manualRef = useRef<HTMLTextAreaElement>(null);

  const toast = useCallback((text: string) => {
    const id = ++counter.current;
    setToasts((t) => [...t.slice(-2), { id, text }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);

  const copy = useCallback(
    async (text: string, successLabel: string) => {
      const ok = await copyText(text);
      if (ok) toast(successLabel);
      else setManual(text);
    },
    [toast],
  );

  useEffect(() => {
    if (manual !== null) window.setTimeout(() => manualRef.current?.select(), 60);
  }, [manual]);

  return (
    <FeedbackCtx.Provider value={{ toast, copy }}>
      {children}
      <div aria-live="polite" role="status" className="no-print pointer-events-none fixed inset-x-0 bottom-20 z-[70] flex flex-col items-center gap-2 px-4 sm:bottom-6">
        {toasts.map((t) => (
          <div key={t.id} className="toast-in pointer-events-auto flex max-w-md items-center gap-2.5 rounded-full border border-ivory/25 bg-ink px-4 py-2.5 text-sm font-medium text-ivory shadow-lift">
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent-light text-ink">
              <Icon name="check" size={13} />
            </span>
            {t.text}
          </div>
        ))}
      </div>
      <Dialog open={manual !== null} onClose={() => setManual(null)} title="Copy it manually" kicker="Clipboard unavailable" size="sm" footer={<Button onClick={() => setManual(null)}>Done</Button>}>
        <p className="mb-3 text-sm text-ink-soft">Your browser blocked automatic copying. The text is selected below — press Ctrl/Cmd + C to copy it.</p>
        <textarea ref={manualRef} readOnly value={manual ?? ''} rows={4} className="field text-sm" aria-label="Text to copy" onFocus={(e) => e.currentTarget.select()} />
      </Dialog>
    </FeedbackCtx.Provider>
  );
}

/* ---------- Small helpers ---------- */

export function useNow(intervalMs = 30_000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(t);
  }, [intervalMs]);
  return now;
}

/** Calls `onSeen` once the element has been mostly visible for `dwell` ms. */
export function useSeen<T extends HTMLElement>(onSeen: () => void, enabled: boolean, dwell = 1600, threshold = 0.55) {
  const ref = useRef<T>(null);
  const cb = useRef(onSeen);
  cb.current = onSeen;
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled || typeof IntersectionObserver === 'undefined') return;
    let timer: number | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(timer);
        if (entry.isIntersecting) timer = window.setTimeout(() => cb.current(), dwell);
      },
      { threshold },
    );
    io.observe(el);
    return () => {
      window.clearTimeout(timer);
      io.disconnect();
    };
  }, [enabled, dwell, threshold]);
  return ref;
}

export function SectionHeading({ kicker, title, intro, id }: { kicker: string; title: string; intro?: string; id?: string }) {
  return (
    <div className="max-w-2xl">
      <p className="kicker mb-3 flex items-center gap-3 text-accent-strong">
        <span className="h-px w-8 bg-accent" aria-hidden="true" />
        {kicker}
      </p>
      <h2 id={id} className="text-[2rem] font-medium leading-[1.08] sm:text-[2.6rem]">
        {title}
      </h2>
      {intro && <p className="mt-4 text-[1.05rem] leading-relaxed text-ink-soft">{intro}</p>}
    </div>
  );
}
