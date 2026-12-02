/**
 * Tracking-Schicht (vorbereitet für GA4/GTM).
 * - Ereignisse nur nach Einwilligung „Statistik“
 * - Allowlist für Parameter: keine personenbezogenen Daten, keine Formularinhalte
 * - Testumgebung: kein Versand an Google; Ereignisse werden lokal protokolliert
 *   (Debug-Ansicht: ?debug=analytics)
 */
import { getConsent } from './consent';

type Params = Record<string, string | number | boolean | undefined>;
const ALLOWED = new Set(['seminar_id', 'seminar_topic', 'filter_name', 'filter_value', 'results', 'room_id', 'step', 'file_name', 'portal', 'link_url', 'search_term_length', 'faq_question', 'video_provider', 'form', 'sandbox', 'page']);
const ENV = document.body.dataset['env'] ?? 'test';
const GA_ID = import.meta.env.PUBLIC_GA4_ID as string | undefined;

declare global { interface Window { dataLayer: unknown[]; bkkTrack: (e: string, p?: Params) => void; gtag?: (...a: unknown[]) => void } }
window.dataLayer = window.dataLayer || [];
const log: { event: string; params: Params; ts: string; sent: boolean }[] = [];
let gaLoaded = false;

function clean(p: Params = {}): Params {
  const out: Params = {};
  for (const [k, v] of Object.entries(p)) if (ALLOWED.has(k) && v !== undefined) out[k] = typeof v === 'string' ? v.slice(0, 100) : v;
  return out;
}

function loadGA() {
  if (gaLoaded || ENV !== 'production' || !GA_ID) return;
  gaLoaded = true;
  const s = document.createElement('script');
  s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  document.head.append(s);
  window.gtag = function gtag() { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', GA_ID, { anonymize_ip: true, allow_google_signals: false, allow_ad_personalization_signals: false });
}

export function track(event: string, params?: Params) {
  const c = getConsent();
  const p = clean({ ...params, page: location.pathname });
  const allowed = !!c?.stats;
  log.push({ event, params: p, ts: new Date().toISOString(), sent: allowed && ENV === 'production' });
  if (!allowed) return;
  if (ENV === 'production' && window.gtag) window.gtag('event', event, p);
  else window.dataLayer.push({ event, ...p, debug_mode: true });
  renderDebug();
}
window.bkkTrack = track;

function renderDebug() {
  if (!new URLSearchParams(location.search).has('debug')) return;
  let el = document.getElementById('analytics-debug');
  if (!el) {
    el = document.createElement('aside');
    el.id = 'analytics-debug';
    el.setAttribute('aria-label', 'Tracking-Debug');
    el.style.cssText = 'position:fixed;right:1rem;bottom:1rem;z-index:80;max-width:24rem;max-height:40vh;overflow:auto;background:#111;color:#eee;font:12px/1.4 ui-monospace,monospace;padding:.75rem;border-top:4px solid #ffcc00';
    document.body.append(el);
  }
  el.textContent = `Tracking-Debug (${ENV}, Statistik: ${getConsent()?.stats ? 'erlaubt' : 'abgelehnt'})\n` + log.slice(-12).map((l) => `${l.ts.slice(11, 19)} ${l.event} ${JSON.stringify(l.params)}`).join('\n');
  el.style.whiteSpace = 'pre-wrap';
}

document.addEventListener('consentchange', (e) => { if ((e as CustomEvent).detail.stats) loadGA(); renderDebug(); });
if (getConsent()?.stats) loadGA();
renderDebug();

// Automatische Ereignisse
document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest<HTMLAnchorElement | HTMLButtonElement>('a, [data-track]');
  if (!a) return;
  const named = a.getAttribute('data-track');
  const href = a instanceof HTMLAnchorElement ? a.href : '';
  if (named) track(named, { portal: a.getAttribute('data-portal') ?? undefined, link_url: href ? new URL(href).hostname : undefined });
  else if (/\.pdf($|\?)/i.test(href)) track('download', { file_name: href.split('/').pop() });
  else if (href.startsWith('tel:')) track('phone_click');
  else if (href.startsWith('mailto:')) track('email_click');
});
document.addEventListener('toggle', (e) => {
  const d = e.target as HTMLDetailsElement;
  if (d.matches?.('.faq details') && d.open) track('faq_interaction', { faq_question: d.querySelector('summary')?.textContent?.trim() });
}, true);
