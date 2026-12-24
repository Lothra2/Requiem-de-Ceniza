// Fotos de las reglas de Diablo 2 en un claro abierto del Páramo (Pesadilla), para las láminas: la inmunidad (el «Inmune»,
// la gema en la barra y la ficha), el quiebre, el sello de la maldición, la maldición puesta (cabeza y orbe), el Ceniciento
// peleando, el cuerpo del héroe y su calavera en el mapa, el aguante en la placa, la llave «Una sola vida» al crear.
// Salen en /tmp/requiem-pruebas/reglas/fotos. Uso: CHROMIUM=... URL=... node t1601_reglas_fotos.cjs
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
const DIR = '/tmp/requiem-pruebas/reglas/fotos'; fs.mkdirSync(DIR, { recursive: true });
(async () => {
  const { b, p, errs } = await entrar(process.env.VISTA || 'pc', 'berserker', 40, process.env.URL, 'd.dificultad = 1; d.oro = 200000;');
  const zona = async (id) => { await p.evaluate((id) => window.__ir(id, 'centro'), id); await p.waitForFunction((id) => window.__juego()?.zona?.id === id, id, { timeout: 60000 }); await p.waitForTimeout(1500); };
  await p.evaluate(() => { window.__sinLluvia = true; window.__barrasVida && (window.__barrasVida.modo = 0); });
  await zona('a1_paramo');
  // un claro: la celda con más libre alrededor cerca del centro del mapa
  const claro = async () => p.evaluate(async () => { const Z = await import('/src/mundo/zona.ts'); const j = window.__juego(), z = j.zona; let best = null, bv = -1;
    for (let y = 10; y < z.H - 10; y += 3) for (let x = 10; x < z.W - 10; x += 3) { let n = 0; for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) if (Z.pasable(z, x + dx + 0.5, y + dy + 0.5)) n++; const v = n * 100 - Math.hypot(x - z.W / 2, y - z.H / 2); if (v > bv) { bv = v; best = [x + 0.5, y + 0.5]; } }
    const h = j.heroe; h.x = best[0]; h.y = best[1]; h.camino = null; (h.d.thor ??= {}).descanso = 900; j.monstruos = []; h.vidaMax = h.vida = 99999; j.zona.oscuridad = 0.2; return best; });
  const [hx, hy] = await claro(); await p.waitForTimeout(1200);
  const foto = async (nom, cx, cy, w = 460, hh = 320) => { const c = await p.evaluate(([x, y]) => window.__aPant(x, y), [cx, cy]); await p.screenshot({ path: `${DIR}/${nom}.png`, clip: { x: Math.max(0, c[0] - w / 2), y: Math.max(0, c[1] - hh * 0.62), width: w, height: hh } }); };
  const poner = (id, dx, dy, extra) => p.evaluate(async ([id, dx, dy, extra]) => { const { MONSTRUOS } = await import('/src/datos/monstruos.ts'); const j = window.__juego(), h = j.heroe; const m = window.__mundo.crearMonstruo(MONSTRUOS[id], 60, h.x + dx, h.y + dy, 0, 1); m.estado = 'dormido'; m.dir = 'no'; if (extra) new Function('m', 'j', extra)(m, j); j.monstruos.push(m); return m.id; }, [id, dx, dy, extra || '']);
  // ---- inmunidad
  const mid = await poner('esqueleto', 2, 1, "m.res.fuego = 112; m.inmunes = ['fuego']; m.calidad = 1; m.mods = ['fuerte']; m.nombre = ['Esqueleto campeón', 'Champion skeleton']; m.tinte = '#c08040'; m.estado = 'perseguir'; m.objetivo = null; m.cd = 99;");
  const pegar = (el) => p.evaluate(([mid, el]) => { const j = window.__juego(), m = j.monstruos.find((q) => q.id === mid); m.tInmune = undefined; window.__mundo.danar(j, m, { min: 40, max: 40, elem: el, deHeroe: true, fuente: j.heroe, sinFallo: true }); }, [mid, el]);
  await pegar('fisico'); await p.waitForTimeout(300); await pegar('fuego'); await p.waitForTimeout(250);
  await foto('1_inmune', hx + 1, hy + 0.5);
  { const c = await p.evaluate((mid) => { const m = window.__juego().monstruos.find((q) => q.id === mid); return window.__aPant(m.x, m.y - 0.5); }, mid); await p.mouse.move(c[0], c[1] - 20); await p.waitForTimeout(500); await p.screenshot({ path: `${DIR}/2_ficha.png`, clip: { x: 390, y: 0, width: 500, height: 80 } }); }
  await p.evaluate((mid) => { const m = window.__juego().monstruos.find((q) => q.id === mid); m.maldicion = { amplificar: 0, debilitar: 0, lento: 0, t: 8, res: -60 }; }, mid);
  await p.waitForTimeout(160); await foto('3_quiebre', hx + 1, hy + 0.5);
  await p.waitForTimeout(500); await pegar('fuego'); await p.waitForTimeout(200); await p.mouse.move(10, 10); await p.mouse.move((await p.evaluate((mid) => { const m = window.__juego().monstruos.find((q) => q.id === mid); return window.__aPant(m.x, m.y - 0.5); }, mid))[0], (await p.evaluate((mid) => { const m = window.__juego().monstruos.find((q) => q.id === mid); return window.__aPant(m.x, m.y - 0.5); }, mid))[1] - 20);
  await p.waitForTimeout(400); await p.screenshot({ path: `${DIR}/4_ficha_rota.png`, clip: { x: 390, y: 0, width: 500, height: 80 } });
  await p.evaluate(() => { window.__juego().monstruos = []; }); await p.mouse.move(5, 5);
  // ---- maldición
  await poner('cultista', 4.5, 1, "m.estado = 'perseguir'; m.objetivo = j.heroe; m.maldice = { cd: 0, pref: 'plomo' }; m.cd = 99;");
  await p.waitForFunction(() => window.__reglas.lanzamientos(window.__juego()).some((l) => !l.fin), null, { timeout: 8000 });
  await p.waitForTimeout(350); await foto('5_sello', hx + 1.5, hy + 0.5, 560, 360);
  await p.waitForFunction(() => window.__reglas.malActiva(window.__juego()), null, { timeout: 8000 });
  await p.waitForTimeout(500); await foto('6_maldito', hx, hy, 300, 240);
  await p.screenshot({ path: `${DIR}/7_orbe.png`, clip: { x: 0, y: 520, width: 300, height: 200 } });
  await p.evaluate(() => { const j = window.__juego(); j.monstruos = []; for (const k of Object.keys(j.heroe.buffs)) if (k.startsWith('mal_')) delete j.heroe.buffs[k]; window.__mundo.recalc(j); });
  // ---- aguante: corre en pelea y se ve la placa
  await p.evaluate(() => { const j = window.__juego(), h = j.heroe; h.correr = true; h.aguante = 40; h.tCombate = j.t; window.__mundo.caminarA(j, h.x + 4, h.y + 4); });
  await p.waitForTimeout(700); await p.screenshot({ path: `${DIR}/8_aguante.png`, clip: { x: 990, y: 655, width: 90, height: 60 } });
  await p.evaluate(() => { const h = window.__juego().heroe; h.aguante = 0.1; h.agotado = true; });
  await p.waitForTimeout(250); await p.screenshot({ path: `${DIR}/9_aguante_agotado.png`, clip: { x: 990, y: 655, width: 90, height: 60 } });
  await p.evaluate(() => window.__aguanteSube(999));
  // ---- el Ceniciento peleando
  await p.evaluate(() => { const j = window.__juego(), h = j.heroe; h.x = window.__claro[0]; }).catch(() => 0);
  await p.evaluate(() => window.__reglas.contratar(window.__juego(), 'lancero', true)); await p.waitForTimeout(1500);
  const [hx2, hy2] = await p.evaluate(() => { const h = window.__juego().heroe; return [h.x, h.y]; });
  for (const [dx, dy] of [[3.5, 1.5], [4, -0.5], [3, 3]]) await poner('esqueleto', dx, dy, "m.estado = 'perseguir'; m.objetivo = j.heroe;");
  await p.waitForTimeout(2600); { const q = await p.evaluate(() => { const m = window.__reglas.mercDe(window.__juego()); return [m.x, m.y]; }); await foto('10_ceniciento', q[0] + 1, q[1] + 0.5, 560, 360); }
  await p.evaluate(() => { const j = window.__juego(); j.monstruos = j.monstruos.filter((m) => m.dueno); });
  // ---- el cuerpo: muere, despierta en el pueblo y vuelve
  await p.evaluate(async () => { const j = window.__juego(), h = j.heroe; h.vidaMax = 400; h.vida = 5; const { MONSTRUOS } = await import('/src/datos/monstruos.ts'); const m = window.__mundo.crearMonstruo(MONSTRUOS.esqueleto, 30, h.x + 1, h.y, 0, 1); j.monstruos.push(m); window.__mundo.danar(j, h, { min: 1e6, max: 1e6, elem: 'fisico', deHeroe: false, fuente: m, sinFallo: true }); });
  await p.waitForTimeout(2400); await p.keyboard.press('Escape');
  await p.waitForFunction(() => window.__juego()?.zona?.tipo === 'pueblo', null, { timeout: 30000 }); await p.waitForTimeout(1500);
  await zona('a1_paramo');
  const cad = await p.evaluate(() => { const j = window.__juego(), c = j.heroe.d.cadaveres[0], h = j.heroe; h.x = c.x - 1.6; h.y = c.y - 1.2; j.monstruos = j.monstruos.filter((m) => m.dueno); j.zona.oscuridad = 0.2; return [c.x, c.y]; });
  await p.waitForTimeout(1500);
  await p.mouse.move(5, 5); await p.waitForTimeout(300); await foto('11_cuerpo', cad[0], cad[1], 420, 300);
  { const c = await p.evaluate(([x, y]) => window.__aPant(x, y - 0.3), cad); await p.mouse.move(c[0], c[1]); }
  await p.waitForTimeout(300); await foto('11b_cuerpo_encima', cad[0], cad[1], 420, 300);
  await p.keyboard.press('Tab'); await p.waitForTimeout(600); await p.screenshot({ path: `${DIR}/12_mapa.png` }); await p.keyboard.press('Tab');
  // ---- inventario con las pestañas y el Ceniciento
  await p.keyboard.press('i'); await p.waitForTimeout(1500); await p.screenshot({ path: `${DIR}/13_inventario.png` }); await p.keyboard.press('i');
  // ---- crear héroe con la llave de una sola vida
  await p.evaluate(() => window.__juego().eventos.push({ tipo: 'salir' })); await p.waitForFunction(() => window.__estado() === 'seleccion', null, { timeout: 20000 }); await p.waitForTimeout(1500);
  { const c = await p.evaluate(() => window.__pantalla?.crear); if (c) await p.mouse.click(c[0], c[1]); }
  await p.waitForTimeout(2500);
  const L = await p.evaluate(() => window.__vista ? window.__vista() : null);
  // la llave: junto a Crear (cx + 168, H - 60)
  const llave = await p.evaluate(() => { const v = window.__vista(); return [v.W * 0.44 + 168 + 20, v.H - 60 + 14]; });
  await p.mouse.click(llave[0], llave[1]); await p.waitForTimeout(400); await p.mouse.move(llave[0], llave[1]);
  await p.waitForTimeout(300); await p.screenshot({ path: `${DIR}/14_crear.png` });
  console.log('listo', JSON.stringify(L), errs.slice(0, 4));
  await b.close();
})();
