/** Gemeinsame Sitzungslogik (Edge-Gate + Functions): HMAC-signiertes Cookie. */
export const COOKIE = 'bkk_preview';
export const MAX_AGE = 8 * 60 * 60; // 8 Stunden

const enc = new TextEncoder();
async function key(secret: string) {
  return crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}
const b64 = (buf: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

export async function sign(secret: string, now = Date.now()): Promise<string> {
  const exp = Math.floor(now / 1000) + MAX_AGE;
  const payload = `v1.${exp}.${crypto.randomUUID()}`;
  const sig = await crypto.subtle.sign('HMAC', await key(secret), enc.encode(payload));
  return `${payload}.${b64(sig)}`;
}

export type Verdict = 'valid' | 'expired' | 'invalid' | 'missing';
export async function verify(secret: string, token: string | undefined | null): Promise<Verdict> {
  if (!token) return 'missing';
  const parts = token.split('.');
  if (parts.length !== 4 || parts[0] !== 'v1') return 'invalid';
  const payload = parts.slice(0, 3).join('.');
  const expected = b64(await crypto.subtle.sign('HMAC', await key(secret), enc.encode(payload)));
  if (!timingSafeEqual(expected, parts[3]!)) return 'invalid';
  return Number(parts[1]) * 1000 < Date.now() ? 'expired' : 'valid';
}

/** Vergleich in konstanter Zeit (Schutz vor Timing-Angriffen). */
export function timingSafeEqual(a: string, b: string): boolean {
  const x = enc.encode(a); const y = enc.encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

export function readCookie(header: string | null, name = COOKIE): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(/;\s*/)) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i) === name) return decodeURIComponent(part.slice(i + 1));
  }
  return undefined;
}
