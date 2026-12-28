// El héroe vivo (29 nov 2026, Rick: "que el héroe se sienta de mucha más calidad, la vara es Diablo 2"). Lo que pasa en el
// cuerpo del héroe y no cambia nada del juego: el golpe que se siente (el filo rojo, el empujón), el cansancio con poca vida
// (el aliento, el paso pesado), la sangre de lo que mata y el barro, la nieve o la ceniza que se le pegan (se juntan de a
// poco, se secan y se oscurecen, se lavan en el pueblo y con la lluvia), el gesto de cada clase tras un rato quieto y la
// muerte (cae lento, la Marca sigue encendida, silencio, una línea de la Marca). Nada se guarda: vive en `vivo`.
// `__heroeVivoViejo` apaga todo (y cada parte tiene su bandera: ver CLAUDE.md, "Héroe vivo").
import { aguaEn } from '../render/suelo_vivo';
import type { Juego, Golpe, Ent } from './mundo';
import { familiaEn, pisoBajo, type FamiliaPiso } from '../mundo/pisos_familia';
import { Sonido } from '../audio/sonido';
import { acc as accesible } from '../nucleo/accesible';
import { vozMarca } from './historia';

const W = () => window as any;
export const heroeVivo = () => !W().__heroeVivoViejo;

/** Una mancha en el cuerpo: dónde (u de lado a lado de la silueta, v de la cabeza a los pies), su tamaño y su semilla. */
export interface Mancha { u: number; v: number; r: number; s: number; t: number; arma?: boolean; propia?: boolean;
  /** (flojo del héroe) la prenda donde cayó, del esqueleto: el torso, un brazo (0 der, 1 izq) o una pierna, a qué altura del
   * hueso (`alt`, 0 arriba) y hacia dónde mira su cara alrededor del hueso (`ang`, 0 adelante, en radianes): así sigue a la
   * prenda al girar y no se ve si queda de espaldas. Lo dibuja render/heroe_vivo.ts (`__manchasViejas` las de antes). */
  parte?: 'torso' | 'brazo' | 'pierna'; lado?: number; alt?: number; ang?: number }

export const vivo = {
  /** El último golpe fuerte: cuándo (j.t), cuánto (0 a 1, 1 el de jefe o el que se lleva un quinto de la vida) y de dónde viene. */
  golpeT: -9, golpeK: 0, golpeDx: 0, golpeDy: 0,
  /** Sangre en ropa y arma (las de lo que mató y alguna propia). */
  manchas: [] as Mancha[],
  /** Lo que se pega a las botas y la ropa (0 a 1) y cuándo se pegó por última vez (para que se seque). */
  barro: 0, barroT: -99, mojado: 0, nieve: 0, ceniza: 0, polvo: 0,
  /** Del barro: el color del piso que lo dejó. */
  barroRgb: [104, 76, 46] as [number, number, number],
  /** El piso bajo el héroe ahora. */
  fam: 'tierra' as FamiliaPiso, piso: '' as string,
  /** Cansancio (0 a 1): sube con la vida bajo el 30 %. */
  cansado: 0, jadeoProx: 0,
  /** Quieto: desde cuándo y cuándo toca el gesto (j.t). `gestoT0` el comienzo del que se ve (-1 ninguno). */
  quietoDesde: -1, gestoEn: 9e9, gestoT0: -1,
  /** La muerte: cuándo cayó (j.t) y qué ya pasó. */
  muerteT: -1, muerteVoz: false, muerteSilencio: false,
  /** Zona en la que se juntó lo de arriba (al cambiar a un pueblo se limpia). */
  zona: '',
};
(globalThis as any).__vivoHeroe = () => vivo; // (pruebas)

