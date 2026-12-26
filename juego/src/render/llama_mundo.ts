// La llama del arma viva jugando (26 dic 2026). Rick, por la pantalla de elegir héroe: «tiene el fuego del arma como detrás del jugador». En el mundo pasaba lo mismo: la llama entera
// se pintaba antes del cuerpo, así que con el arma por delante el fuego asomaba por atrás de las piernas. Acá el pintor ya dice, tramo por tramo, qué parte del arma se ve
// (`hoja[4]`, seis bits): lo que arde en un tramo a la vista va delante del cuerpo y lo de un tramo tapado va detrás, cada parte en su propia grilla de calor (así, cuando el arma pasa por
// la espalda, lo que ya había prendido adelante se apaga adelante). Es el mismo fuego de render/fuego_fino.ts de la vigilia y del inventario, a un punto del mundo por celda, y se queda atrás
// cuando el héroe corre. `__llamaDetras` vuelve a la de antes (toda detrás, render/hoja_viva.ts).
import { apagarFino, correrFino, crearFino, pasoFino, pintarFino, prenderFino, prenderTramo, type FuegoFino } from './fuego_fino';
import { HUMOR, PINTA } from './arma_grande';
import { E } from '../nucleo/lienzo';

const G = globalThis as any;
type Seg = [number, number, number, number];
type Pintado = ReturnType<typeof pintarFino>;
interface Est { M: [number, number] | null; el: string; K: number; det: FuegoFino; del: FuegoFino; wx: number; wy: number; rx: number; ry: number; t: number; S: Seg[] | null; act: number; pin: Pintado; al: number; /** el tiempo que junta hasta el próximo paso y lo último que pintó */ ac: number; uA: Pintado; uD: Pintado }
const ests = new WeakMap<object, Est>();
const LANZA = /baculo|cetro|varita/;
/** Media celda por punto del mundo: a una celda por punto el transporte del calor lo borronea y la llama salía como una barra pareja, sin lenguas. */
const GR = 0.5;
/** El fuego jugando sube más y es más delgado que en grande: a un punto por punto, si no, no se lee como llama. */
const VIVO: Record<string, { sube: number; tira: number; giro: number; fino: number; frio: number; pinza: number }> = { fuego: { sube: 1.35, tira: 1.75, giro: 0.95, fino: 0.85, frio: 1.02, pinza: 1.1 }, sombra: { sube: 1.4, tira: 1.7, giro: 1, fino: 0.9, frio: 1.05, pinza: 1.1 } };
/** Cuánto se queda atrás lo que ya ardía cuando el héroe avanza (1 sería clavado en el mundo: una cola demasiado larga corriendo). */
const COLA = 0.5;
/** Lo menos que dura un paso del fuego (unos 80 por segundo como mucho). */
const PASO = 0.0115;
export const llamaMundo = () => G.__modoAnim === 'b' && !G.__llamaDetras && !G.__sinLlamaArma;

/** Los tramos vivos del cuadro (la hoja; con garras, las dos manos) en puntos del mundo desde los pies, y qué se ve de cada uno. */
function tramos(q: { hoja?: number[] }, esc: number): { S: Seg[]; ve: number[] } {
  const h = q.hoja!, i = h.length >= 9 ? 5 : 0, S: Seg[] = [[h[i] * esc, h[i + 1] * esc, h[i + 2] * esc, h[i + 3] * esc]], ve = [h.length > 4 ? h[4] : 63];
  if (h.length >= 14) { S.push([h[9] * esc, h[10] * esc, h[11] * esc, h[12] * esc]); ve.push(h[13]); } return { S, ve };
}
/**
 * Avanza la llama del arma de `quien` y pinta lo que queda detrás del cuerpo. Se llama antes de dibujarlo; `llamaDelante` pinta lo demás después. `ox, oy` es dónde cae el origen del mundo en
 * pantalla (de ahí sale cuánto caminó).
 */
