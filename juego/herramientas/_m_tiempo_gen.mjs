// cuánto tarda generar cada zona, con y sin el paso de acomodar los mapas (sin navegador)
import { createServer } from 'vite'; import { fileURLToPath } from 'node:url';
const raiz = fileURLToPath(new URL('..', import.meta.url));
const s = await createServer({ configFile: raiz + 'vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const Z = await s.ssrLoadModule('/src/mundo/zona.ts'), A = await s.ssrLoadModule('/src/mundo/actos.ts');
const L = Object.values(A.ZONAS).filter((d) => !/casa/.test(d.tipo) && d.tipo !== 'pueblo'); const t = { con: [], sin: [] };
for (const d of L.slice(0, 6)) Z.generarZona(d, 1); // calentar
for (const d of L) for (const m of ['sin', 'con']) { globalThis.__sinAireMapa = m === 'sin'; const a = performance.now(); Z.generarZona(d, 12345); t[m].push([performance.now() - a, d.id]); }
for (const m of ['sin', 'con']) { const v = t[m].map((q) => q[0]).sort((a, b) => a - b), top = [...t[m]].sort((a, b) => b[0] - a[0]).slice(0, 5); console.log(m, 'mediana', v[v.length >> 1].toFixed(0), 'p90', v[Math.floor(v.length * 0.9)].toFixed(0), 'max', top.map((q) => q[1] + ' ' + q[0].toFixed(0)).join(', ')); }
const dif = t.con.map((q, i) => [q[0] - t.sin[i][0], q[1]]).sort((a, b) => b[0] - a[0]).slice(0, 8); console.log('lo que suma:', dif.map((q) => q[1] + ' ' + q[0].toFixed(0)).join(', '));
await s.close(); process.exit(0);
