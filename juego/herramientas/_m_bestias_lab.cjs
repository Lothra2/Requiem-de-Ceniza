// lab de las bestias de luz: node _m_bestias_lab.cjs <salida.png>
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ headless: true, executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] }); const p = await b.newPage({ viewport: { width: 400, height: 300 } }); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(`${process.env.URL0 || 'http://127.0.0.1:5190'}/version-no-existe.html?modo=b`).catch(() => {});
  const d = await p.evaluate(async () => { window.__modoAnim = 'b'; const base = document.createElement('base'); base.href = '/'; document.head.appendChild(base); const B = await import('/src/render/bestias_luz.ts');
    const S = 2, W = 960, H = 640, c1 = document.createElement('canvas'); c1.width = W; c1.height = H; const g = c1.getContext('2d'); g.fillStyle = '#3a382c'; g.fillRect(0, 0, W, H); const peg = (s, x, y) => g.drawImage(s.c, Math.round(x - s.ox), Math.round(y - s.oy));
    [0, 0.5, 1].forEach((a, i) => { peg(B.loboDeLuz(a, 1, 1.5, 'sangre', i), 90 + i * 150, 80); peg(B.loboDeLuz(a, -1, 1.25, 'hielo', i), 90 + i * 150, 215); });
    [0, 0.5, 1].forEach((a, i) => peg(B.osoDeLuz(a, 1.5, i === 1 ? 'verde' : 'oro', i), 560 + i * 145, 75));
    [0.03, 0.12, 0.25, 0.5, 0.75].forEach((u, i) => { B.garraDeLuz(g, 70 + i * 100, 350, 0.62 + 0.9, 4, 1.4, u, 'sangre'); B.garraDeLuz(g, 70 + i * 100, 470, 2.4, 2, 1.1, u, 'hielo'); });
    [0.05, 0.18, 0.28, 0.34, 0.6].forEach((u, i) => { g.fillStyle = '#7a6a50'; g.fillRect(70 + i * 110 - 6, 575, 12, 40); B.mordisco(g, 70 + i * 110, 590, 0.4, u, 1.25, 'sangre', 0.1 * i); });
    B.dibRoble(g, 700, 420, 0.3, 0.9); B.dibRoble(g, 870, 420, 1.3, 0.6, 0.7); peg(B.robleDeLuz(2, 'oro'), 760, 632);
    const cv = document.createElement('canvas'); cv.width = W * S; cv.height = H * S; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.drawImage(c1, 0, 0, W, H, 0, 0, W * S, H * S); return cv.toDataURL(); });
  fs.writeFileSync(process.argv[2], Buffer.from(d.split(',')[1], 'base64')); await b.close(); })();
