// El escombro de cada tierra (25 dic 2026). Lo que rellena los huecos entre las salas de todas las mazmorras (`cat2_escombro`, `campo_escombros`, `for2_escombros`: de 130 a 250 montones por zona) era el mismo
// sillar gris con musgo en el templo de oro, en la fragua, en la catedral hundida y en el palacio de mármol. Acá está el derrumbe de cada acto con su propia piedra (la de `ruinas.ts`) y lo que le cae encima:
// arena que lo va tapando, nieve en laja, la brasa que todavía respira debajo, percebes y agua, mármol con el oro reseco. `piedraDeSuTierra` (zona.ts) cambia uno por otro al final, sin azar: misma huella, mismo
// sitio. Doce formas por tierra: ocho de 2 x 2 y cuatro de 3 x 3.
import { registrar, type Arma, type Pieza, type V3 } from '../objeto';
import { MATERIALES } from '../materiales';
import { ruido } from '../render';
import { az } from './matas';
import { cascajo, pena } from './penas';
import { capitel, dovela, encima, sillar, SIGNOS, tambor, type E } from './ruinas';
import { craneo } from './utileria';
import { lomo } from './hielos';
import './obsidiana';

type V = V3; const PI = Math.PI, TAU = PI * 2;
export const TIERRAS_ESCOMBRO = ['desierto', 'selva', 'nieve', 'infierno', 'ahogada', 'celestial'] as const;
/** Lo que se le cae al pie a un muro (una casilla): en las ocho tierras. Antes `dec_muro|<tierra>_derrumbe`, cajas y bolas sueltas en el aire. */
export const PIES_MURO = ['pie1', 'pie2', 'pie3', 'pie4'] as const; const TIERRAS_PIE = ['paramo', 'cementerio', ...TIERRAS_ESCOMBRO] as const;
/** De qué montón de siempre sale cada forma. */
export const FORMA_ESCOMBRO: Record<string, string> = {
  'cat2_escombro|chico': 'chico', 'cat2_escombro|grande': 'grande', 'cat2_escombro|con_viga': 'viga', 'cat2_escombro|con_huesos': 'huesos', 'cat2_escombro|con_craneo': 'craneo', 'campo_escombros|piedra': 'losas', 'campo_escombros|ladrillo': 'suelto', 'campo_escombros|con_vigas': 'arco',
  'for2_escombros|piedras': 'monton', 'for2_escombros|viga': 'vigas', 'for2_escombros|muro_caido': 'pano', 'for2_escombros|almena': 'columna',
};
Object.assign(MATERIALES, {
  et_arena: { rampa: ['#2e2114', '#4b3822', '#6c5334', '#8d6f49', '#ab8c61', '#c5a77c'], ruido: 0.35, escala: 0.7, patron: (p: V) => Math.sin((p[0] * 0.5 + p[1] * 0.9 + ruido(p[0] * 0.08, p[1] * 0.08, 2) * 9) * 1.1) * 0.06 },
  et_madera: { rampa: ['#0e0a07', '#1d1510', '#30241a', '#463627', '#5e4a36', '#776048'], ruido: 0.3, escala: 0.5, patron: (p: V) => (ruido((p[0] + p[1]) * 0.12, p[2] * 1.1, 4) - 0.5) * 0.34 },
  et_podrida: { rampa: ['#080b0b', '#111817', '#1d2725', '#2b3835', '#3c4b46', '#51625b'], ruido: 0.3, escala: 0.5, brillo: 0.3, patron: (p: V) => (ruido((p[0] + p[1]) * 0.12, p[2] * 1.1, 4) - 0.5) * 0.34 },
  et_hueso: { rampa: ['#2a2419', '#4a4131', '#6c614a', '#8d8167', '#ab9f84', '#c6bca1'], ruido: 0.25, escala: 0.5 },
});
const suelo = (a: Arma) => a.caja(0, 0, -80, 900, 900, 80, { mat: 'roca', resta: true });
const giro = (a: Arma, k: number): V => [a.r() * TAU, az(a, k), az(a, k)];

