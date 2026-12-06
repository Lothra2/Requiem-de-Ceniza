// Las piezas de la portada pintadas con el motor del juego: los ahorcados (cuerpos de verdad del motor, en harapos) y el
// pueblo abandonado (casas, molino, capilla y atalaya del catálogo). Las deja en flotantes en /tmp/requiem-pixel/piezas
// para que pixel.py las lleve a la paleta. Uso: npx tsx juego/hornear/portada_pixel/piezas.mts [LAB=1 solo prueba poses]
import { writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { modelo, modeloPersonaje, iluminar, escalarPiezas, type Luz, type Modelo } from '../../../src/engine/gotico/estudio';
import { CUERPOS, EQUIPOS, transformar, ejeAng } from '../../../src/engine/gotico/actos45';
import { objeto, herramientas } from '../../../src/engine/gotico/objeto';
import { pintarEscena } from '../../../src/engine/gotico/render';
import { desdeRaster, lamina } from '../../../src/engine/gotico/cine';
const raiz = new URL('../../../src/engine/gotico/', import.meta.url).pathname;
for (const f of readdirSync(raiz + 'catalogo')) if (f.endsWith('.ts')) await import(raiz + 'catalogo/' + f);
const D = '/tmp/requiem-pixel/piezas/'; mkdirSync(D, { recursive: true });
// (dic 2026) El pueblo de costado: la cámara del juego mira desde arriba y las casas se leían como rombos isométricos
// sueltos en la bruma. Se inclinan 30° hacia atrás sobre el eje que cruza la vista (como los ahorcados de colgados.mts):
// quedan a la altura del ojo, en tres cuartos, con el techo de perfil.
const INCL = ejeAng([1, -1, 0], 30);
function deCostado(id: string, v: string, f: number, k: number): Modelo {
  const a = objeto(id).armar(v, f, herramientas(1)) as any, esc = Array.isArray(a) ? { piezas: a } : a;
  const r = pintarEscena({ ...esc, sinSombra: true, ss: 2, piezas: escalarPiezas(transformar(esc.piezas, INCL), k), resplandor: undefined } as any);
  const img0 = desdeRaster(r.img);
  let x0 = img0.w, y0 = img0.h, x1 = -1, y1 = -1;
  for (let y = 0; y < img0.h; y++) for (let x = 0; x < img0.w; x++) if (img0.d[(y * img0.w + x) * 4 + 3] > 0.02) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, c = lamina(w, h);
  for (let y = 0; y < h; y++) c.d.set(img0.d.subarray(((y + y0) * img0.w + x0) * 4, ((y + y0) * img0.w + x1 + 1) * 4), y * w * 4);
  return { img: c, ancla: [r.ancla[0] - x0, r.ancla[1] - y0] };
}
const luz: Luz = { amb: [1, 1, 1], desat: 0.25, clave: { dir: [-0.7, -0.7], k: 0.55 }, bordes: [{ dx: -1, dy: -1, c: [0.55, 0.52, 0.44], k: 0.6 }] };
const guardar = (n: string, m: any, alto: number) => {
  const p = iluminar(m, alto, luz);
  writeFileSync(D + n + '.f32', Buffer.from(p.cuerpo.d.buffer));
  return { n, w: p.cuerpo.w, h: p.cuerpo.h, ax: p.ax, ay: p.ay };
};
const sal: any[] = [];
if (process.env.LAB) {
  for (const [acc, f] of [['herido', 0], ['herido', 2], ['morir', 1], ['morir', 2], ['quieto', 0]] as const)
    for (const dir of ['s', 'se', 'so'] as const) sal.push(guardar(`lab_${acc}${f}_${dir}`, modeloPersonaje(`lab${acc}${f}${dir}`, CUERPOS.muerto, EQUIPOS.preso, dir, acc, f, 4), 240));
} else {
  const cuerpos: [string, any, any, string, any, number][] = [
    ['ahorcado0', CUERPOS.muerto, EQUIPOS.preso, 'se', 'morir', 1],
    ['ahorcado1', CUERPOS.palido, EQUIPOS.harapos, 'so', 'quieto', 0],
    ['ahorcado2', CUERPOS.muerto, EQUIPOS.harapos, 's', 'morir', 1],
  ];
  for (const [n, cu, eq, dir, acc, f] of cuerpos) sal.push(guardar(n, modeloPersonaje(n, cu, eq, dir, acc, f, 4), 260));
  for (const [n, id, v, f, alto] of [['casa1', 'casa_entramado', 'abandonada', 0, 150], ['casa2', 'casa_dos_pisos', 'abandonada', 0, 170], ['capilla', 'casa_capilla', 'ruinosa', 0, 170],
    ['atalaya', 'casa_atalaya', 'madera_rota', 0, 190], ['granero', 'casa_granero', 'abandonado', 0, 150]] as [string, string, string, number, number][])
    sal.push(guardar(n, deCostado(id, v, f, 2), alto));
  for (let f = 0; f < 6; f++) sal.push(guardar('molino' + f, deCostado('casa_molino', 'abandonado', f, 2), 200));
  void modelo;
}
writeFileSync(D + 'piezas.json', JSON.stringify(sal));
console.log(sal.map((s) => `${s.n} ${s.w}x${s.h}`).join('\n'));
