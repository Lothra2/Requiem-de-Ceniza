// Hornea las hojas de sprites del modo B: el maniquí con movimiento capturado (Quaternius, CC0) vestido con el Cuerpo y el
// Equipo del motor, pintado por pintar_b.html, en las mismas claves y con la misma cantidad de cuadros que el manifiesto de
// siempre. Deja los cuadros sueltos en /tmp/requiem-pruebas/b/cuadros/<id>/ y su meta; empacar_b.py los junta en atlas.
//
//   NODE_PATH=$(npm root -g) node juego/herramientas/b3d/hornear_b.cjs [todo|heroes|monstruos|gente|id,id...]
//   HILOS=3 (navegadores a la vez)  ACCS=atacar,lanzar (solo esas acciones)  FORZAR=1 (rehace aunque ya estén)
//
// Antes: npx tsx juego/herramientas/b3d/datos_b.mts (datos_b.json y materiales.json).
const fs = require('fs'), path = require('path');
const { abrir } = require('./navegador.cjs');
const D = JSON.parse(fs.readFileSync(path.join(__dirname, 'datos_b.json'), 'utf8'));
/** Cada héroe con su diseño propio (en el modo B no sigue el equipo): disenos_b.json. DISENO=0 vuelve al equipo de salida. */
const DISENO = process.env.DISENO === '0' ? {} : JSON.parse(fs.readFileSync(path.join(__dirname, 'disenos_b.json'), 'utf8'));
const ZOOM = +(process.env.ZOOM_B || 0) || undefined; // para las vistas de cerca (no para el juego)
const MATS = JSON.parse(fs.readFileSync(path.join(__dirname, 'materiales.json'), 'utf8'));
const SALIDA = process.env.CUADROS_B || '/tmp/requiem-pruebas/b/cuadros';
const RUMBO = { se: 0, s: 45, so: 90, o: 135, no: 180, n: 225, ne: 270, e: 315 };
const ACCS_SOLO = process.env.ACCS ? process.env.ACCS.split(',') : null;

// ------------------------------------------------------------------ qué cuerpos van y cuáles no
/** Humanoides que no van: alas (el maniquí no las tiene) y el señor demonio de 2,6 de alto con alas y cola. */
const FUERA = { senor_demonio: 'alas y cuerpo de demonio de 2,6: el maniquí no da', abadesa: 'alas de tela: el maniquí no las tiene', auren: 'alas (la gente con alas va con el sprite de siempre)' };
const ZOMBIS = new Set(['zombi', 'momia', 'ahogado', 'necrofago', 'desollado', 'hombre_cienaga']);
/** Oficios de la gente: el clip que más se le parece. */
const OFICIO_CLIP = { of_forjar: 'TreeChopping_Loop', of_vigilar: 'Idle_FoldArms_Loop', of_orbe: 'Spell_Simple_Idle_Loop', of_cantar: 'Idle_Talking_Loop', of_leer: 'Idle_Lantern_Loop', of_rezar: 'Idle_Rail_Call', of_remover: 'Idle_Rail_Loop', of_azotar: 'Sword_Regular_A' };

function entradas(sel) {
  const o = [];
  const quiere = (id, g) => sel === 'todo' || sel === g || sel.split(',').includes(id);
  for (const [id, d] of Object.entries(D.heroes)) if (quiere(id, 'heroes')) o.push({ id, grupo: 'h', def: { ...d, cuerpo: d.cuerpo, equipo: DISENO[id] || d.equipo }, heroe: true });
  for (const [id, d] of Object.entries(D.monstruos)) if (quiere(id, 'monstruos') && !FUERA[id]) o.push({ id, grupo: 'm', def: d });
  for (const [id, d] of Object.entries(D.gente)) if (quiere(id, 'gente') && !d.sprite && !FUERA[id]) o.push({ id, grupo: 'm', def: d, gente: true });
  return o;
}

