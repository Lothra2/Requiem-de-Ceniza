// Un jefe con su cuerpo 3D (render/jefe3d.ts) en su sala de verdad, peleando: una hoja de 12 cuadros por ataque, con el reloj del juego controlado.
//   CHROMIUM=... URL=http://127.0.0.1:5190/ node juego/herramientas/t5700_jefe3d.cjs <sprite> <etiqueta> [quieto,anda,<ataque>...|todos] [pc|movil]
//   Además de los ataques: `trans` (el cambio de fase) y `muere`.
//   sprite: jefe_abadesa, jefe_rey_sin_sombra, jefe_madre_cienaga, jefe_rey_escarcha, jefe_ozmaren, jefe_campana_ahoga, jefe_aun_saar. Las hojas: /tmp/requiem-pruebas/jefes3d/<etiqueta>/<ataque>.jpg
// El héroe es invulnerable y se queda quieto: sirve para ver, no para medir la pelea. BANDERAS=__jefes3dViejos saca los de antes. FASE=0|1|2, CADA=80 (ms entre cuadros).
process.env.BANDERAS = [process.env.BANDERAS, '__jefes3dSiempre'].filter(Boolean).join(',');
const { entrar } = require('./comun_pruebas.cjs'), fs = require('fs'), { execFileSync } = require('child_process');
(async () => {
  const [sprite, etq = 'ahora', pide = 'todos', vista = 'pc'] = process.argv.slice(2), DIR = `/tmp/requiem-pruebas/jefes3d/${etq}`, fase = +(process.env.FASE ?? 0), cada = +(process.env.CADA ?? 80); fs.mkdirSync(DIR, { recursive: true });
  process.on('unhandledRejection', (e) => { console.log('FALLA', String(e).slice(0, 300)); process.exit(1); });
  const { b, p, errs } = await entrar(vista, 'berserker', 30); const t0 = Date.now(), seg = () => ((Date.now() - t0) / 1000).toFixed(0) + ' s';
  const zona = await p.evaluate(async (sp) => { const { ZONAS } = await import('/src/mundo/actos.ts'), { MONSTRUOS } = await import('/src/datos/monstruos.ts'); return Object.keys(ZONAS).find((z) => ZONAS[z].jefe && MONSTRUOS[ZONAS[z].jefe]?.sprite === sp) ?? null; }, sprite); if (!zona) { console.log('no hay zona con', sprite); process.exit(1); }
  await p.evaluate((z) => { window.__ir(z); }, zona); await p.waitForFunction((z) => window.__juego()?.zona?.def?.id === z, zona, { timeout: 60000 }).catch(() => 0);
  const viejo = /__jefes3dViejos/.test(process.env.BANDERAS); if (!viejo) { const ok = await p.waitForFunction((s) => { const q = window.__jefe3d?.(); return q && (q.mal || q.listos.includes(s)); }, sprite, { timeout: 60000 }).then(() => p.evaluate(() => window.__jefe3d())).catch(() => null); console.log(zona, seg(), 'cuerpo', JSON.stringify(ok)); if (!ok || ok.mal) { await b.close(); process.exit(1); } }
  const hay = await p.evaluate(async (sp) => { const j = window.__juego(), h = j.heroe; window.__sinLluvia = true; const m = j.monstruos.find((x) => x.def.sprite === sp); if (!m) return null; j.monstruos = [m]; window.__m = m; h.vida = h.vidaMax = 1e7; h.mana = h.c.manaMax = 1e5; (h.d.thor ??= {}).descanso = 1e9; if (j.npcs) j.npcs.length = 0; window.__ZO = await import('/src/mundo/zona.ts'); m.estado = 'perseguir'; m.objetivo = h; return true; }, sprite); if (!hay) { console.log('no está el jefe en', zona); process.exit(1); }
  const poner = (d) => p.evaluate((d) => { const j = window.__juego(), h = j.heroe, m = window.__m, ZO = window.__ZO; let q = null; for (let r = d; r < d + 6 && !q; r += 0.5) for (let i = 0; i < 25 && !q; i++) { const a = 0.785 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.25, x = m.x + Math.cos(a) * r, y = m.y + Math.sin(a) * r; if (ZO.pasable(j.zona, x, y) && ZO.lineaLibre(j.zona, x, y, m.x, m.y)) q = [x, y]; } if (q) { h.x = q[0]; h.y = q[1]; } h.camino = null; h.destino = null; h.acc = 'quieto'; h.muerto = false; h.vida = h.vidaMax; m.estado = 'perseguir'; m.objetivo = h; }, d);
  await poner(4); await p.waitForTimeout(7000); const kit = await p.evaluate(() => window.__m.kit ? window.__m.kit.k.ataques.map((a) => a.id) : []); console.log('ataques', kit.join(','), seg());
  await p.clock.install(); await p.clock.pauseAt(new Date(Date.now() + 400)); for (let i = 0; i < 12; i++) await p.clock.runFor(40);
  const lista = pide === 'todos' ? ['quieto', ...kit] : pide.split(',');
  for (const q of lista) {
    await poner(q === 'anda' ? 9 : 4.5); await p.evaluate(([q, fase]) => { const j = window.__juego(), m = window.__m, e = m.kit; j.monstruos = [m]; if (!e) return; { const a = e.k.ataques.find((x) => x.id === q); if (a?.fases && !a.fases.includes(fase)) fase = a.fases[0]; } m.vida = m.vidaMax * (fase === 0 ? 1 : fase === 1 ? 0.6 : 0.25); e.at = null; e.trans = null; e.fase = fase; e.tFase = 10; if (e.hijos) e.hijos.length = 0; if (e.humos) e.humos.length = 0; e.hueco = 0; e.vul = 0; e.techoCd = 1e9; for (const a of e.k.ataques) e.cd[a.id] = a.id === q ? 0 : 1e9; if (q === 'quieto' || q === 'muere' || q === 'trans') { m.cd = 1e9; m.estado = 'alerta'; } if (q === 'trans') { m.estado = 'perseguir'; e.fase = 0; m.vida = m.vidaMax * 0.58; } if (q === 'muere') { m.vida = 1; window.__mundo.danar(j, m, { min: 1e6, max: 1e6, elem: 'fisico', deHeroe: true, fuente: j.heroe, sinFallo: true, critico: 0 }); } }, [q, fase]);
    const F = []; for (let i = 0; i < 12; i++) { for (let k = 0; k < Math.max(1, Math.round((q === 'quieto' || q === 'anda' ? 120 : cada * 1.8) / 40)); k++) await p.clock.runFor(40); const c = await p.evaluate(() => { const [x, y] = window.__aPant(window.__m.x, window.__m.y), r = document.querySelector('canvas').getBoundingClientRect(), k = window.__vista?.(); return [x, y, r.width, r.height, innerWidth, innerHeight, window.__m.kit?.at ? window.__m.kit.at.def.id + ' ' + window.__m.kit.at.fase : window.__m.acc]; }); const f = `${DIR}/_${q}_${i}.jpg`; await p.screenshot({ path: f, type: 'jpeg', quality: 88 }); F.push([f, c[6], c[0], c[1]]); }
    fs.writeFileSync(`${DIR}/_l.json`, JSON.stringify(F)); execFileSync('python3', ['-c', `
import json,sys
from PIL import Image, ImageDraw
F=json.load(open('${DIR}/_l.json')); W,H=440,340; o=Image.new('RGB',(W*4,H*3))
for i,(f,n,bx,by) in enumerate(F):
    a=Image.open(f).convert('RGB'); w,h=a.size; k=min(w,h)/720; cw,ch=int(560*k),int(433*k); mv='${vista}'!='pc'; x=(w-cw)//2 if mv else min(max(0,int(bx)-cw//2),w-cw); y=max(0,int(h*0.40)-ch//2) if mv else min(max(0,int(by)-int(ch*0.72)),h-ch); a=a.crop((x,y,x+cw,y+ch)).resize((W,H),Image.LANCZOS); ImageDraw.Draw(a).text((6,4),n,fill=(120,255,160)); o.paste(a,(W*(i%4),H*(i//4)))
o.save('${DIR}/${q}.jpg',quality=88)`]); for (const [f] of F) fs.unlinkSync(f); console.log(q, seg());
  }
  console.log('errores', JSON.stringify(errs.filter((x) => !/404/.test(x)).slice(0, 4))); await b.close();
})();
