// Los cortes de dibujo del héroe (rama movimiento, 11 dic 2026, "Movimiento vivo", entrega 2). En el B, a 60 cuadros por segundo con el
// reloj de la prueba, el héroe hace: correr y pegar (correr > atacar), pegar y salir corriendo (atacar > correr), recibir un golpe
// pesado corriendo, tres golpes encadenados y doblar 90° y 180° en plena carrera. El juego anota qué cuadro se vio y cuánto cambió la
// pose desde el último cambio (`visto` con `__anotarCuadros`, la `distanciaPose` de render/dinamica.ts). Por tipo de cambio: el salto
// dividido por la mediana de los cambios de cuadro dentro de la misma acción (1 = un cuadro más; 2 o más = tirón), y en la carrera los
// cuadros repetidos (el mismo cuadro más de 70 ms) y el salto al doblar.
// Uso: CHROMIUM=... URL="http://127.0.0.1:5197/?modo=b" node -r mudo.cjs juego/herramientas/t3103_heroe_cortes.cjs <etiqueta> [clase]
//   BANDERAS=... el antes. Guarda cuadros (uno de cada dos) y datos.json en /tmp/requiem-pruebas/movimiento2/e2/<etiqueta>_<clase>/
const fs = require('fs'), { execSync } = require('child_process');
const { entrar } = require('./comun_pruebas.cjs');
const et = process.argv[2] || 'prueba', clase = process.argv[3] || 'berserker';
const DIR = `/tmp/requiem-pruebas/movimiento2/e2/${et}_${clase}`; fs.rmSync(DIR, { recursive: true, force: true }); fs.mkdirSync(DIR, { recursive: true });
(async () => {
  const { b, p } = await entrar('pc', clase, 30);
  await p.evaluate(() => window.__ir('a2_dunas')); await p.waitForTimeout(6000);
  await p.evaluate((bs) => { const j = window.__juego(), z = j.zona, h = j.heroe; window.__sinLluvia = true; window.__sinAmbiente = true; window.__sinAmbientePfx = true; window.__sinNumeros = true; window.__anotarCuadros = true;
    for (const x of bs) window[x] = true;
    let mejor = null, md = 0; for (let y = 18; y < z.H - 18; y += 2) for (let x = 18; x < z.W - 18; x += 2) { let libre = true; for (let dy = -9; dy <= 9 && libre; dy++) for (let dx = -9; dx <= 9; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) { libre = false; break; } if (!libre) continue; let d = 99; for (const o of z.objetos) d = Math.min(d, Math.hypot(o.cx - x, o.cy - y)); if (d > md) { md = d; mejor = [x, y]; } }
    h.x = mejor[0] + 0.5; h.y = mejor[1] + 0.5; h.camino = null; window.__sitio = [h.x, h.y]; j.monstruos = j.monstruos.filter(() => false); j.npcs.length = 0; (h.d.thor ??= {}).descanso = 1e9; h.vida = h.vidaMax = 1e7; h.correr = true; }, (process.env.BANDERAS || '').split(',').filter(Boolean));
  // calentar: correr en todos los rumbos y pegar, en tiempo real, para que el pintor y la carrera fina estén
  for (let k = 0; k < 8; k++) { await p.evaluate((k) => { const j = window.__juego(), a = k * Math.PI / 4; window.__mundo.caminarA(j, window.__sitio[0] + Math.cos(a) * 5, window.__sitio[1] + Math.sin(a) * 5); }, k); await p.waitForTimeout(1300); }
  await p.waitForTimeout(6000);
  await p.clock.install(); await p.clock.pauseAt(new Date(Date.now() + 500));
  const A = (f, a) => p.evaluate(f, a);
  const reset = () => A(() => { const j = window.__juego(), h = j.heroe; h.x = window.__sitio[0]; h.y = window.__sitio[1]; h.camino = null; h.destino = null; h.objetivo = null; h.acc = 'quieto'; h.t = 0; h.vida = h.vidaMax; h.correr = true; j.monstruos = j.monstruos.filter((m) => m.dueno); });
  const zombi = (dx, dy) => A(async ([dx, dy]) => { const j = window.__juego(), h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts'); const m = M.crearMonstruo(D.MONSTRUOS.zombi, 10, h.x + dx, h.y + dy, 0, 0); m.vida = m.vidaMax = 1e7; m.estado = 'dormido'; m.cd = 999; j.monstruos.push(m); window.__z = m; }, [dx, dy]);
  const datos = []; let foto = 0;
  const correr = async (n, ev, cada) => { for (let i = 0; i < n; i++) { if (cada) await cada(i); await p.clock.runFor(i % 3 === 2 ? 17 : 16.5);
    const f = await A((ev) => { const h = window.__juego().heroe, v = h.visto; return { ev, kf: window.__fino, acc: v?.acc ?? h.acc, i: v?.i, n: v?.n, dp: v?.dp ?? 0, re: v?.re, x: h.x, y: h.y, dir: h.dir, la: h.acc }; }, i === 0 ? ev : null);
    datos.push(f); if (datos.length % 2 === 0 && foto < 900) await p.screenshot({ path: `${DIR}/f${String(foto++).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 90, clip: { x: 440, y: 160, width: 400, height: 330 } }); } };
  const ir = (dx, dy) => A(([dx, dy]) => { const j = window.__juego(), h = j.heroe; h.objetivo = null; h.correr = true; window.__mundo.caminarA(j, h.x + dx, h.y + dy); }, [dx, dy]);
  const pegar = () => A(() => { const j = window.__juego(), h = j.heroe; h.objetivo = window.__z; });
  for (let vuelta = 0; vuelta < 3; vuelta++) {
    const [ux, uy] = [[1, 0], [0, 1], [0.7, 0.7]][vuelta];
    // correr > atacar > (atacar x2) > correr
    await reset(); await zombi(ux * 7, uy * 7); await correr(5, 'inicio');
    await pegar(); let golpes = 0;
    await correr(150, 'corre_pega', async () => { const la = await A(() => window.__juego().heroe.acc); if (la === 'quieto' && golpes < 3) { golpes++; await pegar(); } });
    await ir(-ux * 7 + uy * 2, -uy * 7 + ux * 2); await correr(70, 'pega_corre');
    // doblar en plena carrera: 90° y 180°
    await ir(uy * 9, -ux * 9); await correr(40, 'corre'); await ir(-ux * 9, -uy * 9); await correr(40, 'dobla90'); await ir(ux * 9, uy * 9); await correr(50, 'dobla180');
    // golpe pesado corriendo
    await ir(-ux * 9, -uy * 9); await correr(25, 'corre2');
    await A(async () => { const j = window.__juego(), h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts'); const m = M.crearMonstruo(D.MONSTRUOS.zombi, 10, h.x + 1, h.y + 1, 0, 0); m.estado = 'dormido'; m.cd = 999; j.monstruos.push(m); M.danar(j, h, { min: h.vidaMax * 0.3, max: h.vidaMax * 0.3, elem: 'fisico', fuente: m, deHeroe: false, sinFallo: true }); h.vida = h.vidaMax; });
    await correr(45, 'herido_corriendo');
  }
  fs.writeFileSync(`${DIR}/datos.json`, JSON.stringify(datos));
  // medir
  const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
  const dentro = {}; for (let k = 1; k < datos.length; k++) { const a = datos[k - 1], c = datos[k]; if (a.acc === c.acc && a.i !== c.i && c.dp > 0) (dentro[c.acc] ??= []).push(c.dp); }
  const mAcc = {}; for (const [k, v] of Object.entries(dentro)) mAcc[k] = med(v); const base = med(Object.values(dentro).flat());
  const cambios = {}; let rep = 0, run = 0, cr = 0;
  for (let k = 1; k < datos.length; k++) { const a = datos[k - 1], c = datos[k];
    if (a.acc !== c.acc) { const key = `${a.acc}>${c.acc}`; (cambios[key] ??= []).push(c.dp / (mAcc[c.acc] || base)); }
    if (c.acc === 'correr') { cr++; if (a.acc === 'correr' && a.i === c.i) { run++; if (run === 5) rep++; } else run = 0; }
    if (c.acc === 'correr' && a.acc === 'correr' && a.dir !== c.dir && a.i !== c.i) (cambios['correr: dobla'] ??= []).push(c.dp / (mAcc.correr || base)); }
  console.log(`${et} ${clase}: mediana dentro de la acción ${Object.entries(mAcc).map(([k, v]) => k + ' ' + v.toFixed(3)).join(', ')}`);
  for (const [k, v] of Object.entries(cambios).sort()) console.log(`  ${k.padEnd(18)} n ${String(v.length).padStart(3)}  mediana ${med(v).toFixed(2)}  máx ${Math.max(...v).toFixed(2)}`);
  console.log(`  carrera: ${cr} cuadros, mismo cuadro más de 70 ms ${rep} veces`);
  { let s45 = 0, s90 = 0, pasos = 0, n = 0, rach = [], r = 0; for (let k = 1; k < datos.length; k++) { const a = datos[k - 1], c = datos[k]; if (!(c.acc === 'correr' || c.acc === 'caminar') || !(a.acc === 'correr' || a.acc === 'caminar') || a.kf == null || c.kf == null || a.kf < 0 || c.kf < 0) continue; n++; const d = Math.min(((c.kf - a.kf) % 16 + 16) % 16, ((a.kf - c.kf) % 16 + 16) % 16); if (d) { pasos++; if (r) rach.push(r); r = 1; } else r++; if (d >= 2) s45++; if (d >= 4) s90++; }
    const med = (v) => { const q = [...v].sort((x, y) => x - y); return q.length ? q[Math.floor(q.length / 2)] : 0; };
    console.log(`  rumbo dibujado andando: ${n} cuadros, ${pasos} cambios, saltos de 45° o más ${s45}, de 90° o más ${s90}, cuadros por rumbo al girar (mediana) ${med(rach.filter((x) => x < 30))}`); }
  try { execSync(`ffmpeg -y -loglevel error -framerate 30 -i ${DIR}/f%04d.jpg -c:v libx264 -pix_fmt yuv420p -crf 18 ${DIR}/video.mp4`); } catch (e) { }
  await b.close();
})();
