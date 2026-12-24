// El aspecto propio del héroe (30 nov 2026, Rick: "apariencia al crear el héroe"): piel, pelo (color y forma), barba y
// cuerpo (él o ella), elegidos al crearlo. Se guarda en el héroe como `aspecto`, un campo opcional: sin el campo el héroe es
// el de siempre de su clase (el horneado). Solo se guarda lo que cambia respecto de la clase.
//
// Cómo llega a todos lados: `cuerpoDe(d)` (juego/heroe.ts) arma el cuerpo de la clase con el aspecto encima, y
// `firmaVisual(d)` le suma la clave del aspecto (`claveAspecto`): un héroe con aspecto propio nunca es 'base', así que el
// pintor del mundo, el muñeco, la vigilia y las cartas lo pintan en vivo (como pasa con el equipo) con su cuerpo de verdad.
//
// Sin DOM: lo importa también el obrero del pintor (pintor.worker.ts), que necesita la piel nueva registrada.
import { MATERIALES } from '../../../src/engine/gotico/materiales';
import type { Cuerpo } from '../../../src/engine/gotico/cuerpo';

export type Peinado = NonNullable<Cuerpo['peinado']>;
export type Barba = NonNullable<Cuerpo['barba']> | 'sin';
export interface Aspecto { genero?: 'h' | 'm'; piel?: string; pelo?: string; peinado?: Peinado; barba?: Barba }

// La piel oscura no está en el motor (cuerpo.ts): se registra acá, fuera de src/engine/gotico, para no cambiar la huella del
// pintor (__PINTOR__) ni repintar a nadie. Misma forma que las otras pieles (`local`: la textura pegada a la pieza; los labios
// los arma rostro.ts al vuelo con `labioDe`).
if (!MATERIALES.cu_piel_oscura) MATERIALES.cu_piel_oscura = { rampa: ['#0c0605', '#160b08', '#21110c', '#2d1811', '#3a2016', '#48291c', '#563323', '#653d2b'], ruido: 0.06, escala: 0.35, local: true } as any;

/** Las opciones, en el orden en que se muestran, con su muestra de color (para la pastilla) y su nombre. */
export const PIELES: { id: string; c: string; n: [string, string] }[] = [
  { id: 'cu_piel_palida', c: '#9c9087', n: ['Pálida', 'Pale'] },
  { id: 'cu_piel_clara', c: '#c9a084', n: ['Clara', 'Fair'] },
  { id: 'cu_piel', c: '#b0825c', n: ['Trigueña', 'Olive'] },
  { id: 'cu_piel_morena', c: '#845537', n: ['Morena', 'Brown'] },
  { id: 'cu_piel_oscura', c: '#563323', n: ['Oscura', 'Dark'] },
];
export const PELOS: { id: string; c: string; n: [string, string] }[] = [
  { id: 'cu_pelo_negro', c: '#36281f', n: ['Negro', 'Black'] },
  { id: 'cu_pelo_castano', c: '#5f3a21', n: ['Castaño', 'Brown'] },
  { id: 'cu_pelo_rojo', c: '#9c381e', n: ['Rojizo', 'Auburn'] },
  { id: 'cu_pelo_rubio', c: '#a5803d', n: ['Rubio', 'Blond'] },
  { id: 'cu_pelo_blanco', c: '#a49e97', n: ['Ceniza', 'Ash'] },
];
export const PEINADOS: { id: Peinado; n: [string, string] }[] = [
  { id: 'corto', n: ['Corto', 'Short'] }, { id: 'rapado', n: ['Rapado', 'Shorn'] }, { id: 'largo', n: ['Largo', 'Long'] },
  { id: 'melena', n: ['Melena', 'Mane'] }, { id: 'cola', n: ['Cola', 'Tail'] }, { id: 'trenzas', n: ['Trenzas', 'Braids'] },
  { id: 'mono', n: ['Moño', 'Bun'] }, { id: 'cresta', n: ['Cresta', 'Crest'] }, { id: 'calvo', n: ['Calvo', 'Bald'] },
];
export const BARBAS: { id: Barba; n: [string, string] }[] = [
  { id: 'sin', n: ['Sin barba', 'Clean'] }, { id: 'bigote', n: ['Bigote', 'Moustache'] }, { id: 'corta', n: ['Corta', 'Short'] },
  { id: 'larga', n: ['Larga', 'Long'] }, { id: 'trenzada', n: ['Trenzada', 'Braided'] },
];

