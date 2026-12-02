import { prepare, search, highlight, snippet, type Doc } from '../lib/search-core';

let indexPromise: Promise<ReturnType<typeof prepare>> | null = null;
export function loadIndex() {
  indexPromise ??= fetch('/search-index.json', { credentials: 'same-origin' })
    .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<Doc[]>; })
    .then(prepare);
  return indexPromise;
}

const CAT_ORDER = ['Seminar', 'Weiterbildung', 'Tagungsraum', 'Tagungen', 'Haus & Aufenthalt', 'Gäste-ABC', 'FAQ', 'Ansprechperson', 'Download', 'Aktuelles', 'Akademie', 'Service', 'Rechtliches'];

export function initSearchUI(input: HTMLInputElement, list: HTMLElement, status: HTMLElement, limit = 30, grouped = false) {
  let timer = 0;
  let lastLogged = '';
  async function run() {
    const q = input.value.trim();
    if (q.length < 2) { list.innerHTML = ''; status.textContent = q.length ? 'Bitte mindestens zwei Zeichen eingeben.' : ''; return; }
    status.textContent = 'Suche läuft …';
    let idx;
    try { idx = await loadIndex(); } catch { status.textContent = 'Die Suche ist gerade nicht verfügbar. Bitte laden Sie die Seite neu.'; return; }
    const hits = search(idx, q, limit);
    if (!hits.length) {
      list.innerHTML = '';
      status.innerHTML = `Keine Treffer für „${highlight(q, '')}“. Prüfen Sie die Schreibweise, verwenden Sie einen allgemeineren Begriff oder öffnen Sie den <a href="/bildung/seminarfinder">Seminarfinder</a>. Persönliche Hilfe: <a href="/kontakt">Kontakt</a>.`;
    } else {
      status.textContent = `${hits.length}${hits.length === limit ? '+' : ''} Treffer für „${q}“`;
      const items = grouped ? [...hits].sort((a, b) => CAT_ORDER.indexOf(a.doc.c) - CAT_ORDER.indexOf(b.doc.c) || b.score - a.score) : hits;
      let lastCat = '';
      list.innerHTML = items.map(({ doc }) => {
        const head = grouped && doc.c !== lastCat ? `<li class="result-group" role="presentation"><h2 class="h3">${doc.c}</h2></li>` : '';
        lastCat = doc.c;
        return `${head}<li class="result"><a href="${doc.u}"><span class="result-cat">${doc.c}${doc.d ? ` · ${doc.d}` : ''}</span><span class="result-title">${highlight(doc.t, q)}</span><span class="result-text">${highlight(snippet(doc.x, q), q)}</span></a></li>`;
      }).join('');
    }
    if (q !== lastLogged && q.length >= 3) { lastLogged = q; window.bkkTrack?.('site_search', { search_term_length: q.length, results: hits.length }); }
  }
  input.addEventListener('input', () => { clearTimeout(timer); timer = window.setTimeout(run, 140); });
  return { run, warm: () => { void loadIndex(); } };
}
