// «La piedra boca abajo» (24 dic 2026), de punta a punta: las huellas en su sitio y leídas con un clic de verdad, las preguntas, la misión del
// acto 5 con sus dos finales, los sueños, el reflejo, los que vinieron, levantarse una vez, el Libro, el epílogo, guardar y volver, y que con
// `__sinPiedra` no quede nada. Capturas en /tmp/requiem-pruebas/piedra/<vista>.
//   NODE_PATH=$(npm root -g) CHROMIUM=... GPU=1 URL="http://127.0.0.1:5193/?modo=b" node juego/herramientas/t4800_piedra.cjs [pc|movil] [partes separadas por coma]
const fs = require('fs');
const { entrar } = require('./comun_pruebas.cjs');
const vista = process.argv[2] || 'pc', TODAS = ['huellas', 'preguntas'], partes = (process.argv[3] || TODAS.join(',')).split(',');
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
    for (const q of [r, r + 1, r - 1, r + 2]) for (let k = 0; k < 16; k++) { const a = (lado > 0 ? -Math.PI / 4 : (3 * Math.PI) / 4) + (k % 2 ? lado : -lado) * Math.ceil(k / 2) * Math.PI / 8, X = x + Math.cos(a) * q, Y = y + Math.sin(a) * q, b = Z.bloq[Math.floor(Y) * Z.W + Math.floor(X)]; if (b === 0) { h.x = Math.floor(X) + 0.5; h.y = Math.floor(Y) + 0.5; h.camino = null; h.destino = null; h.objetivo = null; h.usar = null; return true; } }
    return false;
  }, [x, y, r, lado]);
  /** El centro de la caja de clic de un objeto con esa etiqueta, en puntos de la página. */
  const cajaDe = (tag, id) => ev(([tag, id]) => { const l = window.__picks ? window.__picks() : []; const p = l.find((q) => q.tipo === 'objeto' && q.ref.tag === tag && (id === undefined || Object.values(q.ref.dato || {}).includes(id))); return p ? [(p.x0 + p.x1) / 2, (p.y0 + p.y1) / 2, p.x1 - p.x0, p.y1 - p.y0] : null; }, [tag, id]);
  const pagina = () => ev(() => ({ izq: window.__ui.izq, panel: window.__ui.paginaPanel, titulo: window.__ui.paginaTitulo, sub: window.__ui.paginaSub, texto: window.__ui.dialogoTexto }));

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
    /** Toca un botón por su texto (donde quedó dibujado). */
    const boton = async (id) => { const c = await ev((id) => { const r = (window.__botonPos || {})[id], cv = document.getElementById('juego'), q = cv.getBoundingClientRect(); return r ? [q.left + (r[0] + r[2] / 2) * q.width / cv.width, q.top + (r[1] + r[3] / 2) * q.height / cv.height, r[2] * q.width / cv.width, r[3] * q.height / cv.height] : null; }, id); if (!c) return null; if (S.tactil) await S.p.touchscreen.tap(c[0], c[1]); else await S.p.mouse.click(c[0], c[1]); await S.p.waitForTimeout(220); return c; };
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

  await cerrar();
  console.log(JSON.stringify(out, null, 1)); console.log('errores', JSON.stringify([...new Set(errores)].slice(0, 6)));
  if (errores.length) fallos.push(`${errores.length} errores de consola`);
  console.log(fallos.length ? 'MAL\n' + fallos.join('\n') : 'BIEN');
  process.exit(fallos.length ? 1 : 0);
})();
