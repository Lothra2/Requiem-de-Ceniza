// La Madre Ciénaga (acto 3, a3_templo2, el Vientre de Yhuantl), con pelea propia sobre el molde de `jefes.ts` (rama b3d-jefe3, 18 dic 2026).
// Canon: vive bajo el templo, pare monstruos con el barro de la brasa y le cantaba en sueños a Vesperio cuando era niño («Otro hijo. Ven.
// Mamá tiene hambre»). Es la tierra de los tambores y del barco de Ama: el pedazo de Yhuantl viajó en ese barco y el río sabe a hierro.
// Su pelea es de ritmo y de tirón, no de esconderse: el tambor de su vientre golpea el piso en anillos que se turnan (hay que cambiar de
// anillo con el golpe), pone huevos de barro que hay que pisar antes de que revienten, escupe barro y, desde la fase 2, canta la nana
// que te arrastra hacia su boca: se gana caminando en contra. En la fase 3 el tambor de Yhuantl del medio de la sala toca solo.
// `__madreVieja` la devuelve a las maniobras de siempre (y `__jefesViejos` apaga todos los kits). Nada se guarda en la partida.
import type { Juego, Monstruo, Ent } from './mundo';
import { pasable, lineaLibre } from '../mundo/zona';
import { KITS, TOPE_JEFE, depsJ, pegaDisco, R, entre, dist, TAU, type AtaqueDef, type FaseDef, type Estado, type Marca } from './jefes';

/** Cuánto pega cada cosa (veces el daño del jefe; se calibra con t3500: lo que más duele es lo que más avisa). */
export const KM: Record<string, number> = { tambor: 1.55, escupe: 1.25, nana: 4.4, solo: 1.35, barro: 0.15 };
/** El ancho de cada anillo del tambor (casillas). Tres anillos alrededor de ella: el de adentro y el de afuera golpean juntos, el del medio solo. */
export const ANILLO = 2.4;
/** Los golpes del tambor: cada uno con los anillos que pega (0 adentro, 1 medio, 2 afuera). */
const GOLPES: number[][] = [[0, 2], [1], [0, 2]];
/** (jefes flojo, 18 dic) Desde la fase 2 el golpe del medio también pega en un cuarto anillo de afuera (de 7,2 a 9,6): salir corriendo de
 *  los tres ya no salva siempre, hay que cambiar de anillo con el golpe. Sin esto el que esquivaba terminaba con 19 pociones contra 146 y
 *  la vida nunca le bajaba de la mitad. `__tamborCorto` lo de antes. */
const golpesDe = (fase: number): number[][] => (fase >= 1 && !(globalThis as any).__tamborCorto ? [[0, 2], [1, 3], [0, 2]] : GOLPES);
const anillosDe = (fase: number) => (fase >= 1 && !(globalThis as any).__tamborCorto ? 4 : 3);
const ENTRE_GOLPES = 0.75;
/** El tambor de la sala (fase 3): cuatro anillos alrededor del medio de la sala, se turnan pares e impares. */
const SOLO_ANILLOS = 4;

const veA = (j: Juego, m: Monstruo, o: Ent) => dist(m.x, m.y, o.x, o.y) < 3 || lineaLibre(j.zona, m.x, m.y, o.x, o.y);
/** ¿En qué anillo cae un punto (o -1 fuera de todos)? */
export const anilloDe = (x: number, y: number, cx: number, cy: number, n = 3) => { const d = dist(x, y, cx, cy), i = Math.floor(d / ANILLO); return i < n ? i : -1; };
/** Pega a todo lo del héroe que esté en uno de esos anillos alrededor de (cx, cy). */
function pegaAnillos(j: Juego, m: Monstruo, id: string, cx: number, cy: number, anillos: number[], n: number, k: number): number {
  const D = depsJ(); let c = 0;
  for (const en of D.enemigos(j)) { const i = anilloDe(en.x, en.y, cx, cy, n); if (i < 0 || !anillos.includes(i)) continue; const g = D.golpe(j, m, k, 25); (g as any).avisado = id; D.danar(j, en, g); c++; }
  return c;
}
/** El golpe del tambor que se ve: barro que salta del anillo y el piso que tiembla. */
function golpeVisto(j: Juego, cx: number, cy: number, anillos: number[], fuerte = 1) {
  const D = depsJ();
  for (const i of anillos) {
    const r = (i + 0.5) * ANILLO, n = Math.round(10 + r * 4);
    for (let q = 0; q < n; q++) { const an = (q / n) * TAU + R() * 0.2, x = cx + Math.cos(an) * r, y = cy + Math.sin(an) * r; if (R() < 0.45) j.particulas.push({ x, y, z: 2, vx: Math.cos(an) * entre(0.5, 2), vy: Math.sin(an) * entre(0.5, 2), vz: entre(8, 18), t: 0, dur: entre(0.5, 0.9), color: q % 3 ? '#4a3a1c' : '#7a2a1a', tam: 3, tipo: 'brasa', grav: 30 } as any); }
  }
  j.sacudida = Math.max(j.sacudida, 0.28 * fuerte); D.sonar(j, 'jefe_tambor', cx, cy, 0.85 * fuerte);
}

