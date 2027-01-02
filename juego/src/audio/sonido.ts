/*
 * Sonido procedural (solo WebAudio, sin archivos, sin dependencias).
 *
 * - Bus maestro: compresor suave -> limitador -> destino.
 * - Reverb oscura con respuesta al impulso generada.
 * - Musica generativa con semilla (planificador con anticipacion via setInterval).
 * - Capa de combate, lechos de ambiente, susurros y latido.
 * - Efectos sintetizados con limite de voces y anti-repeticion.
 *
 * Todo falla en silencio si no hay AudioContext.
 */

import { arrancarBanco, tomar, gananciaDe, enBanco, casiLista, hayBucle, precalentar } from './banco';
import { abrirOrquesta, orquestaViva, listaOrquesta, pedirOrquesta, nota as notaOrq, golpe as golpeOrq, type ComoToca } from './orquesta';
import { crearObra, crearSuelta, listaObra, pasoObra, calmaObra, finObra, soltarObra, pasoGuerra, pasoGuerraDe, pedidoGuerra, hayObra, actoDe, cadencia, PIDE_CADENCIA, type Obra } from './partitura';
import { conectarMezcla, tocarToma, agachar, lugar, preparaLugar, fondo, fondoFuera, hacerSitio, anotarVoz, importancia, limpiarBucles, type Fondo } from './mezcla';

export type Musica =
  | 'menu' | 'intro'
  | 'campamento1' | 'campamento2' | 'campamento3' | 'campamento4' | 'campamento5' | 'campamento6' | 'campamento7'
  | 'acto1' | 'acto2' | 'acto3' | 'acto4' | 'acto5' | 'acto6' | 'acto7'
  | 'mazmorra' | 'mazmorra2' | 'mazmorra3' | 'mazmorra4' | 'mazmorra5' | 'mazmorra6' | 'mazmorra7' | 'jefe' | null;

type IdAmbiente = 'lluvia' | 'viento' | 'fuego' | 'cueva' | 'selva' | 'infierno' | 'nada';
interface OpcionesEfecto { pan?: number; vol?: number; tono?: number; dist?: number }

// ============================================================================
// Estado del motor
// ============================================================================

let ac!: AudioContext;
let listo = false;
let fallido = false;
let maestro!: GainNode;
let busMusica!: GainNode;
let busEfectos!: GainNode;
/** Efectos de horror (gore, sustos, susurros, latido y dron): con volumen propio en Opciones. */
let busHorror!: GainNode;
let busAmbiente!: GainNode;
let revEntrada!: GainNode;
/** La reverberación de la música (una sala de concierto): la de los efectos cambia con el lugar (audio/mezcla.ts). */
let revMusica!: GainNode;
/** Lo mismo pero después del volumen de la música (antes, con la música en cero, su eco seguía sonando). */
let ecoMusica!: GainNode;
/** La voz del héroe (audio/voz.ts), con su volumen propio. */
let busVoz: GainNode | null = null;
let analizador: AnalyserNode | null = null, ultimaCarga: { combate: number; nivel: number } | null = null;
const UMBRAL_AGACHAR = -28;
let medidor: { id: number; aT: AnalyserNode; aV: AnalyserNode; datos: { t: number; voz: number; todo: number }[] } | null = null, agachadas = 0;
let ruidos: AudioBuffer[] = [];
let reloj: ReturnType<typeof setInterval> | null = null;

const vols = { general: 0.8, musica: 0.6, efectos: 0.8, horror: 0.8 };

const BLANCO = 0;
const ROSA = 1;
const MARRON = 2;

// ============================================================================
// Utilidades
// ============================================================================

const al = (a: number, b: number): number => a + Math.random() * (b - a);
const elegir = <T>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)] as T;
const lim = (x: number, a: number, b: number): number => (x < a ? a : x > b ? b : x);
const mtof = (m: number): number => 440 * Math.pow(2, (m - 69) / 12);
const EPS = 0.0001;

function mulberry32(semilla: number): () => number {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function ahoraMs(): number {
  try { return performance.now(); } catch { return Date.now(); }
}

// ---------- nodos ----------

function gan(v: number, dest?: AudioNode | null): GainNode {
  const g = ac.createGain();
  g.gain.value = v;
  if (dest) g.connect(dest);
  return g;
}

function filt(tipo: BiquadFilterType, f: number, q: number, dest?: AudioNode | null): BiquadFilterNode {
  const b = ac.createBiquadFilter();
  b.type = tipo;
  b.frequency.value = f;
  b.Q.value = q;
  if (dest) b.connect(dest);
  return b;
}

function osc(tipo: OscillatorType, f: number, t: number, fin: number, dest: AudioNode | null, det = 0): OscillatorNode {
  const o = ac.createOscillator();
  o.type = tipo;
  o.frequency.setValueAtTime(Math.min(f, 20000), t); /* (por encima no se oye, y pasada la mitad del muestreo el navegador se queja) */
  if (det) o.detune.value = det;
  if (dest) o.connect(dest);
  o.start(t);
  o.stop(fin);
  return o;
}

function ruido(t: number, fin: number, dest: AudioNode, tipo = BLANCO): AudioBufferSourceNode {
  const s = ac.createBufferSource();
  const buf = ruidos[tipo] as AudioBuffer;
  s.buffer = buf;
  s.loop = true;
  s.connect(dest);
  s.start(t, Math.random() * (buf.duration - 0.1));
  s.stop(fin);
  return s;
}

/** Envolvente percusiva exponencial. */
function env(p: AudioParam, t: number, ataque: number, pico: number, caida: number): void {
  const pk = Math.max(pico, 0.0002);
  p.setValueAtTime(EPS, t);
  p.exponentialRampToValueAtTime(pk, t + Math.max(ataque, 0.001));
  p.exponentialRampToValueAtTime(EPS, t + ataque + Math.max(caida, 0.005));
}

/** Envolvente sostenida: ataque lineal, mantiene, cae exponencial. */
function envSost(p: AudioParam, t: number, ataque: number, v: number, dur: number, rel: number): void {
  const vv = Math.max(v, 0.0002);
  p.setValueAtTime(0, t);
  p.linearRampToValueAtTime(vv, t + ataque);
  p.setValueAtTime(vv, t + Math.max(dur, ataque + 0.001));
  p.exponentialRampToValueAtTime(EPS, t + Math.max(dur, ataque + 0.001) + rel);
}

const curvas = new Map<number, Float32Array<ArrayBuffer>>();
function curva(k: number): Float32Array<ArrayBuffer> {
  let c = curvas.get(k);
  if (!c) {
    const n = 1024;
    c = new Float32Array(n);
    const th = Math.tanh(k);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / (n - 1) - 1;
      c[i] = Math.tanh(k * x) / th;
    }
    curvas.set(k, c);
  }
  return c;
}

function dist(k: number, dest: AudioNode): WaveShaperNode {
  const w = ac.createWaveShaper();
  w.curve = curva(k);
  w.oversample = 'none';
  w.connect(dest);
  return w;
}

function lfo(f: number, prof: number, param: AudioParam, t: number, fin: number, tipo: OscillatorType = 'sine'): OscillatorNode {
  const g = gan(prof);
  g.connect(param);
  return osc(tipo, f, t, fin, g);
}

// ---------- formantes ----------

const VOCALES: Record<string, readonly [number, number, number]> = {
  a: [800, 1150, 2900],
  e: [450, 1900, 2600],
  i: [300, 2300, 3000],
  o: [450, 800, 2830],
  u: [325, 700, 2530],
};

/** Banco de 3 pasabandas en paralelo; devuelve la entrada y los filtros. */
function formantes(vocal: string, dest: AudioNode, escala = 1): { entrada: GainNode; filtros: BiquadFilterNode[] } {
  const v = VOCALES[vocal] ?? VOCALES.a as readonly [number, number, number];
  const entrada = gan(1);
  const ganancias = [1, 0.55, 0.28];
  const qs = [7, 10, 14];
  const filtros: BiquadFilterNode[] = [];
  for (let i = 0; i < 3; i++) {
    const g = gan(ganancias[i] as number, dest);
    const b = filt('bandpass', (v[i] as number) * escala, qs[i] as number, g);
    entrada.connect(b);
    filtros.push(b);
  }
  return { entrada, filtros };
}

// ---------- campana FM ----------

function campanaFM(dest: AudioNode, t: number, f: number, dur: number, v: number): void {
  const fin = t + dur + 0.1;
  const g = gan(0, dest);
  env(g.gain, t, 0.004, v, dur);
  const car = osc('sine', f, t, fin, g);
  const mod = ac.createOscillator();
  mod.frequency.value = f * 1.414;
  const mg = gan(0);
  mg.gain.setValueAtTime(f * 2.2, t);
  mg.gain.exponentialRampToValueAtTime(f * 0.05, t + dur * 0.6);
  mod.connect(mg);
  mg.connect(car.frequency);
  mod.start(t);
  mod.stop(fin);
  const g2 = gan(0, dest);
  env(g2.gain, t, 0.002, v * 0.35, dur * 0.35);
  osc('sine', f * 2.756, t, fin, g2);
  const g3 = gan(0, dest);
  env(g3.gain, t, 0.02, v * 0.25, dur * 1.1);
  osc('sine', f * 0.5, t, fin + dur * 0.1, g3);
}

// ============================================================================
// Inicializacion del grafo
// ============================================================================

function crearRuidos(): void {
  const sr = ac.sampleRate;
  const len = Math.floor(sr * 3);
  const bB = ac.createBuffer(1, len, sr);
  const bR = ac.createBuffer(1, len, sr);
  const bM = ac.createBuffer(1, len, sr);
  const dB = bB.getChannelData(0);
  const dR = bR.getChannelData(0);
  const dM = bM.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, ult = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    dB[i] = w;
    b0 = 0.99886 * b0 + w * 0.0555179;
    b1 = 0.99332 * b1 + w * 0.0750759;
    b2 = 0.969 * b2 + w * 0.153852;
    b3 = 0.8665 * b3 + w * 0.3104856;
    b4 = 0.55 * b4 + w * 0.5329522;
    b5 = -0.7616 * b5 - w * 0.016898;
    dR[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
    b6 = w * 0.115926;
    ult = (ult + 0.02 * w) / 1.02;
    dM[i] = ult * 3.5;
  }
  // fundido de los bordes para bucles sin click
  const fade = Math.floor(sr * 0.01);
  for (const d of [dB, dR, dM]) {
    for (let i = 0; i < fade; i++) {
      const k = i / fade;
      d[i] = (d[i] as number) * k;
      d[len - 1 - i] = (d[len - 1 - i] as number) * k;
    }
  }
  ruidos = [bB, bR, bM];
}

function crearImpulso(dur: number): AudioBuffer {
  const sr = ac.sampleRate;
  const len = Math.floor(sr * dur);
  const buf = ac.createBuffer(2, len, sr);
  const pre = Math.floor(sr * 0.025);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let y = 0;
    for (let i = 0; i < len; i++) {
      if (i < pre) { d[i] = 0; continue; }
      const x = (i - pre) / (len - pre);
      // cada vez mas oscuro: el pasabajos de un polo se cierra con el tiempo
      const a = 0.5 * (1 - x) * (1 - x) + 0.025;
      y += a * (Math.random() * 2 - 1 - y);
      d[i] = y * Math.pow(1 - x, 2.4);
    }
    // reflexiones tempranas
    for (let r = 0; r < 6; r++) {
      const idx = pre + Math.floor(sr * al(0.005, 0.08));
      if (idx < len) d[idx] = (d[idx] as number) + al(-0.5, 0.5) * (1 - r / 6);
    }
  }
  return buf;
}

function construirGrafo(): void {
  crearRuidos();
  const comp = ac.createDynamicsCompressor();
  comp.threshold.value = -20;
  comp.knee.value = 12;
  comp.ratio.value = 3;
  comp.attack.value = 0.01;
  comp.release.value = 0.3;
  const limitador = ac.createDynamicsCompressor();
  limitador.threshold.value = -4;
  limitador.knee.value = 0;
  limitador.ratio.value = 20;
  limitador.attack.value = 0.002;
  limitador.release.value = 0.15;
  comp.connect(limitador);
  limitador.connect(ac.destination);
  maestro = gan(vols.general, comp);

  const conv = ac.createConvolver();
  conv.buffer = crearImpulso(3.4);
  const duckM = gan(1, maestro), duckA = gan(1, maestro); // (lo que se agacha cuando pasa algo grande: mezcla.ts)
  const revSalida = gan(0.9, duckM);
  conv.connect(revSalida);
  const revHp = filt('highpass', 120, 0.7, conv);
  revMusica = gan(1, revHp); ecoMusica = gan(0, revMusica);
  const viejo = !!(globalThis as any).__sonidoViejo;
  revEntrada = viejo ? revMusica : gan(1);

  busMusica = gan(0, duckM);
  busEfectos = gan(0, maestro);
  busAmbiente = gan(0, duckA);
  if (!viejo) { const sal = gan(1), hp = filt('highpass', 130, 0.7, sal); revEntrada.connect(hp); conectarMezcla({ ac, maestro, ambiente: busAmbiente, reverb: sal, duckM, duckA }); void arrancarBanco(ac); void abrirOrquesta(ac); }
  busHorror = gan(0, maestro);
  aplicarVolumen();
  crearDronJefe();

  crearCombate();
  crearLatido();
}

function aplicarVolumen(): void {
  if (!listo) return;
  const t = ac.currentTime;
  maestro.gain.setTargetAtTime(vols.general, t, 0.05);
  busMusica.gain.setTargetAtTime(vols.musica * 0.75, t, 0.05); ecoMusica.gain.setTargetAtTime(vols.musica * 0.75, t, 0.05);
  busEfectos.gain.setTargetAtTime(vols.efectos, t, 0.05);
  busAmbiente.gain.setTargetAtTime(vols.efectos * 0.65, t, 0.05);
  busHorror.gain.setTargetAtTime(vols.horror, t, 0.05);
}

// ============================================================================
// Voces de efectos
// ============================================================================

const MAX_VOCES = 24;
let vocesFin: number[] = [];
const ultimoEfecto = new Map<string, number>();

const REVERB_EXTRA: Record<string, number> = {
  campanilla: 0.35, campana_muda: 0.5, tumba_abre: 0.3, sello_oria: 0.5, puerta_oria: 0.75, rueda_sol: 0.55, sol_abre: 0.6, puerta_sol: 0.4, sol_entra: 0.8,
  bo_esquila: 0.4, bo_tronco: 0.3, bo_derrumba: 0.45, bo_corta: 0.15, bo_soga: 0.2,
  ab_campana: 0.6, ab_organo: 0.65, ab_visperas: 0.6, ab_silbo: 0.25, ab_alambre: 0.35, campana: 0.55, trueno: 0.4, muerte_heroe: 0.5, santuario: 0.5, mision: 0.4, rugido_jefe: 0.35,
  portal: 0.35, nivel: 0.35, objeto_unico: 0.35, invocar: 0.3, sombra: 0.3, luz: 0.3, nova: 0.2,
  explosion: 0.2, susurro: 0.6, teletransporte: 0.3, chillido: 0.25, forma_lobo: 0.15, forma_oso: 0.25, forma_hombre: 0.2, festin: 0.15,
  agarre: 0.15, huesos_arman: 0.3, llamada: 0.4, aparecida_pasa: 0.4, arana_cae: 0.2, maldicion_cae: 0.45, maldicion_esquiva: 0.2, inmune_quiebra: 0.25, cadaver_recupera: 0.35, marca_apagada: 0.7, merc_contrata: 0.15, gargola_despierta: 0.3, sin_rostro_grito: 0.35, vengativo_ruge: 0.25, tp_aviso: 0.2, tp_llega: 0.2, jefe_canto: 0.45, jefe_fase: 0.5, jefe_nova: 0.4, jefe_incensario: 0.3, jefe_rosario_aviso: 0.3, jefe_hora: 0.45, jefe_fase_rey: 0.5, jefe_hora_cae: 0.4, jefe_nana: 0.4, jefe_fase_madre: 0.45, jefe_tambor: 0.3, jefe_fase_hjaldur: 0.5, jefe_quiebre: 0.4, jefe_fase_ozmaren: 0.5, jefe_fase_campana: 0.5, jefe_tanido: 0.5, jefe_ola: 0.3, jefe_fase_aun: 0.55, jefe_trago: 0.4, jefe_escalera_aviso: 0.3, jefe_sed: 0.45, jefe_sed_aviso: 0.35, jefe_martillo: 0.3, jefe_quiebre_aviso: 0.35, jefe_hachazo: 0.3,
};

function hayHueco(): boolean {
  const t = ac.currentTime;
  vocesFin = vocesFin.filter((f) => f > t);
  return vocesFin.length < MAX_VOCES;
}

/** Crea la cadena de una voz: entrada -> pasabajos (distancia) -> paneo -> bus + reverb. */
function crearVoz(vol: number, pan: number, d: number, extraRev: number, bus: AudioNode): GainNode {
  const entrada = gan(vol * (1 - 0.85 * d));
  const lp = filt('lowpass', 18000 - 15000 * d, 0.5);
  entrada.connect(lp);
  let salida: AudioNode = lp;
  try {
    const p = ac.createStereoPanner();
    p.pan.value = lim(pan, -1, 1);
    lp.connect(p);
    salida = p;
  } catch { /* sin paneo */ }
  salida.connect(bus);
  const envio = gan(0.18 + 0.5 * d + extraRev, revEntrada);
  salida.connect(envio);
  return entrada;
}

function liberar(nodo: AudioNode, segundos: number): void {
  setTimeout(() => { try { nodo.disconnect(); } catch { /* nada */ } }, (segundos + 0.5) * 1000);
}

// ============================================================================
// Efectos
// ============================================================================

type Fx = (o: AudioNode, t: number, p: number) => number;

function golpeMetalico(o: AudioNode, t: number, f: number, v: number, caida: number): void {
  const parciales = [1, 2.76, 5.4, 8.93, 13.3];
  const ganancias = [1, 0.6, 0.4, 0.25, 0.12];
  for (let i = 0; i < parciales.length; i++) {
    const g = gan(0, o);
    const c = caida / (1 + i * 0.6);
    env(g.gain, t, 0.001, v * (ganancias[i] as number) * 0.3, c);
    osc('sine', f * (parciales[i] as number) * al(0.995, 1.005), t, t + c + 0.05, g);
  }
  const gc = gan(0, o);
  env(gc.gain, t, 0.001, v * 0.5, 0.025);
  ruido(t, t + 0.05, filt('highpass', 4000, 0.7, gc));
}

function golpeSordo(o: AudioNode, t: number, f0: number, f1: number, v: number, caida: number): void {
  const g = gan(0, o);
  env(g.gain, t, 0.003, v, caida);
  const s = osc('sine', f0, t, t + caida + 0.05, g);
  s.frequency.exponentialRampToValueAtTime(f1, t + caida * 0.9);
}

function chasquido(o: AudioNode, t: number, f: number, q: number, v: number, caida: number): void {
  const g = gan(0, o);
  env(g.gain, t, 0.001, v, caida);
  ruido(t, t + caida + 0.03, filt('bandpass', f, q, g));
}

function silbido(o: AudioNode, t: number, f0: number, fm: number, f1: number, dur: number, q: number, v: number, tipo = BLANCO): void {
  const g = gan(0, o);
  g.gain.setValueAtTime(EPS, t);
  g.gain.exponentialRampToValueAtTime(v, t + dur * 0.4);
  g.gain.exponentialRampToValueAtTime(EPS, t + dur);
  const b = filt('bandpass', f0, q, g);
  b.frequency.setValueAtTime(f0, t);
  b.frequency.exponentialRampToValueAtTime(fm, t + dur * 0.45);
  b.frequency.exponentialRampToValueAtTime(f1, t + dur);
  ruido(t, t + dur + 0.02, b, tipo);
}

function crepitar(o: AudioNode, t: number, dur: number, n: number, v: number): void {
  for (let i = 0; i < n; i++) {
    chasquido(o, t + Math.random() * dur, al(1500, 5000), 3, v * al(0.3, 1), al(0.004, 0.02));
  }
}

/** Voz gutural: sierra(s) por un banco de formantes. */
function voz(o: AudioNode, t: number, dur: number, curvaF: [number, number][], vocal: string, v: number, opts: { dist?: number; am?: number; vib?: number; ruido?: number; esc?: number; ataque?: number } = {}): void {
  const fin = t + dur + 0.1;
  const g = gan(0, o);
  const at = opts.ataque ?? 0.03;
  g.gain.setValueAtTime(EPS, t);
  g.gain.exponentialRampToValueAtTime(v, t + at);
  g.gain.setValueAtTime(v, t + dur * 0.6);
  g.gain.exponentialRampToValueAtTime(EPS, t + dur);
  let dest: AudioNode = g;
  if (opts.am) {
    const amg = gan(0.6, g);
    lfo(opts.am, 0.4, amg.gain, t, fin);
    dest = amg;
  }
  const fb = formantes(vocal, dest, opts.esc ?? 1);
  let entrada: AudioNode = fb.entrada;
  if (opts.dist) entrada = dist(opts.dist, fb.entrada);
  const s1 = osc('sawtooth', curvaF[0]![1], t, fin, entrada);
  const s2 = osc('sawtooth', curvaF[0]![1], t, fin, entrada, 12);
  for (const s of [s1, s2]) {
    for (const [dt, f] of curvaF) s.frequency.linearRampToValueAtTime(f, t + dt);
    if (opts.vib) lfo(opts.vib, 6 + opts.vib * 0.5, s.frequency, t, fin);
  }
  if (opts.ruido) {
    const gn = gan(opts.ruido, fb.entrada);
    ruido(t, fin, gn, ROSA);
  }
}

// ---------- las formas del druida y el Festín de tumba (sexta pasada de poderes, rehechos en la séptima) ----------
//
// La séptima (pulido del 21 nov 2026, "los sonidos nuevos no los oyó nadie"): lo de antes eran tonos casi puros con un LFO
// parejo y se oían de sintetizador. Ahora cada uno se arma como suena la cosa de verdad: la fuente (pliegues con sus
// armónicos, la garganta, el hueso, el líquido) y el filtro que la vuelve voz (la boca que cambia de vocal, la garganta
// grande), con lo que tiembla y se rompe al azar y el lugar donde suena (el bosque). Se revisan sin oído: espectrograma y
// volumen con `t1120_sonidos.cjs` (WAV en /tmp/requiem-pruebas/sonidos).

/** Onda con los armónicos de unos pliegues que vibran (cae unos 9 dB por octava, el 2.º y el 3.º fuertes como en el aullido). */
const ondas = new WeakMap<BaseAudioContext, Map<string, PeriodicWave>>();
function ondaDe(nombre: string, arm: number[]): PeriodicWave {
  let m = ondas.get(ac); if (!m) { m = new Map(); ondas.set(ac, m); }
  let w = m.get(nombre);
  if (!w) { const re = new Float32Array(arm.length + 1), im = new Float32Array(arm.length + 1); arm.forEach((a, i) => { im[i + 1] = a; }); w = ac.createPeriodicWave(re, im); m.set(nombre, w); }
  return w;
}
/** Un oscilador con onda propia (sin `osc`, que pide un tipo). */
function oscOnda(w: PeriodicWave, f: number, t: number, fin: number, dest: AudioNode): OscillatorNode {
  const o = ac.createOscillator(); o.setPeriodicWave(w); o.frequency.setValueAtTime(f, t); o.connect(dest); o.start(t); o.stop(fin); return o;
}
/**
 * Un temblor que no se repite: ruido marrón muy filtrado (por debajo de `fc` Hz) que empuja un parámetro, con `prof` de
 * desvío típico. Para el vibrato irregular y la aspereza de una garganta: un LFO solo suena a máquina.
 */
function temblor(param: AudioParam, t: number, fin: number, fc: number, prof: number): GainNode {
  // (el marrón de `ruidos` tiene un desvío de ~0,1 a estas frecuencias: el pasabajos de dos polos lo deja en ~0,05)
  const g = gan(prof * 14); g.connect(param);
  ruido(t, fin, filt('lowpass', fc, 0.6, filt('lowpass', fc, 0.6, g)), MARRON);
  return g;
}
/** La reverberación del bosque: corta y oscura, con reflejos tempranos regados (los troncos) y la cola que muere en el agudo. */
const impBosque = new WeakMap<BaseAudioContext, AudioBuffer>();
function bosque(dest: AudioNode, seco: number, mojado: number): GainNode {
  let b = impBosque.get(ac);
  if (!b) {
    const sr = ac.sampleRate, len = Math.floor(sr * 2.4), pre = Math.floor(sr * 0.022);
    b = ac.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch); let y = 0;
      for (let i = pre; i < len; i++) { const x = (i - pre) / (len - pre), a = 0.35 * (1 - x) ** 3 + 0.02; y += a * (Math.random() * 2 - 1 - y); d[i] = y * Math.exp(-x * 5.2) * 0.8; }
      // los troncos: 40 reflejos tempranos de 8 a 140 ms, cada uno un golpecito apagado
      for (let r = 0; r < 40; r++) { const i0 = pre + Math.floor(sr * al(0.008, 0.14)), k = al(0.15, 0.6) * (1 - r / 50) * (Math.random() < 0.5 ? -1 : 1); for (let j = 0; j < 24 && i0 + j < len; j++) d[i0 + j] = (d[i0 + j] as number) + k * Math.exp(-j / 6); }
    }
    impBosque.set(ac, b);
  }
  const ent = gan(1); ent.connect(gan(seco, dest));
  const c = ac.createConvolver(); c.buffer = b; ent.connect(filt('lowpass', 5200, 0.7, filt('highpass', 180, 0.7, c))); c.connect(gan(mojado, dest));
  return ent;
}
/** Tres o cuatro formantes en paralelo cuyas frecuencias van de una vocal a otra siguiendo `tramos` ([s, vocal, escala]). */
function bocaQueCambia(dest: AudioNode, t: number, tramos: [number, string, number][], qs = [6, 9, 13], gs = [1, 0.6, 0.22]): GainNode {
  const ent = gan(1);
  for (let k = 0; k < 3; k++) {
    const b = filt('bandpass', ((VOCALES[tramos[0]![1]] ?? VOCALES.u!)[k] as number) * tramos[0]![2], qs[k] as number, gan(gs[k] as number, dest));
    for (const [dt, voc, esc] of tramos) b.frequency.linearRampToValueAtTime(((VOCALES[voc] ?? VOCALES.u!)[k] as number) * esc, t + dt);
    ent.connect(b);
  }
  return ent;
}

/**
 * Huesos que se rompen y se acomodan: ráfagas irregulares de chasquidos de ruido en banda corta (de 2 a 5 golpecitos a 4
 * a 18 ms, con huecos de 25 a 110 ms entre ráfaga y ráfaga), cada uno con el cuerpo del hueso que resuena un instante, y
 * dos o tres que revientan más fuerte y más grave (la articulación que salta). Debajo el tendón que se estira (ruido que
 * baja, áspero) y algo húmedo; al final el golpe sordo del pecho. `grave` corre todo hacia abajo (el oso).
 */
function huesosCambian(o: AudioNode, t: number, dur: number, n: number, v: number, grave = 1): void {
  let tt = t + al(0, 0.02), golpes = 0;
  const grandes = new Set([Math.floor(al(1, 3)), Math.floor(al(3, 6)), Math.random() < 0.6 ? Math.floor(al(6, 9)) : -1]);
  for (let r = 0; tt < t + dur && golpes < n * 2.4; r++) {
    const big = grandes.has(r), k = big ? 1 : Math.floor(al(2, 5.99));
    for (let i = 0; i < k; i++) {
      const f = (big ? al(900, 1700) : al(1500, 4800)) / grave, vv = v * (big ? al(0.75, 1) : al(0.22, 0.6)) * (1 - i * 0.12);
      // el chasquido: ruido en una banda corta que se apaga en 2 a 9 ms, con el filo de arriba de 1 ms
      const g = gan(0, o); env(g.gain, tt, 0.0006, vv, big ? al(0.01, 0.018) : al(0.003, 0.009));
      ruido(tt, tt + 0.03, filt('bandpass', f, al(5, 14), g));
      const gc = gan(0, o); env(gc.gain, tt, 0.0003, vv * 0.5, 0.0012); ruido(tt, tt + 0.006, filt('highpass', 5000 / Math.sqrt(grave), 0.7, gc));
      // el cuerpo del hueso: un tono que cae en 20 a 40 ms
      if (big || Math.random() < 0.45) { const gb = gan(0, o); env(gb.gain, tt, 0.001, vv * (big ? 0.55 : 0.25), big ? 0.045 : 0.022); const s = osc('triangle', al(320, 700) / grave, tt, tt + 0.07, filt('lowpass', 1400 / grave, 0.8, gb)); s.frequency.exponentialRampToValueAtTime(al(160, 260) / grave, tt + 0.04); }
      if (big) golpeSordo(o, tt + 0.002, 150 / grave, 60, vv * 0.5, 0.09);
      tt += al(0.004, 0.018); golpes++;
    }
    tt += big ? al(0.06, 0.12) : al(0.025, 0.11);
  }
  // el tendón que se estira: ruido rosa que baja con un temblor irregular (no un LFO parejo)
  const g = gan(0, o); envSost(g.gain, t, dur * 0.3, v * 0.22, dur * 0.45, dur * 0.35);
  const b = filt('bandpass', 700 / grave, 3.5, g); b.frequency.exponentialRampToValueAtTime(210 / grave, t + dur);
  const am = gan(0.5, b); temblor(am.gain, t, t + dur + 0.1, 45, 0.35); ruido(t, t + dur + 0.1, am, ROSA);
  for (let i = 0; i < 2; i++) golpeHumedo(o, t + al(0.1, dur * 0.8), al(420, 800) / grave, v * 0.12);
  golpeSordo(o, t + dur * 0.92, 120 / grave, 46, v * 0.55, 0.16);
}

/** Una voz de aullido: los pliegues (armónicos claros), la boca de u a o y de vuelta a u, el aliento debajo. */
function vozLobo(dest: AudioNode, t: number, curva: [number, number][], v: number, vib: number): number {
  const dur = curva[curva.length - 1]![0], fin = t + dur + 0.15;
  const g = gan(0, dest);
  g.gain.setValueAtTime(EPS, t); g.gain.exponentialRampToValueAtTime(v * 0.55, t + 0.05); g.gain.linearRampToValueAtTime(v, t + 0.3);
  g.gain.setValueAtTime(v, t + dur * 0.72); g.gain.linearRampToValueAtTime(v * 0.75, t + dur * 0.88); g.gain.exponentialRampToValueAtTime(EPS, t + dur);
  // la boca: se abre de u a o mientras sube y se cierra hacia u al caer (el lobo baja la cabeza)
  const boca = bocaQueCambia(g, t, [[0, 'u', 1.1], [0.35, 'o', 1.12], [dur * 0.7, 'o', 1.15], [dur, 'u', 1.05]], [5, 8, 12], [1, 0.55, 0.16]);
  // un poco de la fuente sin filtro: los armónicos se ven claros como en un aullido de verdad
  const seco = gan(0.42, g), lp = filt('lowpass', 3600, 0.7, seco);
  const s = oscOnda(ondaDe('lobo', [1, 0.62, 0.36, 0.2, 0.12, 0.07, 0.045, 0.03]), curva[0]![1], t, fin, boca);
  s.connect(lp);
  for (const [dt, f] of curva) s.frequency.linearRampToValueAtTime(f, t + dt);
  // vibrato irregular: entra de a poco después del ataque, a unos 5 Hz que se corren, más un temblor que no se repite
  const lg = gan(0); lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(vib, t + 0.55); lg.gain.setValueAtTime(vib, t + dur * 0.8); lg.gain.linearRampToValueAtTime(vib * 1.6, t + dur);
  lg.connect(s.frequency);
  const l1 = osc('sine', 5.1, t, fin, lg); temblor(l1.frequency, t, fin, 3, 0.6);
  const l2 = gan(0.35); l2.connect(lg); osc('sine', 3.3, t, fin, l2);
  temblor(s.frequency, t, fin, 10, vib * 0.12);
  // el aliento: soplo en la banda de la boca y el filo del aire, más fuerte al entrar y al morir
  const ga = gan(0, dest); ga.gain.setValueAtTime(EPS, t); ga.gain.exponentialRampToValueAtTime(v * 0.16, t + 0.04); ga.gain.exponentialRampToValueAtTime(v * 0.045, t + 0.35);
  ga.gain.setValueAtTime(v * 0.045, t + dur * 0.75); ga.gain.linearRampToValueAtTime(v * 0.09, t + dur * 0.97); ga.gain.exponentialRampToValueAtTime(EPS, t + dur + 0.12);
  const ba = filt('bandpass', 1300, 1.3, ga); ruido(t, fin, ba, ROSA); ruido(t, fin, filt('highpass', 4200, 0.7, gan(0.35, ga)), BLANCO);
  return dur;
}
/**
 * El aullido: arranca con un quiebre que sube de golpe (el "ou"), sube despacio hasta lo más alto, se sostiene temblando
 * con un vibrato que no es parejo, baja un poco, vuelve y cae quebrándose. Fundamental de unos 300 a 600 Hz con armónicos
 * claros. Suena en el bosque (su reverberación) y a lo lejos otro le contesta, más bajo y más grave.
 */
function aullido(o: AudioNode, t: number, p: number, v: number): void {
  const rev = bosque(o, 0.85, 0.5), q = p * al(0.97, 1.03);
  vozLobo(rev, t, [[0, 290 * q], [0.09, 360 * q], [0.22, 470 * q], [0.55, 535 * q], [0.95, 565 * q], [1.25, 548 * q], [1.45, 520 * q], [1.62, 540 * q], [1.85, 500 * q], [2.05, 410 * q], [2.2, 330 * q]], v, 7 * q);
  // el otro, lejos: más bajo, más grave, entra cuando este baja
  const lejos = gan(1, bosque(o, 0.25, 0.9)), lp = filt('lowpass', 1600, 0.7, lejos);
  const q2 = q * 0.84;
  vozLobo(lp, t + 1.55, [[0, 300 * q2], [0.2, 450 * q2], [0.6, 500 * q2], [1.0, 490 * q2], [1.3, 420 * q2], [1.5, 340 * q2]], v * 0.32, 7 * q2);
}

/**
 * El oso: se llena de aire (un resoplido), y el gruñido crece a rugido y vuelve a gruñido. La fuente es una sierra grave
 * con sus subarmónicos (media y tercio de la fundamental: la garganta que no vibra pareja), áspera (amplitud modulada
 * rápido y al azar, de 25 a 45 Hz), un poco saturada, por una garganta grande (formantes graves que se abren al rugir) y
 * con el aire turbulento que pasa por la misma garganta. El pecho golpea al arrancar y al llegar arriba.
 */
function grunidoOso(o: AudioNode, t: number, p: number, v: number): void {
  // el resoplido de antes: aire que entra por la nariz
  { const g = gan(0, o); envSost(g.gain, t, 0.03, v * 0.28, 0.08, 0.06); const b = filt('bandpass', 650 * p, 2, g); b.frequency.exponentialRampToValueAtTime(1500 * p, t + 0.14); ruido(t, t + 0.2, b, ROSA); }
  const t0 = t + 0.16, dur = 1.35, fin = t0 + dur + 0.12;
  const g = gan(0, o);
  g.gain.setValueAtTime(EPS, t0); g.gain.exponentialRampToValueAtTime(v * 0.4, t0 + 0.08); g.gain.linearRampToValueAtTime(v * 0.55, t0 + 0.3);
  g.gain.linearRampToValueAtTime(v, t0 + 0.6); g.gain.setValueAtTime(v, t0 + 0.82); g.gain.linearRampToValueAtTime(v * 0.45, t0 + 1.1); g.gain.exponentialRampToValueAtTime(EPS, t0 + dur);
  // la aspereza: la amplitud tiembla rápido y no parejo (dos golpes que se corren y un temblor que no se repite)
  const asp = gan(0.55, g);
  const a1 = gan(0.32); a1.connect(asp.gain); const m1 = osc('triangle', 31, t0, fin, a1); temblor(m1.frequency, t0, fin, 6, 6);
  const a2 = gan(0.18); a2.connect(asp.gain); osc('sine', 19.5, t0, fin, a2);
  temblor(asp.gain, t0, fin, 40, 0.18);
  // la garganta grande: formantes graves que se abren cuando ruge
  const garg = gan(1);
  for (const [f0, f1, q, k] of [[230, 330, 4, 1], [520, 760, 5, 0.75], [980, 1350, 6, 0.4], [1900, 2400, 8, 0.12]] as [number, number, number, number][]) {
    const b = filt('bandpass', f0 * p, q, gan(k, asp)); garg.connect(b);
    b.frequency.setValueAtTime(f0 * p, t0); b.frequency.linearRampToValueAtTime(f1 * p, t0 + 0.65); b.frequency.linearRampToValueAtTime(f0 * p * 0.95, t0 + dur);
  }
  // un poco del cuerpo sin la garganta, por debajo (el pecho)
  const pecho = filt('lowpass', 240, 0.8, gan(0.5, asp)); garg.connect(pecho);
  const sat = dist(2.6, garg);
  const curvaF: [number, number][] = [[0, 82], [0.3, 92], [0.62, 118], [0.85, 112], [1.1, 88], [dur, 70]];
  for (const [div, k, det] of [[1, 1, 0], [1, 0.5, 9], [2, 0.6, 0], [3, 0.3, 0]] as [number, number, number][]) {
    const s = osc('sawtooth', (curvaF[0]![1] * p) / div, t0, fin, gan(k, sat), det);
    for (const [dt, f] of curvaF) s.frequency.linearRampToValueAtTime((f * p) / div, t0 + dt);
    temblor(s.frequency, t0, fin, 8, (3 * p) / div);
  }
  // el aire que pasa por la garganta, áspero igual
  const gn = gan(0.5, sat); ruido(t0, fin, filt('lowpass', 1800, 0.7, gn), ROSA);
  // el resuello al terminar
  { const ge = gan(0, o); envSost(ge.gain, t0 + dur - 0.25, 0.08, v * 0.2, 0.2, 0.35); ruido(t0 + dur - 0.25, t0 + dur + 0.5, filt('bandpass', 520 * p, 1.6, ge), ROSA); }
  golpeSordo(o, t0, 80 * p, 34, v * 0.75, 0.28);
  golpeSordo(o, t0 + 0.6, 70 * p, 32, v * 0.5, 0.25);
}

/** Una burbuja de líquido: un tono que sube rápido mientras se apaga (la resonancia de la burbuja que se cierra). */
function burbuja(o: AudioNode, t: number, f: number, v: number): void {
  const d = al(0.035, 0.07), g = gan(0, o); env(g.gain, t, 0.002, v, d);
  const s = osc('sine', f, t, t + d + 0.03, g); s.frequency.exponentialRampToValueAtTime(f * al(1.5, 2.1), t + d);
  if (Math.random() < 0.5) chasquido(o, t, f * 3.2, 6, v * 0.18, 0.004);
}

/** `__sonidosReglasViejos`: la llave y el cerrado de antes (lo nuevo de las reglas no suena por su cuenta: los ganchos eligen). */
const viejos = () => !!(globalThis as any).__sonidosReglasViejos;

/** Una nota de un silbato de hueso a medio tallar (2 ene 2027, el Fortín de Vel): el aire que se escapa por un costado, el saltito con que arranca y un temblor de labios helados. */
function notaDeHueso(o: AudioNode, t: number, f: number, d: number): number {
  const g = gan(0, o), a = g.gain; a.setValueAtTime(0.0001, t); a.linearRampToValueAtTime(0.15, t + 0.035); a.linearRampToValueAtTime(0.12, t + d * 0.72); a.exponentialRampToValueAtTime(0.0008, t + d);
  const s = osc('sine', f * 0.92, t, t + d + 0.05, g); s.frequency.exponentialRampToValueAtTime(f, t + 0.05); s.frequency.setValueAtTime(f, t + d * 0.72); s.frequency.linearRampToValueAtTime(f * 0.972, t + d); const tr = ac.createGain(); tr.gain.value = f * 0.0065; tr.connect(s.frequency); osc('sine', 6.4, t, t + d, tr);
  osc('sine', f * 2.008, t + 0.02, t + d, gan(0.13, g)); osc('triangle', f * 3.02, t + 0.01, t + d * 0.6, gan(0.035, g)); silbido(o, t, f * 0.94, f * 1.03, f * 0.95, d, 7, 0.05); silbido(o, t, f * 2.1, f * 2.5, f * 1.9, d * 0.9, 1.6, 0.016); return d + 0.12;
}

const EFECTOS: Record<string, Fx> = {
  /** Las dos notas de Kari: la corta y la larga (`p`: 1 y 1,27; una octava más abajo, el que contesta). */
  silbato(o, t, p) { return notaDeHueso(o, t, 1420 * p, 0.3); }, silbato_largo(o, t, p) { return notaDeHueso(o, t, 1420 * p, 0.8); },
  /** Un cascabel de arnés: una bolita que pega adentro del latón, varias veces y cada vez menos. */
  cascabel(o, t, p) { const n = 5 + Math.floor(Math.random() * 5); let q = t; for (let i = 0; i < n; i++) { const f = 3300 * p * (1 + (Math.random() - 0.5) * 0.06), v = 0.034 * (1 - (i / n) * 0.6) * (0.6 + Math.random() * 0.7); golpeMetalico(o, q, f, v, 0.16); golpeMetalico(o, q + 0.002, f * 1.53, v * 0.5, 0.09); chasquido(o, q, 5200 * p, 3, v * 0.5, 0.006); q += 0.026 + Math.random() * 0.05; } return q - t + 0.3; },
  /** La Vieja suspira: el aire que se le va por la nariz, largo, con un hilito de voz al final. */
  perro_suspira(o, t, p) { silbido(o, t, 1500 * p, 900 * p, 320 * p, 0.95, 0.9, 0.12, ROSA); silbido(o, t + 0.05, 2900 * p, 2200 * p, 1200 * p, 0.6, 1.2, 0.03); const g = gan(0, o); env(g.gain, t + 0.28, 0.12, 0.018, 0.5); const s = osc('triangle', 205 * p, t + 0.28, t + 1.0, g); s.frequency.exponentialRampToValueAtTime(140 * p, t + 0.95); return 1.1; },
  /** Un perro se sacude: el pelo mojado y las orejas, a golpes que se apagan. */
  perro_sacude(o, t, p) { for (let i = 0; i < 9; i++) { const q = t + i * 0.088, v = 0.11 * Math.sin(((i + 1) / 10) * Math.PI); silbido(o, q, 700 * p, 2100 * p, 900 * p, 0.075, 0.8, v, ROSA); if (i % 2) chasquido(o, q + 0.03, 900 * p, 1.4, v * 0.6, 0.02); } return 0.95; },
  // ---------------- los jefes con pelea propia (13 dic 2026, juego/jefes.ts; síntesis propia, la Abadesa Ilvara). Cada aviso suena distinto
  // a un común: más largo, con voz de coro o de campana, y se oye venir.
  /** El manto de brasa: el aire que se enciende de golpe (un soplo que sube), el fuego que ruge grave y la brasa que chisporrotea. */
  jefe_manto(o, t, p) {
    silbido(o, t, 400 * p, 2200 * p, 900 * p, 0.5, 1.2, 0.16, ROSA); golpeSordo(o, t, 120 * p, 55 * p, 0.45, 0.25);
    { const g = gan(0, o); env(g.gain, t + 0.05, 0.03, 0.3, 1.2); ruido(t + 0.05, t + 1.4, filt('bandpass', 600 * p, 0.8, g), ROSA); }
    for (let i = 0; i < 10; i++) chasquido(o, t + 0.1 + Math.random() * 1.0, al(2500, 5500) * p, 7, al(0.03, 0.07), 0.01);
    return 1.5;
  },
  /** Los braseros que se apagan: un siseo largo de brasas mojadas y el golpe del aire que se cierra. */
  jefe_apaga(o, t, p) {
    silbido(o, t, 5200 * p, 2400 * p, 900 * p, 1.4, 1.6, 0.14, BLANCO); golpeSordo(o, t, 100 * p, 40 * p, 0.4, 0.3);
    for (let i = 0; i < 14; i++) chasquido(o, t + Math.random() * 1.0, al(2000, 4500) * p, 6, al(0.03, 0.07), 0.012);
    return 1.6;
  },
  /** El rosario: cinco cuentas que se encienden y chasquean cada vez más agudas sobre el murmullo grave de un rezo que sube. */
  jefe_rosario_aviso(o, t, p) {
    for (let i = 0; i < 5; i++) { const tt = t + 0.1 + i * 0.17; golpeMetalico(o, tt, (1500 + i * 280) * p, 0.17, 0.08); chasquido(o, tt, (2400 + i * 300) * p, 6, 0.12, 0.015); }
    voz(o, t, 1.05, [[0, 174 * p], [0.5, 196 * p], [1.05, 247 * p]], 'o', 0.13, { vib: 3.1, ruido: 0.22, ataque: 0.22, esc: 0.9 });
    silbido(o, t + 0.1, 600 * p, 1800 * p, 2600 * p, 0.85, 1.4, 0.05, ROSA);
    return 1.2;
  },
  /** Cada cuenta que cae: un golpe seco de brasa y su chispa. */
  jefe_cuenta(o, t, p) { golpeSordo(o, t, 240 * p, 90 * p, 0.38, 0.12); chasquido(o, t, 3000 * p, 5, 0.18, 0.02); { const g = gan(0, o); env(g.gain, t, 0.003, 0.2, 0.1); ruido(t, t + 0.14, filt('bandpass', 1400 * p, 1.2, g), ROSA); } return 0.3; },
  /** El incensario: la cadena que se enrolla (eslabones que repican cada vez más seguido) y el aire que barre al balancearlo. */
  jefe_incensario_aviso(o, t, p) {
    for (let i = 0; i < 9; i++) { const tt = t + i * (0.11 - i * 0.006); golpeMetalico(o, tt, al(900, 1300) * p, 0.1 + i * 0.012, 0.05); }
    silbido(o, t + 0.1, 220 * p, 520 * p, 380 * p, 0.8, 1.2, 0.2, ROSA);
    campanaFM(filt('lowpass', 1800, 0.7, o), t + 0.55, 330 * p, 0.8, 0.05);
    return 1.0;
  },
  /** El golpe del incensario al piso: un golpe sordo, el aliento del humo que sale y la campanilla de la tapa. */
  jefe_incensario(o, t, p) { golpeSordo(o, t, 130 * p, 48 * p, 0.7, 0.24); { const g = gan(0, o); env(g.gain, t, 0.004, 0.3, 0.45); ruido(t, t + 0.6, filt('lowpass', 900, 0.8, g), ROSA); } campanaFM(o, t + 0.02, 520 * p, 0.9, 0.07); return 1.0; },
  /** Las brasas del techo que se forman: un siseo agudo que crece y un chisporroteo, para oír de dónde van a caer. */
  jefe_brasas_aviso(o, t, p) {
    silbido(o, t, 2600 * p, 4200 * p, 3000 * p, 1.1, 2.2, 0.1, BLANCO);
    for (let i = 0; i < 12; i++) chasquido(o, t + 0.05 + Math.pow(Math.random(), 0.8) * 1.0, al(2800, 6000) * p, al(5, 9), al(0.03, 0.08), al(0.006, 0.02));
    return 1.2;
  },
  /** Una brasa que cae: el silbido corto de la caída y el golpe de fuego en el piso. */
  jefe_brasa_cae(o, t, p) { golpeSordo(o, t, 190 * p, 60 * p, 0.55, 0.16); { const g = gan(0, o); env(g.gain, t, 0.002, 0.3, 0.18); ruido(t, t + 0.22, filt('bandpass', 1800 * p, 0.9, g)); } for (let i = 0; i < 4; i++) chasquido(o, t + 0.04 + i * 0.03, al(3000, 6000) * p, 8, 0.07, 0.01); return 0.4; },
  /** El canto de la brasa: un coro de tres voces desafinadas que sube despacio y se aprieta; una campana honda que late debajo. Dura lo que el aviso. */
  jefe_canto(o, t, p) {
    voz(o, t, 2.6, [[0, 233 * p], [1.2, 262 * p], [2.6, 311 * p]], 'a', 0.17, { vib: 4.6, ruido: 0.25, ataque: 0.5, esc: 0.9 });
    voz(o, t + 0.05, 2.55, [[0, 349 * p], [1.2, 392 * p], [2.55, 466 * p]], 'o', 0.12, { vib: 4.1, ruido: 0.2, ataque: 0.6, esc: 0.9 });
    voz(o, t + 0.1, 2.5, [[0, 117 * p], [1.2, 131 * p], [2.5, 156 * p]], 'u', 0.16, { vib: 2.4, ruido: 0.18, ataque: 0.4, esc: 0.9 });
    for (let i = 0; i < 3; i++) campanaFM(filt('lowpass', 1500, 0.7, o), t + 0.2 + i * 0.85, 98 * p, 1.2, 0.07);
    silbido(o, t + 0.4, 800 * p, 2600 * p, 3600 * p, 2.0, 1.5, 0.05, ROSA);
    return 2.8;
  },
  /** El canto que se corta: el coro se desinfla en un tirón hacia abajo, el vidrio que se raja y el golpe del sello que cae. */
  jefe_canto_corta(o, t, p) {
    voz(o, t, 0.5, [[0, 330 * p], [0.5, 120 * p]], 'a', 0.22, { vib: 6, ruido: 0.4, ataque: 0.01, esc: 0.9 });
    crujido(o, t, 0.2, 2600 * p, 0.14); golpeMetalico(o, t, 2300 * p, 0.4, 0.5); golpeMetalico(o, t + 0.01, 3100 * p, 0.25, 0.4);
    golpeSordo(o, t + 0.04, 150 * p, 52 * p, 0.6, 0.22);
    for (let i = 0; i < 10; i++) chasquido(o, t + 0.05 + Math.random() * 0.35, al(3500, 8000) * p, al(8, 14), al(0.04, 0.1), al(0.006, 0.02));
    return 0.8;
  },
  /** La nova del canto: un golpe enorme, el aire que se abre, el rugido grave y el campanazo roto de la sala. */
  jefe_nova(o, t, p) {
    golpeSordo(o, t, 90 * p, 26 * p, 0.95, 0.55); { const g = gan(0, o); env(g.gain, t, 0.004, 0.55, 0.7); ruido(t, t + 0.9, filt('lowpass', 1500, 0.7, g), ROSA); }
    golpeMetalico(o, t, 700 * p, 0.3, 1.0); campanaFM(filt('lowpass', 2200, 0.7, o), t + 0.02, 147 * p, 1.6, 0.14);
    silbido(o, t, 4200 * p, 900 * p, 240 * p, 0.8, 1.1, 0.18, ROSA);
    for (let i = 0; i < 10; i++) chasquido(o, t + 0.08 + Math.random() * 0.7, al(2200, 5200) * p, 5, al(0.03, 0.07), 0.01);
    return 1.7;
  },
  /** Cambio de fase: una campana honda que se raja, el grito grave de la Abadesa y las brasas que suben. */
  jefe_fase(o, t, p) {
    campanaFM(o, t, 110 * p, 2.2, 0.18); campanaFM(filt('lowpass', 1600, 0.7, o), t + 0.4, 98 * p, 2.0, 0.1);
    voz(o, t + 0.1, 1.6, [[0, 156 * p], [0.5, 233 * p], [1.6, 147 * p]], 'a', 0.26, { dist: 2.4, vib: 5, ruido: 0.4, ataque: 0.08, esc: 1.1 });
    golpeSordo(o, t, 80 * p, 32 * p, 0.8, 0.5); silbido(o, t + 0.2, 500 * p, 3200 * p, 1400 * p, 1.5, 1.4, 0.1, ROSA);
    return 2.4;
  },
  /** El barrido que se arma: la brasa que se calienta (un zumbido agudo que sube con resonancia) y el brazo que se alza. */
  jefe_barrido_aviso(o, t, p) {
    silbido(o, t, 700 * p, 2400 * p, 3200 * p, 1.1, 6, 0.1, BLANCO);
    voz(o, t, 1.1, [[0, 123 * p], [1.1, 185 * p]], 'o', 0.16, { dist: 1.8, vib: 4, ruido: 0.3, ataque: 0.3, esc: 0.9 });
    for (let i = 0; i < 6; i++) chasquido(o, t + 0.3 + i * 0.12, al(3000, 5500) * p, 8, 0.05 + i * 0.01, 0.01);
    return 1.2;
  },
  /** El barrido: el rayo de brasa que pasa de lado a lado (un silbido ancho que baja) con el rugido del fuego. */
  jefe_barrido(o, t, p) {
    silbido(o, t, 3800 * p, 1500 * p, 500 * p, 0.8, 2, 0.28, ROSA);
    { const g = gan(0, o); env(g.gain, t, 0.02, 0.5, 0.9); ruido(t, t + 1.0, filt('bandpass', 700 * p, 0.7, g), ROSA); }
    golpeSordo(o, t, 140 * p, 52 * p, 0.55, 0.3);
    return 1.1;
  },
  /** La brasa le quema las manos: el chisporroteo, un quejido que cae y el golpe de la brasa al piso. */
  jefe_quema(o, t, p) { for (let i = 0; i < 12; i++) chasquido(o, t + Math.random() * 0.5, al(3000, 7000) * p, 7, al(0.04, 0.09), 0.01); voz(o, t + 0.05, 0.7, [[0, 330 * p], [0.7, 175 * p]], 'a', 0.2, { vib: 6, ruido: 0.5, ataque: 0.02, esc: 0.9 }); return 0.9; },
  /** El salto que se arma: el cuerpo que se agacha (un retumbo grave que crece) y el aire que tira hacia abajo. */
  jefe_salto_aviso(o, t, p) {
    golpeSordo(o, t, 70 * p, 38 * p, 0.35, 0.9);
    silbido(o, t + 0.1, 300 * p, 140 * p, 120 * p, 0.8, 1.1, 0.12, ROSA);
    voz(o, t + 0.2, 0.7, [[0, 147 * p], [0.7, 196 * p]], 'o', 0.15, { dist: 1.6, vib: 4, ruido: 0.3, ataque: 0.2, esc: 0.9 });
    return 1.0;
  },
  /** El salto: el aire que sube, el grito corto y el chasquido de la brasa al despegar. */
  jefe_salto(o, t, p) { silbido(o, t, 240 * p, 1800 * p, 900 * p, 0.45, 1.4, 0.2, ROSA); voz(o, t, 0.4, [[0, 220 * p], [0.4, 330 * p]], 'a', 0.2, { dist: 1.5, vib: 5, ruido: 0.35, ataque: 0.03, esc: 0.9 }); chasquido(o, t, 2000 * p, 4, 0.2, 0.03); return 0.6; },
  // ---------------- Khamer-Ul, el Rey sin Sombra (jefe_khamer.ts): oro, arena y sombra
  /** El cetro que se alza: el oro que zumba (un tono metálico que sube y se afina), la arena que cae del brazo y la voz grave del rey. */
  jefe_cetro_aviso(o, t, p) {
    silbido(o, t, 900 * p, 2600 * p, 2200 * p, 0.95, 5, 0.08, BLANCO); golpeMetalico(o, t + 0.05, 1400 * p, 0.6, 0.1);
    { const g = gan(0, o); env(g.gain, t, 0.2, 0.5, 0.3); ruido(t, t + 0.9, filt('highpass', 3500 * p, 0.7, g), ROSA); }
    voz(o, t + 0.1, 0.85, [[0, 98 * p], [0.85, 123 * p]], 'o', 0.15, { dist: 1.6, vib: 3, ruido: 0.3, ataque: 0.3, esc: 0.8 });
    return 1.1;
  },
  /** El juicio: el rayo de sol que corre (un silbido seco que baja) y el golpe de oro contra la piedra. */
  jefe_cetro(o, t, p) { silbido(o, t, 5200 * p, 1600 * p, 700 * p, 0.35, 2.2, 0.24, BLANCO); golpeMetalico(o, t, 1100 * p, 0.5, 0.35); golpeSordo(o, t + 0.02, 160 * p, 60 * p, 0.5, 0.18); return 0.6; },
  /** La sombra que se arranca: un tirón de tela grave que baja, susurros y el aire que se va de los pies. */
  jefe_sombra_aviso(o, t, p) {
    silbido(o, t, 600 * p, 220 * p, 300 * p, 1.2, 1.1, 0.14, ROSA);
    for (let i = 0; i < 3; i++) voz(o, t + 0.1 + i * 0.25, 0.6, [[0, (180 + i * 30) * p], [0.6, (150 + i * 20) * p]], 'u', 0.06, { vib: 5, ruido: 0.85, ataque: 0.1, esc: 0.8 });
    golpeSordo(o, t + 0.9, 60 * p, 35 * p, 0.25, 0.4);
    return 1.3;
  },
  /** La sombra que revienta: un golpe hueco, la tela que se rasga y un soplo que se cierra. */
  jefe_sombra(o, t, p) { golpeSordo(o, t, 110 * p, 40 * p, 0.6, 0.3); crujido(o, t, 0.18, 1400 * p, 0.1); silbido(o, t + 0.02, 1800 * p, 300 * p, 500 * p, 0.4, 1.0, 0.12, ROSA); return 0.6; },
  /** La hora sin sombra: un coro de oro que sube en una sola vocal, una campana de bronce lenta debajo y la arena que sisea más y más. Dura lo que el aviso. */
  jefe_hora(o, t, p) {
    voz(o, t, 3.0, [[0, 110 * p], [1.5, 123 * p], [3.0, 147 * p]], 'a', 0.18, { vib: 2.2, ruido: 0.2, ataque: 0.6, esc: 0.9 });
    voz(o, t + 0.05, 2.95, [[0, 165 * p], [1.5, 185 * p], [2.95, 220 * p]], 'o', 0.12, { vib: 2.8, ruido: 0.18, ataque: 0.7, esc: 0.9 });
    for (let i = 0; i < 3; i++) campanaFM(filt('lowpass', 1800, 0.7, o), t + 0.15 + i * 0.95, 82 * p, 1.4, 0.08);
    silbido(o, t + 0.3, 3000 * p, 6000 * p, 4000 * p, 2.6, 1.2, 0.06, BLANCO);
    return 3.2;
  },
  /** El mediodía que cae: un golpe enorme de luz (el aire que se abre agudo), un campanazo de bronce y la arena que llueve. */
  jefe_hora_cae(o, t, p) {
    golpeSordo(o, t, 95 * p, 30 * p, 0.9, 0.5); golpeMetalico(o, t, 900 * p, 0.35, 0.9); campanaFM(filt('lowpass', 2600, 0.7, o), t + 0.02, 165 * p, 1.6, 0.13);
    silbido(o, t, 6000 * p, 2000 * p, 600 * p, 0.7, 1.0, 0.16, BLANCO);
    { const g = gan(0, o); env(g.gain, t + 0.1, 0.05, 0.4, 1.0); ruido(t + 0.1, t + 1.3, filt('highpass', 2500 * p, 0.6, g), ROSA); }
    return 1.6;
  },
  /** El oro que se quiebra: el crujido de la máscara, láminas que caen y el quejido del rey. */
  jefe_oro_quiebra(o, t, p) { crujido(o, t, 0.25, 2200 * p, 0.12); for (let i = 0; i < 6; i++) golpeMetalico(o, t + 0.05 + i * 0.07, al(1800, 3200) * p, 0.15, 0.12); voz(o, t + 0.08, 0.7, [[0, 147 * p], [0.7, 98 * p]], 'o', 0.18, { dist: 1.6, vib: 5, ruido: 0.45, ataque: 0.03, esc: 0.9 }); return 0.9; },
  /** Cambio de fase del rey: un gong de bronce hondo, la voz del rey que manda (grave y larga) y la arena que se levanta. */
  jefe_fase_rey(o, t, p) {
    campanaFM(o, t, 73 * p, 2.4, 0.18); golpeSordo(o, t, 70 * p, 28 * p, 0.8, 0.5);
    voz(o, t + 0.15, 1.7, [[0, 82 * p], [0.6, 110 * p], [1.7, 73 * p]], 'o', 0.26, { dist: 2.0, vib: 3.5, ruido: 0.35, ataque: 0.1, esc: 1.15 });
    { const g = gan(0, o); env(g.gain, t + 0.2, 0.3, 0.6, 1.2); ruido(t + 0.2, t + 2.2, filt('bandpass', 1800 * p, 0.6, g), ROSA); }
    return 2.4;
  },
  // ---------------- la Madre Ciénaga (jefe_madre.ts): tambor de cuero, barro, huevos y la nana
  /** El tambor que se arma: la mano que palmea el vientre dos veces bajito (un cuero hondo y húmedo) y el aire que se le junta. */
  jefe_tambor_aviso(o, t, p) {
    for (let i = 0; i < 3; i++) golpeSordo(o, t + i * 0.32, (88 - i * 6) * p, 44 * p, 0.22 + i * 0.06, 0.28);
    { const g = gan(0, o); env(g.gain, t, 0.3, 0.4, 0.6); ruido(t, t + 1.1, filt('bandpass', 420 * p, 2, g), MARRON); }
    voz(o, t + 0.1, 1.0, [[0, 110 * p], [1.0, 131 * p]], 'u', 0.1, { dist: 1.6, vib: 3, ruido: 0.4, ataque: 0.3, esc: 0.9 });
    return 1.3;
  },
  /** Un golpe del tambor: el cuero grave que retumba en el piso y el barro que salta. */
  jefe_tambor(o, t, p) { golpeSordo(o, t, 120 * p, 38 * p, 0.95, 0.55); golpeSordo(o, t + 0.01, 260 * p, 90 * p, 0.35, 0.12); for (let i = 0; i < 5; i++) burbuja(o, t + 0.05 + Math.random() * 0.25, al(200, 420) * p, 0.06); return 0.8; },
  /** La puesta: un pujo grave que sube, el saco que se desprende (algo húmedo) y el chapoteo. */
  jefe_puesta(o, t, p) { voz(o, t, 0.9, [[0, 98 * p], [0.6, 147 * p], [0.9, 110 * p]], 'o', 0.2, { dist: 1.8, vib: 4, ruido: 0.45, ataque: 0.15, esc: 1.0 }); for (let i = 0; i < 6; i++) burbuja(o, t + 0.4 + i * 0.08, al(150, 320) * p, 0.07); return 1.1; },
  /** Los huevos que caen al piso: golpes blandos de barro. */
  jefe_huevo_cae(o, t, p) { for (let i = 0; i < 3; i++) { golpeSordo(o, t + i * 0.09, 160 * p, 70 * p, 0.3, 0.12); burbuja(o, t + i * 0.09 + 0.02, al(250, 400) * p, 0.06); } return 0.6; },
  /** Un huevo pisado: la cáscara de lodo que cruje y lo de adentro que se escurre. */
  jefe_huevo_rompe(o, t, p) { crujido(o, t, 0.12, 1800 * p, 0.14); golpeSordo(o, t, 180 * p, 80 * p, 0.3, 0.1); for (let i = 0; i < 4; i++) burbuja(o, t + 0.05 + i * 0.05, al(300, 600) * p, 0.05); return 0.5; },
  /** Un huevo que revienta: el saco que se raja y el chillido del hijo que sale del barro. */
  jefe_huevo_nace(o, t, p) { crujido(o, t, 0.2, 900 * p, 0.14); voz(o, t + 0.1, 0.5, [[0, 330 * p], [0.5, 220 * p]], 'i', 0.12, { vib: 7, ruido: 0.6, ataque: 0.02, esc: 0.8 }); for (let i = 0; i < 5; i++) burbuja(o, t + Math.random() * 0.3, al(150, 300) * p, 0.06); return 0.7; },
  /** El escupitajo: la garganta que junta barro y la masa que sale. */
  jefe_escupe(o, t, p) { voz(o, t, 0.6, [[0, 147 * p], [0.6, 98 * p]], 'a', 0.12, { dist: 2, vib: 3, ruido: 0.7, ataque: 0.2, esc: 0.9 }); silbido(o, t + 0.6, 400 * p, 900 * p, 300 * p, 0.3, 1, 0.12, ROSA); return 1.0; },
  /** El barro que cae: un golpe blando y el chapoteo. */
  jefe_barro_cae(o, t, p) { golpeSordo(o, t, 140 * p, 55 * p, 0.45, 0.18); for (let i = 0; i < 6; i++) burbuja(o, t + Math.random() * 0.2, al(200, 450) * p, 0.06); return 0.5; },
  /** La nana: una canción de cuna en una voz grave y mojada (tres notas que bajan y vuelven) y los tambores muy lejos. Dura lo que el aviso. */
  jefe_nana(o, t, p) {
    voz(o, t, 3.2, [[0, 196 * p], [0.5, 175 * p], [1.0, 147 * p], [1.6, 175 * p], [2.1, 147 * p], [2.6, 131 * p], [3.2, 147 * p]], 'u', 0.16, { vib: 4.5, ruido: 0.3, ataque: 0.4, esc: 1.0 });
    voz(o, t + 0.05, 3.1, [[0, 98 * p], [1.6, 87 * p], [3.1, 73 * p]], 'o', 0.08, { vib: 2, ruido: 0.4, ataque: 0.6, esc: 1.1 });
    for (let i = 0; i < 6; i++) golpeSordo(o, t + 0.25 + i * 0.5, 80 * p, 40 * p, 0.12, 0.3);
    return 3.4;
  },
  /** La mordida: las fauces que se cierran (un golpe seco y hueso con hueso). */
  jefe_mordida(o, t, p) { golpeSordo(o, t, 150 * p, 50 * p, 0.8, 0.25); crujido(o, t, 0.1, 2600 * p, 0.16); chasquido(o, t + 0.02, 1600 * p, 6, 0.25, 0.04); return 0.6; },
  /** Se atraganta: tos de barro y un quejido. */
  jefe_atraganta(o, t, p) { for (let i = 0; i < 3; i++) voz(o, t + i * 0.22, 0.16, [[0, 165 * p], [0.16, 120 * p]], 'a', 0.12, { dist: 2, ruido: 0.8, ataque: 0.01, esc: 0.9 }); for (let i = 0; i < 4; i++) burbuja(o, t + 0.1 + i * 0.12, al(150, 300) * p, 0.05); return 0.9; },
  /** Cambio de fase de la Madre: el tambor grande que sube del barro (tres golpes hondos), el bramido de ella y el agua que se mueve. */
  jefe_fase_madre(o, t, p) {
    for (let i = 0; i < 3; i++) golpeSordo(o, t + i * 0.45, 70 * p, 28 * p, 0.85, 0.6);
    voz(o, t + 0.2, 1.8, [[0, 92 * p], [0.7, 131 * p], [1.8, 82 * p]], 'o', 0.24, { dist: 2.2, vib: 3, ruido: 0.45, ataque: 0.1, esc: 1.2 });
    { const g = gan(0, o); env(g.gain, t, 0.4, 0.5, 1.2); ruido(t, t + 2.2, filt('lowpass', 600 * p, 0.7, g), MARRON); }
    return 2.4;
  },
  // ---------------- Hjaldur, el Rey de Escarcha (jefe_hjaldur.ts): el aliento, el hacha, el hielo que se forma y se quiebra
  /** El aliento que se junta: el pecho que toma aire largo (ruido que sube por la garganta) y la escarcha que cruje en la barba. */
  jefe_aliento_aviso(o, t, p) {
    { const g = gan(0, o); env(g.gain, t, 0.6, 0.5, 0.4); ruido(t, t + 1.0, filt('bandpass', 700 * p, 1.2, g), ROSA); }
    voz(o, t + 0.1, 0.8, [[0, 82 * p], [0.8, 98 * p]], 'o', 0.08, { dist: 1.6, vib: 2, ruido: 0.6, ataque: 0.4, esc: 1.1 });
    crujido(o, t + 0.5, 0.35, 5200 * p, 0.05);
    return 1.0;
  },
  /** El aliento: un soplo frío y ancho que silba y el hielo que se forma en el piso con un tintineo. */
  jefe_aliento(o, t, p) { silbido(o, t, 900 * p, 2600 * p, 1400 * p, 0.55, 0.9, 0.22, BLANCO); { const g = gan(0, o); env(g.gain, t, 0.02, 0.35, 0.5); ruido(t, t + 0.6, filt('highpass', 2400 * p, 0.7, g), ROSA); } for (let i = 0; i < 5; i++) golpeMetalico(o, t + 0.25 + i * 0.06, al(3200, 5200) * p, 0.04, 0.12); return 0.9; },
  /** El hacha que sube: el cuero del mango que cruje, el gruñido del rey y el filo que canta en el aire. */
  jefe_hachazo_aviso(o, t, p) { crujido(o, t, 0.2, 900 * p, 0.08); voz(o, t + 0.1, 0.9, [[0, 98 * p], [0.9, 131 * p]], 'a', 0.16, { dist: 2.0, vib: 3, ruido: 0.45, ataque: 0.2, esc: 1.2 }); silbido(o, t + 0.8, 500 * p, 1800 * p, 700 * p, 0.35, 1.5, 0.08, ROSA); return 1.2; },
  /** El hacha que cae y se clava: un golpe hondo, el hielo que salta y el hierro que zumba clavado. */
  jefe_hachazo(o, t, p) { golpeSordo(o, t, 110 * p, 36 * p, 1.0, 0.45); crujido(o, t, 0.18, 3800 * p, 0.14); golpeMetalico(o, t + 0.01, 420 * p, 0.12, 0.9); return 1.0; },
  /** El hielo que se forma: un crujido fino que corre por el piso. */
  jefe_hielo_forma(o, t, p) { crujido(o, t, 0.3, 6000 * p, 0.05); for (let i = 0; i < 3; i++) golpeMetalico(o, t + 0.05 + i * 0.08, al(4200, 6200) * p, 0.025, 0.08); return 0.45; },
  /** El quiebre que se arma: el hacha que entra en el hielo y el hielo que gime (crujidos largos que se juntan) y un zumbido grave que sube. */
  jefe_quiebre_aviso(o, t, p) {
    golpeSordo(o, t, 90 * p, 40 * p, 0.6, 0.4);
    for (let i = 0; i < 9; i++) crujido(o, t + 0.25 + i * 0.27, 0.22 + i * 0.02, al(1400, 3200) * p, 0.05 + i * 0.012);
    { const g = gan(0, o); env(g.gain, t, 2.4, 0.3, 0.3); const os = osc('sawtooth', 55 * p, t, t + 3, filt('lowpass', 300 * p, 0.8, g)); os.frequency.linearRampToValueAtTime(82 * p, t + 2.8); }
    return 3.0;
  },
  /** El hielo que se rompe: un estallido seco, la lluvia de esquirlas y el agua helada de abajo. */
  jefe_quiebre(o, t, p) { golpeSordo(o, t, 140 * p, 40 * p, 0.9, 0.35); crujido(o, t, 0.4, 4200 * p, 0.2); for (let i = 0; i < 14; i++) golpeMetalico(o, t + 0.04 + Math.random() * 0.5, al(2400, 6400) * p, 0.06, 0.15); return 1.0; },
  /** El rey de rodillas: el hierro de la armadura contra el piso y un quejido viejo. */
  jefe_arrodilla(o, t, p) { golpeSordo(o, t, 100 * p, 45 * p, 0.6, 0.3); golpeMetalico(o, t + 0.02, 280 * p, 0.1, 0.6); voz(o, t + 0.15, 0.8, [[0, 110 * p], [0.8, 82 * p]], 'o', 0.14, { dist: 1.8, vib: 4, ruido: 0.5, ataque: 0.05, esc: 1.1 }); return 1.0; },
  /** Cambio de fase del rey: el cuerno de los jarls (grave y largo), el viento que entra al salón y el hielo que cruje por las tablas. */
  jefe_fase_hjaldur(o, t, p) {
    voz(o, t, 1.9, [[0, 73 * p], [0.3, 87 * p], [1.6, 87 * p], [1.9, 65 * p]], 'u', 0.22, { dist: 1.4, vib: 2.5, ruido: 0.2, ataque: 0.25, esc: 1.3 });
    { const g = gan(0, o); env(g.gain, t + 0.2, 0.6, 0.45, 1.2); ruido(t + 0.2, t + 2.3, filt('bandpass', 1100 * p, 0.5, g), ROSA); }
    for (let i = 0; i < 6; i++) crujido(o, t + 0.6 + i * 0.25, 0.2, al(2000, 4400) * p, 0.06);
    return 2.4;
  },
  // ---------------- Ozmaren, la Sed que Arde (jefe_ozmaren.ts): la tierra que bebe, el aliento, el martillo, la Sed
  /** El piso que revienta bajo el que se quedó: un trago hondo de la tierra, el fuego que sube en columna y la piedra que salta. */
  jefe_bebe(o, t, p) { golpeSordo(o, t, 120 * p, 38 * p, 0.85, 0.4); { const g = gan(0, o); env(g.gain, t, 0.03, 0.5, 0.7); ruido(t, t + 0.9, filt('bandpass', 900 * p, 0.6, g), ROSA); } crujido(o, t + 0.02, 0.25, 2400 * p, 0.12); return 1.0; },
  /** El aliento que se junta: el pecho de brasa que toma aire (ruido que sube) y el fuego que ruge adentro. */
  jefe_aliento_oz_aviso(o, t, p) {
    { const g = gan(0, o); env(g.gain, t, 0.7, 0.5, 0.3); ruido(t, t + 1.0, filt('bandpass', 520 * p, 1.0, g), MARRON); }
    voz(o, t + 0.05, 0.95, [[0, 62 * p], [0.95, 78 * p]], 'a', 0.12, { dist: 2.4, vib: 2, ruido: 0.6, ataque: 0.5, esc: 1.3 });
    return 1.0;
  },
  /** El chorro de la Herida: un rugido de fuego ancho que dura lo que el chorro. */
  jefe_aliento_oz(o, t, p) { { const g = gan(0, o); env(g.gain, t, 0.05, 0.55, 1.2); ruido(t, t + 1.5, filt('lowpass', 1500 * p, 0.6, g), ROSA); } voz(o, t, 1.3, [[0, 70 * p], [1.3, 58 * p]], 'o', 0.12, { dist: 2.6, vib: 3, ruido: 0.7, ataque: 0.05, esc: 1.3 }); return 1.5; },
  /** El puño que sube: el gruñido y la brasa que chisporrotea en los nudillos. */
  jefe_martillo_aviso(o, t, p) { voz(o, t, 1.0, [[0, 82 * p], [1.0, 110 * p]], 'a', 0.16, { dist: 2.2, vib: 3, ruido: 0.5, ataque: 0.25, esc: 1.25 }); crujido(o, t + 0.3, 0.6, 3000 * p, 0.05); return 1.15; },
  /** El puño que cae sobre la roca: un golpe de yunque hondo y metálico. */
  jefe_martillo(o, t, p) { golpeSordo(o, t, 100 * p, 34 * p, 1.0, 0.5); golpeMetalico(o, t + 0.01, 210 * p, 0.14, 1.1); crujido(o, t, 0.2, 3400 * p, 0.12); return 1.1; },
  /** Las grietas que corren: la roca que se raja de un tirón y el fuego que sale de abajo. */
  jefe_grieta(o, t, p) { crujido(o, t, 0.4, 1800 * p, 0.18); { const g = gan(0, o); env(g.gain, t + 0.05, 0.05, 0.35, 0.5); ruido(t + 0.05, t + 0.7, filt('bandpass', 700 * p, 0.7, g), ROSA); } return 0.8; },
  /** La Sed que se arma: un trago larguísimo (ruido que baja por una garganta enorme), el latido de la brasa y un zumbido que sube. */
  jefe_sed_aviso(o, t, p) {
    { const g = gan(0, o); env(g.gain, t, 2.6, 0.4, 0.4); const f = filt('bandpass', 1400 * p, 1.0, g); f.frequency.linearRampToValueAtTime(260 * p, t + 3.0); ruido(t, t + 3.2, f, ROSA); }
    for (let i = 0; i < 6; i++) golpeSordo(o, t + 0.3 + i * 0.5, 70 * p, 30 * p, 0.35 + i * 0.07, 0.3);
    { const g = gan(0, o); env(g.gain, t, 2.6, 0.25, 0.3); const os = osc('sawtooth', 46 * p, t, t + 3.2, filt('lowpass', 260 * p, 0.8, g)); os.frequency.linearRampToValueAtTime(70 * p, t + 3.0); }
    return 3.2;
  },
  /** La Sed que revienta: todo el piso que se abre de una vez. */
  jefe_sed(o, t, p) { golpeSordo(o, t, 150 * p, 30 * p, 1.0, 0.6); { const g = gan(0, o); env(g.gain, t, 0.02, 0.7, 1.4); ruido(t, t + 1.6, filt('lowpass', 1800 * p, 0.5, g), ROSA); } crujido(o, t, 0.5, 2600 * p, 0.2); return 1.6; },
  /** De rodillas: tos de humo y un bramido que se apaga. */
  jefe_sed_quema(o, t, p) { for (let i = 0; i < 3; i++) voz(o, t + i * 0.24, 0.18, [[0, 130 * p], [0.18, 98 * p]], 'a', 0.13, { dist: 2.2, ruido: 0.8, ataque: 0.01, esc: 1.2 }); voz(o, t + 0.8, 0.9, [[0, 98 * p], [0.9, 62 * p]], 'o', 0.12, { dist: 2, vib: 4, ruido: 0.5, ataque: 0.05, esc: 1.25 }); return 1.8; },
  /** Cambio de fase de Ozmaren: el corazón de brasa que late fuerte tres veces, la Herida que se abre (roca que se raja) y su bramido. */
  jefe_fase_ozmaren(o, t, p) {
    for (let i = 0; i < 3; i++) { golpeSordo(o, t + i * 0.42, 62 * p, 26 * p, 0.9, 0.35); golpeSordo(o, t + i * 0.42 + 0.14, 54 * p, 24 * p, 0.6, 0.3); }
    voz(o, t + 0.3, 1.8, [[0, 58 * p], [0.6, 87 * p], [1.8, 52 * p]], 'o', 0.24, { dist: 2.6, vib: 3, ruido: 0.5, ataque: 0.15, esc: 1.35 });
    for (let i = 0; i < 5; i++) crujido(o, t + 0.5 + i * 0.3, 0.25, al(1200, 2600) * p, 0.08);
    return 2.4;
  },
  // ---------------- la Campana que Ahoga (jefe_campana.ts): la ola, el ancla, el aire y el tañido
  /** La ola que se levanta: el agua que retrocede y se junta (ruido que sube) y un gemido de campana que se ahoga. */
  jefe_ola_aviso(o, t, p) { { const g = gan(0, o); env(g.gain, t, 0.9, 0.45, 0.3); const f = filt('bandpass', 400 * p, 0.8, g); f.frequency.linearRampToValueAtTime(1300 * p, t + 1.1); ruido(t, t + 1.3, f, ROSA); } campanaFM(o, t + 0.1, 196 * p, 1.2, 0.08); return 1.3; },
  /** La ola que corre: un golpe de agua ancho que sigue rompiendo. */
  jefe_ola(o, t, p) { golpeSordo(o, t, 90 * p, 40 * p, 0.6, 0.4); { const g = gan(0, o); env(g.gain, t, 0.04, 0.6, 1.6); ruido(t, t + 2.0, filt('lowpass', 2200 * p, 0.5, g), ROSA); } return 2.0; },
  /** El ancla que sube: la cadena que se tensa (eslabones que chocan) y el gruñido de ella. */
  jefe_ancla_aviso(o, t, p) { for (let i = 0; i < 7; i++) golpeMetalico(o, t + i * 0.13, al(700, 1100) * p, 0.06, 0.12); voz(o, t, 1.0, [[0, 150 * p], [1.0, 200 * p]], 'a', 0.12, { dist: 1.6, vib: 4, ruido: 0.4, ataque: 0.2, esc: 0.9 }); return 1.15; },
  /** El ancla que cae: hierro contra piedra mojada y el agua que salta. */
  jefe_ancla(o, t, p) { golpeSordo(o, t, 110 * p, 36 * p, 1.0, 0.45); golpeMetalico(o, t + 0.01, 180 * p, 0.14, 0.9); { const g = gan(0, o); env(g.gain, t, 0.01, 0.4, 0.5); ruido(t, t + 0.6, filt('bandpass', 1400 * p, 0.7, g), BLANCO); } return 1.0; },
  /** La cadena que vuelve: eslabones que raspan el piso, rápidos. */
  jefe_cadena(o, t, p) { for (let i = 0; i < 16; i++) golpeMetalico(o, t + i * 0.06 + al(0, 0.02), al(900, 1500) * p, 0.05, 0.08); { const g = gan(0, o); env(g.gain, t, 0.05, 0.25, 0.6); ruido(t, t + 1.0, filt('bandpass', 2600 * p, 1.2, g), BLANCO); } return 1.1; },
  /** Te ahogas: burbujas que suben y un quejido con el agua en la boca. */
  jefe_ahogo(o, t, p) { for (let i = 0; i < 5; i++) { const g = gan(0, o), tt = t + i * 0.07; env(g.gain, tt, 0.005, 0.12, 0.06); const os = osc('sine', al(300, 600) * p, tt, tt + 0.1, g); os.frequency.exponentialRampToValueAtTime(al(900, 1400) * p, tt + 0.08); } voz(o, t + 0.1, 0.35, [[0, 180 * p], [0.35, 140 * p]], 'u', 0.07, { dist: 1.2, ruido: 0.7, ataque: 0.03 }); return 0.5; },
  /** La campana que vuelve a tener aire: un soplo y una nota alta y limpia. */
  jefe_bolsa_vuelve(o, t, p) { silbido(o, t, 500 * p, 1200 * p, 700 * p, 0.5, 0.8, 0.12, ROSA); campanaFM(o, t + 0.1, 784 * p, 1.4, 0.06); return 1.4; },
  /** El tañido que se arma: la campana mayor que se mece, cada vez más, con su zumbido que crece. */
  jefe_tanido_aviso(o, t, p) {
    for (let i = 0; i < 4; i++) campanaFM(o, t + i * 0.6, 110 * p, 0.9, 0.05 + i * 0.025);
    { const g = gan(0, o); env(g.gain, t, 2.3, 0.25, 0.3); const os = osc('sine', 55 * p, t, t + 2.7, filt('lowpass', 300 * p, 0.7, g)); os.frequency.linearRampToValueAtTime(58 * p, t + 2.6); }
    return 2.7;
  },
  /** El tañido: la campana mayor, rajada y honda, y el agua que revienta debajo. */
  jefe_tanido(o, t, p) { campanaFM(o, t, 73 * p, 5, 0.32); campanaFM(o, t + 0.005, 73 * p * 2.01, 2.5, 0.09); golpeSordo(o, t, 120 * p, 40 * p, 0.9, 0.5); { const g = gan(0, o); env(g.gain, t, 0.02, 0.5, 1.2); ruido(t, t + 1.4, filt('lowpass', 1600 * p, 0.5, g), ROSA); } return 5; },
  // ---------------- la Abadía de Santa Oria en 3D (mundo3d/guion_abadia.ts)
  /** La campana rajada: el bronce hondo, la misma nota apenas corrida que le pelea, y la rajadura que zumba. */
  ab_campana(o, t, p) { campanaFM(o, t, 61 * p, 6, 0.34); campanaFM(o, t + 0.004, 65.6 * p, 4.4, 0.2); campanaFM(o, t + 0.01, 147 * p, 2.2, 0.08); golpeSordo(o, t, 130 * p, 38 * p, 0.8, 0.4); golpeMetalico(o, t, 380 * p, 0.28, 0.9); const g = gan(0, o); env(g.gain, t, 0.01, 0.24, 1.5); const f = filt('bandpass', 620 * p, 3, g); osc('sawtooth', 61 * p, t, t + 1.7, f); osc('sawtooth', 65.6 * p, t, t + 1.7, f); return 6; },
  /** El órgano que toca solo: cuatro acordes que bajan, tubos desafinados y el aire que se escapa. */
  ab_organo(o, t, p) { ([[73.4, 146.8, 220, 293.7, 349.2], [69.3, 138.6, 207.7, 277.2, 329.6], [65.4, 130.8, 196, 261.6, 311.1], [58.3, 116.5, 174.6, 207.7, 293.7]] as const).forEach((L, i) => { const t0 = t + i * 1.35, d = i === 3 ? 3 : 1.5, g = gan(0, o); envSost(g.gain, t0, 0.12, 0.13, d, 0.5); const f = filt('lowpass', 1500 * p, 0.6, g); L.forEach((h, k) => { osc('triangle', h * p, t0, t0 + d + 0.6, f, k % 2 ? 7 : -6); osc('square', h * 2 * p, t0, t0 + d + 0.6, gan(0.16, f), k * 3 - 6); }); const a = gan(0, o); envSost(a.gain, t0, 0.05, 0.035, d, 0.4); ruido(t0, t0 + d + 0.5, filt('bandpass', 2600, 0.8, a), ROSA); }); return 7.6; },
  /** El incensario que pasa: el aire que se abre y el brasero que ruge por dentro. */
  ab_silbo(o, t, p) { silbido(o, t, 150 * p, 480 * p, 130 * p, 1.2, 1.3, 0.26, ROSA); silbido(o, t + 0.1, 700 * p, 1500 * p, 600 * p, 0.8, 2, 0.05); return 1.3; },
  /** Un alambre de campana que se corta. */
  ab_alambre(o, t, p) { const g = gan(0, o); env(g.gain, t, 0.001, 0.18, 0.55); const s = osc('triangle', 1900 * p, t, t + 0.65, g); s.frequency.exponentialRampToValueAtTime(820 * p, t + 0.55); golpeMetalico(o, t, 1500 * p, 0.16, 0.45); return 0.8; },
  /** La campana chica de vísperas, dos veces, muy arriba. */
  ab_visperas(o, t, p) { campanaFM(o, t, 523 * p, 2.6, 0.12); campanaFM(o, t + 0.95, 523 * p, 2.8, 0.09); return 3.8; },
  // ---------------- el Bosque de los Ahorcados en 3D (mundo3d/vivo_bosque.ts)
  /** Una soga con peso que roza su rama: se agarra y se suelta, de a tirones. */
  bo_soga(o, t, p) { const n = 7 + Math.floor(Math.random() * 6), g = gan(2.6, o), f = filt('bandpass', 620 * p, 6, g), f2 = filt('bandpass', 1480 * p, 9, gan(0.4, g)); let q = t; for (let i = 0; i < n; i++) { const e = gan(0, f); e.connect(f2); env(e.gain, q, 0.004, (0.25 + Math.random() * 0.5) * Math.sin(((i + 0.5) / n) * Math.PI), 0.03 + Math.random() * 0.05); osc('sawtooth', (62 + i * 5 + Math.random() * 10) * p, q, q + 0.12, e); q += 0.045 + Math.random() * 0.06; } return q - t + 0.2; },
  /** Una soga que se corta: las hebras saltan de a una y la última, de golpe. */
  bo_corta(o, t, p) { for (let i = 0; i < 5; i++) chasquido(o, t + i * 0.03 + Math.random() * 0.02, (1800 + Math.random() * 1600) * p, 3, 0.16 + i * 0.05, 0.02); chasquido(o, t + 0.18, 900 * p, 1.4, 0.7, 0.06); golpeSordo(o, t + 0.18, 210 * p, 70, 0.4, 0.14); silbido(o, t + 0.19, 900 * p, 1700 * p, 500 * p, 0.3, 2, 0.14); return 0.6; },
  /** Una esquila de oveja, chica y rajada. */
  bo_esquila(o, t, p) { const f = 1350 * p; golpeMetalico(o, t, f, 0.5, 0.42); golpeMetalico(o, t + 0.006, f * 1.07, 0.25, 0.3); if (Math.random() < 0.5) golpeMetalico(o, t + 0.11 + Math.random() * 0.1, f * 1.002, 0.07, 0.3); return 0.7; },
  /** Un pino enorme que cede: primero las fibras, después el tronco entero que se queja. */
  bo_tronco(o, t, p) { const d = 2.3, g = gan(0, o), f = filt('bandpass', 300 * p, 4, g); for (let i = 0; i < 26; i++) chasquido(o, t + d * (1 - (1 - i / 26) ** 1.7), (500 + Math.random() * 1700) * p, 2 + Math.random() * 3, 0.12 + (i / 26) * 0.4, 0.03 + Math.random() * 0.04); g.gain.setValueAtTime(EPS, t); g.gain.linearRampToValueAtTime(0.5, t + d * 0.8); g.gain.exponentialRampToValueAtTime(EPS, t + d + 0.4); f.frequency.linearRampToValueAtTime(760 * p, t + d); osc('sawtooth', 46 * p, t, t + d + 0.45, f).frequency.linearRampToValueAtTime(96 * p, t + d); ruido(t, t + d + 0.4, filt('lowpass', 500, 0.7, gan(0.25, g)), ROSA); return d + 0.5; },
  /** Y cae: el golpe en la tierra, lo que devuelve el barranco y las ramas que se siguen quebrando. */
  bo_derrumba(o, t, p) { golpeSordo(o, t, 96 * p, 24, 1.2, 0.9); golpeSordo(o, t + 0.42, 70 * p, 26, 0.4, 0.8); const g = gan(0, o); env(g.gain, t, 0.004, 0.8, 1.1); ruido(t, t + 1.3, filt('lowpass', 760 * p, 0.6, g), ROSA); for (let i = 0; i < 16; i++) chasquido(o, t + 0.05 + Math.random() ** 2 * 1.6, (420 + Math.random() * 1500) * p, 2.4, 0.4 * (1 - i / 18), 0.05); return 2.2; },
  /** El agua que cae sin parar (un trozo de tres segundos: se encima con el que sigue). */
  bo_cascada(o, t, p) { const d = 3, g = gan(0, o); g.gain.setValueAtTime(EPS, t); g.gain.linearRampToValueAtTime(0.3, t + 0.8); g.gain.setValueAtTime(0.3, t + d - 0.8); g.gain.linearRampToValueAtTime(EPS, t + d); ruido(t, t + d, filt('lowpass', 900 * p, 0.5, g), ROSA); ruido(t, t + d, filt('bandpass', 2600 * p, 0.7, gan(0.32, g))); return d; },
  /** Cambio de fase de la Campana: tres campanadas hondas, el mar que entra y su voz bajo el agua. */
  jefe_fase_campana(o, t, p) {
    for (let i = 0; i < 3; i++) campanaFM(o, t + i * 0.7, 82 * p, 2.2, 0.16);
    { const g = gan(0, o); env(g.gain, t + 0.3, 0.8, 0.45, 1.2); ruido(t + 0.3, t + 2.6, filt('lowpass', 900 * p, 0.6, g), ROSA); }
    voz(o, t + 0.4, 1.8, [[0, 220 * p], [0.9, 196 * p], [1.8, 165 * p]], 'o', 0.12, { dist: 1.2, vib: 5, ruido: 0.4, ataque: 0.2, esc: 0.9 });
    return 2.6;
  },
  // ---------------- Aun-Saar, el Dios Sediento (jefe_aunsaar.ts): los halos, el dedo de oro, la Escalera, la copa
  /** Los halos que se sueltan: notas altas de cristal que suben, una por halo. */
  jefe_halos_aviso(o, t, p) { for (let i = 0; i < 3; i++) campanaFM(o, t + i * 0.18, (880 + i * 220) * p, 0.8, 0.05); silbido(o, t, 600 * p, 1800 * p, 900 * p, 0.9, 1.2, 0.08, ROSA); return 1.0; },
  /** Los halos que ruedan: un zumbido de oro que va y vuelve. */
  jefe_halos(o, t, p) { const g = gan(0, o); env(g.gain, t, 0.1, 0.25, 0.8); const os = osc('triangle', 440 * p, t, t + 2.4, filt('bandpass', 1400 * p, 2, g)); os.frequency.linearRampToValueAtTime(660 * p, t + 1.1); os.frequency.linearRampToValueAtTime(420 * p, t + 2.3); return 2.4; },
  /** El dedo que se alza: un coro grave que abre la boca y la luz que se junta. */
  jefe_dedo_aviso(o, t, p) { voz(o, t, 1.2, [[0, 98 * p], [1.2, 131 * p]], 'a', 0.13, { dist: 1.3, vib: 3, ruido: 0.3, ataque: 0.3, esc: 1.2 }); silbido(o, t + 0.3, 1200 * p, 3000 * p, 2400 * p, 0.9, 2, 0.05, BLANCO); return 1.2; },
  /** El dedo que cae: un golpe de luz (seco y brillante) con la campana de oro encima. */
  jefe_dedo(o, t, p) { golpeSordo(o, t, 140 * p, 50 * p, 0.8, 0.35); golpeMetalico(o, t, 1320 * p, 0.1, 0.9); campanaFM(o, t, 330 * p, 1.4, 0.08); return 1.4; },
  /** La Escalera que cruje arriba: piedra de oro que se suelta, losa tras losa, y un zumbido que baja. */
  jefe_escalera_aviso(o, t, p) {
    for (let i = 0; i < 8; i++) crujido(o, t + 0.2 + i * 0.28, 0.2, al(1200, 2600) * p, 0.06);
    { const g = gan(0, o); env(g.gain, t, 2.3, 0.3, 0.3); const os = osc('sawtooth', 82 * p, t, t + 2.7, filt('lowpass', 400 * p, 0.8, g)); os.frequency.linearRampToValueAtTime(55 * p, t + 2.6); }
    return 2.7;
  },
  /** Una losa de oro que cae. */
  jefe_losa(o, t, p) { golpeSordo(o, t, 100 * p, 40 * p, 0.7, 0.3); golpeMetalico(o, t, 520 * p, 0.06, 0.4); return 0.5; },
  /** La copa que alza: un trago largo de algo espeso y el coro que respira. */
  jefe_trago_aviso(o, t, p) { { const g = gan(0, o); env(g.gain, t, 1.6, 0.35, 0.4); const f = filt('bandpass', 1200 * p, 1.2, g); f.frequency.linearRampToValueAtTime(300 * p, t + 2.0); ruido(t, t + 2.1, f, ROSA); } for (let i = 0; i < 4; i++) golpeSordo(o, t + 0.4 + i * 0.4, 60 * p, 28 * p, 0.3, 0.25); return 2.1; },
  /** Bebe: un suspiro de oro hondo y la campana que suena sola. */
  jefe_trago(o, t, p) { voz(o, t, 1.2, [[0, 131 * p], [1.2, 98 * p]], 'o', 0.16, { dist: 1.3, vib: 3, ruido: 0.4, ataque: 0.1, esc: 1.25 }); campanaFM(o, t + 0.2, 196 * p, 3, 0.1); return 3; },
  /** La copa que se derrama: gotas espesas y un quejido. */
  jefe_copa_vuelca(o, t, p) { for (let i = 0; i < 6; i++) golpeSordo(o, t + i * 0.08, al(200, 320) * p, 80 * p, 0.2, 0.1); voz(o, t + 0.1, 0.6, [[0, 147 * p], [0.6, 110 * p]], 'a', 0.1, { dist: 1.6, vib: 4, ruido: 0.5, ataque: 0.05, esc: 1.2 }); return 0.8; },
  /** Cambio de fase del dios: un acorde de coro enorme que sube y la campana del cielo. */
  jefe_fase_aun(o, t, p) {
    for (const [f, v] of [[65, 0.16], [98, 0.12], [131, 0.1]] as [number, number][]) voz(o, t, 2.4, [[0, f * p], [1.2, f * 1.06 * p], [2.4, f * p]], 'a', v, { dist: 1.2, vib: 3, ruido: 0.3, ataque: 0.5, esc: 1.3 });
    campanaFM(o, t + 0.6, 98 * p, 4, 0.14);
    return 2.8;
  },
  /** El dios se arma: piedras que se encajan cada vez más seguido, el coro que crece y el golpe que lo cierra (el de verdad está grabado: hornear/sonido/jefes.py). */
  jefe_dios_arma(o, t, p) {
    for (let i = 0; i < 14; i++) crujido(o, t + 0.3 + 1.86 * (1 - (1 - i / 14) ** 1.7), 0.09, al(700, 2200) * p, 0.05 + i * 0.006);
    voz(o, t, 2.3, [[0, 55 * p], [2.3, 65 * p]], 'o', 0.14, { dist: 1.3, vib: 3, ruido: 0.3, ataque: 1.6, esc: 1.3 }); golpeSordo(o, t + 2.24, 110 * p, 34 * p, 1.0, 0.6); campanaFM(o, t + 2.24, 220 * p, 2.4, 0.14); return 4.2;
  },
  /** El dios se rompe: la raja, los pedazos que caen de a uno y el coro que se queda sin aire. */
  jefe_dios_cae(o, t, p) {
    golpeSordo(o, t, 130 * p, 40 * p, 0.9, 0.5); for (let i = 0; i < 10; i++) { const tt = t + 0.28 + i * 0.11 + al(0, 0.05); golpeSordo(o, tt, al(120, 200) * p, 60 * p, 0.35, 0.12); crujido(o, tt, 0.08, al(900, 2400) * p, 0.06); }
    for (let i = 0; i < 4; i++) campanaFM(o, t + 0.5 + i * 0.19, (1175 - i * 120) * p, 1.2, 0.04); voz(o, t + 0.1, 2.4, [[0, 110 * p], [2.4, 55 * p]], 'a', 0.14, { dist: 1.3, vib: 4, ruido: 0.5, ataque: 0.1, esc: 1.3 }); return 4;
  },
  // ---------------- el Libro de Odrán (síntesis, sin archivos)
  /** Abrir el libro: el broche que suelta, el cuero que cruje al doblar el lomo y el golpe sordo de la tapa sobre la mesa. */
  libro_abrir(o, t, p) {
    chasquido(o, t, 2400 * p, 8, 0.35, 0.02); chasquido(o, t + 0.03, 1700 * p, 6, 0.2, 0.03);
    // el crujido del cuero: ruido en banda angosta a tirones
    for (let i = 0; i < 7; i++) { const tt = t + 0.12 + i * al(0.035, 0.06), g = gan(0, o); env(g.gain, tt, 0.004, al(0.12, 0.28), al(0.03, 0.06)); ruido(tt, tt + 0.1, filt('bandpass', al(500, 900) * p, 6, g), MARRON); }
    // la hoja de guarda que se despega y el aire que mueve la tapa
    silbido(o, t + 0.35, 380 * p, 900 * p, 300 * p, 0.42, 0.8, 0.18, ROSA);
    golpeSordo(o, t + 0.78, 110 * p, 55 * p, 0.55, 0.22); ruido(t + 0.78, t + 0.92, filt('lowpass', 700, 0.7, (() => { const g = gan(0, o); env(g.gain, t + 0.78, 0.003, 0.25, 0.12); return g; })()), ROSA);
    return 1.1;
  },
  /** Cerrar: el aire que sale de entre las hojas y la tapa que cae. */
  libro_cerrar(o, t, p) {
    silbido(o, t, 900 * p, 500 * p, 260 * p, 0.22, 0.7, 0.16, ROSA);
    golpeSordo(o, t + 0.2, 130 * p, 60 * p, 0.6, 0.18);
    { const g = gan(0, o); env(g.gain, t + 0.2, 0.002, 0.3, 0.08); ruido(t + 0.2, t + 0.32, filt('bandpass', 1400 * p, 1.2, g), BLANCO); }
    return 0.6;
  },
  /** Pasar la hoja: el roce del papel (ruido que sube y baja por una banda que se abre), un chasquido del borde y el aire. */
  libro_pagina(o, t, p) {
    const dur = al(0.26, 0.34), g = gan(0, o); g.gain.setValueAtTime(EPS, t);
    g.gain.linearRampToValueAtTime(al(0.2, 0.28), t + dur * 0.35); g.gain.linearRampToValueAtTime(al(0.08, 0.12), t + dur * 0.7); g.gain.exponentialRampToValueAtTime(EPS, t + dur);
    const b = filt('bandpass', 1800 * p, 0.9, g); b.frequency.linearRampToValueAtTime(4200 * p, t + dur * 0.4); b.frequency.linearRampToValueAtTime(2400 * p, t + dur);
    const am = gan(0.8, b); temblor(am.gain, t, t + dur, 45, 0.35); ruido(t, t + dur + 0.05, am, ROSA);
    chasquido(o, t + dur * 0.55, 3200 * p, 4, 0.12, 0.015);
    silbido(o, t + dur * 0.2, 300 * p, 700 * p, 250 * p, dur * 0.8, 0.6, 0.08, ROSA);
    return dur + 0.1;
  },
  /** La pluma que rasca: dos o tres raspones cortos y finos, con el golpecito de la punta. */
  libro_pluma(o, t, p) {
    let tt = t;
    for (let i = 0; i < 2 + Math.floor(Math.random() * 2); i++) {
      const d = al(0.03, 0.07), g = gan(0, o); env(g.gain, tt, 0.003, al(0.05, 0.1), d);
      const b = filt('bandpass', al(3500, 6000) * p, al(3, 6), g); b.frequency.linearRampToValueAtTime(al(2500, 5000) * p, tt + d);
      ruido(tt, tt + d + 0.02, b, BLANCO); tt += d + al(0.01, 0.04);
    }
    chasquido(o, t, 5200 * p, 10, 0.04, 0.008);
    return tt - t + 0.05;
  },
  /** La hoja que late: un latido grave, lub-dub, apagado como bajo la piel. */
  libro_latido(o, t) { latidoGolpe(o, t, 0.5); latidoGolpe(o, t + 0.23, 0.34); return 0.7; },
  /** La carta que arde: chisporroteo de papel seco y el soplo de la llama. */
  libro_arde(o, t, p) {
    for (let i = 0; i < 6; i++) chasquido(o, t + al(0, 0.16), al(1800, 4800) * p, al(4, 9), al(0.06, 0.16), al(0.005, 0.02));
    { const g = gan(0, o); env(g.gain, t, 0.04, 0.12, 0.2); ruido(t, t + 0.3, filt('bandpass', 700 * p, 0.7, g), ROSA); }
    return 0.35;
  },
  /** Piel de lobo: los huesos se rompen y se acomodan y el lobo aúlla en el bosque, y otro le contesta lejos. */
  forma_lobo(o, t, p) { huesosCambian(o, t, 0.42, 9, 0.7); aullido(o, t + 0.32, p, 0.18); return 4.2; },
  /** Piel de oso: los huesos crujen más graves, el oso resopla y el gruñido sube a rugido. */
  forma_oso(o, t, p) { huesosCambian(o, t, 0.46, 10, 0.75, 1.5); grunidoOso(o, t + 0.22, p, 0.4); return 2.2; },
  /** De vuelta a hombre: los huesos vuelven a su sitio, algo húmedo, y el hombre traga aire de golpe y lo suelta gimiendo. */
  forma_hombre(o, t, p) {
    huesosCambian(o, t, 0.5, 6, 0.55, 1.15); chapoteo(o, t + 0.12, p * 1.1, false);
    // el jadeo: aire que entra por la boca abierta (ruido por formantes de a, que sube) ...
    { const g = gan(0, o); envSost(g.gain, t + 0.44, 0.06, 0.2, 0.16, 0.08); const b = bocaQueCambia(g, t + 0.44, [[0, 'a', 1.05], [0.25, 'e', 1.1]], [4, 6, 9], [1, 0.5, 0.3]); ruido(t + 0.44, t + 0.8, b, ROSA); }
    // ... y lo suelta en un gemido grave, mitad voz y mitad aire
    { const t1 = t + 0.74, g = gan(0, o); envSost(g.gain, t1, 0.05, 0.4, 0.3, 0.35);
      const b = bocaQueCambia(g, t1, [[0, 'o', 1], [0.5, 'u', 0.95]], [5, 8, 12], [1, 0.5, 0.2]);
      const s = oscOnda(ondaDe('hombre', [1, 0.5, 0.33, 0.25, 0.18, 0.12, 0.08]), 128 * p, t1, t1 + 0.8, gan(0.35, b)); s.frequency.linearRampToValueAtTime(112 * p, t1 + 0.2); s.frequency.exponentialRampToValueAtTime(84 * p, t1 + 0.65);
      temblor(s.frequency, t1, t1 + 0.8, 9, 3);
      ruido(t1, t1 + 0.8, gan(0.9, b), ROSA); }
    return 1.5;
  },
  /**
   * Festín de tumba: el sorbo largo (ruido que barre hacia arriba por una banda que se angosta, a tragos que no son
   * parejos), burbujas que revientan con su tono que sube, lo líquido grave por debajo, el trago que cierra la garganta y
   * el latido grave del pecho cuando llega (lub-dub a los 0,3 y 0,52 s, con el chorro y el latido de render/poderes_vivos.ts).
   */
  festin(o, t, p) {
    const dur = 0.78;
    // el sorbo: cuatro tirones con su hueco, la banda sube de 380 a 1100 y se angosta
    const g = gan(0, o); g.gain.setValueAtTime(EPS, t);
    let tt = t; const tirones = [al(0.1, 0.14), al(0.14, 0.2), al(0.12, 0.16), al(0.16, 0.22)];
    for (const d of tirones) { g.gain.linearRampToValueAtTime(al(0.27, 0.38), tt + d * 0.3); g.gain.linearRampToValueAtTime(al(0.08, 0.14), tt + d); tt += d + al(0.015, 0.04); }
    g.gain.exponentialRampToValueAtTime(EPS, tt + 0.06);
    const b = filt('bandpass', 380 * p, 3, g); b.frequency.exponentialRampToValueAtTime(1100 * p, t + dur * 0.8); b.frequency.exponentialRampToValueAtTime(760 * p, tt);
    b.Q.linearRampToValueAtTime(7, t + dur * 0.8);
    const am = gan(0.6, b); temblor(am.gain, t, tt + 0.1, 60, 0.4); ruido(t, tt + 0.1, am, ROSA);
    // lo líquido grave, con los mismos tirones
    const gl = gan(0.55, g); ruido(t, tt + 0.1, filt('lowpass', 260, 1, gl), MARRON);
    // las burbujas: regadas pero más juntas en cada tirón
    let tb = t + 0.02;
    for (let i = 0; i < 18 && tb < tt; i++) { burbuja(o, tb, al(320, 1150) * p, al(0.08, 0.22)); tb += Math.random() < 0.35 ? al(0.008, 0.02) : al(0.03, 0.07); }
    // el trago: la garganta que se cierra (un tono que cae) con su golpecito
    { const t2 = tt + 0.02, gt = gan(0, o); env(gt.gain, t2, 0.006, 0.4, 0.09); const s = osc('sine', 190 * p, t2, t2 + 0.14, filt('lowpass', 700, 0.8, gt)); s.frequency.exponentialRampToValueAtTime(85 * p, t2 + 0.09); golpeHumedo(o, t2 + 0.01, 300 * p, 0.12); }
    // el latido: lub (grave) y dub (más corto y un poco más agudo), dos veces
    for (const [dt, k] of [[0.3, 1], [0.52, 0.78]] as [number, number][]) {
      latidoGolpe(o, t + dt, 0.62 * k);
      const gd = gan(0, o), t3 = t + dt + 0.13; env(gd.gain, t3, 0.006, 0.42 * k, 0.12);
      const s = osc('sine', 78, t3, t3 + 0.18, filt('lowpass', 220, 0.7, gd)); s.frequency.exponentialRampToValueAtTime(48, t3 + 0.12);
    }
    return 1.1;
  },
  golpe_carne(o, t, p) {
    golpeSordo(o, t, 150 * p, 45 * p, 0.9, 0.16);
    silbido(o, t, 1100 * p, 700 * p, 280 * p, 0.11, 1.2, 0.6);
    return 0.25;
  },
  golpe_metal(o, t, p) {
    golpeMetalico(o, t, 520 * p, 1, 0.45);
    golpeSordo(o, t, 180 * p, 80, 0.4, 0.08);
    return 0.5;
  },
  /** Las placas del templario al pisar: el hierro que asienta con el peso y las láminas de los hombros que contestan medio paso tarde. */
  placas(o, t, p) {
    golpeSordo(o, t, 150 * p, 62 * p, 0.16, 0.05); golpeMetalico(o, t, 1480 * p, 0.1, 0.045); golpeMetalico(o, t + 0.012, 2350 * p, 0.06, 0.03); chasquido(o, t, 3100 * p, 5, 0.1, 0.018);
    for (const d of [0.062, 0.088, 0.121]) golpeMetalico(o, t + d + Math.random() * 0.012, (1900 + Math.random() * 1300) * p, 0.045, 0.028);
    return 0.25;
  },
  golpe_hueso(o, t, p) {
    chasquido(o, t, 2300 * p, 6, 0.9, 0.035);
    chasquido(o, t + 0.022, 1500 * p, 5, 0.6, 0.05);
    golpeSordo(o, t, 620 * p, 240 * p, 0.35, 0.07);
    return 0.15;
  },
  tajo(o, t, p) {
    silbido(o, t, 450 * p, 2800 * p, 650 * p, 0.28, 1.6, 0.55);
    silbido(o, t + 0.02, 900 * p, 4500 * p, 1500 * p, 0.2, 3, 0.15);
    return 0.32;
  },
  flecha(o, t, p) {
    silbido(o, t, 4200 * p, 3200 * p, 1600 * p, 0.2, 2.5, 0.35);
    const g = gan(0, o);
    env(g.gain, t, 0.002, 0.18, 0.13);
    osc('triangle', 330 * p, t, t + 0.18, filt('lowpass', 1500, 1, g));
    return 0.22;
  },
  virote(o, t, p) {
    golpeSordo(o, t, 240 * p, 80 * p, 0.6, 0.1);
    const g = gan(0, o);
    env(g.gain, t, 0.002, 0.25, 0.22);
    osc('sawtooth', 110 * p, t, t + 0.25, filt('lowpass', 700, 2, g));
    chasquido(o, t, 2200 * p, 2, 0.4, 0.06);
    silbido(o, t + 0.01, 3000 * p, 2400 * p, 1200 * p, 0.16, 2, 0.2);
    return 0.28;
  },
  fuego_lanzar(o, t, p) {
    const g = gan(0, o);
    g.gain.setValueAtTime(EPS, t);
    g.gain.exponentialRampToValueAtTime(0.7, t + 0.08);
    g.gain.exponentialRampToValueAtTime(EPS, t + 0.55);
    const f = filt('lowpass', 400 * p, 1.5, g);
    f.frequency.exponentialRampToValueAtTime(2400 * p, t + 0.2);
    f.frequency.exponentialRampToValueAtTime(500 * p, t + 0.55);
    ruido(t, t + 0.6, f, ROSA);
    crepitar(o, t, 0.5, 7, 0.35);
    return 0.6;
  },
  fuego_impacto(o, t, p) {
    const g = gan(0, o);
    env(g.gain, t, 0.005, 0.9, 0.6);
    const f = filt('lowpass', 3200 * p, 0.8, g);
    f.frequency.exponentialRampToValueAtTime(160, t + 0.6);
    ruido(t, t + 0.7, f, ROSA);
    golpeSordo(o, t, 95 * p, 35, 0.8, 0.4);
    crepitar(o, t + 0.05, 0.6, 9, 0.3);
    return 0.75;
  },
  hielo_lanzar(o, t, p) {
    for (let i = 0; i < 6; i++) {
      const tt = t + Math.random() * 0.16;
      const g = gan(0, o);
      env(g.gain, tt, 0.003, 0.1, al(0.15, 0.35));
      osc('sine', al(1800, 4200) * p, tt, tt + 0.4, g);
    }
    silbido(o, t, 5000, 8000, 6000, 0.32, 1, 0.12);
    return 0.5;
  },
  hielo_impacto(o, t, p) {
    for (let i = 0; i < 9; i++) {
      chasquido(o, t + Math.random() * 0.12, al(2500, 7500) * p, 10, al(0.3, 0.7), al(0.03, 0.12));
    }
    const g = gan(0, o);
    env(g.gain, t, 0.001, 0.12, 0.4);
    osc('sine', 2637 * p, t, t + 0.45, g);
    osc('sine', 3951 * p, t, t + 0.45, g);
    golpeSordo(o, t, 200 * p, 90, 0.4, 0.1);
    return 0.5;
  },
  rayo(o, t, p) {
    const dur = 0.45;
    const g = gan(0, o);
    env(g.gain, t, 0.003, 0.45, dur);
    const hp = filt('highpass', 700, 0.7, g);
    const s = osc('sawtooth', 120, t, t + dur + 0.05, dist(8, hp));
    for (let x = 0; x < dur; x += 0.018) s.frequency.setValueAtTime(al(50, 420) * p, t + x);
    const gn = gan(0, o);
    const hp2 = filt('highpass', 2500, 0.7, gn);
    ruido(t, t + dur + 0.05, hp2);
    gn.gain.setValueAtTime(0, t);
    for (let x = 0; x < dur; x += 0.014) gn.gain.setValueAtTime(Math.random() < 0.6 ? al(0.1, 0.5) * (1 - x / dur) : 0, t + x);
    gn.gain.setValueAtTime(0, t + dur);
    return dur + 0.1;
  },
  veneno(o, t, p) {
    for (let i = 0; i < 8; i++) {
      const tt = t + Math.random() * 0.5;
      const g = gan(0, o);
      env(g.gain, tt, 0.004, 0.22, 0.06);
      const s = osc('sine', al(160, 300) * p, tt, tt + 0.09, g);
      s.frequency.exponentialRampToValueAtTime(al(450, 800) * p, tt + 0.06);
    }
    const g = gan(0, o);
    env(g.gain, t, 0.05, 0.15, 0.45);
    ruido(t, t + 0.55, filt('lowpass', 700, 3, g), ROSA);
    return 0.6;
  },
  sombra(o, t, p) {
    const g = gan(0, o);
    g.gain.setValueAtTime(EPS, t);
    g.gain.exponentialRampToValueAtTime(0.5, t + 0.35);
    g.gain.exponentialRampToValueAtTime(EPS, t + 0.7);
    const f = filt('lowpass', 150, 4, g);
    f.frequency.exponentialRampToValueAtTime(900 * p, t + 0.35);
    f.frequency.exponentialRampToValueAtTime(100, t + 0.7);
    osc('sawtooth', 55 * p, t, t + 0.75, f);
    osc('sawtooth', 58.3 * p, t, t + 0.75, f);
    const gn = gan(0, o);
    gn.gain.setValueAtTime(EPS, t);
    gn.gain.exponentialRampToValueAtTime(0.15, t + 0.4);
    gn.gain.exponentialRampToValueAtTime(EPS, t + 0.7);
    ruido(t, t + 0.75, filt('bandpass', 420, 3, gn), ROSA);
    return 0.8;
  },
  luz(o, t, p) {
    const notas = [880, 1320, 1760, 2640];
    notas.forEach((f, i) => {
      const tt = t + i * 0.035;
      const g = gan(0, o);
      env(g.gain, tt, 0.03, 0.12, 0.9);
      osc('sine', f * p, tt, tt + 1, g);
    });
    silbido(o, t, 6000, 9000, 7000, 0.6, 1, 0.06);
    return 1.1;
  },
  explosion(o, t, p) {
    const g = gan(0, o);
    env(g.gain, t, 0.004, 1, 1.3);
    const f = filt('lowpass', 1400 * p, 0.7, g);
    f.frequency.exponentialRampToValueAtTime(70, t + 1.1);
    ruido(t, t + 1.4, dist(3, f), MARRON);
    const gb = gan(0, o);
    env(gb.gain, t, 0.003, 0.5, 0.5);
    ruido(t, t + 0.6, filt('lowpass', 2500, 0.7, gb), ROSA);
    golpeSordo(o, t, 75 * p, 28, 1, 0.7);
    crepitar(o, t + 0.1, 0.8, 8, 0.25);
    return 1.5;
  },
  nova(o, t, p) {
    const g = gan(0, o);
    env(g.gain, t, 0.02, 0.6, 0.6);
    const b = filt('bandpass', 300, 2, g);
    b.frequency.exponentialRampToValueAtTime(5000 * p, t + 0.5);
    ruido(t, t + 0.7, b, ROSA);
    const gs = gan(0, o);
    env(gs.gain, t, 0.01, 0.12, 0.5);
    const s = osc('triangle', 200 * p, t, t + 0.6, gs);
    s.frequency.exponentialRampToValueAtTime(1300 * p, t + 0.5);
    golpeSordo(o, t, 120 * p, 50, 0.5, 0.25);
    return 0.75;
  },
  invocar(o, t, p) {
    const g = gan(0, o);
    g.gain.setValueAtTime(EPS, t);
    g.gain.exponentialRampToValueAtTime(0.4, t + 0.55);
    g.gain.exponentialRampToValueAtTime(EPS, t + 1.1);
    const f = filt('lowpass', 200, 3, g);
    f.frequency.exponentialRampToValueAtTime(1800 * p, t + 0.8);
    const a = osc('sawtooth', 82 * p, t, t + 1.15, f);
    const b = osc('sawtooth', 123 * p, t, t + 1.15, f, 8);
    const c = osc('sawtooth', 87 * p, t, t + 1.15, f, -6);
    for (const s of [a, b, c]) s.frequency.exponentialRampToValueAtTime(s.frequency.value * 1.5, t + 1);
    silbido(o, t, 300, 1200, 400, 1, 2, 0.1, ROSA);
    return 1.2;
  },
  grito_guerra(o, t, p) {
    voz(o, t, 0.75, [[0, 140 * p], [0.15, 185 * p], [0.5, 170 * p], [0.75, 120 * p]], 'a', 0.55, { dist: 4, vib: 5.5, ruido: 0.15 });
    return 0.85;
  },
  curar(o, t, p) {
    const semis = [0, 7, 12, 16, 19];
    semis.forEach((s, i) => {
      const tt = t + i * 0.08;
      const g = gan(0, o);
      env(g.gain, tt, 0.04, 0.12, 0.7);
      osc('sine', 523 * p * Math.pow(2, s / 12), tt, tt + 0.8, g);
      osc('triangle', 523 * p * Math.pow(2, s / 12) * 2, tt, tt + 0.8, gan(0.15, g));
    });
    silbido(o, t, 3000, 7000, 5000, 0.8, 1, 0.05);
    return 1.2;
  },
  bloqueo(o, t, p) {
    golpeMetalico(o, t, 720 * p, 0.8, 0.18);
    golpeSordo(o, t, 160 * p, 70, 0.6, 0.09);
    return 0.25;
  },
  muerte_monstruo(o, t, p) {
    voz(o, t, 0.85, [[0, 210 * p], [0.2, 170 * p], [0.85, 55 * p]], 'o', 0.5, { dist: 3, am: 22, ruido: 0.3 });
    golpeSordo(o, t + 0.6, 110, 45, 0.5, 0.25);
    return 1;
  },
  muerte_esqueleto(o, t, p) {
    for (let i = 0; i < 10; i++) {
      const tt = t + i * al(0.03, 0.07);
      chasquido(o, tt, al(1300, 3200) * p * (1 - i * 0.04), 6, al(0.3, 0.7), al(0.02, 0.05));
    }
    golpeSordo(o, t + 0.55, 300 * p, 120, 0.35, 0.08);
    chasquido(o, t + 0.56, 900, 2, 0.4, 0.06);
    return 0.75;
  },
  muerte_heroe(o, t, p) {
    voz(o, t, 1.3, [[0, 140 * p], [0.2, 130 * p], [1.3, 62 * p]], 'o', 0.4, { vib: 4, ruido: 0.25, ataque: 0.06 });
    golpeSordo(o, t + 0.2, 70, 30, 0.9, 1);
    campanaFM(o, t + 0.25, 98, 3, 0.35);
    return 3.4;
  },
  dolor_heroe(o, t, p) {
    voz(o, t, 0.24, [[0, 175 * p], [0.05, 190 * p], [0.24, 115 * p]], elegir(['a', 'e']), 0.45, { ruido: 0.2, ataque: 0.012 });
    return 0.3;
  },
  grunido(o, t, p) {
    voz(o, t, 0.55, [[0, 85 * p], [0.3, 95 * p], [0.55, 70 * p]], 'o', 0.55, { am: 28, dist: 2, ruido: 0.3 });
    return 0.6;
  },
  chillido(o, t, p) {
    const g = gan(0, o);
    g.gain.setValueAtTime(EPS, t);
    g.gain.exponentialRampToValueAtTime(0.28, t + 0.04);
    g.gain.exponentialRampToValueAtTime(EPS, t + 0.45);
    const b = filt('bandpass', 2200 * p, 2, g);
    const s = osc('sawtooth', 1100 * p, t, t + 0.5, dist(2, b));
    s.frequency.linearRampToValueAtTime(1550 * p, t + 0.12);
    s.frequency.exponentialRampToValueAtTime(700 * p, t + 0.45);
    lfo(32, 60, s.frequency, t, t + 0.5);
    return 0.5;
  },
  rugido_jefe(o, t, p) {
    const dur = 1.7;
    const fin = t + dur + 0.1;
    const g = gan(0, o);
    g.gain.setValueAtTime(EPS, t);
    g.gain.exponentialRampToValueAtTime(0.7, t + 0.12);
    g.gain.setValueAtTime(0.7, t + 0.9);
    g.gain.exponentialRampToValueAtTime(EPS, t + dur);
    const am = gan(0.6, g);
    lfo(17, 0.4, am.gain, t, fin);
    const b1 = filt('bandpass', 300, 3, am);
    b1.frequency.linearRampToValueAtTime(850, t + 0.4);
    b1.frequency.exponentialRampToValueAtTime(320, t + dur);
    const b2 = filt('bandpass', 1100, 5, gan(0.5, am));
    const d = dist(5, b1);
    d.connect(b2);
    for (const f of [60, 63.5, 91]) {
      const s = osc('sawtooth', f * p, t, fin, d);
      s.frequency.linearRampToValueAtTime(f * p * 1.15, t + 0.4);
      s.frequency.exponentialRampToValueAtTime(f * p * 0.75, t + dur);
    }
    const gn = gan(0.5, d);
    ruido(t, fin, gn, ROSA);
    golpeSordo(o, t, 60, 30, 0.7, 0.8);
    return dur + 0.2;
  },
  paso(o, t, p) {
    const g = gan(0, o);
    env(g.gain, t, 0.002, 0.3, 0.06);
    ruido(t, t + 0.08, filt('lowpass', 650 * p, 1, g), ROSA);
    golpeSordo(o, t, 110 * p, 60, 0.2, 0.05);
    return 0.1;
  },
  oro(o, t, p) {
    let tt = t;
    for (let i = 0; i < 3; i++) {
      const f = al(2600, 3600) * p;
      const g = gan(0, o);
      env(g.gain, tt, 0.001, 0.12, 0.14);
      osc('sine', f, tt, tt + 0.18, g);
      osc('sine', f * 2.42, tt, tt + 0.18, gan(0.4, g));
      tt += al(0.04, 0.09);
    }
    return 0.4;
  },
  objeto_cae(o, t, p) {
    golpeSordo(o, t, 170 * p, 70, 0.5, 0.1);
    chasquido(o, t, 1300 * p, 1.5, 0.3, 0.05);
    return 0.15;
  },
  // ---------------- el Camposanto en 3D (mundo3d/guion_camposanto.ts)
  /** La campanilla de una tumba: alguien, abajo, tira de la cuerda a los apurones. */
  campanilla(o, t, p) { const n = 4 + Math.floor(Math.random() * 4), f = 2150 * p; let q = t; for (let i = 0; i < n; i++) { const v = 0.12 * (0.7 + Math.random() * 0.5) * (1 - (i / n) * 0.35); golpeMetalico(o, q, f * (1 + (Math.random() - 0.5) * 0.012), v, 0.55); golpeMetalico(o, q + 0.004, f * 1.505, v * 0.42, 0.3); chasquido(o, q, 5200 * p, 4, 0.05, 0.008); q += 0.075 + Math.random() * 0.075; } return q - t + 0.7; },
  /** La campana muda: lo que se siente cuando debería sonar. El aire que se aprieta, el pecho que se hunde y el oído que pita. */
  campana_muda(o, t, p) { golpeSordo(o, t, 74 * p, 19, 1.5, 1.5); golpeSordo(o, t + 0.05, 41 * p, 17, 1.1, 2.1); const g = gan(0, o); g.gain.setValueAtTime(EPS, t); g.gain.linearRampToValueAtTime(0.34, t + 0.16); g.gain.exponentialRampToValueAtTime(EPS, t + 1.5); ruido(t, t + 1.6, filt('lowpass', 150 * p, 0.8, g), MARRON); const h = gan(0, o); h.gain.setValueAtTime(EPS, t + 0.25); h.gain.linearRampToValueAtTime(0.014, t + 0.9); h.gain.linearRampToValueAtTime(EPS, t + 3.4); osc('sine', 3180 * p, t + 0.25, t + 3.5, h); osc('sine', 3187 * p, t + 0.25, t + 3.5, h); silbido(o, t, 900 * p, 260 * p, 70 * p, 0.7, 0.8, 0.12, ROSA); return 3.6; },
  /** La tierra que se abre desde abajo: rasca, empuja, cruje la tapa y cae todo para los lados. */
  tumba_abre(o, t, p) { for (let i = 0; i < 16; i++) { const q = t + 0.08 + (i / 16) * 1.35 + Math.random() * 0.05; chasquido(o, q, (240 + Math.random() * 620) * p, 1.2, 0.12 + (i / 16) * 0.3, 0.05); if (i % 4 === 1) golpeSordo(o, q, (120 + Math.random() * 40) * p, 52, 0.24 + i * 0.02, 0.12); } const g = gan(0, o); env(g.gain, t + 1.46, 0.004, 0.62, 0.7); ruido(t + 1.46, t + 2.4, filt('lowpass', 620 * p, 0.7, g), ROSA); golpeSordo(o, t + 1.46, 128 * p, 34, 0.95, 0.4); chasquido(o, t + 1.47, 760 * p, 1.1, 0.7, 0.09); chasquido(o, t + 1.52, 1250 * p, 2, 0.4, 0.06); return 2.7; },
  /** El sello de la Abadesa: se calienta, revienta, y detrás se van las cadenas y las tablas. */
  sello_oria(o, t, p) { const g = gan(0, o); g.gain.setValueAtTime(EPS, t); g.gain.linearRampToValueAtTime(0.24, t + 1.05); g.gain.exponentialRampToValueAtTime(EPS, t + 1.2); const f = filt('bandpass', 500 * p, 2.4, g); f.frequency.setValueAtTime(420 * p, t); f.frequency.exponentialRampToValueAtTime(3200 * p, t + 1.1); ruido(t, t + 1.2, f); osc('sine', 58 * p, t, t + 1.2, gan(0.5, g)); golpeSordo(o, t + 1.1, 190 * p, 40, 1, 0.5); golpeMetalico(o, t + 1.1, 620 * p, 0.2, 0.9); for (const [q, n] of [[1.35, 9], [1.6, 9]] as const) for (let i = 0; i < n; i++) golpeMetalico(o, t + q + i * 0.045 + Math.random() * 0.03, (900 + Math.random() * 1500) * p, 0.11 * (1 - i / 14), 0.16); golpeSordo(o, t + 1.42, 140 * p, 60, 0.5, 0.16); golpeSordo(o, t + 1.67, 130 * p, 60, 0.5, 0.16); for (let i = 0; i < 6; i++) chasquido(o, t + 1.85 + i * 0.05 + Math.random() * 0.03, (420 + Math.random() * 700) * p, 1.6, 0.4 - i * 0.04, 0.06); golpeSordo(o, t + 1.9, 104 * p, 42, 0.7, 0.3); return 2.6; },
  /** Las hojas grandes de Santa Oria: los goznes que se quejan de a tirones y el golpe hondo contra la piedra, con toda la nave detrás. */
  puerta_oria(o, t, p) { const d = 2.6, g = gan(0, o), f1 = filt('bandpass', 310 * p, 7, g), f2 = filt('bandpass', 760 * p, 9, gan(0.5, g)); let q = t + 0.05; while (q < t + d - 0.25) { const l = 0.1 + Math.random() * 0.26, e = gan(0, f1); e.connect(f2); env(e.gain, q, l * 0.35, 0.16 + Math.random() * 0.2, l * 0.65); const s = osc('sawtooth', (52 + Math.random() * 26) * p, q, q + l + 0.04, e); s.frequency.linearRampToValueAtTime((64 + Math.random() * 40) * p, q + l); q += l * (0.75 + Math.random() * 0.5); } g.gain.setValueAtTime(0.9, t); g.gain.setValueAtTime(0.9, t + d - 0.2); g.gain.linearRampToValueAtTime(EPS, t + d + 0.1); const r = gan(0, o); envSost(r.gain, t, 0.4, 0.12, d - 0.9, 0.5); ruido(t, t + d + 0.1, filt('lowpass', 220 * p, 0.8, r), MARRON); for (const k of [d - 0.06, d + 0.05]) { golpeSordo(o, t + k, 86 * p, 26, 1.1, 0.95); golpeSordo(o, t + k, 160 * p, 55, 0.5, 0.3); } const c = gan(0, o); c.gain.setValueAtTime(EPS, t + d); c.gain.linearRampToValueAtTime(0.1, t + d + 0.05); c.gain.exponentialRampToValueAtTime(EPS, t + d + 2.6); ruido(t + d, t + d + 2.7, filt('lowpass', 420 * p, 0.6, c), MARRON); return d + 2.8; },
  // las Ruinas del Sol y su templo: la rueda que mueve el día, el sol de bronce que se levanta, la puerta que cede al blanco, el espejo que gira y la luz que entra
  rueda_sol(o, t, p) { const d = 4.6, g = gan(0, o); envSost(g.gain, t, 0.5, 0.34, d - 1.1, 0.6); const lp = filt('lowpass', 210 * p, 0.9, g); ruido(t, t + d, lp, MARRON); const b = filt('bandpass', 430 * p, 3.2, gan(0.5, g)); b.frequency.setValueAtTime(360 * p, t); b.frequency.linearRampToValueAtTime(560 * p, t + d * 0.5); b.frequency.linearRampToValueAtTime(330 * p, t + d); ruido(t, t + d, b, ROSA); const s = gan(0, o); envSost(s.gain, t, 0.7, 0.2, d - 1.3, 0.6); osc('sine', 37 * p, t, t + d, s); osc('triangle', 55.5 * p, t, t + d, gan(0.4, s)); let q = t + 0.12, paso = 0.34; while (q < t + d - 0.3) { golpeMetalico(o, q, (300 + Math.random() * 160) * p, 0.16, 0.24); chasquido(o, q + 0.02, (700 + Math.random() * 500) * p, 2, 0.3, 0.05); const u = (q - t) / d; paso = u < 0.5 ? 0.34 - u * 0.36 : 0.16 + (u - 0.5) * 0.5; q += paso * (0.85 + Math.random() * 0.3); } golpeSordo(o, t + d - 0.1, 92 * p, 24, 1.2, 1.1); golpeMetalico(o, t + d - 0.08, 214 * p, 0.3, 1.6); return d + 1.6; },
  sol_abre(o, t, p) { golpeSordo(o, t, 120 * p, 30, 1, 0.5); for (let i = 0; i < 7; i++) chasquido(o, t + 0.05 + i * 0.07 + Math.random() * 0.05, (380 + Math.random() * 600) * p, 1.6, 0.4, 0.07); const a = gan(0, o); envSost(a.gain, t + 0.45, 0.7, 0.2, 2.1, 1.3); ruido(t + 0.4, t + 4.6, filt('highpass', 1700 * p, 0.6, a), BLANCO); const g = gan(0, o), f1 = filt('bandpass', 180 * p, 6, g), f2 = filt('bandpass', 410 * p, 8, gan(0.5, g)); let q = t + 0.6; while (q < t + 3.6) { const l = 0.16 + Math.random() * 0.34, e = gan(0, f1); e.connect(f2); env(e.gain, q, l * 0.4, 0.2 + Math.random() * 0.2, l * 0.6); const s = osc('sawtooth', (38 + Math.random() * 20) * p, q, q + l + 0.04, e); s.frequency.linearRampToValueAtTime((50 + Math.random() * 30) * p, q + l); q += l * (0.7 + Math.random() * 0.4); } g.gain.setValueAtTime(0.9, t); const m = gan(0, o); envSost(m.gain, t + 0.4, 0.8, 0.26, 2.4, 1); ruido(t + 0.4, t + 4.6, filt('lowpass', 150 * p, 0.9, m), MARRON); golpeSordo(o, t + 3.9, 80 * p, 20, 1.3, 1.4); for (const [k, v] of [[98, 0.3], [147.5, 0.18], [233, 0.12], [311, 0.07]] as const) { const h = gan(0, o); h.gain.setValueAtTime(EPS, t + 3.88); h.gain.linearRampToValueAtTime(v, t + 3.93); h.gain.exponentialRampToValueAtTime(EPS, t + 7.4); osc('sine', k * p, t + 3.88, t + 7.5, h); } return 7.6; },
  puerta_sol(o, t, p) { const a = gan(0, o); a.gain.setValueAtTime(EPS, t); a.gain.linearRampToValueAtTime(0.26, t + 0.08); a.gain.exponentialRampToValueAtTime(EPS, t + 2.1); ruido(t, t + 2.2, filt('highpass', 2600 * p, 0.7, a), BLANCO); golpeMetalico(o, t, 262 * p, 0.34, 1.7); golpeMetalico(o, t + 0.02, 397 * p, 0.2, 1.3); const g = gan(0, o); envSost(g.gain, t + 0.3, 0.25, 0.3, 1.2, 0.35); const b = filt('bandpass', 300 * p, 4, g); b.frequency.setValueAtTime(420 * p, t + 0.3); b.frequency.linearRampToValueAtTime(190 * p, t + 2); ruido(t + 0.3, t + 2.2, b, MARRON); golpeSordo(o, t + 2, 78 * p, 22, 1.1, 0.8); return 3; },
  espejo_gira(o, t, p) { const g = gan(0, o), b = filt('bandpass', 1150 * p, 9, g); env(g.gain, t, 0.05, 0.16, 0.3); const s = osc('sawtooth', 210 * p, t, t + 0.4, b); s.frequency.linearRampToValueAtTime(280 * p, t + 0.32); for (let i = 0; i < 4; i++) chasquido(o, t + 0.03 + i * 0.085, (1300 + Math.random() * 400) * p, 2.4, 0.34, 0.035); golpeMetalico(o, t + 0.38, 720 * p, 0.14, 0.5); return 0.9; },
  sol_entra(o, t, p) { silbido(o, t, 300 * p, 1500 * p, 700 * p, 1.1, 0.7, 0.16, ROSA); for (const [k, v, d] of [[196, 0.1, 0], [293.7, 0.08, 0.12], [392, 0.07, 0.24], [587.3, 0.05, 0.4], [880, 0.025, 0.55]] as const) { const h = gan(0, o); h.gain.setValueAtTime(EPS, t + d); h.gain.linearRampToValueAtTime(v, t + d + 0.7); h.gain.exponentialRampToValueAtTime(EPS, t + d + 3.6); osc('sine', k * p, t + d, t + d + 3.7, h); osc('sine', k * 1.004 * p, t + d, t + d + 3.7, gan(0.6, h)); } return 4.4; },
  /** (los Osarios) El hacha contra la muela: el hierro muerde la piedra, sube con ella y se despega cantando. */
  afilar(o, t, p) {
    const d = 0.66, g = gan(0, o), tr = gan(0.72, g), f = filt('bandpass', 1500 * p, 2.2, tr), a = filt('highpass', 850, 0.7, f);
    g.gain.setValueAtTime(EPS, t); g.gain.linearRampToValueAtTime(0.4, t + 0.06); g.gain.setValueAtTime(0.36, t + d * 0.7); g.gain.exponentialRampToValueAtTime(EPS, t + d);
    f.frequency.setValueAtTime(1450 * p, t); f.frequency.linearRampToValueAtTime(3400 * p, t + d); osc('square', 27, t, t + d, gan(0.24, tr.gain as any)); ruido(t, t + d + 0.03, a);
    silbido(o, t, 5200 * p, 6800 * p, 7600 * p, d, 5, 0.05); golpeMetalico(o, t + d * 0.84, 1180 * p, 0.17, 1.1); golpeSordo(o, t, 120 * p, 70, 0.16, 0.12);
    return 1.7;
  },
  /** (los Osarios) El río de huesos: miles que se rozan, alguno que choca más fuerte, y el peso de todos abajo. */
  rio_huesos(o, t, p) {
    const g = gan(0, o), d = 1.9; g.gain.setValueAtTime(EPS, t); g.gain.linearRampToValueAtTime(0.13, t + d * 0.4); g.gain.linearRampToValueAtTime(EPS, t + d); ruido(t, t + d, filt('bandpass', 420 * p, 0.8, g), ROSA); ruido(t, t + d, filt('bandpass', 2300 * p, 1.4, gan(0.22, g)));
    for (let i = 0; i < 24; i++) chasquido(o, t + Math.random() * (d - 0.2), (900 + Math.random() * 2300) * p, 5 + Math.random() * 5, 0.03 + Math.random() * Math.random() * 0.17, 0.018 + Math.random() * 0.03);
    for (let i = 0; i < 3; i++) golpeSordo(o, t + Math.random() * 1.5, (90 + Math.random() * 60) * p, 48, 0.1, 0.16);
    return d;
  },
  /** (los Osarios) Alguien llama desde adentro de una caja de madera. */
  toc_ataud(o, t, p) {
    const n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) { const q = t + i * (0.15 + Math.random() * 0.05), v = 0.75 + Math.random() * 0.25; golpeSordo(o, q, 168 * p, 84 * p, 0.55 * v, 0.1); chasquido(o, q, 620 * p, 3.4, 0.42 * v, 0.035); chasquido(o, q + 0.004, 1500 * p, 2.2, 0.12 * v, 0.02); }
    return 0.9;
  },
  objeto_raro(o, t, p) {
    campanaFM(o, t, 660 * p, 1, 0.18);
    campanaFM(o, t + 0.13, 990 * p, 1.2, 0.15);
    return 1.4;
  },
  /** (objetos de Diablo 2) Identificar: el pergamino que se desenrolla, un soplo que sube y tres notas de vidrio que se abren. */
  identificar(o, t, p) {
    silbido(o, t, 600 * p, 2400 * p, 1200 * p, 0.32, 0.8, 0.12, ROSA);
    chasquido(o, t + 0.02, 2600 * p, 3, 0.12, 0.02);
    [784, 988, 1319].forEach((f, i) => campanaFM(o, t + 0.12 + i * 0.07, f * p, 0.9, 0.1 - i * 0.015));
    return 1.3;
  },
  /** El relicario funde: un rugido grave de fragua, chisporroteo, el metal que se asienta y una campana de bronce. */
  transmutar(o, t, p) {
    { const g = gan(0, o); env(g.gain, t, 0.12, 0.42, 0.7); const b = filt('lowpass', 220 * p, 1.2, g); b.frequency.linearRampToValueAtTime(900 * p, t + 0.55); ruido(t, t + 1.0, b, ROSA); }
    for (let i = 0; i < 9; i++) chasquido(o, t + 0.1 + Math.random() * 0.55, (1800 + Math.random() * 3200) * p, 6, 0.07 + Math.random() * 0.06, 0.012);
    golpeSordo(o, t + 0.68, 120 * p, 52, 0.7, 0.35);
    campanaFM(o, t + 0.7, 330 * p, 1.6, 0.16); campanaFM(o, t + 0.74, 495 * p, 1.4, 0.09);
    return 2.4;
  },
  /** La llave que entra y gira (rehecha el 30 nov 2026; `__sonidosReglasViejos` vuelve a la de antes): el paletón que raspa al
   *  entrar por la guarda, el trinquete de las guardas que van cediendo de a una, el pestillo que corre con su golpe grave de
   *  hierro dentro del cofre y la tapa que se despega con un quejido de bisagra. */
  llave(o, t, p) {
    if (viejos()) { chasquido(o, t, 4200 * p, 8, 0.18, 0.015); chasquido(o, t + 0.11, 3100 * p, 7, 0.2, 0.02); golpeSordo(o, t + 0.2, 600 * p, 260 * p, 0.35, 0.06); chasquido(o, t + 0.21, 1800 * p, 4, 0.22, 0.03); return 0.5; }
    // el raspar de la llave en la bocallave: ruido en banda angosta que sube
    { const g = gan(0, o); envSost(g.gain, t, 0.01, 0.16, 0.12, 0.04); const b = filt('bandpass', 2600 * p, 9, g); b.frequency.linearRampToValueAtTime(3800 * p, t + 0.14); ruido(t, t + 0.2, b); }
    // las guardas: tres clics de trinquete cada vez más secos, con su resonancia de hierro chica
    [0.2, 0.27, 0.33].forEach((d, i) => { chasquido(o, t + d, (3300 - i * 300) * p, 9, 0.22 + i * 0.04, 0.012); golpeMetalico(o, t + d, (1900 + i * 140) * p, 0.16, 0.05); });
    // el pestillo que corre: golpe grave de hierro en la caja de madera
    golpeSordo(o, t + 0.42, 220 * p, 90 * p, 0.6, 0.12); golpeMetalico(o, t + 0.42, 640 * p, 0.5, 0.22); chasquido(o, t + 0.42, 1200 * p, 3, 0.3, 0.03);
    // la bisagra que se queja al despegar la tapa
    crujido(o, t + 0.55, 0.32, 900 * p, 0.12);
    return 1.0;
  },
  /** Cerrado: la tapa que se sacude contra el pestillo que no cede, tres golpes de madera con el hierro que tintinea suelto y
   *  el último más fuerte (el que tira y se rinde). */
  cerrado(o, t, p) {
    if (viejos()) { for (const d of [0, 0.09]) { golpeSordo(o, t + d, 420 * p, 200 * p, 0.4, 0.05); chasquido(o, t + d, 2300 * p, 5, 0.12, 0.015); } return 0.3; }
    [[0, 0.32], [0.075, 0.38], [0.17, 0.6]].forEach(([d, v]) => {
      golpeSordo(o, t + d, 190 * p, 95 * p, v, 0.07);
      { const g = gan(0, o); env(g.gain, t + d, 0.002, v * 0.5, 0.05); ruido(t + d, t + d + 0.07, filt('bandpass', 900 * p, 2, g), ROSA); }
      golpeMetalico(o, t + d + 0.004, al(1500, 1800) * p, v * 0.45, 0.09);
    });
    // el candado que se queda temblando un poco
    for (let i = 0; i < 4; i++) chasquido(o, t + 0.25 + i * 0.035, al(3000, 4200) * p, 10, 0.06 - i * 0.012, 0.01);
    return 0.6;
  },
  // ---------------- lo nuevo de las reglas y los objetos (30 nov 2026, síntesis propia; antes sonaban los de siempre)
  /** La maldición que cae: el sello que se cierra sobre el héroe. Un golpe hueco de campana tapada, dos voces graves a medio
   *  tono que bajan juntas (el coro que lo nombra), el soplo que se mete y un roce de ceniza. */
  maldicion_cae(o, t, p) {
    golpeSordo(o, t, 90 * p, 40 * p, 0.7, 0.5);
    campanaFM(filt('lowpass', 1400, 0.7, o), t, 98 * p, 1.6, 0.16);
    voz(o, t + 0.04, 1.3, [[0, 147 * p], [0.5, 139 * p], [1.3, 110 * p]], 'o', 0.2, { vib: 3.2, ruido: 0.25, ataque: 0.12, esc: 0.85 });
    voz(o, t + 0.06, 1.25, [[0, 156 * p], [0.5, 147 * p], [1.25, 117 * p]], 'u', 0.14, { vib: 2.7, ruido: 0.2, ataque: 0.14, esc: 0.85 });
    silbido(o, t, 3200 * p, 900 * p, 260 * p, 0.9, 1.2, 0.16, ROSA);
    for (let i = 0; i < 10; i++) chasquido(o, t + 0.1 + Math.random() * 0.8, al(2200, 5200) * p, 5, al(0.02, 0.05), 0.008);
    return 1.8;
  },
  /** La que se esquiva: el sello que se cierra vacío. Un soplo que sube y se corta, el chasquido seco del aro al cerrarse y dos
   *  notas de vidrio frío que suben (el alivio), cortas, sin coro. */
  maldicion_esquiva(o, t, p) {
    silbido(o, t, 500 * p, 2200 * p, 3400 * p, 0.28, 1.6, 0.14, ROSA);
    chasquido(o, t + 0.26, 1500 * p, 4, 0.35, 0.025); golpeSordo(o, t + 0.26, 300 * p, 140 * p, 0.25, 0.06);
    campanaFM(o, t + 0.3, 740 * p, 0.45, 0.05); campanaFM(o, t + 0.38, 1109 * p, 0.5, 0.045);
    return 0.95;
  },
  /** El inmune que se quiebra: el sello que lo guardaba revienta como vidrio grueso. El crujido que avisa, el golpe con su
   *  campanazo agudo, una lluvia de esquirlas que caen y rebotan y un zumbido grave que baja (la protección que se va). */
  inmune_quiebra(o, t, p) {
    crujido(o, t, 0.12, 2400 * p, 0.12);
    golpeSordo(o, t + 0.11, 160 * p, 60 * p, 0.6, 0.18);
    { const g = gan(0, o); env(g.gain, t + 0.11, 0.001, 0.42, 0.16); ruido(t + 0.11, t + 0.3, filt('highpass', 2200 * p, 0.8, g)); }
    golpeMetalico(o, t + 0.11, 2350 * p, 0.55, 0.55); golpeMetalico(o, t + 0.115, 3170 * p, 0.3, 0.4);
    for (let i = 0; i < 22; i++) { const tt = t + 0.13 + Math.pow(Math.random(), 1.6) * 0.7; chasquido(o, tt, al(3500, 9000) * p, al(8, 16), al(0.04, 0.13) * (1 - (tt - t) * 0.8), al(0.006, 0.02)); if (Math.random() < 0.3) golpeMetalico(o, tt, al(4000, 7000) * p, 0.06, 0.08); }
    { const g = gan(0, o); g.gain.setValueAtTime(EPS, t + 0.12); g.gain.exponentialRampToValueAtTime(0.16, t + 0.16); g.gain.exponentialRampToValueAtTime(EPS, t + 1.1); const s = osc('sawtooth', 110 * p, t + 0.12, t + 1.15, filt('lowpass', 500, 2, g)); s.frequency.exponentialRampToValueAtTime(48 * p, t + 1.1); }
    return 1.3;
  },
  /** Cambiar de juego de armas: el cuero de la vaina, el arma que sale con su roce de acero, el clic del agarre y el golpe de
   *  la otra contra la espalda. Corto, que se cambia en plena pelea. */
  cambio_arma(o, t, p) {
    { const g = gan(0, o); env(g.gain, t, 0.006, 0.18, 0.06); ruido(t, t + 0.08, filt('bandpass', 700 * p, 2.2, g), MARRON); }
    silbido(o, t + 0.04, 2400 * p, 5200 * p, 3600 * p, 0.22, 3, 0.11);
    golpeMetalico(o, t + 0.1, 2900 * p, 0.14, 0.12);
    golpeSordo(o, t + 0.22, 160 * p, 85 * p, 0.42, 0.07); chasquido(o, t + 0.22, 1600 * p, 4, 0.18, 0.02);
    golpeMetalico(o, t + 0.24, 1300 * p, 0.2, 0.16);
    return 0.5;
  },
  /** Recuperar el cuerpo: el héroe se agacha sobre lo que fue suyo. Un aliento hondo, la tela y el cuero que se juntan, las
   *  piezas de metal que vuelven de a una (cada vez más arriba) y la brasa de la Marca que se enciende tibia. */
  cadaver_recupera(o, t, p) {
    { const g = gan(0, o); envSost(g.gain, t, 0.25, 0.1, 0.35, 0.3); const b = filt('bandpass', 600 * p, 1.2, g); b.frequency.linearRampToValueAtTime(1100 * p, t + 0.5); ruido(t, t + 0.9, b, ROSA); }
    for (let i = 0; i < 5; i++) { const tt = t + 0.2 + i * 0.05; const g = gan(0, o); env(g.gain, tt, 0.005, al(0.06, 0.12), 0.05); ruido(tt, tt + 0.08, filt('bandpass', al(500, 1100) * p, 3, g), MARRON); }
    [0.42, 0.58, 0.72, 0.84].forEach((d, i) => { golpeMetalico(o, t + d, (900 + i * 260) * p, 0.22, 0.2); golpeSordo(o, t + d, 180 * p, 90 * p, 0.2, 0.05); });
    campanaFM(o, t + 0.9, 220 * p, 1.4, 0.07); campanaFM(o, t + 0.98, 330 * p, 1.2, 0.05);
    { const g = gan(0, o); envSost(g.gain, t + 0.9, 0.2, 0.05, 0.6, 0.5); ruido(t + 0.9, t + 2.1, filt('bandpass', 2400 * p, 1.5, g), ROSA); }
    crepitar(o, t + 0.95, 0.9, 7, 0.05);
    return 2.2;
  },
  /** Hald contrata: la bolsa de monedas que cae en la mesa, las monedas que se cuentan, la mano que se cierra en el antebrazo
   *  (el golpe sordo del cuero) y el acero que el Ceniciento envaina para seguirte. */
  merc_contrata(o, t, p) {
    golpeSordo(o, t, 150 * p, 70 * p, 0.5, 0.1); { const g = gan(0, o); env(g.gain, t, 0.003, 0.2, 0.08); ruido(t, t + 0.1, filt('bandpass', 900 * p, 1.5, g), MARRON); }
    for (let i = 0; i < 6; i++) { const tt = t + 0.12 + i * al(0.05, 0.08); golpeMetalico(o, tt, al(2700, 3900) * p, 0.18, 0.1); }
    golpeSordo(o, t + 0.6, 120 * p, 70 * p, 0.45, 0.08); { const g = gan(0, o); env(g.gain, t + 0.6, 0.004, 0.16, 0.06); ruido(t + 0.6, t + 0.7, filt('bandpass', 650 * p, 2, g), MARRON); }
    silbido(o, t + 0.78, 4200 * p, 2600 * p, 1900 * p, 0.3, 3, 0.1);
    golpeMetalico(o, t + 1.06, 1500 * p, 0.35, 0.3); golpeSordo(o, t + 1.06, 200 * p, 110 * p, 0.3, 0.06);
    return 1.5;
  },
  // ---------------- familias con firma (11 dic 2026): cortos, para leerse en el teléfono en plena pelea
  /** El zombi que agarra: el golpe húmedo de la mano que se cierra, el tirón de la tela y un gemido grave que se arrastra. */
  agarre(o, t, p) {
    golpeHumedo(o, t, 260 * p, 0.55); golpeSordo(o, t, 130 * p, 70 * p, 0.4, 0.09);
    { const g = gan(0, o); env(g.gain, t + 0.03, 0.01, 0.22, 0.12); ruido(t + 0.03, t + 0.2, filt('bandpass', 900 * p, 2, g), MARRON); }
    voz(o, t + 0.08, 0.6, [[0, 78 * p], [0.3, 72 * p], [0.6, 60 * p]], 'o', 0.35, { am: 22, dist: 2, ruido: 0.4 });
    return 0.75;
  },
  /** Los huesos que se arman: un castañeteo que se junta (los chasquidos cada vez más seguidos y más agudos) y el golpe seco
   *  del cuerpo que se para, con un zumbido pálido debajo. */
  huesos_arman(o, t, p) {
    let tt = t;
    for (let i = 0; i < 16; i++) { const u = i / 15; chasquido(o, tt, (1400 + 2600 * u) * p * al(0.9, 1.1), al(4, 9), 0.2 + 0.3 * u, al(0.01, 0.025)); tt += 0.06 - 0.04 * u; }
    golpeSordo(o, tt + 0.02, 240 * p, 110 * p, 0.5, 0.07); chasquido(o, tt + 0.02, 2600 * p, 5, 0.45, 0.02);
    { const g = gan(0, o); envSost(g.gain, t, 0.3, 0.06, tt - t, 0.2); osc('triangle', 330 * p, t, tt + 0.3, filt('bandpass', 700, 3, g)); }
    return tt - t + 0.3;
  },
  /** La llamada del cultista: un canto gritado que sube (dos voces a una quinta) con un cuerno de hueso grave detrás. */
  llamada(o, t, p) {
    voz(o, t, 0.95, [[0, 180 * p], [0.25, 260 * p], [0.6, 270 * p], [0.95, 220 * p]], 'a', 0.45, { am: 6, dist: 1.5, ruido: 0.25 });
    voz(o, t + 0.04, 0.9, [[0, 270 * p], [0.25, 390 * p], [0.6, 405 * p], [0.9, 330 * p]], 'o', 0.22, { am: 6, dist: 1.2, ruido: 0.2 });
    { const g = gan(0, o); envSost(g.gain, t + 0.1, 0.15, 0.18, 0.7, 0.3); const s = osc('sawtooth', 92 * p, t + 0.1, t + 1.3, filt('lowpass', 600, 3, g)); s.frequency.linearRampToValueAtTime(104 * p, t + 0.6); }
    return 1.35;
  },
  /** El aullido de la manada: el lobo que da la voz (corto, 1,1 s) y otro que contesta encima, más agudo. */
  aullido_manada(o, t, p) {
    const rev = bosque(o, 0.8, 0.45), q = p * al(0.96, 1.04);
    vozLobo(rev, t, [[0, 300 * q], [0.08, 380 * q], [0.2, 480 * q], [0.55, 530 * q], [0.85, 500 * q], [1.1, 360 * q]], 0.16, 6 * q);
    vozLobo(rev, t + 0.35, [[0, 340 * q], [0.1, 450 * q], [0.4, 600 * q], [0.75, 560 * q], [0.95, 420 * q]], 0.08, 7 * q);
    return 1.5;
  },
  /** La araña que se suelta del techo: el hilo que corre (un siseo fino que baja), tierra que cae y el golpe chico al tocar piso. */
  arana_cae(o, t, p) {
    silbido(o, t, 6500 * p, 4200 * p, 2600 * p, 0.55, 6, 0.08);
    for (let i = 0; i < 8; i++) chasquido(o, t + al(0, 0.5), al(2500, 5000) * p, 6, al(0.05, 0.12), 0.01);
    golpeSordo(o, t + 0.98, 300 * p, 140 * p, 0.25, 0.05); for (let i = 0; i < 4; i++) chasquido(o, t + 0.98 + i * 0.025, 3200 * p, 8, 0.12, 0.008);
    return 1.15;
  },
  /** La aparecida que atraviesa: un soplo helado que pasa de un lado al otro, con un lamento de vidrio arriba. */
  aparecida_pasa(o, t, p) {
    silbido(o, t, 900 * p, 3200 * p, 1200 * p, 0.6, 1.4, 0.16, ROSA);
    campanaFM(o, t + 0.05, 1480 * p, 0.7, 0.035); campanaFM(o, t + 0.2, 1245 * p, 0.6, 0.03);
    return 0.8;
  },
  // ---------------- el que te estudia (31 dic 2026, mundo3d/estudia3d.ts): todo bajito y ubicado en su sitio. Se lo oye antes de verlo
  /** El pie descalzo en la piedra: la planta que se apoya (blanda, mojada) y el talón que apenas arrastra. */
  est_pie(o, t, p) { const g = gan(0, o); env(g.gain, t, 0.004, 0.34, 0.075); ruido(t, t + 0.11, filt('lowpass', 520 * p, 0.8, g), ROSA); golpeSordo(o, t, 118 * p, 64, 0.2, 0.05); const r = gan(0, o); env(r.gain, t + 0.05, 0.03, 0.05, 0.09); ruido(t + 0.05, t + 0.2, filt('bandpass', 1900 * p, 1.1, r), ROSA); return 0.24; },
  /** Una piedrita que rueda: cinco toques cada vez más seguidos y más chicos. */
  est_piedrita(o, t, p) { let q = t; for (let i = 0; i < 6; i++) { chasquido(o, q, al(2100, 3300) * p, 9, 1.5 * 0.74 ** i, 0.012); q += 0.17 * 0.68 ** i + al(0, 0.02); } return 0.7; },
  /** El roce: lienzo seco y hombro contra la piedra. */
  est_roce(o, t, p) { const g = gan(0, o); env(g.gain, t, 0.16, 0.34, 0.3); ruido(t, t + 0.5, filt('bandpass', 1150 * p, 0.7, g), ROSA); const h = gan(0, o); env(h.gain, t + 0.1, 0.1, 0.13, 0.2); ruido(t + 0.1, t + 0.42, filt('bandpass', 3100 * p, 1.4, h), BLANCO); return 0.55; },
  /** Su respiración con la boca amarrada: toma aire por la nariz, largo y tembloroso, y lo suelta contra el lienzo. Es el aviso de que viene: un segundo entero. */
  est_aliento(o, t, p) { const g = gan(0, o); g.gain.setValueAtTime(EPS, t); g.gain.exponentialRampToValueAtTime(0.3, t + 0.5); g.gain.exponentialRampToValueAtTime(0.03, t + 0.62); g.gain.exponentialRampToValueAtTime(0.42, t + 0.8); g.gain.exponentialRampToValueAtTime(EPS, t + 1.35); const a = filt('bandpass', 760 * p, 1.7, g), b = filt('bandpass', 1650 * p, 2.6, g); a.frequency.setValueAtTime(620 * p, t); a.frequency.linearRampToValueAtTime(980 * p, t + 0.5); a.frequency.linearRampToValueAtTime(430 * p, t + 1.2); ruido(t, t + 1.4, a, ROSA); ruido(t, t + 1.4, b, BLANCO); const v = gan(0, o); env(v.gain, t + 0.68, 0.08, 0.1, 0.5); osc('triangle', 74 * p, t + 0.68, t + 1.3, v); return 1.4; },
  /** Dos dedos que apagan una mecha: el siseo corto y la hebra de humo. */
  est_pellizca(o, t, p) { const g = gan(0, o); env(g.gain, t, 0.004, 0.24, 0.1); ruido(t, t + 0.14, filt('highpass', 3600 * p, 0.8, g), BLANCO); const h = gan(0, o); env(h.gain, t + 0.05, 0.05, 0.045, 0.4); ruido(t + 0.05, t + 0.55, filt('bandpass', 2300 * p, 0.8, h), ROSA); return 0.55; },
  /** Lo miraste a tiempo: el mundo calla (Sonido.corte) y queda un golpe hondo, el de un corazón que no es el suyo, dos veces. */
  est_clavado(o, t, p) { golpeSordo(o, t, 66 * p, 30, 0.9, 0.42); golpeSordo(o, t + 0.62, 58 * p, 34, 0.55, 0.2); golpeSordo(o, t + 0.82, 52 * p, 32, 0.4, 0.2); const g = gan(0, o); env(g.gain, t, 0.5, 0.05, 0.9); osc('sine', 1318 * p, t, t + 1.5, g); osc('sine', 1325 * p, t, t + 1.5, g); return 1.6; },
  /** Se acuesta: las rodillas en la piedra, el cuerpo que se deja ir y un suspiro largo. */
  est_duerme(o, t, p) { golpeSordo(o, t, 120 * p, 52, 0.4, 0.1); golpeSordo(o, t + 0.16, 104 * p, 50, 0.3, 0.1); const g = gan(0, o); env(g.gain, t + 0.9, 0.5, 0.16, 1.5); const a = filt('bandpass', 700 * p, 1.4, g); a.frequency.setValueAtTime(860 * p, t + 0.9); a.frequency.linearRampToValueAtTime(330 * p, t + 2.8); ruido(t + 0.9, t + 3, a, ROSA); golpeSordo(o, t + 1.75, 92 * p, 44, 0.34, 0.16); return 3; },
  // ---------------- monstruos con firma y mods que se leen (13 dic 2026): cada aviso suena distinto, corto y legible en plena pelea
  /** El necrófago come: cinco mordiscos húmedos (el desgarro, el hueso que cruje) con un gruñido grave que traga. 1,5 s. */
  necro_come(o, t, p) {
    for (let i = 0; i < 5; i++) {
      const tt = t + 0.05 + i * 0.29 + al(-0.02, 0.02);
      golpeHumedo(o, tt, al(240, 330) * p, 0.5); { const g = gan(0, o); env(g.gain, tt, 0.004, 0.22, 0.09); ruido(tt, tt + 0.12, filt('bandpass', al(500, 900) * p, 2, g), MARRON); }
      if (i % 2 === 1) { chasquido(o, tt + 0.03, al(1800, 3200) * p, 6, 0.3, 0.012); golpeSordo(o, tt + 0.03, 150 * p, 80 * p, 0.25, 0.05); }
    }
    voz(o, t + 0.1, 1.3, [[0, 95 * p], [0.4, 82 * p], [0.9, 105 * p], [1.3, 70 * p]], 'o', 0.28, { am: 14, dist: 2, ruido: 0.45 });
    for (let i = 0; i < 6; i++) burbuja(o, t + 0.2 + Math.random() * 1.2, al(300, 700) * p, al(0.03, 0.07));
    return 1.55;
  },
  /** Lo que se corta (la comida del necrófago, el lamido del desollado, el grito del sin rostro): un quejido seco que se atraganta. */
  firma_corta(o, t, p) {
    voz(o, t, 0.28, [[0, 260 * p], [0.12, 340 * p], [0.28, 170 * p]], 'a', 0.4, { am: 9, dist: 2.5, ruido: 0.4 });
    golpeSordo(o, t, 170 * p, 80 * p, 0.35, 0.08); chasquido(o, t, 1800 * p, 4, 0.25, 0.02);
    return 0.4;
  },
  /** El penitente se azota: el látigo que silba y restalla dos veces sobre la espalda (cuero y carne), un gemido que se vuelve rabia. */
  penitente_azota(o, t, p) {
    for (const d of [0, 0.34]) {
      silbido(o, t + d, 1600 * p, 4200 * p, 3000 * p, 0.14, 3, 0.22, BLANCO);
      chasquido(o, t + d + 0.1, 3600 * p, 3, 0.7, 0.03); golpeSordo(o, t + d + 0.1, 210 * p, 90 * p, 0.45, 0.09); golpeHumedo(o, t + d + 0.11, 300 * p, 0.35);
    }
    voz(o, t + 0.1, 0.65, [[0, 150 * p], [0.25, 210 * p], [0.5, 290 * p], [0.65, 330 * p]], 'a', 0.38, { am: 11, dist: 3.5, ruido: 0.5 });
    return 0.85;
  },
  /** La gárgola cobra vida: la piedra que se raja (un crujido largo con lascas), el roce de granito y un gruñido grave que rueda. */
  gargola_despierta(o, t, p) {
    crujido(o, t, 0.55, 1500 * p, 0.2);
    for (let i = 0; i < 12; i++) chasquido(o, t + al(0, 0.7), al(900, 3200) * p, 5, al(0.1, 0.3), al(0.01, 0.03));
    { const g = gan(0, o); envSost(g.gain, t + 0.05, 0.25, 0.2, 0.55, 0.3); const b = filt('lowpass', 700 * p, 2, g); b.frequency.linearRampToValueAtTime(240 * p, t + 0.9); ruido(t + 0.05, t + 1.0, b, MARRON); }
    golpeSordo(o, t + 0.75, 110 * p, 55 * p, 0.55, 0.25); golpeMetalico(o, t + 0.78, 640 * p, 0.2, 0.3);
    voz(o, t + 0.6, 0.6, [[0, 90 * p], [0.3, 120 * p], [0.6, 80 * p]], 'o', 0.4, { am: 8, dist: 3, ruido: 0.35 });
    return 1.2;
  },
  /** El grito del sin rostro (1 s): un lamento hueco y sin boca que sube y se tuerce, el aire que se absorbe hacia adentro y,
   *  al final, el golpe sordo que corta (el pulso que apaga los poderes). */
  sin_rostro_grito(o, t, p) {
    voz(o, t, 0.95, [[0, 120 * p], [0.3, 190 * p], [0.7, 330 * p], [0.95, 520 * p]], 'o', 0.42, { am: 5, dist: 2, ruido: 0.5 });
    voz(o, t + 0.03, 0.9, [[0, 127 * p], [0.3, 205 * p], [0.7, 350 * p], [0.9, 560 * p]], 'a', 0.2, { am: 7, dist: 3, ruido: 0.3 });
    { const g = gan(0, o); g.gain.setValueAtTime(EPS, t); g.gain.exponentialRampToValueAtTime(0.2, t + 0.9); g.gain.exponentialRampToValueAtTime(EPS, t + 1.02); const b = filt('bandpass', 600 * p, 1.4, g); b.frequency.exponentialRampToValueAtTime(3200 * p, t + 0.95); ruido(t, t + 1.05, b, ROSA); }
    golpeSordo(o, t + 1.0, 130 * p, 40 * p, 0.7, 0.3); { const g = gan(0, o); env(g.gain, t + 1.0, 0.004, 0.3, 0.25); ruido(t + 1.0, t + 1.3, filt('lowpass', 500, 1, g), MARRON); }
    campanaFM(o, t + 1.0, 233 * p, 1.1, 0.04);
    return 1.5;
  },
  /** El desollado huye: un chillido agudo que se quiebra, y los pasos mojados que se alejan. */
  desollado_huye(o, t, p) {
    voz(o, t, 0.5, [[0, 380 * p], [0.15, 620 * p], [0.35, 540 * p], [0.5, 760 * p]], 'i', 0.4, { am: 18, dist: 3, ruido: 0.5 });
    golpeHumedo(o, t + 0.45, 320 * p, 0.3); golpeHumedo(o, t + 0.6, 280 * p, 0.25);
    return 0.8;
  },
  /** El desollado se lame las heridas: un lengüetazo húmedo y lento, con un ronroneo gutural. */
  desollado_lame(o, t, p) {
    for (let i = 0; i < 3; i++) { const tt = t + i * 0.45; const g = gan(0, o); g.gain.setValueAtTime(EPS, tt); g.gain.exponentialRampToValueAtTime(0.2, tt + 0.18); g.gain.exponentialRampToValueAtTime(EPS, tt + 0.36); const b = filt('bandpass', 700 * p, 3, g); b.frequency.linearRampToValueAtTime(1500 * p, tt + 0.3); ruido(tt, tt + 0.38, b, ROSA); }
    voz(o, t, 1.3, [[0, 80 * p], [0.6, 95 * p], [1.3, 75 * p]], 'o', 0.18, { am: 24, dist: 2, ruido: 0.3 });
    return 1.5;
  },
  /** El escudo que para el golpe: un campanazo de chapa corto con el rebote de la mano que lo sostiene. */
  escudo_bloquea(o, t, p) {
    golpeMetalico(o, t, 980 * p, 0.55, 0.22); golpeMetalico(o, t + 0.005, 1560 * p, 0.3, 0.14);
    golpeSordo(o, t, 180 * p, 90 * p, 0.4, 0.06); chasquido(o, t, 3400 * p, 4, 0.3, 0.012);
    return 0.4;
  },
  /** La guardia que se rompe: el escudo se parte (un campanazo roto, los remaches que saltan) y el brazo cae. */
  escudo_rompe(o, t, p) {
    golpeMetalico(o, t, 760 * p, 0.7, 0.3); golpeMetalico(o, t + 0.01, 1210 * p, 0.45, 0.2);
    crujido(o, t + 0.03, 0.18, 2400 * p, 0.2);
    for (let i = 0; i < 8; i++) golpeMetalico(o, t + 0.1 + Math.random() * 0.35, al(2400, 5200) * p, al(0.08, 0.2), al(0.04, 0.1));
    golpeSordo(o, t + 0.05, 150 * p, 60 * p, 0.55, 0.2);
    return 0.7;
  },
  /** El bandido que huye: el silbido de alarma (dos notas) y un grito corto. */
  bandido_huye(o, t, p) {
    silbido(o, t, 2200 * p, 3400 * p, 2800 * p, 0.2, 14, 0.3, ROSA); silbido(o, t + 0.22, 2600 * p, 4000 * p, 3400 * p, 0.24, 14, 0.3, ROSA);
    voz(o, t + 0.1, 0.4, [[0, 230 * p], [0.15, 330 * p], [0.4, 260 * p]], 'a', 0.32, { am: 8, dist: 2, ruido: 0.35 });
    return 0.7;
  },
  /** El ardiente que va a reventar (0,8 s): un siseo de brasa que se enciende, crepitar cada vez más seguido y un zumbido que sube. */
  ardiente_aviso(o, t, p) {
    { const g = gan(0, o); g.gain.setValueAtTime(EPS, t); g.gain.exponentialRampToValueAtTime(0.28, t + 0.7); g.gain.exponentialRampToValueAtTime(EPS, t + 0.82); const b = filt('bandpass', 1200 * p, 1.2, g); b.frequency.exponentialRampToValueAtTime(5200 * p, t + 0.75); ruido(t, t + 0.85, b, BLANCO); }
    let tt = t; for (let i = 0; i < 18; i++) { const u = i / 17; chasquido(o, tt, al(2000, 6000) * p, 4, 0.18 + 0.3 * u, al(0.006, 0.02)); tt += 0.08 - 0.065 * u; }
    { const g = gan(0, o); envSost(g.gain, t, 0.5, 0.14, 0.25, 0.08); const s = osc('sawtooth', 110 * p, t, t + 0.85, filt('lowpass', 800, 3, g)); s.frequency.exponentialRampToValueAtTime(360 * p, t + 0.8); }
    return 0.95;
  },
  /** La chispa del eléctrico: un chasquido de arco (zumbido agudo, estallido seco y el crepitar). */
  chispa_elec(o, t, p) {
    chasquido(o, t, 4200 * p, 2, 0.6, 0.02); golpeSordo(o, t, 520 * p, 160 * p, 0.3, 0.05);
    silbido(o, t, 5200 * p, 8400 * p, 3000 * p, 0.12, 4, 0.2, BLANCO); crepitar(o, t + 0.02, 0.15, 7, 0.2);
    return 0.3;
  },
  /** El que va a parpadear (0,6 s): un tintineo de vidrio que sube y el aire que se pliega hacia adentro. */
  tp_aviso(o, t, p) {
    for (let i = 0; i < 5; i++) campanaFM(o, t + i * 0.1, (1200 + i * 260) * p, 0.25, 0.025);
    silbido(o, t, 600 * p, 3600 * p, 5200 * p, 0.6, 4, 0.2, ROSA);
    return 0.8;
  },
  /** Aparece junto a ti: el golpe sordo del aire que se cierra, el chasquido y el vidrio que cae. */
  tp_llega(o, t, p) {
    golpeSordo(o, t, 210 * p, 70 * p, 0.55, 0.12); chasquido(o, t, 2800 * p, 3, 0.5, 0.03);
    silbido(o, t, 5200 * p, 2600 * p, 1200 * p, 0.25, 3, 0.2, ROSA);
    campanaFM(o, t + 0.02, 1760 * p, 0.35, 0.03); campanaFM(o, t + 0.07, 2093 * p, 0.3, 0.025);
    return 0.5;
  },
  /** El vengativo se enfurece: un rugido grave que se quiebra, el golpe de pecho y brasas que revientan. */
  vengativo_ruge(o, t, p) {
    voz(o, t, 0.8, [[0, 100 * p], [0.15, 160 * p], [0.45, 130 * p], [0.8, 90 * p]], 'a', 0.5, { am: 16, dist: 3.5, ruido: 0.5 });
    golpeSordo(o, t + 0.1, 100 * p, 50 * p, 0.55, 0.15); golpeSordo(o, t + 0.28, 95 * p, 48 * p, 0.45, 0.15);
    crepitar(o, t + 0.3, 0.5, 10, 0.12);
    return 1.0;
  },
  /** El antídoto: el trago, y lo amargo que hierve en la garganta (burbujas chicas que suben y se apagan) con un siseo fresco. */
  antidoto(o, t, p) {
    for (let i = 0; i < 2; i++) { const tt = t + i * 0.15, g = gan(0, o); env(g.gain, tt, 0.01, 0.3, 0.1); const s = osc('sine', 300 * p, tt, tt + 0.13, filt('lowpass', 900, 4, g)); s.frequency.exponentialRampToValueAtTime(170 * p, tt + 0.1); }
    for (let i = 0; i < 16; i++) burbuja(o, t + 0.3 + Math.random() * 0.6, al(900, 2200) * p, al(0.04, 0.09));
    silbido(o, t + 0.32, 3000 * p, 6000 * p, 4500 * p, 0.6, 1.2, 0.06, ROSA);
    campanaFM(o, t + 0.36, 1318 * p, 0.5, 0.03);
    return 1.2;
  },
  /** El deshielo: el trago y el calor que suelta el frío: un crujir de hielo que se raja, gotas, y un soplo tibio que sube. */
  deshielo(o, t, p) {
    for (let i = 0; i < 2; i++) { const tt = t + i * 0.15, g = gan(0, o); env(g.gain, tt, 0.01, 0.3, 0.1); const s = osc('sine', 280 * p, tt, tt + 0.13, filt('lowpass', 900, 4, g)); s.frequency.exponentialRampToValueAtTime(160 * p, tt + 0.1); }
    crujido(o, t + 0.3, 0.3, 1800 * p, 0.1);
    for (let i = 0; i < 9; i++) { const tt = t + 0.32 + Math.random() * 0.4; chasquido(o, tt, al(2500, 5000) * p, 12, al(0.05, 0.1), 0.01); }
    for (let i = 0; i < 5; i++) gota(o, t + 0.5 + Math.random() * 0.6, 0.12);
    { const g = gan(0, o); envSost(g.gain, t + 0.35, 0.3, 0.12, 0.4, 0.4); const b = filt('bandpass', 400 * p, 1, g); b.frequency.linearRampToValueAtTime(1100 * p, t + 1.0); ruido(t + 0.35, t + 1.3, b, ROSA); }
    return 1.4;
  },
  /** La Marca que se apaga (una sola vida): la brasa que sisea y se ahoga, el último latido, una campana muy grave y lejana
   *  que no vuelve a sonar y el silencio que queda con un hilo de aire. */
  marca_apagada(o, t, p) {
    { const g = gan(0, o); g.gain.setValueAtTime(EPS, t); g.gain.exponentialRampToValueAtTime(0.2, t + 0.1); g.gain.exponentialRampToValueAtTime(EPS, t + 1.6); const b = filt('bandpass', 3500 * p, 1.2, g); b.frequency.exponentialRampToValueAtTime(700 * p, t + 1.5); ruido(t, t + 1.7, b); }
    crepitar(o, t, 0.9, 12, 0.05);
    golpeSordo(o, t + 0.55, 60 * p, 38 * p, 0.6, 0.3); golpeSordo(o, t + 0.78, 55 * p, 34 * p, 0.35, 0.35);
    campanaFM(filt('lowpass', 900, 0.7, o), t + 1.3, 55 * p, 3.6, 0.22);
    { const g = gan(0, o); envSost(g.gain, t + 1.4, 0.8, 0.025, 2.2, 1); ruido(t + 1.4, t + 4.6, filt('bandpass', 500 * p, 0.8, g), ROSA); }
    return 4.8;
  },
  objeto_unico(o, t, p) {
    golpeSordo(o, t, 80, 35, 0.5, 0.5);
    [330, 392, 494, 659].forEach((f, i) => campanaFM(o, t + i * 0.09, f * p, 1.8, 0.13));
    silbido(o, t, 4000, 8000, 6000, 1.2, 1, 0.05);
    return 2.2;
  },
  pocion(o, t, p) {
    for (let i = 0; i < 3; i++) {
      const tt = t + i * 0.13;
      const g = gan(0, o);
      env(g.gain, tt, 0.01, 0.3, 0.09);
      const s = osc('sine', 320 * p * (1 - i * 0.08), tt, tt + 0.12, filt('lowpass', 900, 4, g));
      s.frequency.exponentialRampToValueAtTime(180 * p, tt + 0.09);
    }
    return 0.5;
  },
  nivel(o, t, p) {
    const acordes = [[57, 60, 64, 69], [57, 61, 64, 69, 76]];
    acordes.forEach((ac2, k) => {
      const tt = t + k * 0.45;
      const g = gan(0, o);
      envSost(g.gain, tt, 0.25, 0.07, k ? 0.9 : 0.4, 0.6);
      const lp = filt('lowpass', 2500, 0.7, g);
      for (const m of ac2) {
        osc('sine', mtof(m) * p, tt, tt + 2, lp);
        osc('triangle', mtof(m) * 2 * p, tt, tt + 2, gan(0.25, lp));
      }
    });
    campanaFM(o, t + 0.45, mtof(81) * p, 1.6, 0.12);
    return 2.1;
  },
  portal(o, t, p) {
    const g = gan(0, o);
    envSost(g.gain, t, 0.3, 0.35, 0.6, 0.6);
    const f = filt('lowpass', 800, 5, g);
    lfo(6, 600, f.frequency, t, t + 1.6);
    osc('sawtooth', 110 * p, t, t + 1.6, f);
    osc('sawtooth', 110.8 * p, t, t + 1.6, f);
    osc('sawtooth', 165 * p, t, t + 1.6, f, 5);
    silbido(o, t, 200, 3000, 400, 1.3, 2, 0.12, ROSA);
    return 1.6;
  },
  click(o, t, p) {
    const g = gan(0, o);
    env(g.gain, t, 0.001, 0.15, 0.025);
    osc('square', 1400 * p, t, t + 0.04, filt('lowpass', 3000, 0.7, g));
    return 0.05;
  },
  abrir(o, t, p) {
    silbido(o, t, 900 * p, 2400 * p, 1800 * p, 0.12, 1.5, 0.2);
    const g = gan(0, o);
    env(g.gain, t + 0.06, 0.001, 0.12, 0.04);
    osc('sine', 620 * p, t + 0.06, t + 0.12, g);
    return 0.15;
  },
  negado(o, t, p) {
    [160, 115].forEach((f, i) => {
      const tt = t + i * 0.13;
      const g = gan(0, o);
      envSost(g.gain, tt, 0.005, 0.15, 0.08, 0.05);
      osc('square', f * p, tt, tt + 0.16, filt('lowpass', 900, 1, g));
    });
    return 0.32;
  },
  cofre(o, t, p) {
    crujido(o, t, 0.45, 1500 * p, 0.35);
    golpeSordo(o, t + 0.45, 140 * p, 60, 0.6, 0.15);
    chasquido(o, t + 0.45, 800, 1.5, 0.3, 0.06);
    EFECTOS.oro?.(o, t + 0.55, p);
    return 0.95;
  },
  puerta(o, t, p) {
    crujido(o, t, 0.9, 850 * p, 0.4);
    golpeSordo(o, t + 0.9, 90 * p, 40, 0.8, 0.35);
    chasquido(o, t + 0.9, 600, 1, 0.3, 0.12);
    return 1.4;
  },
  campana(o, t, p) {
    campanaFM(o, t, 196 * p, 4, 0.4);
    campanaFM(o, t + 0.005, 196 * p * 2.01, 2, 0.08);
    return 4.3;
  },
  trueno(o, t, p) {
    const g = gan(0, o);
    env(g.gain, t, 0.002, 0.6, 0.2);
    ruido(t, t + 0.25, filt('highpass', 1200, 0.7, g));
    const gr = gan(0, o);
    gr.gain.setValueAtTime(0, t);
    let x = 0.02;
    let v = 1;
    while (x < 2.6) {
      gr.gain.setTargetAtTime(v * al(0.4, 1), t + x, 0.08);
      x += al(0.12, 0.35);
      v *= 0.82;
    }
    gr.gain.setTargetAtTime(0, t + x, 0.3);
    ruido(t, t + x + 1.2, dist(2, filt('lowpass', 260 * p, 0.8, gr)), MARRON);
    return x + 1.3;
  },
  mision(o, t, p) {
    const notas = [62, 65, 69, 74];
    notas.forEach((m, i) => campanaFM(o, t + i * 0.2, mtof(m + 12) * p, 1.6, 0.12));
    const g = gan(0, o);
    envSost(g.gain, t, 0.4, 0.07, 1, 0.8);
    const lp = filt('lowpass', 1200, 0.7, g);
    for (const m of [50, 57, 62, 65]) osc('sawtooth', mtof(m) * p, t, t + 2.3, lp, al(-8, 8));
    return 2.4;
  },
  santuario(o, t, p) {
    const g = gan(0, o);
    envSost(g.gain, t, 0.6, 0.18, 1.1, 1.2);
    const fb = formantes('a', g);
    const vib = gan(12);
    osc('sine', 5, t, t + 2.5, vib);
    for (const m of [57, 60, 64, 71]) {
      for (const d of [-9, 9]) {
        const s = osc('sawtooth', mtof(m) * p, t, t + 2.5, fb.entrada, d);
        vib.connect(s.detune);
      }
    }
    silbido(o, t, 5000, 9000, 6000, 1.5, 1, 0.04);
    return 2.6;
  },
  teletransporte(o, t, p) {
    const g = gan(0, o);
    envSost(g.gain, t, 0.1, 0.18, 0.5, 0.15);
    const am = gan(0.6, g);
    lfo(24, 0.4, am.gain, t, t + 0.8);
    const s = osc('sine', 180 * p, t, t + 0.8, am);
    s.frequency.exponentialRampToValueAtTime(2200 * p, t + 0.6);
    silbido(o, t, 500, 6000, 9000, 0.65, 1.5, 0.15);
    return 0.85;
  },
  trampa(o, t, p) {
    chasquido(o, t, 5000, 1, 0.6, 0.012);
    golpeMetalico(o, t, 900 * p, 0.7, 0.12);
    const g = gan(0, o);
    env(g.gain, t + 0.01, 0.002, 0.2, 0.35);
    const s = osc('triangle', 260 * p, t, t + 0.4, filt('lowpass', 1200, 1, g));
    lfo(38, 25, s.frequency, t, t + 0.4);
    return 0.45;
  },
  mana_falta(o, t, p) {
    const g = gan(0, o);
    envSost(g.gain, t, 0.03, 0.15, 0.18, 0.12);
    const s = osc('triangle', 230 * p, t, t + 0.35, filt('lowpass', 700, 1, g));
    s.frequency.linearRampToValueAtTime(175 * p, t + 0.3);
    silbido(o, t, 600, 900, 400, 0.3, 2, 0.08, ROSA);
    return 0.35;
  },
  equipar(o, t, p) {
    chasquido(o, t, 900 * p, 1.2, 0.35, 0.06);
    golpeMetalico(o, t + 0.035, 1300 * p, 0.35, 0.09);
    return 0.15;
  },
  vender(o, t, p) {
    let tt = t;
    for (let i = 0; i < 5; i++) {
      const f = al(2400, 3800) * p;
      const g = gan(0, o);
      env(g.gain, tt, 0.001, 0.1, 0.12);
      osc('sine', f, tt, tt + 0.15, g);
      osc('sine', f * 2.42, tt, tt + 0.15, gan(0.4, g));
      tt += al(0.03, 0.07);
    }
    return 0.5;
  },
  reparar(o, t, p) {
    golpeMetalico(o, t, 850 * p, 0.9, 0.35);
    golpeSordo(o, t, 200, 90, 0.4, 0.06);
    golpeMetalico(o, t + 0.24, 880 * p, 0.7, 0.3);
    golpeSordo(o, t + 0.24, 200, 90, 0.3, 0.06);
    return 0.6;
  },
};

/** Crujido de madera: tren de pulsos irregular por una pasabanda resonante. */
function crujido(o: AudioNode, t: number, dur: number, fc: number, v: number): void {
  const g = gan(0, o);
  envSost(g.gain, t, 0.04, v, dur * 0.85, dur * 0.15);
  const b = filt('bandpass', fc, 6, g);
  const b2 = filt('bandpass', fc * 2.3, 8, gan(0.4, g));
  const s = osc('sawtooth', 40, t, t + dur + 0.05, b);
  s.connect(b2);
  for (let x = 0; x < dur; x += 0.03) s.frequency.setValueAtTime(al(25, 75), t + x);
  b.frequency.linearRampToValueAtTime(fc * 1.3, t + dur);
}

function efectoGenerico(o: AudioNode, t: number, p: number): number {
  const g = gan(0, o);
  env(g.gain, t, 0.001, 0.08, 0.03);
  osc('triangle', 900 * p, t, t + 0.05, filt('lowpass', 2000, 0.7, g));
  return 0.06;
}

// ============================================================================
// Capas continuas (drones, lechos de ambiente, texturas)
// ============================================================================

interface Capa {
  salida: GainNode;
  fuentes: AudioScheduledSourceNode[];
  tick?: (desde: number, hasta: number) => void;
}

function nuevaCapa(dest: AudioNode, vol: number, t: number, fundido = 2): Capa {
  const salida = gan(0, dest);
  salida.gain.setValueAtTime(0, t);
  salida.gain.linearRampToValueAtTime(vol, t + fundido);
  return { salida, fuentes: [] };
}

function pararCapa(c: Capa, t: number): void {
  try {
    c.salida.gain.cancelScheduledValues(t);
    c.salida.gain.setTargetAtTime(0, t, 0.5);
    for (const f of c.fuentes) { try { f.stop(t + 3); } catch { /* ya parada */ } }
    c.tick = undefined;
    liberar(c.salida, 3.5);
  } catch { /* nada */ }
}

/** Fuente de ruido continua (sin fin programado). */
function ruidoCont(c: Capa, t: number, dest: AudioNode, tipo: number): void {
  const s = ac.createBufferSource();
  const buf = ruidos[tipo] as AudioBuffer;
  s.buffer = buf;
  s.loop = true;
  s.connect(dest);
  s.start(t, Math.random() * buf.duration * 0.9);
  c.fuentes.push(s);
}

function oscCont(c: Capa, tipo: OscillatorType, f: number, t: number, dest: AudioNode | null, det = 0): OscillatorNode {
  const o = ac.createOscillator();
  o.type = tipo;
  o.frequency.value = f;
  o.detune.value = det;
  if (dest) o.connect(dest);
  o.start(t);
  c.fuentes.push(o);
  return o;
}

function lfoCont(c: Capa, f: number, prof: number, param: AudioParam, t: number): void {
  const g = gan(prof);
  g.connect(param);
  oscCont(c, 'sine', f, t, g);
}

/** Planificador de eventos aleatorios tipo Poisson dentro de una capa. */
function eventos(tasa: number, fn: (t: number) => void): (desde: number, hasta: number) => void {
  let prox = -1;
  return (desde, hasta) => {
    if (prox < desde) prox = desde + (-Math.log(1 - Math.random()) / tasa);
    let n = 0;
    while (prox < hasta && n < 20) {
      fn(prox);
      prox += -Math.log(1 - Math.random()) / tasa;
      n++;
    }
  };
}

function combinar(...fs: ((d: number, h: number) => void)[]): (d: number, h: number) => void {
  return (d, h) => { for (const f of fs) f(d, h); };
}

type TipoLecho = 'lluvia' | 'viento' | 'aullido' | 'fuego' | 'cueva' | 'goteo' | 'selva' | 'insectos' | 'infierno' | 'rugido';

function gota(dest: AudioNode, t: number, v: number): void {
  const g = gan(0, dest);
  env(g.gain, t, 0.002, v, 0.09);
  const s = osc('sine', al(900, 2000), t, t + 0.12, g);
  s.frequency.exponentialRampToValueAtTime(s.frequency.value * al(1.5, 2.2), t + 0.07);
  const e = gan(v * 2, revEntrada);
  g.connect(e);
  liberar(e, 1);
}

function insecto(dest: AudioNode, t: number, v: number): void {
  const dur = al(0.15, 0.7);
  const g = gan(0, dest);
  const tasa = al(18, 45);
  for (let x = 0; x < dur; x += 1 / tasa) {
    g.gain.setValueAtTime(v, t + x);
    g.gain.setValueAtTime(0, t + x + 0.5 / tasa);
  }
  osc('sine', al(3800, 6800), t, t + dur + 0.02, g);
}

function crearLecho(tipo: TipoLecho, dest: AudioNode, vol: number, t: number): Capa {
  const c = nuevaCapa(dest, vol, t);
  const s = c.salida;
  switch (tipo) {
    case 'lluvia': {
      ruidoCont(c, t, filt('highpass', 500, 0.5, filt('lowpass', 7000, 0.5, gan(0.45, s))), ROSA);
      ruidoCont(c, t, filt('lowpass', 380, 0.7, gan(0.35, s)), MARRON);
      c.tick = eventos(9, (tt) => {
        const g = gan(0, s);
        env(g.gain, tt, 0.001, al(0.02, 0.07), 0.015);
        osc('sine', al(2500, 5500), tt, tt + 0.03, g);
      });
      break;
    }
    case 'viento':
    case 'aullido': {
      const fuerte = tipo === 'aullido';
      const g1 = gan(0.5, s);
      lfoCont(c, 0.05, 0.25, g1.gain, t);
      const b1 = filt('bandpass', 500, 1.2, g1);
      lfoCont(c, 0.07, 300, b1.frequency, t);
      ruidoCont(c, t, b1, ROSA);
      const g2 = gan(fuerte ? 0.25 : 0.08, s);
      const b2 = filt('bandpass', fuerte ? 700 : 1200, fuerte ? 18 : 6, g2);
      lfoCont(c, 0.11, fuerte ? 350 : 400, b2.frequency, t);
      lfoCont(c, 0.031, fuerte ? 200 : 150, b2.frequency, t);
      lfoCont(c, 0.09, fuerte ? 0.2 : 0.06, g2.gain, t);
      ruidoCont(c, t, b2, ROSA);
      break;
    }
    case 'fuego': {
      ruidoCont(c, t, filt('lowpass', 550, 0.7, gan(0.45, s)), MARRON);
      ruidoCont(c, t, filt('bandpass', 1200, 0.8, gan(0.03, s)), ROSA);
      c.tick = eventos(14, (tt) => {
        chasquido(s, tt, al(1500, 6000), al(1, 4), al(0.05, 0.35) * (Math.random() < 0.08 ? 2.5 : 1), al(0.003, 0.02));
      });
      break;
    }
    case 'cueva':
    case 'goteo': {
      ruidoCont(c, t, filt('lowpass', 120, 0.7, gan(0.6, s)), MARRON);
      ruidoCont(c, t, filt('bandpass', 300, 0.7, gan(0.05, s)), ROSA);
      c.tick = eventos(tipo === 'cueva' ? 0.45 : 0.3, (tt) => gota(s, tt, al(0.06, 0.16)));
      break;
    }
    case 'selva':
    case 'insectos': {
      ruidoCont(c, t, filt('bandpass', 3500, 1, gan(0.05, s)), ROSA);
      ruidoCont(c, t, filt('lowpass', 300, 0.7, gan(0.12, s)), MARRON);
      c.tick = combinar(
        eventos(1.6, (tt) => insecto(s, tt, al(0.015, 0.05))),
        eventos(0.25, (tt) => {
          // rana grave
          for (let i = 0; i < 3; i++) {
            const g = gan(0, s);
            env(g.gain, tt + i * 0.11, 0.01, 0.07, 0.06);
            osc('triangle', al(180, 260), tt + i * 0.11, tt + i * 0.11 + 0.1, g);
          }
        }),
        eventos(0.4, (tt) => gota(s, tt, al(0.03, 0.07))),
      );
      break;
    }
    case 'infierno':
    case 'rugido': {
      const lp2 = filt('lowpass', 420, 0.7, gan(0.55, s));
      ruidoCont(c, t, filt('lowpass', 180, 1, dist(3, lp2)), MARRON);
      const sub = gan(0.12, s);
      lfoCont(c, 0.13, 0.08, sub.gain, t);
      oscCont(c, 'sine', 38, t, sub);
      oscCont(c, 'sine', 41, t, sub);
      c.tick = eventos(0.12, (tt) => {
        voz(s, tt, 2.6, [[0, al(70, 110)], [1.3, al(60, 120)], [2.6, al(50, 80)]], elegir(['o', 'u', 'a']), 0.06, { ataque: 0.8, vib: 3 });
      });
      break;
    }
  }
  return c;
}

// ============================================================================
// Instrumentos musicales
// ============================================================================

type Inst = (d: AudioNode, t: number, f: number, dur: number, v: number) => void;
type InstPad = (d: AudioNode, t: number, fs: number[], dur: number, v: number) => void;

const INST: Record<string, Inst> = {
  arco(d, t, f, dur, v) {
    const ataque = Math.min(0.35, dur * 0.4);
    const fin = t + dur + 0.8;
    const g = gan(0, d);
    envSost(g.gain, t, ataque, v, dur, 0.6);
    const lp = filt('lowpass', f * 2, 0.8, g);
    lp.frequency.setValueAtTime(f * 1.5, t);
    lp.frequency.linearRampToValueAtTime(Math.min(f * 5, 6000), t + ataque);
    lp.frequency.linearRampToValueAtTime(f * 3, t + dur);
    const vib = gan(0);
    vib.gain.setValueAtTime(0, t);
    vib.gain.linearRampToValueAtTime(14, t + Math.min(0.6, dur));
    osc('sine', al(4.8, 5.6), t, fin, vib);
    for (const det of [-7, 7]) {
      const o = osc('sawtooth', f, t, fin, lp, det);
      vib.connect(o.detune);
    }
  },
  pulsado(d, t, f, dur, v) {
    const caida = 0.9 + dur * 0.5;
    const g = gan(0, d);
    env(g.gain, t, 0.004, v, caida);
    const lp = filt('lowpass', f * 10, 2, g);
    lp.frequency.setValueAtTime(Math.min(f * 12, 9000), t);
    lp.frequency.exponentialRampToValueAtTime(f * 1.4, t + 0.35);
    osc('sawtooth', f, t, t + caida + 0.05, lp);
    osc('square', f * 2, t, t + caida + 0.05, gan(0.15, lp), 4);
    chasquido(d, t, Math.min(f * 5, 6000), 2, v * 0.25, 0.012);
  },
  laud(d, t, f, dur, v) {
    const caida = 1.4 + dur * 0.4;
    const g = gan(0, d);
    env(g.gain, t, 0.003, v, caida);
    const lp = filt('lowpass', f * 6, 1.2, g);
    lp.frequency.setValueAtTime(Math.min(f * 8, 8000), t);
    lp.frequency.exponentialRampToValueAtTime(f * 1.6, t + 0.5);
    osc('triangle', f, t, t + caida + 0.05, lp);
    osc('sawtooth', f, t, t + caida + 0.05, gan(0.35, lp), 5);
    chasquido(d, t, Math.min(f * 6, 7000), 3, v * 0.18, 0.008);
  },
  flauta(d, t, f, dur, v) {
    const fin = t + dur + 0.5;
    const g = gan(0, d);
    envSost(g.gain, t, 0.09, v, dur, 0.3);
    const o = osc('sine', f, t, fin, g);
    osc('sine', f * 2, t, fin, gan(0.12, g));
    const vib = gan(0);
    vib.gain.setValueAtTime(0, t);
    vib.gain.linearRampToValueAtTime(f * 0.006, t + 0.4);
    vib.connect(o.frequency);
    osc('sine', 5, t, fin, vib);
    const gn = gan(0, d);
    envSost(gn.gain, t, 0.05, v * 0.35, dur * 0.6, 0.2);
    ruido(t, fin, filt('bandpass', f * 2, 4, gn), ROSA);
  },
  cristal(d, t, f, dur, v) {
    const caida = 1.6 + dur * 0.3;
    const g = gan(0, d);
    env(g.gain, t, 0.002, v, caida);
    osc('sine', f, t, t + caida + 0.05, g);
    osc('sine', f * 3.01, t, t + caida * 0.5, gan(0.18, g));
    osc('sine', f * 4.2, t, t + caida * 0.3, gan(0.08, g));
  },
  metal(d, t, f, dur, v) {
    const fin = t + dur + 0.5;
    const g = gan(0, d);
    envSost(g.gain, t, 0.05, v, dur, 0.35);
    const lp = filt('lowpass', 300, 1.5, g);
    lp.frequency.setValueAtTime(250, t);
    lp.frequency.exponentialRampToValueAtTime(Math.min(f * 7, 5000), t + 0.08);
    lp.frequency.exponentialRampToValueAtTime(f * 2, t + dur + 0.3);
    const ds = dist(2.5, lp);
    osc('sawtooth', f, t, fin, ds);
    osc('sawtooth', f, t, fin, ds, 9);
    osc('sawtooth', f / 2, t, fin, gan(0.5, ds), -5);
  },
  arcoCorto(d, t, f, _dur, v) {
    const g = gan(0, d);
    env(g.gain, t, 0.012, v, 0.18);
    const lp = filt('lowpass', f * 5, 1, g);
    osc('sawtooth', f, t, t + 0.25, lp, -6);
    osc('sawtooth', f, t, t + 0.25, lp, 6);
  },
  bajo(d, t, f, dur, v) {
    const fin = t + dur + 0.7;
    const g = gan(0, d);
    envSost(g.gain, t, 0.08, v, dur, 0.5);
    const lp = filt('lowpass', 380, 0.7, g);
    osc('sine', f, t, fin, lp);
    osc('triangle', f * 2, t, fin, gan(0.3, lp));
  },
};

const PADS: Record<string, InstPad> = {
  organo(d, t, fs, dur, v) {
    const fin = t + dur + 1.2;
    const g = gan(0, d);
    envSost(g.gain, t, 0.6, v, dur, 1);
    const lp = filt('lowpass', 2200, 0.6, g);
    for (const f of fs) {
      osc('sine', f, t, fin, lp);
      osc('sine', f * 2, t, fin, gan(0.45, lp), 2);
      osc('triangle', f * 4, t, fin, gan(0.08, lp), -2);
    }
  },
  cuerdas(d, t, fs, dur, v) {
    const fin = t + dur + 1.6;
    const g = gan(0, d);
    envSost(g.gain, t, Math.min(1.2, dur * 0.4), v, dur, 1.4);
    const lp = filt('lowpass', 500, 0.6, g);
    lp.frequency.linearRampToValueAtTime(1100, t + dur * 0.6);
    lp.frequency.linearRampToValueAtTime(600, t + dur + 1);
    for (const f of fs) {
      osc('sawtooth', f, t, fin, lp, -9);
      osc('sawtooth', f, t, fin, lp, 8);
    }
  },
  coro(d, t, fs, dur, v) {
    const fin = t + dur + 1.6;
    const g = gan(0, d);
    envSost(g.gain, t, Math.min(1.4, dur * 0.45), v * 2.2, dur, 1.4);
    const fb = formantes(Math.random() < 0.5 ? 'a' : 'o', g);
    const vib = gan(10);
    osc('sine', al(4.5, 5.5), t, fin, vib);
    for (const f of fs) {
      for (const det of [-12, 11]) {
        const o = osc('sawtooth', f, t, fin, fb.entrada, det);
        vib.connect(o.detune);
      }
    }
  },
};

// ---------- percusion ----------

function taiko(d: AudioNode, t: number, f: number, v: number): void {
  const g = gan(0, d);
  env(g.gain, t, 0.004, v, 0.55);
  const s = osc('sine', f * 1.7, t, t + 0.65, g);
  s.frequency.exponentialRampToValueAtTime(f, t + 0.08);
  const gn = gan(0, d);
  env(gn.gain, t, 0.002, v * 0.5, 0.12);
  ruido(t, t + 0.15, filt('lowpass', 700, 1, gn), ROSA);
}

function marco(d: AudioNode, t: number, grave: boolean, v: number): void {
  if (grave) {
    const g = gan(0, d);
    env(g.gain, t, 0.003, v, 0.3);
    const s = osc('sine', 110, t, t + 0.35, g);
    s.frequency.exponentialRampToValueAtTime(65, t + 0.15);
    chasquido(d, t, 260, 1.5, v * 0.4, 0.08);
  } else {
    chasquido(d, t, al(2200, 3000), 2, v * 0.6, 0.05);
    const g = gan(0, d);
    env(g.gain, t, 0.001, v * 0.25, 0.04);
    osc('triangle', 420, t, t + 0.06, g);
  }
}

function golpeHumedo(d: AudioNode, t: number, f: number, v: number): void {
  const g = gan(0, d);
  env(g.gain, t, 0.002, v, 0.14);
  const b = filt('bandpass', f, 12, g);
  const s = osc('triangle', f * 0.7, t, t + 0.18, b);
  s.frequency.exponentialRampToValueAtTime(f * 1.25, t + 0.05);
  b.frequency.exponentialRampToValueAtTime(f * 1.4, t + 0.1);
  chasquido(d, t, f * 3, 4, v * 0.2, 0.02);
}

function latidoGolpe(d: AudioNode, t: number, v: number): void {
  const g = gan(0, d);
  env(g.gain, t, 0.008, v, 0.2);
  const s = osc('sine', 62, t, t + 0.26, filt('lowpass', 160, 0.7, g));
  s.frequency.exponentialRampToValueAtTime(36, t + 0.18);
  const gn = gan(0, d);
  env(gn.gain, t, 0.005, v * 0.35, 0.08);
  ruido(t, t + 0.1, filt('lowpass', 220, 1, gn), MARRON);
}

// ============================================================================
// Definicion de pistas
// ============================================================================

const EOLIO = [0, 2, 3, 5, 7, 8, 10];
const FRIGIO = [0, 1, 3, 5, 7, 8, 10];
const FRIGIO_DOM = [0, 1, 4, 5, 7, 8, 10];
const DORICO = [0, 2, 3, 5, 7, 9, 10];
const LOCRIO = [0, 1, 3, 5, 6, 8, 10];
const ARMONICA = [0, 2, 3, 5, 7, 8, 11];

type TipoDron = 'organo' | 'oscuro' | 'arena' | 'selva' | 'hielo' | 'distorsion' | 'suave';
type TipoPerc = 'taiko' | 'marco' | 'humeda' | 'latido' | 'lejano' | 'jefe' | 'ninguna';

interface Pista {
  bpm: number;
  raiz: number; // midi
  escala: number[];
  prog: number[][];
  dron: TipoDron;
  dronVol: number;
  pads: string[];
  padVol: number;
  mel: string | null;
  melVol: number;
  densidad: number;
  registro: number; // grados por encima de la raiz
  silencio: number; // prob. de frase sin melodia
  arp: string | null;
  arpVol: number;
  bajo: number; // volumen (0 = sin bajo)
  campana: number; // prob. por compas
  perc: TipoPerc;
  percVol: number;
  textura: TipoLecho | null;
  texturaVol: number;
  construir?: boolean;
  disonante?: boolean;
  /** Cada cuánto (probabilidad por frase) suena el tema del juego en vez de una frase improvisada. */
  tema?: number;
}

function pista(p: Partial<Pista> & Pick<Pista, 'bpm' | 'raiz' | 'escala'>): Pista {
  return {
    prog: [[0, 5, 3, 4], [0, 3, 5, 4], [0, 6, 5, 4], [0, 3, 0, 4]],
    dron: 'oscuro', dronVol: 0.14, pads: [], padVol: 0.05, mel: null, melVol: 0.12,
    densidad: 0.3, registro: 14, silencio: 0.3, arp: null, arpVol: 0.1, bajo: 0,
    campana: 0, perc: 'ninguna', percVol: 0.35, textura: null, texturaVol: 0.25,
    ...p,
  };
}

const PISTAS: Record<Exclude<Musica, null>, Pista> = {
  menu: pista({
    bpm: 54, raiz: 38, escala: EOLIO, dron: 'organo', pads: ['organo', 'coro'], padVol: 0.045,
    mel: 'arco', melVol: 0.1, densidad: 0.3, campana: 0.3, bajo: 0.12, silencio: 0.25,
    prog: [[0, 5, 3, 4], [0, 3, 6, 4], [0, 5, 6, 4]],
  }),
  intro: pista({
    bpm: 50, raiz: 36, escala: ARMONICA, dron: 'oscuro', pads: ['cuerdas', 'coro'], padVol: 0.05,
    mel: 'arco', melVol: 0.11, densidad: 0.35, campana: 0.25, bajo: 0.15, perc: 'taiko', percVol: 0.45,
    construir: true, textura: 'viento', texturaVol: 0.15, silencio: 0.15,
    prog: [[0, 5, 3, 4], [0, 1, 0, 4], [0, 5, 1, 4]],
  }),
  campamento1: pista({
    bpm: 66, raiz: 40, escala: EOLIO, dron: 'suave', dronVol: 0.1, arp: 'laud', arpVol: 0.09,
    mel: 'flauta', melVol: 0.07, densidad: 0.2, silencio: 0.55, textura: 'fuego', texturaVol: 0.3,
    prog: [[0, 5, 3, 4], [0, 3, 0, 6], [0, 6, 5, 4]],
  }),
  campamento2: pista({
    bpm: 62, raiz: 38, escala: FRIGIO_DOM, dron: 'arena', dronVol: 0.08, arp: 'laud', arpVol: 0.09,
    mel: 'flauta', melVol: 0.07, densidad: 0.2, silencio: 0.55, textura: 'fuego', texturaVol: 0.3,
    prog: [[0, 1, 0, 6], [0, 6, 5, 1], [0, 3, 1, 0]],
  }),
  campamento3: pista({
    bpm: 70, raiz: 43, escala: DORICO, dron: 'suave', dronVol: 0.1, arp: 'laud', arpVol: 0.09,
    mel: 'flauta', melVol: 0.07, densidad: 0.25, registro: 7, silencio: 0.5, textura: 'fuego', texturaVol: 0.3,
    prog: [[0, 3, 0, 4], [0, 6, 3, 0], [0, 3, 6, 4]],
  }),
  campamento4: pista({
    bpm: 58, raiz: 41, escala: EOLIO, dron: 'suave', dronVol: 0.1, arp: 'laud', arpVol: 0.09,
    mel: 'arco', melVol: 0.06, densidad: 0.2, silencio: 0.55, textura: 'fuego', texturaVol: 0.3,
    prog: [[0, 5, 2, 6], [0, 3, 5, 4], [0, 5, 6, 0]],
  }),
  campamento5: pista({
    bpm: 54, raiz: 37, escala: FRIGIO, dron: 'oscuro', dronVol: 0.1, arp: 'laud', arpVol: 0.08,
    mel: 'arco', melVol: 0.06, densidad: 0.2, silencio: 0.55, textura: 'fuego', texturaVol: 0.3,
    prog: [[0, 1, 0, 6], [0, 5, 1, 0], [0, 3, 1, 6]],
  }),
  // acto 6: la ciudad ahogada, campanas bajo el agua y lluvia
  campamento6: pista({
    bpm: 52, raiz: 36, escala: EOLIO, dron: 'suave', dronVol: 0.1, arp: 'laud', arpVol: 0.07,
    mel: 'flauta', melVol: 0.06, densidad: 0.2, silencio: 0.6, campana: 0.35, textura: 'lluvia', texturaVol: 0.25,
    prog: [[0, 5, 3, 4], [0, 3, 5, 6], [0, 5, 6, 4]],
  }),
  acto6: pista({
    bpm: 50, raiz: 34, escala: FRIGIO, dron: 'organo', dronVol: 0.1, pads: ['coro'], padVol: 0.04,
    mel: 'arco', melVol: 0.08, densidad: 0.25, registro: 7, campana: 0.6, perc: 'lejano', percVol: 0.3,
    textura: 'lluvia', texturaVol: 0.25, prog: [[0, 1, 5, 0], [0, 6, 1, 0], [0, 3, 1, 5]],
  }),
  // acto 7: la corona del dios sediento, coro y cristal sobre el vacío
  campamento7: pista({
    bpm: 50, raiz: 38, escala: DORICO, dron: 'suave', dronVol: 0.1, arp: 'laud', arpVol: 0.07,
    mel: 'cristal', melVol: 0.06, densidad: 0.2, silencio: 0.6, textura: 'viento', texturaVol: 0.2,
    prog: [[0, 3, 4, 0], [0, 6, 3, 4], [0, 4, 6, 0]],
  }),
  acto7: pista({
    bpm: 46, raiz: 33, escala: LOCRIO, dron: 'distorsion', dronVol: 0.1, pads: ['coro', 'organo'], padVol: 0.05,
    mel: 'cristal', melVol: 0.08, densidad: 0.3, registro: 21, campana: 0.25, perc: 'latido', percVol: 0.35, disonante: true,
    textura: 'viento', texturaVol: 0.22, prog: [[0, 1, 4, 0], [0, 4, 1, 6], [0, 6, 4, 1]],
  }),
  acto1: pista({
    bpm: 58, raiz: 38, escala: EOLIO, dron: 'organo', pads: ['organo'], padVol: 0.04,
    mel: 'arco', melVol: 0.1, densidad: 0.3, campana: 0.45, bajo: 0.1, perc: 'lejano', percVol: 0.3,
    textura: 'lluvia', texturaVol: 0.18,
  }),
  acto2: pista({
    bpm: 72, raiz: 40, escala: FRIGIO_DOM, dron: 'arena', dronVol: 0.12, pads: [],
    mel: 'pulsado', melVol: 0.11, densidad: 0.45, registro: 7, silencio: 0.25, perc: 'marco', percVol: 0.35,
    textura: 'viento', texturaVol: 0.18, prog: [[0, 1, 0, 1], [0, 6, 5, 1], [0, 3, 1, 0]],
  }),
  acto3: pista({
    bpm: 76, raiz: 36, escala: DORICO, dron: 'selva', dronVol: 0.12, pads: ['cuerdas'], padVol: 0.03,
    mel: 'flauta', melVol: 0.1, densidad: 0.3, registro: 7, perc: 'humeda', percVol: 0.3,
    textura: 'insectos', texturaVol: 0.3, prog: [[0, 3, 0, 6], [0, 4, 3, 0], [0, 6, 3, 4]],
  }),
  acto4: pista({
    bpm: 48, raiz: 39, escala: EOLIO, dron: 'hielo', dronVol: 0.12, pads: ['cuerdas'], padVol: 0.035,
    mel: 'cristal', melVol: 0.08, densidad: 0.3, registro: 21, silencio: 0.3, campana: 0.15,
    textura: 'aullido', texturaVol: 0.22, prog: [[0, 5, 2, 6], [0, 3, 5, 6], [0, 6, 5, 3]],
  }),
  acto5: pista({
    bpm: 56, raiz: 35, escala: LOCRIO, dron: 'distorsion', dronVol: 0.12, pads: ['coro'], padVol: 0.04,
    mel: 'arco', melVol: 0.08, densidad: 0.25, registro: 7, perc: 'latido', percVol: 0.45, disonante: true,
    textura: 'rugido', texturaVol: 0.25, prog: [[0, 1, 0, 4], [0, 4, 1, 0], [0, 6, 1, 4]],
  }),
  mazmorra: pista({
    bpm: 52, raiz: 37, escala: FRIGIO, dron: 'oscuro', dronVol: 0.13, pads: [],
    mel: 'pulsado', melVol: 0.08, densidad: 0.15, registro: 7, silencio: 0.45, campana: 0.12,
    perc: 'lejano', percVol: 0.3, textura: 'goteo', texturaVol: 0.3,
    prog: [[0, 1, 0, 0], [0, 0, 1, 6], [0, 3, 1, 0]],
  }),
  // mazmorras de cada acto: la misma calma de la de Velmora, con el color de su tierra
  mazmorra2: pista({ bpm: 50, raiz: 38, escala: FRIGIO_DOM, dron: 'arena', dronVol: 0.12, pads: [], mel: 'flauta', melVol: 0.06, densidad: 0.15, registro: 7, silencio: 0.5, campana: 0.1, perc: 'lejano', percVol: 0.25, textura: 'viento', texturaVol: 0.25, prog: [[0, 1, 0, 0], [0, 0, 1, 6], [0, 3, 1, 0]] }),
  mazmorra3: pista({ bpm: 54, raiz: 36, escala: DORICO, dron: 'selva', dronVol: 0.12, pads: [], mel: 'pulsado', melVol: 0.07, densidad: 0.18, registro: 7, silencio: 0.45, campana: 0.08, perc: 'lejano', percVol: 0.3, textura: 'insectos', texturaVol: 0.25, prog: [[0, 1, 0, 0], [0, 0, 1, 6], [0, 3, 1, 0]] }),
  mazmorra4: pista({ bpm: 48, raiz: 40, escala: EOLIO, dron: 'hielo', dronVol: 0.13, pads: [], mel: 'cristal', melVol: 0.06, densidad: 0.14, registro: 7, silencio: 0.5, campana: 0.15, perc: 'lejano', percVol: 0.2, textura: 'goteo', texturaVol: 0.3, prog: [[0, 1, 0, 0], [0, 0, 1, 6], [0, 3, 1, 0]] }),
  mazmorra5: pista({ bpm: 56, raiz: 34, escala: LOCRIO, dron: 'distorsion', dronVol: 0.12, pads: [], mel: 'pulsado', melVol: 0.07, densidad: 0.2, registro: 7, silencio: 0.4, campana: 0.05, perc: 'lejano', percVol: 0.35, textura: 'fuego', texturaVol: 0.3, disonante: true, prog: [[0, 1, 0, 0], [0, 0, 1, 6], [0, 3, 1, 0]] }),
  mazmorra6: pista({ bpm: 46, raiz: 37, escala: FRIGIO, dron: 'organo', dronVol: 0.11, pads: [], mel: 'arco', melVol: 0.06, densidad: 0.14, registro: 7, silencio: 0.5, campana: 0.25, perc: 'lejano', percVol: 0.2, textura: 'goteo', texturaVol: 0.35, prog: [[0, 1, 0, 0], [0, 0, 1, 6], [0, 3, 1, 0]] }),
  mazmorra7: pista({ bpm: 50, raiz: 41, escala: ARMONICA, dron: 'organo', dronVol: 0.12, pads: ['coro'], padVol: 0.04, mel: 'cristal', melVol: 0.07, densidad: 0.16, registro: 7, silencio: 0.45, campana: 0.2, perc: 'lejano', percVol: 0.25, textura: 'viento', texturaVol: 0.2, prog: [[0, 1, 0, 0], [0, 0, 1, 6], [0, 3, 1, 0]] }),
  jefe: pista({
    bpm: 78, raiz: 33, escala: FRIGIO, dron: 'distorsion', dronVol: 0.13, pads: ['coro'], padVol: 0.05,
    mel: 'metal', melVol: 0.09, densidad: 0.5, registro: 7, silencio: 0.1, bajo: 0.15, campana: 0.1,
    perc: 'jefe', percVol: 0.5, disonante: true, prog: [[0, 1, 0, 6], [0, 5, 1, 4], [0, 1, 5, 1]],
  }),
};

// umbrales (en compases) para la intro que se construye
const UMBRAL: Record<string, number> = { pad: 2, coro: 6, bajo: 4, mel: 8, campana: 10, perc: 12 };

const ARPEGIOS = [
  [0, 2, 4, 7, 4, 2, 4, 7],
  [0, 4, 7, 9, 7, 4, 2, 4],
  [0, 4, 2, 4, 7, 4, 2, 4],
  [-3, 0, 2, 4, 2, 0, 2, 4],
  [0, 7, 4, 7, 2, 7, 4, 7],
];

// ============================================================================
// Reproductor generativo
// ============================================================================

interface Nota { deg: number; len: number; vel: number }

interface Rep {
  id: Exclude<Musica, null>;
  p: Pista;
  salida: GainNode;
  capas: Capa[];
  sd: number; // duracion de corchea
  proximo: number;
  paso: number;
  semilla: number;
  motivo: (Nota | null)[];
  frase: (Nota | null)[];
  prog: number[];
  arp: number[];
  fin: number; // >0 cuando se esta desvaneciendo
  /** La obra de la orquesta grabada (audio/partitura.ts). Sin ella suena la generativa de osciladores. */
  obra?: Obra; t0?: number; envio?: GainNode;
}

let repActual: Rep | null = null;
let reps: Rep[] = [];
let musicaPedida: Musica = null;

function gradoAMidi(p: Pista, deg: number): number {
  const n = p.escala.length;
  const oct = Math.floor(deg / n);
  const i = ((deg % n) + n) % n;
  return p.raiz + (p.escala[i] as number) + 12 * oct;
}

function generarMotivo(rng: () => number, densidad: number): (Nota | null)[] {
  const ev: (Nota | null)[] = new Array<Nota | null>(16).fill(null);
  const largos = [1, 2, 2, 3, 4, 4, 6];
  const pasos = [-2, -1, -1, 1, 1, 2, 0, -3, 3, -1];
  let s = 0;
  let d = [0, 2, 4][Math.floor(rng() * 3)] as number;
  while (s < 16) {
    const len = Math.min(largos[Math.floor(rng() * largos.length)] as number, 16 - s);
    if (s === 0 || rng() < densidad + 0.3) ev[s] = { deg: d, len, vel: 0.7 + rng() * 0.3 };
    s += len;
    d = lim(d + (pasos[Math.floor(rng() * pasos.length)] as number), -3, 9);
  }
  return ev;
}

function variar(m: (Nota | null)[], op: number, rng: () => number): (Nota | null)[] {
  const r: (Nota | null)[] = new Array<Nota | null>(16).fill(null);
  const primero = m.find((x) => x) ?? { deg: 0, len: 1, vel: 1 };
  for (let s = 0; s < 16; s++) {
    const n = m[s];
    if (!n) continue;
    switch (op) {
      case 1: r[s] = { ...n, deg: 2 * primero.deg - n.deg }; break; // inversion
      case 2: { const ns = 16 - s - n.len; if (ns >= 0) r[ns] = { ...n }; break; } // retrogrado
      case 3: r[s] = { ...n, deg: n.deg + 2 }; break; // tercera arriba
      case 4: if (s === 0 || rng() > 0.35) r[s] = { ...n }; break; // raleo
      case 5: // ornamento
        if (n.len >= 2 && rng() < 0.5) {
          r[s] = { ...n, len: n.len - 1 };
          r[s + n.len - 1] = { deg: n.deg + (rng() < 0.5 ? 1 : -1), len: 1, vel: n.vel * 0.8 };
        } else r[s] = { ...n };
        break;
      default: r[s] = { ...n };
    }
  }
  return r;
}

/**
 * El tema del juego, el Réquiem: un lamento en menor que baja de la quinta a la tónica y una respuesta que sube y vuelve
 * a caer. Está escrito en grados de la escala, así que cada acto lo canta en su modo y con su instrumento (el arco en el
 * menú, la flauta junto al fuego, el metal en el infierno): es lo que se queda en la cabeza. Dos estrofas; la segunda
 * abre más arriba y cierra larga.
 */
const TEMA: [number, number][][] = [
  [[4, 3], [5, 1], [4, 2], [2, 2], [3, 2], [2, 2], [0, 4], [0, 2], [2, 2], [4, 3], [3, 1], [2, 2], [1, 2], [0, 4]],
  [[7, 3], [6, 1], [5, 2], [4, 2], [5, 2], [2, 2], [4, 4], [3, 2], [2, 2], [1, 2], [2, 2], [0, 8]],
];
/** Con qué frecuencia suena el tema según la pista: mucho en el menú y junto al fuego, poco bajo tierra, nunca en el jefe. */
const temaDe = (id: string, P: Pista): number => P.tema ?? (id === 'menu' ? 0.62 : id === 'intro' ? 0.5 : id.startsWith('campamento') ? 0.42 : id.startsWith('acto') ? 0.24 : id.startsWith('mazmorra') ? 0.14 : 0);
function fraseTema(k: number): (Nota | null)[] {
  const f = new Array<Nota | null>(32).fill(null); let s2 = 0;
  for (const [deg, len] of TEMA[k % TEMA.length] as [number, number][]) { if (s2 >= 32) break; f[s2] = { deg, len, vel: s2 % 16 === 0 ? 1 : 0.82 }; s2 += len; }
  return f;
}
function nuevaFrase(r: Rep, compas: number): void {
  const n = Math.floor(compas / 4);
  const rng = mulberry32((r.semilla + Math.imul(n + 1, 2654435761)) >>> 0);
  const P = r.p;
  if (n % 2 === 0) r.prog = P.prog[Math.floor(rng() * P.prog.length)] as number[];
  if (n > 0 && n % 6 === 0) {
    // mutacion lenta del motivo: sigue reconocible pero evoluciona
    const idx = r.motivo.findIndex((x, i) => x && i > 0 && rng() < 0.4);
    const nota = idx >= 0 ? r.motivo[idx] : null;
    if (nota) nota.deg = lim(nota.deg + (rng() < 0.5 ? 1 : -1), -3, 9);
  }
  r.arp = ARPEGIOS[Math.floor(rng() * ARPEGIOS.length)] as number[];
  r.frase = new Array<Nota | null>(32).fill(null);
  // el tema: nunca dos frases seguidas, y las dos estrofas se alternan
  if (P.mel && n > 0 && !(r as any).huboTema && rng() < temaDe(r.id, P)) { (r as any).huboTema = true; (r as any).estrofa = ((r as any).estrofa ?? -1) + 1; r.frase = fraseTema((r as any).estrofa); (globalThis as any).__temas = ((globalThis as any).__temas ?? 0) + 1; return; }
  (r as any).huboTema = false;
  if (rng() < P.silencio) return;
  const ops = [0, 0, 1, 2, 3, 4, 5, 5];
  const v1 = variar(r.motivo, ops[Math.floor(rng() * ops.length)] as number, rng);
  const v2 = variar(r.motivo, ops[Math.floor(rng() * ops.length)] as number, rng);
  // cadencia: la ultima nota de la respuesta reposa en la tonica o la quinta
  for (let s = 15; s >= 0; s--) {
    const x = v2[s];
    if (x) { x.deg = rng() < 0.6 ? 0 : 4; break; }
  }
  for (let s = 0; s < 16; s++) {
    r.frase[s] = v1[s] ?? null;
    r.frase[16 + s] = v2[s] ?? null;
  }
}

function crearDron(tipo: TipoDron, raiz: number, dest: AudioNode, vol: number, t: number): Capa {
  const c = nuevaCapa(dest, vol, t, 3);
  const s = c.salida;
  const f = mtof(raiz);
  switch (tipo) {
    case 'organo': {
      const lp = filt('lowpass', 800, 0.7, s);
      lfoCont(c, 0.04, 300, lp.frequency, t);
      oscCont(c, 'sine', f, t, lp);
      oscCont(c, 'sine', f * 2, t, gan(0.5, lp), 3);
      oscCont(c, 'triangle', f * 3, t, gan(0.18, lp), -3);
      oscCont(c, 'sine', f / 2, t, gan(0.6, lp));
      break;
    }
    case 'oscuro': {
      const lp = filt('lowpass', 320, 1.5, s);
      lfoCont(c, 0.05, 160, lp.frequency, t);
      oscCont(c, 'sawtooth', f / 2, t, lp, -6);
      oscCont(c, 'sawtooth', f, t, gan(0.6, lp), 7);
      oscCont(c, 'sine', f / 2, t, gan(0.8, s));
      break;
    }
    case 'arena': {
      const b = filt('bandpass', f * 4, 3, s);
      lfoCont(c, 0.09, f * 2, b.frequency, t);
      const g = gan(1.4, b);
      lfoCont(c, 0.3, 0.3, g.gain, t);
      oscCont(c, 'sawtooth', f, t, g);
      oscCont(c, 'sawtooth', f * 1.5, t, gan(0.5, g), 4);
      oscCont(c, 'sine', f / 2, t, gan(0.6, s));
      break;
    }
    case 'selva': {
      const g = gan(0.8, s);
      lfoCont(c, 0.17, 0.3, g.gain, t);
      oscCont(c, 'sine', f, t, g);
      oscCont(c, 'sine', f * 1.5, t, gan(0.35, g), 5);
      const lp = filt('lowpass', 250, 2, gan(0.5, s));
      lfoCont(c, 0.07, 120, lp.frequency, t);
      oscCont(c, 'sawtooth', f / 2, t, lp);
      break;
    }
    case 'hielo': {
      oscCont(c, 'sine', f, t, gan(0.7, s));
      for (const [semi, rate] of [[36, 0.23], [43, 0.31], [48, 0.17], [51, 0.27]] as const) {
        const g = gan(0.06, s);
        lfoCont(c, rate, 0.06, g.gain, t);
        oscCont(c, 'sine', mtof(raiz + semi), t, g, al(-6, 6));
      }
      break;
    }
    case 'distorsion': {
      const lp = filt('lowpass', 380, 1, s);
      lfoCont(c, 0.06, 150, lp.frequency, t);
      const d = dist(4, lp);
      const pre = gan(0.5, d);
      oscCont(c, 'sawtooth', f / 2, t, pre);
      oscCont(c, 'sawtooth', f / 2 * 1.06, t, pre); // segunda menor batiendo
      oscCont(c, 'sine', f / 2, t, gan(0.9, s));
      break;
    }
    case 'suave': {
      const lp = filt('lowpass', 500, 0.7, s);
      oscCont(c, 'triangle', f, t, lp);
      oscCont(c, 'sine', f * 1.5, t, gan(0.4, lp), 3);
      oscCont(c, 'sine', f / 2, t, gan(0.6, lp));
      lfoCont(c, 0.08, 0.25, s.gain, t);
      break;
    }
  }
  return c;
}

let ultActo = 1;
/** Las capas de osciladores de una pista: el dron y su textura. */
function capasViejas(P: Pista, salida: GainNode, t: number): Capa[] { const c: Capa[] = [crearDron(P.dron, P.raiz, salida, P.dronVol, t)]; if (P.textura && !(hayBucle('viento') && orquestaViva())) c.push(crearLecho(P.textura, salida, P.texturaVol, t)); return c; }
function crearRep(id: Exclude<Musica, null>): Rep {
  const t = ac.currentTime;
  const P = PISTAS[id];
  const salida = gan(0, busMusica);
  salida.gain.setValueAtTime(0, t);
  salida.gain.linearRampToValueAtTime(1, t + 2);
  const envio = gan(0.35, ecoMusica);
  salida.connect(envio);
  if (id !== 'jefe' && id !== 'menu' && id !== 'intro') ultActo = actoDe(id);
  // (con la orquesta: la obra arranca cuando sus notas están listas, y si no llegan suena la de siempre)
  const obra = hayObra(id) && !(globalThis as any).__sonidoViejo ? crearObra(ac, id, id === 'jefe' ? ultActo : actoDe(id), busMusica, ecoMusica) : undefined; if (obra) { envio.gain.value = 0; if (id === 'jefe') setTimeout(() => pedirOrquesta(PIDE_CADENCIA(ultActo)), 5000); }
  // semilla estable por pista + variacion por sesion (coherente dentro de la sesion)
  const semilla = (hash(id) ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0;
  const rng = mulberry32(semilla);
  const r: Rep = {
    id, p: P, salida, capas: obra ? [] : capasViejas(P, salida, t), sd: obra ? obra.sd : 30 / P.bpm, proximo: t + 0.15, paso: 0, semilla,
    motivo: generarMotivo(rng, P.densidad), frase: [], prog: P.prog[0] as number[],
    arp: ARPEGIOS[0] as number[], fin: 0, obra, t0: t, envio,
  };
  return r;
}
/** ¿Ya puede sonar? La obra espera a tener sus notas (unos segundos); si no llegan, vuelve la generativa. */
function obraLista(r: Rep, ahora: number): boolean {
  const o = r.obra; if (!o || o.viva) return true; const k = listaObra(o), e = ahora - (r.t0 ?? ahora);
  if (k > 0.85 || (k > 0.5 && e > 4)) { o.viva = true; r.proximo = ahora + 0.12; return true; }
  if (e > 15 || !orquestaViva()) { soltarObra(o); r.obra = undefined; r.sd = 30 / r.p.bpm; r.envio?.gain.setTargetAtTime(0.35, ahora, 0.3); r.capas = capasViejas(r.p, r.salida, ahora); r.proximo = ahora + 0.1; return true; }
  r.proximo = ahora + 0.1; return false;
}

function activo(r: Rep, capa: string, compas: number): boolean {
  if (!r.p.construir) return true;
  return compas >= (UMBRAL[capa] ?? 0);
}

function pasoPista(r: Rep, t: number): number | void {
  if (r.obra) return pasoObra(r.obra, t);
  const P = r.p;
  const comp = r.paso % 8;
  const compas = Math.floor(r.paso / 8);
  const dCompas = r.sd * 8;
  const o = r.salida;
  if (comp === 0 && compas % 4 === 0) nuevaFrase(r, compas);
  const raizAc = r.prog[compas % 4] as number;
  const rngC = mulberry32((r.semilla ^ Math.imul(compas + 7, 40503)) >>> 0);
  const intensidadIntro = P.construir ? lim(compas / 16, 0.25, 1) : 1;

  if (comp === 0) {
    // pads
    const grados = [raizAc + 7, raizAc + 9, raizAc + 11];
    if (P.disonante && rngC() < 0.5) grados.push(raizAc + 8);
    const fs = grados.map((g) => mtof(gradoAMidi(P, g)));
    for (const pad of P.pads) {
      const capa = pad === 'coro' ? 'coro' : 'pad';
      if (activo(r, capa, compas)) PADS[pad]?.(o, t, fs, dCompas * 1.02, P.padVol * intensidadIntro);
    }
    if (P.bajo > 0 && activo(r, 'bajo', compas)) {
      INST.bajo?.(o, t, mtof(gradoAMidi(P, raizAc)), dCompas * 0.9, P.bajo);
    }
    if (P.campana > 0 && activo(r, 'campana', compas) && rngC() < P.campana) {
      const deg = [0, 4, 7][Math.floor(rngC() * 3)] as number;
      campanaFM(o, t + r.sd * Math.floor(rngC() * 4), mtof(gradoAMidi(P, deg + 14)), 3.5, 0.06);
    }
  }

  // melodia
  if (P.mel && activo(r, 'mel', compas)) {
    const n = r.frase[(compas % 4) * 8 + comp];
    if (n) {
      const f = mtof(gradoAMidi(P, n.deg + raizAc + P.registro));
      INST[P.mel]?.(o, t, f, n.len * r.sd * 1.05, P.melVol * n.vel);
    }
  }

  // arpegio (campamentos)
  if (P.arp) {
    const deg = r.arp[comp] as number;
    if (rngC() > 0.08 || comp === 0) {
      INST[P.arp]?.(o, t + al(0, 0.012), mtof(gradoAMidi(P, raizAc + 7 + deg)), r.sd * 2, P.arpVol * (comp === 0 ? 1 : 0.75));
    }
  }

  // percusion
  if (P.perc !== 'ninguna' && activo(r, 'perc', compas)) {
    const v = P.percVol * intensidadIntro;
    const azar = Math.random();
    switch (P.perc) {
      case 'taiko':
        if (comp === 0) taiko(o, t, 55, v);
        else if (comp === 5) taiko(o, t, 62, v * 0.6);
        else if (comp === 7 && azar < 0.3) taiko(o, t, 75, v * 0.4);
        break;
      case 'jefe':
        if (comp === 0 || comp === 4) taiko(o, t, 50, v);
        else if (comp === 3 || comp === 6) taiko(o, t, 62, v * 0.65);
        else if (azar < 0.35) taiko(o, t, 80, v * 0.35);
        break;
      case 'marco':
        if (comp === 0 || comp === 4) marco(o, t, true, v);
        else if (comp === 2 || comp === 3 || comp === 6) marco(o, t, false, v * (0.6 + azar * 0.4));
        else if (azar < 0.25) marco(o, t, false, v * 0.3);
        break;
      case 'humeda': {
        if (comp === 0) golpeHumedo(o, t, 140, v);
        const tonos = [300, 400, 450, 600, 800];
        if (azar < 0.35) golpeHumedo(o, t + (Math.random() < 0.3 ? r.sd / 2 : 0), elegir(tonos), v * al(0.3, 0.7));
        break;
      }
      case 'latido':
        if (comp === 0) latidoGolpe(o, t, v);
        else if (comp === 1) latidoGolpe(o, t - r.sd * 0.3, v * 0.6);
        break;
      case 'lejano':
        if (comp === 0 && compas % 2 === 0) taiko(o, t, 48, v * 0.7);
        break;
    }
  }
}

// ============================================================================
// Capa de combate
// ============================================================================

const combate = { salida: null as GainNode | null, eco: null as GainNode | null, obra: null as Obra | null, de: null as Rep | null, objetivo: 0, proximo: 0, paso: 0, hasta: 0 };

function crearCombate(): void {
  combate.salida = gan(0, busMusica);
  combate.salida.connect(gan(0.25, ecoMusica)); combate.eco = gan(0, ecoMusica);
}
/** La pelea con la orquesta: en el tono y encajada en el pulso de la obra que suena. Devuelve false si toca la de osciladores. */
function tickGuerra(desde: number, hasta: number): boolean {
  const r = repActual; if (!r?.obra) return false; if (!r.obra.viva || r.id === 'jefe') return true; const I = combate.objetivo; calmaObra(r.obra, I, desde); if (I < 0.02 && desde > combate.hasta) return true;
  if (!combate.obra || combate.obra.acto !== r.obra.acto || combate.obra.p !== r.obra.p) { if (combate.obra) { const v = combate.obra; finObra(v, desde, 0.8); setTimeout(() => soltarObra(v), 1500); } combate.obra = crearSuelta(ac, r.obra.p, r.obra.acto, combate.salida!, combate.eco!, r.id); combate.proximo = 0; }
  const sd = r.sd / pasoGuerraDe(r.id); if (combate.proximo < desde - 0.05 || combate.de !== r) { combate.de = r; combate.proximo = r.proximo; combate.paso = 0; }
  for (let n = 0; combate.proximo < hasta && n < 24; n++) { pasoGuerra(combate.obra, combate.paso, combate.proximo, I, sd); combate.proximo += sd; combate.paso++; } return true;
}

function tickCombate(desde: number, hasta: number): void {
  const o = combate.salida;
  if (!o) return;
  if (tickGuerra(desde, hasta)) return;
  if (combate.objetivo < 0.02 && desde > combate.hasta) return;
  const sd = 30 / 92;
  if (combate.proximo < desde - 0.05) {
    // alinear con el reproductor actual si existe
    combate.proximo = desde + 0.05;
    combate.paso = 0;
  }
  const raiz = repActual ? repActual.p.raiz : 38;
  const I = combate.objetivo;
  let n = 0;
  while (combate.proximo < hasta && n < 16) {
    const t = combate.proximo;
    const comp = combate.paso % 8;
    const compas = Math.floor(combate.paso / 8);
    const az = Math.random();
    if (comp === 0) taiko(o, t, 52, 0.55);
    else if (comp === 3) taiko(o, t, 66, 0.4);
    else if (comp === 4 && I > 0.45) taiko(o, t, 52, 0.45);
    else if ((comp === 6 || comp === 7) && az < 0.3 + I * 0.6) taiko(o, t, 82, 0.25);
    // ostinato frigio tenso
    const semis = [0, 0, 1, 0, 0, 0, 1, -1][comp] as number;
    INST.arcoCorto?.(o, t, mtof(raiz + 12 + semis), sd, 0.07 + I * 0.05);
    if (I > 0.6 && comp === 0 && compas % 2 === 0) {
      INST.arco?.(o, t, mtof(raiz + 36), sd * 15, 0.025);
      INST.arco?.(o, t, mtof(raiz + 37), sd * 15, 0.02);
    }
    combate.proximo += sd;
    combate.paso++;
    n++;
  }
}

// ============================================================================
// Latido (vida baja)
// ============================================================================

const latido = { salida: null as GainNode | null, on: false, proximo: 0, hasta: 0, periodo: 0.86, golpes: [] as number[] };

function crearLatido(): void {
  latido.salida = gan(0, busHorror);
}
/** Diferencia entre el reloj de audio y el de la página, para que la pantalla lata justo con el sonido. */
const relojPagina = (tAudio: number) => performance.now() / 1000 + (tAudio - ac.currentTime);

function tickLatido(desde: number, hasta: number): void {
  const o = latido.salida;
  if (!o) return;
  if (!latido.on && desde > latido.hasta) return;
  if (latido.proximo < desde - 0.05) latido.proximo = desde + 0.05;
  while (latido.proximo < hasta) {
    const t = latido.proximo;
    latidoGolpe(o, t, 0.8);
    latidoGolpe(o, t + latido.periodo * 0.31, 0.5);
    latido.golpes.push(relojPagina(t)); if (latido.golpes.length > 4) latido.golpes.shift();
    latido.proximo += latido.periodo * al(0.97, 1.03);
  }
}

// ============================================================================
// Ambiente
// ============================================================================

let ambActual: { id: IdAmbiente; capa: Capa | null } = { id: 'nada', capa: null };
let ambPedido: IdAmbiente = 'nada';
const ambViejos: { capa: Capa; fin: number }[] = [];

const MAPA_AMB: Record<Exclude<IdAmbiente, 'nada'>, TipoLecho> = {
  lluvia: 'lluvia', viento: 'viento', fuego: 'fuego', cueva: 'cueva', selva: 'selva', infierno: 'infierno',
};

function cambiarAmbiente(id: IdAmbiente): void {
  if (ambActual.id === id && (ambActual.capa || id === 'nada')) return;
  const t = ac.currentTime;
  if (ambActual.capa) {
    pararCapa(ambActual.capa, t);
    ambViejos.push({ capa: ambActual.capa, fin: t + 3 });
  }
  ambActual = { id, capa: id === 'nada' ? null : crearLecho(MAPA_AMB[id], busAmbiente, 0.9, t) };
}

// ============================================================================
// Planificador
// ============================================================================

const ANTICIPO = 0.3;

function tick(): void {
  if (!listo) return;
  try {
    if (ac.state !== 'running') return;
    const ahora = ac.currentTime;
    const hasta = ahora + ANTICIPO;
    for (const r of reps) {
      if (r.proximo < ahora - 0.05) r.proximo = ahora + 0.05; // pestana dormida: resincronizar
      let n = 0;
      if (!r.fin && obraLista(r, ahora)) {
        while (r.proximo < hasta && n < 16) {
          r.proximo += pasoPista(r, r.proximo) || r.sd;
          r.paso++;
          n++;
        }
      }
      for (const c of r.capas) c.tick?.(ahora, hasta);
    }
    // limpiar pistas desvanecidas
    reps = reps.filter((r) => {
      if (r.fin && ahora > r.fin) {
        try { r.salida.disconnect(); if (r.obra) soltarObra(r.obra); } catch { /* nada */ }
        return false;
      }
      return true;
    });
    tickCombate(ahora, hasta);
    tickLatido(ahora, hasta);
    ambActual.capa?.tick?.(ahora, hasta);
    for (let i = ambViejos.length - 1; i >= 0; i--) if ((ambViejos[i] as { fin: number }).fin < ahora) ambViejos.splice(i, 1);
  } catch { /* nunca lanzar */ }
}

function cambiarMusica(m: Musica): void {
  const t = ac.currentTime;
  if (repActual) {
    const r = repActual;
    const g = r.salida.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(0, t + 2);
    for (const c of r.capas) pararCapa(c, t + 0.5);
    if (r.obra) finObra(r.obra, t, 2.2);
    r.fin = t + 3;
    repActual = null;
  }
  if (m) {
    repActual = crearRep(m);
    reps.push(repActual);
  }
}

// ============================================================================
// Susurro
// ============================================================================

function susurrar(pan?: number, d = 0.15): void {
  const t0 = ac.currentTime + 0.05;
  const o = crearVoz(0.55, pan ?? al(-0.9, 0.9), d, REVERB_EXTRA.susurro ?? 0.5, busHorror);
  const n = 5 + Math.floor(Math.random() * 6);
  let t = t0;
  const vocales = Object.keys(VOCALES);
  const escala = al(0.9, 1.15);
  for (let i = 0; i < n; i++) {
    if (Math.random() < 0.35) {
      // consonante sibilante
      const d = al(0.04, 0.1);
      const g = gan(0, o);
      env(g.gain, t, 0.01, al(0.15, 0.3), d);
      ruido(t, t + d + 0.03, filt('highpass', al(3500, 6000), 1, g));
      t += d * 0.8;
    }
    const d = al(0.09, 0.24);
    const g = gan(0, o);
    g.gain.setValueAtTime(EPS, t);
    g.gain.exponentialRampToValueAtTime(al(0.5, 0.9), t + 0.03);
    g.gain.exponentialRampToValueAtTime(EPS, t + d);
    const fb = formantes(elegir(vocales), g, escala);
    const glide = al(0.88, 1.12);
    for (const f of fb.filtros) f.frequency.exponentialRampToValueAtTime(f.frequency.value * glide, t + d);
    ruido(t, t + d + 0.02, fb.entrada);
    t += d + al(0.02, 0.1) + (Math.random() < 0.18 ? al(0.15, 0.3) : 0);
  }
  vocesFin.push(t + 0.5);
  liberar(o, t - ac.currentTime + 1.5);
}

// ============================================================================
// Horror: dron de jefe y efectos de gore y sustos
// ============================================================================

const dron = { salida: null as GainNode | null, filtro: null as BiquadFilterNode | null, nivel: 0 };
/** Un dron grave y sucio que sube cuando hay un jefe despierto cerca: dos sierras desafinadas, un subgrave y ruido marrón. */
function crearDronJefe(): void {
  const t = ac.currentTime;
  dron.salida = gan(0, busHorror);
  dron.filtro = filt('lowpass', 180, 2, dron.salida);
  for (const [f, det] of [[41.2, 0], [41.2, 9], [61.7, -6]] as [number, number][]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = det; o.connect(gan(0.22, dron.filtro)); o.start(t); }
  const sub = ac.createOscillator(); sub.type = 'sine'; sub.frequency.value = 30.9; sub.connect(gan(0.5, dron.salida)); sub.start(t);
  const rb = ac.createBufferSource(); rb.buffer = ruidos[MARRON] as AudioBuffer; rb.loop = true; rb.connect(filt('lowpass', 260, 0.8, gan(0.35, dron.filtro))); rb.start(t);
  const l = ac.createOscillator(); l.frequency.value = 0.13; const lg = gan(70, dron.filtro.frequency as any); l.connect(lg); l.start(t);
}

/** Chapoteo de sangre: un golpe húmedo grave, ruido que se cierra rápido y unas gotas que caen después. */
function chapoteo(o: AudioNode, t: number, p: number, grande: boolean): number {
  const v = grande ? 0.7 : 0.7;
  golpeSordo(o, t, 140 * p, 55, v * 0.7, grande ? 0.16 : 0.09);
  const g = gan(0, o); env(g.gain, t, 0.003, v * 0.8, grande ? 0.22 : 0.12);
  const lp = filt('lowpass', 1400 * p, 1.2, g); lp.frequency.exponentialRampToValueAtTime(260, t + (grande ? 0.25 : 0.14));
  ruido(t, t + 0.3, lp, ROSA);
  const n = grande ? 7 : 3;
  for (let i = 0; i < n; i++) golpeHumedo(o, t + 0.05 + al(0, grande ? 0.5 : 0.25), al(500, 1100) * p, al(0.1, 0.25) * v);
  return grande ? 0.7 : 0.35;
}
const EFECTOS_HORROR: Record<string, Fx> = {
  chapoteo(o, t, p) { return chapoteo(o, t, p, false); },
  reventon(o, t, p) { golpeSordo(o, t, 90 * p, 38, 0.5, 0.3); return chapoteo(o, t + 0.01, p * 0.8, true); },
  /** Huesos que crujen: una ráfaga de chasquidos secos que se astillan, y el golpe sordo del montón al caer. */
  hueso_cruje(o, t, p) {
    const n = 7 + Math.floor(Math.random() * 6);
    let tt = t;
    for (let i = 0; i < n; i++) { chasquido(o, tt, al(1800, 4200) * p, al(3, 9), al(0.25, 0.6), al(0.01, 0.03)); tt += al(0.012, 0.06); }
    golpeSordo(o, tt, 220 * p, 90, 0.5, 0.08);
    crujido(o, t, 0.18, 900 * p, 0.25);
    return tt - t + 0.2;
  },
  /** Carne que se desgarra: ruido áspero que barre hacia arriba con un temblor, sobre un tirón grave. */
  desgarro(o, t, p) {
    const g = gan(0, o); envSost(g.gain, t, 0.01, 0.7, 0.22, 0.08);
    const b = filt('bandpass', 500 * p, 2.5, g); b.frequency.exponentialRampToValueAtTime(2600 * p, t + 0.28);
    const am = gan(0.5, b); lfo(38, 0.5, am.gain, t, t + 0.35, 'square');
    ruido(t, t + 0.36, am, BLANCO);
    golpeSordo(o, t, 110 * p, 50, 0.6, 0.12);
    chapoteo(o, t + 0.06, p, false);
    return 0.45;
  },
  /** El golpe del susto: un cluster grave de órgano y cuerdas que entra de golpe y un platillo raspado. */
  golpe_susto(o, t, p) {
    const g = gan(0, o); env(g.gain, t, 0.004, 0.2, 1.6);
    const lp = filt('lowpass', 1800, 0.9, g); lp.frequency.exponentialRampToValueAtTime(240, t + 1.4);
    for (const [f, det] of [[55, 0], [58.3, 4], [82.4, -3], [110, 6], [116.5, -5]] as [number, number][]) osc('sawtooth', f * p, t, t + 1.8, lp, det);
    golpeSordo(o, t, 70, 32, 0.55, 0.5);
    const gm = gan(0, o); env(gm.gain, t, 0.002, 0.35, 0.9); ruido(t, t + 1, filt('bandpass', 5200, 1.5, gm));
    return 1.9;
  },
  /**
   * El presagio: lo que suena al cruzar una puerta que no convenía cruzar. Dos graves casi iguales que se baten entre sí
   * y crecen despacio, un soplo que sube como aire que entra a una tumba, y una campana lejana, sola, al final.
   */
  presagio(o, t, p) {
    const g = gan(0, o); envSost(g.gain, t, 1.4, 0.34, 1.2, 2.2);
    const lp = filt('lowpass', 420, 0.8, g); lp.frequency.linearRampToValueAtTime(900, t + 2.4);
    for (const [f, det] of [[49, 0], [51.9, 0], [98, -6], [146.8, 5]] as [number, number][]) osc(f < 60 ? 'sine' : 'triangle', f * p, t, t + 5, lp, det);
    const gs = gan(0, o); envSost(gs.gain, t + 0.3, 1.8, 0.12, 0.3, 1.2);
    const bp = filt('bandpass', 300, 3, gs); bp.frequency.exponentialRampToValueAtTime(2200, t + 2.6); ruido(t + 0.3, t + 3.8, bp, ROSA);
    campanaFM(o, t + 2.7, 146.8 * p, 3.2, 0.2);
    return 6;
  },
};
/** Lo que se agacha la música y el ambiente (dB) y por cuánto (s) con cada cosa grande. */
const AGACHA: Record<string, [number, number]> = { rugido_jefe: [-7, 1.3], explosion: [-3, 0.45], trueno: [-5, 1.6], nivel: [-6, 1.8], objeto_unico: [-6, 1.7], muerte_heroe: [-9, 2], golpe_critico: [-1.5, 0.2], mision: [-4, 1.6], santuario: [-3, 1.4], campana: [-3, 1.8], grito_guerra: [-3, 0.7], golpe_susto: [-6, 1.6] };
/** Con qué se cubre una grabación que todavía no bajó: [efecto de la síntesis, volumen]. */
const RESPALDO = (id: string): [string, number] | null => { const m = /^v_([a-z]+)_([a-z]+)$/.exec(id); if (m) return m[2] === 'muerte' ? [m[1] === 'hueso' ? 'muerte_esqueleto' : 'muerte_monstruo', 0.9] : m[2] === 'dolor' ? null : [m[1] === 'bicho' || m[1] === 'alado' || m[1] === 'espectro' ? 'chillido' : m[1] === 'hueso' ? 'golpe_hueso' : 'grunido', 0.8]; if (id === 'golpe_critico') return ['golpe_carne', 1.2]; if (id === 'tajo_pesado' || id === 'tajo_puno') return ['tajo', 1]; return null; };
/** Lo último que sonó (para las pruebas: `__sonados`). */
const sonados: { id: string; t: number; vol: number; d: number; de: string }[] = [];
function registro(id: string, vol: number, d: number, de: string) { sonados.push({ id, t: Math.round(performance.now()), vol: +vol.toFixed(2), d: +d.toFixed(2), de }); if (sonados.length > 400) sonados.splice(0, 100); }
(globalThis as any).__sonados = sonados;

const HORROR = new Set([...Object.keys(EFECTOS_HORROR), 'susurro']);

// ============================================================================
// Héroe vivo (29 nov 2026): los pasos según el piso, el aliento cansado y el silencio de la muerte
// ============================================================================
//
// Cada familia de piso (mundo/pisos_familia.ts) tiene su pisada sintetizada: el talón y la punta (dos golpes a 25 a 55 ms),
// lo que suena el material (tierra sorda, piedra que chasca, tabla hueca, nieve que cruje, arena que sisea, agua que chapotea,
// hueso y ceniza que se astillan, metal que tañe) y todo con su azar en cada paso: nunca suena igual dos veces. La tabla de
// qué suena cada familia (y el archivo grabado que la reemplaza) está en audio/pasos.ts.
type FxPaso = (o: AudioNode, t: number, p: number, k: number) => number;
/** k: fuerza del paso (0,6 de puntillas, 1 caminando, 1,3 corriendo o cansado). */
const PASO_SINT: Record<string, FxPaso> = {
  tierra(o, t, p, k) {
    const dt = al(0.025, 0.05);
    for (const [tt, v] of [[t, 1], [t + dt, 0.55]] as [number, number][]) {
      golpeSordo(o, tt, al(85, 115) * p, al(45, 60), 0.26 * k * v, al(0.05, 0.08));
      const g = gan(0, o); env(g.gain, tt, 0.003, al(0.16, 0.24) * k * v, al(0.05, 0.09));
      ruido(tt, tt + 0.12, filt('lowpass', al(420, 760) * p, 0.9, g), ROSA);
    }
    // grava y ramitas: unos granos que crujen al girar el pie
    for (let i = 0, n = 1 + Math.floor(Math.random() * 4); i < n; i++) chasquido(o, t + dt + al(0, 0.05), al(1800, 4200), 4, al(0.015, 0.045) * k, al(0.004, 0.012));
    return 0.18;
  },
  piedra(o, t, p, k) {
    const dt = al(0.03, 0.055);
    // el taco que chasca seco y la suela que raspa
    chasquido(o, t, al(1700, 2900) * p, al(2.5, 4.5), 0.22 * k, al(0.018, 0.03));
    golpeSordo(o, t, al(170, 230) * p, al(80, 110), 0.18 * k, 0.04);
    chasquido(o, t + dt, al(2400, 3600) * p, al(3, 5), 0.11 * k, al(0.012, 0.022));
    const g = gan(0, o); env(g.gain, t + dt, 0.01, al(0.025, 0.06) * k, al(0.05, 0.09));
    ruido(t + dt, t + dt + 0.12, filt('highpass', al(3000, 4800), 0.7, g));
    return 0.16;
  },
  madera(o, t, p, k) {
    const dt = al(0.028, 0.05);
    // la tabla hueca: un golpe que resuena en la caja de las tablas, y a veces la madera vieja que se queja
    for (const [tt, v] of [[t, 1], [t + dt, 0.6]] as [number, number][]) {
      const g = gan(0, o); env(g.gain, tt, 0.002, 0.5 * k * v, al(0.08, 0.14));
      const b = filt('bandpass', al(190, 330) * p, al(5, 9), g); ruido(tt, tt + 0.16, b, ROSA);
      golpeSordo(o, tt, al(120, 160) * p, 70, 0.2 * k * v, 0.06);
      chasquido(o, tt, al(900, 1500) * p, 3, 0.08 * k * v, 0.015);
    }
    if (Math.random() < 0.22) {
      const g = gan(0, o); envSost(g.gain, t + 0.04, 0.03, 0.025 * k, 0.12, 0.08);
      const s = osc('sawtooth', al(95, 140), t + 0.04, t + 0.3, filt('bandpass', al(600, 900), 6, g));
      s.frequency.linearRampToValueAtTime(al(70, 110), t + 0.25);
    }
    return 0.32;
  },
  nieve(o, t, p, k) {
    // la nieve se aprieta: una ráfaga de granos que crujen y el soplo blando del pie que se hunde
    const n = 7 + Math.floor(Math.random() * 8), dur = al(0.1, 0.17);
    for (let i = 0; i < n; i++) chasquido(o, t + (i / n) * dur + al(0, 0.012), al(1400, 4600) * p, al(2, 6), al(0.05, 0.12) * k, al(0.004, 0.014));
    const g = gan(0, o); env(g.gain, t, 0.02, 0.14 * k, dur);
    ruido(t, t + dur + 0.05, filt('lowpass', al(900, 1400) * p, 0.8, g), ROSA);
    golpeSordo(o, t, 75 * p, 45, 0.12 * k, 0.07);
    return dur + 0.1;
  },
  arena(o, t, p, k) {
    // el grano que corre: un siseo que sube y se apaga, casi sin golpe
    const dur = al(0.12, 0.2), g = gan(0, o);
    g.gain.setValueAtTime(EPS, t); g.gain.exponentialRampToValueAtTime(0.11 * k, t + dur * 0.3); g.gain.exponentialRampToValueAtTime(EPS, t + dur);
    const b = filt('bandpass', al(2400, 4200) * p, 1.2, g); b.frequency.exponentialRampToValueAtTime(al(1400, 2200) * p, t + dur);
    ruido(t, t + dur + 0.02, b);
    golpeSordo(o, t, 70 * p, 42, 0.14 * k, 0.06);
    return dur + 0.05;
  },
  agua(o, t, p, k) {
    // el chapoteo: el agua que se abre (un barrido de ruido que se cierra), unas gotas que caen y la bota que sale del barro
    const g = gan(0, o); env(g.gain, t, 0.006, 0.34 * k, al(0.12, 0.2));
    const lp = filt('lowpass', al(1600, 2600) * p, 1.4, g); lp.frequency.exponentialRampToValueAtTime(al(320, 500), t + 0.18);
    ruido(t, t + 0.25, lp, ROSA);
    golpeSordo(o, t, 120 * p, 55, 0.2 * k, 0.08);
    for (let i = 0, n = 2 + Math.floor(Math.random() * 4); i < n; i++) golpeHumedo(o, t + al(0.04, 0.22), al(600, 1300) * p, al(0.04, 0.1) * k);
    if (Math.random() < 0.5) { const g2 = gan(0, o); env(g2.gain, t + 0.12, 0.02, 0.05 * k, 0.08); ruido(t + 0.12, t + 0.24, filt('bandpass', al(300, 520), 3, g2), MARRON); }
    return 0.34;
  },
  hueso(o, t, p, k) {
    // huesos y ceniza: astillas secas que se rompen bajo la bota y un soplo de polvo
    const n = 3 + Math.floor(Math.random() * 5);
    let tt = t;
    for (let i = 0; i < n; i++) { chasquido(o, tt, al(1600, 3800) * p, al(3, 8), al(0.08, 0.2) * k, al(0.008, 0.022)); tt += al(0.008, 0.03); }
    golpeSordo(o, t, al(140, 190) * p, 80, 0.16 * k, 0.05);
    const g = gan(0, o); env(g.gain, t + 0.01, 0.02, 0.06 * k, 0.12);
    ruido(t, t + 0.16, filt('lowpass', 1200 * p, 0.7, g), ROSA);
    return tt - t + 0.15;
  },
  metal(o, t, p, k) {
    // la plancha: un tañido corto y apagado (la bota lo ahoga) y el golpe sordo de la suela
    golpeMetalico(o, t, al(260, 380) * p, 0.42 * k, al(0.08, 0.16));
    golpeSordo(o, t, 130 * p, 70, 0.2 * k, 0.05);
    chasquido(o, t + al(0.03, 0.05), al(2600, 3800), 4, 0.06 * k, 0.015);
    return 0.22;
  },
};
/** Las muestras grabadas que reemplazan a la síntesis (audio/pasos.ts): se bajan una vez y se guardan decodificadas. */
const muestras = new Map<string, AudioBuffer | 'bajando' | null>();
function muestraLista(url: string): AudioBuffer | null {
  const m = muestras.get(url);
  if (m && m !== 'bajando') return m;
  if (m === undefined && listo) {
    muestras.set(url, 'bajando');
    fetch(url).then((r) => r.arrayBuffer()).then((b) => ac.decodeAudioData(b)).then((buf) => { muestras.set(url, buf); }).catch(() => { muestras.set(url, null); });
  }
  return null;
}
let pasoUlt = 0;
/** El eco de bajo tierra: un retardo corto que se realimenta y se oscurece (la piedra de la galería devuelve el paso). */
function conEco(dest: AudioNode, t: number, dur: number, eco: number): AudioNode {
  if (eco <= 0) return dest;
  const ent = gan(1, dest), d = ac.createDelay(0.5); d.delayTime.setValueAtTime(al(0.075, 0.11) * (0.8 + eco * 0.4), t);
  const fb = gan(0.26 + 0.14 * eco), oscuro = filt('lowpass', 1500, 0.7);
  ent.connect(d); d.connect(oscuro); oscuro.connect(fb); fb.connect(d); oscuro.connect(gan(0.42 * eco, dest));
  liberar(ent, dur + 1.2); liberar(d, dur + 1.2); liberar(fb, dur + 1.2);
  return ent;
}
/** El aliento del cansado (vida baja): toma aire corto por la boca y lo suelta largo, ronco. */
EFECTOS.jadeo = (o, t, p) => {
  const ent = al(0.16, 0.24), sal = al(0.32, 0.5), hueco = al(0.05, 0.1);
  const g1 = gan(0, o); g1.gain.setValueAtTime(EPS, t); g1.gain.exponentialRampToValueAtTime(0.09, t + ent * 0.7); g1.gain.exponentialRampToValueAtTime(EPS, t + ent);
  const b1 = filt('bandpass', al(1100, 1500) * p, 2.2, g1); b1.frequency.linearRampToValueAtTime(al(1500, 1900) * p, t + ent); ruido(t, t + ent + 0.02, b1, ROSA);
  const t2 = t + ent + hueco, g2 = gan(0, o);
  g2.gain.setValueAtTime(EPS, t2); g2.gain.exponentialRampToValueAtTime(0.13, t2 + 0.06); g2.gain.exponentialRampToValueAtTime(EPS, t2 + sal);
  const fb = formantes('a', g2, al(0.85, 1)); ruido(t2, t2 + sal + 0.02, fb.entrada, ROSA);
  // a veces la garganta suena: un gemido grave debajo del aire
  if (Math.random() < 0.45) { const g3 = gan(0, o); envSost(g3.gain, t2, 0.05, 0.03, sal * 0.6, 0.15); const s = osc('sawtooth', al(95, 125) * p, t2, t2 + sal + 0.2, filt('lowpass', 600, 1, g3)); s.frequency.linearRampToValueAtTime(al(75, 95) * p, t2 + sal); }
  return ent + hueco + sal + 0.1;
};
/** El silencio de la muerte: el mundo se apaga unos segundos y queda un zumbido bajo, como dentro del cráneo. */
let silencioHasta = 0;
function silencioDeMuerte(seg: number): void {
  const t = ac.currentTime;
  silencioHasta = t + seg;
  for (const [b, v] of [[busMusica, vols.musica * 0.75], [busAmbiente, vols.efectos * 0.65], [busEfectos, vols.efectos]] as [GainNode, number][]) {
    b.gain.cancelScheduledValues(t); b.gain.setValueAtTime(b.gain.value, t);
    b.gain.linearRampToValueAtTime(v * 0.04, t + 0.6); b.gain.setValueAtTime(v * 0.04, t + seg - 0.8); b.gain.linearRampToValueAtTime(v, t + seg + 0.6);
  }
  // el zumbido: tres sinusoides graves que se baten despacio, un hilo agudo que pita lejos (el oído) y aire
  const g = gan(0, maestro); envSost(g.gain, t + 0.2, 1.2, 0.16, seg - 1.6, 1.4);
  const lp = filt('lowpass', 220, 0.8, g);
  for (const [f, d] of [[49, 0], [49.6, 0], [73.4, -5]] as [number, number][]) osc('sine', f, t, t + seg + 1.8, lp, d);
  const gp = gan(0, maestro); envSost(gp.gain, t + 0.6, 1.6, 0.006, seg - 2.6, 1.2); osc('sine', al(5800, 6400), t, t + seg + 1, gp);
  const ga = gan(0, maestro); envSost(ga.gain, t, 1, 0.03, seg - 1.2, 1.2); ruido(t, t + seg + 1.4, filt('lowpass', 340, 0.7, ga), MARRON);
  liberar(g, seg + 2.5); liberar(gp, seg + 2); liberar(ga, seg + 2.5);
}

// ============================================================================
// API publica
// ============================================================================

function iniciar(): void {
  if (fallido) return;
  try {
    if (!listo) {
      const w = globalThis as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
      const Ctor = w.AudioContext ?? w.webkitAudioContext;
      if (!Ctor) { fallido = true; return; }
      ac = new Ctor({ latencyHint: 'interactive' });
      listo = true;
      construirGrafo();
      reloj = setInterval(() => { vigilaCuadros(); tick(); }, 100);
      if (musicaPedida) cambiarMusica(musicaPedida);
      if (ambPedido !== 'nada') cambiarAmbiente(ambPedido);
      if (latido.on) {
        latido.salida?.gain.setTargetAtTime(1, ac.currentTime, 0.3);
      }
      if (combate.objetivo > 0) combate.salida?.gain.setTargetAtTime(combate.objetivo, ac.currentTime, 0.6);
    }
    // iOS deja el contexto en 'suspended' hasta un toque y en 'interrupted' al volver de segundo plano o de una llamada
    callado = false; sinPintar = 0;
    if (ac.state !== 'running') {
      const pr = ac.resume();
      if (pr) pr.then(() => tick()).catch(() => { /* nada */ });
      // el truco de siempre en iOS: un búfer mudo dentro del gesto termina de desbloquear la salida
      try { const b = ac.createBuffer(1, 1, 22050), f = ac.createBufferSource(); f.buffer = b; f.connect(ac.destination); f.start(0); } catch { /* nada */ }
    }
    tick();
  } catch {
    fallido = !listo;
  }
}

if (typeof window !== 'undefined') (window as any).__audio = (pausar?: boolean) => { if (pausar && listo) void ac.suspend(); return listo ? ac.state : 'sin crear'; };
/**
 * Con el juego cerrado o escondido no suena nada (Rick en su iPhone, 29 dic 2026: «lo cierro y sigue sonando»). El teléfono no duerme a una página que
 * suena, así que el planificador le seguía echando música para siempre. Se calla con los avisos del navegador (esconderse, irse, congelarse) y, por si
 * el teléfono no avisa, cuando corren 4 s de reloj sin que se pinte ni un cuadro. Al volver sigue por donde iba. `__suenaEscondido` vuelve a lo de antes.
 */
let callado = false, calladoEn = 0, cuadroPedido = false, sinPintar = 0, ultimoTic = 0;
const escondida = () => typeof document !== 'undefined' && document.visibilityState === 'hidden';
function callar(): void {
  if (!listo || (globalThis as { __suenaEscondido?: boolean }).__suenaEscondido) return;
  callado = true; calladoEn = performance.now(); try { ac.suspend().catch(() => { /* nada */ }); } catch { /* nada */ }
}
/** iOS a veces todavía no suelta el audio cuando avisa que volviste: se insiste un par de veces, y si no lo deja, al próximo toque (`iniciar`). */
function vuelveASonar(): void {
  if (!listo || escondida()) return;
  callado = false; sinPintar = 0;
  const va = () => { if (!callado && !escondida() && ac.state !== 'running') try { ac.resume().then(() => tick()).catch(() => { /* nada */ }); } catch { /* nada */ } };
  va(); for (const ms of [300, 1000, 2500]) setTimeout(va, ms);
}
/** El reloj corre aunque la página esté escondida; los cuadros no. Se suma solo el tiempo en que el reloj corrió (un tirón de carga cuenta 1 s como mucho). El cuadro que ya venía en camino al esconderse no despierta a nadie: solo si se sigue pintando después. */
function vigilaCuadros(): void {
  if (typeof requestAnimationFrame === 'undefined') return;
  const a = performance.now(); if (ultimoTic) sinPintar += Math.min(1000, a - ultimoTic); ultimoTic = a;
  if (!cuadroPedido) { cuadroPedido = true; requestAnimationFrame(() => { cuadroPedido = false; sinPintar = 0; if (callado && performance.now() - calladoEn > 400) vuelveASonar(); }); }
  if (sinPintar > 4000 && !callado) callar();
}
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => { if (escondida()) callar(); else vuelveASonar(); });
  document.addEventListener('freeze', callar); document.addEventListener('resume', vuelveASonar);
  addEventListener('pagehide', callar); addEventListener('pageshow', vuelveASonar);
}


// ============================================================================
// La música de las cinemáticas (ui/director.ts): no es la generativa del juego, va escrita a la toma. Cada pedido es una
// frase con su duración (un acorde de órgano que entra lento, el coro, una campana honda, el golpe del timbal, el latido,
// la brasa que nace y la que vuela). Todo pasa por su propio bus (el volumen de la música), que se corta al saltar.
// ============================================================================
let pistaViva: { id: string; bus: unknown } | null = null; // (la última pista de película que arrancó, y en qué bus)
let busCine: GainNode | null = null;
function bc(): GainNode {
  if (!busCine) { busCine = gan(0.9, busMusica); const e = gan(0.35, ecoMusica); busCine.connect(e); }
  return busCine;
}
/** Toca un acorde de película con la orquesta grabada. Devuelve false si le falta alguna nota (y entonces va con osciladores). `piso`: la nota más baja que da el instrumento. */
function tocaCine(o: AudioNode, t: number, notas: number[], dur: number, v: number, inst: (n: number) => string, c: ComoToca, piso: number): boolean {
  if (!orquestaViva()) return false; const l = notas.map((n) => { let m = Math.round(n); while (m < piso) m += 12; return [inst(m), m] as [string, number]; }); for (const [i, m] of l) if (listaOrquesta({ [i]: [m, m] }) < 1) { pedirOrquesta(Object.fromEntries(l.map(([a, b]) => [a, [b, b]])) as any); return false; }
  for (const [i, m] of l) notaOrq(ac, i, o, t + al(0, 0.05), m, dur, v / Math.sqrt(Math.max(1, l.length / 2.5)), c); return true;
}
/** Una melodía de película: [nota, segundos] seguidas, con un instrumento de la orquesta. */
function cantaCine(o: AudioNode, t: number, inst: string, fr: [number, number][], v: number, c: ComoToca = {}): boolean {
  if (!orquestaViva()) return false; for (const [n] of fr) if (listaOrquesta({ [inst]: [n, n] }) < 1) return false; let x = 0; for (const [n, d] of fr) { notaOrq(ac, inst, o, t + x, n, /arpa|pizz|glock/.test(inst) ? null : d * 1.02, v * al(0.9, 1.06), c); x += d; } return true;
}
/** Lo que pide cada frase de película (lo demás son efectos). */
const PIDE_CINE: [RegExp, Record<string, any>][] = [
  [/organo|coro|dron|vientre|herida|ozmaren|apaga|cielo|fondo|canto|titulo|campanas|desierto|sombra|nana/, { organo: [49, 60], organo_pedal: [36, 48], chelos: [36, 60] }], [/titulo|organo_sur|organo_pozo|cielo|corona/, { organo_f: [50, 60] }],
  [/coro_muerte|organo_sur|herida|ozmaren|cielo|canto|titulo/, { coro_a: [48, 72] }], [/vesperio|valle|canto/, { coro_o: [48, 77] }], [/pozo|sombra|agua|vientre|frio|fondo/, { coro_u: [41, 74] }], [/golpe|titulo|cielo|latido|herida|vientre|tambores/, { golpes: ['bombo_f', 'bombo_p', 'timbal1', 'gigante_f', 'gigante_m', 'mano_m'] }], [/runas|agua/, { glock: [81, 96] }], [/desierto|oya/, { arpa: [52, 70] }], [/nana/, { flauta: [64, 72] }], [/cuerno/, { trompas: [40, 47] }], [/campana|titulo/, { campanas: [60, 77] }],
];
/** Un acorde de órgano: dos sierras desafinadas y una cuadrada a la octava por un paso bajo que se abre, entrada lenta. */
function organoCine(o: AudioNode, t: number, notas: number[], dur: number, v: number, brillo = 900) {
  if (tocaCine(o, t, notas, dur, v * 2.1, (n) => (n < 49 ? 'organo_pedal' : brillo > 950 ? 'organo_f' : 'organo'), { at: Math.min(1.6, dur * 0.25), rel: 2.2, corte: brillo * 4.5 }, 31)) { tocaCine(o, t + 0.1, notas.filter((n) => n >= 31 && n < 62), dur, v * 1.3, () => 'chelos', { at: Math.min(2.4, dur * 0.35), rel: 2.4, corte: 1800, medio: true }, 36); return; }
  const g = gan(0, o); envSost(g.gain, t, Math.min(2.2, dur * 0.3), v, dur, 2.4);
  const lp = filt('lowpass', brillo * 0.5, 0.7, g);
  lp.frequency.setValueAtTime(brillo * 0.5, t); lp.frequency.linearRampToValueAtTime(brillo, t + dur * 0.6);
  const trem = osc('sine', 4.6, t, t + dur + 2.6, null); const tg = gan(v * 0.12); trem.connect(tg); tg.connect(g.gain);
  for (const n of notas) { const f = mtof(n), fin = t + dur + 2.6; osc('sawtooth', f, t, fin, lp, -7); osc('sawtooth', f, t, fin, lp, 6); const q = gan(0.35, lp); osc('square', f * 2, t, fin, q); }
}
/** El coro: sierras por tres formantes de la vocal (a u o), con vibrato que entra tarde. */
function coroCine(o: AudioNode, t: number, notas: number[], dur: number, v: number, vocal: 'a' | 'o' | 'u' = 'a') {
  if (tocaCine(o, t, notas, dur, v * 3.4, () => 'coro_' + vocal, { at: Math.min(2.2, dur * 0.35), rel: 2.2, medio: dur > 2 }, 41)) return;
  const F = vocal === 'a' ? [730, 1090, 2440] : vocal === 'o' ? [570, 840, 2410] : [300, 870, 2240];
  const g = gan(0, o); envSost(g.gain, t, Math.min(2.5, dur * 0.35), v, dur, 2.2);
  const fs = F.map((f, i) => filt('bandpass', f, 9 - i * 2, gan([1, 0.5, 0.25][i], g)));
  for (const n of notas) for (const det of [-9, 0, 8]) {
    const s = osc('sawtooth', mtof(n), t, t + dur + 2.4, null, det);
    const vib = osc('sine', 4.8 + Math.random(), t, t + dur + 2.4, null); const vg = gan(0); vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(mtof(n) * 0.012, t + 1.5); vib.connect(vg); vg.connect(s.frequency);
    for (const f of fs) s.connect(f);
  }
}
function latidoCine(o: AudioNode, t: number, v: number) { if (orquestaViva() && golpeOrq(ac, 'bombo_p', o, t, v * 0.9, 0.92)) { golpeOrq(ac, 'bombo_p', o, t + 0.19, v * 0.62, 1.02); return; } golpeSordo(o, t, 68, 38, v, 0.22); golpeSordo(o, t + 0.17, 58, 34, v * 0.7, 0.26); }
function timbalCine(o: AudioNode, t: number, v: number) {
  if (orquestaViva() && golpeOrq(ac, 'bombo_f', o, t, v * 0.75)) { golpeOrq(ac, 'timbal1', o, t, v * 0.6, 0.94); golpeOrq(ac, 'gigante_f', o, t + 0.006, v * 0.45, 0.9); return; }
  golpeSordo(o, t, 92, 40, v, 1.6);
  const g = gan(0, o); env(g.gain, t, 0.002, v * 0.5, 0.5); ruido(t, t + 0.6, filt('lowpass', 420, 0.8, g), ROSA);
}
const CINE: Record<string, (o: AudioNode, t: number, p: number) => number> = {
  // el fondo del pozo: re menor grave, órgano y coro bajos
  organo_pozo(o, t, p) { organoCine(o, t, [38, 45, 50].map((n) => n + 12 * Math.log2(p)), 9, 0.11, 700); coroCine(o, t + 1, [50, 53], 8, 0.05, 'u'); return 12; },
  // la muerte: el coro sube a un acorde roto y se corta con el golpe
  coro_muerte(o, t, p) { coroCine(o, t, [62, 63, 69].map((n) => n + 12 * Math.log2(p)), 2.6, 0.08, 'a'); return 5; },
  golpe(o, t) { timbalCine(o, t, 0.75); return 2; },
  // un golpe hondo de sub (los cortes)
  sub(o, t) { const g = gan(0, o); env(g.gain, t, 0.01, 0.55, 2.6); const s = osc('sine', 62, t, t + 2.8, g); s.frequency.exponentialRampToValueAtTime(28, t + 2.4); return 3; },
  latido(o, t, p) { latidoCine(o, t, 0.55 * p); return 0.6; },
  // la brasa que nace: crepita y un tono que sube con distorsión
  brasa_nace(o, t) {
    for (let i = 0; i < 26; i++) chasquido(o, t + i * al(0.04, 0.11), al(2000, 5200), 3, al(0.05, 0.16), 0.03);
    const g = gan(0, o); envSost(g.gain, t, 0.6, 0.09, 2.2, 0.6);
    const ds = ac.createWaveShaper(); ds.curve = curva(4); ds.connect(g);
    const s = osc('sawtooth', 110, t, t + 3.2, filt('lowpass', 1400, 2, ds)); s.frequency.exponentialRampToValueAtTime(330, t + 2.4);
    const s2 = osc('sine', 220, t, t + 3.2, g); s2.frequency.exponentialRampToValueAtTime(880, t + 2.6);
    return 3.4;
  },
  // la brasa que se va: un soplo que barre de grave a agudo y un rugido corto
  brasa_vuela(o, t) {
    const g = gan(0, o); envSost(g.gain, t, 0.15, 0.32, 0.7, 0.9);
    const b = filt('bandpass', 300, 1.4, g); b.frequency.setValueAtTime(300, t); b.frequency.exponentialRampToValueAtTime(3200, t + 1.2);
    ruido(t, t + 2, b, ROSA);
    const g2 = gan(0, o); env(g2.gain, t, 0.03, 0.3, 1.1); ruido(t, t + 1.3, filt('lowpass', 260, 1, g2), MARRON);
    return 2.2;
  },
  // la campana honda (las de Santa Oria): casi un la grave, larga
  campana(o, t, p) { if (orquestaViva() && notaOrq(ac, 'campanas', o, t, 43 + 12 * Math.log2(p), null, 0.85, { lejos: true })) { notaOrq(ac, 'campanas', o, t + 0.01, 55 + 12 * Math.log2(p), null, 0.22, { lejos: true }); golpeOrq(ac, 'bombo_p', o, t, 0.4, 0.9); return 9; } campanaFM(o, t, 98 * p, 7, 0.32); campanaFM(o, t + 0.004, 98 * p * 2.005, 3.5, 0.07); golpeSordo(o, t, 120 * p, 60 * p, 0.2, 0.4); return 7.5; },
  // la campana tumbada que zumba cuando pasa la brasa: parciales que baten despacio
  zumbido(o, t, p) {
    const g = gan(0, o); envSost(g.gain, t, 1.2, 0.07, 3.5, 2.5);
    for (const [f, d] of [[98, 0], [98.6, 0], [196.9, 0], [267, 0], [392.5, 0]] as [number, number][]) osc('sine', f * p, t, t + 7.5, g, d);
    return 7.5;
  },
  // Vesperio: un coro alto y quieto, en o
  coro_vesperio(o, t, p) { coroCine(o, t, [69, 74, 77].map((n) => n + 12 * Math.log2(p)), 9, 0.05, 'o'); organoCine(o, t, [38, 50], 9, 0.05, 500); return 12; },
  // el camino del sur: el órgano camina re, si bemol, sol, la
  organo_sur(o, t) { const cs = [[38, 50, 53, 57], [34, 46, 50, 53], [31, 43, 50, 55], [33, 45, 49, 52]]; cs.forEach((c, i) => organoCine(o, t + i * 2.6, c, 2.6, 0.085, 1100)); coroCine(o, t + 2, [62, 65], 8, 0.04, 'a'); return 14; },
  // la Marca: un dron grave que late
  dron_marca(o, t) { organoCine(o, t, [26, 38], 10, 0.09, 380); return 13; },
  // el cartel del acto que empieza: timbal, órgano entero y el coro arriba
  // ---- acto 2: el desierto (frigio dominante sobre mi: mi, fa, sol#, la, si, do, re)
  // el dron del desierto con un laúd pulsado que dibuja la escala, lento y con sus silencios
  desierto(o, t, p) {
    organoCine(o, t, [28, 35, 40].map((n) => n + 12 * Math.log2(p)), 10, 0.08, 520);
    const esc = [52, 53, 56, 57, 59, 60, 62, 64], fr = [0, 1, 2, 1, 0, 4, 3, 2, 1, 0, 1, 0];
    if (cantaCine(o, t + 0.6, 'arpa', fr.map((k, i) => [esc[k], 0.75 + (i % 3 === 2 ? 0.3 : 0)] as [number, number]), 0.42)) return 12;
    fr.forEach((k, i) => { const tt = t + 0.6 + i * 0.75 + (i % 3 === 2 ? 0.3 : 0); const f = mtof(esc[k]) * p, g = gan(0, o); env(g.gain, tt, 0.004, 0.06, 0.9); const lp = filt('lowpass', 2200, 1.2, g); osc('sawtooth', f, tt, tt + 1, lp); osc('triangle', f * 2.001, tt, tt + 0.6, gan(0.3, lp)); });
    return 12;
  },
  // el viento con arena: un soplo que sube y baja, y el siseo del grano
  viento_arena(o, t) {
    const g = gan(0, o); envSost(g.gain, t, 1.2, 0.14, 4, 2.5); const b = filt('bandpass', 500, 0.8, g);
    b.frequency.setValueAtTime(400, t); b.frequency.linearRampToValueAtTime(900, t + 2.5); b.frequency.linearRampToValueAtTime(350, t + 6); ruido(t, t + 7, b, ROSA);
    const g2 = gan(0, o); envSost(g2.gain, t + 0.5, 1, 0.05, 4, 2); ruido(t, t + 7.5, filt('highpass', 5000, 0.7, g2), BLANCO);
    return 8;
  },
  // la arena que se escurre de un cuerpo que se deshace
  arena_cae(o, t) { const g = gan(0, o); envSost(g.gain, t, 0.15, 0.16, 1.8, 1.4); ruido(t, t + 3.6, filt('bandpass', 3800, 1.5, g), BLANCO); for (let i = 0; i < 20; i++) chasquido(o, t + i * al(0.05, 0.16), al(2500, 6000), 4, al(0.03, 0.08), 0.02); return 4; },
  // la sombra que se arrastra: un roce grave al revés, que crece y se corta
  sombra(o, t) {
    const g = gan(0, o); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.3, t + 2.4); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.7);
    const lp = filt('lowpass', 300, 2, g); lp.frequency.setValueAtTime(200, t); lp.frequency.exponentialRampToValueAtTime(900, t + 2.4); ruido(t, t + 2.8, lp, MARRON);
    coroCine(o, t, [41, 42], 2.4, 0.05, 'u'); return 5;
  },
  // ---- acto 3: el agua y la selva
  // el coro sobre el agua: alto, en u, con un brillo de vidrio encima
  coro_agua(o, t) { coroCine(o, t, [64, 67, 71, 74], 9, 0.05, 'u'); organoCine(o, t, [40, 47], 9, 0.05, 420); for (let i = 0; i < 7; i++) campanaFM(o, t + 1 + i * 1.2, mtof([76, 79, 83, 86][i % 4]), 2.2, 0.025); return 12; },
  // los tambores de la selva: un pulso lento que se apura, graves y de cuero, con el contratiempo de un tambor chico
  tambores(o, t, p) {
    let x = 0, dt = 0.7; const fin = 9 * p, orq = orquestaViva() && listaOrquesta({ golpes: ['gigante_f', 'gigante_m', 'mano_m'] }) === 1;
    if (orq) { while (x < fin) { golpeOrq(ac, x > 5 ? 'gigante_f' : 'gigante_m', o, t + x, 0.6, 0.94); if (x > 2) golpeOrq(ac, 'mano_m', o, t + x + dt / 2, 0.36, 1.2); x += dt; dt = Math.max(0.28, dt * 0.95); } return fin + 1; }
    while (x < fin) { golpeSordo(o, t + x, 110, 48, 0.5, 0.55); const g = gan(0, o); env(g.gain, t + x, 0.002, 0.18, 0.12); ruido(t + x, t + x + 0.15, filt('bandpass', 260, 2, g), ROSA);
      if (x > 2) { const tt = t + x + dt / 2; golpeSordo(o, tt, 210, 120, 0.22, 0.18); }
      x += dt; dt = Math.max(0.28, dt * 0.95); }
    return fin + 1;
  },
  // el Vientre: un dron de carne (grave, sucio) con el latido de la Madre que se apura cuando la hieren y se para cuando cae
  vientre(o, t) {
    organoCine(o, t, [29, 36, 41], 10, 0.08, 380); coroCine(o, t + 1.5, [41, 42], 5, 0.035, 'u');
    const lat = [0, 1.0, 1.9, 2.7, 3.35, 3.9, 4.75, 5.9]; lat.forEach((x, i) => latidoCine(o, t + x, (i < 6 ? 0.42 : 0.3) * (i === 7 ? 0.6 : 1)));
    return 12;
  },
  // el cordón que se corta: un tirón húmedo (ruido grave que se estira) y el chasquido de la carne
  cordon(o, t) {
    const g = gan(0, o); g.gain.setValueAtTime(0.0001, t - 0.5); g.gain.exponentialRampToValueAtTime(0.22, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    const b = filt('bandpass', 300, 3, g); b.frequency.setValueAtTime(200, t - 0.5); b.frequency.exponentialRampToValueAtTime(900, t); ruido(t - 0.5, t + 0.6, b, MARRON);
    golpeSordo(o, t, 140, 60, 0.35, 0.25); for (let i = 0; i < 8; i++) chasquido(o, t + i * al(0.01, 0.04), al(900, 2400), 3, al(0.06, 0.14), 0.02);
    return 2;
  },
  // los tambores de Yhuantl en su apuro, y el corte: silencio de golpe (solo el viento entre las hojas)
  tambores_corte(o, t) {
    let x = 0, dt = 0.42; const corte = 3.45, orq = orquestaViva() && listaOrquesta({ golpes: ['gigante_f', 'mano_m'] }) === 1;
    while (orq && x < corte) { golpeOrq(ac, 'gigante_f', o, t + x, 0.62, 0.95); golpeOrq(ac, 'mano_m', o, t + x + dt / 2, 0.36, 1.2); x += dt; dt = Math.max(0.24, dt * 0.93); }
    while (x < corte) { golpeSordo(o, t + x, 110, 48, 0.5, 0.5); const g = gan(0, o); env(g.gain, t + x, 0.002, 0.18, 0.1); ruido(t + x, t + x + 0.14, filt('bandpass', 260, 2, g), ROSA); golpeSordo(o, t + x + dt / 2, 210, 120, 0.2, 0.16); x += dt; dt = Math.max(0.24, dt * 0.93); }
    const g = gan(0, o); envSost(g.gain, t + corte + 0.4, 1.5, 0.08, 3, 1.5); const b = filt('bandpass', 700, 0.7, g); ruido(t + corte, t + 8, b, ROSA);
    return 9;
  },
  // el viento de la nieve: un silbido alto que sube y baja sobre un soplo grave
  viento_nieve(o, t) {
    const g = gan(0, o); envSost(g.gain, t, 1.5, 0.12, 6, 2.5); const b = filt('bandpass', 600, 1.2, g);
    b.frequency.setValueAtTime(500, t); b.frequency.linearRampToValueAtTime(1300, t + 3); b.frequency.linearRampToValueAtTime(700, t + 6.5); b.frequency.linearRampToValueAtTime(1100, t + 9); ruido(t, t + 10, b, ROSA);
    const g2 = gan(0, o); envSost(g2.gain, t, 2, 0.1, 6, 2); ruido(t, t + 10, filt('lowpass', 220, 0.8, g2), MARRON);
    return 11;
  },
  // el frío: un dron en la eólico, órgano oscuro y un coro en u muy bajo
  dron_frio(o, t) { organoCine(o, t, [33, 40, 45], 16, 0.07, 420); coroCine(o, t + 2, [57, 60, 64], 13, 0.035, 'u'); coroCine(o, t + 9, [55, 60, 62], 8, 0.03, 'u'); return 19; },
  // las runas que se encienden: un vidrio que suena (parciales altos) y un zumbido frío
  runas(o, t) { if (cantaCine(o, t, 'glock', [[81, 0.09], [84, 0.09], [88, 0.09], [91, 0.09], [93, 0.4]], 0.2)) { golpeOrq(ac, 'plato_arco1', o, t, 0.2); return 5; } for (let i = 0; i < 5; i++) campanaFM(o, t + i * 0.09, mtof([81, 84, 88, 91, 93][i]), 2.6, 0.03); const g = gan(0, o); envSost(g.gain, t, 0.5, 0.05, 2, 2); osc('sine', mtof(57), t, t + 5, g); osc('sine', mtof(64) * 1.003, t, t + 5, g); return 5.5; },
  // el cuerno de los jarls, lejos: una sierra por la boca del cuerno que sube un semitono al soplar
  cuerno(o, t) {
    if (orquestaViva() && notaOrq(ac, 'trompas', o, t, 45, 3.4, 0.55, { at: 0.35, rel: 1.6, desliza: 1, corte: 1500 })) { notaOrq(ac, 'trompas', o, t + 0.05, 45.08, 3.3, 0.35, { at: 0.5, rel: 1.8, desliza: 1, corte: 1200 }); return 6; }
    const g = gan(0, o); envSost(g.gain, t, 0.5, 0.12, 2.6, 1.6); const lp = filt('lowpass', 500, 1.5, g); lp.frequency.setValueAtTime(400, t); lp.frequency.linearRampToValueAtTime(900, t + 1); lp.frequency.linearRampToValueAtTime(600, t + 3.5);
    const f = filt('bandpass', 520, 2, gan(0.5, g));
    for (const det of [-6, 5]) { const s = osc('sawtooth', mtof(45) * 0.944, t, t + 4.8, lp, det); s.frequency.linearRampToValueAtTime(mtof(45), t + 0.4); s.connect(f); }
    return 6;
  },
  // ---- acto 4: el hielo
  // el hielo que se raja: un crujido largo de chasquidos que corre y un golpe grave
  hielo_cruje(o, t) {
    golpeSordo(o, t, 90, 40, 0.4, 0.8);
    for (let i = 0; i < 40; i++) { const tt = t + Math.pow(i / 40, 1.6) * 1.4; chasquido(o, tt, al(1800, 6000), 5, al(0.04, 0.12), 0.015); }
    const g = gan(0, o); envSost(g.gain, t, 0.05, 0.08, 0.8, 0.8); ruido(t, t + 1.8, filt('highpass', 3000, 0.7, g), BLANCO);
    return 3;
  },
  // la nana del norte (Vigdis): una flauta sola, en la menor, lenta, con su vibrato y el aire de la boca
  nana(o, t) {
    const fr: [number, number][] = [[69, 1.2], [72, 0.6], [71, 0.6], [69, 1.2], [67, 0.8], [64, 1.6], [65, 0.6], [67, 0.6], [69, 2.2]];
    let x = 0.2; if (cantaCine(o, t + 0.2, 'flauta', fr, 0.4, { at: 0.09, rel: 0.4 })) { organoCine(o, t, [45, 52], 9.6, 0.03, 300); return 12.6; }
    for (const [n, d] of fr) {
      const g = gan(0, o); envSost(g.gain, t + x, 0.12, 0.05, d * 0.8, 0.35);
      const s = osc('sine', mtof(n), t + x, t + x + d + 0.5, g); const v = osc('sine', 5.2, t + x, t + x + d + 0.5, null); const vg = gan(0); vg.gain.setValueAtTime(0, t + x); vg.gain.linearRampToValueAtTime(mtof(n) * 0.008, t + x + 0.4); v.connect(vg); vg.connect(s.frequency);
      osc('sine', mtof(n) * 2.003, t + x, t + x + d + 0.5, gan(0.12, g));
      const ga = gan(0, o); envSost(ga.gain, t + x, 0.05, 0.012, d * 0.6, 0.3); ruido(t + x, t + x + d + 0.4, filt('bandpass', mtof(n) * 2, 4, ga), ROSA);
      x += d;
    }
    organoCine(o, t, [45, 52], x + 1, 0.03, 300);
    return x + 3;
  },
  // la Herida: el órgano medio tono abajo, el sub, y el latido que se apura
  herida(o, t) {
    organoCine(o, t, [37, 44, 49, 52], 9, 0.09, 600); coroCine(o, t + 1, [61, 64], 7, 0.04, 'a');
    let x = 0.8, d = 1.1; while (x < 8.5) { latidoCine(o, t + x, 0.35 + x * 0.03); x += d; d = Math.max(0.5, d * 0.88); }
    return 11;
  },
  // ---- acto 5: la Herida
  // Ozmaren: el órgano medio tono abajo, grave y sucio, con un coro roto
  ozmaren(o, t) { organoCine(o, t, [25, 32, 37, 40], 10, 0.1, 500); coroCine(o, t + 1, [49, 50, 56], 6, 0.04, 'a'); return 13; },
  // la Brasa que rueda: brasas que crepitan y un roce de piedra
  rueda(o, t) { for (let i = 0; i < 30; i++) chasquido(o, t + i * al(0.05, 0.1), al(1500, 4000), 3, al(0.04, 0.1), 0.02); const g = gan(0, o); envSost(g.gain, t, 0.2, 0.08, 2.2, 0.6); ruido(t, t + 3, filt('bandpass', 400, 1.2, g), MARRON); return 3.5; },
  // la Brasa que se apaga en el puño: un siseo que muere y un acorde frío
  apaga(o, t) { const g = gan(0, o); envSost(g.gain, t, 0.05, 0.2, 1.4, 1.2); const b = filt('highpass', 2500, 0.7, g); b.frequency.linearRampToValueAtTime(7000, t + 2.4); ruido(t, t + 2.8, b, BLANCO); organoCine(o, t + 0.8, [45, 52, 57, 60], 5, 0.06, 500); return 8; },
  // la Fragua que se enfría: un rumor grave que baja y se apaga, chasquidos de la piedra que se contrae
  fragua_enfria(o, t) { const g = gan(0, o); envSost(g.gain, t, 0.5, 0.2, 5, 2); const lp = filt('lowpass', 500, 1, g); lp.frequency.exponentialRampToValueAtTime(90, t + 7); ruido(t, t + 8, lp, MARRON); for (let i = 0; i < 18; i++) chasquido(o, t + 2 + i * al(0.2, 0.4), al(800, 2500), 4, al(0.05, 0.12), 0.03); return 9; },
  // el mar que se parte: rugido sordo, el sub y la espuma
  mar_parte(o, t) { const g = gan(0, o); envSost(g.gain, t + 1, 1.5, 0.3, 5, 2); ruido(t, t + 9, filt('lowpass', 300, 0.9, g), MARRON); const s = osc('sine', 40, t + 1, t + 8, gan(0.3, o)); s.frequency.linearRampToValueAtTime(28, t + 7); const g2 = gan(0, o); envSost(g2.gain, t + 2, 2, 0.07, 4, 2); ruido(t + 2, t + 9, filt('bandpass', 2400, 0.6, g2), BLANCO); return 10; },
  // las campanas de Ysmeral bajo el agua: campanas por un paso bajo que se abre al salir
  campanas_ahogadas(o, t) {
    const lp = filt('lowpass', 300, 1.5, o); lp.frequency.setValueAtTime(300, t); lp.frequency.exponentialRampToValueAtTime(3000, t + 6);
    [0, 1.3, 2.4, 3.6, 4.5, 5.6, 6.4].forEach((x, i) => campanaFM(lp, t + x, [98, 131, 110, 147, 98, 165, 123][i], 5, 0.3));
    organoCine(o, t, [31, 38, 43], 9, 0.05, 400); return 12;
  },
  // Oyá: un laúd lento en re dórico
  tema_oya(o, t) {
    const fr: [number, number][] = [[62, 0.8], [65, 0.4], [67, 0.8], [69, 1.2], [67, 0.6], [65, 0.6], [62, 1.6]]; let x = 0; if (cantaCine(o, t, 'arpa', fr, 0.42)) return 8;
    for (const [n, d] of fr) { const g = gan(0, o); env(g.gain, t + x, 0.004, 0.06, 1.2); const lp = filt('lowpass', 2000, 1.2, g); osc('sawtooth', mtof(n), t + x, t + x + 1.4, lp); osc('triangle', mtof(n) * 2.001, t + x, t + x + 0.8, gan(0.3, lp)); x += d; }
    return x + 2;
  },
  // la intro (ui/cine_intro.ts): el valle en paz, la de antes (re dórico, bajo y lento, el coro lejos)
  organo_valle(o, t) { const cs = [[38, 45, 50, 53], [36, 43, 48, 55], [41, 45, 50, 57], [38, 45, 50, 52]]; cs.forEach((c, i) => organoCine(o, t + i * 2.3, c, 2.6, 0.07, 800)); coroCine(o, t + 1.5, [57, 62], 7, 0.035, 'o'); return 12; },
  // los monjes al alba: una sola voz de hombres, al unísono, sobre un bordón (canto llano)
  canto_alba(o, t) { organoCine(o, t, [38, 45], 9, 0.045, 420); [50, 52, 53, 55, 53, 52, 50, 48, 50].forEach((n, i) => coroCine(o, t + 0.4 + i * 0.9, [n, n - 12], 1.15, 0.05, i % 3 === 1 ? 'a' : 'o')); return 10; },
  // el cielo que se abre: un racimo grave que crece y un coro roto arriba
  cielo_abre(o, t) { organoCine(o, t, [26, 27, 33, 38], 6, 0.11, 520); coroCine(o, t + 0.6, [62, 63, 68], 4.5, 0.07, 'a'); timbalCine(o, t + 1.9, 0.8); return 8; },
  // lo del fondo del pozo: un bordón hondo que se abre en un acorde roto
  fondo_pozo(o, t) { organoCine(o, t, [24, 31], 9, 0.1, 300); organoCine(o, t + 4.5, [36, 37, 43], 5, 0.08, 600); coroCine(o, t + 5.2, [55, 56, 62], 4, 0.06, 'u'); return 11; },
  titulo(o, t) { timbalCine(o, t, 0.85); organoCine(o, t, [40, 47, 52, 56, 59], 6.5, 0.1, 1600); coroCine(o, t + 0.2, [64, 68, 71], 6, 0.06, 'a'); return 9; },
};

export const Sonido = {
  iniciar,
  /** El audio todavía no suena: no hubo gesto o el navegador lo tiene suspendido. */
  mudo(): boolean { return !listo || ac.state !== 'running'; },

  volumen(general: number, musica: number, efectos: number, horror = vols.horror): void {
    try {
      vols.horror = lim(Number(horror) || 0, 0, 1);
      vols.general = lim(Number(general) || 0, 0, 1);
      vols.musica = lim(Number(musica) || 0, 0, 1);
      vols.efectos = lim(Number(efectos) || 0, 0, 1);
      aplicarVolumen();
    } catch { /* nada */ }
  },

  musica(m: Musica): void {
    try {
      if (m !== null && !(m in PISTAS)) m = null;
      if (m === musicaPedida && (!listo || repActual?.id === m || (m === null && !repActual))) return;
      musicaPedida = m;
      if (!listo) return;
      cambiarMusica(m);
    } catch { /* nada */ }
  },

  combate(intensidad: number): void {
    try {
      const I = lim(Number(intensidad) || 0, 0, 1);
      combate.objetivo = I;
      if (!listo || !combate.salida) return;
      const t = ac.currentTime;
      combate.salida.gain.setTargetAtTime(I * 0.9, t, I > 0 ? 0.5 : 0.8); combate.eco?.gain.setTargetAtTime(I * 0.9, t, I > 0 ? 0.5 : 0.8);
      if (I < 0.02) combate.hasta = t + 4;
    } catch { /* nada */ }
  },

  /** Cayó el jefe: los metales cierran con un acorde entero, el timbal y las campanas. */
  cadencia(): void { try { if (listo && ac.state === 'running' && repActual?.obra) cadencia(ac, busMusica, ecoMusica, repActual.obra.acto, ac.currentTime + 0.35); } catch { /* nada */ } },
  /** Deja lista la orquesta que van a pedir las películas. */
  prepararCine(ids: string[]): void { try { if (listo) for (const [re, p] of PIDE_CINE) if (ids.some((i) => re.test(i))) pedirOrquesta(p); } catch { /* nada */ } },
  /** Una frase de la música de las cinemáticas (`CINE`), a su hora. */
  cine(id: string, o?: { vol?: number; tono?: number }): void {
    try {
      if (!listo || ac.state !== 'running') return;
      if (id === 'silencio') { Sonido.cineCortar(o?.vol ?? 0.3); return; } // (el corte a silencio de verdad: se calla todo lo de la película, `vol` es en cuántos segundos)
      const fx = CINE[id]; if (!fx) return;
      const v = gan(lim(o?.vol ?? 1, 0, 2), bc());
      const dur = fx(v, ac.currentTime + 0.01, o?.tono && o.tono > 0 ? o.tono : 1);
      liberar(v, dur + 0.5);
    } catch { /* nada */ }
  },
  /** Una pista grabada de película (la música de la intro, hornear/sonido/intro.py). Va por el bus del cine: al saltar se va con un fundido, y no compite por el sitio con los efectos. Si todavía no
   *  está en la memoria entra unos milisegundos tarde, pero en el punto donde ya debería ir (los golpes que trae escritos caen con la imagen). */
  pista(id: string, o?: { vol?: number; tono?: number; desde?: number }): void {
    if (o?.desde && pistaViva && pistaViva.id === id && pistaViva.bus === busCine) return; // (sigue sola)
    const t0 = performance.now() - (o?.desde ?? 0) * 1000, prueba = (n: number) => {
      try {
        if (!listo || ac.state !== 'running') return; const g = enBanco(id) ? tomar(id) : null, tarde = (performance.now() - t0) / 1000;
        if (!g) { if (n < 30) setTimeout(() => prueba(n + 1), 50); return; }
        const r = o?.tono && o.tono > 0 ? o.tono : 1; if (tarde * r > g.dur - 0.2) return; const v = gan(lim(o?.vol ?? 1, 0, 2), bc()), dur = tocarToma(g, v, ac.currentTime + 0.005, r, 1, 0, ac, tarde > 0.04 ? tarde * r : 0); liberar(v, dur + 0.5); pistaViva = { id, bus: busCine };
      } catch { /* nada */ }
    }; prueba(0);
  },
  /** Corta la música de la cinemática (al saltarla o al terminar), con un fundido corto. */
  cineCortar(seg = 0.5): void {
    try {
      if (!busCine) return;
      const b = busCine; busCine = null; const t = ac.currentTime;
      b.gain.cancelScheduledValues(t); b.gain.setValueAtTime(b.gain.value, t); b.gain.linearRampToValueAtTime(0, t + seg);
      setTimeout(() => { try { b.disconnect(); } catch { /* nada */ } }, seg * 1000 + 300);
    } catch { /* nada */ }
  },
  efecto(id: string, o?: { pan?: number; vol?: number; tono?: number; dist?: number }): void {
    try {
      if ((globalThis as any).__invCalla?.(id)) return; // (con el inventario en 3D abierto cada cosa suena a lo que es: mundo3d/inv_suena.ts)
      if (!listo || ac.state !== 'running') return;
      const ms = ahoraMs();
      const ult = ultimoEfecto.get(id);
      if (ult !== undefined && ms - ult < 40) return;
      const op: OpcionesEfecto = o ?? {};
      const d = lim(op.dist ?? 0, 0, 1);
      const vol = lim(op.vol ?? 1, 0, 2);
      if (vol <= 0.001) return;
      const grab = enBanco(id) ? tomar(id) : null, prio = importancia(id);
      // (la primera vez hay que pasarla a la memoria: unos milisegundos tarde suena mejor que la síntesis en su lugar)
      if (!grab && casiLista(id)) { const n = (op as any).va ?? 0; if (n < 3) { setTimeout(() => Sonido.efecto(id, { ...op, va: n + 1 } as any), [35, 60, 110][n]); return; } }
      if (!grab && !EFECTOS_HORROR[id] && !EFECTOS[id]) { if (enBanco(id) || /^(v|s|p)_/.test(id)) { const q = RESPALDO(id); if (q) Sonido.efecto(q[0], { ...op, vol: vol * q[1] }); return; } }
      if ((globalThis as any).__sonidoViejo ? !hayHueco() : !hacerSitio(prio, MAX_VOCES + 4)) return;
      ultimoEfecto.set(id, ms);
      const tono = (op.tono && op.tono > 0 ? op.tono : 1) * (1 + (Math.random() - 0.5) * (grab ? 0.02 : 0.08));
      const t = ac.currentTime + 0.005;
      if (grab) { // (banco.ts: la grabación. Lo lejano pierde agudos y gana eco, y lo grande agacha el resto)
        const cama = id.startsWith('s_'), voz = crearVoz(vol, op.pan ?? 0, d * (cama ? 0.6 : 0.85), cama ? 0 : (REVERB_EXTRA[id] ?? 0) * 0.45, HORROR.has(id) ? busHorror : cama ? busAmbiente : busEfectos);
        const dur = tocarToma(grab, voz, t, tono, gananciaDe(id) * (cama ? 1.5 : 1)); vocesFin.push(t + dur); anotarVoz(voz, dur, prio, id); liberar(voz, dur + 0.3);
        const ag = AGACHA[id]; if (ag && vol * (1 - d) > 0.3) agachar(ag[0] * Math.min(1, vol * (1 - d * 0.7)), ag[1]);
        registro(id, vol, d, 'banco'); return;
      }
      registro(id, vol, d, 'sintesis');
      const voz = crearVoz(vol, op.pan ?? 0, d, REVERB_EXTRA[id] ?? (id === 'golpe_susto' ? 0.6 : 0), HORROR.has(id) ? busHorror : busEfectos);
      const fx = EFECTOS_HORROR[id] ?? EFECTOS[id] ?? efectoGenerico;
      const dur = fx(voz, t, tono);
      vocesFin.push(t + dur);
      liberar(voz, dur + 0.3);
    } catch { /* nada */ }
  },

  /** El eco del lugar (audio/mezcla.ts): 'abierto', 'bosque', 'cripta', 'catedral', 'cueva'... */
  lugar(id: string): void { try { if (listo) lugar(id); } catch { /* nada */ } },
  /** El eco del lugar al que se va, armado mientras la pantalla del viaje tapa. */
  preparaLugar(id: string): void { try { if (listo) preparaLugar(id); } catch { /* nada */ } },
  /** Lo que suena seguido alrededor (el viento ancho, el río a la izquierda). Devuelve false si todavía no hay grabaciones. */
  fondo(l: Fondo[]): boolean { try { if (!listo || ac.state !== 'running' || !l.length || !hayBucle(l[0].id)) return false; fondo(l); return true; } catch { return false; } },
  fondoFuera(seg = 1.5): void { try { if (listo) { fondoFuera(seg); setTimeout(limpiarBucles, seg * 1000 + 1500); } } catch { /* nada */ } },
  agachar(db: number, seg: number): void { try { if (listo) agachar(db, seg); } catch { /* nada */ } },
  /** Deja listas las grabaciones de esos efectos. */
  preparar(ids: string[]): void { try { precalentar(ids); } catch { /* nada */ } },
  ambiente(id: IdAmbiente): void {
    try {
      const v: IdAmbiente = id in MAPA_AMB ? id : 'nada';
      ambPedido = v;
      if (!listo) return;
      cambiarAmbiente(v);
    } catch { /* nada */ }
  },

  susurro(pan?: number, dist?: number): void {
    try {
      if (!listo || ac.state !== 'running') return;
      const ms = ahoraMs();
      const ult = ultimoEfecto.get('__susurro');
      if (ult !== undefined && ms - ult < 400) return;
      if (!hayHueco()) return;
      ultimoEfecto.set('__susurro', ms);
      susurrar(pan === undefined ? undefined : lim(pan, -1, 1), dist === undefined ? 0.15 : lim(dist, 0, 1));
    } catch { /* nada */ }
  },

  /** Ritmo del latido (segundos entre latidos): más rápido cuanto menos vida queda. */
  latidoRitmo(periodo: number): void { latido.periodo = lim(Number(periodo) || 0.86, 0.35, 1.4); },
  /** Segundos desde el último latido que sonó (para que la pantalla lata con él), o -1 si no hay latido. */
  latidoFase(): number { if (!latido.on) return -1; const ahora = performance.now() / 1000; const g = latido.golpes.filter((x) => x <= ahora); return g.length ? ahora - g[g.length - 1] : -1; },
  /** El dron grave cerca de un jefe despierto: 0 apagado, 1 encima. */
  dronJefe(nivel: number): void {
    try {
      if (!listo || !dron.salida || !dron.filtro) return;
      const v = lim(Number(nivel) || 0, 0, 1);
      if (Math.abs(v - dron.nivel) < 0.02) return;
      dron.nivel = v; const t = ac.currentTime;
      dron.salida.gain.setTargetAtTime(v * (orquestaViva() && repActual?.obra?.viva ? 0.22 : 0.55), t, v > 0 ? 1.2 : 0.8);
      dron.filtro.frequency.setTargetAtTime(140 + v * 380, t, 1.5);
    } catch { /* nada */ }
  },
  /**
   * Una pisada del héroe sobre una familia de piso (audio/pasos.ts): la síntesis de esa familia o, si la tabla trae archivos
   * grabados, uno de ellos al azar con su tono y su volumen corridos. `eco` (0 a 1) bajo tierra, `k` la fuerza del paso.
   */
  paso(fam: string, o?: { pan?: number; vol?: number; k?: number; eco?: number; tono?: number; archivos?: string[] }): void {
    try {
      if (!listo || ac.state !== 'running') return;
      const ms = ahoraMs(); if (ms - pasoUlt < 60) return; pasoUlt = ms;
      if (!hayHueco()) return;
      const vol = lim(o?.vol ?? 1, 0, 2); if (vol <= 0.001) return;
      const t = ac.currentTime + 0.004, k = lim(o?.k ?? 1, 0.3, 2), tono = (o?.tono ?? 1) * al(0.92, 1.08), eco = lim(o?.eco ?? 0, 0, 1);
      const gr = o?.archivos?.length ? null : tomar('p_' + fam);
      if (gr) { const v = crearVoz(vol, o?.pan ?? 0, 0, 0.04 + eco * 0.12, busEfectos), d = tocarToma(gr, v, t, o?.tono ?? 1, gananciaDe('p_' + fam) * (0.55 + 0.45 * k)); vocesFin.push(t + d); anotarVoz(v, d, 0); liberar(v, d + 0.3); registro('p_' + fam, vol, 0, 'banco'); return; }
      const voz = crearVoz(vol, o?.pan ?? 0, 0, eco * 0.25, busEfectos);
      const dest = conEco(voz, t, 0.4, eco);
      let dur = 0.3;
      const arch = o?.archivos?.length ? o.archivos[Math.floor(Math.random() * o.archivos.length)] : null, buf = arch ? muestraLista(arch) : null;
      if (buf) { const s = ac.createBufferSource(); s.buffer = buf; s.playbackRate.value = tono; const g = gan(k * al(0.85, 1.1), dest); s.connect(g); s.start(t); dur = buf.duration / tono; }
      else dur = (PASO_SINT[fam] ?? PASO_SINT.tierra)(dest, t, tono, k);
      vocesFin.push(t + dur); liberar(voz, dur + 1.4);
    } catch { /* nada */ }
  },
  /**
   * La salida de la voz del héroe (audio/voz.ts): un bus propio que va al maestro (el volumen general y el limitador la
   * alcanzan) con un poco de la reverberación del mundo. Nada si el audio todavía no arrancó.
   */
  vozSalida(): { ac: AudioContext; bus: GainNode } | null {
    try {
      if (!listo || ac.state !== 'running') return null;
      if (!busVoz) { busVoz = gan(1, maestro); busVoz.connect(gan(0.12, revEntrada)); }
      return { ac, bus: busVoz };
    } catch { return null; }
  },
  /**
   * (30 nov 2026) Mientras habla la voz del héroe, en una pelea cargada el resto baja un poco (`db` negativo, hasta -3,5 dB):
   * efectos, ambiente, horror y música, con 80 ms de entrada y 0,35 s de salida al terminar la frase. Solo si la mezcla suena
   * fuerte (más de -28 dB RMS al empezar la frase) y tanto más cuanto más fuerte. `__vozSinAgachar` lo apaga.
   */
  agacharPorVoz(seg: number, db = -3.5): boolean {
    try {
      if (!listo || ac.state !== 'running' || (globalThis as any).__vozSinAgachar) return false;
      // la carga se mide en lo que suena: el RMS de la mezcla en los últimos ~46 ms (un analizador fijo en el maestro, que
      // solo se lee aquí); en pelea da unos -22 dB, en el pueblo o explorando -30 o menos
      const t = ac.currentTime;
      if (!analizador) { analizador = ac.createAnalyser(); analizador.fftSize = 2048; maestro.connect(analizador); }
      const b = new Float32Array(2048); analizador.getFloatTimeDomainData(b); let q = 0; for (let i = 0; i < b.length; i++) q += b[i] * b[i];
      const nivel = 10 * Math.log10(Math.max(1e-12, q / b.length));
      ultimaCarga = { combate: combate.objetivo, nivel: Math.round(nivel * 10) / 10 };
      if (nivel < UMBRAL_AGACHAR) return false;
      // cuanto más fuerte la pelea, más baja (de 1,5 a 3,5 dB): a -23 dB o más, lo entero
      db = -Math.min(-db, Math.max(1.5, (nivel - UMBRAL_AGACHAR) * 0.7));
      const k = Math.pow(10, db / 20), fin = t + Math.max(0.3, seg);
      for (const [b, v] of [[busMusica, vols.musica * 0.75], [busEfectos, vols.efectos], [busAmbiente, vols.efectos * 0.65], [busHorror, vols.horror]] as [GainNode, number][]) {
        b.gain.cancelScheduledValues(t); b.gain.setValueAtTime(b.gain.value, t);
        b.gain.linearRampToValueAtTime(v * k, t + 0.08); b.gain.setValueAtTime(v * k, fin); b.gain.linearRampToValueAtTime(v, fin + 0.35);
      }
      agachadas++;
      return true;
    } catch { return false; }
  },
  /** Solo para las pruebas (t2101): el nivel de la voz y el del resto de la mezcla cada ~46 ms, en dB (RMS de la ventana). */
  _medirMezcla(on: boolean): { t: number; voz: number; todo: number }[] | null {
    try {
      if (!on) { if (medidor) { clearInterval(medidor.id); try { medidor.aT.disconnect(); medidor.aV.disconnect(); } catch { /* nada */ } } const r = medidor?.datos ?? null; medidor = null; return r; }
      if (!listo || medidor) return null;
      if (!busVoz) { busVoz = gan(1, maestro); busVoz.connect(gan(0.12, revEntrada)); }
      const aT = ac.createAnalyser(), aV = ac.createAnalyser(); aT.fftSize = aV.fftSize = 2048;
      maestro.connect(aT); busVoz.connect(aV);
      const bT = new Float32Array(2048), bV = new Float32Array(2048), datos: { t: number; voz: number; todo: number }[] = [];
      const db = (b: Float32Array, k = 1) => { let q = 0; for (let i = 0; i < b.length; i++) q += b[i] * b[i]; return 10 * Math.log10(Math.max(1e-12, (q / b.length) * k * k)); };
      const id = setInterval(() => { aT.getFloatTimeDomainData(bT); aV.getFloatTimeDomainData(bV); datos.push({ t: ac.currentTime, voz: db(bV, vols.general), todo: db(bT) }); if (datos.length > 20000) datos.shift(); }, 46) as unknown as number;
      medidor = { id, aT, aV, datos };
      return datos;
    } catch { return null; }
  },
  _agachadas(): { n: number; carga: { combate: number; nivel: number } | null } { return { n: agachadas, carga: ultimaCarga }; },
  /** La muerte del héroe: el mundo baja a casi nada `seg` segundos con un zumbido bajo, y vuelve solo. */
  /** El mundo se calla un momento (la campana muda del Camposanto): sin zumbido, solo lo que ya sonaba apagándose y volviendo. */
  silencioCorto(seg = 2): void { try { if (!listo || ac.state !== 'running') return; const t = ac.currentTime; if (t < silencioHasta) return; silencioHasta = t + seg; for (const [b, v] of [[busMusica, vols.musica * 0.75], [busAmbiente, vols.efectos * 0.65]] as [GainNode, number][]) { b.gain.cancelScheduledValues(t); b.gain.setValueAtTime(b.gain.value, t); b.gain.linearRampToValueAtTime(v * 0.05, t + 0.18); b.gain.setValueAtTime(v * 0.05, t + seg * 0.7); b.gain.linearRampToValueAtTime(v, t + seg + 0.8); } } catch { /* nada */ } },
  /** El golpe de gracia: al clavarse el golpe todo se ahoga, queda el latido y el aire, y al soltarse vuelve con el trancazo (mundo3d/gracia3d.ts). */
  gracia(seg = 0.62, grande = false): void {
    try {
      if (!listo || ac.state !== 'running' || ac.currentTime < silencioHasta) return; const t = ac.currentTime + 0.005, f = t + seg, k = grande ? 1.25 : 1;
      for (const [b, v] of [[busMusica, vols.musica * 0.75], [busAmbiente, vols.efectos * 0.65], [busEfectos, vols.efectos]] as [GainNode, number][]) { b.gain.cancelScheduledValues(t); b.gain.setValueAtTime(b === busEfectos ? v : b.gain.value, t); b.gain.setValueAtTime(b === busEfectos ? v : b.gain.value, t + 0.1); b.gain.linearRampToValueAtTime(v * 0.05, t + 0.2); b.gain.setValueAtTime(v * 0.05, f - 0.03); b.gain.linearRampToValueAtTime(v, f + 0.07); }
      const g = gan(vols.efectos * k, maestro); golpeSordo(g, t, 92, 34, 0.95, 0.3); golpeSordo(g, t + 0.24, 58, 40, 0.42, 0.13); if (seg > 0.8) { golpeSordo(g, t + 0.42, 56, 38, 0.3, 0.13); golpeSordo(g, t + 0.76, 58, 40, 0.4, 0.13); }
      const a = gan(0, g); a.gain.setValueAtTime(EPS, t + 0.16); a.gain.exponentialRampToValueAtTime(0.34, f); a.gain.exponentialRampToValueAtTime(EPS, f + 0.09); const hp = filt('bandpass', 420, 0.7, a); hp.frequency.setValueAtTime(300, t + 0.16); hp.frequency.exponentialRampToValueAtTime(2600, f); ruido(t + 0.16, f + 0.1, hp, ROSA);
      golpeSordo(g, f, 74, 27, 1.35, 0.95); golpeSordo(g, f, 168, 52, 0.75, 0.2); chasquido(g, f, 1500, 1.2, 0.5, 0.05); liberar(g, seg + 1.6); if (grande) Sonido.efecto('trueno', { vol: 0.5, tono: 0.7 });
    } catch { /* sin él, el golpe se ve igual */ }
  },
  silencioMuerte(seg = 4.5): void { try { if (!listo || ac.state !== 'running') return; if (ac.currentTime < silencioHasta) return; silencioDeMuerte(seg); } catch { /* nada */ } },
  /** Un corte seco: el mundo calla `seg` segundos y vuelve entero de golpe, así lo que suena al volver se oye («Levántate», juego/piedra_final.ts). Los susurros no se callan. */
  corte(seg = 0.6): void {
    try {
      if (!listo || ac.state !== 'running') return; const t = ac.currentTime; if (t < silencioHasta) return; silencioHasta = t + seg;
      for (const [b, v] of [[busMusica, vols.musica * 0.75], [busAmbiente, vols.efectos * 0.65], [busEfectos, vols.efectos]] as [GainNode, number][]) {
        b.gain.cancelScheduledValues(t); b.gain.setValueAtTime(b.gain.value, t); b.gain.linearRampToValueAtTime(v * 0.05, t + 0.14); b.gain.setValueAtTime(v * 0.05, t + seg - 0.08); b.gain.linearRampToValueAtTime(v, t + seg);
      }
    } catch { /* nada */ }
  },
  latido(on: boolean): void {
    try {
      const v = !!on;
      if (v === latido.on) return;
      latido.on = v;
      if (!listo || !latido.salida) return;
      const t = ac.currentTime;
      latido.salida.gain.setTargetAtTime(v ? 1 : 0, t, v ? 0.3 : 0.5);
      if (!v) latido.hasta = t + 2.5;
    } catch { /* nada */ }
  },
};

/** Solo para pruebas (t4161): escucha `seg` segundos de lo que sale de verdad y da la fuerza (dB RMS, con oído) de la música, el ambiente, los efectos y el total, y el pico. Con `wav`, también las muestras. */
(globalThis as any).__medirAudio = async (seg = 6, wav = false): Promise<unknown> => {
  if (!listo) return null; const N = 4096, sp = ac.createScriptProcessor(N, 5, 1), une = ac.createChannelMerger(5), mudo = gan(0, ac.destination), oido = (x: AudioNode, i: number) => { const a = ac.createBiquadFilter(), b = ac.createBiquadFilter(); a.type = 'highpass'; a.frequency.value = 60; b.type = 'peaking'; b.frequency.value = 2600; b.gain.value = 3.5; b.Q.value = 0.7; x.connect(a); a.connect(b); b.connect(une, 0, i); return () => { try { x.disconnect(a); } catch { /* ya */ } }; };
  const fin = [oido(busMusica, 0), oido(busAmbiente, 1), oido(busEfectos, 2), oido(maestro, 3)]; maestro.connect(une, 0, 4); une.connect(sp); sp.connect(mudo); const s = [0, 0, 0, 0], pico = [0, 0, 0, 0], v: number[][] = [[], [], [], []]; let n = 0; const m: Float32Array[] = [];
  await new Promise<void>((ok) => { sp.onaudioprocess = (e) => { for (let c = 0; c < 4; c++) { const d = e.inputBuffer.getChannelData(c); let q = 0; for (let i = 0; i < N; i++) { q += d[i] * d[i]; const a = Math.abs(d[i]); if (a > pico[c]) pico[c] = a; } s[c] += q; v[c].push(q / N); } if (wav) m.push(new Float32Array(e.inputBuffer.getChannelData(4))); n += N; if (n > seg * ac.sampleRate) { sp.onaudioprocess = null; ok(); } }; });
  sp.disconnect(); fin.forEach((f) => f()); try { maestro.disconnect(une); } catch { /* ya */ } const db = (x: number) => Math.round(10 * Math.log10(Math.max(1e-10, x)) * 10) / 10, nom = ['musica', 'ambiente', 'efectos', 'total'], r: Record<string, unknown> = {}; nom.forEach((k, c) => { const o = [...v[c]].sort((a, b) => a - b); r[k] = { media: db(s[c] / n), alto: db(o[Math.floor(o.length * 0.95)] ?? 0), pico: Math.round(pico[c] * 100) / 100 }; });
  if (wav) { const t = new Float32Array(m.length * N); m.forEach((x, i) => t.set(x, i * N)); let b = ''; const q = new Int16Array(t.length); for (let i = 0; i < t.length; i++) q[i] = Math.max(-32768, Math.min(32767, t[i] * 32767)); const u = new Uint8Array(q.buffer); for (let i = 0; i < u.length; i += 32768) b += String.fromCharCode(...u.subarray(i, i + 32768)); r.wav = btoa(b); r.sr = ac.sampleRate; } return r;
};
/** Solo para depuracion / pruebas: detiene el planificador. */
export function _detenerSonido(): void {
  try {
    if (reloj) clearInterval(reloj);
    reloj = null;
  } catch { /* nada */ }
}

/** Solo para pruebas: renderiza un efecto fuera de línea y devuelve su pico, su RMS y la duración con sonido. */
/** `juego`: como suena en el juego, con la cadena de una voz (crearVoz), la reverberación y el compresor y el limitador del
 * maestro, con los volúmenes por omisión (general y efectos al 80 %). Sin `juego`, el efecto seco. */
export async function _renderEfecto(id: string, seg = 2.5, datos = false, juego = false): Promise<{ pico: number; rms: number; activo: number; d?: number[] }> {
  const viejoAc = ac, viejos = ruidos;
  const off = new OfflineAudioContext(1, Math.floor(44100 * seg), 44100);
  ac = off as unknown as AudioContext;
  try {
    crearRuidos();
    let salida: GainNode;
    if (juego) {
      const comp = off.createDynamicsCompressor(); comp.threshold.value = -20; comp.knee.value = 12; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.3;
      const limi = off.createDynamicsCompressor(); limi.threshold.value = -4; limi.knee.value = 0; limi.ratio.value = 20; limi.attack.value = 0.002; limi.release.value = 0.15;
      comp.connect(limi); limi.connect(off.destination);
      const mae = gan(0.8, comp), conv = off.createConvolver(); conv.buffer = crearImpulso(3.4); conv.connect(gan(0.9, mae));
      const bus = gan(0.8, mae), ent = filt('highpass', 120, 0.7, conv);
      salida = gan(1); const lp = filt('lowpass', 18000, 0.5, bus); salida.connect(lp); lp.connect(gan(0.18 + (REVERB_EXTRA[id] ?? 0), ent));
    } else { salida = off.createGain(); salida.connect(off.destination); }
    const fx = EFECTOS_HORROR[id] ?? EFECTOS[id];
    if (!fx) throw new Error('no existe ' + id);
    fx(salida, 0.01, 1);
  } finally { ac = viejoAc; }
  const buf = await off.startRendering();
  ruidos = viejos;
  const d = buf.getChannelData(0); let pico = 0, s = 0, act = 0;
  for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); pico = Math.max(pico, a); s += d[i] * d[i]; if (a > 0.01) act = i; }
  return { pico, rms: Math.sqrt(s / d.length), activo: act / 44100, d: datos ? Array.from(d) : undefined };
}

/** Toca una obra fuera de línea (para medirla y verla): espera sus notas, la escribe entera y devuelve las muestras de los dos lados y lo que hizo. `I` es la intensidad de la pelea encima. */
export async function _renderMusica(id: string, seg = 60, I = 0, acto = 0, sr = 32000): Promise<{ izq: Float32Array; der: Float32Array; hizo: string[]; sr: number }> {
  const viejoAc = ac, off = new OfflineAudioContext(2, Math.floor(sr * seg), sr); await abrirOrquesta(off); ac = off as unknown as AudioContext;
  try {
    const comp = off.createDynamicsCompressor(); comp.threshold.value = -20; comp.knee.value = 12; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.3; const limi = off.createDynamicsCompressor(); limi.threshold.value = -4; limi.knee.value = 0; limi.ratio.value = 20; limi.attack.value = 0.002; limi.release.value = 0.15; comp.connect(limi); limi.connect(off.destination);
    const mae = gan(vols.general, comp), bus = gan(vols.musica * 0.75, mae), conv = off.createConvolver(); conv.buffer = crearImpulso(3.4); conv.connect(gan(0.9, mae)); const eco = gan(vols.musica * 0.75, filt('highpass', 120, 0.7, conv));
    const o = crearObra(off, id, acto || actoDe(id), bus, eco), g = I > 0 && id !== 'jefe' ? crearSuelta(off, o.p, o.acto, gan(I * 0.9, bus), gan(I * 0.9, eco), id) : null; if (g) pedirOrquesta(pedidoGuerra(id));
    for (let k = 0; k < 400 && (listaObra(o) < 1 || (g && listaOrquesta(pedidoGuerra(id)) < 1)); k++) await new Promise((r) => setTimeout(r, 50));
    ac = off as unknown as AudioContext; o.viva = true; let t = 0.1; const hizo: string[] = []; if (g) calmaObra(o, I, 0.01); while (t < seg - 1) { const n = o.hizo.length; const d = pasoObra(o, t); for (const h of o.hizo.slice(n)) hizo.push(t.toFixed(2) + ' ' + h); t += d; }
    if (g) { const sd = o.sd / pasoGuerraDe(id); let p = 0; for (let x = 0.1; x < seg - 1; x += sd) pasoGuerra(g, p++, x, I, sd); }
    ac = viejoAc; const b = await off.startRendering(); return { izq: b.getChannelData(0), der: b.getChannelData(1), hizo, sr };
  } finally { ac = viejoAc; }
}
if (typeof window !== 'undefined') (window as any).__renderMusica = _renderMusica;
