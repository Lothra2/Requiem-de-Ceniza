// (no se sube) Camino de la entrada del centro a cada servicio de los siete pueblos (baúl, piedra, la gente, cada salida).
// BANDERAS=__puebloViejo el antes. SEM=semilla.
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';
const raiz = fileURLToPath(new URL('..', import.meta.url)), sem = +(process.env.SEM || 12345);
for (const b of (process.env.BANDERAS || '').split(',').filter(Boolean)) globalThis[b] = true;
const s = await createServer({ configFile: raiz + 'vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const Z = await s.ssrLoadModule('/src/mundo/zona.ts'), A = await s.ssrLoadModule('/src/mundo/actos.ts');
const P = ['a1_refugio', 'a2_oasis', 'a3_muelle', 'a4_fortin', 'a5_bastion', 'a6_barco', 'a7_campamento'];
for (const id of P) {
  const z = Z.generarZona(A.ZONAS[id], sem), W = z.W, H = z.H, d = new Int32Array(W * H).fill(-1);
  const [x0, y0] = z.entradas.centro, cola = [y0 * W + x0]; d[cola[0]] = 0;
  for (let q = 0; q < cola.length; q++) { const i = cola[q], x = i % W, y = (i - x) / W; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (d[j] < 0 && (z.bloq[j] === 0 || z.bloq[j] === 3)) { d[j] = d[i] + 1; cola.push(j); } } }
  const a = (cx, cy) => { let m = 1e9; for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const X = cx + dx, Y = cy + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const v = d[Y * W + X]; if (v >= 0) m = Math.min(m, v + Math.abs(dx) + Math.abs(dy)); } return m === 1e9 ? 'X' : m; };
  const fila = [];
  for (const m of z.marcas) if (m.tipo === 'viaje' || m.tipo === 'baul') fila.push(m.tipo + ' ' + a(m.cx, m.cy));
  const npc = z.marcas.filter((m) => m.tipo === 'npc').map((m) => a(m.cx, m.cy));
  fila.push('gente ' + Math.max(...npc));
  for (const q of z.salidas) fila.push('salida>' + q.destino + ' ' + a(q.cx, q.cy));
  console.log(id, W + 'x' + H, fila.join(' | '));
}
await s.close(); process.exit(0);
