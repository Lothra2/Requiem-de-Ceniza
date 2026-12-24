import { createServer } from 'vite';
const v = await createServer({ configFile: 'juego/vite.config.ts', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } });
globalThis.window = globalThis; const { generarZona } = await v.ssrLoadModule('/src/mundo/zona.ts');
const { ZONAS } = await v.ssrLoadModule('/src/mundo/actos.ts');
for (const id of (process.argv[2] ?? 'a5_rio,a5_llanuras,a5_fragua,a5_santuario1,a5_santuario2,a5_bastion').split(',')) for (const s of [12345, 777]) {
  const z = generarZona(ZONAS[id], s); const c = {}; for (const p of z.pisos) { const k = p ? p.id : '-'; c[k] = (c[k] ?? 0) + 1; }
  let lg = 0; z.pisos.forEach((p, i) => { if (p?.id === 'lava_grietas') { const x = i % z.tw, y = (i - x) / z.tw; if (z.bloq[(y * 5 + 2) * z.W + x * 5 + 2] === 1) lg++; } });
  console.log(id, s, z.tw, z.th, JSON.stringify(c), 'lava_grietas bloq', lg, 'charcas', z.objetos.filter((o) => /charca_lava/.test(o.id)).map((o) => o.v + '@' + o.cx + ',' + o.cy + '/' + o.hw + 'x' + o.hh).slice(0, 14).join(' '));
}
await v.close();
