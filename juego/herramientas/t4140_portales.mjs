// Portales y salidas tapados (23 dic 2026, Rick: "hay un mundo, creo el 2, donde el portal del nivel inicial aparece detrás de una tienda"). Genera las 98 zonas sin
// navegador y mide, punto por punto con las máscaras de los atlas, cuánto del óvalo de cada salida y del portal del pueblo queda detrás de algo que se pinta después.
// Falla si a alguno le tapan más del 12 %. Uso: node juego/herramientas/t4140_portales.mjs [etiqueta] [semillas]   (SOLO=a2_oasis  BANDERAS=__x)
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const etiqueta = process.argv[2] || 'ahora', semillas = (process.argv[3] || '12345,777,4242').split(',').map(Number);
const DIR = `/tmp/requiem-pruebas/portales/${etiqueta}`; fs.mkdirSync(DIR, { recursive: true });
for (const b of (process.env.BANDERAS || '').split(',').filter(Boolean)) globalThis[b] = true;
const s = await createServer({ configFile: raiz + 'vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const Z = await s.ssrLoadModule('/src/mundo/zona.ts'), A = await s.ssrLoadModule('/src/mundo/actos.ts');
const man = JSON.parse(fs.readFileSync(raiz + 'public/assets/manifiesto.json', 'utf8'));
const solo = process.env.SOLO ? new Set(process.env.SOLO.split(',')) : null;
// (el mismo criterio que `pisable` en render/escena.ts: lo grande que se pisa por dentro se ordena por su borde de atrás)
// (4 dic) la huella donde zona.ts la bloquea (Math.round), como escena.ts; PISABLE_VIEJO=1 la de antes (floor, corrida en las pares)
const pisable = (z, o) => { let libres = 0, total = 0; if (!process.env.PISABLE_VIEJO && /toldo|pabellon|carpa|tienda|lona|dosel|porche|puesto|mercado/.test(o.id)) return false; if (o.hw * o.hh >= 12) { if (process.env.PISABLE_VIEJO) { for (let y = Math.floor(o.cy - (o.hh - 1) / 2); y <= o.cy + (o.hh - 1) / 2; y++) for (let x = Math.floor(o.cx - (o.hw - 1) / 2); x <= o.cx + (o.hw - 1) / 2; x++) { total++; if (x >= 0 && y >= 0 && x < z.W && y < z.H && !z.bloq[y * z.W + x]) libres++; } } else { const x0 = Math.round(o.cx - (o.hw - 1) / 2), y0 = Math.round(o.cy - (o.hh - 1) / 2); for (let y = y0; y < y0 + o.hh; y++) for (let x = x0; x < x0 + o.hw; x++) { total++; if (x >= 0 && y >= 0 && x < z.W && y < z.H && !z.bloq[y * z.W + x]) libres++; } } } return total > 0 && libres / total > 0.33; };
const X = JSON.parse(fs.readFileSync(raiz + 'public_prueba/mov/extra/manifiesto.json', 'utf8')); Object.assign(man.o, X.o ?? {});
const zonas = [];
for (const d of Object.values(A.ZONAS)) {
  if (solo && !solo.has(d.id)) continue;
  for (const sem of semillas) {
    const z = Z.generarZona(d, sem), pts = z.salidas.map((sa) => ({ n: sa.destino, obj: sa.obj ? [sa.obj.id, sa.obj.v, sa.obj.cx, sa.obj.cy, sa.obj.hw, sa.obj.hh] : null, mias: (sa.piezas ?? []).map((o) => o.id + '|' + o.cx + '|' + o.cy), p: Z.puntoSalida(z, sa) })); if (z.entradas.portal && z.tipo === 'pueblo') pts.push({ n: 'PORTAL', obj: null, mias: [], p: [z.entradas.portal[0] + 0.5, z.entradas.portal[1] - 1] });
    const objs = []; for (const o of z.objetos) { const m = man.o[o.id + '|' + o.v]; if (!m || m.plano || o.id === 'par_arroyo' || o.id === 'inf2_rio_lava') continue; const prof = pisable(z, o) ? o.cx + o.cy - (o.hw + o.hh) / 2 + 1 : o.cx + o.cy + (o.hw + o.hh) / 2 - 1; if (pts.some((q) => prof > q.p[0] + q.p[1] && Math.abs((o.cx - o.cy) - (q.p[0] - q.p[1])) < 40 && Math.abs(o.cx + o.cy - q.p[0] - q.p[1]) < 60)) objs.push([o.id, o.v, o.cx, o.cy, prof, o.capa ?? '', o.tag ?? '', o.hw, o.hh]); }
    zonas.push({ id: d.id, sem, tipo: z.tipo, pts, objs });
  }
}
await s.close(); fs.writeFileSync(`${DIR}/objetos.json`, JSON.stringify(zonas));
const r = spawnSync('python3', [raiz + 'herramientas/t4140_portales.py', `${DIR}/objetos.json`], { stdio: 'inherit' }); process.exit(r.status ?? 1);
