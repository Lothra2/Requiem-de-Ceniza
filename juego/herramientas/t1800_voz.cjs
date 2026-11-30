// La voz del héroe (audio/voz.ts) en el juego: qué sonó, cuándo y que nunca se enciman.
// Uso: CHROMIUM=/opt/pw-browsers/chromium URL=http://127.0.0.1:5202/ node juego/herramientas/t1800_voz.cjs [pc|movil] [clase]
// Intercepta AudioBufferSourceNode.start (cada arranque con la duración de su buffer) y lee `__voz.sonadas` (el archivo de cada
// frase). Revisa: sin maná una sola vez aunque se pida 20 veces, el nivel, la prioridad (el legendario corta a la bolsa llena),
// la zona nueva solo la primera vez, la vida baja una vez, el idioma, la clase, `__vozVieja`, el volumen en 0 y que dos frases
// nunca suenen a la vez. Escribe /tmp/requiem-pruebas/voz/<vista>.json.
const { chromium, devices } = require('playwright');
const fs = require('fs');
const vista = process.argv[2] || 'pc', clase = process.argv[3] || (vista === 'pc' ? 'templario' : 'arcanista');
const URL = process.env.URL || 'http://127.0.0.1:5202/';
const VISTAS = { pc: { viewport: { width: 1280, height: 720 } }, movil: { ...devices['iPhone 13'], viewport: { width: 844, height: 390 } } };
const SAL = '/tmp/requiem-pruebas/voz'; fs.mkdirSync(SAL, { recursive: true });
const fallas = [], ok = (c, m) => { console.log((c ? 'ok    ' : 'FALLA ') + m); if (!c) fallas.push(m); };

