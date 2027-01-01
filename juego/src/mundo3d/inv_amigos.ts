// Las páginas de Thor y del Ceniciento en el inventario (1 ene 2027): qué lleva cada uno, qué le sirve, sus números y cómo está vivo al lado de su hueco. La mesa es la misma (inventario3d.ts): cambian la pared y quién la mira.
// Thor es `thor_vivo.ts`, el mismo del mundo (parpadea, busca con los ojos, mueve las orejas y la cola, jadea, se duerme al calor de los cirios), con un cuerpo que no pisa ninguna tierra.
import type { Objeto } from '../juego/objetos';
import type { Juego } from '../juego/mundo';
import { aspectoThor, thorDe } from '../juego/mundo';
import { baseDe } from '../juego/objetos';
import { OFICIOS, mercDe, sinMerc, sirveMerc } from '../juego/merc';
import { reqNivel } from '../juego/heroe';
import { IDI, T as TX } from '../ui/comun';
import { logicaInv as Lg } from '../ui/juego_ui';
import { fichaDe } from './fichas';
import type { Quien } from './inv_plano';
import type { Retrato3D } from './retrato3d';
import { vidaThor } from './thor_vivo';
import type { Gestos } from './inv_gestos';

export type Nadie = null;
export const hayMerc = (j: Juego) => !!j.heroe.d.merc && !sinMerc();
/** El cuerpo de cada uno. */
export const cuerpoDe = (j: Juego, q: Quien): string => (q === 'thor' ? 'thor' : `merc_${{ tirador: 'ballesta', lancero: 'lanza', vela: 'vela' }[j.heroe.d.merc!.tipo]}`);
/** Sus casillas, con lo que tienen puesto. */
export function lleva(j: Juego, q: Quien): Record<string, Objeto | undefined> { const d = j.heroe.d as any; if (q === 'thor') { const t = d.thor ?? {}; return { collar: t.collar, barda: t.bardaObj }; } const e = d.merc?.equipo ?? {}; return { m_arma: e.arma, m_cabeza: e.cabeza, m_torso: e.torso }; }
/** ¿Es de esa casilla? (sin mirar si puede con ella) */
export function vaEn(j: Juego, cas: string, o: Objeto): boolean { if (cas === 'collar' || cas === 'barda') return o.tipo === 'thor' && o.base === 'thor_' + cas; if (o.tipo !== 'equipo') return false; const b = baseDe(o) as any, mg = j.heroe.d.merc; if (!b || !mg) return false; if (cas === 'm_arma') return b.ranura === 'arma' && OFICIOS[mg.tipo].armas.includes(b.arma ?? b.familia); return 'm_' + b.ranura === cas; }
/** Por qué no se lo puedes poner, o null si sí. */
export function porqueNo(j: Juego, cas: string, o: Objeto): string | null {
  const d = j.heroe.d; if (cas === 'collar' || cas === 'barda') return vaEn(j, cas, o) ? null : o.tipo === 'thor' ? TX('Ahí no va', 'It does not go there') : TX('Eso no es de Thor', 'That is not for Thor'); const mg = d.merc!; if (sirveMerc(mg, cas.slice(2) as 'arma' | 'cabeza' | 'torso', o, d.nivel)) return null; if (!vaEn(j, cas, o)) { const b = baseDe(o) as any; return b?.ranura === 'arma' && cas === 'm_arma' ? TX('Esa no es su arma', 'That is not their weapon') : TX('Ahí no va', 'It does not go there'); } const b = baseDe(o) as any; if (b?.clase) return TX('Es de otra clase', 'It belongs to another class'); return TX(`Pide nivel ${Math.max(b?.req?.nivel ?? 1, reqNivel(o))}`, `Needs level ${Math.max(b?.req?.nivel ?? 1, reqNivel(o))}`);
}
/** Le pone lo que se le da (o le quita lo que lleva, con null) y devuelve lo que tenía. */
export function cambia(j: Juego, cas: string, o: Objeto | null): Objeto | null { const d = j.heroe.d as any; if (cas === 'collar' || cas === 'barda') { if (o) return Lg.ponerThor(j, cas, o) ?? null; const t = (d.thor ??= {}), v = (cas === 'collar' ? t.collar : t.bardaObj) ?? null; if (cas === 'collar') t.collar = undefined; else { t.bardaObj = undefined; t.barda = 0; } return v; } const e = d.merc.equipo, k = cas.slice(2), v = e[k] ?? null; if (o) e[k] = o; else delete e[k]; return v; }
/** Dónde le va, si le sirve (arrastrarlo hasta él, o el botón de la ficha). */
export const casillaDe = (j: Juego, q: Quien, o: Objeto): string | null => Object.keys(lleva(j, q)).find((c) => vaEn(j, c, o)) ?? null;
/** Sus números, en dos renglones: [qué, cuánto]. */
export function numerosDe(j: Juego, q: Quien): [string, string][][] {
  const d = j.heroe.d, ni: [string, string] = [TX('Nivel', 'Level'), String(d.nivel)]; if (q === 'thor') { const m = thorDe(j), th = (d as any).thor ?? {}; return [[['Thor', ''], ni], m ? [[TX('Vida', 'Life'), `${Math.round(m.vida)}/${m.vidaMax}`], [TX('Daño', 'Damage'), `${Math.round(m.dano[0])}-${Math.round(m.dano[1])}`]] : [[TX('Vuelve en', 'Back in'), `${Math.ceil(th.descanso ?? 0)} s`]]]; }
  const mg = d.merc!, m = mercDe(j), nom = mg.nombre[IDI].split(',')[0]; return [[[nom, ''], ni], m && !mg.muerto ? [[TX('Vida', 'Life'), `${Math.round(m.vida)}/${m.vidaMax}`], [TX('Daño', 'Damage'), `${Math.round(m.dano[0])}-${Math.round(m.dano[1])}`], [TX('Defensa', 'Defense'), String((mg.equipo.cabeza?.def ?? 0) + (mg.equipo.torso?.def ?? 0))]] : [[TX('Cayó. Hald lo levanta', 'Fallen. Hald can raise them'), '']]];
}
/** Cómo se viste el cuerpo: la barda de Thor es la que lleva puesta; el Ceniciento, el suyo. */
export function viste(R: Retrato3D, j: Juego, q: Quien): string { let g = 0xffffffff; if (q === 'thor') { const V = fichaDe('thor').variantes as { grupos: number[] }[]; g = 1; for (const k of V[Math.max(0, Math.min(V.length - 1, aspectoThor(j.heroe.d)))].grupos) g |= 1 << k; } else if (j.heroe.d.merc?.tipo === 'vela') g = j.heroe.d.merc.muerto ? 1 : 3; const k = `${q}|${g >>> 0}|${j.heroe.d.merc?.muerto ? 1 : 0}`; if ((R as any).__k === k) return k; (R as any).__k = k; R.viste({ grupos: g >>> 0, grupos2: 0xffffffff, tintes: new Float32Array(128), arma: null } as any); return k; }

