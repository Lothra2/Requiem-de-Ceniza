// El obrero de los atlas por rumbo (24 dic 2026, motor/cuerpos_grandes.ts): baja, decodifica y recorta fuera de la página, así armar el cuerpo de
// un jefe en plena pelea no le quita ni un cuadro al juego. Recibe `{ max, quedan }` una vez y después los pedidos; devuelve la imagen lista.
import { Taller, bajaBlob, type Pedido } from './mini_obra';
let T: Taller | null = null;
self.onmessage = (e: MessageEvent) => {
  const d = e.data; if (d.max) { T = new Taller(d.max, d.quedan, (w, h) => new OffscreenCanvas(w, h), bajaBlob, undefined, d.red); T.avisa = (id, k) => (self as any).postMessage({ id, k }); T.falto = (u) => (self as any).postMessage({ falto: u }); return; }
  const p = d as Pedido; T!.pedir(p).then((b) => (self as any).postMessage({ id: p.id, b }, b ? [b] : []), () => (self as any).postMessage({ id: p.id, b: null }));
};
