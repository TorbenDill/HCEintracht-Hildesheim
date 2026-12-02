import type { ImageMetadata } from 'astro';

const photos = import.meta.glob<{ default: ImageMetadata }>('/src/assets/photos/*.{jpg,png}', { eager: true });
const plans = import.meta.glob<{ default: ImageMetadata }>('/src/assets/plans/*.{jpg,png}', { eager: true });
const team = import.meta.glob<{ default: ImageMetadata }>('/src/assets/team/*.jpg', { eager: true });

function pick(map: Record<string, { default: ImageMetadata }>, dir: string, name: string): ImageMetadata {
  const hit = map[`/src/assets/${dir}/${name}`];
  if (!hit) throw new Error(`Bild nicht gefunden: ${dir}/${name}`);
  return hit.default;
}
export const photo = (name: string) => pick(photos, 'photos', name);
export const plan = (name: string) => pick(plans, 'plans', name);
export const teamPhoto = (name: string) => (name ? team[`/src/assets/team/${name}`]?.default : undefined);