/** `__aspectoViejo`: el aspecto no se aplica (todos salen como su clase), para comparar. */
export const aspectoApagado = () => !!(globalThis as any).__aspectoViejo;

/** El aspecto de la clase (lo que trae su cuerpo): con esto se compara para guardar solo lo distinto. */
export function aspectoClase(cu: Cuerpo): Required<Aspecto> {
  return { genero: cu.genero ?? 'h', piel: cu.piel, pelo: cu.pelo ?? 'cu_pelo_negro', peinado: cu.peinado ?? 'corto', barba: cu.barba ?? 'sin' };
}
/** El aspecto que se ve (el de la clase con lo elegido encima), con sus reglas: ella sin barba. */
export function aspectoVisto(cu: Cuerpo, a?: Aspecto | null): Required<Aspecto> {
  const b = aspectoClase(cu), r = { ...b, ...(a ?? {}) } as Required<Aspecto>;
  if (r.genero === 'm') r.barba = 'sin';
  return r;
}
/** Solo lo que difiere de la clase (o null si nada): es lo que se guarda en el héroe. */
export function aspectoPropio(cu: Cuerpo, a?: Aspecto | null): Aspecto | null {
  if (!a) return null;
  const b = aspectoClase(cu), v = aspectoVisto(cu, a), out: Aspecto = {};
  for (const k of ['genero', 'piel', 'pelo', 'peinado', 'barba'] as const) if (v[k] !== b[k]) (out as any)[k] = v[k];
  return Object.keys(out).length ? out : null;
}
/** El cuerpo de la clase con el aspecto encima (lo que pinta el motor). Sin aspecto, el mismo objeto de la clase. */
export function cuerpoConAspecto(cu: Cuerpo, a?: Aspecto | null): Cuerpo {
  if (!a || aspectoApagado()) return cu;
  const p = aspectoPropio(cu, a); if (!p) return cu;
  const v = aspectoVisto(cu, a), out: Cuerpo = { ...cu, genero: v.genero, piel: v.piel, pelo: v.pelo, peinado: v.peinado };
  if (v.barba === 'sin') delete out.barba; else out.barba = v.barba;
  // (ella con el cuerpo de un berserker: un poco menos ancha, el mismo músculo; él en una clase de ella, un poco más ancho)
  if (v.genero !== (cu.genero ?? 'h')) out.ancho = Math.round((cu.ancho ?? 1) * (v.genero === 'm' ? 0.94 : 1.06) * 100) / 100;
  return out;
}
/** La clave del aspecto para la firma del pintor ('' sin aspecto propio): cambia el héroe pintado, la caché va aparte. */
export function claveAspecto(cu: Cuerpo, a?: Aspecto | null): string {
  if (!a || aspectoApagado()) return '';
  const p = aspectoPropio(cu, a); if (!p) return '';
  return 'a:' + ['genero', 'piel', 'pelo', 'peinado', 'barba'].map((k) => (p as any)[k] ?? '').join(',');
}
/** Un aspecto al azar (el botón de la creación): con su coherencia (ella sin barba, el pelo blanco menos seguido). */
export function aspectoAzar(cu: Cuerpo, r: () => number = Math.random): Aspecto {
  const el = <T,>(xs: T[]) => xs[Math.floor(r() * xs.length) % xs.length];
  const genero: 'h' | 'm' = r() < 0.5 ? 'h' : 'm';
  const pelo = r() < 0.12 ? 'cu_pelo_blanco' : el(PELOS.filter((p) => p.id !== 'cu_pelo_blanco')).id;
  const peinado = el(PEINADOS.filter((p) => genero === 'h' || (p.id !== 'calvo' && p.id !== 'rapado'))).id;
  return { genero, piel: el(PIELES).id, pelo, peinado, barba: genero === 'm' ? 'sin' : el(BARBAS).id };
  void cu;
}
