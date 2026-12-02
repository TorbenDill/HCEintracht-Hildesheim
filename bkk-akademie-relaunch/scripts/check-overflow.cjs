/** Prüft jede Seite der Sitemap auf horizontales Scrollen bei schmalen Viewports (lokale Vorschau). */
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const base = process.argv[2] ?? 'http://localhost:4321';
  const widths = (process.argv[3] ?? '320').split(',').map(Number);
  const urls = [...fs.readFileSync(__dirname + '/../dist/sitemap.xml', 'utf8').matchAll(/<loc>https:\/\/www\.bkk-akademie\.de([^<]*)<\/loc>/g)].map((m) => m[1] || '/');
  const b = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
  let bad = 0;
  for (const w of widths) {
    const p = await b.newPage({ viewport: { width: w, height: 800 } });
    for (const u of urls) {
      await p.goto(base + u, { waitUntil: 'domcontentloaded' });
      const sw = await p.evaluate(() => document.documentElement.scrollWidth);
      if (sw > w + 1) { bad++; console.log(`✗ ${w}px ${u} scrollWidth=${sw}`); }
    }
    await p.close();
  }
  console.log(`${urls.length} Seiten × ${widths.length} Breiten geprüft, ${bad} mit Überlauf.`);
  await b.close();
  process.exit(bad ? 1 : 0);
})();
