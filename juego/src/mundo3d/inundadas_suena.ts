// A qué suenan las Cavernas Inundadas: la voz de cada piedra (piedra de verdad, no campana prestada: el golpe, la barra que vibra y una voz que le nace adentro), las goteras en piedra, en agua y en madera, el agua que entra y la que se va, y
// el aire que empuja. Los hace `juego/hornear/sonido/inundadas3d.py`. Mientras bajan, los de siempre.
import { sumaGrupo, precalentar, enBanco } from '../audio/banco';
import { RAIZ } from './escena3d';
import type { Guion3D } from './guion3d';
import BANCO from './in_banco.json';

const G = globalThis as any; let pedido = false;
/** Con qué se arregla mientras no llega el suyo. */ const VIEJO: Record<string, [string, number] | null> = { canta_larga: ['campana', 0.62], canta_quebrada: ['campana', 0.76], canta_media: ['campana', 0.94], canta_corta: ['campana', 1.52], gota_piedra: null, gota_agua: ['s_gota', 1], gota_madera: null, sube: null, baja: null, aire: null, murcielagos: null, pez: null };
export function precargaCueva() { if (pedido) return; pedido = true; void sumaGrupo('in3', RAIZ + 'sonido/in.bin', BANCO as unknown as Record<string, number[][]>).then(() => { precalentar(Object.keys(VIEJO).map((k) => 'in3_' + k), 3); }); }
export function suenaCueva(g: Guion3D, ev: string, x: number, z: number, v = 1, t = 1) { const id = 'in3_' + ev; (G.__cuevaSono ??= []).push(ev); if (G.__cuevaSono.length > 80) G.__cuevaSono.shift(); if (enBanco(id)) { g.suena(id, x, z, v, t); return; } const q = VIEJO[ev]; if (q) g.suena(q[0], x, z, v * 0.7, q[1] * t); }
