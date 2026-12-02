/** Prüft alle internen Links und Sprungmarken im Build (dist). Exit 1 bei Fehlern. */
import fs from 'node:fs';
import path from 'node:path';
const dist = path.resolve(import.meta.dirname, '../dist');
const files = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (p.endsWith('.html')) files.push(p); } })(dist);
const exists = (u) => {
  if (u === '/') return true;
  const p = path.join(dist, decodeURIComponent(u));
  return fs.existsSync(p + '.html') || (fs.existsSync(p) && fs.statSync(p).isFile()) || fs.existsSync(path.join(p, 'index.html'));
};
const ids = new Map();
const idsOf = (u) => {
  if (!ids.has(u)) { const f = u === '/' ? path.join(dist, 'index.html') : path.join(dist, u + '.html'); ids.set(u, fs.existsSync(f) ? new Set([...fs.readFileSync(f, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])) : new Set()); }
  return ids.get(u);
};
const redirects = ['/_gate', '/api/', '/_gate/logout'];
let errors = 0, checked = 0;
for (const f of files) {
  const html = fs.readFileSync(f, 'utf8');
  const self = '/' + path.relative(dist, f).replace(/\.html$/, '').replace(/^index$/, '');
  for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    let u = m[1].replace(/&#38;/g, '&').replace(/&amp;/g, '&');
    if (/^(https?:|mailto:|tel:|data:|#$|javascript)/.test(u) || u.startsWith('//')) continue;
    checked++;
    let [p, hash] = u.split('#');
    p = (p || self).split('?')[0];
    if (redirects.some((r) => p.startsWith(r))) continue;
    if (!exists(p)) { console.log(`✗ ${self} → ${u} (Ziel fehlt)`); errors++; continue; }
    if (hash && !/\.(pdf|jpg|png|webp)$/.test(p) && !idsOf(p === '' ? self : p).has(hash)) { console.log(`✗ ${self} → ${u} (Sprungmarke fehlt)`); errors++; }
  }
}
console.log(`${checked} interne Verweise in ${files.length} Seiten geprüft, ${errors} Fehler.`);
process.exit(errors ? 1 : 0);
