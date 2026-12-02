# BKK Akademie – Website-Relaunch

Neue Website der BKK Akademie GmbH (Rotenburg an der Fulda). Astro 7 · TypeScript · statisch generiert · Netlify.

- **Testumgebung:** https://bkk-akademie-relaunch.netlify.app (passwortgeschützt)
- **Projektdokumentation:** `docs/` bzw. in der Testumgebung unter `/projekt`

## Entwicklung

```bash
npm ci
npm run dev          # lokale Entwicklung
npm run build        # Build + Suchindex, Sitemap, Weiterleitungen, CSP-Prüfung
PUBLIC_SITE_ENV=production npm run build   # indexierbarer Produktions-Build
```

## Qualitätssicherung

```bash
npm run typecheck    # Astro + Serverless-Code
npm run test:links   # interne Links und Sprungmarken
npm run test:reflow  # horizontales Scrollen, alle Seiten (lokale Vorschau auf :4321)
BASE_URL=http://localhost:5055 npm run test:a11y     # axe-core gegen Produktions-Build
PREVIEW_PASSWORD=… npm run test:e2e                  # Nutzerszenarien gegen die Testumgebung
```

## Umgebungsvariablen (Netlify, ohne Werte)

`SITE_PASSWORD`, `SESSION_SECRET` (Secrets), `PUBLIC_SITE_ENV`, optional `PUBLIC_GA4_ID`.

## Redaktion

Decap CMS unter `/admin` (Testumgebung: Demo ohne Speicherung). Seminardaten kommen aus der Seminarverwaltung und werden nicht im CMS gepflegt.
