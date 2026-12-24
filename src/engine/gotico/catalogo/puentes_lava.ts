// Los puentes del Río de Lava (24 dic 2026). El de antes medía la mitad de lo que se camina (52 de largo y 17 de ancho, contra seis casillas por tres): el héroe
// subía y bajaba en el aire, al lado de la obra. Estos siguen justo la curva por la que el juego lo levanta (`sobrePuente` en render/escena.ts: 4 + 17 cos) y
// ocupan las tres casillas de paso. Lo alto va atrás (y negativa) y lo bajo adelante, que el que cruza se pinta después del puente.
//   piedra  arco de basalto con el tablero de losas partidas (en las juntas asoma lo caliente), pilas con cuernos, cadenas y la panza al rojo por la lava de abajo
//   hueso   la espina de un coloso tendida de orilla a orilla: vértebras, costillas que hacen de tablero y las de atrás, enteras, como una nave
import type { Arma, Pieza, V3 } from '../objeto';
import { MATERIALES } from '../materiales';
import { masa, hueso, bulto, ruido, type Comp } from '../render';
import { cadena, catenaria, craneoBestia, jit } from '../actos45';

const M = MATERIALES as any;
M.lv_sillar = { rampa: ['#0b0a0b', '#171516', '#252223', '#353132', '#474243', '#5b5554', '#716a67'], ruido: 0.5, escala: 0.3, patron: (p: V3) => (ruido(p[0] * 0.5, p[1] * 0.5, p[2] * 0.7) > 0.74 ? -0.14 : 0) };
M.lv_losa = { rampa: ['#0e0c0c', '#1c191a', '#2c2829', '#3e393a', '#524c4b', '#68605e', '#817875'], ruido: 0.55, escala: 0.35, patron: (p: V3) => (Math.abs(ruido(p[0] * 0.28 + 7, p[1] * 0.28, 2) - 0.5) < 0.018 ? -0.26 : 0) };
// (la panza y los estribos, alumbrados desde abajo: la misma piedra del color de la brasa)
M.lv_sillar_rojo = { rampa: ['#1a0a06', '#36140a', '#581f0d', '#7e2f12', '#a64518', '#cb6424', '#e88b3c'], ruido: 0.45, escala: 0.3 };
M.lv_junta = { rampa: ['#5a0e02', '#981f04', '#d43f08', '#f27014', '#ffa83a', '#ffd88a'], ruido: 0.1, escala: 0.3, emite: true };
M.lv_hueso = { rampa: ['#15100d', '#291f18', '#403226', '#594836', '#746048', '#90795d', '#ab9474'], ruido: 0.4, escala: 0.4, patron: (p: V3) => (ruido(p[0] * 0.35, p[1] * 0.35, p[2] * 0.35) > 0.72 ? -0.18 : 0) };
M.lv_hueso_rojo = { rampa: ['#2a110a', '#4e2012', '#76341b', '#a04e28', '#c66f3a', '#e29658'], ruido: 0.35, escala: 0.4 };
M.lv_hierro = { rampa: ['#0a0909', '#151313', '#221f1f', '#312d2c', '#433d3b', '#574f4c'], ruido: 0.3, escala: 0.4, brillo: 0.4 };

const L = 104, AN = 46, ARCO = 25;
/** El alto del tablero: la misma cuenta que levanta al héroe. */
const top = (x: number) => 4 + 17 * Math.cos((Math.min(1, Math.abs(x) / (L / 2)) * Math.PI) / 2);
const bajo = (x: number) => (Math.abs(x) < ARCO ? Math.sqrt(ARCO * ARCO - x * x) * 0.5 : 0);

