// Laboratorio sin servidor de los íconos de pixel de los objetos de Diablo 2 (ui/iconos_d2.ts): cada uno a 29, 58 y 116 puntos
// y cuatro cuadros, en crudo RGBA; t1503_lamina.py arma la lámina en /tmp/requiem-pruebas/objetos/iconos_d2.png.
import { writeFileSync, mkdirSync } from 'node:fs';
import { pintarIconoD2, ICONOS_D2 } from '../src/ui/iconos_d2';
const dir = process.env.DIR ?? '/tmp/requiem-pruebas/objetos/iconos';
mkdirSync(dir, { recursive: true });
const meta: any[] = [];
for (const id of ICONOS_D2) for (const s of [29, 58, 116]) for (const f of [0, 2, 4, 6]) {
  const px = pintarIconoD2(id, s, f)!; const nom = `${id}_${s}_${f}.rgba`;
  writeFileSync(`${dir}/${nom}`, Buffer.from(px.buffer)); meta.push({ id, s, f, nom });
}
writeFileSync(`${dir}/meta.json`, JSON.stringify(meta));
console.log('íconos', meta.length);
