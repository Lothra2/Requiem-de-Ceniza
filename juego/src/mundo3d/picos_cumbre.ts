// La cumbre de los Picos: el premio. La vista da la vuelta por detrás, se ve el valle entero con el cielo de la tarde y el pueblo prendido al fondo, y después sube hasta que se leen las filas: cada una se dibuja desde abajo y se acaba donde se acabó.
// Lo que pasa (cuándo empieza, qué la corta, quién sale después) lo manda guion_picos.ts. Acá está lo que se ve y cómo no cuesta: el terreno lejano va con un punto de cada dos, su sombra con uno de cada cuatro, y todo vuelve a como estaba al terminar. `__picosGris` deja la de antes.
import * as T from 'three';
import type { Juego } from '../juego/mundo';
import { pintor } from './escena3d';
import { C, por, ru } from './fortin_talla';
import type { Guion3D, Movil } from './guion3d';
import { calidad } from './luz';
import type { V3 } from './moldes3d';
import { cel, filas, mz, pant, ss, TUYA, curva, type P2 } from './picos_forma';
import { Peon } from './picos_cosas';
import { NEVE, on, TAU } from './picos_talla';

/** Cuánto dura entera. */ export const DURA = 16.6;
/** Cuándo empieza a dibujarse cada fila, en segundos de la mirada. Primero los siete, después la que lleva tu suela, al final la tuya. */
const SIETE: [string[], number][] = [[['uno'], 6.6], [['agua'], 7.1], [['espaldas', 'espaldas2'], 7.6], [['enfermo', 'enfermo2'], 8.1], [['carga', 'carga2', 'carga3'], 8.5], [['borde'], 9.0], [['cuenta'], 9.4]], T_TUYA = 10.4, T_MIA = 11.6, CRECE = 1.9;

