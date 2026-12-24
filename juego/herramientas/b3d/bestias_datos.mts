// Las bestias del modo B: saca del motor el esqueleto propio de cada bestia (cuadrúpedos, arañas, escorpión, cangrejos,
// gusano, murciélago, dragón de hueso, gólem, gárgola, la mano dorada y Thor) cuadro a cuadro, ya animado (la marcha en
// diagonal, el galope, las patas de araña en ondas, el aleteo, la mordida, el zarpazo, la caída), como piezas 3D: masas
// (huesos y bultos que se funden), elipsoides, conos y poliedros, cada una con su material. pintar_bestias.html las
// vuelve malla y las pinta con la cámara, las pasadas y el pixel art del B.
//
//   npx tsx juego/herramientas/b3d/bestias_datos.mts [id,id...]
//
// Deja /tmp/requiem-pruebas/b/bestias_piezas/<id>.json: por acción la lista de cuadros (las piezas en el marco del rumbo
// 'se', que se giran para los demás rumbos), las claves y cuadros del manifiesto de siempre, la zancada y los materiales.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = join(aqui, '../../../src/engine/gotico');
for (const f of readdirSync(join(raiz, 'catalogo'))) await import(join(raiz, 'catalogo', f));
const { REGISTRO, herramientas } = await import(join(raiz, 'objeto.ts'));
const { MATERIALES } = await import(join(raiz, 'materiales.ts'));
const { zancada } = await import(join(raiz, 'figura.ts'));
/** (monstruos del acto 1, tanda 1, 18 dic 2026) el murciélago de los campanarios (`murcielagoB` de bestias.ts) con sus materiales;
 *  `BANDERAS=__murcielago_giganteViejo` (o en BANDERAS_B) vuelve al de antes. */
const MU_VIEJO = /(^|,)__murcielago_giganteViejo(=|,|$)/.test((process.env.BANDERAS || '') + ',' + (process.env.BANDERAS_B || ''));
Object.assign(MATERIALES as any, {'b_mu_cuerpo': { rampa: ["#0a0808", "#120e0d", "#1b1513", "#251d1a", "#302621", "#3c3029", "#493a31"], ruido: 0.5, escala: 1.6 }, 'b_mu_gorguera': { rampa: ["#1e1c1a", "#33302c", "#4b4741", "#666059", "#827b72", "#9e978d", "#b8b2a8"], ruido: 0.55, escala: 1.4 }, 'b_mu_membrana': { rampa: ["#14070a", "#230c11", "#341219", "#471a22", "#5b222c", "#6f2b36", "#843541", "#97404b"], ruido: 0.35, escala: 0.8 }, 'b_mu_hueso': { rampa: ["#2b241e", "#463c32", "#655849", "#867761", "#a7987e", "#c4b69a"], ruido: 0.15, escala: 0.7 }});
const { murcielagoBArmado } = await import(join(raiz, 'catalogo/bestias.ts'));
/** (monstruos del acto 1, tanda 2, 18 dic 2026) el lobo sombrío, la gárgola y el cangrejo de cripta rehechos (`bestiaB2Armado` de bestias.ts)
 *  con sus materiales; `BANDERAS=__<id>Viejo` (o en BANDERAS_B) vuelve al de antes. */
