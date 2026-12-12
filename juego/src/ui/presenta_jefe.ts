// La presentación del jefe de acto (12 dic 2026): la primera vez por sesión que despierta uno de los siete jefes que cierran
// un acto, antes de que baje el dintel, entra su retrato pintado por el lado izquierdo con un barrido de tinta con el canto de
// brasa, su nombre en la letra gótica de pixel con su epíteto debajo y el acto encima; el mundo sigue en cámara lenta y todo se
// va solo a los 2,6 s (un clic o una tecla lo corta). El retrato es pixel (`juego/hornear/retratos_jefes.py`) y se pega a
// puntos enteros del aparato sin suavizar. Los fogonazos van por `acc.destellos` y el temblor por `acc.temblor`.
// `__presentacionVieja` vuelve a la presentación de siempre (ui/horror.ts).
import { ctx, W, H, E } from '../nucleo/lienzo';
import { TT, IDI } from './comun';
import { textoGotico } from './texto_gotico';
import { imagenPortada } from './portada';
import { acc } from '../nucleo/accesible';
import type { Monstruo } from '../juego/mundo';

export const DUR_PRES_ACTO = 2.6;
const ROMANO = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
/** Nombre corto y epíteto de cada jefe de acto (los que no traen coma en su nombre llevan el epíteto propio). */
const NOMBRE: Record<string, [[string, string], [string, string]]> = {
  abadesa: [['La Abadesa Ilvara', 'Abbess Ilvara'], ['Guardiana del Pozo de la Brasa', 'Keeper of the Ember Well']],
  rey_sin_sombra: [['Khamer-Ul', 'Khamer-Ul'], ['el Rey sin Sombra', 'the Shadowless King']],
  madre_cienaga: [['Madre Ciénaga', 'Mother Mire'], ['la que guarda el Vientre de Yhuantl', 'who guards the Womb of Yhuantl']],
  rey_escarcha: [['Hjaldur', 'Hjaldur'], ['el Rey de Escarcha', 'the Frost King']],
  senor_demonio: [['Ozmaren', 'Ozmaren'], ['la Sed que Arde', 'the Burning Thirst']],
  campana_ahoga: [['La Campana que Ahoga', 'The Drowning Bell'], ['la Abadesa de la Sal', 'the Salt Abbess']],
  aun_saar: [['Aun-Saar', 'Aun-Saar'], ['el Dios Sediento', 'the Thirsting God']],
};
export const presentacionVieja = () => !!(window as any).__presentacionVieja;
/** El retrato del jefe (null mientras baja). Llamarlo antes lo empieza a bajar. */
export const retratoJefe = (id: string) => imagenPortada(`jefes/${id}.webp`);

