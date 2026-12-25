// Los pedestales de las estatuas (25 dic 2026). Las estatuas de los mapas eran muñecos del motor viejo pintados de piedra: cabeza de huevo, hombros de bola. Ahora la figura es un cuerpo de verdad
// vuelto piedra (juego/herramientas/b3d/empacar_estatuas.py) y acá está solo lo que la sostiene, con la piedra de `ruinas.ts` y lo que cada tierra le hace encima. `tie_estatua` son tres por tierra:
// `piedraDeSuTierra` (zona.ts) las pone en el sitio de la única que había. Lo que arma acá una `tie_estatua` es el pedestal vacío: la figura entra al empacar.
import { registrar, type Arma, type Pieza, type V3 } from '../objeto';
import { MATERIALES } from '../materiales';
import { az, brizna, hojita } from './matas';
import { cascajo, pena } from './penas';
import { encima, runa, sillar, tambor, SIGNOS, type E } from './ruinas';
import { craneo } from './utileria';
import { lomo } from './hielos';
import './escombros_tierra';
import './obsidiana';

type V = V3; const TAU = Math.PI * 2;
export const TIERRAS_ESTATUA = ['paramo', 'cementerio', 'desierto', 'nieve', 'selva', 'infierno', 'ahogada', 'celestial'] as const;
/** Lo que mide cada pedestal hasta donde pisa la figura (unidades). `empacar_estatuas.py` lo lee de `est_pedestal` (sitios). */
export const ALTO_PEDESTAL: Record<string, number> = { grande: 26, medio: 19, chico: 12, roca: 7 };
Object.assign(MATERIALES, {
  pe_basalto: { rampa: ['#08080b', '#101116', '#1b1c23', '#282a33', '#383b46', '#4b4f5c', '#636775'], ruido: 0.4, escala: 0.6, brillo: 0.35 },
  pe_marmol: { rampa: ['#2a2826', '#4a4642', '#6d6760', '#8f887e', '#aea698', '#c9c1b2', '#e0d9ca'], ruido: 0.18, escala: 1.4, brillo: 0.25, patron: (p: V) => (Math.abs(Math.sin(p[0] * 0.13 + p[2] * 0.22 + Math.sin(p[1] * 0.17) * 2.1)) < 0.06 ? -0.2 : 0) },
});
const suelo = (a: Arma) => a.caja(0, 0, -80, 900, 900, 80, { mat: 'roca', resta: true });
/** Una hilada cuadrada de sillares alrededor de un alma (`l` de lado). */
function hilada(a: Arma, ps: Pieza[], z: number, l: number, h: number, m: string, n: number, roto = 0.22, tono = 0) {
  ps.push(a.caja(0, 0, z, l * 0.8, l * 0.8, h, { mat: m, tono: tono - 0.24 })); const g = l * 0.26, off = a.r() * 0.3;
  for (let c = 0; c < 4; c++) { let u = -l / 2; for (let i = 0; i < n; i++) { const w = i === n - 1 ? l / 2 - u : (l / n) * (0.8 + ((i + c) % 2 ? 0.32 : 0.05) + off * 0.3), k = u + w / 2, p: V = c === 0 ? [k, l / 2 - g / 2, z] : c === 1 ? [l / 2 - g / 2, k, z] : c === 2 ? [k, -l / 2 + g / 2, z] : [-l / 2 + g / 2, k, z]; if (c % 2 === 0) sillar(a, ps, p, w - 0.5, g, h - 0.3, m, { roto, tono }); else sillar(a, ps, p, g, w - 0.5, h - 0.3, m, { roto, tono }); u += w; } }
}
const losa = (a: Arma, ps: Pieza[], z: number, l: number, h: number, m: string, roto = 0.3, tono = 0.03) => sillar(a, ps, [0, 0, z], l, l, h, m, { roto, tono });
/** Las letras que alguien talló en la cara de adelante, y la placa del otro lado. */
function letras(a: Arma, ps: Pieza[], z: number, l: number, h: number, mat = 'ru_hueco') {
  const y = l / 2 + 0.15; for (let f = 0; f < 2; f++) for (let i = 0; i < 6; i++) { if (a.r() < 0.16) continue; const g = SIGNOS[Math.floor(a.r() * SIGNOS.length)], x0 = -l * 0.34 + i * l * 0.135, z0 = z + h * (0.62 - f * 0.4), w = l * 0.1, hh = h * 0.3; for (const s of g) for (let k = 0; k + 3 < s.length; k += 2) ps.push(a.palo([x0 + s[k] * w, y, z0 + s[k + 1] * hh], [x0 + s[k + 2] * w, y, z0 + s[k + 3] * hh], 0.42, { mat })); }
}
/** Lo que crece, cae o se amontona al pie, por tierra. */
function alPie(a: Arma, ps: Pieza[], e: E, R: number) {
  if (e === 'paramo' || e === 'cementerio') { for (let i = 0; i < 9; i++) { const g = a.r() * TAU, d = R * (0.95 + a.r() * 0.2); brizna(a, ps, [Math.cos(g) * d, Math.sin(g) * d, 0], g + az(a, 0.6), 0.9 + a.r() * 0.4, 4 + a.r() * 4, 0.5, 0.7, a.r() < 0.5 ? 'mt_brizna' : 'mt_brizna_verde'); } cascajo(a, ps, 6, R * 1.12, R * 1.05, 1.5, 'ru_' + e); if (e === 'cementerio') craneo(ps, a, R * 0.74, R * 0.86, 0, 0.9, 0.5, 'et_hueso'); }
  else if (e === 'desierto') { for (let i = 0; i < 3; i++) { const g = 0.3 + i * 2 + az(a, 0.4); lomo(a, ps, Math.cos(g) * R * 0.95, Math.sin(g) * R * 0.86, R * (0.6 + a.r() * 0.3), 0.5, g + 1.5, 'et_arena'); } cascajo(a, ps, 5, R * 1.1, R, 1.4, 'ru_desierto'); }
  else if (e === 'nieve') { for (let i = 0; i < 4; i++) { const g = 0.2 + i * 1.6 + az(a, 0.5); lomo(a, ps, Math.cos(g) * R * 0.95, Math.sin(g) * R * 0.86, R * (0.5 + a.r() * 0.28), 0.5, g + 1.5); } }
  else if (e === 'selva') { for (let i = 0; i < 12; i++) { const g = a.r() * TAU, d = R * (0.92 + a.r() * 0.22); brizna(a, ps, [Math.cos(g) * d, Math.sin(g) * d, 0], g + az(a, 0.4), 0.7 + a.r() * 0.5, 7 + a.r() * 5, 1.3, 1, 'mt_hoja', { n: 5, ancha: 0.4 }); } for (let i = 0; i < 5; i++) { let p: V = [az(a, R * 0.6), R * 0.52, 16 + az(a, 5)]; for (let k = 0; k < 6; k++) { const q: V = [p[0] + az(a, 1.6), Math.min(R * 1.02, p[1] + 0.6 + a.r() * 1.1), Math.max(0.3, p[2] - 3)]; ps.push(a.palo(p, q, 0.55, { mat: 'ru_musgo', tono: -0.12 })); if (k % 2) hojita(a, ps, [q[0], q[1] + 0.5, q[2]], [az(a, 0.6), 0.1, -1], [0, 1, 0.3], 2.4, 1.1, 'mt_hoja', az(a, 0.14)); p = q; } } }
  else if (e === 'infierno') { for (let i = 0; i < 7; i++) { const g = (i / 7) * TAU + az(a, 0.3), d = R * (0.92 + a.r() * 0.2); pena(a, ps, { x: Math.cos(g) * d, y: Math.sin(g) * d, z: -0.5, alto: 5 + a.r() * 8, perfil: (f) => [3 * (1 - f * 0.8), 2.4 * (1 - f * 0.8)], capas: 1, mat: 'ob_vidrio', n: 5, quiebre: 0.42 }); } for (let i = 0; i < 4; i++) { const g = a.r() * TAU; ps.push(a.esfera(Math.cos(g) * R * 0.9, Math.sin(g) * R * 0.86, 0.5, 1.1 + a.r(), { mat: 'ob_b0' })); } }
  else if (e === 'ahogada') { for (let i = 0; i < 16; i++) { const g = a.r() * TAU, l = R * 0.94, x = Math.max(-l, Math.min(l, Math.cos(g) * l * 1.4)), y = Math.max(-l, Math.min(l, Math.sin(g) * l * 1.4)); ps.push(a.elipsoide(x, y, 0.6 + a.r() * 6, 1.1 + a.r(), 1.1 + a.r(), 0.9 + a.r(), { mat: 'ru_percebe', tono: az(a, 0.1) })); } for (let i = 0; i < 6; i++) { const x = az(a, R * 0.8); let p: V = [x, R * 0.8, 9 + a.r() * 6]; for (let k = 0; k < 5; k++) { const q: V = [p[0] + az(a, 1.2), p[1] + 0.4, Math.max(0.2, p[2] - 2.6)]; ps.push(a.palo(p, q, 0.8, { mat: 'ru_musgo', r1: 0.5, tono: 0.06 })); p = q; } } }
  else cascajo(a, ps, 7, R * 1.15, R * 1.05, 1.6, 'ru_celestial');
}
/** El pedestal de una tierra. `tam`: grande (3 x 3), medio (2 x 2), chico (1 x 1) o roca (sin tallar: el pie de las que están echadas o de rodillas en el suelo). */
export function pedestal(a: Arma, e: E, tam: string): Pieza[] {
  const ps: Pieza[] = [], m = 'ru_' + e, H = ALTO_PEDESTAL[tam] ?? 26, L = tam === 'grande' ? 33 : tam === 'medio' ? 25 : tam === 'chico' ? 13.5 : 30;
  if (tam === 'roca') { // una losa rota con sus escombros
    if (e === 'celestial') { hilada(a, ps, 0, L, 3.4, m, 3, 0.4); losa(a, ps, 3.4, L * 0.86, 3.4, 'pe_marmol', 0.6); } else { hilada(a, ps, 0, L, 3.6, m, 3, 0.5); losa(a, ps, 3.6, L * 0.84, 3.2, m, 0.6); } alPie(a, ps, e, L * 0.56); ps.push(suelo(a)); return ps; }
  const g = H > 20 ? 5 : H > 15 ? 4 : 2.8, c = H > 20 ? 3.4 : H > 15 ? 2.8 : 2, dado = H - g * 1.7 - c, l2 = L * 0.72, n = tam === 'chico' ? 2 : 3;
  if (e === 'nieve') { // piedra seca que se angosta, con el aro de runas
    const k = tam === 'chico' ? 3 : 5; for (let i = 0; i < k; i++) hilada(a, ps, (i * (H - c)) / k, L * (1 - i * 0.055), (H - c) / k, m, n, 0.45, i % 2 ? -0.04 : 0.02); losa(a, ps, H - c, L * 0.86, c, m, 0.45); if (tam !== 'chico') runa(a, ps, 'rv_runa' in MATERIALES ? 'rv_runa' : 'ru_hueco', [0, L * 0.43, H * 0.5], 3.4, H * 0.55, 0); encima(a, ps, e, [-L * 0.3, L * 0.22, H], L * 0.4, L * 0.3, 1); encima(a, ps, e, [L * 0.32, -L * 0.1, H], L * 0.3, L * 0.5, 1); }
  else if (e === 'selva') { // tres gradas con la greca y el nicho
    const k = tam === 'chico' ? 2 : 3; for (let i = 0; i < k; i++) { const z = (i * H) / k, w = L * (1.04 - i * 0.16); hilada(a, ps, z, w, H / k - 1.2, m, n, 0.3); losa(a, ps, z + H / k - 1.4, w * 1.03, 1.4, m, 0.35, 0.06); if (i < 2 && tam !== 'chico') for (let u = 0; u < 4; u++) { const x = -w * 0.33 + u * w * 0.22, y = w / 2 + 0.1, b = H / k; for (const q of [[0, 0.25, 0.5, 0.25], [0.5, 0.25, 0.5, 0.65], [0.5, 0.65, 0.2, 0.65], [0.2, 0.65, 0.2, 0.45]]) ps.push(a.palo([x + q[0] * 5, y, z + q[1] * b], [x + q[2] * 5, y, z + q[3] * b], 0.45, { mat: 'ru_hueco' })); } } encima(a, ps, e, [-L * 0.3, L * 0.3, H], L * 0.4, L * 0.3, 1); encima(a, ps, e, [L * 0.36, L * 0.2, H * 0.62], L * 0.2, L * 0.5, 1); }
  else if (e === 'infierno') { // hierro y obsidiana: el bloque fundido con la lava en las juntas
    hilada(a, ps, 0, L, g, m, n, 0.3); hilada(a, ps, g, l2, dado + g * 0.7, 'ob_vidrio', 2, 0.55); for (const s of [-1, 1]) for (const t of [-1, 1]) tambor(a, ps, [s * l2 * 0.5, t * l2 * 0.5, g], [s * l2 * 0.47, t * l2 * 0.47, H - c], 1.7, 1.3, 'ru_hierro'); losa(a, ps, H - c, L * 0.84, c, 'ru_hierro', 0.2); for (let i = 0; i < 3; i++) { const x = az(a, l2 * 0.36); let p: V = [x, l2 / 2 + 0.2, g + 0.5]; for (let k = 0; k < 4; k++) { const q: V = [p[0] + az(a, 1.8), p[1], p[2] + dado * 0.24]; ps.push(a.palo(p, q, 0.5, { mat: 'ob_b0', r1: 0.35 })); p = q; } } }
  else if (e === 'celestial') { // mármol con filete de oro
    hilada(a, ps, 0, L, g, m, n, 0.2); losa(a, ps, g, l2 * 1.12, g * 0.7, 'pe_marmol', 0.15); losa(a, ps, g * 1.7, l2, dado, 'pe_marmol', 0.12, -0.02); for (const z of [g * 1.7 + 0.6, H - c - 0.9]) for (const s of [-1, 1]) { ps.push(a.caja(0, (s * l2) / 2, z, l2 + 0.6, 0.9, 0.9, { mat: 'ru_oro' }), a.caja((s * l2) / 2, 0, z, 0.9, l2 + 0.6, 0.9, { mat: 'ru_oro' })); } losa(a, ps, H - c, L * 0.84, c, 'pe_marmol', 0.25); letras(a, ps, g * 1.7, l2, dado, 'ru_oro'); }
  else if (e === 'desierto') { // talud con su gola y la franja pintada
    hilada(a, ps, 0, L, g, m, n, 0.3); hilada(a, ps, g, l2 * 1.06, dado * 0.62, m, 2, 0.2); hilada(a, ps, g + dado * 0.62, l2, dado * 0.38 + g * 0.7, m, 2, 0.2); for (let i = 0; i < 7; i++) sillar(a, ps, [-l2 * 0.43 + i * l2 * 0.143, l2 / 2, H - c - 3.4], l2 * 0.12, 1.4, 3, i % 3 === 0 ? 'ru_ocre' : i % 3 === 1 ? 'ru_turquesa' : m, { roto: 0.1 }); for (let i = 0; i < 7; i++) sillar(a, ps, [l2 / 2, -l2 * 0.43 + i * l2 * 0.143, H - c - 3.4], 1.4, l2 * 0.12, 3, i % 3 === 0 ? 'ru_ocre' : i % 3 === 1 ? 'ru_turquesa' : m, { roto: 0.1 }); losa(a, ps, H - c, L * 0.86, c, m, 0.35); letras(a, ps, g, l2 * 1.06, dado * 0.8); }
  else { // sillería de Santa Oria (y la hundida): basa, dado y cornisa, con el nombre
    hilada(a, ps, 0, L, g, m, n, 0.35); losa(a, ps, g, l2 * 1.14, g * 0.7, m, 0.3); hilada(a, ps, g * 1.7, l2, dado, m, 2, 0.25); losa(a, ps, H - c, L * 0.84, c, m, 0.35); letras(a, ps, g * 1.7, l2, dado); encima(a, ps, e, [-L * 0.26, L * 0.26, H], L * 0.36, L * 0.26, 1); encima(a, ps, e, [L * 0.4, L * 0.1, g], L * 0.16, L * 0.6, 1); encima(a, ps, e, [-L * 0.1, L * 0.42, g], L * 0.6, L * 0.14, 1); }
  alPie(a, ps, e, L * 0.55); ps.push(suelo(a)); return ps;
}
const gasta = (a: Arma, v: string) => { for (let k = [...v].reduce((t, c, i) => t + c.charCodeAt(0) * (i + 5), 0) % 71; k > 0; k--) a.r(); };
/** El sepulcro sin quien descansa encima: basa, cuerpo con arcos ciegos entre pilastras y la tapa volada. `L` de largo en x. */
export function sepulcro(a: Arma, e: E, L: number, W: number): Pieza[] {
  const ps: Pieza[] = [], m = 'ru_' + e, fila = (z: number, l: number, w: number, h: number, n: number, roto: number, tono = 0) => { ps.push(a.caja(0, 0, z, l * 0.94, w * 0.9, h, { mat: m, tono: tono - 0.22 })); for (const s of [-1, 1]) { let u = -l / 2; for (let i = 0; i < n; i++) { const q = i === n - 1 ? l / 2 - u : (l / n) * (0.85 + a.r() * 0.3); sillar(a, ps, [u + q / 2, s * (w / 2 - 2), z], q - 0.6, 4, h, m, { roto, tono }); u += q; } sillar(a, ps, [s * (l / 2 - 2), 0, z], 4, w - 4, h, m, { roto, tono }); } };
  fila(0, L + 6, W + 6, 4, 4, 0.3); fila(4, L, W, 13, 5, 0.12, -0.03);
  for (let i = 0; i < 5; i++) { const x = -L / 2 + (i + 0.5) * (L / 5); ps.push(a.poliedro([[-3, 0, 0], [3, 0, 0], [3, 0, 6], [0, 0, 9.4], [-3, 0, 6], [-3, 1, 0], [3, 1, 0], [3, 1, 6], [0, 1, 9.4], [-3, 1, 6]].map(([u, v, z]) => [x + u, W / 2 - 0.4 + v, 5.5 + z] as V), { mat: 'ru_hueco' })); ps.push(a.elipsoide(x, W / 2 + 0.9, 8.2, 1.5, 1.1, 2.6, { mat: m, tono: 0.06 }), a.elipsoide(x, W / 2 + 1, 12, 1.1, 1, 1.2, { mat: m, tono: 0.1 })); } // (en cada nicho, uno que llora)
  for (let i = 0; i <= 5; i++) ps.push(a.caja(-L / 2 + i * (L / 5), W / 2 + 0.6, 4, 1.9, 1.6, 13, { mat: m, tono: 0.07 }));
  ps.push(a.poliedro([[L / 2 - 0.4, -4, 5.5], [L / 2 - 0.4, 4, 5.5], [L / 2 - 0.4, 4, 11], [L / 2 - 0.4, 0, 15.4], [L / 2 - 0.4, -4, 11], [L / 2 + 0.6, -4, 5.5], [L / 2 + 0.6, 4, 5.5], [L / 2 + 0.6, 4, 11], [L / 2 + 0.6, 0, 15.4], [L / 2 + 0.6, -4, 11]] as V[], { mat: 'ru_hueco' }), a.caja(L / 2 + 0.9, 0, 6, 1.2, 1.5, 7.6, { mat: m, tono: 0.1 }), a.caja(L / 2 + 0.9, 0, 10, 1.2, 5, 1.5, { mat: m, tono: 0.1 }));
  fila(17, L + 5, W + 5, 3.4, 3, 0.25, 0.05); encima(a, ps, e, [-L * 0.36, W * 0.4, 20.4], L * 0.3, W * 0.14, 1); alPie(a, ps, e, L * 0.44); ps.push(suelo(a)); return ps;
}
/** La lápida grande donde llora el ángel: hombros redondos, la cruz en relieve y el nombre gastado. `k`: qué le creció. */
export function estela(a: Arma, k: string): Pieza[] {
  const ps: Pieza[] = [], m = k === 'musgo' ? 'ru_paramo' : 'ru_cementerio', arco: V[] = []; for (const y of [-3, 3]) { arco.push([-14, y, 0], [14, y, 0]); for (let i = 0; i <= 8; i++) { const g = (i / 8) * Math.PI; arco.push([Math.cos(g) * 14, y, 26 + Math.sin(g) * 12]); } }
  ps.push(a.poliedro(arco, { mat: m })); sillar(a, ps, [0, 0, 0], 34, 12, 4, m, { roto: 0.4 }); sillar(a, ps, [0, 0, 4], 31, 9, 2.6, m, { roto: 0.3, tono: 0.05 }); ps.push(a.caja(0, 3.3, 20, 2.6, 1.4, 14, { mat: m, tono: 0.12 }), a.caja(0, 3.3, 27, 9, 1.4, 2.6, { mat: m, tono: 0.12 }));
  for (let f = 0; f < 3; f++) for (let i = 0; i < 6; i++) if (a.r() > 0.2) ps.push(a.caja(-8.6 + i * 3.4 + az(a, 0.4), 3.05, 16 - f * 3.2, 1.8 + a.r() * 1.2, 0.5, 1.1, { mat: 'ru_hueco' }));
  encima(a, ps, k === 'musgo' ? 'paramo' : 'cementerio', [0, 1, 37], 14, 4, k === 'musgo' ? 1 : 0.5); if (k === 'musgo') encima(a, ps, 'paramo', [-6, 5, 6.6], 14, 4, 1); if (k === 'hiedra') for (let i = 0; i < 26; i++) { const t = i / 26, x = -13 + t * 20 + az(a, 2), z = 2 + t * 34 + az(a, 2); hojita(a, ps, [x, 3.8, z], [Math.sin(i * 2.4) * 0.8, 0.1, 0.7], [0, 1, 0.2], 4.4 + a.r() * 2.4, 1.6 + a.r() * 0.7, 'mt_hoja', az(a, 0.1)); }
  alPie(a, ps, 'cementerio', 17); ps.push(suelo(a)); return ps;
}
registrar({
  id: 'tie_estatua', nombre: ['Estatua', 'Statue'], tema: 'tierras' as any, variantes: TIERRAS_ESTATUA.flatMap((t) => ['a', 'b', 'c', 'd'].map((k) => `${t}_${k}`)), huella: [3, 3], bloquea: true,
  armar: (v: string, _f: number, a: Arma) => { gasta(a, v); return pedestal(a, v.slice(0, v.indexOf('_')) as E, 'grande'); },
}, {
  id: 'est_pedestal', nombre: ['Pedestal', 'Pedestal'], tema: 'tierras' as any, variantes: [...TIERRAS_ESTATUA.flatMap((t) => [...Object.keys(ALTO_PEDESTAL), 'sepulcro'].map((k) => `${t}_${k}`)), 'estela_piedra', 'estela_musgo', 'estela_hiedra'], huella: [2, 2], bloquea: true,
  armar: (v: string, _f: number, a: Arma) => { gasta(a, v); const [e, t] = v.split('_'); return e === 'estela' ? estela(a, t) : t === 'sepulcro' ? sepulcro(a, e as E, 62, 28) : pedestal(a, e as E, t); },
} as any);
