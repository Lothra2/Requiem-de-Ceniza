// Lo que le da vida al mapa sin ser enemigo ni poder: el agua que se mueve (destellos que corren, espuma en la orilla,
// peces que saltan), las huellas que quedan en la nieve y la arena, el chapoteo al correr bajo la lluvia, las ratas de
// las mazmorras, la neblina baja que se arrastra, los haces de luz que entran por las grietas y las motas de cada mundo
// (brasas, polvo, oro, escarcha). Todo es dibujo: nada de esto pega, estorba ni se guarda.
import { aguaEn, ondaEn, sueloNuevo } from './suelo_vivo';
import { faunaAire, faunaNueva } from './fauna';
import { ojosMisterio } from './misterio_vivo';
import { spriteAve } from './presencias';
import { lluviaViva } from './lluvia';
import { sangreViva, sangreEn, huellaSangre } from './sangre_suelo';
import { varianteDe } from '../mundo/zonas_propias';
import { ctx, W, H, E } from '../nucleo/lienzo';
import { ZONAS } from '../mundo/actos';
import type { Juego, Ent } from '../juego/mundo';
import { objetoMeta, manifiesto } from '../motor/assets';
import { mapita, escalaEntera } from './mapitas';
import { esqueleto } from '../../../src/engine/gotico/cuerpo';
import { cuerpoDe, equipoVisual } from '../juego/heroe';
import { CUADROS } from '../juego/mundo';
import { claveCuerpo, cuadrosClase } from './partes_heroe';

/**
 * Dónde pisa el héroe de verdad: lo deja escena.ts en cada cuadro (la acción, el rumbo, el cuadro que se ve, el rumbo
 * real y el corrimiento del pie clavado). Con eso se arma su esqueleto (el mismo con que se pinta) y la huella cae donde
 * apoya cada pie, en el cuadro en que apoya (antes salía cada 0,46 casillas a un costado de la marcha y no coincidía con
 * la pisada: Rick, 19 nov 2026).
 */
export const pisadaHeroe = { acc: '', /** (24 dic) el paso de la velocidad que lleva (motor/andares_b.ts) */ paso: '', dir: '', i: 0, n: 0, resto: 0, vx: 0, vy: 0, esc: 1, listo: false, bestia: '' as string };
type Pie = { x: number; y: number; ang: number };
const cachePies = new Map<string, { lado: number; pie: [number, number, number, number] } | null>();
/** El pie que apoya en este cuadro: lado (0 der, 1 izq) y talón/punta en el piso, en el marco del cuerpo (adelante, derecha). */
function pieApoyado(d: any, arma: string, izq: string | undefined, dir: string, acc: string, f: number) {
  // (prueba de movimiento B: el pie que apoya sale del cuadro del 3D, medido al hornear: [talón adelante, derecha, alto,
  // punta adelante, derecha, alto] de cada pie; apoya el que está más bajo)
  const pc = (manifiesto() as any).pies?.[d.clase], pb = (pc?.[(pisadaHeroe.acc === acc && pisadaHeroe.paso) || acc] ?? pc?.[acc]) as number[][][] | undefined;
  if (pb?.length) {
    const fr = pb[Math.floor((f / cuadrosClase(d.clase, acc)) * pb.length) % pb.length] ?? pb[0];
    // (24 dic: con los dos en el piso, el que acaba de caer es el de adelante: el paso de un lado sonaba y dejaba la huella un pelo tarde)
    const [l, r] = fr, zl = Math.min(l[2], l[5]), zr = Math.min(r[2], r[5]), izq = Math.abs(zl - zr) < 0.35 ? l[3] >= r[3] : zl <= zr, p = izq ? l : r;
    return { lado: izq ? 1 : 0, pie: [p[0], p[1], p[3], p[4]] as [number, number, number, number] };
  }
  // (flojo del héroe, 30 nov 2026: el cuerpo con su aspecto, él o ella cambia el paso; antes salía del cuerpo de la clase.
  // `__huellaClase` vuelve a lo de antes)
  const viejo = !!(window as any).__huellaClase, clase = d.clase as string;
  const k = `${viejo ? clase : claveCuerpo(d)}|${arma}|${izq}|${dir}|${acc}|${f.toFixed(2)}`;
  let v = cachePies.get(k);
  if (v !== undefined) return v;
  try {
    const e: any = esqueleto((viejo ? cuerpoDe(clase as any) : cuerpoDe(d)) as any, dir as any, acc as any, f, arma as any, izq as any);
    const F = e.F, R = e.R, ps = e.piernas as { s: number; talon: number[]; punta: number[] }[];
    let mejor = -1, zMin = 1e9;
    ps.forEach((p, i) => { const z = Math.min(p.talon[2], p.punta[2]); if (z < zMin) { zMin = z; mejor = i; } });
    if (mejor < 0) v = null;
    else {
      const p = ps[mejor], ad = (q: number[]) => q[0] * F[0] + q[1] * F[1], de = (q: number[]) => q[0] * R[0] + q[1] * R[1];
      v = { lado: p.s > 0 ? 0 : 1, pie: [ad(p.talon), de(p.talon), ad(p.punta), de(p.punta)] };
    }
  } catch { v = null; }
  if (cachePies.size > 4000) cachePies.clear();
  cachePies.set(k, v);
  return v;
}
let ladoAnt = -1;
/** Si en este cuadro el héroe apoya un pie nuevo, dónde queda la huella (casillas del mundo) y hacia dónde apunta. */
let botas = 0, botasPal = 0; // (la sangre que llevan las botas y de quién es)
function pisadaNueva(h: any): Pie | null {
  const P = pisadaHeroe;
  if (!P.listo || (P.acc !== 'caminar' && P.acc !== 'correr') || !P.n) { ladoAnt = -1; return null; }
  const eq = equipoVisual(h.d) as any, f = P.i * ((window as any).__huellaClase ? ((CUADROS as any)[P.acc] ?? 8) : cuadrosClase(h.d.clase, P.acc)) / P.n;
  const a = pieApoyado(h.d, eq.arma?.tipo ?? 'nada', eq.izq?.tipo, P.dir.startsWith('r') ? 'se' : P.dir, P.acc, f);
  if (!a) return null;
  if (a.lado === ladoAnt) return null;
  ladoAnt = a.lado;
  // del marco del cuerpo al mundo con el rumbo real (16 rumbos): adelante = (vx, vy), derecha = la perpendicular
  const vx = P.vx, vy = P.vy, rx = -vy, ry = vx, k = P.esc / 16;
  const [ta, td, pa, pd] = a.pie, mA = (ta + pa) / 2, mD = (td + pd) / 2;
  const x = h.x - vx * P.resto + ((P as any).ox ?? 0) + (vx * mA + rx * mD) * k, y = h.y - vy * P.resto + ((P as any).oy ?? 0) + (vy * mA + ry * mD) * k;
  const dx = vx * (pa - ta) + rx * (pd - td), dy = vy * (pa - ta) + ry * (pd - td);
  return { x, y, ang: Math.atan2((dx + dy) / 2, dx - dy) };
}

/** El pie que apoya en este cuadro para el SONIDO del paso (héroe vivo): como `pisadaNueva`, con su propio lado (las huellas
 * solo se buscan en lo blando y no deben comerse la pisada del sonido). Da el lado (0 der, 1 izq) o -1 si no apoya uno nuevo. */
let ladoSon = -1;
export function pieQueApoya(h: any): number {
  const P = pisadaHeroe;
  if (!P.listo || (P.acc !== 'caminar' && P.acc !== 'correr') || !P.n || P.bestia) { ladoSon = -1; return -1; }
  const eq = equipoVisual(h.d) as any, f = P.i * ((window as any).__huellaClase ? ((CUADROS as any)[P.acc] ?? 8) : cuadrosClase(h.d.clase, P.acc)) / P.n;
  const a = pieApoyado(h.d, eq.arma?.tipo ?? 'nada', eq.izq?.tipo, P.dir.startsWith('r') ? 'se' : P.dir, P.acc, f);
  if (!a || a.lado === ladoSon) return -1;
  ladoSon = a.lado; return a.lado;
}

