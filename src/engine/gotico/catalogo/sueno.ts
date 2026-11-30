import { conVarianteY, type Tema } from '../objeto';
import { MATERIALES } from '../materiales';
import { hacerObj, figuraVelada, vela, cascotes, ojiva, type G } from '../kit_muerte';
import type { Comp } from '../render';
import type { Arma } from '../objeto';
import { campana } from './hitos_mayores';

/**
 * El Sueño de Vesperio con piezas propias (pulido visual, 30 nov 2026). Antes era el abismo vestido con lo de la abadía. En el
 * sueño la abadía de Santa Oria no se quema: se cae para siempre, y lo que cae se quedó a medio caer. Todo lo de acá flota un
 * palmo sobre el piso de la nave (que también se rompe por debajo) y lo alumbra el rojo de lo que se sueña.
 *
 *   sv_banco_coro          (1×3)  el banco del coro suspendido, con las monjas de piedra de pie, la boca abierta de cantar.
 *   sv_atril               (1×1)  el atril de Vesperio con la partitura abierta que arde sin quemarse, velas y hojas sueltas
 *                                  que suben.
 *   sv_campana_congelada   (2×2)  una campana de Santa Oria detenida en plena caída, con el yugo partido arriba, la soga y los
 *                                  pedazos quietos en el aire; debajo el piso rajado, rojo.
 *   sv_vitral              (2×1)  un vitral ojival roto que flota ladeado, con la tracería de piedra, el plomo y los vidrios
 *                                  que alumbran (rojo, azul y oro), y las esquirlas alrededor. No bloquea: se pasa por debajo.
 *
 * Tema propio ('sueno'): solo lo toma la variante del Sueño (mundo/zona_secreta.ts). Cada pieza lleva su azar por el nombre.
 */
const TEMA = 'sueno' as Tema;
const obj = hacerObj(TEMA);
MATERIALES.sv_piedra = { rampa: ['#140f10', '#221a1b', '#322728', '#433536', '#564546', '#6a5556', '#7e6767'], ruido: 0.22, escala: 0.35 };
MATERIALES.sv_madera = { rampa: ['#0c0605', '#180c09', '#26130e', '#341b13', '#432318', '#522c1e'], ruido: 0.3, escala: 0.6 };
MATERIALES.sv_bronce = { rampa: ['#0e0906', '#1d140b', '#2e2112', '#40301a', '#544022', '#6a522e', '#7e6a40'], ruido: 0.22, escala: 0.35, brillo: 0.35 };
MATERIALES.sv_plomo = { rampa: ['#070607', '#111012', '#1b191c'], ruido: 0.1, escala: 0.5 };
MATERIALES.sv_pagina = { rampa: ['#5a3a2a', '#8a5e40', '#b8885e', '#e0b080', '#f8d8a8'], ruido: 0.12, escala: 0.4, emite: true };
MATERIALES.sv_tinta = { rampa: ['#1a0606', '#320a08'], ruido: 0.05, escala: 1 };
MATERIALES.sv_herida = { rampa: ['#3a0404', '#7a0a06', '#c0200c', '#ff5a20'], ruido: 0.3, escala: 0.3, emite: true };
MATERIALES.sv_vidrio_rojo = { rampa: ['#4a0606', '#8a100c', '#c8281a', '#f05a34'], ruido: 0.25, escala: 0.25, emite: true };
MATERIALES.sv_vidrio_azul = { rampa: ['#08102e', '#122458', '#1e3e8a', '#3a64c0'], ruido: 0.25, escala: 0.25, emite: true };
MATERIALES.sv_vidrio_oro = { rampa: ['#4a3006', '#8a5c0e', '#c88e1c', '#f0c050'], ruido: 0.25, escala: 0.25, emite: true };
MATERIALES.sv_soga = { rampa: ['#170f08', '#2a1c10', '#3e2a18'], ruido: 0.3, escala: 0.8 };