// ------------------------------------------------------------------ El tambor del Vientre: anillos que golpean por turno
const TAMBOR: AtaqueDef = {
  id: 'tambor', nombre: ['El tambor del Vientre', 'The drum of the Womb'], fases: [0, 1, 2],
  cd: (f) => (f >= 2 ? entre(6, 7.5) : entre(7, 9)), cd0: 2.5,
  aviso: 1.3, accion: 0.2, recupera: 0.6, vulnerable: 0.6, vulK: 1.25, anim: 'especial', sonidoAviso: 'jefe_tambor_aviso', prioridad: 3,
  cuando: (j, m, e) => dist(m.x, m.y, j.heroe.x, j.heroe.y) < anillosDe(e.fase) * ANILLO + 0.2 && veA(j, m, j.heroe),
  arma: (j, m, e, a) => {
    const n = e.fase >= 1 ? 3 : 2, GOLPES = golpesDe(e.fase); a.accion = (n - 1) * ENTRE_GOLPES + 0.15; a.d.cx = m.x; a.d.cy = m.y; a.d.n = n; a.d.dado = 0; a.d.na = anillosDe(e.fase); a.d.golpes = GOLPES;
    // una marca por anillo y golpe (las dibuja render/jefe_madre_mundo.ts: el golpe que viene encendido con su número, los otros apagados)
    for (let g = 0; g < n; g++) for (const i of GOLPES[g]!) a.marcas.push({ f: 'disco', est: 'tambor', propio: true, x: m.x, y: m.y, r: (i + 1) * ANILLO, r0: i * ANILLO, ini: 0, cae: a.aviso + g * ENTRE_GOLPES, golpe: g } as Marca);
  },
  alEmpezar: (j, m, e, a) => { a.d.dado = 0; },
  enAccion: (j, m, e, a) => {
    const tt = a.aviso + a.t;
    while ((a.d.dado as number) < (a.d.n as number) && tt >= a.aviso + (a.d.dado as number) * ENTRE_GOLPES) {
      const g = a.d.dado as number, an = (a.d.golpes as number[][])[g]!; a.d.dado = g + 1;
      for (const mk of a.marcas) if ((mk as any).golpe === g) mk.hecho = true;
      pegaAnillos(j, m, 'tambor', a.d.cx, a.d.cy, an, a.d.na as number, KM.tambor); golpeVisto(j, a.d.cx, a.d.cy, an);
    }
  },
  fuga: (j, m, e, a, h) => {
    // el que esquiva va al anillo que no golpea en el golpe que viene (o afuera de los tres)
    const tt = a.fase === 'aviso' ? a.t : a.aviso + a.t, g = Math.min((a.d.n as number) - 1, Math.max(0, Math.ceil((tt - a.aviso) / ENTRE_GOLPES - 0.001)));
    const golpe = (a.d.golpes as number[][])[g]!, i = anilloDe(h.x, h.y, a.d.cx, a.d.cy, a.d.na as number); if (i < 0 || !golpe.includes(i)) return null;
    const d = dist(h.x, h.y, a.d.cx, a.d.cy), an = d > 0.05 ? Math.atan2(h.y - a.d.cy, h.x - a.d.cx) : R() * TAU;
    const meta = golpe.includes(1) ? (d < ANILLO * 1.5 ? ANILLO * 0.5 : ANILLO * 2.5) : ANILLO * 1.5;
    return [a.d.cx + Math.cos(an) * meta, a.d.cy + Math.sin(an) * meta];
  },
};

