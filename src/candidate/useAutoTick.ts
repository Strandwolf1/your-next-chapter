import { useCallback } from 'react';
import { CHECKLIST } from '../data/defaults';
import type { ChecklistId } from '../data/types';
import { useDemo } from '../state/store';
import { useFeedback } from '../components/ui';

/** Each item auto-completes at most once per demo run, so manually unticking it sticks. */
const alreadyAutoTicked = new Set<string>();

export function useAutoTick() {
  const { state, pkg, setChecklist } = useDemo();
  const { toast } = useFeedback();
  const { resetToken, progress } = state;
  const showToast = pkg.sections.checklist;
  return useCallback(
    (id: ChecklistId) => {
      const key = `${resetToken}:${id}`;
      if (alreadyAutoTicked.has(key) || progress.checklist[id]) return;
      alreadyAutoTicked.add(key);
      setChecklist(id, true, 'auto');
      if (showToast) toast(`Ticked off: ${CHECKLIST.find((c) => c.id === id)?.label}`);
    },
    [resetToken, progress.checklist, setChecklist, toast, showToast],
  );
}
