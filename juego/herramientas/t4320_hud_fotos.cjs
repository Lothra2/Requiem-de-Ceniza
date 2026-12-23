// El HUD en el juego de verdad, con un héroe de nivel 30 cargado (atajos llenos, cinturón surtido, experiencia a medias), en cada aparato y en cada situación.
// Uso: CHROMIUM=... node juego/herramientas/t4320_hud_fotos.cjs <etiqueta> [pc|pc1080|ipad|i932|i844] [escenas: pelea,baja,jefe,pueblo,mazmorra,sin] [clase]
//   (/tmp/requiem-pruebas/hud4/<etiqueta>/<vista>_<escena>.png). BANDERAS=__x. Una sola carga del juego por corrida.
const { chromium, devices } = require('playwright'); const fs = require('fs');
const V = { pc: [1280, 720, 1, 0], pc1080: [1920, 1080, 1, 0], ipad: [1180, 820, 2, 1], i932: [932, 430, 3, 2], i844: [844, 390, 3, 1] };
(async () => {
  const et = process.argv[2] || 'x', vista = process.argv[3] || 'pc1080', esc = (process.argv[4] || 'pelea,baja,jefe,pueblo,mazmorra').split(','), clase = process.argv[5] || 'alquimista', DIR = `/tmp/requiem-pruebas/hud4/${et}`; fs.mkdirSync(DIR, { recursive: true });
  const [w, h, dpr, tac] = V[vista], b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium' }), c = await b.newContext(tac ? { ...devices['iPhone 13'], viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: true, isMobile: true } : { viewport: { width: w, height: h }, deviceScaleFactor: dpr });
  const p = await c.newPage(), errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript(([n, bs, cl]) => { localStorage.setItem('marca.intro', '1'); if (n === 2) window.__seguro = { l: 59, r: 59, t: 0, b: 21 }; for (const k of bs) window[k] = true; }, [tac, (process.env.BANDERAS || '').split(',').filter(Boolean), clase]);
  const est = () => p.evaluate(() => window.__estado && window.__estado()), esp = async (f, ms) => { const t = Date.now(); while (Date.now() - t < ms) { if (await f()) return true; await p.waitForTimeout(200); } return false; };
  await p.goto(process.env.URL || 'http://127.0.0.1:5190/?modo=b'); await p.waitForFunction(() => window.__T && window.__T.H && window.__estado() === 'menu', null, { timeout: 60000 });
  await p.evaluate(async (cl) => {
    const H = window.__T.H, HB = await import('/src/datos/clases.ts'), d = H.nuevoHeroe(cl, 'Lavit'); d.nivel = 30; d.xp = Math.round(H.xpPara(30) + (H.xpPara(31) - H.xpPara(30)) * 0.62); d.misiones = { m1_hambre: 3, m1_campanas: 2 };
    const L = HB.HABILIDADES.filter((q) => q.clase === cl && !/pasiva/.test(q.tipo || '')).map((q) => q.id).slice(0, 10); for (const i of L) d.habs[i] = 6; if (L[0]) d.der = L[0]; d.atajos = Array.from({ length: 10 }, (_, i) => L[i] ?? null); localStorage.setItem('marca.heroes', JSON.stringify([d]));
  }, clase);
  await p.reload(); await p.waitForFunction(() => window.__estado && window.__estado() === 'menu' && window.__T, null, { timeout: 60000 }); await p.waitForTimeout(2500);
  await p.evaluate(() => window.__empezar?.()); if ((await est()) === 'menu') { const L = await p.evaluate(() => { const c = document.getElementById('juego'), r = c.getBoundingClientRect(), v = window.__vista(); return { k: r.width / v.W, l: r.left, t: r.top }; }); let q = null; await esp(async () => (q = await p.evaluate(() => window.__menuFilas?.continuar)), 15000); if (tac) await p.touchscreen.tap(L.l + q[0] * L.k, L.t + q[1] * L.k); else await p.mouse.click(L.l + q[0] * L.k, L.t + q[1] * L.k); }
  await esp(async () => { const e = await est(); if (e === 'cine') await p.keyboard.press('Escape'); return e === 'juego'; }, 40000);
  const ir = async (z) => { await p.evaluate((z) => window.__ir(z), z); await esp(() => p.evaluate((z) => window.__estado() === 'juego' && window.__juego().zona.id === z, z), 40000); await p.waitForTimeout(3500); };
  for (const e of esc) {
    const Z = { pelea: 'a1_paramo', baja: 'a1_paramo', jefe: 'a1_pozo', pueblo: 'a1_refugio', mazmorra: 'a1_cata1', sin: 'a1_paramo', arena: 'a2_dunas', nieve: 'a4_picos' }[e]; if ((await p.evaluate(() => window.__juego().zona.id)) !== Z) await ir(Z);
    await p.evaluate(async (e) => {
      const ZO = await import('/src/mundo/zona.ts'), j = window.__juego(), h = j.heroe; clearInterval(window.__vf); h.vidaMax = Math.max(h.vidaMax, 600); const lib = (r0, r1) => { for (let k = 0; k < 80; k++) { const a = Math.random() * 6.28, r = r0 + Math.random() * (r1 - r0), x = h.x + Math.cos(a) * r, y = h.y + Math.sin(a) * r; if (ZO.pasable(j.zona, x, y) && ZO.lineaLibre(j.zona, h.x, h.y, x, y)) return [x, y]; } return [h.x + 2, h.y]; };
      const t = ['vida', 'vida', 'mana', 'rejuv']; h.d.tiposCinturon = [...t]; h.d.cinturon = t.map((q, i) => { const o = window.__T.O?.crearPocion?.(q, 2); if (o) o.cantidad = 4 - i; return o ?? h.d.cinturon[i]; });
      const k = e === 'baja' ? 0.13 : e === 'pueblo' ? 1 : 0.68, mk = e === 'baja' ? 0.18 : 0.8; window.__vf = setInterval(() => { h.vida = h.vidaMax * k; h.mana = (h.c.manaMax || 100) * mk; if (e === 'baja') h.veneno = undefined; }, 30);
      if (e === 'pelea' || e === 'baja' || e === 'mazmorra' || e === 'arena' || e === 'nieve') { const ms = j.monstruos.filter((m) => !m.muerto && m.tipo === 'monstruo').sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y)).slice(0, 7); for (const m of ms) { [m.x, m.y] = lib(1.6, 4.5); m.estado = 'perseguir'; m.objetivo = h; } h.tCombate = j.t; }
      if (e === 'jefe') { const m = j.monstruos.find((x) => x.def.id === 'abadesa' || x.def.jefe); if (m) { j.monstruos = [m]; let q = null; for (let r = 5; r < 10 && !q; r += 0.5) for (const a of [0.78, 0.5, 1.1, 0.3, 1.4, 2]) { const x = m.x + Math.cos(a) * r, y = m.y + Math.sin(a) * r; if (ZO.pasable(j.zona, x, y)) { q = [x, y]; break; } } if (q) [h.x, h.y] = q; m.estado = 'perseguir'; m.objetivo = h; } h.vidaMax = 4000; }
    }, e);
    await p.waitForTimeout(e === 'jefe' ? 6000 : 3800); if (!tac) await p.mouse.move(w * 0.62, h * 0.42);
    await p.waitForTimeout(400); await p.screenshot({ path: `${DIR}/${vista}_${e}.png` }); console.log(vista, e, await p.evaluate(() => window.__juego().zona.id), errs.length, process.env.LOG ? await p.evaluate(() => { const j = window.__juego(); return JSON.stringify([...new Set(j.efectos.map((q) => q.id))]) + ' areas ' + JSON.stringify([...new Set((j.areas || []).map((q) => q.id + '/' + q.elem))]) + ' vivos ' + JSON.stringify([...new Set(j.monstruos.filter((m) => !m.muerto && m.estado !== 'dormido').map((m) => m.def.id + (m.mods?.length ? ':' + m.mods.join('+') : '')))]); }) : '');
  }
  if (errs.length) console.log('ERRORES', JSON.stringify(errs.slice(0, 3))); await b.close();
})();
