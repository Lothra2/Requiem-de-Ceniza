import { createServer } from 'vite'; import { fileURLToPath } from 'node:url'; import fs from 'node:fs';
const raiz = fileURLToPath(new URL('..', import.meta.url));
const s = await createServer({ configFile: raiz + 'vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const Z = await s.ssrLoadModule('/src/mundo/zona.ts'), A = await s.ssrLoadModule('/src/mundo/actos.ts'), man = JSON.parse(fs.readFileSync(raiz + 'public/assets/manifiesto.json', 'utf8'));
const c = {}; for (const d of Object.values(A.ZONAS)) { const z = Z.generarZona(d, 12345); for (const o of z.objetos) { if (!/sangre|charco|rastro|huella|gore|manch/.test(o.id)) continue; const m = man.o[`${o.id}|${o.v}`]; const k = o.id + (m?.plano ? ' P' : ' ') ; (c[k] ??= { n: 0, v: new Set(), hu: m?.hu }).n++; c[k].v.add(o.v); } }
for (const [k, v] of Object.entries(c).sort((a, b) => b[1].n - a[1].n)) console.log(k, v.n, JSON.stringify(v.hu), [...v.v].join(','));
await s.close(); process.exit(0);
