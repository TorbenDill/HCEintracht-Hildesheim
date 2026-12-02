/**
 * Seminarfinder – progressive Erweiterung der serverseitig gerenderten Liste.
 * Zustand liegt vollständig in der URL (teilbar, Zurück-Button funktioniert).
 */
import { prepare, search, highlight, type Doc } from '../lib/search-core';
import { getBookmarks, toggleBookmark, onBookmarksChange } from './bookmarks';

const form = document.getElementById('filters') as HTMLFormElement;
const list = document.querySelector<HTMLElement>('[data-list]')!;
const rows = [...list.querySelectorAll<HTMLElement>('.row')];
const countEl = document.querySelector<HTMLElement>('[data-count]')!;
const empty = document.querySelector<HTMLElement>('[data-empty]')!;
const emptyOnline = document.querySelector<HTMLElement>('[data-empty-online]')!;
const activeCount = document.querySelector<HTMLElement>('[data-active-count]')!;
const docs = JSON.parse(document.getElementById('seminar-docs')!.textContent!) as Doc[];
const index = prepare(docs);
const original = new Map(rows.map((r) => [r.dataset['id']!, r.querySelector('.row-title a')!.textContent!]));
const today = new Date().toISOString().slice(0, 10);

const quarter: Record<string, [string, string]> = {
  'q1-2027': ['2027-01-01', '2027-03-31'], 'q2-2027': ['2027-04-01', '2027-06-30'],
  'q3-2027': ['2027-07-01', '2027-09-30'], 'q4-2027': ['2027-10-01', '2027-12-31'],
};

function readForm() {
  const fd = new FormData(form);
  return {
    q: String(fd.get('q') ?? '').trim(),
    thema: String(fd.get('thema') ?? ''),
    zeitraum: String(fd.get('zeitraum') ?? ''),
    format: String(fd.get('format') ?? ''),
    art: fd.getAll('art').map(String),
    zielgruppe: fd.getAll('zielgruppe').map(String),
    merkliste: fd.get('merkliste') === '1',
    sort: String(fd.get('sort') ?? ''),
  };
}

function writeForm(p: URLSearchParams) {
  (form.elements.namedItem('q') as HTMLInputElement).value = p.get('q') ?? '';
  (form.elements.namedItem('thema') as HTMLSelectElement).value = p.get('thema') ?? '';
  (form.elements.namedItem('zeitraum') as HTMLSelectElement).value = p.get('zeitraum') ?? '';
  (document.getElementById('f-sort') as HTMLSelectElement).value = p.get('sort') ?? '';
  for (const r of form.querySelectorAll<HTMLInputElement>('[name=format]')) r.checked = r.value === (p.get('format') ?? '');
  const arts = p.getAll('art'); const zg = p.getAll('zielgruppe');
  for (const c of form.querySelectorAll<HTMLInputElement>('[name=art]')) c.checked = arts.includes(c.value);
  for (const c of form.querySelectorAll<HTMLInputElement>('[name=zielgruppe]')) c.checked = zg.includes(c.value);
  (form.elements.namedItem('merkliste') as HTMLInputElement).checked = p.get('merkliste') === '1';
}

function toParams(s: ReturnType<typeof readForm>) {
  const p = new URLSearchParams();
  if (s.q) p.set('q', s.q);
  if (s.thema) p.set('thema', s.thema);
  if (s.zeitraum) p.set('zeitraum', s.zeitraum);
  if (s.format) p.set('format', s.format);
  s.art.forEach((a) => p.append('art', a));
  s.zielgruppe.forEach((a) => p.append('zielgruppe', a));
  if (s.merkliste) p.set('merkliste', '1');
  if (s.sort) p.set('sort', s.sort);
  return p;
}

