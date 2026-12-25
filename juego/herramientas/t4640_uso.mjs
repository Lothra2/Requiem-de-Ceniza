// Qué piezas del catálogo salen de verdad en los mapas (todas las zonas x semillas) y en qué zonas: lo usa `disolver_discos.py hornear`.
//   node juego/herramientas/t4640_uso.mjs [salida.json] [semillas] [parte/partes]      (en partes a la vez y juntadas: juego/hornear/despues.sh)
import { createServer } from 'vite'; import fs from 'fs'; import path from 'path';
const raiz = path.resolve(new URL('../..', import.meta.url).pathname), sal = process.argv[2] ?? '/tmp/w/uso.json', n = +(process.argv[3] ?? 10); process.chdir(raiz);
const s = await createServer({ configFile: 'juego/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error' });
globalThis.window = globalThis; const Z = await s.ssrLoadModule('/src/mundo/zona.ts'), A = await s.ssrLoadModule('/src/mundo/actos.ts'); const U = {}, SEM = [12345, 777, 4242, ...Array.from({ length: 60 }, (_, i) => 9001 + i * 137)].slice(0, n);
const [pt, de] = (process.argv[4] ?? '0/1').split('/').map(Number); for (const d of Object.values(A.ZONAS).filter((_, i) => i % de === pt)) for (const sem of SEM) { const z = Z.generarZona(d, sem); for (const o of z.objetos) { const e = (U[o.id + '|' + o.v] ??= { n: 0, z: {} }); e.n++; e.z[d.id] = (e.z[d.id] || 0) + 1; } }
fs.mkdirSync(path.dirname(sal), { recursive: true }); fs.writeFileSync(sal, JSON.stringify(U)); console.log('piezas distintas', Object.keys(U).length, 'con', SEM.length, 'semillas'); await s.close(); process.exit(0);
