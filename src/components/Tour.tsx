import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Button, Icon } from './ui';

export type TourStep = {
  /** CSS selectors, tried in order; the first visible match is highlighted. */
  anchors: string[];
  title: string;
  body: ReactNode;
};

const key = (id: string) => `your-next-chapter:tour:${id}:v1`;

export function tourSeen(id: string): boolean {
  try {
    return localStorage.getItem(key(id)) === '1';
  } catch {
    return false;
  }
}

function markSeen(id: string) {
  try {
    localStorage.setItem(key(id), '1');
  } catch {
    /* storage unavailable: the tour simply shows again next visit */
  }
}

const TOUR_IDS = ['studio', 'candidate'];
const RESET_EVENT = 'ync:tour-reset';

/** Forget that the tours were seen, so they play again (used by Reset demo). */
export function resetTours() {
  try {
    TOUR_IDS.forEach((id) => localStorage.removeItem(key(id)));
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new Event(RESET_EVENT));
}

/** Opens the tour once per browser (when `auto` is true); `start` replays it on demand. */
export function useTour(id: string, auto: boolean, delay = 700) {
  const [open, setOpen] = useState(false);
  const [resets, setResets] = useState(0);
  useEffect(() => {
    const onReset = () => {
      setOpen(false);
      setResets((n) => n + 1);
    };
    window.addEventListener(RESET_EVENT, onReset);
    return () => window.removeEventListener(RESET_EVENT, onReset);
  }, []);
  useEffect(() => {
    if (!auto || tourSeen(id)) return;
    const t = window.setTimeout(() => setOpen(true), delay);
    return () => window.clearTimeout(t);
  }, [id, auto, delay, resets]);
  const start = useCallback(() => setOpen(true), []);
  const close = useCallback(() => {
    markSeen(id);
    setOpen(false);
  }, [id]);
  return { open, start, close };
}

type Box = { top: number; left: number; width: number; height: number };
type Layout = { top: number; left: number; place: 'top' | 'bottom' | 'left' | 'float'; tail: number };

const visible = (el: Element) => el.getClientRects().length > 0;
const findAnchor = (step: TourStep) => {
  for (const sel of step.anchors) {
    const el = Array.from(document.querySelectorAll<HTMLElement>(sel)).find(visible);
    if (el) return el;
  }
  return null;
};
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

