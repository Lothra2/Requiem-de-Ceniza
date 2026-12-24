// propios.mts : los moldes de los objetos que no salen del motor 3D de piezas: el Relicario, los trofeos y el Cirio (ui/iconos_d2.ts, pintados grandes) y la llave. Deja /tmp/sd/objetos/molde/<forma>.png y
// suma sus formas a /tmp/w/formas.json. Lo de Thor (su collar y su barda), la muela y la redoma los dibuja bocetos_propios.py (después de este). Y objetos.py lista / junta, como los demás.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { encode } from 'fast-png';
import { pintarIconoD2 } from '../../src/ui/iconos_d2'; import { iconoObjeto3D } from '../../../src/engine/gotico/iconos3d'; import { claveForma } from '../../src/ui/oleo_forma';
const D = '/tmp/sd/objetos/molde', FO = process.env.FORMAS ?? '/tmp/w/formas.json', S = 440; mkdirSync(D, { recursive: true });
const F = JSON.parse(readFileSync(FO, 'utf8')) as any[], pon = (d: any, w: number, h: number, ej: string) => { const k = claveForma(d); if (!F.some((x) => x.k === k)) F.push({ k, n: 1, d, w, h, ej: [ej] }); return k; };
for (const [id, c] of [['relicario_oria', 2], ['trofeo_ceniza_pozo', 1], ['trofeo_sombra_rey', 1], ['trofeo_diente_madre', 1], ['cirio_abad', 1]] as [string, number][]) {
  const k = pon({ pieza: 'propio', variante: id }, c, c, id), px = pintarIconoD2(id, S, 0)!; let x0 = S, y0 = S, x1 = 0, y1 = 0; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (px[(y * S + x) * 4 + 3]! > 20) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, o = new Uint8Array(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c2 = 0; c2 < 4; c2++) o[(y * w + x) * 4 + c2] = px[((y + y0) * S + x + x0) * 4 + c2]!;
  writeFileSync(`${D}/${k}.png`, encode({ width: w, height: h, data: o, channels: 4 })); console.log(k, w, h);
}
{ const d = { pieza: 'llave', nivel: 2 }, k = pon(d, 1, 1, 'llave_hierro'), r: any = iconoObjeto3D(d as any, S, S); writeFileSync(`${D}/${k}.png`, encode({ width: r.w, height: r.h, data: new Uint8Array(r.data), channels: 4 })); console.log(k, r.w, r.h); }
for (const id of ['thor_collar', 'thor_barda']) console.log(pon({ pieza: 'propio', variante: id }, 2, 2, id));
writeFileSync(FO, JSON.stringify(F));
