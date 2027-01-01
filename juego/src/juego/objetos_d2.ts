// Objetos de Diablo 2 (29 nov 2026, Rick: "sumar mecánicas de objetos que Diablo 2 tiene y este juego no", originales en
// nombre y estética): llaves y cofres con llave, el tomo de identificar, las pociones especiales, los trofeos de los jefes,
// el Relicario de Santa Oria (el cubo: funde lo que se le mete) con sus recetas, los favores de los herreros (abrir huecos y
// forjar) y lo que cae de más al morir. Sin interfaz ni mundo: lo usan objetos_d2_mundo.ts y ui/objetos_d2_ui.ts.
//
// Nada de esto toca la generación de las zonas: los cofres con llave se deciden al abrirlos (`cofrePideLlave`). En el héroe
// solo se agregan campos opcionales (`favores`, `relicarioDado`). Cada parte tiene su bandera para volver a lo de antes:
// `__llavesViejas` (los cofres se abren sin llave y no caen llaves), `__pocionesViejas` (sin pociones especiales),
// `__relicarioViejo` (sin relicario ni trofeos), `__favoresViejos` (los premios nuevos no se dan).
import { recetaCirio, RECETA_CIRIO } from './cirio';
import { GEMAS, RUNAS, BASES } from '../datos/objetos_datos';
import { baseDe, crearBase, crearObjeto, crearPocion, botin, nuevoUid, valorPocion, type Objeto, type Caida, type ClasePocion } from './objetos';
import type { Stat } from './tipos_objetos';
import type { DatosHeroe, EnBolsa } from './heroe';
import { R, entero, elegir, clamp } from '../nucleo/azar';

const G = globalThis as any;
export const llavesViejas = () => !!G.__llavesViejas;
export const pocionesViejas = () => !!G.__pocionesViejas;
export const relicarioViejo = () => !!G.__relicarioViejo && !G.__acto3d; // (en la página en 3D la bandera solo vuelve a la arqueta de antes: mundo3d/relicario3d.ts)
export const favoresViejos = () => !!G.__favoresViejos;

// ------------------------------------------------------------------ objetos nuevos
const base0 = (tipo: Objeto['tipo'], base: string, nombre: [string, string], precio: number, w = 1, h = 1, rareza: Objeto['rareza'] = 'normal'): Objeto =>
  ({ uid: nuevoUid(), tipo, base, rareza, nombre, nivel: 1, stats: [], durab: 0, durabMax: 0, huecos: 0, engarces: [], w, h, precio });

/** La llave de hierro: abre un cofre noble o escondido y se gasta. Se apilan de a 12 en la bolsa. */
export const PILA_LLAVES = 12;
export function crearLlave(n = 1): Objeto { const o = base0('llave', 'llave_hierro', ['Llave de hierro', 'Iron Key'], 15); o.cantidad = n; return o; }

/** El tomo de identificar: guarda hasta 20 pergaminos de identificar (cargas). */
export const TOPE_TOMO = 20;
export function crearTomo(cargas = 6): Objeto { const o = base0('pergamino', 'tomo_identificar', ['Tomo de identificar', 'Tome of Identify'], 200, 1, 2); o.cargas = cargas; return o; }
export const esTomo = (o: Objeto) => o.base === 'tomo_identificar';
export const esPergaminoId = (o: Objeto) => o.base === 'pergamino_identificar';

/** El Relicario de Santa Oria: el cubo. */
export const RELICARIO_W = 3, RELICARIO_H = 4;
export function crearRelicario(): Objeto {
  const o = base0('relicario', 'relicario_oria', ['Relicario de Santa Oria', 'Reliquary of Santa Oria'], 1, 2, 2, 'unico');
  o.lore = ['La cajita de plata donde los primeros hermanos guardaron las tenazas con que partieron la brasa. Sigue tibia. Lo que se le mete adentro, sale fundido.', 'The little silver box where the first brothers kept the tongs they broke the ember with. It is still warm. Whatever is put inside comes out melted.'];
  o.contenido = [];
  return o;
}
export const esRelicario = (o?: Objeto | null) => !!o && o.tipo === 'relicario';

