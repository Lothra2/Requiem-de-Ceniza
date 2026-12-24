import { createServer } from 'vite'; import { fileURLToPath } from 'node:url'; import fs from 'node:fs';
const raiz = fileURLToPath(new URL('..', import.meta.url));
const s = await createServer({ configFile: raiz + 'vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const ZO: any = await s.ssrLoadModule('/src/mundo/zona.ts'), A: any = await s.ssrLoadModule('/src/mundo/actos.ts'), P: any = await s.ssrLoadModule('/src/render/suelo_pintor.ts'), D: any = await s.ssrLoadModule('/src/render/suelo_datos.ts');
const meta = JSON.parse(fs.readFileSync(raiz + 'public_prueba/mov/extra/suelos/suelos.json', 'utf8'));
const z = ZO.generarZona(A.ZONAS[process.argv[2] || 'a1_cripta'], 12345), d = D.datosDe(z, meta), C = P.armarCampo(d, d.tipos.map(() => null)), e0: any = Object.values(z.entradas)[0];
console.log('entrada', e0, 'baldosa', z.pisos[Math.floor(e0[1] / 5) * z.tw + Math.floor(e0[0] / 5)]);
for (let dy = -10; dy <= 10; dy += 2) { let l = ''; for (let dx = -10; dx <= 10; dx += 2) { const x = e0[0] + dx, y = e0[1] + dy, o = Math.round(y * 2) * C.GW + Math.round(x * 2), w = C.w.map((q: any) => q[o]), m = w.indexOf(Math.max(...w)); l += `${d.tipos[m].slice(0, 6)}:${w[m].toFixed(2)}/${d.muro[Math.floor(y) * d.W + Math.floor(x)]} `; } console.log(l); }
await s.close();
