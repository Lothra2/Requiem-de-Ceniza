// qué piezas salen de verdad en los mapas (98 zonas x semillas), por acto: /tmp/w/uso.json {id|v: {n, zonas:{...}}}
import { createServer } from 'vite'; import fs from 'fs'; process.chdir('/home/user/requiem-mov');
const s = await createServer({ configFile: 'juego/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error' });
globalThis.window = globalThis; const Z = await s.ssrLoadModule('/src/mundo/zona.ts'), A = await s.ssrLoadModule('/src/mundo/actos.ts'); const U = {};
for (const d of Object.values(A.ZONAS)) for (const sem of [12345, 777, 4242]) { const z = Z.generarZona(d, sem); for (const o of z.objetos) { const e = (U[o.id + '|' + o.v] ??= { n: 0, z: {} }); e.n++; e.z[d.id] = (e.z[d.id] || 0) + 1; } }
fs.writeFileSync('/tmp/w/uso.json', JSON.stringify(U)); console.log('piezas distintas', Object.keys(U).length); await s.close(); process.exit(0);