/** Los trofeos de tres guardianes: lo que queda de ellos. Juntos en el relicario abren la herida que lleva al Sueño de Vesperio. */
export const TROFEOS: Record<string, { jefe: string; nombre: [string, string]; lore: [string, string] }> = {
  trofeo_ceniza_pozo: { jefe: 'abadesa', nombre: ['Ceniza del Pozo', 'Ash of the Well'],
    lore: ['Lo que dejó Ilvara cuando la brasa la soltó. Todavía huele a incienso.', 'What Ilvara left when the ember let her go. It still smells of incense.'] },
  trofeo_sombra_rey: { jefe: 'rey_sin_sombra', nombre: ['Sombra seca del Rey', 'The King\'s Dried Shadow'],
    lore: ['Mil años esperándola, y cuando volvió no le cabía. Pesa como una mano dormida.', 'A thousand years waiting for it, and when it came back it no longer fit him. It weighs like a sleeping hand.'] },
  trofeo_diente_madre: { jefe: 'madre_cienaga', nombre: ['Diente de la Madre', 'Tooth of the Mother'],
    lore: ['Un diente de leche del tamaño de un puño. Late si lo acercas a la oreja.', 'A milk tooth the size of a fist. It beats if you hold it to your ear.'] },
};
export function crearTrofeo(id: string): Objeto | null {
  const t = TROFEOS[id]; if (!t) return null;
  const o = base0('trofeo', id, t.nombre, 500, 1, 1, 'unico'); o.lore = t.lore; return o;
}

// ------------------------------------------------------------------ pociones especiales
export const ESPECIALES: ClasePocion[] = ['antidoto', 'deshielo', 'aguante', 'fuego', 'veneno'];
export const esEspecial = (o: Objeto) => o.tipo === 'pocion' && ESPECIALES.includes(o.pocion as ClasePocion);
export const esLanzable = (o: Objeto) => o.tipo === 'pocion' && (o.pocion === 'fuego' || o.pocion === 'veneno');
/** El daño de un frasco que se tira: el valor de la tabla escalado al nivel del héroe (el de tamaño chico no queda inútil). */
export function danoFrasco(o: Objeto, nivel: number): [number, number] {
  const v = valorPocion(o), k = 1 + Math.max(0, nivel - [1, 22, 44][o.tam ?? 0]) * 0.035;
  return [Math.round(v * 0.75 * k), Math.round(v * 1.25 * k)];
}

// ------------------------------------------------------------------ llaves y cofres
/** Los mejores cofres piden llave: el noble y los escondidos (lejos del camino y en los nichos). Se decide al abrir. */
export const cofrePideLlave = (o: { id: string; dato?: any }) => !llavesViejas() && (o.id === 'cofre_noble' || !!o.dato?.escondido);
/** Gasta una llave de la bolsa. false si no hay. */
export function gastarLlave(d: DatosHeroe): boolean {
  const e = d.bolsa.find((x) => x.o.tipo === 'llave'); if (!e) return false;
  if ((e.o.cantidad ?? 1) > 1) e.o.cantidad = (e.o.cantidad ?? 1) - 1; else d.bolsa.splice(d.bolsa.indexOf(e), 1);
  return true;
}
export const llavesDe = (d: DatosHeroe) => d.bolsa.filter((e) => e.o.tipo === 'llave').reduce((s, e) => s + (e.o.cantidad ?? 1), 0);

// ------------------------------------------------------------------ lo que cae de más
/**
 * Lo que suelta un monstruo además de su botín: una llave de vez en cuando, el trofeo del guardián y, en el Sueño de
 * Vesperio, una tirada más de botín (es un sitio para saquear). Tira azar solo lo que suma.
 */
