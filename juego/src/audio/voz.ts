// La voz del héroe (30 nov 2026): frases cortas grabadas con FishAudio, una voz por clase y por idioma, que salen cuando
// pasa algo (sin maná, la bolsa llena, subir de nivel, un jefe, un legendario...). Los archivos y su índice viven en
// public/assets/voz (los arma juego/hornear/voz_generar.py desde juego/hornear/voz/lineas.json).
//
// - Nunca dos frases encimadas: la que suena manda, salvo que llegue una de más prioridad (jefe, legendario), que la corta
//   con un fundido corto.
// - Cada momento tiene su espera mínima (sin maná, como en Diablo 2, una vez cada varios segundos aunque se haga clic en
//   cada cuadro), y entre una frase y otra de poca prioridad queda un respiro.
// - Las variantes se barajan: no sale la misma dos veces seguidas.
// - Los archivos de la clase y el idioma del héroe se bajan al entrar al juego (unos 300 KB); los demás nunca.
// - Pasa por la cadena del juego (Sonido.vozSalida: el maestro y el limitador) con su volumen propio (Opciones, Voz).
// - Nada se guarda en la partida. `__vozVieja` la apaga entera.
import { paso as redLibre, SIN_APURO } from '../nucleo/red';
import { Sonido } from './sonido';
import type { Juego } from '../juego/mundo';
import { momentoDeAviso } from './aviso_voz';

export type Momento = 'sin_mana' | 'sin_furia' | 'no_cargar' | 'bolsa_llena' | 'no_usar' | 'nivel' | 'zona_nueva' | 'jefe_visto'
  | 'jefe_muerto' | 'legendario' | 'vida_baja' | 'cadaver' | 'poder_nuevo' | 'relicario';

/** Quién gana si dos quieren sonar: la de más número corta a la de menos; a igual o menos, la nueva se descarta. */
const PRIORIDAD: Record<Momento, number> = {
  jefe_muerto: 6, legendario: 5, jefe_visto: 5, vida_baja: 4, nivel: 3, cadaver: 3, relicario: 3, poder_nuevo: 2, zona_nueva: 2,
  no_usar: 1, bolsa_llena: 1, no_cargar: 1, sin_mana: 1, sin_furia: 1,
};
/** Segundos mínimos entre dos frases del mismo momento. */
const ESPERA: Record<Momento, number> = {
  sin_mana: 10, sin_furia: 10, no_cargar: 8, bolsa_llena: 9, no_usar: 7, nivel: 2, zona_nueva: 25, jefe_visto: 40, jefe_muerto: 2,
  legendario: 5, vida_baja: 30, cadaver: 2, poder_nuevo: 3, relicario: 3,
};
/** Cuánto espera desde que pasa hasta que lo dice (para no pisar el sonido del momento: el rugido, la campana del nivel). */
const RETRASO: Partial<Record<Momento, number>> = { nivel: 0.7, zona_nueva: 1.6, jefe_visto: 1.1, jefe_muerto: 0.9, legendario: 0.8, cadaver: 0.9, relicario: 1.0, poder_nuevo: 0.25 };
/** Hasta cuándo vale un pedido que no pudo sonar (el archivo bajando, otra frase sonando). */
const CADUCA = 3.5;
/** Respiro después de una frase antes de otra de prioridad 2 o menos. */
const RESPIRO = 1.4;

/**
 * (30 nov 2026) Cuánto suena la voz contra la mezcla, medido en una pelea de verdad con la cadena del juego (t2101): ver
 * GANANCIA en CLAUDE.md, «Voz del héroe». `__vozMezclaVieja` vuelve a lo de antes (1,1 x el volumen, sin bajar el resto).
 */
const GANANCIA = 1.45;
const gananciaVoz = () => (globalThis as any).__vozMezclaVieja ? Math.min(1.2, vozOpciones.vol * 1.1) : Math.min(GANANCIA * 1.1, vozOpciones.vol * GANANCIA);
/** Lo fija Opciones (ui/menus.ts): 0 es sin voz. */
export const vozOpciones = { vol: 0.8 };

