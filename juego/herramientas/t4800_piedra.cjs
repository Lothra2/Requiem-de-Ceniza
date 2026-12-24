// «La piedra boca abajo» (24 dic 2026), de punta a punta: las huellas en su sitio y leídas con un clic de verdad, las preguntas, la misión del
// acto 5 con sus dos finales, los sueños, el reflejo, los que vinieron, levantarse una vez, el Libro, el epílogo, guardar y volver, y que con
// `__sinPiedra` no quede nada. Capturas en /tmp/requiem-pruebas/piedra/<vista>.
//   NODE_PATH=$(npm root -g) CHROMIUM=... GPU=1 URL="http://127.0.0.1:5193/?modo=b" node juego/herramientas/t4800_piedra.cjs [pc|movil] [partes separadas por coma]
const fs = require('fs');
const { entrar } = require('./comun_pruebas.cjs');
const vista = process.argv[2] || 'pc', TODAS = ['huellas', 'preguntas', 'mision', 'suenos', 'reflejo'], partes = (process.argv[3] || TODAS.join(',')).split(',');
const DIR = `/tmp/requiem-pruebas/piedra/${vista}`;
const fallos = [], out = {};
const mal = (s) => { fallos.push(s); console.log('  MAL', s); };

(async () => {
  fs.mkdirSync(DIR, { recursive: true });
  let S = null; // la sesión de ahora: { b, p, L, tap, errs, tactil }
  const errores = [];
  const abrir = async (clase, nivel, ajustes = '') => { if (S) await cerrar(); S = await entrar(vista, clase, nivel, undefined, ajustes); return S; };
  const cerrar = async () => { if (!S) return; errores.push(...S.errs); await S.b.close(); S = null; };
  const ev = (f, a) => S.p.evaluate(f, a);
  const foto = (n) => S.p.screenshot({ path: `${DIR}/${n}.png` });
  const t = () => ev(() => window.__juego().t);
  const esperarJuego = async (s) => { const t0 = await t(); for (let i = 0; i < 600 && (await t()) - t0 < s; i++) await S.p.waitForTimeout(80); };
  /** Sin pelea ni niebla: el héroe no muere y no queda nadie. */
  const limpiar = () => ev(() => { const j = window.__juego(), h = j.heroe; h.vida = h.vidaMax = 1e7; j.zona.oscuridad = Math.min(j.zona.oscuridad, 0.35); j.monstruos.forEach((o) => { if (!o.dueno) { o.vida = 0; o.muerto = true; o.tMuerto = 999; } }); });
  const ir = async (z, quedan = false) => { await ev((z) => window.__ir(z), z); for (let i = 0; i < 400 && !(await ev((z) => { const j = window.__juego(); return j && j.zona.id === z && window.__estado() === 'juego'; }, z)); i++) await S.p.waitForTimeout(100); await esperarJuego(1.2); if (!quedan) await limpiar(); };
  /** El héroe parado a unas casillas de un punto, a un costado en la pantalla (así no lo tapa), sobre piso libre. `lado`: 1 a la derecha, -1 a la izquierda. */
  const cerca = (x, y, r, lado = 1) => ev(([x, y, r, lado]) => {
    const j = window.__juego(), h = j.heroe, Z = j.zona;
    // (solo donde se llega caminando desde la puerta: en un bolsillo cerrado no hay camino hasta la pieza)
    const W = Z.W, vis = (window.__visitable ||= {}), kz = Z.id + Z.objetos.length + h.d.id; let al = vis[kz]; if (!al) { al = vis[kz] = new Uint8Array(W * Z.H); const e = Object.values(Z.entradas)[0], c = [Math.floor(e[1]) * W + Math.floor(e[0])]; al[c[0]] = 1; for (let k = 0; k < c.length; k++) { const i = c[k], a = i % W, b = (i / W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = a + dx, Y = b + dy, n = Y * W + X; if (X >= 0 && Y >= 0 && X < W && Y < Z.H && !al[n] && (Z.bloq[n] === 0 || Z.bloq[n] === 3)) { al[n] = 1; c.push(n); } } } }
    for (const q of [r, r + 1, r - 1, r + 2]) for (let k = 0; k < 16; k++) { const a = (lado > 0 ? -Math.PI / 4 : (3 * Math.PI) / 4) + (k % 2 ? lado : -lado) * Math.ceil(k / 2) * Math.PI / 8, X = x + Math.cos(a) * q, Y = y + Math.sin(a) * q, b = Z.bloq[Math.floor(Y) * Z.W + Math.floor(X)]; if (b === 0 && al[Math.floor(Y) * W + Math.floor(X)]) { h.x = Math.floor(X) + 0.5; h.y = Math.floor(Y) + 0.5; h.camino = null; h.destino = null; h.objetivo = null; h.usar = null; return true; } }
    return false;
  }, [x, y, r, lado]);
  /** El centro de la caja de clic de un objeto con esa etiqueta, en puntos de la página. */
  const cajaDe = (tag, id) => ev(([tag, id]) => { const l = window.__picks ? window.__picks() : []; const p = l.find((q) => q.tipo === 'objeto' && q.ref.tag === tag && (id === undefined || Object.values(q.ref.dato || {}).includes(id))); return p ? [(p.x0 + p.x1) / 2, (p.y0 + p.y1) / 2, p.x1 - p.x0, p.y1 - p.y0] : null; }, [tag, id]);
  const pagina = () => ev(() => ({ izq: window.__ui.izq, panel: window.__ui.paginaPanel, titulo: window.__ui.paginaTitulo, sub: window.__ui.paginaSub, texto: window.__ui.dialogoTexto }));

  /** Toca un botón por su texto (donde quedó dibujado). Devuelve [x, y, ancho, alto] en puntos de la página, o null si no está. */
  const boton = async (id) => {
    const c = await ev((id) => { const r = (window.__botonPos || {})[id], cv = document.getElementById('juego'), q = cv.getBoundingClientRect(); return r ? [q.left + (r[0] + r[2] / 2) * q.width / cv.width, q.top + (r[1] + r[3] / 2) * q.height / cv.height, r[2] * q.width / cv.width, r[3] * q.height / cv.height] : null; }, id);
    if (!c) return null; if (S.tactil) await S.p.touchscreen.tap(c[0], c[1]); else await S.p.mouse.click(c[0], c[1]); await S.p.waitForTimeout(220); return c;
  };
  /** Hablarle a alguien del pueblo con un clic (o toque) en su cuerpo. */
  const hablarle = async (n) => {
    await ev((n) => { window.__botonPos = {}; const j = window.__juego(), q = j.npcs.find((x) => x.npc === n), h = j.heroe, Z = j.zona; window.__ui.izq = null; for (const r of [3, 2.5, 3.5, 2]) for (let a = 0; a < 16; a++) { const X = q.x + Math.cos(a * 0.39 + 0.78) * r, Y = q.y + Math.sin(a * 0.39 + 0.78) * r; if (Z.bloq[Math.floor(Y) * Z.W + Math.floor(X)] === 0) { h.x = X; h.y = Y; h.camino = null; h.destino = null; return; } } }, n);
    await esperarJuego(0.7);
    for (let k = 0; k < 4; k++) {
      const c = await ev((n) => { const p = window.__picks().find((q) => q.tipo === 'npc' && q.ref.npc === n); return p ? [(p.x0 + p.x1) / 2, p.y0 * 0.45 + p.y1 * 0.55] : null; }, n); if (c) await S.tap(c[0], c[1]);
      for (let i = 0; i < 30; i++) { await S.p.waitForTimeout(100); if (await ev((n) => window.__ui.izq === 'dialogo' && window.__ui.npc === n, n)) { await S.p.waitForTimeout(250); return true; } }
    }
    mal(`${n}: el clic no abrió el diálogo`); return false;
  };
  /** Guardar, recargar la página y volver con Continuar. Devuelve si salió un sueño al volver. */
  const volver = async (saltar = true) => {
    await ev(() => window.__guardar()); await S.p.waitForTimeout(300); await S.p.reload(); for (let i = 0; i < 120; i++) { await S.p.waitForTimeout(400); if (await ev(() => window.__estado && window.__estado()) === 'menu') break; } await S.p.waitForTimeout(4200);
    let c = null; for (let i = 0; i < 100 && !c; i++) { c = await ev(() => window.__menuFilas && window.__menuFilas.continuar); if (!c) await S.p.waitForTimeout(200); } await S.tap(c[0], c[1]);
    let sueno = null; for (let i = 0; i < 160; i++) { await S.p.waitForTimeout(250); const e = await ev(() => [window.__estado(), window.__sueno ? window.__sueno() : null]); if (e[0] === 'cine') { sueno = e[1]; if (!saltar) return sueno; await S.p.keyboard.press('Escape'); } if (e[0] === 'juego') break; if (e[0] === 'menu' && i % 16 === 15) await S.tap(c[0], c[1]); }
    await esperarJuego(0.6); return sueno;
  };
  /** Clic en un objeto con esa etiqueta y ese dato hasta que se abra la página. */
  const leer = async (tag, dato) => {
    const o = await ev(([tag, dato]) => { const o = window.__juego().zona.objetos.find((q) => q.tag === tag && Object.entries(dato).every(([k, v]) => q.dato && q.dato[k] === v)); return o ? [o.cx, o.cy, o.id + '|' + o.v] : null; }, [tag, dato]); if (!o) return null;
    for (const lado of [1, -1]) {
      await cerca(o[0], o[1], 4, lado); await esperarJuego(0.9); await limpiar(); await S.p.waitForTimeout(250); // (los esqueletos del camposanto se levantan al pasar y un toque sobre uno es para pelear)
      const c = await ev(([tag, dato]) => { const p = window.__picks().find((q) => q.tipo === 'objeto' && q.ref.tag === tag && Object.entries(dato).every(([k, v]) => q.ref.dato[k] === v)); return p ? [(p.x0 + p.x1) / 2, (p.y0 + p.y1) / 2] : null; }, [tag, dato]); if (!c) continue;
      const antes = await ev(([x, y]) => ({ en: window.__picksEn(x, y), hud: (window.__toques || []).filter((u) => x >= u.r[0] && x <= u.r[0] + u.r[2] && y >= u.r[1] && y <= u.r[1] + u.r[3]).map((u) => u.id) }), c);
      await S.tap(c[0], c[1]); const tr = []; for (let i = 0; i < 60; i++) { await S.p.waitForTimeout(100); if ((await pagina()).izq === 'pagina') { await S.p.waitForTimeout(300); return { ...(await pagina()), pieza: o[2] }; } if (i % 12 === 0) tr.push(await ev(() => { const h = window.__juego().heroe; return [h.objetivo ? 'pelea ' + h.objetivo.def.id : '', h.usar ? h.usar.tag : '', +h.x.toFixed(1), +h.y.toFixed(1), h.acc, window.__estado(), window.__ui.izq, window.__ui.der]; })); }
      console.log('    (el toque no abrió)', await ev(() => window.__juego().heroe.d.id), tag, JSON.stringify(dato), o.join(' '), 'lado', lado, 'en', c.map(Math.round).join(','), JSON.stringify(antes), JSON.stringify(tr)); await foto(`falla_${tag}_${Object.values(dato).join('_')}_${lado}`);
    }
    return null;
  };

  // ------------------------------------------------------------------ 1 y 2. las huellas
  if (partes.includes('huellas')) {
    await abrir('templario', 40); out.huellas = {};
    const ZONAS = { a1_cementerio: ['lapida', 'pala', 'maren'], a2_nombres1: ['nombre'], a3_hundida1: ['agua'], a4_picos: ['volteadas'] };
    for (const [z, ids] of Object.entries(ZONAS)) {
      await ir(z);
      for (const id of ids) {
        const d = await ev((id) => { // está, sobre piso, se llega y no hay otra cosa con etiqueta encima
          const j = window.__juego(), Z = j.zona, os = Z.objetos.filter((o) => o.tag === 'huella' && o.dato.huella === id); if (!os.length) return null;
          const W = Z.W, H = Z.H, a = new Uint8Array(W * H), e = Object.values(Z.entradas)[0], q = [Math.floor(e[1]) * W + Math.floor(e[0])]; a[q[0]] = 1;
          for (let k = 0; k < q.length; k++) { const i = q[k], x = i % W, y = (i / W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy, n = Y * W + X; if (X >= 0 && Y >= 0 && X < W && Y < H && !a[n] && (Z.bloq[n] === 0 || Z.bloq[n] === 3)) { a[n] = 1; q.push(n); } } }
          const o = os[0]; let llega = false; for (let b = -2; b <= 2; b++) for (let c = -2; c <= 2; c++) if (a[(Math.round(o.cy) + b) * W + Math.round(o.cx) + c]) llega = true;
          const encima = Z.objetos.filter((p) => p.tag && p.tag !== 'huella' && Math.abs(p.cx - o.cx) < (p.hw + o.hw) / 2 && Math.abs(p.cy - o.cy) < (p.hh + o.hh) / 2).map((p) => p.id);
          const des = (Z.lugares || []).find((l) => l.papel === 'desvio');
          return { n: os.length, cx: o.cx, cy: o.cy, llega, encima, desvio: des ? +Math.hypot(des.cx - o.cx, des.cy - o.cy).toFixed(1) : null };
        }, id);
        if (!d) { mal(`${z}: falta la huella ${id}`); continue; }
        if (!d.llega) mal(`${z}: no se llega a ${id}`); if (d.encima.length) mal(`${z}: ${id} cayó sobre ${d.encima}`);
        await cerca(d.cx, d.cy, 5); await limpiar(); await esperarJuego(1.4); await foto(`huella_${id}_1`);
        let c = null; for (let i = 0; i < 20 && !(c = await cajaDe('huella', id)); i++) await S.p.waitForTimeout(150);
        if (!c) { mal(`${id}: sin caja de clic`); continue; }
        if (vista === 'pc') { await S.p.mouse.move(S.L.l + c[0] * S.L.k, S.L.t + c[1] * S.L.k); await S.p.waitForTimeout(250); if (id === 'lapida') await foto('huella_lapida_2_raton'); }
        await S.tap(c[0], c[1]);
        let pg = null; for (let i = 0; i < 80; i++) { await S.p.waitForTimeout(100); pg = await pagina(); if (pg.izq === 'pagina') break; }
        if (pg.izq !== 'pagina') { mal(`${id}: el clic no abrió la página`); continue; }
        await S.p.waitForTimeout(350); await foto(`huella_${id}_3_pagina`);
        const leida = await ev((id) => (window.__juego().heroe.d.huellas || []).filter((q) => q === id).length, id); if (leida !== 1) mal(`${id}: quedó anotada ${leida} veces`);
        // la Marca espera a que se cierre la página y habla a los dos segundos
        await esperarJuego(2.6); const antes = await ev(() => (window.__juego().ecos || []).length);
        await S.p.keyboard.press('Escape'); await esperarJuego(1.2); const aun = await ev(() => (window.__juego().ecos || []).length);
        let voz = 0; for (let i = 0; i < 40 && !voz; i++) { await S.p.waitForTimeout(100); voz = await ev(() => (window.__juego().ecos || []).filter((e) => e.sigue).length); }
        await esperarJuego(1.2); await foto(`huella_${id}_4_marca`);
        const marca = await ev((id) => { const e = (window.__juego().ecos || []).find((q) => q.sigue); return e ? e.txt[0] : null; }, id);
        out.huellas[id] = { ...d, caja: c.map(Math.round), titulo: pg.titulo, panel: pg.panel, sub: pg.sub, marca, antes, aun };
        // leerla otra vez: misma página, sin otra línea de la Marca
        await esperarJuego(6); const n0 = await ev(() => window.__juego().heroe.d.huellas.length);
        await ev((id) => window.__usar(window.__juego().zona.objetos.find((o) => o.tag === 'huella' && o.dato.huella === id)), id); await S.p.waitForTimeout(300);
        const pg2 = await pagina(); if (pg2.titulo !== pg.titulo) mal(`${id}: la segunda lectura no abre igual`);
        await S.p.keyboard.press('Escape'); await esperarJuego(3); if (await ev(() => (window.__juego().ecos || []).some((e) => e.sigue && e.t < 3))) mal(`${id}: la Marca volvió a hablar al releerla`);
        if (await ev(() => window.__juego().heroe.d.huellas.length) !== n0) mal(`${id}: se anotó dos veces`);
      }
      // volver a entrar: siguen en el mismo sitio y no se duplican
      const s1 = await ev(() => JSON.stringify(window.__juego().zona.objetos.filter((o) => o.tag === 'huella').map((o) => [o.id, o.cx, o.cy]))); await ir('a1_refugio'); await ir(z);
      const s2 = await ev(() => JSON.stringify(window.__juego().zona.objetos.filter((o) => o.tag === 'huella').map((o) => [o.id, o.cx, o.cy]))); if (s1 !== s2) mal(`${z}: al volver a entrar cambian (${s1} / ${s2})`);
    }
  }

  // ------------------------------------------------------------------ 3. las preguntas
  if (partes.includes('preguntas')) {
    await abrir('arcanista', 40); out.preguntas = {};
    const TIENEN = { 1: ['odran', 'lys', 'tomas', 'brannoc', 'ysolde'], 2: ['nahla', 'cartografo', 'ysolde'], 3: ['oya', 'tlalli', 'ixel', 'ysolde'], 4: ['sigrun', 'hakon', 'vigdis', 'nino_nieve', 'ysolde'], 5: ['lys', 'brannoc', 'auren', 'odran'] };
    const pide = { 1: 'lapida', 2: 'nombre', 3: 'agua', 4: 'volteadas', 5: 'lapida' }, PUEBLO = { 1: 'a1_refugio', 2: 'a2_oasis', 3: 'a3_muelle', 4: 'a4_fortin', 5: 'a5_bastion' };
    for (const acto of [1, 2, 3, 4, 5]) {
      await ir(PUEBLO[acto]);
      const gente = await ev(() => window.__juego().npcs.map((n) => n.npc)); out.preguntas[acto] = {};
      for (const con of [false, true]) {
        await ev(([con, h]) => { window.__juego().heroe.d.huellas = con ? [h] : []; }, [con, pide[acto]]);
        for (const n of gente) {
          await ev((n) => { window.__botonPos = {}; const j = window.__juego(), q = j.npcs.find((x) => x.npc === n); j.heroe.x = q.x + 1; j.heroe.y = q.y + 1; j.heroe.camino = null; window.__hablar(n); }, n); await S.p.waitForTimeout(260);
          // (el que tiene un encargo por ofrecer lo ofrece primero: con «Ahora no» se llega a lo de siempre)
          for (let k = 0; k < 3 && await ev(() => !!(window.__botonPos || {})['Ahora no'] && !!window.__ui.oferta); k++) { await boton('Ahora no'); await ev(() => { window.__botonPos = {}; }); await S.p.waitForTimeout(200); }
          const hay = await ev(() => !!(window.__botonPos || {})['Preguntar por la piedra']);
          if (!con) { if (hay) mal(`${n} en el acto ${acto}: sale la pregunta sin haber leído la huella`); continue; }
          if (hay !== TIENEN[acto].includes(n)) mal(`${n} en el acto ${acto}: ${hay ? 'sale' : 'no sale'} la pregunta`);
          if (!hay) { out.preguntas[acto][n] = null; continue; }
          await foto(`preg_${acto}_${n}_1`);
          const c = await boton('Preguntar por la piedra'); if (S.tactil && c[3] < 43.5) mal(`${n}: la opción mide ${c[3].toFixed(1)} pt`);
          await foto(`preg_${acto}_${n}_2`);
          const r = await ev(() => ({ txt: window.__ui.dialogoTexto, piedra: window.__ui.piedra, bot: Object.keys(window.__botonPos || {}) }));
          out.preguntas[acto][n] = r.txt.slice(0, 46); if (r.piedra !== n) mal(`${n}: no contestó`);
          await boton('Hablar de otra cosa'); if (await ev(() => window.__ui.piedra)) mal(`${n}: no vuelve a lo de siempre`);
          await ev(() => { window.__ui.izq = null; });
        }
      }
    }
  }

  // ------------------------------------------------------------------ 4, 5 y 6. la misión del acto 5, con sus dos finales
  if (partes.includes('mision')) {
    out.mision = {};
    const ACTO5 = "d.misiones = { m1_hambre: 3, m1_campanas: 3, m1_abadesa: 3, m5_heraldo: 3 }; d.acto = 5; d.zona = 'a5_bastion'; d.pos = undefined; d.actosHechos = [1, 2, 3, 4]; d.heraldo = [1, 2, 3, 4]; d.heraldoMuerto = true; d.viajes = ['a1_refugio', 'a5_bastion']; d.suenos = 5;";
    for (const [k, opcion] of [['perdonar', 0], ['callar', 1]]) {
      await abrir('nigromante', 60, ACTO5); const R = (out.mision[k] = {}); await ir('a5_bastion');
      // Odrán la ofrece antes que nada, con su marca encima, y se acepta
      if (!await hablarle('odran')) continue;
      R.oferta = await ev(() => window.__ui.oferta); if (R.oferta !== 'm5t_piedra') mal(`${k}: Odrán ofrece ${R.oferta}`); await foto(`mision_${k}_1_pedido`);
      await boton('Aceptar el encargo'); await ev(() => { window.__ui.izq = null; }); if (await ev(() => window.__juego().heroe.d.misiones.m5t_piedra) !== 1) mal(`${k}: no quedó aceptada`);
      // en el camposanto: tres pistas, en el sitio de la huella, y ninguna pieza dos veces
      await ir('a1_cementerio');
      const ps = await ev(() => window.__juego().zona.objetos.filter((o) => o.capa === 'huella').map((o) => [o.id + '|' + o.v, o.tag, JSON.stringify(o.dato), o.cx, o.cy])); R.piezas = ps.length;
      if (ps.filter((q) => q[1] === 'pista').length !== 3) mal(`${k}: hay ${ps.filter((q) => q[1] === 'pista').length} pistas`); if (ps.filter((q) => /reventada/.test(q[0])).length !== 1 || ps.filter((q) => /lapida_rota/.test(q[0])).length !== 1) mal(`${k}: piezas repetidas ${JSON.stringify(ps)}`);
      // Vesperio ante la tumba de su madre dice lo suyo entero
      const f0 = await ev(() => (window.__juego().zona.fantasmas || []).map((f) => [f.id, f.x, f.y])); f0.sort((a) => (a[0] === 'v_madre' ? -1 : 1)); if (!f0.length || f0[0][0] !== 'v_madre' || f0.slice(1).some((q) => Math.hypot(q[1] - f0[0][1], q[2] - f0[0][2]) < 18)) mal(`${k}: fantasmas ${JSON.stringify(f0)}`);
      { const la = ps.find((q) => /lapida_rota/.test(q[0])); await cerca(la[3], la[4], 4); await limpiar(); await esperarJuego(1.6); await foto(`mision_${k}_2_tumba`); }
      if (opcion === 0) {
        await cerca(f0[0][1], f0[0][2], 4);
        for (let i = 0; i < 80; i++) { await esperarJuego(0.8); const g = await ev(() => { const f = window.__juego().zona.fantasmas[0]; return [f.estado, f.i]; }); if (i === 1) await foto('mision_vesperio'); if (g[0] === 'ido') break; }
        R.vMadre = await ev(() => (window.__juego().heroe.d.fantasmas || []).includes('v_madre')); if (!R.vMadre) mal('Vesperio no terminó de hablar'); if ((await ev(() => window.__ecosFinal().map((e) => e[0]))).some((e) => e.startsWith('En Santa Oria, de noche'))) mal('la línea de Vesperio del epílogo salió con este fantasma solo');
      }
      for (const i of [0, 1, 2]) {
        const r = await leer('pista', { i }); if (!r) { mal(`${k}: no se leyó la pista ${i}`); continue; }
        (R.pistas ??= []).push([r.pieza, r.texto.slice(0, 40)]); await foto(`mision_${k}_3_pista${i}`); await S.p.keyboard.press('Escape'); await S.p.waitForTimeout(150);
      }
      const est = await ev(() => { const j = window.__juego(), d = j.heroe.d, Z = j.zona, o = Z.objetos.find((q) => q.capa === 'huella' && /^cem2_lapida_nombre/.test(q.id) && q.dato.pista === 0); return { m: d.misiones.m5t_piedra, huellas: d.huellas, piedra: o && [o.v, Z.bloq[Math.round(o.cy) * Z.W + Math.round(o.cx)]] }; });
      if (est.m !== 2) mal(`${k}: con las tres pistas queda en ${est.m}`); if (!est.huellas.includes('lapida')) mal(`${k}: la misión no anota la tumba`); if (!est.piedra || est.piedra[0] !== 'pergamino' || est.piedra[1] !== 1) mal(`${k}: la piedra no quedó de pie (${JSON.stringify(est.piedra)})`);
      { const r = await leer('huella', { pista: 0 }); if (!r || !r.texto.startsWith('Le das la vuelta')) mal(`${k}: la piedra no se relee`); await foto(`mision_${k}_4_de_pie`); await S.p.keyboard.press('Escape'); }
      // la vuelta y la elección
      const antes = await ev(() => { const d = window.__juego().heroe.d; return { hab: d.puntosHab, at: d.puntosAtrib, vit: d.vit }; });
      await ir('a5_bastion'); await hablarle('odran'); await foto(`mision_${k}_5_eleccion`);
      const op = await ev(() => { const r = window.__ui.eleccion; return r; }); if (op !== 'm5t_piedra') mal(`${k}: no pregunta (${op})`);
      { // las opciones se dibujan sin texto en su botón: se tocan por su lugar
        const c = await ev((i) => { const cv = document.getElementById('juego'), q = cv.getBoundingClientRect(), P = window.__opcionesPos || []; const r = P[i]; return r ? [q.left + (r[0] + r[2] / 2) * q.width / cv.width, q.top + (r[1] + r[3] / 2) * q.height / cv.height, r[3] * q.height / cv.height] : null; }, opcion);
        if (!c) mal(`${k}: no encontré la opción ${opcion}`); else { if (S.tactil && c[2] < 43.5) mal(`${k}: la opción mide ${c[2].toFixed(1)} pt`); if (S.tactil) await S.p.touchscreen.tap(c[0], c[1]); else await S.p.mouse.click(c[0], c[1]); await S.p.waitForTimeout(400); }
      }
      await foto(`mision_${k}_6_hecho`);
      const des = await ev(() => { const d = window.__juego().heroe.d; return { m: d.misiones.m5t_piedra, dec: (d.decisiones || {}).piedra, el: (d.elecciones || {}).m5t_piedra, hab: d.puntosHab, at: d.puntosAtrib, vit: d.vit, txt: window.__ui.dialogoTexto }; });
      R.premio = [des.hab - antes.hab, des.at - antes.at, des.vit - antes.vit]; R.dec = des.dec; if (des.dec !== k || des.m !== 3 || des.el !== opcion) mal(`${k}: quedó ${JSON.stringify(des)}`);
      if (JSON.stringify(R.premio) !== JSON.stringify(opcion ? [0, 6, 0] : [1, 0, 7])) mal(`${k}: premio ${R.premio}`);
      if (await ev(() => window.__estado()) !== 'juego') mal(`${k}: el sueño no esperó a que se cerrara el diálogo`);
      await ev(() => { window.__ui.izq = null; }); for (let i = 0; i < 20 && await ev(() => window.__estado()) !== 'cine'; i++) await S.p.waitForTimeout(100);
      { const q = await ev(() => window.__sueno()); if (!q || q.n !== 4) mal(`${k}: al decidir no sale el sueño de la tapa (${JSON.stringify(q)})`); }
      for (let i = 0; i < 40 && await ev(() => window.__estado()) === 'cine'; i++) { await S.p.keyboard.press('Escape'); await S.p.waitForTimeout(250); }
      if (!await ev(() => window.__juego().heroe.d.suenoTapa)) mal(`${k}: el sueño de la tapa no quedó anotado`);
      // lo que dice Odrán después, y lo que contesta si se le pregunta
      await hablarle('odran'); for (let q = 0; q < 3 && await ev(() => !!window.__ui.oferta); q++) await boton('Ahora no'); R.despues = await ev(() => window.__ui.dialogoTexto); await foto(`mision_${k}_7_despues`); if (!R.despues.startsWith(opcion ? 'Escribo tu nombre' : 'Anoche no escribí')) mal(`${k}: Odrán dice «${R.despues.slice(0, 40)}»`);
      // la piedra al volver al camposanto en otra sesión
      await volver(); await ir('a1_cementerio'); { const r = await leer('huella', { pista: 0 }); R.piedra = r && [r.pieza, r.texto]; if (!r || !r.texto.startsWith(opcion ? 'Boca abajo otra vez' : 'Una piedra nueva')) mal(`${k}: la piedra después dice ${JSON.stringify(R.piedra)}`); await foto(`mision_${k}_8_piedra`); }
      await ev(() => { window.__ui.izq = 'misiones'; window.__ui.misionesActo = 5; window.__ui.origen = null; }); await S.p.waitForTimeout(300); await foto(`mision_${k}_9_lista`);
      await ev(() => { window.__ui.izq = null; });
    }
  }

  // ------------------------------------------------------------------ 7. los sueños: uno por carga, en orden, y cómo se ven
  if (partes.includes('suenos')) {
    out.suenos = {}; const MOMENTOS = [[2.4, 7.0, 12.98], [3.3, 6.6, 10.9], [1.8, 8.3, 11.9], [3.2, 7.1, 12.6], [2.9, 6.3, 11.6]];
    const mirar = async (n) => { for (const [i, t] of MOMENTOS[n].entries()) { await ev((t) => window.__cineT(t), t - 0.12); await S.p.waitForTimeout(vista === 'pc' ? 260 : 320); await foto(`sueno_${n + 1}_${i + 1}`); } };
    const HASTA4 = "d.acto = 4; d.zona = 'a4_fortin'; d.pos = undefined; d.actosHechos = [1, 2, 3]; d.viajes = ['a1_refugio', 'a4_fortin']; d.misiones = { m1_hambre: 3, m1_campanas: 3, m1_abadesa: 3 };";
    await abrir('monje', 40, HASTA4); // (al entrar salió el primero y la prueba común lo salta con Esc)
    const s0 = await ev(() => window.__juego().heroe.d.suenos); if (s0 !== 1) mal(`el primer sueño saltado cuenta ${s0}`);
    await ev(() => window.__sonar(0)); await S.p.waitForTimeout(500); await mirar(0); await S.p.keyboard.press('Escape'); await esperarJuego(0.3);
    for (const n of [1, 2, 3]) {
      const q = await volver(false); if (!q || q.n !== n) { mal(`carga ${n + 1}: sale ${JSON.stringify(q)}`); continue; }
      await mirar(n);
      // el segundo se deja llegar solo al final; los otros se saltan
      if (n === 1) { await ev(() => window.__cineT(13.2)); for (let i = 0; i < 60 && await ev(() => window.__estado()) === 'cine'; i++) await S.p.waitForTimeout(100); await S.p.waitForTimeout(250); await foto('sueno_despierta'); if (await ev(() => window.__estado()) !== 'juego') mal('el sueño no termina solo'); }
      else { await S.p.keyboard.press('Escape'); await S.p.waitForTimeout(300); }
      await esperarJuego(0.5); if (await ev(() => window.__juego().heroe.d.suenos) !== n + 1) mal(`carga ${n + 1}: quedó en ${await ev(() => window.__juego().heroe.d.suenos)}`);
    }
    { const q = await volver(false); if (q) mal(`la quinta carga soñó ${JSON.stringify(q)}`); out.suenos.quinta = q; }
    // el de la tapa, y todas las formas de saltar
    await ev(() => window.__sonar(4)); await S.p.waitForTimeout(700); await mirar(4); out.suenos.salta = [];
    const formas = [['Escape', () => S.p.keyboard.press('Escape')], ['espacio', () => S.p.keyboard.press(' ')], ['Enter', () => S.p.keyboard.press('Enter')], ['toque', () => S.tap(S.L.W / 2, S.L.H / 2)]];
    for (const [nom, f] of formas) { if (await ev(() => window.__estado()) !== 'cine') await ev(() => window.__sonar(1)); await S.p.waitForTimeout(1100); await f(); await S.p.waitForTimeout(400); const e = await ev(() => window.__estado()); out.suenos.salta.push([nom, e]); if (e !== 'juego') mal(`${nom} no salta el sueño (${e})`); }
    out.suenos.sonados = [...new Set(await ev(() => (window.__cineSonados || []).filter((q) => q.startsWith('sueno'))))].length;
    // no alcanzó el acto del que sigue, o la historia no empezó: nada
    await abrir('monje', 5, "d.suenos = 1; d.misiones = { m1_hambre: 1 };"); if (await ev(() => window.__juego().heroe.d.suenos) !== 1) mal('soñó el del acto 2 sin haber llegado');
    await abrir('monje', 5, "d.vioCarta1 = true; d.misiones = {};"); if (await ev(() => window.__juego().heroe.d.suenos)) mal('soñó sin haber hablado con Odrán');
  }

  // ------------------------------------------------------------------ 8. el agua: sin reflejo hasta perdonar, solo la brasa; Thor sí
  if (partes.includes('reflejo')) {
    out.reflejo = {}; await abrir('templario', 40, "d.suenos = 4; d.suenoTapa = true; d.misiones = { m1_hambre: 3, m1_campanas: 3, m1_abadesa: 3 }; d.acto = 3; d.actosHechos = [1, 2];");
    await ir('a3_pantano');
    // sitios pisables con el agua honda delante de los pies (hacia abajo en la pantalla): baldosas de agua a los tres lados, y sin nada alto delante
    const sitios = await ev(() => {
      const Z = window.__juego().zona, W = Z.W, agua = (tx, ty) => /agua/.test((Z.pisos[ty * Z.tw + tx] || {}).id || ''), cs = [];
      for (let ty = 1; ty < Z.th - 2; ty++) for (let tx = 1; tx < Z.tw - 2; tx++) if (agua(tx, ty) && agua(tx + 1, ty) && agua(tx, ty + 1) && agua(tx + 1, ty + 1)) for (const [a, b] of [[2, 2], [1, 1], [3, 3]]) { const x = tx * 5 + a, y = ty * 5 + b; if (Z.bloq[y * W + x] !== 0) continue; let alto = 0; for (const o of Z.objetos) { const pr = o.cx + o.cy - x - y, la = Math.abs((o.cx - o.cy) - (x - y)), g = o.hw + o.hh; if (pr > -1 && pr < 8 + g * 3 && la < 4 + g * 1.5) alto += g; } cs.push([alto, x, y]); }
      const van = []; for (const q of cs.sort((a, b) => a[0] - b[0])) if (van.length < 60 && van.every((v) => Math.hypot(v[0] - q[1], v[1] - q[2]) > 3)) van.push(q.slice(1)); return van;
    });
    let p0 = null; const parar = () => ev(([x, y]) => { const j = window.__juego(), h = j.heroe; h.x = x + 0.5; h.y = y + 0.5; h.camino = null; h.destino = null; h.dir = 'so'; for (const m of j.monstruos) if (m.dueno) { m.x = x + 3; m.y = y - 1.5; m.camino = null; } j.ecos = []; }, p0);
    const recorte = async (dx, dy, w, h) => { const c = await ev(() => { const h = window.__juego().heroe, [a, b] = window.__aPant(h.x, h.y); return [a, b, (window.__aPant(h.x + 1, h.y)[0] - a) / 16]; }); const v = S.p.viewportSize(), q = { x: c[0] + dx * c[2], y: c[1] + dy * c[2], width: w * c[2], height: h * c[2] }; return q.x < 0 || q.y < 0 || q.x + q.width > v.width || q.y + q.height > v.height ? null : S.p.screenshot({ clip: q }); };
    /** Cuánto cambia cada recorte contra el primero: puntos distintos y puntos rojo brasa. */
    const comparar = (b, um = 24) => ev(async ([b, um]) => { const im = async (s) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, i.width, i.height).data; }; const ks = Object.keys(b), A = await im(b[ks[0]]), r = {}; for (const k of ks.slice(1)) { const q = await im(b[k]); let n = 0, rojo = 0; for (let i = 0; i < q.length; i += 4) { const d = Math.abs(q[i] - A[i]) + Math.abs(q[i + 1] - A[i + 1]) + Math.abs(q[i + 2] - A[i + 2]); if (d > um) n++; if (d > um && q[i] > 150 && q[i] > q[i + 1] * 1.6 && q[i] > q[i + 2] * 2) rojo++; } r[k] = [n, rojo]; r.total = q.length / 4; } return r; }, [Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v.toString('base64')])), um]);
    // (el sitio: donde el pecho reflejado cae en agua limpia, sin matas ni postes delante. Se mira con el reflejo de siempre, con y sin él, con el tiempo quieto)
    await ev(() => { window.__juego().heroe.d.huellas = ['reflejo']; });
    for (const q of sitios) {
      p0 = q; await ev(() => { window.__camaraLenta = 1; }); await parar(); await limpiar(); await esperarJuego(1.1); await parar(); await ev(() => { window.__camaraLenta = 0.00001; window.__sinPiedra = true; window.__sinReflejoAgua = true; }); await S.p.waitForTimeout(260);
      const a = await recorte(-9, 30, 18, 24); if (!a || !await recorte(-30, 3, 60, 65)) { p0 = null; continue; } await ev(() => { window.__sinReflejoAgua = false; }); await S.p.waitForTimeout(260); const r = await comparar({ a, b: await recorte(-9, 30, 18, 24) }, 9); await ev(() => { window.__sinPiedra = false; });
      if (r.b[0] > r.total * 0.5) { out.reflejo.limpio = +(r.b[0] / r.total).toFixed(2); break; } p0 = null;
    }
    if (!p0) mal(`no encontré agua donde pararse en a3_pantano (${sitios.length} sitios)`);
    else {
      out.reflejo.sitio = p0;
      // con el tiempo quieto, el mismo sitio de cuatro maneras; la cuenta es de lo que cambia bajo los pies contra el agua sola
      const toma = async (n, f) => { await ev(f); await S.p.waitForTimeout(260); await foto(`reflejo_${n}`); return recorte(-30, 3, 60, 65); };
      const b = {}; b.agua = await toma('agua', () => { window.__sinReflejoAgua = true; }); b.sin = await toma('sin', () => { window.__sinReflejoAgua = false; window.__juego().heroe.d.decisiones = {}; });
      b.callar = await toma('callar', () => { window.__juego().heroe.d.decisiones = { piedra: 'callar' }; }); b.con = await toma('con', () => { window.__juego().heroe.d.decisiones = { piedra: 'perdonar' }; }); b.apagado = await toma('apagado', () => { window.__sinPiedra = true; window.__juego().heroe.d.decisiones = {}; });
      const dif = await comparar(b);
      out.reflejo.dif = dif;
      if (dif.sin[1] < 5 || dif.callar[1] < 5) mal(`sin reflejo no se ve la brasa (${JSON.stringify(dif)})`); if (dif.sin[0] * 2 > dif.con[0]) mal(`el cuerpo se refleja sin haber perdonado (${JSON.stringify(dif)})`); if (dif.con[1] > 4 && dif.con[1] >= dif.sin[1]) mal('con reflejo sigue la brasa sola'); if (dif.apagado[0] < dif.con[0] * 0.6) mal(`con __sinPiedra no se refleja como siempre (${JSON.stringify(dif)})`);
      // la primera vez que se ve entero lo dice, y una sola vez
      await ev(() => { window.__camaraLenta = 1; window.__sinPiedra = false; window.__juego().heroe.d.decisiones = {}; }); await parar(); await esperarJuego(0.4); await ev(() => { const j = window.__juego(); j.heroe.d.huellas = []; j.ecos = []; j.heroe.d.decisiones = { piedra: 'perdonar' }; }); await esperarJuego(1.4);
      const e1 = await ev(() => [(window.__juego().ecos || []).map((e) => e.txt[0]), window.__juego().heroe.d.huellas]); await foto('reflejo_eco'); if (!e1[0].some((q) => q.startsWith('En el agua hay alguien')) || !e1[1].includes('reflejo')) mal(`no dijo lo del agua (${JSON.stringify(e1)})`);
      await ev(() => { window.__juego().ecos = []; }); await esperarJuego(1.5); if (await ev(() => (window.__juego().ecos || []).length)) mal('lo del agua sale otra vez'); out.reflejo.eco = e1;
    }
  }

  await cerrar();
  console.log(JSON.stringify(out, null, 1)); console.log('errores', JSON.stringify([...new Set(errores)].slice(0, 6)));
  if (errores.length) fallos.push(`${errores.length} errores de consola`);
  console.log(fallos.length ? 'MAL\n' + fallos.join('\n') : 'BIEN');
  process.exit(fallos.length ? 1 : 0);
})();
