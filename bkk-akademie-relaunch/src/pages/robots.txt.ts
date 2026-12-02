import type { APIRoute } from 'astro';
/** robots.txt – Testumgebung: alles gesperrt. Produktion: offen, mit Sitemap. */
export const GET: APIRoute = () => {
  const prod = (import.meta.env.PUBLIC_SITE_ENV ?? 'test') === 'production';
  const body = prod
    ? 'User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /admin/\nDisallow: /suche\nDisallow: /bildung/seminarfinder/buchung\n\nSitemap: https://www.bkk-akademie.de/sitemap.xml\n'
    : 'User-agent: *\nDisallow: /\n# Testumgebung – nicht indexieren. Zusätzlich: Passwortschutz und X-Robots-Tag: noindex.\n';
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
};