export function extrasMuerte(m: { id: string; jefe: boolean; calidad: number; nivel: number }, zona: string, hallazgo: number, oroExtra: number, clase: string): Caida[] {
  const out: Caida[] = [];
  if (!llavesViejas() && R() < (m.jefe ? 0.35 : [0.012, 0.05, 0.12, 0.2][m.calidad] ?? 0.012)) out.push({ obj: crearLlave(m.jefe ? 2 : 1) });
  if (!relicarioViejo() && m.jefe) for (const [id, t] of Object.entries(TROFEOS)) if (t.jefe === m.id) { const o = crearTrofeo(id); if (o) out.push({ obj: o }); }
  if (zona === ZONA_SUENO && R() < 0.4) out.push(...botin(m.nivel, Math.max(1, m.calidad), hallazgo + 100, oroExtra, clase));
  return out;
}
export const ZONA_SUENO = 'zs_sueno';

// ------------------------------------------------------------------ tienda
/** Lo que la curandera vende de más: pergaminos y tomo de identificar, llaves y las pociones especiales de su nivel. */
export function stockCurandera(nivel: number): Objeto[] {
  const out: Objeto[] = [];
  if (!G.__sinIdViejo) { for (let i = 0; i < 4; i++) out.push(crearPergaminoId()); out.push(crearTomo(0)); }
  if (!llavesViejas()) out.push(crearLlave(1), crearLlave(1), crearLlave(1));
  if (!pocionesViejas()) { const t = clamp(Math.floor(nivel / 22), 0, 2); for (const p of ESPECIALES) { out.push(crearPocion(p, t)); out.push(crearPocion(p, t)); } }
  return out;
}
function crearPergaminoId(): Objeto { return { uid: nuevoUid(), tipo: 'pergamino', base: 'pergamino_identificar', rareza: 'normal', nombre: ['Pergamino de identificar', 'Scroll of Identify'], nivel: 1, stats: [], durab: 0, durabMax: 0, huecos: 0, engarces: [], w: 1, h: 1, precio: 60 }; }
/** Lo que repone la tienda cuando se compra algo que no es equipo (una copia nueva de lo mismo). */
export function reponer(o: Objeto): Objeto | null {
  if (o.tipo === 'pocion') return crearPocion(o.pocion!, o.tam!);
  if (o.tipo === 'llave') return crearLlave(1);
  if (esTomo(o)) return crearTomo(0);
  if (esPergaminoId(o)) return crearPergaminoId();
  if (o.base === 'pergamino_portal') return null;
  return null;
}

// ------------------------------------------------------------------ el relicario: recetas
export interface Receta { id: string; nombre: [string, string]; que: [string, string] }
/** La lista que se lee en el panel (en el orden en que se prueban). */
export const RECETAS: Receta[] = [
  { id: 'sueno', nombre: ['La herida roja', 'The red wound'], que: ['Ceniza del Pozo, Sombra seca del Rey, Diente de la Madre y un pergamino de regreso (en el Refugio)', 'Ash of the Well, the King\'s Dried Shadow, Tooth of the Mother and a scroll of return (at the Refuge)'] },
  { id: 'gemas', nombre: ['Pulir', 'Polish'], que: ['3 gemas iguales: la de calidad siguiente', '3 identical gems: the next quality'] },
  { id: 'runas', nombre: ['Subir la runa', 'Raise the rune'], que: ['3 runas iguales: la que sigue', '3 identical runes: the next one'] },
  { id: 'rehacer', nombre: ['Rehacer', 'Remake'], que: ['Un objeto raro y 6 gemas cualesquiera: otro raro de la misma base y nivel', 'A rare item and any 6 gems: another rare of the same base and level'] },
  { id: 'huecos', nombre: ['Abrir huecos', 'Open sockets'], que: ['Un arma o armadura común sin huecos y 3 calaveras', 'A plain weapon or armor without sockets and 3 skulls'] },
  { id: 'rejuv', nombre: ['Destilar', 'Distill'], que: ['3 pociones de vida: una de rejuvenecer', '3 healing potions: a rejuvenation potion'] },
  { id: 'magicos', nombre: ['Fundir lo mágico', 'Melt the magic'], que: ['2 objetos mágicos: uno mágico nuevo', '2 magic items: a new magic item'] },
  { id: 'forja_sangria', nombre: ['Sangría del Penitente', 'Penitent\'s Bloodletter'], que: ['Un arma común o mágica, un rubí y la runa Dra', 'A plain or magic weapon, a ruby and the Dra rune'] },
  { id: 'forja_vela', nombre: ['Vela de Santa Oria', 'Candle of Santa Oria'], que: ['Un casco común o mágico, un zafiro y la runa Esk', 'A plain or magic helm, a sapphire and the Esk rune'] },
  { id: 'forja_cilicio', nombre: ['Cilicio de los Cenicientos', 'Hairshirt of the Ashen'], que: ['Una armadura común o mágica, una esmeralda y la runa Quel', 'A plain or magic body armor, an emerald and the Quel rune'] },
  { id: 'forja_claustro', nombre: ['Muro del Claustro', 'Cloister Wall'], que: ['Un escudo común o mágico, una amatista y la runa Hirn', 'A plain or magic shield, an amethyst and the Hirn rune'] },
  { id: RECETA_CIRIO.id, nombre: RECETA_CIRIO.nombre, que: RECETA_CIRIO.que },
];

