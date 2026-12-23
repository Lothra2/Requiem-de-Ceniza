// El prólogo vivo (23 dic 2026, ui/lamina_viva.ts): fotos de cada lámina en sus momentos, con la tarjeta por software (`__portadaGL`), llamando al pintor
// directo (sin pasar por la película, que en la nube va a un cuadro por segundo).
// Uso: CHROMIUM=... URL=http://127.0.0.1:5190/?modo=b node juego/herramientas/t4310_prologo_vivo.cjs <etiqueta> [pc|pc1080|movil] [láminas: 1,2,..] [segundos: .5,1.5,..]
const { chromium, devices } = require('playwright'); const fs = require('fs');
const V = { pc: { viewport: { width: 1280, height: 720 } }, pc1080: { viewport: { width: 1920, height: 1080 } }, movil: { ...devices['iPhone 13'], viewport: { width: 844, height: 390 } }, ipad: { ...devices['iPad Pro 11 landscape'] } };
(async () => {
  const et = process.argv[2] || 'a', vista = process.argv[3] || 'pc', lam = (process.argv[4] || '1,2,3,4,5').split(',').map(Number), seg = (process.argv[5] || '0.6,1.6,2.8,4.2').split(',').map(Number), DUR = +(process.env.DUR || 5);
  const DIR = `/tmp/requiem-pruebas/prologo/${et}`; fs.mkdirSync(DIR, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ ...V[vista], deviceScaleFactor: vista === 'movil' ? 3 : vista === 'ipad' ? 2 : 1 })).newPage(); const err = [];
  p.on('pageerror', (e) => err.push(e.message)); p.on('console', (m) => { if (/pintura/.test(m.text())) err.push(m.text().slice(0, 600)); });
  await p.addInitScript(() => { window.__portadaGL = true; window.__sinPasoCuadro = true; try { localStorage.setItem('marca.intro', '1'); } catch {} });
  await p.goto(process.env.URL || 'http://127.0.0.1:5190/?modo=b');
  await p.waitForFunction(() => !!window.__estado, null, { timeout: 60000 });
  const listo = await p.evaluate(async () => {
    const m = await import('/src/ui/lamina_viva.ts'); window.__lv = m; window.__li = await import('/src/nucleo/lienzo.ts'); m.pedirVivas(); const t0 = performance.now();
    while (performance.now() - t0 < 30000) { if (m.vivasListas() && performance.now() - t0 < 4800) return performance.now() - t0; await new Promise((r) => setTimeout(r, 100)); if (performance.now() - t0 > 5000) return -1; } return -2;
  });
  console.log('lista en', Math.round(listo), 'ms', await p.evaluate(() => window.__pinturaMal || ''));
  for (const n of lam) for (const t of seg) {
    const r = await p.evaluate(async ([n, t, dur]) => {
      const m = window.__lv; let ok = false; for (let i = 0; i < 60 && !ok; i++) { ok = m.dibujarLaminaViva(n, t, dur); if (!ok) await new Promise((r) => setTimeout(r, 100)); } if (!ok) return null;
      const L = window.__li, c = L.ctx.canvas, q = document.createElement('canvas'); q.width = c.width; q.height = c.height; const g = q.getContext('2d'); g.drawImage(c, 0, 0); const f = Math.round(L.H * 0.105) * L.RES; g.fillStyle = '#000'; g.fillRect(0, 0, q.width, f); g.fillRect(0, q.height - f, q.width, f); return { u: q.toDataURL('image/png'), d: window.__laminaViva, w: q.width, h: q.height };
    }, [n, t, DUR]);
    if (!r) { console.log('no', n, t, await p.evaluate(() => window.__pinturaMal || '')); continue; }
    fs.writeFileSync(`${DIR}/${vista}_${n}_${String(t).replace('.', '_')}.png`, Buffer.from(r.u.split(',')[1], 'base64')); console.log(n, t, r.w + 'x' + r.h, JSON.stringify(r.d));
  }
  console.log(err.length ? 'ERRORES ' + JSON.stringify(err.slice(0, 4)) : 'sin errores'); await b.close();
})();
