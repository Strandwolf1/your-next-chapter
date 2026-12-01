export type SectionId =
  | 'note'
  | 'firstDay'
  | 'people'
  | 'checklist'
  | 'gifts'
  | 'documents'
  | 'answers'
  | 'journey';

export type GiftId = 'fresh-start' | 'first-page' | 'coffee-break';

export type ChecklistId = 'read-note' | 'review-details' | 'meet-people' | 'read-guide' | 'choose-gift';

export type PersonKey = 'manager' | 'buddy' | 'recruiter';

export type HairStyle = 'short' | 'long' | 'curly' | 'bun';

export interface AvatarStyle {
  bg: string;
  skin: string;
  hair: string;
  hairStyle: HairStyle;
  top: string;
}

export interface Person {
  name: string;
  role: string;
  organisation: string;
  email: string;
  phone: string;
  message: string;
  detail: string;
  bio: string;
  avatar: AvatarStyle;
}

/** Everything a recruiter can edit. Every candidate-facing surface derives from this. */
export interface PackageData {
  candidateName: string;
  candidateEmail: string;
  candidatePhone: string;
  role: string;
  employer: string;
  city: string;
  /** YYYY-MM-DD, interpreted in Africa/Johannesburg */
  startDate: string;
  /** HH:MM */
  arrivalTime: string;
  /** HH:MM */
  meetingTime: string;
  addressLine1: string;
  addressLine2: string;
  postalCode: string;
  meetingPoint: string;
  dress: string;
  bring: string[];
  parking: string;
  entrance: string;
  runningLate: string;
  welcomeMessage: string;
  people: Record<PersonKey, Person>;
  sections: Record<SectionId, boolean>;
  gifts: Record<GiftId, boolean>;
  accent: string;
}

export interface Question {
  id: string;
  at: string;
  text: string;
  replyBy: 'email' | 'whatsapp' | 'call';
}

export type CheckinResponse = 'settling' | 'questions' | 'call';

export interface Progress {
  openedAt: string | null;
  checklist: Partial<Record<ChecklistId, string>>;
  gift: { id: GiftId; at: string } | null;
  questions: Question[];
  checkin: { response: CheckinResponse; at: string } | null;
}

export type ActivityKind = 'system' | 'send' | 'candidate' | 'edit';

export interface ActivityEntry {
  id: string;
  at: string;
  kind: ActivityKind;
  text: string;
}

export interface Delivery {
  sentAt: string | null;
  channels: Array<'email' | 'whatsapp'>;
}

export interface DemoState {
  version: 1;
  resetToken: string;
  pkg: PackageData;
  progress: Progress;
  delivery: Delivery;
  activity: ActivityEntry[];
}