const VIEJO2 = (id: string) => new RegExp('(^|,)__' + id + 'Viejo(=|,|$)').test((process.env.BANDERAS || '') + ',' + (process.env.BANDERAS_B || ''));
const B2_IDS = new Set(['lobo_sombrio', 'gargola', 'cangrejo_cripta']);
Object.assign(MATERIALES as any, {
  'b_lo_pelo': { rampa: ['#070605', '#0e0c0a', '#161310', '#1f1b17', '#29241f', '#342e28', '#403932', '#4d453d'], ruido: 0.5, escala: 1.5 },
  'b_lo_cresta': { rampa: ['#1a1816', '#2c2926', '#423e39', '#5b5650', '#77716a', '#938d84', '#aaa49a', '#bdb7ad'], ruido: 0.55, escala: 1.3 },
  'b_lo_mascara': { rampa: ['#2a2622', '#45403a', '#635d55', '#827b71', '#a19a8f', '#bcb6aa', '#d1cbbf'], ruido: 0.35, escala: 1.0 },
  'b_lo_ojo': { rampa: ['#6a3a08', '#a8620e', '#e09a20', '#ffd060', '#fff0b0'], ruido: 0, escala: 1, emite: true },
  'b_lo_hierro': { rampa: ['#0b0a0a', '#161413', '#221f1d', '#2f2b28', '#3d3834', '#4c4641'], ruido: 0.2, escala: 0.6, brillo: 0.3 },
  'b_lo_bronce': { rampa: ['#1a1006', '#33220c', '#523915', '#735320', '#966f2e', '#b78d42', '#d2ad62'], ruido: 0.15, escala: 0.6, brillo: 0.5 },
  'b_ga_caliza': { rampa: ['#16130f', '#28241e', '#3c362e', '#524b41', '#6a6255', '#827a6b', '#9b9382', '#b3ab99', '#c8c0ad'], ruido: 0.45, escala: 0.55 },
  'b_ga_ala': { rampa: ['#100e0b', '#1d1a16', '#2d2923', '#3e3931', '#514a40', '#655d51', '#7a7264'], ruido: 0.45, escala: 0.55 },
  'b_ga_churrete': { rampa: ['#060605', '#0d0c0b', '#151412', '#1e1c19', '#282521'], ruido: 0.3, escala: 0.5 },
  'b_ga_liquen': { rampa: ['#0f130c', '#1b2215', '#28321e', '#364228', '#455233', '#55623f'], ruido: 0.6, escala: 0.6 },
  'b_ga_oxido': { rampa: ['#180805', '#2e1208', '#47200d', '#613113', '#7a431c'], ruido: 0.4, escala: 0.5 },
  'b_ca_quitina': { rampa: ['#070508', '#0f0b10', '#171119', '#201823', '#2a1f2d', '#352838', '#403143', '#4b3a4f', '#58455b'], ruido: 0.25, escala: 0.7, brillo: 0.4 },
  'b_ca_junta': { rampa: ['#0e0303', '#1c0606', '#2d0a09', '#3f0f0c', '#521510', '#661c14'], ruido: 0.2, escala: 0.8, brillo: 0.3 },
  'b_ca_craneo': { rampa: ['#1c1913', '#302b22', '#474034', '#605747', '#7a705c', '#958a74', '#aea38b', '#c4b9a1', '#d6ccb4'], ruido: 0.3, escala: 0.8 },
  'b_ca_cuenta': { rampa: ['#100605', '#22100b', '#381a12', '#4e251a'], ruido: 0.1, escala: 0.5, brillo: 0.4 },
  'b_zo_mortaja': { rampa: ['#1d1b17', '#2e2b25', '#433f36', '#5b5649', '#76705f', '#928b77', '#ada591', '#c6bea9', '#d9d2bf'], ruido: 0.4, escala: 1 },
});
(globalThis as any).__thorB = process.env.THOR_B9 !== '1' && !/__thorViejo/.test((process.env.BANDERAS || '') + (process.env.BANDERAS_B || '')); // (23 dic 2026: el Thor del B, más grande y con la cara a la vista)
const { bestiaB2Armado } = await import(join(raiz, 'catalogo/bestias.ts'));
const man = JSON.parse(readFileSync(join(aqui, '../../public/assets/manifiesto.json'), 'utf8'));
const ZM = JSON.parse(readFileSync(join(raiz, 'datos/zancada_monstruos.json'), 'utf8'));
const ZC = JSON.parse(readFileSync(join(raiz, 'datos/zancada_correr_monstruos.json'), 'utf8'));
const SALIDA = process.env.PIEZAS_B || '/tmp/requiem-pruebas/b/bestias_piezas';
mkdirSync(SALIDA, { recursive: true });

export const IDS = ['thor_0', 'thor_1', 'thor_2', 'thor_3', 'thor_4', 'thor_5', 'lobo_sombrio', 'lobo_druida', 'oso_pardo', 'perro_infernal', 'jabali_demonio', 'arana_cueva', 'arana_reina', 'escorpion_gigante', 'cangrejo_cripta', 'cangrejo_relicario', 'gusano_de_arena', 'murcielago_gigante', 'dragon_oseo', 'mano_dorada', 'golem_de_piedra', 'gargola'];
const pedidos = process.argv[2] ? process.argv[2].split(',') : IDS;