type AP = (x: number, y: number) => [number, number];
const hc = (x: number, y: number) => { const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); };
const temaDe = (j: Juego): string => (ZONAS[j.zona.id] as any)?.tema ?? '';
/** Nivel de detalle que marca el gobernador de calidad de escena.ts (2 todo, 0 lo mínimo). */
export const ambienteCfg = { nivel: 2 };

let zonaDe = '';
const huellas: { x: number; y: number; t: number; ang: number; lado: number; clara: boolean; rgb?: string; vida?: number; k?: number; f?: 'bota' | 'pata' | 'pie' }[] = [];
/** Pasos que le quedan al héroe con las botas ensangrentadas (pisó donde acaba de caer alguien). */
let pasosSangre = 0;
/** Pasos que le quedan con barro en las botas (viene de pisar tierra, barro, nieve o ceniza) y de qué color. */
let pasosBarro = 0, barroRgb = '30,20,10', barroClaro = false;
const ultPaso = new Map<number, [number, number, number]>();
const chapoteos: { x: number; y: number; t: number }[] = [];
const ratas: { x: number; y: number; vx: number; vy: number; t: number }[] = [];
const motas: { x: number; y: number; v: number; f: number }[] = [];
const jirones: { x: number; y: number; r: number; v: number; f: number }[] = [];
let tChapoteo = 0;
/** Bandadas de cuervos posadas: por baldosa, cuándo levantaron vuelo (y hacia dónde). */
const vuelos = new Map<number, { t: number; ang: number }>();
const enVuelo: { x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; f: number }[] = [];
const CUERVOS = /paramo|cementerio|abadia|pueblo|desierto|nieve|fortaleza|ahogada|infierno/;
/** El cuervo, dibujado punto por punto (X cuerpo, h brillo del lomo, b pico, p pata): posado, alas arriba y alas abajo. */
const CUERVO: Record<string, string[]> = {
  posado: ['....XX....', '...XhXXb..', '..XhXXX...', '.XhhXXX...', 'XXXXXXX...', '.XXXXX....', '...p.p....'],
  arriba: ['XX.......XX', '.XXX...XXX.', '..XXhXhXX..', '...XXXXXb..', '....XXX....'],
  abajo: ['....XhX....', '..XXXXXXb..', '.XXXXXXXX..', 'XXX.XXX.XXX', 'X.........X'],
};
const COLOR_CUERVO = (c: string) => (c === 'X' ? '#0a0a10' : c === 'h' ? '#30303e' : c === 'b' ? '#8a8478' : '#1c1a1a');
function cuervo(X0: number, Y0: number, ala: number, dir: number) {
  const pose = ala === 0 ? 'posado' : ala > 0 ? 'arriba' : 'abajo', m = CUERVO[pose], w = m[0].length, alto = m.length;
  // de un drawImage (ver mapitas.ts); a escala no entera, punto por punto como siempre
  if (escalaEntera(ctx) && X0 === Math.round(X0) && Y0 === Math.round(Y0)) { ctx.drawImage(mapita('cuervo_' + pose, m, COLOR_CUERVO, dir <= 0), dir > 0 ? X0 - (w >> 1) : X0 + (w >> 1) - (w - 1), Y0 - alto + 1); return; }
  for (let y = 0; y < alto; y++) for (let x = 0; x < w; x++) {
    const c = m[y][x]; if (c === '.') continue;
    ctx.fillStyle = c === 'X' ? '#0a0a10' : c === 'h' ? '#30303e' : c === 'b' ? '#8a8478' : '#1c1a1a';
    ctx.fillRect(X0 + (dir > 0 ? x - (w >> 1) : (w >> 1) - x), Y0 - alto + y + 1, 1, 1);
  }
}

function reiniciar(j: Juego) {
  zonaDe = j.zona.id + ':' + j.zona.semilla;
  vuelos.clear(); enVuelo.length = 0;
  huellas.length = 0; ultPaso.clear(); chapoteos.length = 0; ratas.length = 0; motas.length = 0; jirones.length = 0;
}
/**
 * La rata, dibujada punto por punto mirando a la derecha: lomo arqueado, panza clara, orejas y hocico rosados. Tres
 * poses: dos de carrera (las patas se cruzan) y sentada olfateando con el hocico arriba.
 */
const RATA: string[][] = [
  ['................', '..........pp....', '......dddmpd....', '....ddmmmmmmdd..', '...dmmmlllmmmmd.', '..dmmllllllmmmmp', '..dmmlllllmmmd..', '...ddmmmmmddd...', '...d..d...d.d...'],
  ['................', '..........pp....', '......dddmpd....', '....ddmmmmmmdd..', '...dmmmlllmmmmd.', '..dmmllllllmmmmp', '..dmmlllllmmmd..', '...ddmmmmmddd...', '....d.d..d..d...'],
  ['...........pp...', '..........dmpd..', '.........dmmmmd.', '.......ddmllmmmp', '.....ddmmlllmd..', '....dmmmllllmd..', '...dmmmlllllmd..', '...dmmmmmmmmd...', '....dd.dd.dd....'],
];
const RATA_C: Record<string, string> = { d: '#1c1512', m: '#3d3029', l: '#6a5646', p: '#c08a84' };
const ratasSpr: HTMLCanvasElement[] = [];
function rataSpr(i: number): HTMLCanvasElement {
  if (ratasSpr[i]) return ratasSpr[i];
  const c = document.createElement('canvas'); c.width = 16; c.height = 9; const x = c.getContext('2d')!;
  RATA[i].forEach((fila, y) => { for (let k = 0; k < fila.length; k++) { const col = RATA_C[fila[k]]; if (col) { x.fillStyle = col; x.fillRect(k, y, 1, 1); } } });
  return (ratasSpr[i] = c);
}
const pisoEn = (j: Juego, x: number, y: number) => { const z = j.zona, cx = Math.floor(x), cy = Math.floor(y); if (cx < 0 || cy < 0 || cx >= z.W || cy >= z.H) return null; return z.pisos[Math.floor(cy / 5) * z.tw + Math.floor(cx / 5)]; };
const libre = (j: Juego, x: number, y: number) => { const z = j.zona, cx = Math.floor(x), cy = Math.floor(y); return cx >= 0 && cy >= 0 && cx < z.W && cy < z.H && !z.bloq[cy * z.W + cx]; };

