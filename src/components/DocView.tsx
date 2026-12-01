import { AGENCY } from '../data/defaults';
import type { DocContent } from '../lib/derive';
import { Monogram } from './illustrations';

/** Shared renderer for starter documents — used in the preview dialog and the print layout. */
export function DocView({ doc, showHeader = true }: { doc: DocContent; showHeader?: boolean }) {
  return (
    <article className="text-ink">
      {showHeader && (
        <header className="mb-7 border-b border-line pb-6">
          <div className="mb-6 flex items-center gap-2.5">
            <Monogram size={26} />
            <span className="font-serif text-base">{AGENCY.name}</span>
          </div>
          <p className="kicker mb-2 text-accent-strong">{doc.kicker}</p>
          <h1 className="text-[2rem] font-medium leading-tight sm:text-[2.4rem]">{doc.title}</h1>
        </header>
      )}
      <div className="space-y-7">
        {doc.sections.map((s, i) => (
          <section key={i} className="print-avoid-break">
            {s.heading && <h2 className="mb-2.5 text-xl font-medium">{s.heading}</h2>}
            {s.paragraphs?.map((p, j) => (
              <p key={j} className="mb-3 max-w-[68ch] leading-relaxed last:mb-0">
                {p}
              </p>
            ))}
            {s.list && (
              <ul className="space-y-1.5">
                {s.list.map((li, j) => (
                  <li key={j} className="flex gap-3 leading-relaxed">
                    <span aria-hidden="true" className="mt-[0.7em] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <span>{li}</span>
                  </li>
                ))}
              </ul>
            )}
            {s.rows && (
              <dl className="divide-y divide-line border-y border-line">
                {s.rows.map(([a, b], j) => (
                  <div key={j} className="grid grid-cols-[7.5rem_1fr] gap-4 py-2.5 sm:grid-cols-[10rem_1fr]">
                    <dt className="text-sm font-semibold text-ink-soft">{a}</dt>
                    <dd className="break-words">{b}</dd>
                  </div>
                ))}
              </dl>
            )}
          </section>
        ))}
      </div>
      {doc.signoff && (
        <footer className="mt-8">
          <p className="text-ink-soft">Warmly,</p>
          <p className="font-script text-[3rem] leading-[1.1] text-ink">{doc.signoff.name}</p>
          <p className="text-sm text-ink-soft">
            {doc.signoff.name} · {doc.signoff.role}
          </p>
        </footer>
      )}
      <p className="mt-9 border-t border-line pt-4 text-xs text-ink-soft">
        {AGENCY.name} — {AGENCY.tagline} Demo document: all names, contact details and addresses are fictional.
      </p>
    </article>
  );
}