/** Thor echado o parado al lado de su hueco. Decide él: se para cuando traes algo suyo, lo huele, se contenta cuando se lo pones; si nadie lo molesta se echa, y al rato se duerme. */
export class Perro {
  private a: any; private j: any; private n = ''; private t = 0; private tope = 7; private echado = false; private oler = 0; /** hacia dónde está lo que llevas, en celdas suyas */ foco: [number, number] | null = null; cayo = false;
  constructor(private R: Retrato3D) { const c = R.c; this.a = { id: 'thor', c, x: 0, z: 0, giro: R.giro, e: { acc: 'quieto', clip3: null, mez3: undefined, pose3: null }, actua: null, calor: true }; this.j = { heroe: { x: 2, y: 2, d: {}, vida: 1, vidaMax: 1, muerto: false }, monstruos: [] }; R.manda = (dt) => this.paso(dt); this.pon('quieto', 0); }
  private pon(n: string, mez = 0.25) { if (this.n === n || !this.R.c.md.clips.has(n)) return; this.n = n; this.t = 0; this.R.c.pon(n, mez); }
  /** Le pusiste algo. */
  contento() { this.levanta(); this.tope = 2.2; this.pon('contento', 0.15); }
  /** Traes algo suyo en la mano (o no). */
  trae(si: boolean) { if (si && this.echado) this.levanta(); this.oler = si ? 1 : 0; }
  private levanta() { if (this.echado) { this.echado = false; this.a.e.clip3 = null; this.pon('levantarse', 0.15); } }
  private paso(dt: number) {
    const R = this.R, c = R.c, e = this.a.e; this.a.giro = R.giro; this.t += dt; /* (el que mira está adelante, a unos pasos; lo que llevas, donde lo llevas) */ const az = Math.PI / 4, f = this.foco; const gx = f ? f[0] : 0, dd = f ? 2.4 : 3.4; this.j.heroe.x = Math.sin(az) * dd + Math.cos(az) * gx; this.j.heroe.y = Math.cos(az) * dd - Math.sin(az) * gx;
    vidaThor(this.a, this.j, dt); if (this.cayo) { if (this.n !== 'dormido') this.pon('dormido', 0.6); return; }
    /* lo que pide su vida (se duerme, muerde el viento) manda mientras dure */ if (e.clip3 && e.clip3 !== this.n) { this.n = e.clip3; this.t = 0; c.pon(e.clip3, e.mez3 ?? 0.2); return; } if (e.clip3) return; if (/^(dormido|morder_aire)$/.test(this.n) && !e.clip3) { this.pon(this.echado ? 'echado' : 'quieto', 0.4); return; }
    if (this.n === 'levantarse' || this.n === 'echarse' || this.n === 'quieto_2' || this.n === 'alerta') { if (c.acabo) { if (this.n === 'echarse') this.pon('echado', 0.25); else this.pon('quieto', 0.25); this.tope = this.echado ? 1e9 : 9 + Math.random() * 7; } return; }
    if (this.n === 'contento') { if (this.t > this.tope) { this.pon(Math.random() < 0.5 ? 'quieto_2' : 'quieto', 0.25); this.tope = 9; } return; }
    if (this.oler && !this.echado) { if (this.n !== 'olfatear') this.pon('olfatear', 0.3); return; } if (this.n === 'olfatear') { this.pon('quieto', 0.3); return; }
    if (this.n === 'quieto' && this.t > this.tope) { this.echado = true; this.pon('echarse', 0.25); }
  }
  get que() { return this.n; }
}
/** El Ceniciento: el mismo que respira en el mundo, con sus gestos. Si cayó, está en el piso. */
export function pasoMerc(R: Retrato3D, caido: boolean) { const c = R.c; if (!caido) { if ((R as any).__caido) { (R as any).__caido = false; R.manda = null; c.pon('quieto', 0.4); } return; } if ((R as any).__caido) return; (R as any).__caido = true; R.manda = () => { /* quieto donde cayó */ }; c.pon('morir_1', 0); c.fija(1); }
/** Qué gesto le toca por lo que se le puso. */
export const gestoMerc = (G2: Gestos, cas: string) => G2.hace(cas === 'm_cabeza' ? 'yelmo' : cas === 'm_torso' ? 'resopla' : 'peso');
