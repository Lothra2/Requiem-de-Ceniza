// El cierre del acto 1, «La brasa no» (unos 75 s): Ilvara cae en el fondo del pozo, la brasa escapa, sube y sale por
// Santa Oria con sus campanas, pasa por el campanario caído donde Vesperio le canta, toma el camino del sur, y en el brazo
// del héroe la Marca se calienta. Cierra con el cartel del acto 2. Ver ui/director.ts. Canon: CLAUDE.md, "Historia y canon".
import { ctx, W, H } from '../nucleo/lienzo';
import { aPant } from '../render/escena';
import { libreCerca, type Zona } from '../mundo/zona';
import { estallido } from '../render/brasa_cine';
import { dibujarRostro, rostroListo } from './cine_rostro';
import { brasaEn, type Guion, type Toma, type Texto } from './director';
import { avivaFuegos, golpeFinal, llamasPorVanos, llueveBrasas, prenden, racimo, revienta, salpica, sube as columna, suelta, trozos } from './cine_fuegos';
import { ondaAire } from '../render/aire';
import { linea, VIOLETA, metaDe, anclaJefe, piezasDe, despejarPiezas, charco, vez, soltarCuervos, dibujarCuervos, ceniza, despejarPies, latido, columnaDe, cartel } from './cine_kit';
const L = (n: number, t0: number, t1: number, o: Partial<Texto> = {}): Texto => linea(1, n, t0, t1, o);

/** La fachada de la catedral de Santa Oria (la pieza de adelante de la salida a la abadía). */
export const anclaFachada = (z: Zona): [number, number] => { const sa = z.salidas.find((q) => q.destino === 'a1_abadia1'); const f = sa?.piezas?.find((o) => /fachada/.test(o.id)) ?? sa?.piezas?.[sa.piezas.length - 1]; return f ? [f.cx + 0.5, f.cy + 0.5] : [z.W / 2, z.H / 2]; };
/** El campanario caído (el hito del camposanto). */
const anclaCampanario = (z: Zona): [number, number] => { const o = z.objetos.find((q) => q.id === 'acto_hito'); return o ? [o.cx + 0.5, o.cy + 0.5] : [z.W / 2, z.H / 3]; };
/** El camino del páramo, un poco adentro de la puerta del este (la que viene del camposanto). */
/** El camino del páramo, un poco adentro de la puerta del este (la que viene del camposanto). */
export const anclaCamino = (z: Zona): [number, number] => { const e = z.entradas.e ?? [z.W * 0.8, z.H / 2]; const q = libreCerca(z, e[0] - 22, e[1] + 4); return [q[0] + 0.5, q[1] + 0.5]; };
export const anclaCruz = (z: Zona): [number, number] => { const o = z.objetos.find((q) => q.id === 'acto_hito'); if (o) return [o.cx + 0.5, o.cy + 0.5]; const q = libreCerca(z, z.W / 2, z.H / 2); return [q[0] + 0.5, q[1] + 0.5]; };

