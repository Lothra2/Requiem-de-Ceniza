import { createServer } from 'vite'; import fs from 'node:fs';
const raiz='/home/user/requiem-mov/juego/';
const s = await createServer({ configFile: raiz + 'vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const ZO = await s.ssrLoadModule('/src/mundo/zona.ts'), A = await s.ssrLoadModule('/src/mundo/actos.ts'), man = JSON.parse(fs.readFileSync(raiz + 'public/assets/manifiesto.json', 'utf8'));
for (const zid of process.argv[2].split(',')) { const z = ZO.generarZona(A.ZONAS[zid], 12345), c = {}; for (const o of z.objetos) { const m = man.o[`${o.id}|${o.v}`]; if (m?.plano || /decal|charco|mancha/.test(o.id)) c[`${o.id}|${o.v}`] = (c[`${o.id}|${o.v}`] ?? 0) + 1; } console.log(zid, Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 40).map((q) => q.join(' ')).join(', ')); }
await s.close();
