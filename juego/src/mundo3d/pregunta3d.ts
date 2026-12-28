// La pregunta de sí o no de la página del acto, en la misma losa de la pausa (losa3d.ts). `__menuSangreViejo` vuelve al marco de siempre.
import { E, W, H, SEGURO, pulso } from '../nucleo/lienzo';
import { T, IDI, envolver } from '../ui/comun';
import { textoGotico } from '../ui/texto_gotico';
import { Losa, suena } from './losa3d';
import { Canaletas, mideLetra } from './grabado3d';

class Pregunta extends Losa {
  can = new Canaletas(this.gra, 3); private foco = 1; private elegida = -1; private te = 0; private zonas: [number, number, number, number][] = []; private L: string[] = []; private yT = 0; private tam = 14; private ux = -1; private uy = -1;
  constructor(public txt: string, public si: () => void) { super(); }
  protected arma() {
    const { w, h, pt, f } = this, ta = E.tactil, uni = h / 362, sl = Math.max(SEGURO.l, SEGURO.r) * pt, S = [T('Sí', 'Yes'), T('No', 'No')]; let k = ta ? 1.75 * pt : 1.75 * uni; k = Math.max(1, Math.floor(k * 4) / 4); const lw = Math.round(Math.min(w - 2 * Math.max(10, sl), (ta ? 430 * pt : 330 * uni))), oj = Math.round(8 * k), alto = Math.round(11 * k), paso = Math.round(Math.max((ta ? 50 : 44) * pt, alto + 16 * k)); this.tam = ta ? 16 * pt * f : Math.max(14, Math.min(24, H * 0.028)); this.L = envolver(this.txt, lw * f - 44 * pt * f, this.tam); const lin = (this.tam * 1.34) / f, y1 = Math.round(8 * k + this.L.length * lin + 6 * k), yo = y1 + Math.round(oj * 0.6), yc = yo + Math.round(oj * 0.6 + 5 * k), lh = yc + paso + Math.round(6 * k), x0 = Math.round(w / 2 - lw / 2), y0 = Math.round((h - SEGURO.b * pt - lh) / 2), m = Math.round(w / 2) - x0; this.rect = [x0, y0, lw, lh]; this.ojo = [x0 + m, y0 + yo, Math.round(oj * 1.8)]; this.yT = y0 + 8 * k + lin * 0.5; const g = this.gra; g.empieza(lw, lh); const cx = Math.round(lw * 0.23); this.can.graba(S, [{ ops: [0, 1], cx: [m - cx, m + cx], yc, y: yc + Math.round((paso - alto) * 0.45) }], k, m, yo + Math.round(oj * 0.6), lh - 2, 91 + IDI); g.termina(x0, h - y0 - lh); void mideLetra; this.zonas = [[x0, y0 + yc - 4, lw / 2, paso + 8], [x0 + lw / 2, y0 + yc - 4, lw / 2, paso + 8]];
    const u = ta ? pt * 0.9 : uni, base = y0 + lh + 3 * u; this.velas = [{ x: x0 - 17 * u, y: base, r: 10 * u, h: 58 * u }, { x: x0 + lw + 18 * u, y: base, r: 10 * u, h: 40 * u }].map((q, i) => ({ ...q, k: this.velas[i]?.k ?? 0, d: 0, vd: 0, s: i * 2.3 + 1.1 }));
  }
  protected textos(_k: number, dy: number) { this.L.forEach((s, i) => textoGotico(s, W / 2, this.yT * this.f + dy + i * this.tam * 1.34, this.tam, { alin: 'center', medio: true, tono: 'hueso' as any })); }
  paso(dt: number): boolean {
    const manda = this.abre > 0.7 && this.elegida < 0 && !this.cierra, clic = E.clicIzq && manda; E.clicIzq = E.clicDer = false; if (manda) { const s = this.zonas.findIndex((c) => this.en(c)), mo = Math.abs(E.x - this.ux) + Math.abs(E.y - this.uy) > 0.5; this.ux = E.x; this.uy = E.y; if (s >= 0 && (mo || clic)) this.foco = s; if (pulso('ArrowLeft') || pulso('a')) this.foco = 0; if (pulso('ArrowRight') || pulso('d')) this.foco = 1; if (pulso('Escape')) { this.foco = 1; this.elegida = 1; this.te = 0; } else if ((clic && s >= 0) || pulso('Enter')) { this.elegida = this.foco; this.te = 0; suena('fuego_lanzar', { vol: 0.2, tono: 1.1 }); suena('click', { vol: 0.6, tono: 0.6 }); } }
    if (this.elegida >= 0 && !this.cierra && (this.te += dt) > 0.2) this.cierra = true; this.can.paso(dt, this.foco, this.elegida); this.cuadro(dt, manda); if (!this.cierra) this.zonas.forEach((c, i) => this.anota(i ? 'pregunta_no' : 'pregunta_si', c)); if (this.cierra && this.abre <= 0) { if (this.elegida === 0) this.si(); return true; } return false;
  }
}
let Q: Pregunta | null = null;
export const enPregunta3d = () => !!Q;
/** Un cuadro de la pregunta (la abre sola la primera vez, sobre lo que haya pintado). True cuando ya se contestó: `si` ya corrió si fue que sí. */
export function pasoPregunta3d(dt: number, txt: string, si: () => void): boolean { if (!Q) { Q = new Pregunta(txt, si); Q.captura(); suena('s_chapuzon', { vol: 0.3, tono: 0.5 }); } if (Q.paso(Math.min(dt, 0.1))) { cierraPregunta3d(); return true; } return false; }
export function cierraPregunta3d() { if (Q) { const v = Q; Q = null; try { v.tira(); } catch { /* era de otra tarjeta */ } } }