const saltos = new Map<number, number>();
/** Un pez cada tanto: sale con una gota, arquea y vuelve a entrar. */
function peces(t: number, aP: AP, z: Juego['zona'], bx0: number, bx1: number, by0: number, by1: number) {
  for (let by = by0; by <= by1; by++) for (let bx = bx0; bx <= bx1; bx++) {
    const p = z.pisos[by * z.tw + bx]; if (!p || p.id !== 'agua' || hc(bx * 2, by * 2) > 0.5) continue; const per = 9 + hc(bx, by * 3) * 14, c = t + hc(bx * 5, by) * per, n = Math.floor(c / per), f = (c - n * per) / 0.62; if (f >= 1.05) continue;
    const s = hc(bx, by + n) < 0.5 ? -1 : 1, x0 = bx * 5 + 1.5 + hc(bx + n, by) * 2, y0 = by * 5 + 1.5 + hc(by, bx + n) * 2, x = x0 + f * 0.75 * s, y = y0 - f * 0.75 * s; if (!aguaEn(x0, y0) || !aguaEn(x0 + 0.75 * s, y0 - 0.75 * s)) continue;
    const k = (by * 512 + bx) * 4 + (f < 0.5 ? 1 : 2), v = saltos.get(k); if (v !== n && (f < 0.2 || f > 0.92)) { saltos.set(k, n); ondaEn(f < 0.5 ? x0 : x, f < 0.5 ? y0 : y, 0.85); } if (f >= 1) continue;
    const [px, py] = aP(x, y), al = Math.sin(f * Math.PI) * 11, X = Math.round(px), Y = Math.round(py - al), cae = f > 0.5 ? 1 : f < 0.3 ? -1 : 0;
    ctx.fillStyle = '#2c4452'; ctx.fillRect(X - 2, Y, 5, 2); ctx.fillStyle = '#a9c4cc'; ctx.fillRect(X - 1, Y + 1, 3, 1); ctx.fillStyle = '#1a2a34'; ctx.fillRect(X - 3 * s, Y - cae, 1, 2); ctx.fillStyle = '#dfeef0'; ctx.fillRect(X + 2 * s, Y + (cae > 0 ? 1 : 0), 1, 1);
  }
}
/** Capa del piso: va después de las baldosas y antes de objetos y personajes. */
export function ambienteSuelo(j: Juego, dt: number, t: number, aP: AP, bx0: number, bx1: number, by0: number, by1: number) {
  if (zonaDe !== j.zona.id + ':' + j.zona.semilla) reiniciar(j);
  const z = j.zona, h = j.heroe, tema = temaDe(j);
  ctx.save();
  // (23 dic 2026: el agua, su espuma y sus reflejos los pinta ahora el piso, agua_pintor.ts; de acá quedan los peces, que saltan donde de verdad hay agua y abren su onda)
  const viva = sueloNuevo() && !(window as any).__aguaVieja; if (viva) peces(t, aP, z, bx0, bx1, by0, by1);
  // ---- agua viva: destellos que corren con la corriente, espuma donde toca tierra y algún pez que salta
  if (!viva) for (let by = by0; by <= by1; by++) for (let bx = bx0; bx <= bx1; bx++) {
    const p = z.pisos[by * z.tw + bx]; if (!p || p.id !== 'agua') continue;
    const [px, py] = aP(bx * 5 + 2.5, by * 5 + 2.5); if (px < -100 || px > W + 100 || py < -60 || py > H + 60) continue;
    for (let i = 0; i < (ambienteCfg.nivel >= 2 ? 6 : 3); i++) {
      // cada destello recorre la baldosa a lo largo de x (la corriente) y vuelve a empezar
      const f = (t * (0.10 + hc(bx + i, by) * 0.08) + hc(bx * 3 + i, by * 7)) % 1, ly = hc(bx + i * 5, by + i) * 4.4 + 0.3, lx = f * 5;
      const [x, y] = aP(bx * 5 + lx, by * 5 + ly), a = Math.sin(f * Math.PI) * (0.28 + 0.2 * Math.sin(t * 3 + i));
      ctx.fillStyle = `rgba(200,225,255,${a})`; ctx.fillRect(Math.round(x), Math.round(y), 5 + (i % 3) * 2, 1); ctx.fillRect(Math.round(x) + 2, Math.round(y) + 1, 3, 1);
    }
    const agua = (X: number, Y: number) => X >= 0 && Y >= 0 && X < z.tw && Y < z.th && z.pisos[Y * z.tw + X]?.id === 'agua';
    ctx.strokeStyle = 'rgba(225,240,255,0.5)'; ctx.lineWidth = 1.5;
    for (const [dx, dy, x1, y1, x2, y2] of [[0, -1, 0, 0, 5, 0], [1, 0, 5, 0, 5, 5], [0, 1, 5, 5, 0, 5], [-1, 0, 0, 5, 0, 0]]) {
      if (agua(bx + dx, by + dy)) continue;
      // la espuma: una línea quebrada que respira hacia adentro y afuera, en tramos sueltos
      ctx.beginPath();
      for (let i = 0; i <= 10; i++) {
        const f = i / 10, m = 0.35 + 0.22 * Math.sin(t * 1.6 + i * 1.9 + bx + by) + hc(bx * 9 + i, by * 5 + dx) * 0.3;
        const wx = bx * 5 + x1 + (x2 - x1) * f - dx * m, wy = by * 5 + y1 + (y2 - y1) * f - dy * m, [x, y] = aP(wx, wy);
        if (i % 3 === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    // el pez: cada tantos segundos, un arco corto y la salpicadura al caer
    const per = 7 + hc(bx, by * 3) * 9, f = ((t + hc(bx * 5, by) * per) % per) / 0.9;
    if (f < 1 && hc(bx * 2, by * 2) < 0.6) {
      const [x, y] = aP(bx * 5 + 1 + hc(bx, by) * 3 + f * 0.8, by * 5 + 1 + hc(by, bx) * 3), alto = Math.sin(f * Math.PI) * 9;
      ctx.fillStyle = 'rgba(30,48,66,0.95)'; ctx.fillRect(Math.round(x), Math.round(y - alto), 4, 2); ctx.fillStyle = 'rgba(170,200,225,0.9)'; ctx.fillRect(Math.round(x) + 1, Math.round(y - alto), 2, 1);
      if (f < 0.2 || f > 0.8) { const k = f < 0.2 ? f / 0.2 : (f - 0.8) / 0.2; ctx.strokeStyle = `rgba(210,230,250,${0.6 * (1 - k)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x + 2, y, 3 + k * 6, 1.5 + k * 3, 0, 0, Math.PI * 2); ctx.stroke(); }
    }
  }
  // ---- reflejos: el agua devuelve las luces que tiene cerca (una estela que tiembla) y la sombra de quien pasa por la orilla
  if (!viva) {
    const esAgua = (X: number, Y: number) => X >= 0 && Y >= 0 && X < z.tw && Y < z.th && z.pisos[Y * z.tw + X]?.id === 'agua';
    let hay = false; ctx.save(); ctx.beginPath();
    for (let by = by0; by <= by1; by++) for (let bx = bx0; bx <= bx1; bx++) if (esAgua(bx, by)) {
      hay = true; const a = aP(bx * 5, by * 5), b = aP(bx * 5 + 5, by * 5), c = aP(bx * 5 + 5, by * 5 + 5), d = aP(bx * 5, by * 5 + 5);
      ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath();
    }
    let n = 0;
    if (hay) {
      ctx.clip();
      const estela = (px: number, py: number, rgb: string, largo: number, ancho: number, a0: number, sem: number) => {
        for (let i = 0; i < largo; i += 3) {
          const k = i / largo, w = ancho * (1 - k * 0.5) * (0.6 + 0.4 * Math.sin(t * 3.1 + i * 0.55 + sem)), dx = Math.sin(t * 2.2 + i * 0.4 + sem) * (1.5 + k * 4);
          ctx.fillStyle = `rgba(${rgb},${a0 * (1 - k)})`; ctx.fillRect(Math.round(px + dx - w / 2), Math.round(py + 4 + i), Math.max(1, Math.round(w)), 2);
        }
        n++;
      };
      // luces: cualquier cosa que alumbre a menos de 7 casillas de una baldosa de agua visible
      for (const o of z.objetos) {
        if (Math.abs(o.cx - h.x) + Math.abs(o.cy - h.y) > 34) continue;
        const m = objetoMeta(o.id, o.v); if (!m || !m.luz) continue;
        const [px, py] = aP(o.cx + 0.5, o.cy + 0.5); if (px < -60 || px > W + 60 || py < -260 || py > H) continue;
        const hex = m.luz[1], rgb = /^#[0-9a-f]{6}$/i.test(hex) ? `${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)}` : '255,200,120';
        estela(px, py, rgb, Math.min(150, 50 + m.luz[0] * 0.5), 9, 0.34, o.cx * 3 + o.cy);
      }
      // cuerpos: la sombra larga de quien está parado junto al agua
      const cuerpo = (e: Ent) => { const [px, py] = aP(e.x, e.y); if (px < -40 || px > W + 40 || py < -80 || py > H) return; estela(px, py, '6,10,16', 46 * ((e as any).escala ?? 1), 12 * ((e as any).escala ?? 1), 0.5, e.id); };
      if (!h.muerto) cuerpo(h);
      for (const m of j.monstruos) if (!m.muerto && Math.abs(m.x - h.x) + Math.abs(m.y - h.y) < 20) cuerpo(m);
    }
    ctx.restore();
    ((window as any).__amb ??= {}).reflejos = n;
  }
  // ---- cuervos posados: en los mundos abiertos picotean en grupos; si te acercas, levantan vuelo graznando el aire
  if (z.tipo !== 'mazmorra' && CUERVOS.test(tema) && ambienteCfg.nivel >= 1) {
    let posados = 0;
    for (let by = by0; by <= by1; by++) for (let bx = bx0; bx <= bx1; bx++) {
      if (hc(bx * 1.7 + z.semilla % 97, by * 2.3) > 0.045) continue;
      const p = z.pisos[by * z.tw + bx]; if (!p || p.id === 'agua' || /lava/.test(p.id)) continue;
      const cx = bx * 5 + 1 + hc(bx, by * 3) * 3, cy = by * 5 + 1 + hc(bx * 3, by) * 3; if (!libre(j, cx, cy)) continue;
      const key = by * z.tw + bx, v = vuelos.get(key), d = Math.hypot(cx - h.x, cy - h.y), nb = 2 + Math.floor(hc(bx * 5, by * 5) * 4);
      if (v) { v.t += dt; if (v.t > 50 && d > 16) vuelos.delete(key); continue; }
      if (d < 4.6 && !h.muerto) {
        // se espantan: salen en abanico alejándose de ti
        const ang = Math.atan2(cy - h.y, cx - h.x); vuelos.set(key, { t: 0, ang });
        for (let i = 0; i < nb; i++) { const a = ang + (hc(bx + i, by) - 0.5) * 1.5, vv = 5 + hc(bx, by + i) * 3; enVuelo.push({ x: cx + (hc(bx + i * 3, by) - 0.5) * 1.6, y: cy + (hc(bx, by + i * 3) - 0.5) * 1.6, z: 0, vx: Math.cos(a) * vv, vy: Math.sin(a) * vv, vz: 38 + hc(i, bx + by) * 30, t: -i * 0.07, f: hc(i * 7, bx) * 6 }); }
        ((window as any).__amb ??= {}).espantados = (((window as any).__amb.espantados as number) ?? 0) + nb;
        continue;
      }
      for (let i = 0; i < nb; i++) {
        const x = cx + (hc(bx + i * 3, by) - 0.5) * 1.6, y = cy + (hc(bx, by + i * 3) - 0.5) * 1.6, [px, py] = aP(x, y); if (px < -10 || px > W + 10 || py < -10 || py > H + 10) continue;
        // picotea: cada tanto baja la cabeza; a veces da un saltito
        const pic = Math.sin(t * 2.2 + i * 2.1 + bx) > 0.82 ? 2 : 0, sal = Math.sin(t * 0.9 + i * 4 + by) > 0.97 ? 2 : 0;
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(Math.round(px) - 5, Math.round(py), 10, 2);
        cuervo(Math.round(px), Math.round(py) + pic - sal, 0, hc(i, bx * by) < 0.5 ? -1 : 1); posados++;
      }
    }
    ((window as any).__amb ??= {}).cuervos = posados;
  }
  // ---- huellas: todo el que camina deja la pisada, que se va borrando. En lo blando (nieve, arena, tierra, pasto, barro,
  // ceniza) se hunde; en la piedra solo queda si llueve (mojada) o si el héroe viene de pisar sangre (roja, una docena de pasos)
  for (const m of j.monstruos) if (m.muerto && ((m as any).tMuerto ?? 9) < 0.5 && !m.dueno && Math.abs(m.x - h.x) + Math.abs(m.y - h.y) < 2.2) pasosSangre = 14;
  const BLANDO: [RegExp, string, number][] = [[/nieve|hielo/, '70,90,120', 1], [/arena|desierto|arenisca/, '74,50,22', 0.9], [/tierra_infierno|infierno|ceniza/, '20,8,6', 1], [/pantano|selva/, '14,20,10', 1], [/tierra|campamento|paramo|cueva/, '30,20,10', 0.85], [/pasto/, '22,30,12', 0.7]];
  // cada cual pisa con lo suyo: el héroe con bota (planta y taco), Thor y las bestias con pata (almohadilla y dedos), los
  // demás con pie; lo que vuela, flota o repta no deja huella
  const SIN_PIES = /murcielago|espectro|aparecida|gargola|gusano|demonio_alado|sirena|cuervo|fantasma|sin_rostro|mano_dorada|angel/;
  const DE_PATA = /thor|lobo|perro|chacal|jabali|arana|escorpion|cangrejo|oso|rata|dragon|sabueso|hiena/;
  const marca = (e: Ent) => {
    const spr = (e as any).def?.sprite as string | undefined; if (spr && SIN_PIES.test(spr)) return;
    // (el druida transformado pisa con pata, a la distancia de los pasos de la bestia: render/formas.ts)
    const bestia = e === (h as Ent) && !!pisadaHeroe.bestia;
    const forma: 'bota' | 'pata' | 'pie' = bestia ? 'pata' : e === (h as Ent) ? 'bota' : spr && DE_PATA.test(spr) ? 'pata' : 'pie';
    const p = pisoEn(j, e.x, e.y); if (!p) return;
    // (23 dic 2026: en el agua viva no queda pisada: cada paso abre su onda y levanta gotas)
    if (aguaEn(e.x, e.y)) { const u = ultPaso.get(e.id), yo = e === (h as Ent); if (!u) { ultPaso.set(e.id, [e.x, e.y, 1]); return; } if (Math.hypot(e.x - u[0], e.y - u[1]) < (forma === 'pata' ? 0.4 : 0.58)) return; ultPaso.set(e.id, [e.x, e.y, -u[2]]); ondaEn(e.x + u[2] * 0.12, e.y - u[2] * 0.12, yo ? 1.15 : Math.min(1.5, 0.9 * ((e as any).escala ?? 1))); if (chapoteos.length < 40) chapoteos.push({ x: e.x, y: e.y, t: 0 }); if (yo) pasosSangre = pasosBarro = 0; return; }
    const esH = e === (h as Ent), bl = BLANDO.find((b) => b[0].test(p.id));
    const sangre = esH && pasosSangre > 0, mojado = !bl && z.lluvia && z.tipo !== 'mazmorra', barro = esH && !bl && pasosBarro > 0;
    if (esH && bl) { pasosBarro = 12; barroRgb = bl[1]; barroClaro = /nieve|hielo/.test(p.id); }
    if (!bl && !sangre && !mojado && !barro) { ultPaso.delete(e.id); if (esH) ladoAnt = -1; return; }
    // el héroe: donde apoya el pie de verdad, en el cuadro en que apoya
    if (esH && !bestia && !(window as any).__huellaVieja) {
      const pn = pisadaNueva(h); if (!pn) return;
      // (23 dic 2026, sangre_suelo.ts: la bota que pisa sangre fresca la va dejando en el piso, cada paso menos)
      if (sangreViva()) { const se = sangreEn(pn.x, pn.y); if (se) { botas = 1; botasPal = se.pal; } else if (botas > 0.06) { const sx = Math.cos(pn.ang), sy = Math.sin(pn.ang); huellaSangre(pn.x, pn.y, Math.atan2(sy * 2 - sx, sx + sy * 2), botas * 0.75, botasPal); botas *= 0.80; if (sangre) pasosSangre--; return; } if (sangre) { pasosSangre--; return; } }
      const tam = 1, k0 = sangre ? (pasosSangre / 14) : bl ? bl[2] : barro ? 0.35 + 0.65 * pasosBarro / 12 : 0.6;
      const rgb = sangre ? '120,8,6' : bl ? bl[1] : barro ? (barroClaro ? '200,214,230' : barroRgb) : '8,10,14';
      huellas.push({ x: pn.x, y: pn.y, t: 0, ang: pn.ang, lado: 0, clara: !!bl && /nieve|hielo/.test(p.id), rgb, vida: sangre ? 26 : bl ? 22 : barro ? 16 : 5, k: k0 * tam, f: forma });
      if (sangre) pasosSangre--; else if (barro && !bl) pasosBarro--;
      if (huellas.length > (E.tactil ? 130 : 240)) huellas.splice(0, huellas.length - (E.tactil ? 130 : 240));
      return;
    }
    const u = ultPaso.get(e.id);
    if (!u) { ultPaso.set(e.id, [e.x, e.y, 1]); return; }
    const d = Math.hypot(e.x - u[0], e.y - u[1]); if (d < (bestia ? (pisadaHeroe.bestia === 'oso' ? 0.42 : 0.34) : esH ? 0.46 : forma === 'pata' ? 0.3 : 0.55)) return;
    if (d < 3) {
      const ang = Math.atan2((e.x + e.y - u[0] - u[1]) / 2, e.x - e.y - u[0] + u[1]), tam = Math.min(1.7, Math.max(0.8, (e as any).escala ?? 1));
      if (sangre) { huellas.push({ x: e.x, y: e.y, t: 0, ang, lado: u[2], clara: false, rgb: '120,8,6', vida: 26, k: (pasosSangre / 14) * tam, f: forma }); pasosSangre--; }
      else if (bl) huellas.push({ x: e.x, y: e.y, t: 0, ang, lado: u[2], clara: /nieve|hielo/.test(p.id), rgb: bl[1], vida: 22, k: bl[2] * tam, f: forma });
      // sobre piedra, con las botas todavía sucias: la pisada de barro (o de nieve) que se va gastando paso a paso
      else if (barro) { huellas.push({ x: e.x, y: e.y, t: 0, ang, lado: u[2], clara: false, rgb: barroClaro ? '200,214,230' : barroRgb, vida: 16, k: (0.35 + 0.65 * pasosBarro / 12) * tam, f: forma }); pasosBarro--; }
      else huellas.push({ x: e.x, y: e.y, t: 0, ang, lado: u[2], clara: false, rgb: '8,10,14', vida: 5, k: 0.6 * tam, f: forma });
    }
    ultPaso.set(e.id, [e.x, e.y, -u[2]]);
    if (huellas.length > (E.tactil ? 130 : 240)) huellas.splice(0, huellas.length - (E.tactil ? 130 : 240));
  };
  if (!h.muerto) marca(h);
  for (const m of j.monstruos) if (!m.muerto && Math.abs(m.x - h.x) + Math.abs(m.y - h.y) < 16) marca(m);
  (window as any).__huellas = huellas.length; (window as any).__huellasArr = huellas;
  ((window as any).__amb ??= {}).ratas = ratas.length; (window as any).__amb.chapoteos = chapoteos.length;
  for (let i = huellas.length - 1; i >= 0; i--) {
    const q = huellas[i], vida = q.vida ?? 16; q.t += dt; if (q.t > vida) { huellas.splice(i, 1); continue; }
    const [px, py] = aP(q.x, q.y); if (px < -8 || px > W + 8 || py < -8 || py > H + 8) continue;
    // la pisada va a un costado de la línea de marcha (pie izquierdo, pie derecho) y tiene forma de pie: planta y talón
    const k = q.k ?? 1, ox = -Math.sin(q.ang) * 2.8 * q.lado, oy = Math.cos(q.ang) * 1.4 * q.lado, a = 0.78 * Math.min(1, k) * (1 - q.t / vida) ** 0.7;
    const fx = px + ox, fy = py + oy, ca = Math.cos(q.ang), sa = Math.sin(q.ang), tm = Math.max(0.8, k) * 1.2;
    ctx.fillStyle = `rgba(${q.rgb ?? '40,26,12'},${a})`;
    if (q.f === 'pata') {
      // la pata: una almohadilla y tres dedos adelante, chica y junta
      const t2 = tm * 0.62; ctx.beginPath(); ctx.ellipse(fx, fy, 1.7 * t2, 1.1 * t2, q.ang, 0, Math.PI * 2); ctx.fill();
      for (const d of [-0.7, 0, 0.7]) { const ax = Math.cos(q.ang + d), ay = Math.sin(q.ang + d); ctx.beginPath(); ctx.ellipse(fx + ax * 2.9 * t2, fy + ay * 1.45 * t2, 0.8 * t2, 0.6 * t2, 0, 0, Math.PI * 2); ctx.fill(); }
    } else {
      // la bota del héroe: planta ancha, el arco vacío y el taco; el pie de los demás, más corto y sin taco marcado
      const bt = q.f === 'bota' ? 1.3 : 0.9;
      ctx.beginPath(); ctx.ellipse(fx + ca * 1.5 * tm * bt, fy + sa * 0.75 * tm * bt, 2.6 * tm * bt, 1.3 * tm * bt, q.ang, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(fx - ca * 2.7 * tm * bt, fy - sa * 1.35 * tm * bt, (q.f === 'bota' ? 1.5 : 1.1) * tm * bt, (q.f === 'bota' ? 1.05 : 0.8) * tm * bt, q.ang, 0, Math.PI * 2); ctx.fill();
      if (q.f === 'bota') { ctx.fillStyle = `rgba(${q.rgb ?? '40,26,12'},${a * 0.55})`; ctx.beginPath(); ctx.ellipse(fx + ca * 1.5 * tm * bt, fy + sa * 0.75 * tm * bt, 3.3 * tm * bt, 1.75 * tm * bt, q.ang, 0, Math.PI * 2); ctx.fill(); }
    }
    // en la nieve, el borde levantado que da la luz
    if (q.clara) { ctx.fillStyle = `rgba(240,248,255,${a * 0.6})`; ctx.fillRect(Math.round(fx) - 2, Math.round(fy + 1.6 * tm), 4, 1); }
  }
  // ---- chapoteo: correr bajo la lluvia levanta agua en cada zancada
  if (z.lluvia && z.tipo !== 'mazmorra' && !h.muerto && (h.acc === 'correr' || h.acc === 'caminar')) {
    tChapoteo -= dt; if (tChapoteo <= 0) { tChapoteo = h.acc === 'correr' ? 0.15 : 0.26; chapoteos.push({ x: h.x + (Math.random() - 0.5) * 0.3, y: h.y + (Math.random() - 0.5) * 0.3, t: 0 }); }
  }
  for (let i = chapoteos.length - 1; i >= 0; i--) {
    const q = chapoteos[i]; q.t += dt; if (q.t > 0.42) { chapoteos.splice(i, 1); continue; }
    const [px, py] = aP(q.x, q.y), k = q.t / 0.42;
    if (!lluviaViva()) { ctx.strokeStyle = `rgba(190,210,240,${0.55 * (1 - k)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(px, py, 3 + k * 9, 1.5 + k * 4.5, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = `rgba(205,220,240,${0.7 * (1 - k)})`; const alto = Math.sin(k * Math.PI) * 7;
    for (const s of lluviaViva() ? [-1.3, -0.6, 0.2, 0.9, 1.4] : [-1, 0, 1]) ctx.fillRect(Math.round(px + s * (3 + k * 6)), Math.round(py - alto * (s ? 0.7 : 1)), 1, 2);
  }
  // ---- ratas: en las mazmorras de obra corretean pegadas a los muros y huyen si te acercas
  if (z.tipo === 'mazmorra' && !z.hueco && !/celestial|abismo/.test(tema)) {
    const n = E.tactil ? 4 : 7;
    for (let i = ratas.length - 1; i >= 0; i--) if (Math.hypot(ratas[i].x - h.x, ratas[i].y - h.y) > 24) ratas.splice(i, 1);
    for (let k = 0; ratas.length < n && k < 12; k++) { const a = Math.random() * Math.PI * 2, d = 9 + Math.random() * 8, x = h.x + Math.cos(a) * d, y = h.y + Math.sin(a) * d; if (libre(j, x, y)) ratas.push({ x, y, vx: 0, vy: 0, t: 0 }); }
    for (const q of ratas) {
      q.t -= dt;
      const dh = Math.hypot(q.x - h.x, q.y - h.y), huye = dh < 3.2;
      if (q.t <= 0 || huye) {
        // corre un trecho y se queda quieta olisqueando; si la asustas, sale disparada en contra
        const a = huye ? Math.atan2(q.y - h.y, q.x - h.x) + (Math.random() - 0.5) * 0.9 : Math.random() * Math.PI * 2, v = huye ? 7 : Math.random() < 0.35 ? 0 : 3.4;
        q.vx = Math.cos(a) * v; q.vy = Math.sin(a) * v; q.t = huye ? 0.35 : 0.3 + Math.random() * 1.1;
      }
      const nx = q.x + q.vx * dt, ny = q.y + q.vy * dt;
      if (libre(j, nx, ny)) { q.x = nx; q.y = ny; } else { q.vx = -q.vx * 0.6 + (Math.random() - 0.5) * 2; q.vy = -q.vy * 0.6 + (Math.random() - 0.5) * 2; q.t = 0.2; }
      const [px, py] = aP(q.x, q.y); if (px < -10 || px > W + 10 || py < -10 || py > H + 10) continue;
      const sx = q.vx - q.vy, quieta = Math.abs(q.vx) + Math.abs(q.vy) < 0.3;
      if (!quieta) (q as any).dir = sx < 0 ? -1 : 1;
      const dir = (q as any).dir ?? 1, X = Math.round(px), Y = Math.round(py), fase = (q as any).fase = ((q as any).fase ?? Math.random() * 9) + dt * (quieta ? 3 : 18);
      // sombra, cola que culebrea, cuerpo (corre en dos tiempos; quieta se sienta y olfatea) y el ojo que brilla
      ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.beginPath(); ctx.ellipse(X, Y + 1, 7, 2.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#a07a72'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X - dir * 6, Y - 2);
      for (let c = 1; c <= 4; c++) ctx.lineTo(X - dir * (6 + c * 2.3), Y - 2 + Math.sin(fase * 0.7 + c * 1.1) * (quieta ? 1 : 1.8) - c * 0.2);
      ctx.stroke();
      const im = rataSpr(quieta ? 2 : Math.floor(fase) % 2);
      ctx.save(); ctx.translate(X, Y + (quieta ? 0 : (Math.floor(fase) % 2 ? -1 : 0))); ctx.scale(dir, 1); ctx.drawImage(im, -8, -9); ctx.restore();
      if (Math.sin(fase * 0.31 + q.x) > 0.2) { ctx.fillStyle = 'rgba(255,120,60,0.9)'; ctx.fillRect(X + dir * 5 - (dir < 0 ? 1 : 0), Y - (quieta ? 7 : 5), 1, 1); }
    }
  }
  ctx.restore();
}

const BRUMA = /paramo|cementerio|selva|ahogada/;
const HAZ = /cueva|cripta|catacumbas|abadia|templo|tumba|catedral_ahogada|mina/;
/** Capa del aire: va arriba de todo (después de la luz), antes de la lluvia. */
export function ambienteAire(j: Juego, dt: number, t: number, aP: AP) {
  if (zonaDe !== j.zona.id + ':' + j.zona.semilla) reiniciar(j);
  const z = j.zona, h = j.heroe, tema = temaDe(j), poco = ambienteCfg.nivel < 2;
  ctx.save();
  // ---- cuervos en vuelo: suben aleteando y se pierden por arriba
  for (let i = enVuelo.length - 1; i >= 0; i--) {
    const q = enVuelo[i]; q.t += dt; if (q.t < 0) continue;
    q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vz += 26 * dt;
    const [px, py] = aP(q.x, q.y), Y = py - q.z; if (q.t > 6 || Y < -30 || px < -40 || px > W + 40) { enVuelo.splice(i, 1); continue; }
    ctx.globalAlpha = Math.min(1, 1.4 - q.t / 5);
    // (23 dic 2026: el que levanta vuelo abre las alas de verdad, con el pájaro de presencias.ts. Antes eran cinco puntos que se agitaban)
    if (faunaNueva()) { const im = spriteAve('cuervo', Math.atan2((q.vx + q.vy) * 8 - q.vz, (q.vx - q.vy) * 16), Math.floor(t * 15 + q.f) & 7, 0); ctx.drawImage(im, Math.round(px - im.width / 2), Math.round(Y - im.height / 2)); }
    else cuervo(Math.round(px), Math.round(Y), Math.sin(t * 17 + q.f), q.vx - q.vy < 0 ? -1 : 1);
    ctx.globalAlpha = 1;
  }
  ((window as any).__amb ??= {}).volando = enVuelo.length;
  faunaAire(ctx, aP); // (los murciélagos: render/fauna.ts)
  ojosMisterio(ctx, j, aP, W, H, t, dt);
  // ---- neblina baja: jirones anchos y bajos que se arrastran con el viento, anclados al mundo
  ((window as any).__amb ??= {}).jirones = jirones.length; (window as any).__amb.motas = motas.length;
  // (acto 3: el Manglar Negro lleva la suya, tupida, baja y verde gris sobre el agua: `bruma` en zonas_propias)
  const vb = varianteDe(z.id)?.bruma, nJ = vb ? Math.round(vb.n * (E.tactil ? 0.55 : 1)) : E.tactil ? 5 : 9, cJ = vb?.c ?? '170,182,196', aJ = vb?.a ?? 1;
  if (z.tipo !== 'mazmorra' && (BRUMA.test(tema) || vb) && !poco && !(window as any).__sinBruma) {
    while (jirones.length < nJ) jirones.push({ x: h.x + (Math.random() - 0.5) * 44, y: h.y + (Math.random() - 0.5) * 44, r: 90 + Math.random() * 110, v: 0.5 + Math.random() * 0.9, f: Math.random() * 6 });
    if (jirones.length > nJ) jirones.length = nJ;
    for (const q of jirones) {
      q.x += q.v * dt; q.y -= q.v * 0.35 * dt;
      // el que se aleja vuelve a entrar por el otro lado del héroe
      if (q.x - h.x > 24) q.x -= 48; if (h.x - q.x > 24) q.x += 48; if (q.y - h.y > 24) q.y -= 48; if (h.y - q.y > 24) q.y += 48;
      const [px, py] = aP(q.x, q.y); if (px < -q.r || px > W + q.r || py < -q.r || py > H + q.r) continue;
      const a = (0.075 + 0.035 * Math.sin(t * 0.5 + q.f)) * aJ, g = ctx.createRadialGradient(px, py, 0, px, py, q.r);
      g.addColorStop(0, `rgba(${cJ},${a})`); g.addColorStop(0.6, `rgba(${cJ},${a * 0.5})`); g.addColorStop(1, `rgba(${cJ},0)`);
      ctx.save(); ctx.translate(px, py); ctx.scale(1, 0.34); ctx.translate(-px, -py); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, q.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  }
  // ---- haces de luz: por las grietas del techo entra un rayo inclinado, con polvo que flota adentro
  // (acto 2: cada tumba con sus haces: muchos de oro en el templo del sol, la luz fría de la boca del pozo, ninguno en la cámara
  //  del rey sin sombra ni en el fondo del pozo)
  const vz = varianteDe(z.id), vh = vz?.haz;
  if (z.tipo === 'mazmorra' && HAZ.test(tema) && vh !== null) {
    const frio = vh ? !!vh.frio : /cueva|catedral_ahogada|mina/.test(tema), c = vh ? vh.c : frio ? '170,205,235' : '255,226,170';
    if ((window as any).__hazViejo) hacesViejos(z, h, t, aP, c, poco);
    else haces(z, h, t, aP, c, frio, poco, vh?.dens);
  }
  // ---- motas del mundo: brasas que suben, polvo que flota, oro que asciende, escarcha que brilla
  const tipo = vz?.motas !== undefined ? vz.motas : /infierno|santuario|abismo/.test(tema) ? 'brasa' : /celestial/.test(tema) ? 'oro' : /hielo/.test(tema) ? 'escarcha' : z.tipo === 'mazmorra' && /tumba|cripta|catacumbas|abadia|mina|templo/.test(tema) ? 'polvo' : '';
  if (tipo) {
    const n = Math.round((E.tactil ? 26 : 46) * (poco ? 0.5 : 1));
    while (motas.length < n) motas.push({ x: Math.random() * W, y: Math.random() * H, v: 0.5 + Math.random(), f: Math.random() * 6.28 });
    if (motas.length > n) motas.length = n;
    if (tipo !== 'polvo') ctx.globalCompositeOperation = 'lighter';
    for (const q of motas) {
      const sube = tipo === 'brasa' ? 34 : tipo === 'oro' ? 13 : tipo === 'escarcha' ? -5 : 3;
      q.y -= sube * q.v * dt; q.x += Math.sin(t * 0.9 + q.f) * (tipo === 'brasa' ? 16 : 7) * dt;
      if (q.y < -6) { q.y = H + 4; q.x = Math.random() * W; } if (q.y > H + 6) { q.y = -4; q.x = Math.random() * W; } if (q.x < -6) q.x = W + 4; if (q.x > W + 6) q.x = -4;
      const p = 0.5 + 0.5 * Math.sin(t * (tipo === 'escarcha' ? 5 : 2.2) + q.f), X = Math.round(q.x), Y = Math.round(q.y);
      if (tipo === 'brasa') { ctx.fillStyle = `rgba(255,${120 + Math.round(90 * p)},40,${0.35 + 0.5 * p})`; ctx.fillRect(X, Y, q.v > 1.1 ? 2 : 1, q.v > 1.1 ? 2 : 1); }
      else if (tipo === 'oro') { ctx.fillStyle = `rgba(255,224,130,${0.2 + 0.5 * p})`; ctx.fillRect(X, Y, 1, 1); if (q.v > 1.2) ctx.fillRect(X - 1, Y, 3, 1); }
      else if (tipo === 'escarcha') { ctx.fillStyle = `rgba(210,238,255,${0.7 * p * p})`; ctx.fillRect(X, Y, 1, 1); if (p > 0.85) { ctx.fillRect(X - 1, Y, 3, 1); ctx.fillRect(X, Y - 1, 1, 3); } }
      else { ctx.fillStyle = `rgba(190,178,150,${0.1 + 0.16 * p})`; ctx.fillRect(X, Y, 1, 1); }
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.restore();
}

/** El haz de antes (un trapecio con degradé a lo largo y los bordes cortados), solo para comparar con `__hazViejo`. */
function hacesViejos(z: Juego['zona'], h: Ent, t: number, aP: AP, c: string, poco: boolean) {

    const x0 = Math.floor(h.x) - 26, y0 = Math.floor(h.y) - 26;
    ctx.globalCompositeOperation = 'lighter';
    for (let cy = y0; cy < y0 + 52; cy++) for (let cx = x0; cx < x0 + 52; cx++) {
      if (cx < 0 || cy < 0 || cx >= z.W || cy >= z.H || hc(cx * 1.7 + 11, cy * 2.3 + 5) > 0.0042 || z.bloq[cy * z.W + cx]) continue;
      const [px, py] = aP(cx + 0.5, cy + 0.5); if (px < -80 || px > W + 80 || py < -20 || py > H + 220) continue;
      const k = 0.75 + 0.25 * Math.sin(t * 0.8 + cx), alto = 190, corr = -62;
      const g = ctx.createLinearGradient(px + corr, py - alto, px, py); g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(0.35, `rgba(${c},${0.1 * k})`); g.addColorStop(1, `rgba(${c},${0.2 * k})`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(px + corr - 9, py - alto); ctx.lineTo(px + corr + 9, py - alto); ctx.lineTo(px + 24, py + 3); ctx.lineTo(px - 24, py - 3); ctx.closePath(); ctx.fill();
      const gp = ctx.createRadialGradient(px, py, 0, px, py, 30); gp.addColorStop(0, `rgba(${c},${0.2 * k})`); gp.addColorStop(1, `rgba(${c},0)`);
      ctx.save(); ctx.translate(px, py); ctx.scale(1, 0.5); ctx.translate(-px, -py); ctx.fillStyle = gp; ctx.beginPath(); ctx.arc(px, py, 30, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      if (!poco) for (let i = 0; i < 7; i++) { const f = (t * (0.05 + hc(cx + i, cy) * 0.05) + hc(cx, cy + i)) % 1, x = px + corr * (1 - f) + (hc(cx + i * 3, cy) - 0.5) * 26 * (0.4 + f * 0.6), y = py - alto * (1 - f); ctx.fillStyle = `rgba(${c},${0.5 * Math.sin(f * Math.PI)})`; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); }
    }
    ctx.globalCompositeOperation = 'source-over';
  }

/* ---- Haces de luz del techo (Rick, 20 nov 2026: "parece muy geométrica, cortada").
 * El haz es un cono de luz con volumen: el perfil de lado a lado es una campana (sin canto), adentro corren hebras más
 * claras y más oscuras que no llegan parejas al piso, la densidad del aire varía (ruido de valor), nace de a poco arriba y
 * se posa en un charco de luz moteado. Todo eso se hornea una vez por color en dos texturas (dos juegos de hebras) que se
 * funden despacio, y el cono entero va en un solo drawImage con una transformación que lo inclina: sin costuras. El polvo
 * flota adentro, más brillante en el centro del haz, y algunas motas destellan al cruzar una hebra. Solo se ve el haz que
 * cae sobre piso ya explorado (antes se pintaban cuñas sobre el negro de lo no visto). */
const HAZ_TW = 64, HAZ_TH = 224, HAZ_ALTO = 190, HAZ_CORR = -62, HAZ_ARRIBA = 18, HAZ_ABAJO = 58;
type TexHaz = { a: HTMLCanvasElement; b: HTMLCanvasElement; charco: HTMLCanvasElement };
const texHaces = new Map<string, TexHaz>();
function ruido1(x: number, sem: number) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hc(i + sem, sem * 0.37) * (1 - u) + hc(i + 1 + sem, sem * 0.37) * u; }
function ruido2(x: number, y: number, sem: number) {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hc(i + sem, j), b = hc(i + 1 + sem, j), cc = hc(i + sem, j + 1), d = hc(i + 1 + sem, j + 1);
  return (a * (1 - ux) + b * ux) * (1 - uy) + (cc * (1 - ux) + d * ux) * uy;
}
const suave = (a: number, b: number, x: number) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
function texturaHaz(c: string, sem: number): HTMLCanvasElement {
  const cv = document.createElement('canvas'); cv.width = HAZ_TW; cv.height = HAZ_TH;
  const g = cv.getContext('2d')!, img = g.createImageData(HAZ_TW, HAZ_TH), [r, gg, bb] = c.split(',').map(Number);
  // las hebras: cada una con su sitio, su ancho, su fuerza y su largo (unas se cortan antes del piso)
  const hebras: { u: number; w: number; k: number; f: number }[] = [];
  for (let i = 0; i < 7; i++) hebras.push({ u: (hc(sem + i, 3.1) - 0.5) * 1.3, w: 0.035 + hc(sem + i, 7.7) * 0.12, k: (hc(sem + i, 9.3) < 0.3 ? -0.45 : 0.4 + hc(sem + i, 1.9) * 0.6), f: i * 1.7 + sem });
  for (let y = 0; y < HAZ_TH; y++) {
    const v = (y + 0.5) / HAZ_TH, ancho = (HAZ_ARRIBA + (HAZ_ABAJO - HAZ_ARRIBA) * v) / HAZ_ABAJO;
    // nace de a poco arriba (no hay un corte donde empieza) y al llegar al piso se abre en el charco
    const nace = suave(0, 0.42, v) * (0.75 + 0.25 * ruido1(v * 3, sem + 40)), llega = 1 - suave(0.7, 1, v);
    for (let x = 0; x < HAZ_TW; x++) {
      const u = (((x + 0.5) / HAZ_TW) * 2 - 1) / ancho;
      if (Math.abs(u) > 1.25) continue;
      // campana de lado a lado, con el borde que respira (ruido) en vez de una raya
      const borde = 1 + (ruido1(v * 7 + (u > 0 ? 50 : 0), sem + 11) - 0.5) * 0.35;
      let campana = Math.exp(-(u * u) * 2.6 / (borde * borde)) * (1 - suave(0.8 * borde, 1.2 * borde, Math.abs(u)));
      let hebra = 0;
      for (const q of hebras) { const largo = 0.55 + 0.45 * ruido1(v * 2.2 + q.f, sem + 70); hebra += q.k * Math.exp(-(((u - q.u) / q.w) ** 2)) * largo; }
      const aire = 0.72 + 0.5 * ruido2(u * 2.4 + 10, v * 7 - sem, sem + 5) - 0.12 * ruido2(u * 6, v * 18, sem + 9);
      const a = Math.max(0, campana * (0.55 + 0.45 * Math.max(-0.6, hebra)) * aire * nace * llega);
      const o = (y * HAZ_TW + x) * 4; img.data[o] = r; img.data[o + 1] = gg; img.data[o + 2] = bb; img.data[o + 3] = Math.min(255, Math.round(a * 255));
    }
  }
  g.putImageData(img, 0, 0); return cv;
}
function charcoHaz(c: string): HTMLCanvasElement {
  const Wc = 112, Hc = 56, cv = document.createElement('canvas'); cv.width = Wc; cv.height = Hc;
  const g = cv.getContext('2d')!, img = g.createImageData(Wc, Hc), [r, gg, bb] = c.split(',').map(Number);
  for (let y = 0; y < Hc; y++) for (let x = 0; x < Wc; x++) {
    const dx = (x + 0.5 - Wc / 2) / (Wc / 2), dy = (y + 0.5 - Hc / 2) / (Hc / 2), d = Math.sqrt(dx * dx + dy * dy);
    const borde = 1 + (ruido1(Math.atan2(dy, dx) * 2.5 + 9, 3) - 0.5) * 0.3;
    if (d > borde) continue;
    const k = (1 - suave(0, borde, d)) ** 1.6, mota = 0.78 + 0.4 * ruido2(dx * 4 + 3, dy * 8, 21);
    const o = (y * Wc + x) * 4; img.data[o] = r; img.data[o + 1] = gg; img.data[o + 2] = bb; img.data[o + 3] = Math.min(255, Math.round(k * mota * 255));
  }
  g.putImageData(img, 0, 0); return cv;
}
function texDe(c: string): TexHaz { let q = texHaces.get(c); if (!q) { q = { a: texturaHaz(c, 13), b: texturaHaz(c, 57), charco: charcoHaz(c) }; texHaces.set(c, q); } return q; }

function haces(z: Juego['zona'], h: Ent, t: number, aP: AP, c: string, frio: boolean, poco: boolean, dens = 0.0042) {
  const x0 = Math.floor(h.x) - 26, y0 = Math.floor(h.y) - 26, tx = texDe(c), fuerza = (window as any).__hazFuerza ?? 1;
  const nPolvo = poco ? 0 : E.tactil ? 9 : 22, cm = frio ? '214,232,248' : '255,240,212';
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  let n = 0;
  for (let cy = y0; cy < y0 + 52; cy++) for (let cx = x0; cx < x0 + 52; cx++) {
    if (cx < 0 || cy < 0 || cx >= z.W || cy >= z.H || hc(cx * 1.7 + 11, cy * 2.3 + 5) > dens || z.bloq[cy * z.W + cx]) continue;
    if (!z.explorado[Math.floor(cy / 5) * z.tw + Math.floor(cx / 5)]) continue;
    const [px, py] = aP(cx + 0.5, cy + 0.5); if (px < -100 || px > W + 100 || py < -20 || py > H + 220) continue;
    n++;
    const s = cx * 0.61 + cy * 0.37;
    // pasa una nube: la fuerza sube y baja despacio, con un temblor apenas
    const k = (0.78 + 0.22 * Math.sin(t * 0.23 + s)) * (0.94 + 0.06 * Math.sin(t * 1.3 + s * 2)) * fuerza;
    const fa = 0.5 + 0.5 * Math.sin(t * 0.31 + s * 1.7);
    // el cono: la textura ya trae el ancho que crece; la transformación lo inclina (arriba corrido HAZ_CORR)
    const sx = (HAZ_ABAJO * 2) / HAZ_TW, sy = (HAZ_ALTO + 4) / HAZ_TH, sh = -HAZ_CORR / HAZ_TH;
    ctx.save();
    ctx.transform(sx, 0, sh, sy, px + HAZ_CORR - HAZ_ABAJO, py - HAZ_ALTO);
    ctx.globalAlpha = 0.42 * k * (1 - fa * 0.5); ctx.drawImage(tx.a, 0, 0);
    ctx.globalAlpha = 0.42 * k * (0.5 + fa * 0.5); ctx.drawImage(tx.b, 0, 0);
    ctx.restore();
    // el charco de luz en el piso, moteado y sin borde. Va encima de todo (capa del aire): si delante hay muro, el charco
    // quedaría pintado sobre el muro, así que pierde fuerza según cuánto de lo de delante está tapado
    let libre = 0, total = 0;
    for (let dy = 0; dy <= 2; dy++) for (let dx = 0; dx <= 2; dx++) { if (!dx && !dy) continue; const X = cx + dx, Y = cy + dy; total++; if (X < z.W && Y < z.H && !z.bloq[Y * z.W + X]) libre++; }
    const kc = k * (libre / total) ** 2;
    ctx.globalAlpha = 0.3 * kc; ctx.drawImage(tx.charco, px - 56, py - 24, 112, 52);
    ctx.globalAlpha = 0.22 * kc; ctx.drawImage(tx.charco, px - 26, py - 10, 52, 22);
    // polvo: cada mota deriva despacio dentro del cono; brilla más en el centro y destella al cruzar una hebra
    for (let i = 0; i < nPolvo; i++) {
      const a1 = hc(cx + i * 3.1, cy + 1.3), a2 = hc(cx - i * 1.7, cy + 9.1), a3 = hc(cx + i, cy - i);
      const v = 0.12 + 0.86 * (0.5 + 0.5 * Math.sin(t * (0.05 + a1 * 0.07) + a2 * 6.28));
      const u = Math.sin(t * (0.11 + a3 * 0.12) + a1 * 6.28) * 0.75 + Math.sin(t * 0.7 + i) * 0.06;
      const ancho = HAZ_ARRIBA + (HAZ_ABAJO - HAZ_ARRIBA) * v, X = px + HAZ_CORR * (1 - v) + u * ancho * 0.6, Y = py - HAZ_ALTO * (1 - v);
      const centro = Math.exp(-u * u * 2.4) * suave(0.05, 0.4, v), tw = 0.5 + 0.5 * Math.sin(t * (1.2 + a2 * 2.5) + a3 * 6.28);
      const al = centro * (0.25 + 0.6 * tw * tw) * k; if (al < 0.04) continue;
      ctx.globalAlpha = Math.min(1, al); ctx.fillStyle = `rgb(${cm})`;
      const Xr = Math.round(X), Yr = Math.round(Y);
      ctx.fillRect(Xr, Yr, 1, 1);
      if (a2 > 0.82 && tw > 0.86 && centro > 0.5) { ctx.globalAlpha = Math.min(1, al * 0.55); ctx.fillRect(Xr - 1, Yr, 3, 1); ctx.fillRect(Xr, Yr - 1, 1, 3); }
    }
  }
  ctx.restore();
  ((window as any).__amb ??= {}).haces = n;
}