export function puenteBasalto(a: Arma): Pieza[] {
  const ps: Pieza[] = [], n = 22, y0 = -AN / 2, y1 = AN / 2;
  // el cuerpo: dovelas de lado a lado. Lo que mira a la lava va con la piedra encendida, de abajo hacia arriba
  for (let i = 0; i < n; i++) {
    const xa = -L / 2 + (i / n) * L, xb = xa + L / n - 0.25, d = jit(a, 0.8), ta = top(xa) - 1.2, tb = top(xb) - 1.2, ba = bajo(xa), bb = bajo(xb), m = 5.4, cerca = Math.min(Math.abs(xa), Math.abs(xb)) < ARCO + 5;
    const corte = (z0a: number, z0b: number, z1a: number, z1b: number): V3[] => [[xa, y0 + d, z0a], [xb, y0 + d, z0b], [xa, y1 + d, z0a], [xb, y1 + d, z0b], [xa, y0 + d, z1a], [xb, y0 + d, z1b], [xa, y1 + d, z1a], [xb, y1 + d, z1b]];
    if (cerca) { const ma = Math.min(ta - 0.6, ba + m * (0.8 + a.r() * 0.4)), mb = Math.min(tb - 0.6, bb + m * (0.8 + a.r() * 0.4)); ps.push(a.poliedro(corte(ba, bb, ma, mb), { mat: 'lv_sillar_rojo', tono: -0.10 + jit(a, 0.05) }), a.poliedro(corte(ma, mb, ta, tb), { mat: 'lv_sillar', tono: jit(a, 0.05) })); }
    else ps.push(a.poliedro(corte(ba, bb, ta, tb), { mat: 'lv_sillar', tono: jit(a, 0.05) }));
  }
  // los sillares de la cara de acá, uno por uno (que no sea una pared lisa)
  for (let i = 0; i < 40; i++) { const x = (a.r() - 0.5) * (L - 10), t = top(x) - 2, b = Math.max(0.4, bajo(x) + 0.4), z = b + a.r() * Math.max(0, t - b - 3), w = 3 + a.r() * 3.4; if (t - b < 3.4) continue; const r = z - bajo(x) < 5 && Math.abs(x) < ARCO + 4; ps.push(a.caja(x, y1 + 0.3, z, w, 1.1, 2.4 + a.r() * 0.8, { mat: r ? 'lv_sillar_rojo' : 'lv_sillar', tono: (r ? -0.02 : 0.05) + jit(a, 0.06), giro: 0 })); }
  // el tablero: losas partidas, corridas y a distinta altura; en unas juntas asoma lo caliente
  const f = 15, c = 4; for (let i = 0; i < f; i++) for (let j = 0; j < c; j++) {
    const lx = (L - 2) / f, ly = (AN - 7) / c, x = -L / 2 + 1 + (i + 0.5) * lx, y = -(AN - 7) / 2 + (j + 0.5) * ly + (i % 2 ? 1.6 : -1.6), h = jit(a, 0.35), k = 0.42 + a.r() * 0.05, xa = x - lx * k, xb = x + lx * k, ya = y - ly * k, yb = y + ly * k, g = () => jit(a, 0.5);
    if (a.r() < 0.05) continue; const P = (X: number, Y: number, z: number): V3 => [X, Y, top(X) + z]; const e = [g(), g(), g(), g()];
    ps.push(a.poliedro([P(xa + e[0], ya, -1.4), P(xb, ya + e[1], -1.4), P(xa, yb + e[2], -1.4), P(xb + e[3], yb, -1.4), P(xa + e[0], ya, h), P(xb, ya + e[1], h + jit(a, 0.25)), P(xa, yb + e[2], h + jit(a, 0.25)), P(xb + e[3], yb, h)], { mat: 'lv_losa', tono: 0.02 + jit(a, 0.09) }));
  }
  for (let i = 0; i < 11; i++) { const x = (a.r() - 0.5) * (L - 18), y = (a.r() - 0.5) * (AN - 14), v = a.r() < 0.5, l = 2.4 + a.r() * 4; const P = (X: number, Y: number): V3[] => [[X, Y, top(X) - 1], [X, Y, top(X) + 0.22]]; const q = v ? [[x - 0.35, y - l], [x + 0.35, y - l], [x - 0.35, y + l], [x + 0.35, y + l]] : [[x - l, y - 0.35], [x - l, y + 0.35], [x + l, y - 0.35], [x + l, y + 0.35]]; ps.push(a.poliedro(q.flatMap(([X, Y]) => P(X, Y)), { mat: 'lv_junta', tono: -0.22 + jit(a, 0.12) })); }
  // los pretiles: el de atrás entero y alto con su albardilla, el de acá bajo y comido
  for (let i = 0; i < 19; i++) {
    const x = -L / 2 + 5 + i * ((L - 10) / 18), w = 4.6; if (Math.abs(Math.abs(x) - 26) < 2.4) continue;
    if (a.r() > 0.07) ps.push(a.caja(x, y0 + 2, top(x) - 1, w, 3.4, 6.4 + jit(a, 0.8), { mat: 'lv_sillar', tono: 0.03 + jit(a, 0.06), giro: jit(a, 2) }), a.caja(x, y0 + 2, top(x) + 5.2, w + 0.3, 4.6, 1.5, { mat: 'lv_losa', tono: 0.08 + jit(a, 0.05), giro: jit(a, 2) }));
    if (a.r() > 0.34) ps.push(a.caja(x, y1 - 1.6, top(x) - 1, w, 2.8, 2 + a.r() * 2, { mat: 'lv_sillar', tono: 0.06 + jit(a, 0.06), giro: jit(a, 5) }));
  }
  // las pilas: atrás altas con su cráneo de cuernos y las cadenas; adelante, muñones con una argolla
  const pila = (x: number, y: number, h: number, craneo: boolean) => { ps.push(a.caja(x, y, 0, 7.4, 6.6, top(x) + 1, { mat: 'lv_sillar', tono: -0.02 })); for (let k = 0; k < Math.ceil(h / 4); k++) ps.push(a.caja(x + jit(a, 0.25), y + jit(a, 0.25), top(x) + 0.6 + k * 4, 6.4 - k * 0.25, 5.6 - k * 0.2, 3.8, { mat: 'lv_sillar', tono: 0.04 + jit(a, 0.05), giro: jit(a, 3) })); const z = top(x) + 0.6 + Math.ceil(h / 4) * 4; ps.push(a.caja(x, y, z - 0.2, 8, 7.2, 1.6, { mat: 'lv_losa', tono: 0.08 })); if (craneo) craneoBestia(a, ps, [x, y, z + 3.6], 3.1, 45, { cuernos: 'demonio', mat: 'lv_hueso', ojos: 'lava' }); return z; };
  const T: V3[] = []; for (const x of [-50, -26, 26, 50]) { const h = Math.abs(x) > 40 ? 10 : 15, z = pila(x, y0 + 1.6, h, Math.abs(x) < 40); T.push([x, y0 + 1.6, z - 2.4]); }
  for (let i = 0; i < 3; i++) cadena(a, ps, catenaria(T[i], T[i + 1], i === 1 ? 9 : 4, i === 1 ? 14 : 8), 2.5, 0.62, 'lv_hierro');
  for (const x of [-50, 50]) pila(x, y1 - 1.4, 4, false);
  // cascajo al pie de los estribos y el hilo al rojo donde la piedra toca la lava
  for (let i = 0; i < 14; i++) { const s = a.r() < 0.5 ? -1 : 1, x = s * (L / 2 - 2 - a.r() * 16), y = (a.r() < 0.35 ? y0 - 3 : y1 + 1.5) + jit(a, 2.4); ps.push(a.elipsoide(x, y, 0.6, 1.2 + a.r() * 1.8, 1.1 + a.r() * 1.4, 0.9 + a.r() * 1.2, { mat: 'lv_sillar', tono: jit(a, 0.08), giro: a.r() * 180 })); }
  for (const s of [-1, 1]) ps.push(a.poliedro([[s * ARCO, y1 + 0.2, 0], [s * (ARCO + 9), y1 + 0.2, 0], [s * ARCO, y1 + 0.9, 0], [s * (ARCO + 9), y1 + 0.9, 0], [s * ARCO, y1 + 0.2, 0.9], [s * (ARCO + 5), y1 + 0.2, 0.7]], { mat: 'lv_junta', tono: -0.3 }));
  return ps;
}

