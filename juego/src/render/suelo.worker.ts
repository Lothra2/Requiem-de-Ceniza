// El hilo del piso (23 dic 2026): recibe las texturas y la zona una vez y pinta los trozos que le piden, los más urgentes primero (suelo_pintor.ts).
import { pintarAgua, type AguaTrozo, type Anillo } from './agua_pintor';
import { lavaFria } from './lava_pintor';
import { armarTex, armarCampo, pintarTrozo, type Campo, type DatosSuelo, type MetaSuelos, type TexSuelo } from './suelo_pintor';

let meta: MetaSuelos | null = null; const tex = new Map<string, TexSuelo>(), campos = new Map<string, Campo>();
// el agua de cada trozo pintado (agua_pintor.ts): lo que no cambia queda acá y por cuadro solo viajan los puntos
const aguas = new Map<number, AguaTrozo>(), vueltas: ArrayBuffer[] = []; let claveAgua = '', tAgua = 0, lluviaAgua = 0;
const idT = (tx: number, ty: number) => (ty + 4096) * 8192 + (tx + 4096);
function cuadroAgua(A: AguaTrozo, tx: number, ty: number, t: number, lluvia: number, rayo: number, an: Float64Array | null): Uint32Array { const b = vueltas.pop() ?? new ArrayBuffer(262144), px = new Uint32Array(b, 0, A.w * A.h), l: Anillo[] = []; if (an) for (let k = 0; k + 3 < an.length; k += 4) { const x = an[k] - tx * 256, y = an[k + 1] - ty * 256; if (x > -40 && y > -40 && x < 296 && y < 296) l.push({ x, y, t: an[k + 2], f: an[k + 3] }); } pintarAgua(A, t, lluvia, l, px, rayo); return px; }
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
      let ag: any = null; const id = idT(q[0], q[1]); if (claveAgua !== claveCola) { aguas.clear(); claveAgua = claveCola; } aguas.delete(id);
      if (r.agua) { const A = r.agua; aguas.set(id, A); const px = cuadroAgua(A, q[0], q[1], tAgua, lluviaAgua, 0, null); bufs.push(px.buffer as ArrayBuffer); ag = { x0: A.x0, y0: A.y0, w: A.w, h: A.h, px }; }
      (self as any).postMessage({ t: 'trozo', ag, clave: claveCola, tx: q[0], ty: q[1], px: r.px, alto: r.alto, rl: r.rel, al: r.alt, bri: r.bri, liq: r.liq, rel: relCola, ms }, bufs); }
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
  } else if (m.t === 'agua') {
    // un cuadro del agua que se ve: todos los trozos en el mismo mensaje, para que no se corten entre sí
    const t0 = performance.now(), l: any[] = [], bufs: ArrayBuffer[] = []; for (const b of m.vuelta ?? []) if (vueltas.length < 40) vueltas.push(b); tAgua = m.tiempo; lluviaAgua = m.lluvia; lavaFria.k = m.frio ?? 0;
    if (m.clave === claveAgua) for (const [tx, ty] of m.lista) { const A = aguas.get(idT(tx, ty)); if (!A) continue; const px = cuadroAgua(A, tx, ty, m.tiempo, m.lluvia, m.rayo, m.anillos); bufs.push(px.buffer as ArrayBuffer); l.push({ tx, ty, x0: A.x0, y0: A.y0, w: A.w, h: A.h, px }); }
    (self as any).postMessage({ t: 'agua', clave: m.clave, l, ms: performance.now() - t0 }, bufs);
  } else if (m.t === 'fuera') { for (const id of m.ids) aguas.delete(id);
  } else if (m.t === 'pide') { cola = m.lista; claveCola = m.clave; relCola = m.rel; if (cola.length) seguir(); }
};
