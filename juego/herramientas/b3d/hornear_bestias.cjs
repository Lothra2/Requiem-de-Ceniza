// Hornea las bestias del modo B: el esqueleto propio de cada bestia del motor, animado cuadro a cuadro (bestias_datos.mts),
// vuelto malla y pintado por pintar_bestias.html con la cámara, las pasadas y el pixel art de los humanoides del B. Deja
// los cuadros sueltos y su meta en /tmp/requiem-pruebas/b/cuadros/<id>/ con el mismo formato que hornear_b.cjs (las mismas
// acciones, rumbos, finos 'r22.5'... y cuadros que el manifiesto de siempre). empacar_b.py los junta en atlas.
//
//   NODE_PATH=$(npm root -g) node juego/herramientas/b3d/hornear_bestias.cjs [todo|id,id...]
//   HILOS=3 (navegadores a la vez)  ACCS=atacar,morir (solo esas acciones)  FORZAR=1 (rehace aunque ya estén)
//   SANGRE=0 (sin sangre ni astillas)  DATOS=0 (no vuelve a sacar las piezas del motor)
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { abrir } = require('./navegador.cjs');
const SALIDA = process.env.CUADROS_B || '/tmp/requiem-pruebas/b/cuadros';
const PIEZAS = process.env.PIEZAS_B || '/tmp/requiem-pruebas/b/bestias_piezas';
let CON_VIEJO = {}; try { CON_VIEJO = JSON.parse(fs.readFileSync(path.join(__dirname, 'con_viejo.json'), 'utf8')); } catch { /* sin calibrar */ }
let LUM_VIEJO = {}; try { LUM_VIEJO = JSON.parse(fs.readFileSync(path.join(__dirname, 'lum_viejo.json'), 'utf8')); } catch { /* sin calibrar */ }
const BANDERAS = process.env.BANDERAS_B ? process.env.BANDERAS_B.split(',') : undefined; // (window.__xxx de pintar_bestias.html: el antes de cada cambio)
const RUMBO = { se: 0, s: 45, so: 90, o: 135, no: 180, n: 225, ne: 270, e: 315 };
const ACCS_SOLO = process.env.ACCS ? process.env.ACCS.split(',') : null;
const IDS = ['thor_0', 'thor_1', 'thor_2', 'thor_3', 'thor_4', 'thor_5', 'lobo_sombrio', 'lobo_druida', 'oso_pardo', 'perro_infernal', 'jabali_demonio', 'arana_cueva', 'arana_reina', 'escorpion_gigante', 'cangrejo_cripta', 'cangrejo_relicario', 'gusano_de_arena', 'murcielago_gigante', 'dragon_oseo', 'mano_dorada', 'golem_de_piedra'];
// (la gárgola la hornea hornear_b.cjs con el maniquí agachado, alas y piezas: va fuera de 'todo' para no pisarla. Con su
// esqueleto de bestia se pide por nombre a otra carpeta: CUADROS_B=/tmp/requiem-pruebas/bestias/gargola_bestia ... gargola)

/** Lo que suelta cada cuerpo: sangre la carne, icor los de caparazón, astillas los de hueso, piedra u oro. */
const SUELTA = {
  perro_infernal: { tipo: 'sangre', mat: 'sangre' },
  arana_cueva: { tipo: 'icor', mat: 'gore_icor_verde' }, arana_reina: { tipo: 'icor', mat: 'gore_icor_verde' }, escorpion_gigante: { tipo: 'icor', mat: 'gore_icor_verde' },
  cangrejo_cripta: { tipo: 'icor', mat: 'gore_icor_negro' }, cangrejo_relicario: { tipo: 'icor', mat: 'gore_icor_negro' }, gusano_de_arena: { tipo: 'icor', mat: 'gore_icor_negro' },
  dragon_oseo: { tipo: 'hueso', mat: 'cu_hueso' }, golem_de_piedra: { tipo: 'piedra', mat: 'cu_roca' }, gargola: { tipo: 'piedra', mat: 'be_piedra_garg' }, mano_dorada: { tipo: 'oro', mat: 'm67_oro' },
};
/** (jefes4) Lo propio de cada bestia para componer: el tope del metal (la mano es de oro: con el tope de 0,56 de la clave baja
 *  del motor quedaba apagada aunque la exposición llegara a 1,45). */
