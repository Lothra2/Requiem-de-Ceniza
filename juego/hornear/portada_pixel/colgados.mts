// Los ahorcados de la portada, pintados por el motor en una pose propia (`colgado`, registrada acá en ACCIONES_EXTRA: no
// toca src/engine/gotico, así no cambia __PINTOR__): el cuello quebrado, la cabeza caída de costado, los hombros vencidos,
// los brazos sueltos (o atados atrás), las piernas que cuelgan con peso y las puntas de los pies hacia abajo.
// Cada uno se pinta en varios giros sobre la soga (yaw) y se guarda en flotantes con dónde caen el nudo, el cuello y la
// cadera en la imagen, para que pixel.py lo parta (arriba y piernas), lo gire en alta y lo lleve a la paleta.
// Uso: npx tsx juego/hornear/portada_pixel/colgados.mts   (deja /tmp/requiem-pixel/colgados/*.f32 y colgados.json)
import { writeFileSync, mkdirSync } from 'node:fs';
import { iluminar, escalarPiezas, type Luz, type Modelo } from '../../../src/engine/gotico/estudio';
import { CUERPOS, EQUIPOS, transformar, ejeAng, ap } from '../../../src/engine/gotico/actos45';
import { ACCIONES_EXTRA, type Pose } from '../../../src/engine/gotico/figura';
import { esqueleto, personajeEscena } from '../../../src/engine/gotico/cuerpo';
import { aPantalla, pintarEscena } from '../../../src/engine/gotico/render';
import { desdeRaster, lamina } from '../../../src/engine/gotico/cine';

// La cámara del juego mira desde arriba (isométrica, 30° de alto): un ahorcado así se ve desde arriba, todo coronilla y
// hombros. Para la portada se lo inclina 30° hacia atrás sobre el eje que cruza la vista: la proyección del juego
// queda de costado, ortográfica y pareja (1,414 en los dos ejes).
const INCL = ejeAng([1, -1, 0], 30);
function pintarDeCostado(clave: string, cu: any, eq: any, dir: any, acc: any, k: number): Modelo {
  const esc = personajeEscena(cu, eq, dir, acc, 0, { detalle: 2 });
  const r = pintarEscena({ ...esc, sinSombra: true, ss: 3, piezas: escalarPiezas(transformar(esc.piezas, INCL), k) } as any);
  let img = desdeRaster(r.img), ancla: [number, number] = [r.ancla[0], r.ancla[1]];
  let x0 = img.w, y0 = img.h, x1 = -1, y1 = -1;
  for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) if (img.d[(y * img.w + x) * 4 + 3] > 0.02) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, c = lamina(w, h);
  for (let y = 0; y < h; y++) c.d.set(img.d.subarray(((y + y0) * img.w + x0) * 4, ((y + y0) * img.w + x1 + 1) * 4), y * w * 4);
  img = c; ancla = [ancla[0] - x0, ancla[1] - y0];
  void clave; return { img, ancla };
}
const D = '/tmp/requiem-pixel/colgados/'; mkdirSync(D, { recursive: true });

