// El laboratorio de las habilidades (no se publica): el panel de verdad (habilidades3d.ts) con una partida de muestra y sin el mundo detrás. `hab_lab.html?clase=arcanista&nivel=30&puntos=3&gasta=22&en`. Lo maneja juego/herramientas/acto3d/inv_lab.cjs (PAG=hab_lab) por `window.__lab`.
import { ajustar, baseLienzo, ctx, E, instalarEntrada, lienzo, finCuadro } from '../nucleo/lienzo';
import { crearJuego, recalc } from '../juego/mundo';
import { habilidadesDe } from '../datos/clases';
import { puedeAprender } from '../juego/heroe';
import { fijarIdioma } from '../ui/comun';
import { ui, dibujarPaneles, dibujarCursor, prepararHud, logicaHab as Lh } from '../ui/juego_ui';
import { pintor } from './escena3d';
import { pedirModelo } from './actores';
import { heroeActo1 } from './demo';
import { heroe3d } from './heroes3d';
import { alista } from './habilidades3d';

const G = globalThis as any, q = new URLSearchParams(location.search), lab: any = (G.__lab = { listo: false, err: '' }), clase = q.get('clase') ?? 'arcanista';
ajustar(); instalarEntrada(); if (q.has('en')) fijarIdioma(1); G.__pintor3d = pintor(); G.__estado = () => 'juego'; let fondo: HTMLImageElement | null = null, t = 0;
const d = heroeActo1(clase as any); if (q.has('disfraz')) d.clase = q.get('disfraz') as any; const j = crearJuego(d, 0); ui.der = null; G.__juego = () => j; G.__ui = ui; d.nivel = +(q.get('nivel') ?? 30); d.habs = {}; d.der = 'ataque'; d.atajos = Array(10).fill(null); d.aura = null as any;
/** Gasta puntos como lo haría alguien: dos de sus ramas más que la otra, siempre lo que se pueda. */
lab.gasta = (n: number, prefiere = [5, 2, 3]) => { const L = habilidadesDe(d.clase); d.puntosHab = n; for (let k = 0; k < 400 && d.puntosHab > 0; k++) { const P = L.filter((h) => puedeAprender(d, h)); if (!P.length) break; P.sort((a, b) => (d.habs[a.id] ?? 0) - (d.habs[b.id] ?? 0) + (prefiere[b.rama] - prefiere[a.rama]) * 0.9 + (a.nivelReq - b.nivelReq) * 0.05); Lh.aprender(j, P[0]); } recalc(j); }; lab.gasta(+(q.get('gasta') ?? 22)); d.puntosHab = +(q.get('puntos') ?? 3); d.puntosAtrib = 0; recalc(j);
lab.cuadro = () => { t += 1 / 30; baseLienzo(); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); if (fondo) { const k = Math.max(lienzo.width / fondo.width, lienzo.height / fondo.height); ctx.imageSmoothingEnabled = true; ctx.drawImage(fondo, 0, 0, fondo.width * k, fondo.height * k); } else { ctx.fillStyle = '#12161a'; ctx.fillRect(0, 0, lienzo.width, lienzo.height); } ctx.restore(); baseLienzo(); ui.sobreUI = false; dibujarPaneles(j, t); dibujarCursor('senalar', j, null); finCuadro(); };
lab.va = async (n = 10) => { for (let i = 0; i < n; i++) { lab.cuadro(); await new Promise((s) => requestAnimationFrame(s)); } return { ...G.__hab3d.estado(), talla: G.__habListo, err: G.__habErr }; };
/** El puntero encima de un sello (o de ninguno). */ lab.mira = (id: string | null) => { if (!id) { E.x = 5; E.y = 5; return; } const s = G.__hab3d.donde().sellos[id]; E.x = s[0]; E.y = s[1]; }; lab.toca = async (id: string, n = 4) => { lab.mira(id); E.clicIzq = true; E.izq = true; lab.cuadro(); E.izq = false; E.soltoIzq = true; lab.cuadro(); E.soltoIzq = false; return lab.va(n); };
/** El tiempo de mentira: cada cuadro son 1/60 de segundo, para mirar un gesto parado donde se quiera. */ lab.reloj = () => { let T0 = performance.now(); performance.now = () => T0; const c = lab.cuadro; lab.cuadro = () => { T0 += 1000 / 60; c(); }; lab.corre = async (ms: number) => { for (let i = 0; i < ms / (1000 / 60); i++) { lab.cuadro(); if (i % 3 === 0) await new Promise((s) => setTimeout(s, 0)); } }; }; lab.fotos = [] as string[];
lab.foto = () => lienzo.toDataURL('image/png'); lab.fondo = async (u: string) => { const i = new Image(); i.src = u; await i.decode(); fondo = i; }; lab.d = d; lab.j = j; lab.E = E;
lab.recorte = (r: number[]) => { const A = G.__hab3d.todo(), x0 = A.ap === 'pc' ? lienzo.width - A.pl.w * A.e : 0, c = document.createElement('canvas'); c.width = Math.round(r[2] * A.e); c.height = Math.round(r[3] * A.e); c.getContext('2d')!.drawImage(lienzo, x0 + r[0] * A.e, r[1] * A.e, c.width, c.height, 0, 0, c.width, c.height); return c.toDataURL('image/png'); };
(async () => { prepararHud(); await pedirModelo(heroe3d(clase).clase); const t0 = performance.now(); for (let i = 0; i < 6 && !(await alista(j, true)); i++) await new Promise((s) => setTimeout(s, 200)); lab.arma = Math.round(performance.now() - t0); ui.der = (q.get('abre') ?? 'habs') as any; E.x = E.y = 5; lab.listo = true; })().catch((e) => { lab.err = String(e?.stack ?? e).slice(0, 900); });
