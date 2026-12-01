import { useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { buildDocument, DOC_IDS, slugFor, type DocId } from '../lib/derive';
import { useDemo } from '../state/store';
import { DocView } from '../components/DocView';
import { Button, Icon } from '../components/ui';

export default function PrintPage() {
  const { doc } = useParams();
  const [params] = useSearchParams();
  const { pkg } = useDemo();
  const valid = DOC_IDS.includes(doc as DocId);
  const content = valid ? buildDocument(doc as DocId, pkg) : null;
  const auto = params.get('auto') === '1';

  useEffect(() => {
    if (!content) return;
    document.title = `${content.title} · ${pkg.candidateName}`;
    if (!auto) return;
    let cancelled = false;
    const go = () => !cancelled && window.print();
    // Wait for web fonts so the printed page matches the preview.
    const ready = document.fonts?.ready ?? Promise.resolve();
    const t = window.setTimeout(() => ready.then(go), 500);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [content?.id, auto]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!content)
    return (
      <main className="mx-auto max-w-xl px-6 py-24 text-center">
        <h1 className="text-3xl">We couldn’t find that document.</h1>
        <Link to={`/welcome/${slugFor(pkg)}`} className="mt-6 inline-block font-semibold text-accent-strong underline underline-offset-4">
          Back to the welcome package
        </Link>
      </main>
    );

  return (
    <div className="min-h-dvh bg-cream/60 pb-24">
      <div className="no-print sticky top-0 z-10 border-b border-line bg-ivory/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-5 py-3">
          <p className="text-sm text-ink-soft">
            <span className="font-semibold text-ink">Print layout</span> · choose “Save as PDF” in the print dialog to keep a copy.
          </p>
          <div className="flex gap-2">
            <Link to={`/welcome/${slugFor(pkg)}`} className="inline-flex min-h-[44px] items-center rounded-full border border-line-strong bg-paper px-4 text-sm font-semibold hover:border-ink/50">
              Back to package
            </Link>
            <Button onClick={() => window.print()}>
              <Icon name="print" /> Print or save as PDF
            </Button>
          </div>
        </div>
      </div>
      <main className="print-sheet mx-auto mt-8 max-w-3xl rounded-sm border border-line bg-white px-7 py-10 shadow-lift sm:px-14 sm:py-14">
        <DocView doc={content} />
      </main>
    </div>
  );
}
