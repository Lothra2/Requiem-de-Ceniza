// La portada viva (ui/portada_viva.ts) a la hora que se pida, con el reloj parado: `node t4300_portada_viva.cjs <etiqueta> [pc,pc1080,rick,ancho,ipad,movil,vertical] [segundos,...]`.
// En la nube la tarjeta es por software: `__portadaGL` la fuerza. `SIN_TITULO=1` deja solo la escena, `S=2` los puntos del aparato por punto, `BANDERAS=`, `RAYO=1` un relámpago con la cara del dios.
// Capturas y lámina en /tmp/requiem-pruebas/portada_viva/<etiqueta>/<vista>_<seg>.png y lamina_<vista>.png.
const { chromium } = require('playwright'); const fs = require('fs'), { execFileSync } = require('child_process');
const etq = process.argv[2] || 'ahora', VISTAS = { pc: [1280, 720, false, 1], pc1080: [1920, 1080, false, 1], rick: [2000, 920, false, 1], ancho: [2576, 1188, false, 1], ipad: [1194, 834, true, 2], movil: [844, 390, true, 3], vertical: [390, 844, true, 3] };
const vistas = (process.argv[3] || 'pc1080').split(','), Ts = (process.argv[4] || '0.8,2.2,2.95,3.6,5,9').split(',').map(Number), dir = `/tmp/requiem-pruebas/portada_viva/${etq}`; fs.mkdirSync(dir, { recursive: true });
(async () => {
  for (const v of vistas) {
    const [w, h, tactil, dpr] = VISTAS[v], b = await chromium.launch({ ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: tactil, isMobile: tactil, deviceScaleFactor: dpr }), p = await c.newPage(), errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (/pintura|WebGL|GL_/i.test(m.text())) errs.push(m.text().slice(0, 900)); });
    await p.addInitScript(([ban, S, T0]) => { localStorage.setItem('marca.intro', '1'); window.__portadaGL = true; window.__portadaReloj = T0; if (S) window.__portadaS = S; for (const k of ban) { const [a, x] = k.split('='); window[a] = x === undefined ? true : Number(x); }
      if (!localStorage.getItem('marca.heroes')) window.__sinHeroe = 1; }, [(process.env.BANDERAS || '').split(',').filter(Boolean), Number(process.env.S || 0), Ts[0]]);
    await p.goto(process.env.URL || 'http://127.0.0.1:5190/?modo=b'); await p.waitForFunction(() => window.__estado && window.__estado() === 'menu', null, { timeout: 90000 });
    if (!process.env.SIN_HEROE) { await p.waitForFunction(() => window.__T && window.__T.H, null, { timeout: 60000 }); await p.evaluate(() => { const d = window.__T.H.nuevoHeroe('alquimista', 'Lavit'); d.nivel = 30; d.acto = 4; localStorage.setItem('marca.heroes', JSON.stringify([d])); localStorage.setItem('marca.ultimo', '0'); }); await p.reload(); await p.waitForFunction(() => window.__estado && window.__estado() === 'menu', null, { timeout: 90000 }); }
    if (h > w) { await p.touchscreen.tap(w / 2, h / 2); await p.waitForTimeout(500); }
    await p.waitForFunction(() => window.__portadaViva || window.__pinturaMal, null, { timeout: 60000 }); const fs2 = [];
    for (const T of Ts) {
      await p.evaluate(([T, r]) => { window.__portadaReloj = T; if (r) { window.__relampagoDios = true; } }, [T, process.env.RAYO]); await p.waitForFunction((T) => window.__portadaViva && Math.abs(window.__portadaViva.t - T) < 0.001, T, { timeout: 60000 });
      if (process.env.RAYO) { await p.evaluate((T) => { window.__portadaReloj = T; window.__relampagoYa = true; }, T); await p.waitForTimeout(400); await p.evaluate((T) => { window.__portadaReloj = T + 0.02; }, T); await p.waitForTimeout(700); }
      const m0 = await p.evaluate(() => (window.__portadaMed = { n: 0, fondo: 0, titulo: 0, peor: 0 })); void m0; await p.waitForFunction(() => window.__portadaMed.n >= 2, null, { timeout: 60000 }); const f = `${dir}/${v}_${T}.png`; await p.screenshot({ path: f }); fs2.push(f);
    }
    console.log(v, JSON.stringify(await p.evaluate(() => ({ ...window.__portadaViva, mal: window.__pinturaMal, med: window.__portadaMed }))), 'errores', JSON.stringify([...new Set(errs)]).slice(0, 1500)); await b.close();
    execFileSync('python3', ['-c', `import sys\nfrom PIL import Image\nf=sys.argv[2:]\nim=[Image.open(x).convert('RGB') for x in f]\nw=min(1000,im[0].width); im=[i.resize((w,i.height*w//i.width),Image.LANCZOS) for i in im]; c=2 if len(im)>1 else 1; r=(len(im)+c-1)//c; o=Image.new('RGB',(w*c+6*(c-1),(im[0].height+6)*r)); [o.paste(i,((k%c)*(w+6),(k//c)*(i.height+6))) for k,i in enumerate(im)]; o.save(sys.argv[1])`, `${dir}/lamina_${v}.png`, ...fs2]);
  }
})();
