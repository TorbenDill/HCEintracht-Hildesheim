/**
 * Formular-Engine für alle Prozesse (Buchung, Tagungsanfrage, Kontakt, Newsletter).
 * - Mehrschrittig über <fieldset data-step>, Fortschrittsanzeige
 * - Validierung clientseitig (Constraint API) UND serverseitig (Netlify Function)
 * - Zugängliche Fehler: Fehlerzusammenfassung, aria-invalid, aria-describedby, Fokus
 * - Zusammenfassung vor dem Absenden, Lade-, Fehler- und Bestätigungszustand
 * - Entwurf bleibt bei Seitenwechsel innerhalb der Sitzung erhalten (sessionStorage)
 */
type Kind = 'booking' | 'conference' | 'contact' | 'newsletter';
interface ServerResult { ok: boolean; reference?: string; errors?: Record<string, string>; message?: string; receivedAt?: string; sandbox?: boolean }

const MESSAGES: Record<string, (el: HTMLInputElement) => string> = {
  valueMissing: (el) => (el.type === 'checkbox' ? 'Bitte bestätigen Sie dieses Feld.' : el.tagName === 'SELECT' ? 'Bitte wählen Sie eine Option.' : 'Bitte füllen Sie dieses Feld aus.'),
  typeMismatch: (el) => (el.type === 'email' ? 'Bitte geben Sie eine gültige E-Mail-Adresse ein, z. B. name@krankenkasse.de.' : 'Das Format ist ungültig.'),
  patternMismatch: (el) => el.dataset['patternMsg'] ?? 'Das Format ist ungültig.',
  tooShort: (el) => `Bitte mindestens ${el.minLength} Zeichen eingeben.`,
  rangeUnderflow: (el) => `Der Wert muss mindestens ${el.min} sein.`,
  rangeOverflow: (el) => `Der Wert darf höchstens ${el.max} sein.`,
  badInput: () => 'Bitte geben Sie eine gültige Zahl ein.',
};

function labelFor(el: Element): string {
  const id = el.id;
  const l = id ? document.querySelector(`label[for="${id}"]`) : el.closest('label');
  const fsLegend = el.closest('fieldset:not([data-step])')?.querySelector('legend');
  return (l?.textContent ?? fsLegend?.textContent ?? (el as HTMLInputElement).name).replace(/\*|\(Pflicht\w*\)/g, '').trim();
}

function setError(el: HTMLElement, msg: string) {
  const field = el.closest<HTMLElement>('.field, .check-field, fieldset.choice-group') ?? el.parentElement!;
  field.setAttribute('data-invalid', '');
  el.setAttribute('aria-invalid', 'true');
  let err = field.querySelector<HTMLElement>(':scope > .error-text');
  if (!err) {
    err = document.createElement('p');
    err.className = 'error-text';
    err.id = `${(el as HTMLInputElement).name || el.id}-error`;
    field.append(err);
  }
  err.textContent = msg;
  const ids = new Set((el.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean));
  ids.add(err.id);
  el.setAttribute('aria-describedby', [...ids].join(' '));
}
function clearError(el: HTMLElement) {
  const field = el.closest<HTMLElement>('.field, .check-field, fieldset.choice-group') ?? el.parentElement!;
  field.removeAttribute('data-invalid');
  el.removeAttribute('aria-invalid');
  field.querySelector(':scope > .error-text')?.remove();
}

