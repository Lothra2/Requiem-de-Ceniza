// El nivel secreto (objetos de Diablo 2, 29 nov 2026): el Sueño de Vesperio. Solo se entra por la herida roja que abre el
// Relicario de Santa Oria en el Refugio con los trofeos de tres guardianes (juego/objetos_d2.ts, receta 'sueno').
//
// Canon: Vesperio canta de noche y lo que canta lo sueña. En su sueño la abadía de Santa Oria no se quema: se cae, para
// siempre, en pedazos sobre la nada, y la gente que él ablandó sigue en el coro con la boca abierta. Es el abismo de las islas
// con la gente de la abadía (penitentes, monjas huecas, los sin rostro, las aparecidas, los ahogados y los cultistas),
// muchos y apretados, y al fondo el que dirige el coro. No mueve ninguna zona de antes: se suma al final (una zona más en
// t370 y en conectividad).
import type { DefZona, Zona, ObjZ } from './zona';
import { rng } from '../nucleo/azar';
import CAJAS_SPRITE from './cajas_sprite.json';
import { REGISTRO } from '../../../src/engine/gotico/index';
import { ZONAS, POBL_ZONA, ENTRADA_ZONA, FRASE_JEFE_ZONA } from './actos';
import { POBLACION } from '../datos/monstruos';
import { VARIANTE_ZONA } from './zonas_propias';

export const ZONA_SUENO = 'zs_sueno';
const z: DefZona = {
  id: ZONA_SUENO, nombre: ['El Sueño de Vesperio', 'Vesperio\'s Dream'], acto: 1, nivel: 30, tipo: 'mazmorra', tema: 'abismo', tam: [20, 20],
  jefe: 'sacerdote_caido', islaJefe: 7, oscuridad: 0.84, densidad: 2.2, lateral: true,
  salidas: [{ destino: 'a1_refugio', entrada: 'herida', lado: 'arriba', nombre: ['El Refugio', 'The Refuge'] }],
};
ZONAS[ZONA_SUENO] = z;
POBLACION.sueno_vesperio = ['monja_hueca', 'penitente', 'sin_rostro', 'aparecida', 'ahogado', 'cultista'];
POBL_ZONA[ZONA_SUENO] = 'sueno_vesperio';
ENTRADA_ZONA[ZONA_SUENO] = ['La abadía cae. No termina de caer. Los bancos del coro flotan sobre la nada y en cada uno hay alguien cantando con la boca demasiado abierta.', 'The abbey falls. It never finishes falling. The choir pews float over nothing, and on each one someone is singing with their mouth open too wide.'];
FRASE_JEFE_ZONA[ZONA_SUENO] = ['«Más alto. Más alto. Él no oye si no sangra la garganta.» El que dirige el coro tiene la cara de Auren, pero los ojos no.', '"Louder. Louder. He does not hear unless the throat bleeds." The one leading the choir has Auren\'s face, but not his eyes.'];

