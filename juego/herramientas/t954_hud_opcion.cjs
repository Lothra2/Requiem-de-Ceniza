// Opciones, HUD: por omisión el Rosetón (tercera vuelta, 18 dic 2026); la fila ofrece Rosetón, Forjado y Clásico.
// Elegir Forjado guarda opciones.hud = 'forjado' (campo opcional), sigue después de recargar; Clásico guarda 'clasico' y
// vuelve a la barra de siempre; Rosetón borra el campo (el de por omisión). Un 'forja' guardado de antes es el Rosetón.
// Uso: node juego/herramientas/t954_hud_opcion.cjs [pc|movil]   (capturas en /tmp/requiem-pruebas/hud3/opcion_*.png)
const { entrar } = require('./comun_pruebas.cjs');
const V = process.argv[2] || 'pc';
(async () => {
  const { b, p, L, tap, errs } = await entrar(V, 'berserker', 12);
  const OUT = process.env.SALIDA || '/tmp/requiem-pruebas/hud3'; require('fs').mkdirSync(OUT, { recursive: true });
  const cual = async () => { await p.waitForTimeout(700); return p.evaluate(() => window.__hudVisto); };
  const guardado = () => p.evaluate(() => JSON.parse(localStorage.getItem('marca.opciones') || '{}').hud ?? null);
  const abrir = async () => { await p.evaluate(() => { window.__U.ui.izq = null; window.__juego().eventos.push({ tipo: 'opciones' }); });
    for (let i = 0; i < 20 && (await p.evaluate(() => window.__estado())) !== 'opciones'; i++) await p.waitForTimeout(250); await p.waitForTimeout(400); };
  const cerrar = async () => { { const v = await p.evaluate(() => window.__pantalla.volver); await tap(v[0], v[1]); await p.waitForTimeout(800); }
    for (let i = 0; i < 10 && (await p.evaluate(() => window.__estado())) !== 'juego'; i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(400); } };
  const elegir = async (k) => { await abrir(); const q = await p.evaluate((k) => window.__pantalla[`hud${k}`], k); if (q) { await tap(q[0], q[1]); await p.waitForTimeout(300); } return !!q; };
  const recargar = async () => { await p.reload(); for (let i = 0; i < 80; i++) { await p.waitForTimeout(500); if (await p.evaluate(() => window.__estado && window.__estado()) === 'menu') break; }
    await p.waitForFunction(() => window.__menuFilas && window.__menuFilas.continuar, null, { timeout: 60000 });
    { const c = await p.evaluate(() => window.__menuFilas.continuar); await tap(c[0], c[1]); }
    for (let i = 0; i < 80; i++) { await p.waitForTimeout(400); const e = await p.evaluate(() => window.__estado()); if (process.env.DBG) console.log('estado', e); if (e === 'juego') break; if (e === 'cine') await p.keyboard.press('Escape'); if (e === 'menu' && i % 10 === 9) { const c = await p.evaluate(() => window.__menuFilas && window.__menuFilas.continuar); if (c) await tap(c[0], c[1]); } }
    await p.waitForTimeout(1500); };
  const res = { omision: await cual(), guardadoAntes: await guardado() };
  await p.screenshot({ path: `${OUT}/opcion_${V}_omision.png` });
  await abrir(); const pant = await p.evaluate(() => window.__pantalla);
  res.filaHud = !!(pant && pant.hud0 && pant.hud1 && pant.hud2);
  res.entra = pant ? Object.values(pant).every(([x, y]) => y > 0 && y < L.H && x > 0 && x < L.W) : false;
  await p.screenshot({ path: `${OUT}/opcion_${V}_menu.png` });
  await cerrar();
  // Forjado
  await elegir(1); res.guardadoForjado = await guardado(); await p.screenshot({ path: `${OUT}/opcion_${V}_menu_forjado.png` }); await cerrar();
  res.forjado = await cual(); await p.screenshot({ path: `${OUT}/opcion_${V}_forjado.png` });
  await recargar(); res.forjadoRecargado = await cual();
  // Clásico
  await elegir(2); res.guardadoClasico = await guardado(); await cerrar(); res.clasico = await cual(); await p.screenshot({ path: `${OUT}/opcion_${V}_clasico.png` });
  await recargar(); res.clasicoRecargado = await cual();
  // de vuelta al Rosetón
  await elegir(0); res.guardadoRoseton = await guardado(); await cerrar(); res.roseton = await cual();
  // un 'forja' guardado de antes (elegir el de por omisión en el HUD del 20 nov) es el Rosetón
  await p.evaluate(() => { const o = JSON.parse(localStorage.getItem('marca.opciones') || '{}'); o.hud = 'forja'; localStorage.setItem('marca.opciones', JSON.stringify(o)); });
  await recargar(); res.forjaViejo = await cual();
  res.heroes = await p.evaluate(() => (JSON.parse(localStorage.getItem('marca.heroes') || '[]')[0] || {}).clase);
  console.log(JSON.stringify(res), 'errores', errs.slice(0, 3));
  const ok = res.omision === 'roseton' && res.filaHud && res.entra && res.guardadoForjado === 'forjado' && res.forjado === 'forjado' && res.forjadoRecargado === 'forjado'
    && res.guardadoClasico === 'clasico' && res.clasico === 'clasico' && res.clasicoRecargado === 'clasico' && res.guardadoRoseton === null && res.roseton === 'roseton' && res.forjaViejo === 'roseton' && res.heroes === 'berserker';
  console.log(ok ? 'BIEN' : 'MAL');
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