interface Linea { a: string; t: string }
type Indice = { v: number; clases: Record<string, Record<string, Partial<Record<Momento, Linea[]>>>> };
let indice: Indice | null = null, pidiendoIndice = false;
const BASE = (typeof __PRUEBA__ !== 'undefined' && __PRUEBA__ ? '../' : './') + 'assets/voz/';
const crudos = new Map<string, ArrayBuffer | 'bajando' | null>();
const buffers = new Map<string, AudioBuffer | 'decodificando' | null>();
const ultimo: Partial<Record<Momento, number>> = {}, ultimaVariante: Partial<Record<string, number>> = {};
let actual: { src: AudioBufferSourceNode; g: GainNode; fin: number; prio: number; m: Momento } | null = null;
let finUltima = 0;
let pendiente: { m: Momento; en: number; hasta: number } | null = null;
/** Lo que sonó (para las pruebas: t1800). */
const sonadas: { m: Momento; a: string; t: string; ms: number }[] = [];

const ahora = () => performance.now() / 1000;
const apagada = () => !!(globalThis as any).__vozVieja || vozOpciones.vol <= 0.001;

function pedirIndice() {
  if (indice || pidiendoIndice) return;
  pidiendoIndice = true;
  fetch(BASE + 'indice.json').then((r) => (r.ok ? r.json() : null)).then((d) => { indice = d; }).catch(() => { /* sin voz */ }).finally(() => { pidiendoIndice = false; });
}
// (30 nov 2026) Con el otro cuerpo elegido al crearse (aspecto.genero), la clase habla con su segunda voz: <clase>_h o <clase>_m.
const CLASE_MUJER = new Set(['arcanista', 'cazadora', 'alquimista']);
function vozDe(d: { clase: string; aspecto?: { genero?: 'h' | 'm' } }): string {
  const g = d.aspecto?.genero; if (!g || (globalThis as any).__vozUnGenero) return d.clase;
  const base: 'h' | 'm' = CLASE_MUJER.has(d.clase) ? 'm' : 'h';
  return g !== base && indice?.clases[d.clase + '_' + g] ? d.clase + '_' + g : d.clase;
}
function lineas(clase: string, idi: 0 | 1, m: Momento): Linea[] { return indice?.clases[clase]?.[idi ? 'en' : 'es']?.[m] ?? []; }

/** Baja (sin decodificar) los archivos de una clase en un idioma: son pocos y chicos, así la frase sale en el momento. */
function precargar(clase: string, idi: 0 | 1) {
  const c = indice?.clases[clase]?.[idi ? 'en' : 'es']; if (!c) return;
  for (const ls of Object.values(c)) for (const l of ls ?? []) bajar(l.a);
}
function bajar(a: string) {
  if (crudos.has(a)) return;
  crudos.set(a, 'bajando');
  redLibre().then(() => fetch(BASE + a, SIN_APURO)).then((r: Response) => (r.ok ? r.arrayBuffer() : null)).then((b: ArrayBuffer | null) => { crudos.set(a, b); }).catch(() => crudos.set(a, null));
}
/** El buffer listo para sonar, o null (y lo pide) si todavía no. */
function buffer(ac: AudioContext, a: string): AudioBuffer | null {
  const b = buffers.get(a); if (b && b !== 'decodificando') return b;
  if (b === 'decodificando' || b === null) return null;
  const crudo = crudos.get(a);
  if (crudo === undefined) { bajar(a); return null; }
  if (!crudo || crudo === 'bajando') return null;
  buffers.set(a, 'decodificando');
  ac.decodeAudioData(crudo.slice(0)).then((buf) => buffers.set(a, buf)).catch(() => buffers.set(a, null));
  return null;
}

function cortar(seg = 0.12) {
  if (!actual) return;
  const { src, g } = actual; actual = null;
  try { const t = g.context.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + seg); src.stop(t + seg + 0.02); } catch { /* nada */ }
}