// ------------------------------------------------------------------ La puesta: huevos de barro que hay que pisar antes de que revienten
interface Huevo { x: number; y: number; t: number; dur: number; roto?: number; nacio?: number }
const hijosDe = (j: Juego, m: Monstruo) => j.monstruos.filter((o) => !o.muerto && !o.dueno && o.def.id === 'hombre_cienaga' && dist(o.x, o.y, m.x, m.y) < 18).length;
export const huevosDe = (e: Estado): Huevo[] => ((e.d.huevos ??= []) as Huevo[]);
const PUESTA: AtaqueDef = {
  id: 'puesta', nombre: ['La puesta', 'The laying'], fases: [0, 1],
  cd: (f) => (f >= 1 ? 12 : 13), cd0: 5,
  aviso: 1.0, accion: 0.1, recupera: 0.5, anim: 'lanzar', sonidoAviso: 'jefe_puesta', prioridad: 2,
  cuando: (j, m, e) => hijosDe(j, m) + huevosDe(e).filter((h) => !h.roto && !h.nacio).length < 3,
  arma: (j, m, e, a) => {
    const h = j.heroe, n = e.fase >= 1 ? 3 : 2, pts: [number, number][] = [];
    for (let t = 0; pts.length < n && t < 80; t++) {
      const an = R() * TAU, r = entre(2.6, 5.2), x = h.x + Math.cos(an) * r, y = h.y + Math.sin(an) * r;
      if (!pasable(j.zona, x, y) || dist(x, y, m.x, m.y) < 1.8 || pts.some((p) => dist(p[0], p[1], x, y) < 2.2)) continue;
      pts.push([x, y]);
    }
    a.d.pts = pts;
    for (const [x, y] of pts) a.marcas.push({ f: 'disco', est: 'huevo', propio: true, x, y, r: 0.75, ini: 0, cae: a.aviso } as Marca);
  },
  alEmpezar: (j, m, e, a) => {
    const D = depsJ(), dur = e.fase >= 1 ? 5.5 : 6.5;
    for (const [x, y] of a.d.pts as [number, number][]) { huevosDe(e).push({ x, y, t: 0, dur }); D.particulas(j, x, y, 8, 'polvo', '#5a4a24', 1.0, 6); }
    D.sonar(j, 'jefe_huevo_cae', m.x, m.y, 0.7);
  },
};
/** Los huevos en el piso: crecen, el que los pisa los rompe (sin daño) y si nadie los pisa revientan en un hombre ciénaga con el daño a la mitad. */
function pasoHuevos(j: Juego, m: Monstruo, e: Estado, dt: number) {
  const D = depsJ(), h = j.heroe, hs = huevosDe(e);
  for (const hv of hs) {
    if (hv.roto !== undefined) { hv.roto += dt; continue; }
    if (hv.nacio !== undefined) { hv.nacio += dt; continue; }
    hv.t += dt;
    if (!h.muerto && dist(h.x, h.y, hv.x, hv.y) < 0.7 + h.radio * 0.5) {
      hv.roto = 0; (e.log ??= []).push('huevo pisado');
      D.particulas(j, hv.x, hv.y, 14, 'brasa', '#6a5a2a', 1.2, 4); D.particulas(j, hv.x, hv.y, 6, 'humo', '#3a4a20', 0.8, 6); D.sonar(j, 'jefe_huevo_rompe', hv.x, hv.y, 0.8);
      D.letrero(j, h, ['Huevo roto', 'Egg crushed'], '#c8e080');
      continue;
    }
    if (hv.t >= hv.dur) {
      hv.nacio = 0; (e.log ??= []).push('huevo nace');
      const nm = D.crear(j, 'hombre_cienaga', m.nivel, hv.x, hv.y);
      if (nm) {
        nm.dano = [Math.min(nm.dano[0], Math.round(m.dano[0] * 0.5)), Math.min(nm.dano[1], Math.round(m.dano[1] * 0.5))];
        nm.estado = 'perseguir'; nm.objetivo = h; nm.acc = 'morir'; nm.t = 0; (nm as any).surgiendo = 1; j.monstruos.push(nm);
      }
      D.particulas(j, hv.x, hv.y, 16, 'brasa', '#5a2a14', 1.4, 8); D.sonar(j, 'jefe_huevo_nace', hv.x, hv.y, 0.8);
    }
  }
  e.d.huevos = hs.filter((hv) => (hv.roto ?? 0) < 0.8 && (hv.nacio ?? 0) < 0.8);
}

