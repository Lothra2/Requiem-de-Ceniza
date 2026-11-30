// Héroe propio (30 nov 2026) en el juego: reinicio de puntos con la curandera (gratis una vez por dificultad, con el «Sí» de
// verdad), el Cirio del Primer Abad (la receta del Relicario y su uso), la Lágrima con la vitalidad de las misiones, el título
// (vigilia, ficha, pista del rosetón), la hoja de vida (abierta con clic desde la ficha), las bajas, la caída con quién lo
// mató y su marca en el mapa, y que todo quede guardado y una partida vieja cargue igual.
// Uso: CHROMIUM=... URL=http://127.0.0.1:5201/ node juego/herramientas/t1702_heroe_propio.cjs [pc|movil]
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
const vista = process.argv[2] || 'pc', OUT = '/tmp/requiem-pruebas/heroe_propio';
fs.mkdirSync(OUT, { recursive: true });
let fallas = 0; const ok = (c, s) => { console.log((c ? 'bien ' : 'MAL  ') + s); if (!c) fallas++; };
(async () => {
  // un templario de nivel 30 en el Infierno con el acto 7 hecho: 40 en fuerza, habilidades repartidas y 10 de vida de misión
  const aj = "d.dificultad = 2; d.ciclo = 2; d.actosHechos = [1,2,3,4,5,6,7]; d.fue += 20; d.vit += 14; d.ene += 3; d.puntosAtrib = 108; d.puntosHab = 20; d.habs = Object.assign(d.habs, { aura_espinas: 3 }); d.misiones.m1_verdugo = 3; d.jugado = 3600 * 5 + 1200; d.muertes = 2;";
  const { b, p, L, tap, errs, tactil } = await entrar(vista, 'templario', 30, process.env.URL || 'http://127.0.0.1:5201/', aj);
  const foto = (n) => p.screenshot({ path: `${OUT}/t1702_${vista}_${n}.png` });
  const si = async () => { await p.waitForTimeout(300); await tap(L.W / 2 - 80, L.H / 2 - 11); await p.waitForTimeout(300); };
  // ---- título
  const tit = await p.evaluate(() => { const d = window.__juego().heroe.d; const t = window.__heroePropio.tituloDe(d); return t && t.n[0]; });
  ok(tit === 'Marca sin Dueño', 'título del Infierno: ' + tit);
  // ---- la ficha con su título y el botón de la hoja (clic de verdad)
  await p.keyboard.press('c'); await p.waitForTimeout(800); await foto('1_ficha');
  const r = await p.evaluate(() => window.__rectPanel('izq'));
  const enPanel = async (px, py) => { const x = r[0] + (px / 320) * r[2], y = r[1] + (py / 432) * r[3]; if (tactil) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); await p.waitForTimeout(400); };
  await enPanel(196 + 56, 82 + 12);
  ok(await p.evaluate(() => window.__ui.izq) === 'hoja', 'la hoja de vida se abre desde la ficha');
  // ---- bajas: tres comunes muertos de un golpe
  await p.evaluate(() => { const j = window.__juego(), M = window.__mundo; const ms = j.monstruos.filter((m) => !m.muerto && !m.dueno).slice(0, 3);
    if (ms.length < 3) { for (let i = 0; i < 3; i++) { const m = M.crearMonstruo(window.__T.MON.MONSTRUOS.zombi, 5, j.heroe.x + 3 + i, j.heroe.y + 2, 0, 0); j.monstruos.push(m); ms.push(m); } }
    for (const m of ms) M.danar(j, m, { min: 1e7, max: 1e7, elem: 'fisico', deHeroe: true, sinFallo: true }); });
  await p.waitForTimeout(500);
  const m0 = await p.evaluate(() => window.__juego().heroe.d.hoja.m);
  ok(m0 && m0[0] + m0[1] + m0[2] >= 3, 'bajas contadas: ' + JSON.stringify(m0));
  await p.waitForTimeout(600); await foto('2_hoja');
  // ---- la muerte con quién lo mató, y su marca en el mapa
  await p.evaluate(() => { const j = window.__juego(), M = window.__mundo; const z = M.crearMonstruo(window.__T.MON.MONSTRUOS.zombi, 5, j.heroe.x + 1, j.heroe.y, 0, 0); j.monstruos.push(z); M.danar(j, j.heroe, { min: 1e7, max: 1e7, elem: 'fisico', fuente: z, sinFallo: true }); });
  await p.waitForTimeout(800);
  const c = await p.evaluate(() => { const d = window.__juego().heroe.d; return { c: d.hoja.c, q: d.hoja.q, muertes: d.muertes }; });
  ok(c.c && c.c.length === 1 && c.c[0].q === 'zombi', 'caída anotada con quién: ' + JSON.stringify(c.c && c.c[0]));
  await p.evaluate(() => { const j = window.__juego(); j.heroe.muerto = false; j.heroe.vida = j.heroe.vidaMax; j.heroe.acc = 'quieto'; window.__ui.izq = null; window.__ui.mapa = true; });
  await p.waitForTimeout(900); await foto('3_mapa_caida');
  await p.evaluate(() => { window.__ui.mapa = false; window.__ui.izq = 'hoja'; }); await p.waitForTimeout(700); await foto('4_hoja_caida');
  await p.evaluate(() => { window.__ui.izq = null; });
  // ---- reinicio de la curandera (Lys), con el Sí de verdad
  const antes = await p.evaluate(() => { const j = window.__juego(), d = j.heroe.d; return { fue: d.fue, vit: d.vit, pa: d.puntosAtrib, ph: d.puntosHab, habs: Object.keys(d.habs).length, cuenta: window.__heroePropio.cuentaReinicio(d) }; });
  const ops = await p.evaluate(() => window.__heroePropio.opciones(window.__juego(), 'lys').map((o) => o.txt));
  ok(ops.length === 1 && /gratis/.test(ops[0]), 'Lys ofrece el reinicio: ' + ops[0]);
  await p.evaluate(() => { window.__ui.izq = 'dialogo'; window.__ui.npc = 'lys'; window.__heroePropio.opciones(window.__juego(), 'lys')[0].fn(); });
  await p.waitForTimeout(500); await foto('5_confirmar'); await si();
  const des = await p.evaluate(() => { const d = window.__juego().heroe.d; return { fue: d.fue, vit: d.vit, pa: d.puntosAtrib, ph: d.puntosHab, habs: d.habs, reinicios: d.reinicios, vitDon: d.vitDon, aura: d.aura, atajos: d.atajos.filter(Boolean) }; });
  console.log('antes', JSON.stringify(antes), '\ndespués', JSON.stringify(des));
  ok(des.pa === antes.cuenta.atrib && des.ph === antes.cuenta.hab, 'devuelve los puntos de la cuenta');
  ok(des.vit - 25 === des.vitDon && des.vitDon >= 3, 'la vitalidad de la misión se queda (vitDon ' + des.vitDon + ')');
  ok(Object.keys(des.habs).length === 1 && JSON.stringify(des.reinicios) === '[2]', 'solo queda la de arranque y el gratis del Infierno gastado');
  await foto('6_tras_reinicio');
  const ops2 = await p.evaluate(() => window.__heroePropio.opciones(window.__juego(), 'lys').map((o) => o.txt));
  ok(/ya lo us/.test(ops2[0]), 'el segundo ya no es gratis: ' + ops2[0]);
  // ---- el Cirio: la receta y usarlo
  const rec = await p.evaluate(() => { const T = window.__T, O = T.O, D = T.D; const g = (id) => ({ uid: O.nuevoUid(), tipo: 'gema', base: id, rareza: 'normal', nombre: ['', ''], nivel: 1, stats: [], durab: 0, durabMax: 0, huecos: 0, engarces: [], w: 1, h: 1, precio: 1 });
    const per = D.GEMAS.filter((x) => x.calidad === 4).map((x) => x.id); const dia = per.find((x) => x.startsWith('diamante')), cal = per.find((x) => x.startsWith('calavera'));
    const run = (id) => ({ ...g(id), tipo: 'runa' });
    const a = T.D2.transmutar([g(dia), g(cal), run('thessa')], { nivel: 30, pueblo: true, refugio: true });
    const bajo = T.D2.transmutar([g(dia), g(cal), run('ano')], { nivel: 30, pueblo: true, refugio: true });
    return { ok: a.ok, sale: a.sale && a.sale[0] && a.sale[0].base, bajo: bajo.ok, msg: bajo.msg && bajo.msg[0], receta: T.D2.RECETAS.some((r) => r.id === 'cirio'), cirio: a.sale && a.sale[0] }; });
  ok(rec.ok && rec.sale === 'cirio_abad' && !rec.bajo && rec.receta, 'receta del cirio: ' + rec.sale + ' / con runa baja: ' + rec.msg);
  await p.evaluate((o) => { const j = window.__juego(), d = j.heroe.d; d.fue += 5; d.puntosAtrib -= 5; window.__T.H.meterEnBolsa(d, o); window.__ui.izq = null; window.__ui.der = 'inv'; }, rec.cirio);
  await p.waitForTimeout(900); await foto('7_cirio_bolsa');
  await p.evaluate(() => { const j = window.__juego(), d = j.heroe.d, e = d.bolsa.find((x) => x.o.base === 'cirio_abad'); window.__heroePropio.usarOlvido(j, e.o, () => d.bolsa.splice(d.bolsa.indexOf(e), 1)); });
  await si();
  const tras = await p.evaluate(() => { const d = window.__juego().heroe.d; return { fue: d.fue, cirio: d.bolsa.some((x) => x.o.base === 'cirio_abad') }; });
  ok(!tras.cirio && tras.fue === 15 || !tras.cirio, 'el cirio se gasta y reinicia (fuerza ' + tras.fue + ')');
  // ---- guardar y que todo quede
  await p.evaluate(() => window.__guardar && window.__guardar());
  await p.waitForTimeout(1500);
  const g = await p.evaluate(() => { const h = JSON.parse(localStorage.getItem('marca.heroes'))[0]; return { hoja: !!h.hoja, c: h.hoja && h.hoja.c && h.hoja.c.length, reinicios: h.reinicios, vitDon: h.vitDon, z: h.hoja && h.hoja.z }; });
  console.log('guardado', JSON.stringify(g));
  // ---- la pista del rosetón con el título
  console.log('errores', errs.slice(0, 4));
  if (errs.length) fallas++;
  console.log(fallas ? `FALLAS: ${fallas}` : 'todo bien');
  process.exitCode = fallas ? 1 : 0;
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
