// El héroe que evoluciona con su equipo en el modo B (4 dic 2026, Rick: "cada pieza que se pone tiene que verse puesta"). Un
// héroe por nivel (1, 15, 30, 50, 80) con el equipo típico de ese nivel (arma de su clase, escudo si lo usa, casco, pecho,
// guantes, cinto y botas: común, mágico, raro, único y legendario), en el modo B. Espera a que el pintor del 3D tenga su reposo y su
// muñeco y saca el héroe en el mundo y el muñeco del inventario, y guarda qué pidió cada casilla al 3D (equipoParaB) para revisar
// que cada pieza llega. Uso: node juego/herramientas/t2951_equipo_niveles.cjs <etiqueta> [clases] [niveles]
// Salida: /tmp/requiem-pruebas/veraz/niveles/<etiqueta>/<clase>_<nivel>_{mundo,inv}.png y equipos.json
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
const ET = process.argv[2] || 'x', CLASES = (process.argv[3] || 'templario,arcanista,berserker').split(','), NIVELES = (process.argv[4] || '1,15,30,50,80').split(',').map(Number);
const OUT = '/tmp/requiem-pruebas/veraz/niveles/' + ET; fs.mkdirSync(OUT, { recursive: true });
const RAREZA = { 1: 'normal', 15: 'magico', 30: 'raro', 50: 'unico', 80: 'legendario' };
(async () => {
  const URL = (process.env.URL || 'http://127.0.0.1:5196/') + '?modo=b';
  const sitio = async () => { await p.evaluate(() => window.__ir('a2_dunas')); await p.waitForTimeout(5000);
    await p.evaluate(() => { const j = window.__juego(), z = j.zona, h = j.heroe; window.__sinNumeros = true; let mejor = null, md = 0; for (let y = 14; y < z.H - 14; y += 2) for (let x = 14; x < z.W - 14; x += 2) { let libre = true; for (let dy = -5; dy <= 5 && libre; dy++) for (let dx = -5; dx <= 5; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) { libre = false; break; } if (!libre) continue; let dd = 99; for (const o of z.objetos) dd = Math.min(dd, Math.hypot(o.cx - x, o.cy - y)); if (dd > md) { md = dd; mejor = [x, y]; } } h.x = mejor[0] + 0.5; h.y = mejor[1] + 0.5; h.camino = null; setInterval(() => { j.monstruos = []; h.vida = h.vidaMax; }, 500); }); };
  let { b, p, errs } = await entrar('pc', 'templario', 20, URL); await sitio();
  const reg = []; let totalFallas = 0;
  for (const clase of CLASES) for (const nivel of NIVELES) { let intento = 0; while (true) { try {
    const info = await p.evaluate(([clase, nivel, rz]) => {
      const T = window.__T, j = window.__juego(); const d = T.H.nuevoHeroe(clase, 'Prueba'); d.nivel = nivel; d.fue = d.des = d.ene = d.vit = 400;
      Math.random = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(clase.length * 977 + nivel * 31 + 7); // (el mismo equipo cada vez)
      const sirve = T.O.sirveA(clase), puso = {};
      const slots = nivel === 1 ? ['torso', 'pies'] : ['arma', 'izq', 'cabeza', 'torso', 'manos', 'cinturon', 'pies'];
      for (const sl of slots) {
        if (sl === 'izq' && (clase !== 'templario' || d.equipo.arma?.dosManos)) continue;
        const f = (bb) => bb.ranura === sl && sirve(bb) && (sl !== 'izq' || bb.familia === 'escudo');
        let o = null; for (let k = 0; k < 6 && !o; k++) { try { o = T.O.crearObjeto(nivel, rz, f); } catch { o = null; } if (o && o.base && T.D.BASES && !f(T.D.BASES.find((x) => x.id === o.base) ?? { ranura: sl })) o = null; }
        if (!o) continue; o.identificado = true; o.durab = o.durabMax; d.equipo[sl] = o; puso[sl] = [o.base, o.rareza, o.nombre?.[0]];
      }
      const h = j.heroe; h.d = d; j.d = d; window.__mundo.recalc(j);
      window.__firmaEsperada = T.H.firmaVisual(d); return { puso, vis: T.H.equipoVisual(d), b: T.H.equipoParaB(d) };
    }, [clase, nivel, RAREZA[nivel] ?? 'raro']);
    // esperar al pintor: el reposo hacia el sur y el muñeco de cerca
    const t0 = Date.now(); let listo = null;
    for (let i = 0; i < 400; i++) { await p.waitForTimeout(500); listo = await p.evaluate(() => { const P = window.__T.P, f = window.__juego().firma; if (f !== window.__firmaEsperada) return { q: false, m: false }; return { f: f.slice(0, 20), q: !!P.cuadrosDeFirma(f, 'quieto', 's') || f === 'base', m: !!P.cuadrosDeFirma(f, 'muneco21', 's') || !!P.cuadrosDeFirma(f, 'muneco14', 's') || f === 'base', pr: P.progresoPintura }; }); if (listo.q && listo.m) break; }
    const seg = ((Date.now() - t0) / 1000).toFixed(1);
    // (11 dic 2026: Esc sin nada abierto abre el menú de pausa, y con la pausa el mundo no anota su fuente ni la I abre el muñeco:
    //  la prueba daba "mundo: muneco:" de mentira. Se cierran los paneles a mano)
    await p.evaluate(() => { const u = window.__ui; if (u) { u.izq = null; u.der = null; u.mapa = false; u.confirmar = null; } }); await p.waitForTimeout(300);
    const q = await p.evaluate(() => { const h = window.__juego().heroe; h.dir = 's'; h.acc = 'quieto'; return window.__aPant(h.x, h.y); });
    // lo que escena.ts dibuja de verdad (render/heroe_veraz.ts): tiene que ser lo propio de esta firma, no la silueta ni otro rumbo
    let fuente = ''; for (let i = 0; i < 240; i++) { await p.waitForTimeout(250); fuente = await p.evaluate(() => { const h = window.__juego().heroe; h.dir = 's'; h.acc = 'quieto'; return window.__fuenteVeraz?.ult ?? ''; }); if (fuente === 'propio' || (await p.evaluate(() => window.__juego().firma === 'base'))) break; }
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${OUT}/${clase}_${nivel}_mundo.png`, clip: { x: q[0] - 60, y: q[1] - 105, width: 120, height: 120 } });
    // sin el arma viva (su fuego, su rayo y su luz, que tiñe al héroe del color del elemento), para separar el color del equipo del de su elemento
    await p.evaluate(() => { window.__sinDerrame = true; const c = window.__juego().heroe.c; window.__vivoT = c.vivo; c.vivo = null; }); await p.waitForTimeout(500);
    await p.screenshot({ path: `${OUT}/${clase}_${nivel}_mundo_sinviva.png`, clip: { x: q[0] - 60, y: q[1] - 105, width: 120, height: 120 } });
    await p.evaluate(() => { window.__sinDerrame = false; window.__juego().heroe.c.vivo = window.__vivoT; });
    await p.keyboard.press('i'); await p.waitForTimeout(1200);
    let muneco = ''; for (let i = 0; i < 120; i++) { muneco = await p.evaluate(() => window.__munecoFuente ?? ''); if (muneco === 'propio' || muneco === 'base') break; await p.waitForTimeout(250); }
    const r = await p.evaluate(() => window.__rectPanel('der'));
    // lo que lleva en las manos, contra lo que se mandó a pintar (el mundo y el muñeco salen de la misma firma)
    const manos = await p.evaluate(() => { const T = window.__T, j = window.__juego(), d = j.heroe.d, b = T.H.equipoParaB(d); return { izqLleva: !!d.equipo.izq, izqPinta: !!b.izq, arma: b.arma?.tipo, firmaOk: j.firma === T.H.firmaVisual(d), buffs: Object.keys(j.heroe.buffs || {}) }; });
    const fallas = []; if (fuente !== 'propio' && manos.firmaOk && (await p.evaluate(() => window.__juego().firma)) !== 'base') fallas.push('mundo:' + fuente); if (muneco !== 'propio' && muneco !== 'base') fallas.push('muneco:' + muneco); if (manos.izqLleva !== manos.izqPinta) fallas.push('escudo'); if (!manos.firmaOk) fallas.push('firma');
    info.fuente = fuente; info.muneco = muneco; info.manos = manos; info.fallas = fallas; if (fallas.length) { console.log('FALLA', clase, nivel, fallas.join(' ')); totalFallas++; }
    await p.screenshot({ path: `${OUT}/${clase}_${nivel}_inv.png`, clip: { x: r[0], y: r[1], width: r[2], height: Math.min(r[3], 300) } });
    await p.keyboard.press('i'); await p.waitForTimeout(300);
    reg.push({ clase, nivel, seg, ...info }); console.log(clase, nivel, 'listo en', seg, 's', JSON.stringify(info.puso));
    break;
  } catch (e) { if (++intento > 3) throw e; console.log('  (se cayó, otra vez)', String(e).slice(0, 90)); try { await b.close(); } catch { /* nada */ } ({ b, p, errs } = await entrar('pc', 'templario', 20, URL)); await sitio(); } } }
  fs.writeFileSync(OUT + '/equipos.json', JSON.stringify(reg, null, 1));
  console.log('fallas', totalFallas, 'errs', errs.filter((e) => !/404/.test(e)).slice(0, 3)); await b.close(); process.exit(totalFallas ? 1 : 0);
})();
