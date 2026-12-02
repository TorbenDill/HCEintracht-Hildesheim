import data from '../data/rooms.json';
export interface Room { id: string; name: string; type?: string; area: number; parlament: number; uform: number; uinnen: number; reihen: number | null; plan?: string; seating?: string; photo?: string; combined?: string[] }
export const rooms = data.rooms as Room[];
export const standardEquipment = data.standardEquipment;
export const optionalEquipment = data.optionalEquipment;
export const seatingLabels = { parlament: 'Parlament', uform: 'U-Form', uinnen: 'U-Form innen', reihen: 'Stuhlreihen' } as const;
export type Seating = keyof typeof seatingLabels;
export const roomSlug = (r: Room) => `${r.id.toLowerCase()}-${r.name.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/\+/g, 'und').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
export const maxCap = (r: Room) => Math.max(r.parlament, r.uform, r.uinnen, r.reihen ?? 0);
export const roomLabel = (r: Room) => `${r.name} (${r.id})`;