const r2 = (a: Arma, k = 1) => (a.r() - 0.5) * 2 * k;
/** Un pedazo de piedra suelto, quieto en el aire (losa rota con los cantos vivos). */
function pedazo(g: G, a: Arma, x: number, y: number, z: number, t: number, mat = 'sv_piedra') {
  const w = t * (0.7 + a.r() * 0.6), d = t * (0.5 + a.r() * 0.5), h = t * (0.35 + a.r() * 0.4);
  g.sub(x, y, z, a.r() * 360, r2(a, 30)).poli([[-w, -d, 0], [w, -d * 0.7, 0], [w * 0.8, d, 0], [-w * 0.6, d, 0], [-w * 0.8, -d * 0.4, h], [w * 0.5, -d * 0.5, h * 1.2], [0, d * 0.6, h]], { mat, tono: r2(a, 0.08) });
}
/** El piso de la nave que se rompe por debajo de lo que flota: la losa partida, levantada a medias, con la grieta roja. */
function pisoRoto(g: G, a: Arma, rx: number, ry: number) {
  for (let i = 0; i < 5; i++) { const t = a.r() * Math.PI * 2, d = a.r(); pedazo(g, a, Math.cos(t) * rx * d, Math.sin(t) * ry * d, 0.2 + a.r() * 3, 3 + a.r() * 2.5); }
  for (let b = 0; b < 2; b++) { let p: [number, number, number] = [r2(a, rx * 0.4), r2(a, ry * 0.4), 0.1]; for (let k = 0; k < 4; k++) { const t = a.r() * Math.PI * 2, q: [number, number, number] = [p[0] + Math.cos(t) * 5, p[1] + Math.sin(t) * 5, 0.1]; g.palo(p, q, 0.7 - k * 0.12, { mat: 'sv_herida' }); p = q; } }
}


MATERIALES.sv_habito = { rampa: ['#07060a', '#0e0c12', '#17141b', '#211c25', '#2c2530'], ruido: 0.18, escala: 0.4 };
MATERIALES.sv_toca = { rampa: ['#4a4440', '#7a716a', '#a89d92', '#cfc4b6', '#ece2d2'], ruido: 0.1, escala: 0.4 };
MATERIALES.sv_cara = { rampa: ['#5a4a42', '#8c766a', '#b8a090', '#dcc6b2', '#f2e0cc'], ruido: 0.12, escala: 0.3 };
MATERIALES.sv_boca = { rampa: ['#000000', '#0c0203', '#1a0405'], ruido: 0.05, escala: 1 };

/** Las monjas de antes (tres encapuchadas de piedra con el hueco negro de la cara). */
function monjasViejas(b: G, a: Arma, v: string, L: number) {
  const n = v === 'tres' ? 3 : v === 'dos' ? 2 : 0;
  for (let i = 0; i < n; i++) {
    const y = (i - (n - 1) / 2) * (L / (n + 0.6)) + r2(a, 2), s = b.sub(-1.5, y, 18.4, r2(a, 12));
    const zh = figuraVelada(s, 38 + a.r() * 5, { mat: 'sv_piedra', pose: i === 1 ? 'reza' : 'pie', tono: r2(a, 0.06) });
    s.elip(3.2, 0, zh - 2.6, 0.7, 1, 1.7, { mat: 'negro' });
    s.caja(3.3, 0.8, zh - 10, 0.4, 0.4, 8, { mat: 'sv_herida', tono: -0.3 });
  }
}
/**
 * Una monja del coro de pie (mira a +x, que es lo que ve la cámara), de alto `h`: el hábito negro que cae en campana, las manos
 * juntas sobre el libro de horas abierto, el velo negro, la toca blanca alrededor de la cara clara, los ojos hundidos con las
 * lágrimas rojas y la boca negra abierta de cantar. 'cielo': la cabeza echada atrás, la cara mirando arriba y la boca al cielo.
 */
