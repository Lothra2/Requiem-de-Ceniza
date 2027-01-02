// Qué cuerpos hacen falta en un mapa dibujado (para tenerlos bajados antes de entrar) y las luces que son del lugar.
import { heroeAhora } from '../heroes3d';
import type { Zona } from '../../mundo/zona';
import { MONSTRUOS } from '../../datos/monstruos';
import { ZONAS } from '../../mundo/actos';
import { siluetasDe, cuerpoDe, deLaTierra } from '../actores';
import { fichaDe } from '../fichas';
import type { Plano } from './plano';
export interface LuzFija { x: number; y: number; z: number; r: number; c: [number, number, number]; id: number }
export function cuerposDelPlano(z: Zona, p: Plano): string[] { const S = new Set<string>([heroeAhora(), 'thor']), pon = (id: string | undefined) => { const d = id ? MONSTRUOS[id] : null; if (d) S.add(cuerpoDe(d.sprite, d.id, z.id)); if (d?.invoca) { const q = MONSTRUOS[d.invoca]; if (q) S.add(cuerpoDe(q.sprite, q.id, z.id)); } }; for (const q of p.peleas) for (const [id] of q.quien) pon(id); if (p.jefe) pon(ZONAS[z.id].jefe); for (const id of (p.extra.cuerpos ?? []) as string[]) S.add(deLaTierra(id, z.id)); for (const id of [...Object.keys(p.extra.gente ?? {}), ...((p.extra.vecinos ?? []) as { id: string }[]).map((v) => v.id)]) { const c = cuerpoDe(id, id); if (fichaDe(c).id) S.add(c); } return [...new Set([...S].flatMap(siluetasDe))]; }
