// Crear héroe: cada clase se presenta en grande con su pose, su luz y su ficha (rol, dificultad, atributos y ramas).
import { llaveExtremo } from './reglas_ui';
import { ctx, W, H, E, RES, pulso } from '../nucleo/lienzo';
import { texto, T, TT, boton, marco, dentro, envolver, TITULO, anotarToque } from './comun';
import { SEL_N, SEL_ENT, SEL_FPS } from '../motor/vigilia';
import { cuadrosHeroe, cuadrosPiso, cuadrosRetrato, RETRATO_ALTO, cuadrosSel, metaSel, objetoMeta, dibujar, dibujarTenido, type Cuadro } from '../motor/assets';
import { CLASES, HABILIDADES, nombreClase, type Habilidad } from '../datos/clases';
import { iconoHab } from './juego_ui';
import { fuegoMundo, dibujarFuegosMundo } from '../render/fuego';
import { fuegoSuelto, dibujarVivos } from '../render/fuego_vivo';
import { fogataMenu } from '../render/lumbre_viva';
import { R } from '../nucleo/azar';
import { spriteConLuz } from '../render/luz_gpu';
import { Sonido } from '../audio/sonido';
import { menusViejos, dibujarSello, dibujarPanel, pegar, zocalo, pieza, enChaf } from './forja_menu';
import { M } from './forja_taller';
import { textoGotico } from './texto_gotico';
import { emblemaClase, calaveraDificultad } from './emblema_clase';
import { laminaClase, precargarArteClases } from './arte_clase';
import { fogata } from './vigilia';
import { armaGrandeVieja } from '../render/arma_grande';
import { vistaViva, pestanaAspecto, heroeAspecto, pestanas, fichaAspecto, aspectoCreado } from './crear_aspecto';
import type { Clase } from '../juego/tipos_objetos';

type Rol = 'cuerpo' | 'distancia' | 'invocador' | 'apoyo';
interface Ficha { rol: Rol[]; dif: 1 | 2 | 3; frase: [string, string]; luz: [number, number, number]; part: 'brasas' | 'motas' | 'chispas' | 'hojas' | 'bruma' | 'viento' | 'luciernagas' | 'burbujas'; sonido: string; mecanica: [string, string] }
export const FICHA: Record<string, Ficha> = {
  berserker: { rol: ['cuerpo'], dif: 1, frase: ['Mientras sangre, pelea.', 'While he bleeds, he fights.'], luz: [255, 90, 30], part: 'brasas', sonido: 'grito_guerra', mecanica: ['Furia: cada golpe la llena y la furia llena pega más fuerte.', 'Fury: every hit builds it, and full fury hits harder.'] },
  templario: { rol: ['cuerpo', 'apoyo'], dif: 1, frase: ['La luz no se negocia.', 'The light is not negotiable.'], luz: [255, 220, 140], part: 'motas', sonido: 'luz', mecanica: ['Auras: una luz que lo rodea a él y a sus aliados todo el tiempo.', 'Auras: a light that surrounds him and his allies at all times.'] },
  arcanista: { rol: ['distancia'], dif: 2, frase: ['Tres elementos, una sola voluntad.', 'Three elements, a single will.'], luz: [110, 160, 255], part: 'chispas', sonido: 'hielo_lanzar', mecanica: ['Cargas: cada hechizo de un elemento prepara al siguiente.', 'Charges: each spell of one element primes the next.'] },
  cazadora: { rol: ['distancia'], dif: 2, frase: ['Lo que ve, lo alcanza.', 'What she sees, she reaches.'], luz: [170, 200, 255], part: 'hojas', sonido: 'flecha', mecanica: ['Trampas y un halcón compañero que marca a la presa.', 'Traps and a hawk companion that marks the prey.'] },
  nigromante: { rol: ['invocador'], dif: 3, frase: ['Los muertos también juran lealtad.', 'The dead swear loyalty too.'], luz: [90, 230, 130], part: 'bruma', sonido: 'invocar', mecanica: ['Cadáveres: cada enemigo caído es un soldado o una bomba.', 'Corpses: every fallen foe is a soldier or a bomb.'] },
  monje: { rol: ['cuerpo'], dif: 3, frase: ['El viento no se cansa.', 'The wind never tires.'], luz: [255, 170, 70], part: 'viento', sonido: 'tajo', mecanica: ['Combos: tres golpes seguidos liberan un remate.', 'Combos: three hits in a row unleash a finisher.'] },
  druida: { rol: ['invocador', 'cuerpo'], dif: 2, frase: ['El bosque recuerda.', 'The forest remembers.'], luz: [130, 230, 90], part: 'luciernagas', sonido: 'grunido', mecanica: ['Formas: se vuelve lobo u oso y cambia todo su juego.', 'Forms: becomes wolf or bear and changes his whole game.'] },
  alquimista: { rol: ['distancia', 'apoyo'], dif: 3, frase: ['Todo veneno es cuestión de dosis.', 'Every poison is a matter of dose.'], luz: [200, 100, 255], part: 'burbujas', sonido: 'veneno', mecanica: ['Bombas y frascos: arma su cinturón de mezclas antes de pelear.', 'Bombs and flasks: she fills her belt with mixes before a fight.'] },
};
const ROL: Record<Rol, [string, string]> = { cuerpo: ['Cuerpo a cuerpo', 'Melee'], distancia: ['A distancia', 'Ranged'], invocador: ['Invocador', 'Summoner'], apoyo: ['Apoyo', 'Support'] };

/** La habilidad que define cada rama: la de más nivel (la definitiva cuando existe). */
export function firmaRama(clase: string, rama: number): Habilidad | undefined {
  let mejor: Habilidad | undefined;
  for (const h of HABILIDADES) if (h.clase === clase && h.rama === rama && (!mejor || h.nivelReq >= mejor.nivelReq)) mejor = h;
  return mejor;
}

const parts: { x: number; y: number; vx: number; vy: number; t: number; d: number; c: string; s: number; atras?: boolean; ang?: number }[] = [];
let ultima = -1, tCambio = 0, nivelVista = 0;
/** La presentación 'sel' de la Forja: apagada hasta que llegue su luz de retrato definitiva (window.__sel = true la prueba). */
/**
 * Qué cuadro de la presentación toca: el gesto de la clase una vez, entero, y después el héroe reposa (respira entre el
 * último cuadro y los dos primeros, que son la misma postura) unos segundos antes de repetirlo. En bucle seguido no paraba
 * nunca y cansaba: un gesto vale porque después hay quietud.
 */