// (B10) las rampas propias: el techo del relicario verde oliva oscuro como el sprite (salía oro oliva: el giro cálido de la luz lo amarillaba); RELICARIO_B9=1 lo de antes
// (23 dic 2026) el pelo de Thor: leonado con la sombra que vira al rojo hondo y la luz dorada (el naranja parejo se leía como barro), y la máscara casi negra. THOR_B9=1 lo de antes
const PELO_THOR = { th_pelo: ['#150808', '#270f0c', '#3c1a11', '#542718', '#6d3720', '#874a2a', '#a06036', '#b67744', '#ca9158', '#dcae78'], th_mascara: ['#060404', '#0c0807', '#150f0d', '#1f1613', '#2b1f1a', '#392a22', '#49372c', '#5c4738'] };
const RAMPAS_B10 = { ...(process.env.THOR_B9 === '1' ? {} : Object.fromEntries([0, 1, 2, 3, 4, 5].map((i) => ['thor_' + i, PELO_THOR]))), ...(process.env.RELICARIO_B9 === '1' ? {} : { cangrejo_relicario: { m67_tejas: ['#07090a', '#0f130e', '#171d15', '#20281c', '#2a3423', '#35402a', '#414c31'], m67_bronce: ['#050a09', '#0a1311', '#101d19', '#172922', '#1f362c', '#284335', '#32503d', '#3d5c45', '#4a684d', '#577254'] } }), ...(process.env.ESCORPION_B9 === '1' ? {} : { escorpion_gigante: { be_ambar: ['#080504', '#110b07', '#1c130b', '#281b10', '#352415', '#432e1b', '#523a22', '#62462a', '#77593a', '#8e6e4c'], be_quitina_parda: ['#0a0705', '#150f0a', '#211810', '#2e2217', '#3c2d1f', '#4b3a28', '#5c4832', '#715a40', '#876e52'] } }) /* (B10) el escorpión: dos tonos claros más arriba para el moteado claro del sprite (la rampa no llegaba) */ };
const META_EXTRA = { mano_dorada: process.env.MANO_VIEJA ? { metalTope: 0.82, metalK: 0.78 } : process.env.MANO_B9 === '1' ? { metalTope: 0.7, metalK: 0.72 } : { metalTope: 0.6, metalK: 0.72 }, /* (B10: el tope más bajo, el oro saturado del sprite y no pálido) */
  ...(process.env.THOR_B9 === '1' ? {} : Object.fromEntries([0, 1, 2, 3, 4, 5].map((i) => ['thor_' + i, { grano: 1.3, mechones: 0.45 }]))), /* (B10) Thor con el degradé del sprite: menos grano y mechones (salía manchado al andar y al morir) */ golem_de_piedra: { piv: 0.68 }, ...(process.env.ESCORPION_B9 === '1' ? {} : { escorpion_gigante: { granoCap: 0.75 } }) /* (B10) el moteado claro del caparazón del sprite */ }; // (el gólem: casi todo su piso mira a la luz, abrir alrededor del medio lo aclaraba y la exposición caía al tope)
/** Dónde nace el golpe: la boca o la garra de adelante (también la boca del gusano, que se tira adelante); el aguijón del escorpión, lo más alto. */
/** (B10) thor_4 llegaba al tope de 1,45 y quedaba 5 puntos más oscuro que el sprite; THOR_B9=1 el tope de siempre. */
const EXPO_MAX = process.env.THOR_B9 === '1' ? {} : { thor_4: 1.9 };
const GOLPE_ALTO = new Set(['escorpion_gigante']);
/** (monstruos del acto 1, tanda 2) la luz fija de los rehechos (su paleta es otra: calibrados contra el sprite de siempre la caliza se
 *  apagaba y el morado del cangrejo se quemaba). Con `BANDERAS=__<id>Viejo` (o en BANDERAS_B) se calibran como siempre. */
