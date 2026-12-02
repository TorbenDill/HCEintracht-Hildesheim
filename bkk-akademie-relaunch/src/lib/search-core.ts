/**
 * Leichtgewichtige Volltextsuche (ohne Fremdbibliothek, ~2 KB gzip):
 * - Normalisierung (Umlaute, ß, Groß/Klein, Bindestriche)
 * - Synonyme und Abkürzungen der GKV (KG → Krankengeld, Reha, SGB …)
 * - Präfix-Treffer und Fehlertoleranz (Editierdistanz 1 ab 5 Zeichen, 2 ab 8)
 * - Feldgewichtung (Titel > Schlagworte > Text)
 */
export interface Doc { id: string; t: string; u: string; c: string; x: string; k?: string; d?: string }
export interface Hit { doc: Doc; score: number }

export const SYNONYMS: Record<string, string[]> = {
  kg: ['krankengeld'], krankengeld: ['kg'], kgfm: ['krankengeldfallmanagement'],
  reha: ['rehabilitation', 'rehabilitationsfallmanagement'], rehabilitation: ['reha'],
  gkv: ['gesetzliche', 'krankenversicherung', 'krankenkasse'], kv: ['krankenversicherung'],
  pv: ['pflegeversicherung', 'pflege'], pflege: ['pflegeversicherung', 'pflegeleistungen'],
  rsa: ['risikostrukturausgleich', 'morbi'], morbirsa: ['risikostrukturausgleich'],
  sofa: ['sozialversicherungsfachangestellte', 'ausbildung'], azubi: ['auszubildende', 'ausbildung'], auszubildende: ['azubi'],
  kkfw: ['krankenkassenfachwirt'], fwmf: ['fachwirt', 'management', 'fuehrung'],
  fuehrungskraft: ['fuehrung', 'teamleitung', 'leadership'], chef: ['fuehrung'], leitung: ['fuehrung'],
  webinar: ['online'], online: ['webinar', 'e-learning', 'elearning'], elearning: ['online', 'schulung'],
  tagung: ['tagungsraum', 'seminarraum', 'konferenz', 'veranstaltung'], konferenz: ['tagung'], seminarraum: ['tagungsraum'],
  hotel: ['zimmer', 'uebernachtung'], uebernachtung: ['zimmer'], zimmer: ['uebernachtung'],
  essen: ['speiseplan', 'restaurant', 'verpflegung'], speisekarte: ['speiseplan'], kantine: ['restaurant'],
  wlan: ['internet', 'wifi'], wifi: ['wlan'], parken: ['parkplaetze'], bahn: ['anreise', 'bahnhof'],
  regress: ['ersatzansprueche', 'forderungsmanagement'], beitraege: ['beitrag', 'beitragseinzug'],
  hilfsmittel: ['hilfsmittelmanagement'], vertragsarzt: ['vertragsaerztliche'], zahnarzt: ['zahnaerztliches'],
  job: ['stellenangebote', 'karriere'], bewerbung: ['karriere', 'stellenangebote'], stellen: ['stellenangebote'],
  login: ['portale'], passwort: ['portale'], storno: ['ruecktritt', 'agb'], kosten: ['gebuehr', 'preis'],
};

export function norm(s: string): string {
  return s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9§ ]+/g, ' ').replace(/\s+/g, ' ').trim();
}
const STOP = new Set(['der', 'die', 'das', 'und', 'oder', 'in', 'im', 'fuer', 'mit', 'von', 'zu', 'zum', 'zur', 'ein', 'eine', 'den', 'dem', 'des', 'ich', 'wie', 'was', 'wo', 'gibt', 'es', 'bei', 'an', 'am', 'auf']);
export const tokens = (s: string) => norm(s).split(' ').filter((w) => w && !STOP.has(w));

function lev1(a: string, b: string, max: number): boolean {
  if (Math.abs(a.length - b.length) > max) return false;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let cur = [i]; let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const v = Math.min(prev[j]! + 1, cur[j - 1]! + 1, prev[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
      cur.push(v); if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return false;
    prev.splice(0, prev.length, ...cur);
  }
  return prev[b.length]! <= max;
}

interface Prepared { doc: Doc; title: string[]; keys: string[]; body: string[]; all: string }
export function prepare(docs: Doc[]): Prepared[] {
  return docs.map((doc) => ({ doc, title: tokens(doc.t), keys: tokens(doc.k ?? ''), body: tokens(doc.x).slice(0, 400), all: norm(`${doc.t} ${doc.k ?? ''} ${doc.x}`) }));
}

function termScore(term: string, words: string[]): number {
  let best = 0;
  for (const w of words) {
    if (w === term) return 1;
    if (w.startsWith(term) && term.length >= 2) best = Math.max(best, 0.8);
    else if (term.length >= 4 && w.includes(term)) best = Math.max(best, 0.6);
    else if (term.length >= 5 && best < 0.5 && lev1(term, w.slice(0, term.length + 1), term.length >= 8 ? 2 : 1)) best = Math.max(best, 0.45);
  }
  return best;
}

export function search(index: Prepared[], query: string, limit = 50): Hit[] {
  const q = tokens(query);
  if (!q.length) return [];
  const phrase = norm(query);
  const hits: Hit[] = [];
  for (const p of index) {
    let score = 0; let matched = 0;
    for (const term of q) {
      const variants = [term, ...(SYNONYMS[term] ?? [])];
      let s = 0;
      for (const v of variants) {
        const f = v === term ? 1 : 0.7;
        s = Math.max(s, f * (termScore(v, p.title) * 6 + termScore(v, p.keys) * 3 + termScore(v, p.body) * 1.2));
      }
      if (s > 0) matched++;
      score += s;
    }
    if (!matched || matched < Math.ceil(q.length * 0.6)) continue;
    if (phrase.length > 3 && p.all.includes(phrase)) score += 4;
    if (norm(p.doc.t).startsWith(phrase)) score += 3;
    hits.push({ doc: p.doc, score: score * (matched / q.length) });
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}

/** Markiert Suchbegriffe sicher (HTML-escaped) mit <mark>. */
export function highlight(text: string, query: string): string {
  const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
  const terms = query.split(/\s+/).map((t) => t.trim()).filter((t) => t.length >= 2).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!terms.length) return esc(text);
  const re = new RegExp(`(${terms.join('|')})`, 'gi');
  return text.split(re).map((part, i) => (i % 2 ? `<mark>${esc(part)}</mark>` : esc(part))).join('');
}

export function snippet(text: string, query: string, len = 170): string {
  const q = tokens(query)[0] ?? '';
  const n = norm(text);
  const i = q ? n.indexOf(q) : -1;
  if (i < 0 || text.length <= len) return text.slice(0, len) + (text.length > len ? ' …' : '');
  const start = Math.max(0, i - 50);
  return (start > 0 ? '… ' : '') + text.slice(start, start + len) + (start + len < text.length ? ' …' : '');
}
