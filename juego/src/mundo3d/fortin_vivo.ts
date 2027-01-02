// Lo que arde y lo que humea en el Fortín, cuadro por cuadro. El fuego de la sala es uno solo, de punta a punta: una cama de brasa (fortin_sala.ts) por la que corren llamas bajas, de un lado al otro y de vuelta, y dos o tres que se levantan, cada vez en otro sitio. Son las llamas de siempre (fuego.ts), sembradas
// una sola vez y avivadas por una ola que viaja: ninguna hace lo mismo que la de al lado. La luz sigue a la más alta, así que late sobre los postes y la nieve del patio. El humo sale de cada casa donde vive alguien, seguido, y se acuesta con el viento.
import type { Juego } from '../juego/mundo';
import type { Mundo3D } from './escena3d';
import { cel, lim, mz } from './fortin_forma';
import { ru } from './fortin_talla';
import { calidad, type Pintor } from './luz';
import { PUNTOS_ALTO } from './medidas';
import { NUBE } from './volumen';

/** Un fogón: su centro en la pantalla, el alto de la brasa, medio largo y medio fondo. */
export interface Fogon { a: number; b: number; y: number; an: number; fo: number }
type Luz4 = [number, number, number, number, number, number];
const h1 = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

/** `luces`: las del guion ([a, b, alto, llama, cuánto, sombra]), una o dos por fogón en el mismo orden: acá se corren y laten. `humos`: [a, b, alto]. */
export function prende(M: Mundo3D, F: Fogon[], luces: Luz4[][], humos: [number, number, number][]): void {
  const mo = calidad.movil, R = Math.random, L0 = luces.map((l) => l.map((q) => [...q] as Luz4));
  /* las bajas: dónde nace cada una, de qué tamaño y con qué temblor */ const B = F.map((f, i) => { const n = Math.max(4, Math.round(f.an * 2 * (mo ? 1.9 : 3.3))); return Array.from({ length: n }, (_, j) => { const s = i * 97 + j * 7.3; return { u: -f.an + 0.35 + ((j + 0.15 + h1(s) * 0.7) / n) * (f.an * 2 - 0.7), v: (h1(s + 1) - 0.5) * f.fo * 1.25, r: 0.34 + 0.3 * h1(s + 2) ** 2, fa: h1(s + 3) }; }); });
  /* el aire que tiembla encima del fuego largo (luz.ts, `uCalorZ`) */ const largo = F.filter((f) => f.an > 3), tiembla = (cerca: boolean) => { const p = (globalThis as any).__pintor3d as Pintor | undefined, q = p?.u.uCalorZ?.value as { set(x: number, y: number, z: number, w: number): void } | undefined, C = M.ultima; if (!p || !q) return; if (!cerca || !C || !largo.length) { q.set(0, 0, 0, 0); return; } const a0 = Math.min(...largo.map((f) => f.a - f.an)), a1 = Math.max(...largo.map((f) => f.a + f.an)), [x, z] = cel((a0 + a1) / 2, largo[0].b), k = p.fino; q.set(((x - z) * 16 - Math.round(C[0]) + M.w / 2) * k, (M.h / 2 - ((x + z) * 8 - (largo[0].y + 0.7) * PUNTOS_ALTO - Math.round(C[1]))) * k, ((a1 - a0) / 2) * 22.63 * k, 78 * k); };
  const altas = (f: Fogon) => (f.an > 3 ? (mo ? 2 : 3) : 1); let t = R() * 40, chi = 0; const hu = humos.map(() => R() * 0.6);
  const extra = {
    paso(dt: number, j: Juego) {
      t += dt; const H = j.heroe, cerca = (x: number, z: number, r: number) => Math.abs(x - H.x) + Math.abs(z - H.y) < r, va = t * 0.5 + 3.4 * Math.sin(t * 0.21); /* (la ola va, se cansa y vuelve) */
      { const f = largo[0], [x, z] = f ? cel(0, f.b) : [0, 0]; tiembla(!!f && !(globalThis as any).__sinTiembla && cerca(x, z, 40)); }
      F.forEach((f, i) => { const [cx, cz] = cel(f.a, f.b); if (!cerca(cx, cz, 44)) return; const pon = (u: number, v: number, r: number, fa: number, y = 0) => { const [x, z] = cel(f.a + u, f.b + v); M.llamas.pon(x, f.y + y, z, r, fa, 0, 1); }; let mu = 0, me = 0;
        for (const q of B[i]) { const w = 0.58 * ru(q.u * 0.6 - va * 1.9 + i * 9, 3) + 0.42 * ru(q.u * 1.5 + t * 0.7, 9 + i), r = q.r * (0.28 + 1.55 * w); if (r > 0.19) pon(q.u, q.v, r, q.fa, -0.03); }
        /* las que se levantan: cada una en su tercio, nace, sube, se dobla y se apaga, y la próxima sale en otro lado */ const K = altas(f); for (let k = 0; k < K; k++) { const T = 6.5 + k * 2.1 + i * 0.9, c = t / T + k * 0.37 + i * 0.21, n = Math.floor(c), p = c - n, e = Math.sin(p * Math.PI) ** 0.55, s = n * 13.1 + k * 31 + i * 77, w = (f.an * 2 - 1.2) / K, u = -f.an + 0.6 + (k + 0.18 + 0.64 * h1(s)) * w, g = (f.an > 3 ? 0.92 + 0.62 * h1(s + 1) : 1.05) * e * (0.88 + 0.24 * ru(t * 1.7, s)); if (g < 0.24) continue; const ba = 0.1 * Math.sin(t * 1.3 + s); pon(u + ba, 0.1, g, h1(s + 2), -0.04); pon(u - 0.27 - 0.08 * h1(s + 3), -0.14, g * 0.7, h1(s + 4), -0.04); pon(u + 0.3 + 0.1 * h1(s + 5), 0.24, g * 0.58, h1(s + 6), -0.04); if (g > me) { me = g; mu = u; } }
        /* la luz: se va detrás de la más alta y late con ella */ luces[i]?.forEach((q, n) => { const o = L0[i][n]; q[0] = mz(q[0], lim(f.a - f.an + 0.8, f.a + f.an - 0.8, o[0] + (mu + f.a - o[0]) * 0.34), Math.min(1, dt * 2.2)); q[4] = o[4] * (0.9 + 0.11 * Math.min(1.4, me) + 0.12 * (ru(t * 3.1, n * 7 + i) - 0.5) + 0.05 * (ru(t * 9, n + i * 3) - 0.5)); });
        if ((chi -= dt * f.an * (mo ? 0.5 : 1)) <= 0) { chi = 1; const u = (R() - 0.5) * f.an * 1.9, [x, z] = cel(f.a + (R() < 0.5 && me > 0.5 ? mu + (R() - 0.5) * 0.7 : u), f.b + (R() - 0.5) * f.fo); M.motas.echa({ x, y: f.y + 0.2 + R() * 0.5, z, vx: (R() - 0.5) * 0.9, vy: 1.7 + R() * 2.6, vz: (R() - 0.5) * 0.9, dur: 0.8 + R() * 1.5, r: 5, g: 1.55, b: 0.3, ta: 0.022 + R() * 0.008, gr: -0.5, roce: 0.55 }); } });
      const w = (M as any).rumboViento ?? [0.8, 0.3], N = M.poder?.nubes; if (N) humos.forEach(([a, b, y], i) => { if ((hu[i] -= dt) > 0) return; hu[i] = (mo ? 1.05 : 0.5) * (0.8 + R() * 0.4); const [x, z] = cel(a, b); if (!cerca(x, z, mo ? 30 : 38)) return; N.echa({ x: x + (R() - 0.5) * 0.16, y, z: z + (R() - 0.5) * 0.16, r: 0.34 + R() * 0.12, dur: 4.4 + R() * 1.6, cl: i < 8 ? NUBE.vapor : NUBE.humo, k: i < 8 ? 1 : 0.9, crece: 3, /* (el de las casas es claro; el de los ahumaderos, que van después, negro) */ vy: 1.05 + R() * 0.3, vx: w[0] * 0.62, vz: w[1] * 0.62 } as any); });
    },
    tira() { B.length = 0; tiembla(false); },
  }; M.extra.push(extra as any);
}
