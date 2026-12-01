import { AGENCY, GIFTS } from '../data/defaults';
import type { PackageData, PersonKey } from '../data/types';
import { addDays, addMinutes, formatLongDate, isValidDate, isValidTime, weekday, formatMediumDate, todayInTZ } from './dates';

export const firstName = (full: string) => full.trim().split(/\s+/)[0] || 'there';

export function slugFor(pkg: PackageData): string {
  const s = firstName(pkg.candidateName)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return s && s !== 'there' ? s : 'candidate';
}

export function packageUrl(pkg: PackageData): string {
  return `${window.location.origin}${import.meta.env.BASE_URL}welcome/${slugFor(pkg)}`;
}

export function fullAddress(pkg: PackageData): string {
  return [pkg.addressLine1, pkg.addressLine2, pkg.city, pkg.postalCode].map((s) => s.trim()).filter(Boolean).join(', ');
}

export const bringList = (pkg: PackageData) => pkg.bring.map((b) => b.trim()).filter(Boolean);

export const personFirst = (pkg: PackageData, key: PersonKey) => firstName(pkg.people[key].name);

export function meetingEnd(pkg: PackageData) {
  return isValidTime(pkg.meetingTime) ? addMinutes(pkg.meetingTime, 60) : '10:00';
}

/* ---------- Quick answers: always derived from the live package ---------- */

export type AnswerId = 'wear' | 'park' | 'meet' | 'bring' | 'late';

export interface Answer {
  id: AnswerId;
  question: string;
  answer: string;
  list?: string[];
}

export function quickAnswers(pkg: PackageData): Answer[] {
  const buddy = pkg.people.buddy;
  const manager = pkg.people.manager;
  return [
    { id: 'wear', question: 'What should I wear?', answer: pkg.dress },
    { id: 'park', question: 'Where do I park?', answer: `${pkg.parking} ${pkg.entrance}`.trim() },
    {
      id: 'meet',
      question: 'Who will meet me?',
      answer: `${buddy.name} (${buddy.role.split('·')[0].trim()}) will meet you at ${pkg.meetingPoint} at ${pkg.arrivalTime}. At ${pkg.meetingTime} you’ll sit down with ${manager.name}, ${manager.role}, for your welcome meeting.`,
    },
    { id: 'bring', question: 'What should I bring?', answer: 'Just a few things:', list: bringList(pkg) },
    {
      id: 'late',
      question: 'What if I’m running late?',
      answer: `${pkg.runningLate} ${firstName(buddy.name)}’s number is ${buddy.phone}. If anything bigger comes up, ${pkg.people.recruiter.name} is on ${pkg.people.recruiter.phone}.`,
    },
  ];
}

/* ---------- Delivery messages ---------- */

export function emailMessage(pkg: PackageData, link: string) {
  const first = firstName(pkg.candidateName);
  const recruiter = pkg.people.recruiter;
  const subject = `${first}, your next chapter starts here`;
  const body = [
    `Hi ${first},`,
    `Congratulations again on your new role as ${pkg.role} at ${pkg.employer}! Everyone at ${AGENCY.name} is genuinely thrilled for you.`,
    `We’ve prepared a little welcome package with your first-day details, introductions to the people you’ll meet, and something special from us.`,
    `Open your next chapter here: ${link}`,
    `Your first day is ${formatLongDate(pkg.startDate)}. ${firstName(pkg.people.buddy.name)} will meet you at ${pkg.meetingPoint} at ${pkg.arrivalTime}.`,
    `If anything comes up before then, just reply to this email. We’re still in your corner.`,
    `Warmly,\n${recruiter.name}\n${recruiter.role}, ${AGENCY.name}\n${AGENCY.tagline}`,
  ];
  return {
    subject,
    from: `${recruiter.name} <${recruiter.email}>`,
    to: `${pkg.candidateName} <${pkg.candidateEmail}>`,
    paragraphs: body,
    text: body.join('\n\n'),
  };
}

export function whatsappMessage(pkg: PackageData, link: string) {
  const first = firstName(pkg.candidateName);
  return `Hi ${first}, congratulations again on your new role at ${pkg.employer}! 🎉 We’ve prepared a little welcome package with your first-day details, introductions and something special from us. Open your next chapter here: ${link} — ${firstName(pkg.people.recruiter.name)}, ${AGENCY.name}`;
}

/* ---------- Starter documents ---------- */

export type DocId = 'welcome-letter' | 'first-day-guide' | 'culture';

export interface DocSection {
  heading?: string;
  paragraphs?: string[];
  list?: string[];
  rows?: Array<[string, string]>;
}

export interface DocContent {
  id: DocId;
  title: string;
  kicker: string;
  summary: string;
  readTime: string;
  sections: DocSection[];
  signoff?: { name: string; role: string };
}

