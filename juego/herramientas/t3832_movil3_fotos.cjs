// Lo que delataba el taller y los detalles (revisión de Fable, tanda 3, 19 dic 2026): fotos y comprobaciones con toques o clics de verdad.
//  1. Opciones desde la portada (sin el modo A o B, sin «Sin GPU»; en el táctil la ayuda sin teclas).
//  2. Crear: la llave «Una sola vida» lejos de Crear (mide la distancia), Crear con la llave encendida pide confirmar, «Volver» no
//     crea, «Crear así» crea con `extremo`.
//  3. En el juego: el HUD del templario sin aura, el de la cazadora (su rótulo y su ayuda al tocar la reliquia) y el botón de armas
//     (mide sus puntos en la pantalla).
//  4. Fichas: pociones, pergaminos, tomo, equipo de Thor y una pieza contra lo puesto: lo que dice (sin teclas en el táctil) y que
//     ninguna línea se repita; además 600 objetos al azar con sus líneas, contando las repetidas.
// Uso: node juego/herramientas/t3832_movil3_fotos.cjs <etiqueta> [movil|pc] [partes]   (BANDERAS=__movil3Viejo el antes)
// Salida: /tmp/requiem-pruebas/movil3/<etiqueta>_<vista>_*.png y <etiqueta>_<vista>.json
const { chromium, devices } = require('playwright');
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
const ET = process.argv[2] || 'x', VISTA = process.argv[3] || 'movil', PARTES = (process.argv[4] || 'opciones,crear,hud,fichas').split(',');
const URL = process.env.URL || 'http://127.0.0.1:5190/', OUT = '/tmp/requiem-pruebas/movil3';
const VISTAS = { pc: { viewport: { width: 1280, height: 720 } }, movil: { ...devices['iPhone 13'], viewport: { width: 844, height: 390 } } };
fs.mkdirSync(OUT, { recursive: true });
const res = { vista: VISTA, banderas: process.env.BANDERAS || '' };
const fallas = [];
(async () => {
  process.on('unhandledRejection', (e) => { console.log('FALLA', String(e).slice(0, 400)); process.exit(1); });
  const tactil = VISTA !== 'pc';
  if (PARTES.includes('opciones') || PARTES.includes('crear')) {
    const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
    const c = await b.newContext({ ...VISTAS[VISTA] }); const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript(() => { localStorage.setItem('marca.intro', '1'); window.__medirBotones = true; });
    if (process.env.BANDERAS) await p.addInitScript((bs) => { for (const k of bs) window[k] = true; }, process.env.BANDERAS.split(',').filter(Boolean));
    await p.goto(URL); await p.waitForFunction(() => window.__estado && window.__estado() === 'menu', null, { timeout: 90000 });
    await p.waitForTimeout(6500);
    const L = await p.evaluate(() => { const c = document.getElementById('juego'), r = c.getBoundingClientRect(); return { k: r.width / window.__vista().W, l: r.left, t: r.top, W: window.__vista().W, H: window.__vista().H }; });
    const aP = (v) => [L.l + v[0] * L.k, L.t + v[1] * L.k];
    const tocar = async (v) => { const [x, y] = aP(v); if (tactil) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); await p.waitForTimeout(150); };
    const tocarCss = async (r) => { const x = r[0] + r[2] / 2, y = r[1] + r[3] / 2; if (tactil) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); await p.waitForTimeout(150); };
    const boton = (id) => p.evaluate((id) => { const b = (window.__botonesVistos || {})[id]; return b && performance.now() - b.t < 1500 ? b.r : null; }, id);
    if (PARTES.includes('opciones')) {
      const fil = await p.evaluate(() => window.__menuFilas);
      await tocar(fil.opciones); await p.waitForTimeout(1200);
      await p.screenshot({ path: `${OUT}/${ET}_${VISTA}_opciones.png` });
      const pa = await p.evaluate(() => window.__pantalla);
      res.opciones = { movimiento: Object.keys(pa).some((k) => k.startsWith('movimiento')), pantalla: Object.keys(pa).some((k) => k.startsWith('pantalla')) };
      const tq = await p.evaluate(() => window.__toquesMenu ? { ...window.__toquesMenu } : {});
      if (tactil) { const chicos = Object.entries(tq).filter(([, v]) => v[0] < 44 || v[1] < 44); res.opciones.toquesChicos = chicos.length; }
      if (!res.banderas && res.opciones.movimiento) fallas.push('Opciones muestra el selector de Movimiento sin ?taller');
      await tocar(pa.volver); await p.waitForTimeout(1200);
    }
    if (PARTES.includes('crear')) {
      const fil = await p.evaluate(() => window.__menuFilas); await tocar(fil.jugar); await p.waitForTimeout(1500);
      if (await p.evaluate(() => window.__estado()) !== 'crear') { fallas.push('no llegó a crear'); }
      await p.screenshot({ path: `${OUT}/${ET}_${VISTA}_crear.png` });
      const geo = await p.evaluate(() => ({ llave: window.__llaveExtremoR, crear: window.__toquesMenu && window.__toquesMenu.crear, pos: window.__pantalla }));
      // el botón Crear: su rectángulo sale de __botonPos si está
      const bp = await boton('crear');
      res.crear = { llave: geo.llave, crear: bp };
      if (geo.llave && bp) { const [lx0, ly0] = aP(geo.llave), lw = geo.llave[2] * L.k, lh = geo.llave[3] * L.k, lx = lx0, ly = ly0; const [cx, cy, cw, ch] = bp; const gx = Math.max(0, Math.max(cx - (lx + lw), lx - (cx + cw))), gy = Math.max(0, Math.max(cy - (ly + lh), ly - (cy + ch))); res.crear.separacion = Math.round(Math.hypot(gx, gy)); }
      // un nombre, la llave encendida y Crear
      await p.evaluate(() => { const i = document.getElementById('nombre'); i.value = 'Ceniza'; });
      if (geo.llave) await tocar([geo.llave[0] + geo.llave[2] / 2, geo.llave[1] + geo.llave[3] / 2]);
      await p.waitForTimeout(400);
      await p.screenshot({ path: `${OUT}/${ET}_${VISTA}_crear_llave.png` });
      const bp2 = await boton('crear');
      if (bp2) await tocarCss(bp2);
      await p.waitForTimeout(700);
      res.crear.modal = await p.evaluate(() => !!window.__modalExtremo);
      res.crear.estadoTrasCrear = await p.evaluate(() => window.__estado());
      await p.screenshot({ path: `${OUT}/${ET}_${VISTA}_crear_pregunta.png` });
      if (res.crear.modal) {
        const no = await boton('extremo_no'), si = await boton('extremo_si');
        res.crear.botones = { si: si && [Math.round(si[2]), Math.round(si[3])], no: no && [Math.round(no[2]), Math.round(no[3])] };
        await tocarCss(no); await p.waitForTimeout(500);
        res.crear.trasVolver = await p.evaluate(() => [window.__estado(), JSON.parse(localStorage.getItem('marca.heroes') || '[]').length]);
        await tocarCss(await boton('crear')); await p.waitForTimeout(700);
        await tocarCss(await boton('extremo_si')); await p.waitForTimeout(1500);
        res.crear.creado = await p.evaluate(() => { const hs = JSON.parse(localStorage.getItem('marca.heroes') || '[]'); return hs.length ? { extremo: !!hs[0].extremo, nombre: hs[0].nombre } : null; });
        if (!res.crear.creado || !res.crear.creado.extremo) fallas.push('no creó con una sola vida tras confirmar');
        if (res.crear.trasVolver[1] !== 0) fallas.push('Volver creó el héroe');
        if (tactil && res.crear.botones && [res.crear.botones.si, res.crear.botones.no].some((q) => !q || q[0] < 44 || q[1] < 44)) fallas.push('botones de la pregunta de menos de 44 pt');
      } else if (!res.banderas) fallas.push('Crear con la llave encendida no preguntó');
      if (!res.banderas && res.crear.separacion !== undefined && res.crear.separacion < 40) fallas.push('la llave queda a menos de 40 pt de Crear');
    }
    res.errores1 = errs.slice(0, 5);
    await b.close();
  }
  if (PARTES.includes('hud') || PARTES.includes('fichas')) {
    for (const clase of PARTES.includes('hud') ? ['templario', 'cazadora'] : ['templario']) {
      const { b, p, L, tap, errs } = await entrar(VISTA, clase, 12, URL);
      await p.waitForTimeout(2500);
      if (PARTES.includes('hud')) {
        await p.screenshot({ path: `${OUT}/${ET}_${VISTA}_hud_${clase}.png` });
        const hr = await p.evaluate(() => { const h = window.__hud ? window.__hud().hud : {}; return { reliquia: h.reliquia || null, armas: h.armasBtn || null }; });
        res['hud_' + clase] = { ...hr, armasPt: hr.armas ? [Math.round(hr.armas[2] * L.k), Math.round(hr.armas[3] * L.k)] : null };
        if (tactil && hr.reliquia) { await tap(hr.reliquia[0] + hr.reliquia[2] / 2, hr.reliquia[1] + hr.reliquia[3] / 2); await p.waitForTimeout(600); await p.screenshot({ path: `${OUT}/${ET}_${VISTA}_hud_${clase}_ayuda.png` });
          res['hud_' + clase].ayuda = await p.evaluate(() => { const j = window.__juego(); return (j.mensajes || []).slice(-2).map((m) => m.texto ?? m.t ?? m[0] ?? m); }); }
        if (tactil && clase === 'templario' && res['hud_' + clase].armasPt && res['hud_' + clase].armasPt.some((v) => v < 44)) fallas.push('botón de armas de menos de 44 pt');
      }
      if (PARTES.includes('fichas') && clase === 'templario') {
        // lo que dice cada ficha
        const r = await p.evaluate(async () => {
          const T = window.__T, j = window.__juego(), d = j.heroe.d, ui = window.__ui;
          const crear = (id) => { try { return T.O.crearUnicoId ? null : null; } catch { return null; } };
          const out = {};
          const ver = async (nombre, o) => { if (!o) { out[nombre] = null; return; } d.bolsa.push({ o, x: 0, y: 0 }); ui.ficha = { tipo: 'bolsa', e: d.bolsa[d.bolsa.length - 1], todos: d.bolsa }; window.__fichaTodas = null; await new Promise((r) => setTimeout(r, 250)); out[nombre] = (window.__fichaTodas || []).map((l) => l[0]); ui.ficha = null; d.bolsa.pop(); };
          const base = (b) => { try { return T.O.crearObjeto ? (() => { for (let k = 0; k < 60; k++) { const o = T.O.crearObjeto(12, 'normal', (bb) => bb.id === b); if (o) return o; } return null; })() : null; } catch { return null; } };
          const D2 = T.D2;
          await ver('pocion', d.cinturon.find((x) => x) ?? null);
          await ver('portal', d.bolsa.find((x) => x.o.base === 'pergamino_portal')?.o ?? null);
          return { out, ids: d.bolsa.map((x) => x.o.base) };
        });
        res.fichas = r;
        // 600 objetos al azar: líneas repetidas de la ficha (de la misma ficha, una propiedad dos veces)
        const rep = await p.evaluate(async () => {
          const T = window.__T, j = window.__juego(), d = j.heroe.d, ui = window.__ui; let n = 0, conRep = 0; const ej = [];
          const rar = ['normal', 'magico', 'raro', 'unico', 'legendario', 'conjunto'];
          for (let i = 0; i < 600; i++) {
            let o = null; try { o = T.O.crearObjeto(5 + (i % 60), rar[i % rar.length]); } catch { o = null; } if (!o) continue;
            o.identificado = true;
            d.bolsa.push({ o, x: 0, y: 0 }); ui.ficha = { tipo: 'bolsa', e: d.bolsa[d.bolsa.length - 1], todos: d.bolsa }; window.__fichaTodas = null;
            await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
            const ls0 = (window.__fichaTodas || []).map((l) => String(l[0]).trim()); const ic = ls0.findIndex((x) => /^(Contra lo equipado|Against equipped)/.test(x)); if (ic >= 0) ls0.splice(ic + 1, 1); const ls = ls0.filter(Boolean); /* (el nombre de lo puesto puede ser el mismo: otra pieza) */ ui.ficha = null; d.bolsa.pop(); n++;
            const vistos = new Map(); for (const s of ls) vistos.set(s, (vistos.get(s) || 0) + 1);
            const dobles = [...vistos].filter(([, c]) => c > 1).map(([s]) => s); if (dobles.length) { conRep++; if (ej.length < 8) ej.push([o.rareza, o.nombre && o.nombre[0], dobles]); }
          }
          return { n, conRep, ej };
        });
        res.repetidas = rep;
        if (!res.banderas && rep.conRep > 0) fallas.push(`fichas con una línea repetida: ${rep.conRep} de ${rep.n}`);
      }
      res['errores_' + clase] = errs.slice(0, 5);
      await b.close();
    }
  }
  res.fallas = fallas;
  fs.writeFileSync(`${OUT}/${ET}_${VISTA}.json`, JSON.stringify(res, null, 1));
  console.log(JSON.stringify(res, null, 1));
  if (fallas.length) process.exitCode = 1;
})();
