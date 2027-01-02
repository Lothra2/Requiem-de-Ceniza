// La mezcla del juego (23 dic 2026, Rick: "llevarlo a AAA todo"): el eco de cada lugar, lo que suena seguido alrededor del héroe (el viento, el río que queda a la izquierda, la
// fogata), el resto que se agacha cuando pasa algo grande y quién calla cuando hay demasiado. sonido.ts lo conecta una vez con su grafo.
import { bucle, soltarBucles, type Toma } from './banco';
const G = globalThis as any;
interface Grafo { ac: AudioContext; maestro: GainNode; ambiente: GainNode; reverb: GainNode; duckM: GainNode; duckA: GainNode }
let g: Grafo | null = null;
const lim = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x);
const gana = (v: number, d?: AudioNode) => { const n = g!.ac.createGain(); n.gain.value = v; if (d) n.connect(d); return n; };

// ------------------------------------------------------------------ el eco de cada lugar
/** `d` lo que dura, `pre` lo que tarda en volver (ms), `te` rebotes sueltos en `sp` ms con fuerza `nt`, `b0` y `b1` lo claro al principio y al final, `v` cuánto se oye, `cre` crece antes de caer. */
interface Eco { d: number; pre: number; te: number; sp: number; nt: number; b0: number; b1: number; v: number; cre?: number }
const ECOS: Record<string, Eco> = {
  abierto: { d: 1.1, pre: 14, te: 4, sp: 210, nt: 0.5, b0: 0.3, b1: 0.05, v: 0.4 },
  bosque: { d: 1.4, pre: 5, te: 26, sp: 130, nt: 0.45, b0: 0.28, b1: 0.035, v: 0.55 },
  nieve: { d: 0.7, pre: 3, te: 3, sp: 60, nt: 0.25, b0: 0.15, b1: 0.03, v: 0.24 },
  casa: { d: 0.45, pre: 2, te: 14, sp: 24, nt: 0.9, b0: 0.42, b1: 0.1, v: 0.5 },
  cripta: { d: 2.0, pre: 11, te: 14, sp: 48, nt: 0.9, b0: 0.55, b1: 0.05, v: 0.85 },
  catedral: { d: 4.6, pre: 28, te: 10, sp: 95, nt: 0.5, b0: 0.5, b1: 0.035, v: 1 },
  cueva: { d: 2.8, pre: 15, te: 18, sp: 95, nt: 0.8, b0: 0.36, b1: 0.028, v: 0.9 },
  mina: { d: 1.6, pre: 8, te: 16, sp: 62, nt: 0.9, b0: 0.3, b1: 0.04, v: 0.72 },
  metal: { d: 2.3, pre: 9, te: 20, sp: 55, nt: 1, b0: 0.7, b1: 0.09, v: 0.8 },
  vacio: { d: 5.4, pre: 60, te: 0, sp: 1, nt: 0, b0: 0.3, b1: 0.015, v: 0.9, cre: 0.12 },
  carne: { d: 0.95, pre: 3, te: 8, sp: 26, nt: 0.6, b0: 0.17, b1: 0.03, v: 0.6 },
};
const impulsos = new Map<string, AudioBuffer>();
function impulso(id: string): AudioBuffer {
  let b = impulsos.get(id); if (b) return b; const e = ECOS[id], sr = g!.ac.sampleRate, tac = matchMedia('(pointer: coarse)').matches, D = Math.min(e.d, tac ? 3 : 6), n = Math.floor(sr * (D + e.pre / 1000)), p = Math.floor((sr * e.pre) / 1000); b = g!.ac.createBuffer(2, n, sr);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c); let y = 0, y2 = 0; for (let i = p; i < n; i++) { const x = (i - p) / (n - p), a = e.b1 + (e.b0 - e.b1) * (1 - x) * (1 - x); y += a * (Math.random() * 2 - 1 - y); y2 += 0.004 * (y - y2); d[i] = (y - y2) * Math.exp(-6.9 * x) * (e.cre ? Math.min(1, x / e.cre) : 1); }
    let m = 0; for (let i = p; i < Math.min(n, p + sr * 0.05); i++) m = Math.max(m, Math.abs(d[i])); for (let r = 0; r < e.te; r++) { const i = p + Math.floor((sr * e.sp * Math.pow(Math.random(), 1.4)) / 1000), f = (Math.random() < 0.5 ? -1 : 1) * (m || 0.2) * e.nt * 2.2 * (1 - (0.6 * r) / Math.max(1, e.te)); for (let q = 0; q < 5 && i + q < n; q++) d[i + q] += f * (1 - q / 5); }
  }
  impulsos.set(id, b); return b;
}
let salas: { c: ConvolverNode; en: GainNode; sal: GainNode; id: string }[] = [], sala = '', cambio = 0;
// (27 dic 2026: armar el eco de un lugar son 40 a 60 ms de cuentas en el hilo del juego, y caían en el primer cuadro de la zona nueva. Se arma con la pantalla del viaje puesta. `__ecoAlLlegar` lo de antes)
let armado: { id: string; c: ConvolverNode } | null = null;
const convolucion = (id: string): ConvolverNode => { if (armado?.id === id) { const c = armado.c; armado = null; return c; } const c = g!.ac.createConvolver(); c.buffer = impulso(id); return c; };
export function preparaLugar(id: string) { if (!g || G.__sonidoViejo || G.__ecoAlLlegar) return; if (!(id in ECOS)) id = 'abierto'; if (id === sala || armado?.id === id) return; armado = null; armado = { id, c: convolucion(id) }; }
/** El eco del lugar: el de antes se va mientras entra el nuevo. */
export function lugar(id: string) {
  if (!g || G.__sonidoViejo) return; if (!(id in ECOS)) id = 'abierto'; if (id === sala) return; sala = id; const t = g.ac.currentTime;
  for (const s of salas) { s.sal.gain.cancelScheduledValues(t); s.sal.gain.setTargetAtTime(0, t, 0.35); const v = s; setTimeout(() => { try { g!.reverb.disconnect(v.en); v.en.disconnect(); v.sal.disconnect(); } catch { /* ya */ } }, 2600); }
  salas = []; const c = convolucion(id); const en = gana(1, c), sal = gana(0, g.maestro); c.connect(sal); g.reverb.connect(en); sal.gain.setTargetAtTime(ECOS[id].v * 0.9, t + 0.02, 0.35); salas.push({ c, en, sal, id }); cambio++;
}
export const lugarVivo = () => sala;