function monjaCoro(g: G, a: Arma, h: number, pose: 'canta' | 'cielo') {
  const k = h / 40, s = g.esc(k), cs: Comp[] = [];
  const zh = 34; // el centro de la cara
  // el hábito: campana hasta el piso con sus pliegues, y los hombros
  cs.push(s.hu([0, 0, 1], [0, 0, zh - 7], 7.6, 4.6), s.bu([0, 0, 1], [8, 7.4, 1.6]));
  for (let i = 0; i < 6; i++) { const an = -1.4 + i * 0.56; cs.push(s.hu([Math.cos(an) * 7, Math.sin(an) * 7, 0.8], [Math.cos(an) * 4.4, Math.sin(an) * 4.4, zh - 11], 1.3, 0.6, { k: 1 })); }
  cs.push(s.bu([0, 0, zh - 6], [4, 5.8, 2.8]));
  // los brazos que se juntan delante del pecho
  for (const sg of [-1, 1]) cs.push(s.hu([0.4, sg * 5, zh - 6.5], [3.6, sg * 3.6, zh - 12], 1.9, 1.6), s.hu([3.6, sg * 3.6, zh - 12], [5.2, sg * 1, zh - 13.5], 1.6, 1.4));
  s.masa(cs, { mat: 'sv_habito', tono: r2(a, 0.04), suave: 1.8 });
  // las manos claras y el libro de horas abierto (las hojas claras, otro punto de luz)
  for (const sg of [-1, 1]) s.elip(5.6, sg * 0.9, zh - 13.4, 1.1, 1, 1, { mat: 'sv_cara', tono: -0.15 });
  const lb = s.sub(6.4, 0, zh - 14.5, 0, -30, 'y');
  lb.caja(0, 0, 0, 3.6, 5.6, 0.7, { mat: 'sv_madera', tono: 0.1 });
  for (const sg of [-1, 1]) lb.caja(0, sg * 1.4, 0.7, 3.2, 2.5, 0.3, { mat: 'sv_toca', tono: 0.15 });
  // la cabeza: a 'cielo' se echa atrás (la cara mira arriba y a +x)
  const c = s.sub(0.6, 0, zh, 0, pose === 'cielo' ? 50 : 6, 'y').esc(1.2);
  // el velo negro por detrás y arriba, que cae a los hombros
  c.masa([c.bu([-1.6, 0, 0.6], [4.4, 4.8, 5.4]), c.hu([-2.6, 0, 1], [-3.4, 0, -7], 3.6, 4.8)], { mat: 'sv_habito', tono: 0.06, suave: 1.2 });
  // la toca blanca: el marco de la cara y el babero sobre el pecho
  c.elip(1.6, 0, 0, 2.2, 4, 4.6, { mat: 'sv_toca', tono: 0.05 });
  c.elip(1.2, 0, -4.6, 2.6, 4.4, 1.8, { mat: 'sv_toca', tono: -0.05 });
  // la cara clara, un poco hacia adelante del marco
  c.elip(2.8, 0, -0.2, 1.6, 2.7, 3.4, { mat: 'sv_cara', tono: 0.1 });
  // los ojos hundidos y la boca negra demasiado abierta (más alta que ancha), con el labio rojo
  for (const sg of [-1, 1]) c.elip(4.1, sg * 1.15, 1.2, 0.5, 0.75, 0.6, { mat: 'sv_boca' });
  c.elip(4.15, 0, -1.6, 0.7, 1.15, 1.75, { mat: 'sv_herida', tono: -0.5 });
  c.elip(4.35, 0, -1.6, 0.6, 0.9, 1.5, { mat: 'sv_boca' });
  // las lágrimas rojas que bajan por las mejillas
  for (const sg of [-1, 1]) c.caja(4.15, sg * 1.2, -2.6, 0.35, 0.45, 3.4, { mat: 'sv_herida', tono: -0.2 });
}