// ------------------------------------------------------------------ el golpe
/** Lo llama `danar` cuando el héroe recibe daño. */
export function golpeAlHeroe(j: Juego, g: Golpe, total: number) {
  if (!heroeVivo() || total <= 0) return;
  const h = j.heroe, frac = total / Math.max(1, h.vidaMax), f = g.fuente as any;
  const jefe = !!(f && (f.def?.jefe || f.def?.ia === 'jefe' || f.calidad >= 3));
  // el de un jefe o el que se lleva un quinto de la vida es grave (un poco más de todo); bajo el 8 % casi nada
  const grave = jefe || frac > 0.2;
  if (frac < 0.08 && !jefe) return;
  const k = grave ? 1 : Math.min(1, 0.45 + (frac - 0.08) * 4);
  let dx = 0, dy = 0;
  if (f && f !== h) { const sx = h.x - f.x, sy = h.y - f.y, l = Math.hypot(sx, sy) || 1; dx = sx / l; dy = sy / l; }
  vivo.golpeT = j.t; vivo.golpeK = k; vivo.golpeDx = dx; vivo.golpeDy = dy;
  if (W().__golpeViejo) return;
  // el cuerpo recula un poco más que el de siempre (el sacud de danar) y la cámara se va con él en el rumbo del golpe
  if (h.sacud) h.sacud.k = (h.sacud.k ?? 1) * (grave ? 1.7 : 1.25);
  if (dx || dy) j.patada = { dx: (dx - dy) * 0.71, dy: (dx + dy) * 0.35, k: (grave ? 6.5 : 3.5) * k, t: performance.now() };
  if (grave) j.congela = Math.max(j.congela ?? 0, 0.07);
  // la propia sangre: uno o dos puntos en el cuerpo
  if (g.elem === 'fisico' || g.elem === 'sangre') sumarManchas(j, grave ? 2 : 1, true);
}

// ------------------------------------------------------------------ la sangre de lo que mata
/** Lo llama `danar` cuando el héroe pega cuerpo a cuerpo a uno que sangra: más si lo mata o es crítico. */
export function salpicaAlHeroe(j: Juego, v: Ent, muere: boolean, crit: boolean, hueso: boolean) {
  if (!heroeVivo() || W().__sangreVieja || hueso) return;
  const h = j.heroe; if (Math.hypot(v.x - h.x, v.y - h.y) > 2.6) return;
  const n = (muere ? 2 : 0) + (crit ? 1 : 0) + (Math.random() < 0.3 ? 1 : 0);
  if (n) sumarManchas(j, n, false);
}
function sumarManchas(j: Juego, n: number, propia: boolean) {
  for (let i = 0; i < n; i++) {
    const arma = !propia && Math.random() < 0.35;
    // la sangre del otro va de frente al pecho, los brazos y las piernas; la propia donde pega (más arriba)
    // la del otro salpica de frente (el pecho, los brazos y un poco las piernas); la propia donde pega (torso y brazos, a la vuelta)
    const r = Math.random(), parte = propia ? (r < 0.7 ? 'torso' : 'brazo') : r < 0.55 ? 'torso' : r < 0.85 ? 'brazo' : 'pierna';
    const ang = propia ? (Math.random() - 0.5) * 2 * Math.PI : (Math.random() - 0.5) * (parte === 'torso' ? 2.2 : 2.6);
    vivo.manchas.push({ u: 0.18 + Math.random() * 0.64, v: propia ? 0.2 + Math.random() * 0.4 : 0.22 + Math.random() * 0.7, r: Math.random() < 0.25 ? 2 : 1, s: (Math.random() * 1e9) | 0, t: j.t, arma, propia,
      parte, lado: Math.random() < 0.5 ? 0 : 1, alt: parte === 'torso' ? 0.15 + Math.random() * 0.75 : parte === 'pierna' ? 0.1 + Math.random() * 0.6 : 0.1 + Math.random() * 0.85, ang });
  }
  if (vivo.manchas.length > 46) vivo.manchas.splice(0, vivo.manchas.length - 46);
}

// ------------------------------------------------------------------ cada cuadro
/** Lo llama `actualizarHeroe` en cada cuadro, vivo o muerto. */
export function vivirHeroe(j: Juego, dt: number) {
  if (!heroeVivo()) return;
  const h = j.heroe, z = j.zona;
  // un pueblo limpia todo al llegar (el agua del pozo, el fuego de siempre). (24 dic 2026, las aldeas vivas: llegas como vienes, la gente te ve la sangre y se te va en unos
  // veinte segundos. `__aldeaVieja` lo de antes: limpio en el umbral)
  if (vivo.zona !== z.id) { vivo.zona = z.id; llegaT = j.t; if (z.tipo === 'pueblo' && W().__aldeaVieja) limpiar(); }
  vivo.fam = aguaEn(h.x, h.y) && !(z.puentes ?? []).some((p) => Math.abs(h.y - p.cy) < 1.6 && Math.abs(h.x - p.cx) < 3.2) ? 'agua' : familiaEn(z, h.x, h.y); // (el charco de la lluvia suena a charco)
  vivo.piso = pisoBajo(z, h.x, h.y) ?? '';
  if (h.muerto) { cansancio(j, dt, true); muerte(j); return; }
  vivo.muerteT = -1; vivo.muerteVoz = false; vivo.muerteSilencio = false;
  suciedad(j, dt);
  cansancio(j, dt, false);
  quietud(j);
}

