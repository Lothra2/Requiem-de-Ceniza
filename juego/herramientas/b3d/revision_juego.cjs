// revision_juego.cjs <etiqueta> [clase] [pc|pc1080] [zonas]: el héroe del modo B (?modo=b) en el juego a escala real, para la revisión (R3).
// Por zona (a2_dunas claro, a1_cripta oscuro, a1_paramo) y vista: recortes alrededor del héroe en quieto en los 8 rumbos y caminar, correr,
// atacar y morir en dos rumbos (con __poseHeroe), y una pelea con 8 zombis encima. Espera a que el 3D vivo tenga al héroe ('propio').
// Uso: CHROMIUM=... URL=http://127.0.0.1:5187/ node revision_juego.cjs <et> berserker pc a2_dunas,a1_cripta,a1_paramo
// Salida: /tmp/requiem-pruebas/b3d/<clase>/juego/<et>/<vista>/<zona>/<nombre>.png (200 x 250 puntos de pantalla, por la escala de la vista; `__aPant` ya da puntos de la página)
const fs = require('fs'), path = require('path');
// la capa del B (mov/) sale de public_prueba, como en juego_b.cjs
{ const { chromium } = require('playwright'), MOV = path.join(__dirname, '../../public_prueba/mov'), orig = chromium.launch.bind(chromium);
  chromium.launch = async (o) => { const b = await orig(o); const nc = b.newContext.bind(b); b.newContext = async (x) => { const c = await nc(x); await c.route('**/mov/**', (r) => { const u = new URL(r.request().url()).pathname; const f = path.join(MOV, u.slice(u.indexOf('/mov/') + 5)); if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': f.endsWith('.json') ? 'application/json' : f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : 'image/webp' } }); }); return c; }; return b; }; }
const { entrar } = require('../comun_pruebas.cjs');
(async () => {
  const [et, clase = 'berserker', vista = 'pc', zs] = process.argv.slice(2), zonas = (zs || 'a2_dunas,a1_cripta,a1_paramo').split(',');
  const URLB = (process.env.URL || 'http://127.0.0.1:5187/').replace(/\?.*$/, '') + '?modo=b';
  const { b, p, errs } = await entrar(vista, clase, 30, URLB);
  const modo = await p.evaluate(() => window.__modoAnim); if (modo !== 'b') { console.log('NO ES MODO B', modo); process.exit(1); }
  const DIRS = ['s', 'so', 'o', 'no', 'n', 'ne', 'e', 'se'];
  for (const zona of zonas) {
    const D = `/tmp/requiem-pruebas/b3d/${clase}/juego/${et}/${vista}/${zona}`; fs.rmSync(D, { recursive: true, force: true }); fs.mkdirSync(D, { recursive: true });
    await p.evaluate((z) => window.__ir(z), zona); await p.waitForTimeout(5000);
    await p.evaluate(() => { const j = window.__juego(), h = j.heroe; h.vida = h.vidaMax = 1e9; h.d.agresivo = false; window.__sinLluvia = true; window.__sinAmbientePfx = true; (h.d.thor ??= {}).descanso = 1e9; j.monstruos = []; window.__camaraLenta = 0.00001; window.__poseHeroe = null; });
    // un claro: el héroe donde haya 9 x 9 libres
    await p.evaluate(() => { const j = window.__juego(), h = j.heroe, z = j.zona; const libre = (x, y) => x >= 0 && y >= 0 && x < z.W && y < z.H && !z.bloq[y * z.W + x];
      let mejor = null; for (let r = 0; r < 70 && !mejor; r++) for (let dy = -r; dy <= r && !mejor; dy++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const x = Math.floor(h.x) + dx, y = Math.floor(h.y) + dy; let ok = true; for (let a = -4; a <= 4 && ok; a++) for (let c = -4; c <= 4; c++) if (!libre(x + a, y + c)) { ok = false; break; } if (ok) { mejor = [x, y]; break; } }
      if (mejor) { h.x = mejor[0] + 0.5; h.y = mejor[1] + 0.5; } for (let by = 0; by < z.th; by++) for (let bx = 0; bx < z.tw; bx++) if (Math.hypot(bx * 5 - h.x, by * 5 - h.y) < 40) z.explorado[by * z.tw + bx] = 1; });
    let ok = false; for (let i = 0; i < 12; i++) { await p.evaluate(() => { window.__poseHeroe = { acc: 'quieto', dir: 's', t: 0, dur: 1, golpeEn: 0.5, recorrido: 0, camino: null }; }); await p.waitForTimeout(700); if (await p.evaluate(() => globalThis.__fuenteVeraz?.ult) === 'propio') { ok = true; break; } }
    console.log(zona, vista, 'pintor listo:', ok);
    const L = await p.evaluate(() => { const c = document.getElementById('juego'), r = c.getBoundingClientRect(); return { k: r.width / c.width, l: r.left, t: r.top, esc: r.width / 1280 }; }); // (la escala del recorte sigue al ancho de la pantalla: a 1080 el héroe mide 1,5 veces)
    const recorte = async (ruta, w = 200, hh = 250) => { w *= L.esc; hh *= L.esc; const [x, y] = await p.evaluate(() => { const h = window.__juego().heroe; return window.__aPant(h.x, h.y); });
      await p.screenshot({ path: ruta, clip: { x: Math.max(0, x - w / 2), y: Math.max(0, y - hh * 0.88), width: w, height: hh } }); };
    const pose = async (acc, dir, u) => { await p.evaluate(([acc, dir, u]) => { const dur = acc === 'morir' ? 1.4 : acc === 'herido' ? 0.3 : 0.55; window.__poseHeroe = { acc, dir, rumbo: undefined, t: acc === 'quieto' ? u * 1.4 : u * dur, dur, golpeEn: dur * 0.5, recorrido: u * (acc === 'correr' ? 2.6 : 1.8), camino: null }; }, [acc, dir, u]);
      await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); };
    for (const d of DIRS) { await pose('quieto', d, 0.1); await recorte(`${D}/quieto_${d}.png`); }
    for (const acc of ['caminar', 'correr', 'atacar', 'lanzar', 'morir']) for (const d of ['s', 'e']) for (let i = 0; i < 6; i++) { await pose(acc, d, i / 6); await recorte(`${D}/${acc}_${d}_${i}.png`); }
    // la pelea: 8 zombis encima
    await p.evaluate(() => { window.__poseHeroe = null; }); 
    await p.evaluate(async () => { const j = window.__juego(), h = j.heroe, M = window.__mundo; const D = await import('/src/datos/monstruos.ts');
      for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283 + 0.3, r = 0.95 + (i % 3) * 0.35; const m = M.crearMonstruo(D.MONSTRUOS.zombi, 30, h.x + Math.cos(a) * r, h.y + Math.sin(a) * r, 0, 0); m.vida = m.vidaMax = 1e7; m.estado = 'persiguiendo'; j.monstruos.push(m); } h.tCombate = j.t; });
    await p.waitForTimeout(2500); await p.evaluate(() => { const j = window.__juego(); j.heroe.tCombate = j.t; }); await p.waitForTimeout(300);
    await recorte(`${D}/pelea.png`, 340, 300);
    await p.screenshot({ path: `${D}/pantalla.png` });
  }
  console.log('errores', errs.filter((e) => !/favicon/.test(e)).slice(0, 5)); await b.close();
})();
