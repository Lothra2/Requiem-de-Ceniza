// Lab sin servidor del HUD Rosetón (tercera vuelta): hornea el marco entero (con los poderes encendidos), el pedazo de
// los atajos llenos y la Marca encendida, y los guarda ampliados sobre un fondo de mundo oscuro.
// Uso: npx tsx juego/herramientas/t3700_roseton_lab.mts [ampliación]   (salida en /tmp/requiem-pruebas/hud3/lab)
import { writeFileSync, mkdirSync } from 'fs';
import { encode } from 'fast-png';
import { geometriaRoseton, tallarRoseton, rosetonVivo, cajaAtajosRoseton, vano } from '../src/ui/roseton_panel';
import { grabarTeclas } from '../src/ui/forja_panel';
const OUT = process.env.SALIDA || '/tmp/requiem-pruebas/hud3/lab'; mkdirSync(OUT, { recursive: true });
const K = +(process.argv[2] || 2);
type R = { w: number; h: number; data: Uint8ClampedArray | Uint8Array };
function guardar(nombre: string, capas: [R, number, number][], w0: number, h0: number) {
  const w = w0 * K, h = h0 * K, d = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) { d[i * 4] = 30; d[i * 4 + 1] = 28; d[i * 4 + 2] = 27; d[i * 4 + 3] = 255; }
  for (const [r, ox, oy] of capas) for (let y = 0; y < r.h * K; y++) for (let x = 0; x < r.w * K; x++) {
    const i = ((y / K | 0) * r.w + (x / K | 0)) * 4, X = ox * K + x, Y = oy * K + y; if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
    const o = (Y * w + X) * 4, a = r.data[i + 3] / 255; for (let c = 0; c < 3; c++) d[o + c] = Math.round(r.data[i + c] * a + d[o + c] * (1 - a));
  }
  writeFileSync(`${OUT}/${nombre}.png`, encode({ width: w, height: h, data: d, channels: 4 }));
}
for (const [w, h] of [[1280, 720], [960, 540]] as [number, number][]) {
  const g = geometriaRoseton(w, h); if (!g) continue;
  const t0 = Date.now();
  const vivos = [g.pozoI, g.pozoD].map(([x, y]) => { const v = vano(x, y, g.t.hab, true); return [v.cx - v.a - 2, v.punta - 2, v.cx + v.a + 2, y + g.t.hab] as const; });
  const l = tallarRoseton(g).hornear({ sombraMundo: 14, vidrioVivo: (x, y) => (vivos.some(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d) ? 0.85 : 0) }); grabarTeclas(l, g);
  const caja = cajaAtajosRoseton(g), ll = tallarRoseton(g, true).recorte(...caja).hornear({ sombraMundo: 0, vidrioVivo: 0.9 });
  const rv = rosetonVivo(g);
  console.log(`marco ${w}x${h}: ${Date.now() - t0} ms, alto ${g.HF}`);
  guardar(`marco_${w}x${h}`, [[l.r, 0, 0]], g.Wa, g.HF);
  guardar(`marco_${w}x${h}_vivo`, [[l.r, 0, 0], [ll.r, caja[0], caja[1]], [rv.l.r, rv.x, rv.y]], g.Wa, g.HF);
}
console.log('listo', OUT);