type Ajuste = (p: Pose) => void;
// la base: suspendido (las piernas no llegan al piso: puntas abajo), el peso vencido
const base = (p: Pose) => {
  p.plantado = true; p.puntillas = [1, 1]; p.alza = [0.6, 0]; p.pasos = [0.5, -0.4]; p.abre = [-0.9, -1.1]; p.pieGiro = [-10, 6];
  p.bajar = -1.4; p.torso = 6; p.giroTorso = 0; p.giroCadera = 0; p.ladeoCadera = 0; p.lateral = 0;
  p.hombros = [-1.1, -0.7]; p.respira = 0;
  p.hombroD = [4, 5, 9, 4]; p.hombroI = [2, 6, 13, 8];
};
const POSES: Record<string, Ajuste> = {
  // el del capuchón pardo: el cuello quebrado a su derecha, la cabeza caída sobre el hombro
  colgado_a: (p) => { base(p); p.cabeza = 24; p.ladeoCabeza = 52; p.giroCabeza = 12; p.ladeo = -4; p.hombroD = [7, 4, 6, 2]; p.hombroI = [1, 7, 15, 10]; p.alza = [0.2, 1.1]; },
  // el viejo pálido: las manos atadas atrás, la cabeza vencida adelante y a la izquierda, la barba sobre el pecho
  colgado_b: (p) => { base(p); p.cabeza = 38; p.ladeoCabeza = -22; p.giroCabeza = -8; p.ladeo = 3; p.torso = 9; p.manoD = [-4.5, 2.2, 17]; p.manoI = [-4.5, -2.2, 17]; p.codoD = [-0.8, 0.6, 0]; p.codoI = [-0.8, -0.6, 0]; p.pasos = [0.2, -0.2]; p.abre = [-1.4, -1.4]; },
  // el de los harapos negros: una rodilla doblada (pateó), la cabeza ladeada a la izquierda, un brazo un poco abierto
  colgado_c: (p) => { base(p); p.cabeza = 20; p.ladeoCabeza = -46; p.giroCabeza = -14; p.ladeo = 5; p.hombroD = [2, 12, 18, 6]; p.hombroI = [6, 4, 8, 0]; p.alza = [3.2, 0.3]; p.pasos = [-1.6, 0.6]; },
};
for (const [id, fn] of Object.entries(POSES)) ACCIONES_EXTRA[id] = { cuadros: 1, pose: (p: Pose) => fn(p) } as any;

// la luna está arriba y un poco a la izquierda, detrás de ellos: clave de arriba, contraluz plateado en los cantos de arriba
const luz: Luz = { amb: [0.82, 0.84, 0.9], desat: 0.25, clave: { dir: [-0.35, -1], k: 0.55, c: [0.9, 0.94, 1.04] },
  bordes: [{ dx: -1, dy: -1, c: [0.62, 0.66, 0.76], k: 0.75 }, { dx: 1, dy: -1, c: [0.42, 0.45, 0.54], k: 0.4 }] };
const HOMBRES: [string, any, any, string, number][] = [
  ['a', CUERPOS.muerto, EQUIPOS.preso, 'colgado_a', 70],
  ['b', CUERPOS.palido, EQUIPOS.harapos, 'colgado_b', 20],
  ['c', CUERPOS.muerto, { torso: { tipo: 'harapos', mat: 'cu_tela_verde' }, piernas: { tipo: 'pantalon', mat: 'cu_tela_negra' } }, 'colgado_c', 30],
];
const GIROS = [-24, -12, 0, 12, 24];
const K = 4, ALTO = 320;
const sal: any[] = [];
for (const [n, cu, eq, acc, rumbo] of HOMBRES) for (const g of GIROS) {
  const dir = ('r' + (rumbo + g)) as any;
  const m = pintarDeCostado(`col_${n}_${g}`, cu, eq, dir, acc as any, K);
  const pz = iluminar(m, ALTO, luz);
  const s = ALTO / m.img.h;
  // los huesos que importan, en puntos de la imagen
  const e = esqueleto(cu, dir, acc as any, 0);
  const px = (p: number[]) => { const q = aPantalla(ap(INCL, p as any)); return [pz.ax + q[0] * K * s, pz.ay + q[1] * K * s]; };
  const cad = px(e.piernas.map((l) => l.cad).reduce((a, b) => [a[0] + b[0] / 2, a[1] + b[1] / 2, a[2] + b[2] / 2], [0, 0, 0]));
  const cuello = px(e.T(0, 0, e.hombroZ + 2.2));
  const cabeza = px(e.cab(0, 0, e.cz));
  const nuca = px(e.cab(-1.5, 0, e.cz + 2.5));
  const pies = e.piernas.map((l) => px(l.punta));
  const nombre = `${n}_${g}`;
  writeFileSync(D + nombre + '.f32', Buffer.from(pz.cuerpo.d.buffer));
  sal.push({ n: nombre, hombre: n, giro: g, w: pz.cuerpo.w, h: pz.cuerpo.h, cad, cuello, cabeza, nuca, pies });
  console.log(nombre, pz.cuerpo.w, pz.cuerpo.h, 'cadera', cad.map((v) => v.toFixed(1)), 'cuello', cuello.map((v) => v.toFixed(1)));
}
writeFileSync(D + 'colgados.json', JSON.stringify(sal));
