import AvatarView, { type AvatarData, type AvatarSize } from "@/components/AvatarView";
import { getPlayerPhoto } from "@/lib/player-images";
import { getPlayerSlug } from "@/lib/slug";
import visuals from "@/data/player-visuals.json";

type Visual = { number: string | null; primary: string | null; secondary: string };
const VISUALS = visuals as Record<string, Visual>;

export function getAvatarData(name: string): AvatarData {
  const photo = getPlayerPhoto(name)?.url;
  const v = VISUALS[getPlayerSlug(name)];
  return {
    ...(photo ? { photo } : {}),
    ...(v?.number ? { number: v.number } : {}),
    ...(v?.primary ? { primary: v.primary } : {}),
    ...(v?.secondary ? { secondary: v.secondary } : {}),
  };
}

/**
 * Spieler-Avatar: zeigt ein frei lizenziertes Foto (Wikimedia), sofern
 * vorhanden. Sonst eine Trikot-Karte in den Teamfarben mit der echten
 * Rückennummer aus dem offiziellen Roster (data/player-visuals.json) –
 * ohne Logos, ohne externe Requests. Bei Ladefehler des Fotos wird sauber auf
 * die Karte zurückgefallen. Füllt den (relativen) Container.
 *
 * Bewusst ohne "use client": In Server-Komponenten bleiben die Bild-Dateien
 * (rund 45 KB JSON) auf dem Server. Client-Listen bekommen die Daten per
 * Prop und nutzen components/AvatarView.
 */
export default function PlayerAvatar({ name, size = "md" }: { name: string; size?: AvatarSize }) {
  return <AvatarView name={name} size={size} data={getAvatarData(name)} />;
}