export function Tour({
  steps,
  open,
  onClose,
  finalAction,
  label = 'Quick tour',
}: {
  steps: TourStep[];
  open: boolean;
  onClose: () => void;
  finalAction?: { label: string; onClick: () => void };
  label?: string;
}) {
  const [index, setIndex] = useState(0);
  const [box, setBox] = useState<Box | null>(null);
  const [layout, setLayout] = useState<Layout | null>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const step = steps[index];
  const last = index === steps.length - 1;

  useEffect(() => {
    if (open) {
      setIndex(0);
      returnFocus.current = document.activeElement as HTMLElement | null;
    } else {
      setBox(null);
      setLayout(null);
      returnFocus.current?.focus?.({ preventScroll: true });
      returnFocus.current = null;
    }
  }, [open]);

  // Bring the highlighted element into view when the step changes.
  useEffect(() => {
    if (!open || !step) return;
    const el = findAnchor(step);
    if (el && getComputedStyle(el).position !== 'fixed' && !el.closest('.fixed')) {
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const tall = el.getBoundingClientRect().height > window.innerHeight * 0.6;
      el.scrollIntoView({ block: tall ? 'start' : 'center', behavior: reduced ? 'auto' : 'smooth' });
    }
  }, [open, step]);

  // Move focus into the bubble once it is positioned and visible.
  const placed = Boolean(layout);
  useEffect(() => {
    if (open && placed) bubble.current?.querySelector<HTMLElement>('[data-tour-primary]')?.focus({ preventScroll: true });
  }, [open, placed, index]);

  // Follow the anchor while the page scrolls or resizes.
  useLayoutEffect(() => {
    if (!open || !step) return;
    let raf = 0;
    const measure = () => {
      raf = requestAnimationFrame(measure);
      const el = findAnchor(step);
      const b = bubble.current;
      if (!b) return;
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      const bw = b.offsetWidth;
      const bh = b.offsetHeight;
      const M = 12;
      const G = 16;
      let nextBox: Box | null = null;
      let next: Layout;
      if (!el) {
        next = { top: (vh - bh) / 2, left: (vw - bw) / 2, place: 'float', tail: 0 };
      } else {
        const r = el.getBoundingClientRect();
        const P = 6;
        nextBox = { top: r.top - P, left: r.left - P, width: r.width + P * 2, height: r.height + P * 2 };
        const cx = r.left + r.width / 2;
        const left = clamp(cx - bw / 2, M, vw - bw - M);
        const tailX = clamp(cx - left, 28, bw - 28);
        if (r.height > vh * 0.6 && nextBox.left >= bw + G + M) {
          const top = clamp(Math.max(r.top, 0) + 40, M, vh - bh - M);
          next = { top, left: nextBox.left - G - bw, place: 'left', tail: clamp(bh / 2, 28, bh - 28) };
        } else if (vh - (nextBox.top + nextBox.height) >= bh + G + M) {
          next = { top: nextBox.top + nextBox.height + G, left, place: 'bottom', tail: tailX };
        } else if (nextBox.top >= bh + G + M) {
          next = { top: nextBox.top - G - bh, left, place: 'top', tail: tailX };
        } else {
          next = { top: clamp(vh - bh - 84, M, vh - bh - M), left: (vw - bw) / 2, place: 'float', tail: 0 };
        }
      }
      setBox((p) => (p && nextBox && p.top === nextBox.top && p.left === nextBox.left && p.width === nextBox.width && p.height === nextBox.height ? p : nextBox));
      setLayout((p) => (p && p.top === next.top && p.left === next.left && p.place === next.place && p.tail === next.tail ? p : next));
    };
    measure();
    return () => cancelAnimationFrame(raf);
  }, [open, step]);

  if (!open || !step) return null;

  const next = () => (last ? onClose() : setIndex((i) => i + 1));
  const back = () => setIndex((i) => Math.max(0, i - 1));

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      onClose();
    } else if (e.key === 'ArrowRight') next();
    else if (e.key === 'ArrowLeft') back();
    else if (e.key === 'Tab') {
      const items = Array.from(bubble.current?.querySelectorAll<HTMLElement>('button') ?? []);
      if (!items.length) return;
      const first = items[0];
      const lastEl = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  const tailStyle: React.CSSProperties | undefined =
    !layout || layout.place === 'float'
      ? undefined
      : layout.place === 'bottom'
        ? { top: -8, left: layout.tail - 8, borderRightColor: 'transparent', borderBottomColor: 'transparent' }
        : layout.place === 'top'
          ? { bottom: -8, left: layout.tail - 8, borderLeftColor: 'transparent', borderTopColor: 'transparent' }
          : { right: -8, top: layout.tail - 8, borderLeftColor: 'transparent', borderBottomColor: 'transparent' };

  return (
    <div className="no-print">
      {/* Catches stray clicks so the page behind stays put during the tour. */}
      <div className="fixed inset-0 z-[60]" aria-hidden="true" style={box ? undefined : { background: 'rgba(23,37,35,0.5)' }} />
      {box && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-[60] rounded-2xl"
          style={{ top: box.top, left: box.left, width: box.width, height: box.height, boxShadow: '0 0 0 3px var(--accent), 0 0 0 9999px rgba(23,37,35,0.5)' }}
        />
      )}
      <div
        ref={bubble}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        aria-describedby="tour-body"
        onKeyDown={onKeyDown}
        className="fixed z-[61] w-[min(22rem,calc(100vw-24px))] rounded-2xl border border-line-strong bg-paper p-5 text-ink shadow-lift"
        style={{ top: layout?.top ?? 0, left: layout?.left ?? 0, visibility: layout ? 'visible' : 'hidden' }}
      >
        {tailStyle && <span aria-hidden="true" className="absolute h-4 w-4 rotate-45 border border-line-strong bg-paper" style={tailStyle} />}
        <div key={index} className="tour-step">
          <div className="flex items-center justify-between gap-3">
            <p className="kicker text-accent-strong">
              {label}
              {steps.length > 1 && ` · ${index + 1} of ${steps.length}`}
            </p>
            <button type="button" onClick={onClose} aria-label="Close the tour" className="-mr-2 -mt-2 flex h-9 w-9 items-center justify-center rounded-full text-ink-soft hover:bg-ink/5 hover:text-ink">
              <Icon name="close" size={16} />
            </button>
          </div>
          <h2 id="tour-title" className="mt-1.5 text-[1.35rem] font-medium leading-tight">
            {step.title}
          </h2>
          <p id="tour-body" className="mt-2 text-[0.95rem] leading-relaxed text-ink-soft">
            {step.body}
          </p>
        </div>
        <div className="mt-4 flex items-center justify-between gap-2">
          {steps.length > 1 && !(last && finalAction) ? (
            <div aria-hidden="true" className="flex gap-1.5">
              {steps.map((_, i) => (
                <span key={i} className={`h-1.5 rounded-full transition-all ${i === index ? 'w-4 bg-accent' : 'w-1.5 bg-line-strong'}`} />
              ))}
            </div>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-1.5 whitespace-nowrap">
            {index > 0 && (
              <Button variant="ghost" size="sm" onClick={back}>
                Back
              </Button>
            )}
            {last && finalAction && (
              <Button variant="ghost" size="sm" onClick={onClose}>
                Stay here
              </Button>
            )}
            <Button
              data-tour-primary
              size="sm"
              onClick={() => {
                if (last && finalAction) {
                  onClose();
                  finalAction.onClick();
                } else next();
              }}
            >
              {last ? (finalAction?.label ?? 'Got it') : index === 0 && steps.length > 1 ? 'Show me' : 'Next'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
