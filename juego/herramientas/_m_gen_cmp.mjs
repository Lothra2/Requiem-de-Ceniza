// gen_cmp.mjs <raiz del repo> <salida.json> [zonas] [n semillas]  : firma de cada zona por semilla
import { createServer } from 'vite';
import fs from 'node:fs'; import crypto from 'node:crypto';
const [raiz, sal, zs, ns] = process.argv.slice(2);
for (const b of (process.env.BANDERAS || '').split(',').filter(Boolean)) globalThis[b] = true;
const s = await createServer({ root: raiz + '/juego', configFile: raiz + '/juego/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const Z = await s.ssrLoadModule('/src/mundo/zona.ts'), A = await s.ssrLoadModule('/src/mundo/actos.ts');
const zonas = zs && zs !== 'todas' ? zs.split(',') : Object.keys(A.ZONAS);
const N = +(ns || 3), out = {};
const sems = process.env.SEMS ? process.env.SEMS.split(',').map(Number) : Array.from({ length: N }, (_, i) => 12345 + i * 7919);
for (const id of zonas) {
  out[id] = {};
  for (const sem of sems) {
    let z; try { z = Z.generarZona(A.ZONAS[id], sem); } catch (e) { out[id][sem] = 'ERR ' + e.message; continue; }
    const obj = z.objetos.map((o) => [o.id, o.v, o.cx, o.cy, o.hw, o.hh, o.bloquea ? 1 : 0]);
    const h = (x) => crypto.createHash('md5').update(JSON.stringify(x)).digest('hex').slice(0, 10);
    out[id][sem] = { objs: h(obj), pisos: h(Array.from(z.pisos)), bloq: h(Array.from(z.bloq)), salidas: z.salidas.map((q) => [q.a ?? q.destino ?? q.nombre, q.lado, q.cx, q.cy, q.tipo]),
      casas: z.salidas.filter((q) => q.tipo === 'casa' || q.lado === 'casa' || /casa/.test(JSON.stringify(q.piezas?.map((p) => p.id) ?? []))).map((q) => ({ cx: q.cx, cy: q.cy, piezas: (q.piezas ?? []).map((p) => [p.id, p.v, p.cx, p.cy, p.hw, p.hh]) })) };
  }
}
fs.writeFileSync(sal, JSON.stringify(out));
await s.close(); process.exit(0);
