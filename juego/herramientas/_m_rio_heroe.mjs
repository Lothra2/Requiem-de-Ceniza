// _m_rio_heroe.mjs: busca ids de héroe cuya semilla de a1_paramo deja una casa en el río (con __casaSobreRio)
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';
const raiz = fileURLToPath(new URL('..', import.meta.url));
globalThis.__casaSobreRio = true;
const s = await createServer({ configFile: raiz + 'vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const Z = await s.ssrLoadModule('/src/mundo/zona.ts'), A = await s.ssrLoadModule('/src/mundo/actos.ts'), AZ = await s.ssrLoadModule('/src/nucleo/azar.ts');
const zid = 'a1_paramo', AG = /^(par_arroyo|par_puente)$/;
for (let n = 1; n < 40; n++) {
  const id = 'rio' + n, sem = (AZ.hashTxt(id + zid) % 100000) + (AZ.hashTxt(zid + id + 0) % 1000);
  const z = Z.generarZona(A.ZONAS[zid], sem);
  const agua = new Set(); for (const o of z.objetos) if (AG.test(o.id)) { const a = Math.round(o.cx - (o.hw - 1) / 2), b = Math.round(o.cy - (o.hh - 1) / 2); for (let y = b; y < b + o.hh; y++) for (let x = a; x < a + o.hw; x++) agua.add(y * z.W + x); }
  for (const sa of z.salidas) { const o = sa.obj; if (!o || !/^casa_/.test(o.id)) continue; const a = Math.round(o.cx - (o.hw - 1) / 2), b = Math.round(o.cy - (o.hh - 1) / 2); let k = 0; for (let y = b; y < b + o.hh; y++) for (let x = a; x < a + o.hw; x++) if (agua.has(y * z.W + x)) k++; if (k) console.log(id, sem, o.id, o.v, o.cx, o.cy, 'celdas', k, 'puerta', sa.cx, sa.cy); }
}
await s.close(); process.exit(0);
