// Obrero de la corrida armada (render/carrera_fina.ts, modo B): arma los cuadros que faltan de la carrera de 48 a partir de los que ya
// están pintados (motor/intermedio.ts), mientras el pintor del 3D pinta los de verdad. Sin DOM, sin el motor: solo los puntos.
import { intermedio, type CrudoI } from './intermedio';

self.onmessage = (ev: MessageEvent) => {
  const { id, a, b, S, R } = ev.data as { id: number; a: CrudoI; b: CrudoI; S: number; R: number };
  try {
    const t0 = performance.now();
    const r = intermedio(a, b, R ?? 3, 'mezcla', S ?? 0.5);
    // (la hoja del arma, relativa al ancla: de un cuadro al otro corre lineal; la máscara de tramos que se ven, la del más cercano)
    let hoja: number[] | undefined;
    const ha = a.hoja, hb = b.hoja;
    if (ha && hb && ha.length === hb.length) hoja = ha.map((v, i) => (i === 4 ? (S < 0.5 ? v : hb[i]) : v + (hb[i] - v) * S));
    else hoja = (S < 0.5 ? ha : hb) ?? ha ?? hb;
    const bufs: ArrayBuffer[] = [r.data.buffer as ArrayBuffer]; if (r.rel) bufs.push(r.rel.buffer as ArrayBuffer); if (r.alt) bufs.push(r.alt.buffer as ArrayBuffer);
    (self as any).postMessage({ id, r: { ...r, hoja }, ms: performance.now() - t0 }, bufs);
  } catch (e) { (self as any).postMessage({ id, error: String(e) }); }
};
