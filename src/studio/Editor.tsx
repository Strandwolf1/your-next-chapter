import { useId, type ReactNode } from 'react';
import { ACCENT_PRESETS, GIFTS, SECTION_LABELS } from '../data/defaults';
import type { PackageData, PersonKey, SectionId } from '../data/types';
import type { Issues } from '../lib/derive';
import { formatLongDate } from '../lib/dates';
import { useDemo } from '../state/store';
import { Avatar, GiftArt } from '../components/illustrations';

function Group({ title, hint, children, id }: { title: string; hint?: string; children: ReactNode; id: string }) {
  return (
    <section aria-labelledby={`${id}-h`} className="paper rounded-2xl border border-line p-5 shadow-card sm:p-6">
      <h3 id={`${id}-h`} className="text-[1.3rem] font-medium leading-tight">
        {title}
      </h3>
      {hint && <p className="mt-1 text-sm text-ink-soft">{hint}</p>}
      <div className="mt-5 grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

interface FieldProps {
  k: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  errors: Issues;
  warnings?: Issues;
  hint?: string;
  type?: string;
  multiline?: number;
  wide?: boolean;
  maxLength?: number;
  autoComplete?: string;
}

function Field({ k, label, value, onChange, errors, warnings, hint, type = 'text', multiline, wide, maxLength, autoComplete = 'off' }: FieldProps) {
  const uid = useId();
  const error = errors[k];
  const warning = warnings?.[k];
  const msgId = `${uid}-msg`;
  const common = {
    id: `f-${k}`,
    value,
    'aria-invalid': Boolean(error),
    'aria-describedby': error || warning || hint ? msgId : undefined,
    className: 'field',
    maxLength,
    autoComplete,
  };
  return (
    <div className={wide ? 'sm:col-span-2' : ''}>
      <label htmlFor={`f-${k}`} className="mb-1.5 flex items-baseline justify-between gap-2 text-sm font-semibold">
        {label}
        {maxLength && multiline ? <span className="text-xs font-normal tabular-nums text-ink-soft">{value.length}/{maxLength}</span> : null}
      </label>
      {multiline ? <textarea {...common} rows={multiline} onChange={(e) => onChange(e.target.value)} /> : <input {...common} type={type} onChange={(e) => onChange(e.target.value)} />}
      {(error || warning || hint) && (
        <p id={msgId} className={`mt-1.5 text-xs leading-snug ${error ? 'font-semibold text-[#a23b2a]' : warning ? 'text-[#7a5a12]' : 'text-ink-soft'}`}>
          {error ?? warning ?? hint}
        </p>
      )}
    </div>
  );
}

function Switch({ checked, onChange, label, hint, children }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string; children?: ReactNode }) {
  const id = useId();
  return (
    <div className={`flex items-center gap-3 rounded-xl border p-3 transition-colors ${checked ? 'border-line-strong bg-white' : 'border-line bg-ivory/60'}`}>
      {children}
      <div className="min-w-0 flex-1">
        <p id={id} className={`text-[0.95rem] font-semibold leading-tight ${checked ? '' : 'text-ink-soft'}`}>
          {label}
        </p>
        {hint && <p className="mt-0.5 text-xs leading-snug text-ink-soft">{hint}</p>}
      </div>
      <button type="button" role="switch" aria-checked={checked} aria-labelledby={id} onClick={() => onChange(!checked)} className="grid h-11 w-14 shrink-0 place-items-center rounded-full">
        <span className={`relative block h-7 w-12 rounded-full transition-colors duration-200 ${checked ? 'bg-ink' : 'bg-line-strong'}`}>
          <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-[left] duration-200 ${checked ? 'left-6' : 'left-1'}`} />
        </span>
      </button>
    </div>
  );
}

const PEOPLE: Array<{ key: PersonKey; title: string }> = [
  { key: 'recruiter', title: 'Recruiter' },
  { key: 'manager', title: 'Hiring manager' },
  { key: 'buddy', title: 'Onboarding buddy' },
];

export function Editor({ errors, warnings }: { errors: Issues; warnings: Issues }) {
  const { pkg, updatePkg } = useDemo();
  const set = <K extends keyof PackageData>(key: K) => (value: PackageData[K]) => updatePkg((p) => ({ ...p, [key]: value }));
  const setPerson = (who: PersonKey, field: 'name' | 'role' | 'email' | 'phone' | 'message' | 'detail') => (value: string) =>
    updatePkg((p) => ({ ...p, people: { ...p.people, [who]: { ...p.people[who], [field]: value } } }));
  const f = { errors, warnings };

  return (
    <div className="space-y-5">
      <Group id="g-candidate" title="Candidate & role" hint="These details flow into the envelope, headings, messages, documents and calendar file.">
        <Field k="candidateName" label="Candidate name" value={pkg.candidateName} onChange={set('candidateName')} maxLength={60} wide {...f} />
        <Field k="candidateEmail" label="Candidate email" type="email" value={pkg.candidateEmail} onChange={set('candidateEmail')} hint="Demo only — use an example.com address." {...f} />
        <Field k="candidatePhone" label="Candidate mobile" type="tel" value={pkg.candidatePhone} onChange={set('candidatePhone')} hint="Fictional number for the WhatsApp preview." {...f} />
        <Field k="role" label="Role" value={pkg.role} onChange={set('role')} maxLength={70} {...f} />
        <Field k="employer" label="Employer" value={pkg.employer} onChange={set('employer')} maxLength={50} {...f} />
      </Group>

      <Group id="g-day" title="First day" hint="All times are South African Standard Time (Africa/Johannesburg).">
        <Field k="startDate" label="Start date" type="date" value={pkg.startDate} onChange={set('startDate')} hint={formatLongDate(pkg.startDate)} wide {...f} />
        <Field k="arrivalTime" label="Arrival time" type="time" value={pkg.arrivalTime} onChange={set('arrivalTime')} {...f} />
        <Field k="meetingTime" label="Welcome meeting" type="time" value={pkg.meetingTime} onChange={set('meetingTime')} {...f} />
        <Field k="addressLine1" label="Office address — line 1" value={pkg.addressLine1} onChange={set('addressLine1')} {...f} />
        <Field k="addressLine2" label="Street and suburb" value={pkg.addressLine2} onChange={set('addressLine2')} hint="Keep it fictional for the demo." {...f} />
        <Field k="city" label="City" value={pkg.city} onChange={set('city')} {...f} />
        <Field k="postalCode" label="Postal code" value={pkg.postalCode} onChange={set('postalCode')} {...f} />
        <Field k="meetingPoint" label="Meeting point" value={pkg.meetingPoint} onChange={set('meetingPoint')} hint="Completes “…will meet you at ___”." wide {...f} />
        <Field k="dress" label="Dress guidance" value={pkg.dress} onChange={set('dress')} multiline={3} wide {...f} />
        <Field k="bring" label="What to bring" value={pkg.bring.join('\n')} onChange={(v) => set('bring')(v.split('\n'))} multiline={4} hint="One item per line." wide {...f} />
        <Field k="parking" label="Parking instructions" value={pkg.parking} onChange={set('parking')} multiline={3} wide {...f} />
        <Field k="entrance" label="Entrance instructions" value={pkg.entrance} onChange={set('entrance')} multiline={3} wide {...f} />
        <Field k="runningLate" label="If they’re running late" value={pkg.runningLate} onChange={set('runningLate')} multiline={2} wide {...f} />
      </Group>

      <Group id="g-message" title="Welcome message" hint="Shown as a signed card from the recruiter.">
        <Field k="welcomeMessage" label="Personal note" value={pkg.welcomeMessage} onChange={set('welcomeMessage')} multiline={6} maxLength={800} wide {...f} />
      </Group>

      <section aria-labelledby="g-people-h" className="paper rounded-2xl border border-line p-5 shadow-card sm:p-6">
        <h3 id="g-people-h" className="text-[1.3rem] font-medium leading-tight">
          People
        </h3>
        <p className="mt-1 text-sm text-ink-soft">Who the candidate will meet. Use example-domain email addresses.</p>
        <div className="mt-5 space-y-6">
          {PEOPLE.map(({ key, title }) => {
            const p = pkg.people[key];
            return (
              <fieldset key={key} className="border-t border-line pt-5 first:border-t-0 first:pt-0">
                <legend className="float-left mb-4 flex w-full items-center gap-3">
                  <Avatar style={p.avatar} size={40} />
                  <span className="kicker text-accent-strong">{title}</span>
                </legend>
                <div className="clear-both grid gap-4 sm:grid-cols-2">
                  <Field k={`${key}.name`} label="Name" value={p.name} onChange={setPerson(key, 'name')} maxLength={60} {...f} />
                  <Field k={`${key}.role`} label="Role" value={p.role} onChange={setPerson(key, 'role')} maxLength={80} {...f} />
                  <Field k={`${key}.email`} label="Email" type="email" value={p.email} onChange={setPerson(key, 'email')} {...f} />
                  <Field k={`${key}.phone`} label="Phone" type="tel" value={p.phone} onChange={setPerson(key, 'phone')} {...f} />
                  <Field k={`${key}.message`} label="Welcome line" value={p.message} onChange={setPerson(key, 'message')} multiline={2} maxLength={140} wide {...f} />
                  <Field k={`${key}.detail`} label="One human detail" value={p.detail} onChange={setPerson(key, 'detail')} multiline={2} maxLength={160} wide {...f} />
                </div>
              </fieldset>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="g-sections-h" className="paper rounded-2xl border border-line p-5 shadow-card sm:p-6">
        <h3 id="g-sections-h" className="text-[1.3rem] font-medium leading-tight">
          Package contents
        </h3>
        <p className="mt-1 text-sm text-ink-soft">Switch sections on or off. The opening envelope and welcome heading are always included.</p>
        <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
          {(Object.keys(SECTION_LABELS) as SectionId[]).map((id) => (
            <Switch key={id} checked={pkg.sections[id]} onChange={(v) => updatePkg((p) => ({ ...p, sections: { ...p.sections, [id]: v } }))} label={SECTION_LABELS[id].label} hint={SECTION_LABELS[id].hint} />
          ))}
        </div>

        <h4 id="f-gifts" tabIndex={-1} className="mt-7 font-sans text-sm font-semibold">
          Welcome gifts on offer
        </h4>
        <div className={`mt-2.5 grid gap-2.5 ${pkg.sections.gifts ? '' : 'opacity-60'}`}>
          {GIFTS.map((g) => (
            <Switch key={g.id} checked={pkg.gifts[g.id]} onChange={(v) => updatePkg((p) => ({ ...p, gifts: { ...p.gifts, [g.id]: v } }))} label={g.name} hint={g.object}>
              <GiftArt id={g.id} className="h-12 w-14 shrink-0" />
            </Switch>
          ))}
        </div>
        {errors.gifts && <p className="mt-2 text-xs font-semibold text-[#a23b2a]">{errors.gifts}</p>}
        {!pkg.sections.gifts && <p className="mt-2 text-xs text-ink-soft">The gift section is switched off, so these aren’t shown to the candidate.</p>}
      </section>

      <section aria-labelledby="g-brand-h" className="paper rounded-2xl border border-line p-5 shadow-card sm:p-6">
        <h3 id="g-brand-h" className="text-[1.3rem] font-medium leading-tight">
          Agency accent colour
        </h3>
        <p className="mt-1 text-sm text-ink-soft">Used for the wax seal, highlights and illustrations. Text shades are adjusted automatically to stay readable.</p>
        <div className="mt-4 flex flex-wrap items-center gap-2.5" role="group" aria-label="Accent colour presets">
          {ACCENT_PRESETS.map((c) => {
            const active = pkg.accent.toLowerCase() === c.value.toLowerCase();
            return (
              <button key={c.value} type="button" aria-pressed={active} aria-label={c.name} title={c.name} onClick={() => set('accent')(c.value)} className={`grid h-11 w-11 place-items-center rounded-full border-2 transition-transform hover:scale-105 ${active ? 'border-ink' : 'border-transparent'}`}>
                <span className="h-8 w-8 rounded-full border border-black/10" style={{ background: c.value }} />
              </button>
            );
          })}
        </div>
        <div className="mt-4 grid max-w-sm grid-cols-[auto_1fr] items-start gap-3">
          <div>
            <label htmlFor="accent-picker" className="mb-1.5 block text-sm font-semibold">
              Pick
            </label>
            <input id="accent-picker" type="color" value={/^#[0-9a-fA-F]{6}$/.test(pkg.accent) ? pkg.accent : '#C8785C'} onChange={(e) => set('accent')(e.target.value.toUpperCase())} className="h-11 w-14 cursor-pointer rounded-lg border border-line-strong bg-white p-1" />
          </div>
          <Field k="accent" label="Hex value" value={pkg.accent} onChange={(v) => set('accent')(v.trim())} maxLength={7} {...f} />
        </div>
      </section>
    </div>
  );
}