export function llamaDetras(ctx: CanvasRenderingContext2D, quien: object, q: { hoja?: number[] }, px: number, py: number, esc: number, el: string, tipo: string, pega: boolean, anda: boolean, t: number, dt: number, ox: number, oy: number) {
  const hb = HUMOR[el], p = PINTA[el]; if (!q.hoja || !hb || !p) return; const vi = VIVO[el], hu0 = vi ? { ...hb, sube: hb.sube * vi.sube, tira: hb.tira * vi.tira, giro: hb.giro * vi.giro, fino: hb.fino * vi.fino, frio: hb.frio * vi.frio, pinza: (hb.pinza ?? 0) * vi.pinza } : hb; const K = Math.max(0.6, esc), arde = el === 'fuego' || el === 'sombra';
  let s = ests.get(quien); if (!s || s.el !== el || Math.abs(s.K - K) > 0.01) { const g = () => crearFino(-86 * K, -150 * K, 172 * K, 186 * K, GR); /* (hasta 36 puntos por debajo de los pies: con la punta echada hacia acá la llama se cortaba con regla) */ s = { M: null, el, K, det: g(), del: g(), wx: px - ox, wy: py - oy, rx: 0, ry: 0, t, S: null, act: 0.5, pin: null, al: 1, ac: 1, uA: null, uD: null }; ests.set(quien, s); }
  // (a paso parejo en cualquier pantalla: a 144 o 240 cuadros por segundo, calcularlo en cada uno lo borronea y se pierden las lenguas)
  s.ac += Math.max(0, dt); if (s.ac < PASO && dt > 0 && t - s.t < 0.2) { pega_(ctx, s.uA, px, py, s.al, !!p.suma); s.pin = s.uD; return; } dt = Math.min(dt > 0 ? s.ac : 0, 0.3); s.ac = 0;
  const d = Math.max(0, Math.min(0.05, dt)), lanza = LANZA.test(tipo), { S, ve } = tramos(q, esc);
  // lo que caminó: lo que ya ardía se queda atrás
  const wx = px - ox, wy = py - oy, mx = wx - s.wx, my = wy - s.wy; s.wx = wx; s.wy = wy; if (Math.hypot(mx, my) > 70 || t - s.t > 0.5) { apagarFino(s.det); apagarFino(s.del); s.S = null; s.rx = s.ry = 0; } s.t = t;
  s.rx -= (mx * COLA) / GR; s.ry -= (my * COLA) / GR; const ix = Math.trunc(s.rx), iy = Math.trunc(s.ry); if (ix || iy) { s.rx -= ix; s.ry -= iy; correrFino(s.det, ix, iy); correrFino(s.del, ix, iy); }
  s.act += ((pega ? 1 : anda ? 0.75 : 0.6) - s.act) * Math.min(1, d * 7);
  if (d > 0) { const L = Math.hypot(S[0][2] - S[0][0], S[0][3] - S[0][1]), corto = !lanza && L < 13 * K, k = arde ? 0.86 + 0.24 * s.act : 0.9, hu = lanza ? { ...hu0, sube: hu0.sube * 1.15, tira: hu0.tira * 1.2, frio: hu0.frio * 0.95 } : corto ? { ...hu0, frio: hu0.frio * 0.85 } : hu0;
    pasoFino(s.det, d, hu, K * k); pasoFino(s.del, d, hu, K * k); const v = p.v * (0.86 + 0.16 * s.act), R = (tipo === 'varita' ? 2 : tipo === 'cetro' ? 2.6 : 3.2) * K;
    S.forEach((b, i) => { const vb = ve[i], ve_ = (u: number) => (vb >> Math.min(5, Math.max(0, Math.floor(u * 6)))) & 1, f_ = (u: number) => (ve_(u) ? s!.del : s!.det), a0 = s!.S?.[i], a = a0 ? ([a0[0] - mx * COLA, a0[1] - my * COLA, a0[2] - mx * COLA, a0[3] - my * COLA] as Seg) : null, l = Math.hypot(b[2] - b[0], b[3] - b[1]) || 1, parada = Math.abs(b[3] - b[1]) / l, ancho = p.ancho * K * 0.85 * (0.3 + 0.7 * parada);
      // (por donde pasó entre un cuadro y el otro también prende: la hoja deja su cola)
      const salto = a ? Math.hypot(b[2] - a[2], b[3] - a[3]) : 0; if (a && salto > 2.5 && salto < 150 * K) { const m = lanza ? Math.min(220, Math.ceil(salto * 1.2)) : Math.min(E.tactil ? 44 : 90, Math.ceil(salto / (E.tactil ? 1 : 0.6))), l0 = Math.hypot(a[2] - a[0], a[3] - a[1]), an0 = Math.atan2(a[3] - a[1], a[2] - a[0]); let da = Math.atan2(b[3] - b[1], b[2] - b[0]) - an0; da = ((((da + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI; const gira = !lanza && !corto && Math.abs(da) < 2.4, lento = 0.92 * (1 - Math.max(0, Math.min(1, (salto - 12) / 30))); // (caminando, lo de en medio arde igual que la hoja: con pocos cuadros por segundo se veían copias sueltas de la llama)
        // (la gema de la vara gira alrededor de la mano: en línea recta la cola del golpe cortaba camino por delante del cuerpo)
        const M0 = s!.M, M1: [number, number] = [q.hoja![0] * esc, q.hoja![1] * esc], arco = lanza && M0 ? { x: M0[0] - mx * COLA, y: M0[1] - my * COLA, r0: Math.hypot(a[2] - M0[0] + mx * COLA, a[3] - M0[1] + my * COLA), r1: Math.hypot(b[2] - M1[0], b[3] - M1[1]), g0: Math.atan2(a[3] - M0[1] + my * COLA, a[2] - M0[0] + mx * COLA), dg: 0 } : null; if (arco) { const d1 = Math.atan2(b[3] - M1[1], b[2] - M1[0]) - arco.g0; arco.dg = ((((d1 + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI; }
        for (let c = 1; c < m; c++) { const w = c / m, an = an0 + da * w, lw = l0 + (l - l0) * w, x0 = a[0] + (b[0] - a[0]) * w, y0 = a[1] + (b[1] - a[1]) * w, x1 = gira ? x0 + Math.cos(an) * lw : a[2] + (b[2] - a[2]) * w, y1 = gira ? y0 + Math.sin(an) * lw : a[3] + (b[3] - a[3]) * w, h = v * (lento + (1 - lento) * (0.3 + 0.5 * w * w)) * (p.suma ? 0.62 : 1); if (lanza) { const f = f_(0.95), gx = arco && Math.abs(arco.dg) < 2.5 ? arco.x + (M1[0] - arco.x) * w + Math.cos(arco.g0 + arco.dg * w) * (arco.r0 + (arco.r1 - arco.r0) * w) : x1, gy = arco && Math.abs(arco.dg) < 2.5 ? arco.y + (M1[1] - arco.y) * w + Math.sin(arco.g0 + arco.dg * w) * (arco.r0 + (arco.r1 - arco.r0) * w) : y1, rr = R * (0.45 + 0.45 * w); for (let yy = -rr; yy <= rr; yy += GR) { const xm = Math.sqrt(Math.max(0, rr * rr - yy * yy)); prenderFino(f, gx, gy + yy, h); if (xm > 1) { prenderFino(f, gx - xm * 0.6, gy + yy, h * 0.94); prenderFino(f, gx + xm * 0.6, gy + yy, h * 0.94); } } } else { const n = Math.ceil(lw / GR); for (let q2 = Math.floor(n * 0.1); q2 <= n; q2++) { const u = q2 / n; prenderFino(f_(u), x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, h * (0.6 + 0.4 * u)); } } } }
      if (lanza) { const f = f_(0.95), cx = tipo === 'varita' || q.hoja!.length < 9 ? b[2] : (b[0] + b[2]) / 2, cy = tipo === 'varita' || q.hoja!.length < 9 ? b[3] : (b[1] + b[3]) / 2, Q = R + 2.5 * K, tt = Math.floor(f.t * 9); for (let yy = -Q; yy <= Q; yy += GR) for (let xx = -Q; xx <= Q; xx += GR) { const r = Math.hypot(xx, yy), z = Math.sin((Math.round(Math.atan2(yy, xx) * 2.4) * 78.233 + tt * 12.9898) * 1.7) * 43758.5453, bo = R + K * (0.6 + 1.9 * (z - Math.floor(z))) * (yy > 0 ? 0.4 : 1); if (r <= bo) prenderFino(f, cx + xx, cy + yy, v * (r <= R ? 0.98 : 0.8)); } return; }
      for (let c = 0; c < 6; c++) prenderTramo((vb >> c) & 1 ? s!.del : s!.det, b[0] + ((b[2] - b[0]) * c) / 6, b[1] + ((b[3] - b[1]) * c) / 6, b[0] + ((b[2] - b[0]) * (c + 1)) / 6, b[1] + ((b[3] - b[1]) * (c + 1)) / 6, v, ancho, i * 3); });
    s.S = S; s.M = [q.hoja[0] * esc, q.hoja[1] * esc]; }
  const sube = (Math.abs(hu0.sube) + hu0.tira * 0.5) * K * Math.sign(hu0.sube), a = pintarFino(s.det, p.p, 0.08, p.gama, p.grano, sube); s.al = arde ? 1 : 0.85; s.uA = a; pega_(ctx, a, px, py, s.al, !!p.suma);
  s.pin = s.uD = pintarFino(s.del, p.p, 0.08, p.gama, p.grano, sube);
  // (el metal se lee entre el fuego: sobre el corazón de la hoja la llama va a medias)
  if (s.pin && !lanza) { const f = s.del.c, P = s.pin; f.save(); f.globalCompositeOperation = 'destination-out'; f.lineCap = 'butt'; f.lineWidth = Math.max(2, 2.6 * K); f.globalAlpha = arde ? 0.62 : 0.4; f.strokeStyle = '#000'; f.beginPath(); S.forEach((b, i) => { for (let c = 0; c < 6; c++) if ((ve[i] >> c) & 1) { f.moveTo(b[0] + ((b[2] - b[0]) * c) / 6 - P.x + 0.5, b[1] + ((b[3] - b[1]) * c) / 6 - P.y + 0.5); f.lineTo(b[0] + ((b[2] - b[0]) * (c + 1)) / 6 - P.x + 0.5, b[1] + ((b[3] - b[1]) * (c + 1)) / 6 - P.y + 0.5); } }); f.stroke(); f.restore(); }
}
/** El cuerpo giró de golpe de un rumbo a otro (los monstruos, de a 45 grados): lo de en medio no lo barrió nadie y no prende. */
export function cortarCola(quien: object) { const s = ests.get(quien); if (s) { s.S = null; s.M = null; } }
/** Lo que arde en los tramos a la vista: encima del cuerpo, antes del filo encendido (arma_viva.ts). */
export function llamaDelante(ctx: CanvasRenderingContext2D, quien: object, px: number, py: number) { const s = ests.get(quien); if (!s?.pin) return; pega_(ctx, s.pin, px, py, s.al, !!PINTA[s.el]?.suma); s.pin = null; }
function pega_(ctx: CanvasRenderingContext2D, f: Pintado, px: number, py: number, al: number, suma: boolean) {
  if (!f) return; ctx.save(); ctx.imageSmoothingEnabled = false; ctx.globalAlpha *= al; if (suma) ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(f.cv, 0, 0, f.w, f.h, Math.round(px) + f.x, Math.round(py) + f.y, f.w, f.h); ctx.restore();
}
(G.__limpiadores ??= []);