// ------------------------------------------------------------------ la catedral: lo que la tapa sale y los vitrales arden
/** La pieza de adelante de la catedral (la fachada). */
const fachadaDe = (z: Zona) => { const ps = piezasDe(z, 'a1_abadia1'); return ps.find((o) => /fachada/.test(o.id)) ?? ps[ps.length - 1] ?? null; };
/** Los vitrales: los puntos más oscuros de la fachada (los vanos y la rosa), en una máscara roja que se enciende de abajo arriba. */
// (una por cuadro del atlas: la intro usa la fachada entera y el cierre la sellada)
const vitrales = new Map<any, HTMLCanvasElement>();
function mascaraVitral(q: any): HTMLCanvasElement | null {
  const ya = vitrales.get(q); if (ya) return ya; if (!q?.img) return null;
  const c = document.createElement('canvas'); c.width = q.w; c.height = q.h; const g = c.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(q.img, q.x, q.y, q.w, q.h, 0, 0, q.w, q.h);
  const im = g.getImageData(0, 0, q.w, q.h), d = im.data;
  for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) {
    const i = (y * q.w + x) * 4, l = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
    // (la sombra horneada es gris y semitransparente: queda afuera; los vanos son casi negros y opacos)
    const v = d[i + 3] > 230 && l < 15 && y < q.h * 0.86 ? Math.min(1, (15 - l) / 7) : 0;
    d[i] = 255; d[i + 1] = 70 + 60 * v; d[i + 2] = 20; d[i + 3] = Math.round(v * 255);
  }
  g.putImageData(im, 0, 0); vitrales.set(q, c); return c;
}
/** Los vitrales que arden: la máscara de la fachada sumada en su lugar, encendida hasta `sube` (0 a 1 del alto) y latiendo. */
export function vitralesArden(z: Zona, sube: number, k: number, t: number) {
  const f = fachadaDe(z); if (!f || k <= 0.01) return; const q = metaDe(f.id, f.v); const c = mascaraVitral(q); if (!c || !q) return;
  const [px, py] = aPant(f.cx + 0.5, f.cy + 0.5), x = Math.round(px - q.ax), y = Math.round(py - q.ay), corte = Math.round(q.h * (1 - Math.min(1, sube)));
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = k * (0.75 + 0.25 * Math.sin(t * 9.3) * Math.sin(t * 4.1 + 1));
  ctx.drawImage(c, 0, corte, q.w, q.h - corte, x, y + corte, q.w, q.h - corte);
  ctx.globalAlpha *= 0.55; ctx.drawImage(c, 0, corte, q.w, q.h - corte, x - 1, y + corte, q.w, q.h - corte); ctx.drawImage(c, 0, corte, q.w, q.h - corte, x + 1, y + corte, q.w, q.h - corte);
  ctx.restore(); llamasPorVanos(c, x, y, sube, k, t);
}
// ------------------------------------------------------------------ el guion
const tomas: Toma[] = [
  {
    // el fondo del pozo: desde detrás de una columna, Ilvara de rodillas que se mece, el héroe y Thor; el golpe corta a ×3
    id: 'pozo', dur: 10, zona: 'a1_pozo', ancla: anclaJefe, entra: 1.6, sale: 0.4, oscuridad: 0.84, hundir: 0.6,
    cam: [{ t: 0, x: 2.9, y: 1.2, alt: 50, zoom: 2, fy: 0.5 }, { t: 3.05, x: 1.8, y: 0.4, alt: 56, c: 'suave' }, { t: 3.06, x: 0.9, y: -0.5, alt: 58, zoom: 3, fy: 0.5 }, { t: 9.6, x: 0.7, y: -0.4, alt: 40, c: 'suave' }],
    actores: [
      { id: 'ilvara', tipo: 'mon', mon: 'abadesa', claves: [{ t: 0, x: 0, y: 0, mira: [3, -0.6], acc: 'herido', dur: 1.4, ritmo: 0.55, bucle: true }, { t: 3.55, acc: 'morir', ritmo: 0.42 }] },
      { id: 'heroe', tipo: 'heroe', claves: [{ t: 0, x: 3.6, y: -0.4, mira: [0, 0] }, { t: 2.2, x: 3.6, y: -0.4 }, { t: 3.0, x: 2.3, y: -0.9, c: 'lineal' }, { t: 3.0, acc: 'atacar', dur: 0.62, mira: [0, 0] }, { t: 3.8, acc: 'quieto', mira: [0, 0] }] },
      { id: 'thor', tipo: 'thor', claves: [{ t: 0, x: 3.2, y: 1.6, mira: [0, 0] }, { t: 1.3, acc: 'especial', dur: 0.9, mira: [0, 0] }, { t: 2.2, acc: 'quieto', mira: [0, 0] }] },
    ],
    focos: [{ de: 'ilvara', z: 80, r: 190 }, { de: 'heroe', z: 34, r: 120, k: 0.85 }],
    primer: [{ id: columnaDe, fx: 0.07, fy: 1.12, par: 1.8 }, { id: columnaDe, fx: 0.95, fy: 1.2, par: 2.2, espejo: true }],
    luces: [
      { id: 'velas', color: [255, 150, 80], sombra: true, titila: 0.12, claves: [{ t: 0, x: 2, y: 3, z: 40, r: 260, k: 0.6 }] },
      { id: 'frio', color: [140, 160, 220], sombra: true, claves: [{ t: 0, x: 1.5, y: 1.5, z: 160, r: 300, k: 0.55 }] },
    ],
    sonidos: [{ t: 0, id: 'organo_pozo', cine: true }, { t: 1.3, id: 'grunido', vol: 0.7 }, { t: 3.3, id: 'coro_muerte', cine: true }, { t: 3.3, id: 'golpe_carne' }, { t: 5.5, id: 'golpe', cine: true }, { t: 5.5, id: 'sub', cine: true }],
    temblores: [[5.5, 0.5, 3]],
    paso: (e, tl) => { vez(e, 'golpe', tl, 3.3, () => golpeFinal(e, 0.15, 0.1)); vez(e, 'sangre', tl, 5.5, () => { charco(e, 'c1', 0.3, 0.3, 0.3, 1.5); salpica(e, 0.2, 0.2, 1.1, 'sangre', 26); }); },
    textos: [L(0, 6.0, 9.7)],
  },
  {
    // la brasa no: un punto rojo late en el pecho del cuerpo, se enciende y sube; el héroe retrocede, Thor ladra
    id: 'brasa', dur: 9, zona: 'a1_pozo', ancla: anclaJefe, entra: 0.25, sale: 0.5, oscuridad: 0.9, hundir: 0.72,
    cam: [{ t: 0, x: 1.0, y: -0.2, alt: 22, zoom: 3, fy: 0.5 }, { t: 5.4, x: 0.9, y: -0.2, alt: 34 }, { t: 6.6, x: 0.8, y: -0.2, alt: 80, c: 'entra' }, { t: 9, x: 0.8, y: -0.2, alt: 86 }],
    actores: [
      { id: 'ilvara', tipo: 'mon', mon: 'abadesa', claves: [{ t: 0, x: 0, y: 0, dir: 's', acc: 'morir', ritmo: 60 }] },
      { id: 'heroe', tipo: 'heroe', claves: [{ t: 0, x: 2.3, y: -0.9, mira: [0, 0] }, { t: 3.5, x: 2.3, y: -0.9 }, { t: 3.5, mira: [0, 0] }, { t: 4.3, x: 3.1, y: -1.3, c: 'sale' }, { t: 6.4, dir: 'no' }] },
      { id: 'thor', tipo: 'thor', claves: [{ t: 0, x: 2.4, y: 1.5, mira: [0, 0] }, { t: 3.7, acc: 'especial', dur: 0.9, mira: [0, 0] }, { t: 4.6, acc: 'quieto', mira: [0, 0] }] },
    ],
    focos: [{ de: 'brasa', r: 210 }, { de: 'heroe', z: 34, r: 110, k: 0.7 }],
    primer: [{ id: columnaDe, fx: 0.9, fy: 1.16, par: 2.2, mas: 2 }],
    brasa: [{ t: 0.9, x: 0.15, y: 0.15, z: 5, k: 0, tam: 0.35 }, { t: 2.3, z: 9, k: 0.55, tam: 0.55 }, { t: 3.6, z: 40, k: 1, tam: 1, c: 'sale' }, { t: 5.8, z: 46, k: 1 }, { t: 6.7, z: 560, k: 1, c: 'entra' }],
    sonidos: [{ t: 0.9, id: 'brasa_nace', cine: true }, { t: 3.7, id: 'grunido' }, { t: 3.8, id: 'latido', cine: true }, { t: 4.9, id: 'latido', cine: true }, { t: 5.75, id: 'brasa_vuela', cine: true }, { t: 6.4, id: 'sub', cine: true }],
    temblores: [[2.3, 0.3, 1], [5.9, 0.9, 5]],
    paso: (e, tl) => {
      vez(e, 'sangre', tl, 0, () => { charco(e, 'c', 0.3, 0.3, 1.5, 1.6); });
      vez(e, 'pecho', tl, 2.3, () => estallido(e.brasa, (e.ax - e.ay) * 16, (e.ax + e.ay) * 8 - 8, 30, 0.7));
      vez(e, 'sale', tl, 5.9, () => { estallido(e.brasa, (e.ax - e.ay) * 16 + 4, (e.ax + e.ay) * 8 - 60, 40, 1); revienta(e, 0.15, 0.15, 1.9, { quedan: 9 }); columna(e, 0.15, 0.15, 'fuego', { t: -0.05 }); columna(e, 0.75, -0.35, 'fuego', { t: -0.22 }); columna(e, -0.45, 0.65, 'fuego', { t: -0.3 }); });
      vez(e, 'quedan', tl, 6.3, () => prenden(e, [[1.3, 0.2, 0, 14], [-0.9, 1.0, 0, 12], [0.4, -1.3, 0, 11], [-1.2, -0.4, 0, 13], [0.9, 1.4, 0, 10]], 2.6));
    },
    textos: [L(1, 4.2, 8.7)],
  },
  {
    // Santa Oria: la fachada entera (lo que la tapaba sale), los vitrales se encienden de abajo arriba y la brasa revienta
    // por encima de las agujas; tres campanadas solas y los cuervos
    id: 'catedral', dur: 9, zona: 'a1_cementerio', ancla: anclaFachada, entra: 0.5, sale: 0.6, oscuridad: 0.55, hundir: 0.5,
    preparar: (e) => { if (e.z) despejarPiezas(e.z, 'a1_abadia1'); },
    cam: [{ t: 0, x: 3.5, y: 3.5, alt: 330, zoom: 0.6, fy: 0.5 }, { t: 4.0, x: 3, y: 3, alt: 384, c: 'suave' }, { t: 9, x: 2.4, y: 0.4, alt: 420, c: 'suave' }],
    focos: [{ de: [0, 0], z: 330, r: 420 }, { de: 'brasa', r: 260 }],
    primer: [{ id: 'abo_arbol_muerto|retorcido', fx: 0.06, fy: 1.08, par: 1.7 }, { id: 'cem2_cruz_celta_alta|musgo', fx: 0.94, fy: 1.1, par: 2.1, mas: 2 }],
    luces: [
      { id: 'nave', color: [255, 60, 24], sombra: true, claves: [{ t: 0, x: 1.5, y: 1.5, z: 20, r: 260, k: 0 }, { t: 2.2, z: 160, r: 320, k: 0.6, c: 'entra' }, { t: 4.1, z: 420, r: 400, k: 0.7 }, { t: 4.22, z: 430, r: 900, k: 1.5 }, { t: 5.4, z: 460, r: 620, k: 0.6 }, { t: 7.5, r: 420, k: 0.3 }] },
      { id: 'luna', color: [130, 150, 210], claves: [{ t: 0, x: 6, y: 6, z: 500, r: 900, k: 0.6 }] },
    ],
    brasa: [{ t: 4.1, x: 0, y: 0, z: 430, k: 1, tam: 1.6 }, { t: 5.2, x: 0.5, y: -3, z: 540, k: 1, c: 'sale' }, { t: 9, x: 3, y: -16, z: 640, k: 0.9, tam: 1.1, c: 'suave' }],
    sonidos: [{ t: 0, id: 'sub', cine: true }, { t: 4.1, id: 'brasa_vuela', cine: true }, { t: 4.15, id: 'campana', cine: true }, { t: 5.9, id: 'campana', cine: true, tono: 0.94 }, { t: 7.7, id: 'campana', cine: true, tono: 0.89 }],
    temblores: [[4.1, 1.3, 7]],
    paso: (e, tl, _dt) => {
      vez(e, 'estalla', tl, 4.15, () => { estallido(e.brasa, (e.ax - e.ay) * 16, (e.ax + e.ay) * 8 - 430, 80, 1.3); racimo(e, 0, 0, 4.6, 6, 420, 1.1); ondaAire(e.ax + 2, e.ay + 2, 11, { z: 200, amp: 1.7, d: 1.1 }); });
      // (los pedazos que caen sobre el camposanto y revientan entre las tumbas)
      vez(e, 'trozos', tl, 4.25, () => { for (const [x, y, d] of [[7, 1.5, 1.5], [2, 8, 1.8], [9, 7, 2.1], [-3, 6.5, 1.65], [6.5, -4, 2.3]] as [number, number, number][]) suelta(e, 0.4, 0.4, 430, x, y, d, 6); });
      if (tl > 4.2 && tl < 8.2) llueveBrasas(e, 1, 1, 420, 520, _dt, 80);
      vez(e, 'sueltaCuervos', tl, 4.3, () => soltarCuervos(e, 0, 0, 16));
    },
    mundo: (e, tl, dt) => {
      // los vitrales: suben con la brasa (0 a 4,1 s), arden en el estallido y quedan latiendo, apagándose
      const sube = Math.min(1, tl / 4.1), k = tl < 4.1 ? 0.35 + 0.65 * sube : Math.max(0.35, 1 - (tl - 4.1) / 4);
      if (e.z) vitralesArden(e.z, sube, k, tl);
      dibujarCuervos(e, dt); trozos(e, dt, tl);
    },
    textos: [L(2, 4.8, 8.8)],
  },
  {
    // el campanario caído: la brasa vuela sobre las tumbas, la campana tumbada zumba y Vesperio la mira pasar. Sin texto
    id: 'campanario', dur: 10, zona: 'a1_cementerio', ancla: anclaCampanario, entra: 0.6, sale: 0.5, oscuridad: 0.8, hundir: 0.55,
    cam: [{ t: 0, x: 9, y: 11, alt: 90, zoom: 2, fy: 0.55 }, { t: 5.5, x: 4.0, y: 4.8, alt: 100, c: 'suave' }, { t: 10, x: 3.6, y: 4.4, alt: 100, c: 'suave' }],
    brasa: [{ t: 0, x: 16, y: 20, z: 200, k: 1, tam: 0.9 }, { t: 5.2, x: 1.6, y: 2.0, z: 120, k: 1, c: 'suave' }, { t: 8.2, x: -9, y: -9, z: 260, k: 1, c: 'entra' }],
    actores: [
      { id: 'vesperio', tipo: 'mon', mon: 'heraldo', sombra: ['#241c2c', 0.42], claves: [{ t: 0, x: 5.4, y: 6.6, dir: 'se', acc: 'quieto' }, { t: 3.6, mira: [1.6, 2.0] }, { t: 4.7, acc: 'lanzar', dur: 1.0, ritmo: 0.32, mira: [0, 0] }] },
    ],
    focos: [{ de: 'brasa', r: 230 }, { de: 'vesperio', z: 50, r: 150, k: 0.85 }],
    primer: [{ id: 'cem2_lapida_angel|musgo', fx: 0.1, fy: 1.1, par: 1.9 }, { id: 'cem_lapida_celta|con_musgo', fx: 0.86, fy: 1.08, par: 2.2, mas: 2 }],
    luces: [
      { id: 'luna', color: [120, 140, 200], claves: [{ t: 0, x: 4, y: 4, z: 300, r: 500, k: 0.28 }] },
      // la luz violeta de Vesperio, de costado (le enciende el canto, no lo tiñe)
      { id: 'ves', color: VIOLETA, sombra: true, claves: [{ t: 0, x: 6.8, y: 5.6, z: 46, r: 140, k: 0.75 }] },
    ],
    sonidos: [{ t: 0, id: 'coro_vesperio', cine: true }, { t: 4.4, id: 'zumbido', cine: true }],
    preparar: (e) => despejarPies(e, 5.4, 6.6, 3.2),
    paso: (e, tl, dt) => { const m = e.actores.get('vesperio') as any; if (e.j && m && Math.random() < dt * 6) ceniza(e.j, m.x, m.y, 1, '#9e96ae'); avivaFuegos(e, brasaEn(e, tl), 5); for (const [i, q] of [4.4, 5.5, 6.7].entries()) vez(e, 'zumba' + i, tl, q, () => ondaAire(e.ax + 1.6, e.ay + 2.0, 6 + i, { z: 20, amp: 0.8, d: 1.2, rgb: [210, 196, 240] })); },
  },
  {
    // Vesperio de cerca: baja los brazos, nos mira y da las gracias; retrocede a la niebla y se apaga en ceniza
    // (23 dic 2026: con su cuerpo propio, negro, se perdía en lo oscuro: más luz de costado, la de su vela en la cara, y sin la cruz de primer término, que en tinieblas era un garabato)
    id: 'vesperio', dur: 7, zona: 'a1_cementerio', ancla: anclaCampanario, entra: 0.3, sale: 0.9, oscuridad: 0.8, hundir: 0.5,
    cam: [{ t: 0, x: 5.3, y: 6.5, alt: 52, zoom: 3, fy: 0.58 }, { t: 7, x: 5.0, y: 6.2, alt: 56 }],
    actores: [
      { id: 'vesperio', tipo: 'mon', mon: 'heraldo', sombra: ['#241c2c', 0.42], claves: [{ t: 0, x: 5.4, y: 6.6, acc: 'lanzar', dur: 1.0, ritmo: 0.1, dir: 'n' }, { t: 2.0, acc: 'quieto', dir: 's' }, { t: 4.6, x: 5.4, y: 6.6, dir: 's', alfa: 1 }, { t: 4.6, dir: 's' }, { t: 6.8, x: 4.2, y: 5.4, alfa: 0, c: 'lineal' }] },
    ],
    focos: [{ de: 'vesperio', z: 56, r: 230, k: 1 }], sinClima: ['fx_luciernagas'],
    luces: [
      { id: 'ves', color: VIOLETA, sombra: true, titila: 0.08, claves: [{ t: 0, x: 7.0, y: 5.6, z: 50, r: 200, k: 1.1 }, { t: 5.4, k: 1.05 }, { t: 6.8, k: 0 }] },
      { id: 'cara', color: [226, 206, 255], titila: 0.06, claves: [{ t: 0, x: 6.2, y: 8.0, z: 74, r: 110, k: 0 }, { t: 1.8, k: 0 }, { t: 2.6, k: 0.5, c: 'suave' }, { t: 5.4, k: 0.45 }, { t: 6.8, k: 0 }] },
      { id: 'luna', color: [120, 138, 190], claves: [{ t: 0, x: 3, y: 3, z: 260, r: 460, k: 0.3 }] },
    ],
    preparar: (e) => despejarPies(e, 5.4, 6.6, 3.2),
    paso: (e, tl, dt) => { const m = e.actores.get('vesperio') as any; if (e.j && m && Math.random() < dt * (tl > 4.6 ? 30 : 6)) ceniza(e.j, m.x, m.y, tl > 4.6 ? 2 : 1, '#9e96ae'); },
    textos: [L(3, 2.2, 6.4, { tono: VIOLETA })],
  },
  {
    // el camino del sur: la brasa cruza el páramo como un cometa y la cámara la sigue
    id: 'sur', dur: 10, zona: 'a1_paramo', ancla: anclaCamino, entra: 0.7, sale: 0.7, oscuridad: 0.66, hundir: 0.42,
    cam: [{ t: 0, x: 16, y: -4, alt: 110, zoom: 1, fy: 0.5 }, { t: 4.6, x: 4, y: 2, alt: 120, c: 'suave' }, { t: 10, x: -8, y: 16, alt: 80, c: 'suave' }],
    brasa: [{ t: 0.6, x: 26, y: -8, z: 200, k: 1, tam: 1.5 }, { t: 4.6, x: 3, y: 2, z: 190, k: 1, tam: 1.5, c: 'suave' }, { t: 9.6, x: -16, y: 26, z: 90, k: 0.8, tam: 0.8, c: 'lineal' }],
    focos: [{ de: 'brasa', r: 330 }],
    primer: [{ id: 'par_matorral|seco', fx: 0.05, fy: 1.06, par: 1.8, mas: 2 }, { id: 'abo_arbol_muerto|partido', fx: 0.95, fy: 1.08, par: 1.6 }],
    luces: [{ id: 'luna', color: [110, 125, 170], claves: [{ t: 0, x: 0, y: 0, z: 400, r: 700, k: 0.22 }] }],
    sonidos: [{ t: 0, id: 'organo_sur', cine: true }, { t: 2.2, id: 'brasa_vuela', cine: true, vol: 0.6 }],
    // (un cometa se deshace: suelta pedazos que caen y revientan en el páramo, y los fuegos por donde pasa se avivan)
    paso: (e, tl) => { const b = brasaEn(e, tl); avivaFuegos(e, b, 5); if (b) for (const [i, q] of [1.6, 2.5, 3.3, 4.2, 5.1, 6.0, 7.0].entries()) vez(e, 'cae' + i, tl, q, () => suelta(e, b.x - e.ax, b.y - e.ay, b.z, b.x - e.ax - 2.5 - (i % 3), b.y - e.ay + 2 + ((i * 2) % 5), 1.15 + 0.12 * (i % 4), 4 + (i % 3))); },
    mundo: (e, tl, dt) => trozos(e, dt, tl),
    temblores: [[3.0, 0.3, 1.5], [5.4, 0.3, 1.5]],
    textos: [L(4, 2.6, 9.6)],
  },
  {
    // de vuelta en el pozo: el héroe solo junto al cuerpo, Thor se le arrima, y la Marca empieza a latir en su brazo
    id: 'marca', dur: 6, zona: 'a1_pozo', ancla: anclaJefe, entra: 0.8, sale: 0.25, oscuridad: 0.92, hundir: 0.7,
    cam: [{ t: 0, x: 2.2, y: -0.9, alt: 30, zoom: 3, fy: 0.5 }, { t: 3.4, x: 2.3, y: -0.85, alt: 33 }, { t: 3.41, x: 2.35, y: -0.8, alt: 30, zoom: 4, fy: 0.5 }, { t: 6, x: 2.4, y: -0.75, alt: 28 }],
    actores: [
      { id: 'ilvara', tipo: 'mon', mon: 'abadesa', claves: [{ t: 0, x: 0, y: 0, dir: 's', acc: 'morir', ritmo: 60 }] },
      { id: 'heroe', tipo: 'heroe', claves: [{ t: 0, x: 2.3, y: -0.9, mira: [0, 0] }, { t: 3.4, dir: 's' }] },
      { id: 'thor', tipo: 'thor', claves: [{ t: 0, x: 5.0, y: -2.6, mira: [2.3, -0.9] }, { t: 1.2, x: 5.0, y: -2.6 }, { t: 3.6, x: 3.2, y: -0.4, c: 'lineal' }, { t: 3.7, mira: [2.3, -0.9] }] },
    ],
    focos: [{ de: 'heroe', z: 34, r: 140 }],
    primer: [{ id: columnaDe, fx: 0.06, fy: 1.16, par: 2.2, mas: 2 }],
    luces: [{ id: 'marca', color: [255, 50, 24], sombra: true, claves: [{ t: 0, x: 2.45, y: -0.6, z: 26, r: 170, k: 0.5 }] }],
    sonidos: [{ t: 0, id: 'dron_marca', cine: true }, ...[0.4, 1.5, 2.6, 3.7, 4.8].map((t) => ({ t, id: 'latido', cine: true }))],
    paso: (e, tl) => { charco(e, 'c', 0.3, 0.3, 1.5, 1.6); const Ls = (e.j as any)?.lucesCine as any[] | undefined; const m = Ls?.find((l) => l.id === 'marca'); if (m) m.k = 0.25 + 0.75 * latido(tl - 0.4); },
  },
  {
    // el primer plano: el héroe grande de la vigilia, con su equipo, en la oscuridad; lo alumbra solo la Marca desde abajo.
    // Si el grande no llegó a pintarse, la toma no se ve
    id: 'rostro', dur: 7, entra: 0.15, sale: 1.2,
    omitir: (e) => !rostroListo(e.heroe),
    sonidos: [...[0.4, 1.5, 2.6, 3.7, 4.8, 5.9].map((t, i) => ({ t, id: 'latido', cine: true, vol: 1 + i * 0.12 }))],
    pantalla: (e, tl) => {
      ctx.save(); ctx.fillStyle = '#030202'; ctx.fillRect(0, 0, W, H); ctx.restore();
      dibujarRostro(e.heroe, tl, latido(tl - 0.4), Math.min(1, tl / 1.2));
      // brasas de pixel que suben desde abajo (de la Marca)
      const ch: { x: number; y: number; v: number; s: number }[] = (e.mem.chispas ??= []);
      if (ch.length < 30 && Math.random() < 0.4) ch.push({ x: W * (0.3 + Math.random() * 0.4), y: H, v: 20 + Math.random() * 40, s: Math.random() < 0.3 ? 2 : 1 });
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = ch.length - 1; i >= 0; i--) { const p = ch[i]; p.y -= p.v / 60; p.x += Math.sin(p.y * 0.05 + i) * 0.3; if (p.y < H * 0.35) { ch.splice(i, 1); continue; } ctx.globalAlpha = Math.min(1, (p.y - H * 0.35) / (H * 0.3)) * Math.min(1, tl / 1.2); ctx.fillStyle = p.y > H * 0.7 ? '#ffb060' : '#d04018'; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s * 2, p.s * 2); }
      ctx.restore();
    },
    textos: [L(5, 1.6, 6.6)],
  },
  {
    id: 'acto2', dur: 7, entra: 0, sale: 1.4,
    sonidos: [{ t: 0.35, id: 'titulo', cine: true }],
    pantalla: (_e, tl) => cartel(tl, 7),
  },
];

export const CINE_ACTO1: Guion = { id: 'acto1', acto: 1, tomas };