const LUZ_B2 = { lobo_sombrio: { expo: 1.2, duro: 1.5 }, gargola: { expo: 1.0, duro: 1.4 }, cangrejo_cripta: { expo: 0.95, duro: 1.4 } };
const VIEJO2 = (id) => new RegExp('(^|,)__' + id + 'Viejo(=|,|$)').test((process.env.BANDERAS || '') + ',' + (process.env.BANDERAS_B || ''));
const hashId = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const suave = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
/** La sangre por cuadro, como sangreDe de hornear_b.cjs: el chorro al recibir el golpe; al morir el chorro, las heridas y el charco. */
function sangreDe(acc, n) {
  if (process.env.SANGRE === '0') return null;
  if (acc === 'herido') return Array.from({ length: n }, (_, i) => ({ h: 0, c: 0, g: i / Math.max(1, n - 1) * 1.05 }));
  if (acc === 'morir') return Array.from({ length: n }, (_, i) => { const u = i / Math.max(1, n - 1); return { h: suave((u - 0.1) / 0.45), c: suave((u - 0.5) / 0.5), g: u < 0.55 ? u / 0.55 : -1 }; });
  return null;
}
const par = (x) => Math.ceil(x / 2) * 2;

/** (hornear2, 5 dic 2026) Las patas apoyadas del escorpión y del cangrejo relicario retroceden todas al mismo paso. En el motor, al
 *  apoyar y al despegar cada pata trae otra velocidad (1,2 o 0,9 en vez de 1,3 por cuadro) y unas van un poco de lado: clavado un pie,
 *  los demás apoyados se corrían 1,2 px. Acá, sin tocar el motor, cada punta apoyada va derecha hacia atrás al paso común (la mediana)
 *  y la diferencia se reparte por la pata (la cadera queda, la punta se corre entera; lo que cuelga de la pata va con ella); en el
 *  vuelo la corrección pasa de a poco de un apoyo al siguiente. Devuelve los pies nuevos (formato `pies` del B: [0, 0, 0, adelante,
 *  derecha, alto] por pata) para que el juego clave estos y no los del motor. PATAS_B10=1 lo de antes. */
