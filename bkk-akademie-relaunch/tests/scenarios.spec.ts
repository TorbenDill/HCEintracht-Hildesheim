import { test, expect } from '@playwright/test';
import { login, PASSWORD } from './helpers';

test.skip(!(process.env['BASE_URL'] ?? 'netlify.app').includes('netlify.app'), 'Prozess-Tests laufen gegen die Netlify-Testumgebung');

test.describe('Szenario 8 – Zugriffsschutz', () => {
  for (const path of ['/', '/bildung/seminarfinder', '/search-index.json', '/downloads/AGB_BKKAkademie_20241217.pdf', '/admin/']) {
    test(`ohne Anmeldung gesperrt: ${path}`, async ({ request }) => {
      const r = await request.get(path, { headers: { accept: 'text/html' }, maxRedirects: 0 });
      expect(r.status()).toBe(401);
      const body = await r.text();
      expect(body).not.toContain('Seminarfinder</h1>');
      expect(r.headers()['x-robots-tag']).toContain('noindex');
    });
  }
  test('API ohne Anmeldung gesperrt', async ({ request }) => {
    const r = await request.post('/api/sandbox/contact', { data: {} });
    expect(r.status()).toBe(401);
  });
  test('falsches Passwort wird abgewiesen, Passwort nicht im HTML', async ({ page }) => {
    await page.goto('/_gate');
    expect(await page.content()).not.toContain(`value="${PASSWORD}"`);
    await page.getByLabel('Passwort').fill('falsch');
    await page.getByRole('button', { name: 'Vorschau öffnen' }).click();
    await expect(page.getByRole('alert')).toContainText('nicht korrekt');
  });
  test('Abmelden beendet die Sitzung', async ({ page, request }) => {
    await login(page);
    await page.goto('/_gate/logout');
    await expect(page.getByText('Sie wurden abgemeldet')).toBeVisible();
    const r = await page.request.get('/', { headers: { accept: 'text/html' } });
    expect(r.status()).toBe(401);
    void request;
  });
});

test('Szenario 1 – Seminarteilnehmer: suchen, filtern, Detail, Testbuchung', async ({ page }) => {
  await login(page, '/');
  await page.getByLabel('Suchbegriff').first().fill('Krankengeld');
  await page.getByRole('button', { name: /Seminare anzeigen/ }).click();
  await expect(page).toHaveURL(/seminarfinder\?q=Krankengeld/);
  await expect(page.locator('[data-count]')).not.toHaveText('140 Seminare');
  if (await page.locator('[data-filters-details]:not([open])').count()) await page.locator('[data-filters-details] summary').click();
  await page.getByLabel('Zeitraum').selectOption('termin');
  const first = page.locator('.row:not([hidden]) .row-title a').first();
  await expect(first).toBeVisible();
  await first.click();
  await page.getByRole('link', { name: /^Anmelden/ }).first().click();
  await expect(page.getByRole('heading', { level: 1 })).not.toHaveText('Seminar anmelden');
  await page.getByRole('button', { name: /Weiter zu Schritt 2/ }).click();
  await page.getByLabel('Vorname').fill('Erika');
  await page.getByLabel('Nachname').fill('Muster');
  await page.getByLabel('E-Mail').fill('erika.muster@example.org');
  await page.getByLabel(/Telefon/).fill('+49 170 1234567');
  await page.getByLabel(/Arbeitgeber/).fill('Test-BKK');
  await page.getByLabel(/Rechnungsanschrift/).fill('Teststraße 1\n12345 Teststadt');
  await page.getByRole('button', { name: /Angaben prüfen/ }).click();
  await expect(page.locator('[data-summary]')).toContainText('Erika');
  await page.waitForTimeout(2600); // Mindestausfüllzeit (Spam-Schutz)
  await page.getByLabel(/Allgemeinen Geschäftsbedingungen/).check();
  await page.getByLabel(/Datenschutzhinweise gelesen/).check();
  await page.getByRole('button', { name: /Testanmeldung absenden/ }).click();
  await expect(page.getByRole('heading', { name: /Testanmeldung ist eingegangen/ })).toBeVisible();
  await expect(page.locator('[data-success] .ref')).toHaveText(/^SBX-B-/);
});