/** Intenta sonar el momento ya. true si sonó (o si no hay nada que decir y se descarta). */
function intentar(j: Juego, m: Momento): boolean {
  const ls = lineas(vozDe(j.heroe.d), j.idi, m); if (!ls.length) return true;
  const s = Sonido.vozSalida(); if (!s) return false;
  // la variante: al azar, sin repetir la última del mismo momento
  const k = vozDe(j.heroe.d) + (j.idi ? 'en' : 'es') + m;
  let i = Math.floor(Math.random() * ls.length);
  if (ls.length > 1 && i === ultimaVariante[k]) i = (i + 1 + Math.floor(Math.random() * (ls.length - 1))) % ls.length;
  const l = ls[i], buf = buffer(s.ac, l.a);
  if (!buf) { for (const o of ls) buffer(s.ac, o.a); return false; }
  const t = s.ac.currentTime + 0.01;
  if (actual) cortar();
  const g = s.ac.createGain(); g.gain.value = gananciaVoz(); g.connect(s.bus);
  const src = s.ac.createBufferSource(); src.buffer = buf; src.connect(g); src.start(t);
  if (!(globalThis as any).__vozMezclaVieja) Sonido.agacharPorVoz(buf.duration);
  const fin = ahora() + buf.duration + 0.01;
  actual = { src, g, fin, prio: PRIORIDAD[m], m }; (globalThis as any).__heroeHablo = fin; /* (Thor ladea la cabeza: thor_vivo.ts) */
  src.onended = () => { if (actual?.src === src) actual = null; try { g.disconnect(); } catch { /* nada */ } };
  finUltima = fin; ultimo[m] = ahora(); ultimaVariante[k] = i;
  sonadas.push({ m, a: l.a, t: l.t, ms: Math.round(performance.now()) }); if (sonadas.length > 200) sonadas.shift();
  return true;
}

/** (acto 1 en 3D, la pantalla de elegir héroe) Una frase suelta, sin partida de por medio: primero se pide que baje y después se dice. */
type DeQuien = Parameters<typeof vozDe>[0];
export function ensayarVoz(d: DeQuien, idi: 0 | 1, m: Momento, i: number, v = 0) { if (apagada() || v > 40) return; pedirIndice(); if (!indice) { setTimeout(() => ensayarVoz(d, idi, m, i, v + 1), 250); return; } const l = lineas(vozDe(d), idi, m)[i]; if (l) bajar(l.a); }
export function decirUna(d: DeQuien, idi: 0 | 1, m: Momento, i: number, v = 0) { if (apagada()) return; const l = lineas(vozDe(d), idi, m)[i], s = l ? Sonido.vozSalida() : null; if (!l || !s) return; const b = buffer(s.ac, l.a); if (!b) { if (v < 12) setTimeout(() => decirUna(d, idi, m, i, v + 1), 80); return; } if (actual) cortar(); const g = s.ac.createGain(); g.gain.value = gananciaVoz(); g.connect(s.bus); const src = s.ac.createBufferSource(); src.buffer = b; src.connect(g); src.start(); actual = { src, g, fin: ahora() + b.duration, prio: 5, m }; src.onended = () => { if (actual?.src === src) actual = null; try { g.disconnect(); } catch { /* nada */ } }; sonadas.push({ m, a: l.a, t: l.t, ms: Math.round(performance.now()) }); }

/** Pide un momento: entra si no lo frena su espera y si gana a lo que suena o espera. */
export function decir(j: Juego, m: Momento, retraso = RETRASO[m] ?? 0) {
  if (apagada() || !j?.heroe) return;
  pedirIndice();
  const t = ahora();
  if (t - (ultimo[m] ?? -999) < ESPERA[m]) return;
  const p = PRIORIDAD[m];
  if (pendiente && PRIORIDAD[pendiente.m] >= p && pendiente.hasta > t) return;
  // lo de poca prioridad (los avisos) vale solo en el momento: si otra frase lo tapa, se pierde (como en Diablo 2)
  pendiente = { m, en: t + retraso, hasta: t + retraso + (p <= 1 ? 0.8 : CADUCA) };
}

