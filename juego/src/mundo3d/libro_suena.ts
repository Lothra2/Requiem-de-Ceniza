// A qué suena el Libro de Odrán en 3D y el relicario (libro3d.ts, relicario3d.ts): el broche y la bisagra, el lomo que cruje, la hoja que se levanta, la que roza el dedo, la que cae, el taco que se hojea, la cera, la cajita de plata, el metal que se
// funde y lo que sale. Los hace `juego/hornear/sonido/libro3d.py`. Mientras bajan, o con `__libroSonidoViejo`, los de siempre (audio/sonido.ts).
import { sumaGrupo, precalentar, enBanco } from '../audio/banco';
import { RAIZ } from './escena3d';
import { suena } from './losa3d';
import { W } from '../nucleo/lienzo';
import BANCO from './lib_banco.json';

const G = globalThis as any; let pedido = false;
/** Con qué se arregla mientras no llega el suyo. */
const VIEJO: Record<string, [string, number] | null> = { broche: ['libro_abrir', 0.7], cierra: ['libro_cerrar', 0.9], lomo: null, hoja: ['libro_pagina', 0.8], roza: null, cae: null, taco: ['libro_pagina', 0.9], cinta: ['click', 0.4], pluma: ['libro_pluma', 0.5], tapa: ['abrir', 0.7], entra: ['objeto_cae', 0.4], funde: ['transmutar', 1], sale: ['objeto_unico', 0.6], no: ['negado', 0.7] };
export function precargaLibro() { if (pedido || G.__libroSonidoViejo) return; pedido = true; void sumaGrupo('lib3', RAIZ + 'sonido/lib.bin', BANCO as unknown as Record<string, number[][]>).then(() => { precalentar(Object.keys(VIEJO).map((k) => 'lib3_' + k), 3); }); }
export function suenaLibro(ev: keyof typeof VIEJO | string, vol = 1, x?: number, tono = 1) { const id = 'lib3_' + ev; (G.__libSono ??= []).push(id); if (G.__libSono.length > 80) G.__libSono.shift(); const pan = x === undefined ? 0 : Math.max(-0.5, Math.min(0.5, (x / W) * 1.2 - 0.6)); if (!G.__libroSonidoViejo && enBanco(id)) { suena(id, { vol, tono, pan }); return; } const v = VIEJO[ev]; if (v) suena(v[0], { vol: vol * v[1], tono, pan }); }
