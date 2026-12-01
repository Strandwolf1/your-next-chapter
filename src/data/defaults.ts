import { defaultStartDate } from '../lib/dates';
import type { ChecklistId, DemoState, GiftId, PackageData, Progress, SectionId } from './types';

export const AGENCY = {
  name: 'Chapter Recruitment',
  tagline: 'Good people. Great beginnings.',
  domain: 'chapter-recruitment.example',
};

export const DEFAULT_ACCENT = '#C8785C';

export const ACCENT_PRESETS = [
  { name: 'Terracotta', value: '#C8785C' },
  { name: 'Deep sage', value: '#5F7A5C' },
  { name: 'Harbour blue', value: '#3E6A8A' },
  { name: 'Protea plum', value: '#8A4F6B' },
  { name: 'Ochre', value: '#B8862F' },
];

export const NANDI_NOTE =
  'Alex, congratulations on your new role at Atlas Studio. It has been a pleasure getting to know you and helping you find this opportunity. We’ve put together a few useful things to make your first day feel a little more familiar. We’re still here if you need us.';

export function defaultPackage(now: Date = new Date()): PackageData {
  return {
    candidateName: 'Alex Morgan',
    candidateEmail: 'alex.morgan@example.com',
    candidatePhone: '+27 00 000 0101',
    role: 'Product Marketing Manager',
    employer: 'Atlas Studio',
    city: 'Cape Town',
    startDate: defaultStartDate(now),
    arrivalTime: '08:45',
    meetingTime: '09:00',
    addressLine1: 'Level 3, The Foundry Building',
    addressLine2: '27 Example Street, Woodstock',
    postalCode: '7925',
    meetingPoint: 'the ground-floor reception',
    dress:
      'Smart casual. Most of the team wears jeans with a neat shirt or knit — no suit required. Bring a light layer; the meeting rooms run cool.',
    bring: [
      'Your ID document or passport for building access',
      'Banking details for payroll setup',
      'A water bottle — there’s filtered water on every floor',
      'Any questions you’ve been saving up',
    ],
    parking:
      'Bay V12 is reserved for you in the visitor parking off Example Street for your whole first week. Give your name at the boom gate and the guard will wave you through.',
    entrance:
      'Walk in through the tall glass doors on Example Street and let the guard know you’re joining Atlas Studio. Reception is straight ahead.',
    runningLate:
      'It happens to everyone. Send Sam a quick message — the welcome meeting can move by a few minutes without any fuss.',
    welcomeMessage: NANDI_NOTE,
    people: {
      manager: {
        name: 'Jamie Williams',
        role: 'Head of Marketing',
        organisation: 'Atlas Studio',
        email: 'jamie.williams@atlas-studio.example',
        phone: '+27 00 000 0202',
        message: 'We’re excited to hear your ideas.',
        detail: 'Hosts a Friday show-and-tell where anything goes. Last week it was sourdough.',
        bio: 'Jamie has led the marketing team at Atlas Studio for four years and will be your manager. Your 09:00 welcome meeting is with Jamie: a relaxed conversation about your first 90 days, the product roadmap and how the team likes to work. No slides required — just bring your curiosity.',
        avatar: { bg: '#E7D3C4', skin: '#8D5B3E', hair: '#2A1F1A', hairStyle: 'short', top: '#203331' },
      },
      buddy: {
        name: 'Sam Daniels',
        role: 'Senior Content Designer · your onboarding buddy',
        organisation: 'Atlas Studio',
        email: 'sam.daniels@atlas-studio.example',
        phone: '+27 00 000 0303',
        message: 'Your person for finding things, meeting people and decoding the coffee machine.',
        detail: 'Knows the best lunch spot within a five-minute walk — and the one to avoid on a Friday.',
        bio: 'Sam will meet you at reception and stay close through your first few weeks: introductions, laptop setup and all the team habits that aren’t written down anywhere. No question is too small. Really.',
        avatar: { bg: '#D9E0D3', skin: '#E2B48F', hair: '#7A4A2A', hairStyle: 'curly', top: '#C8785C' },
      },
      recruiter: {
        name: 'Nandi Jacobs',
        role: 'Senior Recruitment Consultant',
        organisation: 'Chapter Recruitment',
        email: 'nandi.jacobs@chapter-recruitment.example',
        phone: '+27 00 000 0404',
        message: 'Still in your corner after the placement.',
        detail: 'Will check in at the end of your first week — and again after your first month.',
        bio: 'Nandi guided your placement from the first conversation to the signed offer. That relationship doesn’t end on day one: Nandi is your independent sounding board for anything, from payroll questions to how your first week really went.',
        avatar: { bg: '#E9DFC9', skin: '#5C3A28', hair: '#1B1412', hairStyle: 'bun', top: '#A8B5A0' },
      },
    },
    sections: {
      note: true,
      firstDay: true,
      people: true,
      checklist: true,
      gifts: true,
      documents: true,
      answers: true,
      journey: true,
    },
    gifts: { 'fresh-start': true, 'first-page': true, 'coffee-break': true },
    accent: DEFAULT_ACCENT,
  };
}

