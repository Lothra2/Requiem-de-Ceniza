// Laboratorio de los pilares de esquina (sin servidor): por cada familia de muro, la V con su esquina y su pilar, y un muro suelto con pilar en la punta de atrás.
// Uso: VARIANTES=obra_cementerio,mon_muro npx tsx juego/herramientas/t4131_pilares_lab.mts [salida.png]
import { readdirSync, writeFileSync } from 'node:fs';
import { encode } from 'fast-png';
const raiz = new URL('../../src/engine/gotico/', import.meta.url).pathname;
for (const f of readdirSync(raiz + 'catalogo')) await import(raiz + 'catalogo/' + f);
const { pintarObjeto, huellaDe, objeto } = await import(raiz + 'objeto.ts'), { ESQUINAS_MURO, PILARES } = await import(raiz + 'catalogo/muros.ts');
const VS: string[] = (process.env.VARIANTES ?? PILARES.join(',')).split(','), W = 250, H = 260, C = +(process.env.COLS ?? 6), F = Math.ceil((VS.length * 2) / C), out = new Uint8Array(W * C * H * F * 4); let k = 0;
const CL = ['', '_remate', '_roto'];
for (const v of VS) for (const caso of [0, 1]) {
  const [id, vx, vy] = ESQUINAS_MURO[v], d = objeto(id), [hwx, hhx] = huellaDe(d, vx), [hwy, hhy] = huellaDe(d, vy), g = Math.max(hhx, hwy) > 1 ? 1 : 0, cl = CL[(k >> 1) % 3], cl2 = CL[((k >> 1) + 1) % 3];
  const o = (id: string, v: string, cx: number, cy: number, hw = 1, hh = 1, mas = 0) => ({ id, v, cx, cy, hw, hh, prof: cx + cy + (hw + hh) / 2 - 1 + mas });
  const l = caso === 0 ? [o(id, vx, Math.round(-5 + (hwx - 1) / 2), Math.round((hhx - 1) / 2), hwx, hhx), o(id, vy, Math.round((hwy - 1) / 2), Math.round(-5 + (hhy - 1) / 2), hwy, hhy), o('muro_esquina', v, g, g), o('muro_pilar', v + cl, g, g, 1, 1, 0.1)] : [o(id, vy, Math.round((hwy - 1) / 2), Math.round(-3 + (hhy - 1) / 2), hwy, hhy), o('muro_pilar', v + cl2, 0, -3, 1, 1, -0.6), o('muro_pilar', v + cl2, 0, 1, 1, 1, 0.1)];
  const bx = (k % C) * W, by = Math.floor(k / C) * H; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = ((by + y) * W * C + bx + x) * 4; out[i] = 46; out[i + 1] = 42; out[i + 2] = 40; out[i + 3] = 255; }
  for (const q of l.sort((a, b) => a.prof - b.prof)) { const r: any = pintarObjeto(q.id, q.v, 0, 1), img = r.img ?? r, sx = Math.round(W / 2 + (q.cx - q.cy) * 16 - r.ancla[0]), sy = Math.round(H * 0.78 + (q.cx + 0.5 + q.cy + 0.5) * 8 - r.ancla[1]); for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) { const X = sx + x, Y = sy + y; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const s = (y * img.w + x) * 4, a = img.data[s + 3] / 255; if (!a) continue; const t = ((by + Y) * W * C + bx + X) * 4; for (let c = 0; c < 3; c++) out[t + c] = img.data[s + c] * a + out[t + c] * (1 - a); } }
  k++;
}
writeFileSync(process.argv[2] ?? '/tmp/pilares.png', encode({ width: W * C, height: H * F, data: out, channels: 4 })); console.log('pilares', VS.length);