function despachar(j: Juego) {
  const p = pendiente; if (!p) return;
  const t = ahora();
  if (t > p.hasta) { pendiente = null; return; }
  if (t < p.en) return;
  const pr = PRIORIDAD[p.m];
  if (actual && t < actual.fin) { if (pr <= actual.prio) return; }
  else if (pr <= 2 && t < finUltima + RESPIRO) return;
  if (t - (ultimo[p.m] ?? -999) < ESPERA[p.m]) { pendiente = null; return; }
  if (intentar(j, p.m)) pendiente = null;
}

// ---------------------------------------------------------------- lo que pasa en el mundo
// Lo que ya avisa el juego con un mensaje se reconoce por la etiqueta que lleva el arreglo [es, en] (`avisoVoz` en
// audio/aviso_voz.ts, la ponen los sitios que lo dicen): no depende del texto ni del idioma. `__vozPorTexto` vuelve a
// reconocerlos por su texto en español (lo de antes).
const MENSAJES: [RegExp, Momento][] = [
  [/^(No tengo suficiente maná|Sin maná)/, 'sin_mana'],
  [/^Necesito más furia/, 'sin_furia'],
  [/^No me quedan frascos/, 'sin_mana'],
  [/^No tengo lugar/, 'bolsa_llena'],
  [/^Cinturón lleno/, 'no_cargar'],
  [/^No cumplo los requisitos/, 'no_usar'],
];
export function vozMensaje(j: Juego, txt: [string, string]) {
  try {
    if (apagada() || !txt) return;
    if ((globalThis as any).__vozPorTexto) { for (const [re, m] of MENSAJES) if (re.test(txt[0])) { decir(j, m); return; } return; }
    const m = momentoDeAviso(txt); if (m) decir(j, m);
  } catch { /* la voz nunca frena el juego */ }
}

interface Seguimiento { zona: unknown; conocidas: Set<string>; nivel: number; habs: number; cad: number; fund: number; jefe: any; jefesVistos: WeakSet<object>; baja: boolean; suelo: WeakSet<object>; clase: string; idi: number; listo?: boolean }
const seg = new WeakMap<Juego, Seguimiento>();
const RAREZA_VOZ = new Set(['unico', 'legendario', 'conjunto']);
const habsAprendidas = (d: any) => Object.values(d.habs ?? {}).filter((n: any) => n > 0).length;

/**
 * Cada cuadro (main.ts, con la lógica): mira qué cambió desde el cuadro anterior (la zona, el nivel, un poder nuevo, el
 * cuerpo recuperado, lo fundido, el jefe, lo que cayó al piso, la vida) y despacha lo pendiente.
 */