export const SECTION_LABELS: Record<SectionId, { label: string; hint: string }> = {
  note: { label: 'Personal welcome note', hint: 'Signed card from the recruiter' },
  firstDay: { label: 'First-day pass', hint: 'Time, place, people, calendar and print' },
  people: { label: 'Meet your people', hint: 'Manager, buddy and recruiter' },
  checklist: { label: 'Ready-for-day-one checklist', hint: 'Progress persists for the candidate' },
  gifts: { label: 'A little something from us', hint: 'Welcome gift selection' },
  documents: { label: 'Starter documents', hint: 'Letter, guide and culture intro' },
  answers: { label: 'Quick answers', hint: 'Plus “Ask Nandi a question”' },
  journey: { label: 'First-month journey', hint: 'Milestones and check-in preview' },
};

export interface GiftInfo {
  id: GiftId;
  name: string;
  object: string;
  description: string;
  detail: string;
}

export const GIFTS: GiftInfo[] = [
  {
    id: 'fresh-start',
    name: 'The Fresh Start',
    object: 'A small desk plant',
    description: 'A hardy little spekboom in a hand-thrown clay pot.',
    detail: 'Happy on a sunny desk, forgiving if you forget to water it in week one.',
  },
  {
    id: 'first-page',
    name: 'The First Page',
    object: 'A notebook and pen',
    description: 'A linen-bound A5 notebook with a weighted brass pen.',
    detail: 'For first-week notes, first ideas and the names you don’t want to forget.',
  },
  {
    id: 'coffee-break',
    name: 'The Coffee Break',
    object: 'A coffee treat',
    description: 'A bag of locally roasted beans and a flat white on us.',
    detail: 'Best shared with Sam once you’ve decoded the coffee machine together.',
  },
];

export const giftById = (id: GiftId) => GIFTS.find((g) => g.id === id)!;

export interface ChecklistDef {
  id: ChecklistId;
  label: string;
  section: SectionId;
  target: string;
  how: string;
}

export const CHECKLIST: ChecklistDef[] = [
  { id: 'read-note', label: 'Read my welcome note', section: 'note', target: 'welcome-note', how: 'Ticks itself when you read the note' },
  { id: 'review-details', label: 'Review my first-day details', section: 'firstDay', target: 'first-day', how: 'Ticks itself when you view your pass' },
  { id: 'meet-people', label: 'Meet my manager and buddy', section: 'people', target: 'people', how: 'Ticks itself when you meet your people' },
  { id: 'read-guide', label: 'Read the getting-started guide', section: 'documents', target: 'documents', how: 'Ticks itself when you reach your documents' },
  { id: 'choose-gift', label: 'Choose my welcome gift', section: 'gifts', target: 'gift', how: 'Ticks when you confirm your gift' },
];

export function emptyProgress(): Progress {
  return { openedAt: null, checklist: {}, gift: null, questions: [], checkin: null };
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

export function createInitialState(now: Date = new Date()): DemoState {
  return {
    version: 1,
    resetToken: uid(),
    pkg: defaultPackage(now),
    progress: emptyProgress(),
    delivery: { sentAt: null, channels: [] },
    activity: [
      {
        id: uid(),
        at: now.toISOString(),
        kind: 'system',
        text: 'Welcome package drafted from the Atlas Studio placement.',
      },
    ],
  };
}

export const CHECKIN_LABELS: Record<'settling' | 'questions' | 'call', string> = {
  settling: 'Settling in well',
  questions: 'A few questions',
  call: 'I’d appreciate a call',
};
