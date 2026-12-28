// La pausa de la página del acto: el mundo se ahoga en sangre y sale la losa con lo que se puede hacer cavado en la piedra (losa3d.ts). Hace lo mismo que el panel de siempre (`opsPausa` en ui/juego_ui.ts). `__menuSangreViejo` vuelve al panel de hierro.
import { ctx, E, W, H, SEGURO, pulso } from '../nucleo/lienzo';
import { T, IDI, texto, envolver } from '../ui/comun';
import { textoGotico } from '../ui/texto_gotico';
import { Losa, ss, suena, type Foto } from './losa3d';
import { Canaletas, mideLetra } from './grabado3d';

export interface OpPausa { id: string; /** cavada: corta */ s: [string, string]; /** lo que hace, en el pie */ ayuda: [string, string]; fn: () => void; /** se queda abierta después */ sigue?: boolean }
class Pausa extends Losa {
  can = new Canaletas(this.gra, 3); foco = 0; elegida = -1; te = 0; dicho: [string, string] | null = null; private tDicho = 0; private yT = 0; private yS = 0; private yA = 0; private zonas: [number, number, number, number][] = []; private ux = -1; private uy = -1;
  constructor(public ops: OpPausa[]) { super(); }
  protected arma() {
    const { w, h, pt } = this, ta = E.tactil, S = this.ops.map((o) => o.s[IDI ? 1 : 0]), filas = Math.ceil(S.length / 2), uni = h / 362, st = SEGURO.t * pt, sb = SEGURO.b * pt, sl = Math.max(SEGURO.l, SEGURO.r) * pt; let k = ta ? 1.75 * pt : 1.5 * uni; k = Math.max(1, Math.floor(k * 4) / 4); const med = Math.round(w / 2), ancha = () => Math.max(...S.map((s) => mideLetra(s, k).w)); while (k > 1 && 2 * ancha() + 60 * uni > w - 2 * sl - 16) k -= 0.25;
    const alto = Math.round(11 * k), paso = Math.round(Math.max((ta ? 46 : 40) * pt, alto + 13 * k * 0.8)), oj = Math.round(8 * k), k2 = Math.max(1, Math.round(k * 5) / 4), cab = Math.round(6 * k + 11 * k2 + 5 * k + oj * 1.5 + 4 * k), pie = Math.round((ta ? 40 : 84) * Math.max(pt, uni * 0.5)), lh = cab + filas * paso + Math.round(4 * k) + pie, an = ancha(), cx = Math.round(an / 2 + 15 * k), lw = Math.min(w - 2 * Math.max(6, sl * 0.6), Math.round(2 * (cx + an / 2) + 24 * k)), x0 = Math.round(w / 2 - lw / 2), y0 = Math.max(Math.round(st + 4), Math.round((h - sb - lh) / 2)); this.rect = [x0, y0, lw, lh]; const g = this.gra, m = med - x0; g.empieza(lw, lh);
    const tt = T('Pausa', 'Paused'), mt = mideLetra(tt, k2), yT = Math.round(6 * k); g.palabra({ s: tt, x: Math.round(m - mt.w / 2), y: yT, k: k2, id: 1 }); g.estado(1, 0, 0, 0, 0.9); const yo = yT + Math.round(11 * k2 + 5 * k + oj * 0.62), y1 = yo + Math.round(oj * 0.62); this.ojo = [med, y0 + yo, Math.round(oj * 1.9)];
    const F = Array.from({ length: filas }, (_, r) => { const L = [r * 2, r * 2 + 1].filter((i) => i < S.length), yc = cab + r * paso; return { ops: L, cx: L.length > 1 ? [m - cx, m + cx] : [m], yc, y: yc + Math.round((paso - alto) * 0.42) }; }); this.can.graba(S, F, k, m, y1, lh - 4, 517 + IDI * 13); g.termina(x0, h - y0 - lh);
    this.zonas = S.map((_, i) => { const r = Math.floor(i / 2), sola = i === S.length - 1 && !(i % 2); return [sola ? med - lw / 4 : i % 2 ? med : x0, y0 + cab + r * paso, lw / 2, paso]; }); const yb = cab + filas * paso + Math.round(2 * k); this.boceles = [-1, y0 + yb]; this.yT = y0 + yT; this.yS = y0; this.yA = y0 + yb + Math.round(3 * k); this.foco = Math.min(this.foco, S.length - 1);
    const re = x0 - sl * 0.2, u = ta ? pt * 0.95 : uni, base = Math.min(h - 2, y0 + lh + Math.round(3 * u)); this.velas = [{ x: re - 17 * u, y: base, r: 11 * u, h: 74 * u }, { x: re - 38 * u, y: base - 4 * u, r: 9 * u, h: 40 * u }, { x: w - re + 18 * u, y: base, r: 11 * u, h: 52 * u }, { x: w - re + 40 * u, y: base - 5 * u, r: 9 * u, h: 86 * u }].map((q, i) => ({ ...q, k: this.velas[i]?.k ?? 0, d: 0, vd: 0, s: i * 1.7 + 0.6 })); void yT;
  }
  protected textos(_k: number, dy: number) {
    const f = this.f, ta = E.tactil, l = f * this.pt, o = this.ops[this.foco], lw = this.rect[2], y = this.yA * f + dy, tam = ta ? 13.5 * l : Math.max(12, Math.min(19, H * 0.0235)), q = this.dicho ?? o?.ayuda; if (q) textoGotico(q[IDI ? 1 : 0], W / 2, y + tam * (ta ? 0.95 : 0.7), tam, { alin: 'center', medio: true, tono: (this.dicho ? 'oro' : 'hueso') as any, max: lw * f - 30 * l });
    if (!ta) { const t2 = Math.max(11, tam * 0.72), L = envolver(T('Clic izquierdo camina y ataca · clic derecho usa la habilidad · 1-4 pociones · I inventario · C personaje · T habilidades · Q misiones · J libro de Odrán · K códice · Tab mapa · Alt muestra el botín · R correr o caminar · Shift ataca sin moverte · B portal al campamento', 'Left click walks and attacks · right click uses the skill · 1-4 potions · I inventory · C character · T skills · Q quests · J book of Odran · K codex · Tab map · Alt shows loot · R run or walk · Shift attacks in place · B portal to camp'), lw * f - 40, t2).slice(0, 4); L.forEach((s, i) => texto(s, W / 2, y + tam * 2.1 + i * (t2 + 2), { alin: 'center', tam: t2, color: '#d2c29c', sombra: true })); }
    texto(`${T('Versión', 'Version')} ${__VERSION__.split('-')[0]}`, W - Math.max(10, (SEGURO.r * l) / 2 + 6), H - Math.max(6, (SEGURO.b * l) / 2), { alin: 'right', tam: ta ? 9 * l : 10, color: '#8a6a58', sombra: true }); void this.yT; void this.yS;
  }
  paso(dt: number): boolean {
    const manda = this.abre > 0.7 && this.elegida < 0 && !this.cierra, clic = E.clicIzq && manda; E.clicIzq = E.clicDer = false; const n = this.ops.length; if (this.tDicho > 0 && (this.tDicho -= dt) <= 0) this.dicho = null;
    if (manda) { const s = this.zonas.findIndex((c) => this.en(c)), mo = Math.abs(E.x - this.ux) + Math.abs(E.y - this.uy) > 0.5; this.ux = E.x; this.uy = E.y; if (s >= 0 && (mo || clic) && s !== this.foco) { this.foco = s; if (!E.tactil) suena('click', { vol: 0.18, tono: 0.55 }); } const va = (d: number) => { this.foco = (this.foco + d + n) % n; suena('click', { vol: 0.22, tono: 0.55 }); }; if (pulso('ArrowRight') || pulso('d')) va(1); if (pulso('ArrowLeft') || pulso('a')) va(-1); if (pulso('ArrowDown') || pulso('s')) va(this.foco + 2 < n ? 2 : 1); if (pulso('ArrowUp') || pulso('w')) va(this.foco >= 2 ? -2 : -1); if ((clic && s >= 0) || pulso('Enter') || pulso(' ')) { this.elegida = this.foco; this.te = 0; suena('fuego_lanzar', { vol: 0.22, tono: 1.1 }); suena('click', { vol: 0.6, tono: 0.6 }); } if (pulso('Escape')) { this.cierra = true; suena('click', { vol: 0.4, tono: 0.5 }); } }
    if (this.elegida >= 0) { this.te += dt; const o = this.ops[this.elegida]; if (this.te > (o.sigue ? 0.3 : 0.22)) { this.elegida = -1; if (o.sigue) o.fn(); else { this.sale = o.fn; this.cierra = true; this.va = o.id === 'pausa_opciones'; } } }
    this.can.paso(dt, this.foco, this.elegida); this.cuadro(dt, manda); if (!this.cierra) this.zonas.forEach((c, i) => this.anota(this.ops[i].id, c)); void ctx; void ss; if (this.cierra && this.abre <= 0) { const f = this.sale; this.sale = null; f?.(); return true; } return false;
  }
  private sale: (() => void) | null = null;
  /** Una línea en el pie por un rato (guardado, informe listo). */
  dice(q: [string, string]) { this.dicho = q; this.tDicho = 2.4; }
}
let P: Pausa | null = null;
export const enPausa3d = () => !!P;
/** Abre la pausa: lo que haya pintado en el lienzo en este momento es lo que queda ahogado detrás. */
export function abrePausa3d(ops: OpPausa[], de: Foto | null = null) { cierraPausa3d(); P = new Pausa(ops); P.captura(de); if (!de) suena('s_chapuzon', { vol: 0.35, tono: 0.5 }); suena('libro_latido', { vol: 0.3, tono: 0.7 }); (globalThis as any).__pausa3d = P; }
export const fotoPausa3d = (): Foto | null => P?.fotos ?? null;
export const dicePausa3d = (q: [string, string]) => P?.dice(q);
/** Un cuadro. Devuelve true cuando ya se fue. */
export function pasoPausa3d(dt: number): boolean { if (!P) return true; if (P.paso(Math.min(dt, 0.1))) { cierraPausa3d(); return true; } return false; }
export function cierraPausa3d() { if (P) { const v = P; P = null; try { v.tira(); } catch { /* era de otra tarjeta */ } (globalThis as any).__pausa3d = null; } }