export const DOC_IDS: DocId[] = ['welcome-letter', 'first-day-guide', 'culture'];

export function buildDocument(id: DocId, pkg: PackageData): DocContent {
  const first = firstName(pkg.candidateName);
  const { manager, buddy, recruiter } = pkg.people;
  const date = formatLongDate(pkg.startDate);
  if (id === 'welcome-letter') {
    return {
      id,
      title: 'Your welcome letter',
      kicker: `From ${AGENCY.name}`,
      summary: `A letter from ${recruiter.name} to mark the start of your next chapter.`,
      readTime: '2 min read',
      sections: [
        {
          paragraphs: [
            `Dear ${first},`,
            `Congratulations on accepting the role of ${pkg.role} at ${pkg.employer}. It has been a real pleasure to work alongside you through every conversation, interview and decision that brought you here.`,
            `Your first day is ${date}. ${buddy.name} will meet you at ${pkg.meetingPoint} at ${pkg.arrivalTime}, and at ${pkg.meetingTime} you’ll sit down with ${manager.name} for your welcome meeting. Everything practical is in your first-day guide, so you can focus on the exciting part.`,
            `A placement is not the end of our work together. We’ll check in at the end of your first week and again after your first month — not as a formality, but because we want this role to be everything you hoped it would be. If anything feels unclear, or you simply want to talk something through, I’m a message away.`,
            `Enjoy this moment. You earned it.`,
          ],
        },
      ],
      signoff: { name: recruiter.name, role: `${recruiter.role}, ${AGENCY.name}` },
    };
  }
  if (id === 'first-day-guide') {
    return {
      id,
      title: 'Your first-day guide',
      kicker: `${pkg.employer} · ${pkg.city}`,
      summary: 'Times, place, people and what to bring — everything for day one on one page.',
      readTime: '3 min read',
      sections: [
        {
          heading: 'The essentials',
          rows: [
            ['Role', `${pkg.role}, ${pkg.employer}`],
            ['Date', date],
            ['Arrive', `${pkg.arrivalTime} (SAST)`],
            ['Welcome meeting', `${pkg.meetingTime} with ${manager.name}`],
            ['Where', fullAddress(pkg)],
            ['Who meets you', `${buddy.name}, at ${pkg.meetingPoint}`],
          ],
        },
        { heading: 'Getting in', paragraphs: [pkg.entrance, pkg.parking] },
        { heading: 'What to wear', paragraphs: [pkg.dress] },
        { heading: 'What to bring', list: bringList(pkg) },
        {
          heading: 'Your day at a glance',
          rows: [
            [pkg.arrivalTime, `Arrive and meet ${firstName(buddy.name)} at reception`],
            [pkg.meetingTime, `Welcome meeting with ${firstName(manager.name)}`],
            ['10:30', 'Laptop, accounts and a tour of the studio'],
            ['12:30', 'Team lunch — on Atlas Studio'],
            ['14:00', 'Product walkthrough with the marketing team'],
            ['16:00', `Wrap-up coffee with ${firstName(buddy.name)}`],
          ],
        },
        { heading: 'If you’re running late', paragraphs: [`${pkg.runningLate} ${firstName(buddy.name)}: ${buddy.phone}.`] },
        {
          heading: 'Your contacts',
          rows: [
            [buddy.name, `${buddy.phone} · ${buddy.email}`],
            [manager.name, `${manager.phone} · ${manager.email}`],
            [recruiter.name, `${recruiter.phone} · ${recruiter.email}`],
          ],
        },
      ],
    };
  }
  return {
    id,
    title: `Getting to know ${pkg.employer}`,
    kicker: 'Culture, in brief',
    summary: 'How the team works, the rituals worth knowing and what people value.',
    readTime: '3 min read',
    sections: [
      {
        paragraphs: [
          `${pkg.employer} is a product studio of around sixty people in ${pkg.city}, building software that helps independent businesses run more calmly. The team cares about craft, clarity and kindness — usually in that order before 10am.`,
        ],
      },
      {
        heading: 'What we value',
        list: [
          'Make it clear: plain words, short documents and decisions written down.',
          'Default to generosity: share early, credit loudly, assume good intent.',
          'Leave it better: small improvements every week beat big launches every year.',
        ],
      },
      {
        heading: 'Rituals worth knowing',
        rows: [
          ['Monday 09:30', 'Studio stand-up. Ten minutes, everyone, coffee in hand.'],
          ['Wednesday', 'Focus afternoon — no meetings after 13:00.'],
          ['Friday 15:30', `Show-and-tell, hosted by ${firstName(manager.name)}. Anything goes.`],
        ],
      },
      {
        heading: 'How we work',
        paragraphs: [
          'Most teams are in the studio Tuesday to Thursday and work flexibly on Mondays and Fridays. Your first two weeks are in the studio so you can meet people properly.',
          `In your first month you’ll be invited to a customer call, a product review and a marketing planning session. ${firstName(buddy.name)} will make sure you know what each one is for before you walk in.`,
        ],
      },
    ],
  };
}