/** Las recetas de artesanía: ranura, gema, runa y lo que dan (rangos a nivel 1 y a nivel 60, se interpola por el nivel). */
interface Forja { ranura: string; gema: string; runa: string; stats: [Stat, number, number][] }
export const FORJAS: Record<string, Forja> = {
  forja_sangria: { ranura: 'arma', gema: 'rubi', runa: 'dra', stats: [['robo_vida', 4, 9], ['dano_pct', 35, 120], ['herida_abierta', 12, 30], ['vida', 10, 45], ['dano_sangre', 3, 30]] },
  forja_vela: { ranura: 'cabeza', gema: 'zafiro', runa: 'esk', stats: [['mana', 15, 70], ['res_frio', 15, 35], ['radio_luz', 2, 3], ['regen_mana', 15, 40], ['vida', 10, 40]] },
  forja_cilicio: { ranura: 'torso', gema: 'esmeralda', runa: 'quel', stats: [['vida', 25, 90], ['res_veneno', 20, 40], ['reduc_dano', 4, 9], ['espinas', 6, 40], ['def_pct', 20, 80]] },
  forja_claustro: { ranura: 'izq', gema: 'amatista', runa: 'hirn', stats: [['bloqueo', 8, 16], ['def_pct', 40, 110], ['res_todo', 6, 15], ['vel_recuperar', 10, 25], ['fue', 4, 15]] },
};

const tipoGema = (id: string) => id.split('_')[0];
const gemaDe = (o: Objeto) => (o.tipo === 'gema' ? GEMAS.find((g) => g.id === o.base) : undefined);
const RUNAS_ORDEN = [...RUNAS].sort((a, b) => a.orden - b.orden);
function crearGemaId(id: string): Objeto | null {
  const g = GEMAS.find((x) => x.id === id); if (!g) return null;
  return { uid: nuevoUid(), tipo: 'gema', base: g.id, rareza: 'normal', nombre: g.nombre, nivel: g.nivel, stats: [], durab: 0, durabMax: 0, huecos: 0, engarces: [], w: 1, h: 1, precio: 50 + g.calidad * 120 };
}
function crearRunaId(id: string): Objeto | null {
  const r = RUNAS.find((x) => x.id === id); if (!r) return null;
  return { uid: nuevoUid(), tipo: 'runa', base: r.id, rareza: 'normal', nombre: [`Runa ${r.nombre[0]}`, `${r.nombre[1]} Rune`], nivel: r.nivel, stats: [], durab: 0, durabMax: 0, huecos: 0, engarces: [], w: 1, h: 1, precio: 100 + r.orden * 80 };
}
/** Arma un objeto forjado: la base del objeto que se metió, al nivel del héroe si es más alto, con las propiedades de su receta. */
export function forjar(idF: string, o: Objeto, gema: Objeto, nivelHeroe: number): Objeto | null {
  const f = FORJAS[idF], b = baseDe(o), rc = RECETAS.find((x) => x.id === idF); if (!f || !b || !rc) return null;
  const nivel = clamp(Math.max(o.nivel, nivelHeroe), 1, 99), q = gemaDe(gema)?.calidad ?? 2;
  const n = crearBase(b, nivel);
  n.rareza = 'raro'; n.forja = idF;
  n.nombre = [`${rc.nombre[0]} (${b.nombre[0]})`, `${rc.nombre[1]} (${b.nombre[1]})`];
  const t = clamp((nivel - 1) / 59, 0, 1), kq = 0.85 + q * 0.075;
  for (const [st, a, z] of f.stats) {
    const centro = a + (z - a) * t, v = Math.max(1, Math.round(centro * kq * (0.9 + R() * 0.2)));
    n.stats.push([st, st === 'radio_luz' ? Math.round(a + (z - a) * t) : v]);
  }
  n.lore = ['Fundido en el Relicario de Santa Oria. El metal todavía guarda el calor de la brasa que partieron.', 'Melted in the Reliquary of Santa Oria. The metal still holds the heat of the ember they broke.'];
  n.precio = Math.round(b.precio * 6 + nivel * 14);
  // los porcentajes de daño y defensa se aplican a los números de la base (como en los raros)
  const dp = n.stats.filter((s) => s[0] === 'dano_pct').reduce((s, x) => s + x[1], 0), ap = n.stats.filter((s) => s[0] === 'def_pct').reduce((s, x) => s + x[1], 0);
  if (b.dano) n.dano = [Math.round(b.dano[0] * (1 + dp / 100)), Math.round(b.dano[1] * (1 + dp / 100))];
  if (n.def) n.def = Math.round(n.def * (1 + ap / 100));
  return n;
}