export function pasoVoz(j: Juego) { try { paso(j); } catch { /* la voz nunca frena el juego */ } }
function paso(j: Juego) {
  const h = j?.heroe; if (!h) return;
  const d: any = h.d;
  let s = seg.get(j);
  if (!s) {
    // las zonas que el héroe ya pisó en otras sesiones: el mapa descubierto guarda una clave por zona ('id~m6', 'id~o~m6')
    const conocidas = new Set<string>(Object.keys(d.mapas ?? {}).map((k) => k.split('~')[0]));
    s = { zona: j.zona, conocidas, nivel: d.nivel, habs: habsAprendidas(d), cad: d.cadaveres?.length ?? 0, fund: (globalThis as any).__fundidos ?? 0, jefe: null, jefesVistos: new WeakSet(), baja: false, suelo: new WeakSet(), clase: '', idi: -1 };
    if (j.zona) s.conocidas.add((j.zona as any).id);
    for (const x of j.suelo) s.suelo.add(x);
    seg.set(j, s);
  }
  if (apagada()) { s.nivel = d.nivel; s.habs = habsAprendidas(d); s.cad = d.cadaveres?.length ?? 0; s.fund = (globalThis as any).__fundidos ?? 0; s.zona = j.zona; for (const x of j.suelo) s.suelo.add(x); if (actual) cortar(); pendiente = null; return; }
  pedirIndice();
  if (indice && (s.clase !== vozDe(d) || s.idi !== j.idi)) { s.clase = vozDe(d); s.idi = j.idi; s.listo = false; precargar(vozDe(d), j.idi); }
  // con el audio andando se decodifica de a poco lo que ya bajó de la clase (así la primera frase no espera)
  if (indice && !s.listo) { const sv = Sonido.vozSalida(); if (sv) { let falta = false; for (const ls of Object.values(indice.clases[vozDe(d)]?.[j.idi ? 'en' : 'es'] ?? {})) for (const l of ls ?? []) { const b = buffers.get(l.a); if (b === undefined) { buffer(sv.ac, l.a); falta = true; } else if (b === 'decodificando') falta = true; } s.listo = !falta; } }
  // la zona: la primera vez que se pisa (los pueblos no)
  if (j.zona !== s.zona) {
    s.zona = j.zona; const z: any = j.zona;
    for (const x of j.suelo) s.suelo.add(x);
    if (z && !s.conocidas.has(z.id)) { s.conocidas.add(z.id); if (z.tipo !== 'pueblo') decir(j, 'zona_nueva'); }
    s.jefe = null;
  }
  if (d.nivel > s.nivel) decir(j, 'nivel');
  s.nivel = d.nivel;
  const hn = habsAprendidas(d); if (hn > s.habs) decir(j, 'poder_nuevo'); s.habs = hn;
  const cad = d.cadaveres?.length ?? 0; if (cad < s.cad && !h.muerto) decir(j, 'cadaver'); s.cad = cad;
  const fu = (globalThis as any).__fundidos ?? 0; if (fu > s.fund) decir(j, 'relicario'); s.fund = fu;
  // el jefe (el de la zona o el de acto): al despertar y al caer
  const jf: any = j.jefe;
  if (jf && !jf.muerto && jf !== s.jefe) { s.jefe = jf; if (!s.jefesVistos.has(jf)) { s.jefesVistos.add(jf); decir(j, 'jefe_visto'); } }
  if (s.jefe && s.jefe.muerto) { s.jefe = null; decir(j, 'jefe_muerto'); }
  // lo que cae: único, legendario o de conjunto (lo que el jugador botó no cuenta)
  for (const x of j.suelo) if (!s.suelo.has(x)) { s.suelo.add(x); if (x.o && RAREZA_VOZ.has(x.o.rareza) && !x.botado) decir(j, 'legendario'); }
  // la vida: bajo un cuarto lo dice una vez, y vuelve a poder decirlo pasando de 45 %
  const k = h.vida / Math.max(1, h.vidaMax);
  if (!s.baja && k < 0.25 && !h.muerto && k > 0) { s.baja = true; decir(j, 'vida_baja'); }
  else if (k > 0.45) s.baja = false;
  if (actual && ahora() > actual.fin + 0.2) actual = null;
  despachar(j);
}

if (typeof window !== 'undefined') (window as any).__voz = {
  decir: (m: Momento) => { const j = (window as any).__juego?.(); if (j) decir(j, m, 0); },
  sonadas, opciones: vozOpciones,
  estado: () => ({ indice: !!indice, actual: actual ? { m: actual.m, fin: actual.fin } : null, pendiente, bajados: [...crudos.values()].filter((b) => b && b !== 'bajando').length, decodificados: [...buffers.values()].filter((b) => b && b !== 'decodificando').length }),
  olvidar: () => { for (const k of Object.keys(ultimo)) delete (ultimo as any)[k]; finUltima = 0; },
  mezcla: (on: boolean) => Sonido._medirMezcla(on), agachadas: () => Sonido._agachadas(),
};
