import { createServer } from 'vite'; const raiz='/home/user/requiem-mov/juego/';
const s = await createServer({ configFile: raiz + 'vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const Z = await s.ssrLoadModule('/src/mundo/zona.ts'), A = await s.ssrLoadModule('/src/mundo/actos.ts'); const m = {};
for (const d of Object.values(A.ZONAS)) { if (d.tipo === 'pueblo') continue; const z = Z.generarZona(d, 12345); for (const o of z.objetos) if (o.tag) { const t = (m[o.tag] ??= {}); const k = o.id + ' ' + (o.capa ?? '-'); t[k] = (t[k] || 0) + 1; } }
for (const [t, v] of Object.entries(m)) console.log(t, Object.entries(v).sort((a, b) => b[1] - a[1]).slice(0, 7).map(([k, n]) => k + ':' + n).join(' | ')); await s.close(); process.exit(0);