export interface Fundido {
  ok: boolean; receta?: string;
  /** Lo que queda en el relicario después (lo que salió). */
  sale?: Objeto[];
  /** La receta del nivel secreto: abrir la herida roja. */
  herida?: boolean;
  /** Por qué no se pudo. */
  msg?: [string, string];
}
/**
 * Prueba las recetas con lo que hay adentro. Las pilas cuentan por su cantidad (tres pociones de vida en una sola casilla
 * valen). Solo se funde si lo de adentro es exactamente lo que pide una receta: nada se gasta de más.
 */
export function transmutar(dentro: Objeto[], ctx: { nivel: number; pueblo: boolean; refugio: boolean }): Fundido {
  const cant = (o: Objeto) => Math.max(1, o.cantidad ?? 1);
  const total = dentro.reduce((s, o) => s + cant(o), 0);
  const gemas = dentro.filter((o) => o.tipo === 'gema'), runas = dentro.filter((o) => o.tipo === 'runa');
  const equipo = dentro.filter((o) => o.tipo === 'equipo'), pociones = dentro.filter((o) => o.tipo === 'pocion');
  const nada: Fundido = { ok: false, msg: ['El relicario se entibia y no pasa nada. Lo de adentro no dice ninguna receta.', 'The reliquary warms and nothing happens. What is inside spells no recipe.'] };
  if (!dentro.length) return { ok: false, msg: ['El relicario está vacío.', 'The reliquary is empty.'] };
  { const c = recetaCirio(dentro, GEMAS, RUNAS, nuevoUid); if (c) return c as Fundido; } // (el Cirio del Primer Abad: reinicia los puntos, juego/reinicio.ts)
  // la herida roja: los tres trofeos y un pergamino de regreso
  const trofeos = dentro.filter((o) => o.tipo === 'trofeo');
  if (trofeos.length) {
    const ids = new Set(trofeos.map((o) => o.base));
    const portal = dentro.filter((o) => o.base === 'pergamino_portal');
    if (ids.size === 3 && trofeos.length === 3 && portal.length === 1 && cant(portal[0]) === 1 && dentro.length === 4) {
      if (!ctx.refugio) return { ok: false, msg: ['El relicario quiere volver a Santa Oria: la herida solo se abre en el Refugio de los Cenicientos.', 'The reliquary wants to go home to Santa Oria: the wound only opens at the Ashen Refuge.'] };
      return { ok: true, receta: 'sueno', sale: [], herida: true };
    }
    return { ok: false, msg: ['Los trofeos se mueven solos, como si buscaran a los otros. Faltan cosas.', 'The trophies stir by themselves, as if seeking the others. Something is missing.'] };
  }
  // 3 gemas iguales
  if (gemas.length === 3 && total === 3 && gemas.every((g) => g.base === gemas[0].base)) {
    const g = gemaDe(gemas[0]); if (!g) return nada;
    if (g.calidad >= 4) return { ok: false, msg: ['Esas gemas ya son perfectas: no hay nada más que pulir.', 'Those gems are already perfect: there is nothing left to polish.'] };
    const sig = GEMAS.find((x) => tipoGema(x.id) === tipoGema(g.id) && x.calidad === g.calidad + 1); const o = sig && crearGemaId(sig.id);
    return o ? { ok: true, receta: 'gemas', sale: [o] } : nada;
  }
  // 3 runas iguales
  if (runas.length === 3 && total === 3 && runas.every((r) => r.base === runas[0].base)) {
    const i = RUNAS_ORDEN.findIndex((r) => r.id === runas[0].base);
    if (i < 0) return nada;
    if (i >= RUNAS_ORDEN.length - 1) return { ok: false, msg: ['Xal es la última runa: no hay otra después.', 'Xal is the last rune: there is none after it.'] };
    const o = crearRunaId(RUNAS_ORDEN[i + 1].id);
    return o ? { ok: true, receta: 'runas', sale: [o] } : nada;
  }
  // raro + 6 gemas
  if (equipo.length === 1 && gemas.length === 6 && total === 7 && equipo[0].rareza === 'raro' && !equipo[0].forja) {
    const v = equipo[0], b = baseDe(v); if (!b) return nada;
    const o = crearObjeto(v.nivel, 'raro', (x) => x.id === b.id);
    if (o.rareza !== 'raro') { o.rareza = 'raro'; }
    return { ok: true, receta: 'rehacer', sale: [o] };
  }
  // común sin huecos + 3 calaveras
  if (equipo.length === 1 && gemas.length === 3 && total === 4 && gemas.every((g) => tipoGema(g.base) === 'calavera')) {
    const v = equipo[0], b = baseDe(v);
    if (!b || v.rareza !== 'normal') return { ok: false, msg: ['Solo un objeto común (blanco) se deja abrir.', 'Only a plain (white) item lets itself be opened.'] };
    if (!b.huecosMax) return { ok: false, msg: ['Ese objeto no tiene dónde abrirse.', 'That item has nowhere to open.'] };
    if (v.huecos > 0) return { ok: false, msg: ['Ese objeto ya tiene huecos.', 'That item already has sockets.'] };
    v.huecos = entero(1, b.huecosMax);
    return { ok: true, receta: 'huecos', sale: [v] };
  }
  // 3 pociones de vida
  if (pociones.length && pociones.length === dentro.length && pociones.every((p) => p.pocion === 'vida') && total === 3) {
    const plena = pociones.every((p) => (p.tam ?? 0) >= 3);
    return { ok: true, receta: 'rejuv', sale: [crearPocion('rejuv', plena ? 1 : 0)] };
  }
  // 2 mágicos
  if (equipo.length === 2 && total === 2 && equipo.every((o) => o.rareza === 'magico')) {
    const nivel = Math.max(equipo[0].nivel, equipo[1].nivel), b = baseDe(elegir(equipo));
    const o = crearObjeto(nivel, 'magico', b ? (x) => x.id === b.id : undefined);
    if (o.rareza !== 'magico') o.rareza = 'magico';
    return { ok: true, receta: 'magicos', sale: [o] };
  }
  // artesanía: base común o mágica + gema + runa
  if (equipo.length === 1 && gemas.length === 1 && runas.length === 1 && total === 3) {
    const v = equipo[0], b = baseDe(v); if (!b) return nada;
    for (const [id, f] of Object.entries(FORJAS)) {
      if (tipoGema(gemas[0].base) !== f.gema || runas[0].base !== f.runa) continue;
      const ranuraOk = f.ranura === 'izq' ? b.ranura === 'izq' && b.familia !== 'orbe' && b.familia !== 'libro' : b.ranura === f.ranura;
      if (!ranuraOk) return { ok: false, msg: ['La gema y la runa son de una receta, pero no para esa pieza.', 'The gem and the rune belong to a recipe, but not for that piece.'] };
      if (v.rareza !== 'normal' && v.rareza !== 'magico') return { ok: false, msg: ['Solo lo común o lo mágico se deja forjar.', 'Only plain or magic items let themselves be forged.'] };
      const o = forjar(id, v, gemas[0], ctx.nivel);
      return o ? { ok: true, receta: id, sale: [o] } : nada;
    }
  }
  return nada;
}