export function initForm(form: HTMLFormElement) {
  const kind = form.dataset['form'] as Kind;
  const steps = [...form.querySelectorAll<HTMLFieldSetElement>('[data-step]')];
  const progress = form.querySelector<HTMLOListElement>('[data-progress]');
  const summaryEl = form.querySelector<HTMLElement>('[data-summary]');
  const errorBox = form.querySelector<HTMLElement>('[data-error-summary]')!;
  const status = form.querySelector<HTMLElement>('[data-form-status]')!;
  const success = document.querySelector<HTMLElement>(`[data-success="${form.id}"]`)!;
  const draftKey = `draft-${form.id}`;
  const started = Date.now();
  let current = 0;
  let startedTracked = false;

  // Entwurf wiederherstellen (nur Sitzung, nur dieses Gerät)
  try {
    const d = JSON.parse(sessionStorage.getItem(draftKey) ?? 'null') as Record<string, string | string[]> | null;
    if (d) for (const [k, v] of Object.entries(d)) {
      const els = form.querySelectorAll<HTMLInputElement>(`[name="${k}"]`);
      els.forEach((el) => {
        if (el.type === 'checkbox' || el.type === 'radio') el.checked = Array.isArray(v) ? v.includes(el.value) : v === el.value;
        else if (el.type !== 'hidden' && el.name !== 'website') el.value = String(v);
      });
    }
  } catch { /* ignore */ }

  const fields = (scope: ParentNode) => [...scope.querySelectorAll<HTMLInputElement>('input, select, textarea')].filter((e) => e.name && e.name !== 'website' && !e.disabled && e.type !== 'hidden');

  function validate(scope: ParentNode): HTMLElement[] {
    const bad: HTMLElement[] = [];
    for (const el of fields(scope)) {
      clearError(el);
      if (el.type === 'radio') {
        const group = form.querySelectorAll<HTMLInputElement>(`[name="${el.name}"]`);
        if (el !== group[0]) continue;
        if (el.required && ![...group].some((r) => r.checked)) { setError(el, 'Bitte wählen Sie eine Option.'); bad.push(el); }
        continue;
      }
      const custom = el.dataset['after'] ? (() => {
        const other = form.querySelector<HTMLInputElement>(`[name="${el.dataset['after']}"]`);
        return other?.value && el.value && el.value < other.value ? (el.dataset['afterMsg'] ?? 'Das Datum muss nach dem Beginn liegen.') : '';
      })() : '';
      if (!el.checkValidity() || custom) {
        const key = Object.keys(MESSAGES).find((k) => el.validity[k as keyof ValidityState]);
        setError(el, custom || (key ? MESSAGES[key]!(el) : 'Bitte prüfen Sie Ihre Eingabe.'));
        bad.push(el);
      }
    }
    return bad;
  }

  function showErrors(bad: HTMLElement[]) {
    if (!bad.length) { errorBox.hidden = true; return; }
    errorBox.hidden = false;
    errorBox.innerHTML = `<h2 class="h3" tabindex="-1">Bitte prüfen Sie ${bad.length === 1 ? 'eine Angabe' : `${bad.length} Angaben`}</h2><ul>${bad.map((b) => `<li><a href="#${b.id}">${labelFor(b)}: ${form.querySelector(`#${CSS.escape(b.getAttribute('aria-describedby')?.split(' ').pop() ?? '')}`)?.textContent ?? ''}</a></li>`).join('')}</ul>`;
    errorBox.querySelector<HTMLElement>('h2')!.focus();
  }
  errorBox?.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest('a');
    if (!a) return;
    e.preventDefault();
    document.querySelector<HTMLElement>(a.getAttribute('href')!)?.focus();
  });

  function values(): Record<string, string | string[]> {
    const out: Record<string, string | string[]> = {};
    const fd = new FormData(form);
    for (const k of new Set(fd.keys())) {
      const all = fd.getAll(k).map(String);
      out[k] = form.querySelector<HTMLInputElement>(`[name="${k}"][type=checkbox]`) && form.querySelectorAll(`[name="${k}"]`).length > 1 ? all : all[0] ?? '';
    }
    return out;
  }

  function buildSummary() {
    if (!summaryEl) return;
    const rows: string[] = [];
    for (const step of steps.slice(0, -1)) {
      const title = step.querySelector('legend')?.textContent ?? '';
      const items: string[] = [];
      const seen = new Set<string>();
      for (const el of fields(step)) {
        if (seen.has(el.name)) continue;
        seen.add(el.name);
        let v = '';
        if (el.type === 'checkbox' || el.type === 'radio') {
          const checked = [...form.querySelectorAll<HTMLInputElement>(`[name="${el.name}"]:checked`)];
          v = checked.map((c) => c.closest('label')?.textContent?.trim() ?? c.value).join(', ');
          if (el.type === 'checkbox' && form.querySelectorAll(`[name="${el.name}"]`).length === 1) v = el.checked ? 'Ja' : 'Nein';
        } else if (el.tagName === 'SELECT') v = (el as unknown as HTMLSelectElement).selectedOptions[0]?.textContent ?? '';
        else v = el.value;
        if (!v || el.dataset['nosummary'] !== undefined) continue;
        const lbl = el.type === 'radio' || (el.type === 'checkbox' && form.querySelectorAll(`[name="${el.name}"]`).length > 1) ? el.closest('fieldset')?.querySelector('legend')?.textContent ?? el.name : labelFor(el);
        items.push(`<div><dt>${esc(lbl)}</dt><dd>${esc(v)}</dd></div>`);
      }
      if (items.length) rows.push(`<section><h3 class="h4">${esc(title)} <button type="button" class="linklike-dark" data-goto="${steps.indexOf(step)}">ändern<span class="visually-hidden"> – ${esc(title)}</span></button></h3><dl class="summary-list">${items.join('')}</dl></section>`);
    }
    summaryEl.innerHTML = rows.join('');
  }

  function go(i: number, focus = true) {
    current = Math.max(0, Math.min(steps.length - 1, i));
    steps.forEach((s, n) => (s.hidden = n !== current));
    if (progress) [...progress.children].forEach((li, n) => {
      li.toggleAttribute('data-done', n < current);
      if (n === current) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    if (current === steps.length - 1) buildSummary();
    form.querySelector<HTMLElement>('[data-step-status]')!.textContent = steps.length > 1 ? `Schritt ${current + 1} von ${steps.length}: ${steps[current]!.querySelector('legend')?.textContent ?? ''}` : '';
    if (focus) { const lg = steps[current]!.querySelector<HTMLElement>('legend'); lg?.setAttribute('tabindex', '-1'); lg?.focus(); }
    errorBox.hidden = true;
  }

  form.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    if (t.closest('[data-next]')) {
      e.preventDefault();
      const bad = validate(steps[current]!);
      if (bad.length) { showErrors(bad); return; }
      go(current + 1);
      if (!startedTracked && kind === 'conference') { startedTracked = true; window.bkkTrack?.('conference_inquiry_start'); }
    }
    if (t.closest('[data-back]')) { e.preventDefault(); go(current - 1); }
    const g = t.closest<HTMLElement>('[data-goto]');
    if (g) { e.preventDefault(); go(Number(g.dataset['goto'])); }
  });

  form.addEventListener('input', (e) => {
    const el = e.target as HTMLInputElement;
    if (el.hasAttribute('aria-invalid') && el.checkValidity()) clearError(el);
    try { const v = values(); delete v['website']; sessionStorage.setItem(draftKey, JSON.stringify(v)); } catch { /* ignore */ }
  });
  form.addEventListener('focusout', (e) => {
    const el = e.target as HTMLInputElement;
    if (el.name && el.value && !el.checkValidity()) validate(el.closest('.field') ?? el.parentElement!);
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const bad = validate(form);
    if (bad.length) {
      const stepIdx = steps.findIndex((s) => s.contains(bad[0]!));
      if (stepIdx >= 0 && stepIdx !== current) go(stepIdx, false);
      showErrors(bad.filter((b) => steps[current]!.contains(b) || !steps.length));
      return;
    }
    const btn = form.querySelector<HTMLButtonElement>('[type=submit]')!;
    const label = btn.innerHTML;
    btn.disabled = true; btn.setAttribute('aria-busy', 'true'); btn.innerHTML = '<span class="spinner" aria-hidden="true"></span> Wird gesendet …';
    status.textContent = 'Ihre Angaben werden übermittelt …';
    const body = { ...values(), _elapsed: Date.now() - started, _page: location.pathname };
    let res: ServerResult | null = null;
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 15000);
      const r = await fetch(`/api/sandbox/${kind}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: ctrl.signal, credentials: 'same-origin' });
      clearTimeout(timer);
      if (r.status === 401) { status.innerHTML = 'Ihre Sitzung ist abgelaufen. Bitte <a href="/_gate?next=' + encodeURIComponent(location.pathname + location.search) + '">melden Sie sich erneut an</a> – Ihre Eingaben bleiben in diesem Tab erhalten.'; throw new Error('session'); }
      res = (await r.json()) as ServerResult;
      if (r.status === 429) res.message = 'Zu viele Anfragen in kurzer Zeit. Bitte warten Sie eine Minute und versuchen Sie es erneut.';
    } catch (err) {
      if ((err as Error).message !== 'session') status.innerHTML = '<strong>Die Übermittlung ist fehlgeschlagen.</strong> Bitte prüfen Sie Ihre Internetverbindung und versuchen Sie es erneut. Ihre Eingaben bleiben erhalten.';
      btn.disabled = false; btn.removeAttribute('aria-busy'); btn.innerHTML = label;
      status.setAttribute('data-error', '');
      return;
    }
    btn.disabled = false; btn.removeAttribute('aria-busy'); btn.innerHTML = label;
    if (!res.ok) {
      status.setAttribute('data-error', '');
      if (res.errors) {
        const els: HTMLElement[] = [];
        for (const [name, msg] of Object.entries(res.errors)) {
          const el = form.querySelector<HTMLElement>(`[name="${name}"]`);
          if (el) { setError(el, msg); els.push(el); }
        }
        const idx = steps.findIndex((s) => els[0] && s.contains(els[0]));
        if (idx >= 0) go(idx, false);
        showErrors(els);
      }
      status.textContent = res.message ?? 'Bitte prüfen Sie Ihre Angaben.';
      return;
    }
    try { sessionStorage.removeItem(draftKey); } catch { /* ignore */ }
    status.textContent = '';
    form.hidden = true;
    success.hidden = false;
    success.querySelectorAll('[data-ref]').forEach((el) => (el.textContent = res!.reference ?? ''));
    success.querySelectorAll('[data-received]').forEach((el) => (el.textContent = new Date(res!.receivedAt ?? Date.now()).toLocaleString('de-DE')));
    success.querySelectorAll<HTMLElement>('[data-echo]').forEach((el) => { const v = body[el.dataset['echo'] as keyof typeof body]; el.textContent = Array.isArray(v) ? v.join(', ') : String(v ?? ''); });
    const h = success.querySelector<HTMLElement>('h2'); h?.setAttribute('tabindex', '-1'); h?.focus();
    window.scrollTo({ top: success.getBoundingClientRect().top + scrollY - 120 });
    const ev: Record<Kind, string> = { booking: 'seminar_booking_complete', conference: 'conference_inquiry_submit', contact: 'contact_form_submit', newsletter: 'newsletter_signup' };
    window.bkkTrack?.(ev[kind], { sandbox: true, form: kind, seminar_id: (body as Record<string, unknown>)['seminar'] as string | undefined });
  });

  if (steps.length) go(0, false);
  form.querySelector<HTMLInputElement>('[name=_ts]')?.setAttribute('value', String(started));
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

document.querySelectorAll<HTMLFormElement>('form[data-form]').forEach(initForm);
