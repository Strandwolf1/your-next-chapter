import type { PackageData } from '../data/types';
import { AGENCY } from '../data/defaults';
import { zonedInstant, isValidDate, isValidTime } from './dates';
import { bringList, firstName, fullAddress, meetingEnd, slugFor } from './derive';

const pad = (n: number) => String(n).padStart(2, '0');

function utcStamp(d: Date): string {
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;
}

function escapeText(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

/** Fold content lines at 75 octets (RFC 5545 §3.1), never splitting a UTF-8 character. */
function fold(line: string): string {
  const enc = new TextEncoder();
  const out: string[] = [];
  let current = '';
  let bytes = 0;
  for (const ch of line) {
    const len = enc.encode(ch).length;
    const limit = out.length === 0 ? 75 : 74; // continuation lines start with a space
    if (bytes + len > limit) {
      out.push(current);
      current = '';
      bytes = 0;
    }
    current += ch;
    bytes += len;
  }
  out.push(current);
  return out.join('\r\n ');
}

export function buildFirstDayIcs(pkg: PackageData, now: Date = new Date()): string | null {
  if (!isValidDate(pkg.startDate) || !isValidTime(pkg.arrivalTime) || !isValidTime(pkg.meetingTime)) return null;
  const start = zonedInstant(pkg.startDate, pkg.arrivalTime);
  const end = zonedInstant(pkg.startDate, meetingEnd(pkg));
  const { manager, buddy, recruiter } = pkg.people;
  const description = [
    `Welcome to ${pkg.employer}, ${firstName(pkg.candidateName)}!`,
    '',
    `${pkg.arrivalTime} — Arrive at ${pkg.meetingPoint}. ${buddy.name} will meet you.`,
    `${pkg.meetingTime} — Welcome meeting with ${manager.name}, ${manager.role}.`,
    '',
    `Getting in: ${pkg.entrance}`,
    `Parking: ${pkg.parking}`,
    `Wear: ${pkg.dress}`,
    `Bring: ${bringList(pkg).join('; ')}`,
    '',
    `Running late? ${buddy.name}: ${buddy.phone}`,
    `Questions? ${recruiter.name}, ${AGENCY.name}: ${recruiter.email}`,
    '',
    'Demo calendar event — all contact details are fictional.',
  ].join('\n');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Chapter Recruitment//Your Next Chapter Demo//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:first-day-${pkg.startDate}-${slugFor(pkg)}@${AGENCY.domain}`,
    `DTSTAMP:${utcStamp(now)}`,
    `DTSTART:${utcStamp(start)}`,
    `DTEND:${utcStamp(end)}`,
    `SUMMARY:${escapeText(`First day at ${pkg.employer} — ${pkg.role}`)}`,
    `LOCATION:${escapeText(`${pkg.employer}, ${fullAddress(pkg)}`)}`,
    `DESCRIPTION:${escapeText(description)}`,
    `ORGANIZER;CN=${escapeText(recruiter.name)}:mailto:${recruiter.email}`,
    'STATUS:CONFIRMED',
    'TRANSP:OPAQUE',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeText(`Tomorrow: your first day at ${pkg.employer}`)}`,
    'TRIGGER:-PT14H',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map(fold).join('\r\n') + '\r\n';
}

export function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