/** Las claves de un id en el manifiesto de siempre: { acc: { dir: cuadros } }. */
function claves(id: string) {
  const o: Record<string, Record<string, number>> = {};
  for (const [k, v] of Object.entries(man.m as Record<string, unknown[]>)) { const [i, acc, dir] = k.split('/'); if (i !== id || !dir) continue; (o[acc] ??= {})[dir] = v.length; }
  return o;
}
// las mismas cuentas que hornear.mts: caminar y correr al doble de cuadros, morir con dos intermedios entre claves
const MORIR_N = 22;
const pasoDe = (acc: string, cuadros: number, n: number) => (acc === 'caminar' || acc === 'correr' ? 0.5 : acc === 'morir' ? (cuadros - 1) / (n - 1) : cuadros / n);
const r3 = (x: number) => Math.round(x * 1000) / 1000;
const v3 = (v: number[]) => v.map(r3);
/** Una pieza del motor sin lo que se vuelve a calcular en la página (precálculos y esferas de corte). */
function limpia(p: any): any {
  const o: any = { k: p.k, mat: p.mat }; if (p.tono) o.tono = r3(p.tono); if (p.resta) o.resta = 1;
  if (p.k === 'masa') { o.suave = r3(p.suave); o.comps = p.comps.map((c: any) => (c.f === 'hueso' ? { f: 'h', a: v3(c.a), b: v3(c.b), r0: r3(c.r0), r1: r3(c.r1), mat: c.mat, tono: c.tono ? r3(c.tono) : undefined, k: c.k } : { f: 'b', c: v3(c.c), ex: v3(c.ex), ey: v3(c.ey), ez: v3(c.ez), r: v3(c.r), mat: c.mat, tono: c.tono ? r3(c.tono) : undefined, k: c.k })); }
  else if (p.k === 'elip') { o.c = v3(p.c); o.ex = v3(p.ex); o.ey = v3(p.ey); o.ez = v3(p.ez); o.r = v3(p.r); }
  else if (p.k === 'cono') { o.o = v3(p.o); o.ex = v3(p.ex); o.ey = v3(p.ey); o.ez = v3(p.ez); o.h = r3(p.h); o.r0 = r3(p.r0); o.r1 = r3(p.r1); }
  else if (p.k === 'conv') { o.pts = p.pts.map(v3); o.planos = p.planos.map(([n, d]: any) => [...v3(n), r3(d)]); }
  return o;
}
const usados = new Set<string>();
for (const id of pedidos) {
  const cl = claves(id); if (!Object.keys(cl).length) { console.log('sin claves', id); continue; }
  const out: any = { id, claves: cl, acc: {}, zb: {} };
  for (const [acc, dirs] of Object.entries(cl)) {
    const d = REGISTRO.find((x: any) => x.id === `mon_${id}_${acc}`); if (!d) { console.log('FALTA', id, acc); continue; }
    const n = Object.values(dirs)[0], paso = pasoDe(acc, d.cuadros ?? 1, n);
    const res: any[] = [];
    out.acc[acc] = Array.from({ length: n }, (_, i) => {
      const a = id === 'murcielago_gigante' && !MU_VIEJO ? murcielagoBArmado('se', acc, i * paso) : B2_IDS.has(id) && !VIEJO2(id) ? bestiaB2Armado(id, 'se', acc, i * paso) : d.armar('se', i * paso, herramientas(1)); const ps = (Array.isArray(a) ? a : a.piezas) as any[];
      // el resplandor del cuadro (la boca del perro del infierno, el veneno de la reina...): lo pinta componer
      res.push(!Array.isArray(a) && a.resplandor ? { c: v3(a.resplandor.c), r: r3(a.resplandor.r), color: a.resplandor.color } : null);
      for (const p of ps) { usados.add(p.mat); if (p.comps) for (const c of p.comps) if (c.mat) usados.add(c.mat); }
      return ps.map(limpia);
    });
    if (res.some(Boolean)) (out.res ??= {})[acc] = res;
  }
  // la zancada: la misma que el juego usaba para estos cuerpos (unidades del juego por ciclo de caminar, como meta.zb del B)
  const zcam = zancada('caminar') / 16, zcor = zancada('correr') / 16;
  if (ZM[id]) { out.zb.caminar = r3(ZM[id] * 16); out.zb.correr = r3((ZC[id] ?? ZM[id] * zcor / zcam) * 16); }
  else if (id.startsWith('thor')) { const tl = (globalThis as any).__thorB ? 1.17 : 1; out.zb.caminar = r3(zcam * 0.55 * 16 * tl); out.zb.correr = r3(zcor * 0.55 * 16 * tl); }
  writeFileSync(join(SALIDA, id + '.json'), JSON.stringify(out));
  console.log('listo', id, Object.entries(out.acc).map(([a, l]: any) => a + ':' + l.length).join(' '));
}
// los materiales que usan: si emiten luz y su grano (el color sale de las rampas de materiales.json)
const mats: Record<string, any> = {};
// (el patrón del material es una función: se mide cuánto mueve el tono, su desvío, y la página lo pone como ruido fino)
const patronDe = (x: any) => { if (!x.patron) return 0; let s = 0, s2 = 0; const N = 400; for (let k = 0; k < N; k++) { const p = [Math.sin(k * 12.9898) * 40, Math.sin(k * 78.233) * 40, Math.sin(k * 37.719) * 40]; const v = x.patron(p, [0, 0, 1]); s += v; s2 += v * v; } return r3(Math.sqrt(Math.max(0, s2 / N - (s / N) ** 2))); };
for (const m of usados) { const x = (MATERIALES as any)[m]; if (x) mats[m] = { e: x.emite ? 1 : 0, ru: x.ruido ?? 0, es: x.escala ?? 1, b: x.brillo ?? 0, pa: patronDe(x), rampa: x.rampa }; }
let viejo: any = {}; try { viejo = JSON.parse(readFileSync(join(SALIDA, '_mats.json'), 'utf8')); } catch { /* primera vez */ }
writeFileSync(join(SALIDA, '_mats.json'), JSON.stringify({ ...viejo, ...mats }));
