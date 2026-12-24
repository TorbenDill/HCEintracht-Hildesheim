import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import { getPlayers, getPlayerSlug } from "@/lib/player-service";
import { getPlayerPhoto } from "@/lib/player-images";
import { pageMetadata } from "@/lib/seo";
import { safeExternalUrl } from "@/lib/security";

// Listen und Kacheln zeigen Fotos ohne Bildunterschrift. Diese Seite nennt
// Urheber und Lizenz für alle an einem Ort; sie entsteht aus denselben Daten.
export const metadata = pageMetadata({
  title: "Bildnachweise",
  description: "Urheber, Lizenz und Quelle aller Spielerfotos auf nfldraft-scouting.de.",
  path: "/bildnachweise",
  robots: { index: false, follow: true },
});

/** Lizenztext zu „CC BY-SA 4.0“ und Verwandten; ohne Treffer kein Link. */
function lizenzUrl(license: string): string | null {
  if (license === "CC0") return "https://creativecommons.org/publicdomain/zero/1.0/";
  const m = license.match(/^CC (BY(?:-SA)?) (\d\.\d)$/);
  return m ? `https://creativecommons.org/licenses/${m[1].toLowerCase()}/${m[2]}/` : null;
}

export default function BildnachweisePage() {
  const fotos = getPlayers()
    .flatMap((p) => {
      const foto = getPlayerPhoto(p.name);
      return foto ? [{ name: p.name, foto }] : [];
    })
    .sort((a, b) => a.name.localeCompare(b.name, "de"));

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-3xl px-6 py-10">
        <Breadcrumbs className="mb-6" items={[{ name: "Draft Board", href: "/" }, { name: "Bildnachweise" }]} />
        <h1 className="mb-4 text-3xl font-black uppercase tracking-tight text-foreground lg:text-4xl">Bildnachweise</h1>
        <p className="mb-8 text-sm leading-relaxed text-foreground/85">
          {fotos.length} Profile zeigen ein frei lizenziertes Foto. Die Bilder sind verkleinert und je nach Ansicht
          zugeschnitten. Alle übrigen Spieler erscheinen mit einer selbst erzeugten Trikot-Karte.
        </p>
        <ul className="divide-y divide-border rounded-2xl border border-border bg-surface">
          {fotos.map(({ name, foto }) => {
            const lizenz = lizenzUrl(foto.license);
            return (
              <li key={name} className="px-5 py-3 text-sm">
                <Link href={`/player/${getPlayerSlug(name)}`} className="inline-block py-1 font-bold text-foreground hover:text-primary">
                  {name}
                </Link>
                <span className="block break-words text-xs text-muted">
                  Foto: {foto.artist} ·{" "}
                  {lizenz ? (
                    <a href={lizenz} target="_blank" rel="noopener noreferrer license" className="text-primary underline">
                      {foto.license}
                    </a>
                  ) : (
                    foto.license
                  )}{" "}
                  ·{" "}
                  <a href={safeExternalUrl(foto.sourceUrl)} target="_blank" rel="noopener noreferrer" className="text-primary underline">
                    Quelle
                  </a>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
