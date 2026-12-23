// El hilo de la luz (23 dic 2026): arma la lámpara de cada fuego quieto una vez y la antorcha del héroe todo el tiempo (luz_pintor.ts). La antorcha va siempre primero.
import { pintarLampara, pintarAntorcha, type DatosLuz } from './luz_pintor';
const zonas = new Map<string, DatosLuz>(); let cola: any[] = [], andando = false; const canal = new MessageChannel(); canal.port1.onmessage = () => paso(); const seguir = () => { if (!andando) { andando = true; canal.port2.postMessage(0); } };
function paso() { andando = false; const l = cola.shift(); if (!l) return; const D = zonas.get(l.clave); if (D) { const t0 = performance.now(), r = pintarLampara(D, l.x, l.y, l.h, l.r, l.c, l.calido); (self as any).postMessage({ t: 'lampara', clave: l.clave, id: l.id, ...r, ms: performance.now() - t0 }, [r.px.buffer]); } if (cola.length) seguir(); }
self.onmessage = (ev: MessageEvent) => {
  const m = ev.data;
  if (m.t === 'zona') { zonas.set(m.clave, m.d); while (zonas.size > 3) zonas.delete(zonas.keys().next().value!); cola = cola.filter((l) => zonas.has(l.clave)); }
  else if (m.t === 'lampara') { cola.push(m); seguir(); }
  else if (m.t === 'antorcha') { const D = zonas.get(m.clave); if (!D) { (self as any).postMessage({ t: 'antorcha', nada: true }); return; } const t0 = performance.now(), r = pintarAntorcha(D, m.hx, m.hy, m.cx, m.cy, m.r); (self as any).postMessage({ t: 'antorcha', clave: m.clave, ...r, r: m.r, ms: performance.now() - t0 }, [r.px.buffer]); }
};
