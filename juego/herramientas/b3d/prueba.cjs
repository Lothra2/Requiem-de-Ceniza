// prueba.cjs <salida> <def.json|clase> <clip> <n> [dirs] [tam] : pinta n cuadros de un clip en los rumbos pedidos (PNG sueltos)
const fs = require('fs'), path = require('path');
const { abrir } = require('./navegador.cjs');
const RUMBO = { se: 0, s: 45, so: 90, o: 135, no: 180, n: 225, ne: 270, e: 315 };
(async () => {
  const [D, defArg, clip, nS, dirsS, tamS] = process.argv.slice(2);
  const def = JSON.parse(fs.existsSync(defArg) ? fs.readFileSync(defArg, 'utf8') : defArg);
  const { b, p } = await abrir('pintar_b.html'); await p.waitForFunction(() => window.__listo, null, { timeout: 120000 });
  await p.evaluate((m) => window.__preparar(m), JSON.parse(fs.readFileSync(path.join(__dirname, 'materiales.json'), 'utf8')));
  await p.evaluate((d) => window.__armar(d), def);
  const durs = await p.evaluate(() => window.__clips());
  const n = +nS, dur = durs[clip]; const bucle = /Loop|Idle/.test(clip);
  const tiempos = Array.from({ length: n }, (_, i) => bucle ? dur * i / n : dur * i / Math.max(1, n - 1));
  const rumbos = Object.fromEntries((dirsS || 's').split(',').map((d) => [d, RUMBO[d]]));
  const t0 = Date.now();
  const r = await p.evaluate((pd) => window.__cuadros(pd), { clip, tiempos, rumbos, tam: +(tamS || 200), ss: 3, bucle, cabeza: def.cabeza || 1, paleta: def.paleta, zoom: +(process.env.ZOOM || 0) || undefined, alzar: process.env.ALZAR !== undefined ? +process.env.ALZAR : undefined });
  fs.mkdirSync(D, { recursive: true });
  r.forEach((c, i) => { if (c.png) fs.writeFileSync(`${D}/${c.dir}_${String(i).padStart(3, '0')}.png`, Buffer.from(c.png.split(',')[1], 'base64')); });
  fs.writeFileSync(`${D}/meta.json`, JSON.stringify(r.map(({ png, ...x }) => x)));
  console.log('ok', r.length, ((Date.now() - t0) / r.length).toFixed(0) + ' ms/cuadro');
  await b.close();
})();
