// El banco de sonidos grabados (23 dic 2026, Rick: "Mejora los sonidos del juego... debes llevarlo a AAA todo"). Los efectos los arma `juego/hornear/sonido/fabrica.py` y los
// ambientes `ambientes.py`, por capas, a partir de grabaciones CC0 (créditos en CREDITOS.md). Aquí se bajan por grupos, se decodifican recién cuando hacen falta (en el teléfono
// entero serían más de 100 MB en memoria) y se sirven de a una toma al azar sin repetir las últimas. Lo que todavía no está listo devuelve null y suena la síntesis de siempre.
// `__sonidoViejo` apaga todo esto.
import { paso, SIN_APURO } from '../nucleo/red';

const G = globalThis as any;
const RAIZ = './mov/extra/audio/';

export interface Toma { b: AudioBuffer; ini: number; dur: number }
type FichaId = [string, [number, number, number][], number?];
interface Bucle { b: AudioBuffer; ini: number; largo: number }

let ac: AudioContext | null = null, ficha: Record<string, FichaId> | null = null, amb: { cola: number; b: Record<string, number>; s: Record<string, [number, number, number][]> } | null = null, estado: 'nada' | 'baja' | 'listo' | 'roto' = 'nada';
const grupos = new Map<string, ArrayBuffer>(), tomas = new Map<string, Toma & { peso: number; uso: number }>(), pide = new Set<string>(), ult = new Map<string, number[]>(), bucles = new Map<string, Bucle | 'baja' | 'roto'>();
let peso = 0, uso = 0, enCola = 0; const cola: [string, number][] = [];
const tactil = () => { try { return matchMedia('(pointer: coarse)').matches; } catch { return false; } };
const TOPE = () => (tactil() ? 22 : 56) * 1048576, POR_ID = () => (tactil() ? 5 : 12);
export const bancoVivo = () => !G.__sonidoViejo && estado !== 'nada' && estado !== 'roto';

/** Baja la ficha y los grupos, de a uno (lo de pelear primero). Se llama una vez, cuando el audio arranca. */
export async function arrancarBanco(c: AudioContext) {
  ac = c; if (estado !== 'nada' || G.__sonidoViejo) return; estado = 'baja';
  if (!(await leerFicha())) { estado = 'roto'; return; }
  estado = 'listo'; for (const [ids, n] of pendientes.splice(0)) precalentar(ids, n);
  for (const g of ['combate', 'pasos', 'cosas', 'voces', 'magia', 'firmas', 'sueltos', 'ambiente']) await grupo(g);
}
const trae = async (f: string) => { for (let k = 0; k < 3; k++) { try { const r = await fetch(RAIZ + f, SIN_APURO); if (r.ok) return r; } catch { /* otra vez */ } await new Promise((s) => setTimeout(s, 700 * (k + 1))); } return null; };
let leyendo: Promise<boolean> | null = null; const pendientes: [string[], number][] = [];
const leerFicha = () => (leyendo ??= (async () => {
  const [a, b] = await Promise.all([trae('banco.json'), trae('ambientes.json')]); if (!a) return false;
  const f = (await a.json()).s; if (b) { amb = await b.json(); for (const [id, t] of Object.entries(amb!.s)) f[id] = ['sueltos', t]; } ficha = f; return true;
})());
/** Baja un grupo antes de que el navegador deje sonar nada (la intro: cuando se toca para comenzar, su música ya tiene que estar aquí). */
export async function adelantar(g: string) { if (!G.__sonidoViejo && (await leerFicha())) await grupo(g); }
const bajando = new Set<string>();
/** Baja un grupo (los de los jefes, `j1` a `j7`, recién cuando hace falta el suyo). */
async function grupo(g: string) { if (grupos.has(g) || bajando.has(g)) return; bajando.add(g); if (g !== 'combate' && g !== 'pasos') await paso(); const r = await trae(g + '.bin'); if (r) { grupos.set(g, await r.arrayBuffer()); listos.forEach((f) => f(g)); } bajando.delete(g); }
const listos: ((g: string) => void)[] = [];
/** Suma un grupo que vive en otro sitio (el oro y los cofres del 3D, mundo3d/oro3d.ts): `f` es su ficha, sin el nombre del grupo. */
export async function sumaGrupo(g: string, url: string, f: Record<string, number[][]>) { if (G.__sonidoViejo || !(await leerFicha()) || grupos.has(g) || bajando.has(g)) return; bajando.add(g); for (const [id, t] of Object.entries(f)) ficha![id] = [g, t as [number, number, number][]]; try { const r = await fetch(url, SIN_APURO); if (r.ok) { grupos.set(g, await r.arrayBuffer()); listos.forEach((q) => q(g)); } } catch { /* sin él suena lo de siempre */ } bajando.delete(g); }
/** Para lo que quiere pedir tomas apenas baja su grupo. */
export const alBajar = (f: (g: string) => void) => { listos.push(f); for (const g of grupos.keys()) f(g); };