let lastTracked = '';
function apply(push = false) {
  const s = readForm();
  const bm = getBookmarks();
  const scores = new Map<string, number>();
  if (s.q.length >= 2) for (const h of search(index, s.q, 500)) scores.set(h.doc.id, h.score);

  const visible: HTMLElement[] = [];
  for (const r of rows) {
    const id = r.dataset['id']!;
    const dates = (r.dataset['dates'] ?? '').split(',').filter(Boolean);
    let ok = true;
    if (s.q.length >= 2 && !scores.has(id)) ok = false;
    if (ok && s.thema && r.dataset['topic'] !== s.thema) ok = false;
    if (ok && s.format && r.dataset['format'] !== s.format) ok = false;
    if (ok && s.art.length && !s.art.includes(r.dataset['level']!)) ok = false;
    if (ok && s.zielgruppe.length && !s.zielgruppe.some((z) => (r.dataset['aud'] ?? '').split('|').includes(z))) ok = false;
    if (ok && s.merkliste && !bm.includes(id)) ok = false;
    if (ok && s.zeitraum) {
      if (s.zeitraum === 'offen') ok = dates.length === 0;
      else if (s.zeitraum === 'termin') ok = dates.length > 0;
      else { const [a, b] = quarter[s.zeitraum] ?? ['', '']; ok = dates.some((d) => d >= a && d <= b); }
    }
    r.hidden = !ok;
    const a = r.querySelector('.row-title a')!;
    a.innerHTML = s.q.length >= 2 && ok ? highlight(original.get(id)!, s.q) : highlight(original.get(id)!, '');
    if (ok) visible.push(r);
  }

  const next = (r: HTMLElement) => (r.dataset['dates'] ?? '').split(',').filter((d) => d && d >= today)[0] ?? '9999';
  const by: Record<string, (a: HTMLElement, b: HTMLElement) => number> = {
    datum: (a, b) => next(a).localeCompare(next(b)),
    titel: (a, b) => original.get(a.dataset['id']!)!.localeCompare(original.get(b.dataset['id']!)!, 'de'),
    gebuehr: (a, b) => Number(a.dataset['fee'] || 1e9) - Number(b.dataset['fee'] || 1e9),
    dauer: (a, b) => Number(a.dataset['days'] || 99) - Number(b.dataset['days'] || 99),
  };
  const cmp = by[s.sort] ?? (s.q.length >= 2 ? (a: HTMLElement, b: HTMLElement) => (scores.get(b.dataset['id']!) ?? 0) - (scores.get(a.dataset['id']!) ?? 0) : null);
  if (cmp) visible.sort(cmp).forEach((r) => list.append(r));
  else rows.forEach((r) => list.append(r));

  countEl.textContent = `${visible.length} ${visible.length === 1 ? 'Seminar' : 'Seminare'}`;
  empty.hidden = visible.length > 0;
  emptyOnline.hidden = s.format !== 'online';
  const n = [s.thema, s.zeitraum, s.format].filter(Boolean).length + s.art.length + s.zielgruppe.length + (s.merkliste ? 1 : 0);
  activeCount.textContent = n ? `(${n} aktiv)` : '';

  const params = toParams(s);
  const url = `${location.pathname}${params.toString() ? `?${params}` : ''}`;
  if (url !== location.pathname + location.search) history[push ? 'pushState' : 'replaceState'](null, '', url);

  const key = params.toString();
  if (key && key !== lastTracked) {
    lastTracked = key;
    if (s.q) window.bkkTrack?.('seminar_search', { search_term_length: s.q.length, results: visible.length });
    else window.bkkTrack?.('seminar_filter', { filter_name: [...params.keys()].join(','), results: visible.length });
  }
}

let t = 0;
form.addEventListener('input', () => { clearTimeout(t); t = window.setTimeout(() => apply(false), 120); });
form.addEventListener('change', () => apply(true));
form.addEventListener('submit', (e) => { e.preventDefault(); apply(true); });
document.getElementById('f-sort')!.addEventListener('change', () => apply(true));
document.querySelectorAll<HTMLAnchorElement>('[data-reset]').forEach((a) => a.addEventListener('click', (e) => {
  e.preventDefault(); writeForm(new URLSearchParams()); apply(true); (form.elements.namedItem('q') as HTMLInputElement).focus();
}));
window.addEventListener('popstate', () => { writeForm(new URLSearchParams(location.search)); apply(false); });

// Teilen
const msg = document.querySelector<HTMLElement>('[data-share-msg]')!;
document.querySelector('[data-share]')!.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(location.href); msg.textContent = 'Link zu dieser Suche wurde in die Zwischenablage kopiert.'; }
  catch { msg.textContent = `Link zum Kopieren: ${location.href}`; }
});

// Merkliste
function syncBookmarks() {
  const bm = getBookmarks();
  document.querySelectorAll<HTMLButtonElement>('[data-bookmark]').forEach((b) => {
    const on = bm.includes(b.dataset['bookmark']!);
    b.setAttribute('aria-pressed', String(on));
    b.querySelector('.bm-label')!.textContent = on ? 'Gemerkt' : 'Merken';
  });
  document.querySelectorAll('[data-bookmark-count]').forEach((e) => (e.textContent = String(bm.length)));
}
list.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-bookmark]');
  if (!b) return;
  const on = toggleBookmark(b.dataset['bookmark']!);
  if (on) window.bkkTrack?.('seminar_bookmark', { seminar_id: b.dataset['bookmark'] });
});
onBookmarksChange(() => { syncBookmarks(); if (readForm().merkliste) apply(false); });

// Mobil: Filter eingeklappt starten
// Filter: mobil eingeklappt (Server-Zustand), ab Desktopbreite geöffnet
const det = document.querySelector<HTMLDetailsElement>('[data-filters-details]')!;
if (matchMedia('(min-width: 64.01rem)').matches) det.open = true;
else if (location.search.length > 1) det.open = false;

writeForm(new URLSearchParams(location.search));
syncBookmarks();
apply(false);
