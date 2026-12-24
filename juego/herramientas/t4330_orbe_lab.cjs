// El laboratorio del líquido de los orbes (ui/orbe_gl.ts): cada estado (lleno, medio, golpe, película, remolino, envión, poca vida, veneno, frío, brasa, sin maná) a R puntos.
// Uso: CHROMIUM=... node juego/herramientas/t4330_orbe_lab.cjs <salida.png> [R]
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const out = process.argv[2] || '/tmp/orbe.png', R = +(process.argv[3] || 100), b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: 640, height: 360 } })).newPage(); p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => { if (/pintura/.test(m.text())) console.log(m.text().slice(0, 900)); });
  await p.addInitScript(() => { window.__orbeGL = true; localStorage.setItem('marca.intro', '1'); }); await p.goto(process.env.URL || 'http://127.0.0.1:5190/?modo=b');
  const u = await p.evaluate(async (R) => {
    const O = await import('/src/ui/orbe_gl.ts'); for (let i = 0; i < 100 && !O.orbeListo(); i++) await new Promise((r) => setTimeout(r, 100)); if (!O.orbeListo()) return null;
    const casos = [['lleno', 1, {}, 0], ['70 %', .7, {}, 0], ['golpe', .45, { gol: .8, ola: .13, ti: .18, pel: 1, pk: .8 }, 0], ['película', .32, { pel: .7, pk: .78, ola: .03 }, 0], ['remolino', .75, { rem: 1, ola: .05, gi: 3 }, 0], ['envión', .6, { ti: -.30, ola: .02 }, 0], ['poca vida', .18, { ola: .02 }, 1], ['veneno', .65, { ven: 1 }, 0], ['frío', .65, { frio: 1 }, 0], ['brasa', .55, { fue: 1, ola: .03 }, 0], ['vacío', 0, { seco: 1, pel: .3, pk: .5 }, 0]];
    const L = R * 2 + 4, c = document.createElement('canvas'); c.width = L * casos.length; c.height = L * 2 + 20; const g = c.getContext('2d'); g.fillStyle = '#1a1c1a'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#ddd'; g.font = '13px sans-serif';
    casos.forEach(([n, k, e, lat], i) => { const A = { ...O.liquidoNuevo(k), k, gi: 1 + i * .7, ...e }, B = { ...A }; const r = O.pintarOrbes(R, [{ m: 0, L: A, lat }, { m: 1, L: B, lat }], 3 + i * 2.3); g.drawImage(r.cv, 0, 0, L, L, i * L, 0, L, L); g.drawImage(r.cv, L, 0, L, L, i * L, L, L, L); g.fillText(n, i * L + 6, L * 2 + 15); });
    return c.toDataURL();
  }, R);
  if (!u) console.log('no se armó', await p.evaluate(() => window.__pinturaMal || '')); else { fs.writeFileSync(out, Buffer.from(u.split(',')[1], 'base64')); console.log('ok'); } await b.close();
})();
