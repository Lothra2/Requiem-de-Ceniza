// El laboratorio del menú (no se publica): lo abre `menu_lab.html` y lo maneja juego/herramientas/acto3d/menu.cjs por `window.__lab`. El reloj está en la mano de quien prueba.
import { ajustar, instalarEntrada, ctx, lienzo, E, W, H, baseLienzo, finCuadro } from '../nucleo/lienzo';
import { itemsOpciones, cargarOpciones } from '../ui/menus';
import { fijarIdioma } from '../ui/comun';
import { abreMenu3d, hondo3d, pasoMenu3d } from './menu3d';
import { abrePausa3d, pasoPausa3d } from './pausa3d';
import { abreOpciones3d, pasoOpciones3d } from './opciones3d';
import { cierraPregunta3d, pasoPregunta3d } from './pregunta3d';
const G = globalThis as any, q = new URLSearchParams(location.search), en = q.has('en'); ajustar(); instalarEntrada(); cargarOpciones(); if (en) fijarIdioma(1); G.__menuFijo = true;
let que: 'menu' | 'pausa' | 'opciones' | 'pregunta' = 'menu';
const lab: any = (G.__lab = { listo: false, err: '', E, ctx, tam: () => [W, H, lienzo.width, lienzo.height] });
/** Avanza `s` segundos de a `paso` y pinta solo el último cuadro. */
lab.va = (s: number, paso = 1 / 30) => { baseLienzo(); if (que !== 'menu') { const f = que === 'pausa' ? pasoPausa3d : que === 'opciones' ? pasoOpciones3d : (d: number) => pasoPregunta3d(d, '¿Vuelves al menú? Tu partida se guarda.', () => {}); let n = 0; for (let r = s; r > 1e-6; r -= 0.1, n++) { f(Math.min(0.1, r)); finCuadro(); } return { que, n }; } const M = G.__menu3d; let r = s; while (r > paso + 1e-6) { M.paso(paso, false, true); r -= paso; } G.__menuDt = r; pasoMenu3d(r); G.__menuDt = 0; return { t: M.t, agita: M.lam.agita, etapa: M.esp.etapa, D: M.D }; };
/** Lo hondo (después de elegir, mientras baja el mundo), `s` segundos. */
lab.hondo = (s: number) => { baseLienzo(); G.__menu3d = null; hondo3d(s); finCuadro(); };
lab.foto = () => lienzo.toDataURL('image/png');
const op = (id: string, a: string, b: string, c: string) => ({ id: 'pausa_' + id, s: [a, b] as [string, string], ayuda: [c, c] as [string, string], fn: () => {} });
/** La pausa y las opciones, sobre lo que haya pintado. */
lab.pausa = () => { que = 'pausa'; abrePausa3d([op('seguir', 'Seguir', 'Resume', 'Volver al juego.'), op('guardar', 'Guardar', 'Save', 'Guarda tu partida ahora. También se guarda sola.'), op('misiones', 'Misiones', 'Quests', 'Lo que te pidieron y lo que falta.'), op('libro', 'El libro', 'The book', 'El libro de Odrán: lo que ya sabes de la historia.'), op('portal', 'Portal', 'Portal', 'Abre un portal al campamento.'), op('opciones', 'Opciones', 'Options', 'Sonido, imagen y juego.'), op('informe', 'Informe', 'Report', 'Junta lo que pasó en la sesión.'), op('salir', 'Salir', 'Quit', 'Guarda y vuelve al menú.')]); };
lab.pregunta = () => { cierraPregunta3d(); que = 'pregunta'; };
lab.opciones = () => { que = 'opciones'; abreOpciones3d(itemsOpciones); };
(async () => { const idi = en ? 1 : 0; await abreMenu3d({ idi: () => idi as 0 | 1, resumen: () => (q.has('nueva') ? null : ['Ilario, el monje · Nivel 31 · Acto I · 2 h 14 · 1 de 9 misiones', 'Ilario, the monk · Level 31 · Act I · 2 h 14 · 1 of 9 quests']), seguir: () => {}, elegir: () => {}, opciones: () => {}, idioma: () => {} }); await G.__menu3d.trae?.call(G.__menu3d).catch?.(() => null); await Promise.all([...document.images].map((i) => i.decode().catch(() => null))); lab.va(0.02); lab.listo = true; })().catch((e) => { lab.err = String(e?.stack ?? e); console.error(e); });
