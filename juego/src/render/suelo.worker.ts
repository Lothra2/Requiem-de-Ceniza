// El hilo del piso (23 dic 2026): recibe las texturas y la zona una vez y pinta los trozos que le piden, los más urgentes primero (suelo_pintor.ts).
import { armarTex, armarCampo, pintarTrozo, type Campo, type DatosSuelo, type MetaSuelos, type TexSuelo } from './suelo_pintor';

let meta: MetaSuelos | null = null; const tex = new Map<string, TexSuelo>(), campos = new Map<string, Campo>();
let cola: [number, number][] = [], claveCola = '', relCola = false, andando = false;
const canal = new MessageChannel(); canal.port1.onmessage = () => paso();
const seguir = () => { if (!andando) { andando = true; canal.port2.postMessage(0); } };
function paso() {
  andando = false; const q = cola.shift();
  if (!q) return;
  const C = campos.get(claveCola); if (!C) { cola = []; return; }
  try {
    const t0 = performance.now(), r = pintarTrozo(C, q[0] * 256, q[1] * 256, relCola), ms = performance.now() - t0;
    if (r.vacio) (self as any).postMessage({ t: 'trozo', clave: claveCola, tx: q[0], ty: q[1], vacio: true, rel: relCola, ms });
    else { const bufs: ArrayBuffer[] = [r.px.buffer as ArrayBuffer, r.alto.buffer as ArrayBuffer]; for (const b of [r.rel, r.alt, r.bri]) if (b) bufs.push(b.buffer as ArrayBuffer);
      (self as any).postMessage({ t: 'trozo', clave: claveCola, tx: q[0], ty: q[1], px: r.px, alto: r.alto, rl: r.rel, al: r.alt, bri: r.bri, liq: r.liq, rel: relCola, ms }, bufs); }
  } catch (e: any) { (self as any).postMessage({ t: 'error', m: String(e?.message ?? e).slice(0, 200) }); }
  if (cola.length) seguir();
}
self.onmessage = (ev: MessageEvent) => {
  const m = ev.data;
  if (m.t === 'meta') meta = m.meta;
  else if (m.t === 'tex') { if (meta) tex.set(m.id, armarTex(m.id, m.px, meta)); (self as any).postMessage({ t: 'tex', id: m.id }); }
  else if (m.t === 'zona') {
    const d = m.d as DatosSuelo, t0 = performance.now(); campos.delete(d.clave); while (campos.size > 2) campos.delete(campos.keys().next().value!);
    try { campos.set(d.clave, armarCampo(d, d.tipos.map((t) => tex.get(t) ?? null))); (self as any).postMessage({ t: 'zona', clave: d.clave, ms: performance.now() - t0 }); } catch (e: any) { (self as any).postMessage({ t: 'error', m: String(e?.message ?? e).slice(0, 200) }); }
    // (las texturas que ninguna zona de las guardadas usa se sueltan)
    const usa = new Set<string>(); for (const c of campos.values()) for (const t of c.d.tipos) usa.add(t); for (const k of [...tex.keys()]) if (!usa.has(k)) { tex.delete(k); (self as any).postMessage({ t: 'suelta', id: k }); }
  } else if (m.t === 'pide') { cola = m.lista; claveCola = m.clave; relCola = m.rel; if (cola.length) seguir(); }
};
