// Los dos encargos de los herreros jugados de principio a fin, con clics de verdad (30 nov 2026): hablarle al herrero en su
// pueblo, aceptar, ir a la zona, encontrar y matar al blanco, volver, entregar y cobrar el favor eligiendo la pieza.
//   m1o_yunque: Brannoc (a1_refugio), Gorm en las Galerías de la mina (a1_mina1), favor: forjar una pieza común en rara.
//   m2o_taladro: Barzin (a2_oasis), Hassur en las Ruinas del Sol (a2_ruinas), favor: abrir huecos.
// Uso: CHROMIUM=... URL=... node t2201_encargos.cjs [yunque,taladro] [pc|movil]. Capturas en /tmp/requiem-pruebas/encargos.
const fs = require('fs');
const { entrar } = require('./comun_pruebas.cjs');
const QUE = (process.argv[2] || 'yunque,taladro').split(','), vista = process.argv[3] || 'pc';
const OUT = `/tmp/requiem-pruebas/encargos/${vista}`; fs.mkdirSync(OUT, { recursive: true });
let fallas = 0;
const ok = (k, v, c) => { if (!c) { fallas++; console.log('FALLA', k, JSON.stringify(v)); } else console.log('ok', k, JSON.stringify(v)); };
const CASOS = {
  yunque: { id: 'm1o_yunque', npc: 'brannoc', pueblo: 'a1_refugio', zona: 'a1_mina1', nivel: 14, favor: 'forjar', ajustes: "d.misiones = { m1_hambre: 3, m1_campanas: 2, m1_pastor: 3 };",
    pieza: "bb.ranura === 'cabeza'", espera: (o) => o.rareza === 'raro' },
  taladro: { id: 'm2o_taladro', npc: 'barzin', pueblo: 'a2_oasis', zona: 'a2_ruinas', nivel: 22, favor: 'huecos',
    ajustes: "d.acto = 2; d.zona = 'a2_oasis'; d.viajes = ['a1_refugio', 'a2_oasis']; d.misiones = { m1_hambre: 3, m1_campanas: 3, m1_pastor: 3, m1o_yunque: 3, m2_saqueador: 3, m2_escarabajos: 3 };",
    pieza: "bb.ranura === 'torso' && bb.huecosMax >= 2", espera: (o) => o.huecos >= 2 },
};
(async () => {
  for (const q of QUE) {
    const C = CASOS[q];
    const { b, p, L, tap, errs } = await entrar(vista, 'berserker', C.nivel, process.env.URL, C.ajustes);
    const V = (f, a) => p.evaluate(f, a);
    const foto = (n) => p.screenshot({ path: `${OUT}/${q}_${n}.png` });
    // (un punto del lienzo, en puntos del aparato, a la página)
    const toqueLienzo = async (x, y) => { const q = await V(([x, y]) => { const c = document.getElementById('juego'), r = c.getBoundingClientRect(); return [r.left + x * r.width / c.width, r.top + y * r.height / c.height]; }, [x, y]);
      if (vista === 'pc') await p.mouse.click(q[0], q[1]); else await p.touchscreen.tap(q[0], q[1]); };
    const clicBoton = async (re) => {
      const r = await V((src) => { const re = new RegExp(src, 'i'); const e = Object.entries(window.__botonPos || {}).find(([k]) => re.test(k)); return e ? e[1] : null; }, re.source);
      if (!r) return false; await toqueLienzo(r[0] + r[2] / 2, r[1] + r[3] / 2); await p.waitForTimeout(500); return true;
    };
    // invulnerable (lo que se prueba es el encargo, no la pelea)
    await V(() => setInterval(() => { const h = window.__juego()?.heroe; if (h) h.vida = h.vidaMax; }, 50));
    const ir = async (zona) => { await V((z) => window.__ir(z), zona); await p.waitForFunction((z) => window.__juego()?.zona?.id === z, zona, { timeout: 60000 }); await p.waitForTimeout(2500); };
    const hablar = async () => {
      // el héroe junto al herrero y clic en él (camina y le habla)
      const pos = await V((id) => { const j = window.__juego(), n = j.npcs.find((x) => x.npc === id); if (!n) return null; j.heroe.x = n.x + 2; j.heroe.y = n.y + 2; j.heroe.camino = null; return [n.x, n.y]; }, C.npc);
      if (!pos) return false;
      await p.waitForTimeout(900);
      const s = await V(([x, y]) => window.__aPant(x, y - 0.6), pos);
      await tap(s[0], s[1] - 18);
      for (let i = 0; i < 20; i++) { await p.waitForTimeout(300); if (await V(() => window.__ui?.izq === 'dialogo')) return true; }
      return false;
    };
    await ir(C.pueblo);
    ok(`${q}_hablar`, C.npc, await hablar());
    const of = await V(() => ({ oferta: window.__ui.oferta, texto: window.__ui.dialogoTexto }));
    ok(`${q}_ofrece`, of, of.oferta === C.id);
    await foto('1_oferta');
    ok(`${q}_acepta_boton`, null, await clicBoton(/^Aceptar el encargo$/));
    const est1 = await V((id) => window.__juego().heroe.d.misiones[id], C.id);
    ok(`${q}_aceptado`, est1, est1 === 1);
    await clicBoton(/^Adiós$/);
    // la zona: el blanco tiene que estar
    await ir(C.zona);
    const blanco = await V((id) => { const m = window.__juego().monstruos.find((x) => x.misionUnico === id && !x.muerto); return m ? { x: m.x, y: m.y, nombre: m.nombre[0], vida: m.vidaMax, nivel: m.nivel, calidad: m.calidad } : null; }, C.id);
    ok(`${q}_blanco_en_la_zona`, blanco, !!blanco);
    if (!blanco) { await b.close(); continue; }
    // ¿se puede encontrar? distancia del blanco a la entrada y a la piedra de viaje
    const lejos = await V(([x, y]) => { const j = window.__juego(), h = j.heroe; return Math.round(Math.hypot(h.x - x, h.y - y)); }, [blanco.x, blanco.y]);
    console.log('blanco a', lejos, 'casillas de donde se entra');
    // el héroe a 3 casillas, lo de alrededor fuera, y a pegarle con clics
    await V(([x, y]) => { const j = window.__juego(), h = j.heroe, z = j.zona; for (const m of j.monstruos) if (!m.dueno && !m.misionUnico && Math.hypot(m.x - x, m.y - y) < 18) { m.vida = 0; m.muerto = true; m.tMuerto = 999; }
      for (let r = 2; r < 6; r++) for (let a = 0; a < 16; a++) { const X = x + Math.cos(a / 16 * 6.283) * r, Y = y + Math.sin(a / 16 * 6.283) * r; if (!z.bloq[Math.floor(Y) * z.W + Math.floor(X)]) { h.x = X; h.y = Y; h.camino = null; return; } } }, [blanco.x, blanco.y]);
    // (un arma de su nivel: con el hacha de salida el nivel 22 tardaba un minuto en tumbar a Hassur, que es lo que sería sin botín)
    await V(() => { const { O } = window.__T, j = window.__juego(), d = j.heroe.d; const o = O.crearObjeto(d.nivel, 'raro', (bb) => bb.ranura === 'arma' && !bb.dosManos && /hacha|espada|maza/.test(bb.familia || bb.id)); o.identificado = true; d.equipo.arma = o; window.__mundo.recalc(j); });
    await p.waitForTimeout(1200);
    await foto('2_blanco');
    let muerto = false;
    for (let i = 0; i < 300 && !muerto; i++) {
      const m = await V((id) => { const m = window.__juego().monstruos.find((x) => x.misionUnico === id); return m ? { s: window.__aPant(m.x, m.y), muerto: m.muerto } : null; }, C.id);
      if (!m || m.muerto) { muerto = true; break; }
      if (vista === 'pc') await p.mouse.click(L.l + m.s[0] * L.k, L.t + (m.s[1] - 20) * L.k); else await tap(m.s[0], m.s[1] - 20);
      await p.waitForTimeout(350);
    }
    ok(`${q}_blanco_muerto`, null, muerto);
    await p.waitForTimeout(1500);
    const est2 = await V((id) => window.__juego().heroe.d.misiones[id], C.id);
    const log = await V(() => (window.__mundo.registroDe?.(window.__juego()) || []).slice(-6).map((l) => (l.t ?? l.texto ?? l)[0] ?? JSON.stringify(l)));
    ok(`${q}_cumplido`, { est2, log }, est2 === 2);
    await foto('3_cumplido');
    // volver y entregar
    await ir(C.pueblo);
    ok(`${q}_hablar_vuelta`, null, await hablar());
    const ent = await V((id) => ({ est: window.__juego().heroe.d.misiones[id], favores: window.__juego().heroe.d.favores, texto: window.__ui.dialogoTexto }), C.id);
    ok(`${q}_entregado`, ent, ent.est === 3 && (ent.favores || []).some((f) => f.tipo === C.favor && f.npc === C.npc));
    await foto('4_entregado');
    // cobrar el favor: sin pieza que sirva primero (lo que dice), después con una en la bolsa
    ok(`${q}_opcion_favor`, null, await clicBoton(C.favor === 'forjar' ? /forjes una pieza/ : /abras huecos/));
    await p.waitForTimeout(500); await foto('5_favor_sin_pieza');
    const pieza = await V(([cond]) => { const { O } = window.__T, d = window.__juego().heroe.d; const f = new Function('bb', 'return ' + cond);
      const o = O.crearObjeto(d.nivel, 'normal', (bb) => f(bb)); o.rareza = 'normal'; o.huecos = 0; o.identificado = true;
      d.bolsa.push({ o, x: 7, y: 0, b: 0 }); return { uid: o.uid, nombre: o.nombre[0] }; }, [C.pieza]);
    await p.waitForTimeout(600);
    const cas = await V((uid) => (window.__favorCasillas || []).find((c) => c && c[2] === uid), pieza.uid);
    ok(`${q}_pieza_en_el_panel`, { pieza, cas }, !!cas);
    if (cas) { await toqueLienzo(cas[0], cas[1]); await p.waitForTimeout(500); await foto('6_confirmar'); ok(`${q}_confirmar`, null, await clicBoton(/^Sí$/)); }
    await p.waitForTimeout(600);
    const fin = await V((uid) => { const d = window.__juego().heroe.d, e = d.bolsa.find((q) => q.o.uid === uid) ?? d.bolsa[d.bolsa.length - 1]; return { rareza: e?.o.rareza, huecos: e?.o.huecos, nombre: e?.o.nombre[0], favores: (d.favores || []).length }; }, pieza.uid);
    ok(`${q}_favor_cobrado`, fin, C.espera(fin) && fin.favores === 0);
    await foto('7_cobrado');
    ok(`${q}_sin_errores`, errs.slice(0, 5), !errs.filter((e) => !/favicon|ERR_ABORTED/.test(e)).length);
    await b.close();
  }
  console.log(fallas ? `${fallas} FALLAS` : 'todo bien');
  process.exit(fallas ? 1 : 0);
})();
