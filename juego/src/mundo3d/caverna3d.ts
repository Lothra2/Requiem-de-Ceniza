// Lo que viste una cueva o una galería de mina: las piedras que se soltaron del filo, las agujas de roca al pie de la pared, y las bocas por donde se entra y se baja. Todo por código, del azar de la zona.
import type { Zona } from '../mundo/zona';
import type { Piezas } from './piezas';
import type { TerrenoPlano } from './terreno_plano';
import { azar, roca, sumarMoldes, type Molde, type Sitio } from './taller';
import { Cantero, marco, type V3 } from './moldes3d';
import { MARGEN, fbm2 } from './terreno';
import { calidad } from './luz';
import { PISO, type Plano } from './mapas/plano';

/** Una aguja de roca: gotas de piedra una sobre otra. */
function aguja(sem: number, alto: number): Molde { const k = new Cantero(sem), n = 7, P: [number, number][] = [], r0 = alto * (0.2 + k.R() * 0.07); for (let i = 0; i <= n; i++) { const f = i / n; P.push([Math.max(0.03, r0 * (1 - f) ** 0.8 * (1 + Math.sin(f * 13 + sem) * 0.1) + (i === 0 ? r0 * 0.45 : 0)), f * alto]); } k.cl = 2; k.asp = 150; const t = 104 + k.R() * 20; k.ti = [t, t * 0.98, t * 0.95]; k.torno(0, -0.15, 0, P, 7, { liso: true, ao: (y) => 0.55 + 0.45 * Math.min(1, y / (alto * 0.5)) }); k.m.alto = alto; return k.m; }
const junta = (L: Molde[], donde: V3[], tallas: number[]): Molde => { const m: Molde = { p: [], n: [], uv: [], c: [], d: [], i: [], s: [], alto: 0, mt: [] }; L.forEach((q, a) => { const o = m.p.length / 3, [x, y, z] = donde[a], t = tallas[a]; for (let i = 0; i < q.p.length; i += 3) m.p.push(q.p[i] * t + x, q.p[i + 1] * t + y, q.p[i + 2] * t + z); m.n.push(...q.n); m.uv.push(...q.uv); m.c.push(...q.c); m.d.push(...q.d); m.mt!.push(...(q.mt ?? Array.from({ length: (q.p.length / 3) * 4 }, (_, i) => (i % 4 ? 0 : 210)))); m.i.push(...q.i.map((i) => i + o)); m.s.push(...q.s.map((i) => i + o)); m.alto = Math.max(m.alto, y + q.alto * t); }); return m; };

export function vestirCueva(z: Zona, t: TerrenoPlano, pz: Piezas): Sitio[] {
  const P = (z as any).plano as Plano, S = (z.semilla | 0) + 5200, R = azar(S), rocas = [1, 2, 3, 4, 5, 6, 7].map((k) => roca(k)), lajas = [11, 12, 13].map((k) => roca(k, 1)), agujas = [1, 2, 3].map((k) => junta([aguja(k, 3 + k * 0.6), aguja(k + 9, 1.7), aguja(k + 19, 1.1)], [[0, 0, 0], [0.75, 0, 0.35], [-0.5, 0, 0.6]], [1, 1, 1])), de = <X,>(l: X[]) => l[Math.floor(R() * l.length)], L: Sitio[] = [], negro = (x: number, y: number) => { const i = Math.round((x + MARGEN) * 2), j = Math.round((y + MARGEN) * 2); return t.negro ? t.negro[Math.max(0, Math.min(t.GH - 1, j)) * t.GW + Math.max(0, Math.min(t.GW - 1, i))] : 0; };
  const libre = (x: number, y: number) => P.es(Math.floor(x), Math.floor(y)) === PISO, cerca = (x: number, y: number, r: number) => { for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (libre(x + a, y + b)) return true; return false; }, boca = (x: number, y: number, r: number) => P.salidas.some((s) => Math.hypot(s.cx - x, s.cy - y) < r); const tapa = (x: number, y: number, alto: number) => { for (let k = 1; k < 16; k++) if (libre(x - k, y - k)) return alto > k * 0.816 + t.altura(x - k, y - k); return false; };
  // las piedras del filo: donde el piso se quiebra, metidas en la roca
  const paso = calidad.movil ? 0.2 : 0.3; for (let j = -6; j < z.H + 6; j++) for (let i = -6; i < z.W + 6; i++) { const x = i + R(), y = j + R(); if (R() > paso || libre(x, y) || !cerca(x, y, 4) || boca(x, y, 4.5)) continue; const p = t.pendiente(x, y), g = Math.hypot(p[0], p[1]); if (g < 0.8 || negro(x, y) > 215) continue; const ta = 0.5 + R() * R() * 1.7, al = t.altura(x, y); if (tapa(x, y, al + ta)) continue; L.push({ m: de(R() < 0.22 ? lajas : rocas), x, y: al - 0.45 * ta, z: y, giro: R() * 6.283, talla: ta, id: 'roca' }); }
  // las agujas: en racimos, al pie de la pared de atrás y donde el agua gotea
  for (let k = 0, n = 0; k < 2600 && n < (calidad.movil ? 34 : 60); k++) { const x = R() * z.W, y = R() * z.H; if (libre(x, y) || !cerca(x, y, 2) || boca(x, y, 6) || fbm2(x * 0.09, y * 0.09, S + 7) < 0.5) continue; const al = t.altura(x, y), ta = 0.55 + R() * 0.75, m = de(agujas); if (negro(x, y) > 140 || tapa(x, y, al + m.alto * ta * 0.8) || L.some((s) => s.id === 'aguja' && Math.hypot(s.x - x, s.z - y) < 2.4)) continue; L.push({ m, x, y: al - 0.2, z: y, giro: R() * 6.283, talla: ta, id: 'aguja' }); n++; }
  sumarMoldes(pz, L); return L;
}