// ------------------------------------------------------------------ qué clip va con cada acción
const tipoArma = (eq) => eq.arma?.tipo || 'nada';
function tramosDe(e, acc) {
  const cu = e.def.cuerpo, eq = e.def.equipo || {}, a = tipoArma(eq), id = e.id, zombi = ZOMBIS.has(id);
  const escudo = /escudo/.test(eq.izq?.tipo || ''), antorcha = eq.izq?.tipo === 'antorcha';
  const casa = /baculo|cetro|varita/.test(a), tiro = a === 'arco' || a === 'ballesta';
  const pesada = /hacha_doble|martillo|mandoble/.test(a) || (a === 'maza' && (cu.alto ?? 1) >= 1.3) || (a === 'hacha' && e.heroe);
  if (acc.startsWith('of_')) return { tramos: [[OFICIO_CLIP[acc] || 'Idle_Loop']], bucle: true };
  switch (acc) {
    case 'quieto': return { tramos: [[zombi ? 'Zombie_Idle_Loop' : antorcha ? 'Idle_Torch_Loop' : escudo ? 'Idle_Shield_Loop' : 'Idle_Loop']], bucle: true };
    case 'caminar': return { tramos: [[zombi ? 'Zombie_Walk_Fwd_Loop' : 'Walk_Loop']], bucle: true };
    case 'correr': return { tramos: [['Jog_Fwd_Loop']], bucle: true };
    case 'herido': return { herido: true };
    case 'morir': return { tramos: [['Death01', 0.5, 1.45]] };
    case 'atacar':
      if (zombi || (a === 'nada' && cu.garras) || (a === 'garras' && !e.heroe)) return { tramos: [['Zombie_Scratch', 0.2, 1.5]] };
      if (a === 'nada' || a === 'garras' || a === 'puno') return { tramos: [['Punch_Cross', 0.05, 0.95]] };
      if (tiro) return { tiro: true };
      if (/lanza|alabarda|daga|varita/.test(a)) return { tramos: [['Sword_Regular_B', 0, undefined, 'g'], ['Sword_Regular_B_Rec', 0, 0.7]] };
      if (/guadana/.test(a)) return { tramos: [['Sword_Regular_A', 0, undefined, 'g'], ['Sword_Regular_A_Rec', 0, 0.7]] };
      return { hachazo: true }; // espadas, hachas, mazas, martillos, mayales y varas: de arriba abajo
    case 'lanzar':
      if (e.heroe && cu.presentacion === 'frasco') return { tramos: [['OverhandThrow', 0.1, 1.2]] };
      if (e.heroe && tiro) return { tiro: true };
      return { tramos: [['Spell_Simple_Enter', 0.1], ['Spell_Simple_Shoot', 0, undefined, 'g'], ['Spell_Simple_Exit']] };
  }
  return { tramos: [['Idle_Loop']], bucle: true };
}
/** Los cuadros [clip, segundo]: los ciclos parejos, lo demás de punta a punta con el golpe en el cuadro del juego. */
const suave = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
/** Tirar con arco o ballesta: del reposo a apuntar (mezcla), el tiro en el cuadro del golpe y de vuelta. */
function tiroDe(e, acc, n, durs) {
  const ki = e.heroe ? D.anim[e.id][acc].impacto : 4, uk = ki / (n - 1), D0 = durs.Pistol_Shoot;
  return Array.from({ length: n }, (_, i) => {
    const u = i / (n - 1);
    if (u < uk) { const s = suave(u / uk * 1.25); return [[['Idle_Loop', 0, 1 - s], ['Pistol_Aim_Neutral', 0, s]], 0]; }
    const v = (u - uk) / (1 - uk);
    if (v < 0.6) return ['Pistol_Shoot', Math.min(D0, v / 0.6 * D0)];
    const s = suave((v - 0.6) / 0.4); return [[['Pistol_Shoot', D0, 1 - s], ['Idle_Loop', 0, s]], 0];
  });
}
/** El hachazo de arriba abajo: del reposo al arma en alto (el final de Sword_Regular_A), el tajo al revés del clip hasta
 *  abajo en el cuadro del golpe y de vuelta al reposo. */
