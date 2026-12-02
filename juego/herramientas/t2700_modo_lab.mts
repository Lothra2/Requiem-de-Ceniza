// Prueba de movimiento: el héroe (o un monstruo humanoide) pintado con el motor en el modo que se pida, cuadro por cuadro,
// sin servidor. Uso: MODO=a npx tsx juego/herramientas/t2700_modo_lab.mts <clase> <acciones> <rumbos> <salida>
(globalThis as any).__modoAnim = process.env.MODO ?? 'actual';
if (process.env.CLIP) (globalThis as any).__clipA = JSON.parse(process.env.CLIP);
const { writeFileSync, mkdirSync } = await import('node:fs');
const { encode } = await import('fast-png');
const { nuevoHeroe, equipoVisual, cuerpoDe } = await import('../src/juego/heroe');
const { personajeEscena } = await import('../../src/engine/gotico/cuerpo');
const { cuadrosDe } = await import('../../src/engine/gotico/figura');
const { pintarEscena } = await import('../../src/engine/gotico/render');
const clase = (process.argv[2] ?? 'templario') as any, ACC = (process.argv[3] ?? 'quieto,caminar,atacar').split(','), DIRS = (process.argv[4] ?? 's').split(',');
const OUT = process.argv[5] ?? `/tmp/requiem-pruebas/modo/${process.env.MODO ?? 'actual'}`; mkdirSync(OUT, { recursive: true });
const h = nuevoHeroe(clase, 'x'), cu = cuerpoDe(clase), eq = JSON.parse(JSON.stringify(equipoVisual(h)));
for (const acc of ACC) for (const dir of DIRS) { const n = cuadrosDe(acc as any, cu.presentacion);
  for (let f = 0; f < n; f++) { const r = pintarEscena({ ...personajeEscena(cu, eq, dir as any, acc as any, f), sinSombra: true } as any).img; writeFileSync(`${OUT}/${clase}_${acc}_${dir}_${String(f).padStart(2, '0')}.png`, encode({ width: r.w, height: r.h, data: new Uint8Array(r.data as any), channels: 4 })); } }
console.log(OUT);
