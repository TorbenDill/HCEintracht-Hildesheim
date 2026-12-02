/**
 * Zugriffsschutz der Kunden-Testumgebung (serverseitig, Edge).
 * - Schützt ALLE Routen inkl. Assets, Downloads, Suchindex, CMS und API
 * - Passwort ausschließlich als Umgebungsvariable SITE_PASSWORD (nie im Code/HTML/JS)
 * - Sitzung: HttpOnly-, Secure-, SameSite=Lax-Cookie mit HMAC-Signatur (8 h)
 * - Schutz gegen automatisierte Versuche: Verzögerung + Sperre je IP über Netlify Blobs
 * - Login-Seite im Corporate Design, noindex, eigene Sicherheitsheader
 * Fail-closed: Fehlt die Konfiguration, wird der Zugang verweigert.
 */
import type { Config, Context } from '@netlify/edge-functions';
import { getStore } from '@netlify/blobs';
import { COOKIE, MAX_AGE, readCookie, sign, timingSafeEqual, verify } from '../shared/session.ts';

const MAX_FAILS = 10;           // Fehlversuche je Fenster
const WINDOW_MS = 15 * 60_000;  // 15 Minuten

const SEC_HEADERS: Record<string, string> = {
  'content-type': 'text/html; charset=utf-8',
  'cache-control': 'no-store',
  'x-robots-tag': 'noindex, nofollow, noarchive',
  'x-frame-options': 'DENY',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  'strict-transport-security': 'max-age=31536000',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'content-security-policy': "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; font-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
};

function safeNext(raw: string | null): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/_gate')) return '/';
  return raw.slice(0, 500);
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function page(opts: { next: string; message?: string; kind?: 'error' | 'info'; status?: number; locked?: boolean }) {
  const { next, message, kind = 'error', status = 200, locked = false } = opts;
  const html = `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow,noarchive"><title>Projektvorschau – BKK Akademie</title>
<link rel="icon" href="/_gate/favicon.svg">
<style>
@font-face{font-family:'Source Sans 3';src:url(/_gate/source-sans.woff2) format('woff2');font-weight:200 900;font-display:swap}
*{box-sizing:border-box}html,body{margin:0;height:100%}
body{font:17px/1.55 'Source Sans 3',Arial,sans-serif;color:#141414;background:#fff;display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);min-height:100vh}
.media{position:relative;background:#f4f4f2 url(/_gate/haus.webp) 35% 100%/cover no-repeat;clip-path:polygon(0 0,100% 0,88% 100%,0 100%)}
.band{position:absolute;right:6%;top:0;width:30%;height:34%;background:#ffcc00;clip-path:polygon(0 62%,62% 0,62% 38%,0 100%)}
main{display:grid;align-content:center;padding:clamp(1.5rem,5vw,5rem);gap:1.5rem;max-width:34rem}
.logo{justify-self:end;background:#fff;padding:14px}.logo img{width:168px;height:auto;display:block}
.kicker{color:#666;font-weight:600;font-size:.9rem;display:flex;gap:.6rem;align-items:center;margin:0}
.kicker:before{content:'';width:1.3rem;height:.9rem;background:#ffcc00;clip-path:polygon(0 45%,46% 0,46% 55%,54% 45%,100% 0,100% 55%,54% 100%,54% 45%,46% 55%,0 100%)}
h1{font-weight:400;font-size:clamp(2rem,1.4rem + 2vw,2.9rem);line-height:1.1;margin:0}
p{margin:0}.lead{color:#333}
form{display:grid;gap:.6rem;border-top:3px solid #ffcc00;padding-top:1.5rem}
label{font-weight:600}
input{font:inherit;min-height:3.1rem;padding:.6rem .8rem;border:2px solid #141414;border-radius:2px;width:100%}
button{font:inherit;font-weight:600;min-height:3.1rem;border:0;border-radius:2px;background:#ffcc00;color:#000;cursor:pointer;margin-top:.5rem}
button:hover{background:#e6b800}
:focus-visible{outline:3px solid #000;outline-offset:3px;box-shadow:0 0 0 7px #ffcc00}
.msg{padding:.75rem 1rem;border-left:6px solid ${kind === 'error' ? '#d70514' : '#004baa'};background:${kind === 'error' ? '#fdecec' : '#eef3fa'};font-weight:600}
.small{font-size:.875rem;color:#666}
@media (max-width:52rem){body{grid-template-columns:1fr}.media{min-height:30vh;clip-path:polygon(0 0,100% 0,100% 82%,0 100%)}main{max-width:none}}
</style></head>
<body>
<div class="media" role="img" aria-label="Das Gebäude der BKK Akademie in Rotenburg an der Fulda"><span class="band"></span></div>
<main>
  <div class="logo"><img src="/_gate/logo.webp" alt="BKK Akademie" width="168" height="87"></div>
  <p class="kicker">Exklusive Projektvorschau</p>
  <h1>Relaunch der Website der BKK Akademie</h1>
  <p class="lead">Diese Vorschau ist vertraulich und nur für die Abstimmung mit der BKK Akademie GmbH bestimmt. Bitte geben Sie das Ihnen mitgeteilte Passwort ein.</p>
  ${message ? `<p class="msg" role="alert">${esc(message)}</p>` : ''}
  <form method="post" action="/_gate/login" autocomplete="off">
    <input type="hidden" name="next" value="${esc(next)}">
    <label for="pw">Passwort</label>
    <input id="pw" name="password" type="password" required autocomplete="current-password" ${locked ? 'disabled' : 'autofocus'} aria-describedby="hint">
    <button type="submit" ${locked ? 'disabled' : ''}>Vorschau öffnen</button>
    <p id="hint" class="small">Nach der Anmeldung bleiben Sie 8 Stunden angemeldet. Die Vorschau wird nicht von Suchmaschinen erfasst.</p>
  </form>
</main>
</body></html>`;
  return new Response(html, { status, headers: SEC_HEADERS });
}