// ------------------------------------------------------------------ lo que suena seguido
export interface Fondo { /** Una clave propia: la misma clave es la misma fuente aunque cambie de lugar. */ k: string; id: string; v: number; /** Sin `pan` va ancho, en los dos lados. */ pan?: number; /** Tapa los agudos (lejos, detrás de un muro): 200 a 18000. */ corte?: number; tono?: number }
interface Suena { f: Fondo; src: AudioBufferSourceNode[]; vol: GainNode; lp: BiquadFilterNode; pan: StereoPannerNode | null; fin: number }
const fondos = new Map<string, Suena>(); let ultFondos = 0;
function prende(f: Fondo): Suena | null {
  const b = bucle(f.id); if (!b || !g) return null; const ac = g.ac, vol = gana(0, g.ambiente), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.4; lp.frequency.value = f.corte ?? 18000; const env = gana(0.1, g.reverb); vol.connect(env);
  const src: AudioBufferSourceNode[] = [], uno = (dest: AudioNode, off: number, t: number) => { const s = ac.createBufferSource(); s.buffer = b.b; s.loop = true; s.loopStart = b.ini; s.loopEnd = b.ini + b.largo; s.playbackRate.value = t; s.connect(dest); s.start(ac.currentTime + 0.02, b.ini + off); src.push(s); };
  let pan: StereoPannerNode | null = null; const R = Math.random(), T = f.tono ?? 1;
  if (f.pan === undefined && ac.createStereoPanner) { // ancho: la misma grabación en dos momentos distintos, una a cada lado
    const a = ac.createStereoPanner(), c = ac.createStereoPanner(); a.pan.value = -0.85; c.pan.value = 0.85; const h = gana(0.72); a.connect(h); c.connect(h); h.connect(lp); uno(a, R * b.largo, T); uno(c, ((R + 0.43) % 1) * b.largo, T * 0.985);
  } else if (ac.createStereoPanner) { pan = ac.createStereoPanner(); pan.pan.value = lim(f.pan ?? 0, -1, 1); pan.connect(lp); uno(pan, R * b.largo, T); } else uno(lp, R * b.largo, T);
  lp.connect(vol); return { f, src, vol, lp, pan, fin: 0 };
}
function apaga(k: string, s: Suena, seg = 1.2) { const t = g!.ac.currentTime; s.vol.gain.cancelScheduledValues(t); s.vol.gain.setTargetAtTime(0, t, seg / 3); for (const x of s.src) try { x.stop(t + seg + 0.6); } catch { /* ya */ } setTimeout(() => { try { s.vol.disconnect(); } catch { /* ya */ } }, (seg + 0.9) * 1000); fondos.delete(k); }
/** Lo que tiene que estar sonando ahora mismo. Lo que ya no está en la lista se va apagando. Se llama unas 6 veces por segundo. */
export function fondo(lista: Fondo[]) {
  if (!g || g.ac.state !== 'running') return; const t = g.ac.currentTime; ultFondos = t; const quedan = new Set(lista.filter((f) => f.v > 0.004).map((f) => f.k));
  for (const [k, s] of fondos) if (!quedan.has(k)) apaga(k, s);
  for (const f of lista) { if (!quedan.has(f.k)) continue; let s = fondos.get(f.k); if (s && s.f.id !== f.id) { apaga(f.k, s, 2.4); s = undefined; } if (!s) { const n = prende(f); if (!n) continue; fondos.set(f.k, (s = n)); } s.f = f; s.vol.gain.setTargetAtTime(lim(f.v, 0, 2.5), t, 0.28); s.lp.frequency.setTargetAtTime(lim(f.corte ?? 18000, 120, 18000), t, 0.25); if (s.pan) s.pan.pan.setTargetAtTime(lim(f.pan ?? 0, -1, 1), t, 0.2); if (f.tono) for (const x of s.src) x.playbackRate.setTargetAtTime(f.tono, t, 0.4); }
}
export function fondoFuera(seg = 1.5) { if (!g) return; for (const [k, s] of [...fondos]) apaga(k, s, seg); }
export const fondosVivos = () => [...fondos.entries()].map(([k, s]) => ({ k, id: s.f.id, v: +s.f.v.toFixed(3), pan: s.f.pan === undefined ? null : +s.f.pan.toFixed(2), corte: Math.round(s.f.corte ?? 18000) }));
export const limpiarBucles = () => soltarBucles(new Set([...fondos.values()].map((s) => s.f.id)));

