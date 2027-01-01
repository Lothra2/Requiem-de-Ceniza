// Los íconos de los objetos, pintados (24 dic 2026, Rick: "que las imágenes de los objetos y poderes quiero también queden AAA"). Cada forma (ui/oleo_forma.ts: un yelmo de placas con ribete, una
// espada de nivel 3 con gema...) tiene UNA pintura al óleo en colores neutros, hecha sobre el molde del motor 3D (hornear/iconos/objetos.mts y objetos.py), y un mapa de zonas: qué punto es tela o
// cuero, ribete, sobreveste, gema o metal. Acá se tiñe cada zona con la rampa del material de ESA pieza (la misma que usa el cuerpo) y se achica al tamaño exacto en puntos del aparato: en el teléfono
// la casilla mide 135 puntos y antes se veía el ícono de 29 agrandado. Solo baja la pintura de lo que se está viendo (5 a 30 KB) y no pasa por el motor 3D (25 a 140 ms cada ícono): tarda unos 5 ms.
// Lo que no tiene pintura sigue con el ícono de siempre. `__iconosViejos` vuelve a los de antes en todo.
import { ctx } from '../nucleo/lienzo';
import { MATERIALES } from '../../../src/engine/gotico/materiales';
import { claveForma, neutroArma, RAMPA_MOLDE, GRIS, PLANO, PALIDA } from './oleo_forma';

const G = globalThis as any, RAIZ = './mov/extra/iconos/';
type C3 = [number, number, number];
let indice: Record<string, [string, number, number]> | null | undefined, pide = 0;
function pedirIndice() {
  if (pide > performance.now()) return; pide = performance.now() + 12000;
  fetch(RAIZ + 'objetos.json').then((r) => (r.ok ? r.json() : null)).then((x) => { indice = x ?? {}; }).catch(() => { indice = undefined; });
}
/** La pintura que baja: el color por un lado y las zonas por el otro. */
interface Pintura { w: number; h: number; d: Uint8ClampedArray; tot: number; uso: number; chicas?: Chica[] }
/** La misma, a la mitad y a la cuarta parte (para el PC, donde la casilla mide 29 puntos: se tiñe la chica y no la grande): cada punto con su color y su zona. */
interface Chica { w: number; h: number; c: Uint8ClampedArray; z: Uint8Array }
const pinturas = new Map<string, Pintura | 'baja' | 'mal'>();
function pedir(k: string) {
  pinturas.set(k, 'baja'); const [f, w, h] = indice![k]!, im = new Image(); im.decoding = 'async';
  im.onload = () => { try { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const q = c.getContext('2d', { willReadFrequently: true })!; q.drawImage(im, 0, 0); pinturas.set(k, { w, h, d: q.getImageData(0, 0, c.width, c.height).data, tot: c.width, uso: performance.now() }); c.width = c.height = 0; } catch { pinturas.set(k, 'mal'); } };
  im.onerror = () => { pinturas.set(k, 'mal'); setTimeout(() => { if (pinturas.get(k) === 'mal') pinturas.delete(k); }, 20000); }; im.src = RAIZ + 'obj/' + encodeURIComponent(f);
}

