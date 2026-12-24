// Aldeas vivas (24 dic 2026): fotos en serie de un pueblo, para mirarlo como lo mira un jugador. El héroe se para cerca del medio y se saca una foto cada tantos
// segundos del reloj del juego; al final arma una lámina con todas.
// Uso: CHROMIUM=... GPU=1 URL='http://127.0.0.1:5198/?modo=b' node juego/herramientas/t5100_aldea_fotos.cjs <etiqueta> <pc|pc1080|movil> <zona,zona> [fotos] [cada cuántos s]
//   DX=, DY= corre al héroe respecto del centro (celdas), DPR=2, BANDERAS=__aldeaVieja, CLASE=, RECORTE=x,y,w,h (en puntos de la página)
const { entrar } = require('./comun_pruebas.cjs'); const fs = require('fs'); const { execFileSync } = require('child_process');
(async () => {
  const [et, vista = 'movil', zs = 'a1_refugio', N = '12', cada = '4'] = process.argv.slice(2), D = `/tmp/requiem-pruebas/aldeas/${et}`; fs.mkdirSync(D, { recursive: true });
  const { b, p, errs } = await entrar(vista, process.env.CLASE || 'templario', 40, process.env.URL || 'http://127.0.0.1:5198/?modo=b', 'd.actosHechos=[1,2,3,4,5,6];d.acto=7;');
  const esperar = (seg) => p.evaluate(async (seg) => { const t0 = window.__juego().t, r0 = performance.now(); while (window.__juego().t - t0 < seg && performance.now() - r0 < seg * 8000) await new Promise((r) => setTimeout(r, 30)); }, seg);
  for (const z of zs.split(',')) {
    let ok = false; for (let k = 0; k < 4 && !ok; k++) { await p.evaluate((q) => window.__ir(q, 'centro'), z); await p.waitForTimeout(3500); ok = await p.evaluate((q) => window.__juego()?.zona?.id === q, z); } if (!ok) { console.log(z, 'no entró'); continue; }
    await p.evaluate(([dx, dy]) => { const j = window.__juego(), z = j.zona, h = j.heroe, x = h.x + dx, y = h.y + dy; for (let r = 0; r < 8; r++) for (let a = 0; a < 16; a++) { const X = Math.floor(x + Math.cos(a * 0.39) * r), Y = Math.floor(y + Math.sin(a * 0.39) * r); if (!z.bloq[Y * z.W + X]) { h.x = X + 0.5; h.y = Y + 0.5; h.camino = null; h.destino = null; return; } } }, [+(process.env.DX || 0), +(process.env.DY || 0)]);
    await esperar(5); const caps = [];
    for (let i = 0; i < +N; i++) { const f = `${D}/${vista}_${z}_${String(i).padStart(2, '0')}.png`; const R = process.env.RECORTE ? process.env.RECORTE.split(',').map(Number) : null; await p.screenshot({ path: f, ...(R ? { clip: { x: R[0], y: R[1], width: R[2], height: R[3] } } : {}) }); caps.push(f); await esperar(+cada); }
    execFileSync('python3', ['-c', 'import sys\nfrom PIL import Image\nL=[Image.open(f).convert("RGB") for f in sys.argv[3:]]\nn=int(sys.argv[2]);w=min(L[0].width,1900//n);h=round(L[0].height*w/L[0].width);k=(len(L)+n-1)//n;o=Image.new("RGB",((w+4)*n,(h+4)*k))\nfor i,im in enumerate(L): o.paste(im.resize((w,h),Image.LANCZOS),((i%n)*(w+4),(i//n)*(h+4)))\no.save(sys.argv[1])', `${D}/lam_${vista}_${z}.png`, process.env.COL || '3', ...caps]);
    console.log(z, 'gente', JSON.stringify(await p.evaluate(() => (window.__pueblo?.() ?? []).map((n) => n.id + ':' + n.acc))));
  }
  console.log('errores', JSON.stringify(errs.slice(0, 6))); await b.close();
})();