export function puenteEspina(a: Arma): Pieza[] {
  const ps: Pieza[] = [], y0 = -AN / 2, y1 = AN / 2, H = 'lv_hueso', R = 'lv_hueso_rojo';
  // dos fémures por debajo, de orilla a orilla, que cargan todo (se ven entre costilla y costilla, encendidos por la lava)
  for (const y of [-13, 13]) for (let i = 0; i < 7; i++) { const xa = -L / 2 + 2 + i * ((L - 4) / 7), xb = xa + (L - 4) / 7; ps.push(masa([hueso([xa, y, Math.max(1.6, top(xa) - 5.2)], [xb, y, Math.max(1.6, top(xb) - 5.2)], 2.3, 2.3)], { mat: Math.abs((xa + xb) / 2) < 30 ? R : H, tono: -0.12 })); }
  // la espina al medio: vértebra por vértebra, con la apófisis roma, y de cada una salen sus dos costillas echadas hacia atrás: por ahí se camina
  const n = 18; for (let i = 0; i < n; i++) {
    const x = -L / 2 + 3.5 + i * ((L - 9) / (n - 1)), z = top(x) - 2.1, pe = (top(x + 1) - top(x - 1)) / 2, lado = i % 6 === 4 ? (a.r() < 0.5 ? -1 : 1) : 0;
    ps.push(masa([bulto([x, 0, z], [2.7, 4.4, 2.5]), bulto([x + 0.6, 0, z + 1.5], [1.5, 1.7, 1.3]), hueso([x, -3, z], [x + 0.8, -6.4, z + 0.5], 1.7, 1), hueso([x, 3, z], [x + 0.8, 6.4, z + 0.5], 1.7, 1)], { mat: H, suave: 1.1, tono: 0.05 + jit(a, 0.05) }));
    for (const s of [-1, 1]) {
      const roto = lado === s, q = (u: number): V3 => { const X = x + 0.6 + u * u * 5.2; return [X, s * (3.6 + u * (AN / 2 - 4.6)), top(X) - 1.9 + Math.sin(u * Math.PI) * 0.7 - u * u * 0.6]; }, cs: Comp[] = [], N = 5, fin = roto ? 2 + (a.r() < 0.5 ? 1 : 0) : N, r0 = 1.9 + jit(a, 0.25);
      for (let k = 0; k < fin; k++) cs.push(hueso(q(k / N), q((k + 1) / N), r0 - (k / N) * 0.6, r0 - ((k + 1) / N) * 0.6)); if (!roto) cs.push(bulto(q(1), [1.7, 1.5, 1.5]));
      ps.push(masa(cs, { mat: H, suave: 0.7, tono: jit(a, 0.12) - (Math.abs(pe) > 0.4 ? 0.02 : 0) }));
    }
  }
  // omóplatos tendidos donde faltan costillas, y ceniza que se juntó encima
  for (const [x, y, g] of [[-31, 11, 20], [6, -12, -30], [34, 12, 160], [-9, 10, 80]] as [number, number, number][]) { const c = Math.cos((g * Math.PI) / 180), d = Math.sin((g * Math.PI) / 180), P = (u: number, v: number, z: number): V3 => { const X = x + u * c - v * d, Y = y + u * d + v * c; return [X, Y, top(X) + z]; }; ps.push(a.poliedro([P(-6, -1.6, -0.5), P(-5, 2.6, -0.5), P(5.4, 4.6, -0.5), P(6, -4.4, -0.5), P(-6, -1.6, 0.3), P(-5, 2.6, 0.3), P(5.4, 4.6, 0.2), P(6, -4.4, 0.2)], { mat: H, tono: 0.09 + jit(a, 0.05) }), a.poliedro([P(-5, 0, 0.2), P(5, 0.6, 0.1), P(5, 1.4, 0.1), P(-5, 0.9, 0.2), P(0, 0.6, 1.5)], { mat: H, tono: 0.02 })); }
  // las costillas de atrás suben y se cierran como la nave de una iglesia; las de acá están partidas
  for (let i = 0; i < 9; i++) {
    const x = -L / 2 + 8 + i * ((L - 16) / 8), z = top(x) - 1, h = 25 - Math.abs(i - 4) * 2.4 + jit(a, 2), cs: Comp[] = [], N = 7; let p: V3 = [x, y0 + 1.2, z]; const rota = i === 2 || i === 7 ? 4 : N;
    for (let k = 1; k <= rota; k++) { const u = k / N, q: V3 = [x + jit(a, 0.25) + u * 1.2, y0 + 1.2 - Math.sin(u * Math.PI * 0.62) * 6.5 + u * u * 13, z + h * Math.sin(u * Math.PI * 0.52)]; cs.push(hueso(p, q, 1.9 - u * 1.05, 1.9 - (u + 1 / N) * 1.05)); p = q; }
    ps.push(masa(cs, { mat: H, suave: 0.6, tono: 0.03 + jit(a, 0.05) }));
    if (i % 2 === 0) { const f = 3 + a.r() * 3.4; ps.push(masa([hueso([x + 3, y1 - 1.4, z], [x + 3.4, y1 + 1.4, z + f], 1.7, 1.1)], { mat: H, tono: jit(a, 0.05) })); }
  }
  // tendones secos que atan costilla con costilla, y el cráneo del coloso en la orilla de allá
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const x = s * (8 + i * 9), z = top(x) - 0.4, w = s * (8 + (i + 1) * 9); ps.push(a.palo([x, y1 - 3, z - 0.6], [w, y1 - 3 + jit(a, 1.5), top(w) - 1], 0.42, { mat: 'inf2_vena' }), a.palo([x, y0 + 4, z - 0.6], [w, y0 + 4 + jit(a, 1.5), top(w) - 1], 0.42, { mat: 'inf2_vena' })); }
  craneoBestia(a, ps, [-L / 2 - 3, y0 + 4, 9], 8.6, 45, { cuernos: 'demonio', mat: H, colmillos: true, incl: 8, ojos: 'negro' });
  for (let i = 0; i < 9; i++) { const s = a.r() < 0.5 ? -1 : 1; ps.push(a.elipsoide(s * (L / 2 - a.r() * 10), y1 + jit(a, 3), 0.6, 1 + a.r() * 1.6, 0.9 + a.r(), 0.8 + a.r() * 0.9, { mat: i % 3 ? H : 'lv_sillar', tono: jit(a, 0.08), giro: a.r() * 180 })); }
  return ps;
}
