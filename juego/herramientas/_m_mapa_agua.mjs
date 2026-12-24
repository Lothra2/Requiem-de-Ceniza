import { createServer } from 'vite'; import { fileURLToPath } from 'node:url';
const raiz='/home/user/requiem-mov/juego/';
const s = await createServer({ configFile: raiz + 'vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const ZO = await s.ssrLoadModule('/src/mundo/zona.ts'), A = await s.ssrLoadModule('/src/mundo/actos.ts');
for (const zid of process.argv[2].split(',')) { const z = ZO.generarZona(A.ZONAS[zid], 12345); console.log(zid, z.tw, z.th, 'lluvia', z.lluvia); for (let y = 0; y < z.th; y++) { let l = ''; for (let x = 0; x < z.tw; x++) { const p = z.pisos[y * z.tw + x]; l += !p ? ' ' : /^agua$/.test(p.id) ? '~' : /^pantano$/.test(p.id) ? '%' : /agua|charco/.test(p.id) ? 'o' : '.'; } console.log(l); } }
await s.close();
