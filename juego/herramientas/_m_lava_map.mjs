import { createServer } from 'vite';
const v = await createServer({ configFile: 'juego/vite.config.ts', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } });
globalThis.window = globalThis; const { generarZona } = await v.ssrLoadModule('/src/mundo/zona.ts'); const { ZONAS } = await v.ssrLoadModule('/src/mundo/actos.ts');
for (const sem of (process.argv[2] ?? '12345,777').split(',').map(Number)) {
  const z = generarZona(ZONAS.a5_rio, sem), M = Array.from({ length: z.th }, () => Array(z.tw).fill('.'));
  z.pisos.forEach((p, i) => { const x = i % z.tw, y = (i - x) / z.tw; M[y][x] = p ? (p.id === 'lava_grietas' ? ',' : '_') : ' '; });
  for (const o of z.objetos) if (/inf2_(rio_lava|puente)$/.test(o.id)) { const x = Math.floor((o.cx + 0.5) / 5), y = Math.floor((o.cy + 0.5) / 5); M[y][x] = o.id === 'inf2_puente' ? 'P' : o.v.startsWith('codo') ? o.v[5].toUpperCase() === 'N' ? 'N' : o.v[5] : o.v[0] === 'r' ? (o.v.endsWith('_y') ? '|' : '-') : o.v[0]; }
  console.log(sem + '\n' + M.map((f) => f.join('')).join('\n'));
}
await v.close(); process.exit(0);