export interface Cumbre { arma(j: Juego, mias: P2[][], lamparas: number): void; suelta(): void; tira(): void; lente(t: number, j: Juego, w: number, h: number): T.PerspectiveCamera }
export function cumbre(g: Guion3D, X: { fortin: Movil; lamparas: Movil[] }): Cumbre {
  const M = g.M as any, cam = new T.PerspectiveCamera(50, 1, 0.6, 1400), ojo = new T.Vector3(); let filasM: { m: Movil; t: number; n: number }[] = [], sueltas: Movil[] = [], lejos: Movil[] | null = null, viva = false, dia0: any = null, camL0: any = null;
  // ------------------------------------------------------------------ el terreno, a un punto de cada dos
  const P = 32, grilla = (s: number) => { const n = P / s, ix = new Uint16Array(n * n * 6); let q = 0; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * s * (P + 1) + i * s, b = a + s, c = a + s * (P + 1), d = c + s; if ((i + j) & 1) { ix[q++] = a; ix[q++] = c; ix[q++] = b; ix[q++] = b; ix[q++] = c; ix[q++] = d; } else { ix[q++] = a; ix[q++] = c; ix[q++] = d; ix[q++] = a; ix[q++] = d; ix[q++] = b; } } return new T.BufferAttribute(ix, 1); }; let I2: T.BufferAttribute | null = null, I4: T.BufferAttribute | null = null; const antes = new Map<T.Mesh, T.BufferAttribute>(), som = new Map<T.Mesh, T.BufferGeometry>();
  const ralo = (si: boolean) => { const L = M.suelo.mallas as T.Mesh[], [cx, cz] = cel(-10, -124); if (si) { I2 ??= grilla(2); I4 ??= grilla(4); } for (const q of L) { const ge = q.geometry, e = pintor().lanzan.find((l) => l.o === q) as any; if (si) { const b = ge.boundingSphere!; if (Math.hypot(b.center.x - cx, b.center.z - cz) > 30 && !antes.has(q) && ge.index!.count === P * P * 6) { antes.set(q, ge.index as T.BufferAttribute); ge.setIndex(I2); } let s = som.get(q); if (!s) { s = new T.BufferGeometry(); s.setAttribute('position', ge.getAttribute('position')); s.setIndex(I4); s.boundingSphere = b; som.set(q, s); } if (e) e.gs = s; } else { const a = antes.get(q); if (a) ge.setIndex(a); if (e) e.gs = undefined; } } if (!si) antes.clear(); };
  // ------------------------------------------------------------------ lo que hay después de la montaña: las cumbres que asoman de la niebla, y por el medio el mar helado
  const cerro = (k: Peon, a: number, b: number, r: number, h: number, sem: number) => { const nu = k.n(20, 13), nv = k.n(6, 5); k.de(C.roca, [122, 124, 132], 210); k.lona(nu, nv, (u, v) => { const t = u * TAU, cr = 0.72 + 0.34 * Math.abs(on(Math.cos(t) * 2.3 + sem, Math.sin(t) * 2.3)) + 0.16 * on(Math.cos(t) * 5 + sem, Math.sin(t) * 5 + v * 2), y = h * (1 - v) ** 1.35 * (v < 0.05 ? 1 : 0.8 + 0.32 * ru(Math.cos(t) * 3 + sem, v * 4 + Math.sin(t) * 3)), d = r * v * cr; return { p: [a + Math.cos(t) * d + h * 0.16 * (1 - v), -14 + y, b + Math.sin(t) * d * 0.9] }; }, { som: 1, hacia: [0, 1, 0] }); };
  const valle = () => { const S: Movil[] = []; for (let q = 0; q < 2; q++) { const k = new Peon(6000 + q), R = k.R, s = q ? 1 : -1; k.monte(); for (let i = 0; i < 13; i++) { const f = i / 12, a = s * (150 + R() * 60 + f * 90 - (i % 3) * 26), b = mz(-250, 330, f) + (R() - 0.5) * 30; cerro(k, a + s * (i % 2) * 110, b, 46 + R() * 56, (i % 2 ? 84 : 46) + R() * 44 - Math.abs(f - 0.4) * 30, i * 7 + q * 3); } const m = g.movil(k.m); m.pon(0, 0, 0); S.push(m); } { const k = new Peon(6009), R = k.R; k.monte(); for (let i = 0; i < 9; i++) cerro(k, mz(-210, 210, i / 8) + (R() - 0.5) * 24, -255 - R() * 90, 50 + R() * 40, 50 + R() * 60, i * 5); const m = g.movil(k.m); m.pon(0, 0, 0); S.push(m); } return S; };
  /** La luz del pueblo en la nieve: cada lámpara con su charco. */ const charcos = () => { const k = new Peon(6020); k.monte(); k.de(C.vivo, [255, 150, 66], 220); return k; };
  // ------------------------------------------------------------------ las filas
  const fila = (L: P2[][], c: V3, an: number, cada: number) => { const k = new Peon(300), m = k.m, y = (x: number, z: number) => M.altura(x, z) + 0.2, R = k.R; let la = 1; for (const por0 of L) { let resto = 0; for (let i = 0; i + 1 < por0.length; i++) { const [x0, z0] = por0[i], [x1, z1] = por0[i + 1], l = Math.hypot(x1 - x0, z1 - z0); if (l < 1e-3 || l > 9) continue; const ux = (x1 - x0) / l, uz = (z1 - z0) / l; let d = resto; for (; d < l; d += cada) { const x = x0 + ux * d - uz * 0.3 * la, z = z0 + uz * d + ux * 0.3 * la, o = m.p.length / 3, v = 0.86 + R() * 0.28; for (const [s, t] of [[-an, -0.5], [an, -0.5], [an * 0.8, 0.5], [-an * 0.8, 0.5]]) { const X1 = x + ux * t * cada * 0.84 - uz * s, Z1 = z + uz * t * cada * 0.84 + ux * s; m.p.push(X1, y(X1, Z1), Z1); m.n.push(0, 1, 0); m.uv.push(-1000, 24); m.c.push(c[0] * v, c[1] * v, c[2] * v, 255); m.d.push(C.color, 0); m.mt.push(232, 0, 0, 0); m.ng.push(0); } m.i.push(o, o + 2, o + 1, o, o + 3, o + 2); la = -la; } resto = d - l; } } const q = g.movil(m), n = m.i.length; M.pz.pon(q.n, 3, 0.4); q.pon(0, 0, 0); return { q, n }; };
  const hunde = (m: Movil, n: number) => { m.o.geometry.setDrawRange(0, n); };
  return {
    arma(j, mias, lamparas) {
      if (viva) return; viva = true; void j; ralo(true); const A = M.ambiente as any, p = pintor() as any; dia0 = A.dia ?? null; A.dia = { horizonte: new T.Color().setRGB(0.36, 0.235, 0.25), cenit: new T.Color().setRGB(0.055, 0.095, 0.21) };
      /* la sombra del sol, de la montaña entera: se mira desde más lejos y cubre todo */ camL0 = p.camLejana; const cen = new T.Vector3(), [mx, mz0] = cel(0, -4); p.camLejana = (c: any, d: T.Vector3, _centro: any, _r: number, n: number, m: any) => camL0.call(p, c, d, cen.set(mx, 12, mz0).addScaledVector(d, -170), 168, n, m, 400);
      const F = filas(), xz = (L: P2[]) => L.map((q) => cel(...q)), de = (id: string) => F.find((f) => f.id === id)!; for (const [ids, t] of SIETE) { const { q, n } = fila(ids.map((id) => xz(de(id).L)), [92, 114, 172], 0.36, 1.5); filasM.push({ m: q, t, n }); } { const { q, n } = fila([xz(curva(TUYA, 4))], [40, 50, 104], 0.44, 1.5); filasM.push({ m: q, t: T_TUYA, n }); } const MI = mias.filter((L) => L.length > 1); if (MI.length) { const { q, n } = fila(MI, [118, 62, 84], 0.5, 1.3); filasM.push({ m: q, t: T_MIA, n }); }
      { const ids = new Set(SIETE.flatMap((q) => q[0])), { q } = fila(F.filter((f) => f.forma !== 2 && !ids.has(f.id)).map((f) => xz(f.L)), [136, 156, 200], 0.18, 1.7); sueltas.push(q); } lejos ??= valle(); for (const m of lejos) m.pon(0, 0, 0); X.fortin.pon(0, 0, 0); X.lamparas.forEach((q, i) => q.pon(0, i < lamparas ? 3.4 : -90, 0)); void charcos; for (const f of filasM) hunde(f.m, 0);
    },
    suelta() {
      if (!viva) return; viva = false; ralo(false); const A = M.ambiente as any, p = pintor() as any; if (dia0) A.dia = dia0; else delete A.dia; if (camL0) { delete p.camLejana; if (p.camLejana !== camL0) p.camLejana = camL0; camL0 = null; } p.lejania = 0; if (p.u.uLejosK) p.u.uLejosK.value = 1;
      const fuera = (m: Movil) => { const i = g.moviles.indexOf(m); if (i >= 0) g.moviles.splice(i, 1); const L = pintor().lanzan, k = L.indexOf(m.L); if (k >= 0) L.splice(k, 1); m.tira(); }; for (const f of filasM) fuera(f.m); for (const m of sueltas) fuera(m); filasM = []; sueltas = []; for (const m of lejos ?? []) m.pon(0, -900, 0); X.fortin.pon(0, -400, 0); X.lamparas.forEach((q) => q.pon(0, -400, 0));
    },
    tira() { this.suelta(); for (const s of som.values()) s.dispose(); som.clear(); lejos = null; },
    lente(t, j, w, h) {
      const H0 = j.heroe, hy = M.altura(H0.x, H0.y), vu = 1 - ss(DURA - 2.5, DURA, t), q = ss(0, 3.3, t) * vu, r = ss(4.7, 8.6, t) * vu, az = Math.PI / 4 + Math.PI * q + 0.05 * Math.sin(t * 0.3) * q * (1 - r), al = mz(mz(0.5236, 0.36, q), 0.8, r), D = Math.exp(mz(mz(Math.log(150), Math.log(17.5), q), Math.log(122), r)), f0 = 2 * Math.atan(h / 22.63 / 2 / 150), fo = mz(mz(f0, 0.9, q), 0.95, r), ta = cel(2, -4), ade = 15 * q * (1 - r), S = Math.SQRT1_2;
      const bx = mz(H0.x, ta[0], r), by = mz(hy + mz(1.2, 2.7, q), 14, r), bz = mz(H0.y, ta[1], r); ojo.set(bx + ade * S, by, bz + ade * S); cam.fov = (fo * 180) / Math.PI; cam.aspect = w / h; cam.near = mz(0.6, 2, r); cam.far = 1400; cam.position.set(bx + Math.cos(al) * Math.cos(az) * D, by + Math.sin(al) * D, bz + Math.cos(al) * Math.sin(az) * D); cam.up.set(0, 1, 0); cam.lookAt(ojo); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
      const p = pintor() as any; p.lejania = ss(0.15, 1.9, t) * (1 - ss(DURA - 1.6, DURA - 0.1, t)); if (p.u.uLejosK) p.u.uLejosK.value = mz(0.5, 0.2, r); for (const f of filasM) hunde(f.m, Math.floor((f.n / 6) * ss(0, 1, (t - f.t) / CRECE)) * 6); return cam;
    },
  };
}
void calidad; void NEVE; void por; void pant;
