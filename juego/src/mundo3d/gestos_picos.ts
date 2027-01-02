// Lo que suena y salta con los que viven en la montaña ("cuerpo momento", como en gestos_de.ts): los escarchados, los bandidos de la nieve, la Vieja y el oso. Los sonidos los hace juego/hornear/sonido/helados3d.py y bajan la primera vez que alguno hace falta; mientras tanto, los de siempre. `__sinHelados`, mudos.
import { enBanco, precalentar, sumaGrupo } from '../audio/banco';
import { RAIZ_CUERPOS, type Actor, type Suceso } from './actores';
import type { Gestos3D } from './gestos3d';
import BANCO from './he_banco.json';
import { calidad } from './luz';
import { DE } from './solidos';
import { NUBE } from './volumen';

type Hace = (g: Gestos3D, s: Suceso, a: Actor) => void;
const G = globalThis as any, R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), KM = () => (calidad.movil ? 0.5 : calidad.tope ? 1.6 : 1); let pedido = false;
function trae(): void { if (pedido || G.__sinHelados) return; pedido = true; const B = BANCO as unknown as Record<string, number[][]>; void sumaGrupo('he3', RAIZ_CUERPOS.replace(/cuerpos\/$/, 'sonido/') + 'he.bin', B).then(() => precalentar(Object.keys(B), 2)).catch(() => { pedido = false; }); }
/** Suena lo suyo; si el banco todavía no llegó, `antes`. */
const he = (id: string, vol: number, tono = 1, va = 0.07, antes?: [string, number, number]): Hace => (g, s) => { trae(); const t = tono * rnd(1 - va, 1 + va); if (G.__sinHelados) return; if (enBanco('he3_' + id)) g.son('he3_' + id, s.x, s.z, vol, t); else if (antes) g.son(antes[0], s.x, s.z, vol * antes[1], antes[2] * t); };
const y = (...L: Hace[]): Hace => (g, s, a) => { for (const f of L) f(g, s, a); };
const hueso = (a: Actor, h: string, alto = 2) => { const p = a.c.md.ix.has(h) ? a.c.hueso(h) : { x: a.x, y: a.y + alto, z: a.z }; return { x: p.x, y: p.y, z: p.z }; };
/** Nieve que levanta del piso. */ const salpica = (n: number, v: number): Hace => (g, s) => (g.M as any).nieve?.salpica?.(s.x, s.z, n, v);
/** La nieve que le cae de los hombros: terroncitos que se deshacen en el aire y un velo corto. */
const cae = (n: number): Hace => (g, _s, a) => { const M = g.M; for (const h of ['clavicle_l', 'clavicle_r', 'Head']) { const p = hueso(a, h); if (p.y < a.y + 0.2) continue; for (let i = 0; i < Math.ceil(n * KM()); i++) { const q = rnd(0.72, 1); M.motas.echa({ x: p.x + rnd(-0.35, 0.35), y: p.y + rnd(0, 0.25), z: p.z + rnd(-0.35, 0.35), vx: rnd(-0.5, 0.5), vy: rnd(-0.6, 0.5), vz: rnd(-0.5, 0.5), dur: rnd(0.45, 0.9), r: 0.86 * q, g: 0.95 * q, b: 1.1 * q, ta: rnd(0.02, 0.05), gr: 7, roce: 1.6 }); } } };
/** La costra que se parte: pedazos de hielo para afuera, y al final el polvo, bajo. Él queda a la vista. */
const parte: Hace = (g, s, a) => { const P = g.M.poder, p = hueso(a, 'spine_03'); P?.sol.revienta(p.x, p.y, p.z, Math.round(12 * KM()), DE.hielo, 3.4, 0.075, { dur: 7 }); P?.sol.revienta(p.x, p.y - 0.5, p.z, Math.round(9 * KM()), DE.nieve, 2.2, 0.08, { dur: 5 }); P?.nubes.echa({ x: s.x, y: s.y + 0.3, z: s.z, r: 0.4, dur: 1, cl: NUBE.polvo, k: 0.45, crece: 1.3, vy: 0.35 } as any); cae(7)(g, s, a); };
/** El aire que sueltan los vivos: por la boca, o por la mano donde se soplan. */
const vapor = (h: string, r: number, k: number, dx = 0.4): Hace => (g, _s, a) => { const p = hueso(a, h, 1), sx = Math.sin(a.giro), cz = Math.cos(a.giro); g.M.poder?.nubes.echa({ x: p.x + sx * dx, y: p.y, z: p.z + cz * dx, r, dur: 1.5, cl: NUBE.vapor, k, crece: 2, vx: sx * 0.5, vy: 0.35, vz: cz * 0.5, lento: 1.8, toma: 0.16, est: 0.7 } as any); };
/** El agua y la escarcha que salen volando cuando se sacude. */
const chorrea: Hace = (g, _s, a) => { const p = hueso(a, 'lomo_3', 1.3); for (let i = 0; i < Math.ceil(16 * KM()); i++) { const b = R() * 6.283, v = rnd(1.2, 3.2), q = rnd(0.75, 1); g.M.motas.echa({ x: p.x, y: p.y + 0.2, z: p.z, vx: Math.cos(b) * v, vy: rnd(0.6, 2.4), vz: Math.sin(b) * v, dur: rnd(0.4, 0.8), r: 0.9 * q, g: q, b: 1.12 * q, ta: rnd(0.02, 0.04), gr: 9, roce: 1.2 }); } };
const sale = y(he('sale', 0.5, 1, 0.08, ['s_hielo', 1, 0.8]), cae(9), salpica(8, 1.9)), O: Record<string, Hace> = {};
/** El mismo momento con número (`nieve`, `nieve_2`...). */ const pon = (cu: string, mo: string, n: number, f: Hace) => { for (let i = 1; i <= n; i++) O[`${cu} ${mo}${i > 1 ? '_' + i : ''}`] = f; };
for (const [c, t] of [['escarchado', 1], ['escarchado_abraza', 1.14], ['escarchado_gatea', 0.92]] as const) {
  pon(c, 'cruje', 2, (g, s, a) => he('cruje', 0.3, t, 0.12, ['s_hielo', 0.5, 1.5])(g, s, a)); pon(c, 'nieve', 4, sale); pon(c, 'agarra', 1, he('agarra', 0.5, t, 0.08, ['golpe_hueso', 0.5, 0.7])); pon(c, 'quiebra', 1, y(he('quiebra', 0.75, t, 0.04, ['s_hielo', 1, 0.9]), parte)); pon(c, 'sienta', 1, y(he('sienta', 0.42, t), salpica(9, 1.1))); pon(c, 'arrastra', 1, he('arrastra', 0.16, t, 0.12)); pon(c, 'palpa', 5, y(he('palpa', 0.2, t, 0.12), salpica(2, 0.7)));
}
pon('escarchado', 'llama', 1, he('llama', 0.42, 1, 0.05)); pon('escarchado_abraza', 'mece', 1, he('mece', 0.2, 1, 0.03));
pon('bandido_nieve', 'sopla', 1, vapor('hand_l', 0.12, 0.3, 0.1)); pon('bandido_nieve', 'habla', 2, vapor('Head', 0.11, 0.24)); pon('bandido_nieve', 'planta', 1, y(he('raqueta', 0.34, 1, 0.1), salpica(4, 1))); pon('bandido_nieve', 'silba', 1, he('silba', 0.3, 1.1)); pon('bandido_nieve', 'agarra', 1, he('agarra', 0.34, 1.2)); pon('bandido_nieve', 'nieve', 2, sale); pon('bandido_nieve', 'golpe_piso', 1, y(he('sienta', 0.5, 0.9), salpica(14, 1.7))); pon('bandido_nieve', 'rodillas', 1, salpica(6, 1));
pon('vieja', 'sacude', 1, y(he('sacude', 0.45), chorrea)); O['vieja sacude_2'] = O['vieja sacude_3'] = chorrea; pon('vieja', 'baja', 1, y(he('sienta', 0.18, 1.3), salpica(4, 0.6)));
pon('oso', 'ronca', 1, he('ronca', 0.4)); pon('oso', 'suelta_aire', 1, vapor('cabeza', 0.24, 0.42, 1)); pon('oso', 'gruñe', 1, y(he('grune', 0.9, 1, 0.04, ['grunido', 1, 0.42]), vapor('cabeza', 0.26, 0.5, 1))); pon('oso', 'silba', 1, he('silba', 0.6, 0.6)); pon('oso', 'golpe', 1, (g, _s, a) => { const p = hueso(a, 'pata_dr_3', 0.5); he('zarpazo', 1, 1, 0.03, ['golpe_hueso', 1, 0.4])(g, { x: p.x, z: p.z } as Suceso, a); g.M.poder?.sol.revienta(p.x, a.y + 0.2, p.z, Math.round(9 * KM()), DE.tierra, 2.6, 0.07, { dur: 5 }); g.M.poder?.nubes.echa({ x: p.x, y: a.y + 0.2, z: p.z, r: 0.5, dur: 1, cl: NUBE.polvo, k: 0.5, crece: 1.4, vy: 0.4 } as any); }); pon('oso', 'suspira', 1, y(he('suspira', 0.5), vapor('cabeza', 0.3, 0.5, 1)));

export const GESTOS_PICOS: Record<string, Hace> = O;
