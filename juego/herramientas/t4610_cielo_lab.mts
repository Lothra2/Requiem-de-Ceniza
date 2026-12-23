// El cielo que se rompe (acto 6) sin navegador: pinta la bóveda en varios segundos con sus haces y arma una lámina.
// Uso: npx tsx juego/herramientas/t4610_cielo_lab.mts [salida.png] [segundos,...] [ancho,alto,altoTotal]
import { encode } from 'fast-png';
import { writeFileSync } from 'node:fs';
import { CieloRoto } from '../src/render/cielo_roto';
const OUT = process.argv[2] || '/tmp/requiem-pruebas/cielo.png', TS = (process.argv[3] || '0.4,0.9,2.2,3.1,3.35,3.8,4.6,6.5').split(',').map(Number), [W, H, HT] = (process.argv[4] || '569,179,320').split(',').map(Number);
let t0 = performance.now(); const c = new CieloRoto(W, H, HT); console.log('armar', Math.round(performance.now() - t0), 'ms');
const cols = 2, fil = Math.ceil(TS.length / cols), Z = 2, S = new Uint8Array(W * Z * cols * HT * Z * fil * 3), SW = W * Z * cols;
TS.forEach((t, n) => {
  t0 = performance.now(); c.pinta(t, t < 0.6 ? 0.9 : 0, 0.42); const ms = performance.now() - t0; console.log('t', t, Math.round(ms * 10) / 10, 'ms');
  const abre = Math.max(0, Math.min(1, (t - CieloRoto.REVIENTA) / 0.8));
  for (let y = 0; y < HT; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, a = c.px[i * 4 + 3] / 255, f = [14 + 10 * (y / HT), 22 + 12 * (y / HT), 30 + 14 * (y / HT)], q = [0, 1, 2].map((k) => c.px[i * 4 + k] * a + f[k] * (1 - a) + (c.haz[0][i * 4 + k] * 0.6 + c.haz[1][i * 4 + k] * 0.5) * abre);
    for (let zy = 0; zy < Z; zy++) for (let zx = 0; zx < Z; zx++) { const o = (((n / cols) | 0) * HT * Z + y * Z + zy) * SW * 3 + ((n % cols) * W * Z + x * Z + zx) * 3; S[o] = Math.min(255, q[0]); S[o + 1] = Math.min(255, q[1]); S[o + 2] = Math.min(255, q[2]); }
  }
});
writeFileSync(OUT, encode({ width: SW, height: HT * Z * fil, data: S, channels: 3, depth: 8 }));