obj('sv_banco_coro', ['Banco del coro que flota', 'Floating choir pew'], ['tres', 'dos', 'vacio'], [1, 3], true, (v, _f, g, a) => {
  // el banco largo (a lo largo de y, mira a +x) suspendido a un palmo, apenas ladeado: asiento, respaldo con su moldura, los
  // costados tallados y el reclinatorio delante; debajo el piso roto
  pisoRoto(g, a, 10, 22);
  const b = g.sub(0, 0, 15 + a.r() * 4, r2(a, 4), r2(a, 6)), L = 46;
  b.caja(0, 0, 16, 12, L, 2.4, { mat: 'sv_madera', tono: 0.06 });
  b.caja(-5.5, 0, 18, 2, L, 24, { mat: 'sv_madera', tono: -0.04 });
  b.caja(-5.5, 0, 41, 3.2, L + 1, 2.2, { mat: 'sv_madera', tono: 0.1 });
  for (const y of [-L / 2, L / 2]) { b.caja(-1, y, 0, 14, 2.4, 40, { mat: 'sv_madera', tono: 0.02 }); b.cil(-1, y, 40, 2.4, 3, { mat: 'sv_madera', tono: 0.12 }); }
  b.caja(6.5, 0, 6, 3, L - 4, 2.2, { mat: 'sv_madera', tono: -0.08 });
  // pedazos del banco que se desprenden y quedaron quietos
  for (let i = 0; i < 3; i++) pedazo(b, a, r2(a, 6), r2(a, L / 2), -4 - a.r() * 6, 1.6, 'sv_madera');
  // las monjas del coro (flojo cerrado, 30 nov 2026: a la escala del juego eran bultos de piedra encapuchados). Menos y más
  // grandes: el velo negro, la toca blanca que enmarca la cara clara y la boca negra demasiado abierta, que se lee de lejos.
  // 'tres': dos, una que canta hacia adelante y otra con la cara vuelta hacia arriba; 'dos': una sola, de cara al cielo.
  // (`__bancoViejo` en el horneado vuelve a las tres encapuchadas de antes)
  if ((globalThis as any).__bancoViejo) { monjasViejas(b, a, v, L); return { piezas: g.ps, resplandor: { c: [0, 0, 4], r: 18, color: '#ff4a20' } }; }
  const poses: ('canta' | 'cielo')[] = v === 'tres' ? ['canta', 'cielo'] : v === 'dos' ? ['cielo'] : [];
  poses.forEach((pose, i) => {
    const y = poses.length === 1 ? r2(a, 3) : (i - 0.5) * L * 0.5 + r2(a, 2);
    monjaCoro(b.sub(-0.5, y, 18.4, r2(a, 10)), a, 52 + a.r() * 5, pose);
  });
  return { piezas: g.ps, resplandor: { c: [0, 0, 4], r: 18, color: '#ff4a20' } };
});
conVarianteY('sv_banco_coro');

obj('sv_atril', ['El atril de Vesperio', 'Vesperio\'s lectern'], ['abierto', 'hojas'], [1, 1], true, (v, f, g, a) => {
  pisoRoto(g, a, 7, 7);
  const s = g.sub(0, 0, 6 + a.r() * 2, r2(a, 8), r2(a, 3));
  // el pie: tres patas talladas, la columna torneada y el pupitre inclinado hacia +x
  for (let k = 0; k < 3; k++) { const t = (k / 3) * Math.PI * 2; s.palo([Math.cos(t) * 6, Math.sin(t) * 6, 0], [0, 0, 8], 1, { mat: 'sv_madera' }); }
  s.cil(0, 0, 6, 1.8, 30, { mat: 'sv_madera', r1: 1.3 }); for (const z of [12, 22, 32]) s.cil(0, 0, z, 2.4, 1.6, { mat: 'sv_madera', tono: 0.1 });
  const p = s.sub(0, 0, 38, 0, -32, 'y');
  p.caja(0, 0, 0, 16, 20, 1.6, { mat: 'sv_madera', tono: 0.06 }); p.caja(7.5, 0, 1.2, 1.2, 20, 1.6, { mat: 'sv_madera', tono: 0.12 });
  // la partitura abierta: dos hojas que alumbran, con el pentagrama y las notas en tinta (la canción de Vesperio)
  for (const sg of [-1, 1]) {
    p.caja(0, sg * 5, 1.9, 13, 9.4, 0.4, { mat: 'sv_pagina', tono: sg * 0.04 });
    for (let l = 0; l < 4; l++) p.caja(-4 + l * 2.6, sg * 5, 2.2, 0.3, 8, 0.15, { mat: 'sv_tinta' });
    for (let k = 0; k < 6; k++) p.elip(-4.6 + Math.floor(a.r() * 4) * 2.6 + 0.6, sg * 5 + r2(a, 3.4), 2.3, 0.6, 0.45, 0.15, { mat: 'sv_tinta' });
  }
  // la cinta roja que cuelga del libro y dos velas a los lados del pupitre
  s.caja(5, -2, 26, 0.4, 1, 12, { mat: 'sv_herida', tono: -0.4 });
  for (const sg of [-1, 1]) { s.cil(2, sg * 11, 30, 1.6, 0.8, { mat: 'mu_hierro' }); vela(s, 2, sg * 11, 30.8, 5 + a.r() * 3, 0.9, f, 8, sg + 2); }
  // las hojas sueltas que suben de la partitura y se quedan en el aire, ladeadas
  const nh = v === 'hojas' ? 7 : 4;
  for (let i = 0; i < nh; i++) { const t = a.r() * Math.PI * 2, d = 4 + a.r() * 12; g.sub(Math.cos(t) * d, Math.sin(t) * d, 46 + i * 6 + a.r() * 6, a.r() * 360, 20 + a.r() * 50).caja(0, 0, 0, 7, 9, 0.3, { mat: 'sv_pagina', tono: -0.15 - a.r() * 0.2 }); }
  return { piezas: g.ps, resplandor: { c: [2, 0, 46], r: 30, color: '#ff8a4a' } };
}, { cuadros: 8 });

