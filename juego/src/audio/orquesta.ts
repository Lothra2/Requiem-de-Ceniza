// La orquesta grabada (23 dic 2026, Rick: "Mejora los sonidos del juego... debes llevarlo a AAA todo"). Los instrumentos de la música dejan de ser osciladores: son notas de una orquesta de
// verdad (VSCO 2 Community Edition, dominio público, créditos en CREDITOS.md) y un coro armado voz por voz, que prepara `juego/hornear/sonido/orquesta.py`. Aquí se baja solo el instrumento que
// pide la obra que suena, se decodifican solo las notas que se van a tocar (en el teléfono a 24 kHz: la mitad de memoria) y se tocan: la nota grabada más cercana, corrida al tono justo, con su
// bucle si se sostiene. Qué se toca y cuándo lo escribe `partitura.ts`. `__musicaVieja` vuelve a los osciladores.
const G = globalThis as any, RAIZ = './mov/extra/audio/orquesta/';
interface Grabada { m: number; n: string; o: number; l: number; a: number; b: number; buf: AudioBuffer | null; ini: number; uso: number; pide: boolean }
let ficha: Record<string, Grabada[]> | null = null, estado: 'nada' | 'baja' | 'listo' | 'roto' = 'nada', off: BaseAudioContext | null = null, peso = 0, uso = 0, enCola = 0;
const bins = new Map<string, ArrayBuffer | 'baja'>(), cola: [string, Grabada][] = [];
const tactil = () => { try { return matchMedia('(pointer: coarse)').matches; } catch { return false; } };
const TOPE = () => (tactil() ? 16 : 60) * 1048576;
export const orquestaViva = () => !G.__sonidoViejo && !G.__musicaVieja && estado !== 'roto';

/** Decodifica sin gastar de más: en el teléfono baja la frecuencia de muestreo. */
export function decodificar(x: ArrayBuffer, ac: BaseAudioContext, sr = 24000): Promise<AudioBuffer> {
  if (tactil() && !off) { try { const O = (globalThis as any).OfflineAudioContext ?? (globalThis as any).webkitOfflineAudioContext; off = new O(1, 1, sr); } catch { off = null; } }
  const c: any = tactil() && off ? off : ac;
  return new Promise((si, no) => { try { const p = c.decodeAudioData(x, si, no); if (p?.then) p.then(si, no); } catch (e) { no(e as Error); } });
}
let contexto: BaseAudioContext | null = null;
export async function abrirOrquesta(ac: BaseAudioContext) {
  contexto = ac; if (estado !== 'nada' || !orquestaViva()) return; estado = 'baja';
  for (let k = 0; k < 3; k++) { try { const r = await fetch(RAIZ + 'orquesta.json'); if (r.ok) { const j = await r.json(); ficha = {}; for (const [id, l] of Object.entries(j.i as Record<string, any[]>)) ficha[id] = l.map((q) => ({ m: typeof q[0] === 'number' ? q[0] : 60, n: String(q[0]), o: q[1], l: q[2], a: q[4], b: q[5], buf: null, ini: 0, uso: 0, pide: false })); estado = 'listo'; for (const f of esperan.splice(0)) f(); return; } } catch { /* otra vez */ } await new Promise((s) => setTimeout(s, 800 * (k + 1))); }
  estado = 'roto';
}
const esperan: (() => void)[] = [];
async function bin(id: string): Promise<ArrayBuffer | null> { const q = bins.get(id); if (q && q !== 'baja') return q; if (q === 'baja') return null; bins.set(id, 'baja'); for (let k = 0; k < 3; k++) { try { const r = await fetch(`${RAIZ}${id}.bin`); if (r.ok) { const b = await r.arrayBuffer(); bins.set(id, b); return b; } } catch { /* otra vez */ } await new Promise((s) => setTimeout(s, 900 * (k + 1))); } bins.delete(id); return null; }
/** Dónde empieza la nota (el mp3 trae hasta 50 ms de silencio adelante). */
function principio(b: AudioBuffer): number { const d = b.getChannelData(0), n = Math.min(d.length, Math.floor(b.sampleRate * 0.09)); for (let i = 0; i < n; i++) if (d[i] > 0.0025 || d[i] < -0.0025) return Math.max(0, i / b.sampleRate - 0.002); return 0; }
function siguiente() {
  while (enCola < 2 && cola.length) {
    const [id, q] = cola.shift()!; const x = bins.get(id); if (!x || x === 'baja') { q.pide = false; continue; } enCola++;
    decodificar(x.slice(q.o, q.o + q.l), contexto!).then((b) => { q.buf = b; q.ini = principio(b); q.uso = ++uso; peso += b.length * b.numberOfChannels * 4; suelta(); }, () => { /* esa nota no sirve */ }).finally(() => { q.pide = false; enCola--; siguiente(); });
  }
}
/** Si se pasa del tope se van las notas que hace más que no suenan. */
function suelta() { const T = TOPE(); if (peso <= T || !ficha) return; const l = Object.values(ficha).flat().filter((q) => q.buf).sort((a, b) => a.uso - b.uso); for (const q of l) { if (peso <= T * 0.86) break; peso -= q.buf!.length * q.buf!.numberOfChannels * 4; q.buf = null; } }
function pedirNota(id: string, q: Grabada, ya = false) { if (q.buf || q.pide) return; const x = bins.get(id); if (!x || x === 'baja') return; q.pide = true; if (ya) cola.unshift([id, q]); else cola.push([id, q]); siguiente(); }