// ------------------------------------------------------------------ favores (los premios nuevos de misión)
export type Favor = 'huecos' | 'forjar';
export interface FavorPendiente { tipo: Favor; npc: string }
export const favoresDe = (d: DatosHeroe): FavorPendiente[] => ((d as any).favores ??= []) as FavorPendiente[];
/** Qué objetos sirven para un favor: huecos, lo común sin huecos que los admite; forjar, lo común (blanco) de equipo. */
export function sirveFavor(tipo: Favor, o: Objeto): boolean {
  if (o.tipo !== 'equipo') return false;
  const b = baseDe(o); if (!b || b.ranura === 'talisman') return false;
  if (tipo === 'huecos') return (o.rareza === 'normal' || o.rareza === 'gris' || o.rareza === 'magico') && !o.huecos && !!b.huecosMax;
  return o.rareza === 'normal';
}
/** Hace el favor sobre el objeto: abre los huecos que admite la base (Diablo 2: el herrero abre los más posibles) o lo vuelve raro. */
export function hacerFavor(tipo: Favor, o: Objeto): Objeto | null {
  const b = baseDe(o); if (!b || !sirveFavor(tipo, o)) return null;
  if (tipo === 'huecos') { o.huecos = Math.max(1, Math.min(b.huecosMax ?? 1, o.rareza === 'magico' ? 2 : b.huecosMax ?? 1)); return o; }
  // forjar: el mismo objeto rehecho como raro de su base y su nivel (al nivel del héroe si es más bajo, lo pone el que llama)
  const n = crearObjeto(o.nivel, 'raro', (x) => x.id === b.id);
  if (n.rareza !== 'raro') n.rareza = 'raro';
  n.durab = Math.min(n.durabMax, o.durab || n.durabMax);
  return n;
}

