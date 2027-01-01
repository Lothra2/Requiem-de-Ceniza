// El HUD pintado del teléfono y el iPad (23 dic 2026). Las mismas medidas de dedo que la arcada (disposicionForja), con las piezas pintadas de hud_pintado.ts y sin
// una sola caja de piedra: los orbes en su aro de hierro con la gárgola y el monje chicos encima, cuatro frascos parados sobre un dintel fino que es la experiencia,
// la Marca al medio, los poderes en aros con la luz de su elemento y los botones de arriba en placas remachadas. Lo que no es figura es mundo.
import { ctx, E, H, RES, ESCALA } from '../nucleo/lienzo';
import { ui, COLOR_POCION } from './juego_ui';
import { hud } from './hud_rects';
import { msg, type Juego } from '../juego/mundo';
import { cant, tiposCinturon } from '../juego/heroe';
import type { Habilidad } from '../datos/clases';
import { iconoPixel } from './forja_habilidad';
import { pulsoHud, type Pulso } from './forja_viva';
import { ayudaReliquia } from './forja_reliquia';
import { malesOrbe } from './reglas_ui';
import { reliquiaPintada } from './reliquia_pintada';
import type { DispForja } from './hud_forja_tactil';
import { orbesVivos } from './hud_pintado';
import { nueve, lienzo, sombraDe, medida, brillo, colorDe, dintelDe, oroVivo, xpSuave, chapaNivel, brasasMarca, frascoPintado, placaCifra, cifraForjada, anchoForjado, signo, negro, sello, ponSello as pon } from './hud_piezas';

type Rect = [number, number, number, number];
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), TAU = Math.PI * 2;
/** Puntos CSS a puntos del aparato. */
const u = (pt: number) => pt * RES / Math.max(0.1, ESCALA);
const dentroR = (r: Rect) => E.x >= r[0] && E.x < r[0] + r[2] && E.y >= r[1] && E.y < r[1] + r[3];

const enAparato = (f: () => void) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; try { f(); } finally { ctx.restore(); } };