async function failures(ip: string) {
  try {
    const store = getStore({ name: 'gate-attempts', consistency: 'strong' });
    const k = `ip-${ip.replace(/[^0-9a-f:.]/gi, '_')}`;
    const rec = ((await store.get(k, { type: 'json' })) as { n: number; since: number } | null) ?? { n: 0, since: Date.now() };
    const fresh = Date.now() - rec.since > WINDOW_MS ? { n: 0, since: Date.now() } : rec;
    return {
      count: fresh.n,
      add: async () => { await store.setJSON(k, { n: fresh.n + 1, since: fresh.since }); },
      reset: async () => { await store.delete(k); },
    };
  } catch {
    // Blobs nicht verfügbar: Schutz durch Verzögerung bleibt aktiv
    return { count: 0, add: async () => {}, reset: async () => {} };
  }
}

export default async (req: Request, context: Context) => {
  const url = new URL(req.url);
  const password = Netlify.env.get('SITE_PASSWORD');
  const secret = Netlify.env.get('SESSION_SECRET');
  if (!password || !secret) return new Response('Zugang derzeit nicht konfiguriert.', { status: 503, headers: SEC_HEADERS });

  // Abmelden
  if (url.pathname === '/_gate/logout') {
    return new Response(null, { status: 303, headers: { location: '/_gate?abgemeldet=1', 'set-cookie': `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`, 'cache-control': 'no-store' } });
  }

  // Login-Versuch
  if (url.pathname === '/_gate/login' && req.method === 'POST') {
    const fd = await req.formData().catch(() => null);
    const next = safeNext(String(fd?.get('next') ?? '/'));
    const f = await failures(context.ip);
    if (f.count >= MAX_FAILS) return page({ next, status: 429, locked: true, message: 'Zu viele Fehlversuche. Bitte versuchen Sie es in 15 Minuten erneut.' });
    const given = String(fd?.get('password') ?? '');
    if (!timingSafeEqual(given, password)) {
      await f.add();
      await new Promise((r) => setTimeout(r, 400 + f.count * 250)); // Bremse
      return page({ next, status: 401, message: 'Das Passwort ist nicht korrekt. Bitte prüfen Sie die Eingabe.' });
    }
    await f.reset();
    const token = await sign(secret);
    return new Response(null, { status: 303, headers: { location: next, 'set-cookie': `${COOKIE}=${encodeURIComponent(token)}; Path=/; Max-Age=${MAX_AGE}; HttpOnly; Secure; SameSite=Lax`, 'cache-control': 'no-store' } });
  }

  const verdict = await verify(secret, readCookie(req.headers.get('cookie'), COOKIE));
  if (url.pathname === '/_gate') {
    if (verdict === 'valid') return Response.redirect(new URL(safeNext(url.searchParams.get('next')), url), 303);
    return page({ next: safeNext(url.searchParams.get('next')), kind: 'info', message: url.searchParams.has('abgemeldet') ? 'Sie wurden abgemeldet.' : undefined });
  }
  if (verdict === 'valid') return; // weiter zur Seite / zum Asset / zur Function

  // Nicht angemeldet
  const accept = req.headers.get('accept') ?? '';
  if (url.pathname.startsWith('/api/') || !accept.includes('text/html')) {
    return new Response(JSON.stringify({ ok: false, message: 'Nicht angemeldet.' }), { status: 401, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
  }
  return page({
    next: safeNext(url.pathname + url.search), status: 401,
    kind: verdict === 'expired' ? 'info' : 'error',
    message: verdict === 'expired' ? 'Ihre Sitzung ist abgelaufen. Bitte melden Sie sich erneut an.' : undefined,
  });
};

export const config: Config = {
  path: '/*',
  excludedPath: ['/_gate/logo.webp', '/_gate/haus.webp', '/_gate/favicon.svg', '/_gate/source-sans.woff2', '/robots.txt'],
  onError: 'fail',
};
