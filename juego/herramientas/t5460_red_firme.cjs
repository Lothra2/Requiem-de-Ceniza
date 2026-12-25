// Recién publicada una versión, GitHub contesta 503 a ratos (25 dic 2026, visto en la dirección real). Se imita: la primera vez que se pide cada archivo del juego (y la mitad de las veces la segunda) la respuesta
// es 503, y al abrir la página el programa principal también falla una vez. Tiene que terminar todo cargado: el HUD, los íconos, el 3D del héroe, el sonido y la zona, sin nada perdido.
// Uso: node juego/herramientas/t5460_red_firme.cjs [pc|movil]     (URL=, VIEJA=1 sin el blindaje: tiene que quedar algo sin cargar)
const { chromium, devices } = require('playwright');
(async () => {
  const V = process.argv[2] || 'pc', URL0 = process.env.URL || 'http://127.0.0.1:5190/?modo=b', VIEJA = !!process.env.VIEJA, mal = [];
  process.on('unhandledRejection', (e) => { console.log('FALLA', String(e).slice(0, 400)); process.exit(1); });
  const b = await chromium.launch({ ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}) }), c = await b.newContext(V === 'movil' ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 } : { viewport: { width: 1280, height: 720 } });
  await c.addInitScript((v) => { localStorage.setItem('marca.intro', '1'); if (v) window.__redVieja = true; }, VIEJA);
  const p = await c.newPage(), veces = new Map(); let malos = 0, abre = 0, activo = false; const errs = []; p.on('pageerror', (e) => errs.push(e.message)); const avisos = []; p.on('console', (m) => { if (m.type() === 'warning' && /hilo|obrero|worker/i.test(m.text())) avisos.push(m.text().slice(0, 140)); });
  await c.route('**/*', async (r) => { const u = new URL(r.request().url()); const k = u.pathname; if (!/^http:\/\/(127|localhost)/.test(u.href)) return r.fallback();
    if (/\/src\/main\.ts$/.test(k) && !VIEJA && abre < 1) { abre++; return r.fulfill({ status: 503, body: 'ocupado' }); }
    const cosa = /\/(assets|mov)\//.test(k) && !/version\.json|\.ts$|\?import/.test(u.href) || /lib3\/.*\.js$|\.worker\.ts$/.test(k); if (!activo || !cosa) return r.fallback();
    const n = (veces.get(k) ?? 0) + 1; veces.set(k, n); let h = 0; for (const x of k) h = (h * 31 + x.charCodeAt(0)) >>> 0; if (n === 1 && h % 3 !== 0 || n === 2 && h % 6 === 1) { malos++; return r.fulfill({ status: 503, body: 'ocupado' }); } return r.fallback(); });
  activo = true; await p.goto(URL0); const est = () => p.evaluate(() => window.__estado && window.__estado()).catch(() => null);
  for (let i = 0; i < 160 && (await est()) !== 'menu'; i++) await p.waitForTimeout(500); if ((await est()) !== 'menu') mal.push('no llegó al menú');
  await p.waitForFunction(() => window.__T && window.__T.H, null, { timeout: 60000 });
  await p.evaluate(() => { const d = window.__T.H.nuevoHeroe('templario', 'Red'); d.nivel = 30; d.misiones = { m1_hambre: 3, m1_campanas: 2 }; localStorage.setItem('marca.heroes', JSON.stringify([d])); }); veces.clear();
  await p.reload(); for (let i = 0; i < 160 && (await est()) !== 'menu'; i++) await p.waitForTimeout(500); await p.waitForTimeout(5000);
  const L = await p.evaluate(() => { const r = document.getElementById('juego').getBoundingClientRect(), v = window.__vista(); return { k: r.width / v.W, l: r.left, t: r.top }; });
  const tap = (x, y) => (V === 'movil' ? p.touchscreen.tap(L.l + x * L.k, L.t + y * L.k) : p.mouse.click(L.l + x * L.k, L.t + y * L.k));
  { let q = null; for (let i = 0; i < 100 && !q; i++) { q = await p.evaluate(() => window.__menuFilas && window.__menuFilas.continuar); if (!q) await p.waitForTimeout(200); } if (q) await tap(q[0], q[1]); }
  for (let i = 0; i < 120 && (await est()) !== 'juego'; i++) { await p.waitForTimeout(500); if ((await est()) === 'cine') await p.keyboard.press('Escape'); } if ((await est()) !== 'juego') mal.push('no entró al juego');
  for (let i = 0; i < 100; i++) { await p.waitForTimeout(500); if (await p.evaluate(() => window.__vueloUsa?.() || window.__pintorBMuerto)) break; } await p.waitForTimeout(6000);
  const r = await p.evaluate(() => ({ red: window.__red, heroe: window.__vueloUsa?.() ?? null, muerto: window.__pintorBMuerto ?? null, hud: window.__hudPintado?.listo ?? window.__hudVisto ?? null, atlas: window.__atlasVivos?.().length ?? 0, zona: window.__juego?.()?.zona?.id ?? null, grandes: window.__grandes?.().obrero ?? null, suelo: (window.__sueloErrores ?? []).length, letras: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '') + f.weight + (f.style === 'italic' ? 'i' : '')).sort().join(' ') }));
  // (lo que se pidió recién, al final de la prueba, todavía está en su pausa: se le da tiempo)
  const faltan = () => [...veces].filter(([k, n]) => n === 1 && [...k].reduce((h, x) => (h * 31 + x.charCodeAt(0)) >>> 0, 0) % 3 !== 0).length; for (let i = 0; i < 16 && faltan(); i++) await p.waitForTimeout(1000);
  const pendientes = [...veces].filter(([k, n]) => n === 1 && [...k].reduce((h, x) => (h * 31 + x.charCodeAt(0)) >>> 0, 0) % 3 !== 0).map(([k]) => k.split('/').slice(-2).join('/'));
  await p.screenshot({ path: `/tmp/requiem-pruebas/red_firme_${V}${VIEJA ? '_vieja' : ''}.png` });
  console.log(JSON.stringify({ ...r, contestados503: malos, abrio: abre, archivos: veces.size, sinVolverAPedir: pendientes.length }), pendientes.slice(0, 12).join(' '));
  if (!VIEJA) { if (r.muerto) mal.push('el 3D del héroe quedó sin abrir: ' + r.muerto); if (!r.heroe) mal.push('el héroe no quedó al vuelo'); if (!r.grandes) mal.push('el hilo de los cuerpos grandes no abrió'); if (r.letras.split(' ').length !== 5) mal.push('faltan letras: ' + r.letras); if (avisos.length) mal.push('avisos: ' + avisos.join(' | ')); if (r.red?.perdidas) mal.push(r.red.perdidas + ' cosas perdidas'); if (pendientes.length) mal.push(pendientes.length + ' archivos que nadie volvió a pedir'); if (abre !== 1) mal.push('no se probó la apertura'); }
  console.log(mal.length ? 'MAL: ' + mal.join('. ') : 'OK', 'errores', JSON.stringify(errs.slice(0, 3))); await b.close(); process.exit(mal.length ? 1 : 0);
})();
