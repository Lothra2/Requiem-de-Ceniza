const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ headless: true, executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] }); const p = await b.newPage({ viewport: { width: 400, height: 300 } }); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(`${process.env.URL0 || 'http://127.0.0.1:5190'}/version-no-existe.html?modo=b`).catch(() => {});
  const d = await p.evaluate(async () => { window.__modoAnim = 'b'; const base = document.createElement('base'); base.href = '/'; document.head.appendChild(base); const B = await import('/src/render/bestias_luz.ts');
    const S = 2, W = 860, H = 380, c1 = document.createElement('canvas'); c1.width = W; c1.height = H; const g = c1.getContext('2d'); g.fillStyle = '#3a382c'; g.fillRect(0, 0, W, H); const peg = (s, x, y) => g.drawImage(s.c, Math.round(x - s.ox), Math.round(y - s.oy));
    for (let i = 0; i < 8; i++) { peg(B.loboCorre(i / 8, 1, i < 4 ? 'animas' : 'hielo'), 60 + (i % 8) * 104, 90); peg(B.loboCorre(i / 8, 1.25, 'verde'), 60 + (i % 8) * 104, 200); } for (let i = 0; i < 5; i++) peg(B.loboCorre(i / 5, 1.75, ['oro', 'sangre', 'violeta', 'animas', 'espectro'][i]), 100 + i * 165, 350);
    const cv = document.createElement('canvas'); cv.width = W * S; cv.height = H * S; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.drawImage(c1, 0, 0, W, H, 0, 0, W * S, H * S); return cv.toDataURL(); });
  fs.writeFileSync(process.argv[2], Buffer.from(d.split(',')[1], 'base64')); await b.close(); })();
