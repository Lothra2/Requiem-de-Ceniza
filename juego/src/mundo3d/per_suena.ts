// A qué suena el personaje, subir de nivel y caer: cera que sube y chorrea, la mecha que se aviva, el dedo en la cera, la losa que se da vuelta, el soplo que apaga, la Marca que prende y la Marca que susurra. Los hace `juego/hornear/sonido/per3d.py`
// (escribe `acto1/sonido/per.bin` y `per_banco.json`), medidos contra la pelea. `__perSonidoViejo` los cambia por los de siempre.
import { sumaGrupo, precalentar, enBanco } from '../audio/banco';
import { RAIZ } from './escena3d';
import { suena } from './losa3d';
import { W } from '../nucleo/lienzo';
import BANCO from './per_banco.json';

const G = globalThis as any;
export type SonidoCera = 'sube' | 'mecha' | 'roza' | 'vuelta' | 'apaga' | 'prende' | 'susurro' | 'aviva';
/** Mientras no esté el suyo (o con la bandera), el de la mesa que más se le parece. */
const SINO: Record<SonidoCera, [string, number]> = { sube: ['inv3_suelta_cuero', 0.5], mecha: ['inv3_brasa', 0.4], roza: ['inv3_suelta_piedra', 0.1], vuelta: ['inv3_pagina', 0.9], apaga: ['inv3_brasa', 0.3], prende: ['inv3_brasa', 0.8], susurro: ['inv3_graba', 0.1], aviva: ['inv3_brasa', 0.6] };
let pedido = false;
/** Baja el banco. Una vez. */
export function precargaCera() { if (pedido || G.__perSonidoViejo) return; pedido = true; void sumaGrupo('per3', RAIZ + 'sonido/per.bin', BANCO as unknown as Record<string, number[][]>).then(() => precalentar(Object.keys(SINO).map((k) => 'per3_' + k), 3)).catch(() => 0); }
/** `x`: en qué parte de la pantalla. */
export function suenaCera(ev: SonidoCera, x?: number, vol = 1, tono = 1) { const id = 'per3_' + ev, pan = x === undefined ? 0 : Math.max(-0.5, Math.min(0.5, (x / W) * 1.2 - 0.6)); (G.__perSono ??= []).push(id); if (G.__perSono.length > 60) G.__perSono.shift(); if (!G.__perSonidoViejo && enBanco(id)) suena(id, { vol, tono, pan }); else { const [s, v] = SINO[ev]; suena(s, { vol: v * vol, tono, pan }); } }
