// Miedo y sangre en pantalla: la viñeta roja cuando te queda poca vida y la presentación de cada jefe la primera vez.
import { ctx, E, W, H } from '../nucleo/lienzo';
import { T, TT, rasterACanvas } from './comun';
import { textoGotico } from './texto_gotico';
import { veloSangre } from '../../../src/engine/gotico/catalogo/horror';
import type { Monstruo } from '../juego/mundo';

/** Velo de sangre de la Forja (3 niveles) en lienzos, hechos una vez. */
const velos: (HTMLCanvasElement | null)[] = [null, null, null, null];
const velo = (n: 1 | 2 | 3) => (velos[n] ??= rasterACanvas(veloSangre(n, 960, 540)));
// (rendimiento, 22 dic 2026) El velo se armaba entero la primera vez que hacía falta: el juego se paraba 0,1 a 0,6 s (hasta 2 s en un
// teléfono) justo al bajar de vida. Ahora se arma de a pocas filas por cuadro desde que se entra al juego (1,5 ms por cuadro como mucho),
// y si hace falta antes de estar listo, apura (6 ms por cuadro) y mientras tanto va solo el latido rojo. `__veloViejo` lo de antes.
const armando: ({ img: ReturnType<typeof veloSangre>; y: number } | null)[] = [null, null, null, null];
let tArranque = 0;
function armarVelos(ms: number) {
  const t0 = performance.now();
  for (let n = 1 as 1 | 2 | 3; n <= 3; n = (n + 1) as 1 | 2 | 3) {
    if (velos[n]) continue;
    const A = (armando[n] ??= { img: { w: 960, h: 540, data: new Uint8ClampedArray(960 * 540 * 4) } as any, y: 0 });
    while (A.y < 540) { veloSangre(n, 960, 540, 7, { img: A.img, y0: A.y, y1: A.y + 4 }); A.y += 4; if (performance.now() - t0 > ms) return; }
    velos[n] = rasterACanvas(A.img); armando[n] = null; return; // (pasarlo a lienzo ya es trabajo: el que sigue, en otro cuadro)
  }
}
const veloListo = (n: 1 | 2 | 3): HTMLCanvasElement | null => ((window as any).__veloViejo ? velo(n) : velos[n]);
// (23 dic 2026) La sangre de los bordes pintada (hornear/hud_pintado/sangre_borde.py, 60 KB las tres): película con su grosor, dedos que avanzan, gotas y chorros que
// se angostan, en vez de los tubos con una bolita. Baja al entrar al juego; si no está, o con `__veloTubos`, sigue la de antes.
const pintado: (HTMLImageElement | null)[] = [null, null, null, null]; let pidioPint = false, faltaPint = false;
function pedirPintado() { if (pidioPint) return; pidioPint = true; for (const n of [1, 2, 3]) { const i = new Image(); i.decoding = 'async'; i.onload = () => { pintado[n] = i; }; i.onerror = () => { faltaPint = true; }; i.src = `./mov/extra/hud/sangre_${n}.webp`; } }
const conPintado = () => !faltaPint && !(window as any).__veloTubos && !(window as any).__veloViejo;
const alfaVelo = [0, 0, 0, 0];
let ultimoT = 0;
/**
 * Con poca vida la pantalla se tiñe: velo 1 bajo el 40 %, 2 bajo el 25 % y 3 bajo el 12 %, con fundido de 0.4 s entre
 * niveles; en el 3 el velo late. Encima, el latido rojo de siempre debajo del 30 %.
 */
export function vinetaSangre(frac: number, t: number, fase = -1) {
  const dt = Math.min(0.1, Math.max(0, t - ultimoT)); ultimoT = t;
  const nivel = frac <= 0 ? 0 : frac < 0.12 ? 3 : frac < 0.25 ? 2 : frac < 0.4 ? 1 : 0;
  if (conPintado()) pedirPintado();
  else if (!(window as any).__veloViejo && !(velos[1] && velos[2] && velos[3])) { tArranque ||= performance.now(); if (nivel || performance.now() - tArranque > 2500) armarVelos(nivel ? 6 : 1.5); }
  for (let n = 1; n <= 3; n++) alfaVelo[n] += ((n === nivel ? 1 : 0) - alfaVelo[n]) * Math.min(1, dt / 0.4);
  for (let n = 1 as 1 | 2 | 3; n <= 3; n = (n + 1) as 1 | 2 | 3) {
    const a = alfaVelo[n]; if (a < 0.01) continue;
    const late = n === 3 ? 0.8 + 0.2 * (fase >= 0 ? Math.exp(-fase * 6) : Math.pow(Math.max(0, Math.sin(t * Math.PI * 2.6)), 4)) : 1;
    const cv = conPintado() ? pintado[n] : veloListo(n); if (!cv) continue;
    ctx.save(); ctx.globalAlpha = a * late; ctx.imageSmoothingEnabled = true; ctx.drawImage(cv, 0, 0, W, H); ctx.restore();
  }
  if (frac >= 0.3 || frac <= 0) return;
  const peligro = 1 - frac / 0.3;
  const ritmo = 1.2 + peligro * 1.6;
  // con sonido, la pantalla late justo con cada golpe del corazón; sin sonido, con su propio ritmo
  const lat = fase >= 0 ? Math.exp(-fase * 7) + 0.6 * Math.exp(-Math.max(0, fase - 0.27) * 9) * (fase > 0.27 ? 1 : 0) : Math.pow(Math.max(0, Math.sin(t * Math.PI * ritmo)), 6);
  const k = (0.2 + peligro * 0.3 + lat * 0.35 * (0.5 + peligro)) * 0.6;
  const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * (0.42 - peligro * 0.12), W / 2, H / 2, Math.max(W, H) * 0.72);
  g.addColorStop(0, 'rgba(120,0,0,0)');
  g.addColorStop(0.6, `rgba(130,0,0,${0.4 * k})`);
  g.addColorStop(1, `rgba(70,0,0,${0.95 * k})`);
  ctx.save(); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}

