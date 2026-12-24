// La pista del rosetón en PC con el título (30 nov 2026): el ratón encima del rosetón del HUD forjado y de la barra de siempre,
// con un héroe que tiene título. Capturas en /tmp/requiem-pruebas/tactil/pc/roseton_*.png (recorte de cerca).
//   CHROMIUM=/opt/pw-browsers/chromium URL=http://127.0.0.1:5202/ node juego/herramientas/t2104_roseton_pc.cjs [pc|pc1080]
const fs = require('fs');
const { entrar } = require('./comun_pruebas.cjs');
const vista = process.argv[2] || 'pc', OUT = `/tmp/requiem-pruebas/tactil/${vista}`; fs.mkdirSync(OUT, { recursive: true });
(async () => {
  let malo = 0;
  for (const hud of ['forjado', 'clasico']) {
    process.env.HUD = hud === 'clasico' ? '0' : '';
    const { b, p, L, errs } = await entrar(vista, 'templario', 40, process.env.URL || 'http://127.0.0.1:5202/', "d.dificultad = 2; d.ciclo = 2; d.actosHechos = [1,2,3,4,5,6,7]; d.nombre = 'Aldric'; d.aspecto = { genero: 'm' };");
    await p.waitForTimeout(800);
    const r = await p.evaluate(() => window.__roseton);
    if (!r) { console.log(hud, 'sin rosetón'); malo++; await b.close(); continue; }
    const x = L.l + r[0] * L.k, y = L.t + r[1] * L.k;
    await p.mouse.move(x, y, { steps: 3 }); await p.waitForTimeout(500);
    await p.screenshot({ path: `${OUT}/roseton_${hud}.png`, clip: { x: Math.max(0, x - 260), y: Math.max(0, y - 200), width: 520, height: 260 } });
    console.log(hud, 'rosetón en', r.map((v) => Math.round(v)).join(','), errs.length ? errs.slice(0, 2) : '');
    await b.close();
  }
  process.exit(malo ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
