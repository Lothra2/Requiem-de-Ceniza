import { REGISTRO, huellaDe, type MapaGotico } from '../../../src/engine/gotico/index';
import { PUEBLO_GRANDE } from '../../../src/engine/gotico/catalogo/zz_pueblo_grande';

/**
 * El pueblo grande (7 dic 2026, Rick: "si quedaron altos entonces haz el campamento más grande para desplazarme más fácil y que
 * se guarden todas las proporciones").
 *
 * Las carpas, casas y puestos del pueblo eran más bajos que la gente (la puerta de la carpa redonda medía 40 puntos, el héroe
 * del B 77 a 90). Ahora cada pieza crece entera con su escala (`PUEBLO_GRANDE`, las gemelas `<id>_g` del catálogo) y el trazado
 * del pueblo crece con ellas: el paisaje de siempre (la misma receta y la misma semilla) se agranda `FACTOR` veces (posiciones,
 * pisos y la poza), las empalizadas y murallas se vuelven a tender a lo largo del borde nuevo, y la zona crece lo mismo
 * (`tamPueblo`). Vale en los dos modos. `__puebloViejo` vuelve al pueblo chico con las piezas de antes.
 */
export const FACTOR = 1.7;
export const puebloGrande = () => !(globalThis as any).__puebloViejo;

/** Ancho en baldosas de cada paisaje de pueblo (escenas.ts). */
const ANCHO_PAISAJE: Record<string, number> = { campamento: 12, desierto: 9, fortaleza: 9 };
/** Lo que crece la zona de un pueblo: el paisaje agrandado y el mismo margen de antes alrededor. */
export function tamPueblo(tam: [number, number], paisaje: string): [number, number] {
  const a = ANCHO_PAISAJE[paisaje] ?? 12, mas = Math.ceil(a * FACTOR) - a;
  return [tam[0] + mas, tam[1] + mas];
}
/** La gemela grande de una pieza del pueblo (o la misma, si no tiene). */
export const piezaGrande = (id: string) => (PUEBLO_GRANDE[id] && REGISTRO.some((d) => d.id === id + '_g') ? id + '_g' : id);
export const tieneGrande = (id: string) => !!PUEBLO_GRANDE[id];

const MURO = /empaliz|palizad|estacad|muralla/;

/** El paisaje del pueblo agrandado: pisos por baldosa, cada objeto en su punto por `FACTOR` (con su gemela grande) y los muros del
 *  borde tendidos otra vez de punta a punta, contiguos, a lo largo de la línea nueva. */
export function agrandarPaisaje(m: MapaGotico, F = FACTOR): MapaGotico {
  const A = Math.ceil(m.ancho * F), B = Math.ceil(m.alto * F);
  const pisos = new Array(A * B).fill(null).map((_, i) => { const x = i % A, y = (i - x) / A; return m.pisos[Math.min(m.alto - 1, Math.floor(y / F)) * m.ancho + Math.min(m.ancho - 1, Math.floor(x / F))]; });
  const objetos: MapaGotico['objetos'] = [];
  // los muros por línea: (eje, fila o columna fija) -> los de esa línea
  const lineas = new Map<string, { eje: 'x' | 'y'; fijo: number; desde: number; hasta: number; os: MapaGotico['objetos'] }>();
  for (const o of m.objetos) {
    const d = REGISTRO.find((q) => q.id === o.id);
    if (d && MURO.test(o.id)) {
      const [hw, hh] = huellaDe(d, o.v), eje = hw >= hh ? 'x' : 'y', fijo = eje === 'x' ? o.cy : o.cx, t = eje === 'x' ? o.cx : o.cy, k = eje + fijo;
      const l = lineas.get(k) ?? { eje, fijo, desde: t, hasta: t, os: [] }; l.desde = Math.min(l.desde, t); l.hasta = Math.max(l.hasta, t); l.os.push(o); lineas.set(k, l);
      continue;
    }
    objetos.push({ ...o, id: piezaGrande(o.id), cx: Math.round((o.cx + 0.5) * F - 0.5), cy: Math.round((o.cy + 0.5) * F - 0.5) });
  }
  for (const l of lineas.values()) {
    const d = REGISTRO.find((q) => q.id === l.os[0].id)!, [hw, hh] = huellaDe(d, l.os[0].v), largo = Math.max(hw, hh);
    const fijo = Math.round(l.fijo * F), a = Math.round(l.desde * F), b = Math.round(l.hasta * F);
    l.os.sort((p, q) => (l.eje === 'x' ? p.cx - q.cx : p.cy - q.cy));
    for (let t = a, i = 0; t <= b; t += largo, i++) { const o = l.os[i % l.os.length]; objetos.push({ ...o, cx: l.eje === 'x' ? t : fijo, cy: l.eje === 'x' ? fijo : t }); }
  }
  return { ...m, ancho: A, alto: B, pisos, objetos };
}
