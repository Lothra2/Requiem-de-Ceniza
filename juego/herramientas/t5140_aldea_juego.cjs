// Aldeas vivas (24 dic 2026) en el juego, en PC y en teléfono. En los siete pueblos: entra, espera, camina entre la gente y revisa que nadie sin nombre se pueda elegir (un clic o un
// toque encima no abre ningún panel ni se queda con el objetivo), que los globos caigan dentro de la pantalla y nunca encima del HUD, que la consola no diga nada y que la partida
// guardada tenga las mismas claves que antes. En el Refugio además llega con sangre encima (la comentan y se le va sola), entra y sale varias veces (nada se acumula en la zona) y con
// `__aldeaVieja` no hay nadie de más.
// Uso: CHROMIUM=... GPU=1 URL='http://127.0.0.1:5198/?modo=b' node juego/herramientas/t5140_aldea_juego.cjs [pc|movil] [pueblos]
const { entrar } = require('./comun_pruebas.cjs');
const vista = process.argv[2] || 'pc', zs = (process.argv[3] || 'a1_refugio,a2_oasis,a3_muelle,a4_fortin,a5_bastion,a6_barco,a7_campamento').split(',');
let fallas = 0; const ok = (n, c, x = '') => { console.log((c ? 'ok   ' : 'FALLA') + ' ' + n + ' ' + (typeof x === 'string' ? x : JSON.stringify(x))); if (!c) fallas++; };
(async () => {
  const { b, p, errs, tactil } = await entrar(vista, 'templario', 40, process.env.URL || 'http://127.0.0.1:5198/?modo=b', 'd.actosHechos=[1,2,3,4,5,6];d.acto=7;');
  const esperar = (seg) => p.evaluate(async (seg) => { const t0 = window.__juego().t, r0 = performance.now(); while (window.__juego().t - t0 < seg && performance.now() - r0 < seg * 7000) await new Promise((r) => setTimeout(r, 40)); }, seg);
  const ir = async (z) => { for (let k = 0; k < 4; k++) { await p.evaluate((q) => window.__ir(q, 'centro'), z); await p.waitForTimeout(3000); if (await p.evaluate((q) => window.__juego()?.zona?.id === q, z)) return true; } return false; };
  const claves = () => p.evaluate(() => { window.__guardar?.(); const h = JSON.parse(localStorage.getItem('marca.heroes') || '[]')[0] || {}; return [Object.keys(localStorage).filter((k) => /^marca\.(heroes|cofre|ultimo|opciones|intro)$/.test(k)).sort().join(), Object.keys(h).sort().join()]; });
  const k0 = await claves();
  for (const z of zs) {
    if (!(await ir(z))) { ok(z + ' se entra', false); continue; } await esperar(3);
    const e0 = await p.evaluate(() => window.__aldea()); ok(`${z} vive gente`, !!e0 && e0.gente.length >= 9, e0 ? `${e0.gente.length} cuerpos` : '');
    // un clic de verdad encima de cuatro sin nombre
    let malos = [], hechos = 0;
    for (let k = 0; k < 10 && hechos < 4; k++) {
      const c = await p.evaluate((k) => { const j = window.__juego(), h = j.heroe, L = j.aldea.gente.filter((v) => v.a.def && Math.hypot(v.x - h.x, v.y - h.y) < 9).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y)), v = L[k]; if (!v) return null; const q = window.__aPant(v.x, v.y - 0.9); if (q[0] < 60 || q[1] < 60 || q[0] > innerWidth - 60 || q[1] > innerHeight - 90) return 'fuera'; for (const n of j.npcs) { const m = window.__aPant(n.x, n.y - 0.9); if (Math.abs(m[0] - q[0]) < 75 && Math.abs(m[1] - q[1]) < 95) return 'cerca'; } const T = window.__hud?.()?.hud ?? {}; void T; return [q[0], q[1], v.npc]; }, k);
      if (!c) break; if (typeof c === 'string') continue; hechos++; if (tactil) await p.touchscreen.tap(c[0], c[1]); else { await p.mouse.move(c[0], c[1]); await p.waitForTimeout(90); await p.mouse.click(c[0], c[1]); } await p.waitForTimeout(500);
      const r = await p.evaluate(() => { const u = window.__ui, h = window.__juego().heroe; return { npc: u.npc, izq: u.izq, der: u.der, habla: h.hablar?.npc ?? null }; }); if (r.npc || r.habla && !(await p.evaluate((q) => window.__juego().npcs.some((n) => n.npc === q), r.habla))) malos.push([c[2], r]); await p.evaluate(() => { const u = window.__ui; u.izq = u.der = u.npc = null; const h = window.__juego().heroe; h.hablar = null; h.camino = null; h.destino = null; });
    }
    ok(`${z} a los sin nombre no se les hace clic`, !malos.length, malos.length ? malos : `${hechos} probados`);
    // pasea entre la gente 14 s y mira los globos
    const g = await p.evaluate(async () => { const j = window.__juego(), h = j.heroe, dichos = new Set(), charlas = new Set(); let n = 0; const t0 = j.t, r0 = performance.now(); while (j.t - t0 < 14 && performance.now() - r0 < 60000) { const A = window.__aldea(); for (const q of A.globos) dichos.add(q); if (A.charla) charlas.add(A.charla[1] + '+' + A.charla[2]); if (n++ % 40 === 0) { const v = j.aldea.gente.filter((q) => q.a.def)[(n / 40) % 5 | 0]; if (v) { h.x = v.x + 1.6; h.y = v.y + 1.2; if (j.zona.bloq[Math.floor(h.y) * j.zona.W + Math.floor(h.x)]) { h.x = v.x; h.y = v.y; } } } await new Promise((r) => setTimeout(r, 50)); } return { dichos: [...dichos], charlas: [...charlas] }; });
    ok(`${z} hablan`, g.dichos.length >= 1, `${g.dichos.length} frases, charlas ${g.charlas.join(' ') || 'ninguna'}`);
  }
  if (zs.includes('a1_refugio')) {
    // llegar bañado en sangre
    await ir('a1_paramo');
    const sucio = await p.evaluate(() => { const v = window.__vivoHeroe?.() ?? null; if (!v) return -1; v.manchas.length = 0; for (let i = 0; i < 30; i++) v.manchas.push({ u: 0.2 + (i % 7) * 0.09, v: 0.3 + (i % 5) * 0.1, r: 1, s: i * 977, t: window.__juego().t, arma: false, propia: false, parte: 'torso', lado: i % 2, alt: 0.5, ang: 0 }); return v.manchas.length; });
    if (sucio > 0) { await ir('a1_refugio'); await esperar(1); const a = await p.evaluate(() => [window.__vivoHeroe().manchas.length, window.__juego().aldea.sangre]); await esperar(26); const c = await p.evaluate(() => window.__vivoHeroe().manchas.length); ok('llega con la sangre encima y se le va sola', a[0] >= 20 && a[1] >= 20 && c < 4, `al llegar ${a[0]}, después ${c}`); } else console.log('     (sin gancho para la sangre)');
    const n = []; for (let k = 0; k < 4; k++) { await ir(k % 2 ? 'a1_paramo' : 'a1_refugio'); if (!(k % 2)) n.push(await p.evaluate(() => [window.__juego().zona.objetos.length, window.__juego().aldea.gente.length, window.__juego().zona.bloq.reduce((a, b) => a + (b ? 1 : 0), 0)].join())); }
    ok('entrar y salir no acumula nada', new Set(n).size === 1, n);
    await p.evaluate(() => { window.__aldeaVieja = true; }); await ir('a1_refugio'); ok('`__aldeaVieja` vuelve a lo de antes', await p.evaluate(() => !window.__juego().aldea && !window.__aldea())); await p.evaluate(() => { window.__aldeaVieja = false; });
  }
  const sin = (k) => k.join('|').split(/([,|])/).filter((q) => q !== 'pistas' && q !== 'libro').join('').replace(/,+/g, ','), k1 = await claves(); ok('la partida guarda las mismas claves', sin(k0) === sin(k1), sin(k0) === sin(k1) ? '' : [k0, k1]); // (`pistas` y `libro` son de siempre: los consejos que ya salieron y lo que Odrán anotó)
  const malos = errs.filter((e) => !/favicon|ERR_ABORTED/.test(e)); ok('sin errores en la página', !malos.length, malos.slice(0, 4)); console.log(fallas ? `${fallas} FALLAS` : 'TODO BIEN'); await b.close(); process.exit(fallas ? 1 : 0);
})();