function hachazoDe(e, acc, n, durs) {
  const ki = e.heroe ? D.anim[e.id][acc].impacto : 4, uk = ki / (n - 1), dl = 2 / (n - 1), A = durs.Sword_Regular_A, bajo = 0.15;
  return Array.from({ length: n }, (_, i) => {
    const u = i / (n - 1);
    if (u < uk - dl) { const s = suave(u / (uk - dl)); return [[['Idle_Loop', 0, 1 - s], ['Sword_Regular_A', A, s]], 0]; }
    if (u <= uk) return ['Sword_Regular_A', A - (u - (uk - dl)) / dl * (A - bajo)];
    const s = suave((u - uk) / (1 - uk) * 1.1); return [[['Sword_Regular_A', bajo, 1 - s], ['Idle_Loop', 0, s]], 0];
  });
}
/** El golpe recibido: el pecho que se va atrás (Hit_Chest con un poco del empujón de Hit_Knockback) y vuelve al reposo. */
function heridoDe(e, n) {
  const reposo = ZOMBIS.has(e.id) ? 'Zombie_Idle_Loop' : 'Idle_Loop';
  const k = n >= 6 ? [0.55, 1, 0.85, 0.55, 0.28, 0.08] : [0.7, 1, 0.5, 0.15];
  return Array.from({ length: n }, (_, i) => { const w = k[Math.min(i, k.length - 1)]; return [[[reposo, 0, 1 - w], ['Hit_Chest', 0.08 + 0.05 * Math.min(1, i / 2), w * 0.6], ['Hit_Knockback', 0.1, w * 0.4]], 0]; });
}
async function cuadrosDe(p, e, acc, n, durs) {
  const tt = tramosDe(e, acc); if (tt.tiro) return tiroDe(e, acc, n, durs); if (tt.hachazo) return hachazoDe(e, acc, n, durs); if (tt.herido) return heridoDe(e, n);
  const { tramos, bucle } = tt;
  const tr = tramos.map(([c, a = 0, b, g]) => [c, a, b ?? durs[c], g]);
  const T = tr.reduce((s, [, a, b]) => s + (b - a), 0);
  const en = (g) => { for (const [c, a, b] of tr) { if (g <= b - a + 1e-9) return [c, a + g]; g -= b - a; } const u = tr[tr.length - 1]; return [u[0], u[2]]; };
  if (bucle) return Array.from({ length: n }, (_, i) => en(T * i / n));
  let us = Array.from({ length: n }, (_, i) => i / (n - 1));
  if (acc === 'atacar' || acc === 'lanzar') {
    const ki = e.heroe ? D.anim[e.id][acc].impacto : 4;
    const mano = (acc === 'atacar' && tipoArma(e.def.equipo || {}) === 'arco') ? 'hand_r' : 'hand_r';
    // el golpe: el segundo de más velocidad de la mano dentro del primer tramo
    const gi = Math.max(0, tr.findIndex((x) => x[3] === 'g')); const [c0, a0, b0] = tr[gi]; const antes = tr.slice(0, gi).reduce((s, [, a, b]) => s + (b - a), 0);
    const tp = antes + (await p.evaluate(([c, a, b, m]) => window.__pico(c, a, b, m), [c0, a0, b0, mano])) - a0;
    const up = Math.max(0.05, Math.min(0.95, tp / T)), uk = ki / (n - 1);
    us = us.map((u) => (u <= uk ? (u / uk) * up : up + ((u - uk) / (1 - uk)) * (1 - up)));
  }
  const lista = us.map((u) => en(u * T));
  // que arranque y termine cerca del reposo (el juego pasa de quieto a la acción y de vuelta)
  if (acc === 'atacar' || acc === 'lanzar') {
    const reposo = ZOMBIS.has(e.id) ? 'Zombie_Idle_Loop' : 'Idle_Loop';
    const mez = (i, w) => { const [c, t] = lista[i]; lista[i] = [[[c, t, 1 - w], [reposo, 0, w]], 0]; };
    mez(0, 0.75); if (n > 6) mez(1, 0.3); mez(n - 1, 0.6); if (n > 6) mez(n - 2, 0.25);
  }
  return lista;
}

