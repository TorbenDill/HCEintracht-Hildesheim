/**
 * Sandbox-Endpunkt für alle Formularprozesse der Projektvorschau.
 * POST /api/sandbox/:kind   kind ∈ booking | conference | contact | newsletter
 *
 * Sicherheits- und Datenschutzeigenschaften:
 * - Zugriff nur mit gültiger Vorschau-Sitzung (zusätzlich zum Edge-Gate)
 * - Serverseitige Validierung (Allowlist der Felder, Längen, Formate)
 * - Spam-Schutz: Honeypot, Mindestausfüllzeit, Rate-Limit je IP (best effort)
 * - Keine Speicherung, kein E-Mail-Versand, keine Weitergabe; Logs ohne Inhalte
 */
import type { Config, Context } from '@netlify/functions';
import { COOKIE, readCookie, verify } from '../shared/session.ts';

type Kind = 'booking' | 'conference' | 'contact' | 'newsletter';
type Rule = { required?: boolean; max?: number; email?: boolean; pattern?: RegExp; oneOf?: string[]; date?: boolean; int?: [number, number] };

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,24}$/i;
const PHONE = /^[+0-9 ()/\-]{6,25}$/;
const CONSENT: Rule = { required: true, oneOf: ['ja'] };

const SCHEMAS: Record<Kind, Record<string, Rule>> = {
  booking: {
    seminar: { required: true, max: 90, pattern: /^[a-z0-9-]+$/ }, seminar_titel: { max: 200 },
    termin: { required: true, pattern: /^(\d{4}-\d{2}-\d{2}|interesse)$/ },
    anmeldung: { required: true, oneOf: ['selbst', 'mitarbeitende'] }, unterkunft: { required: true, max: 60 },
    vorname: { required: true, max: 80 }, nachname: { required: true, max: 80 }, email: { required: true, email: true, max: 160 },
    telefon: { required: true, pattern: PHONE }, arbeitgeber: { required: true, max: 120 }, rechnungsanschrift: { required: true, max: 400 },
    unter27: { oneOf: ['ja', ''] }, hinweise: { max: 1000 }, agb: CONSENT, datenschutz: CONSENT,
  },
  conference: {
    art: { required: true, max: 60 }, titel: { max: 150 }, von: { required: true, date: true }, bis: { required: true, date: true },
    alternativ: { max: 120 }, personen: { required: true, int: [1, 400] }, raeume: { required: true, int: [1, 22] },
    bestuhlung: { max: 40 }, wunschraum: { max: 60 }, uebernachtung: { required: true, oneOf: ['ja', 'nein', 'teilweise'] },
    ez: { int: [0, 218] }, dz: { int: [0, 31] }, verpflegung: { max: 60 }, technik: { max: 400 }, anforderungen: { max: 1500 },
    organisation: { required: true, max: 150 }, ansprechperson: { required: true, max: 120 }, email: { required: true, email: true, max: 160 },
    telefon: { required: true, pattern: PHONE }, nachricht: { max: 2000 }, datenschutz: CONSENT,
  },
  contact: {
    name: { required: true, max: 120 }, email: { required: true, email: true, max: 160 }, thema: { required: true, max: 60 },
    nachricht: { required: true, max: 3000 }, telefon: { pattern: PHONE }, datenschutz: CONSENT,
  },
  newsletter: { email: { required: true, email: true, max: 160 }, interessen: { max: 200 }, datenschutz: CONSENT },
};
const LABELS: Record<Kind, string> = { booking: 'Seminaranmeldung', conference: 'Tagungsanfrage', contact: 'Kontaktanfrage', newsletter: 'Newsletter-Anmeldung' };
const PREFIX: Record<Kind, string> = { booking: 'SBX-B', conference: 'SBX-T', contact: 'SBX-K', newsletter: 'SBX-N' };

// Rate-Limit (je Funktionsinstanz; ergänzt durch Netlify-Plattformschutz)
const hits = new Map<string, number[]>();
function limited(ip: string): boolean {
  const now = Date.now();
  const arr = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  arr.push(now); hits.set(ip, arr);
  return arr.length > 8;
}

