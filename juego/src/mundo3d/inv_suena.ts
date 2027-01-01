// A qué suena cada cosa en el inventario: a lo que es (cuero, tela, hierro, malla, vidrio con líquido, pergamino, moneda, hueso, piedra, joya, madera), al tomarla, al soltarla y al calzársela, tres versiones de cada una. Los hace
// `juego/hornear/sonido/inv3d.py`, medidos contra la pelea. Mientras la mesa está abierta manda ella: la lógica de siempre (`logicaInv`) sigue pidiendo sus sonidos parejos («equipar», «objeto_cae», «click», «negado») y se los calla
// (`__invCalla`, un gancho de una línea en audio/sonido.ts). `__invSonidoViejo` vuelve a los de antes.
import { sumaGrupo, precalentar, enBanco } from '../audio/banco';
import { RAIZ } from './escena3d';
import { suena } from './losa3d';
import { baseDe, type Objeto } from '../juego/objetos';
import { W } from '../nucleo/lienzo';
import BANCO from './inv_banco.json';

const G = globalThis as any;
export type Materia = 'cuero' | 'tela' | 'hierro' | 'malla' | 'vidrio' | 'pergamino' | 'moneda' | 'hueso' | 'piedra' | 'joya' | 'madera';
const MATERIAS: Materia[] = ['cuero', 'tela', 'hierro', 'malla', 'vidrio', 'pergamino', 'moneda', 'hueso', 'piedra', 'joya', 'madera'];
/** Lo que dice el nombre de la pieza; si no dice nada, lo que suele ser en ese lugar del cuerpo. */
const DICE: [RegExp, Materia][] = [[/malla|anillas|loriga|escama|_red$|cadenas/, 'malla'], [/hueso|osario|craneos|calavera|colmillo|raya/, 'hueso'], [/cuero|montar|tahali|piel|wyrm|cazador|gambeson_cu/, 'cuero'], [/lana|tunica|habito|gambeson|camisa|faja|turbante|vendas|capucha|sandalias|tela/, 'tela'], [/marmol|estatua|obsidiana|coral|sal$|perla/, 'piedra'], [/corona|diadema|aro_/, 'joya']];
const DE_ARMA: Record<string, Materia> = { arco: 'madera', arco_corto: 'madera', arco_largo: 'madera', ballesta: 'madera', baculo: 'madera', gran_baculo: 'madera', varita: 'madera', orbe_mano: 'vidrio', garras: 'cuero' };
export function materiaDe(o: Objeto): Materia {
  if (o.tipo === 'pocion') return 'vidrio'; if (o.tipo === 'pergamino') return 'pergamino'; if (o.tipo === 'gema') return 'joya'; if (o.tipo === 'runa') return 'piedra'; if (o.tipo === 'llave') return 'hierro'; if (o.tipo === 'thor') return o.base === 'thor_collar' ? 'cuero' : (o.tramo ?? 1) >= 3 ? 'malla' : 'cuero';
  const b = baseDe(o) as any; if (!b) return /tomo|libro|hoja/.test(o.base ?? '') ? 'pergamino' : /relicario|talism/.test(o.base ?? '') || (o.tipo as string) === 'talisman' ? 'joya' : /trofeo/.test(o.base ?? '') ? 'hueso' : 'cuero'; const id = String(b.id);
  if (b.ranura === 'arma') return DE_ARMA[b.arma ?? b.familia] ?? 'hierro'; if (b.ranura === 'anillo' || b.ranura === 'amuleto' || b.ranura === 'talisman') return 'joya'; if (b.familia === 'libro') return 'pergamino'; if (b.familia === 'orbe') return 'vidrio'; for (const [re, m] of DICE) if (re.test(id)) return m; return b.ranura === 'cinturon' ? 'cuero' : 'hierro';
}
/** Cuánto pesa, de 0 (un anillo) a 1 (un mandoble, una coraza): manda el tono del golpe y lo que le cuesta a él. */
export const pesoDe = (o: Objeto): number => { const m = materiaDe(o), k = m === 'hierro' || m === 'piedra' ? 1 : m === 'malla' ? 0.85 : m === 'madera' || m === 'hueso' ? 0.6 : 0.4; return Math.min(1, ((o.w * o.h) / 8) * k + (o.def ?? 0) * 0.0016 * k); };
let pedido = false;
/** Baja el banco del inventario y deja tres tomas de cada cosa a mano. Una vez. */
export function precargaSonidos() { if (pedido || G.__invSonidoViejo) return; pedido = true; void sumaGrupo('inv3', RAIZ + 'sonido/inv.bin', BANCO as unknown as Record<string, number[][]>).then(() => { precalentar(['inv3_abre', 'inv3_cierra', 'inv3_no', 'inv3_pagina', ...MATERIAS.flatMap((m) => [`inv3_toma_${m}`, `inv3_suelta_${m}`, `inv3_calza_${m}`]), 'inv3_brasa', 'inv3_graba'], 3); }); }
const tengo = (id: string) => !G.__invSonidoViejo && enBanco(id), pan = (x?: number) => (x === undefined ? 0.25 : Math.max(-0.5, Math.min(0.5, (x / W) * 1.2 - 0.55)));
/** Tomar, soltar o calzarse algo. `x`: en qué parte de la pantalla. */
export function suenaCosa(ev: 'toma' | 'suelta' | 'calza', o: Objeto, x?: number) { const m = materiaDe(o), id = `inv3_${ev}_${m}`, p = pesoDe(o); (G.__invSono ??= []).push(id); if (G.__invSono.length > 60) G.__invSono.shift(); if (tengo(id)) suena(id, { vol: 0.85 + 0.35 * p, tono: 1.13 - 0.26 * p, pan: pan(x) }); else suena(ev === 'calza' ? 'equipar' : ev === 'suelta' ? 'objeto_cae' : 'click', { vol: 0.5 }); }
/** El oro que entra (cae en la bolsa) o que se va (se junta y se entrega). */
export function suenaMonedas(entra: boolean) { const id = entra ? 'inv3_suelta_moneda' : 'inv3_toma_moneda'; (G.__invSono ??= []).push(id); if (tengo(id)) suena(id, { vol: 1.1, pan: 0.1 }); }
/** Lo que no es una cosa: la losa que se corre (`abre`, `cierra`, `pagina`), lo que no cabe (`no`), el cincel (`graba`) y la brasa. */
export function suenaMesa(ev: 'abre' | 'cierra' | 'pagina' | 'no' | 'graba' | 'brasa', x?: number, vol = 1) { const id = 'inv3_' + ev; (G.__invSono ??= []).push(id); if (G.__invSono.length > 60) G.__invSono.shift(); if (tengo(id)) suena(id, { vol, pan: x === undefined ? 0 : pan(x) }); else suena(ev === 'no' ? 'negado' : ev === 'brasa' ? 'fuego_lanzar' : 'click', { vol: ev === 'brasa' ? 0.16 : 0.5 }); }
const SUYOS = new Set(['equipar', 'objeto_cae', 'click', 'negado']); let calla = 0;
/** Corre la lógica de siempre con sus sonidos parejos callados (los de verdad los pone la mesa según lo que cambió). */
export function callado<X>(f: () => X): X { calla++; try { return f(); } finally { calla--; } }
G.__invCalla = (id: string) => { if ((id === 'vender' || id === 'oro') && tengo('inv3_suelta_moneda') && G.__invMonedas?.()) return true; if (!calla || !SUYOS.has(id)) return false; if (id === 'negado' && G.__invNo) G.__invNo.n++; return true; };
