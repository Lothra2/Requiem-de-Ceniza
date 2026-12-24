// Las piezas grandes contra los muros (mundo/orden_muros.ts): en cada zona, cuántas se pintaban encima de un muro que las tapa (o debajo de uno que tienen detrás) con el
// número de su punta, cuántas se arreglan con otro número y cuántas necesitan ir en tiras. Sin navegador. Uso: node juego/herramientas/t4147_sobre_muros.mjs [semillas] (SOLO=zona VER=40)
import { createServer } from 'vite'; import { fileURLToPath } from 'node:url'; import fs from 'node:fs';
const raiz = fileURLToPath(new URL('..', import.meta.url)), semillas = (process.argv[2] || '12345,777,4242').split(',').map(Number);
const s = await createServer({ configFile: raiz + 'vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const Z = await s.ssrLoadModule('/src/mundo/zona.ts'), A = await s.ssrLoadModule('/src/mundo/actos.ts'), { ordenMuros } = await s.ssrLoadModule('/src/mundo/orden_muros.ts'), { esMuro } = await s.ssrLoadModule('/src/render/suelo_datos.ts');
const man = JSON.parse(fs.readFileSync(raiz + 'public/assets/manifiesto.json', 'utf8')); const X = JSON.parse(fs.readFileSync(raiz + 'public_prueba/mov/extra/manifiesto.json', 'utf8')); Object.assign(man.o, X.o ?? {});
const plano = (o) => !!man.o[o.id + '|' + o.v]?.plano || o.id === 'par_arroyo' || o.id === 'inf2_rio_lava';
let T = { n: 0, malos: 0, num: 0, tiras: 0, ms: 0, max: 0 }; const por = {}, ver = [];
for (const d of Object.values(A.ZONAS)) { if (process.env.SOLO && !process.env.SOLO.split(',').includes(d.id)) continue;
  for (const sem of semillas) { const z = Z.generarZona(d, sem);
    const pisable = (o) => { if (/toldo|pabellon|carpa|tienda|lona|dosel|porche|puesto|mercado/.test(o.id) || o.hw * o.hh < 12) return false; let l = 0, t = 0; const x0 = Math.round(o.cx - (o.hw - 1) / 2), y0 = Math.round(o.cy - (o.hh - 1) / 2); for (let y = y0; y < y0 + o.hh; y++) for (let x = x0; x < x0 + o.hw; x++) { if (x < 0 || y < 0 || x >= z.W || y >= z.H) continue; t++; if (!z.bloq[y * z.W + x]) l++; } return t > 0 && l / t > 0.3; };
    const t0 = performance.now(), r = ordenMuros(z, plano, pisable, esMuro), ms = performance.now() - t0; T.n += r.n; T.malos += r.malos; T.num += r.prof.size; T.tiras += r.partir.size; T.ms += ms; T.max = Math.max(T.max, ms); por[d.id] = (por[d.id] ?? 0) + r.malos; for (const v of r.ver) ver.push(d.id + ' ' + sem + ' ' + v); } }
await s.close(); console.log('piezas grandes', T.n, 'mal ordenadas', T.malos, '-> con otro número', T.num, 'en tiras', T.tiras, '| ms por zona', (T.ms / Object.keys(por).length / semillas.length).toFixed(1), 'máx', T.max.toFixed(0));
console.log(Object.entries(por).sort((a, b) => b[1] - a[1]).slice(0, 24).map(([k, v]) => k + ':' + v).join(' ')); ver.sort((a, b) => +b.split(' ').pop() - +a.split(' ').pop()); for (const v of ver.slice(0, +(process.env.VER || 14))) console.log('  ', v);
