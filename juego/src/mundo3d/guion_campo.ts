// Lo que compone el Páramo y el Camposanto y lo que hace algo ahí (2 ene 2027): los muros y cercas que acompañan el camino, el árbol de la llegada, la horca del cruce, la abadía que se ve lejos en la niebla del valle (y
// que se mueve menos que lo de cerca, como lo lejano), y la ley del Páramo: en cada casa hay un puesto servido de más, y no es para uno. El plano los anota en `extra.campo`; se suma a `HACE` de guion3d.ts.
import { msg, type Juego } from '../juego/mundo';
import { HACE } from './registro3d';
import { type Cosa, type Guion3D as Guion } from './guion3d';
import { sumarMoldes, arbol, type Molde, type Sitio } from './taller';
import { abadiaLejos, cercaPalos, costillar, cubierto, farolColgado, horcaTres, juncos, lazoVacio, mesaOcho, mirador, muroSeco, platoRoto, puestoServido, silla, sogaAlAgua } from './campo_obras';
import { Cantero, type V3 } from './moldes3d';
import { MOLINO, aspasMolino, torreMolino } from './paramo_obras';
import { NUBE } from './volumen';
import { calidad, type Luz } from './luz';
import { campoDe, type ObraCampo, type Talla } from './mapas/campo';

const R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), ss = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const crece = (m: Molde, t: number): Molde => { for (let i = 0; i < m.p.length; i++) m.p[i] *= t; return m; };
const gira = (q: V3, x: number, y: number, z: number, g: number, t = 1): V3 => { const c = Math.cos(g), s = Math.sin(g); return [x + (q[0] * c + q[2] * s) * t, y + q[1] * t, z + (-q[0] * s + q[2] * c) * t]; };

