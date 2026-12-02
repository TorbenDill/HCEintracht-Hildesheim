import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
/** Automatisierte WCAG-2.2-AA-Prüfung (axe-core) – ergänzt manuelle Prüfungen, ersetzt sie nicht. */
const pages = ['/', '/bildung', '/bildung/seminarfinder', '/bildung/seminarfinder/krankengeld-teil-1', '/bildung/seminarfinder/buchung?seminar=krankengeld-teil-1', '/bildung/themen/geldleistungen', '/bildung/fortbildung', '/bildung/ausbildung', '/bildung/online-seminare', '/bildung/online-schulungen', '/bildung/personalentwicklung', '/bildungszentrum', '/bildungszentrum/zimmer', '/bildungszentrum/gastronomie/restaurant', '/bildungszentrum/speiseplan', '/bildungszentrum/tagungen', '/bildungszentrum/tagungen/tagungsraeume', '/bildungszentrum/tagungen/tagungsraeume/3001-rotenburg-1', '/bildungszentrum/tagungen/anfrage', '/gaeste', '/akademie/gaeste-abc', '/akademie', '/akademie/ueber-uns/team', '/akademie/karriere', '/service/downloads', '/service/hilfefaq', '/portale', '/kontakt', '/suche?q=krankengeld', '/agb', '/datenschutz', '/barrierefreiheit'];
const local = !(process.env['BASE_URL'] ?? '').includes('netlify.app');
test.skip(!local, 'axe läuft gegen den lokalen Produktions-Testbuild (BASE_URL=http://localhost:5055)');
for (const p of pages) {
  test(`WCAG 2.2 AA: ${p}`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('bkk-consent', JSON.stringify({ v: 1, media: false, stats: false, ts: 'test' })));
    await page.goto(p);
    await page.waitForTimeout(400);
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
    const v = r.violations.map((x) => `${x.id} (${x.impact}): ${x.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(', ')}`);
    expect(v, v.join('\n')).toEqual([]);
  });
}
