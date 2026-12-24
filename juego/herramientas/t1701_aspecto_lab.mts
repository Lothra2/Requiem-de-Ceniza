// Lab del aspecto propio (héroe propio, 30 nov 2026), sin servidor: cada opción (piel, pelo, peinado, barba, cuerpo) pintada
// con el motor como la vigilia (acción 'seleccion', K 2, la luz de la fogata) y como el mundo (quieto, K 1), cabeza y cuerpo.
// Uso: npx tsx juego/herramientas/t1701_aspecto_lab.mts [clase] [K]   →  /tmp/requiem-pruebas/heroe_propio/lab/*.png
//      python3 juego/herramientas/t1701_lamina.py [clase]               →  lamina_lab_<clase>.png
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { encode } from 'fast-png';
const aqui = join(dirname(fileURLToPath(import.meta.url)), '../..');
(globalThis as any).__relieve = true;
const { personajeEscena } = await import(join(aqui, 'src/engine/gotico/cuerpo.ts'));
const { pintarEscena } = await import(join(aqui, 'src/engine/gotico/render.ts'));
const { nuevoHeroe, equipoVisual, cuerpoDe } = await import(join(aqui, 'juego/src/juego/heroe.ts'));
const A = await import(join(aqui, 'juego/src/juego/aspecto.ts'));
const { luzVigilia, conGrano } = await import(join(aqui, 'juego/src/motor/luz_retrato.ts'));
const clase = process.argv[2] ?? 'templario', K = +(process.argv[3] ?? 2);
const OUT = '/tmp/requiem-pruebas/heroe_propio/lab'; mkdirSync(OUT, { recursive: true });
const eq = equipoVisual(nuevoHeroe(clase, 'x')), cu0 = cuerpoDe(clase);
const png = (f: string, r: any) => writeFileSync(join(OUT, f), encode({ width: r.w, height: r.h, data: new Uint8Array(r.data), channels: 4 }));
const casos: [string, any][] = [['clase', null]];
for (const p of A.PIELES) casos.push(['piel_' + p.id.replace('cu_piel', 'p'), { piel: p.id }]);
for (const p of A.PELOS) casos.push(['pelo_' + p.id.replace('cu_pelo_', ''), { pelo: p.id }]);
for (const p of A.PEINADOS) casos.push(['peinado_' + p.id, { peinado: p.id }]);
for (const b of A.BARBAS) casos.push(['barba_' + b.id, { barba: b.id, genero: 'h' }]);
casos.push(['ella', { genero: 'm' }], ['el', { genero: 'h', barba: 'corta' }], ['ella_oscura_trenzas', { genero: 'm', piel: 'cu_piel_oscura', peinado: 'trenzas', pelo: 'cu_pelo_negro' }]);
const t0 = Date.now(); const filas: string[] = [];
for (const [n, a] of casos) {
  const cu = A.cuerpoConAspecto(cu0, a), cuK = { ...cu, alto: (cu.alto ?? 1) * K };
  const e = personajeEscena(cuK, eq, 'so', 'seleccion', 28, { detalle: 2 });
  const r = conGrano(Math.max(1, K / 1.5), () => pintarEscena({ ...e, luz: { ...(e.luz ?? {}), ...luzVigilia(K) }, resplandor: undefined, ss: 1, sinSombra: true } as any));
  png(`${clase}_${n}_vig.png`, r.img);
  const m = pintarEscena({ ...personajeEscena(cu, eq, 's', 'quieto', 0), sinSombra: true, ss: 1 });
  png(`${clase}_${n}_mundo.png`, m.img);
  filas.push(n);
}
writeFileSync(join(OUT, `${clase}_casos.json`), JSON.stringify(filas));
console.log(casos.length, 'casos en', ((Date.now() - t0) / 1000).toFixed(1), 's');