/** Las bocas de una cueva: la entrada (se ve la noche de afuera) y el hoyo por el que se baja. */
export function bocasCueva(z: Zona, t: TerrenoPlano, pz: Piezas, luz: (x: number, y: number, z: number, r: number, c: V3, id: number) => void): void {
  const P = (z as any).plano as Plano, L: Sitio[] = [], rocas = [21, 22, 23, 24, 25].map((k) => roca(k)); P.salidas.forEach((s, n) => {
    const [rx, rz] = s.rumbo, y = t.altura(s.cx, s.cy), R = azar(z.semilla + n * 77 + 3);
    if (s.boca === 'cueva') { // un arco de piedras contra la pared y, al fondo, la claridad fría del páramo
      const fx = s.cx + 0.5 - rx * 1.2, fz = s.cy + 0.5 - rz * 1.2, F = marco(fx, y, fz, rx, rz), A = 2.7, H = 4.6; for (let i = 0; i <= 13; i++) { const a = Math.PI * (i / 13), px = -Math.cos(a) * A, py = Math.sin(a) ** 0.75 * H; for (const e of [0, 1]) { const ta = 0.85 + R() * 0.5 + e * 0.35, d = 0.1 - e * 0.75, ex = px * (1 + e * 0.2), ey = py + e * 0.55; L.push({ m: rocas[Math.floor(R() * 5)], x: F.o[0] + F.t[0] * ex + F.n[0] * d, y: y + ey - 0.35 * ta, z: F.o[2] + F.t[2] * ex + F.n[2] * d, giro: R() * 6.283, talla: ta * 0.8, id: 'roca' }); } }
      const k = new Cantero(n + 5); k.en(F); k.cl = 0; k.asp = 255; k.sombra = false; const col = (f: number): V3 => [30 + 40 * f, 42 + 52 * f, 58 + 62 * f]; for (let i = 0; i < 10; i++) for (let j = 0; j < 8; j++) { const u0 = -A * 1.05 + (i / 10) * A * 2.1, u1 = -A * 1.05 + ((i + 1) / 10) * A * 2.1, y0 = -0.3 + (j / 8) * (H + 0.5), y1 = -0.3 + ((j + 1) / 8) * (H + 0.5), f = 1 - Math.hypot((u0 + u1) / 2 / A, ((y0 + y1) / 2 - H * 0.35) / H); k.ti = col(Math.max(0, f)); k.brilla = Math.round(26 + 60 * Math.max(0, f)); k.cara([[u0, y0, -3], [u1, y0, -3], [u1, y1, -3], [u0, y1, -3]], [0, 0, 1]); } L.push({ m: k.m, x: 0, y: 0, z: 0, giro: 0, talla: 1, id: 'boca', en: [s.cx, s.cy] });
      luz(s.cx + 0.5 + rx * 1.4, y + 3.2, s.cy + 0.5 + rz * 1.4, 15, [2.6, 4.2, 6.4], 900 + n);
    } else if (s.boca === 'baja') { const cx = s.cx + 0.5 - rx * 3.1, cz = s.cy + 0.5 - rz * 3.1; for (let i = 0; i < 17; i++) { const a = (i / 17) * 6.283 + R() * 0.25, r = 2.55 + R() * 0.5, x = cx + Math.cos(a) * r, w = cz + Math.sin(a) * r; if ((x - cx) * rx + (w - cz) * rz > 1.7 && Math.abs((x - cx) * rz - (w - cz) * rx) < 1.4) continue; const ta = 0.4 + R() * 0.55; L.push({ m: rocas[Math.floor(R() * 5)], x, y: t.altura(x, w) - 0.3 * ta, z: w, giro: R() * 6.283, talla: ta, id: 'roca' }); }
      luz(cx, y - 1.2, cz, 11, [6.2, 1.9, 0.6], 900 + n); }
  }); sumarMoldes(pz, L);
}