/** Lo que va a hacer falta: `{ violin: [62, 84] }` (de qué nota a qué nota) o `{ golpes: ['gigante_f', ...] }`. */
export type Pedido = Record<string, [number, number] | string[]>;
export function pedirOrquesta(p: Pedido) {
  if (!orquestaViva()) return; if (!ficha) { esperan.push(() => pedirOrquesta(p)); return; }
  for (const [id, r] of Object.entries(p)) { if (!ficha[id]) continue; void bin(id).then((b) => { if (b) for (const q of quePide(id, r)) pedirNota(id, q); }); }
}
function quePide(id: string, r: [number, number] | string[]): Grabada[] { const l = ficha![id]; if (typeof r[0] === 'string') return l.filter((q) => (r as string[]).includes(q.n)); const [a, b] = r as [number, number], s = new Set<Grabada>(); for (let m = a; m <= b; m += 2) s.add(cercana(l, m)); return [...s]; }
const cercana = (l: Grabada[], m: number, con = false): Grabada => { let q: Grabada | null = null; for (const x of l) if ((!con || x.buf) && (!q || Math.abs(x.m - m) < Math.abs(q.m - m))) q = x; return q!; };
/** Cuánto de lo pedido está listo para sonar (0 a 1). */
export function listaOrquesta(p: Pedido): number { if (!orquestaViva()) return 0; if (!ficha) return 0; let n = 0, s = 0; for (const [id, r] of Object.entries(p)) { if (!ficha[id]) continue; for (const q of quePide(id, r)) { n++; if (q.buf) s++; } } return n ? s / n : 0; }