// ------------------------------------------------------------------ lo que no se mueve, y lo lejano
HACE.obra_campo = (g, m): Cosa => {
  const M = g.M, O = campoDe(g.P!), alt = (x: number, z: number) => M.t.altura(x, z), L: Sitio[] = [], ix = new Map<string, Molde>(), de = (k: string, f: () => Molde) => { let q = ix.get(k); if (!q) ix.set(k, (q = f())); return q; }, mece: { q: ReturnType<Guion['movil']>; x: number; y: number; z: number; f: number; a: number }[] = [], LU: (ObraCampo['luces'][0] & { y0: number })[] = O.luces.map((q) => ({ ...q, y0: alt(q.x, q.y) }));
  O.muros.forEach((q) => { const ro = q.i === 0 || q.i === q.n - 1 || (q.i * 7 + q.n) % 5 === 2 ? 1 : 0, v = 1 + ((q.i * 5 + q.n) % 3); L.push({ m: de('mu' + v + ro, () => muroSeco(v + ro * 7, 2.9, 1.7, ro * 0.72)), x: q.x, y: alt(q.x, q.y) - 0.16, z: q.y, giro: q.giro, talla: 0.96 + ((q.i * 13) % 7) * 0.012, id: 'muro_seco' }); });
  O.cercas.forEach((q) => { const ro = (q.i * 3 + q.n) % 4 === 1, v = 1 + ((q.i * 5 + q.n) % 3); L.push({ m: de('ce' + v + (ro ? 'r' : ''), () => cercaPalos(v, 3.4, ro)), x: q.x, y: alt(q.x, q.y), z: q.y, giro: q.giro, talla: 1, id: 'cerca' }); });
  const PONE: Record<string, (q: Talla, x: number, y: number, z: number) => Molde | void> = {
    // el árbol de la llegada: la rama pasa por encima del camino, con los tres que comieron de lo que no era suyo
    arbol: (q, x, y, z) => { const a = arbol(q.v ?? 501, { alto: q.alto ?? 21, r: q.r ?? 1.7, ramas: 9, torcido: 0.62, niveles: calidad.movil ? 3 : 4, brazo: !q.sin, viento: q.viento ?? 0.7, quemado: q.quemado }), gi = q.giro ?? 0, t = q.talla ?? 1; for (const c of (q.cuelga === 0 ? [] : a.cuelga ?? [])) { const p = gira(c as V3, x, y - 0.3, z, gi, t); M.colgar.push({ x: p[0], y: p[1], z: p[2], n: M.colgar.length }); } return a; },
    horca: (q, x, y, z) => { const h = horcaTres(q.v ?? 5), gi = q.giro ?? 0; for (const c of h.puntos) { const p = gira(c, x, y, z, gi); M.colgar.push({ x: p[0], y: p[1], z: p[2], n: M.colgar.length }); } const l = gira(h.libre, x, y, z, gi), f = gira(h.farol, x, y, z, gi), a = g.movil(lazoVacio(3.4)), b = g.movil(farolColgado(4.4)); mece.push({ q: a, x: l[0], y: l[1], z: l[2], f: 1.1, a: 0.16 }, { q: b, x: f[0], y: f[1], z: f[2], f: 0.8, a: 0.05 }); LU.push({ x: f[0], y: f[2], h: f[1] - y, r: 19, c: [19, 8.8, 2.7], sombra: 8, baile: 0.45, y0: y }); return h.m; },
    costillas: (q) => costillar(q.v ?? 1, q.w, q.h, q.falta ?? 0), platos: (q) => platoRoto(q.v ?? 1), mirador: (q) => mirador(q.v ?? 1, q.l ?? 9), soga: (q) => sogaAlAgua(q.v ?? 1, q.lejos ?? 5.4, q.hondo ?? 1.1),
    juncos: (q) => de('ju' + (q.v ?? 1), () => juncos(q.v ?? 1)),
    muerto: (q) => { M.z.objetos.push({ id: 'par_cadaver', v: q.como, cx: q.x, cy: q.y, hw: 1, hh: 1, bloquea: false, capa: 'vida' } as any); },
    farolito: () => { const a = farolColgado(0.01); for (let i = 1; i < a.p.length; i += 3) a.p[i] += 0.5; return a; },
    silla: (q) => { const k = new Cantero((q.v ?? 1) * 11); silla(k, [0, 0, 0], [0, 1], !!q.tumbada); return k.m; }, };
  for (const q of O.tallas) { const x = q.x + 0.5, z = q.y + 0.5, y = alt(x, z) + (q.alza ?? 0), r = PONE[q.que]?.(q, x, y, z); if (r) L.push({ m: r, x, y: y - (q.que === 'arbol' ? 0.3 : 0), z, giro: q.giro ?? 0, talla: q.talla ?? 1, id: q.que === 'arbol' ? 'arbol' : 'm3_campo' }); }
  sumarMoldes(M.pz, L, 24);
  // lo que se ve lejos
  const FA = O.lejos.map((q) => { const mo = q.que === 'molino', { m: a, fuegos } = mo ? { m: torreMolino(1777).m, fuegos: [] as V3[] } : abadiaLejos(7); return { q, as: mo ? g.movil(crece(aspasMolino(1777), q.talla)) : null, p: g.movil(crece(a, q.talla)), fuegos, humo: 0, x: q.x, z: q.y, ve: false }; }), A = M.ambiente as any, b0 = A.barranco ?? 0; if (O.valle !== undefined) { A.barranco = O.valle; A.bajo.set(-1.7, -8.6, 1); } let sop = 0;
  return { m,
    paso(dt, j) { const h = j.heroe, T = M.tiempo, ll = M.llamas, V = M.vientoAhora; if (O.valle !== undefined) { let k = O.valle; for (const q of O.valles) k += (q.k - k) * (1 - ss(q.r * 0.6, q.r, Math.hypot(h.x - q.x, h.y - q.y))); A.barranco += (k - A.barranco) * Math.min(1, dt * 1.5 || 1); } void b0; sop += dt;
      for (const q of mece) { if (Math.abs(q.x - h.x) + Math.abs(q.z - h.y) > 60) continue; const w = Math.hypot(V[0], V[1]), a = q.a * (0.6 + w * 0.5); q.q.pon(q.x, q.y, q.z, 0.5 + Math.sin(T * q.f * 0.37 + q.x) * 0.5, Math.sin(T * q.f + q.x) * a, Math.sin(T * q.f * 0.83 + 1) * a * 0.7); }
      for (const q of LU) if (q.llama && Math.abs(q.x - h.x) + Math.abs(q.y - h.y) < 46) ll.pon(q.x, q.y0 + q.h - q.llama * 0.5, q.y, q.llama, (q.x * 3.7) % 1, q.clase ?? 0, 1);
      for (const e of FA) { const q = e.q, d = Math.hypot(h.x - q.de[0], h.y - q.de[1]); e.ve = d < q.r; e.p.o.visible = e.ve; if (!e.ve) { if (e.as) e.as.o.visible = false; continue; } e.x = q.x + (h.x - q.de[0]) * q.sigue; e.z = q.y + (h.y - q.de[1]) * q.sigue; e.p.pon(e.x, q.alto, e.z, q.giro); if (e.as) { const s = 0.7071 * MOLINO.sale * q.talla; e.as.o.visible = true; e.as.pon(e.x + s, q.alto + MOLINO.eje * q.talla, e.z + s, Math.PI / 4, -0.06, -T * 0.4); } e.fuegos.forEach((f, i) => { const p = gira(f, e.x, q.alto, e.z, q.giro, q.talla); ll.pon(p[0], p[1], p[2], (i ? 0.3 : 0.46) * (0.9 + 0.1 * Math.sin(T * 3 + i)), i * 0.37, 0, 1); });
        e.humo -= dt; if (e.humo <= 0 && e.fuegos.length) { e.humo = calidad.movil ? 0.9 : 0.42; const p = gira(e.fuegos[Math.floor(R() * e.fuegos.length)], e.x, q.alto, e.z, q.giro, q.talla); M.poder.nubes.echa({ x: p[0], y: p[1] + 0.9, z: p[2], r: 0.5, dur: 6.5, cl: NUBE.humo, k: 0.5, crece: 2.6, vx: V[0] * 0.3 + 0.16, vy: 0.66, vz: V[1] * 0.3 - 0.12, lento: 0.05 }); }
        if (q.fila) { const n = q.cuantas ?? 9, F = q.fila; for (let i = 0; i < n; i++) { const t = ((T * 0.0085 + i * 0.047) % 1) * (F.length - 1), c = Math.min(F.length - 2, Math.floor(t)), f = t - c, a = F[c], b = F[c + 1], k = Math.min(1, Math.min(t, F.length - 1 - t) * 3); ll.pon(a[0] + (b[0] - a[0]) * f + (h.x - q.de[0]) * q.sigue, a[2] + (b[2] - a[2]) * f + Math.sin(T * 5 + i * 2) * 0.05, a[1] + (b[1] - a[1]) * f + (h.y - q.de[1]) * q.sigue, 0.15 * k + 0.02, (i * 0.31) % 1, 3, 1); } } }
    },
    luces(L1: Luz[], hx, hz) { LU.forEach((q, i) => { const d = Math.hypot(q.x - hx, q.y - hz); if (d < 46) L1.push({ x: q.x, y: q.y0 + q.h + (q.llama ? 0.5 : 0), z: q.y, r: q.r, c: q.c, sombra: q.sombra ?? 0, baile: q.baile ?? 0.5, id: 2300 + i }); }); FA.forEach((e, i) => { if (e.ve && e.fuegos.length) { const p = gira([-1, 2.2, 3.4], e.x, e.q.alto, e.z, e.q.giro, e.q.talla); L1.push({ x: p[0], y: p[1], z: p[2], r: 11 * e.q.talla, c: [3.4, 1.4, 0.36], baile: 0.8, id: 2290 + i }); } }); } };
};

