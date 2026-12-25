// «La piedra boca abajo» (24 dic 2026), de punta a punta: las huellas en su sitio y leídas con un clic de verdad, las preguntas, la misión del
// acto 5 con sus dos finales, los sueños, el reflejo, los que vinieron, levantarse una vez, el Libro, el epílogo, guardar y volver, y que con
// `__sinPiedra` no quede nada. Capturas en /tmp/requiem-pruebas/piedra/<vista>.
//   NODE_PATH=$(npm root -g) CHROMIUM=... GPU=1 URL="http://127.0.0.1:5193/?modo=b" node juego/herramientas/t4800_piedra.cjs [pc|movil] [partes separadas por coma]
//   (URL con `modo=actual` y CASOS=1: la caída y el levantarse con el movimiento de antes)
const fs = require('fs');
const { entrar } = require('./comun_pruebas.cjs');
const vista = process.argv[2] || 'pc', TODAS = ['huellas', 'preguntas', 'mision', 'juntas', 'suenos', 'reflejo', 'vinieron', 'levantarse', 'dios', 'libro', 'guardar', 'apagado'], partes = (process.argv[3] || TODAS.join(',')).split(',');
const DIR = `/tmp/requiem-pruebas/piedra/${vista}`;
const fallos = [], out = {};
const mal = (s) => { fallos.push(s); console.log('  MAL', s); };

