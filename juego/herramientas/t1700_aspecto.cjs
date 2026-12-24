// El aspecto al crear el héroe (héroe propio, 30 nov 2026): la pestaña «Aspecto» de la pantalla de crear, con toques o clics
// de verdad en cada mando, el héroe vivo junto a la fogata (el grande de la vigilia) y, al crear, que el aspecto llegue al
// guardado, al mundo (firma con el aspecto, pintado en vivo), al muñeco del inventario y a la vigilia.
// Uso: CHROMIUM=... URL=http://127.0.0.1:5201/ node juego/herramientas/t1700_aspecto.cjs [pc|movil] [clase] [etiqueta]
// Capturas en /tmp/requiem-pruebas/heroe_propio/<etiqueta>_<vista>_*.png. En el teléfono falla si un mando mide menos de 44 pt.
const { chromium, devices } = require('playwright');
const fs = require('fs');
const VISTAS = { pc: { viewport: { width: 1280, height: 720 } }, pc1080: { viewport: { width: 1920, height: 1080 } }, movil: { ...devices['iPhone 13'], viewport: { width: 844, height: 390 } } };
const vista = process.argv[2] || 'pc', clase = process.argv[3] || 'templario', et = process.argv[4] || 'aspecto';
const URL = process.env.URL || 'http://127.0.0.1:5201/', OUT = '/tmp/requiem-pruebas/heroe_propio';
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const c = await b.newContext({ ...VISTAS[vista] }); const p = await c.newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript(() => { localStorage.setItem('marca.intro', '1'); });
  await p.goto(URL);
  for (let i = 0; i < 100; i++) { await p.waitForTimeout(500); if (await p.evaluate(() => window.__estado && window.__estado()) === 'menu') break; }
  await p.waitForTimeout(6000);
  const L = await p.evaluate(() => { const c = document.getElementById('juego'); const r = c.getBoundingClientRect(); const v = window.__vista ? window.__vista() : { W: c.width, H: c.height }; return { k: r.width / v.W, l: r.left, t: r.top, W: v.W, H: v.H }; });
  const tactil = vista !== 'pc' && vista !== 'pc1080';
  const tap = async (x, y) => { if (tactil) await p.touchscreen.tap(L.l + x * L.k, L.t + y * L.k); else await p.mouse.click(L.l + x * L.k, L.t + y * L.k); await p.waitForTimeout(120); };
  const mando = async (id) => { const m = await p.evaluate((id) => window.__aspectoMandos[id], id); if (!m) throw new Error('sin mando ' + id); await tap(m[0], m[1]); };
  const PIEL = ['cu_piel_palida', 'cu_piel_clara', 'cu_piel', 'cu_piel_morena', 'cu_piel_oscura'], PELO = ['cu_pelo_negro', 'cu_pelo_castano', 'cu_pelo_rojo', 'cu_pelo_rubio', 'cu_pelo_blanco'];
  // en PC una pastilla por color; en el táctil el selector ‹ › hasta llegar
  const elegir = async (campo, i) => { if (!tactil) return mando(campo + i); const meta = (campo === 'piel' ? PIEL : PELO)[i];
    for (let n = 0; n < 6; n++) { const v = await p.evaluate(([c, k]) => { const a = window.__aspectoCrear.get(c); return a && a[k]; }, [clase, campo]); if (v === meta) return; await mando(campo + '_mas'); } };
  const foto = (n) => p.screenshot({ path: `${OUT}/${et}_${vista}_${n}.png` });
  const f = await p.evaluate(() => window.__menuFilas); await tap(f.jugar[0], f.jugar[1]); await p.waitForTimeout(1200);
  if (await p.evaluate(() => window.__estado()) !== 'crear') throw new Error('no llegó a crear: ' + await p.evaluate(() => window.__estado()));
  // la clase pedida
  const CL = ['berserker', 'templario', 'arcanista', 'cazadora', 'nigromante', 'monje', 'druida', 'alquimista'];
  for (let i = 0; i < CL.indexOf(clase); i++) { await p.keyboard.press('ArrowRight'); await p.waitForTimeout(80); }
  await p.waitForTimeout(1500); await foto('1_clase');
  await mando('pest_aspecto'); await p.waitForTimeout(500);
  // el héroe por omisión de la clase, vivo (el grande de la vigilia): esperar su boceto
  const espera = async (ms) => { const t0 = Date.now(); for (;;) { await p.waitForTimeout(400); const v = await p.evaluate(() => ({ m: window.__aspectoCrear.vista.mostrado, q: window.__aspectoCrear.vista.pedido })); if (v.m === v.q || Date.now() - t0 > ms) return Date.now() - t0; } };
  console.log('boceto de la clase en', await espera(60000), 'ms');
  await p.waitForTimeout(2500); await foto('2_aspecto_clase');
  // cambios: ella, piel oscura, pelo rojizo, trenzas
  const t0 = Date.now();
  await mando('cuerpo_m'); await elegir('piel', 4); await elegir('pelo', 2);
  for (let i = 0; i < 5; i++) await mando('peinado_mas');
  const ms1 = await espera(90000); console.log('primer aspecto propio visto en', ms1, 'ms (desde el último toque)', Date.now() - t0);
  await p.waitForTimeout(4000); await foto('3_ella');
  // él con barba trenzada, piel pálida, pelo ceniza, rapado
  await mando('cuerpo_h'); await elegir('piel', 0); await elegir('pelo', 4); await mando('peinado_menos'); await mando('peinado_menos'); await mando('peinado_menos'); await mando('peinado_menos');
  await mando('barba_mas'); await mando('barba_mas'); await mando('barba_mas'); await mando('barba_mas');
  console.log('segundo aspecto en', await espera(90000), 'ms'); await p.waitForTimeout(4000); await foto('4_el');
  const asp = await p.evaluate((c) => window.__aspectoCrear.get(c), clase); console.log('aspecto elegido', JSON.stringify(asp));
  // en el teléfono: cada mando mide 44 pt o más
  const toques = await p.evaluate(() => window.__toquesMenu || {});
  const chicos = Object.entries(toques).filter(([k, v]) => /^(pest_|cuerpo_|piel_|pelo_|peinado_|barba_|aspecto_)/.test(k) && (v[0] < 44 || v[1] < 44));
  if (tactil) console.log('mandos chicos (menos de 44 pt):', chicos.length ? JSON.stringify(chicos) : 'ninguno');
  // crear: nombre y Enter
  await p.fill('#nombre', 'Ceniza' + vista); await p.focus('#nombre'); await p.keyboard.press('Enter');
  for (let i = 0; i < 80; i++) { await p.waitForTimeout(500); if (await p.evaluate(() => window.__estado()) === 'juego') break; }
  const g = await p.evaluate(() => { const hs = JSON.parse(localStorage.getItem('marca.heroes') || '[]'); const d = hs[0]; const j = window.__juego && window.__juego(); return { aspecto: d && d.aspecto, firma: j && j.firma, cuerpo: window.__T.H.cuerpoDe(d) }; });
  console.log('guardado', JSON.stringify(g.aspecto), 'firma', String(g.firma).slice(-60), 'cuerpo', JSON.stringify({ genero: g.cuerpo.genero, piel: g.cuerpo.piel, pelo: g.cuerpo.pelo, peinado: g.cuerpo.peinado, barba: g.cuerpo.barba }));
  // el mundo: esperar a que el pintor lo tenga en 'quieto'
  const t1 = Date.now();
  for (let i = 0; i < 240; i++) { await p.waitForTimeout(1000); const ok = await p.evaluate(() => { const j = window.__juego(); return !!(window.__T.P.cuadrosDeFirma(j.firma, 'quieto', 's') || []).length; }); if (ok) break; }
  console.log('pintado en el mundo (quieto) en', Date.now() - t1, 'ms');
  await p.waitForTimeout(1500); await foto('5_mundo');
  await p.keyboard.press('i'); await p.waitForTimeout(12000); await foto('6_muneco');
  console.log('errores', errs.slice(0, 4));
  if (tactil && chicos.length) process.exitCode = 1;
  if (!g.aspecto) process.exitCode = 1;
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
