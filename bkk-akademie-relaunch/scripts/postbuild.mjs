/**
 * Postbuild – erzeugt aus dem fertigen Build:
 *  1. /search-index.json  (websiteweite Suche, inkl. Personen, FAQ, Gäste-ABC, Downloads)
 *  2. /sitemap.xml        (nur indexierbare Seiten)
 *  3. /llms.txt           (GEO-Experiment, kein Rankingfaktor)
 *  4. /_gate/*            (Assets der Login-Seite, öffentlich erreichbar)
 *  5. /admin/repo-files.js (Inhalte für die Redaktions-Demo, Decap test-repo)
 *  6. Prüfung: CSP-Hash des Inline-Skripts stimmt mit netlify.toml überein
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const SITE = 'https://www.bkk-akademie.de';
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const json = (p) => JSON.parse(read(p));

// ---------- 1. HTML-Seiten einsammeln ----------
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return ['_assets', 'admin', 'downloads', '_gate'].includes(e.name) ? [] : walk(p);
    return e.name.endsWith('.html') ? [p] : [];
  });
}
const decode = (s) => s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&shy;/g, '').replace(/&#x27;/g, "'");
const EXCLUDE = new Set(['/404', '/suche', '/bildung/seminarfinder/buchung', '/projekt']);
const catFor = (u) => {
  if (u.startsWith('/bildung/seminarfinder/')) return 'Seminar';
  if (u.startsWith('/bildungszentrum/tagungen/tagungsraeume/') && !u.endsWith('seminarraeume')) return 'Tagungsraum';
  if (u.startsWith('/bildungszentrum/tagungen')) return 'Tagungen';
  if (u.startsWith('/bildung')) return 'Weiterbildung';
  if (u.startsWith('/bildungszentrum') || u === '/gaeste' || u === '/anreise' || u === '/akademie/gaeste-abc') return 'Haus & Aufenthalt';
  if (u.startsWith('/aktuelles')) return 'Aktuelles';
  if (u.startsWith('/akademie')) return 'Akademie';
  if (['/impressum', '/datenschutz', '/agb', '/barrierefreiheit', '/cookies', '/urheberrecht/copyright'].includes(u)) return 'Rechtliches';
  return 'Service';
};
const pages = walk(dist).map((file) => {
  const html = fs.readFileSync(file, 'utf8');
  let u = '/' + path.relative(dist, file).replace(/\\/g, '/').replace(/\.html$/, '');
  if (u === '/index') u = '/';
  const title = decode((html.match(/<title>([^<]*)<\/title>/) ?? [])[1] ?? '').replace(/ \| BKK Akademie$/, '');
  const desc = decode((html.match(/<meta name="description" content="([^"]*)"/) ?? [])[1] ?? '');
  const main = (html.match(/<main[^>]*>([\s\S]*?)<\/main>/) ?? [])[1] ?? '';
  const text = decode(main.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<nav[\s\S]*?<\/nav>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
  return { u, title, desc, text };
}).filter((p) => !p.u.startsWith('/_') && !EXCLUDE.has(p.u));

const docs = pages.map((p) => ({ id: p.u, t: p.title, u: p.u, c: catFor(p.u), x: `${p.desc} ${p.text}`.slice(0, 1800) }));
// Zusatzdokumente: Personen, FAQ, Gäste-ABC, Downloads
for (const p of json('src/data/team.json')) {
  if (p.name === 'Empfang' || p.name === 'Küchenteam') continue;
  docs.push({ id: `team-${p.name}`, t: p.name, u: '/akademie/ueber-uns/team', c: 'Ansprechperson', d: p.departments.join(', '), k: `${p.role} ${p.departments.join(' ')}`, x: `${p.role}. ${p.phone} ${p.email}` });
}
const seenQ = new Set();
for (const f of json('src/data/faq.json')) {
  if (seenQ.has(f.q)) continue; seenQ.add(f.q);
  docs.push({ id: `faq-${f.q}`, t: f.q, u: '/service/hilfefaq', c: 'FAQ', d: f.cat, x: f.a });
}
const abcSrc = read('src/data/gaeste-abc.ts');
for (const m of abcSrc.matchAll(/\{ term: '([^']+)',(?: tags: \[([^\]]*)\],)? text: \[([\s\S]*?)\] \}/g)) {
  const slug = m[1].toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const text = m[3].replace(/\$\{[^}]+\}/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[`'"]/g, '').replace(/\s+/g, ' ');
  docs.push({ id: `abc-${slug}`, t: m[1], u: `/akademie/gaeste-abc#${slug}`, c: 'Gäste-ABC', k: (m[2] ?? '').replace(/'/g, ''), x: text.slice(0, 600) });
}
for (const d of json('src/data/downloads.json')) docs.push({ id: d.file, t: d.title, u: d.file, c: 'Download', d: `PDF, ${d.pages} S.`, x: `${d.group}. ${d.title}` });
fs.writeFileSync(path.join(dist, 'search-index.json'), JSON.stringify(docs));
console.log(`[postbuild] Suchindex: ${docs.length} Einträge, ${(fs.statSync(path.join(dist, 'search-index.json')).size / 1024).toFixed(0)} KB`);

// ---------- 2. Sitemap ----------
const today = new Date().toISOString().slice(0, 10);
const prio = (u) => (u === '/' ? '1.0' : /^\/(bildung|bildungszentrum\/tagungen|bildung\/seminarfinder)$/.test(u) ? '0.9' : u.startsWith('/bildung/seminarfinder/') ? '0.7' : '0.6');
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${SITE}${p.u === '/' ? '/' : p.u}</loc><lastmod>${today}</lastmod><priority>${prio(p.u)}</priority></url>`).join('\n')}\n</urlset>\n`;
fs.writeFileSync(path.join(dist, 'sitemap.xml'), sitemap);
console.log(`[postbuild] Sitemap: ${pages.length} URLs`);

// ---------- 3. llms.txt ----------
const seminars = json('src/data/seminars.json');
const topics = [...new Set(seminars.map((s) => s.categoryLabel))];
const llms = `# BKK Akademie GmbH

> Überbetrieblicher Bildungsträger der Betriebskrankenkassen (gegründet 1975) für Aus-, Fort- und Weiterbildung mit Bezug zum Sozialversicherungsrecht, mit Bildungs- und Tagungszentrum (218 Zimmer, 22 Tagungsräume) in Rotenburg an der Fulda, Hessen.

Kontakt: Am Alten Feld 30, 36199 Rotenburg an der Fulda · +49 6623 84-0 · info@bkk-akademie.de
Stand dieser Datei: ${today}. Hinweis: llms.txt ist ein ergänzendes Experiment, kein etablierter Standard.

## Bildung
- [Seminarfinder](${SITE}/bildung/seminarfinder): ${seminars.length} Seminare des Weiterbildungsprogramms 2027 mit Terminen, Gebühren und Inhalten
- [Fachberater und Lehrgänge](${SITE}/bildung/fortbildung): Fachberater/in Leistungen, Meldungen und Beiträge, Krankengeld- und Reha-Fallmanagement, Soziale Pflegeversicherung, Sachkundelehrgang Rentenberater/in, KKFW, FWMF
- [Ausbildung](${SITE}/bildung/ausbildung): Sozialversicherungsfachangestellte/r bei Betriebskrankenkassen, duales Studium Gesundheitsökonomie (B. Sc.)
- [Online-Seminare](${SITE}/bildung/online-seminare) und [Online-Schulungen](${SITE}/bildung/online-schulungen)
- Themenbereiche: ${topics.join(', ')}

## Tagungen und Aufenthalt
- [Tagungen](${SITE}/bildungszentrum/tagungen): 22 Räume von 41 bis 420 m², bis zu 218 Personen, Übernachtung und Vollverpflegung
- [Tagungsräume](${SITE}/bildungszentrum/tagungen/tagungsraeume): Kapazitäten je Bestuhlung
- [Zimmer](${SITE}/bildungszentrum/zimmer), [Gastronomie](${SITE}/bildungszentrum/gastronomie), [Anreise](${SITE}/anreise), [Gäste-ABC](${SITE}/akademie/gaeste-abc)

## Organisation
- [Über uns](${SITE}/akademie), [Team](${SITE}/akademie/ueber-uns/team), [Häufige Fragen](${SITE}/service/hilfefaq), [Kontakt](${SITE}/kontakt), [Impressum](${SITE}/impressum)
`;
fs.writeFileSync(path.join(dist, 'llms.txt'), llms);

// ---------- 4. Assets der Login-Seite ----------
const gate = path.join(dist, '_gate');
fs.mkdirSync(gate, { recursive: true });
await sharp(path.join(root, 'src/assets/logo-bkk-akademie.jpg')).resize({ width: 336 }).webp({ quality: 90 }).toFile(path.join(gate, 'logo.webp'));
await sharp(path.join(root, 'src/assets/photos/haus-fassade.jpg')).resize({ width: 1400 }).webp({ quality: 72 }).toFile(path.join(gate, 'haus.webp'));
fs.copyFileSync(path.join(root, 'public/favicon.svg'), path.join(gate, 'favicon.svg'));
const fontDir = path.join(root, 'node_modules/@fontsource-variable/source-sans-3/files');
const font = fs.readdirSync(fontDir).find((f) => /latin-wght-normal\.woff2$/.test(f));
if (font) fs.copyFileSync(path.join(fontDir, font), path.join(gate, 'source-sans.woff2'));

// ---------- 5. Redaktions-Demo (Decap CMS, test-repo) ----------
const files = {};
const put = (rel, content) => { const parts = rel.split('/'); let o = files; for (const p of parts.slice(0, -1)) o = o[p] ??= {}; o[parts.at(-1)] = { content }; };
for (const f of fs.readdirSync(path.join(root, 'src/content/aktuelles'))) put(`src/content/aktuelles/${f}`, read(`src/content/aktuelles/${f}`));
for (const f of fs.readdirSync(path.join(root, 'src/content/speiseplan'))) put(`src/content/speiseplan/${f}`, read(`src/content/speiseplan/${f}`));
for (const f of ['team.json', 'faq.json', 'rooms.json', 'jobs.json']) { const v = json(`src/data/${f}`); put(`src/data/${f}`, JSON.stringify(Array.isArray(v) ? { items: v } : v, null, 1)); }
// Decap test-repo: Ordner-Sammlungen werden über den vollständigen Ordnerpfad als Schlüssel gelesen
for (const dir of ['src/content/aktuelles', 'src/content/speiseplan']) {
  files[dir] = Object.fromEntries(fs.readdirSync(path.join(root, dir)).map((f) => [f, { content: read(`${dir}/${f}`) }]));
}
fs.mkdirSync(path.join(dist, 'admin'), { recursive: true });
fs.writeFileSync(path.join(dist, 'admin/repo-files.js'), `window.repoFiles = ${JSON.stringify(files)};\n`);

// ---------- 5b. Weiterleitungen (_redirects) ----------
const redirects = json('src/data/redirects.json');
const enc = (u) => u.replace(/ /g, '%20');
fs.writeFileSync(path.join(dist, '_redirects'), redirects.map((r) => `${enc(r.from)}  ${r.to}  301!`).join('\n') + '\n');
console.log(`[postbuild] Weiterleitungen: ${redirects.length}`);

// ---------- 5c. Projektdaten (nur in der Testumgebung, hinter dem Passwortschutz) ----------
fs.mkdirSync(path.join(dist, 'projekt'), { recursive: true });
fs.copyFileSync(path.join(root, 'docs/daten/url-inventar-und-migration.csv'), path.join(dist, 'projekt/url-inventar-und-migration.csv'));

// ---------- 6. CSP-Hash prüfen ----------
const toml = read('netlify.toml');
let inlineCount = 0;
for (const f of walk(dist)) {
  const html = fs.readFileSync(f, 'utf8');
  for (const m of html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*application\/(?:ld\+)?json)[^>]*>([\s\S]*?)<\/script>/g)) {
    inlineCount++;
    const h = crypto.createHash('sha256').update(m[1]).digest('base64');
    if (!toml.includes(h)) { console.error(`[postbuild] FEHLER: Inline-Skript in ${path.relative(dist, f)} (sha256-${h}) ist nicht in der CSP erlaubt.`); process.exit(1); }
  }
}
console.log(`[postbuild] CSP geprüft: ${inlineCount} Inline-Skripte, alle per Hash erlaubt`);