// ------------------------------------------------------------------ hornear un cuerpo
async function hornear(p, e, durs) {
  const dir = path.join(SALIDA, e.id); fs.mkdirSync(dir, { recursive: true });
  const metaF = path.join(dir, 'meta.json');
  const meta = fs.existsSync(metaF) && !process.env.FORZAR ? JSON.parse(fs.readFileSync(metaF, 'utf8')) : { grupo: e.grupo, acc: {} };
  const cu = e.def.cuerpo || {};
  const r = await p.evaluate((d) => window.__armar(d), { cuerpo: cu, equipo: e.def.equipo || {}, liso: true, semilla: [...e.id].reduce((s, c) => s * 31 + c.charCodeAt(0), 7) & 0xffff });
  const alto = cu.alto ?? 1;
  for (const [acc, dirs] of Object.entries(e.def.claves)) {
    if (ACCS_SOLO && !ACCS_SOLO.includes(acc)) continue;
    if (meta.acc[acc] && !ACCS_SOLO) continue;
    const n = Object.values(dirs)[0];
    const lista = await cuadrosDe(p, e, acc, n, durs);
    const rumbos = Object.fromEntries(Object.keys(dirs).map((d) => [d, RUMBO[d] ?? +d.slice(1)]));
    let tam = Math.ceil(200 * Math.max(1, alto) * (ZOOM || 1) / 2) * 2, res;
    for (let intento = 0; intento < 3; intento++) {
      res = await p.evaluate((pd) => window.__cuadros(pd), { cuadros: lista, rumbos, tam, ss: 3, zoom: ZOOM, cabeza: e.heroe ? 1.25 : (cu.cabeza ?? 1) * 1.12, joroba: ZOMBIS.has(e.id) ? 0 : Math.max(0, (cu.joroba ?? 0) - 0.2), elevar: cu.flota ? 5 : 0 });
      if (!res.some((c) => c.toca)) break; tam = Math.ceil(tam * 1.4 / 2) * 2;
    }
    const fr = {};
    res.forEach((c) => { const k = (fr[c.dir] ??= []).length; const f = `${acc}_${c.dir}_${k}.png`; if (c.png) fs.writeFileSync(path.join(dir, f), Buffer.from(c.png.split(',')[1], 'base64')); fr[c.dir].push({ f: c.png ? f : null, w: c.w, h: c.h, ax: c.ax, ay: c.ay, hoja: c.hoja }); });
    meta.acc[acc] = fr; meta.clips = meta.clips || {}; meta.clips[acc] = lista.map(([c, t]) => (Array.isArray(c) ? c.map((x) => x[0] + '@' + x[1].toFixed(2) + '*' + x[2].toFixed(2)).join('+') : c + '@' + t.toFixed(3)));
    fs.writeFileSync(metaF, JSON.stringify(meta));
  }
  return r;
}

(async () => {
  const sel = process.argv[2] || 'todo';
  const cola = entradas(sel); const hilos = Math.max(1, +(process.env.HILOS || 3)); const t0 = Date.now();
  console.log('cuerpos', cola.length, 'fuera', Object.keys(FUERA).join(', '));
  await Promise.all(Array.from({ length: Math.min(hilos, cola.length) }, async () => {
    const { b, p } = await abrir('pintar_b.html'); await p.waitForFunction(() => window.__listo, null, { timeout: 180000 });
    await p.evaluate((m) => window.__preparar(m), MATS); const durs = await p.evaluate(() => window.__clips());
    for (let e; (e = cola.shift());) { const t1 = Date.now(); try { await hornear(p, e, durs); console.log('listo', e.id, ((Date.now() - t1) / 1000).toFixed(0) + ' s'); } catch (err) { console.log('FALLO', e.id, err.message); } }
    await b.close();
  }));
  console.log('todo en', ((Date.now() - t0) / 60000).toFixed(1), 'min');
})();
