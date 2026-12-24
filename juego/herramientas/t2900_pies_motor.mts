// Los pies de cada cuerpo del motor, cuadro a cuadro de caminar y correr (rama movimiento, "Pies sin deslizar", 4 dic 2026).
// Para que el juego clave en el piso el pie que apoya (render/pies_clavados.ts) necesita saber dónde está cada pie en cada
// cuadro horneado, en el marco del cuerpo: adelante, derecha (unidades del juego, 16 por casilla, a escala 1) y su alto.
//  - humanoides y gente (los que se hornean como 'personaje'): el esqueleto del motor, la punta de cada pie;
//  - bestias, Thor y jefes (los que se hornean como 'bestia', de piezas): lo más bajo de cada pieza que toca el piso.
// El modo B trae los suyos (`pies` del manifiesto del B) para los cuerpos del 3D; las bestias del B son las poses del motor.
// Los héroes no van acá: su pie depende del equipo y el aspecto, el juego lo saca del esqueleto en vivo.
//
//   npx tsx juego/herramientas/t2900_pies_motor.mts      → juego/src/datos/pies_motor.json
import { readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = join(aqui, '../../src/engine/gotico');
for (const f of readdirSync(join(raiz, 'catalogo'))) if (f.endsWith('.ts')) await import(join(raiz, 'catalogo', f));
const { REGISTRO, herramientas } = await import(join(raiz, 'objeto.ts'));
const { MONSTRUOS } = await import(join(raiz, 'catalogo/personajes.ts'));
const { CUADROS } = await import(join(raiz, 'figura.ts'));
const { esqueleto } = await import(join(raiz, 'cuerpo.ts'));
const extras = await import('../src/datos/hornear_extra.ts');
const pueblo = await import('../src/datos/pueblo_vivo.ts');
const { NPCS } = await import('../src/datos/npcs.ts');
const { BESTIAS } = await import(join(raiz, 'catalogo/bestias.ts'));
const { THOR_MONSTRUOS } = await import(join(raiz, 'catalogo/thor.ts'));
const { MONSTRUOS67, BESTIAS67 } = await import(join(raiz, 'catalogo/monstruos67.ts'));
const { JEFES } = await import(join(raiz, 'catalogo/jefes.ts'));
const { JEFES2 } = await import(join(raiz, 'catalogo/jefes2.ts'));
const CORREN = new Set(['necrofago', 'diablillo', 'chacal', 'cazacabezas']);
const r2 = (x: number) => Math.round(x * 100) / 100;
const out: Record<string, Record<string, number[][][]>> = {};

// humanoides: [id del pie, adelante, derecha, alto] de la punta de cada pie (el alto: lo más bajo de talón y punta)
function deEsqueleto(cu: any, eq: any, acc: string, n: number, paso: number): number[][][] {
  const fs: number[][][] = [];
  for (let i = 0; i < n; i++) {
    const e: any = esqueleto(cu, 'se' as any, acc as any, i * paso, (eq?.arma?.tipo ?? 'nada') as any, eq?.izq?.tipo as any);
    const F = e.F, R = e.R, ad = (q: number[]) => q[0] * F[0] + q[1] * F[1], de = (q: number[]) => q[0] * R[0] + q[1] * R[1];
    fs.push(e.piernas.map((p: any, k: number) => [k, r2(ad(p.punta)), r2(de(p.punta)), r2(Math.min(p.talon[2], p.punta[2]))]));
  }
  return fs;
}
// bestias y jefes: los puntos más bajos de cada pieza (el id es la pieza y su parte: igual en todos los cuadros)
function dePiezas(d: any, n: number, paso: number): number[][][] {
  const fs: number[][][] = [];
  for (let i = 0; i < n; i++) {
    const a = d.armar('se', i * paso, herramientas(1)); const ps = (Array.isArray(a) ? a : a.piezas) as any[];
    const cand: number[][] = [];
    const punto = (id: number, x: number, y: number, z: number) => cand.push([id, x, y, z]);
    const ejeZ = (ex: number[], ey: number[], ez: number[], r: number[]) => Math.sqrt((ex[2] * r[0]) ** 2 + (ey[2] * r[1]) ** 2 + (ez[2] * r[2]) ** 2);
    ps.forEach((p, pi) => {
      if (p.resta) return;
      if (p.k === 'masa') (p.comps ?? []).forEach((c: any, ci: number) => {
        if (c.resta) return;
        if (c.a && c.b) { punto(pi * 1000 + ci * 2, c.a[0], c.a[1], c.a[2] - (c.r0 ?? 0)); punto(pi * 1000 + ci * 2 + 1, c.b[0], c.b[1], c.b[2] - (c.r1 ?? c.r0 ?? 0)); }
        else if (c.c && c.r) punto(pi * 1000 + ci * 2, c.c[0], c.c[1], c.c[2] - (c.ex ? ejeZ(c.ex, c.ey, c.ez, c.r) : c.r[2] ?? 0));
      });
      else if (p.k === 'elip' && p.c) punto(pi * 1000, p.c[0], p.c[1], p.c[2] - ejeZ(p.ex, p.ey, p.ez, p.r));
      else if (p.k === 'cono' && p.o) { punto(pi * 1000, p.o[0], p.o[1], p.o[2] - (p.r0 ?? 0)); const t = [p.o[0] + p.ez[0] * p.h, p.o[1] + p.ez[1] * p.h, p.o[2] + p.ez[2] * p.h]; punto(pi * 1000 + 1, t[0], t[1], t[2] - (p.r1 ?? 0)); }
      else if (p.k === 'conv' && p.pts) { let m = p.pts[0]; for (const q of p.pts) if (q[2] < m[2]) m = q; punto(pi * 1000, m[0], m[1], m[2]); }
    });
    fs.push(cand.filter((c) => Number.isFinite(c[3])).map((c) => c.map(r2)));
  }
  // solo los que llegan cerca del piso en algún cuadro (lo demás no es pie)
  let zmin = Infinity; for (const f of fs) for (const c of f) zmin = Math.min(zmin, c[3]);
  const bajos = new Set<number>(); for (const f of fs) for (const c of f) if (c[3] <= zmin + 1.2) bajos.add(c[0]);
  return fs.map((f) => f.filter((c) => bajos.has(c[0])));
}

// (24 dic 2026) SOLO=thor_b: nada más que el Thor del B (`__thorB`: más grande y con otro trote), en su propia clave; lo demás del archivo queda como está
if (process.env.SOLO === 'thor_b') {
  const f = join(aqui, '../src/datos/pies_motor.json'), { readFileSync } = await import('node:fs'), ya = JSON.parse(readFileSync(f, 'utf8')); (globalThis as any).__thorB = true;
  ya.thor_b = Object.fromEntries(['caminar', 'correr'].map((acc) => { const d = REGISTRO.find((x: any) => x.id === `mon_thor_0_${acc}`); return [acc, dePiezas(d, Math.round((d.cuadros ?? 1) / 0.5), 0.5)]; }));
  writeFileSync(f, JSON.stringify(ya)); console.log('thor_b', ya.thor_b.caminar.length, ya.thor_b.correr.length); process.exit(0);
}
for (const m of [...MONSTRUOS, ...extras.MONSTRUOS_EXTRA] as any[]) for (const acc of ['caminar', 'correr']) {
  if (acc === 'correr' && !CORREN.has(m.id)) continue;
  try { (out[m.id] ??= {})[acc] = deEsqueleto(m.cuerpo, m.equipo, acc, Math.round(CUADROS[acc] / 0.5), 0.5); } catch (e) { console.log('falla', m.id, acc, String(e).slice(0, 80)); }
}
for (const n of Object.values(NPCS) as any[]) if (!n.sprite && pueblo.PNJ_CAMINAN.includes(n.id)) {
  try { (out[n.id] ??= {}).caminar = deEsqueleto(n.cuerpo, n.equipo, 'caminar', CUADROS.caminar, 1); } catch (e) { console.log('falla', n.id, String(e).slice(0, 80)); }
}
for (const bs of [...BESTIAS, ...THOR_MONSTRUOS, ...MONSTRUOS67, ...BESTIAS67] as any[]) for (const acc of ['caminar', 'correr']) {
  const d = REGISTRO.find((x: any) => x.id === `mon_${bs.id}_${acc}`); if (!d) continue;
  (out[bs.id] ??= {})[acc] = dePiezas(d, Math.round((d.cuadros ?? 1) / 0.5), 0.5);
}
for (const jf of [...JEFES, ...JEFES2] as any[]) {
  const d = REGISTRO.find((x: any) => x.id === `jefe_${jf.id}_caminar`); if (!d) continue;
  (out['jefe_' + jf.id] ??= {}).caminar = dePiezas(d, Math.round((d.cuadros ?? 1) / 0.5), 0.5);
}
const dest = join(aqui, '../src/datos/pies_motor.json');
writeFileSync(dest, JSON.stringify(out));
console.log('cuerpos', Object.keys(out).length, 'en', dest);
