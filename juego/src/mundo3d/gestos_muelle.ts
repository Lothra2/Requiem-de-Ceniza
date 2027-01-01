// Lo que suena y salta mientras la gente del Muelle trabaja ("cuerpo momento", como en gestos_de.ts): el plomo de Oyá que entra al río y sale chorreando, el martillo de Jorun con el pulso del tambor, la hoja que corta Tlalli, la pluma de Ixel.
import type { Actor, Suceso } from './actores';
import type { Gestos3D } from './gestos3d';
import { ondasDe } from './agua3d';
import { calidad } from './luz';

type Hace = (g: Gestos3D, s: Suceso, a: Actor) => void;
const R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), M1 = 2.19, KM = () => (calidad.movil ? 0.5 : calidad.tope ? 1.6 : 1);
const son = (id: string, vol: number, tono = 1, va = 0.06): Hace => (g, s) => g.son(id, s.x, s.z, vol, tono * rnd(1 - va, 1 + va)), y = (...L: Hace[]): Hace => (g, s, a) => { for (const f of L) f(g, s, a); };
/** Un lugar dicho en metros desde los pies del que trabaja: a su izquierda, para arriba, para adelante. */
const desde = (a: Actor, iz: number, al: number, ad: number) => { const c = Math.cos(a.giro), n = Math.sin(a.giro); return { x: a.x + (iz * c + ad * n) * M1, y: a.y + al * M1, z: a.z + (ad * c - iz * n) * M1 }; };
/** El hierro del yunque: las chispas saltan de donde pega el mazo, no de la mano. */
const hierro = (n: number, fu: number, luz: number): Hace => (g, _s, a) => { const p = desde(a, -0.1, 0.68, 0.57), M = g.M; for (let i = 0; i < Math.ceil(n * KM()); i++) { const b = R() * 6.283, v = rnd(1, 4.2) * fu; M.motas.echa({ x: p.x, y: p.y, z: p.z, vx: Math.cos(b) * v, vy: rnd(0.5, 3.2) * fu, vz: Math.sin(b) * v, dur: rnd(0.25, 0.75), r: 7.5, g: 3.8, b: 1, ta: 0.022, gr: 15, roce: 0.4, rebota: 0.4 }); } M.luz(p.x, p.y + 0.4, p.z, 6, [6 * luz, 3 * luz, 0.9 * luz], 0.12); };
const gotea = (n: number): Hace => (g, _s, a) => { if (!a.c.md.ix.has('plomo')) return; const p = a.c.hueso('plomo'); for (let i = 0; i < Math.ceil(n * KM()); i++) g.M.motas.echa({ x: p.x + rnd(-0.05, 0.05), y: p.y - rnd(0, 0.3), z: p.z + rnd(-0.05, 0.05), vx: rnd(-0.5, 0.5), vy: rnd(-0.6, 0.5), vz: rnd(-0.5, 0.5), dur: rnd(0.4, 0.8), r: 0.3, g: 0.4, b: 0.42, ta: rnd(0.02, 0.032), gr: 15, roce: 0.3, cl: 1, rebota: 0.05 }); };
/** El aro en el agua, justo donde entra el plomo (si ahí hay agua). */
const aro = (r: number, f: number): Hace => (g, _s, a) => { if (!a.c.md.ix.has('plomo')) return; const p = a.c.hueso('plomo'); try { ondasDe(g.M).golpe(p.x, p.z, r, f); } catch { /* sin agua */ } };
const largo = y(hierro(20, 1.1, 1.2), son('golpe_metal', 0.42, 0.98)), corto = y(hierro(8, 0.7, 0.5), son('golpe_metal', 0.2, 1.5)), tira = son('agarre', 0.07, 0.8), raya = son('libro_pluma', 0.12);

export const GESTOS_MUELLE: Record<string, Hace> = {
  'oya tira': son('cambio_arma', 0.07, 0.7), 'oya agua': y(aro(0.42, -0.2), son('chapoteo', 0.24, 0.85)), 'oya jala': tira, 'oya jala_2': tira, 'oya jala_3': tira, 'oya jala_4': tira, 'oya sale': y(gotea(12), aro(0.3, -0.1), son('chapoteo', 0.1, 1.7)), 'oya mira_barro': gotea(5),
  'tlalli corta': son('desgarro', 0.08, 1.9), 'tlalli echa': son('libro_pagina', 0.07, 0.75), 'tlalli salta': son('paso', 0.14, 0.9),
  'jorun golpe': largo, 'jorun golpe_2': corto, 'jorun golpe_3': largo, 'jorun golpe_4': corto, 'jorun palma': son('golpe_hueso', 0.14, 0.5), 'jorun palma_2': son('golpe_hueso', 0.12, 0.52), 'jorun palma_3': son('golpe_hueso', 0.1, 0.5),
  'ixel raya': raya, 'ixel raya_2': raya, 'ixel raya_3': raya, 'ixel raya_4': raya, 'ixel raya_5': raya, 'ixel moja': son('golpe_hueso', 0.05, 2),
};
