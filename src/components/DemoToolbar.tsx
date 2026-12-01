import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { slugFor } from '../lib/derive';
import { useDemo } from '../state/store';
import { Button, Dialog, Icon, useFeedback } from './ui';
import { resetTours } from './Tour';

export function ResetDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { reset } = useDemo();
  const { toast } = useFeedback();
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Reset the demo?"
      kicker="Start again"
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Keep everything
          </Button>
          <Button
            data-autofocus
            onClick={() => {
              reset();
              resetTours();
              onClose();
              window.scrollTo(0, 0);
              toast('Demo reset to its original state');
            }}
          >
            <Icon name="reset" size={16} /> Reset demo
          </Button>
        </>
      }
    >
      <p className="leading-relaxed text-ink-soft">
        This restores the original Alex Morgan package and clears every edit, the sealed envelope, checklist progress, gift choice, questions, check-in response and the activity log. The quick tour will play again.
      </p>
    </Dialog>
  );
}

/** Discreet presenter controls: switch experience, reset. Hidden in print and inside the studio preview. */
export function DemoToolbar() {
  const { pkg } = useDemo();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const onStudio = location.pathname.startsWith('/studio');
  const item = (active: boolean) =>
    `flex min-h-[40px] items-center gap-1.5 rounded-full px-3 text-[0.8rem] font-semibold transition-colors ${active ? 'bg-ivory text-ink' : 'text-ivory/85 hover:bg-ivory/10 hover:text-ivory'}`;

  return (
    <>
      <div className="no-print on-dark fixed bottom-3 left-1/2 z-50 -translate-x-1/2 sm:bottom-4 sm:left-4 sm:translate-x-0" role="region" aria-label="Demo controls">
        <div className="flex items-center gap-0.5 rounded-full border border-ivory/15 bg-ink/95 p-1 text-ivory shadow-lift backdrop-blur">
          <button type="button" onClick={() => setCollapsed((c) => !c)} aria-expanded={!collapsed} aria-label={collapsed ? 'Show demo controls' : 'Hide demo controls'} className="flex min-h-[40px] items-center gap-1.5 rounded-full px-2.5 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-accent-light hover:bg-ivory/10">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent-light" />
            Demo
          </button>
          {!collapsed && (
            <>
              <NavLink to={`/welcome/${slugFor(pkg)}`} className={item(!onStudio)} aria-current={!onStudio ? 'page' : undefined}>
                <Icon name="gift" size={15} />
                Candidate
              </NavLink>
              <NavLink to="/studio" data-tour="to-studio" className={item(onStudio)} aria-current={onStudio ? 'page' : undefined}>
                <Icon name="edit" size={15} />
                Studio
              </NavLink>
              <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-ivory/20" />
              <button type="button" onClick={() => setConfirming(true)} className={item(false)}>
                <Icon name="reset" size={15} />
                Reset
              </button>
            </>
          )}
        </div>
      </div>
      <ResetDialog open={confirming} onClose={() => setConfirming(false)} />
    </>
  );
}
