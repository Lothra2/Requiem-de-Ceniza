import { registrar, type Arma, type Pieza, type V3 } from '../objeto';
import { girarPiezas } from '../render';

// Los umbrales del mundo (23 dic 2026, Rick: "Haz los portales increíbles"). Un arco gótico en ruina parado de cara a la cámara, con la piedra de cada tierra: dos
// jambas de columnillas con su basa y su capitel, el arco apuntado de dovelas con su moldura, el lado derecho roto y las dovelas que faltan flotando
// (`umbral_dovela`, sueltas para que el juego las mueva), runas talladas que arden y lo que esa tierra le hizo encima. Adentro va la herida viva
// (render/portal_vivo.ts). Medido contra la gente: la luz del arco mide 52 x 98 puntos, el héroe 77 a 90.
const ESTILOS = ['paramo', 'cementerio', 'desierto', 'nieve', 'selva', 'infierno', 'ahogada', 'celestial'] as const;
type Estilo = (typeof ESTILOS)[number];
const ROCA: Record<Estilo, string> = { paramo: 'bor_paramo', cementerio: 'bor_cementerio', desierto: 'bor_desierto', nieve: 'bor_nieve_roca', selva: 'bor_selva', infierno: 'bor_infierno', ahogada: 'bor_ahogada', celestial: 'bor_celestial' };
const RUNA: Record<Estilo, string> = { paramo: 'dec_runa_verde', cementerio: 'dec_runa_fria', desierto: 'dec_runa_oro', nieve: 'dec_runa_fria', selva: 'dec_runa_verde', infierno: 'dec_brasa', ahogada: 'dec_runa_fria', celestial: 'dec_runa_oro' };
/** (medidas en el plano del arco: `A` media luz, `Z0` donde arranca el arco, `R` el radio de cada lado; un punto de pantalla son 0,707 a lo ancho y 0,816 a lo alto) */
const A0 = 18.6, Z0 = 45, G = 8.4;
/** El centro de una dovela del arco apuntado: `s` lado (-1 izquierdo, 1 derecho), `t` de 0 (arranque) a 1 (clave). */
function dovela(s: number, t: number, R: number) { const aMax = Math.acos(A0 / (2 * A0)), an = t * aMax, r = 2 * A0 + R; return { x: s * (Math.cos(an) * r - A0), z: Z0 + Math.sin(an) * r, an }; }
function piedraDe(a: Arma, s: number, t: number, mat: string, tono: number, ancho = 10.4): Pieza[] {
  const an = dovela(s, t, 0).an, inc = s * an, si = Math.sin(inc), co = Math.cos(inc); // (el eje x de la piedra es radial; su base va corrida por el giro)
  const c = (r: number, g: number, p: number, w: number, to: number) => { const q = dovela(s, t, r); return a.caja(q.x + si * w / 2, 0, q.z - co * w / 2, g, p, w, { mat, tono: to, incl: (inc * 180) / Math.PI, inclEje: 'y' }); };
  return [c(G / 2 + 0.6, G, 11, ancho - 0.7, tono), c(1.4, 2.8, 13.6, ancho - 0.2, tono + 0.09), c(G + 0.4, 2.2, 14.2, ancho, tono - 0.05), c(G * 0.5 + 0.6, 1.6, 12.2, ancho - 0.5, tono + 0.05)];
}
function arco(a: Arma, e: Estilo): Pieza[] {
  const ps: Pieza[] = [], mat = ROCA[e], t = (k = 0.14) => (a.r() - 0.5) * k, X = A0 + G / 2 + 0.6;
  for (const s of [-1, 1]) {
    const x = s * X;
    // la basa: dos gradas y el bocel; el núcleo y tres columnillas al frente
    ps.push(a.caja(x + s * 1.6, 0, 0, 20, 18, 5, { mat, tono: -0.1 + t(0.06) }), a.caja(x + s * 1.6, 0, 5, 17.4, 15.4, 4, { mat, tono: 0.02 }), a.caja(x, 0, 9, 12.6, 13.4, 2, { mat, tono: 0.1 }));
    for (let i = 0, z = 11; z < Z0 - 6; i++, z += 8.2) ps.push(a.caja(x, -0.6, z, 8.8, 9.6, 7.6, { mat, tono: -0.12 + t() }));
    for (const [dx, dy, r] of [[-3.6, 4.2, 2.1], [0, 5.4, 2.4], [3.6, 4.2, 2.1]] as [number, number, number][]) { ps.push(a.cilindro(x + dx, dy, 10, r + 0.7, 2.4, { mat, tono: 0.08 }), a.cilindro(x + dx, dy, 12, r, Z0 - 17, { mat, tono: 0.03 + t(0.06) }), a.cilindro(x + dx, dy, Z0 * 0.56, r + 0.7, 1.8, { mat, tono: 0.1 })); }
    // el capitel: collarino, cesto de hojas y ábaco
    ps.push(a.caja(x, 0.4, Z0 - 6, 11, 12.4, 1.6, { mat, tono: 0.1 }), a.caja(x, 0.4, Z0 - 4.6, 12.4, 13.6, 3, { mat, tono: -0.02 }), a.caja(x + s * 1.8, 0.4, Z0 - 1.8, 18.6, 16, 2.6, { mat, tono: 0.13 }));
    for (const dx of [-4.6, 0, 4.6]) ps.push(a.elipsoide(x + dx, 6.6, Z0 - 3.2, 1.7, 1.5, 2.1, { mat, tono: 0.08 }));
    // tres runas talladas en la basa y en el fuste, que arden
    for (const [z, h] of [[2, 2.6], [Z0 * 0.36, 5], [Z0 * 0.74, 4]] as [number, number][]) { ps.push(a.caja(x, z < 5 ? 9.2 : 7.7, z, 1.3, 0.7, h, { mat: RUNA[e] })); if (z > 5) ps.push(a.caja(x + (s > 0 ? 1.2 : -1.2), 7.7, z + h * 0.55, 1.8, 0.7, 1.1, { mat: RUNA[e] })); }
  }
  // el arco: el lado izquierdo entero hasta la clave; el derecho roto después de la tercera
  for (let i = 0; i < 6; i++) ps.push(...piedraDe(a, -1, (i + 0.5) / 6.2, mat, t(0.16)));
  for (let i = 0; i < 3; i++) ps.push(...piedraDe(a, 1, (i + 0.5) / 6.2, mat, t(0.16), i === 2 ? 8 : 10.4));
  // la clave con su cara gastada, vencida hacia el lado roto
  { const z = Z0 + Math.sin(Math.acos(0.5)) * (2 * A0 + G / 2) + 1; ps.push(a.poliedro([[-5.4, -7, z + 8], [4.2, -7, z + 9], [4.2, 7.4, z + 9], [-5.4, 7.4, z + 8], [-3.2, -7, z - 6], [2.6, -7, z - 5], [2.6, 7.4, z - 5], [-3.2, 7.4, z - 6]] as V3[], { mat, tono: 0.07 }), a.elipsoide(-0.5, 7.6, z + 2.4, 3.1, 1.7, 3.9, { mat, tono: 0.13 }), a.elipsoide(-1.8, 9, z + 3.2, 0.8, 0.7, 0.7, { mat: RUNA[e] }), a.elipsoide(0.9, 9, z + 3.2, 0.8, 0.7, 0.7, { mat: RUNA[e] }), a.caja(-0.5, 9, z + 0.2, 1.8, 0.7, 0.9, { mat, tono: -0.35 }), a.caja(-0.6, 0, z + 8.6, 6, 6, 3, { mat, tono: 0.02 }), a.poliedro([[-3.2, -2.6, z + 11.4], [2, -2.6, z + 11.4], [2, 2.6, z + 11.4], [-3.2, 2.6, z + 11.4], [-0.6, 0, z + 21]] as V3[], { mat, tono: 0.08 })); }
  // los pináculos: el izquierdo entero, el derecho partido
  ps.push(a.caja(-X - 6.4, 0, Z0 + 1, 7, 7.6, 13, { mat, tono: t() }), a.caja(-X - 6.4, 0, Z0 + 14, 8.8, 9.4, 1.8, { mat, tono: 0.1 }), a.poliedro([[-X - 9.8, -3.4, Z0 + 15.8], [-X - 3, -3.4, Z0 + 15.8], [-X - 3, 3.4, Z0 + 15.8], [-X - 9.8, 3.4, Z0 + 15.8], [-X - 6.4, 0, Z0 + 36]] as V3[], { mat, tono: 0.04 }), a.esfera(-X - 6.4, 0, Z0 + 36, 1.7, { mat, tono: 0.12 }));
  ps.push(a.caja(X + 6, 0, Z0 + 1, 7, 7, 7 + a.r() * 3, { mat, tono: t() }), a.caja(X + 6.6, -1, Z0 + 8, 4.6, 5, 4, { mat, tono: 0.05, giro: 14 }));
  // lo que cayó al pie
  for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1; ps.push(a.caja(s * (X + 6 + a.r() * 9), 3 + a.r() * 9, 0, 3.4 + a.r() * 4.4, 3 + a.r() * 3.6, 2.4 + a.r() * 3, { mat, giro: a.r() * 90, tono: t(0.2) })); }
  // lo de cada tierra
  if (e === 'paramo' || e === 'selva') { for (let i = 0; i < 7; i++) { const s = i % 2 ? 1 : -1, x = s * (X + (a.r() - 0.5) * 12); ps.push(a.elipsoide(x, a.r() * 5, i < 4 ? Z0 + 0.8 : 10, 4 + a.r() * 3, 3.6, 1.5, { mat: 'bor_musgo', giro: a.r() * 180 })); }
    if (e === 'selva') for (let i = 0; i < 6; i++) { const q = dovela(i % 2 ? 1 : -1, 0.1 + a.r() * 0.45, G * 0.4); let p: V3 = [q.x, 6.4, q.z]; for (let k = 0; k < 4; k++) { const n: V3 = [p[0] + (a.r() - 0.5) * 3, 6.8, p[2] - 7 - a.r() * 6]; ps.push(a.palo(p, n, 0.9 - k * 0.14, { mat: 'bor_musgo' })); p = n; } } }
  else if (e === 'nieve') { for (const s of [-1, 1]) { ps.push(a.elipsoide(s * X, 0.6, 6, 9.6, 9.8, 2.4, { mat: 'bor_nieve' })); } for (let i = 0; i < 5; i++) { const q = dovela(-1, 0.12 + i * 0.17, G + 0.6); ps.push(a.elipsoide(q.x, 0, q.z, 4.6, 7, 1.9, { mat: 'bor_nieve' })); } for (let i = 0; i < 9; i++) { const q = dovela(i < 6 ? -1 : 1, 0.06 + (i % 6) * 0.14, 0.4), l = 3 + a.r() * 8; ps.push(a.palo([q.x, 2 + a.r() * 5, q.z], [q.x, 3, q.z - l], 1.1, { r1: 0.15, mat: 'bor_nieve' })); } }
  else if (e === 'infierno') { for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1; ps.push(a.caja(s * (X + (a.r() - 0.5) * 6), 7.6, 12 + a.r() * 26, 1.2, 0.8, 7 + a.r() * 8, { mat: 'dec_brasa', incl: (a.r() - 0.5) * 34, inclEje: 'y' })); } for (const [x, z, h] of [[-X - 5, 10, 13], [X + 6, 9, 11], [X + 3, Z0 + 10, 12]] as V3[]) ps.push(a.palo([x, 0, z], [x + (x > 0 ? 7 : -7), 0, z + h], 2, { r1: 0.25, mat, tono: -0.2 })); }
  else if (e === 'ahogada') { for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1; ps.push(a.elipsoide(s * (X + (a.r() - 0.5) * 11), 6 + a.r() * 2.4, 2 + a.r() * 24, 1.6, 1.4, 1.5, { mat: 'bor_percebe' })); } for (let i = 0; i < 5; i++) { const q = dovela(i % 2 ? 1 : -1, 0.08 + a.r() * 0.4, 0.6); let p: V3 = [q.x, 6.6, q.z]; for (let k = 0; k < 4; k++) { const n: V3 = [p[0] + (a.r() - 0.5) * 2.4, 6.9, p[2] - 5 - a.r() * 5]; ps.push(a.palo(p, n, 1.1 - k * 0.2, { mat: 'bor_musgo', tono: -0.15 })); p = n; } } }
  else if (e === 'celestial') { for (const s of [-1, 1]) ps.push(a.caja(s * X, 0.4, Z0 - 2.4, 15.6, 16.6, 1, { mat: 'bor_oro' }), a.caja(s * X, 0, 8.6, 13.6, 14.4, 1, { mat: 'bor_oro' })); for (let i = 0; i < 6; i++) { const q = dovela(-1, (i + 0.5) / 6.2, 1.6); ps.push(a.elipsoide(q.x, 7.4, q.z, 1.3, 0.9, 1.3, { mat: 'bor_oro' })); } }
  else if (e === 'desierto') { for (const s of [-1, 1]) ps.push(a.elipsoide(s * (X + 3), 5, 0.6, 15, 10, 4.2, { mat: 'bor_desierto', tono: 0.08 }), a.caja(s * X, 7.8, Z0 * 0.56 + 2.4, 9.6, 0.6, 4, { mat: 'dec_runa_oro', tono: -0.1 })); }
  else { for (const [x, z] of [[-X - 4, 11], [X + 4, 11], [X - 1, 11]] as [number, number][]) { ps.push(a.cilindro(x, 8.4, 0, 1.5, 4 + a.r() * 3, { mat: 'ar_cera', tono: 0.1 })); void z; } ps.push(a.palo([X - 2, 7, Z0 - 2], [X - 2.6, 7.2, Z0 - 16], 0.7, { mat: 'bor_cementerio', tono: -0.3 })); }
  return ps;
}
const aCamara = (a: Arma, ps: Pieza[]): Pieza[] => [...girarPiezas(ps, -45), a.caja(0, 0, -80, 900, 900, 80, { mat: 'roca', resta: true })];
registrar({ id: 'umbral_arco', nombre: ['Umbral en ruinas', 'Ruined threshold'], tema: 'comun', variantes: [...ESTILOS], huella: [3, 3], bloquea: false,
  armar: (v, _f, a) => { let n = 0; for (const c of v) n += c.charCodeAt(0); for (let i = n % 23; i > 0; i--) a.r(); return aCamara(a, arco(a, v as Estilo)); } });