export interface ComoToca { /** Cuánto tarda en entrar y en irse. */ at?: number; rel?: number; /** Entra ya sonando, sin el ataque del arco (las voces que se cruzan). */ medio?: boolean; /** Llega a la nota desde tantos semitonos abajo (o arriba). */ desliza?: number; /** Corre la afinación (centésimas). */ cent?: number; /** Tapa los agudos: tocado más suave. */ corte?: number; /** Canta: la nota larga crece hasta la mitad y se va, como la de un solista. */ canta?: boolean; /** Se puede estirar todo lo que haga falta (una campana de iglesia sale de una chica). */ lejos?: boolean }
export interface Sostenida { m: number; t: number; g: GainNode; parar(t: number, rel?: number): void }
/** Toca una nota. `dur` null la deja sonando hasta que se la para. Devuelve null si ese instrumento todavía no está. */
export function nota(ac: BaseAudioContext, inst: string, dest: AudioNode, t: number, midi: number, dur: number | null, v: number, c: ComoToca = {}): Sostenida | null {
  const l = ficha?.[inst]; if (!l) return null; const ideal = cercana(l, midi); let q = ideal; if (!q.buf) { pedirNota(inst, q, true); q = cercana(l, midi, true); if (!q || (Math.abs(q.m - midi) > 8 && !c.lejos)) return null; } q.uso = ++uso;
  const s = ac.createBufferSource(), g = ac.createGain(), r = Math.pow(2, (midi - q.m + (c.cent ?? (Math.random() - 0.5) * 7) / 100) / 12); s.buffer = q.buf; const sost = q.b > 0; if (sost) { s.loop = true; s.loopStart = q.ini + q.a; s.loopEnd = q.ini + q.b; }
  if (c.desliza) { s.playbackRate.setValueAtTime(r * Math.pow(2, -c.desliza / 12), t); s.playbackRate.exponentialRampToValueAtTime(r, t + 0.11); } else s.playbackRate.value = r;
  let sal: AudioNode = g; if (c.corte) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 0.3; f.frequency.value = c.corte; g.connect(f); sal = f; } sal.connect(dest); s.connect(g);
  const at = c.at ?? (sost ? 0.05 : 0.002), rel = c.rel ?? (sost ? 0.35 : 0.5); if (at > 0.012) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + at); } else g.gain.value = v;
  s.start(t, q.ini + (c.medio && sost ? q.a * (0.55 + Math.random() * 0.45) : 0)); let parada = false;
  const parar = (tt: number, rl = rel) => { if (parada) return; parada = true; g.gain.cancelScheduledValues(tt); g.gain.setTargetAtTime(0, tt, rl / 3.2); try { s.stop(tt + rl * 1.7 + 0.05); } catch { /* ya paró */ } };
  s.onended = () => { try { sal.disconnect(); g.disconnect(); s.disconnect(); } catch { /* ya */ } };
  // (sin duración la nota sigue hasta que la paren; si tiene, se programa ya. Lo que se golpea o se pulsa se apaga solo, pero igual se le pone la mano encima al final)
  if (dur !== null) { const fin = t + Math.max(dur, at + 0.02); if (sost) { parada = true; const largo = fin - t - at; let f = v; if (c.canta && largo > 0.7) { f = v * 0.78; g.gain.linearRampToValueAtTime(v * 1.14, t + at + largo * 0.42); g.gain.linearRampToValueAtTime(f, fin); } else g.gain.setValueAtTime(v, fin); g.gain.setTargetAtTime(0, fin, rel / 3.2); s.stop(fin + rel * 1.7 + 0.05); } else if (dur < q.l / 8000) { parada = true; g.gain.setTargetAtTime(0, fin, rel / 3.2); s.stop(fin + rel * 1.7 + 0.05); } }
  return { m: midi, t, g, parar };
}
/** Un golpe de percusión o de color (`golpes`): el gigante, el timbal, el gong, el platillo con arco. */
export function golpe(ac: BaseAudioContext, n: string, dest: AudioNode, t: number, v: number, tono = 1): boolean {
  const l = ficha?.golpes; if (!l) return false; const q = l.find((x) => x.n === n); if (!q) return false; if (!q.buf) { pedirNota('golpes', q, true); return false; } q.uso = ++uso;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = q.buf; s.playbackRate.value = tono * (1 + (Math.random() - 0.5) * 0.03); g.gain.value = v; s.connect(g); g.connect(dest); s.start(t, q.ini); s.onended = () => { try { g.disconnect(); s.disconnect(); } catch { /* ya */ } }; return true;
}
G.__orquesta = () => ({ estado, mb: +(peso / 1048576).toFixed(1), cola: cola.length + enCola, notas: ficha ? Object.fromEntries(Object.entries(ficha).map(([k, l]) => [k, l.filter((q) => q.buf).length + '/' + l.length]).filter(([, v]) => !(v as string).startsWith('0/'))) : null });
