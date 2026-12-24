import { createServer } from 'vite';
const raiz='/home/user/requiem-mov/juego/';
const s = await createServer({ configFile: raiz + 'vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const ZO = await s.ssrLoadModule('/src/mundo/zona.ts'), A = await s.ssrLoadModule('/src/mundo/actos.ts'), SI = await s.ssrLoadModule('/src/mundo/siluetas.ts'); let n = 0, t = 0;
for (const def of Object.values(A.ZONAS)) for (const sem of [12345, 777, 4242]) { const z = ZO.generarZona(def, sem); for (const [k, e] of Object.entries(z.entradas)) { t++; const r = SI.regionCuerpo(e[0] + 0.5, e[1] + 0.5), c = SI.cubierta(r, e[0] + e[1] + 1, z.objetos, () => false); if (c > 0.3) { n++; if (n < 26) { const q = z.objetos.filter((o) => SI.profDe(o) > e[0] + e[1] + 1 && SI.tapa(o, o.cx, o.cy, r) > r.x.length * 0.2).map((o) => o.id + '|' + o.v + (o.capa ? ':' + o.capa : '')); console.log(def.id, sem, k, c.toFixed(2), q.join(' ')); } } } }
console.log('llegadas tapadas', n, 'de', t); await s.close();