// ------------------------------------------------------------------ de qué color va cada zona
const hex = (h: string): C3 => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)], lum = (c: C3) => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
/** La rampa de un material teñido, igual que la del motor (`rampaDe` de iconos3d.ts): sombras frías, el color al medio y luces tibias. */
function rampaDe(base: string, luz: number, sombra: number, centro = 0.55): C3[] {
  const c = hex(base), f: C3 = [c[0] * 0.75 + 6, c[1] * 0.8 + 6, c[2] * 1.05 + 12], b: C3 = [255, 246, 228], o: C3[] = [];
  for (let i = 0; i < 9; i++) { const t = i / 8; if (t < centro) { const u = Math.pow(t / centro, 0.9); o.push([0, 1, 2].map((q) => f[q]! * sombra + (c[q]! - f[q]! * sombra) * u) as C3); } else { const u = Math.pow((t - centro) / (1 - centro), 1.4) * luz; o.push([0, 1, 2].map((q) => c[q]! + (b[q]! - c[q]!) * u) as C3); } }
  return o;
}
const TINTE: Record<string, [number, number, number]> = { tela: [0.14, 0.1, 0.8], cuero: [0.18, 0.1, 0.78], esmalte: [0.38, 0.1, 0.55], gema: [0.42, 0.05, 0.55], metal: [0.85, 0.08, 0.55], malla: [0.6, 0.06, 0.55] };
const tenida = (c: string, t: string) => rampaDe(c, ...TINTE[t]!), del = (id: string | undefined): C3[] | null => { const r = id ? (MATERIALES as any)[id]?.rampa as string[] | undefined : undefined; return r ? r.map((h) => hex(h.slice(0, 7))) : null; };
const METALES: Record<string, string> = { oro: 'ic_oro', plata: 'ic_plata', bronce: 'ic_bronce', cobre: 'ic_bronce', acero: 'ic_acero', hierro: 'ic_hierro', negro: 'ic_hierro_negro', laton: 'ic_laton' }, HEX: Record<string, string> = { acero: '#6d737a', hierro: '#575a60', negro: '#3b4048', bronce: '#91592f', oro: '#b8862a', plata: '#9aa2aa', laton: '#8a7a50' };
/** (como `metalDe` del motor: los conocidos van a su material, los demás se tiñen) */
function metal(m: string): C3[] | null {
  if (METALES[m]) return del(METALES[m]); if (!/^#[0-9a-fA-F]{6}$/.test(m)) return del('ic_oro'); const c = hex(m), mx = Math.max(...c), mn = Math.min(...c), s = mx ? (mx - mn) / mx : 0, l = lum(c); if (s < 0.2) return del(l > 175 ? 'ic_plata' : l > 95 ? 'ic_acero' : 'ic_hierro_negro');
  const [r, g, b] = c, d = mx - mn, t = ((mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 + 360) % 360; return t >= 33 && t <= 60 && l > 120 ? del('ic_oro') : t >= 12 && t < 33 && l > 70 ? del('ic_bronce') : tenida(m, 'metal');
}
const malla = (m: string) => (m === 'acero' ? del('ic_malla') : m === 'oro' ? del('ic_malla_oro') : tenida(m.startsWith('#') ? m : HEX[m] ?? '#6d737a', 'malla'));
const GEMAS: Record<string, string> = { ruby: '#d8243e', rubi: '#d8243e', sapphire: '#2f62e6', zafiro: '#2f62e6', emerald: '#1fb35e', esmeralda: '#1fb35e', amethyst: '#9a3ad8', amatista: '#9a3ad8', topaz: '#f2b21e', topacio: '#f2b21e', diamond: '#dfe8f0', diamante: '#dfe8f0', skull: '#cfc6b0', calavera: '#cfc6b0' };
const ENCANTO: Record<string, string> = { fuego: '#ff7a20', hielo: '#80c8ff', rayo: '#a0c0ff', veneno: '#60e040', sombra: '#a050e0', sagrado: '#ffe080', sangre: '#e82020' };
/** Por zona (1 color, 2 ribete, 3 sobreveste, 4 gema, 5 metal): la rampa del molde y la de esta pieza. */
function rampas(d: any): ([C3[], C3[]] | null)[] {
  const z: ([C3[], C3[]] | null)[] = [null, null, null, null, null, null], pon = (i: number, a: C3[] | null, b: C3[] | null) => { if (a && b) z[i] = [a, b]; }, molde = (k: string) => RAMPA_MOLDE[k]!.map(hex);
  if (d.arma) { const a = d.arma, n = neutroArma(a); if (a.mango) pon(1, molde(n.mango), del(a.mango)); if (a.gema) pon(4, molde('cu_molde_gema'), del(a.gema) ?? (/^#/.test(a.gema) ? tenida(a.gema, 'gema') : null)); if (a.mat) pon(5, molde(n.mat), del(a.mat)); return z; }
  const li = d.linea, tc = li === 'tela' ? 'tela' : 'cuero';
  if (d.color) { const t = li === 'legendario' || String(d.pieza).startsWith('escudo') ? 'esmalte' : tc; pon(1, tenida(GRIS, t), tenida(d.color, t)); }
  if (d.ribete) { if (String(d.ribete).startsWith('#')) pon(2, tenida(PLANO, tc), tenida(d.ribete, tc)); else pon(2, del('ic_acero'), metal(d.ribete)); }
  if (d.tabardo) pon(3, tenida(GRIS, 'tela'), tenida(d.tabardo, 'tela')); if (d.gema) pon(4, tenida(PALIDA, 'gema'), tenida(/^#/.test(d.gema) ? d.gema : GEMAS[d.gema] ?? PALIDA, 'gema'));
  if (d.metal) { if (li === 'malla') pon(5, del('ic_malla'), malla(d.metal)); else pon(5, d.pieza === 'anillo' || d.pieza === 'amuleto' || d.pieza === 'corona' ? del('ic_plata') : del('ic_acero'), metal(d.metal)); }
  return z;
}
/** Por luz (0 a 255), por cuánto se multiplica cada color: el lugar de esa luz en la rampa del molde, en la rampa de la pieza. */
function tabla([a, b]: [C3[], C3[]]): Float32Array {
  const o = new Float32Array(256 * 3), L = a.map(lum), en = (r: C3[], u: number): C3 => { const x = Math.max(0, Math.min(1, u)) * (r.length - 1), i = Math.min(r.length - 2, Math.floor(x)), f = x - i; return [0, 1, 2].map((q) => r[i]![q]! + (r[i + 1]![q]! - r[i]![q]!) * f) as C3; };
  for (let l = 0; l < 256; l++) { let i = 0; while (i < L.length - 2 && L[i + 1]! < l) i++; const u = (i + Math.max(0, Math.min(1, (l - L[i]!) / Math.max(1, L[i + 1]! - L[i]!)))) / (L.length - 1), p = en(a, u), q = en(b, u); for (let c = 0; c < 3; c++) o[l * 3 + c] = Math.min(3.4, (q[c]! + 2) / (Math.max(p[c]!, lum(p) * 0.85) + 2)); }
  return o;
}

// ------------------------------------------------------------------ pintarla a su tamaño
interface Hecha { c: HTMLCanvasElement; aura?: HTMLCanvasElement; pad: number; t: number; uso: number }
const hechas = new Map<string, Hecha>(); let puntos = 0;
export const estadoOleo = { hechas: 0, ms: 0, max: 0 };
const lienzo = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
/** La pintura a la mitad (`n` 0) o a la cuarta parte (`n` 1). */
function chica(p: Pintura, n: number): Chica {
  const L = (p.chicas ??= []); if (L[n]) return L[n]!; const w = n ? L[0]!.w + 1 >> 1 : p.w + 1 >> 1, h = n ? L[0]!.h + 1 >> 1 : p.h + 1 >> 1, c = new Uint8ClampedArray(w * h * 4), z = new Uint8Array(w * h), S = n ? L[0]!.c : p.d, T = n ? L[0]!.w : p.tot, sw = n ? L[0]!.w : p.w, sh = n ? L[0]!.h : p.h;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let r = 0, g = 0, b = 0, a = 0; for (let q = 0; q < 4; q++) { const X = x * 2 + (q & 1), Y = y * 2 + (q >> 1); if (X >= sw || Y >= sh) continue; const i = (Y * T + X) * 4, e = S[i + 3]!; r += S[i]! * e; g += S[i + 1]! * e; b += S[i + 2]! * e; a += e; }
    const j = (y * w + x) * 4; if (a) { c[j] = r / a; c[j + 1] = g / a; c[j + 2] = b / a; c[j + 3] = a / 4; }
    if (!n) z[y * w + x] = Math.round(p.d[(y * p.tot + p.w + x) * 4 + 3]! / 51); else { const k = L[0]!, X = x * 2, Y = y * 2, A = k.z[Y * k.w + X]!, B = k.z[Y * k.w + Math.min(k.w - 1, X + 1)]!, C = k.z[Math.min(k.h - 1, Y + 1) * k.w + X]!; z[y * w + x] = B === C ? B : A; }
  }
  return (L[n] = { w, h, c, z });
}
function pintar(p: Pintura, d: any, W: number, H: number): Hecha {
  const e = Math.min(W / p.w, H / p.h), w = Math.max(1, Math.round(p.w * e)), h = Math.max(1, Math.round(p.h * e)), R = rampas(d).map((r) => (r ? tabla(r) : null)), hay = R.some(Boolean), n = e <= 0.25 ? 2 : e <= 0.5 ? 1 : 0; let pw = p.w, ph = p.h, o: ImageData;
  if (n) {
    if (n === 2) chica(p, 0); const q = chica(p, n - 1), N = q.w * q.h; pw = q.w; ph = q.h; o = new ImageData(pw, ph); const D = o.data, S = q.c;
    for (let i = 0, j = 0; i < N; i++, j += 4) { const a = S[j + 3]!; if (!a) continue; const r = S[j]!, g = S[j + 1]!, b = S[j + 2]!, t = hay ? R[q.z[i]!] : null; if (t) { const l = Math.round(0.3 * r + 0.59 * g + 0.11 * b) * 3; D[j] = r * t[l]!; D[j + 1] = g * t[l + 1]!; D[j + 2] = b * t[l + 2]!; } else { D[j] = r; D[j + 1] = g; D[j + 2] = b; } D[j + 3] = a; }
  } else {
    const S = p.d, T = p.tot; o = new ImageData(pw, ph); const D = o.data, xm = T - pw - 1, ym = (ph + 1 >> 1) - 1;
    for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) {
      const i = (y * T + x) * 4, j = (y * pw + x) * 4, a = S[i + 3]!; if (!a) continue; let r = S[i]!, g = S[i + 1]!, b = S[i + 2]!;
      if (hay) {
        // (la zona, suavizada entre los cuatro puntos del mapa que tiene alrededor: el mapa va a la mitad. Casi siempre los cuatro son la misma)
        const l = Math.round(0.3 * r + 0.59 * g + 0.11 * b) * 3, zx = (x - 0.5) / 2, zy = (y - 0.5) / 2, x0 = Math.max(0, Math.floor(zx)), y0 = Math.max(0, Math.floor(zy)), x1 = Math.min(xm, x0 + 1), y1 = Math.min(ym, y0 + 1), za = S[(y0 * T + pw + x0) * 4 + 3]!, zb = S[(y0 * T + pw + x1) * 4 + 3]!, zc = S[(y1 * T + pw + x0) * 4 + 3]!, zd = S[(y1 * T + pw + x1) * 4 + 3]!;
        if (za === zb && za === zc && za === zd) { const t = R[Math.round(za / 51)]; if (t) { r *= t[l]!; g *= t[l + 1]!; b *= t[l + 2]!; } }
        else { const fx = Math.max(0, zx - x0), fy = Math.max(0, zy - y0); let kr = 0, kg = 0, kb = 0; for (let q = 0; q < 4; q++) { const f = (q & 1 ? fx : 1 - fx) * (q & 2 ? fy : 1 - fy); if (!f) continue; const t = R[Math.round((q === 0 ? za : q === 1 ? zb : q === 2 ? zc : zd) / 51)]; if (t) { kr += f * t[l]!; kg += f * t[l + 1]!; kb += f * t[l + 2]!; } else { kr += f; kg += f; kb += f; } } r *= kr; g *= kg; b *= kb; }
      }
      D[j] = r; D[j + 1] = g; D[j + 2] = b; D[j + 3] = a;
    }
  }
  // al tamaño exacto, por mitades para no perder nada, con un pelo de filo y su sombra
  let c = lienzo(pw, ph); c.getContext('2d')!.putImageData(o, 0, 0); let cw = pw, ch = ph; while (cw / 2 >= w && cw > 8) { const n = lienzo(Math.round(cw / 2), Math.round(ch / 2)), q = n.getContext('2d')!; q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, n.width, n.height); c.width = 0; c = n; cw = n.width; ch = n.height; }
  const pad = Math.max(2, Math.round(Math.min(W, H) * 0.05)), f = lienzo(w + pad * 2, h + pad * 2), q = f.getContext('2d')!; q.imageSmoothingQuality = 'high'; const so = Math.max(1, Math.round(pad * 0.5)); q.save(); q.shadowColor = 'rgba(0,0,0,0.62)'; q.shadowBlur = so * 1.6; q.shadowOffsetX = so; q.shadowOffsetY = so; q.drawImage(c, pad, pad, w, h); q.restore(); c.width = 0;
  const en = d.arma ? d.arma.encanto : d.encanto; let aura: HTMLCanvasElement | undefined;
  if (en && ENCANTO[en]) { // (el encanto: la hoja se enciende del color de su elemento y le sale un aura que respira)
    const m = lienzo(f.width, f.height), k = m.getContext('2d')!; k.drawImage(f, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = ENCANTO[en]!; k.fillRect(0, 0, m.width, m.height); const z = Math.max(1, Math.round(Math.min(w, h) / 9));
    // (25 dic: el aura va en un lienzo del tamaño de la casilla, con aire para lo que se difumina, y se apaga antes de los cuatro bordes. En el lienzo justo de la pieza salía cortada a regla)
    const aw = Math.max(f.width, W + (f.width - W) % 2), ah = Math.max(f.height, H + (f.height - H) % 2), ox = (aw - f.width) / 2, oy = (ah - f.height) / 2, g0 = lienzo(aw, ah); g0.getContext('2d')!.drawImage(m, ox, oy); aura = lienzo(aw, ah); const u = aura.getContext('2d')!;
    u.globalAlpha = 0.5; u.imageSmoothingQuality = 'high'; for (const v of [z, z * 2]) { const s = lienzo(Math.max(2, Math.ceil(aw / v)), Math.max(2, Math.ceil(ah / v))), y = s.getContext('2d')!; y.imageSmoothingQuality = 'high'; y.drawImage(g0, 0, 0, s.width, s.height); u.drawImage(s, 0, 0, aw, ah); }
    u.globalAlpha = 1; u.globalCompositeOperation = 'destination-in'; for (const [L, gx, gy] of [[aw, aw, 0], [ah, 0, ah]] as [number, number, number][]) { const G2 = u.createLinearGradient(0, 0, gx, gy), b = Math.min(0.45, (z * 1.6) / L); G2.addColorStop(0, 'rgba(0,0,0,0)'); G2.addColorStop(b, '#000'); G2.addColorStop(1 - b, '#000'); G2.addColorStop(1, 'rgba(0,0,0,0)'); u.fillStyle = G2; u.fillRect(0, 0, aw, ah); }
  }
  puntos += f.width * f.height + (aura ? aura.width * aura.height : 0); return { c: f, aura, pad, t: performance.now(), uso: performance.now() };
}
/** ¿Esta forma tiene su pintura en el índice (y bajó bien)? Con el índice todavía en camino, no. */
export function tieneOleo(d: any): boolean {
  if (G.__iconosViejos || G.__iconosPixel || G.__modoAnim !== 'b' || !d) return false; if (!indice) { if (indice === undefined) pedirIndice(); return false; }
  const k = claveForma(d); return !!indice[k] && pinturas.get(k) !== 'mal';
}
/** Pide de antemano la pintura de una pieza (lo que el héroe lleva, lo que hay en la tienda). */
export function precalentarOleo(d: any) { if (!tieneOleo(d)) return; const k = claveForma(d); if (!pinturas.has(k)) pedir(k); }
let cuadroT = 0, enCuadro = 0; /** Los milisegundos de cada cuadro que se pueden ir en teñir: al abrir la bolsa las piezas aparecen de a varias en vez de frenar el juego. */ const POR_CUADRO = 6;
/** Dibuja la pieza pintada en la caja (en las unidades del lienzo de ahora). false: no tiene pintura, que siga el ícono de siempre. true aunque todavía esté bajando (son unas décimas: la casilla espera vacía). */
export function pintarObjeto(d: any, x: number, y: number, w: number, h: number): boolean {
  if (!tieneOleo(d)) return false; const k = claveForma(d), m = ctx.getTransform(), W = Math.max(6, Math.round(w * m.a)), H = Math.max(6, Math.round(h * m.d)), ck = `${JSON.stringify(d)}|${W}|${H}`, ya = performance.now(); let q = hechas.get(ck);
  if (!q) {
    const p = pinturas.get(k); if (p === undefined) { pedir(k); return true; } if (typeof p === 'string') return p === 'baja';
    if (ya - cuadroT > 12) { cuadroT = ya; enCuadro = 0; } if (enCuadro >= POR_CUADRO) return true; p.uso = ya; q = pintar(p, d, W, H); const ms = performance.now() - ya; enCuadro += ms; estadoOleo.hechas++; estadoOleo.ms += ms; estadoOleo.max = Math.max(estadoOleo.max, ms); hechas.set(ck, q);
    // (las que hace rato no se ven se sueltan: a lo sumo unos 10 millones de puntos hechos y 90 pinturas a mano)
    if (puntos > 1e7 || hechas.size > 260) for (const [a, v] of [...hechas].sort((s, t) => s[1].uso - t[1].uso).slice(0, hechas.size >> 2)) { puntos -= v.c.width * v.c.height + (v.aura ? v.aura.width * v.aura.height : 0); v.c.width = 0; if (v.aura) v.aura.width = 0; hechas.delete(a); }
    if (pinturas.size > 90) for (const [a, v] of [...pinturas].filter((s) => typeof s[1] !== 'string').sort((s, t) => (s[1] as Pintura).uso - (t[1] as Pintura).uso).slice(0, 30)) { void v; pinturas.delete(a); }
  }
  q.uso = ya; const X = Math.round(m.e + (x + w / 2) * m.a - q.c.width / 2), Y = Math.round(m.f + (y + h / 2) * m.d - q.c.height / 2), al = ctx.globalAlpha * Math.min(1, (ya - q.t) / 160 + 0.15);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  const Xa = q.aura ? X - (q.aura.width - q.c.width) / 2 : 0, Ya = q.aura ? Y - (q.aura.height - q.c.height) / 2 : 0;
  if (q.aura) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = al * (0.62 + 0.28 * Math.sin(ya / 520)); ctx.drawImage(q.aura, Xa, Ya); ctx.globalCompositeOperation = 'source-over'; }
  ctx.globalAlpha = al; ctx.drawImage(q.c, X, Y); if (q.aura) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = al * (0.16 + 0.10 * Math.sin(ya / 520)); ctx.drawImage(q.aura, Xa, Ya); }
  ctx.restore(); return true;
}
/** La pieza sola, en su propio lienzo (la mesa del inventario la apoya en la piedra con su luz): null si no tiene pintura o todavía está bajando. */
export function oleoDe(d: any, W: number, H: number): { c: HTMLCanvasElement; pad: number } | null { if (!tieneOleo(d)) return null; const k = claveForma(d), p = pinturas.get(k); if (p === undefined) { pedir(k); return null; } if (typeof p === 'string') return null; p.uso = performance.now(); return pintar(p, d, Math.max(6, Math.round(W)), Math.max(6, Math.round(H))); }
G.__oleoObjetos = { estado: estadoOleo, listas: () => hechas.size, clave: claveForma, indice: () => indice, pinturas };
