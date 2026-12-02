/** Einwilligungsverwaltung – Zustand in localStorage, Ereignis `consentchange`. */
export interface ConsentState { v: 1; media: boolean; stats: boolean; ts: string }
const KEY = 'bkk-consent';

export function getConsent(): ConsentState | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const c = JSON.parse(raw) as ConsentState;
    return c.v === 1 ? c : null;
  } catch { return null; }
}

function save(media: boolean, stats: boolean) {
  const c: ConsentState = { v: 1, media, stats, ts: new Date().toISOString() };
  try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* privater Modus */ }
  document.dispatchEvent(new CustomEvent<ConsentState>('consentchange', { detail: c }));
  const banner = document.querySelector<HTMLElement>('[data-consent-banner]');
  if (banner) banner.hidden = true;
}

function init() {
  const banner = document.querySelector<HTMLElement>('[data-consent-banner]');
  const dialog = document.getElementById('consent-dialog') as HTMLDialogElement | null;
  const current = getConsent();
  if (banner && !current) banner.hidden = false;

  document.addEventListener('click', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-consent], [data-consent-open]');
    if (!t) return;
    if (t.hasAttribute('data-consent-open')) {
      const c = getConsent();
      if (dialog) {
        (dialog.querySelector('[name=media]') as HTMLInputElement).checked = !!c?.media;
        (dialog.querySelector('[name=stats]') as HTMLInputElement).checked = !!c?.stats;
        dialog.showModal();
      }
      return;
    }
    const action = t.dataset['consent'];
    if (action === 'accept') save(true, true);
    else if (action === 'reject') save(false, false);
    else if (action === 'save' && dialog) {
      save((dialog.querySelector('[name=media]') as HTMLInputElement).checked, (dialog.querySelector('[name=stats]') as HTMLInputElement).checked);
    }
    if (dialog?.open && action) dialog.close();
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