let llegaT = -99;
export function limpiar() { vivo.manchas.length = 0; vivo.barro = vivo.mojado = vivo.nieve = vivo.ceniza = vivo.polvo = 0; }

function suciedad(j: Juego, dt: number) {
  if (W().__suciedadVieja) { limpiar(); return; }
  const h = j.heroe, z = j.zona, anda = h.acc === 'caminar' || h.acc === 'correr', id = vivo.piso, fam = vivo.fam;
  const k = anda ? (h.acc === 'correr' ? 1.6 : 1) * dt : 0;
  // lo que se junta caminando: sube despacio (unos 15 a 25 s de barro para llegar a las rodillas)
  if (fam === 'agua') {
    if (/lodo|pantano|barro|carne|herida/.test(id)) { vivo.barro = Math.min(1, vivo.barro + k * 0.05); vivo.barroT = j.t; vivo.barroRgb = /carne|herida/.test(id) ? [118, 26, 20] : /lodo|pantano/.test(id) ? [84, 74, 46] : [104, 76, 46]; }
    vivo.mojado = Math.min(1, vivo.mojado + k * 0.12);
  }
  if (fam === 'nieve' || /escarcha/.test(id)) vivo.nieve = Math.min(1, vivo.nieve + k * 0.045);
  if (/ceniza|tierra_infierno|a7_sed/.test(id)) vivo.ceniza = Math.min(1, vivo.ceniza + k * 0.04);
  if (fam === 'arena') vivo.polvo = Math.min(1, vivo.polvo + k * 0.03);
  // lo que se va: la nieve se derrite fuera de la nieve, el agua lava el barro de a poco, la lluvia lo lava todo
  const lluvia = !!z.lluvia && z.tipo !== 'mazmorra';
  if (fam !== 'nieve') vivo.nieve = Math.max(0, vivo.nieve - dt * (fam === 'agua' ? 0.08 : 0.012));
  vivo.mojado = Math.max(0, vivo.mojado - dt * (lluvia ? 0 : 0.03));
  if (lluvia) vivo.mojado = Math.max(vivo.mojado, 0.5);
  const lava = lluvia ? 0.025 : fam === 'agua' && !/lodo|pantano|barro|carne|herida/.test(id) && anda ? 0.04 : 0;
  if (lava) {
    vivo.ceniza = Math.max(0, vivo.ceniza - dt * lava); vivo.polvo = Math.max(0, vivo.polvo - dt * lava * 2);
    if (!(fam === 'agua' && vivo.barroT === j.t)) vivo.barro = Math.max(0, vivo.barro - dt * lava * 0.8);
    // la sangre se lava: las manchas más viejas se van primero
    if (vivo.manchas.length && Math.random() < dt * lava * 30) vivo.manchas.shift();
  }
  // en el pueblo todo se va en unos segundos (por si se camina sucio adentro)
  if (z.tipo === 'pueblo') { const viejo = !!W().__aldeaVieja, en = j.t - llegaT, q = dt * (viejo ? 0.3 : en < 5 ? 0 : 0.07); vivo.barro = Math.max(0, vivo.barro - q); vivo.nieve = Math.max(0, vivo.nieve - q); vivo.ceniza = Math.max(0, vivo.ceniza - q); vivo.polvo = Math.max(0, vivo.polvo - q); if (vivo.manchas.length && Math.random() < dt * (viejo ? 4 : en < 6 ? 0 : 2.6)) vivo.manchas.shift(); }
}

function cansancio(j: Juego, dt: number, muerto: boolean) {
  const h = j.heroe, quiere = muerto || W().__cansancioViejo ? 0 : h.vida < h.vidaMax * 0.3 ? Math.min(1, (0.3 - h.vida / h.vidaMax) / 0.2 + 0.35) : 0;
  vivo.cansado += (quiere - vivo.cansado) * Math.min(1, dt * (quiere > vivo.cansado ? 2 : 0.6));
  // el aliento: cada 2 a 3 s toma aire y lo suelta (lo de afuera, el latido, ya lo lleva Sonido.latido)
  if (vivo.cansado > 0.3 && j.zona.tipo !== 'pueblo' && j.t >= vivo.jadeoProx) {
    vivo.jadeoProx = j.t + (h.acc === 'correr' ? 1.6 : 2.4) + Math.random() * 0.8;
    Sonido.efecto('jadeo', { vol: 0.45 + 0.4 * vivo.cansado, tono: 0.96 + Math.random() * 0.08 });
  }
}

