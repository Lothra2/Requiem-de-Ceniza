require('fs').mkdirSync('/tmp/requiem-pruebas/acto3d/tk', { recursive: true });
// el juego de verdad en N puntos repartidos por lo que se pisa: node paseo.cjs n semilla
const { chromium } = require('playwright'); const N = +(process.argv[2] || 20), S = +(process.argv[3] || 1); const { execFileSync } = require('child_process');
(async () => { const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--no-sandbox', '--mute-audio'] }); const c = await b.newContext({ viewport: { width: 960, height: 540 } }), p = await c.newPage(); p.on('pageerror', (e) => console.log('PAGE', String(e.stack || e).slice(0, 500)));
  await p.addInitScript(() => { window.__fluidezFija = 2; window.__sinLlegada3d = true; window.__ciegos = true; }); await p.goto('http://127.0.0.1:5300/acto1.html', { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__m3?.M && window.__estado() === 'juego', null, { timeout: 80000 });
  const L = await p.evaluate(([N, S]) => { const z = __juego().zona, L = []; let s = S * 7919; const r = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff); for (let k = 0; k < 4000 && L.length < N; k++) { const x = 4 + r() * (z.W - 8), y = 4 + r() * (z.H - 8); let ok = true; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (z.bloq[Math.floor(y + b) * z.W + Math.floor(x + a)]) ok = false; if (!ok || L.some((q) => Math.hypot(q[0] - x, q[1] - y) < 11)) continue; L.push([+x.toFixed(1), +y.toFixed(1)]); } return L; }, [N, S]);
  for (const [i, [x, y]] of L.entries()) { await p.evaluate(([x, y]) => { const j = __juego(), h = j.heroe; h.x = x; h.y = y; h.vida = h.vidaMax; h.camino = h.destino = null; for (const m of j.monstruos) if (m.dueno) { m.x = x + 1.3; m.y = y - 0.6; } }, [x, y]); await p.waitForTimeout(1300); await p.screenshot({ path: `/tmp/requiem-pruebas/acto3d/tk/p${i}.png` }); } console.log(JSON.stringify(L)); await b.close();
  execFileSync('python3', ['-c', `
from PIL import Image, ImageDraw
import json
L=json.loads('${JSON.stringify(L)}'); n=4; W=Image.new('RGB',(n*480,((len(L)+n-1)//n)*270))
for i,(x,y) in enumerate(L):
    a=Image.open(f'/tmp/requiem-pruebas/acto3d/tk/p{i}.png').convert('RGB').resize((480,270),Image.LANCZOS); ImageDraw.Draw(a).text((200,4),f'{i} {x},{y}',fill=(255,255,0)); W.paste(a,((i%n)*480,(i//n)*270))
W.save('/tmp/requiem-pruebas/acto3d/paseo_${S}.png'); print(W.size)`], { stdio: 'inherit' }); })();