obj('sv_campana_congelada', ['Campana que no termina de caer', 'Bell that never lands'], ['cae', 'vuelca'], [2, 2], true, (v, _f, g, a) => {
  // debajo, el piso que ya sabe que le va a caer: rajado en estrella, con la herida roja
  pisoRoto(g, a, 14, 14);
  for (let b = 0; b < 6; b++) { const t = (b / 6) * Math.PI * 2 + r2(a, 0.2); g.palo([0, 0, 0.15], [Math.cos(t) * (10 + a.r() * 6), Math.sin(t) * (10 + a.r() * 6), 0.15], 0.9, { mat: 'sv_herida' }); }
  g.elip(0, 0, 0.2, 5, 5, 0.3, { mat: 'sv_herida' });
  // la campana detenida en el aire, de boca abajo y ladeada (o volcándose)
  const vu = v === 'vuelca', e: [number, number, number] = vu ? [0.55, 0.25, -0.8] : [0.18, 0.1, -0.98], L = Math.hypot(...e);
  const ee = e.map((q) => q / L) as [number, number, number];
  campana(g, [r2(a, 2), r2(a, 2), vu ? 58 : 66], ee, 13, 'sv_bronce');
  // el badajo que asoma por la boca
  g.esf(ee[0] * 26 + r2(a, 1), ee[1] * 26, (vu ? 58 : 66) + ee[2] * 26, 2.4, { mat: 'mu_hierro' });
  // el yugo partido más arriba, la viga en dos pedazos y la soga que sube y se pierde
  const y = g.sub(-4, 0, 88, 30 + r2(a, 10), 10);
  y.caja(-8, 0, 0, 18, 5, 5, { mat: 'sv_madera', tono: 0.08 }); g.sub(10, 4, 92, 60, -22).caja(0, 0, 0, 14, 5, 5, { mat: 'sv_madera', tono: 0.02 });
  let p: [number, number, number] = [0, 0, (vu ? 58 : 66) + 4]; for (let k = 0; k < 6; k++) { const q: [number, number, number] = [p[0] + r2(a, 1.6) - 0.6, p[1] + r2(a, 1.2), p[2] + 8]; g.palo(p, q, 0.6, { mat: 'sv_soga' }); p = q; }
  // los pedazos de la torre que caen con ella, quietos
  for (let i = 0; i < 9; i++) { const t = a.r() * Math.PI * 2, d = 10 + a.r() * 12; pedazo(g, a, Math.cos(t) * d, Math.sin(t) * d, 18 + a.r() * 70, 2 + a.r() * 2.6); }
  return { piezas: g.ps, resplandor: { c: [0, 0, 3], r: 30, color: '#ff3a14' } };
});