/** Piedras que se apilaron al caer: las grandes abajo y afuera, las chicas arriba, cada una con lo suyo encima. */
function pila(a: Arma, ps: Pieza[], e: E, n: number, R: number, alto: number, tam: number, ox = 0, oy = 0) {
  const g0 = a.r() * TAU; for (let i = 0; i < n; i++) {
    const k = i / Math.max(1, n - 1), d = R * (1 - k * 0.86) * (0.66 + a.r() * 0.4), g = g0 + i * 2.399 + az(a, 0.4), x = ox + Math.cos(g) * d, y = oy + Math.sin(g) * d * 0.86, w = tam * (1.15 - k * 0.42) * (0.7 + a.r() * 0.6), dp = w * (0.55 + a.r() * 0.35), h = w * (0.36 + a.r() * 0.24), z = Math.max(-0.6, k * alto * (0.8 + a.r() * 0.3) - 0.8);
    if (e === 'infierno' && a.r() < 0.36) pena(a, ps, { x, y, z: z - 0.4, alto: w * (0.9 + a.r() * 0.7), perfil: (f) => [w * (0.62 - f * 0.3), w * (0.5 - f * 0.26)], capas: 1, mat: 'ob_vidrio', n: 6, quiebre: 0.42 });
    else sillar(a, ps, [x, y, z], w, dp, h, 'ru_' + e, { roto: 0.36, tono: az(a, 0.13) - 0.03 + k * 0.05, g: giro(a, i < n * 0.4 ? 0.12 : 0.42) });
    if (e === 'celestial' && a.r() < 0.34) sillar(a, ps, [x + az(a, 1), y + az(a, 1), z + h * 0.8], w * 0.8, dp * 0.34, 1, 'ru_oro', { roto: 0.4, g: giro(a, 0.2) });
    else if (e === 'desierto' && a.r() < 0.22) sillar(a, ps, [x, y, z + h * 0.62], w * 0.62, dp * 0.6, h * 0.5, a.r() < 0.6 ? 'ru_ocre' : 'ru_turquesa', { roto: 0.5, g: giro(a, 0.3) });
    if (k > 0.25 || a.r() < 0.5) encima(a, ps, e, [x, y, z + h], w * 0.8, dp * 0.8, e === 'infierno' ? 0.2 : 0.55);
  }
  // el alma del montón, para que no se vea el piso por adentro
  ps.push(a.elipsoide(ox, oy, 0, R * 0.62, R * 0.54, alto * 0.5, { mat: 'ru_' + e, tono: -0.34 }));
}
/** Lo que la tierra le va haciendo al derrumbe: lo tapa, lo hiela, lo enciende, lo ahoga. */
function tierra(a: Arma, ps: Pieza[], e: E, R: number) {
  if (e === 'desierto') for (let i = 0; i < 3; i++) { const g = 0.4 + i * 1.9 + az(a, 0.5); lomo(a, ps, Math.cos(g) * R * 0.78, Math.sin(g) * R * 0.66, R * (0.42 + a.r() * 0.2), 0.55, az(a, 0.9), 'et_arena'); }
  else if (e === 'nieve') for (let i = 0; i < 2; i++) { const g = 0.2 + i * 2.2 + az(a, 0.6); lomo(a, ps, Math.cos(g) * R * 0.8, Math.sin(g) * R * 0.66, R * (0.36 + a.r() * 0.18), 0.5, az(a, 0.9)); }
  else if (e === 'infierno') { for (let i = 0; i < 3; i++) { const g = a.r() * TAU, d = R * (0.3 + a.r() * 0.5); ps.push(a.esfera(Math.cos(g) * d, Math.sin(g) * d, 0.5, 1.3 + a.r() * 1.3, { mat: i ? 'ob_b0' : 'ob_b1', tono: az(a, 0.2) })); } }
  else if (e === 'ahogada') { for (let i = 0; i < 8; i++) { const g = a.r() * TAU, d = R * (0.5 + a.r() * 0.5); ps.push(a.elipsoide(Math.cos(g) * d, Math.sin(g) * d * 0.86, 0.4 + a.r() * 3, 1 + a.r(), 1 + a.r(), 0.9 + a.r(), { mat: 'ru_percebe', tono: az(a, 0.1) })); } for (let i = 0; i < 3; i++) { let p: V = [az(a, R * 0.6), az(a, R * 0.5), 4 + a.r() * 5]; const h = a.r() * TAU; for (let k = 0; k < 5; k++) { const q: V = [p[0] + Math.cos(h) * 2.6 + az(a, 1), p[1] + Math.sin(h) * 2.2 + az(a, 1), Math.max(0.3, p[2] - 1.8)]; ps.push(a.palo(p, q, 0.8, { mat: 'ru_musgo', r1: 0.5, tono: az(a, 0.14) })); p = q; } } }
  else if (e === 'selva') for (let i = 0; i < 4; i++) { let p: V = [az(a, R * 0.4), az(a, R * 0.36), 5 + a.r() * 4], h = a.r() * TAU; for (let k = 0; k < 7; k++) { h += az(a, 0.7); const q: V = [p[0] + Math.cos(h) * 3.2, p[1] + Math.sin(h) * 2.8, Math.max(0.4, p[2] - 1.3)]; ps.push(a.palo(p, q, 0.9 - k * 0.07, { mat: 'et_podrida', r1: 0.8 - k * 0.07, tono: 0.02 })); if (k % 2) ps.push(a.elipsoide(q[0] + az(a, 1), q[1] + az(a, 1), q[2] + 0.6, 1.5, 1.1, 0.5, { mat: 'ru_musgo', tono: 0.14 + az(a, 0.12), giro: a.r() * 180 })); p = q; } }
  cascajo(a, ps, 7, R, R * 0.86, 1.6, e === 'infierno' ? 'ob_vidrio' : 'ru_' + e);
}
const MADERO: Partial<Record<E, string>> = { desierto: 'et_madera', selva: 'et_podrida', nieve: 'et_madera', infierno: 'a5m_hierro', ahogada: 'et_podrida' };
/** Un madero partido, de punta a punta; en el acto 5 es viga de hierro doblada y en el 7 un fuste de mármol. */
function madero(a: Arma, ps: Pieza[], e: E, p: V, q: V, r: number) {
  if (e === 'celestial') { tambor(a, ps, p, q, r * 1.7, r * 1.62, 'ru_celestial_e', r); return; }
  const m = MADERO[e] ?? 'et_madera', n = e === 'infierno' ? 3 : 2; let u = p; for (let i = 1; i <= n; i++) { const t = i / n, v: V = [p[0] + (q[0] - p[0]) * t + az(a, i < n ? 0.8 : 0), p[1] + (q[1] - p[1]) * t + az(a, i < n ? 0.8 : 0), p[2] + (q[2] - p[2]) * t + (i < n ? (e === 'infierno' ? 2.6 : 0.4) : 0)]; ps.push(a.palo(u, v, r, { mat: m, r1: r * 0.94, tono: az(a, 0.08) })); u = v; }
  for (let i = 0; i < 4; i++) ps.push(a.palo([q[0] + az(a, r * 0.6), q[1] + az(a, r * 0.6), q[2]], [q[0] + (q[0] - p[0]) * 0.08 + az(a, r), q[1] + (q[1] - p[1]) * 0.08 + az(a, r), q[2] + (q[2] - p[2]) * 0.1 + az(a, 1.5)], r * 0.36, { mat: m, r1: 0.15, tono: 0.14 }));
  if (e === 'nieve') for (let i = 0; i < 3; i++) { const t = 0.2 + a.r() * 0.6; ps.push(a.elipsoide(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t + r * 0.7, 2.6 + a.r() * 2, r * 0.8, 0.9, { mat: 'mt_nieve', giro: (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / PI })); }
  if (e === 'infierno') for (let i = 0; i < 4; i++) { const t = 0.15 + i * 0.2; ps.push(a.esfera(p[0] + (q[0] - p[0]) * t + r * 0.5, p[1] + (q[1] - p[1]) * t + r * 0.5, p[2] + (q[2] - p[2]) * t + r * 0.7, 0.8, { mat: 'a5m_hierro', tono: 0.25 })); }
  if (e === 'ahogada') for (let i = 0; i < 4; i++) { const t = a.r(); ps.push(a.esfera(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t + r * 0.8, 0.9 + a.r() * 0.5, { mat: 'ru_percebe' })); }
}
const femur = (a: Arma, ps: Pieza[], p: V, q: V, r = 0.8) => { ps.push(a.palo(p, q, r, { mat: 'et_hueso', r1: r * 0.9 })); for (const v of [p, q]) ps.push(a.elipsoide(v[0], v[1], v[2], r * 1.8, r * 1.4, r * 1.2, { mat: 'et_hueso', tono: 0.05 })); };

registrar({
  id: 'tie_escombros', nombre: ['Derrumbe', 'Rubble'], tema: 'comun', variantes: [...TIERRAS_ESCOMBRO.flatMap((t) => Object.values(FORMA_ESCOMBRO).map((f) => `${t}_${f}`)), ...TIERRAS_PIE.flatMap((t) => PIES_MURO.map((f) => `${t}_${f}`))], huella: [2, 2], huellaPor: Object.fromEntries([...TIERRAS_ESCOMBRO.flatMap((t) => ['monton', 'vigas', 'pano', 'columna'].map((f) => [`${t}_${f}`, [3, 3]])), ...TIERRAS_PIE.flatMap((t) => PIES_MURO.map((f) => [`${t}_${f}`, [1, 1]]))]), bloquea: true,
  armar: (v: string, _f: number, a: Arma) => {
    for (let k = [...v].reduce((t, c, i) => t + c.charCodeAt(0) * (i + 3), 0) % 83; k > 0; k--) a.r(); const i = v.indexOf('_'), e = v.slice(0, i) as E, f = v.slice(i + 1), ps: Pieza[] = [], m = 'ru_' + e;
    if (f === 'pie1') { pila(a, ps, e, 7, 7.4, 6, 6.2, -1, -1); tierra(a, ps, e, 8); }
    else if (f === 'pie2') { pila(a, ps, e, 11, 8.6, 13, 6.8, -2, -2); tierra(a, ps, e, 9.5); }
    else if (f === 'pie3') { sillar(a, ps, [-3, -3, 1], 13, 4.4, 15, m, { g: [-0.78 + az(a, 0.2), -0.3, az(a, 0.12)], roto: 0.42, tono: 0.04 }); encima(a, ps, e, [-4, -4, 15], 9, 4, 1); pila(a, ps, e, 7, 7.6, 5, 5.8, 1, 1); tierra(a, ps, e, 9); }
    else if (f === 'pie4') { tambor(a, ps, [-8, -1, 4.2], [4, 5, 4], 4.6, 4.6, m, 2); pila(a, ps, e, 6, 8, 4.5, 5.6, 0, -3); tierra(a, ps, e, 9); }
    else if (f === 'chico') { pila(a, ps, e, 8, 9.5, 6, 7.2); tierra(a, ps, e, 11); }
    else if (f === 'grande') { pila(a, ps, e, 14, 13, 12, 8.6); tierra(a, ps, e, 14); }
    else if (f === 'viga') { pila(a, ps, e, 9, 11, 7, 7.6); madero(a, ps, e, [-13, -7, 1], [12, 5, 13], 2.1); tierra(a, ps, e, 12); }
    else if (f === 'huesos') { pila(a, ps, e, 8, 10, 6, 7); for (let k = 0; k < 4; k++) { const g = 0.2 + k * 0.7, d = 9 + a.r() * 3, h = a.r() * TAU, l = 4 + a.r() * 3; femur(a, ps, [Math.cos(g) * d, Math.sin(g) * d, 0.8], [Math.cos(g) * d + Math.cos(h) * l, Math.sin(g) * d + Math.sin(h) * l, 1.4 + a.r() * 2]); } for (let k = 0; k < 4; k++) { const y = 3 + k * 1.9; ps.push(a.palo([7, y, 5.4], [10.4, y + 0.5, 4], 0.55, { mat: 'et_hueso' }), a.palo([10.4, y + 0.5, 4], [11.4, y + 0.6, 1], 0.5, { mat: 'et_hueso', r1: 0.3 })); } tierra(a, ps, e, 12); }
    else if (f === 'craneo') { pila(a, ps, e, 8, 10, 7, 7.2); craneo(ps, a, 6.6, 6.4, 5.2, 0.95, 0.16, 'et_hueso'); femur(a, ps, [9, 1, 0.8], [13, 5, 1]); tierra(a, ps, e, 12); }
    else if (f === 'losas') { // losas de piso levantadas, una recostada en la otra, con la letra de su gente
      for (let k = 0; k < 5; k++) { const x = -9 + k * 4.4 + az(a, 1.2), y = -5 + k * 2 + az(a, 2.4), w = 12 + a.r() * 5; sillar(a, ps, [x, y, 3 + a.r() * 1.8], w, 2.4 + a.r(), 9 + a.r() * 4, m, { g: [-0.6 + az(a, 0.4), -0.62 - a.r() * 0.5, az(a, 0.2)], roto: 0.4, centro: true, tono: az(a, 0.12) }); encima(a, ps, e, [x, y - 1, 8], 6, 3, 0.4); }
      const L = SIGNOS[Math.floor(a.r() * SIGNOS.length)]; if (e === 'nieve' || e === 'infierno' || e === 'celestial') for (const [x0, z0, x1, z1] of L) ps.push(a.palo([8 + (x0 as number) * 5, 7.6 - (z0 as number) * 2.2, 2.4 + (z0 as number) * 5.6], [8 + (x1 as number) * 5, 7.6 - (z1 as number) * 2.2, 2.4 + (z1 as number) * 5.6], 0.5, { mat: e === 'nieve' ? 'dec_runa_fria' : e === 'infierno' ? 'ob_b1' : 'ru_oro' })); pila(a, ps, e, 6, 12, 3, 5.6); tierra(a, ps, e, 13);
    } else if (f === 'suelto') { for (let k = 0; k < 11; k++) { const g = k * 2.4 + az(a, 0.5), d = 3 + Math.sqrt(k / 11) * 12, w = 3 + a.r() * 4; sillar(a, ps, [Math.cos(g) * d, Math.sin(g) * d * 0.86, -0.5], w, w * 0.7, w * (0.4 + a.r() * 0.3), m, { roto: 0.45, g: giro(a, 0.3), tono: az(a, 0.14) }); if (a.r() < 0.35) encima(a, ps, e, [Math.cos(g) * d, Math.sin(g) * d * 0.86, w * 0.5], w, w * 0.6, 0.8); } tierra(a, ps, e, 13); }
    else if (f === 'arco') { // el arranque de un arco que se vino abajo entero y quedó echado
      const R0 = 11, R1 = 16; for (let k = 0; k < 6; k++) { const g = 0.12 + k * 0.46, A: [number, number] = [Math.cos(g), Math.sin(g)], B: [number, number] = [Math.cos(g + 0.42), Math.sin(g + 0.42)], x: Pieza[] = []; dovela(a, x, [0, 0, 0], A, B, R0, R1, 6, m); for (const p of x) { const q = p as any; if (q.pts) q.pts = q.pts.map((u: V): V => [u[0] * 0.92 + 1, u[2] * 0.62 - 7, 2.6 + u[1] * 0.7 + k * 0.5]); ps.push(p); } } pila(a, ps, e, 7, 9, 5, 6.2, -1, 2); tierra(a, ps, e, 13); }
    else if (f === 'monton') { pila(a, ps, e, 22, 20, 17, 10.5); tierra(a, ps, e, 21); }
    else if (f === 'vigas') { pila(a, ps, e, 14, 17, 10, 9.4); madero(a, ps, e, [-24, -8, 1.4], [21, 9, 17], 2.9); madero(a, ps, e, [9, -20, 1], [-7, 17, 14], 2.4); tierra(a, ps, e, 20); }
    else if (f === 'pano') { // un paño de muro que cayó de cara, con sus hiladas todavía juntas
      for (let k = 0; k < 4; k++) for (let c = 0; c < 4; c++) { if ((k === 3 && c !== 1) || (k === 0 && c === 3)) continue; const x = -17 + c * 10.4 + (k % 2) * 4.6, y = -11 + k * 6.4; sillar(a, ps, [x + az(a, 0.6), y + az(a, 0.5), 2.2 + (3 - k) * 2.1 + az(a, 0.4)], 9.8, 6, 6.6, m, { roto: 0.24, tono: az(a, 0.12), g: [az(a, 0.05), -0.24, az(a, 0.05)] }); if (a.r() < 0.4) encima(a, ps, e, [x, y, 9 + (3 - k) * 2.1], 8, 5, 0.8); }
      pila(a, ps, e, 8, 18, 5, 7.4, 3, 7); tierra(a, ps, e, 20);
    } else { // la columna caída en sus tambores, con el capitel de cara
      const g = -0.42 + az(a, 0.14), c = Math.cos(g), s = Math.sin(g); let d = -23; for (let k = 0; k < 4; k++) { const l = 7 + a.r() * 5, r = 5.4 - k * 0.18, p: V = [c * d + az(a, 0.8), s * d + az(a, 0.8), r - 0.4], q: V = [c * (d + l) + az(a, 0.8), s * (d + l) + az(a, 0.8), r - 0.2]; tambor(a, ps, p, q, r, r, m + '_e', k === 3 ? 3 : 0); encima(a, ps, e, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, r * 1.9], l * 0.8, r, 0.5); d += l + 0.8 + a.r() * 1.8; }
      capitel(a, ps, e, [c * 19, s * 19 + 4, 5.4], 4.6, [g + 0.3, 0.2, 1.2]); pila(a, ps, e, 9, 17, 5, 7.6, 0, 7); tierra(a, ps, e, 20);
    }
    ps.push(suelo(a)); return ps;
  },
} as any);
