// Lo que el jugador elige en Opciones no se le quita (25 dic 2026, Rick en su PC: «trato de cambiar a la imagen a cine y a los 10 segundos vuelve a la clásica»).
// Elige Cine en Opciones con un clic de verdad, juega 60 s en un equipo lento (la nube lo es) y mira cada 2 s que siga puesta; recarga y tiene que seguir. Lo mismo con la luz
// avanzada prendida a mano. `VIEJA=1` corre la guardia de antes y tiene que apagarse (así se sabe que la prueba ve el error).
// Uso: node juego/herramientas/t5440_cine_queda.cjs [pc|movil] [segundos]
const { entrar } = require('./comun_pruebas.cjs');
const V = process.argv[2] || 'pc', SEG = +(process.argv[3] || 60), VIEJA = !!process.env.VIEJA;
(async () => {
  process.on('unhandledRejection', (e) => { console.log('FALLA', String(e).slice(0, 400)); process.exit(1); });
  const { b, p, tap, errs } = await entrar(V, 'templario', 30, process.env.URL || undefined);
  const guardado = () => p.evaluate(() => { const o = JSON.parse(localStorage.getItem('marca.opciones') || '{}'); return { imagen: o.imagen ?? null, luz: o.luz ?? null, luzElegida: o.luzElegida ?? null }; });
  const abrir = async () => { await p.evaluate(() => { window.__U.ui.izq = null; window.__juego().eventos.push({ tipo: 'opciones' }); });
    for (let i = 0; i < 30 && (await p.evaluate(() => window.__estado())) !== 'opciones'; i++) await p.waitForTimeout(250); await p.waitForTimeout(600); };
  const cerrar = async () => { const v = await p.evaluate(() => window.__pantalla.volver); if (v) await tap(v[0], v[1]); await p.waitForTimeout(800);
    for (let i = 0; i < 12 && (await p.evaluate(() => window.__estado())) !== 'juego'; i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(400); } };
  const elegir = async (k) => { const q = await p.evaluate((k) => window.__pantalla[k], k); if (q) { await tap(q[0], q[1]); await p.waitForTimeout(400); } return !!q; };
  if (VIEJA) await p.evaluate(() => { window.__cineGuardiaVieja = true; });
  const res = { vista: V }, mal = [];
  await abrir(); res.fila = await elegir('imagen1'); res.guardado = await guardado(); await cerrar();
  if (!res.fila) mal.push('no hay fila de Imagen'); if (res.guardado.imagen !== 'cine') mal.push('no guardó cine');
  await p.evaluate(() => window.__ir('a1_abadia1')); await p.waitForTimeout(6000);
  const serie = []; let apagada = -1; const t0 = Date.now();
  while ((Date.now() - t0) / 1000 < SEG) { await p.waitForTimeout(2000); const e = await p.evaluate(() => ({ on: window.__cineGL.on, cal: window.__cineGL.calidad, ms: Math.round(window.__cineGL.msCuadro) })); serie.push(`${e.on ? 'c' : '-'}${e.cal}/${e.ms}`); if (!e.on && apagada < 0) apagada = Math.round((Date.now() - t0) / 1000); }
  res.serie = serie.join(' '); res.apagadaALos = apagada; res.despues = await guardado();
  if (VIEJA) { if (apagada < 0) mal.push('la guardia vieja no la apagó: la prueba no ve el error'); }
  else { if (apagada >= 0) mal.push(`se apagó a los ${apagada} s`); if (res.despues.imagen !== 'cine') mal.push('el guardado cambió'); }
  if (!VIEJA) {
    // la luz avanzada prendida a mano: la guardia no la apaga ni cambia lo guardado
    res.luz = await p.evaluate(async () => { const M = await import('/src/ui/menus.ts').catch(() => null); if (!M || !M.opciones) return 'sin módulo'; const L = await import('/src/render/luz_gpu.ts'); M.opciones.luz = 1; M.opciones.luzElegida = 1; window.__sinGuardiaLuz = false; L.lab.on = true; return 'ok'; });
    let siempre = true; for (let i = 0; i < 12; i++) { await p.waitForTimeout(2000); const on = await p.evaluate(async () => (await import('/src/render/luz_gpu.ts')).lab.on); if (!on) siempre = false; }
    res.luzSigue = siempre; if (res.luz === 'ok' && !siempre) mal.push('la luz avanzada elegida a mano se apagó');
    await p.reload(); for (let i = 0; i < 120; i++) { await p.waitForTimeout(500); if (await p.evaluate(() => window.__estado && window.__estado()) === 'menu') break; }
    res.alRecargar = await p.evaluate(() => window.__cineGL.on); if (!res.alRecargar) mal.push('al recargar no quedó en cine');
  }
  console.log(JSON.stringify(res)); console.log(mal.length ? 'MAL: ' + mal.join('. ') : 'OK', 'errores', JSON.stringify(errs.filter((e) => !/404/.test(e)).slice(0, 3)));
  await b.close(); process.exit(mal.length ? 1 : 0);
})();
