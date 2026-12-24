// _m_paseo.cjs <etiqueta> <vista> <clase> <zona,zona,...>: jugar un rato en cada zona con ojo de jugador. Dos fotos por zona: andando y en plena pelea.
const { entrar } = require('./comun_pruebas.cjs'); const fs = require('fs'); const { execFileSync } = require('child_process');
(async () => {
  const [et, vista, clase, zs] = process.argv.slice(2), Z = zs.split(','), D = `/tmp/requiem-pruebas/paseo/${et}`; fs.mkdirSync(D, { recursive: true });
  const { b, p, errs } = await entrar(vista, clase, +(process.env.NIVEL || 30)); const caps = [];
  const HB = await p.evaluate(async () => { const C = await import('/src/datos/clases.ts'), j = window.__juego(), d = j.heroe.d, H = C.HABILIDADES.filter((x) => x.clase === d.clase && x.tipo !== 'pasiva'); for (const x of H) d.habs[x.id] = 8; return H.map((x) => x.id); });
  await p.evaluate(() => { setInterval(() => { const j = window.__juego(); if (!j) return; j.heroe.vida = Math.max(j.heroe.vida, j.heroe.vidaMax * 0.7); j.heroe.mana = 1e4; j.heroe.recargas = {}; }, 150); });
  const reloj = async (s) => { const t0 = await p.evaluate(() => window.__juego().t); await p.waitForFunction(([a, q]) => window.__juego().t - a >= q, [t0, s], { timeout: 40000, polling: 40 }).catch(() => {}); };
  for (const z of Z) {
    let ok = false; for (let k = 0; k < 4 && !ok; k++) { await p.evaluate((q) => window.__ir(q), z); await p.waitForTimeout(4500); ok = await p.evaluate((q) => window.__juego()?.zona?.id === q, z); } if (!ok) { console.log(z, 'NO ENTRÓ'); continue; }
    await p.evaluate(() => { const j = window.__juego(), h = j.heroe; for (let q = 0; q < j.zona.explorado.length; q++) if (Math.random() < 0) j.zona.explorado[q] = 1; h.correr = true; }); 
    // andando: hacia adentro
    await p.evaluate(() => { const j = window.__juego(), h = j.heroe, m = j.monstruos.filter((m) => !m.dueno && !m.muerto).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0], o = m ?? { x: j.zona.W / 2, y: j.zona.H / 2 }; window.__meta = m; window.__mundo.caminarA(j, o.x, o.y); });
    await reloj(2.6); let f = `${D}/${z}_a.png`; await p.screenshot({ path: f }); caps.push(f);
    // la pelea
    await p.evaluate(() => { const j = window.__juego(), h = j.heroe, z = j.zona, L = j.monstruos.filter((m) => !m.dueno && !m.muerto); let mejor = null, n0 = 0; for (const m of L) { const n = L.filter((q) => Math.hypot(q.x - m.x, q.y - m.y) < 7).length; if (n > n0) { n0 = n; mejor = m; } } if (mejor) for (const [dx, dy] of [[3.4, 0], [0, 3.4], [-3.4, 0], [0, -3.4], [2.5, 2.5]]) { const x = mejor.x + dx, y = mejor.y + dy; if (!z.bloq[Math.floor(y) * z.W + Math.floor(x)]) { h.x = x; h.y = y; h.camino = null; h.destino = null; break; } } });
    await reloj(1.6);
    const habs = HB;
    for (let k = 0; k < 5; k++) { await p.evaluate(([H, k]) => { const j = window.__juego(), h = j.heroe, m = j.monstruos.filter((m) => !m.dueno && !m.muerto).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0]; if (!m) return; const id = k % 2 ? H[Math.floor(Math.random() * H.length)] : 'ataque'; try { window.__mundo.usarHabilidad(j, id, m.x, m.y, m, false); } catch { /* nada */ } }, [habs, k + 1]); await reloj(k === 4 ? 0.42 : 0.75); }
    f = `${D}/${z}_b.png`; await p.screenshot({ path: f }); caps.push(f); console.log(z, 'listo');
  }
  execFileSync('python3', ['-c', 'import sys\nfrom PIL import Image\nL=[Image.open(f).convert("RGB") for f in sys.argv[2:]]\nw=760;h=round(L[0].height*w/L[0].width);n=(len(L)+1)//2;o=Image.new("RGB",(w*2+4,(h+4)*n))\nfor i,im in enumerate(L): o.paste(im.resize((w,h),Image.LANCZOS),((i%2)*(w+4),(i//2)*(h+4)))\no.save(sys.argv[1])', `/tmp/requiem-pruebas/paseo/${et}.png`, ...caps]);
  console.log('errores', JSON.stringify(errs.slice(0, 6))); await b.close();
})();