// ------------------------------------------------------------------ Escupitajo de barro: una masa que cae donde estás y deja el charco
const ESCUPE: AtaqueDef = {
  id: 'escupe', nombre: ['Barro de la brasa', 'Ember mud'], fases: [0, 1, 2],
  cd: (f) => (f >= 2 ? entre(4.5, 6) : entre(5.5, 7)), cd0: 1.5,
  aviso: 0.95, accion: 0.1, recupera: 0.4, anim: 'lanzar', sonidoAviso: 'jefe_escupe', prioridad: 2,
  cuando: (j, m) => { const d = dist(m.x, m.y, j.heroe.x, j.heroe.y); return d > 2.2 && d < 10 && veA(j, m, j.heroe); },
  arma: (j, m, e, a) => {
    const h = j.heroe; a.marcas.push({ f: 'disco', est: 'barro', propio: true, x: h.x, y: h.y, r: 1.3, ini: 0, cae: a.aviso, ox: m.x, oy: m.y } as Marca);
    // en la fase 3 son dos: la segunda adonde va (un paso por delante del héroe)
    if (e.fase >= 2) { const vx = (h as any).destino ? (h as any).destino[0] - h.x : 0, vy = (h as any).destino ? (h as any).destino[1] - h.y : 0, l = Math.hypot(vx, vy); let x = h.x + (l > 0.1 ? (vx / l) * 2.6 : entre(-2.4, 2.4)), y = h.y + (l > 0.1 ? (vy / l) * 2.6 : entre(-2.4, 2.4)); if (!pasable(j.zona, x, y)) { x = h.x + 2.2; y = h.y; } if (pasable(j.zona, x, y)) a.marcas.push({ f: 'disco', est: 'barro', propio: true, x, y, r: 1.3, ini: 0.1, cae: a.aviso, ox: m.x, oy: m.y } as Marca); }
  },
  avisa: (j, m, e, a) => { if (a.t < 0.35) { const mk = a.marcas[0]!; mk.x = j.heroe.x; mk.y = j.heroe.y; } },
  alEmpezar: (j, m, e, a) => {
    const D = depsJ();
    for (const mk of a.marcas) {
      mk.hecho = true; pegaDisco(j, m, 'escupe', mk.x, mk.y, mk.r, KM.escupe);
      e.hijos.push({ k: 'charco', est: 'barro', x: mk.x, y: mk.y, r: 1.2, t: 0, aviso: 0, dur: 4, tick: 0.5, prox: 0.4, kd: KM.barro });
      D.particulas(j, mk.x, mk.y, 12, 'brasa', '#4a4018', 1.3, 6); D.sonar(j, 'jefe_barro_cae', mk.x, mk.y, 0.7);
    }
    j.sacudida = Math.max(j.sacudida, 0.15);
  },
};