// ------------------------------------------------------------------ identificar
/** Busca en la bolsa con qué identificar (primero el tomo con cargas, después un pergamino). */
export function fuenteIdentificar(d: DatosHeroe): EnBolsa | null {
  return d.bolsa.find((e) => esTomo(e.o) && (e.o.cargas ?? 0) > 0) ?? d.bolsa.find((e) => esPergaminoId(e.o)) ?? null;
}
/** Gasta una carga del tomo o el pergamino. */
export function gastarIdentificar(d: DatosHeroe, e: EnBolsa): boolean {
  if (esTomo(e.o)) { if ((e.o.cargas ?? 0) <= 0) return false; e.o.cargas = (e.o.cargas ?? 0) - 1; return true; }
  if (esPergaminoId(e.o)) { const i = d.bolsa.indexOf(e); if (i < 0) return false; if ((e.o.cantidad ?? 1) > 1) e.o.cantidad = (e.o.cantidad ?? 1) - 1; else d.bolsa.splice(i, 1); return true; }
  return false;
}
/** Un pergamino que se suelta sobre el tomo entra como carga. */
export function cargarTomo(tomo: Objeto, p: Objeto): boolean {
  if (!esTomo(tomo) || !esPergaminoId(p) || (tomo.cargas ?? 0) >= TOPE_TOMO) return false;
  tomo.cargas = (tomo.cargas ?? 0) + 1; return true;
}
/** El sabio de cada acto, que identifica gratis (como Deckard Cain). */
export const SABIO: Record<number, string> = { 1: 'odran', 2: 'cartografo', 3: 'ixel', 4: 'hakon', 5: 'odran', 6: 'sor_salitre', 7: 'mira' };

/** Para las pruebas: toda base con huecos (sin el arsenal). */
export const basesConHuecos = () => BASES.filter((b) => b.huecosMax && !(b as any).arsenal && !(b as any).soloUnico);
