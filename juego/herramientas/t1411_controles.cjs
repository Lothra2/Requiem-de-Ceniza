// Héroe vivo (29 nov 2026): cuánto tarda en responder el héroe. Mide con el reloj de la página, cuadro a cuadro:
//  A) quieto, clic en el enemigo: del clic al arranque del golpe;
//  B) clic en el enemigo a mitad de un golpe: si sale el siguiente y cuánto después de terminar el que estaba;
//  C) el golpe normal pedido (botón Golpe del táctil, `__ui.tactilHab`) a mitad de un tiro de la cazadora: si sale y cuándo;
//  D) la tecla de una poción a mitad de un golpe: del pulso al trago.
// Uso: node juego/herramientas/t1411_controles.cjs <etiqueta> (`BANDERAS=__colaGolpeVieja` el antes). Imprime un JSON.
const { entrar } = require('./comun_pruebas.cjs');
const BAND = (process.env.BANDERAS || '').split(',').filter(Boolean);
const etq = process.argv[2] || 'ahora';
async function prep(p, clase) {
  if (BAND.length) await p.evaluate((bs) => { for (const k of bs) window[k] = true; }, BAND);
  await p.evaluate(() => window.__ir('a1_paramo')); await p.waitForTimeout(3000);
  await p.evaluate(async () => { const j = window.__juego(), h = j.heroe; h.vida = h.vidaMax = 1e6; h.d.agresivo = false;
    j.monstruos.forEach((o) => { o.vida = 0; o.muerto = true; o.tMuerto = 999; }); j.monstruos = [];
    // un registro por cuadro: cuándo cambia la acción del héroe y cuándo bebe
    window.__reg = []; let ant = ''; let antB = null, antT = 0;
    const paso = () => { const j = window.__juego(), h = j.heroe, b = h.bebio ? h.bebio.t : null; const nuevo = h.acc === 'atacar' && ant === 'atacar' && h.t < antT - 0.02; if (nuevo) window.__reg.push({ t: performance.now(), acc: 'fin' }); if (h.acc !== ant || b !== antB || nuevo) { window.__reg.push({ t: performance.now(), acc: h.acc, bebio: b !== antB }); ant = h.acc; antB = b; } antT = h.t; requestAnimationFrame(paso); };
    requestAnimationFrame(paso);
    window.__clics = []; addEventListener('mousedown', () => window.__clics.push(performance.now()), true); addEventListener('keydown', () => window.__clics.push(performance.now()), true); });
}
async function zombi(p, dx, dy) {
  return p.evaluate(async ([dx, dy]) => { const j = window.__juego(), h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts');
    j.monstruos.forEach((o) => { o.vida = 0; o.muerto = true; o.tMuerto = 999; });
    const m = M.crearMonstruo(D.MONSTRUOS.zombi, 5, h.x + dx, h.y + dy, 0, 0); m.vida = m.vidaMax = 1e9; m.cd = 1e9; m.estado = 'dormido'; m.vel = 0; j.monstruos.push(m); window.__zz = m; return true; }, [dx, dy]);
}
const clicZombi = async (p) => { const [x, y] = await p.evaluate(() => { const m = window.__zz; return window.__aPant(m.x, m.y); }); await p.mouse.move(x, y - 22); await p.mouse.down(); await p.waitForTimeout(40); await p.mouse.up(); };
const esperar = async (p, cond, ms = 3000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await p.evaluate(cond)) return true; await p.waitForTimeout(8); } return false; };
const reg = (p) => p.evaluate(() => ({ reg: window.__reg.slice(), clics: window.__clics.slice() }));
(async () => {
  const out = { etq };
  // ---- A y B, el berserker
  { const { b, p, errs } = await entrar('pc', 'berserker', 20); await prep(p, 'berserker'); await zombi(p, 0.9, 0.9); await p.waitForTimeout(500);
    const A = [];
    for (let k = 0; k < 5; k++) {
      await esperar(p, () => window.__juego().heroe.acc === 'quieto' && !window.__juego().heroe.objetivo, 4000); await p.waitForTimeout(300);
      await p.evaluate(() => { window.__reg.length = 0; window.__clics.length = 0; });
      await clicZombi(p); await p.waitForTimeout(600);
      const r = await reg(p), t0 = r.clics[0], at = r.reg.find((e) => e.acc === 'atacar' && e.t >= t0);
      A.push(at ? +(at.t - t0).toFixed(1) : null);
      await esperar(p, () => window.__juego().heroe.acc !== 'atacar', 3000); await p.evaluate(() => { window.__juego().heroe.objetivo = null; }); await p.waitForTimeout(400);
    }
    out.A_clic_a_golpe_ms = A;
    // B: un clic a mitad del golpe
    const B = [];
    for (let k = 0; k < 5; k++) {
      await p.evaluate(() => { window.__juego().heroe.objetivo = null; }); await esperar(p, () => window.__juego().heroe.acc === 'quieto', 4000); await p.waitForTimeout(300);
      await clicZombi(p);
      await esperar(p, () => { const h = window.__juego().heroe; return h.acc === 'atacar' && h.t > h.dur * 0.45; }, 3000);
      await p.evaluate(() => { window.__reg.length = 0; window.__clics.length = 0; });
      await clicZombi(p); await p.waitForTimeout(1500);
      const r = await reg(p), t0 = r.clics[0], fin = r.reg.find((e) => e.acc !== 'atacar' && e.t >= t0), sig = fin && r.reg.slice(r.reg.indexOf(fin) + 1).find((e) => e.acc === 'atacar');
      B.push(sig ? +(sig.t - fin.t).toFixed(1) : fin ? 'no salió' : 'sin fin');
      await p.evaluate(() => { window.__juego().heroe.objetivo = null; }); await p.waitForTimeout(800);
    }
    out.B_tras_el_golpe_ms = B;
    // D: la poción a mitad del golpe
    const Dm = [];
    for (let k = 0; k < 4; k++) {
      await p.evaluate(async () => { const j = window.__juego(), h = j.heroe, O = await import('/src/juego/objetos.ts'); const o = h.d.cinturon[0] ?? O.crearPocion?.('vida', 1); if (o) h.d.cinturon[0] = o; h.objetivo = null; });
      await esperar(p, () => window.__juego().heroe.acc === 'quieto', 4000); await p.waitForTimeout(200);
      await clicZombi(p); await esperar(p, () => { const h = window.__juego().heroe; return h.acc === 'atacar' && h.t > h.dur * 0.3; }, 3000);
      await p.evaluate(() => { window.__reg.length = 0; window.__clics.length = 0; });
      await p.keyboard.press('1'); await p.waitForTimeout(500);
      const r = await reg(p), t0 = r.clics[0], be = r.reg.find((e) => e.bebio && e.t >= t0), fin = r.reg.find((e) => e.acc !== 'atacar' && e.t >= t0);
      Dm.push(be ? { trago: +(be.t - t0).toFixed(1), antesDelFin: fin ? be.t <= fin.t : true } : 'no bebió');
      await p.evaluate(() => { window.__juego().heroe.objetivo = null; }); await p.waitForTimeout(800);
    }
    out.D_pocion_ms = Dm;
    out.errs1 = errs.slice(0, 3); await b.close(); }
  // ---- C: la cazadora, el golpe pedido a mitad de un tiro (sin nadie cerca: el tiro sale hacia donde mira)
  { const { b, p, errs } = await entrar('pc', 'cazadora', 20); await prep(p, 'cazadora');
    const C = [];
    for (let k = 0; k < 5; k++) {
      await esperar(p, () => window.__juego().heroe.acc === 'quieto', 4000); await p.waitForTimeout(300);
      await p.evaluate(() => { window.__ui.tactilHab = 'izq'; });
      await esperar(p, () => { const h = window.__juego().heroe; return h.acc === 'atacar' && h.t > h.dur * 0.5; }, 3000);
      await p.evaluate(() => { window.__reg.length = 0; window.__clics.length = 0; window.__clics.push(performance.now()); window.__ui.tactilHab = 'izq'; });
      await p.waitForTimeout(1500);
      const r = await reg(p), t0 = r.clics[0], fin = r.reg.find((e) => e.acc !== 'atacar' && e.t >= t0), sig = fin && r.reg.slice(r.reg.indexOf(fin) + 1).find((e) => e.acc === 'atacar');
      C.push(sig ? +(sig.t - fin.t).toFixed(1) : fin ? 'no salió' : 'sin fin');
    }
    out.C_golpe_tactil_en_tiro_ms = C;
    out.errs2 = errs.slice(0, 3); await b.close(); }
  console.log(JSON.stringify(out));
})();
