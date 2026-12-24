// Propuestas del HUD Rosetón en el teléfono (19 dic 2026, rama `b3d-visual5`; SOLO propuestas, no cambia el juego). Saca, en el teléfono
// acostado (844 x 390, táctil), una pelea común y una pelea con jefe, cada una dos veces en el mismo cuadro: con el HUD de ahora
// (`actual.png`) y sin el HUD de abajo (`mundo.png`, con `__labSinHud`, la cámara igual), y una tercera sin HUD un cuadro después
// (`mundo2.png`: lo que se mueve solo, para no contarlo como HUD). Guarda los rectángulos del HUD de ahora (`hud.json`).
//   CHROMIUM=... URL="http://127.0.0.1:5258/?modo=b" node juego/herramientas/t3910_hud_movil_fotos.cjs [pelea,jefe]
//   (/tmp/requiem-pruebas/visual5/hud_movil/fotos/<escena>/). Después: npx tsx juego/herramientas/t3911_hud_movil_lab.mts
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
const BASE = process.env.DIR || '/tmp/requiem-pruebas/visual5/hud_movil/fotos';
const ESC = { pelea: ['a1_paramo', 20, null], jefe: ['a1_pozo', 14, 'abadesa'] };
(async () => {
  for (const esc of (process.argv[2] || 'pelea,jefe').split(',')) {
    const [zona, nivel, jefe] = ESC[esc]; const DIR = `${BASE}/${esc}`; fs.mkdirSync(DIR, { recursive: true });
    const { b, p, errs } = await entrar('movil', 'berserker', nivel, process.env.URL || 'http://127.0.0.1:5258/?modo=b');
    await p.evaluate((z) => window.__ir(z), zona); for (let i = 0; i < 60; i++) { await p.waitForTimeout(500); if (await p.evaluate((z) => window.__estado() === 'juego' && window.__juego().zona.id === z, zona)) break; }
    await p.waitForTimeout(4000);
    if (jefe) {
      await p.evaluate(async (id) => { const ZO = await import('/src/mundo/zona.ts'); const j = window.__juego(), h = j.heroe, m = j.monstruos.find((x) => x.def.id === id); j.monstruos = [m]; h.vida = h.vidaMax = 1e7; (h.d.thor ??= {}).descanso = 1e9;
        let q = null; for (let r = 4.5; r < 10 && !q; r += 0.5) for (const a of [0.78, 0.5, 1.1, 0.3, 1.4, 2.0]) { const x = m.x + Math.cos(a) * r, y = m.y + Math.sin(a) * r; if (ZO.pasable(j.zona, x, y) && ZO.lineaLibre(j.zona, x, y, m.x, m.y)) { q = [x, y]; break; } }
        if (q) { h.x = q[0]; h.y = q[1]; } h.camino = null; h.destino = null; m.estado = 'perseguir'; m.objetivo = h; h.tCombate = j.t; }, jefe);
      await p.waitForTimeout(9000);
    } else {
      await p.evaluate(async () => { const ZO = await import('/src/mundo/zona.ts'); const j = window.__juego(), h = j.heroe; h.vida = h.vidaMax = 1e6; const ms = j.monstruos.filter((m) => !m.muerto && m.tipo === 'monstruo').sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y)).slice(0, 7);
        for (const m of ms) { for (let k = 0; k < 40; k++) { const a = Math.random() * 6.28, r = 3 + Math.random() * 3, x = h.x + Math.cos(a) * r, y = h.y + Math.sin(a) * r; if (ZO.pasable(j.zona, x, y)) { m.x = x; m.y = y; m.camino = null; break; } } m.estado = 'perseguir'; m.objetivo = h; } h.tCombate = j.t; });
      await p.waitForTimeout(5000);
    }
    // la vida a dos tercios (que el orbe no esté lleno) y el cuadro congelado: el mismo mundo con y sin el HUD
    await p.evaluate(() => { const h = window.__juego().heroe; window.__vidaFija = setInterval(() => { h.vida = h.vidaMax * 0.66; h.mana = (h.c.manaMax || 100) * 0.8; }, 30); });
    await p.clock.install(); await p.clock.pauseAt(new Date(Date.now() + 300)); for (let i = 0; i < 10; i++) await p.clock.runFor(40); if (process.env.SIN_PISTA) await p.clock.runFor(5200); // (SIN_PISTA=1: el reloj falso arranca cerca de 0 y la pista del rosetón salía sola: pasados 5 s se va)
    await p.screenshot({ path: `${DIR}/actual.png` });
    const hud = await p.evaluate(() => { const v = window.__vista(), r = document.getElementById('juego').getBoundingClientRect(); return { W: v.W, H: v.H, css: [r.width, r.height], hud: window.__hud && window.__hud(), toques: (window.__toques || []).map((q) => ({ id: q.id, r: q.r })), mp: window.__movilPelea && window.__movilPelea() }; });
    await p.evaluate(() => { window.__labSinHud = true; }); await p.clock.runFor(40);
    await p.screenshot({ path: `${DIR}/mundo.png` });
    await p.clock.runFor(40); await p.screenshot({ path: `${DIR}/mundo2.png` });
    fs.writeFileSync(`${DIR}/hud.json`, JSON.stringify(hud, null, 1));
    console.log(esc, 'listo', JSON.stringify(hud.mp), 'errores', errs.length, errs.slice(0, 3).join(' | '));
    await b.close();
  }
})();
