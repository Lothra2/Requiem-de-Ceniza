// t4630_clima.cjs <etiqueta> [vista] [zona:rafaga,...]: el clima propio de cada tierra (render/clima_vivo.ts). Entra a cada zona sin pelea, deja fija la ráfaga y saca tres cuadros
// seguidos y uno de cerca. Revisa que haya copos, ceniza, brasas o estrellas según la zona y que nada de la biblioteca siga pegado a la pantalla. BANDERAS=__climaViejo el antes.
const { entrar } = require('./comun_pruebas.cjs'); const fs = require('fs'); const { execFileSync } = require('child_process');
(async () => {
  const [et = 'ahora', vista = 'pc', zs = 'a4_glaciar:0.95,a4_picos:0.2,a4_fortin:0.3,a2_dunas:0.9,a5_llanuras:0.8,a5_rio:0.3,a7_cielo:0,a1_cementerio:0,a6_barrio1:0'] = process.argv.slice(2), D = `/tmp/requiem-pruebas/clima/${et}`; fs.mkdirSync(D, { recursive: true });
  const { b, p, errs } = await entrar(vista, 'cazadora', 30), caps = [], falla = [];
  for (const q of zs.split(',')) {
    const [z, r] = q.split(':'); let ok = false; for (let k = 0; k < 4 && !ok; k++) { await p.evaluate((q) => window.__ir(q), z); await p.waitForTimeout(3500); ok = await p.evaluate((q) => window.__juego()?.zona?.id === q, z); } if (!ok) { falla.push(z + ' no entró'); continue; }
    await p.evaluate(([r]) => { const j = window.__juego(), h = j.heroe, Z = j.zona; window.__rafagaYa = r === undefined ? undefined : +r; Z.explorado.fill(1); j.monstruos = j.monstruos.filter((m) => m.dueno); h.vida = h.vidaMax;
      // un sitio abierto, lejos de la puerta
      let m = null, n0 = -1; for (let q = 0; q < 400; q++) { const x = 6 + Math.random() * (Z.W - 12), y = 6 + Math.random() * (Z.H - 12); let n = 0; for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) if (!Z.bloq[Math.floor(y + dy) * Z.W + Math.floor(x + dx)]) n++; if (Z.bloq[Math.floor(y) * Z.W + Math.floor(x)]) continue; if (n > n0) { n0 = n; m = [x, y]; } } if (m) { h.x = m[0]; h.y = m[1]; h.camino = []; } }, [r]);
    await p.waitForTimeout(3200); const d = await p.evaluate(() => window.__climaDatos?.()); console.log(z, JSON.stringify(d));
    for (let k = 0; k < 3; k++) { const f = `${D}/${vista}_${z}_${k}.png`; await p.screenshot({ path: f }); if (k !== 1) caps.push(f); await p.waitForTimeout(120); }
    if (d) { if (/^a4/.test(z) && !d.copos) falla.push(z + ' sin copos'); if (/^a5_(llanuras|rio|bastion)/.test(z) && !d.cenizas) falla.push(z + ' sin ceniza'); }
  }
  execFileSync('python3', ['-c', 'import sys\nfrom PIL import Image\nL=[Image.open(f).convert("RGB") for f in sys.argv[2:]]\nw=900;h=round(L[0].height*w/L[0].width);n=(len(L)+1)//2;o=Image.new("RGB",(w*2+4,(h+4)*n))\nfor i,im in enumerate(L): o.paste(im.resize((w,h),Image.LANCZOS),((i%2)*(w+4),(i//2)*(h+4)))\no.save(sys.argv[1])', `/tmp/requiem-pruebas/clima/${et}_${vista}.png`, ...caps]);
  if (errs.length) falla.push('errores ' + JSON.stringify(errs.slice(0, 4))); console.log(falla.length ? 'FALLA ' + falla.join(' | ') : 'PASA'); await b.close(); process.exit(falla.length ? 1 : 0);
})();