(async () => {
  fs.mkdirSync(DIR, { recursive: true });
  let S = null; // la sesión de ahora: { b, p, L, tap, errs, tactil }
  const errores = [];
  const abrir = async (clase, nivel, ajustes = '') => { if (S) await cerrar(); S = await entrar(vista, clase, nivel, undefined, ajustes); await S.p.addInitScript(() => { window.__sinResguardo = true; }); await S.p.evaluate(() => { window.__sinResguardo = true; }); /* (la placa de guardar una copia tapaba a la gente del pueblo) */ S.p.on('console', (m) => { if (/^no (se armó|cargó)/.test(m.text())) errores.push(m.text()); }); S.p.on('crash', () => { console.log('SIN MEMORIA: el sistema cerró la página'); process.exit(3); }); return S; };
  const cerrar = async () => { if (!S) return; errores.push(...S.errs); await S.b.close(); S = null; };
  const ev = (f, a) => S.p.evaluate(f, a);
  const foto = (n) => S.p.screenshot({ path: `${DIR}/${n}.png` });
  const t = () => ev(() => window.__juego().t);
  const esperarJuego = async (s) => { const t0 = await t(); for (let i = 0; i < 600 && (await t()) - t0 < s; i++) await S.p.waitForTimeout(80); };
  /** Sin pelea ni niebla: el héroe no muere y no queda nadie. */
  const limpiar = () => ev(() => { const j = window.__juego(), h = j.heroe; h.vida = h.vidaMax = 1e7; j.zona.oscuridad = Math.min(j.zona.oscuridad, 0.35); j.monstruos.forEach((o) => { if (!o.dueno) { o.vida = 0; o.muerto = true; o.tMuerto = 999; } }); });
  const ir = async (z, quedan = false) => { await ev((z) => window.__ir(z), z); for (let i = 0; i < 400 && !(await ev((z) => { const j = window.__juego(); return j && j.zona.id === z && window.__estado() === 'juego'; }, z)); i++) await S.p.waitForTimeout(100); await esperarJuego(1.2); if (!quedan) await limpiar(); };
  /** El héroe parado a unas casillas de un punto, a un costado en la pantalla (así no lo tapa), sobre piso libre. `lado`: 1 a la derecha, -1 a la izquierda, 0 más abajo. */
  const cerca = (x, y, r, lado = 1) => ev(([x, y, r, lado]) => {
    const j = window.__juego(), h = j.heroe, Z = j.zona;
    // (solo donde se llega caminando desde la puerta: en un bolsillo cerrado no hay camino hasta la pieza)
    const W = Z.W, vis = (window.__visitable ||= {}), kz = Z.id + Z.objetos.length + h.d.id; let al = vis[kz]; if (!al) { al = vis[kz] = new Uint8Array(W * Z.H); const e = Object.values(Z.entradas)[0], c = [Math.floor(e[1]) * W + Math.floor(e[0])]; al[c[0]] = 1; for (let k = 0; k < c.length; k++) { const i = c[k], a = i % W, b = (i / W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = a + dx, Y = b + dy, n = Y * W + X; if (X >= 0 && Y >= 0 && X < W && Y < Z.H && !al[n] && (Z.bloq[n] === 0 || Z.bloq[n] === 3)) { al[n] = 1; c.push(n); } } } }
    for (const q of [r, r + 1, r - 1, r + 2]) for (let k = 0; k < 16; k++) { const a = (lado > 0 ? -Math.PI / 4 : lado < 0 ? (3 * Math.PI) / 4 : Math.PI / 4) + (k % 2 ? lado || 1 : -(lado || 1)) * Math.ceil(k / 2) * Math.PI / 8, X = x + Math.cos(a) * q, Y = y + Math.sin(a) * q, b = Z.bloq[Math.floor(Y) * Z.W + Math.floor(X)]; if (b === 0 && al[Math.floor(Y) * W + Math.floor(X)]) { h.x = Math.floor(X) + 0.5; h.y = Math.floor(Y) + 0.5; h.camino = null; h.destino = null; h.objetivo = null; h.usar = null; return true; } }
    return false;
  }, [x, y, r, lado]);
  /** El centro de la caja de clic de un objeto con esa etiqueta, en puntos de la página. */
  const cajaDe = (tag, id) => ev(([tag, id]) => { const l = window.__picks ? window.__picks() : []; const p = l.find((q) => q.tipo === 'objeto' && q.ref.tag === tag && (id === undefined || Object.values(q.ref.dato || {}).includes(id))); return p ? [(p.x0 + p.x1) / 2, (p.y0 + p.y1) / 2, p.x1 - p.x0, p.y1 - p.y0] : null; }, [tag, id]);
  /** Espera a que las piezas de una huella tengan su dibujo (en el teléfono lo que está lejos de la puerta baja ya jugando; lo que arde sale del fuego nuevo, `claveAtlas`). Devuelve los segundos, o null si no llegó. */
  const seVe = async (id) => { const t0 = Date.now(); for (;;) { const f = await ev(async (id) => { let cl = (o) => o.id + '|' + o.v; try { cl = (await import('/src/render/lumbre_viva.ts')).claveAtlas; } catch { /* la compilada */ } const hay = new Set(window.__atlasVivos().map((x) => x[0])); return window.__juego().zona.objetos.filter((o) => o.tag === 'huella' && o.dato.huella === id).map((o) => window.__objetoMeta(...cl(o).split('|'))).map((m) => (m ? m.f[0].atlas : 'sin hornear')).filter((a) => !hay.has(a)); }, id); if (!f.length) return +((Date.now() - t0) / 1000).toFixed(1); if (Date.now() - t0 > 20000) { console.log('    (sin dibujo)', id, f.join(' ')); return null; } await S.p.waitForTimeout(150); } };
  const pagina = () => ev(() => ({ izq: window.__ui.izq, panel: window.__ui.paginaPanel, titulo: window.__ui.paginaTitulo, sub: window.__ui.paginaSub, texto: window.__ui.dialogoTexto }));

  /** Toca un botón por su texto (donde quedó dibujado). Devuelve [x, y, ancho, alto] en puntos de la página, o null si no está. */
  const boton = async (id) => {
    const c = await ev((id) => { const r = (window.__botonPos || {})[id], cv = document.getElementById('juego'), q = cv.getBoundingClientRect(); return r ? [q.left + (r[0] + r[2] / 2) * q.width / cv.width, q.top + (r[1] + r[3] / 2) * q.height / cv.height, r[2] * q.width / cv.width, r[3] * q.height / cv.height] : null; }, id);
    if (!c) return null; if (S.tactil) await S.p.touchscreen.tap(c[0], c[1]); else await S.p.mouse.click(c[0], c[1]); await S.p.waitForTimeout(220); return c;
  };
  /** Las opciones de una elección se dibujan sin texto en su botón: se tocan por su lugar. */
  const elegir = async (k, opcion) => {
    const c = await ev((i) => { const cv = document.getElementById('juego'), q = cv.getBoundingClientRect(), P = window.__opcionesPos || []; const r = P[i]; return r ? [q.left + (r[0] + r[2] / 2) * q.width / cv.width, q.top + (r[1] + r[3] / 2) * q.height / cv.height, r[3] * q.height / cv.height] : null; }, opcion);
    if (!c) { mal(`${k}: no encontré la opción ${opcion}`); return; } if (S.tactil && c[2] < 43.5) mal(`${k}: la opción mide ${c[2].toFixed(1)} pt`); if (S.tactil) await S.p.touchscreen.tap(c[0], c[1]); else await S.p.mouse.click(c[0], c[1]); await S.p.waitForTimeout(400);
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
    for (const lado of [1, -1, 0]) {
      await cerca(o[0], o[1], 4, lado); await esperarJuego(0.9); await limpiar(); await S.p.waitForTimeout(250); // (los esqueletos del camposanto se levantan al pasar y un toque sobre uno es para pelear)
      const c = await ev(([tag, dato]) => { const p = window.__picks().find((q) => q.tipo === 'objeto' && q.ref.tag === tag && Object.entries(dato).every(([k, v]) => q.ref.dato[k] === v)); return p ? [(p.x0 + p.x1) / 2, (p.y0 + p.y1) / 2] : null; }, [tag, dato]); if (!c) continue;
      // (en el teléfono el bloque de la Marca se queda con los toques: junto a un hito la cámara sube y lo que está a la altura de los pies cae ahí; se prueba desde otro lado, como haría cualquiera)
      if (S.tactil && lado && c[1] > S.L.H - (await ev(() => window.__marcaAlto || 0)) - 6) continue;
      const antes = await ev(([x, y]) => ({ en: window.__picksEn(x, y), hud: (window.__toques || []).filter((u) => x >= u.r[0] && x <= u.r[0] + u.r[2] && y >= u.r[1] && y <= u.r[1] + u.r[3]).map((u) => u.id) }), c);
      await S.tap(c[0], c[1]); const tr = []; for (let i = 0; i < 60; i++) { await S.p.waitForTimeout(100); if ((await pagina()).izq === 'pagina') { await S.p.waitForTimeout(300); return { ...(await pagina()), pieza: o[2] }; } if (i % 12 === 0) tr.push(await ev(() => { const h = window.__juego().heroe; return [h.objetivo ? 'pelea ' + h.objetivo.def.id : '', h.usar ? h.usar.tag : '', +h.x.toFixed(1), +h.y.toFixed(1), h.acc, window.__estado(), window.__ui.izq, window.__ui.der]; })); }
      console.log('    (el toque no abrió)', await ev(() => window.__juego().heroe.d.id), tag, JSON.stringify(dato), o.join(' '), 'lado', lado, 'en', c.map(Math.round).join(','), JSON.stringify(antes), JSON.stringify(tr)); await foto(`falla_${tag}_${Object.values(dato).join('_')}_${lado}`);
    }
    return null;
  };

  // ------------------------------------------------------------------ 1 y 2. las huellas
  if (partes.includes('huellas')) {
    // (con la misión de Nahla y la de Sigrun en marcha, que ponen lo suyo en las mismas zonas: nada les cae encima)
    await abrir('templario', 40, "d.misiones = { ...d.misiones, m2s_nombres: 1, m4_sangre: 1 };"); out.huellas = {};
    const ZONAS = { a1_cementerio: ['lapida', 'pala', 'maren'], a2_nombres1: ['nombre'], a3_hundida1: ['agua'], a4_picos: ['volteadas'] };
    for (const [z, ids] of Object.entries(ZONAS)) {
      await ir(z);
      { const q = await ev(() => { const os = window.__juego().zona.objetos, hu = os.filter((o) => o.tag === 'huella'), mi = os.filter((o) => o.dato && o.dato.mision); return [mi.length, Math.min(99, ...hu.flatMap((a) => mi.map((b) => +Math.hypot(a.cx - b.cx, a.cy - b.cy).toFixed(1))))]; }); if ((z === 'a2_nombres1' || z === 'a4_picos') && !q[0]) mal(`${z}: la otra misión no puso lo suyo`); if (q[1] < 4) mal(`${z}: algo de otra misión cae a ${q[1]} casillas de una huella`); out.huellas[z + ':misiones'] = q; }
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
        await cerca(d.cx, d.cy, 5); await limpiar(); await esperarJuego(1.4); d.seVe = await seVe(id); if (d.seVe === null) mal(`${id}: la pieza no se dibuja`); await foto(`huella_${id}_1`);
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
        await ev((id) => { const j = window.__juego(), h = j.heroe, d = (o) => Math.hypot(o.cx - h.x, o.cy - h.y); window.__usar(j.zona.objetos.filter((o) => o.tag === 'huella' && o.dato.huella === id).sort((a, b) => d(a) - d(b))[0]); }, id); await S.p.waitForTimeout(300); // (la pieza que tiene al lado: la tumba son dos y la otra puede quedar a más de 4,5 casillas, donde la página se cierra sola)
        const pg2 = await pagina(); if (pg2.izq !== 'pagina' || pg2.titulo !== pg.titulo) mal(`${id}: la segunda lectura no abre igual`);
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
      // (una vez en el Bastión y la otra en el Refugio, que está al lado del camposanto: Odrán vive en los dos)
      const pueblo = opcion ? 'a1_refugio' : 'a5_bastion'; await ir(pueblo); await hablarle('odran'); await foto(`mision_${k}_5_eleccion`);
      const op = await ev(() => { const r = window.__ui.eleccion; return r; }); if (op !== 'm5t_piedra') mal(`${k}: no pregunta (${op})`);
      await elegir(k, opcion);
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

  // ------------------------------------------------------------------ 4 bis. en la misma charla se cierra el acto y se decide por la piedra: primero el sueño, después el viaje
  if (partes.includes('juntas')) {
    await abrir('monje', 60, "d.misiones = { m1_hambre: 3, m1_campanas: 3, m1_abadesa: 3, m5_heraldo: 3, m5_dragon: 3, m5_ozmaren: 2, m5t_piedra: 2 }; d.acto = 5; d.zona = 'a5_bastion'; d.pos = undefined; d.actosHechos = [1, 2, 3, 4, 5]; d.heraldo = [1, 2, 3, 4]; d.heraldoMuerto = true; d.finalElegido = 'destruir'; d.huellas = ['lapida']; d.viajes = ['a1_refugio', 'a5_bastion']; d.suenos = 5;");
    await ir('a5_bastion'); await hablarle('auren'); if (await ev(() => window.__juego().heroe.d.misiones.m5_ozmaren) !== 3) mal('juntas: Auren no recibió la del acto');
    // (sin soltar la charla: al alejarse de Auren se cerraría y el viaje saldría solo)
    await ev(() => { const j = window.__juego(), n = j.npcs.find((q) => q.npc === 'odran'); j.heroe.x = n.x + 1; j.heroe.y = n.y + 1; j.heroe.camino = null; j.heroe.destino = null; window.__hablar('odran'); }); await S.p.waitForTimeout(400);
    if (await ev(() => window.__ui.eleccion) !== 'm5t_piedra') mal('juntas: Odrán no pregunta'); await elegir('juntas', 0);
    const d = await ev(() => { const d = window.__juego().heroe.d; return [d.misiones.m5t_piedra, (d.decisiones || {}).piedra, window.__estado()]; }); if (d[0] !== 3 || d[1] !== 'perdonar' || d[2] !== 'juego') mal(`juntas: quedó ${JSON.stringify(d)}`);
    await ev(() => { window.__ui.izq = null; }); for (let i = 0; i < 30 && await ev(() => window.__estado()) === 'juego'; i++) await S.p.waitForTimeout(100);
    const q = await ev(() => window.__sueno()); if (!q || q.n !== 4) mal(`juntas: no sale el sueño (${await ev(() => window.__estado())})`);
    for (let i = 0; i < 40 && await ev(() => window.__estado()) === 'cine'; i++) { await S.p.keyboard.press('Escape'); await S.p.waitForTimeout(250); }
    let z = ''; for (let i = 0; i < 300; i++) { await S.p.waitForTimeout(200); const r = await ev(() => [window.__estado(), window.__juego().zona.id]); z = r[1]; if (r[0] === 'juego' && z.startsWith('a6_')) break; }
    out.juntas = z; if (!z.startsWith('a6_')) mal(`juntas: después del sueño no viaja al acto 6 (sigue en ${z})`); await foto('juntas_acto6');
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
    for (const [nom, f] of formas) { if (await ev(() => window.__estado()) !== 'cine') await ev(() => window.__sonar(1)); for (let i = 0; i < 80 && await ev(() => ((window.__sueno() || {}).t || 0) < 0.8); i++) await S.p.waitForTimeout(100); await f(); for (let i = 0; i < 100 && await ev(() => window.__estado()) === 'cine'; i++) await S.p.waitForTimeout(100); const e = await ev(() => window.__estado()); out.suenos.salta.push([nom, e]); if (e !== 'juego') mal(`${nom} no salta el sueño (${e})`); }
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
    await ev(() => { window.__juego().heroe.d.huellas = ['reflejo']; }); let mejor = null;
    for (const q of sitios) {
      p0 = q; await ev(() => { window.__camaraLenta = 1; }); await parar(); await limpiar(); await esperarJuego(1.1); await parar(); await ev(() => { window.__camaraLenta = 0.00001; window.__sinPiedra = true; window.__sinReflejoAgua = true; }); await S.p.waitForTimeout(260);
      const a = await recorte(-9, 30, 18, 24), a2 = await recorte(-9, 5, 18, 18); if (!a || !a2 || !await recorte(-30, 3, 60, 65)) { p0 = null; continue; } await ev(() => { window.__sinReflejoAgua = false; }); await S.p.waitForTimeout(260);
      const r = await comparar({ a, b: await recorte(-9, 30, 18, 24) }, 9), r2 = await comparar({ a: a2, b: await recorte(-9, 5, 18, 18) }, 9), pecho = r.b[0] / r.total, pies = r2.b[0] / r2.total; await ev(() => { window.__sinPiedra = false; });
      // (y que las piernas también caigan en agua que se deje ver: con lentejas o muy a oscuras se compararía casi nada)
      if (pecho > 0.5 && (!mejor || pies > mejor.pies)) mejor = { p: q, pecho: +pecho.toFixed(2), pies: +pies.toFixed(2) }; p0 = null; if (mejor && mejor.pies > 0.2) break;
    }
    if (mejor) { p0 = mejor.p; out.reflejo.limpio = mejor; await ev(() => { window.__camaraLenta = 1; }); await parar(); await limpiar(); await esperarJuego(1.1); await parar(); await ev(() => { window.__camaraLenta = 0.00001; }); await S.p.waitForTimeout(260); }
    if (!p0) mal(`no encontré agua donde pararse en a3_pantano (${sitios.length} sitios)`);
    else {
      out.reflejo.sitio = p0;
      // con el tiempo quieto, el mismo sitio de cuatro maneras; la cuenta es de lo que cambia bajo los pies contra el agua sola
      // (y aparte las piernas, entre los pies y el pecho: hasta ahí no llega el resplandor de la brasa, así que sin perdonar no cambia nada)
      const piernas = {}, toma = async (n, f) => { await ev(f); await S.p.waitForTimeout(260); await foto(`reflejo_${n}`); piernas[n] = await recorte(-9, 5, 18, 18); return recorte(-30, 3, 60, 65); };
      const b = {}; b.agua = await toma('agua', () => { window.__sinReflejoAgua = true; }); b.sin = await toma('sin', () => { window.__sinReflejoAgua = false; window.__juego().heroe.d.decisiones = {}; });
      b.callar = await toma('callar', () => { window.__juego().heroe.d.decisiones = { piedra: 'callar' }; }); b.con = await toma('con', () => { window.__juego().heroe.d.decisiones = { piedra: 'perdonar' }; }); b.apagado = await toma('apagado', () => { window.__sinPiedra = true; window.__juego().heroe.d.decisiones = {}; });
      const dif = await comparar(b), dp = await comparar(piernas, 9);
      out.reflejo.dif = dif; out.reflejo.piernas = { sin: dp.sin[0], callar: dp.callar[0], con: dp.con[0], apagado: dp.apagado[0], total: dp.total };
      if (dif.sin[1] < 5 || dif.callar[1] < 5) mal(`sin reflejo no se ve la brasa (${JSON.stringify(dif)})`); if (dp.con[0] < dp.total * 0.05 || dp.sin[0] > dp.con[0] * 0.1 || dp.callar[0] > dp.con[0] * 0.1) mal(`el cuerpo se refleja sin haber perdonado, o no se refleja después (${JSON.stringify(out.reflejo.piernas)})`); if (dif.con[1] > 4 && dif.con[1] >= dif.sin[1]) mal('con reflejo sigue la brasa sola'); if (dif.apagado[0] < dif.con[0] * 0.6) mal(`con __sinPiedra no se refleja como siempre (${JSON.stringify(dif)})`);
      // la primera vez que se ve entero lo dice, y una sola vez
      await ev(() => { window.__camaraLenta = 1; window.__sinPiedra = false; window.__juego().heroe.d.decisiones = {}; }); await parar(); await esperarJuego(0.4); await ev(() => { const j = window.__juego(); j.heroe.d.huellas = []; j.ecos = []; j.heroe.d.decisiones = { piedra: 'perdonar' }; });
      // (solo cuando el agua lo muestra de cuerpo entero: si aquí la orilla le corta las piernas, se prueba en el sitio que sigue)
      let e1 = [[], []]; for (const q of [p0, ...sitios.filter((v) => v !== p0)].slice(0, 14)) { p0 = q; await parar(); await esperarJuego(1.1); e1 = await ev(() => [(window.__juego().ecos || []).map((e) => e.txt[0]), window.__juego().heroe.d.huellas]); out.reflejo.probados = (out.reflejo.probados || 0) + 1; if (e1[0].length) break; } await foto('reflejo_eco'); if (!e1[0].some((q) => q.startsWith('En el agua hay alguien')) || !e1[1].includes('reflejo')) mal(`no dijo lo del agua (${JSON.stringify(e1)})`);
      await ev(() => { window.__juego().ecos = []; }); await esperarJuego(1.5); if (await ev(() => (window.__juego().ecos || []).length)) mal('lo del agua sale otra vez'); out.reflejo.eco = e1;
    }
  }

  // ------------------------------------------------------------------ 9. la última fogata: con cinco, con dos y sin nadie
  const FINAL = "d.suenos = 4; d.suenoTapa = true; d.misiones = { m1_hambre: 3, m1_campanas: 3, m1_abadesa: 3 }; d.acto = 7; d.actosHechos = [1, 2, 3, 4, 5, 6];";
  /** Lo que decidió, para que vengan estos (y nadie más). */
  const decide = (quien, mas = {}) => ev(([q, mas]) => { const d = window.__juego().heroe.d; d.decisiones = { vigdis: q.includes('vigdis') ? 'salvar' : 'sacrificar', ...(q.includes('odran') ? { piedra: 'perdonar' } : {}), ...mas }; d.elecciones = { m1_reliquia: q.includes('tomas') ? 0 : 1, m2_nombres: q.includes('nahla') ? 0 : 1, m3_tunde: q.includes('oya') ? 0 : 1 }; }, [quien, mas]);
  const TODOS = ['odran', 'tomas', 'nahla', 'vigdis', 'oya'];
  if (partes.includes('vinieron')) {
    out.vinieron = {}; await abrir('templario', 66, FINAL + " d.id = 'ultima0';"); let vuelta = 0;
    for (const quien of [TODOS, ['tomas', 'oya'], []]) {
      const R = (out.vinieron[quien.length] = {}), k = `${quien.length} que vinieron`; await ir('a7_campamento'); await ev((n) => { window.__mundo.olvidarZonas(); const j = window.__juego(); j.heroe.d.id = 'ultima' + n; if (j.piedraFinal) j.piedraFinal.contigo = []; for (const q of Object.keys(j.heroe.buffs)) if (q.startsWith('vino_')) delete j.heroe.buffs[q]; window.__mundo.recalc(j); }, vuelta++); await decide(quien); await ir('a7_escaleras', true);
      const f = await ev(() => {
        const j = window.__juego(), z = j.zona, f = z.fogataPiedra; if (!f) return null; const W = z.W, a = new Int32Array(W * z.H).fill(-1), e = Object.values(z.entradas)[0], q = [Math.floor(e[1]) * W + Math.floor(e[0])]; a[q[0]] = 0; for (let k = 0; k < q.length; k++) { const i = q[k]; for (const d of [1, -1, W, -W]) if (a[i + d] < 0 && (z.bloq[i + d] === 0 || z.bloq[i + d] === 3)) { a[i + d] = a[i] + 1; q.push(i + d); } }
        const pf = new Int32Array(W * z.H).fill(-1), qf = [Math.floor(f.y + 2) * W + Math.floor(f.x + 2)]; pf[qf[0]] = 0; for (let k = 0; k < qf.length; k++) { const i = qf[k]; for (const d of [1, -1, W, -W]) if (pf[i + d] < 0 && (z.bloq[i + d] === 0 || z.bloq[i + d] === 3)) { pf[i + d] = pf[i] + 1; qf.push(i + d); } }
        const sa = z.salidas.find((s) => s.destino === 'a7_trono'), en = (x, y) => a[Math.floor(y) * W + Math.floor(x)] >= 0, b = z.entradas.salida_a7_trono;
        return { x: f.x, y: f.y, bajada: +Math.hypot(sa.cx - f.x, sa.cy - f.y).toFixed(1), npcs: j.npcs.map((n) => [n.npc, +n.x.toFixed(1), +n.y.toFixed(1), n.dir, en(n.x, n.y)]), faltas: Object.entries(f.faltas).map(([k, o]) => [k, o.tag || null, en(o.cx + 0.5, o.cy + 0.5)]), sigue: en(b[0], b[1]), cerca: j.monstruos.filter((m) => !m.dueno && m.estado !== 'perseguir' && pf[Math.floor(m.y) * W + Math.floor(m.x)] >= 0 && pf[Math.floor(m.y) * W + Math.floor(m.x)] < 24).length, fuegos: z.objetos.filter((o) => o.capa === 'fogata' && o.id === 'camp_fogata').length };
      });
      if (!f) { mal(`${k}: no hay fogata`); continue; } Object.assign(R, f);
      // (el mapa no los nombra hasta que se los encuentra: cuántas etiquetas salen con ellos y sin ellos)
      const enMapa = () => ev(async () => { const j = window.__juego(), n = j.npcs, r = []; for (const q of [n, []]) { j.npcs = q; window.__mapaEtiquetas = null; window.__ui.mapa = true; for (let i = 0; i < 200 && !window.__mapaEtiquetas; i++) await new Promise((s) => setTimeout(s, 30)); r.push(window.__mapaEtiquetas ? window.__mapaEtiquetas.puestas : -1); } window.__ui.mapa = false; j.npcs = n; return r[0] - r[1]; });
      R.mapaAntes = await enMapa(); if (R.mapaAntes) mal(`${k}: el mapa nombra a ${R.mapaAntes} antes de encontrarlos`);
      if (f.npcs.map((n) => n[0]).sort().join() !== [...quien].sort().join()) mal(`${k}: están ${f.npcs.map((n) => n[0])}`); if (f.faltas.filter((q) => q[1]).map((q) => q[0]).sort().join() !== TODOS.filter((q) => !quien.includes(q)).sort().join()) mal(`${k}: faltan ${JSON.stringify(f.faltas)}`);
      if (f.npcs.some((n) => !n[4]) || f.faltas.some((q) => !q[2])) mal(`${k}: a alguien no se llega`); if (!f.sigue) mal(`${k}: la fogata cierra la bajada`); if (f.bajada > 15) mal(`${k}: la fogata queda a ${f.bajada} de la bajada`); if (f.fuegos !== 1) mal(`${k}: ${f.fuegos} fuegos`); if (f.cerca) mal(`${k}: hay ${f.cerca} monstruos encima`);
      // (la prueba lo lleva de un salto desde la puerta: lo que lo vio allá no viene detrás)
      const posar = () => ev(([x, y]) => { const j = window.__juego(), h = j.heroe; j.monstruos = j.monstruos.filter((m) => m.dueno || Math.hypot(m.x - x, m.y - y) > 15 && m.estado !== 'perseguir'); h.vida = h.vidaMax; h.x = x + 0.4; h.y = y + 5; h.camino = null; h.destino = null; h.dir = 'n'; for (const m of j.monstruos) if (m.dueno) { m.x = h.x - 1.6; m.y = h.y; m.camino = null; } }, [f.x, f.y]);
      await posar(); await esperarJuego(2.6); await foto(`ultima_${quien.length}_1`); R.mapaDespues = await enMapa(); if (quien.length && !R.mapaDespues) mal(`${k}: el mapa no los nombra ni al encontrarlos`);
      // cada uno dice lo suyo, una sola opción, y viene contigo
      const stats = () => ev(() => { const h = window.__juego().heroe, c = h.c; return { vida: Math.round(h.vidaMax), fuego: Math.round(c.res.fuego), def: Math.round(c.def), regen: +c.regen_vida.toFixed(1), dano: +c.dano[1].toFixed(1) }; });
      R.antes = await stats(); R.dicen = {};
      for (const n of quien) {
        if (!await hablarle(n)) continue; const q = await ev((n) => ({ txt: window.__ui.dialogoTexto, bot: Object.keys(window.__botonPos || {}), con: window.__juego().piedraFinal.contigo.length, buff: window.__juego().heroe.buffs['vino_' + n], msg: window.__juego().mensajes.slice(-1)[0]?.txt }), n); R.dicen[n] = q.txt.slice(0, 40);
        if (!q.buff) mal(`${k}: ${n} no da su mejora`); await foto(`ultima_${quien.length}_2_${n}`);
        if (q.bot.some((b) => /Preguntar|Hablar de|Aceptar|Comprar/.test(b))) mal(`${k}: ${n} ofrece ${q.bot}`); const c = await boton('Adiós'); if (!c) mal(`${k}: ${n} sin «Adiós» (${q.bot})`); else if (S.tactil && c[3] < 43.5) mal(`${k}: «Adiós» mide ${c[3].toFixed(1)}`);
        await S.p.waitForTimeout(150); if (await ev(() => window.__ui.izq)) mal(`${k}: ${n} no se cierra`);
      }
      if (quien.length) { // hablarle otra vez repite y no suma; la fila los nombra
        const b0 = await ev(() => JSON.stringify(Object.keys(window.__juego().heroe.buffs).filter((q) => q.startsWith('vino_')))), v0 = await stats(); await hablarle(quien[0]); await ev(() => { window.__ui.izq = null; }); if (await ev(() => JSON.stringify(Object.keys(window.__juego().heroe.buffs).filter((q) => q.startsWith('vino_')))) !== b0 || JSON.stringify(await stats()) !== JSON.stringify(v0)) mal(`${k}: hablarle dos veces suma dos veces`);
        R.despues = v0; const a0 = R.antes; if (quien.includes('odran') && v0.vida < a0.vida * 1.05) mal(`${k}: Odrán no da vida`); if (quien.includes('tomas') && v0.fuego < Math.min(75, a0.fuego + 12)) mal(`${k}: Tomás no da resistencia`); if (quien.includes('nahla') && v0.def <= a0.def) mal(`${k}: Nahla no da defensa`); if (quien.includes('vigdis') && v0.regen < a0.regen + 14) mal(`${k}: Vigdis no cierra heridas`); if (quien.includes('oya') && v0.dano <= a0.dano) mal(`${k}: Oyá no da daño`);
        await posar(); await esperarJuego(1.2); await foto(`ultima_${quien.length}_3_fila`); if (!await ev(() => !!window.__hud().hud.contigo)) mal(`${k}: la fila no se dibuja`);
      }
      // y en el sitio de cada uno que no vino, lo suyo
      R.faltan = {}; for (const n of TODOS) if (!quien.includes(n)) { const r = await leer('huella', { falta: n }); if (!r) { mal(`${k}: no se lee lo de ${n}`); continue; } R.faltan[n] = r.texto.slice(0, 40); if (r.titulo !== 'Un sitio junto al fuego') mal(`${k}: ${n} se titula ${r.titulo}`); await foto(`ultima_${quien.length}_4_${n}`); await S.p.keyboard.press('Escape'); await S.p.waitForTimeout(150); }
      if (await ev(() => (window.__juego().heroe.d.huellas || []).length)) mal(`${k}: leer lo de quien no vino se anota como huella`);
      // salir y volver: los mismos en los mismos sitios, y siguen contigo
      await ir('a7_jardin', true); await ev(() => { window.__juego().monstruos.length = 0; }); const fuera = await ev(() => Object.keys(window.__juego().heroe.buffs).filter((q) => q.startsWith('vino_')).length); if (fuera !== quien.length) mal(`${k}: afuera quedan ${fuera} mejoras`); await ir('a7_escaleras', true);
      const g = await ev(() => { const j = window.__juego(); return [j.npcs.map((n) => [n.npc, +n.x.toFixed(1), +n.y.toFixed(1)]), j.zona.objetos.filter((o) => o.capa === 'fogata' && o.id === 'camp_fogata').length]; }); if (JSON.stringify(g[0]) !== JSON.stringify(f.npcs.map((n) => n.slice(0, 3))) || g[1] !== 1) mal(`${k}: al volver quedan ${JSON.stringify(g)}`);
      // morir y despertar no los echa; volver a cargar la partida, sí
      if (quien.length === 5) {
        await ev(() => { const j = window.__juego(), h = j.heroe; h.vida = 0; window.__mundo.danar(j, h, { min: 1e6, max: 1e6, elem: 'fuego', sinFallo: true }); }); await esperarJuego(0.4); if (!await ev(() => window.__juego().heroe.muerto)) mal('en las Escaleras no muere'); await S.p.waitForTimeout(4200); await S.p.keyboard.press('Escape'); for (let i = 0; i < 100 && await ev(() => window.__juego().heroe.muerto || window.__estado() !== 'juego'); i++) await S.p.waitForTimeout(150); await esperarJuego(0.6);
        const v = await ev(() => Object.keys(window.__juego().heroe.buffs).filter((q) => q.startsWith('vino_')).length); if (v !== 5) mal(`al despertar quedan ${v} mejoras`);
        await volver(); const w = await ev(() => [Object.keys(window.__juego().heroe.buffs).filter((q) => q.startsWith('vino_')).length, JSON.stringify(Object.keys(window.__juego().heroe.d)).includes('vino')]); if (w[0] || w[1]) mal(`al volver a cargar siguen ${JSON.stringify(w)}`); await ir('a7_escaleras', true); if (await ev(() => window.__juego().npcs.length) !== 5) mal('al volver a cargar no están');
      }
      // apagado: nada
      if (!quien.length) { await ir('a7_campamento'); await decide(TODOS); await ev(() => { window.__sinPiedra = true; window.__mundo.olvidarZonas(); }); await ir('a7_escaleras', true); const n = await ev(() => { const j = window.__juego(); return [j.npcs.length, !!j.zona.fogataPiedra, j.zona.objetos.filter((o) => o.capa === 'fogata' || o.capa === 'huella').length]; }); if (n[0] || n[1] || n[2]) mal(`con __sinPiedra queda ${JSON.stringify(n)}`); await ev(() => { window.__sinPiedra = false; }); }
    }
  }

  // ------------------------------------------------------------------ 10. «Levántate»: una vez por pelea, si hay quien lo levante. Y lo que dice el dios
  if (partes.includes('levantarse') || partes.includes('dios')) {
    out.levantarse = {}; await abrir('berserker', 66, FINAL + " d.id = 'trono1';");
    /** En el trono, con el dios despierto y pasada su presentación. */
    const alTrono = async () => {
      await ir('a7_campamento'); await ev(() => { const j = window.__juego(); window.__mundo.olvidarZonas(); j.heroe.vida = j.heroe.vidaMax; }); await ir('a7_trono', true);
      await ev(() => { const j = window.__juego(), h = j.heroe, m = j.monstruos.find((q) => q.def.id === 'aun_saar'); for (const r of [6, 7, 5, 8]) for (let a = 0; a < 16; a++) { const X = m.x + Math.cos(a * 0.39 + 0.78) * r, Y = m.y + Math.sin(a * 0.39 + 0.78) * r; if (j.zona.bloq[Math.floor(Y) * j.zona.W + Math.floor(X)] === 0) { h.x = X; h.y = Y; h.camino = null; a = 99; } } });
      // (aguanta lo que le tiren mientras el dios despierta: el golpe que mata lo da la prueba)
      await ev(() => { clearInterval(window.__aguanta); window.__aguanta = setInterval(() => { const h = window.__juego().heroe; h.vidaMax = h.vida = 1e7; }, 30); });
      for (let i = 0; i < 200; i++) { const q = await ev(() => window.__juego().monstruos.find((q) => q.def.id === 'aun_saar').estado); if (q === 'perseguir' && i > 30) break; await S.p.waitForTimeout(100); }
      await esperarJuego(1.5); return ev(() => { clearInterval(window.__aguanta); const j = window.__juego(), h = j.heroe; window.__mundo.recalc(j); h.vida = h.vidaMax; return j.monstruos.find((q) => q.def.id === 'aun_saar').estado; });
    };
    /** Un golpe de los que matan, del dios, y qué pasó. (Sin el escudo del ladrido de Thor: es un quinto de la vida, y con la de la prueba lo paraba todo.) */
    const golpe = () => ev(() => { const j = window.__juego(), h = j.heroe, m = j.monstruos.find((q) => q.def.id === 'aun_saar'); h.vida = Math.min(h.vida, 5); h.escudoHueso = 0; window.__mundo.danar(j, h, { min: 1e6, max: 1e6, elem: 'fuego', sinFallo: true, fuente: m }); return { muerto: !!h.muerto, L: !!(j.piedraFinal && j.piedraFinal.levanta), muertes: h.d.muertes }; });
    const otroDia = async () => { await S.p.waitForTimeout(4200); await S.p.keyboard.press('Escape'); for (let i = 0; i < 100 && await ev(() => window.__juego().heroe.muerto || window.__estado() !== 'juego'); i++) await S.p.waitForTimeout(150); await esperarJuego(0.4); };
    if (partes.includes('levantarse')) for (const [k, quien, mas, levantan] of [['cinco', TODOS, {}, true], ['solo Odrán', ['odran'], {}, true], ['tres sin él', ['tomas', 'nahla', 'oya'], { piedra: 'callar' }, true], ['dos', ['tomas', 'nahla'], {}, false], ['apagado', TODOS, {}, false]].slice(0, +(process.env.CASOS || 9))) {
      const R = (out.levantarse[k] = {}); await decide(quien, mas); await ev((v) => { window.__sinPiedra = v; }, k === 'apagado'); const e0 = await alTrono(); if (e0 !== 'perseguir') { mal(`${k}: el dios no despierta (${e0})`); continue; }
      if (levantan) await ev(() => { const j = window.__juego(), h = j.heroe, m = j.monstruos.find((q) => !q.dueno && q.def.id !== 'aun_saar') || null; if (!m) return; m.x = h.x + 1.1; m.y = h.y; m.vida = m.vidaMax = 1e5; m.estado = 'perseguir'; m.cd = 99; window.__cercano = m; });
      // (con el inventario abierto y apretando la poción: nada tapa el momento y no se gasta el frasco)
      const conPanel = k === 'tres sin él'; if (conPanel) await ev(() => { window.__ui.der = 'inventario'; }); const frascos = () => ev(() => JSON.stringify(window.__juego().heroe.d.cinturon.map((o) => o && (o.cantidad ?? 1)))), f0 = await frascos();
      // (lo que se oye, medido: calla mientras está en el piso y vuelve cuando se pone de pie)
      const oye = k === 'cinco' && await ev(() => { window.__mz = window.__voz && window.__voz.mezcla(true); return !!window.__mz; }); if (oye) await S.p.waitForTimeout(1200);
      const mu0 = await ev(() => window.__juego().heroe.d.muertes); if (oye) await ev(() => { const m = window.__mz; window.__mz0 = m.length ? m[m.length - 1].t : 0; }); const a = await golpe(); if (k === 'cinco') await foto('levantate_0');
      if (conPanel && !a.muerto) { await S.p.keyboard.press('1'); await S.p.waitForTimeout(350); if (await ev(() => !!(window.__ui.izq || window.__ui.der))) mal('el inventario tapa el momento'); if (await frascos() !== f0) mal('en el piso se gastó un frasco'); }
      if (!levantan) { if (!a.muerto || a.L) mal(`${k}: tendría que morir (${JSON.stringify(a)})`); R.muere = a.muerto; await otroDia(); continue; }
      if (a.muerto || !a.L || a.muertes !== mu0) { mal(`${k}: no lo levantan (${JSON.stringify(a)})`); await otroDia(); continue; }
      // de rodillas, casi quieto; a los 0,6 s, de pie con el 60 %
      const linea = []; let voz = null; for (let i = 0; i < 60; i++) { const q = await ev(() => { const j = window.__juego(), h = j.heroe, L = j.piedraFinal.levanta, e = (j.ecos || []).find((q) => q.sigue); return { t: L ? +L.t.toFixed(2) : null, vida: +(h.vida / h.vidaMax).toFixed(2), muerto: !!h.muerto, eco: e ? e.txt[0] : null, inmune: h.intocable > j.t }; }); linea.push(q); voz ??= q.eco; if (k === 'cinco' && i < 14) await foto(`levantate_${String(i + 1).padStart(2, '0')}`); if (q.t === null) break; await S.p.waitForTimeout(k === 'cinco' ? 60 : 120); }
      if (oye) { await S.p.waitForTimeout(600); R.oye = await ev(() => { window.__voz.mezcla(false); const d = window.__mz, t0 = window.__mz0, l = (a, b) => d.filter((q) => q.t - t0 >= a && q.t - t0 < b).map((q) => q.todo), med = (v) => v.length ? +(v.slice().sort((x, y) => x - y)[v.length >> 1]).toFixed(1) : null; return { antes: med(l(-1.2, 0)), piso: med(l(0.2, 0.52)), alLevantarse: l(0.52, 1.8).length ? +Math.max(...l(0.52, 1.8)).toFixed(1) : null }; }); if (R.oye.piso !== null && R.oye.alLevantarse < R.oye.piso + 6) mal(`${k}: ponerse de pie no se oye (${JSON.stringify(R.oye)})`); }
      const antes = linea.filter((q) => q.t !== null && q.t < 0.55), dp = linea.filter((q) => q.t !== null && q.t > 0.75); R.vida = dp[0] && dp[0].vida; R.voz = voz;
      if (antes.some((q) => q.vida > 0.2)) mal(`${k}: ya tenía vida en el piso`); if (!dp.length || dp[0].vida < 0.58 || dp[0].vida > 0.68) mal(`${k}: vuelve con ${dp[0] && dp[0].vida}`); if (!dp[0] || !dp[0].inmune) mal(`${k}: no queda sin daño`); if (!voz || !voz.startsWith('Esa palabra ya la oíste')) mal(`${k}: la Marca dice ${voz}`);
      const lejos = await ev(() => { const j = window.__juego(), h = j.heroe, m = window.__cercano; window.__cercano = null; if (!m) return null; const r = [Math.hypot(m.x - h.x, m.y - h.y), m.aturdido]; m.muerto = true; m.vida = 0; m.tMuerto = 999; return r; }); R.empujon = lejos && +lejos[0].toFixed(1);
      // con el aro prendido no le entra nada; después, sí, y la segunda caída es de verdad
      for (let i = 0; i < 80 && await ev(() => window.__juego().heroe.intocable > window.__juego().t); i++) { const v = await ev(() => { const j = window.__juego(), h = j.heroe, v0 = h.vida; window.__mundo.danar(j, h, { min: 50, max: 50, elem: 'fuego', sinFallo: true }); return h.intocable > j.t ? v0 - h.vida : 0; }); if (v) { mal(`${k}: con el aro prendido perdió ${v}`); break; } await S.p.waitForTimeout(100); }
      R.dura = await ev(() => +(window.__juego().heroe.intocable).toFixed(2)); const b = await golpe(); if (!b.muerto || b.L) mal(`${k}: lo levantan dos veces en la misma pelea (${JSON.stringify(b)})`); if (b.muertes !== mu0 + 1) mal(`${k}: las muertes pasan de ${mu0} a ${b.muertes}`); if (k === 'cinco') { await S.p.waitForTimeout(900); await foto('levantate_segunda'); } await otroDia();
      if (k === 'solo Odrán') { await decide(quien, mas); await alTrono(); const c = await golpe(); if (c.muerto || !c.L) mal('en la pelea siguiente no lo levantan'); await ev(() => { const j = window.__juego(); j.heroe.intocable = 0; }); await esperarJuego(0.3); }
    }
    await ev(() => { window.__sinPiedra = false; });
    // lo que dice al empezar la segunda y la tercera: la que toca según lo que hiciste, encima de su cabeza y una sola vez
    out.dios = {}; const DICE = !partes.includes('dios') ? [] : [['te esperan', TODOS, {}, '¿Por qué te sostienen?'], ['nadie', ['tomas'], { vigdis: 'salvar' }, '¿Quién te espera abajo?'], ['callaste', ['tomas'], { vigdis: 'salvar', piedra: 'callar' }, 'El viejo te mintió'], ['bebiste', ['tomas'], { vigdis: 'salvar', brasa: 'absorber', piedra: 'callar' }, 'Ya bebes como yo'], ['ella', [], { brasa: 'absorber' }, 'Dejaste que ella']];
    for (const [k, quien, mas, dice] of DICE) {
      await decide(quien, mas); await alTrono(); await ev(() => { window.__fuerte = setInterval(() => { const h = window.__juego().heroe; h.vidaMax = 1e7; h.vida = 1e7; }, 60); }); const R = (out.dios[k] = []);
      for (const [f, pct] of [[1, 0.6], [2, 0.28]]) {
        let q = null; for (let i = 0; i < 220; i++) { q = await ev(([f, pct]) => { const j = window.__juego(), m = j.monstruos.find((q) => q.def.id === 'aun_saar'), e = m.kit || null; if (m.vida > m.vidaMax * pct) m.vida = m.vidaMax * pct; const d = j.piedraFinal.dicho; return [m.habla, d[f], j.mensajes.slice(-3).map((q) => q.txt), e && e.fase]; }, [f, pct]); if (q[1]) break; await S.p.waitForTimeout(150); }
        await S.p.waitForTimeout(350); await foto(`dios_${k.replace(/ /g, '_')}_${f}`); const h = await ev(() => window.__juego().monstruos.find((q) => q.def.id === 'aun_saar').habla); R.push(h); const espera = f === 1 ? 'Cuando te encontré' : dice; if (!h || !h.startsWith(espera)) mal(`${k}: en la fase ${f + 1} dice «${h}»`);
      }
      await ev(() => clearInterval(window.__fuerte));
      // volver a la misma pelea (el dios conserva la fase en que quedó): lo que ya pasó no lo suelta al entrar, dormido y de lejos
      if (k === 'te esperan') { await ir('a7_campamento'); await ir('a7_trono', true); await esperarJuego(2.4); const q = await ev(() => { const j = window.__juego(), m = j.monstruos.find((q) => q.def.id === 'aun_saar'), e = m.kit || null; return [m.estado, e && e.fase, Object.keys(j.piedraFinal.dicho).length]; }); R.push(q); if (q[2]) mal(`al volver al trono suelta la frase sin pelea (${JSON.stringify(q)})`); }
    }
  }

  // ------------------------------------------------------------------ 11. el Libro de Odrán y el epílogo
  if (partes.includes('libro')) {
    out.libro = {}; await abrir('arcanista', 40, "d.suenos = 0; d.misiones = { m1_hambre: 1 }; d.acto = 1;"); await ev(() => { const j = window.__juego(); j.heroe.d.suenos = 0; });
    const GENTE_ = ['Lys', 'Tomás', 'Brannoc', 'Ysolde', 'Nahla', 'Oyá', 'Tlalli', 'Ixel', 'Sigrun', 'Hakon', 'Vigdis', 'Auren', 'Vesperio', 'Maren'];
    /** Pone la partida así, abre el libro y devuelve el hilo (y lo que se lee en sus hojas). */
    const abrirCon = async (n, f, arg) => {
      await ev(() => { window.__libroCerrar && window.__libroCerrar(); window.__ui.izq = null; window.__ui.der = null; }); await ev(f, arg); await ev(() => { window.__libroAbrir(); const e = window.__libro; e.fase = 'abierto'; e.t = 0; e.tVista = 9; });
      for (let i = 0; i < 60 && await ev(() => window.__libro.tVista >= 9); i++) await S.p.waitForTimeout(100); await S.p.waitForTimeout(400); // (que se rearme: con la máquina cargada tardaba más de medio segundo)
      const r = await ev(() => { const h = window.__libroHilos().find((q) => q.id === 'piedra'), hs = window.__libroHojas(); return { h, indice: hs.filter((q) => !q.hilo).map((q) => q.texto).join(' '), texto: hs.filter((q) => q.hilo === 'piedra').map((q) => q.texto).join(' '), fuera: window.__libroFuera(), enc: window.__libroEncimados ? window.__libroEncimados() : [] }; });
      if (r.fuera.length) mal(`libro ${n}: se sale ${r.fuera.slice(0, 2)}`); if (r.enc.length) mal(`libro ${n}: encimado ${r.enc.slice(0, 2)}`); return r;
    };
    const hojas = async (n, h, cuantas) => { for (let k = 0; k < cuantas; k++) { await ev(([a, k]) => { const e = window.__libro, g = window.__libroGeo(); e.vuelta = null; e.vista = g.solo ? a + k : Math.ceil(a / 2) + k; }, [h.primera, k]); await S.p.waitForTimeout(250); await ev(() => { let t = 0; for (const e of window.__libro.escr.values()) t = Math.max(t, e.t0 + e.hueco + e.dur); if (t) window.__libroReloj = t + 9; }); await S.p.waitForTimeout(350); await foto(`libro_${n}_${k + 1}`); await ev(() => { delete window.__libroReloj; }); } };
    { const r = await ev(() => window.__libroRotas()); if (r.length) mal(`fuentes rotas ${r}`); }
    // sin nada suyo, el hilo no asoma
    let r = await abrirCon('vacío', () => {}); if (r.h || /no quiso ponerle nombre|no nombró/.test(r.indice)) mal('el hilo asoma sin haber encontrado nada');
    // con la tumba leída: un hilo sin nombre, con lo tachado de este acto y nada de los que siguen
    r = await abrirCon('tumba', () => { window.__juego().heroe.d.huellas = ['lapida']; }); out.libro.tumba = r.h && { tiene: r.h.tiene, total: r.h.total, huecos: r.h.huecos }; if (!r.h) mal('con la tumba leída no asoma'); else {
      await foto('libro_1_indice'); if (!r.texto.includes('Un hilo al que Odrán no quiso ponerle nombre') || r.h.cierre) mal(`el hilo se llama ${r.texto.slice(0, 80)}`); if (r.texto.includes('La piedra boca abajo')) mal('dice su nombre antes de tiempo');
      if (JSON.stringify([...r.h.huecos].sort()) !== JSON.stringify(['pie_pala', 'pie_maren', 'pie_lys1', 'pie_tomas1', 'pie_brannoc1', 'pie_sueno1'].sort())) mal(`huecos ${r.h.huecos}`); for (const g of GENTE_) if (r.texto.includes(g)) mal(`una pista nombra a ${g}`); await hojas('1_tumba', r.h, 2); }
    // preguntarle a Lys de verdad queda escrito
    await ev(() => { window.__libroCerrar(); }); await ir('a1_refugio'); if (await hablarle('lys')) { for (let k = 0; k < 3 && await ev(() => !!window.__ui.oferta); k++) await boton('Ahora no'); await boton('Preguntar por la piedra'); await S.p.waitForTimeout(300); if (!await ev(() => (window.__juego().heroe.d.libro.o || []).includes('pie_lys1'))) mal('lo que dijo Lys no quedó en el libro'); await foto('libro_2_lys'); await ev(() => { window.__ui.izq = null; }); }
    // en el acto 5, con todo leído y la misión a medias: ni una palabra de la verdad
    const TODO5 = () => { const d = window.__juego().heroe.d; d.acto = 5; d.actosHechos = [1, 2, 3, 4]; d.huellas = ['lapida', 'pala', 'maren', 'nombre', 'agua', 'volteadas']; d.suenos = 4; d.heraldo = [1, 2, 3, 4]; d.heraldoMuerto = true; d.misiones = { m1_hambre: 3, m1_campanas: 3, m1_abadesa: 3, m5_heraldo: 3, m5t_piedra: 2 }; d.misionProg = { m5t_piedra: 7 }; d.decisiones = { vigdis: 'salvar' }; (d.libro ||= {}).o = ['pie_lys1', 'pie_tomas1', 'pie_brannoc1', 'pie_nahla2', 'pie_cartografo2', 'pie_oya3', 'pie_tlalli3', 'pie_ixel3', 'pie_sigrun4', 'pie_vigdis4', 'pie_lys5', 'pie_auren5']; };
    r = await abrirCon('acto5', TODO5); out.libro.acto5 = r.h && { tiene: r.h.tiene, total: r.h.total, late: r.h.late, huecos: r.h.huecos }; if (!r.h || r.h.cierre || r.h.huecos.length || !r.h.late) mal(`en el acto 5 ${JSON.stringify(out.libro.acto5)}`); for (const q of ['La piedra boca abajo', 'Le das la vuelta', 'Diez huecos de clavo', 'hecha vidrio', 'te me moriste', 'Despertó']) if (r.texto.includes(q)) mal(`el libro cuenta «${q}» antes que Odrán`); if (r.h) await hojas('3_acto5', r.h, 8);
    // Vigdis sacrificada: su hoja no queda esperando
    r = await abrirCon('sin Vigdis', () => { const d = window.__juego().heroe.d; d.decisiones = { vigdis: 'sacrificar' }; d.libro.o = d.libro.o.filter((q) => q !== 'pie_vigdis4'); }); if (r.h && r.h.huecos.includes('pie_vigdis4')) mal('pide preguntarle a quien ya no está');
    // contada: su nombre, la misión entera y el cierre de cada decisión
    for (const [k, op, cierre] of [['perdonar', 0, 'Hoy lo escribí bien. Despertó.'], ['callar', 1, 'Se las llevó quien tenía derecho.']]) {
      r = await abrirCon(k, ([k, op]) => { const d = window.__juego().heroe.d; d.misiones.m5t_piedra = 3; d.decisiones = { vigdis: 'salvar', piedra: k }; d.elecciones = { m5t_piedra: op }; d.suenoTapa = true; d.fantasmas = ['v_madre']; delete d.libro.v; delete d.libro.c; delete d.libro.el; }, [k, op]);
      out.libro[k] = r.h && { tiene: r.h.tiene, total: r.h.total, cierre: r.h.cierre }; if (!r.h || !r.h.cierre || !r.texto.includes(cierre)) mal(`${k}: el cierre no sale`); for (const q of ['La piedra boca abajo', 'Le das la vuelta', 'Vesperio, ante la tumba de Maren', 'La tapa, un sueño']) if (!r.texto.includes(q)) mal(`${k}: falta «${q}»`); if (r.texto.includes('no quiso ponerle nombre')) mal(`${k}: sigue sin nombre`);
      if (r.h) { await hojas(`4_${k}`, r.h, k === 'perdonar' ? 12 : 0); await ev(() => { const hs = window.__libroHojas(); let u = 0; hs.forEach((q, i) => { if (q.hilo === 'piedra') u = i; }); const e = window.__libro, g = window.__libroGeo(); e.vuelta = null; e.vista = g.solo ? u : Math.ceil(u / 2); }); await S.p.waitForTimeout(300); await ev(() => { let t = 0; for (const e of window.__libro.escr.values()) t = Math.max(t, e.t0 + e.hueco + e.dur); window.__libroReloj = t + 9; }); await S.p.waitForTimeout(400); await foto(`libro_5_cierre_${k}`); await ev(() => { delete window.__libroReloj; }); }
    }
    // apagado no queda ni el hilo
    r = await abrirCon('apagado', () => { window.__sinPiedra = true; }); if (r.h) mal('con __sinPiedra el hilo sigue'); await ev(() => { window.__sinPiedra = false; window.__libroCerrar(); });
    // el epílogo: la línea de la piedra al final, en lugar de una de encargos, y nunca más de tres
    out.libro.ecos = {}; for (const [k, q] of [['sin decidir', { dec: {}, van: 2 }], ['perdonar', { dec: { piedra: 'perdonar' }, van: 2 }], ['callar', { dec: { piedra: 'callar' }, van: 2 }], ['con Vesperio', { dec: { piedra: 'perdonar' }, f: ['v_costa', 'v_barrio', 'v_cielo', 'v_jardin'], van: 3 }], ['apagado', { dec: { piedra: 'perdonar' }, sin: true, van: 2 }]]) {
      const e = await ev((q) => { const d = window.__juego().heroe.d; window.__sinPiedra = !!q.sin; d.decisiones = q.dec; d.fantasmas = q.f || []; d.elecciones = { m1_reliquia: 0, m3_tunde: 0, m5t_juicio: 1 }; const r = window.__ecosFinal().map((e) => e[0]); window.__sinPiedra = false; return r; }, q); out.libro.ecos[k] = e.map((s) => s.slice(0, 30));
      const es = e.filter((s) => s.startsWith('En el camposanto')); if (e.length !== q.van) mal(`epílogo ${k}: ${e.length} líneas`); if (es.length !== (q.dec.piedra && !q.sin ? 1 : 0)) mal(`epílogo ${k}: ${es.length} de la piedra`); if (es.length && !e[e.length - 1].includes(q.dec.piedra === 'perdonar' ? '«Despertó»' : 'sigue boca abajo')) mal(`epílogo ${k}: ${e[e.length - 1]}`);
    }
  }

  // ------------------------------------------------------------------ 12. guardar y volver: con todo a medias, y una partida de antes de esta historia
  if (partes.includes('guardar')) {
    out.guardar = {}; const CAMPOS = () => { const d = window.__juego().heroe.d; return JSON.stringify({ hu: d.huellas, s: d.suenos, t: d.suenoTapa, m: d.misiones.m5t_piedra, p: (d.misionProg || {}).m5t_piedra, o: ((d.libro || {}).o || []).filter((q) => q.startsWith('pie_')), de: d.decisiones, el: d.elecciones }); };
    // en mitad del acto 5, con la misión aceptada y una sola pista leída
    await abrir('druida', 58, "d.suenos = 4; d.huellas = ['lapida', 'nombre']; d.misiones = { m1_hambre: 3, m1_campanas: 3, m1_abadesa: 3, m5_heraldo: 3, m5t_piedra: 1 }; d.acto = 5; d.zona = 'a5_bastion'; d.actosHechos = [1, 2, 3, 4]; d.heraldo = [1, 2, 3, 4]; d.heraldoMuerto = true; d.viajes = ['a1_refugio', 'a5_bastion']; d.libro = { o: ['pie_lys1'] };");
    await ir('a1_cementerio'); { const r = await leer('pista', { i: 1 }); if (!r) mal('no se leyó la pista del medio'); await S.p.keyboard.press('Escape'); } const antes = await ev(CAMPOS); await volver(); const tras = await ev(CAMPOS); out.guardar.medias = tras; if (antes !== tras) mal(`guardar cambia lo de la piedra: ${antes} / ${tras}`);
    await ir('a1_cementerio'); const q = await ev(() => window.__juego().zona.objetos.filter((o) => o.tag === 'pista').map((o) => o.dato.i).sort()); if (JSON.stringify(q) !== '[0,2]') mal(`al volver quedan las pistas ${q}`); for (const i of [0, 2]) { if (!await leer('pista', { i })) mal(`al volver no se lee la pista ${i}`); await S.p.keyboard.press('Escape'); await S.p.waitForTimeout(200); } if (await ev(() => window.__juego().heroe.d.misiones.m5t_piedra) !== 2) mal('las tres pistas en dos sesiones no cumplen la misión');
    // en inglés: la misma partida, y ni una palabra en español en lo de este hilo
    await ev(() => { const o = JSON.parse(localStorage.getItem('marca.opciones') || '{}'); o.idioma = 1; localStorage.setItem('marca.opciones', JSON.stringify(o)); }); await volver(); await ir('a1_cementerio'); const ingles = [];
    { const r = await leer('huella', { huella: 'pala' }); if (!r || !/^A spade driven/.test(r.texto)) mal(`en inglés la pala dice ${r && r.texto.slice(0, 40)}`); else ingles.push(r.titulo, r.texto); await foto('ingles_1_pala'); await S.p.keyboard.press('Escape'); }
    await ir('a5_bastion'); await hablarle('auren'); for (let k = 0; k < 3 && await ev(() => !!window.__ui.oferta); k++) await boton('Not now'); if (!await boton('Ask about the stone')) mal('en inglés no sale la pregunta'); else { await S.p.waitForTimeout(250); ingles.push(await ev(() => window.__ui.dialogoTexto)); await foto('ingles_2_auren'); } await ev(() => { window.__ui.izq = null; });
    await ev(() => { const d = window.__juego().heroe.d; d.misiones.m5t_piedra = 3; d.elecciones = { m5t_piedra: 0 }; d.decisiones = { piedra: 'perdonar', vigdis: 'salvar' }; window.__libroAbrir(); const e = window.__libro; e.fase = 'abierto'; e.t = 0; }); await S.p.waitForTimeout(600); ingles.push(await ev(() => window.__libroHojas().filter((h) => h.hilo === 'piedra').map((h) => h.texto).join(' '))); if (!ingles[ingles.length - 1].includes('Today I wrote it right. Woke.')) mal('en inglés el cierre no sale'); await ev(() => window.__libroCerrar());
    for (const q of ingles) if (/[áéíóúñ¿¡]/.test(q)) mal(`en inglés quedó español: ${(q.match(/.{0,30}[áéíóúñ¿¡].{0,20}/) || [''])[0]}`);
    await ev(() => { const o = JSON.parse(localStorage.getItem('marca.opciones') || '{}'); o.idioma = 0; localStorage.setItem('marca.opciones', JSON.stringify(o)); });
    // una partida de antes: sin ninguno de los campos nuevos, y un héroe sin misiones
    for (const [k, aj] of [['vieja', "d.acto = 3; d.zona = 'a3_muelle'; d.actosHechos = [1, 2]; d.viajes = ['a1_refugio', 'a2_oasis', 'a3_muelle']; d.misiones = { m1_hambre: 3, m1_campanas: 3, m1_abadesa: 3, m1_reliquia: 3 }; d.elecciones = { m1_reliquia: 1 }; for (const q of ['huellas', 'suenos', 'suenoTapa', 'libro', 'fantasmas', 'decisiones', 'misionProg', 'restos']) delete d[q];"], ['sin misiones', "d.misiones = {}; d.vioCarta1 = true; for (const q of ['huellas', 'suenos', 'suenoTapa', 'libro', 'fantasmas', 'decisiones', 'elecciones', 'misionProg', 'restos']) delete d[q];"]]) {
      await abrir('monje', 30, aj); const s0 = await ev(() => window.__juego().heroe.d.suenos); if (k === 'vieja' ? s0 !== 1 : !!s0) mal(`${k}: al cargar los sueños quedan en ${s0}`); await ir('a1_cementerio'); if (await ev(() => window.__juego().zona.objetos.filter((o) => o.tag === 'huella').length) < 3) mal(`${k}: el camposanto no tiene las huellas`); if (!await leer('huella', { huella: 'lapida' })) mal(`${k}: no se lee la tumba`); await S.p.keyboard.press('Escape');
      await ir('a7_escaleras'); const n = await ev(() => { const j = window.__juego(), f = j.zona.fogataPiedra; return [j.npcs.length, f && Object.values(f.faltas).filter((o) => o.tag).length]; }); out.guardar[k] = n; if (!n[1] || n[0] + n[1] !== 5) mal(`${k}: en la última fogata ${JSON.stringify(n)}`); await ev(() => window.__libroAbrir()); await S.p.waitForTimeout(600); const h = await ev(() => window.__libroHilos().find((q) => q.id === 'piedra')); if (!h || h.tiene < 1) mal(`${k}: el hilo no asoma tras leer la tumba`); await ev(() => window.__libroCerrar()); const v = await volver(); out.guardar[k + '_sueno'] = v; if (await ev(() => (window.__juego().heroe.d.huellas || []).join()) !== 'lapida') mal(`${k}: la huella no se guardó`);
    }
  }

  // ------------------------------------------------------------------ 13. `__sinPiedra` desde el arranque: no queda nada de este hilo
  if (partes.includes('apagado')) {
    out.apagado = {}; const b0 = process.env.BANDERAS; process.env.BANDERAS = [b0, '__sinPiedra'].filter(Boolean).join(',');
    await abrir('templario', 60, "d.huellas = ['lapida', 'pala', 'maren', 'nombre', 'agua', 'volteadas']; d.suenos = 0; d.misiones = { m1_hambre: 3, m1_campanas: 3, m1_abadesa: 3, m5_heraldo: 3, m5t_piedra: 1 }; d.acto = 5; d.zona = 'a5_bastion'; d.actosHechos = [1, 2, 3, 4]; d.heraldo = [1, 2, 3, 4]; d.heraldoMuerto = true; d.decisiones = { piedra: 'callar', vigdis: 'salvar' }; d.elecciones = { m1_reliquia: 0, m2_nombres: 0, m3_tunde: 0 }; d.viajes = ['a1_refugio', 'a5_bastion'];");
    process.env.BANDERAS = b0 || ''; if (await ev(() => window.__juego().heroe.d.suenos)) mal('apagado: soñó igual');
    for (const [z, gente] of [['a5_bastion', ['odran', 'lys', 'auren']], ['a1_refugio', ['odran', 'lys', 'tomas']]]) {
      await ir(z); for (const n of gente) { if (!await hablarle(n)) continue; const q = await ev(() => [window.__ui.oferta || null, Object.keys(window.__botonPos || {}), window.__ui.eleccion || null]); if (q[0] === 'm5t_piedra' || q[2] === 'm5t_piedra' || q[1].includes('Preguntar por la piedra')) mal(`apagado: ${n} en ${z} ${JSON.stringify(q)}`); await ev(() => { window.__ui.izq = null; }); }
    }
    await ev(() => { window.__ui.izq = 'misiones'; window.__ui.misionesActo = 5; }); await S.p.waitForTimeout(300); await foto('apagado_misiones'); await ev(() => { window.__ui.izq = null; });
    for (const z of ['a1_cementerio', 'a2_nombres1', 'a3_hundida1', 'a4_picos', 'a7_escaleras']) { await ir(z); const n = await ev(() => { const j = window.__juego(); return [j.zona.objetos.filter((o) => o.capa === 'huella' || o.capa === 'fogata' || o.tag === 'huella' || (o.tag === 'pista' && o.capa === 'huella')).length, (j.zona.fantasmas || []).filter((f) => f.id === 'v_madre').length, j.npcs.length, !!j.zona.piedra, !!j.zona.fogataPiedra]; }); out.apagado[z] = n; if (n[0] || n[1] || n[2] || n[3] || n[4]) mal(`apagado: en ${z} queda ${JSON.stringify(n)}`); }
    await ev(() => window.__libroAbrir()); await S.p.waitForTimeout(500); if (await ev(() => window.__libroHilos().some((q) => q.id === 'piedra'))) mal('apagado: el libro tiene el hilo'); await ev(() => window.__libroCerrar()); if (await ev(() => window.__ecosFinal().some((e) => e[0].startsWith('En el camposanto')))) mal('apagado: el epílogo habla de la piedra');
    const v = await volver(false); if (v) mal(`apagado: al volver sueña ${JSON.stringify(v)}`); if (await ev(() => (window.__juego().heroe.d.huellas || []).length) !== 6) mal('apagado: se perdieron las huellas guardadas');
  }

  await cerrar();
  console.log(JSON.stringify(out, null, 1)); console.log('errores', JSON.stringify([...new Set(errores)].slice(0, 6)));
  if (errores.length) fallos.push(`${errores.length} errores de consola`);
  console.log(fallos.length ? 'MAL\n' + fallos.join('\n') : 'BIEN');
  process.exit(fallos.length ? 1 : 0);
})();
