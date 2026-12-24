// objetos.mts [desde] [hasta] : el molde de cada forma de objeto (ui/oleo_forma.ts), pintado grande por el motor en colores neutros: sobre eso trabaja el pintor (hornear/iconos/objetos.py).
// Lee la lista de formas de FORMAS=/tmp/w/formas.json (la escribe hornear/iconos/formas.mts) y deja /tmp/sd/objetos/molde/<forma>.png. Reanudable.
import { readFileSync, writeFileSync, mkdirSync, existsSync, renameSync } from 'node:fs';
import { encode } from 'fast-png';
import { iconoObjeto3D } from '../../../src/engine/gotico/iconos3d'; import { iconoArma3D } from '../../../src/engine/gotico/hud';
const D = '/tmp/sd/objetos/molde'; mkdirSync(D, { recursive: true }); const L = JSON.parse(readFileSync(process.env.FORMAS ?? '/tmp/w/formas.json', 'utf8')) as { k: string; d: any; w: number; h: number }[], a = +(process.argv[2] ?? 0), b = +(process.argv[3] ?? L.length), paso = +(process.env.PASO ?? 1);
const solo = process.env.SOLO ? new Set(process.env.SOLO.split(',')) : null; let n = 0; const t0 = Date.now();
for (let i = a; i < Math.min(b, L.length); i += paso) {
  const { k, d, w, h } = L[i], f = `${D}/${k}.png`; if ((solo && !solo.has(k)) || existsSync(f)) continue; const m = 440 / Math.max(w, h), W = Math.round(w * m), H = Math.round(h * m);
  try { const r = d.arma ? iconoArma3D(d.arma, W, H) : iconoObjeto3D(d, W, H); writeFileSync(f + '.tmp', encode({ width: r.w, height: r.h, data: new Uint8Array(r.data as any), channels: 4 })); renameSync(f + '.tmp', f); n++; if (n % 10 === 0) console.log(i, k, ((Date.now() - t0) / n / 1000).toFixed(1), 's cada uno'); } catch (e) { console.log('MAL', k, String(e).slice(0, 120)); }
}
console.log('FIN', n);
