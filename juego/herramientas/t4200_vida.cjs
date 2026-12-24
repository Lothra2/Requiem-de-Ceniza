// La vida de los monstruos antes de la pelea (juego/vida_monstruos.ts): entra a cada zona, cuenta los quehaceres y saca una foto de cada clase con el héroe al lado sin que lo vean
// (`__ciegos`) y, con LEVANTA=1, la tira de cómo se levantan cuando los ven. Uso: node juego/herramientas/t4200_vida.cjs <etiqueta> [zonas] [clases]
//   VISTA=pc|movil|pc1080   N=1 (cuántas por clase y zona)   ANCHO=520 (del recorte)   Salida: /tmp/requiem-pruebas/vida/<etiqueta>/*.png y lamina.png
const { entrar } = require('./comun_pruebas.cjs'); const fs = require('fs'), { execFileSync } = require('child_process');
const et = process.argv[2] || 'x', zonas = (process.argv[3] || 'a1_paramo').split(','), clases = (process.argv[4] || 'come,desgarra,reza,fuego,charla,duerme,huesos,vela').split(','), VISTA = process.env.VISTA || 'pc', N = +(process.env.N || 1);
const DIR = '/tmp/requiem-pruebas/vida/' + et; fs.rmSync(DIR, { recursive: true, force: true }); fs.mkdirSync(DIR, { recursive: true });
(async () => {
  const { b, p, errs } = await entrar(VISTA, process.env.CLASE || 'templario', +(process.env.NIVEL || 30), process.env.URL || 'http://127.0.0.1:5190/?modo=b', "d.id = 'vida1';"); const an = +(process.env.ANCHO || 600);
  await p.evaluate(() => { window.__ciegos = true; window.__labSinHud = true; window.__sinNumeros = true; window.__sinGuardiaLuz = true; setInterval(() => { const j = window.__juego && window.__juego(); if (j?.heroe) { j.heroe.vida = j.heroe.vidaMax; j.mensajes && (j.mensajes.length = 0); } }, 60); });
  const out = [];
  for (const z of zonas) {
    for (let k = 0; k < 3; k++) { await p.evaluate((q) => window.__ir(q), z); try { await p.waitForFunction((q) => window.__estado() === 'juego' && window.__juego().zona.id === q, z, { timeout: 25000 }); break; } catch { /* otra vez */ } }
    await p.waitForTimeout(1500);
    const cu = await p.evaluate(() => { const j = window.__juego(); j.zona.explorado.fill(1); const c = {}; let n = 0; for (const m of j.monstruos) if (!m.dueno) { n++; const q = m.qh?.q ?? (m.estado === 'surgir' ? 'bajo tierra' : m.ronda ? 'ronda' : 'nada'); c[q] = (c[q] || 0) + 1; } return { n, c }; }); console.log(z, cu.n, JSON.stringify(cu.c));
    for (const q of clases) for (let n = 0; n < N; n++) {
      const pt = await p.evaluate(([q, n]) => { const j = window.__juego(), z = j.zona, l = j.monstruos.filter((m) => !m.muerto && m.qh?.q === q && (m.qh.voz || q === 'vela' || q === 'huesos' || q === 'desgarra')), m = l[n]; if (!m) return null; const Q = m.qh, fx = q === 'vela' ? m.x : Q.fx, fy = q === 'vela' ? m.y : Q.fy; let b = null, bd = 1e9;
        for (let r = 4.6; r < 7.5; r += 0.4) for (let a = 0; a < 24; a++) { const x = fx + Math.cos(a / 24 * 6.283) * r, y = fy + Math.sin(a / 24 * 6.283) * r, cx = x | 0, cy = y | 0; if (cx < 1 || cy < 1 || cx >= z.W || cy >= z.H || (z.bloq[cy * z.W + cx] & 3) === 1 || z.bloq[cy * z.W + cx] === 2) continue; const w = Math.min(Math.abs(a / 24 * 6.283 - 5.6), Math.abs(a / 24 * 6.283 - 2.45) + 0.2) + r * 0.3; if (w < bd) { bd = w; b = [x, y]; } }
        if (!b) return null; const h = j.heroe; h.x = b[0]; h.y = b[1]; h.camino = h.destino = h.objetivo = null; h.acc = 'quieto'; return { fx, fy, id: m.id, camp: m.camp, sp: j.monstruos.filter((o) => o.camp === m.camp).map((o) => o.def.sprite + ':' + (o.qh?.q ?? '-')).join(' ') }; }, [q, n]);
      if (!pt) continue; await p.waitForTimeout(1700);
      const foto = async (nom) => { const c = await p.evaluate(([x, y]) => { const c = document.getElementById('juego'), r = c.getBoundingClientRect(), q = window.__aPant(x, y), v = window.__vista ? window.__vista() : { W: c.width }; return [r.left + q[0] * r.width / v.W, r.top + q[1] * r.width / v.W, r.width, r.height]; }, [pt.fx, pt.fy]); const w = Math.min(an, c[2]), h = Math.min(an * 0.72, c[3]), x = Math.max(0, Math.min(c[2] - w, c[0] - w / 2)), y = Math.max(0, Math.min(c[3] - h, c[1] - h * 0.62)); await p.screenshot({ path: `${DIR}/${nom}.png`, clip: { x, y, width: w, height: h } }); out.push(nom); };
      await foto(`${z}_${q}${n}`); console.log('  ', q, pt.sp);
      if (process.env.LEVANTA) { await p.evaluate(() => { window.__ciegos = false; }); for (let k = 0; k < 5; k++) { await p.waitForTimeout(110); await foto(`${z}_${q}${n}_l${k}`); } await p.evaluate(([c]) => { window.__ciegos = true; const j = window.__juego(); j.monstruos = j.monstruos.filter((m) => m.camp !== c); }, [pt.camp]); }
    }
  }
  console.log('errores', [...new Set(errs)].filter((e) => !/404/.test(e)).slice(0, 4).map((e) => e.slice(0, 220))); await b.close();
  fs.writeFileSync(DIR + '/orden.json', JSON.stringify(out)); execFileSync('python3', ['-c', `
import json,sys,math
from PIL import Image, ImageDraw
D=sys.argv[1]; o=json.load(open(D+'/orden.json')); ims=[(n,Image.open(D+'/'+n+'.png').convert('RGB')) for n in o]
if ims:
    C=int(sys.argv[2]); w=max(i.width for _,i in ims); h=max(i.height for _,i in ims); L=Image.new('RGB',(C*w,math.ceil(len(ims)/C)*(h+16)),(20,18,16)); d=ImageDraw.Draw(L)
    for k,(n,i) in enumerate(ims): L.paste(i,((k%C)*w,(k//C)*(h+16)+16)); d.text(((k%C)*w+4,(k//C)*(h+16)+2),n,fill=(230,210,170))
    L.save(D+'/lamina.png'); print(L.size)
`, DIR, process.env.COLS || '3'], { stdio: 'inherit' });
})().catch((e) => { console.log('FALLO', e.message.slice(0, 400)); process.exit(1); });
