// El laboratorio del personaje (no se publica): el panel de verdad (personaje3d.ts) con una partida de muestra y sin el mundo detrás. `per_lab.html?clase=monje&nivel=30&puntos=5&fue=120&des=40&vit=60&ene=25&en&cara=hoja`. Lo maneja
// juego/herramientas/acto3d/inv_lab.cjs (PAG=per_lab) por `window.__lab`.
import { ajustar, baseLienzo, ctx, E, instalarEntrada, lienzo, finCuadro } from '../nucleo/lienzo';
import { crearJuego, recalc } from '../juego/mundo';
import { fijarIdioma } from '../ui/comun';
import { ui, dibujarPaneles, dibujarCursor, prepararHud } from '../ui/juego_ui';
import { xpPara } from '../juego/heroe';
import { pintor } from './escena3d';
import { pedirModelo } from './actores';
import { heroeActo1 } from './demo';
import { heroe3d } from './heroes3d';
import { alista } from './personaje3d';

const G = globalThis as any, q = new URLSearchParams(location.search), lab: any = (G.__lab = { listo: false, err: '' }), clase = q.get('clase') ?? 'monje';
ajustar(); instalarEntrada(); if (q.has('en')) fijarIdioma(1); G.__pintor3d = pintor(); G.__estado = () => 'juego'; let fondo: HTMLImageElement | null = null, t = 0;
const d = heroeActo1(clase as any), j = crearJuego(d, 0); ui.der = null; G.__juego = () => j; G.__ui = ui; d.nombre = q.get('nombre') ?? 'Rick'; d.nivel = +(q.get('nivel') ?? 30); d.xp = Math.round(xpPara(d.nivel) + (xpPara(d.nivel + 1) - xpPara(d.nivel)) * +(q.get('xp') ?? 0.62)); for (const k of ['fue', 'des', 'vit', 'ene'] as const) if (q.has(k)) d[k] = +q.get(k)!; d.puntosAtrib = +(q.get('puntos') ?? 5);
if (q.has('actos')) d.actosHechos = q.get('actos')!.split(',').map(Number); if (q.has('vivido')) { d.jugado = 45000; d.muertes = 12; d.hoja = { desde: Date.now() - 86400000 * 40, m: [12345, 318, 45], z: ['a1_paramo', 'a1_bosque', 'a1_camposanto'], c: [{ z: 'a1_paramo', x: 1, y: 1, q: 'necrofago', t: Date.now() - 86400000 * 3 }, { z: 'a1_bosque', x: 1, y: 1, q: 'veneno', t: Date.now() - 86400000 }, { z: 'a1_camposanto', x: 1, y: 1, q: 'esqueleto', t: Date.now() }] } as any; } if (q.has('titulo')) { d.dificultad = 2; d.ciclo = 1; d.actosHechos = [1, 2, 3, 4, 5, 6, 7]; } recalc(j); j.heroe.vida = j.heroe.vidaMax; j.heroe.mana = j.heroe.c.manaMax;
lab.cuadro = () => { t += 1 / 30; baseLienzo(); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); if (fondo) { const k = Math.max(lienzo.width / fondo.width, lienzo.height / fondo.height); ctx.imageSmoothingEnabled = true; ctx.drawImage(fondo, 0, 0, fondo.width * k, fondo.height * k); } else { ctx.fillStyle = '#12161a'; ctx.fillRect(0, 0, lienzo.width, lienzo.height); } ctx.restore(); baseLienzo(); ui.sobreUI = false; dibujarPaneles(j, t); dibujarCursor('senalar', j, null); finCuadro(); };
lab.va = async (n = 10) => { for (let i = 0; i < n; i++) { lab.cuadro(); await new Promise((s) => requestAnimationFrame(s)); } return { ...G.__per3d.estado(), listo3: G.__perListo }; };
/** El puntero encima de un cirio (o de ninguno). */ lab.mira = (i: number) => { if (i < 0) { E.x = 9e3; E.y = 5; return; } const s = G.__per3d.donde().cirios[i]; E.x = s[0]; E.y = s[1]; };
/** El tiempo de mentira: cada cuadro son 1/60 de segundo, para mirar algo parado donde se quiera. */ lab.reloj = () => { let T0 = performance.now(); performance.now = () => T0; const c = lab.cuadro; lab.cuadro = () => { T0 += 1000 / 60; c(); }; lab.corre = async (ms: number) => { for (let i = 0; i < ms / (1000 / 60); i++) { lab.cuadro(); if (i % 3 === 0) await new Promise((s) => setTimeout(s, 0)); } }; }; lab.fotos = [] as string[];
lab.foto = () => lienzo.toDataURL('image/png'); lab.fondo = async (u: string) => { const i = new Image(); i.src = u; await i.decode(); fondo = i; }; lab.d = d; lab.j = j; lab.E = E; lab.recalc = () => recalc(j);
lab.recorte = (r: number[]) => { const A = G.__per3d.todo(), c = document.createElement('canvas'); c.width = Math.round(r[2] * A.e); c.height = Math.round(r[3] * A.e); c.getContext('2d')!.drawImage(lienzo, r[0] * A.e, r[1] * A.e, c.width, c.height, 0, 0, c.width, c.height); return c.toDataURL('image/png'); };
(async () => { prepararHud(); await pedirModelo(heroe3d(clase).clase); const t0 = performance.now(); for (let i = 0; i < 6 && !(await alista(j, true)); i++) await new Promise((s) => setTimeout(s, 200)); lab.arma = Math.round(performance.now() - t0); ui.izq = (q.get('cara') ?? 'pers') as any; E.x = 9e3; E.y = 5; lab.listo = true; })().catch((e) => { lab.err = String(e?.stack ?? e).slice(0, 900); });
