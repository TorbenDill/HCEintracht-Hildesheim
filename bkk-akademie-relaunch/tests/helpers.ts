import type { Page } from '@playwright/test';
export const PASSWORD = process.env['PREVIEW_PASSWORD'] ?? '';
export async function login(page: Page, next = '/') {
  await page.goto(`/_gate?next=${encodeURIComponent(next)}`);
  await page.getByLabel('Passwort').fill(PASSWORD);
  await page.getByRole('button', { name: 'Vorschau öffnen' }).click();
  await page.waitForURL((u) => !u.pathname.startsWith('/_gate'));
  // Datenschutz-Entscheidung vorab setzen, damit der Hinweis die Tests nicht verdeckt
  await page.evaluate(() => localStorage.setItem('bkk-consent', JSON.stringify({ v: 1, media: false, stats: false, ts: 'test' })));
  await page.reload();
}
