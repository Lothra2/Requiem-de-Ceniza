// Laboratorio de los oficios de la gente de los pueblos (pueblo vivo, sin servidor): pinta con el motor cada PNJ en su
// oficio, cuadro a cuadro y en cada rumbo, como lo hornea hornear.mts, y arma una lámina por PNJ y acción.
// Uso: npx tsx juego/herramientas/t2500_oficios_lab.mts <id[:acc]>[,...] [rumbos] [salida]   (Z=2 el agrandado)
// Sin `:acc` usa el oficio que le toca en `datos/pueblo_vivo.ts`. Con `penitente` (Ciro) usa el cuerpo del monstruo.
import { readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { encode } from 'fast-png';
const raiz = new URL('../../src/engine/gotico/', import.meta.url).pathname;
for (const f of readdirSync(raiz + 'catalogo')) await import(raiz + 'catalogo/' + f);
const { pintarEscena } = await import(raiz + 'render.ts');
const { personajeEscena } = await import(raiz + 'cuerpo.ts');
const { MONSTRUOS } = await import(raiz + 'catalogo/personajes.ts');
const { NPCS } = await import('../src/datos/npcs.ts');
const { cuadrosDe } = await import(raiz + 'figura.ts');
const pv = await import('../src/datos/pueblo_vivo.ts');
const pedidos = (process.argv[2] ?? 'brannoc').split(',');
const dirs = (process.argv[3] ?? 'so,s,se').split(',');
const OUT = process.argv[4] ?? '/tmp/requiem-pruebas/dinamica/lab';
mkdirSync(OUT, { recursive: true });
const Z = +(process.env.Z ?? 2);
for (const ped of pedidos) {
  const [id, acc0] = ped.split(':');
  const n: any = NPCS[id] ?? (MONSTRUOS as any[]).find((m) => m.id === id);
  if (!n) { console.log('sin', id); continue; }
  const acc = acc0 ?? pv.OFICIO_PNJ[id]?.acc ?? 'quieto';
  const eq = pv.OFICIO_PNJ[id]?.equipo ? { ...n.equipo, ...pv.OFICIO_PNJ[id].equipo } : n.equipo;
  const N = cuadrosDe(acc as any);
  const t0 = Date.now();
  const filas: any[][] = [];
  for (const dir of dirs) { const fila: any[] = []; for (let i = 0; i < N; i++) { const r: any = pintarEscena({ ...personajeEscena(n.cuerpo, eq, dir as any, acc as any, i), sinSombra: true }); const img = r.img ?? r; fila.push({ w: img.w, h: img.h, ax: r.ancla[0], ay: r.ancla[1], data: img.data }); } filas.push(fila); }
  const ms = (Date.now() - t0) / (N * dirs.length);
  const todos = filas.flat();
  const izq = Math.max(...todos.map((c) => c.ax)), der = Math.max(...todos.map((c) => c.w - c.ax)), arr = Math.max(...todos.map((c) => c.ay)), aba = Math.max(...todos.map((c) => c.h - c.ay));
  const cw = izq + der + 2, ch = arr + aba + 4, W = cw * N, H = ch * filas.length;
  const out = new Uint8Array(W * Z * H * Z * 4);
  const pon = (x: number, y: number, r: number, g: number, b: number) => { for (let dy = 0; dy < Z; dy++) for (let dx = 0; dx < Z; dx++) { const o = ((y * Z + dy) * W * Z + x * Z + dx) * 4; out[o] = r; out[o + 1] = g; out[o + 2] = b; out[o + 3] = 255; } };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = ((Math.floor(x / cw) + Math.floor(y / ch)) % 2) * 10; pon(x, y, 60 + k, 58 + k, 52 + k); }
  filas.forEach((fila, fy) => fila.forEach((c: any, k: number) => {
    const x0 = k * cw + izq - c.ax, y0 = fy * ch + arr - c.ay;
    for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const o = (y * c.w + x) * 4, a = c.data[o + 3] / 255; if (!a) continue; const kk = ((Math.floor((x0 + x) / cw) + fy) % 2) * 10, f = 1 - a; pon(x0 + x, y0 + y, c.data[o] * a + (60 + kk) * f, c.data[o + 1] * a + (58 + kk) * f, c.data[o + 2] * a + (52 + kk) * f); }
  }));
  const nombre = `${OUT}/${id}_${acc}.png`;
  writeFileSync(nombre, encode({ width: W * Z, height: H * Z, data: out, channels: 4 }));
  console.log(nombre, N, 'cuadros', ms.toFixed(0), 'ms por cuadro');
}