// ------------------------------------------------------------------ el puesto de más: siete que salieron, siete platos, y uno que no tiene ceniza
interface Mesa { vistos: Set<string>; comidos: Set<string>; total: number }
const mesaDe = (g: Guion): Mesa => (g.P!.extra.puestos ??= { vistos: new Set(), comidos: new Set(), total: g.P!.mecs.filter((q) => q.tipo === 'puesto').length });
HACE.puesto = (g, m): Cosa => {
  const M = g.M, D = m.dato ?? {}, x = m.cx + 0.5, z = m.cy + 0.5, y = M.t.altura(x, z), gi: number = D.giro ?? 0, P = puestoServido(D.v ?? 1, { polvo: D.polvo ?? 0.8, banco: D.banco }), E = mesaDe(g); sumarMoldes(M.pz, [{ m: P.m, x, y, z, giro: gi, talla: 1, id: 'm3_puesto' }]); const V = gira(P.vela, x, y, z, gi), S = gira(P.silla, x, y, z, gi), Q = gira(P.plato, x, y, z, gi);
  const o = g.tocable(m, S[0], S[2], D.nombre ?? ['Un puesto servido (el pan es de hoy)', 'A place laid (the bread is fresh)'], [-50, -64, 50, 16], 2); let t = 0, sube = 0, viva = m.e === 2 ? 0 : 1;
  return { m,
    // comer cura del todo, y no era para uno: la vela se apaga y el octavo plato de la Mesa no se sirve
    toca(j) { if (viva < 1) return; viva = 0.999; E.comidos.add(m.id); E.vistos.add(m.id); m.e = 2; o.tag = undefined; const h = j.heroe; h.vida = h.vidaMax; (h as any).mana = (h as any).manaMax ?? (h as any).mana; g.suena('beber', S[0], S[2], 0.8, 0.8); M.luz(Q[0], Q[1] + 1, Q[2], 9, [8, 5, 2], 0.8, 6); msg(j, ['Estaba bueno. No era para ti.', 'It was good. It was not meant for you.'], '#d8b890'); },
    paso(dt, j) { const h = j.heroe, d = Math.hypot(h.x - S[0], h.y - S[2]); if (d > 48) return; if (viva > 0 && viva < 1) { viva = Math.max(0, viva - dt * 1.6); if (!viva) for (let i = 0; i < 5; i++) M.poder.nubes.echa({ x: V[0], y: V[1] + 0.2, z: V[2], r: 0.14, dur: 2.4, cl: NUBE.humo, k: 0.4, crece: 0.6, vy: 0.7 + i * 0.12 }); }
      if (viva > 0) { sube = Math.max(0, sube - dt * 0.5); M.llamas.pon(V[0], V[1] - 0.06, V[2], (0.15 + 0.11 * sube) * viva, (x * 3.7) % 1, 3, 1); } if (E.vistos.has(m.id)) return; if (d < 3.6) t += dt; else t = 0; if (t < 0.9) return; E.vistos.add(m.id); m.e = 1; sube = 1; g.suena('campanilla', V[0], V[2], 0.34, 0.52 + E.vistos.size * 0.05); g.di(D.dice, '#d8c8a0'); void j; },
    luces(L: Luz[], hx, hz) { if (viva <= 0 || Math.hypot(V[0] - hx, V[2] - hz) > 44) return; const k = viva * (1 + 0.5 * sube); L.push({ x: V[0], y: V[1] + 0.75, z: V[2] + 0.1, r: 11, c: [6.6 * k, 3.3 * k, 1.15 * k], sombra: 4, baile: 0.55, id: 2320 + m.cx % 40 }); } };
};
/** La Mesa: una llama en el candelabro por cada puesto que uno vio y dejó como estaba. Con los siete, el octavo plato echa humo. */
HACE.octavo = (g, m): Cosa => {
  const M = g.M, D = m.dato ?? {}, x = m.cx + 0.5, z = m.cy + 0.5, y = M.t.altura(x, z), T8 = mesaOcho(31), E = mesaDe(g); sumarMoldes(M.pz, [{ m: T8.m, x, y, z, giro: 0, talla: 1, id: 'm3_mesa8' }]); const hace = (roto: boolean): Molde => { const k = new Cantero(5); cubierto(k, 0, 0, 0, { polvo: 0, roto, jarro: !roto }); return k.m; }, sano = g.movil(hace(false)), roto = g.movil(hace(true)), P: V3 = [x + T8.octavo[0], y + T8.octavo[1], z + T8.octavo[2]], S: V3 = [x + T8.asientos[0][0], y, z + T8.asientos[0][2]]; let va = 0, humo = 0, dijo = 0;
  return { m, paso(dt, j) { const h = j.heroe, d = Math.hypot(h.x - x, h.y - z); if (d > 48) return; const mal = E.comidos.size > 0, n = E.vistos.size - E.comidos.size; sano.o.visible = !mal; roto.o.visible = mal; sano.pon(P[0], P[1], P[2], 1.2); roto.pon(P[0], P[1], P[2], 1.2); va += (n - va) * Math.min(1, dt * 2); T8.brazos.forEach((b, i) => { const k = Math.max(0, Math.min(1, va - i)); if (k > 0.03) M.llamas.pon(x + b[0], y + b[1] - 0.05, z + b[2], 0.15 * k, i * 0.31 % 1, 3, 1); });
      const lleno = !mal && E.vistos.size >= E.total; if (lleno && (humo -= dt) <= 0) { humo = 0.22; M.poder.nubes.echa({ x: P[0], y: P[1] + 0.25, z: P[2], r: 0.16, dur: 1.9, cl: NUBE.vapor, k: 0.5, crece: 0.5, vy: 0.62, vx: rnd(-0.1, 0.1) }); }
      if (dijo || Math.hypot(h.x - S[0], h.y - S[2]) > 3.4) return; if (mal) { dijo = 1; msg(j, D.roto ?? ['El octavo plato está roto. Ya comiste.', 'The eighth plate is broken. You have already eaten.'], '#c8b088'); } else if (lleno) { dijo = 1; m.e = 1; h.vida = h.vidaMax; msg(j, D.dice, '#ffd08a'); g.suena('campanilla', P[0], P[2], 0.8, 0.5); M.luz(P[0], P[1] + 1.4, P[2], 15, [14, 8, 3], 1.6, 6); if (D.cofre) M.z.objetos.push({ id: 'cofre_noble', v: 'cerrado', cx: D.cofre[0], cy: D.cofre[1], hw: 1, hh: 1, bloquea: false, tag: 'cofre', capa: 'interactivo' } as any); } },
    luces(L: Luz[], hx, hz) { if (Math.hypot(x - hx, z - hz) > 44) return; const k = Math.min(1, va / 3); L.push({ x, y: y + 4.3, z, r: 9 + va, c: [1.1 + 5.4 * k, 1.1 + 2.3 * k, 1.5 - 0.3 * k], sombra: va > 0.5 ? 5 : 0, baile: 0.5, id: 2370 }); } };
};
export type { Juego };
