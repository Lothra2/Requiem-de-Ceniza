// El laboratorio del mundo en 3D: arma una zona con el generador del juego y la pinta. Las pruebas lo manejan por `window.__lab`.
import { vestidoDe } from './ropa3d';
import * as T from 'three';
import { generarZona } from '../mundo/zona';
import { ZONAS } from '../mundo/actos';
import { hacerTerreno, type Terreno } from './terreno';
import { cargarCapas, hacerSuelo } from './suelo';
import { abrirLibro, ponerPiezas, type Piezas } from './piezas';
import { Pintor, calidad, type Luz } from './luz';
import { encuadra } from './camara';
import { comunes, RUIDO_GLSL } from './materia';
import { VA_SOLO } from './reglas';
import { sembrar } from './hierba';
import { vestirMonte } from './taller';
import { Llamas, Lluvia, Motas } from './fuego';
import { MARGEN } from './terreno';
import { Cuerpo, vestida } from './cuerpo';
import { pedirModelo } from './actores';
import { fichaDe } from './fichas';
void RUIDO_GLSL;
const q = new URLSearchParams(location.search), G = globalThis as any; G.__guardaLienzo = true;
if (q.has('movil')) { calidad.movil = true; calidad.luces = 12; calidad.conSombra = 2; calidad.sombraLuna = 1024; calidad.sombraLuz = 256; calidad.aire = 8; }
const lienzo = document.createElement('canvas'); lienzo.style.cssText = 'image-rendering:pixelated;width:100vw;height:100vh;object-fit:contain;background:#000;display:block'; document.body.style.margin = '0'; document.body.appendChild(lienzo);
const P = new Pintor(lienzo), escena = new T.Scene(), cam = new T.OrthographicCamera(); escena.matrixWorldAutoUpdate = true;
const lab: any = (G.__lab = { P, escena, cam, T, listo: false, err: '' });
async function armar() {
  const id = q.get('zona') ?? 'a1_paramo', sem = +(q.get('sem') ?? 54032), t0 = performance.now(), z = generarZona((ZONAS as any)[id], sem), t1 = performance.now(), t: Terreno = hacerTerreno(z), t2 = performance.now();
  const es = new T.DataTexture(new Uint8Array(z.W * 4 * z.H * 4 * 4), z.W * 4, z.H * 4); es.minFilter = es.magFilter = T.LinearFilter; es.needsUpdate = true; comunes.uEstado.value = es; comunes.uMapa.value.set(1 / z.W, 1 / z.H, 0, 0);
  const s = hacerSuelo(t, await cargarCapas('/acto1/suelos', P.r)); escena.add(s.grupo); for (const m of s.mallas) P.lanzan.push({ o: m, m: s.m, s: s.s }); const t3 = performance.now();
  let pz: Piezas | null = null; try { const L = await abrirLibro('/acto1/piezas/' + (q.get('libro') ?? 'paramo')); pz = ponerPiezas(z, L, t, (o) => !VA_SOLO.test(o.id)); const tm = performance.now(), mo = vestirMonte(z, t, pz); lab.mo = { arboles: mo.arboles.length, rocas: mo.rocas.length, colgar: mo.colgar.length, ms: performance.now() - tm }; escena.add(pz.grupo); for (const m of pz.mallas) P.lanzan.push({ o: m, m: pz.m, s: pz.s }); } catch (e) { console.warn('sin piezas', String(e)); }
  const t4 = performance.now(), hi = q.has('pelado') ? null : sembrar(z, t); if (hi) escena.add(hi.grupo); lab.hi = hi && { n: hi.n, tris: hi.tris, ms: performance.now() - t4 };
  const ll = new Llamas(), llu = new Lluvia(t, MARGEN), mo = new Motas(); P.humo.add(ll.malla, llu.malla, mo.malla); Object.assign(lab, { ll, llu, mo3: mo });
  Object.assign(lab, { z, t, s, pz, es, tiempos: { zona: t1 - t0, terreno: t2 - t1, suelo: t3 - t2, piezas: performance.now() - t3 }, listo: true });
}
/** Cuerpos sueltos para retratar: `[{ id, x, z, giro, clip, f, variante, cae }]` (f de 0 a 1 dentro del clip; `cae` segundos de muñeco). */
lab.cuerpos = async (L: any[]) => { for (const c of (lab.cs ?? []) as Cuerpo[]) { escena.remove(c.o); const i = P.lanzan.findIndex((l) => l.o === c.o); if (i >= 0) P.lanzan.splice(i, 1); c.tira(); } lab.cs = []; const out: any[] = []; for (const q of L) { const md = await pedirModelo(q.id); if (!md) { out.push('sin ' + q.id); continue; } const F = fichaDe(q.id), V: any[] = Array.isArray(F.variantes) ? F.variantes : F.variantes ? Object.values(F.variantes) : []; let g = 0xffffffff; const v = V[(q.variante ?? 0) % Math.max(1, V.length)]; if (v) { g = 1; for (const k of (Array.isArray(v) ? v : v.grupos) as number[]) g |= 1 << k; } const ve = q.viste ? vestidoDe(q.viste, q.tintes) : null; if (ve) g = ve.grupos; const c = new Cuerpo(md, { grupos: g >>> 0, grupos2: ve?.grupos2, ropa: !!ve, talla: q.talla ?? 1 }); if (ve) for (let i = 0; i < 32; i++) c.u.uTela.value[i].set(ve.tintes[i * 4], ve.tintes[i * 4 + 1], ve.tintes[i * 4 + 2], ve.tintes[i * 4 + 3]); if (q.nivel) c.o.geometry = vestida(md, q.nivel, g >>> 0, ve?.grupos2); c.o.frustumCulled = false; c.x = q.x; c.z = q.z; c.y = (lab.t as Terreno).altura(q.x, q.z); c.giro = q.giro ?? 0; const k = md.clips.get(q.clip ?? 'quieto'); if (k) { c.pon(k.n, 0); for (let i = 0; i < 24; i++) { c.arriba.t = (q.f ?? 0) * k.dur - (24 - i) / 30; if (!k.bucle) c.arriba.t = Math.max(0, c.arriba.t); c.arriba.vel = 0; c.paso(1 / 30, { viento: [0.7, 0.4], t: lab.t }); } } if (q.cae) { c.suelta(q.vx ?? 3, q.vy ?? 2, q.vz ?? 1, null); for (let i = 0; i < q.cae * 60; i++) c.paso(1 / 60, { t: lab.t }); } escena.add(c.o); P.lanzan.push({ o: c.o, m: c.m, s: c.s, g: md.lods[0], gs: md.lods[1] ?? md.lods[0], esf: c.esf }); lab.cs.push(c); out.push(q.id + ' ' + (k?.n ?? 'sin clip')); } return out; };
/** Un cuadro: dónde mira (celdas), a qué tamaño, a qué hora, con qué luces. */
lab.pinta = (o: { x: number; z: number; w?: number; h?: number; t?: number; luces?: Luz[]; heroe?: boolean; ver?: number; amb?: any }) => {
  const w = o.w ?? 960, h = o.h ?? 540, t: Terreno = lab.t; P.tamano(w, h); const y = t.altura(o.x, o.z), e = encuadra(cam, o.x, y, o.z, w, h); comunes.uT.value = o.t ?? 1; const L: Luz[] = [...(o.luces ?? [])];
  if (o.heroe !== false) L.push({ x: o.x + 0.5, y: y + 4.6, z: o.z + 0.3, r: 17, c: [6.2, 4.6, 6.6], sombra: 9, baile: 0.4, id: 1 });
  for (const f of (lab.pz as Piezas | null)?.focos ?? []) { const d = Math.hypot(f.x - o.x, f.z - o.z), k = Math.min(1, 0.42 + Math.sqrt(f.f) * 0.62); if (d < 36) L.push({ x: f.x, y: f.y + 0.35, z: f.z, r: 8 + k * 9, c: [6.4 * k, 2.5 * k, 0.6 * k], sombra: 5 * k - d * 0.05, baile: 1, id: f.n + 10 }); }
  { const ll = lab.ll as Llamas, llu = lab.llu as Lluvia, mo = lab.mo3 as Motas; ll.empieza(); for (const f of (lab.pz as Piezas | null)?.fuegos ?? []) if (Math.hypot(f.x - o.x, f.z - o.z) < 40) { ll.pon(f.x, f.y - f.r * 0.6, f.z, Math.max(0.12, f.r), (f.x * 7.3 + f.z * 3.1) % 1, /azul/.test(f.mat) ? 1 : /verde/.test(f.mat) ? 2 : f.r < 0.22 ? 3 : 0, 1); if (f.r > 0.4 && mo.L.length < 300) for (let k = 0; k < 6; k++) mo.echa({ x: f.x + (Math.random() - 0.5) * f.r, y: f.y + Math.random() * 3, z: f.z + (Math.random() - 0.5) * f.r, vx: 0.4, vy: 1.6 + Math.random() * 2, vz: 0.2, vida: Math.random(), dur: 1 + Math.random() * 1.4, r: 4, g: 1.5, b: 0.4, ta: 0.03, gr: -0.6, roce: 0.8 }); } ll.termina(); mo.mueve(0.016, t, 1.2, 0.5); llu.u.uCaja.value.set(o.x, y, o.z, Math.max(w, h * 1.4) / 22.6 / 2 * 1.45); llu.u.uAlto.value = y; llu.u.uCae.value = P.amb.lluvia; }
  P.u.uVer.value = o.ver ?? 0; if (o.amb) for (const k in o.amb) { const v = o.amb[k], A = P.amb as any; if (typeof v === 'object' && !Array.isArray(v)) Object.assign(A[k], v); else if (Array.isArray(v)) A[k].set(...v); else A[k] = v; }
  const t0 = performance.now(); P.pinta(escena, cam, L, new T.Vector3(o.x, y, o.z), Math.hypot(w, h) / 22.6 / 2 + 4, o.t ?? 1, e.pix); (P.r.getContext() as WebGL2RenderingContext).finish(); return { ms: performance.now() - t0, luces: L.length, ...P.cuenta, prog: P.r.info.programs?.length };
};
armar().catch((e) => { lab.err = String(e?.stack ?? e); console.error(e); });