// ------------------------------------------------------------------ La nana: la canción de cuna que te arrastra a su boca
export const R_BOCA = 3.0;
/** Cuánto arrastra (casillas por segundo): un héroe que camina en contra (3,4 o más) se le va; el que se queda quieto termina en la boca. */
const tiron = (e: Estado) => (e.fase >= 2 ? 2.2 : 1.85);
const NANA: AtaqueDef = {
  id: 'nana', nombre: ['La nana', 'The lullaby'], fases: [1, 2],
  cd: (f) => (f >= 2 ? 11 : 13), cd0: 3.5,
  aviso: 3.2, accion: 0.35, recupera: 2.2, vulnerable: 2.2, vulK: 1.5, rodillas: true, anim: 'especial', sonidoAviso: 'jefe_nana', prioridad: 5,
  cuando: (j, m) => dist(m.x, m.y, j.heroe.x, j.heroe.y) < 11 && veA(j, m, j.heroe),
  arma: (j, m, e, a) => { a.d.mordio = 0; a.marcas.push({ f: 'disco', est: 'boca', propio: true, x: m.x, y: m.y, r: R_BOCA, ini: 0, cae: a.aviso, fuerte: true } as Marca); },
  avisa: (j, m, e, a, dt) => {
    // el tirón: lo que la nana arrastra hacia la boca (más fuerte al final); se le gana caminando en contra
    const h = j.heroe; if (h.muerto) return;
    const d = dist(h.x, h.y, m.x, m.y); if (d < m.radio + h.radio + 0.2 || d > 12) return;
    const v = tiron(e) * (0.65 + 0.35 * Math.min(1, a.t / a.aviso)) * dt, nx = h.x + ((m.x - h.x) / d) * v, ny = h.y + ((m.y - h.y) / d) * v;
    if (pasable(j.zona, nx, ny)) { h.x = nx; h.y = ny; } else if (pasable(j.zona, nx, h.y)) h.x = nx; else if (pasable(j.zona, h.x, ny)) h.y = ny;
    (j as any).kitTiron = a.t; // (para el dibujo: los hilos de la nana y la pantalla que se adormece)
  },
  alEmpezar: (j, m, e, a) => {
    const D = depsJ(); (j as any).kitTiron = undefined;
    // (lo que cuenta es si mordió al héroe: Thor y los invocados que se quedan cerca también comen, pero no la atragantan)
    const h = j.heroe, n = pegaDisco(j, m, 'nana', m.x, m.y, R_BOCA, KM.nana, 50); a.d.mordio = !h.muerto && dist(h.x, h.y, m.x, m.y) < R_BOCA + h.radio * 0.5 ? 1 : 0; void n;
    (e.log ??= []).push(a.d.mordio ? 'nana muerde' : 'nana al aire');
    D.efecto(j, 'onda_aterrizaje', m.x, m.y, 0, 1.4); D.particulas(j, m.x, m.y, 18, 'brasa', '#8a1a14', 1.5, 20); j.sacudida = Math.max(j.sacudida, a.d.mordio ? 0.7 : 0.35); D.sonar(j, 'jefe_mordida', m.x, m.y, 1);
  },
  alTerminar: (j, m, e, a) => {
    const D = depsJ();
    if (a.d.mordio) D.letrero(j, m, ['Se atraganta', 'She chokes'], '#e0f0a0');
    else { D.letrero(j, m, ['¡Muerde el aire!', 'She bites the air!'], '#ffe080'); a.d.aire = true; } // (más tiempo de rodillas: lo pone pasoMadre, el motor pisa `vul` después de esto)
    D.sonar(j, 'jefe_atraganta', m.x, m.y, 0.7);
  },
  fuga: (j, m, e, a, h) => {
    // caminar en contra del tirón, derecho lejos de ella (y de costado si hay muro)
    const d = dist(h.x, h.y, m.x, m.y); if (d > 9) return null;
    const an = d > 0.05 ? Math.atan2(h.y - m.y, h.x - m.x) : R() * TAU;
    for (const da of [0, 0.5, -0.5, 1, -1, 1.5, -1.5]) { const x = m.x + Math.cos(an + da) * (d + 4), y = m.y + Math.sin(an + da) * (d + 4); if (pasable(j.zona, x, y) && lineaLibre(j.zona, h.x, h.y, x, y)) return [x, y]; }
    return [m.x + Math.cos(an) * (d + 4), m.y + Math.sin(an) * (d + 4)];
  },
};

