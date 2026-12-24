// lab del loto: node _m_loto_lab.cjs <salida.png>
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ headless: true, executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] }); const p = await b.newPage({ viewport: { width: 400, height: 300 } }); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(`${process.env.URL0 || 'http://127.0.0.1:5190'}/version-no-existe.html?modo=b`).catch(() => {});
  const d = await p.evaluate(async () => { window.__modoAnim = 'b'; const base = document.createElement('base'); base.href = '/'; document.head.appendChild(base); const F = await import('/src/render/loto.ts');
    const S = 2, W = 900, H = 440, c1 = document.createElement('canvas'); c1.width = W; c1.height = H; const g = c1.getContext('2d'); g.fillStyle = '#3a382c'; g.fillRect(0, 0, W, H);
    const cuerpo = (x, y) => { g.fillStyle = '#7a4a30'; g.fillRect(x - 7, y - 66, 14, 66); g.fillStyle = '#c89a78'; g.fillRect(x - 5, y - 78, 10, 13); };
    [0.06, 0.16, 0.3, 0.6, 1.2].forEach((t, i) => { const x = 90 + i * 178, y = 190; F.lotoDeLuz(g, x, y, 2.3, 'oro', t, 2.2, 1); cuerpo(x, y); F.lotoDeLuz(g, x, y, 2.3, 'oro', t, 2.2, 2); });
    [['jade', 1.7], ['violeta', 1.5], ['hielo', 2], ['sangre', 1.25], ['oro', 3]].forEach(([q, r], i) => { const x = 90 + i * 178, y = 390; F.lotoDeLuz(g, x, y, r, q, 1, 2.2, 1); cuerpo(x, y); F.lotoDeLuz(g, x, y, r, q, 1, 2.2, 2); });
    const cv = document.createElement('canvas'); cv.width = W * S; cv.height = H * S; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.drawImage(c1, 0, 0, W, H, 0, 0, W * S, H * S); return cv.toDataURL(); });
  fs.writeFileSync(process.argv[2], Buffer.from(d.split(',')[1], 'base64')); await b.close(); })();