export function docToText(doc: DocContent): string {
  const lines: string[] = [doc.title.toUpperCase(), doc.kicker, ''];
  for (const s of doc.sections) {
    if (s.heading) lines.push(s.heading, '-'.repeat(s.heading.length));
    s.paragraphs?.forEach((p) => lines.push(p, ''));
    s.list?.forEach((li) => lines.push(`• ${li}`));
    s.rows?.forEach(([a, b]) => lines.push(`${a}: ${b}`));
    lines.push('');
  }
  if (doc.signoff) lines.push('Warmly,', doc.signoff.name, doc.signoff.role, '');
  lines.push(`${AGENCY.name} — ${AGENCY.tagline}`, 'Demo document. All names, contacts and addresses are fictional.');
  return lines.join('\r\n');
}

/* ---------- Journey ---------- */

export function journeyDates(pkg: PackageData) {
  const valid = isValidDate(pkg.startDate);
  return {
    before: formatMediumDate(todayInTZ()),
    day: valid ? formatMediumDate(pkg.startDate) : 'TBC',
    week: valid ? formatMediumDate(addDays(pkg.startDate, 4)) : 'TBC',
    month: valid ? formatMediumDate(addDays(pkg.startDate, 28)) : 'TBC',
  };
}

/* ---------- Validation ---------- */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const HEX_RE = /^#[0-9a-fA-F]{6}$/;

export type Issues = Record<string, string>;

export function validatePackage(pkg: PackageData): { errors: Issues; warnings: Issues } {
  const errors: Issues = {};
  const warnings: Issues = {};
  const req = (key: string, value: string, label: string, min = 2) => {
    if (!value.trim()) errors[key] = `${label} is required.`;
    else if (value.trim().length < min) errors[key] = `${label} looks too short.`;
  };
  req('candidateName', pkg.candidateName, 'Candidate name');
  if (!EMAIL_RE.test(pkg.candidateEmail.trim())) errors.candidateEmail = 'Enter a valid email address, e.g. name@example.com.';
  if (pkg.candidatePhone.replace(/\D/g, '').length < 9) errors.candidatePhone = 'Enter a phone number with at least 9 digits.';
  req('role', pkg.role, 'Role');
  req('employer', pkg.employer, 'Employer');
  if (!isValidDate(pkg.startDate)) errors.startDate = 'Choose a valid start date.';
  else {
    if (pkg.startDate < todayInTZ()) warnings.startDate = 'This date has already passed — the countdown will show the chapter as begun.';
    else if (weekday(pkg.startDate) !== 1) warnings.startDate = `That’s a ${new Intl.DateTimeFormat('en-GB', { weekday: 'long', timeZone: 'UTC' }).format(new Date(pkg.startDate + 'T12:00:00Z'))} — fine, just checking.`;
  }
  if (!isValidTime(pkg.arrivalTime)) errors.arrivalTime = 'Use a 24-hour time, e.g. 08:45.';
  if (!isValidTime(pkg.meetingTime)) errors.meetingTime = 'Use a 24-hour time, e.g. 09:00.';
  if (isValidTime(pkg.arrivalTime) && isValidTime(pkg.meetingTime) && pkg.meetingTime < pkg.arrivalTime)
    errors.meetingTime = 'The welcome meeting should start after arrival.';
  req('addressLine1', pkg.addressLine1, 'Address');
  req('meetingPoint', pkg.meetingPoint, 'Meeting point');
  if (pkg.welcomeMessage.trim().length < 20) errors.welcomeMessage = 'Write at least a sentence or two (20+ characters).';
  if (pkg.welcomeMessage.length > 800) errors.welcomeMessage = 'Keep the note under 800 characters so it fits the card.';
  (['manager', 'buddy', 'recruiter'] as const).forEach((k) => {
    req(`${k}.name`, pkg.people[k].name, 'Name');
    req(`${k}.role`, pkg.people[k].role, 'Role');
    if (!EMAIL_RE.test(pkg.people[k].email.trim())) errors[`${k}.email`] = 'Enter a valid email address.';
  });
  if (pkg.sections.gifts && !GIFTS.some((g) => pkg.gifts[g.id])) errors.gifts = 'Offer at least one gift, or switch off the gift section.';
  if (!HEX_RE.test(pkg.accent)) errors.accent = 'Use a six-digit hex colour, e.g. #C8785C.';
  return { errors, warnings };
}

export const NUMBER_WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'];