// ------------------------------------------------------------------ una toma
/** Toca una grabación en `d`. Devuelve lo que dura. `corrida` (0 a 1) cuánto se corren el tono y el volumen de una vez a otra. */
export function tocarToma(m: Toma, d: AudioNode, t: number, tono: number, k: number, corrida = 1, ac = g!.ac, desde = 0): number {
  const s = ac.createBufferSource(); s.buffer = m.b; const r = tono * (1 + (Math.random() - 0.5) * 0.07 * corrida); s.playbackRate.value = r; const v = ac.createGain(); v.gain.value = k * (1 + (Math.random() - 0.5) * 0.24 * corrida); s.connect(v); v.connect(d); s.start(t, m.ini + desde); return Math.max(0.05, (m.b.duration - m.ini - desde) / r);
}

// ------------------------------------------------------------------ agacharse
let agachado = 0;
/** La música y el ambiente bajan `db` (negativo) por `seg` segundos y vuelven: un trueno, el rugido de un jefe, subir de nivel. */
export function agachar(db: number, seg: number, soloAmbiente = false) {
  if (!g) return; const t = g.ac.currentTime, k = Math.pow(10, db / 20), fin = t + seg; if (fin < agachado) return; agachado = fin;
  for (const n of soloAmbiente ? [g.duckA] : [g.duckM, g.duckA]) { n.gain.cancelScheduledValues(t); n.gain.setTargetAtTime(k, t, 0.025); n.gain.setTargetAtTime(1, fin, 0.32); }
}

