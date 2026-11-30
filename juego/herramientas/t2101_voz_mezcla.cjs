// La voz del héroe contra la mezcla de una pelea de verdad (30 nov 2026): con la cadena del juego (el maestro, la música de
// combate, los efectos de los golpes y la reverberación), mide cada ~46 ms el nivel de la voz (su bus) y el de todo lo que sale
// del maestro, y saca el resto (todo menos la voz). Para cada frase: la voz y el resto en dB (RMS) en esas ventanas, y la
// diferencia. La meta es la voz 3 a 6 dB sobre la mezcla de pelea. Corre la pelea dos veces: `ANTES=1` con `__vozMezclaVieja`.
//   CHROMIUM=/opt/pw-browsers/chromium URL=http://127.0.0.1:5202/ node juego/herramientas/t2101_voz_mezcla.cjs [clase] [idioma 0|1]
// Escribe /tmp/requiem-pruebas/voz/mezcla_<clase>_<antes|ahora>.json
const { chromium } = require('playwright');
const fs = require('fs');
const clase = process.argv[2] || 'berserker', idi = +(process.argv[3] || 0);
const URL = process.env.URL || 'http://127.0.0.1:5202/', ANTES = !!process.env.ANTES, SEG = +(process.env.SEG || 40);
const SAL = '/tmp/requiem-pruebas/voz'; fs.mkdirSync(SAL, { recursive: true });
(async () => {
  const b = await chromium.launch({ ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), args: ['--autoplay-policy=no-user-gesture-required'] });
  const c = await b.newContext({ viewport: { width: 1280, height: 720 } }); const p = await c.newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript((antes) => { localStorage.setItem('marca.intro', '1'); if (antes) window.__vozMezclaVieja = true; }, ANTES);
  if (process.env.SIN_AGACHAR) await p.addInitScript(() => { window.__vozSinAgachar = true; });
  const aMenu = async () => { for (let i = 0; i < 80; i++) { await p.waitForTimeout(500); if (await p.evaluate(() => window.__estado && window.__estado()) === 'menu') break; } };
  await p.goto(URL); await aMenu();
  await p.waitForFunction(() => window.__T && window.__T.H, null, { timeout: 60000 });
  await p.evaluate(([clase]) => { const d = window.__T.H.nuevoHeroe(clase, 'Mezcla'); d.nivel = 30; d.misiones = { m1_hambre: 3, m1_campanas: 2 }; d.agresivo = true; localStorage.setItem('marca.heroes', JSON.stringify([d])); }, [clase]);
  await p.reload(); await aMenu(); await p.waitForTimeout(3000);
  await p.mouse.click(640, 360); // (el gesto que desbloquea el audio)
  { let cc = null; for (let i = 0; i < 40 && !cc; i++) { await p.waitForTimeout(500); cc = await p.evaluate(() => window.__menuFilas && window.__menuFilas.continuar); } await p.mouse.click(cc[0], cc[1]); }
  for (let i = 0; i < 80; i++) { await p.waitForTimeout(400); if (await p.evaluate(() => window.__estado()) === 'juego') break; }
  await p.evaluate(() => window.__ir('a1_paramo', 'centro'));
  await p.waitForFunction(() => window.__juego()?.zona?.id === 'a1_paramo' && window.__voz && window.__voz.estado().indice, null, { timeout: 60000 });
  await p.evaluate((idi) => { window.__juego().idi = idi; window.__voz.olvidar(); }, idi);
  await p.waitForTimeout(4000);
  // la pelea: el héroe no muere, una docena de zombis y esqueletos encima que se reponen, y el héroe pega solo (agresivo)
  const reponer = () => p.evaluate(() => { const j = window.__juego(), h = j.heroe, M = window.__mundo, MON = window.__T.MON.MONSTRUOS;
    h.vida = h.vidaMax; h.mana = h.c.manaMax; const vivos = j.monstruos.filter((m) => !m.muerto && !m.dueno).length;
    for (let i = vivos; i < 12; i++) { const a = Math.random() * 6.3, r = 2 + Math.random() * 3; const m = M.crearMonstruo(i % 2 ? MON.zombi : MON.esqueleto, 25, h.x + Math.cos(a) * r, h.y + Math.sin(a) * r, 0, 0); if (m) { m.estado = 'perseguir'; m.objetivo = h; j.monstruos.push(m); } }
    const blanco = j.monstruos.find((m) => !m.muerto && !m.dueno); if (blanco) { h.objetivo = blanco; } });
  await reponer(); await p.waitForTimeout(2500);
  await p.evaluate(() => window.__voz.mezcla(true));
  const MOM = ['nivel', 'legendario', 'jefe_visto', 'poder_nuevo', 'relicario', 'cadaver', 'jefe_muerto', 'zona_nueva'];
  const t0 = Date.now(); let k = 0, ult = 0;
  while (Date.now() - t0 < SEG * 1000) {
    await reponer();
    if (Date.now() - ult > 3600) { ult = Date.now(); const m = MOM[k++ % MOM.length]; await p.evaluate((m) => { window.__voz.olvidar(); window.__voz.decir(m); }, m); }
    await p.waitForTimeout(250);
  }
  const datos = await p.evaluate(() => window.__voz.mezcla(false));
  const sonadas = await p.evaluate(() => window.__voz.sonadas.map((s) => s.a));
  const agach = await p.evaluate(() => window.__voz.agachadas());
  await b.close();
  // el resto: lo que sale del maestro menos la voz (potencias)
  const pot = (db) => Math.pow(10, db / 10), dB = (p) => 10 * Math.log10(Math.max(1e-12, p));
  const filas = (datos || []).map((d) => ({ ...d, resto: dB(Math.max(1e-12, pot(d.todo) - pot(d.voz))) }));
  // las frases: tramos con la voz encendida (más de -45 dB), juntando huecos de hasta 3 ventanas
  const frases = []; let cur = null, hueco = 0;
  for (const f of filas) { if (f.voz > -45) { if (!cur) cur = []; cur.push(f); hueco = 0; } else if (cur) { if (++hueco > 3) { if (cur.length >= 6) frases.push(cur); cur = null; } } }
  if (cur && cur.length >= 6) frases.push(cur);
  const media = (xs, k) => dB(xs.reduce((s, f) => s + pot(f[k]), 0) / xs.length);
  const res = frases.map((fr) => { const v = media(fr, 'voz'), r = media(fr, 'resto'); return { v: +v.toFixed(1), resto: +r.toFixed(1), dif: +(v - r).toFixed(1), n: fr.length }; });
  const sinVoz = filas.filter((f) => f.voz < -60), pelea = sinVoz.length ? media(sinVoz, 'todo') : null;
  const difs = res.map((r) => r.dif).sort((a, b) => a - b), mediana = difs.length ? difs[Math.floor(difs.length / 2)] : null;
  console.log(`${ANTES ? 'ANTES' : 'AHORA'} ${clase} ${idi ? 'en' : 'es'}: ${res.length} frases, pelea sin voz ${pelea && pelea.toFixed(1)} dB, bajó el resto ${agach.n} veces (carga ${JSON.stringify(agach.carga)})`);
  for (const r of res) console.log(`  voz ${r.v} dB  resto ${r.resto} dB  diferencia ${r.dif > 0 ? '+' : ''}${r.dif} dB  (${r.n} ventanas)`);
  console.log(`  mediana de la diferencia: ${mediana} dB (meta +3 a +6), de ${difs[0]} a ${difs[difs.length - 1]}`);
  fs.writeFileSync(`${SAL}/mezcla_${clase}_${idi ? 'en' : 'es'}_${ANTES ? 'antes' : 'ahora'}.json`, JSON.stringify({ res, pelea, mediana, sonadas, agach }, null, 1));
  if (errs.length) console.log('errores', errs.slice(0, 3));
})().catch((e) => { console.error(e); process.exit(1); });