test('Szenario 2 – Personalentwickler: vergleichen per Merkliste, Interesse anmelden', async ({ page }) => {
  await login(page, '/bildung/seminarfinder?thema=fuehrung-und-management');
  const rows = page.locator('.row:not([hidden])');
  await expect(rows.first()).toBeVisible();
  await rows.nth(0).getByRole('button', { name: /Merken/ }).click();
  await rows.nth(1).getByRole('button', { name: /Merken/ }).click();
  await page.goto('/bildung/seminarfinder?merkliste=1');
  await expect(page.locator('[data-count]')).toHaveText('2 Seminare');
  await page.goto('/bildung/seminarfinder/buchung?seminar=konfliktmanagement&termin=interesse');
  await expect(page.getByLabel('Termin')).toHaveValue('interesse');
  await page.getByLabel('Ich melde eine Mitarbeiterin / einen Mitarbeiter an').check();
  await page.getByRole('button', { name: /Weiter zu Schritt 2/ }).click();
  // Fehlerfall: leere Pflichtfelder
  await page.getByRole('button', { name: /Angaben prüfen/ }).click();
  await expect(page.locator('[data-error-summary]')).toBeVisible();
  await expect(page.locator('[data-error-summary]')).toContainText('Vorname');
});

test('Szenario 3 – Tagungsorganisator: Raum finden und Anfrage senden', async ({ page }) => {
  await login(page, '/bildungszentrum/tagungen/tagungsraeume');
  await page.locator('#rf-n').fill('100');
  await page.getByRole('radio', { name: 'Stuhlreihen' }).check();
  await expect(page.locator('[data-rf-count]')).toContainText('für 100 Personen');
  await page.locator('tr[data-room]:not([hidden]) [data-inquire]').first().click();
  await expect(page.locator('#c-pers')).toHaveValue('100');
  await page.getByLabel('Art der Veranstaltung').selectOption({ index: 2 });
  const d = new Date(Date.now() + 60 * 86400000).toISOString().slice(0, 10);
  await page.getByLabel('Beginn').fill(d);
  await page.getByLabel('Ende').fill(d);
  await page.getByRole('button', { name: /Weiter: Leistungen/ }).click();
  await page.getByLabel('Ja, für alle Teilnehmenden').check();
  await page.getByLabel('Einzelzimmer pro Nacht').fill('80');
  await page.getByRole('button', { name: /Weiter: Kontakt/ }).click();
  await page.getByLabel('Organisation').fill('Test-BKK');
  await page.getByLabel('Ansprechperson').fill('Max Muster');
  await page.getByLabel('E-Mail').fill('max@example.org');
  await page.getByLabel('Telefon').fill('0561 123456');
  await page.getByRole('button', { name: /Anfrage prüfen/ }).click();
  await expect(page.locator('[data-summary]')).toContainText('Test-BKK');
  await page.getByLabel(/Ich stimme zu/).check();
  await page.getByRole('button', { name: /Testanfrage senden/ }).click();
  await expect(page.getByRole('heading', { name: /Testanfrage ist eingegangen/ })).toBeVisible();
  await expect(page.getByText(/keine Reservierung/).first()).toBeVisible();
});

test('Szenario 4 – Gast mobil: Anreise, Speiseplan, Gäste-ABC, Ansprechpartner', async ({ page }) => {
  await login(page, '/gaeste');
  await expect(page.getByRole('heading', { name: 'Wichtige Nummern im Haus' })).toBeVisible();
  await expect(page.getByText('3222').first()).toBeVisible();
  await page.goto('/akademie/gaeste-abc');
  await page.getByLabel('Stichwort suchen').fill('WLAN');
  await expect(page.locator('[data-abc-status]')).toContainText('Eintr');
  await page.goto('/bildungszentrum/speiseplan');
  await expect(page.getByRole('heading', { level: 1, name: 'Speiseplan' })).toBeVisible();
  await page.goto('/anreise');
  await expect(page.getByText('142 kostenlose Parkplätze')).toBeVisible();
});

test('Szenario 5 – Bewerber: Stellenangebote und Bewerberdatenschutz', async ({ page }) => {
  await login(page, '/akademie/karriere');
  await page.getByRole('link', { name: 'Zur Seite Stellenangebote' }).click();
  await expect(page.getByText(/keine offenen Stellen/)).toBeVisible();
  await page.goto('/akademie/datenschutzinformationen-fuer-bewerber');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Bewerbende');
});

test('Szenario 6 – Tastatur: Skip-Link, Navigation, Fokus', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Tastaturtest am Desktop');
  await login(page, '/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Zum Inhalt springen' })).toBeFocused();
  await page.keyboard.press('Enter');
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Weiterbildung' });
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Tab');
  await expect(page.locator('#panel-bildung a').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('/');
  await expect(page.locator('#search-dialog')).toBeVisible();
  await page.keyboard.type('Sauna');
  await expect(page.locator('#sd-results .result').first()).toBeVisible();
});