export function cuadroPresentar(tt: number, n: number, pausa = 5.5): number {
  if (n <= 8) return Math.floor(tt * 8) % n;
  // la animación nueva ('seleccion' del motor: el gesto de la clase y su reposo vivo que empalma): el gesto al elegirla y
  // después dos vueltas del reposo antes de repetirlo. El reposo arranca en la pose en que termina el gesto.
  if (n === SEL_N) {
    const ent = SEL_ENT / SEL_FPS, vuelta = (SEL_N - SEL_ENT) / SEL_FPS, ciclo = ent + vuelta * 2;
    const u = ((tt % ciclo) + ciclo) % ciclo;
    if (u < ent) return Math.min(SEL_ENT - 1, Math.floor(u * SEL_FPS));
    return SEL_ENT + (Math.floor((u - ent) * SEL_FPS) % (SEL_N - SEL_ENT));
  }
  const dur = n / 12, u = ((tt % (dur + pausa)) + dur + pausa) % (dur + pausa);
  if (u < dur) return Math.min(n - 1, Math.floor(u * 12));
  return [n - 1, 0, 1, 0][Math.floor((u - dur) * 2.4) % 4];
}
let lienzoLuz: HTMLCanvasElement | null = null;
/** Pinta sobre el héroe la luz dirigida de la fogata: sombra fría del lado lejano (multiplicada) y fuego del lado cercano (sumado). */
function luzFogata(q: Cuadro, x: number, y: number, esc: number, lado: number, pul: number, k: number) {
  const w = Math.ceil(q.w * esc) + 4, h = Math.ceil(q.h * esc) + 4;
  const c = (lienzoLuz ??= document.createElement('canvas')); if (c.width < w || c.height < h) { c.width = Math.max(c.width, w); c.height = Math.max(c.height, h); }
  const o = c.getContext('2d')!, ax = q.ax * esc + 2, ay = q.ay * esc + 2;
  const capa = (pintar: (g: CanvasGradient) => void, x0: number, y0: number, x1: number, y1: number, modo: GlobalCompositeOperation, alfa: number) => {
    o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, c.width, c.height); o.imageSmoothingEnabled = ctx.imageSmoothingEnabled;
    dibujar(o, q, ax, ay, esc);
    o.globalCompositeOperation = 'source-in'; const g = o.createLinearGradient(x0, y0, x1, y1); pintar(g); o.fillStyle = g; o.fillRect(0, 0, w, h);
    ctx.save(); ctx.globalCompositeOperation = modo; ctx.globalAlpha = alfa; ctx.drawImage(c, 0, 0, w, h, Math.round(x - ax), Math.round(y - ay), w, h); ctx.restore();
  };
  const cerca = lado > 0 ? w : 0, lejos = lado > 0 ? 0 : w;
  // sombra: del lado lejano y arriba (la luz viene de abajo)
  capa((g) => { g.addColorStop(0, 'rgba(18,22,58,0.92)'); g.addColorStop(0.5, 'rgba(60,50,70,0.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); }, lejos, 0, cerca, h * 0.9, 'multiply', 0.85 * k);
  // fuego: del lado cercano y abajo, late con la llama
  capa((g) => { g.addColorStop(0, 'rgba(255,150,50,0.9)'); g.addColorStop(0.35, 'rgba(255,100,30,0.35)'); g.addColorStop(0.7, 'rgba(255,80,20,0)'); }, cerca, h, lejos, h * 0.15, 'lighter', (0.3 + 0.3 * pul) * k);
}
/**
 * La fogata como luz del retrato, en puntos del cuadro desde los pies: `dx`, `dy` es dónde está en pantalla respecto del
 * héroe y `esc` los puntos de pantalla por punto del cuadro. Late con la llama (`pul`) y se mece un poco: la lengua de
 * fuego sube y baja y se corre de lado.
 */
export function luzFogataSprite(dx: number, dy: number, esc: number, t: number, pul: number) {
  const meceX = Math.sin(t * 5.3) * 1.2 + Math.sin(t * 11.7) * 0.6, meceZ = Math.sin(t * 7.9 + 1) * 1.5;
  const a = (window as any).__luzRet ?? {}; // (las pruebas ajustan al vuelo)
  return {
    sx: dx / esc + meceX, sy: dy / esc, alto: (a.alto ?? 26) + meceZ, radio: a.radio ?? 150,
    color: (a.color ?? [1.0, 0.62, 0.32]) as [number, number, number], fuerza: (a.fuerza ?? 0.28) * (0.75 + 0.35 * pul), sombra: a.sombra ?? 0.36, filo: (a.filo ?? 0.3) * pul, aire: a.aire ?? 0.1,
    rim: { dir: [-0.2, -0.8, 0.6] as [number, number, number], color: [0.28, 0.36, 0.55] as [number, number, number], fuerza: a.rim ?? 0.12 },
  };
}
/**
 * Modo B: qué horneado de cerca del 3D (muneco26, 21 o 14) y a cuántos puntos del aparato por punto, para que el héroe mida lo
 * que mide el retrato del modo de siempre (la misma regla: el 55 % del alto, redondeado a puntos enteros) sin pasar de `tope`
 * (de los pies a la frase, en puntos lógicos). Del 85 al 110 % de ese alto, el de puntos más finos; si ninguno, el más cercano (pasarse pesa más).
 */
function elegirB(clase: string, vista: number, hDisp: number, res: number, tope: number): { fs: Cuadro[]; esc: number; acc: string; alto: number } | null {
  const r0 = cuadrosRetrato(clase, vista)[0], altoRet = r0?.ay ?? 180;
  const meta = Math.min(tope, (Math.max(1, Math.round((hDisp * 0.55) / RETRATO_ALTO)) / res) * altoRet);
  type Op = { fs: Cuadro[]; esc: number; acc: string; alto: number; n: number; err?: number };
  let mejor = null as (Op & { err: number }) | null, menor = null as Op | null;
  for (const acc of ['muneco26', 'muneco21', 'muneco14']) {
    const fs = cuadrosHeroe(clase, acc, 'so'); if (!fs.length) continue;
    const ay = Math.max(40, fs[0].ay);
    for (let n = 1; n <= 8; n++) {
      const alto = (ay * n) / res, c: Op = { fs, esc: n / res, acc, alto, n };
      if (alto > Math.min(tope, meta * 1.12)) break;
      const r = alto / meta, err = r < 1 ? 1 - r : (r - 1) * 1.5; // (pasarse pesa más que quedarse corto)
      // dentro del 85 al 110 % del alto del retrato: el de puntos más finos (más detalle) y, a igual, el más cercano
      if (r >= 0.85 && r <= 1.1 && (!mejor || n < mejor.n || (n === mejor.n && err < mejor.err))) mejor = { ...c, err };
      if (!menor || err < (menor.err ?? 9)) menor = { ...c, err };
    }
  }
  const el = mejor ?? menor;
  if (el) { (window as any).__selB = { acc: el.acc, n: el.n, alto: Math.round(el.alto), meta: Math.round(meta), tope: Math.round(tope) }; return el; }
  // ni el más chico entra a un punto por punto (pantalla muy baja): el más chico achicado justo al tope, nunca cortado
  const fs = cuadrosHeroe(clase, 'muneco14', 'so'); if (!fs.length) return null;
  const esc = tope / Math.max(40, fs[0].ay); (window as any).__selB = { acc: 'muneco14', n: esc * res, alto: Math.round(tope), meta: Math.round(meta), tope: Math.round(tope) };
  return { fs, esc, acc: 'muneco14', alto: tope };
}
const USAR_SEL = false; // (la pose 'sel' encorvaba al héroe con los brazos cruzados y tapaba la mano: va la de retrato)
/** Las partículas del aura en dos pasadas: `atras` se dibuja antes del héroe y la de adelante después. */
function particulas(f: Ficha, cx: number, cy: number, dt: number, t: number, pasada: 'atras' | 'adelante') {
  if (pasada === 'atras') emitir(f, cx, cy, dt, t);
  dibujarParts(f, t, pasada === 'atras');
}
function emitir(f: Ficha, cx: number, cy: number, dt: number, t: number) {
  const c = `rgb(${f.luz[0]},${f.luz[1]},${f.luz[2]})`;
  const n = f.part === 'viento' ? 1 : f.part === 'burbujas' ? 1 : 2;
  for (let i = 0; i < n; i++) if (R() < (f.part === 'burbujas' ? 0.08 : 0.6) && parts.length < 160) {
    const x = cx + (R() - 0.5) * 260, y = cy - R() * 260;
    switch (f.part) {
      case 'brasas': parts.push({ x, y: cy + 10, vx: (R() - 0.5) * 20, vy: -40 - R() * 60, t: 0, d: 2 + R() * 2, c: R() < 0.5 ? '#ff8030' : '#ffd060', s: 2 }); break;
      case 'motas': if (R() < 0.5) parts.push({ x, y, vx: 0, vy: -8 - R() * 10, t: 0, d: 2 + R() * 2, c: '#fff0c0', s: 2 }); break;
      case 'chispas': { const a = R() * Math.PI * 2; parts.push({ x: cx, y: cy - 60 - R() * 100, vx: 0, vy: -6, t: 0, d: 1.2 + R(), c: R() < 0.3 ? '#ffffff' : c, s: 2, ang: a }); break; }
      case 'hojas': parts.push({ x: cx + (R() - 0.5) * 400, y: cy - 300, vx: 15 + R() * 20, vy: 30 + R() * 20, t: 0, d: 6, c: R() < 0.5 ? '#6a7a30' : '#9a7030', s: 3 }); break;
      case 'bruma': parts.push({ x, y: cy - R() * 30, vx: (R() - 0.5) * 12, vy: -6, t: 0, d: 3 + R() * 2, c: '#2e7058', s: 14 }); break;
      // el viento: hebras de polvo finas y tenues que cruzan bajas, con una curva leve (antes rayas blancas como lluvia)
      case 'viento': parts.push({ x: cx - 200, y: cy - 10 - R() * 140, vx: 180 + R() * 80, vy: -6 - R() * 10, t: 0, d: 2.2, c: '#d8b888', s: 1 }); break;
      case 'luciernagas': parts.push({ x, y, vx: (R() - 0.5) * 16, vy: (R() - 0.5) * 16, t: 0, d: 3 + R() * 2, c: '#d0ff80', s: 2 }); break;
      // vapores del frasco: volutas tenues que suben desde la mano y se abren (antes aros de colores como de dibujo animado)
      case 'burbujas': parts.push({ x: cx + 30 + (R() - 0.5) * 30, y: cy - 70 - R() * 20, vx: (R() - 0.5) * 10, vy: -14 - R() * 12, t: 0, d: 2.6, c: R() < 0.5 ? '#9a70c0' : '#70b080', s: 2 }); break;
    }
  }
  // avanzar: las chispas orbitan alrededor del cuerpo; el resto queda delante o detrás al azar desde que nace
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.t += dt; if (p.t > p.d) { parts.splice(i, 1); continue; }
    if (p.atras === undefined) p.atras = R() < 0.5;
    if (p.ang !== undefined) { p.ang += dt * 2.6; p.y += p.vy * dt; p.atras = Math.sin(p.ang) < 0; p.vx = cx + Math.cos(p.ang) * 70; }
    else { p.x += p.vx * dt; p.y += p.vy * dt; }
    if (f.part === 'hojas') p.vx += Math.sin(t * 2 + p.y * 0.05) * 20 * dt;
    if (f.part === 'luciernagas') { p.vx += (R() - 0.5) * 40 * dt; p.vy += (R() - 0.5) * 40 * dt; }
  }
}
function dibujarParts(f: Ficha, t: number, atras: boolean) {
  ctx.save(); ctx.globalCompositeOperation = f.part === 'burbujas' ? 'source-over' : 'lighter';
  for (const p of parts) {
    if (!!p.atras !== atras) continue;
    const x = p.ang !== undefined ? p.vx : p.x, y = p.ang !== undefined ? p.y + Math.sin(p.ang) * 22 : p.y;
    const k = Math.sin((p.t / p.d) * Math.PI) * (atras ? 0.75 : 1);
    ctx.globalAlpha = f.part === 'bruma' ? k * 0.028 : f.part === 'luciernagas' ? k * (0.5 + 0.5 * Math.sin(t * 9 + p.x)) : k * (f.part === 'motas' ? 0.42 : 0.85);
    ctx.fillStyle = p.c;
    if (f.part === 'viento') { ctx.globalAlpha *= 0.35; ctx.fillRect(x, y + Math.sin(x * 0.03) * 3, 14, 1); }
    else if (f.part === 'bruma' || f.part === 'burbujas') { if (f.part === 'burbujas') ctx.globalAlpha *= 0.12; ctx.beginPath(); ctx.arc(x, y, p.s * (1 + (p.t / p.d) * (f.part === 'burbujas' ? 3 : 1)), 0, Math.PI * 2); ctx.fill(); }
    else ctx.fillRect(x, y, p.s, p.s);
  }
  ctx.restore();
}

function calaveras(n: number, x: number, y: number) {
  if (!menusViejos()) { // (menús forjados: tres calaveras de pixel pintadas como los íconos, de hueso o de ceniza)
    const su = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
    for (let i = 0; i < 3; i++) { const c = calaveraDificultad(i < n, 16 * RES), w = c.width / RES; ctx.drawImage(c, Math.round((x - 8 + i * 17) * RES) / RES, Math.round((y - 9) * RES) / RES, w, w); }
    ctx.imageSmoothingEnabled = su; return;
  }
  for (let i = 0; i < 3; i++) {
    const on = i < n;
    ctx.fillStyle = on ? '#e8d8b0' : '#3a3228';
    ctx.beginPath(); ctx.arc(x + i * 18, y, 6, Math.PI, 0); ctx.lineTo(x + i * 18 + 4, y + 5); ctx.lineTo(x + i * 18 - 4, y + 5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = on ? '#1a1410' : '#201a14'; ctx.fillRect(x + i * 18 - 3, y - 2, 2, 2); ctx.fillRect(x + i * 18 + 1, y - 2, 2, 2);
  }
}

/** La canaleta forjada de un atributo: marco de hierro levantado, el canal hundido y tres marcas de latón (como las varas de Opciones). */
const canaleta = (w: number) => pieza('canaleta_attr', w, 14, (tl, L, tw, th) => {
  const a = L(2) + L(3), cc = tw - L(2) - L(3) - 1, cy = th / 2, hh = Math.max(4, L(9)), bq = cy - hh / 2, d = bq + hh;
  tl.forma(a - L(3), bq - L(2), cc + L(3), d + L(2), (px, py) => enChaf(px, py, a - L(3), bq - L(2), cc + L(3), d + L(2), L(3)), M.HIERRO, 1.5, Math.max(1, L(1.5)), { alto: 2 });
  tl.forma(a, bq + L(1.2), cc, d - L(1.2), () => true, M.HUECO, 3.5, Math.max(1, L(1.2)), { hundido: true, alto: 3 });
}, 2);
const hexRGB = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const tirasAttr = new Map<string, HTMLCanvasElement>();
/** La brasa del color del atributo en pixel (64 x 8, vetas que se mueven, más viva en el medio), rehecha 12 veces por segundo. */
function tiraAttr(col: string, t: number): HTMLCanvasElement {
  const q = Math.floor(t * 12); let c = tirasAttr.get(col);
  if (c && (c as any).q === q) return c;
  if (!c) { c = document.createElement('canvas'); c.width = 64; c.height = 8; tirasAttr.set(col, c); }
  const [r, g, b] = hexRGB(col), pal: number[][] = [];
  for (let k = 0; k < 8; k++) { const u = k / 7; pal.push(u < 0.6 ? [r * (0.12 + u * 1.45), g * (0.12 + u * 1.45), b * (0.12 + u * 1.45)] : [r + (255 - r) * (u - 0.6) * 1.6, g + (255 - g) * (u - 0.6) * 1.6, b + (255 - b) * (u - 0.6) * 1.4]); }
  const gx = c.getContext('2d')!, im = gx.createImageData(64, 8), BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let y = 0; y < 8; y++) for (let x = 0; x < 64; x++) {
    const mid = 1 - Math.abs(y - 3.5) / 4.2, vet = 0.5 + 0.5 * Math.sin((x + q * 0.7) * 0.55 + Math.sin(x * 0.21 + q * 0.13) * 2 + y * 0.6);
    const v = Math.max(0, Math.min(1, mid * 0.6 + vet * 0.34)), tt = v * 7, b0 = Math.floor(tt), p = pal[Math.min(7, tt - b0 > (BY[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? b0 + 1 : b0)], i = (y * 64 + x) * 4;
    im.data[i] = p[0]; im.data[i + 1] = p[1]; im.data[i + 2] = p[2]; im.data[i + 3] = 255;
  }
  gx.putImageData(im, 0, 0); (c as any).q = q; return c;
}
/** Gráfico de los cuatro atributos: barras con el valor y una marca del promedio de las clases. */
function grafico(c: (typeof CLASES)[number], x: number, y: number, w: number, k: number, forja = false) {
  const ats: [keyof typeof c.base, [string, string], string][] = [['fue', ['Fuerza', 'Strength'], '#d06040'], ['des', ['Destreza', 'Dexterity'], '#60c060'], ['vit', ['Vitalidad', 'Vitality'], '#d0a040'], ['ene', ['Energía', 'Energy'], '#5080e0']];
  const max = 35, t = performance.now() / 1000;
  ats.forEach(([a, nom, col], i) => {
    const yy = y + i * 20, v = c.base[a] as number;
    const prom = CLASES.reduce((s, x) => s + (x.base[a] as number), 0) / CLASES.length;
    if (forja) textoGotico(TT(nom), x, yy + 7, 10, { medio: true, tono: 'hueso', max: 74 }); else texto(TT(nom), x, yy + 11, { tam: 12, color: '#c0b090' });
    const bx = x + 78, bw = w - 78 - 30;
    if (forja) {
      // la canaleta de hierro con la brasa del color del atributo que corre hasta el valor, y la marca del promedio en latón
      pegar(canaleta(bw + 10), bx - 5 - 2, yy - 2 - 2 + 3);
      const cy = yy + 7, hh = 6, fw = Math.round(bw * (v / max) * Math.min(1, k) * RES) / RES;
      if (fw > 0) {
        const tl = tiraAttr(col, t + i * 0.37), cel = Math.max(1, Math.round(RES * 1.15)) / RES, su = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
        ctx.save(); ctx.beginPath(); ctx.rect(bx, cy - hh / 2, fw, hh); ctx.clip();
        const desp = (t * 7 + i * 13) % 64; for (let xx = bx - desp * cel; xx < bx + fw; xx += 64 * cel) ctx.drawImage(tl, xx, cy - 4 * cel, 64 * cel, 8 * cel);
        ctx.restore(); ctx.imageSmoothingEnabled = su;
        const [r, g, b] = hexRGB(col), lat = 0.75 + 0.25 * Math.sin(t * 5 + i);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gr = ctx.createLinearGradient(bx, 0, bx + fw, 0); gr.addColorStop(0, `rgba(${r},${g},${b},0)`); gr.addColorStop(1, `rgba(${r},${g},${b},${0.3 * lat})`);
        ctx.fillStyle = gr; ctx.fillRect(bx, cy - hh, fw, hh * 2); ctx.fillStyle = `rgba(255,240,210,${0.55 * lat})`; ctx.fillRect(Math.round((bx + fw - 1) * RES) / RES, cy - hh / 2, 1, hh); ctx.restore();
      }
      const mx = Math.round((bx + bw * (prom / max)) * RES) / RES; ctx.fillStyle = '#e8ba64'; ctx.fillRect(mx - 1, cy - hh / 2 - 3, 2, 2); ctx.fillRect(mx - 1, cy + hh / 2 + 1, 2, 2);
      textoGotico(String(v), x + w, yy + 7, 11, { medio: true, alin: 'right', tono: 'oro' });
      return;
    }
    ctx.fillStyle = '#0a0806'; ctx.fillRect(bx, yy + 2, bw, 11);
    const g = ctx.createLinearGradient(bx, 0, bx + bw, 0); g.addColorStop(0, col + '60'); g.addColorStop(1, col);
    ctx.fillStyle = g; ctx.fillRect(bx, yy + 2, bw * (v / max) * Math.min(1, k), 11);
    ctx.fillStyle = '#ffffff60'; ctx.fillRect(bx + bw * (prom / max), yy, 1, 15);
    texto(String(v), x + w, yy + 12, { tam: 12, alin: 'right', color: '#e8d8b0' });
  });
}

let pideNombre = -99;
export function dibujarCrear(t: number, sel: number | null): { accion: 'crear' | 'volver' | null; sel: number | null } {
  if (sel === null) sel = 0;
  if (sel !== ultima) { ultima = sel; tCambio = t; parts.length = 0; const f0 = FICHA[CLASES[sel].id]; if (f0 && t > 0.5) Sonido.efecto(f0.sonido, { vol: 0.6 }); }
  if (pulso('ArrowRight') && document.activeElement?.id !== 'nombre') sel = (sel + 1) % CLASES.length;
  if (pulso('ArrowLeft') && document.activeElement?.id !== 'nombre') sel = (sel + CLASES.length - 1) % CLASES.length;
  const c = CLASES[sel], f = FICHA[c.id];
  const lc = `${f.luz[0]},${f.luz[1]},${f.luz[2]}`;
  const dt = 1 / 60;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const angosto = W < 760;
  // (héroe propio: con la pestaña de aspecto el héroe es el vivo de la vigilia; en el teléfono se corre a la izquierda)
  const viva = vistaViva(c.id as Clase), asp = pestanaAspecto();
  const cx = angosto ? (asp ? W * 0.25 : W * 0.5) : W * 0.44, cy = angosto ? (asp ? H * 0.78 : H * 0.5) : H * 0.7;
  // piso de piedra con la fogata detrás
  const piso = cuadrosPiso('lajas', 0)[0] ?? cuadrosPiso('tierra', 1)[0];
  for (let i = -4; i <= 4; i++) for (let k = -4; k <= 4; k++) { const px = cx + (i - k) * 80, py = cy + (i + k) * 40; if (piso && px > -100 && px < W + 100) { ctx.globalAlpha = 0.6; dibujar(ctx, piso, px, py); ctx.globalAlpha = 1; } }
  // la fogata delante a la izquierda del héroe, frente a su cara (mira hacia abajo a la izquierda): es la que explica la
  // luz del retrato (luz_retrato.mts). Antes iba a la derecha y la cara quedaba del lado de la sombra.
  const fx = angosto ? cx - 96 : cx - 128, fy = cy + 22;
  // las lajas con la mitad del contraste y el piso a oscuras salvo el pozo del héroe y la fogata
  ctx.fillStyle = 'rgba(22,20,18,0.5)'; ctx.fillRect(0, 0, W, H);
  {
    const mx = (cx + fx) / 2, my = (cy + fy) / 2;
    const gp = ctx.createRadialGradient(mx, my, 70, mx, my, 300);
    gp.addColorStop(0, 'rgba(0,0,0,0)'); gp.addColorStop(0.55, 'rgba(0,0,0,0.78)'); gp.addColorStop(0.85, 'rgba(0,0,0,0.96)'); gp.addColorStop(1, 'rgba(0,0,0,1)');
    ctx.fillStyle = gp; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const parpa = 1 + Math.sin(t * 8.3) * 0.04 + Math.sin(t * 13.1) * 0.03;
    ctx.translate(fx, fy); ctx.scale(1, 0.5); // el pozo cae en el piso, achatado como el suelo isométrico
    const gf = ctx.createRadialGradient(0, 0, 0, 0, 0, 220 * parpa);
    gf.addColorStop(0, 'rgba(255,140,50,0.34)'); gf.addColorStop(0.35, 'rgba(200,90,30,0.16)'); gf.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gf; ctx.fillRect(-260, -260, 520, 520);
    ctx.restore();
  }
  // la fogata: las piedras y los leños horneados, y encima el fuego vivo del juego (lenguas que suben meciéndose, humo y
  // brasas), no una llama pintada que se repite
  const fog = objetoMeta('camp_fogata_sin_llama', 'grande') ?? objetoMeta('camp_fogata', 'grande');
  let granoFuego = Math.max(1, Math.round(RES)); // (cuántos puntos del aparato mide el punto del héroe que tiene al lado)
  const dibFogata = () => {
    // (26 dic 2026: la misma fogata de la pantalla de elegir, con sus leños y su fuego al grano del héroe: la de antes era un pegote de llama sin leña. `__fogataCrearVieja`)
    if (!(window as any).__fogataCrearVieja && !armaGrandeVieja()) { fogata(fx, fy, H < 520 ? 1.5 : 2, t, 1, false, granoFuego); return; }
    if (fogataMenu(ctx, fx, fy, 2, dt)) return; // (24 dic 2026: la llama viva del mundo. `__fuegosViejos` o mientras baja su dibujo, la de antes)
    if (fog) dibujar(ctx, fog.f[Math.floor(t * 25 / fog.t) % fog.f.length], fx, fy, 2);
    // el fuego de Doom de la fogata del juego, al doble como su sprite; unas brasas sueltas de las otras llamas encima
    const vs = fuegoSuelto('camp_fogata|grande', dt);
    if (vs) { ctx.save(); ctx.translate(fx, fy); ctx.scale(2.9, 2.15); dibujarVivos(ctx, vs, 0, 0); ctx.restore(); }
    else for (const [ox, oy, tm] of [[-9, -5, 1.5], [9, -5, 1.5], [0, -8, 1.7], [0, -30, 1.1]] as [number, number, number][]) fuegoMundo(ctx, fx + ox, fy + oy, tm, t, 0, 0);
    fuegoMundo(ctx, fx, fy - 30, 0.35, t, 0, 0);
    dibujarFuegosMundo(ctx, t, 0, 0);
  };
  // el fuego late: todo lo que alumbra (el héroe, el piso, la sombra) sigue este mismo pulso
  const pulF = 0.78 + 0.14 * Math.sin(t * 9.1) * Math.sin(t * 3.7 + 1) + 0.08 * Math.sin(t * 23);
  // el héroe en grande, con su pose de presentación
  const k = Math.min(1, (t - tCambio) * 3);
  const vista = nivelVista;
  // (prueba de movimiento B: el héroe del 3D horneado de cerca, el mismo que camina en el mundo, en vez del retrato)
  // (6 dic 2026, Rick en un iPhone grande: con la escala del retrato redondeada sobre el alto del 3D, que es un 12 % más alto que el
  // retrato, la cazadora salía al doble, cortada arriba y borrosa. Ahora el horneado de cerca que a puntos enteros queda del alto del
  // retrato del modo de siempre y entra entero bajo la frase; `__selBVieja` vuelve a lo de antes)
  const esB = (globalThis as { __modoAnim?: string }).__modoAnim === 'b';
  const pickB = esB && !(window as any).__selBVieja ? elegirB(c.id, vista, H * RES, RES, cy - ((angosto ? 84 : 96) + 16)) : null;
  const retB = pickB ? pickB.fs : esB ? cuadrosHeroe(c.id, 'muneco26', 'so') : [];
  const ret = retB.length ? [] : cuadrosRetrato(c.id, vista);
  const esc = Math.min(1.3, (H * 0.56) / 240);
  let q: Cuadro | undefined = ret.length ? ret[cuadroPresentar(t - tCambio, ret.length)] : undefined;
  // la presentación es pixel art: cada pixel suyo ocupa un número entero de puntos del lienzo (en un monitor de 1080, cuatro)
  let escQ = ret.length ? Math.max(1, Math.round((H * RES * 0.55) / RETRATO_ALTO)) / RES : esc;
  const suaveAntes = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  // la presentación de la Forja (grupo 'sel', al doble): la entrada al elegir la clase y después el reposo en bucle
  const sl = cuadrosSel(c.id, vista), ms = metaSel();
  if (sl.length && ms && USAR_SEL && !(window as any).__sinSel) {
    const n = Math.floor((t - tCambio) * ms.fps), ent = ms.entrada;
    q = sl[n < ent ? n : ent + ((n - ent) % (sl.length - ent))];
    escQ = 1; // la Forja lo hornea al tamaño final (unos 195 px): a ×1 exacto los píxeles quedan parejos
  }
  if (!q && retB.length) { q = retB[Math.floor(t * 5.4) % retB.length]; escQ = pickB ? pickB.esc : Math.max(1, Math.round((H * RES * 0.55) / Math.max(60, q.ay))) / RES; }
  if (!q) { const fs = cuadrosHeroe(c.id, 'quieto', 'so'); q = fs[Math.floor(t * 6) % Math.max(1, fs.length)]; escQ = esc * 2.3; }
  // una sola sombra, la que tira la fogata: la silueta del mismo cuadro que se ve, echada en el piso hacia el lado
  // contrario al fuego, que se alarga y se acorta con la llama (antes eran dos sombras de luces distintas y ninguna
  // calzaba con el cuerpo)
  // el charco de luz de la fogata en el piso (antes de la sombra: la sombra es justamente donde esa luz no llega)
  { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(fx, fy); ctx.scale(1, 0.5); const rl = 330 + pulF * 40, gl = ctx.createRadialGradient(0, 0, 10, 0, 0, rl); gl.addColorStop(0, `rgba(255,150,60,${0.42 * pulF})`); gl.addColorStop(0.4, `rgba(255,110,40,${0.2 * pulF})`); gl.addColorStop(1, 'rgba(255,90,30,0)'); ctx.fillStyle = gl; ctx.fillRect(-rl, -rl, rl * 2, rl * 2); ctx.restore(); }
  if (q && !viva) {
    const gx = cx - fx, gy = (cy - fy) * 2, d = Math.hypot(gx, gy) || 1, L = (0.95 + 0.1 * (1 - pulF)) * 1.05, sx = (gx / d) * L, sy = Math.min(-0.22, (gy / d) * 0.5 * L);
    ctx.save(); ctx.translate(cx, cy + 2); ctx.transform(1, 0, -sx, -sy, 0, 0);
    for (const [ox, a] of [[0, 0.5], [1.5, 0.2], [-1.5, 0.2]] as [number, number][]) { ctx.globalAlpha = a * k * (0.8 + 0.2 * pulF); dibujarTenido(ctx, q, ox, 0, '#000000', 1, escQ); }
    ctx.restore(); ctx.globalAlpha = 1;
  }
  ctx.globalAlpha = k;
  particulas(f, cx, cy, dt, t, 'atras');
  if (viva) heroeAspecto(c.id as Clase, cx, cy, Math.round(H * (angosto ? 0.62 : 0.6)), t, t - tCambio, angosto);
  else if (q) {
    // luz de retrato: contraluz fría que recorta la silueta desde atrás a la izquierda (una copia teñida corrida un par de
    // píxeles por detrás del cuerpo), el canto cálido del lado de la fogata, el héroe y un pulso cálido muy leve con el fuego
    const hx = cx - (1 - k) * 40, pul = 0.75 + 0.25 * Math.sin(t * 7.3) * Math.sin(t * 3.1 + 1);
    const conSel = ret.length > 0 || (escQ === 1 && sl.length > 0 && !!ms && USAR_SEL); // la presentación de la Forja ya trae su contraluz y su luz de fogata
    if (!conSel) { ctx.globalAlpha = 0.22 * k; dibujarTenido(ctx, q, hx - 2, cy - 1, '#7f9fd8', 1, escQ); }
    if (!conSel) { ctx.globalAlpha = 0.18 * k; dibujarTenido(ctx, q, hx + 2, cy, '#ff9a48', 1, escQ); }
    // luz avanzada: la fogata alumbra el relieve del retrato punto por punto (luz_gpu.ts), con su latido; sin WebGL2,
    // con la luz clásica o mientras baja el relieve, el retrato horneado tal cual
    const vivo = conSel && ret.length ? spriteConLuz(q, luzFogataSprite(fx - hx, fy - cy, escQ, t, pulF)) : null;
    ctx.globalAlpha = k;
    if (vivo) ctx.drawImage(vivo, 0, 0, q.w, q.h, Math.round((hx - q.ax * escQ) * RES) / RES, Math.round((cy - q.ay * escQ) * RES) / RES, q.w * escQ, q.h * escQ);
    else dibujar(ctx, q, hx, cy, escQ);
    void pul;
    // la luz de la fogata sobre el cuerpo: viene de abajo y del lado del fuego. El lado contrario se hunde en sombra azul
    // y el lado del fuego se enciende, con el pulso de la llama (una máscara del mismo cuadro, no un velo parejo)
    if (!conSel) luzFogata(q, hx, cy, escQ, fx > cx ? 1 : -1, pulF, k);
    // el retrato ya trae su luz de fogata: acá solo late con la llama, apenas
    else if (!vivo) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.07 * k * Math.max(0, pulF - 0.75) * 4; dibujar(ctx, q, hx, cy, escQ); ctx.restore(); }
  }
  ctx.imageSmoothingEnabled = suaveAntes;
  ctx.globalAlpha = 1;
  if (q) granoFuego = Math.max(1, Math.min(4, Math.round(escQ * RES)));
  if (!viva) dibFogata();
  // luz: oscuridad alrededor, el fuego y el color de la clase
  ctx.save();
  const g = ctx.createRadialGradient(cx, cy - 100, 60, cx, cy - 100, Math.max(W, H) * 0.7); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.35, 'rgba(0,0,0,0.45)'); g.addColorStop(0.8, 'rgba(0,0,0,0.97)'); g.addColorStop(1, 'rgba(0,0,0,1)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'lighter';
  const g2 = ctx.createRadialGradient(fx, fy - 30, 0, fx, fy - 30, 190 + pulF * 30); g2.addColorStop(0, `rgba(255,120,40,${0.2 + 0.14 * pulF})`); g2.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);
  const g3 = ctx.createRadialGradient(cx, cy - 120, 0, cx, cy - 120, 260); g3.addColorStop(0, `rgba(${lc},${0.08 * k})`); g3.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g3; ctx.fillRect(0, 0, W, H);
  ctx.restore();
  // (12 dic 2026) la lámina pintada de la clase: en PC en el hueco entre la lista y la fogata, entera; en el teléfono acostado
  // recortada al busto, entre el héroe y la ficha. Encima de la penumbra y debajo de las brasas. `__claseSinArte` sin ella.
  {
    const forja0 = !menusViejos(), tel0 = forja0 && E.tactil && H < 520 && !angosto;
    if (!angosto && forja0 && !aspectoCreado(c.id as Clase)?.genero) { // (con el otro cuerpo la lámina no es la suya: no va)
      precargarArteClases(CLASES.map((x) => x.id));
      if (tel0) { const pw0 = Math.min(400, W * 0.36), px0 = W - pw0 - 14, x0 = cx + Math.min(70, W * 0.075); laminaClase('crear', c.id, x0, 104, px0 - 8 - x0, H - 104 - 70, t, { busto: 0.6, alin: 'centro', luz: f.luz, pul: pulF }); }
      else { const x0 = 14 + 168 + 12, y0 = viva ? 110 : 122; laminaClase('crear', c.id, x0, y0, Math.min(196, fx - 48 - x0), Math.min(300, H - y0 - 96), t, { luz: f.luz, pul: pulF, busto: viva ? 0.92 : 1 }); } // (con el héroe vivo su fogata va más arriba: la lámina se corta un poco abajo para no pisar la llama)
    }
  }
  particulas(f, cx, cy, dt, t, 'adelante');
  // nombre y frase sobre el héroe
  const forja = !menusViejos();
  if (forja) textoGotico(TT(nombreClase(c.id, aspectoCreado(c.id as Clase)?.genero)), cx, angosto ? 56 : 62, 34, { alin: 'center', medio: true, tono: [Math.min(255, f.luz[0] * 0.9 + 30), Math.min(255, f.luz[1] * 0.8 + 30), Math.min(255, f.luz[2] * 0.8 + 30)], brillo: 0.5 });
  else texto(TT(nombreClase(c.id, aspectoCreado(c.id as Clase)?.genero)).toUpperCase(), cx, angosto ? 60 : 70, { alin: 'center', tam: 34, color: `rgb(${lc})`, fuente: TITULO });
  texto('« ' + TT(f.frase) + ' »', cx, angosto ? 84 : 96, { alin: 'center', tam: 15, color: '#d8c8a0' });
  // lista de clases a la izquierda
  let accion: 'crear' | 'volver' | null = null;
  // (en el teléfono, con los menús forjados, las clases van en dos columnas de placas de 44 pt y la ficha entra en la pantalla)
  const tel2 = forja && E.tactil && H < 520 && !angosto, cw2 = 142, ch2 = 56;
  const lx = 14, ly = tel2 ? 70 : angosto ? H - 64 : 120, paso = angosto ? Math.min(60, (W - 28) / CLASES.length) : tel2 ? ch2 + 4 : 46;
  CLASES.forEach((cl, i) => {
    const x = angosto ? lx + i * paso : tel2 ? lx + (i % 2) * (cw2 + 4) : lx, y = angosto ? ly : tel2 ? ly + Math.floor(i / 2) * paso : ly + i * paso, w = angosto ? paso - 4 : tel2 ? cw2 : 168, h = angosto ? 56 : tel2 ? ch2 : 42;
    if (forja) anotarToque('clase' + i, w, h);
    ((window as any).__placasClase ??= [])[i] = [x + w / 2, y + h / 2]; // (pruebas: el centro de cada placa)
    const sobre = dentro(x, y, w, h), es = i === sel;
    if (forja) { // una placa forjada por clase: la elegida al rojo, con el héroe chico en su nicho hundido como emblema
      dibujarSello(x, y, w, h, { levantado: true, brasa: es ? 1 : 0, enc: sobre, t: t + i, clase: cl.id });
      // el nicho hundido con el emblema de la clase (pintado como los íconos de habilidad), alumbrado de su color
      const nw = angosto ? w - 10 : 32, nh = h - 10; pegar(zocalo(nw, nh), x + 5 - 2, y + 5 - 2);
      const fl = FICHA[cl.id].luz, kl = es ? 0.5 : sobre ? 0.34 : 0.16;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gn = ctx.createRadialGradient(x + 5 + nw / 2, y + 5 + nh / 2, 1, x + 5 + nw / 2, y + 5 + nh / 2, Math.max(nw, nh) * 0.6);
      gn.addColorStop(0, `rgba(${fl[0]},${fl[1]},${fl[2]},${kl})`); gn.addColorStop(1, `rgba(${fl[0]},${fl[1]},${fl[2]},0)`); ctx.fillStyle = gn; ctx.fillRect(x + 6, y + 6, nw - 2, nh - 2); ctx.restore();
      const lado = Math.min(nw, nh) - 1, em = emblemaClase(cl.id, lado * RES), ew = em.width / RES, su0 = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
      const ea = ctx.globalAlpha; ctx.globalAlpha = ea * (es || sobre ? 1 : 0.78);
      ctx.drawImage(em, Math.round((x + 5 + (nw - ew) / 2) * RES) / RES, Math.round((y + 5 + (nh - ew) / 2) * RES) / RES, ew, ew);
      ctx.globalAlpha = ea; ctx.imageSmoothingEnabled = su0;
    } else {
      ctx.fillStyle = es ? 'rgba(80,60,30,0.75)' : sobre ? 'rgba(50,40,28,0.7)' : 'rgba(18,14,10,0.7)'; ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = es ? '#c8a050' : '#4a3a26'; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    }
    const fs = forja ? [] : cuadrosHeroe(cl.id, 'quieto', 's'); const mq = fs[Math.floor(t * 6) % Math.max(1, fs.length)];
    if (mq) { ctx.save(); ctx.beginPath(); if (forja && !angosto) ctx.rect(x + 7, y + 7, 28, h - 14); else ctx.rect(x + 1, y + 1, angosto ? w - 2 : 36, h - 2); ctx.clip(); dibujar(ctx, mq, x + (angosto ? w / 2 : 21), y + h + (angosto ? 8 : 24), angosto ? 0.55 : 0.6); ctx.restore(); }
    if (!angosto && forja) { textoGotico(TT(nombreClase(cl.id, aspectoCreado(cl.id as Clase)?.genero)), x + 44, tel2 ? y + h / 2 : y + 16, tel2 ? 12 : 14, { medio: true, tono: es ? 'oro' : sobre ? 'hueso' : 'hueso', encendido: sobre && !es ? 0.6 : 0, max: w - (tel2 ? 48 : 62) }); if (!tel2) textoGotico(FICHA[cl.id].rol.map((r) => TT(ROL[r])).join(' · '), x + 44, y + 31, 9, { medio: true, talla: 'menuda', tono: es ? 'hueso' : 'ceniza', max: w - 50 }); }
    else if (!angosto) { texto(TT(nombreClase(cl.id, aspectoCreado(cl.id as Clase)?.genero)), x + 44, y + 19, { tam: 14, color: es ? '#ffd080' : '#c0b090', fuente: TITULO }); texto(FICHA[cl.id].rol.map((r) => TT(ROL[r])).join(' · '), x + 44, y + 34, { tam: 10, color: '#8a7a60' }); }
    if (sobre && E.clicIzq) { sel = i; E.clicIzq = false; Sonido.efecto('click'); }
  });
  // ficha a la derecha
  if (!angosto && asp) { const pw = Math.min(400, W * 0.36), px = W - pw - 14; pestanas(px, 74, pw); fichaAspecto(c.id as Clase, px, 110, pw, tel2 ? H - 110 - 76 : E.tactil ? 330 : 400, E.tactil); }
  else if (angosto && asp) { const ax = Math.round(W * 0.5), aw = W - ax - 10; pestanas(ax, 8, aw); fichaAspecto(c.id as Clase, ax, 8 + (E.tactil ? 36 : 32), aw, H - 8 - (E.tactil ? 36 : 32) - 70, true); }
  else if (!angosto) {
    const pw = Math.min(400, W * 0.36), px = W - pw - 14, py = 110, ph = tel2 ? H - 110 - 76 : 400;
    pestanas(px, 74, pw);
    if (forja) dibujarPanel(px, py, pw, ph); else marco(px, py, pw, ph, 0.88);
    let y = py + 26;
    const tit = (s2: string, x2: number, y2: number, tono: 'oro' | [number, number, number] = 'oro') => { if (forja) textoGotico(s2, x2, y2 - 4, 12, { medio: true, tono, max: pw - 120 }); else texto(s2.toUpperCase(), x2, y2, { tam: 12, color: tono === 'oro' ? '#c8a050' : `rgb(${lc})`, fuente: TITULO }); };
    tit(f.rol.map((r) => TT(ROL[r])).join(' · '), px + 16, y, [Math.min(255, f.luz[0] * 0.9 + 30), Math.min(255, f.luz[1] * 0.8 + 30), Math.min(255, f.luz[2] * 0.8 + 30)]);
    if (f.rol.length < 2) { if (forja) textoGotico(T('Dificultad', 'Difficulty'), px + pw - 74, y - 4, 9, { medio: true, alin: 'right', tono: 'ceniza', talla: 'menuda' }); else texto(T('Dificultad', 'Difficulty'), px + pw - 80, y, { tam: 11, color: '#8a7a60', alin: 'right' }); } calaveras(f.dif, px + pw - 62, y - 4);
    y += 12;
    { // (en el teléfono la descripción se cortaba a media frase en el segundo renglón: ahora tres renglones a 12 y, si igual no entra,
      //  el último termina en «…». `__descCortadaVieja` lo de antes)
      const vieja = (window as any).__descCortadaVieja, tm = tel2 && !vieja ? 12 : 13, n = tel2 ? (vieja ? 2 : 3) : 4, ls = envolver(TT(c.descripcion), pw - 32, tm);
      const vs = ls.slice(0, n); if (!vieja && ls.length > n) vs[n - 1] = vs[n - 1].replace(/[\s,.;:]*\S*$/, '') + '…';
      for (const l of vs) { y += tm === 12 ? 15 : 16; texto(l, px + 16, y, { tam: tm, color: '#d8ccb0' }); } }
    y += 24; tit(T('Mecánica propia', 'Signature mechanic'), px + 16, y);
    for (const l of envolver(TT(f.mecanica), pw - 32, 12).slice(0, 2)) { y += 15; texto(l, px + 16, y, { tam: 12, color: '#b0a080' }); }
    if (!tel2) { y += 18; grafico(c, px + 16, y, pw - 32, k, forja); y += 96; } else y += 22;
    tit(T('Ramas de habilidades', 'Skill trees'), px + 16, y); y += 8;
    let tip: Habilidad | undefined; let tipY = 0;
    for (let r = 0; r < 3; r++) {
      const hb = firmaRama(c.id, r); const yy = y + r * (tel2 ? 38 : 42);
      if (hb) iconoHab(hb, px + 16, yy, 34);
      if (forja) textoGotico(TT(c.ramas[r] as [string, string]), px + 58, yy + 10, 13, { medio: true, tono: 'hueso', max: pw - 80 });
      else texto(TT(c.ramas[r] as [string, string]), px + 58, yy + 14, { tam: 14, color: '#e8d8b0', fuente: TITULO });
      if (hb) texto(`${TT(hb.nombre)} · ${T('nivel', 'level')} ${hb.nivelReq}`, px + 58, yy + 29, { tam: 11, color: '#9a8a70' });
      if (hb && dentro(px + 10, yy, pw - 20, 38)) { tip = hb; tipY = yy; }
    }
    if (tip) {
      const lines = envolver(TT(tip.desc), 240, 12);
      const tw = 260, th = 30 + lines.length * 15, tx = px - tw - 8, ty = Math.min(H - th - 10, tipY);
      if (forja) dibujarPanel(tx, ty, tw, th); else marco(tx, ty, tw, th, 0.95);
      if (forja) textoGotico(TT(tip.nombre), tx + 12, ty + 16, 12, { medio: true, tono: 'oro', max: tw - 24 }); else texto(TT(tip.nombre), tx + 10, ty + 18, { tam: 13, color: '#ffd080' });
      lines.forEach((l, n) => texto(l, tx + 10, ty + 34 + n * 15, { tam: 12 }));
    }
    // ver al héroe como novato o como leyenda
    const bw = tel2 ? cw2 : 82, by = tel2 ? ly + 4 * paso + 2 : ly + CLASES.length * paso + 6;
    const bh2 = forja ? (tel2 ? ch2 : 30) : 26;
    if (boton(T('Novato', 'Novice'), lx, by, bw, bh2, { tam: 12, color: vista === 0 ? '#ffd080' : undefined, gotico: forja, tono: vista === 0 ? 'oro' : 'hueso', id: 'novato' })) { nivelVista = 0; tCambio = t; E.clicIzq = false; }
    if (boton(T('Leyenda', 'Legend'), lx + bw + 4, by, bw, bh2, { tam: 12, color: vista === 2 ? '#ffd080' : undefined, gotico: forja, tono: vista === 2 ? 'oro' : 'hueso', id: 'leyenda' })) { nivelVista = 2; tCambio = t; E.clicIzq = false; }
  } else {
    pestanas(14, H * 0.58 - (E.tactil ? 34 : 30), Math.min(260, W - 28));
    if (forja) dibujarPanel(14, H * 0.58, W - 28, 92); else marco(14, H * 0.58, W - 28, 92, 0.85);
    texto(f.rol.map((r) => TT(ROL[r])).join(' · '), 28, H * 0.58 + 22, { tam: 12, color: `rgb(${lc})` }); calaveras(f.dif, W - 70, H * 0.58 + 18);
    envolver(TT(c.descripcion), W - 56, 12).slice(0, 3).forEach((l, n) => texto(l, 28, H * 0.58 + 42 + n * 15, { tam: 12 }));
  }
  // nombre y crear
  const inp = document.getElementById('nombre') as HTMLInputElement;
  const r = (document.getElementById('juego') as HTMLCanvasElement).getBoundingClientRect();
  const kk = r.width / W;
  const iy = angosto ? 104 : H - 60;
  inp.placeholder = T('Nombre del héroe', 'Hero name');
  if (forja) {
    // el nombre en una placa grabada del tablero: un hueco de hierro con labio de latón; el campo del navegador va encima,
    // transparente (sigue ahí para el teclado del teléfono). Crear es un sello grande que se enciende cuando hay nombre.
    const nh = E.tactil ? Math.max(36, Math.ceil(44 / Math.max(0.1, kk))) : 36, nw = 230, nx = cx - 170, ny = iy - 4, foc = document.activeElement === inp;
    estiloNombre(); inp.classList.add('forja');
    pegar(zocalo(nw, nh), nx - 2, ny - 2);
    if (foc) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,140,50,${0.45 + 0.2 * Math.sin(t * 5)})`; ctx.lineWidth = 1; ctx.strokeRect(Math.round(nx * RES) / RES + 3.5, Math.round(ny * RES) / RES + 3.5, nw - 7, nh - 7); ctx.restore(); }
    if (!inp.value && !foc) textoGotico(T('Nombre del héroe', 'Hero name'), nx + 14, ny + nh / 2, 12, { medio: true, tono: 'ceniza', max: nw - 28 });
    inp.style.display = 'block'; inp.style.left = `${r.left + (nx + 6) * kk}px`; inp.style.top = `${r.top + (ny + 3) * kk}px`; inp.style.width = `${(nw - 12) * kk}px`; inp.style.height = `${(nh - 6) * kk}px`;
    const hay = inp.value.trim().length > 0;
    if (boton(T('Crear', 'Create'), nx + nw + 10, ny, 120, nh, { activo: hay, gotico: true, tono: hay ? 'oro' : 'ceniza', tam: 16, id: 'crear' }) && hay) accion = 'crear';
    else if (!hay && E.clicIzq && dentro(nx + nw + 10, ny, 120, nh)) pideNombre = t; // (el botón apagado no devuelve el clic)
    // (11 dic 2026: tocar Crear sin nombre no hacía nada y no se entendía por qué; ahora la placa del nombre late en rojo y lo
    //  pide. `__crearMudoViejo` lo de antes)
    if (!hay && t - pideNombre < 2.2 && !(window as any).__crearMudoViejo) { const k = Math.max(0, 1 - (t - pideNombre) / 2.2), lat = 0.5 + 0.5 * Math.sin((t - pideNombre) * 12);
      ctx.save(); ctx.strokeStyle = `rgba(230,60,40,${(0.5 + 0.5 * lat) * k})`; ctx.lineWidth = 2; ctx.strokeRect(nx + 1, ny + 1, nw - 2, nh - 2); ctx.restore();
      ctx.save(); ctx.globalAlpha = k; textoGotico(T('Escribe un nombre', 'Type a name'), nx + nw / 2, ny - 12, 11, { alin: 'center', medio: true, tono: 'sangre', max: nw + 40 }); ctx.restore(); }
  } else {
    inp.classList.remove('forja');
    inp.style.display = 'block'; inp.style.left = `${r.left + (cx - 160) * kk}px`; inp.style.top = `${r.top + iy * kk}px`; inp.style.width = `${220 * kk - 16}px`; inp.style.height = '';
    if (boton(T('Crear', 'Create'), cx + 70, iy - 2, 90, 32, { activo: inp.value.trim().length > 0 }) && inp.value.trim()) accion = 'crear';
  }
  // (una sola vida: la Marca se apaga al morir, reglas de Diablo 2. Tanda 3: iba pegada a Crear, a 2 puntos; ahora va al otro lado del
  //  nombre, lejos de Crear, y con ella encendida Crear pregunta. `__extremoPegadoViejo` lo de antes)
  if ((window as any).__movil3Viejo || (window as any).__extremoPegadoViejo) llaveExtremo(W < 760 ? cx - 160 : forja ? cx + 192 : cx + 168, W < 760 ? iy + 38 : forja ? iy - 4 : iy, 150);
  else { const lw = 150, lx = W < 760 ? cx - 160 : Math.max(14, cx - 170 - lw - 34); llaveExtremo(lx, W < 760 ? iy + 46 : forja ? iy - 4 : iy, lw); (window as any).__llaveExtremoX = lx; }
  if (boton((forja ? '‹ ' : '') + T('Volver', 'Back'), 16, 16, forja ? 110 : 90, forja ? 34 : 30, { tam: 13, gotico: forja, id: 'volver' })) accion = 'volver';
  return { accion, sel };
}
/** El campo del nombre sin cara de navegador: transparente, en la letra del tablero (una vez). */
let estiloPuesto = false;
function estiloNombre() {
  if (estiloPuesto) return; estiloPuesto = true;
  const st = document.createElement('style');
  st.textContent = '#nombre.forja{background:transparent;border:none;box-shadow:none;color:#f2dca4;font:700 17px "Cinzel",Alegreya, Georgia,serif;letter-spacing:1px;text-shadow:0 0 6px rgba(255,120,30,0.45),0 1px 0 #000;caret-color:#ffb050;padding:0 8px;box-sizing:border-box}#nombre.forja::placeholder{color:transparent;text-shadow:none}';
  document.head.appendChild(st);
}
