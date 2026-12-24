// monstruos1_juego.cjs <etiqueta> [zonas]: los seis monstruos del acto 1 rehechos (fase 2, tanda 1) en el juego del modo B a 720.
// Por zona (a2_dunas claro, a1_cripta oscuro): cada uno solo, quieto en 4 rumbos (fila), y el montón de 8 (el héroe con los seis y un zombi
// más encima, peleando). Los monstruos quedan quietos con la cámara lenta; el montón corre un poco para que se apiñen.
// Uso: CHROMIUM=/opt/pw-browsers/chromium URL=http://127.0.0.1:5244/ node monstruos1_juego.cjs ahora a2_dunas,a1_cripta
// Salida: /tmp/requiem-pruebas/b3d/monstruos1/juego/<etiqueta>/<zona>/{fila_<rumbo>,monton,monton_cerca}.png
const fs = require('fs'), path = require('path');
{ const { chromium } = require('playwright'), MOV = process.env.MOV_DIR || path.join(__dirname, '../../public_prueba/mov'), orig = chromium.launch.bind(chromium);
  chromium.launch = async (o) => { const b = await orig(o); const nc = b.newContext.bind(b); b.newContext = async (x) => { const c = await nc(x); await c.route('**/mov/**', (r) => { const u = new URL(r.request().url()).pathname; const f = path.join(MOV, u.slice(u.indexOf('/mov/') + 5)); if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': f.endsWith('.json') ? 'application/json' : f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : 'image/webp' } }); }); return c; }; return b; }; }
const { entrar } = require('../comun_pruebas.cjs');
const IDS = process.env.IDS ? process.env.IDS.split(',') : ['zombi', 'bandido', 'murcielago_gigante', 'guardia_corrupto', 'penitente', 'desollado']; // (tanda 2: IDS=sin_rostro,... y TANDA=monstruos2)
(async () => {
  const [et, zs] = process.argv.slice(2), zonas = (zs || 'a2_dunas,a1_cripta').split(',');
  const URLB = (process.env.URL || 'http://127.0.0.1:5244/').replace(/\?.*$/, '') + '?modo=b';
  const { b, p, errs } = await entrar('pc', process.env.CLASE || 'berserker', 30, URLB);
  if ((await p.evaluate(() => window.__modoAnim)) !== 'b') { console.log('NO ES MODO B'); process.exit(1); }
  for (const zona of zonas) {
    const D = `/tmp/requiem-pruebas/b3d/${process.env.TANDA || 'monstruos1'}/juego/${et}/${zona}`; fs.rmSync(D, { recursive: true, force: true }); fs.mkdirSync(D, { recursive: true });
    console.log(zona, 'ir'); await p.evaluate((z) => window.__ir(z), zona); await p.waitForTimeout(5000); console.log(zona, 'dentro');
    await p.evaluate((z) => { const j = window.__juego(), h = j.heroe; h.vida = h.vidaMax = 1e9; h.d.agresivo = false; window.__sinLluvia = true; window.__sinAmbientePfx = true; (h.d.thor ??= {}).descanso = 1e9; j.monstruos = [];
      if (z === 'a1_cripta') j.zona.oscuridad = Math.min(j.zona.oscuridad ?? 0.5, 0.5);
      const zz = j.zona, libre = (x, y) => x >= 0 && y >= 0 && x < zz.W && y < zz.H && !zz.bloq[y * zz.W + x]; let mejor = null;
      for (let r = 0; r < 90 && !mejor; r++) for (let dy = -r; dy <= r && !mejor; dy++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const x = Math.floor(h.x) + dx, y = Math.floor(h.y) + dy; let ok = true; for (let a = -6; a <= 6 && ok; a++) for (let c = -6; c <= 6; c++) if (!libre(x + a, y + c)) { ok = false; break; } if (ok) { mejor = [x, y]; break; } }
      if (mejor) { h.x = mejor[0] + 0.5; h.y = mejor[1] + 0.5; } zz.objetos = zz.objetos.filter((o) => Math.hypot(o.cx + 0.5 - h.x - 6, o.cy + 0.5 - h.y + 5) > 14 || o.tag); for (let by = 0; by < zz.th; by++) for (let bx = 0; bx < zz.tw; bx++) if (Math.hypot(bx * 5 - h.x, by * 5 - h.y) < 40) zz.explorado[by * zz.tw + bx] = 1; }, zona);
    // la fila: los seis quietos a la derecha del héroe, en una diagonal de pantalla, con el rumbo que pide cada toma
    for (const dir of ['s', 'so', 'o', 'n']) {
      await p.evaluate(async ([ids, dir]) => { const j = window.__juego(), h = j.heroe, M = window.__mundo; const D = await import('/src/datos/monstruos.ts'); j.monstruos = [];
        const RUMBO = { s: [0.7, 0.7], so: [0, 1], o: [-0.7, 0.7], n: [-0.7, -0.7] }[dir];
        ids.forEach((id, i) => { const def = D.MONSTRUOS[id] || D.MONSTRUOS.find?.((m) => m.id === id); const m = M.crearMonstruo(def, 10, h.x - 2.2 + (i - 2.5) * 1.9, h.y - 2.2 - (i - 2.5) * 1.9, 0, 0); m.vida = m.vidaMax = 1e7; m.estado = 'dormido'; m.dir = dir; m.mira = RUMBO; m.vel = 0; j.monstruos.push(m); });
        j.efectos = []; j.zona.objetos = j.zona.objetos.filter((o) => !/portal/.test(o.id || '')); j.portal = null; window.__camaraLenta = 0.00001; }, [IDS, dir]);
      console.log(zona, dir); await p.mouse.move(2, 2); await p.waitForTimeout(2500);
      const [x, y] = await p.evaluate(() => { const h = window.__juego().heroe; return window.__aPant(h.x - 2.2, h.y - 2.2); });
      await p.screenshot({ path: `${D}/fila_${dir}.png`, clip: { x: Math.max(0, Math.min(1280 - 960, x - 480)), y: Math.max(0, y - 190), width: 960, height: 280 } });
    }
    // el montón: el héroe, los seis y otro zombi encima, peleando
    await p.evaluate(async (ids) => { const j = window.__juego(), h = j.heroe, M = window.__mundo; const D = await import('/src/datos/monstruos.ts'); j.monstruos = []; window.__camaraLenta = 1;
      [...ids, 'zombi'].forEach((id, i) => { const a = (i / 7) * 6.283 + 0.4, r = 1.1 + (i % 2) * 0.4; const def = D.MONSTRUOS[id] || D.MONSTRUOS.find?.((m) => m.id === id); const m = M.crearMonstruo(def, 10, h.x + Math.cos(a) * r, h.y + Math.sin(a) * r, 0, 0); m.vida = m.vidaMax = 1e7; m.estado = 'persiguiendo'; j.monstruos.push(m); }); h.tCombate = j.t; }, IDS);
    await p.waitForTimeout(1800); await p.evaluate(() => { window.__camaraLenta = 0.00001; });  await p.waitForTimeout(400);
    const [hx, hy] = await p.evaluate(() => { const h = window.__juego().heroe; return window.__aPant(h.x, h.y); });
    await p.screenshot({ path: `${D}/monton.png` });
    await p.screenshot({ path: `${D}/monton_cerca.png`, clip: { x: Math.max(0, hx - 240), y: Math.max(0, hy - 270), width: 480, height: 340 } });
    console.log(zona, 'listo');
  }
  console.log('errores', errs.filter((e) => !/favicon/.test(e)).slice(0, 5)); await b.close();
})();