const json = (status: number, body: unknown, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex', ...extra } });

function validate(kind: Kind, data: Record<string, unknown>) {
  const schema = SCHEMAS[kind];
  const errors: Record<string, string> = {};
  const clean: Record<string, string> = {};
  for (const [name, rule] of Object.entries(schema)) {
    const raw = data[name];
    const v = (Array.isArray(raw) ? raw.join(', ') : String(raw ?? '')).trim();
    if (!v) { if (rule.required) errors[name] = 'Dieses Feld ist erforderlich.'; continue; }
    if (rule.max && v.length > rule.max) errors[name] = `Bitte höchstens ${rule.max} Zeichen.`;
    else if (rule.email && !EMAIL.test(v)) errors[name] = 'Bitte eine gültige E-Mail-Adresse angeben.';
    else if (rule.pattern && !rule.pattern.test(v)) errors[name] = 'Das Format ist ungültig.';
    else if (rule.oneOf && !rule.oneOf.includes(v)) errors[name] = 'Ungültige Auswahl.';
    else if (rule.date && (!/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v)))) errors[name] = 'Bitte ein gültiges Datum angeben.';
    else if (rule.int && (!/^\d+$/.test(v) || +v < rule.int[0] || +v > rule.int[1])) errors[name] = `Bitte eine Zahl zwischen ${rule.int[0]} und ${rule.int[1]} angeben.`;
    clean[name] = v;
  }
  if (kind === 'conference' && clean['von'] && clean['bis'] && clean['bis'] < clean['von']) errors['bis'] = 'Das Enddatum liegt vor dem Beginn.';
  if (kind === 'conference' && clean['von'] && clean['von'] < new Date().toISOString().slice(0, 10)) errors['von'] = 'Der Beginn liegt in der Vergangenheit.';
  return { errors, clean };
}

export default async (req: Request, context: Context) => {
  const kind = context.params['kind'] as Kind;
  if (!(kind in SCHEMAS)) return json(404, { ok: false, message: 'Unbekannter Vorgang.' });
  if (req.method !== 'POST') return json(405, { ok: false, message: 'Nur POST ist erlaubt.' }, { allow: 'POST' });

  // Defense in depth: Sitzung auch hier prüfen
  const secret = Netlify.env.get('SESSION_SECRET');
  if (!secret) return json(503, { ok: false, message: 'Konfiguration unvollständig.' });
  const verdict = await verify(secret, readCookie(req.headers.get('cookie'), COOKIE));
  if (verdict !== 'valid') return json(401, { ok: false, message: verdict === 'expired' ? 'Ihre Sitzung ist abgelaufen.' : 'Nicht angemeldet.' });

  // CSRF-Schutz: nur gleiche Herkunft
  const origin = req.headers.get('origin');
  if (origin && new URL(origin).host !== new URL(req.url).host) return json(403, { ok: false, message: 'Ungültige Herkunft.' });

  if (limited(context.ip)) return json(429, { ok: false, message: 'Zu viele Anfragen.' }, { 'retry-after': '60' });

  const ctype = req.headers.get('content-type') ?? '';
  const isForm = ctype.includes('application/x-www-form-urlencoded') || ctype.includes('multipart/form-data');
  if (Number(req.headers.get('content-length') ?? 0) > 20_000) return json(413, { ok: false, message: 'Anfrage zu groß.' });
  let data: Record<string, unknown> = {};
  try {
    if (isForm) { const fd = await req.formData(); for (const k of new Set(fd.keys())) { const all = fd.getAll(k).map(String); data[k] = all.length > 1 ? all : all[0]; } }
    else data = (await req.json()) as Record<string, unknown>;
  } catch { return json(400, { ok: false, message: 'Die Anfrage konnte nicht gelesen werden.' }); }

  // Honeypot + Mindestausfüllzeit (Bots)
  if (String(data['website'] ?? '').length > 0 || (typeof data['_elapsed'] === 'number' && data['_elapsed'] < 2500)) {
    return json(200, { ok: true, reference: `${PREFIX[kind]}-0000`, sandbox: true, receivedAt: new Date().toISOString() });
  }

  const { errors } = validate(kind, data);
  if (Object.keys(errors).length) return json(422, { ok: false, errors, message: 'Bitte prüfen Sie die markierten Angaben.' });

  const reference = `${PREFIX[kind]}-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
  const receivedAt = new Date().toISOString();
  // Protokoll ohne personenbezogene Inhalte
  console.log(JSON.stringify({ event: 'sandbox_submission', kind, reference, fields: Object.keys(data).length }));

  if (isForm) {
    const html = `<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${LABELS[kind]} eingegangen (Test)</title><body style="font:18px/1.5 Arial,sans-serif;max-width:40rem;margin:3rem auto;padding:0 1rem"><p style="border-left:6px solid #ff6600;padding:.5rem 1rem;background:#fff1e8">Simulation – keine echte Verarbeitung</p><h1 style="font-weight:400">Vielen Dank – Ihre ${LABELS[kind]} (Test) ist eingegangen.</h1><p>Vorgangsnummer: <strong>${reference}</strong></p><p>In der Testumgebung wurden keine Daten gespeichert und keine E-Mails versendet.</p><p><a href="/">Zur Startseite</a></p></body></html>`;
    return new Response(html, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
  }
  return json(200, { ok: true, sandbox: true, kind, reference, receivedAt });
};

export const config: Config = { path: '/api/sandbox/:kind', method: ['POST', 'GET'], rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
