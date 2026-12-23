// Obrero de los íconos 3D de los objetos (rendimiento, 23 dic 2026). Pintar un ícono tarda de 25 a 140 ms (el triple en un teléfono) y
// antes iba en el hilo del juego: abrir la bolsa o la tienda con cosas nuevas daba tirones de 0,2 a 1,2 s. Acá se pinta aparte y el
// juego recibe el dibujo hecho. Mismo código del motor, mismos puntos.
import { iconoObjeto3D, cacheIconos3D } from '../../../src/engine/gotico/iconos3d';
import { iconoArma3D, cacheArmas3D, panelInventario } from '../../../src/engine/gotico/hud';
import { tinte } from '../../../src/engine/gotico/apariencia';

/** Los materiales teñidos se registran al vuelo en el hilo principal: acá hay que volver a crearlos (como en pintor.worker.ts). */
function tenir(d: unknown) { for (const m of JSON.stringify(d).matchAll(/cu_tinte_(tela|cuero|metal|malla)_([0-9a-f]{6})/g)) tinte('#' + m[2], m[1] as any); }

/** Lo que ya se mandó de cada caché del motor (para mandar solo lo nuevo de cada pasada del panel). */
const mandados = [new Set<string>(), new Set<string>()];
function nuevos(i: number, c: Map<string, { w: number; h: number; data: Uint8ClampedArray }>, bufs: ArrayBuffer[]) {
  const o: [string, { w: number; h: number; data: Uint8ClampedArray }][] = [];
  for (const [k, r] of c) { if (mandados[i].has(k)) continue; mandados[i].add(k); const d = new Uint8ClampedArray(r.data); bufs.push(d.buffer); o.push([k, { w: r.w, h: r.h, data: d }]); }
  return o;
}
self.onmessage = (ev: MessageEvent) => {
  // (el panel del inventario: se arma acá entero solo para pintar sus íconos, y vuelven los que faltaban; el juego los mete en la caché del
  // motor y arma el panel de verdad sin esperar a ninguno)
  if (ev.data?.panel) {
    const { k, panel } = ev.data as { k: string; panel: { idioma: any; o: any } };
    try { tenir(panel.o); panelInventario(panel.idioma, panel.o); const bufs: ArrayBuffer[] = []; (self as any).postMessage({ k, iconos: nuevos(0, cacheIconos3D as any, bufs), armas: nuevos(1, cacheArmas3D as any, bufs) }, bufs); }
    catch (e) { (self as any).postMessage({ k, error: String(e) }); }
    return;
  }
  const { k, d, w, h } = ev.data as { k: string; d: any; w: number; h: number };
  try {
    tenir(d);
    const r = d.arma ? iconoArma3D(d.arma, w, h) : iconoObjeto3D(d, w, h);
    const copia = new Uint8ClampedArray(r.data); // (el original queda en la caché del motor de este obrero: no se entrega)
    (self as any).postMessage({ k, w: r.w, h: r.h, data: copia }, [copia.buffer]);
  } catch (e) { (self as any).postMessage({ k, error: String(e) }); }
};
