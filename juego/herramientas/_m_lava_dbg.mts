import { createServer } from 'vite'; import { fileURLToPath } from 'node:url'; import fs from 'node:fs';
const raiz = fileURLToPath(new URL('..', import.meta.url)), DIR = raiz + 'public_prueba/mov/extra/suelos/'; const s = await createServer({ configFile: raiz + 'vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const ZO: any = await s.ssrLoadModule('/src/mundo/zona.ts'), A: any = await s.ssrLoadModule('/src/mundo/actos.ts'), P: any = await s.ssrLoadModule('/src/render/suelo_pintor.ts'), D: any = await s.ssrLoadModule('/src/render/suelo_datos.ts');
const meta = JSON.parse(fs.readFileSync(DIR + 'suelos.json', 'utf8')), z = ZO.generarZona(A.ZONAS.a5_rio, 12345), d = D.datosDe(z, meta), C = P.armarCampo(d, d.tipos.map(() => null));
console.log('cauce', d.cauce.length / 2, Array.from(d.cauce.slice(0, 40)).map((v: any) => Math.round(v)).join(' '));
const ro = z.objetos.filter((o: any) => o.id === 'inf2_rio_lava'), m = ro[ro.length >> 1]; console.log('pieza', m.v, m.cx, m.cy);
const i0 = m.cx * 2, j0 = m.cy * 2; for (let j = j0 - 6; j < j0 + 10; j += 2) console.log(j, Array.from({ length: 14 }, (_, k) => { const o = j * C.GW + i0 - 7 + k; return Math.round(C.sd[o]) + ':' + Math.round(C.la[o]) + ':' + Math.round(C.lt[o]); }).join('  '));
await s.close(); process.exit(0);
