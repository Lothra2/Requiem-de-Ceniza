// Los menús en el teléfono (revisión de Fable, tanda 2): fotos del inventario (bolsa y equipo), la tienda (curandera y
// herrero), el baúl, el Libro de Odrán (guarda e índice) y el mapa grande en el pueblo, en la misma partida.
//   CHROMIUM=/opt/pw-browsers/chromium URL="http://127.0.0.1:5255/?modo=b" node juego/herramientas/t3810_movil_menus.cjs <etiqueta> [movil|ipad|pc] [escenas]
//   escenas: bolsa,equipo,curandera,herrero,baul,libro,mapa,mapa_campo (por omisión todas). BANDERAS=__movil2Viejo el antes.
// Fotos en /tmp/requiem-pruebas/movil2/<etiqueta>/<vista>. Además escribe medidas.json: el tamaño de la casilla de la bolsa
// (puntos CSS) y si el HUD se dibujó con el mapa abierto.
const fs = require('fs');
const { entrar } = require('./comun_pruebas.cjs');
const et = process.argv[2] || 'ahora', vista = process.argv[3] || 'movil';
const ESC = (process.argv[4] || 'bolsa,equipo,curandera,herrero,baul,libro,mapa,mapa_campo').split(',');
const SAL = `/tmp/requiem-pruebas/movil2/${et}/${vista}`; fs.mkdirSync(SAL, { recursive: true });
const AJ = "d.oro = 60000; d.actosHechos = [1,2,3]; d.misiones = { m1_hambre: 3, m1_campanas: 3, m1_reliquia: 3 };";
(async () => {
  const { b, p, L, errs } = await entrar(vista, 'berserker', 24, process.env.URL, AJ);
  const med = {};
  const foto = async (n) => { await p.waitForTimeout(700); await p.screenshot({ path: `${SAL}/${n}.png` }); };
  const cerrar = () => p.evaluate(() => { const u = window.__ui; u.izq = null; u.der = null; u.ficha = null; u.mapa = false; u.confirmar = null; window.__libroCerrar && window.__libroCerrar(); });
  await p.evaluate(() => window.__ir('a1_refugio', 'centro'));
  await p.waitForFunction(() => window.__juego()?.zona?.id === 'a1_refugio' && window.__estado() === 'juego', null, { timeout: 60000 });
  await p.waitForTimeout(1500);
  await p.evaluate(() => { const { O } = window.__T, d = window.__juego().heroe.d; d.bolsa.length = 0;
    const lista = [O.crearObjeto(24, 'raro'), O.crearObjeto(24, 'magico'), O.crearObjeto(24, 'normal'), O.crearObjeto(24, 'unico'), O.crearPocion('vida', 2), O.crearPocion('mana', 2)];
    for (const o of lista) window.__T.H.recoger(d, o); });
  if (ESC.includes('bolsa') || ESC.includes('equipo')) {
    await p.evaluate(() => { window.__ui.der = 'inv'; window.__ui.izq = null; });
    await foto('bolsa');
    med.bolsa = await p.evaluate(() => { const r = window.__rejillas && window.__rejillas.bolsa; const c = document.getElementById('juego'), k = c.getBoundingClientRect().width / window.__vista().W; return r ? { C: +(r.C * k).toFixed(1) } : null; });
    if (ESC.includes('equipo')) { await p.evaluate(() => { window.__ui.vistaMovil = 'equipo'; }); await foto('equipo'); await p.evaluate(() => { window.__ui.vistaMovil = 'bolsa'; }); }
    await cerrar();
  }
  for (const t of ['curandera', 'herrero']) if (ESC.includes(t)) { await p.evaluate((t) => window.__abrirTienda(t), t); await foto(t); await cerrar(); }
  if (ESC.includes('baul')) { await p.evaluate(() => { window.__ui.izq = 'cofre'; window.__ui.der = 'inv'; }); await foto('baul'); await cerrar(); }
  if (ESC.includes('libro')) { await p.evaluate(() => window.__libroAbrir && window.__libroAbrir()); await p.waitForTimeout(3500); await foto('libro'); await cerrar(); await p.waitForTimeout(800); }
  if (ESC.includes('mapa')) { await p.evaluate(() => { window.__ui.mapa = true; }); await foto('mapa'); await cerrar(); }
  if (ESC.includes('mapa_campo')) {
    await p.evaluate(() => window.__ir('a1_paramo', 'centro'));
    await p.waitForFunction(() => window.__juego()?.zona?.id === 'a1_paramo' && window.__estado() === 'juego', null, { timeout: 60000 });
    await p.waitForTimeout(1500); await p.evaluate(() => { window.__ui.mapa = true; }); await foto('mapa_campo'); await cerrar();
  }
  fs.writeFileSync(`${SAL}/medidas.json`, JSON.stringify(med, null, 1));
  console.log(JSON.stringify(med), errs.length ? 'errores: ' + errs.slice(0, 4).join(' | ') : 'sin errores');
  await b.close();
})();
