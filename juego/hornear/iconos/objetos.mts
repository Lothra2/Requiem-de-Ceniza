// objetos.mts [desde] [hasta] : el molde de cada forma de objeto (ui/oleo_forma.ts), pintado grande por el motor en colores neutros: sobre eso trabaja el pintor (hornear/iconos/objetos.py). Lee
// la lista de FORMAS=/tmp/w/formas.json (la escribe hornear/iconos/formas.mts) y deja /tmp/sd/objetos/molde/<forma>.png y /tmp/sd/objetos/zona/<forma>.png: la misma pieza a la mitad con cada
// zona que cambia de color en un color plano (`ZONAS`: tela o cuero, ribete, sobreveste, gema, metal). Las armas van al doble de alto: son finas y a 440 la hoja no le daba al pintor. Reanudable.
import { readFileSync, writeFileSync, mkdirSync, existsSync, renameSync } from 'node:fs';
import { encode } from 'fast-png';
import { MATERIALES } from '../../../src/engine/gotico/materiales'; import { iconoObjeto3D } from '../../../src/engine/gotico/iconos3d'; import { iconoArma3D } from '../../../src/engine/gotico/hud'; import { RAMPA_MOLDE } from '../../src/ui/oleo_forma';
const M = MATERIALES as Record<string, any>, D = '/tmp/sd/objetos'; mkdirSync(D + '/molde', { recursive: true }); mkdirSync(D + '/zona', { recursive: true });
const L = JSON.parse(readFileSync(process.env.FORMAS ?? '/tmp/w/formas.json', 'utf8')) as { k: string; d: any; w: number; h: number }[], a = +(process.argv[2] ?? 0), b = +(process.argv[3] ?? L.length), paso = +(process.env.PASO ?? 1), solo = process.env.SOLO ? new Set(process.env.SOLO.split(',')) : null;
M.cu_molde_acero = { ...M.cu_placa, rampa: RAMPA_MOLDE.cu_molde_acero, brillo: 0.9, ruido: 0.03 }; M.cu_molde_madera = { ...M.madera, rampa: RAMPA_MOLDE.cu_molde_madera }; M.cu_molde_cuero = { ...M.cu_cuero, rampa: RAMPA_MOLDE.cu_molde_cuero }; M.cu_molde_gema = { rampa: RAMPA_MOLDE.cu_molde_gema, ruido: 0.05, escala: 0.6, brillo: 1.2 };
const pinta = (d: any, W: number, H: number) => (d.arma ? iconoArma3D(d.arma, W, H) : iconoObjeto3D(d, W, H)), guarda = (f: string, r: any) => { writeFileSync(f + '.tmp', encode({ width: r.w, height: r.h, data: new Uint8Array(r.data as any), channels: 4 })); renameSync(f + '.tmp', f); };
/** La misma forma con un color que no usa nadie en cada parte que se puede teñir: así cada una cae en un material propio. */
function marcada(d: any): any {
  if (d.arma) { const c: any = { ...d.arma, mat: 'cu_marca_metal', mango: 'cu_marca_color' }; if (c.gema) c.gema = 'cu_marca_gema'; return { arma: c }; }
  const c = { ...d }; if (c.color) c.color = '#ff0101'; if (c.ribete) c.ribete = c.ribete === 'acero' ? 'laton' : '#01ff01'; if (c.tabardo) c.tabardo = '#0101ff'; if (c.gema) c.gema = '#fefe01';
  if (c.metal) c.metal = '#ff01ff'; return c;
}
const PLANO: [RegExp, string][] = [[/^cu_marca_color|_ff0101|_990101/, '#ff0000'], [/^ic_laton|_01ff01/, '#00ff00'], [/_0101ff/, '#0000ff'], [/^cu_marca_gema|_fefe01/, '#ffff00'], [/^cu_marca_metal|_ff01ff/, '#ff00ff']];
const ZONA = !!process.env.ZONA; // (otra pasada, en su propio proceso: el motor guarda la rampa de cada material la primera vez que lo pinta)
if (ZONA) {
  const plano = (k: string) => { const c = PLANO.find((q) => q[0].test(k))?.[1] ?? '#000000'; return { rampa: [c, c], ruido: 0, escala: 1, brillo: 0, local: true }; };
  for (const k of Object.keys(M)) M[k] = plano(k); for (const k of ['cu_marca_color', 'cu_marca_metal', 'cu_marca_gema']) M[k] = plano(k);
  // (los que el motor registra sobre la marcha, los teñidos, también nacen planos)
  Object.setPrototypeOf(M, new Proxy({}, { set(_t, k, _v, yo) { Reflect.defineProperty(yo as any, k, { value: plano(String(k)), writable: true, enumerable: true, configurable: true }); return true; }, get: () => undefined, has: () => false }));
}
let n = 0; const t0 = Date.now();
for (let i = a; i < Math.min(b, L.length); i += paso) {
  const { k, d, w, h } = L[i], f = `${D}/${ZONA ? 'zona' : 'molde'}/${k}.png`; if ((solo && !solo.has(k)) || existsSync(f)) continue; const lado = (d.arma || /^hacha/.test(d.pieza ?? '') ? 840 : 440) / (ZONA ? 2 : 1), m = lado / Math.max(w, h), W = Math.round(w * m), H = Math.round(h * m);
  try { guarda(f, ZONA ? pinta(marcada(d), W, H) : pinta(d, W, H)); n++; if (n % 10 === 0) console.log(i, k, ((Date.now() - t0) / n / 1000).toFixed(1), 's cada uno'); } catch (e) { console.log('MAL', k, String(e).slice(0, 160)); }
}
console.log('FIN', n);