const hs = (a: number, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = (v: number) => { v = cl(v); return v * v * (3 - 2 * v); };

/** Cuánto va el mundo mientras dura (el primer cuarto de segundo casi quieto, después lento y vuelve). */
export function ritmoMundoActo(t: number): number {
  if (t < 0.25) return 0.08;
  return 0.35 + 0.65 * suave((t - 1.6) / (DUR_PRES_ACTO - 1.6));
}

/**
 * Dibuja la presentación en el segundo `t`. Va después del mundo y antes del HUD (los botones y la palanca quedan encima).
 * `tactil` sube el retrato (abajo a la izquierda vive la palanca).
 */
export function dibujarPresentaActo(m: Monstruo, acto: number, t: number, tactil: boolean) {
  const id = m.def.id, im = retratoJefe(id);
  const sal = cl((DUR_PRES_ACTO - t) / 0.45), ent = cl(t / 0.3), k = Math.min(ent, sal);
  const CH = ctx.canvas.height, R = ctx.canvas.width / W; // (puntos del aparato por punto lógico)
  // el golpe: a los 0,3 s, cuando la tinta llega, tiembla (por acc.temblor) y un fogonazo corto (por acc.destellos)
  const golpe = t > 0.28 ? Math.exp(-(t - 0.28) * 9) : 0;
  const tiembla = Math.round(Math.sin(t * 73) * 5 * golpe * acc.temblor * R);
  // el retrato a puntos enteros del aparato
  const ih = im?.naturalHeight || 360, iw = im?.naturalWidth || 240;
  // a puntos enteros del aparato: lo más cerca del alto que se pide sin pasarse del tope (en el táctil más chico: la palanca y los
  // orbes viven abajo); en una pantalla muy baja, por debajo de 1 (se pierden puntos, pero no tapa todo)
  const meta = CH * (tactil ? 0.6 : 0.92), tope = CH * (tactil ? 0.7 : 1.05);
  let s = Math.max(1, Math.round(meta / ih)); while (s > 1 && ih * s > tope) s--; if (ih * s > tope) s = tope / ih;
  const ph = ih * s, pw = iw * s;
  const y0 = Math.round(tactil ? CH * 0.1 : Math.max(0, (CH - ph) * 0.3)), x0 = Math.round(-pw * 0.04) + tiembla;
  const cel = Math.max(2, Math.round(s * 2));
  // el velo: la izquierda se hunde en negro para que el retrato se funda con el mundo
  ctx.save();
  const xr = Math.max(0.05, (x0 + pw) / ctx.canvas.width), g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, `rgba(2,1,1,${0.98 * k})`); g.addColorStop(Math.min(0.9, xr), `rgba(2,1,1,${0.97 * k})`); g.addColorStop(Math.min(0.94, xr + 0.05), `rgba(3,1,1,${0.86 * k})`); g.addColorStop(Math.min(0.97, xr + 0.16), `rgba(4,1,1,${0.55 * k})`); g.addColorStop(Math.min(1, xr + 0.42), 'rgba(6,2,2,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = `rgba(0,0,0,${0.35 * k})`; ctx.fillRect(0, 0, W, H * 0.05 * k); // un pelo de franja de cine arriba
  ctx.restore();


  // el canto del barrido: entra de izquierda a derecha y al irse vuelve; cada banda de alto `cel` con su mordida
  const avance = t < DUR_PRES_ACTO - 0.45 ? suave(t / 0.34) : cl(sal);
  const bandas = Math.ceil(ph / cel);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  const sc = cel / s; // filas de la imagen por banda
  for (let b = 0; b < bandas; b++) {
    const mord = (hs(b * 0.37, 3) - 0.5) * 0.16 + (hs(Math.floor(b / 4), 7) - 0.5) * 0.12;
    const borde = Math.round((avance * 1.22 + mord * (1 - avance * 0.6)) * pw / cel) * cel;
    if (borde <= 0) continue;
    const yb = y0 + b * cel, ancho = Math.min(pw, borde);
    if (im) ctx.drawImage(im, 0, b * sc, ancho / s, Math.min(sc, ih - b * sc), x0, yb, ancho, Math.min(cel, ph - b * cel));
    else { ctx.fillStyle = '#0a0606'; ctx.fillRect(x0, yb, ancho, cel); }
    // la tinta: un trazo negro delante del canto, y la brasa en el filo mientras corre
    if (borde < pw * 1.02) {
      ctx.fillStyle = '#060303'; ctx.fillRect(x0 + borde, yb, cel * (2 + Math.floor(hs(b, 11) * 3)), cel);
      const viva = cl(1 - Math.abs(avance - 0.5) * 0.4) * (t < DUR_PRES_ACTO - 0.45 ? 1 - cl((t - 0.34) / 0.5) : 0.8);
      if (viva > 0.02) {
        ctx.globalCompositeOperation = 'lighter';
        const c = hs(b, Math.floor(t * 20));
        ctx.fillStyle = c < 0.3 ? `rgba(255,230,150,${viva})` : c < 0.7 ? `rgba(255,120,30,${viva})` : `rgba(180,30,10,${viva})`;
        ctx.fillRect(x0 + borde - cel, yb, cel, cel);
        if (c > 0.55) { ctx.fillStyle = `rgba(255,90,20,${0.6 * viva})`; ctx.fillRect(x0 + borde - cel * 2, yb, cel, cel); }
        ctx.globalCompositeOperation = 'source-over';
      }
    }
  }
  // brasas que suben del retrato (siguen el canto mientras entra)
  ctx.globalCompositeOperation = 'lighter';
  const nb = tactil ? 26 : 44;
  for (let i = 0; i < nb; i++) {
    const v = 0.4 + hs(i, 1) * 0.9, vida = 1.6 + hs(i, 2) * 1.2, t0 = hs(i, 3) * 1.4, e = t - t0;
    if (e < 0 || e > vida) continue;
    const bx = x0 + Math.round((hs(i, 4) * Math.min(1, avance * 1.1) * pw + Math.sin(e * 3 + i) * cel * 2) / cel) * cel;
    const by = y0 + ph * (0.35 + hs(i, 5) * 0.65) - e * v * CH * 0.18;
    const a = (1 - e / vida) * k * 0.9;
    ctx.fillStyle = hs(i, 6) < 0.5 ? `rgba(255,110,30,${a})` : `rgba(255,200,110,${a})`;
    const tam = hs(i, 8) < 0.3 ? cel : Math.max(1, cel / 2);
    ctx.fillRect(Math.round(bx), Math.round(by / tam) * tam, tam, tam);
  }
  // el fogonazo del golpe, por acc.destellos y sobre el retrato nomás
  // (el retrato otra vez, sumado: se encienden solo sus luces, no un rectángulo)
  if (golpe > 0.02 && im) { ctx.globalAlpha = Math.min(1, 0.55 * golpe * acc.destellos); ctx.drawImage(im, 0, 0, iw, ih, x0, y0, pw, ph); ctx.globalAlpha = 1; }
  ctx.restore();

  // el nombre, su epíteto y el acto: a la derecha del retrato, donde el cuadro ya se fundió a negro
  const [nom0, epi0] = NOMBRE[id] ?? [[TT(m.nombre).split(/,\s*/)[0], TT(m.nombre).split(/,\s*/)[0]], ['', '']];
  const i = IDI, nom = nom0[i], epi = epi0[i];
  const nx = Math.max((x0 + pw * 0.62) / R, W * 0.26), max = W - nx - 16;
  const ny = H * (tactil ? 0.6 : 0.72), tam = Math.min(tactil ? 40 : 52, W / 15);
  // la franja oscura detrás del nombre: se lee sobre cualquier piso (y tapa la línea de la Marca que flota ahí)
  if (k > 0) { // (una sombra ovalada: con una franja recta se veía el canto contra el piso claro)
    const rx = (W - nx) * 0.75 + 60, ry = tam * 1.5, cxx = nx + (W - nx) * 0.28;
    ctx.save(); ctx.translate(cxx, ny - tam * 0.15); ctx.scale(rx, ry);
    const gb = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); gb.addColorStop(0, `rgba(4,1,1,${0.7 * k})`); gb.addColorStop(0.55, `rgba(4,1,1,${0.5 * k})`); gb.addColorStop(1, 'rgba(4,1,1,0)');
    ctx.fillStyle = gb; ctx.fillRect(-1, -1, 2, 2); ctx.restore(); }
  const ln = suave((t - 0.38) / 0.35) * sal, lt = suave((t - 0.7) / 0.35) * sal;
  ctx.save();
  if (ln > 0) {
    ctx.globalAlpha = ln;
    textoGotico(`${IDI ? 'Act' : 'Acto'} ${ROMANO[acto] ?? ''}`, nx + 2, ny - tam * 0.95, tam * 0.34, { tono: 'ceniza' });
    // el nombre se escribe: lo tapa un trazo de tinta que se corre hacia la derecha
    const wN = textoGotico(nom, nx + Math.round((1 - ln) * 18), ny, tam, { tono: 'hueso', max, brillo: 0.7 * ln, encendido: cl(1 - (t - 0.38) / 0.8) });
    // la pincelada de tinta bajo el nombre, con su punta de brasa
    const largo = Math.round(wN * suave((t - 0.45) / 0.45)), py = Math.round(ny + tam * 0.18);
    ctx.fillStyle = '#100606'; ctx.fillRect(nx, py, largo, Math.max(2, tam * 0.07));
    ctx.fillStyle = '#5a1008'; ctx.fillRect(nx, py, largo, Math.max(1, tam * 0.025));
    if (largo > 2 && largo < wN) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,140,40,0.9)'; ctx.fillRect(nx + largo - 3, py - 1, 3, Math.max(3, tam * 0.08)); ctx.globalCompositeOperation = 'source-over'; }
  }
  if (lt > 0 && epi) { ctx.globalAlpha = lt; textoGotico(epi, nx + 2, ny + tam * 0.72, tam * 0.5, { tono: 'sangre', max }); }
  ctx.restore();
}

/** ¿El jugador pidió cortarla? (clic o tecla: se los come para que no caminen ni lancen nada). */
export function cortarPresentaActo(): boolean {
  if (E.clicIzq || E.clicDer || E.pulsadas.size) { E.clicIzq = false; E.clicDer = false; E.pulsadas.clear(); return true; }
  return false;
}