/** Duración de la presentación del jefe (en segundos de reloj real). */
export const DUR_PRESENTA = 3.4;
/** Presentación: franjas de cine, el nombre grande que entra con brasas y el título debajo. */
export function dibujarPresentacion(m: Monstruo, t: number) {
  const ent = Math.min(1, t / 0.5), sal = Math.min(1, Math.max(0, (DUR_PRESENTA - t) / 0.5)), k = Math.min(ent, sal);
  const banda = H * 0.12 * k;
  ctx.save();
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, banda); ctx.fillRect(0, H - banda, W, banda);
  // velo rojo oscuro
  ctx.fillStyle = `rgba(30,0,0,${0.25 * k})`; ctx.fillRect(0, banda, W, H - banda * 2);
  const [nom, tit] = TT(m.nombre).split(/,\s*/);
  const ln = Math.min(1, Math.max(0, (t - 0.35) / 0.6));
  const tam = Math.min(64, W / 14);
  ctx.globalAlpha = ln * sal;
  textoGotico(nom, W / 2, H * 0.66, tam, { alin: 'center', tono: 'hueso', max: W * 0.86, brillo: 0.7 * ln, encendido: Math.max(0, 1 - (t - 0.4) / 0.9) });
  if (tit) {
    const lt = Math.min(1, Math.max(0, (t - 0.9) / 0.6));
    ctx.globalAlpha = lt * sal;
    textoGotico(tit, W / 2, H * 0.66 + tam * 0.78, tam * 0.46, { alin: 'center', tono: 'sangre', max: W * 0.8 });
  }
  // brasas que suben detrás del nombre
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 40; i++) {
    const s = (i * 97.13) % 1, x = W / 2 + (((i * 53.7) % 1) - 0.5) * W * 0.5, y = H * 0.72 - ((t * (40 + s * 60) + i * 13) % (H * 0.3));
    ctx.globalAlpha = 0.6 * k * (0.4 + s * 0.6); ctx.fillStyle = s < 0.5 ? '#ff7020' : '#ffc060';
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.restore();
}

/** La caída del jefe que cierra el acto: franjas de cine, el mundo en cámara lenta y su nombre que se apaga. */
export function dibujarCaida(m: Monstruo | null, t: number, dur: number) {
  const k = Math.min(1, t / 0.4, Math.max(0, (dur - t) / 0.3));
  const banda = H * 0.12 * k;
  ctx.save();
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, banda); ctx.fillRect(0, H - banda, W, banda);
  const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.25, W / 2, H / 2, Math.max(W, H) * 0.7);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(40,0,0,${0.75 * k})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (m) {
    (window as any).__cartelJefe = performance.now(); const [nom] = TT(m.nombre).split(/,\s*/);
    const tam = Math.min(46, W / 18), a = Math.min(1, Math.max(0, (t - 0.5) / 0.6)) * k;
    ctx.globalAlpha = a;
    textoGotico(nom, W / 2, H * 0.72, tam, { alin: 'center', tono: 'hueso', max: W * (E.tactil ? 0.47 : 0.86), brillo: 0.5 * a }); // (en el teléfono, entre los orbes y la rueda de poderes: más ancho la tapaba)
    ctx.globalAlpha = Math.min(1, Math.max(0, (t - 1.1) / 0.6)) * k;
    textoGotico(T('ha caído', 'has fallen'), W / 2, H * 0.72 + tam * (E.tactil ? 0.45 : 0.78), tam * (E.tactil ? 0.38 : 0.5), { alin: 'center', tono: 'sangre' });
  }
  ctx.restore();
}