// ------------------------------------------------------------------ quién calla
/** Cuánto importa cada sonido: cuando ya hay demasiados, el que importa menos se corta (o ni entra). */
export function importancia(id: string): number {
  if (/^p_|^ct_|^paso|^s_|chapoteo|chispa|click|hojas/.test(id)) return 0; if (/^v_.*_(alerta|ataque|dolor)$|grunido|chillido|libro_|objeto_cae|susurro/.test(id)) return 1;
  if (/^jefe_|rugido_jefe|muerte_heroe|dolor_heroe|nivel|objeto_unico|mision|negado|mana_falta|portal|trueno|campana|marca_|santuario|golpe_critico|v_jefe/.test(id)) return 3; return 2;
}
interface Voz { fin: number; prio: number; nodo: GainNode; t0: number; id: string }
let voces: Voz[] = [];
export const vocesVivas = () => { const t = g?.ac.currentTime ?? 0; voces = voces.filter((v) => v.fin > t); return voces.length; };
/** ¿Entra otro sonido? Si está lleno sale uno de los que importan menos, el que ya dijo casi todo, y se va apagando en un cuarto de segundo (24 dic 2026, Rick: "sonidos de poderes que no se corten
 *  de golpe": antes se callaba en 40 ms el más viejo, que casi siempre era el fuego a media llamarada). Uno igual de importante solo le cede el sitio cuando ya va por su cola. */
export function hacerSitio(prio: number, tope: number): boolean {
  if (!g) return false; if (vocesVivas() < tope) return true; const t = g.ac.currentTime, va = (v: Voz) => (t - v.t0) / Math.max(0.05, v.fin - v.t0); let q: Voz | null = null, qq = -1;
  for (const v of voces) { const a = va(v), n = v.prio < prio ? 2 - v.prio * 0.35 + a : v.prio === prio && a > 0.5 ? a : -1; if (n > qq) { q = v; qq = n; } }
  if (!q) return voces.length < tope + 8 && prio > 0;
  seVa(q, va(q) > 0.4 ? 0.12 : 0.08); return true;
}
/** Una voz se va apagando desde donde está (nunca a tijera). */
function seVa(v: Voz, tau: number) { const t = g!.ac.currentTime, w = v.nodo.gain; try { if ((w as any).cancelAndHoldAtTime) (w as any).cancelAndHoldAtTime(t); else { const x = w.value; w.cancelScheduledValues(t); w.setValueAtTime(x, t); } w.setTargetAtTime(0, t, tau); } catch { /* ya */ } voces.splice(voces.indexOf(v), 1); }
/** La anota. De un mismo sonido largo (el fuego, la explosión) suenan cuatro colas a la vez como mucho: la más vieja se retira despacio y la mezcla no se vuelve un ronquido. */
export const anotarVoz = (nodo: GainNode, dur: number, prio: number, id = '') => { const t = g!.ac.currentTime; voces.push({ nodo, prio, t0: t, fin: t + dur, id }); if (dur < 1.2 || !id) return; const m = voces.filter((v) => v.id === id && v.fin > t); if (m.length > 4) seVa(m[0], 0.22); };

export function conectarMezcla(x: Grafo) { g = x; lugar('cripta'); }
G.__mezcla = () => ({ sala, cambio, voces: vocesVivas(), fondos: fondosVivos(), agachado: g ? +(agachado - g.ac.currentTime).toFixed(2) : 0, ultFondos });