obj('sv_vitral', ['Vitral que flota roto', 'Floating broken window'], ['rosa', 'santo', 'roto'], [2, 1], false, (v, _f, g, a) => {
  // el vitral ojival (a lo largo de x, de cara a +y, que es lo que ve la cámara) ladeado en el aire, con su tracería de piedra
  cascotes(g, 4, 12, 6, 'sv_piedra');
  const s = g.sub(0, 0, 18 + a.r() * 6, r2(a, 10), 0).sub(0, 0, 0, 0, 14 + a.r() * 8, 'x');
  const W = 26, HR = 30, per = ojiva(W, HR, 0.85, 6);
  // el marco: el perfil por fuera en piedra, el hueco por dentro
  s.prisma(per.map(([x, z]) => [x * 1.14, z * 1.05 - 1.6] as [number, number]), -1.6, 1.6, { mat: 'sv_piedra', tono: 0.05 });
  s.prisma(per, -2, 2, { mat: 'negro', resta: true });
  // los vidrios: en filas, cada uno de su color, algunos que faltan (roto) y el plomo entre medio
  const cols = v === 'rosa' ? ['sv_vidrio_rojo', 'sv_vidrio_oro', 'sv_vidrio_rojo', 'sv_vidrio_azul'] : v === 'santo' ? ['sv_vidrio_azul', 'sv_vidrio_oro', 'sv_vidrio_azul', 'sv_vidrio_rojo'] : ['sv_vidrio_rojo', 'sv_vidrio_azul', 'sv_vidrio_oro'];
  const falta = v === 'roto' ? 0.38 : 0.1, nx = 7, nz = 11, pw = W / nx, ph = (HR + 10) / nz;
  for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
    const x = -W / 2 + (i + 0.5) * pw, z = (k + 0.5) * ph;
    const enArco = z <= HR || Math.abs(x) <= (W / 2) * Math.sqrt(Math.max(0, 1 - ((z - HR) / 12) ** 2));
    if (!enArco || a.r() < falta) continue;
    // por anillos alrededor del centro del vitral: lo de afuera azul, el medio rojo y el corazón oro (en la rosa al revés)
    const d = Math.hypot(x / (W / 2), (z - 20) / 22), anillo = d < 0.38 ? 2 : d < 0.72 ? 1 : 0;
    const col = v === 'rosa' ? ['sv_vidrio_rojo', 'sv_vidrio_azul', 'sv_vidrio_oro'][anillo] : v === 'santo' ? ['sv_vidrio_azul', 'sv_vidrio_rojo', 'sv_vidrio_oro'][anillo] : cols[(i * 3 + k) % cols.length];
    s.caja(x, 0, z - ph / 2 + 0.6, pw - 1.2, 0.6, ph - 1.2, { mat: col, tono: r2(a, 0.1) - 0.08 });
  }
  for (let i = 1; i < nx; i++) s.caja(-W / 2 + i * pw, 0, 0, 1, 1, HR + 6, { mat: 'sv_plomo' });
  for (let k = 1; k < nz; k++) s.caja(0, 0, k * ph - 0.5, W, 1, 1, { mat: 'sv_plomo' });
  if (v === 'santo') { s.elip(0, 0.8, 26, 4, 0.4, 4, { mat: 'sv_vidrio_oro', tono: 0.2 }); s.caja(0, 0.8, 6, 3, 0.4, 16, { mat: 'sv_vidrio_azul', tono: 0.15 }); }
  // las esquirlas de vidrio quietas alrededor
  for (let i = 0; i < 10; i++) g.sub(r2(a, 24), r2(a, 10), 6 + a.r() * 50, a.r() * 360, a.r() * 90).caja(0, 0, 0, 1.6 + a.r() * 2, 0.3, 1.6 + a.r() * 2.4, { mat: cols[i % cols.length], tono: -0.1 });
  return { piezas: g.ps, resplandor: { c: [0, 6, 40], r: 34, color: v === 'santo' ? '#7a9aff' : '#ff6a3a' } };
});