// Lo propio del Sueño encima del abismo (zonas_propias.ts): el piso de la nave de Santa Oria sobre las islas, los bancos, las
// estatuas, las campanas y el púlpito de la abadía regados entre las runas del vacío, y la oscuridad roja de lo que se sueña.
VARIANTE_ZONA[ZONA_SUENO] = {
  piso: 'baldosa_catedral', parches: ['baldosa_catedral', 'a1_claustro', 'baldosa_catedral'],
  // (pulido visual, 30 nov 2026: piezas propias del sueño, catalogo/sueno.ts; `__suenoViejo` vuelve a lo de la abadía sola)
  // (lo del sueño va tres veces en la lista: el riego elige parejo entre todas las piezas que encuentra, y la abadía y el
  //  abismo traen muchas; así lo propio es la mitad de lo que se ve)
  disperso: [...Array(3).fill({ t: ['sueno' as any], p: ['sv_banco_coro', 'sv_atril', 'sv_vitral'] }), { t: ['monasterio'], p: ['estatua', 'pulpito', 'pila', 'charco'] }, { t: ['abismo'], p: ['abi_almas', 'abi_runa', 'abi_ojos'] }],
  grande: [...Array(2).fill({ t: ['sueno' as any], p: ['sv_campana_congelada', 'sv_banco_coro'] }), { t: ['abismo'], p: ['abi_torre_invertida', 'abi_estatua'] }],
  luces: [{ t: ['monasterio'], p: ['brasero', 'antorcha'] }, { t: ['sueno' as any], p: ['sv_atril'] }],
  tinta: [24, 3, 6], haz: { c: '255,96,70', dens: 0.004 }, motas: 'brasa',
};
/** Lo de antes: el abismo vestido con la abadía (sin las piezas del sueño). */
const VIEJA = {
  disperso: [{ t: ['monasterio'], p: ['banco', 'estatua', 'campana', 'pulpito', 'pila', 'charco'] }, { t: ['abismo'], p: ['abi_campana', 'abi_almas', 'abi_runa', 'abi_ojos'] }],
  grande: [{ t: ['monasterio'], p: ['mon_estatua', 'mon_pilar'] }, { t: ['abismo'], p: ['abi_torre_invertida', 'abi_estatua'] }],
  luces: [{ t: ['monasterio'], p: ['brasero', 'antorcha'] }],
};
const NUEVA = { disperso: VARIANTE_ZONA[ZONA_SUENO].disperso, grande: VARIANTE_ZONA[ZONA_SUENO].grande, luces: VARIANTE_ZONA[ZONA_SUENO].luces };
for (const k of ['disperso', 'grande', 'luces'] as const) Object.defineProperty(VARIANTE_ZONA[ZONA_SUENO], k, { get: () => ((globalThis as any).__suenoViejo ? VIEJA : NUEVA)[k] as any, enumerable: true, configurable: true });

/**
 * El coro (flojo cerrado, 30 nov 2026). Con el riego de antes salía un banco del coro por zona, a veces ninguno, y la gente del
 * coro no tenía dónde cantar. Ahora, con su propio azar, después del ruedo del jefe y de `desmontarFinal` (los dos bancos van en fila a propósito), se arman de tres a cuatro coros sobre las
 * islas: dos bancos en fila, a tres celdas uno del otro (más juntos, el de atrás quedaba montado bajo el de adelante), mirando a +x (lo que ve la cámara: las caras de las monjas) y a cinco celdas delante el atril de Vesperio (más cerca se montaba sobre el banco), en lo
 * abierto, lejos de las puertas (12) y de otro coro (14), y en la isla del jefe fuera de su ruedo. Un coro que corta el paso no se pone (se mide
 * lo que se alcanza desde la entrada antes y después). `poblar` le pone a los grupos de al lado las monjas huecas
 * (juego/sueno_coro.ts). `__suenoSinCoro` lo apaga (y `__suenoViejo` también).
 */
