// lab del hacha del verdugo: node _m_hacha_lab.cjs <salida.png>
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ headless: true, executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] }); const p = await b.newPage({ viewport: { width: 400, height: 300 } }); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(`${process.env.URL0 || 'http://127.0.0.1:5190'}/version-no-existe.html?modo=b`).catch(() => {});
  const d = await p.evaluate(async () => { window.__modoAnim = 'b'; const base = document.createElement('base'); base.href = '/'; document.head.appendChild(base); const F = await import('/src/render/forma_luz.ts');
    const S = 2, W = 900, H = 520, c1 = document.createElement('canvas'); c1.width = W; c1.height = H; const g = c1.getContext('2d'); g.fillStyle = '#3a382c'; g.fillRect(0, 0, W, H); const peg = (s, x, y) => g.drawImage(s.c, Math.round(x - s.ox), Math.round(y - s.oy));
    for (const [fila, lado] of [[0, 1], [1, -1]]) { const fin1 = -Math.PI / 2 - lado * 0.72, lh = lado > 0 ? -1 : 1, px = 640, py = 230 + fila * 240;
      for (let i = 0; i < 4; i++) { const k = [0.1, 0.5, 0.8, 0.93][i], e = k * k, x0 = 90 + i * 130; for (let q = 4; q >= 0; q--) { const e1 = Math.max(0, k - q * 0.085) ** 2, s = F.hachaDeLuz(fin1 - lado * 3.5 * (1 - e1), lh, 1.5, 'sangre', i, [0, 1]); g.globalAlpha = q ? 0.34 - 0.07 * q : 1; peg(s, x0 - (1 - e1) * lado * 46, py - (1 - e1) * 190); } g.globalAlpha = 1; }
      g.fillStyle = '#7a6a50'; g.fillRect(px - 6, py - 70, 12, 70); g.save(); g.beginPath(); g.rect(px - 160, py - 220, 320, 222); g.clip(); peg(F.hachaDeLuz(fin1, lh, 1.5, 'sangre', 1), px, py + 9); g.restore(); peg(F.hachaDeLuz(fin1, lh, 1.75, 'sangre', 3, [0, 1]), px + 160, py + 9); }
    const cv = document.createElement('canvas'); cv.width = W * S; cv.height = H * S; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.drawImage(c1, 0, 0, W, H, 0, 0, W * S, H * S); return cv.toDataURL(); });
  fs.writeFileSync(process.argv[2], Buffer.from(d.split(',')[1], 'base64')); await b.close(); })();