// ------------------------------------------------------------------ las fases
const FASES_MADRE: FaseDef[] = [
  { nombre: ['Otro hijo', 'Another child'], entra: 1, dur: 0, banner: ['Otro hijo', 'Another child'] },
  { nombre: ['El tambor sube del barro', 'The drum rises from the mud'], entra: 0.66, dur: 2.2, banner: ['El tambor sube del barro', 'The drum rises from the mud'], sonido: 'jefe_fase_madre', luz: 0.7,
    alEntrar: (j, m) => { depsJ().particulas(j, m.x, m.y, 22, 'brasa', '#5a3a1a', 1.6, 10); } },
  { nombre: ['Mamá tiene hambre', 'Mother is hungry'], entra: 0.33, dur: 2.4, banner: ['Mamá tiene hambre', 'Mother is hungry'], sonido: 'jefe_fase_madre', luz: 0.5,
    alEntrar: (j, m, e) => {
      m.vel *= 1.12; e.d.soloCd = 2.5; e.d.soloPar = 0;
      // los huevos que quedaban revientan de una vez (ya no pone más: ahora toca el tambor de la sala)
      for (const hv of huevosDe(e)) if (hv.roto === undefined && hv.nacio === undefined) hv.t = hv.dur;
      depsJ().particulas(j, e.pozo[0], e.pozo[1], 26, 'brasa', '#a01a14', 1.8, 14);
    } },
];
/** El tambor de la sala toca solo (fase 3): un golpe cada 7 s en los anillos pares o impares alrededor del medio, con 1,6 s de aviso. No mientras canta. */
const SOLO_AVISO = 1.6;
function pasoSolo(j: Juego, m: Monstruo, e: Estado, dt: number) {
  const s = e.d.solo as { t: number; an: number[] } | undefined;
  if (s) {
    s.t += dt;
    if (s.t >= SOLO_AVISO && !(s as any).hecho) {
      (s as any).hecho = true; const [cx, cy] = e.pozo;
      pegaAnillos(j, m, 'solo', cx, cy, s.an, SOLO_ANILLOS, KM.solo); golpeVisto(j, cx, cy, s.an, 1.2); (e.log ??= []).push('solo');
    }
    if (s.t > SOLO_AVISO + 0.7) e.d.solo = undefined;
    return;
  }
  if (e.fase < 2 || e.trans || (e.at && e.at.def.id === 'nana')) return;
  e.d.soloCd = (e.d.soloCd ?? 3) - dt; if (e.d.soloCd > 0) return;
  // solo si el héroe está al alcance del tambor (si no, no tiene sentido)
  if (dist(j.heroe.x, j.heroe.y, e.pozo[0], e.pozo[1]) > SOLO_ANILLOS * ANILLO + 1) { e.d.soloCd = 1; return; }
  e.d.soloCd = 7; e.d.soloPar = 1 - (e.d.soloPar ?? 0);
  e.d.solo = { t: 0, an: e.d.soloPar ? [0, 2] : [1, 3] };
  depsJ().sonar(j, 'jefe_tambor_aviso', e.pozo[0], e.pozo[1], 0.7);
}
function pasoMadre(j: Juego, m: Monstruo, e: Estado, dt: number) {
  // la nana que muerde el aire la deja 3 s de rodillas (la que muerde, 2,2)
  const a = e.at; if (a && a.def.id === 'nana' && a.fase === 'recupera' && a.d.aire && !a.d.vulAire) { a.d.vulAire = true; a.recupera = Math.max(a.recupera, 3.0); e.vul = 3.0; e.vulK = 1.5; }
  pasoHuevos(j, m, e, dt);
  pasoSolo(j, m, e, dt);
  if (!(e.at && e.at.def.id === 'nana' && e.at.fase === 'aviso')) (j as any).kitTiron = undefined;
}
/** A dónde va el que esquiva cuando no hay nada que esquivar: a pisar el huevo más cercano (si está a mano), y fuera del tambor de la sala. */
function metaMadre(j: Juego, m: Monstruo, e: Estado, h: Ent): [number, number] | null {
  const s = e.d.solo as { t: number; an: number[] } | undefined;
  if (s && s.t < SOLO_AVISO) {
    const i = anilloDe(h.x, h.y, e.pozo[0], e.pozo[1], SOLO_ANILLOS);
    if (i >= 0 && s.an.includes(i)) { const d = dist(h.x, h.y, e.pozo[0], e.pozo[1]), an = d > 0.05 ? Math.atan2(h.y - e.pozo[1], h.x - e.pozo[0]) : R() * TAU, meta = (i + (d % ANILLO < ANILLO / 2 ? -0.5 : 1.5)) * ANILLO; return [e.pozo[0] + Math.cos(an) * Math.max(0.6, meta), e.pozo[1] + Math.sin(an) * Math.max(0.6, meta)]; }
  }
  let b: Huevo | null = null;
  for (const hv of huevosDe(e)) if (hv.roto === undefined && hv.nacio === undefined && dist(hv.x, hv.y, h.x, h.y) < 7 && (!b || dist(hv.x, hv.y, h.x, h.y) < dist(b.x, b.y, h.x, h.y))) b = hv;
  return b ? [b.x, b.y] : null;
}

KITS.madre_cienaga = { // (jefes flojo, 18 dic) el aguante: como el manto de brasa de la Abadesa, si recibe más de `TOPE_JEFE` de su vida en un segundo se cubre
  // 1,5 s y lo que pasa de ahí cuenta a la mitad (se ve y se dice). Sin esto la clase más rápida lo derretía en un tercio de lo que
  // tardaban las lentas. `__topeJefesViejo` lo apaga.
  get tope() { return (globalThis as any).__topeJefesViejo ? undefined : TOPE_JEFE.madre; },
  manto: { nombre: ['¡La carne se cierra!', 'The flesh closes!'], col: ['#e0f0a0', '#8aa040', '#4a3a1c'], aro: ['#a0c050', '#e0f0a0'], luz: [170, 190, 90], part: '#8aa040' },
  id: 'madre_cienaga', bandera: '__madreVieja', pozo: 'tambor', vidaK: 1.6, escolta: false, hueco: 1.2, fases: FASES_MADRE, ataques: [TAMBOR, PUESTA, ESCUPE, NANA], paso: pasoMadre, meta: metaMadre };
export { SOLO_ANILLOS, SOLO_AVISO, ENTRE_GOLPES, GOLPES };
