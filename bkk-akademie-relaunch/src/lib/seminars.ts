import raw from '../data/seminars.json';
import { topicById } from '../data/topics';

export interface SeminarDate { start: string; startTime: string; end: string; endTime: string }
export interface Seminar {
  id: string; title: string; teaser: string; category: string; categoryLabel: string;
  level: string; format: string; formatLabel: string; location: string;
  durationLabel: string; durationDays: number | null; feeLabel: string; fee: number | null;
  audience: string; goals: { t: string; d: string }[];
  contents: { t: string; sub: string[] }[]; trainers: string[];
  dates: SeminarDate[]; dateOpen: boolean; source: string;
  audienceTags: string[];
}

/**
 * Zielgruppen-Schlagworte werden transparent aus dem Zielgruppentext des
 * Programms abgeleitet (Stichwortregeln) – keine redaktionelle Erfindung.
 */
const audienceRules: [string, RegExp][] = [
  ['Führungskräfte', /Führungskr|Teamleit|Leitungs|Vorgesetzt|Führungsaufgab|Führungsverantw/i],
  ['Ausbildungsverantwortliche', /Ausbilder|Ausbildungsleit|Ausbildungsverantw|Ausbildungspat/i],
  ['Einsteigende', /neu eingestellt|Einsteig|Berufseinsteig|ohne Vorkenntnis|neu in|erste[n]? Einblick|Quereinsteig|neu gewählt/i],
  ['Fachberater/innen', /Fachberater/i],
  ['Personalrat & Gremien', /Personalrat|Selbstverwalt|Schwerbehindertenvertret|Interessenvertret|Verwaltungsrat/i],
  ['Erfahrene Fachkräfte', /erfahren|Berufserfahrung|vertief|Fortgeschritt|Kenntnisse aus|Praxiserfahrung|Spezialist/i],
];

function tags(s: { audience: string; level: string; title: string }): string[] {
  const out = audienceRules.filter(([, re]) => re.test(s.audience) || re.test(s.title)).map(([t]) => t);
  if (!out.length) out.push('Mitarbeitende der Fachbereiche');
  return out;
}

export const seminars: Seminar[] = (raw as Omit<Seminar, 'audienceTags'>[]).map((s) => ({ ...s, audienceTags: tags(s) }));
export const seminarById = Object.fromEntries(seminars.map((s) => [s.id, s])) as Record<string, Seminar>;
export const levels = [...new Set(seminars.map((s) => s.level))].sort();
export const audienceTagList = [...new Set(seminars.flatMap((s) => s.audienceTags))].sort();
export const seminarsByTopic = (id: string) => seminars.filter((s) => s.category === id);
export const topicLabel = (id: string) => topicById[id]?.label ?? id;

const fmtDay = new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Europe/Berlin' });
const fmtShort = new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', timeZone: 'Europe/Berlin' });
const fmtLong = new Intl.DateTimeFormat('de-DE', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Berlin' });
const d = (iso: string) => new Date(`${iso}T12:00:00Z`);
export const formatDate = (iso: string) => fmtDay.format(d(iso));
export const formatLong = (iso: string) => fmtLong.format(d(iso));
export function formatRange(t: SeminarDate) {
  if (t.start === t.end) return `${formatDate(t.start)}, ${t.startTime}–${t.endTime} Uhr`;
  return `${fmtShort.format(d(t.start))}–${formatDate(t.end)}`;
}
export function nextDate(s: Seminar, today = new Date().toISOString().slice(0, 10)) {
  return s.dates.find((x) => x.end >= today) ?? null;
}
