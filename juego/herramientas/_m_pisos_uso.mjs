import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';
const raiz = fileURLToPath(new URL('..', import.meta.url));
const s = await createServer({ configFile: raiz + 'vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const Z = await s.ssrLoadModule('/src/mundo/zona.ts'), A = await s.ssrLoadModule('/src/mundo/actos.ts');
const tot = {}; const viva = /^(agua|lava|pantano|lava_grietas|pentagrama|fortaleza|arcano)$/;
for (const d of Object.values(A.ZONAS)) {
  const z = Z.generarZona(d, 12345), c = {}; let nul = 0; const bl = {};
  z.pisos.forEach((p, i) => { if (!p) { nul++; return; } c[p.id] = (c[p.id] ?? 0) + 1; tot[p.id] = (tot[p.id] ?? 0) + 1;
    if (viva.test(p.id)) { const bx = i % z.tw, by = (i - bx) / z.tw, k = p.id + ':' + z.bloq[(by * 5 + 2) * z.W + bx * 5 + 2]; bl[k] = (bl[k] ?? 0) + 1; } });
  const hu = z.hueco ? z.hueco.reduce((a, b) => a + b, 0) : 0, re = z.relleno ? z.relleno.reduce((a, b) => a + b, 0) : 0;
  console.log(d.id.padEnd(16), d.tipo.slice(0, 4), d.tema.padEnd(18), z.tw + 'x' + z.th, 'nul', nul, 'hueco', hu, 'rell', re, z.rellenoPiso ?? '', Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k, n]) => k + ':' + n).join(' '), JSON.stringify(bl), z.alturas ? 'ALT' : '', 'osc', z.oscuridad.toFixed(2));
}
console.log(tot); await s.close(); process.exit(0);
