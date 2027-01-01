// El laboratorio del inventario (no se publica): el panel de verdad (inventario3d.ts) con una partida de muestra y sin el mundo detrás, para mirarlo rápido. `inv_lab.html?clase=monje&vacia&actos=2&en`. Lo maneja juego/herramientas/acto3d/inv_lab.cjs por `window.__lab`.
import { ajustar, baseLienzo, ctx, E, instalarEntrada, lienzo, finCuadro } from '../nucleo/lienzo';
import { crearJuego } from '../juego/mundo';
import { fijarIdioma } from '../ui/comun';
import { ui, dibujarPaneles, dibujarTooltipObjeto, dibujarFicha, entradaFicha, dibujarCursor } from '../ui/juego_ui';
import { pintor } from './escena3d';
import { pedirModelo } from './actores';
import { heroeActo1 } from './demo';
import { visteMuestra } from './mesa_muestra';
import { precargaCosas } from './cosas3d';
import { alista } from './inventario3d';

const G = globalThis as any, q = new URLSearchParams(location.search), lab: any = (G.__lab = { listo: false, err: '' }), clase = q.get('clase') ?? 'monje';
ajustar(); instalarEntrada(); if (q.has('en')) fijarIdioma(1); G.__pintor3d = pintor(); G.__estado = () => 'juego'; let fondo: HTMLImageElement | null = null, t = 0;
const d = visteMuestra(heroeActo1(clase as any), q.has('vacia')); d.actosHechos = Array.from({ length: +(q.get('actos') ?? 2) }, (_, i) => i + 1); if (q.has('desnudo')) for (const c of Object.keys(d.equipo)) delete (d.equipo as any)[c]; const j = crearJuego(d, 0); G.__juego = () => j; G.__ui = ui; lab.d = d; lab.j = j; lab.E = E; lab.ui = ui;
lab.cuadro = () => { t += 1 / 30; baseLienzo(); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); if (fondo) { const k = Math.max(lienzo.width / fondo.width, lienzo.height / fondo.height); ctx.imageSmoothingEnabled = true; ctx.drawImage(fondo, 0, 0, fondo.width * k, fondo.height * k); } else { ctx.fillStyle = '#12161a'; ctx.fillRect(0, 0, lienzo.width, lienzo.height); } ctx.restore(); baseLienzo(); ui.sobreUI = false; entradaFicha(j); dibujarPaneles(j, t); dibujarTooltipObjeto(j); dibujarFicha(j, t); dibujarCursor('senalar', j, null); finCuadro(); };
/** Corre `n` cuadros dejando respirar a la página entre uno y otro (así llegan las fotos). */
lab.va = async (n = 10) => { for (let i = 0; i < n; i++) { lab.cuadro(); await new Promise((s) => requestAnimationFrame(s)); } return { ...G.__inv3d.estado(), fotos: G.__cosas3d?.fotos.size, err: G.__invErr }; };
lab.foto = () => lienzo.toDataURL('image/png'); lab.fondo = async (u: string) => { const i = new Image(); i.src = u; await i.decode(); fondo = i; };
(async () => { await pedirModelo(clase); precargaCosas(); for (let i = 0; i < 60 && !G.__cosas3d?.taller()?.lista; i++) await new Promise((s) => setTimeout(s, 150)); const t0 = performance.now(); await alista(j); lab.arma = Math.round(performance.now() - t0); for (let i = 0; i < 14; i++) { await alista(j); await new Promise((s) => setTimeout(s, 90)); } ui.der = 'inv'; await lab.va(4); lab.listo = true; })().catch((e) => { lab.err = String(e?.stack ?? e); });