/** Lo que es estructura (bordes de las islas, puentes, muros): no cuenta como adorno montado (como en medir_espacios.mjs). */
const ESTRUCTURA = /muro|pared|muralla|almena|penasco|risco|nichos|reja|puerta|escalera|portal|piedra_viaje|borde|puente|riel|^via|isla|rio_|arroyo|dec_escalon|^casa_|esquina/;
function coroSueno(z: Zona, _def: DefZona) {
  const G = globalThis as any; if (G.__suenoSinCoro || G.__suenoViejo) return;
  const { W, H } = z, r = rng(z.semilla * 7919 + 4441);
  // lo suelto y chico del riego (sin tag, sin escena ni relato) le cede el sitio al coro: el coro es lo que tiene intención
  const CEDE = new Set(['riego', 'vida', 'macabro', 'horror', 'refugio', 'pie']);
  const cede = (o: ObjZ) => !o.tag && CEDE.has(o.capa ?? '') && o.hw * o.hh <= 6;
  const suyo = new Map<number, ObjZ>();
  for (const o of z.objetos) if (cede(o)) for (let y = Math.round(o.cy - (o.hh - 1) / 2); y < Math.round(o.cy - (o.hh - 1) / 2) + o.hh; y++) for (let x = Math.round(o.cx - (o.hw - 1) / 2); x < Math.round(o.cx - (o.hw - 1) / 2) + o.hw; x++) suyo.set(y * W + x, o);
  const libre = (x: number, y: number) => x >= 1 && y >= 1 && x < W - 1 && y < H - 1 && !!z.pisos[Math.floor(y / 5) * z.tw + Math.floor(x / 5)] && !(z.hueco && z.hueco[y * W + x]) && (!z.bloq[y * W + x] || suyo.has(y * W + x));
  const rect = (x0: number, y0: number, w: number, h: number) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (!libre(x, y)) return false; return true; };
  const e0 = z.entradas.arriba ?? z.entradas.herida ?? Object.values(z.entradas)[0];
  const alcanza = () => { if (!e0) return 0; const vis = new Uint8Array(W * H), i0 = Math.floor(e0[1]) * W + Math.floor(e0[0]), pila = [i0]; vis[i0] = 1; let n = 0;
    while (pila.length) { const i = pila.pop()!, x = i % W, y = (i - x) / W; n++; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X, b = z.bloq[j]; if (!vis[j] && b !== 1 && b !== 2 && !(z.hueco && z.hueco[j])) { vis[j] = 1; pila.push(j); } } }
    return n; };
  const puertas = [...Object.values(z.entradas), ...z.salidas.map((s): [number, number] => [s.cx, s.cy])];
  const jefe = z.spawns.find((s) => s.tipo === 'jefe');
  const coros: [number, number][] = [], meta = 3 + Math.floor(r() * 2);
  const C = CAJAS_SPRITE as unknown as Record<string, [number, number, number, number]>;
  const planos = new Set(REGISTRO.filter((d) => d.plano).map((d) => d.id));
  const caja = (o: ObjZ) => { const c = C[`${o.id}|${o.v}`]; if (!c) return null; const sx = (o.cx - o.cy) * 16, sy = (o.cx + o.cy) * 8; return [sx - c[2], sy - c[3], sx - c[2] + c[0], sy - c[3] + c[1]]; };
  const montada = (o: ObjZ, quitar: Set<ObjZ>): string | false => { const a = caja(o); if (!a) return false; const aa = (a[2] - a[0]) * (a[3] - a[1]);
    for (const q of z.objetos) { if (quitar.has(q)) continue; if (planos.has(q.id) || ESTRUCTURA.test(q.id) || q.capa === 'relleno' || Math.abs(q.cx - o.cx) > 14 || Math.abs(q.cy - o.cy) > 14) continue; const b = caja(q); if (!b) continue;
      const ix = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), iy = Math.min(a[3], b[3]) - Math.max(a[1], b[1]); if (ix <= 0 || iy <= 0) continue;
      if ((ix * iy) / Math.min(aa, (b[2] - b[0]) * (b[3] - b[1])) > 0.45) return q.id; }
    return false; };
  const pisa = (o: ObjZ, q: ObjZ) => { const a = caja(o), b = caja(q); if (!a || !b) return 0; const ix = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), iy = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);
    return ix <= 0 || iy <= 0 ? 0 : (ix * iy) / Math.min((a[2] - a[0]) * (a[3] - a[1]), (b[2] - b[0]) * (b[3] - b[1])); };
  let base = alcanza();
  // (los sitios donde cabe un coro con un anillo libre alrededor, barajados con el azar propio)
  // (en las dos direcciones: a lo largo de x mirando a +x, o de y con los bancos `_y` mirando a +y; los dos rumbos los ve la cámara)
  // (si no salen dos coros enteros, otra vuelta con coros de un banco solo: las islas chicas no dan para dos filas)
  const cabe = (x: number, y: number, ey: boolean, uno = false) => (ey ? rect(x - 2, uno ? y - 2 : y - 5, 5, uno ? 7 : 10) : rect(uno ? x - 2 : x - 5, y - 2, uno ? 7 : 10, 5));
  const cand: [number, number, boolean][] = [];
  for (let y = 5; y < H - 5; y++) for (let x = 5; x < W - 5; x++) for (const ey of [false, true]) if (cabe(x, y, ey, true)) cand.push([x, y, ey]);
  for (let i = cand.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [cand[i], cand[j]] = [cand[j], cand[i]]; }
  for (const uno of [false, true]) for (const [x, y, ey] of cand) {
    if (coros.length >= (uno ? 2 : meta)) break;
    if (!cabe(x, y, ey, uno)) continue;
    if (puertas.some(([a, b]) => Math.hypot(a - x, b - y) < 12) || coros.some(([a, b]) => Math.hypot(a - x, b - y) < 14)) continue;
    // los dos bancos (1 x 3) en fila y el atril delante (a +x, o a +y con los bancos `_y`)
    const en = (d: number): [number, number] => (ey ? [x, y + d] : [x + d, y]);
    const v1 = r() < 0.6 ? 'tres' : 'dos', v2 = r() < 0.5 ? 'tres' : 'dos', va = r() < 0.5 ? 'abierto' : 'hojas';
    const [ax, ay] = en(-1), [bx, by] = en(-4), [tx, ty] = en(4);
    const piezas: ObjZ[] = [
      { id: 'sv_banco_coro', v: v1 + (ey ? '_y' : ''), cx: ax, cy: ay, hw: ey ? 3 : 1, hh: ey ? 1 : 3, bloquea: true, capa: 'escena' },
      { id: 'sv_banco_coro', v: v2 + (ey ? '_y' : ''), cx: bx, cy: by, hw: ey ? 3 : 1, hh: ey ? 1 : 3, bloquea: true, capa: 'escena' },
      { id: 'sv_atril', v: va, cx: tx, cy: ty, hw: 1, hh: 1, bloquea: true, capa: 'escena' },
    ];
    if (uno) piezas.splice(1, 1);
    // la isla del jefe sí (es la más grande, y el que dirige el coro tiene su coro), pero fuera de su ruedo de 10 anillos y uno más
    if (jefe && piezas.some((o) => Math.max(Math.abs(o.cx - jefe.cx), Math.abs(o.cy - jefe.cy)) - Math.max(o.hw, o.hh) / 2 < 11.5)) continue;
    // lo suelto que cede: lo que está en el sitio (y un anillo alrededor) y lo chico cuya caja de dibujo pisaría a una pieza
    const quitar = new Set<ObjZ>();
    const [qx0, qy0, qw, qh] = ey ? [x - 3, y - 6, 7, 12] : [x - 6, y - 3, 12, 7];
    for (let yy = qy0; yy < qy0 + qh; yy++) for (let xx = qx0; xx < qx0 + qw; xx++) { const o = suyo.get(yy * W + xx); if (o) quitar.add(o); }
    for (const pz of piezas) for (let k = 0; k < 4; k++) { const q = montada(pz, quitar); if (!q) break; const o = z.objetos.find((w) => w.id === q && !quitar.has(w) && cede(w) && Math.abs(w.cx - pz.cx) <= 14 && Math.abs(w.cy - pz.cy) <= 14); if (!o) break; quitar.add(o); }
    // (nada montado: la caja de dibujo de cada pieza no pisa más del 45 % de la de otro adorno que queda, lo plano no cuenta)
    if (piezas.some((o) => montada(o, quitar))) continue;
    // (y entre las del coro: de lado, con los bancos `_y`, la fila de atrás podía quedar bajo la de adelante)
    if (piezas.some((a, i) => piezas.some((b, k) => k > i && pisa(a, b) > 0.5))) continue;
    const celdas: number[] = [];
    for (const o of piezas) for (let yy = o.cy - (o.hh - 1) / 2; yy <= o.cy + (o.hh - 1) / 2; yy++) for (let xx = o.cx - (o.hw - 1) / 2; xx <= o.cx + (o.hw - 1) / 2; xx++) celdas.push(yy * W + xx);
    for (const c of celdas) z.bloq[c] = 1;
    const n = alcanza();
    if (n < base - celdas.length) { for (const c of celdas) z.bloq[c] = 0; continue; }
    // fuera lo que cedió (su celda vuelve a quedar libre si no es de las del coro)
    if (quitar.size) { z.objetos = z.objetos.filter((o) => !quitar.has(o)); const mias = new Set(celdas);
      for (const o of quitar) for (let yy = Math.round(o.cy - (o.hh - 1) / 2); yy < Math.round(o.cy - (o.hh - 1) / 2) + o.hh; yy++) for (let xx = Math.round(o.cx - (o.hw - 1) / 2); xx < Math.round(o.cx - (o.hw - 1) / 2) + o.hw; xx++) { const i = yy * W + xx; if (suyo.get(i) === o) { suyo.delete(i); if (!mias.has(i) && z.bloq[i] !== 2) z.bloq[i] = 0; } } }
    base = alcanza(); z.objetos.push(...piezas); coros.push([x, y]);
  }
  z.coros = coros;
}
VARIANTE_ZONA[ZONA_SUENO].tras = coroSueno;