registrar({ id: 'umbral_dovela', nombre: ['Dovela suelta', 'Loose voussoir'], tema: 'comun', variantes: ESTILOS.flatMap((e) => [0, 1, 2, 3].map((i) => `${e}_${i}`)), huella: [1, 1], bloquea: false,
  armar: (v, _f, a) => { const i = +v.slice(-1), e = v.slice(0, -2) as Estilo, mat = ROCA[e]; let n = 0; for (const c of v) n += c.charCodeAt(0); for (let q = n % 19; q > 0; q--) a.r(); const w = [10.4, 8.6, 7, 4.6][i], g = [G, G * 0.9, G * 0.72, 4.4][i], gi = [18, -26, 40, 12][i];
    const ps = [a.caja(0, 0, 12 - w / 2, g, i === 3 ? 4.6 : 11, w, { mat, tono: (a.r() - 0.5) * 0.12, incl: gi, inclEje: 'y', giro: (a.r() - 0.5) * 22 })]; if (i < 2) ps.push(a.caja(-g * 0.34, 0.8, 12 - w / 2, 2.8, 13, w + 0.3, { mat, tono: 0.1, incl: gi, inclEje: 'y' }), a.caja(0.4, 6.2, 11, 1.2, 0.7, 4, { mat: RUNA[e], incl: gi, inclEje: 'y' })); return girarPiezas(ps, -45); } });