const offs = new Map<number, BaseAudioContext | null>();
/** Decodifica. En el teléfono baja la frecuencia de muestreo (por ese altavoz no se nota y en memoria pesa la mitad). */
export function decodificar(x: ArrayBuffer, c: BaseAudioContext, sr: number): Promise<AudioBuffer> {
  let o: BaseAudioContext | null = null; if (tactil()) { if (!offs.has(sr)) { try { const O = G.OfflineAudioContext ?? G.webkitOfflineAudioContext; offs.set(sr, new O(1, 1, sr)); } catch { offs.set(sr, null); } } o = offs.get(sr) ?? null; }
  const uno = (q: BaseAudioContext, y: ArrayBuffer): Promise<AudioBuffer> => new Promise((si, no) => { try { const p = q.decodeAudioData(y, si, no) as any; if (p?.then) p.then(si, no); } catch (e) { no(e as Error); } });
  if (!o) return uno(c, x); const otra = x.slice(0); return uno(o, x).catch(() => { offs.set(sr, null); return uno(c, otra); });
}
const decodifica = (x: ArrayBuffer) => decodificar(x, ac!, 32000);
/** Dónde empieza de verdad (el mp3 trae unos 25 a 50 ms de silencio adelante: un golpe así llega tarde). */
function principio(b: AudioBuffer, u = 0.0045): number { const d = b.getChannelData(0), n = Math.min(d.length, Math.floor(b.sampleRate * 0.12)); for (let i = 0; i < n; i++) if (d[i] > u || d[i] < -u) return Math.max(0, i / b.sampleRate - 0.0015); return 0; }
function siguiente() {
  while (enCola < 2 && cola.length) {
    const [id, i] = cola.shift()!, k = id + ':' + i, f = ficha?.[id], g = f && grupos.get(f[0]); if (!f || !g) { pide.delete(k); continue; }
    const [o, l, d] = f[1][i]; enCola++;
    decodifica(g.slice(o, o + l)).then((b) => { const p = b.length * b.numberOfChannels * 4; tomas.set(k, { b, ini: principio(b), dur: d, peso: p, uso: ++uso }); peso += p; suelta(); }, () => { /* esa toma no sirve */ }).finally(() => { enCola--; pide.delete(k); siguiente(); });
  }
}
/** Si se pasa del tope, se van las que hace más que no suenan. */
function suelta() { const T = TOPE(); if (peso <= T) return; const l = [...tomas.entries()].sort((a, b) => a[1].uso - b[1].uso); for (const [k, t] of l) { if (peso <= T * 0.85) break; tomas.delete(k); peso -= t.peso; } }
function pedir(id: string, i: number, ya = false) { const k = id + ':' + i; if (tomas.has(k) || pide.has(k)) return; pide.add(k); if (ya) cola.unshift([id, i]); else cola.push([id, i]); siguiente(); }

