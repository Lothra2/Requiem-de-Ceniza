// zona_dump.mjs <zona> [semilla] [salida.json]: genera una zona sin navegador y escribe lo que hay (piezas con su cantidad, pisos, salidas, monstruos)
import { createServer } from 'vite'; import { fileURLToPath } from 'node:url'; import fs from 'node:fs';
const raiz = fileURLToPath(new URL('../..', import.meta.url)); const MOV = process.env.PUB || '/home/user/requiem-mov/juego/public';
const s = await createServer({ configFile: raiz + 'vite.config.ts', publicDir: MOV, server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
globalThis.window ??= globalThis; const Z = await s.ssrLoadModule('/src/mundo/zona.ts'), A = await s.ssrLoadModule('/src/mundo/actos.ts');
const id = process.argv[2] || 'a1_paramo', sem = +(process.argv[3] || 12345), z = Z.generarZona(A.ZONAS[id], sem);
const n = {}; for (const o of z.objetos) { const k = o.id + '|' + o.v; n[k] = (n[k] || 0) + 1; }
const pis = {}; for (const p of z.pisos) if (p) { pis[p.id] = (pis[p.id] || 0) + 1; }
console.log('zona', id, 'W,H', z.W, z.H, 'baldosas', z.tw, z.th, 'objetos', z.objetos.length, 'claves', Object.keys(n).length, 'claves del objeto', Object.keys(z).join(','));
console.log('pisos', JSON.stringify(pis)); console.log('entradas', JSON.stringify(z.entradas)); console.log('salidas', JSON.stringify(z.salidas.map((q) => [q.destino, +q.x?.toFixed?.(1), +q.y?.toFixed?.(1), q.lado])));
console.log('lugares', JSON.stringify(z.lugares)?.slice(0, 900)); console.log('spawns', z.spawns.length, JSON.stringify(z.spawns.slice(0, 6))); console.log('marcas', JSON.stringify(z.marcas).slice(0, 500));
console.log(Object.entries(n).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${v} ${k}`).join('\n'));
if (process.argv[4]) { const q = { ...z, bloq: [...z.bloq], alturas: z.alturas ? [...z.alturas].map((v) => +v.toFixed(4)) : null, explorado: null, claros: null }; fs.writeFileSync(process.argv[4], JSON.stringify(q)); }
await s.close(); process.exit(0);
