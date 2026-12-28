// claves.mjs <zona> <salida.txt> [semillas,...]: las piezas (id|variante) que puede llevar una zona, sumando varias semillas y sin lo que el mundo en 3D hace por su cuenta
import { createServer } from 'vite'; import { fileURLToPath } from 'node:url'; import fs from 'node:fs';
const raiz = fileURLToPath(new URL('../..', import.meta.url)), MOV = process.env.PUB || '/home/user/requiem-mov/juego/public';
const s = await createServer({ configFile: raiz + 'vite.config.ts', publicDir: MOV, server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } }); globalThis.window ??= globalThis;
const Z = await s.ssrLoadModule('/src/mundo/zona.ts'), A = await s.ssrLoadModule('/src/mundo/actos.ts'), { VA_SOLO } = await s.ssrLoadModule('/src/mundo3d/reglas.ts');
const [id, sal, sem] = process.argv.slice(2), n = {}; for (const q of (sem || '12345,777,4242,90210,31337,5150').split(',')) { const z = Z.generarZona(A.ZONAS[id], +q); for (const o of z.objetos) { if (VA_SOLO.test(o.id)) continue; const k = o.id + '|' + o.v; n[k] = (n[k] || 0) + 1; } }
fs.writeFileSync(sal, Object.keys(n).sort().join('\n')); console.log(id, 'claves', Object.keys(n).length); await s.close(); process.exit(0);