test('Szenario 7 – Redaktion: CMS-Demo lädt mit Inhalten (Sandbox)', async ({ page, isMobile }) => {
  test.skip(isMobile, 'CMS am Desktop');
  await login(page, '/admin/');
  await expect(page.getByText('Redaktions-Demo (Sandbox)')).toBeVisible();
  await page.getByRole('button', { name: 'Login' }).click({ timeout: 20000 });
  await expect(page.getByText('Aktuelles').first()).toBeVisible({ timeout: 20000 });
  await page.getByText('Speiseplan').first().click();
  await expect(page.getByText(/KW 49/).first()).toBeVisible();
  await expect(page.getByText('Speiseplan').first()).toBeVisible();
});

test('Szenario 9 – Datenschutz: Ablehnen, keine Drittanbieter, Entscheidung ändern', async ({ page }) => {
  await page.goto('/_gate?next=/');
  await page.getByLabel('Passwort').fill(PASSWORD);
  await page.getByRole('button', { name: 'Vorschau öffnen' }).click();
  const external: string[] = [];
  page.on('request', (r) => { const h = new URL(r.url()).hostname; if (!h.endsWith('netlify.app')) external.push(h); });
  await expect(page.locator('[data-consent-banner]')).toBeVisible();
  await page.getByRole('button', { name: 'Nur notwendige' }).click();
  await expect(page.locator('[data-consent-banner]')).toBeHidden();
  await page.goto('/service/downloads');
  await page.goto('/aktuelles/detail/die-bkk-akademie-aus-sicht-der-auszubildenden');
  expect(external).toEqual([]);
  expect((await page.context().cookies()).map((c) => c.name)).toEqual(['bkk_preview']);
  await page.getByRole('button', { name: 'Datenschutz-Einstellungen' }).last().click();
  await page.getByLabel(/Externe Medien/).check();
  await page.getByRole('button', { name: 'Auswahl speichern' }).click();
  await expect(page.locator('.video-consent iframe, iframe[src*="livid"]').first()).toBeAttached();
});

test.describe('Szenario 10 – Fehlerfälle', () => {
  test('keine Suchergebnisse mit verständlicher Meldung', async ({ page }) => {
    await login(page, '/bildung/seminarfinder?q=xyzqwv');
    await expect(page.locator('[data-empty]')).toBeVisible();
  });
  test('404-Seite mit Suche', async ({ page }) => {
    await login(page, '/');
    const r = await page.goto('/diese-seite-gibt-es-nicht');
    expect(r?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('gibt es nicht');
  });
  test('alte URLs leiten weiter (301)', async ({ page }) => {
    await login(page, '/');
    const r = await page.request.get('/bildung/webinare/voraussetzungen', { maxRedirects: 0 });
    expect(r.status()).toBe(301);
    const r2 = await page.request.get('/fileadmin/user_upload/downloads/Folder/FB_KGFM.pdf', { maxRedirects: 0 });
    expect(r2.headers()['location']).toContain('/downloads/FB_KGFM.pdf');
  });
  test('nicht erreichbare Schnittstelle: Formular behält Eingaben', async ({ page }) => {
    await login(page, '/kontakt');
    await page.route('**/api/sandbox/**', (r) => r.abort());
    await page.getByLabel('Name').fill('Test');
    await page.getByLabel('E-Mail').fill('test@example.org');
    await page.getByLabel('Worum geht es?').selectOption({ index: 1 });
    await page.getByLabel('Nachricht').fill('Testnachricht');
    await page.getByLabel(/Ich stimme zu/).check();
    await page.getByRole('button', { name: /Nachricht senden/ }).click();
    await expect(page.locator('[data-form-status]')).toContainText('fehlgeschlagen');
    await expect(page.getByLabel('Nachricht')).toHaveValue('Testnachricht');
  });
  test('abgelaufene Sitzung wird erkannt', async ({ page, context }) => {
    await login(page, '/kontakt');
    await context.clearCookies();
    await page.getByLabel('Name').fill('Test');
    await page.getByLabel('E-Mail').fill('test@example.org');
    await page.getByLabel('Worum geht es?').selectOption({ index: 1 });
    await page.getByLabel('Nachricht').fill('Hallo');
    await page.getByLabel(/Ich stimme zu/).check();
    await page.waitForTimeout(2600);
    await page.getByRole('button', { name: /Nachricht senden/ }).click();
    await expect(page.locator('[data-form-status]')).toContainText(/Sitzung|fehlgeschlagen/);
  });
});
