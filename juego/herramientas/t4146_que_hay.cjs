// ¿Qué piezas pintan este punto de la pantalla? Va a la zona, al mismo punto que t4100 (o a una celda), y lista las piezas cuyo dibujo tiene
// alfa ahí, de la que se pinta primero a la última, con su celda, su huella y de qué paso salió.
// Uso: node juego/herramientas/t4146_que_hay.cjs <zona> <celdaX,celdaY | fuego | hito> <px,py en 1280x720> [más px,py...]
const { entrar } = require('./comun_pruebas.cjs');
const [zid, donde, ...pts] = process.argv.slice(2);
(async () => { const { b, p } = await entrar(process.env.VISTA || 'pc', 'templario', 30, process.env.URL || 'http://127.0.0.1:5190/?modo=b', "d.id = 'auditoria1';");
  await p.evaluate(() => { window.__labSinHud = true; setInterval(() => { const j = window.__juego && window.__juego(); if (!j?.heroe) return; j.heroe.vida = j.heroe.vidaMax; j.monstruos = j.monstruos.filter((m) => m.tipo === 'invocado'); }, 50); });
  await p.evaluate((z) => window.__ir(z), zid); await p.waitForFunction((z) => window.__estado() === 'juego' && window.__juego().zona.id === z, zid, { timeout: 30000 }); await p.waitForTimeout(1500);
  const celda = await p.evaluate((d) => { const j = window.__juego(), z = j.zona; z.explorado.fill(1); const libre = (x, y) => x > 0 && y > 0 && x < z.W && y < z.H && !z.bloq[(y | 0) * z.W + (x | 0)];
    const cerca = (x, y) => { for (let r = 0; r < 14; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; if (libre(x + dx, y + dy) && libre(x + dx + 1, y + dy) && libre(x + dx, y + dy + 1)) return [Math.floor(x + dx) + 0.5, Math.floor(y + dy) + 0.5]; } return [x, y]; };
    let q; if (d === 'fuego') { const FU = /fogata|hoguera|brasero|antorcha|candelabro|candelero|velas|farol|brasa|horno|fragua|caldero|lampara|linterna/; const fu = z.objetos.filter((o) => FU.test(o.id)).sort((a, b) => Math.hypot(a.cx - z.W / 2, a.cy - z.H / 2) - Math.hypot(b.cx - z.W / 2, b.cy - z.H / 2)); q = cerca(fu[0].cx + 2, fu[0].cy + 2); }
    else if (d === 'hito') { const o = z.objetos.find((o) => o.id === 'acto_hito'); q = cerca(o.cx + 7, o.cy + 7); } else { const [x, y] = d.split(',').map(Number); q = cerca(x, y); }
    j.heroe.x = q[0]; j.heroe.y = q[1]; return q; }, donde);
  await p.waitForTimeout(1500); console.log('héroe en', celda.join(','));
  for (const pt of pts) { const [x, y] = pt.split(',').map(Number);
    const r = await p.evaluate(async ([x, y]) => { const objetoMeta = window.__objetoMeta; const j = window.__juego(), z = j.zona, out = [], h = j.heroe, a = window.__aPant(h.x, h.y), b = window.__aPant(h.x + 1, h.y), e = (b[0] - a[0]) / 16; // (puntos de pantalla por punto del dibujo)
      for (const o of z.objetos) { const m = objetoMeta(o.id, o.v); if (!m || !m.f.length) continue; const q = m.f[0]; if (!q.img) continue; const [px, py] = window.__aPant(o.cx + 0.5, o.cy + 0.5); const lx = Math.floor((x - px) / e + q.ax), ly = Math.floor((y - py) / e + q.ay); if (lx < 0 || ly < 0 || lx >= q.w || ly >= q.h) continue;
        const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d'); g.drawImage(q.img, q.x + lx, q.y + ly, 1, 1, 0, 0, 1, 1); const d = g.getImageData(0, 0, 1, 1).data; if (d[3] < 40) continue;
        out.push([o.cx + o.cy + (o.hw + o.hh) / 2 - 1, o.id + '|' + o.v, o.cx, o.cy, o.hw + 'x' + o.hh, o.capa || '-', o.bloquea ? 'bloquea' : '', m.plano ? 'plano' : '', `rgba(${[...d]})`]); }
      return out.sort((a, b) => a[0] - b[0]); }, [x, y]);
    console.log(pt); for (const l of r) console.log('  ', l.join('  ')); }
  await b.close(); })().catch((e) => { console.log('FALLO', e.message.slice(0, 300)); process.exit(1); });