// ------------------------------------------------------------------ el gesto del reposo
/** Cuánto dura el gesto en el juego (24 cuadros a 8 por segundo). */
export const GESTO_S = 3;
function quietud(j: Juego) {
  const h = j.heroe;
  const quieto = h.acc === 'quieto' && !h.camino && !h.objetivo && j.zona && j.t - (h.tCombate ?? -99) > 2.5 && !h.salto;
  if (!quieto || W().__gestoViejo) { vivo.quietoDesde = -1; vivo.gestoT0 = -1; return; }
  if (vivo.quietoDesde < 0) { vivo.quietoDesde = j.t; vivo.gestoEn = j.t + 8 + Math.random() * 2; }
  if (vivo.gestoT0 >= 0 && j.t - vivo.gestoT0 > GESTO_S) { vivo.gestoT0 = -1; vivo.gestoEn = j.t + 9 + Math.random() * 6; }
  if (vivo.gestoT0 < 0 && j.t >= vivo.gestoEn) { vivo.gestoT0 = j.t; (W().__gestos ??= []).push(j.t); }
}

// ------------------------------------------------------------------ la muerte
/** Lo que dice la Marca al caer. En los actos 6 y 7 ya no habla la brasa: tira el dios directo (canon). */
const VOZ_MUERTE: [string, string][] = [
  ['La brasa no muere con la carne. Levántate.', 'The ember does not die with the flesh. Get up.'],
  ['Mil inviernos esperé. Puedo esperar a que te levantes.', 'I waited a thousand winters. I can wait for you to rise.'],
  ['Allá arriba alguien tiene sed. No le des el gusto.', 'Someone up there is thirsty. Do not give it the pleasure.'],
  ['Yo no me apago. Tú tampoco, todavía.', 'I do not go out. Neither do you, not yet.'],
];
const VOZ_MUERTE_DIOS: [string, string][] = [
  ['Ven. La sed se acaba cuando dejas de pelear.', 'Come. The thirst ends when you stop fighting.'],
  ['Duerme. Yo bebo por los dos.', 'Sleep. I will drink for both of us.'],
];
let vozIdx = 0, dijo: [string, string] | null = null;
/** Lo que la Marca acaba de decir al caer (para el cartel de la caída en 3D). */
export const lineaCaida = () => (vivo.muerteVoz ? dijo : null);
/**
 * La caída lenta está puesta: entonces al morir no va la quemadura de pantalla entera (`fx_trans_quemar`, un manto de bloques
 * pardos sobre todo que tapaba al héroe justo cuando empieza a doblar las rodillas; va en tiempo real, así que con la cámara
 * lenta lo tapaba aún más). La muerte ya tiene lo suyo: la caída, la Marca, el silencio. `__quemarMuerte` la vuelve a poner.
 */
export const muerteLenta = () => heroeVivo() && !W().__muerteVieja && !W().__quemarMuerte;
/** Cuántos segundos tarda en caer el héroe (antes 0,57 s, a 14 cuadros por segundo). */
export const CAE_S = 1.7;
/** Desde cuándo se puede despertar (y cuándo sale el cartel): primero cae, calla el mundo y habla la Marca. */
export const esperaMuerte = () => (heroeVivo() && !W().__muerteVieja ? 3.4 : 1);
function muerte(j: Juego) {
  if (W().__muerteVieja) return;
  if (vivo.muerteT < 0) vivo.muerteT = j.t;
  const t = j.t - vivo.muerteT;
  if (!vivo.muerteSilencio && t > 1.2) { vivo.muerteSilencio = true; Sonido.silencioMuerte(5.5); }
  if (!vivo.muerteVoz && t > 2) {
    vivo.muerteVoz = true;
    const dios = j.zona.acto >= 6, lista = dios ? VOZ_MUERTE_DIOS : VOZ_MUERTE, txt = lista[vozIdx++ % lista.length];
    dijo = txt;
    // (la voz de la Marca de siempre: el eco que flota sobre el cuerpo y su renglón en el registro)
    vozMarca(j, txt);
  }
}
/** La luz de la Marca en el cuerpo caído: 0 a 1 (late). La lee render/heroe_vivo.ts. */
export function brasaMuerte(j: Juego): number {
  if (!heroeVivo() || W().__muerteVieja || !j.heroe.muerto || vivo.muerteT < 0) return 0;
  const t = j.t - vivo.muerteT, nace = Math.min(1, Math.max(0, (t - 0.9) / 0.8));
  return nace * (0.75 + 0.25 * Math.sin(t * 2.6) * (accesible.destellos < 1 ? 0.5 : 1));
}
if (typeof window !== 'undefined') (window as any).__vivo = vivo;
