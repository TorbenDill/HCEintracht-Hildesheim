/** Hauptnavigation (Disclosure-Muster), mobiles Menü und Suchdialog-Öffner. */
const items = [...document.querySelectorAll<HTMLElement>('[data-nav-item]')];

function closeAll(except?: HTMLElement) {
  for (const it of items) {
    if (it === except) continue;
    it.classList.remove('open');
    it.querySelector('.nav-trigger')?.setAttribute('aria-expanded', 'false');
  }
}

for (const it of items) {
  const btn = it.querySelector<HTMLButtonElement>('.nav-trigger')!;
  btn.addEventListener('click', () => {
    const open = !it.classList.contains('open');
    closeAll(it);
    it.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
  });
  it.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && it.classList.contains('open')) { closeAll(); btn.focus(); }
  });
  it.addEventListener('focusout', (e) => {
    if (!it.contains(e.relatedTarget as Node)) { it.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
  });
}
document.addEventListener('click', (e) => { if (!(e.target as HTMLElement).closest('[data-nav-item]')) closeAll(); });

// Mobiles Menü
const dlg = document.getElementById('mobile-nav') as HTMLDialogElement | null;
const openBtn = document.querySelector<HTMLButtonElement>('[data-menu-open]');
openBtn?.addEventListener('click', () => { dlg?.showModal(); openBtn.setAttribute('aria-expanded', 'true'); });
dlg?.querySelector('[data-menu-close]')?.addEventListener('click', () => dlg.close());
dlg?.addEventListener('close', () => openBtn?.setAttribute('aria-expanded', 'false'));
dlg?.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
