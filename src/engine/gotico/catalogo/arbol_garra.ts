// El árbol muerto que se cierra como una garra (nació en el camposanto de Santa Oria). Aparte desde el 25 dic 2026: ahora son también los árboles secos, los quemados, el de la
// jaula y el de las telarañas. Devuelve por dónde van el tronco, los brazos y los dedos.
import type { Arma } from '../objeto';
import type { Comp, V3 } from '../render';
import type { G } from '../kit_muerte';

const TAU = Math.PI * 2;
/** Curva que sale de `p` con rumbo `az`, sube con `el0` y se va doblando `curl` (se cierra como un dedo). */
export function curva(p: V3, az: number, el0: number, curl: number, L: number, n: number, bamb: number, a: Arma, gira = 0): V3[] {
  const pts: V3[] = [p];
  let q = p;
  for (let i = 1; i <= n; i++) {
    const s = i / n, el = el0 - curl * s * s, az2 = az + gira * s * s + Math.sin(s * 5 + bamb) * 0.25 + (a.r() - 0.5) * 0.2;
    const d: V3 = [Math.cos(az2) * Math.cos(el), Math.sin(az2) * Math.cos(el), Math.sin(el)];
    q = [q[0] + d[0] * L / n, q[1] + d[1] * L / n, q[2] + d[2] * L / n];
    pts.push(q);
  }
  return pts;
}
/** Lo que se sabe del árbol después de armarlo: el tronco, cada brazo con sus dedos y las puntas (para colgar, posar o tejer entre ellas). */
export interface Garra { puntas: V3[]; tronco: V3[]; brazos: { br: V3[]; dedos: V3[][]; r: number }[]; radio: (t: number) => number }
export function garra(g: G, alto: number, gr: number, o: { tor: number; brazos: number; inclina?: number; partido?: boolean; mat?: string; /** cuánto se abren (0 sube, 1 tendido) */ abre?: number; /** largo de los brazos */ L?: number; dedos?: number; sinRaices?: boolean; /** grueso de los brazos respecto del de siempre */ fino?: number }): Garra {
  const a = g.a, cs: Comp[] = [], nT = 7, hT = alto * (o.partido ? 0.5 : 0.46), fase = a.r() * TAU, inc = o.inclina ?? 0, puntas: V3[] = [], brazos: Garra['brazos'] = [];
  const tr: V3[] = [];
  for (let i = 0; i <= nT; i++) { const t = i / nT; tr.push([Math.sin(t * 3 + fase) * 5 * o.tor + inc * t * t * hT, Math.cos(t * 2.4 + fase) * 4 * o.tor, t * hT - (i === 0 ? 2 : 0)]); }
  const rad = (t: number) => gr * (1 - t * 0.5 + Math.max(0, 0.25 - t) * 1.6);
  for (let i = 1; i <= nT; i++) cs.push(g.hu(tr[i - 1], tr[i], rad((i - 1) / nT), rad(i / nT)));
  // vetas que se retuercen alrededor del tronco
  for (let k = 0; k < 3; k++) for (let i = 0; i < nT; i++) {
    const t0 = i / nT, t1 = (i + 1) / nT, a0 = (k * TAU) / 3 + t0 * TAU * 0.9 * o.tor + fase, a1 = (k * TAU) / 3 + t1 * TAU * 0.9 * o.tor + fase;
    cs.push(g.hu([tr[i][0] + Math.cos(a0) * rad(t0) * 0.78, tr[i][1] + Math.sin(a0) * rad(t0) * 0.78, tr[i][2]], [tr[i + 1][0] + Math.cos(a1) * rad(t1) * 0.78, tr[i + 1][1] + Math.sin(a1) * rad(t1) * 0.78, tr[i + 1][2]], gr * 0.32 * (1 - t0 * 0.4), gr * 0.32 * (1 - t1 * 0.4), { k: gr * 0.3 }));
  }
  // raíces que agarran el piso
  const nr = 5 + Math.floor(a.r() * 3);
  if (!o.sinRaices) for (let i = 0; i < nr; i++) { const an = (i / nr) * TAU + a.r() * 0.6, Lr = gr * (2.6 + a.r() * 1.8); const m: V3 = [Math.cos(an) * Lr * 0.5, Math.sin(an) * Lr * 0.5, gr * 0.35]; cs.push(g.hu([Math.cos(an) * gr * 0.3, Math.sin(an) * gr * 0.3, gr * 1.5], m, gr * 0.55, gr * 0.32), g.hu(m, [Math.cos(an + 0.35) * Lr, Math.sin(an + 0.35) * Lr, -0.8], gr * 0.32, 0.5)); }
  const cima = tr[nT];
  if (o.partido) for (let i = 0; i < 5; i++) { const an = a.r() * TAU; cs.push(g.hu([cima[0] + Math.cos(an) * gr * 0.3, cima[1] + Math.sin(an) * gr * 0.3, cima[2] - 2], [cima[0] + Math.cos(an) * gr * 0.35, cima[1] + Math.sin(an) * gr * 0.35, cima[2] + 4 + a.r() * 10], gr * 0.25, 0.3)); }
  // brazos: suben, se abren y en la punta se cierran en dedos ganchudos
  const nb = o.brazos;
  for (let i = 0; i < nb; i++) {
    const t = o.partido ? 0.45 + a.r() * 0.5 : 0.62 + (i / nb) * 0.38, base = tr[Math.min(nT, Math.round(t * nT))];
    const az = (i / nb) * TAU + fase + a.r() * 0.5, Lb = alto * (0.3 + a.r() * 0.12) * (o.L ?? 1), r0 = gr * 0.58 * (o.fino ?? 1);
    const br = curva(base, az, (0.5 + a.r() * 0.35) * (1 - (o.abre ?? 0) * 0.8), -0.45, Lb, 4, a.r() * 6, a);
    for (let k = 1; k < br.length; k++) cs.push(g.hu(br[k - 1], br[k], r0 * (1 - (k - 1) / 4 * 0.5), r0 * (1 - k / 4 * 0.5)));
    const mano = br[br.length - 1], rd = r0 * 0.48, nd = 3 + Math.floor(a.r() * 2) + (o.dedos ?? 0), ds: V3[][] = [];
    for (let d = 0; d < nd; d++) {
      const sp = d - (nd - 1) / 2, azd = az + sp * 0.62 + (a.r() - 0.5) * 0.2;
      const dedo = curva(mano, azd, 1.05 + a.r() * 0.3, 2.3 + a.r() * 0.5, Lb * (0.62 + a.r() * 0.2), 5, a.r() * 6, a, -sp * 0.9);
      for (let k = 1; k < dedo.length; k++) cs.push(g.hu(dedo[k - 1], dedo[k], rd * (1 - (k - 1) / 5 * 0.7), Math.max(0.35, rd * (1 - k / 5 * 0.85))));
      puntas.push(dedo[2]); ds.push(dedo);
    }
    brazos.push({ br, dedos: ds, r: r0 });
    // ramitas secas a mitad de brazo
    const mid = br[2], ram = curva(mid, az + (a.r() < 0.5 ? 1 : -1) * 0.9, 0.9, 1.6, Lb * 0.35, 3, 1, a);
    for (let k = 1; k < ram.length; k++) cs.push(g.hu(ram[k - 1], ram[k], r0 * 0.35 * (1 - (k - 1) / 3 * 0.6), Math.max(0.35, r0 * 0.35 * (1 - k / 3 * 0.8))));
  }
  if (!o.partido) { const top = curva(cima, fase, 1.35, 1.1, alto * 0.28, 4, 2, a); for (let k = 1; k < top.length; k++) cs.push(g.hu(top[k - 1], top[k], gr * 0.45 * (1 - (k - 1) / 4 * 0.6), Math.max(0.4, gr * 0.45 * (1 - k / 4 * 0.85)))); }
  g.masa(cs, { mat: o.mat ?? 'abo_corteza', suave: Math.max(1.2, gr * 0.3) });
  return { puntas, tronco: tr, brazos, radio: rad };
}