/** ¿Hay grabación de ese efecto? (aunque todavía no esté decodificada) */
export const enBanco = (id: string) => bancoVivo() && !!ficha?.[id];
/** ¿Está bajada y solo falta pasarla a la memoria? (unos milisegundos: vale la pena esperarla) */
export const casiLista = (id: string) => { const f = bancoVivo() && ficha?.[id]; return !!f && grupos.has(f[0]); };
/** Lo que se le sube o baja a ese efecto en la mezcla (cada receta de `fabrica.py` ya sale a su volumen: hoy no hace falta ninguno). */
export const gananciaDe = (id: string) => ficha?.[id]?.[2] ?? 1;
/** Deja listas las tomas de esos efectos (al entrar a una zona: las voces de sus monstruos, sus pasos). */
export function precalentar(ids: string[], n = POR_ID()) { if (!bancoVivo() || !ficha) { if (estado === 'nada' || estado === 'baja') pendientes.push([ids, n]); return; } const falta: string[] = []; for (const id of ids) { const f = ficha[id]; if (!f) continue; if (!grupos.has(f[0])) { falta.push(id); void grupo(f[0]); continue; } for (let i = 0; i < Math.min(n, f[1].length); i++) pedir(id, i); } if (falta.length) setTimeout(() => precalentar(falta, n), 1200); }
/** Una toma al azar, sin repetir las últimas. Null si no hay ninguna lista (y pide las que falten para la próxima). */
export function tomar(id: string): Toma | null {
  if (!bancoVivo() || !ficha) return null; const f = ficha[id]; if (!f) return null; if (!grupos.has(f[0])) { void grupo(f[0]); return null; }
  const n = Math.min(f[1].length, POR_ID()), hay: number[] = []; let faltan = 0; for (let i = 0; i < n; i++) if (tomas.has(id + ':' + i)) hay.push(i); else faltan++;
  if (faltan) { const libres = []; for (let i = 0; i < n; i++) if (!tomas.has(id + ':' + i) && !pide.has(id + ':' + i)) libres.push(i); for (let q = 0; q < (hay.length ? 1 : 3) && libres.length; q++) pedir(id, libres.splice(Math.floor(Math.random() * libres.length), 1)[0], true); }
  if (!hay.length) return null; let u = ult.get(id); if (!u) ult.set(id, (u = [])); const memo = Math.min(hay.length - 1, 3), op = hay.filter((i) => !u!.slice(-memo || undefined).includes(i) || memo === 0), i = op.length ? op[Math.floor(Math.random() * op.length)] : hay[Math.floor(Math.random() * hay.length)];
  u.push(i); if (u.length > 6) u.shift(); const t = tomas.get(id + ':' + i)!; t.uso = ++uso; return t;
}

/** Un bucle de ambiente. Null mientras baja (vuelve a preguntar). */
export function bucle(id: string): Bucle | null {
  if (!bancoVivo() || !amb || !(id in amb.b)) return null; const q = bucles.get(id); if (q === 'baja' || q === 'roto') return null; if (q) return q; bucles.set(id, 'baja');
  paso().then(() => fetch(`${RAIZ}bucles/${id}.mp3`, SIN_APURO)).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status))))).then(decodifica).then((b) => { bucles.set(id, { b, ini: 0.3, largo: amb!.b[id] }); }, () => { bucles.set(id, 'roto'); setTimeout(() => bucles.delete(id), 20000); }); return null;
}
/** Los bucles que ya no se usan se sueltan (cada uno pesa 4 a 5 MB decodificado). */
export function soltarBucles(quedan: Set<string>) { for (const [id, b] of bucles) if (typeof b === 'object' && !quedan.has(id)) bucles.delete(id); }
export const hayBucle = (id: string) => bancoVivo() && !!amb && id in amb.b;

/* (se llamaba __banco, igual que el taller de pruebas del 3D: en el juego de verdad apagaba el que cuida la fluidez y las precargas) */
G.__sonBanco = { estado: () => ({ estado, grupos: [...grupos.keys()], efectos: ficha ? Object.keys(ficha).length : 0, tomas: tomas.size, mb: +(peso / 1048576).toFixed(1), cola: cola.length, bucles: [...bucles].map(([k, v]) => k + (typeof v === 'string' ? ':' + v : '')) }), ficha: () => ficha, tomar, precalentar, bucle };
