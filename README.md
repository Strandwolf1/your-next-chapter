# Your Next Chapter — welcome package demo

A front-end demo for a recruitment agency: a personalised digital welcome parcel sent to a candidate after placement, plus the recruiter studio that prepares it.

## Run it

```bash
npm install
npm run dev        # http://127.0.0.1:5173
npm run build      # type-check + production build
npm run preview    # serve the build at http://127.0.0.1:4173
```

## Routes

- `/welcome/alex` — candidate package (envelope, then the package)
- `/studio` — recruiter studio with live mobile preview
- `/print/first-day-guide`, `/print/welcome-letter`, `/print/culture` — print layouts

## How it fits together

- `src/data/` — the `PackageData` shape and the fictional fixtures. Every candidate-facing surface derives from this one object.
- `src/lib/derive.ts` — quick answers, email/WhatsApp messages, documents and validation, all computed from the package.
- `src/lib/dates.ts`, `src/lib/ics.ts` — Africa/Johannesburg date handling and the calendar file.
- `src/state/store.tsx` — demo state, persisted to `localStorage` and synced across tabs. The studio's preview iframe runs in a preview mode that never records engagement.
- `src/candidate/`, `src/studio/`, `src/print/` — the three experiences.

Everything is simulated: nothing is sent, ordered or charged, and all names, contacts and addresses are fictional.