let tAyuda = -9;
/** Los orbes, la Marca, la experiencia y la reliquia. Pone los rectángulos del HUD como la arcada. */
export function dibujarBasePintada(j: Juego, P: DispForja, t: number) {
  const h = j.heroe, d = h.d, V: Pulso = pulsoHud(j, t), tel = P.tel, viva = 1 - V.muerto, rx = P.O / 2 * RES + u(8), eA = rx / 147, Rg = 115 * eA, [vx, vy] = [P.orbV[0] * RES, P.orbV[1] * RES], [mx, my] = [P.orbM[0] * RES, P.orbM[1] * RES];
  const eG = u(tel ? 45 : 66) / 257, eM = u(tel ? 45 : 68) / 252, eP = u(tel ? 12 : 16) / 98, dif = u(5);
  enAparato(() => {
    const pega = orbesVivos(j, V, Rg + u(1), t), aro = sello('aro', eA, dif), puas = (x: number, y: number) => { for (const a of [-1, 1, 2]) { const an = a * Math.PI / 2; pon(sello('pua', eP, 0, an), x + Math.sin(an) * (rx - u(3)), y - Math.cos(an) * (rx - u(3))); } };
    // ---- la sangre, con la gárgola encima
    pega('v', vx, vy); puas(vx, vy); pon(aro, vx, vy); const gx = vx - u(1), gy = vy - rx + u(3), g = medida('gargola'); pon(sello('gargola', eG, dif), gx, gy); if (V.lat > 0.01) brillo(vx, vy, rx * 1.9, '255,28,16', 0.45 * V.lat);
    if (viva > 0.05) for (const [a, b] of g.ojos ?? []) { const q = (0.5 + 0.16 * Math.sin(t * 2.3) + V.lat * 0.6 + V.jefe * 0.25) * viva, ox = gx + (a - g.ancla![0]) * eG, oy = gy + (b - g.ancla![1]) * eG; brillo(ox, oy, u(6), '255,72,20', q * 0.8); ctx.fillStyle = `rgba(255,${Math.round(150 + 70 * V.lat)},70,${cl(q + 0.2)})`; ctx.beginPath(); ctx.arc(ox, oy, Math.max(0.9, u(0.75)), 0, 7); ctx.fill(); }
    malesOrbe(j, vx, vy, Rg / 2, 2, t);
    // ---- el maná, con el monje detrás del aro (su vela es el maná)
    const m = cl((V.kM - 0.03) / 0.25) * viva, wx = mx - 38 * eM, wy = my - rx - 56 * eM, par = 0.90 + 0.06 * Math.sin(t * 9.3) + 0.05 * Math.sin(t * 23.7); pon(sello('monje', eM, dif), wx, wy); if (m < 0.995) { ctx.globalAlpha = 1 - m; pon(sello('monje0', eM), wx, wy); ctx.globalAlpha = 1; } if (m > 0.02) { const av = ((globalThis as any).__momentos3d?.avivado() ?? 0) as number; brillo(wx, wy - u(3), u(24) * (0.7 + 0.3 * m) * (1 + 0.9 * av), '255,150,60', (0.42 + 0.5 * av) * m * par); }
    pega('m', mx, my); puas(mx, my); pon(aro, mx, my); if (V.subio > 0) for (const [x, y] of [[vx, vy], [mx, my]]) brillo(x, y, rx * 1.9, '255,190,90', 0.35 * V.subio);
    // ---- el dintel de la experiencia, donde se paran los frascos
    const c0 = P.celdas[0], c3 = P.celdas[3], hD = u(tel ? 9 : 11), x0 = c0[0] * RES - u(13), w = (c3[0] + c3[2]) * RES + u(13) - x0, y0 = (c0[1] + c0[3]) * RES - u(2), D = dintelDe(w, hD); { const s = sombraDintel(D, u(4)); ctx.drawImage(s, Math.round(x0 - u(8)), Math.round(y0 - u(8))); } const [cx, cy] = [P.marca[0] * RES, P.marca[1] * RES - u(2)], rR = P.marca[2] * RES + u(5);
    oroVivo(D, Math.round(x0), Math.round(y0), xpSuave(d.nivel >= 100 ? 1 : V.kxp, V.dt), t, V.subio, [cx, cy, rR * 0.96]); P.xp[0] = x0 / RES; P.xp[1] = y0 / RES; P.xp[2] = w / RES; P.xp[3] = hD / RES;
    // ---- la Marca
    const rv = rR * 113.5 / 150; ctx.fillStyle = '#0a0504'; ctx.beginPath(); ctx.arc(cx, cy, rv + 1, 0, 7); ctx.fill(); ctx.globalAlpha = cl(0.62 + 0.38 * V.brasa); pon(sello('rosV', rv / 113.5), cx, cy); ctx.globalAlpha = 1; brillo(cx, cy, rv * 1.05, '255,90,26', 0.14 + 0.42 * V.brasa); pon(sello('ros', rR / 150, dif), cx, cy); chapaNivel(cx, cy, rv * 0.50, d.nivel, V.subio, u(tel ? 10.5 : 12)); brasasMarca(cx, cy, rR, u(0.55), V); (globalThis as any).__marcaHud = [cx / RES, cy / RES, rR / RES];
    // ---- la reliquia de la clase, sin caja: solo una sombra que la despega del piso
    { const r = P.reliquia, X = r[0] * RES, Y = r[1] * RES - u(3), Wd = r[2] * RES, Hd = r[3] * RES, g2 = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); g2.addColorStop(0, 'rgba(0,0,0,.52)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); ctx.save(); ctx.translate(X + Wd / 2, Y + Hd / 2); ctx.scale(Wd * 0.46, Hd * 0.95); ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(0, 0, 1, 0, 7); ctx.fill(); ctx.restore(); reliquiaPintada(j, X, Y, Wd, Hd, t); }
    // ---- los números, siempre a la vista (en el dedo no hay ratón que pase por encima)
    { const al = u(tel ? 9.5 : 11); cifraForjada(String(Math.ceil(h.vida)), vx, vy + Rg * 0.60, al, 'hueso'); cifraForjada(String(Math.floor(h.mana)), mx, my + Rg * 0.60, al, 'hueso'); }
    // ---- con el héroe caído se apaga todo menos la Marca
    if (V.muerto > 0.01) { ctx.globalAlpha = 0.62 * V.muerto; ctx.fillStyle = '#000'; for (const [x, y] of [[vx, vy], [mx, my]]) { ctx.beginPath(); ctx.arc(x, y, Rg, 0, 7); ctx.fill(); const s = sello('aro', eA, dif); ctx.drawImage(negro(s.c), Math.round(x - s.ax), Math.round(y - s.ay)); } ctx.globalAlpha = 1; brillo(cx, cy, rv * 1.6, '255,80,24', 0.6 * V.muerto); }
  });
  hud.orbes = P.orbes; hud.casaVida = P.casaV; hud.casaMana = P.casaM; hud.reliquia = P.reliquiaToque; (window as any).__celdasCinturon = P.celdas; (window as any).__hudPulso = V;
  if (P.casaMarca) { hud.casaMarca = P.casaMarca; (window as any).__marcaAlto = H - P.casaMarca[1]; (window as any).__marcaAncho = P.casaMarca[2]; if (dentroR(P.casaMarca)) ui.sobreUI = true; } else (window as any).__marcaAlto = 0;
  if (dentroR(P.reliquiaToque)) { ui.sobreUI = true; if (E.clicIzq) { E.clicIzq = false; const ay = ayudaReliquia(d.clase, true); if (ay && t - tAyuda > 3) { tAyuda = t; msg(j, ay, '#e0d0a0'); } } }
  if (dentroR(P.casaV) || dentroR(P.casaM)) ui.sobreUI = true;
}
let somD: { d: unknown; c: HTMLCanvasElement } | null = null;
function sombraDintel(D: { w: number; h: number; piedra: HTMLCanvasElement }, dif: number): HTMLCanvasElement { if (somD?.d === D) return somD.c; const m = Math.round(u(8)), [c, g] = lienzo(D.w + m * 2, D.h + m * 2); g.drawImage(D.piedra, m, m); const s = sombraDe(c, dif, 0.7, 1); somD = { d: D, c: s }; return s; }

/** Una poción en su cuna, parada sobre el dintel, con cuántas quedan. */
export function pocionPintada(j: Juego, i: number, r: Rect, apretado: boolean) {
  const d = j.heroe.d, o = d.cinturon[i], n = o ? Math.min(4, cant(o)) : 0, col = COLOR_POCION[(o?.pocion ?? tiposCinturon(d)[i]) as keyof typeof COLOR_POCION], p = medida('frasco'); enAparato(() => {
    const alto = r[3] * RES + u(5), e = alto / p.h, f = frascoPintado(n ? col : null, n, e), X = (r[0] + r[2] / 2) * RES, Y = (r[1] + r[3]) * RES + (apretado ? u(1) : 0); if (!n) ctx.globalAlpha = 0.66; ctx.drawImage(f, Math.round(X - f.width / 2), Math.round(Y - f.height)); ctx.globalAlpha = 1;
    if (n) { const v = parseInt(col.slice(1), 16); brillo(X, Y - alto * 0.46, alto * (apretado ? 0.62 : 0.42), `${(v >> 16) & 255},${(v >> 8) & 255},${v & 255}`, 0.18 + 0.04 * Math.sin(j.t * 2 + i) + (apretado ? 0.4 : 0)); placaCifra(String(n), X + alto * 0.27, Y - alto * 0.16, u(9), 'oro'); } });
}

const lista = new Map<string, number>(), cargando = new Set<string>();
export interface MedP { id?: string; hb?: Habilidad; apagado?: boolean; apretado?: boolean; principal?: boolean; recarga?: number; segundos?: number; falta?: number; furia?: boolean; signo?: string; rojo?: boolean }
/** Un poder en su aro de hierro: la luz del canto dice el elemento, la recarga gira en sombra con sus segundos, y al quedar listo destella. */
export function medallonPintado(cx: number, cy: number, d: number, o: MedP) {
  const ahora = performance.now(); enAparato(() => {
    const X = Math.round(cx * RES), Y = Math.round(cy * RES), r = d / 2 * RES * (o.apretado ? 0.95 : 1) + u(1), eA = r / 147, ri = 115 * eA, rec = cl(o.recarga ?? 0), col = o.signo ? (o.rojo ? '230,50,24' : '150,166,190') : o.hb ? colorDe(o.hb) : '120,110,96', listo = !rec && !o.falta && !o.furia && !o.apagado && (o.hb || o.signo);
    const osc = ctx.createRadialGradient(X, Y, ri * 0.4, X, Y, r * 1.3); osc.addColorStop(0, 'rgba(0,0,0,.75)'); osc.addColorStop(0.75, 'rgba(0,0,0,.5)'); osc.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = osc; ctx.beginPath(); ctx.arc(X, Y, r * 1.3, 0, 7); ctx.fill(); if (listo && !o.signo) brillo(X, Y, r * (o.principal ? 1.55 : 1.42), col, o.principal ? 0.30 + 0.06 * Math.sin(ahora / 420) : 0.22);
    ctx.save(); ctx.beginPath(); ctx.arc(X, Y, ri + 1, 0, 7); ctx.clip(); ctx.fillStyle = '#0a0808'; ctx.fillRect(X - ri - 1, Y - ri - 1, ri * 2 + 2, ri * 2 + 2);
    if (o.hb && !o.signo) { const s = Math.max(8, Math.round(ri * 2)); ctx.imageSmoothingEnabled = false; ctx.drawImage(iconoPixel(o.hb, s, !!o.apagado), Math.round(X - s / 2), Math.round(Y - s / 2)); ctx.imageSmoothingEnabled = true; }
    else if (o.signo) { const g = ctx.createRadialGradient(X, Y - ri * 0.3, 0, X, Y, ri); g.addColorStop(0, o.rojo ? '#5a1a10' : '#2c323c'); g.addColorStop(1, '#0b0a0c'); ctx.fillStyle = g; ctx.fillRect(X - ri, Y - ri, ri * 2, ri * 2); const s = signo(o.signo, ri * 0.52, o.apretado ? 2 : 1); ctx.drawImage(s, Math.round(X - s.width / 2), Math.round(Y - s.height / 2)); }
    else { ctx.strokeStyle = `rgba(214,190,140,${o.apretado ? 0.95 : 0.5})`; ctx.lineWidth = Math.max(1.5, u(1.6)); const q = ri * 0.34; ctx.beginPath(); ctx.moveTo(X - q, Y); ctx.lineTo(X + q, Y); ctx.moveTo(X, Y - q); ctx.lineTo(X, Y + q); ctx.stroke(); }
    if (rec > 0) { ctx.fillStyle = 'rgba(4,3,3,.58)'; ctx.fillRect(X - ri, Y - ri, ri * 2, ri * 2); ctx.beginPath(); ctx.moveTo(X, Y); ctx.arc(X, Y, ri * 1.1, -Math.PI / 2 + (1 - rec) * TAU, -Math.PI / 2 + TAU); ctx.closePath(); ctx.fillStyle = 'rgba(0,0,0,.42)'; ctx.fill(); }
    if (o.furia && !rec) { ctx.fillStyle = 'rgba(120,10,6,.55)'; ctx.fillRect(X - ri, Y - ri, ri * 2, ri * 2); } if (o.falta) { ctx.fillStyle = 'rgba(6,14,70,.6)'; ctx.fillRect(X - ri, Y - ri, ri * 2, ri * 2); } if (o.apretado) { ctx.fillStyle = 'rgba(255,232,180,.22)'; ctx.fillRect(X - ri, Y - ri, ri * 2, ri * 2); }
    const vid = ctx.createRadialGradient(X, Y, ri * 0.6, X, Y, ri); vid.addColorStop(0, 'rgba(0,0,0,0)'); vid.addColorStop(1, 'rgba(0,0,0,.62)'); ctx.fillStyle = vid; ctx.fillRect(X - ri, Y - ri, ri * 2, ri * 2); ctx.restore();
    pon(sello('aro', eA, u(3)), X, Y); if (o.principal) for (const a of [-0.9, 0.9, Math.PI]) pon(sello('pua', u(11) / 98, 0, a), X + Math.sin(a) * (r - u(3)), Y - Math.cos(a) * (r - u(3)));
    if (listo) { ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = Math.max(1, u(1.4)); ctx.strokeStyle = `rgba(${col},${o.signo ? 0.5 : 0.85})`; ctx.beginPath(); ctx.arc(X, Y, ri + u(0.4), 0, 7); ctx.stroke(); ctx.lineWidth = u(3.6); ctx.strokeStyle = `rgba(${col},${o.signo ? 0.12 : 0.24})`; ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; }
    if (rec > 0 && o.segundos !== undefined) cifraForjada(o.segundos >= 9.5 ? String(Math.round(o.segundos)) : o.segundos.toFixed(1), X, Y, r * 0.62, 'hueso'); else if (o.falta) cifraForjada(String(Math.ceil(o.falta)), X, Y, r * 0.55, 'hierro');
    if (o.id) { if (rec > 0) cargando.add(o.id); else if (cargando.delete(o.id)) lista.set(o.id, ahora); const e = (ahora - (lista.get(o.id) ?? -1e9)) / 420; if (e < 1) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(${col},${(1 - e) * 0.95})`; ctx.lineWidth = u(1) + (1 - e) * u(2.4); ctx.beginPath(); ctx.arc(X, Y, r * (1 + e * 0.42), 0, 7); ctx.stroke(); brillo(X, Y, r * 1.2, '255,240,206', (1 - e) * 0.7); ctx.globalCompositeOperation = 'source-over'; } }
  });
}
/** El nombre de Golpe y Poder: solo los primeros niveles, forjado y sin tablilla. */
export function nombrePintado(txt: string, cx: number, cy: number) { enAparato(() => { const al = u(8), w = anchoForjado(txt, al); void w; placaCifra(txt, cx * RES, cy * RES + u(3), al, 'oro'); }); }

const placas = new Map<string, HTMLCanvasElement>();
/** Una placa de hierro remachada con su signo de latón (los botones de arriba). */
export function placaPintada(r: Rect, id: string, apretado: boolean, encendido = false) {
  enAparato(() => { const w = Math.round(r[2] * RES), h = Math.round(r[3] * RES), k = `${w}x${h}`, m = Math.ceil(u(6)); let c = placas.get(k); if (!c) { const [b, g] = lienzo(w + m * 2, h + m * 2), q = u(1.5); { const gr = g.createLinearGradient(0, m, 0, m + h); gr.addColorStop(0, 'rgba(34,30,30,.94)'); gr.addColorStop(1, 'rgba(9,8,9,.94)'); g.fillStyle = gr; g.fillRect(m + q * 2, m + q * 2, w - q * 4, h - q * 4); } nueve(g, 'marco', m + q, m + q, w - q * 2, h - q * 2, 40, u(7.4) / 40); c = sombraDe(b, u(4), 0.6, 1); placas.set(k, c); if (placas.size > 8) placas.delete(placas.keys().next().value!); }
    const X = Math.round(r[0] * RES), Y = Math.round(r[1] * RES), px = apretado ? 1 : 0; ctx.drawImage(c, X - m + px, Y - m + px); if (apretado || encendido) brillo(X + w / 2, Y + h / 2, w * 0.62, '255,170,70', apretado ? 0.6 : 0.35); const s = signo(id, h * 0.25, apretado || encendido ? 2 : 1); ctx.drawImage(s, Math.round(X + w / 2 - s.width / 2) + px, Math.round(Y + h / 2 - s.height / 2) + px); });
}
/** Una cifra chica en la esquina de una placa (el juego de armas que se lleva). */
export function cifraPlaca(r: Rect, s: string) { enAparato(() => { const x = (r[0] + r[2]) * RES - u(11), y = (r[1] + r[3]) * RES - u(8); ctx.font = `700 ${Math.round(u(10))}px Alegreya, Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = u(2.6); ctx.strokeStyle = 'rgba(8,5,3,.95)'; ctx.strokeText(s, x, y); ctx.fillStyle = '#f2d798'; ctx.fillText(s, x, y); }); }
/** El punto que late cuando hay algo para gastar. */
export function avisoPlaca(r: Rect, t: number) { enAparato(() => { const x = (r[0] + r[2]) * RES - u(7), y = r[1] * RES + u(7); if ((globalThis as any).__momentos3d?.llamita(ctx, x, y + u(4), u(15), Math.round(r[0]))) return; brillo(x, y, u(9), '255,190,70', 0.65 + 0.35 * Math.sin(t * 5)); ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(x, y, u(2.2), 0, 7); ctx.fill(); }); }
export const conNombres = (nivel: number) => nivel <= 5;
