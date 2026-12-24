import AvatarPhoto from "@/components/AvatarPhoto";
import { cn } from "@/lib/utils";

/** Fertige Anzeigedaten eines Avatars, ohne Zugriff auf die Bild-Dateien. */
export type AvatarData = {
  photo?: string;
  number?: string;
  primary?: string;
  secondary?: string;
};

export type AvatarSize = "sm" | "md" | "lg";

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

/** Hex-Farbe um einen Faktor abdunkeln (für den Trikot-Verlauf). */
function shade(hex: string, factor: number): string {
  const n = hex.replace("#", "");
  const c = [0, 2, 4].map((i) =>
    Math.max(0, Math.min(255, Math.round(parseInt(n.slice(i, i + 2), 16) * factor)))
  );
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

const NUMBER_SIZE = { sm: "text-sm", md: "text-3xl", lg: "text-[9rem]" } as const;
// Anzeigebreite je Avatar-Groesse (fuer srcset/sizes der Bildoptimierung).
const IMAGE_SIZES = {
  sm: "48px",
  md: "(max-width: 640px) 45vw, 240px",
  lg: "(max-width: 1024px) 90vw, 360px",
} as const;

/**
 * Reine Darstellung eines Avatars aus fertigen Daten (ohne JSON-Importe,
 * damit Client-Listen schlank bleiben). In der kleinen Größe steht der Name
 * immer daneben; dort ist das Bild Dekoration und wird nicht doppelt vorgelesen.
 */
export default function AvatarView({ name, size = "md", data }: { name: string; size?: AvatarSize; data: AvatarData }) {
  const card = <JerseyCard name={name} size={size} data={data} />;
  if (!data.photo) return card;
  return (
    <AvatarPhoto src={data.photo} alt={size === "sm" ? "" : name} sizes={IMAGE_SIZES[size]} preload={size === "lg"} fallback={card} />
  );
}

function JerseyCard({ name, size, data }: { name: string; size: AvatarSize; data: AvatarData }) {
  const primary = data.primary ?? "#3f3f46";
  const secondary = data.secondary ?? "#ffffff";
  const label = data.number ? `${name}, Trikotnummer ${data.number}` : name;

  return (
    <div
      {...(size === "sm" ? { "aria-hidden": true } : { role: "img", "aria-label": label })}
      className="absolute inset-0 flex items-center justify-center overflow-hidden"
      style={{ background: `linear-gradient(150deg, ${primary} 0%, ${shade(primary, 0.55)} 100%)` }}
    >
      {/* Ärmelstreifen als dezentes Trikot-Motiv (nicht bei Mini-Avataren) */}
      {size !== "sm" && (
        <>
          <span
            aria-hidden="true"
            className="absolute inset-x-0 bottom-[18%] h-[5%] opacity-70"
            style={{ backgroundColor: secondary }}
          />
          <span
            aria-hidden="true"
            className="absolute inset-x-0 bottom-[10%] h-[2.5%] opacity-50"
            style={{ backgroundColor: secondary }}
          />
        </>
      )}
      <span
        aria-hidden="true"
        className={cn(
          "relative font-display font-bold leading-none tracking-tight",
          NUMBER_SIZE[size]
        )}
        style={{
          color: secondary,
          textShadow: size === "sm" ? undefined : "0 2px 0 rgba(0,0,0,0.25)",
        }}
      >
        {data.number ?? initials(name)}
      </span>
      {size === "lg" && (
        <span
          aria-hidden="true"
          className="absolute left-4 top-4 font-mono text-xs font-bold uppercase tracking-[0.3em] opacity-80"
          style={{ color: secondary }}
        >
          {initials(name)}
        </span>
      )}
    </div>
  );
}