const PATAS_PAREJAS = new Set(process.env.PATAS_B10 === '1' ? [] : ['escorpion_gigante', 'cangrejo_relicario']);
function patasParejas(frames) {
  const n = frames.length, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cadena = (pz) => pz.comps.filter((c) => c.f === 'h');
  const punta = (pz) => { const h = cadena(pz); if (h.length < 2) return null; const c = h[h.length - 1]; return [c.b[0], c.b[1], c.b[2] - (c.r1 ?? c.r0 ?? 0)]; };
  const cand = frames[0].map((pz, pi) => (pz.k === 'masa' && cadena(pz).length >= 2 ? pi : -1)).filter((x) => x >= 0);
  const P = Object.fromEntries(cand.map((pi) => [pi, frames.map((f) => punta(f[pi]))]));
  let zmin = Infinity; for (const pi of cand) for (const q of P[pi]) zmin = Math.min(zmin, q[2]);
  const patas = cand.filter((pi) => { const xs = P[pi].map((q) => q[0]); return Math.min(...P[pi].map((q) => q[2])) <= zmin + 1.2 && Math.max(...xs) - Math.min(...xs) >= 1.5; });
  if (patas.length < 2) return null;
  const bajos = frames.map((_, k) => Math.min(...patas.map((pi) => P[pi][k][2]))).sort((a, b) => a - b), tope = bajos[Math.floor(n * 0.25)] + 1.3;
  const apoyo = {}; const pasos = [];
  for (const pi of patas) { const zs = P[pi].map((q) => q[2]).sort((a, b) => a - b), propio = zs[Math.floor(n * 0.25)];
    apoyo[pi] = P[pi].map((q, k) => q[2] <= Math.min(tope, propio + 0.35) && !(P[pi][(k + 1) % n][0] - P[pi][(k + n - 1) % n][0] > 0.4));
    for (let k = 0; k < n; k++) if (apoyo[pi][k] && apoyo[pi][(k + 1) % n]) pasos.push(P[pi][k][0] - P[pi][(k + 1) % n][0]); }
  pasos.sort((a, b) => a - b); const v = pasos[pasos.length >> 1]; if (!(v > 0)) return null;
  for (const pi of patas) {
    const ap = apoyo[pi], d = new Array(n).fill(null); if (!ap.some(Boolean) || ap.every(Boolean)) continue;
    const k0 = ap.findIndex((x, k) => x && !ap[(k + n - 1) % n]); // el primer cuadro de un apoyo
    for (let s = 0; s < n; s++) { const k = (k0 + s) % n; if (!ap[k] || (s > 0 && ap[(k + n - 1) % n])) continue;
      const run = []; for (let t = 0; t < n && ap[(k + t) % n]; t++) run.push(k + t);
      const kb = run.reduce((a, b) => a + b, 0) / run.length, X0 = run.reduce((a, j) => a + P[pi][j % n][0] + v * (j - kb), 0) / run.length, Y0 = run.reduce((a, j) => a + P[pi][j % n][1], 0) / run.length;
      for (const j of run) { const q = P[pi][j % n]; d[j % n] = [X0 - v * (j - kb) - q[0], Y0 - q[1], 0]; } }
    for (let k = 0; k < n; k++) if (!d[k]) { let a = k, b = k, ia = 0, ib = 0; while (!d[(a + n) % n]) { a--; ia++; } while (!d[b % n]) { b++; ib++; } const da = d[(a + n) % n], db = d[b % n], u = ia / (ia + ib); d[k] = [da[0] + (db[0] - da[0]) * u, da[1] + (db[1] - da[1]) * u, 0]; }
    frames.forEach((f, k) => { const pz = f[pi], h = cadena(pz), dk = d[k]; if (!dk[0] && !dk[1]) return;
      const pts = [h[0].a, ...h.map((c) => c.b)], L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(...sub(pts[i], pts[i - 1])));
      const peso = (q) => { let mejor = Infinity, w = 0; for (let i = 1; i < pts.length; i++) { const ab = sub(pts[i], pts[i - 1]), l2 = dot(ab, ab) || 1, t = Math.max(0, Math.min(1, dot(sub(q, pts[i - 1]), ab) / l2)), e = sub(q, [pts[i - 1][0] + ab[0] * t, pts[i - 1][1] + ab[1] * t, pts[i - 1][2] + ab[2] * t]), dd = dot(e, e); if (dd < mejor) { mejor = dd; w = (L[i - 1] + (L[i] - L[i - 1]) * t) / L[L.length - 1]; } } return [w, Math.sqrt(mejor)]; };
      const mover = (q, w) => { q[0] += dk[0] * w; q[1] += dk[1] * w; };
      const ws = h.map((c, i) => [L[i] / L[L.length - 1], L[i + 1] / L[L.length - 1]]);
      h.forEach((c, i) => { mover(c.a, ws[i][0]); mover(c.b, ws[i][1]); });
      for (const c of pz.comps) if (c.f !== 'h' && c.c) mover(c.c, peso(c.c)[0]);
      // lo que cuelga de la pata (las púas del cangrejo): las piezas sueltas pegadas a ella en este cuadro
      f.forEach((o, oi) => { if (oi === pi || o.k === 'masa') return; const q = o.k === 'cono' ? o.o : o.k === 'elip' ? o.c : null; if (!q) return; const [w, dist] = peso(q); if (dist < 3.2 && w > 0.05) { if (o.k === 'cono') mover(o.o, w); else mover(o.c, w); } });
    });
  }
  return frames.map((f) => patas.map((pi) => { const q = punta(f[pi]); return [0, 0, 0, +q[0].toFixed(2), +q[1].toFixed(2), +q[2].toFixed(2)]; }));
}
async function hornear(p, id) {
  const datos = JSON.parse(fs.readFileSync(path.join(PIEZAS, id + '.json'), 'utf8'));
  // (B10) la mano dorada con los dedos separados como el sprite: los cuatro dedos (comps 9 a 32 de su masa) más finos y con la unión
  // corta, así entre dedo y dedo queda la sombra; MANO_B9=1 la de antes (los dedos se fundían en una pala)
  if (id === 'mano_dorada' && process.env.MANO_B9 !== '1') for (const frs of Object.values(datos.acc)) for (const q of frs) for (const pz of q) if (pz.k === 'masa' && pz.comps.length === 36)
    pz.comps.forEach((c, i) => { if (i < 9 || i > 32) return; if (c.f === 'h') { c.r0 *= 0.8; c.r1 *= 0.8; } else c.r = c.r.map((x) => x * 0.8); c.k = 0.3; });
  // (B10) el escorpión con las juntas de los segmentos hondas como el sprite: la unión entre segmento y segmento más corta (se fundían
  // en un rollo liso); ESCORPION_B9=1 la de antes
  if (id === 'escorpion_gigante' && process.env.ESCORPION_B9 !== '1') for (const frs of Object.values(datos.acc)) for (const q of frs) for (const pz of q) if (pz.k === 'masa')
    for (const c of pz.comps) if (c.k != null && c.k < 0.7) c.k *= 0.45;
  let piesNuevos = null; if (PATAS_PAREJAS.has(id) && datos.acc.caminar) { piesNuevos = patasParejas(datos.acc.caminar); console.log('  ', id, 'patas parejas', piesNuevos ? piesNuevos[0].length + ' patas' : 'no'); }
  const dir = path.join(SALIDA, id); fs.mkdirSync(dir, { recursive: true });
  const metaF = path.join(dir, 'meta.json');
  const meta = fs.existsSync(metaF) && !process.env.FORZAR ? JSON.parse(fs.readFileSync(metaF, 'utf8')) : { grupo: 'm', acc: {} };
  meta.grupo = 'm'; if (Object.keys(datos.zb).length) meta.zb = datos.zb;
  if (piesNuevos) meta.pies = { caminar: piesNuevos }; else if (PATAS_PAREJAS.size === 0 && meta.pies) delete meta.pies; // (hornear2) los pies del B para clavar
  const S = { ...(SUELTA[id] || { tipo: 'sangre', mat: 'sangre' }), semilla: hashId(id) & 0xffff };
  // la exposición de cada bestia: la luz media de su reposo en los 8 rumbos igual a la del sprite de siempre (lum_viejo.json,
  // de lum_viejo.py), así se lee igual de bien en la penumbra de una cueva. Entre 0,85 y 1,45 (EXPO=1 la apaga).
  let expo = 1; const fija = LUZ_B2[id] && !VIEJO2(id) ? LUZ_B2[id] : null;
  if (fija) { expo = fija.expo; meta.expo = expo; }
  if (!fija && process.env.EXPO !== '1' && LUM_VIEJO[id]) {
    const q = datos.acc.quieto, rumbos8 = Object.fromEntries(Object.entries(RUMBO)), base = { cuadros: [q[0]], rumbos: rumbos8, tam: 400, oyPx: 300, ss: 3, clave: id + '/_expo', rampas: RAMPAS_B10[id], res: process.env.RES_CAL === '0' ? undefined : datos.res?.quieto?.slice(0, 1) } /* (el resplandor también al calibrar: sin él la mano y el relicario salían más claros que el sprite) */;
    for (let k = 0; k < 3; k++) { const r = await p.evaluate((pd) => window.__cuadros(pd), { ...base, expo, banderas: BANDERAS });
      const l = r.reduce((a, c) => a + c.lum, 0) / r.length; expo = Math.max(0.85, Math.min(EXPO_MAX[id] ?? 1.45, expo * Math.pow(LUM_VIEJO[id] / l, 1.15))); }
    meta.expo = +expo.toFixed(3); console.log('  ', id, 'exposición', meta.expo);
  }
  // (jefes4) la clave dura: el contraste del reposo (p90 - p10 de la luz) igual al del sprite de siempre, junto con la luz media
  // (el B salía más parejo: la luz de relleno aplanaba la piedra y el pelo). Entre 1 y 2,6 (con ella la exposición baja hasta 0,75); DURO=0 la apaga, DURO=<n> la fija.
  let duro = 0;
  if (process.env.DURO && process.env.DURO !== '0') duro = +process.env.DURO;
  else if (fija) { duro = fija.duro; meta.duro = duro; }
  else if (process.env.DURO !== '0' && CON_VIEJO[id] && LUM_VIEJO[id]) {
    const q = datos.acc.quieto, base = { cuadros: [q[0]], rumbos: { ...RUMBO }, tam: 400, oyPx: 300, ss: 3, clave: id + '/_expo', rampas: RAMPAS_B10[id], res: process.env.RES_CAL === '0' ? undefined : datos.res?.quieto?.slice(0, 1) } /* (el resplandor también al calibrar: sin él la mano y el relicario salían más claros que el sprite) */; duro = 1;
    // (E3) seis vueltas y el tope en 3,2: con cuatro y 2,6 las arañas, el escorpión y Thor quedaban 10 a 25 puntos de contraste abajo
    const VUELTAS = +(process.env.VUELTAS_DURO || 6), TOPE = +(process.env.DURO_MAX || 3.2);
    for (let k = 0; k < VUELTAS; k++) { const r = await p.evaluate((pd) => window.__cuadros(pd), { ...base, expo, duro, banderas: BANDERAS, ...(META_EXTRA[id] || {}) });
      const l = r.reduce((a, c) => a + c.lum, 0) / r.length, c = r.reduce((a, c) => a + c.con, 0) / r.length;
      if (k) console.log('    ', id, 'luz', l.toFixed(1), '/', LUM_VIEJO[id], 'contraste', c.toFixed(1), '/', CON_VIEJO[id]);
      duro = Math.max(1, Math.min(TOPE, duro * Math.pow(CON_VIEJO[id] / c, 0.9))); if (process.env.EXPO !== '1') expo = Math.max(0.75, Math.min(EXPO_MAX[id] ?? 1.45, expo * Math.pow(LUM_VIEJO[id] / l, 1.15))); }
    meta.expo = +expo.toFixed(3); meta.duro = +duro.toFixed(3); console.log('  ', id, 'exposición', meta.expo, 'clave dura', meta.duro);
  }
  for (const [acc, dirs] of Object.entries(datos.claves)) {
    if (ACCS_SOLO && !ACCS_SOLO.includes(acc)) continue;
    if (meta.acc[acc] && !ACCS_SOLO && !process.env.FORZAR) continue;
    const cuadros = datos.acc[acc]; if (!cuadros) { console.log('  falta', id, acc); continue; }
    const rumbos = Object.fromEntries(Object.keys(dirs).map((d) => [d, RUMBO[d] ?? +d.slice(1)]));
    const sangre = sangreDe(acc, cuadros.length);
    // el lienzo a la medida de la acción: la caja en pantalla de todos sus cuadros y rumbos, con aire alrededor
    const caja = await p.evaluate((pd) => window.__medir(pd), { cuadros, sangre, S, rumbos, clave: id + '/' + acc });
    let tam = par(Math.max(2 * Math.max(-caja.x0, caja.x1), caja.y1 - caja.y0) + 24), oyPx = Math.ceil(-caja.y0) + 12;
    tam = Math.max(tam, par(oyPx + caja.y1 + 12));
    let res;
    for (let intento = 0; intento < 3; intento++) {
      res = [];
      // de a pocos cuadros (las respuestas traen los PNG)
      for (let i0 = 0; i0 < cuadros.length; i0 += 4) {
        const r = await p.evaluate((pd) => window.__cuadros(pd), { cuadros: cuadros.slice(i0, i0 + 4), sangre: sangre && sangre.slice(i0, i0 + 4), res: datos.res?.[acc]?.slice(i0, i0 + 4), S, rumbos, tam, oyPx, ss: 3, clave: id + '/' + acc, i0, expo, duro, banderas: BANDERAS, ...(META_EXTRA[id] || {}), rampas: RAMPAS_B10[id], grano: process.env.GRANO ? +process.env.GRANO : META_EXTRA[id]?.grano, relieve: process.env.RELIEVE ? +process.env.RELIEVE : META_EXTRA[id]?.relieve, /* (B10: el grano y el relieve propios de META_EXTRA ya no los pisa el undefined) */ golpe: GOLPE_ALTO.has(id) ? 'alto' : 'frente', gemelos: process.env.RELIEVE_B !== '0', contornoDuro: process.env.CONTORNO_B === 'duro', color: process.env.COLOR_B ? JSON.parse(process.env.COLOR_B) : undefined });
        for (const c of r) res.push({ ...c, i: c.i + i0 });
      }
      if (!res.some((c) => c.toca)) break; tam = par(tam * 1.3); oyPx = Math.round(oyPx * 1.15);
    }
    const fr = {};
    for (const d of Object.keys(dirs)) fr[d] = [];
    res.sort((a, b) => a.i - b.i).forEach((c) => { const k = fr[c.dir].length; const f = `${acc}_${c.dir}_${k}.png`; if (c.png) fs.writeFileSync(path.join(dir, f), Buffer.from(c.png.split(',')[1], 'base64')); for (const [suf, u] of [['_n', c.rel], ['_h', c.alt]]) { const g = path.join(dir, f.replace(/\.png$/, suf + '.png')); if (c.png && u) fs.writeFileSync(g, Buffer.from(u.split(',')[1], 'base64')); else if (fs.existsSync(g)) fs.unlinkSync(g); } fr[c.dir].push({ f: c.png ? f : null, w: c.w, h: c.h, ax: c.ax, ay: c.ay, hoja: c.hoja }); });
    for (const [d, n] of Object.entries(dirs)) if (fr[d].length !== n) console.log('  OJO', id, acc, d, fr[d].length, '!=', n);
    meta.acc[acc] = fr; fs.writeFileSync(metaF, JSON.stringify(meta));
    console.log('  ', id, acc, cuadros.length + ' x ' + Object.keys(dirs).length, 'lienzo', tam);
  }
}

