// qué objetos quedan a menos de R casillas del jefe de una zona (sin navegador): node _m_cerca_jefe.mjs zona [R] [semillas]
import { createServer } from 'vite'; import { fileURLToPath } from 'node:url';
const raiz = fileURLToPath(new URL('..', import.meta.url)), [zona, R, sem] = process.argv.slice(2);
const s = await createServer({ configFile: raiz + 'vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const Z = await s.ssrLoadModule('/src/mundo/zona.ts'), A = await s.ssrLoadModule('/src/mundo/actos.ts'); const cu = {};
for (const q of (sem || '12345,777,4242,99,5').split(',')) { const z = Z.generarZona(A.ZONAS[zona], +q), jf = z.spawns.find((x) => x.tipo === 'jefe') ?? z.spawns[0]; for (const o of z.objetos) if (Math.hypot(o.cx - jf.cx, o.cy - jf.cy) < +(R || 16)) { const k = o.id + '|' + o.v + ' [' + (o.capa ?? '') + ']'; cu[k] = (cu[k] || 0) + 1; } }
console.log(Object.entries(cu).sort((a, b) => b[1] - a[1]).map((q) => q[1] + ' ' + q[0]).join('\n')); await s.close(); process.exit(0);