(async () => {
  const b = await chromium.launch({ ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), args: ['--autoplay-policy=no-user-gesture-required'] });
  const c = await b.newContext({ ...VISTAS[vista] }); const p = await c.newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript(() => {
    localStorage.setItem('marca.intro', '1');
    window.__arranques = [];
    const o = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...a) { if (this.buffer && this.buffer.duration > 0.4 && this.buffer.numberOfChannels === 1 && this.buffer.duration < 5) window.__arranques.push({ ms: performance.now(), dur: this.buffer.duration }); return o.apply(this, a); };
  });
  const aMenu = async () => { for (let i = 0; i < 80; i++) { await p.waitForTimeout(500); if (await p.evaluate(() => window.__estado && window.__estado()) === 'menu') break; } };
  await p.goto(URL); await aMenu();
  await p.waitForFunction(() => window.__T && window.__T.H, null, { timeout: 60000 });
  await p.evaluate((clase) => { const d = window.__T.H.nuevoHeroe(clase, 'Voz'); d.nivel = 5; d.misiones = { m1_hambre: 3, m1_campanas: 2 }; localStorage.setItem('marca.heroes', JSON.stringify([d])); }, clase);
  await p.reload(); await aMenu(); await p.waitForTimeout(3000);
  const L = await p.evaluate(() => { const cv = document.getElementById('juego'); const r = cv.getBoundingClientRect(); const v = window.__vista ? window.__vista() : { W: cv.width, H: cv.height }; return { k: r.width / v.W, l: r.left, t: r.top }; });
  const tap = async (x, y) => { if (vista !== 'pc') await p.touchscreen.tap(L.l + x * L.k, L.t + y * L.k); else await p.mouse.click(L.l + x * L.k, L.t + y * L.k); };
  { let cc = null; for (let i = 0; i < 40 && !cc; i++) { await p.waitForTimeout(500); cc = await p.evaluate(() => window.__menuFilas && window.__menuFilas.continuar); } await tap(cc[0], cc[1]); }
  for (let i = 0; i < 80; i++) { await p.waitForTimeout(400); if (await p.evaluate(() => window.__estado()) === 'juego') break; }
  await p.waitForFunction(() => window.__voz && window.__voz.estado().indice && window.__mundo, null, { timeout: 30000 });
  // el héroe invulnerable y lejos de todo, para que nada más hable
  await p.evaluate(() => { const j = window.__juego(); j.monstruos.length = 0; });
  await p.waitForTimeout(2500);
  const est0 = await p.evaluate(() => window.__voz.estado());
  ok(est0.bajados >= 20, `bajó los archivos de su clase y su idioma (${est0.bajados})`);
  const sonadas = () => p.evaluate(() => window.__voz.sonadas.slice());
  const marca = () => p.evaluate(() => window.__voz.sonadas.length);
  const espera = (s) => p.waitForTimeout(s * 1000);
  // (30 nov 2026) los avisos llevan su etiqueta de voz (audio/aviso_voz.ts): la prueba los manda etiquetados como el juego
  const MSG = (es, en, m) => p.evaluate(([es, en, m]) => { const j = window.__juego(); window.__mundo.msg(j, window.__avisoVoz(m, [es, en])); }, [es, en, m]);

  // 1. sin maná: 20 pedidos en 3 s, una sola frase (y por el camino de verdad: usarHabilidad sin maná)
  let n0 = await marca();
  for (let i = 0; i < 20; i++) { await p.evaluate(() => { const j = window.__juego(), h = j.heroe; h.mana = 0; const hb = window.__mundo; const id = Object.keys(h.d.habs).find((k) => h.d.habs[k] > 0 && hb.costoMana(j, hb.habilidadDe(k)) > 0); hb.msg(j, window.__avisoVoz('sin_mana', ['No tengo suficiente maná.', 'Not enough mana.'])); }); await espera(0.15); }
  await espera(1.5);
  let s = (await sonadas()).slice(n0);
  ok(s.length === 1 && s[0].m === 'sin_mana', `sin maná pedido 20 veces suena una vez (${s.map((x) => x.m).join(',')})`);
  ok(s.length && s[0].a.startsWith(clase + '/es/'), `es la voz de su clase en español (${s[0] && s[0].a})`);
  await espera(3);

  // 2. subir de nivel
  n0 = await marca();
  await p.evaluate(() => { const j = window.__juego(); window.__mundo.ganarXp(j, 1e6); });
  await espera(2.5);
  s = (await sonadas()).slice(n0);
  ok(s.some((x) => x.m === 'nivel'), `subir de nivel (${s.map((x) => x.m).join(',')})`);
  await espera(3);

  // 3. prioridad: la bolsa llena empieza y un legendario que cae la corta
  n0 = await marca();
  await MSG('No tengo lugar.', 'I have no room.', 'bolsa_llena');
  await espera(0.25);
  await p.evaluate(() => { const j = window.__juego(), h = j.heroe; const o = window.__T.O.crearObjeto(30, 'legendario'); window.__mundo.soltar(j, h.x + 1, h.y + 1, [{ obj: o }]); });
  await espera(3);
  s = (await sonadas()).slice(n0);
  ok(s.length === 2 && s[0].m === 'bolsa_llena' && s[1].m === 'legendario', `el legendario corta a la bolsa llena (${s.map((x) => x.m).join(',')})`);
  await espera(3);

  // 4. pedidos de poca prioridad mientras suena otra: se descartan (nunca encimadas)
  n0 = await marca();
  await MSG('Cinturón lleno.', 'Belt is full.', 'no_cargar');
  await espera(0.2);
  await MSG('No cumplo los requisitos.', 'I do not meet the requirements.', 'no_usar');
  await espera(3);
  s = (await sonadas()).slice(n0);
  ok(s.length === 1 && s[0].m === 'no_cargar', `lo de igual prioridad no pisa a la que suena (${s.map((x) => x.m).join(',')})`);
  await espera(2);

  // 5. zona nueva la primera vez, al volver no
  n0 = await marca();
  await p.evaluate(() => window.__ir('a1_paramo')); await espera(1);
  await p.evaluate(() => { window.__juego().monstruos.length = 0; }); await espera(3);
  s = (await sonadas()).slice(n0);
  ok(s.some((x) => x.m === 'zona_nueva'), `zona nueva al pisar el Páramo (${s.map((x) => x.m).join(',')})`);
  await p.evaluate(() => window.__voz.olvidar());
  n0 = await marca();
  await p.evaluate(() => window.__ir('a1_refugio')); await espera(1.5);
  await p.evaluate(() => window.__ir('a1_paramo')); await espera(1); await p.evaluate(() => { window.__juego().monstruos.length = 0; }); await espera(3);
  s = (await sonadas()).slice(n0);
  ok(!s.some((x) => x.m === 'zona_nueva'), `al volver al Páramo no la repite (${s.map((x) => x.m).join(',')})`);

  // 5b. sin maná por el camino de verdad (usarHabilidad con un poder que cuesta, fuera del pueblo)
  await p.evaluate(() => window.__voz.olvidar());
  n0 = await marca();
  const conPoder = await p.evaluate(() => { const j = window.__juego(), h = j.heroe, M = window.__mundo; const hb = M.habilidadDe(Object.keys(h.d.habs).find((k) => h.d.habs[k] > 0 && M.habilidadDe(k).tipo !== 'pasiva' && M.habilidadDe(k).tipo !== 'aura') || 'ataque'); if (!hb.mana || !hb.mana[0]) return null; h.mana = 0; M.usarHabilidad(j, hb.id, h.x + 2, h.y + 2, null, true); return hb.id; });
  await espera(2.5);
  s = (await sonadas()).slice(n0);
  if (conPoder) ok(s.some((x) => x.m === 'sin_mana'), `usar ${conPoder} sin maná en el Páramo lo dice (${s.map((x) => x.m).join(',')})`);
  else console.log('      (el héroe de salida no tiene un poder con costo: el camino de verdad no se prueba)');
  await espera(1);
  // 6. vida baja: una vez, y otra solo después de pasar de 45 %
  n0 = await marca();
  for (let i = 0; i < 10; i++) { await p.evaluate(() => { const h = window.__juego().heroe; h.vida = Math.max(1, h.vidaMax * 0.15); }); await espera(0.3); }
  await espera(2);
  s = (await sonadas()).slice(n0);
  ok(s.filter((x) => x.m === 'vida_baja').length === 1, `vida baja una sola vez (${s.map((x) => x.m).join(',')})`);
  await p.evaluate(() => { const h = window.__juego().heroe; h.vida = h.vidaMax; });
  await espera(1.5);

  // 7. inglés
  n0 = await marca();
  await p.evaluate(() => { window.__juego().idi = 1; window.__voz.olvidar(); });
  await espera(1.5);
  await p.evaluate(() => window.__voz.decir('poder_nuevo')); await espera(2.5);
  s = (await sonadas()).slice(n0);
  ok(s.length === 1 && s[0].a.startsWith(clase + '/en/'), `en inglés sale la voz inglesa (${s[0] && s[0].a} "${s[0] && s[0].t}")`);
  // 7c. (30 nov 2026) en inglés, cada aviso por su etiqueta: con el texto cambiado sigue hablando, y un texto sin etiqueta
  // (aunque diga lo de siempre) no hace hablar a nadie. Y sin maná por el camino de verdad, en inglés.
  for (const [m, es, en] of [['sin_mana', 'xx', 'Mana? none.'], ['bolsa_llena', 'yy', 'Bag?'], ['no_cargar', 'zz', 'Belt.'], ['no_usar', 'ww', 'Nope.'], ...(clase === 'berserker' ? [['sin_furia', 'vv', 'Fury.']] : [])]) {
    await p.evaluate(() => window.__voz.olvidar()); await espera(1.6); n0 = await marca();
    await MSG(es, en, m); await espera(2.2);
    s = (await sonadas()).slice(n0);
    ok(s.length === 1 && s[0].m === m && s[0].a.includes('/en/'), `en inglés el aviso ${m} habla por su etiqueta (${s[0] && s[0].a} "${s[0] && s[0].t}")`);
  }
  await p.evaluate(() => window.__voz.olvidar()); await espera(1.6); n0 = await marca();
  await p.evaluate(() => { const j = window.__juego(); window.__mundo.msg(j, ['No tengo lugar.', 'I have no room.']); }); await espera(2);
  s = (await sonadas()).slice(n0);
  ok(s.length === 0, `un mensaje sin etiqueta no la hace hablar aunque diga lo mismo (${s.length})`);
  await p.evaluate(() => window.__voz.olvidar()); await espera(1.6); n0 = await marca();
  const conPoderEn = await p.evaluate(() => { const j = window.__juego(), h = j.heroe, M = window.__mundo; const id = Object.keys(h.d.habs).find((k) => h.d.habs[k] > 0 && M.habilidadDe(k).tipo !== 'pasiva' && M.habilidadDe(k).tipo !== 'aura' && M.costoMana(j, M.habilidadDe(k)) > 0); if (!id || j.zona.tipo === 'pueblo') return null; h.mana = 0; M.usarHabilidad(j, id, h.x + 2, h.y + 2, null, false); return id; });
  await espera(2.2);
  s = (await sonadas()).slice(n0);
  if (conPoderEn) ok(s.some((x) => x.m === 'sin_mana' && x.a.includes('/en/')), `en inglés, usar ${conPoderEn} sin maná lo dice (${s.map((x) => x.a).join(',')})`);
  await p.evaluate(() => { window.__juego().idi = 0; });

  // 7b. el otro cuerpo: con aspecto.genero distinto al de la clase habla la segunda voz (<clase>_h o <clase>_m)
  n0 = await marca();
  const otro = await p.evaluate(() => { const d = window.__juego().heroe.d, m = ['arcanista', 'cazadora', 'alquimista'].includes(d.clase); d.aspecto = { ...(d.aspecto || {}), genero: m ? 'h' : 'm' }; window.__voz.olvidar(); return d.clase + '_' + (m ? 'h' : 'm'); });
  await espera(2.5);
  await p.evaluate(() => window.__voz.decir('poder_nuevo')); await espera(2.5);
  s = (await sonadas()).slice(n0);
  ok(s.length === 1 && s[0].a.startsWith(otro + '/es/'), `con el otro cuerpo habla la otra voz (${s[0] && s[0].a})`);
  await p.evaluate(() => { const d = window.__juego().heroe.d; delete d.aspecto; window.__voz.olvidar(); });
  await espera(1.5);

  // 8. apagada: __vozVieja y el volumen en 0
  n0 = await marca();
  await p.evaluate(() => { window.__vozVieja = true; window.__voz.olvidar(); window.__voz.decir('relicario'); }); await espera(1.6);
  await p.evaluate(() => { window.__vozVieja = false; window.__voz.opciones.vol = 0; window.__voz.decir('relicario'); }); await espera(1.6);
  s = (await sonadas()).slice(n0);
  ok(s.length === 0, `con __vozVieja o el volumen en 0 no habla (${s.length})`);
  await p.evaluate(() => { window.__voz.opciones.vol = 0.8; });

  // 9. lo que de verdad arrancó en el audio y que nunca hubo dos a la vez
  const todo = await sonadas(), arr = await p.evaluate(() => window.__arranques.slice());
  const dur = {}; // la duración de cada frase por lo que arrancó en el audio cerca de su anotación
  let encimadas = 0;
  for (let i = 1; i < todo.length; i++) {
    const a = todo[i - 1], bb = todo[i], ar = arr.find((x) => Math.abs(x.ms - a.ms) < 60);
    const d = ar ? ar.dur : 0; dur[a.a] = d;
    const prioMayor = ['jefe_muerto', 'legendario', 'jefe_visto', 'vida_baja', 'nivel', 'cadaver', 'relicario'].indexOf(bb.m) >= 0 && bb.m !== a.m;
    if (bb.ms < a.ms + d * 1000 - 30 && !prioMayor) encimadas++;
  }
  const arrancadas = todo.filter((x) => arr.some((y) => Math.abs(y.ms - x.ms) < 60)).length;
  ok(arrancadas === todo.length, `cada frase anotada arrancó en el audio (${arrancadas} de ${todo.length})`);
  ok(encimadas === 0, `ninguna frase encima de otra sin ganarle en prioridad (${encimadas})`);
  ok(errs.length === 0, `sin errores en la página (${errs.slice(0, 3).join(' | ')})`);
  fs.writeFileSync(`${SAL}/${vista}.json`, JSON.stringify({ clase, sonadas: todo, arranques: arr, fallas }, null, 1));
  console.log(todo.map((x) => `  ${x.m.padEnd(12)} ${x.a.padEnd(36)} ${x.t}`).join('\n'));
  await b.close();
  console.log(fallas.length ? `\n${fallas.length} FALLAS` : '\nTODO OK');
  process.exit(fallas.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
