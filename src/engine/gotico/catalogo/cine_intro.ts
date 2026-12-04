import { registrar, type Arma, type Pieza } from '../objeto';
import { G } from '../kit_muerte';
import { campana } from './hitos_mayores';
import { MATERIALES } from '../materiales';

// El hábito de los monjes de la intro (`cine_monje` en juego/src/datos/hornear_extra.ts): lana parda casi negra y lisa. Con el
// ruido de la tela de siempre, a ×1,6 y ×2 de la película el hábito se leía como pelo o paja. Va acá porque los obreros del
// horneado cargan el catálogo.
if (!MATERIALES.cu_habito) MATERIALES.cu_habito = { rampa: ['#0a0706', '#141010', '#1f1916', '#2b231e', '#382e27', '#473a31', '#57483c'], ruido: 0.04, escala: 0.6, local: true } as any;

// Piezas de la intro hecha película (juego/src/ui/cine_intro.ts): no las pone ningún mapa, las pone la toma en su copia de la zona.

/**
 * El campanil de madera de Santa Oria: cuatro postes de roble con sus tornapuntas sobre zapatas de piedra, la viga de las
 * campanas, un tejadillo a dos aguas y tres campanas de bronce con verdín (grande, mediana y chica) que se mecen cada una a su
 * ritmo, con el badajo que se atrasa. `s0`..`s15` son los dieciséis cuadros de una vuelta del vaivén (la toma los pasa en orden):
 * tocan solas, sin nadie en las sogas, que cuelgan sueltas y se mecen con ellas.
 */
const N = 16;
const CAMPANAS: { x: number; R: number; A: number; f: number }[] = [
  { x: -25, R: 11, A: 34, f: 0.25 },
  { x: 0, R: 16, A: 28, f: 0 },
  { x: 24, R: 9, A: 40, f: 0.55 },
];
function campanil(v: string, a: Arma): Pieza[] {
  const ps: Pieza[] = [], g = new G(a, ps), k = (Number(v.slice(1)) || 0) / N;
  const VIGA = 122;
  // zapatas, postes y tornapuntas
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    const x = sx * 40, y = sy * 13;
    g.caja(x, y, 0, 12, 12, 6, { mat: 'mon_piedra', tono: -0.05 });
    g.caja(x, y, 6, 6, 6, VIGA - 2, { mat: 'madera_vieja', tono: sy > 0 ? 0 : -0.06 });
    g.palo([x, y, 30], [x - sx * 14, y, VIGA - 6], 1.6, { mat: 'madera_vieja', tono: -0.08 });
  }
  // los travesaños de abajo y las cruces de los costados
  for (const sy of [-1, 1]) g.caja(0, sy * 13, 34, 86, 4, 4, { mat: 'madera_vieja', tono: -0.04 });
  for (const sx of [-1, 1]) { g.palo([sx * 40, -13, 40], [sx * 40, 13, 100], 1.3, { mat: 'madera_vieja', tono: -0.1 }); g.palo([sx * 40, 13, 40], [sx * 40, -13, 100], 1.3, { mat: 'madera_vieja', tono: -0.1 }); }
  // las vigas de arriba y la de las campanas, con sus herrajes
  for (const sy of [-1, 1]) g.caja(0, sy * 13, VIGA, 92, 6, 6, { mat: 'madera_vieja', tono: 0.04 });
  g.caja(0, 0, VIGA + 2, 86, 7, 7, { mat: 'madera_vieja', tono: 0.08 });
  for (const sx of [-1, 1]) g.caja(sx * 40, 0, VIGA + 1, 8, 30, 3, { mat: 'hierro', tono: -0.1 });
  // el tejadillo
  // (alto sobre la viga y angosto: desde la cámara no tapa las campanas)
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) g.caja(sx * 40, sy * 8, VIGA + 6, 3, 3, 22, { mat: 'madera_vieja', tono: -0.06 });
  g.poli([[-48, -14, VIGA + 28], [48, -14, VIGA + 28], [-48, 14, VIGA + 28], [48, 14, VIGA + 28], [-48, 0, VIGA + 42], [48, 0, VIGA + 42]], { mat: 'teja' });
  g.caja(0, 0, VIGA + 41, 98, 3, 3, { mat: 'madera_vieja', tono: -0.1 });
  // las campanas: cada una gira alrededor de la viga (eje x) con su vaivén y su badajo atrasado
  for (const c of CAMPANAS) {
    const ang = c.A * Math.sin((k + c.f) * Math.PI * 2), angB = c.A * 0.7 * Math.sin((k + c.f - 0.12) * Math.PI * 2);
    const p = g.sub(c.x, 0, VIGA, 0, ang, 'x');
    // el yugo de madera, las asas de hierro y la campana colgando
    p.caja(0, 0, -4, c.R * 1.5, 7, 6, { mat: 'madera_vieja', tono: 0.06 });
    for (const s of [-1, 1]) p.caja(s * c.R * 0.35, 0, -9, 2, 3, 6, { mat: 'hierro' });
    campana(p, [0, 0, -8], [0, 0, -1], c.R, 'hit_bronce_verdin');
    const b = g.sub(c.x, 0, VIGA - 9, 0, angB, 'x'), L = c.R * 1.55 * 0.92;
    b.palo([0, 0, 0], [0, 0, -L + 3], 0.8, { mat: 'hierro' }); b.esf(0, 0, -L + 2, c.R * 0.18, { mat: 'hierro' });
    // la soga suelta, que se mece con la campana
    const sg = g.sub(c.x + c.R * 0.5, 0, VIGA - 4, 0, ang * 0.5, 'x');
    sg.palo([0, 0, 0], [0, 2, -VIGA + 18], 0.6, { mat: 'cuerda' });
  }
  return ps;
}
registrar({
  id: 'cine_campanil', nombre: ['Campanil de Santa Oria', 'Santa Oria bell frame'], tema: 'cine' as any, variantes: Array.from({ length: N }, (_, i) => 's' + i), huella: [5, 2], bloquea: true,
  armar: (v, _f, a) => campanil(v, a),
});