(async () => {
  const sel = process.argv[2] || 'todo';
  const ids = sel === 'todo' ? IDS : sel.split(',');
  if (process.env.DATOS !== '0') execFileSync('npx', ['tsx', path.join(__dirname, 'bestias_datos.mts'), ids.join(',')], { cwd: path.join(__dirname, '../../..'), stdio: 'inherit' });
  const mats = JSON.parse(fs.readFileSync(path.join(__dirname, 'materiales.json'), 'utf8'));
  const info = JSON.parse(fs.readFileSync(path.join(PIEZAS, '_mats.json'), 'utf8'));
  for (const [k, v] of Object.entries(info)) if (!mats[k] && v.rampa) mats[k] = v.rampa; // (los animales de las aldeas traen sus colores, aldea_bichos.mts)
  const cola = [...ids].sort((a, b) => fs.statSync(path.join(PIEZAS, b + '.json')).size - fs.statSync(path.join(PIEZAS, a + '.json')).size);
  const hilos = Math.max(1, +(process.env.HILOS || 3)), t0 = Date.now();
  await Promise.all(Array.from({ length: Math.min(hilos, cola.length) }, async () => {
    const { b, p } = await abrir('pintar_bestias.html'); await p.waitForFunction(() => window.__listo, null, { timeout: 180000 });
    await p.evaluate(([m, i]) => window.__preparar(m, i), [mats, info]);
    for (let id; (id = cola.shift());) { const t1 = Date.now(); try { await hornear(p, id); console.log('listo', id, ((Date.now() - t1) / 1000).toFixed(0) + ' s'); } catch (err) { console.log('FALLO', id, err.message); } }
    await b.close();
  }));
  console.log('todo en', ((Date.now() - t0) / 60000).toFixed(1), 'min');
})();
