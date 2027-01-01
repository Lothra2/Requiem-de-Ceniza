// A qué suenan la charla, el candelabro y los encargos clavados: el pergamino que se roza, se toma y se enrolla, la pluma que firma, el lacre que se parte, la llama que corre por el hierro y el clavo. Los hace `juego/hornear/sonido/charla3d.py`
// (escribe `acto1/sonido/cha.bin` y `cha_banco.json`), medidos contra la pelea. `__charlaSonidoViejo` los cambia por los de la mesa.
import { sumaGrupo, precalentar, enBanco } from '../audio/banco';
import { RAIZ } from './escena3d';
import { suena } from './losa3d';
import { W } from '../nucleo/lienzo';
import BANCO from './cha_banco.json';

const G = globalThis as any;
export type SonidoCharla = 'abre' | 'roza' | 'toma' | 'guarda' | 'pluma' | 'lacre' | 'corre' | 'mecha' | 'hierro' | 'clavo';
/** Mientras no esté el suyo (o con la bandera), el de la mesa que más se le parece. */
const SINO: Record<SonidoCharla, [string, number]> = { abre: ['inv3_pagina', 0.6], roza: ['inv3_toma_pergamino', 0.25], toma: ['inv3_toma_pergamino', 0.8], guarda: ['inv3_suelta_pergamino', 0.8], pluma: ['inv3_graba', 0.5], lacre: ['inv3_suelta_hueso', 0.6], corre: ['inv3_brasa', 0.7], mecha: ['inv3_brasa', 0.4], hierro: ['inv3_suelta_hierro', 0.3], clavo: ['inv3_suelta_hierro', 0.4] };
let pedido = false;
export function precargaCharla() { if (pedido || G.__charlaSonidoViejo) return; pedido = true; void sumaGrupo('cha3', RAIZ + 'sonido/cha.bin', BANCO as unknown as Record<string, number[][]>).then(() => precalentar(Object.keys(SINO).map((k) => 'cha3_' + k), 3)).catch(() => 0); }
/** `x`: en qué parte de la pantalla. */
export function suenaCharla(ev: SonidoCharla, x?: number, vol = 1, tono = 1) { const id = 'cha3_' + ev, pan = x === undefined ? 0 : Math.max(-0.5, Math.min(0.5, (x / W) * 1.2 - 0.6)); (G.__charlaSono ??= []).push(id); if (G.__charlaSono.length > 60) G.__charlaSono.shift(); if (!G.__charlaSonidoViejo && enBanco(id)) suena(id, { vol, tono, pan }); else { const [s, v] = SINO[ev]; suena(s, { vol: v * vol, tono, pan }); } }
