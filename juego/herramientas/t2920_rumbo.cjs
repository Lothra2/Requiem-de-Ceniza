// Hacia dónde mira el cuerpo contra hacia dónde va (rama movimiento, "Pies sin deslizar"). Rick: "cuando camina a sus 16
// posiciones desliza de lado, quiero que se mueva a donde es". El héroe camina con el juego de verdad (la lógica corre, el
// reloj controlado a 25 cuadros por segundo): con clic (un destino), con el botón apretado (el destino sigue al ratón cada
// cuadro), con la palanca (el destino a 140 puntos de pantalla hacia donde apunta, cada cuadro) y en círculo. En cada cuadro
// se anota el rumbo que se dibuja (`__fino`, en 16) y hacia dónde se movió el cuerpo de verdad; se mide el error en pantalla
// (lo que ve el ojo: el ángulo de la marcha en pantalla contra el del cuadro, ya proyectados).
// Uso: CHROMIUM=... URL=http://127.0.0.1:5196/ node juego/herramientas/t2920_rumbo.cjs <etiqueta> [b|actual] [clase]
//   EQUIPO=1 (con un arma y un pecho raros: el héroe con equipo se pinta en vivo), BANDERAS=..., VIDEO=1 (fotos para el mp4)
const fs = require('fs'), { execSync } = require('child_process');
const { entrar } = require('./comun_pruebas.cjs');
const et = process.argv[2] || 'prueba', modo = process.argv[3] || 'b', clase = process.argv[4] || 'berserker';
const DIR = `/tmp/requiem-pruebas/pies/rumbo/${et}/${modo}_${clase}`; fs.mkdirSync(DIR, { recursive: true });
const URL = (process.env.URL || 'http://127.0.0.1:5196/') + (modo === 'b' ? '?modo=b' : '?modo=actual');
const BANDERAS = (process.env.BANDERAS || '').split(',').filter(Boolean);
(async () => {
  const { b, p } = await entrar('pc', clase, 30, URL);
  await p.evaluate(() => window.__ir('a2_dunas')); await p.waitForTimeout(5000);
  await p.evaluate((B) => { const j = window.__juego(), z = j.zona, h = j.heroe; window.__sinLluvia = true; window.__sinAmbiente = true; window.__sinAmbientePfx = true;
    for (const x of B) window[x.split('=')[0]] = x.includes('=') ? +x.split('=')[1] : true;
    let mejor = null, md = 0;
    for (let y = 24; y < z.H - 24; y += 2) for (let x = 24; x < z.W - 24; x += 2) { let libre = true; for (let dy = -7; dy <= 7 && libre; dy++) for (let dx = -7; dx <= 7; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) { libre = false; break; } if (!libre) continue;
      let d = 99; for (const o of z.objetos) d = Math.min(d, Math.hypot(o.cx - x, o.cy - y)); if (d > md) { md = d; mejor = [x, y]; } }
    if (!mejor) mejor = [Math.floor(h.x), Math.floor(h.y)];
    h.x = mejor[0] + 0.5; h.y = mejor[1] + 0.5; h.camino = null; h.vida = h.vidaMax = 1e7; window.__sitio = [h.x, h.y]; j.monstruos = j.monstruos.filter(() => false); j.npcs.length = 0; (h.d.thor ??= {}).descanso = 1e9; h.correr = false; }, BANDERAS);
  if (process.env.EQUIPO) await p.evaluate(async () => { const j = window.__juego(), h = j.heroe, O = await import('/src/juego/objetos.ts'); try { const a = O.generarObjeto ? O.generarObjeto(30, 'raro', 'arma') : null; if (a) h.d.equipo.arma = a; } catch (e) { console.log(e); } window.__T?.H?.recalc?.(h); });
  // que el pintor y los finos estén (en tiempo real, caminando en los 16)
  for (let i = 0; i < 16; i++) { await p.evaluate((i) => { const j = window.__juego(); window.__mundo.caminarA(j, window.__sitio[0] + 2.5 * Math.cos(i * Math.PI / 8), window.__sitio[1] + 2.5 * Math.sin(i * Math.PI / 8)); }, i); await p.waitForTimeout(process.env.EQUIPO ? 300 : 900); }
  await p.evaluate(() => { const j = window.__juego(), h = j.heroe; h.x = window.__sitio[0]; h.y = window.__sitio[1]; h.camino = null; h.destino = null; });
  await p.clock.install(); await p.clock.pauseAt(new Date(Date.now() + 4000)); for (let i = 0; i < 20; i++) await p.clock.runFor(40);
  const datos = []; let fot = 0;
  const cuadro = async (escena, guion) => {
    if (guion) await p.evaluate(guion[0], guion[1]);
    await p.evaluate(() => { window.__piesLog = []; });
    await p.clock.runFor(40);
    const r = await p.evaluate(() => { const j = window.__juego(), h = j.heroe, L = (window.__piesLog || []).filter((x) => x.e === h.id); return { x: h.x, y: h.y, ru: h.rumbo ?? null, k: window.__fino ?? -1, med: !!window.__medios, dir: h.dir, acc: h.acc, t: j.t, pies: L[L.length - 1] ?? null }; });
    r.escena = escena; datos.push(r);
    if (process.env.VIDEO) await p.screenshot({ path: `${DIR}/f${String(fot++).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 90, clip: { x: 640 - 220, y: 300 - 170, width: 440, height: 340 } });
  };
  const volver = () => p.evaluate(() => { const j = window.__juego(), h = j.heroe; h.x = window.__sitio[0]; h.y = window.__sitio[1]; h.camino = null; h.destino = null; h.acc = 'quieto'; });
  // 1) clic: un destino a 6 casillas en cada uno de 32 rumbos (los 16 y los de en medio)
  for (const corre of [false, true]) for (let k = 0; k < 32; k++) {
    await volver(); await p.evaluate((c) => { window.__juego().heroe.correr = c; }, corre);
    const a = k * Math.PI / 16;
    await cuadro(`clic${corre ? '_corre' : ''}_${k}`, [([a]) => { const j = window.__juego(); window.__mundo.caminarA(j, window.__sitio[0] + 6 * Math.cos(a), window.__sitio[1] + 6 * Math.sin(a)); }, [a]]);
    for (let f = 0; f < 34; f++) await cuadro(`clic${corre ? '_corre' : ''}_${k}`);
  }
  // 2) el botón apretado y 3) la palanca: el destino se renueva cada cuadro hacia el mismo lado de la pantalla
  for (const forma of ['raton', 'palanca']) for (let k = 0; k < 16; k++) {
    await volver(); await p.evaluate(() => { window.__juego().heroe.correr = false; });
    const as = k * Math.PI / 8 + 0.13; // (un ángulo de pantalla cualquiera, no justo en un rumbo)
    for (let f = 0; f < 30; f++) await cuadro(`${forma}_${k}`, [([as, forma]) => { const j = window.__juego(), h = j.heroe; const [hx, hy] = window.__aPant(h.x, h.y); const r = forma === 'raton' ? 220 : 140; const X = hx + Math.cos(as) * r, Y = hy + Math.sin(as) * r;
      // de pantalla al mundo (la vista sin acercar: 16 por casilla a lo ancho, 8 a lo alto)
      const dx = X - hx, dy = Y - hy, wx = (dy / 8 + dx / 16) / 2, wy = (dy / 8 - dx / 16) / 2; window.__mundo.caminarA(j, h.x + wx, h.y + wy); }, [as, forma]]);
  }
  // 4) en círculo, con el botón apretado (el ratón da vueltas alrededor del héroe)
  await volver();
  for (let f = 0; f < 200; f++) await cuadro('circulo', [([f]) => { const j = window.__juego(), h = j.heroe; const as = f * 0.045; const dx = Math.cos(as) * 200, dy = Math.sin(as) * 200, wx = (dy / 8 + dx / 16) / 2, wy = (dy / 8 - dx / 16) / 2; window.__mundo.caminarA(j, h.x + wx, h.y + wy); }, [f]]);
  fs.writeFileSync(`${DIR}/datos.json`, JSON.stringify(datos));
  // (los pies de cada escena en el formato de t2910, para t2910_tabla.py)
  { const casos = [], log = [], idx = {}; for (const d of datos) { if (!d.pies) continue; const g = d.escena.replace(/_\d+$/, '') + ':' + d.pies.acc; if (idx[g] === undefined) { idx[g] = casos.length; casos.push({ cu: 'H', clase: clase + ' ' + d.escena.replace(/_\d+$/, ''), acc: d.pies.acc }); } log.push({ ...d.pies, caso: idx[g] }); }
    fs.writeFileSync(`${DIR}/pies.json`, JSON.stringify({ casos: [{ casos, log }] })); }
  if (process.env.VIDEO) { try { execSync(`ffmpeg -y -loglevel error -framerate 25 -i ${DIR}/f%05d.jpg -c:v libx264 -pix_fmt yuv420p -crf 20 ${DIR}/rumbo.mp4`); execSync(`rm -f ${DIR}/f*.jpg`); } catch (e) { console.log('ffmpeg', String(e).slice(0, 200)); } }
  // el error: ángulo de la marcha en pantalla (de un cuadro al siguiente) contra el del rumbo que se dibuja, ya en pantalla
  const scr = (a) => Math.atan2((Math.cos(a) + Math.sin(a)) / 2, Math.cos(a) - Math.sin(a));
  const por = {};
  for (let i = 1; i < datos.length; i++) { const a = datos[i - 1], c = datos[i]; if (a.escena !== c.escena || !/caminar|correr/.test(c.acc) || c.k < 0) continue;
    const mx = c.x - a.x, my = c.y - a.y; if (Math.hypot(mx, my) < 0.02) continue;
    const marcha = scr(Math.atan2(my, mx)), mira = scr(c.k * Math.PI / 8); let err = ((marcha - mira) * 180 / Math.PI + 540) % 360 - 180;
    const g = c.escena.replace(/_\d+$/, ''); (por[g] ??= []).push(Math.abs(err)); }
  for (const [g, v] of Object.entries(por)) { v.sort((a, b) => a - b); console.log(g.padEnd(12), 'cuadros', String(v.length).padStart(5), 'error en pantalla: medio', (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1), 'p95', v[Math.floor(v.length * 0.95)].toFixed(1), 'máx', v[v.length - 1].toFixed(1), 'de más de 12°', v.filter((x) => x > 12).length); }
  await b.close();
})();
