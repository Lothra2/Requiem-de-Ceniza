// Reponer una partida perdida (Rick, 20 dic 2026: la app de la pantalla de inicio del iPhone se borró con su partida). Arma
// con las funciones del propio juego dos héroes de nivel 30 al empezar el acto 4 (actos 1 a 3 hechos, sus misiones entregadas
// con sus premios, piedras de viaje, Thor con lo mejor de su nivel y el Ceniciento de Hald contratado), los guarda, entra a
// jugar con cada uno, guarda con el juego y saca el código con la misma función de Opciones, Partida, Sacar.
//   CHROMIUM=/opt/pw-browsers/chromium URL=http://127.0.0.1:5263/ node juego/herramientas/t3950_reponer_partida.cjs
// Deja en /tmp/requiem-pruebas/reponer: partida.txt (el código), partida.json (los héroes legibles) y resumen.txt.
// No cambia nada del juego: todo va por módulos que el servidor de desarrollo ya sirve.
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = (process.env.URL || 'http://127.0.0.1:5263/').replace(/\/?$/, '/');
const SAL = '/tmp/requiem-pruebas/reponer';
fs.mkdirSync(SAL, { recursive: true });

// lo que corre en la página: arma un héroe y lo devuelve (DatosHeroe)
const ARMAR = async ({ clase, nombre, aspecto, oro, oficio, eleccion, extras, atajos, der, reparto, armas }) => {
  const H = await import('/src/juego/heroe.ts'), O = await import('/src/juego/objetos.ts'), D2 = await import('/src/juego/objetos_d2.ts');
  const A = await import('/src/mundo/actos.ts'), HI = await import('/src/juego/historia.ts'), RE = await import('/src/juego/reinicio.ts');
  const ME = await import('/src/juego/merc.ts'), AR = await import('/src/datos/arsenal.ts'), D = await import('/src/datos/objetos_datos.ts');
  const MON = await import('/src/datos/monstruos.ts'), HAB = await import('/src/datos/clases.ts');
  const B = O.BASE_POR_ID, nota = [];
  const d = H.nuevoHeroe(clase, nombre);
  if (aspecto) d.aspecto = aspecto;
  // ---- las misiones de los actos 1 a 3, entregadas en orden como lo hace `entregar` (ui/juego_ui.ts)
  const premiosObj = [];
  RE.prepararVitDon(d);
  const nivelActo = { 1: 8, 2: 16, 3: 24 };
  const darPremio = (p, acto) => {
    if (p.habilidad) d.puntosHab += p.habilidad;
    if (p.atributos) d.puntosAtrib += p.atributos;
    if (p.vida) { RE.sumarVitDon(d, p.vida); d.vit += Math.round(p.vida / 3); }
    if (p.unico) { const o = O.crearUnicoId(p.unico, 1); if (o) premiosObj.push(o); }
    if (p.objeto) premiosObj.push(O.crearObjeto(nivelActo[acto], p.objeto));
    if (p.relicario && !d.bolsa.some((e) => D2.esRelicario(e.o))) { H.meterEnBolsa(d, D2.crearRelicario()); d.relicarioDado = 1; }
    for (const t of ['huecos', 'forjar']) if (p[t]) D2.favoresDe(d).push({ tipo: t, npc: '' });
  };
  for (const m of A.MISIONES) {
    if (m.acto > 3) continue;
    d.misiones[m.id] = 3;
    if (m.eleccion) {
      const op = eleccion[m.id] ?? 0, o = m.eleccion.opciones[op];
      (HI.hist(d).elecciones ??= {})[m.id] = op;
      if (o.decision) HI.decidir(d, o.decision[0], o.decision[1]);
      darPremio(o.premio, m.acto);
    }
    darPremio(m.premio, m.acto);
    if (m.cierraActo) { const sig = A.PUEBLO_DE[m.acto + 1]; if (sig && !d.viajes.includes(sig)) d.viajes.push(sig); }
  }
  // ---- los actos, el pueblo del acto 4, las piedras y lo que la historia guarda de lo ya pasado
  d.actosHechos = [1, 2, 3]; d.acto = 4; d.zona = 'a4_fortin'; delete d.pos;
  for (const z of Object.values(A.ZONAS)) if (z.acto <= 3 && z.piedraViaje && !d.viajes.includes(z.id)) d.viajes.push(z.id);
  if (!d.viajes.includes('a4_fortin')) d.viajes.push('a4_fortin');
  const hh = HI.hist(d); hh.heraldo = [1, 2, 3]; hh.diarios = { 1: A.DIARIOS[1].paginas.length, 2: A.DIARIOS[2].paginas.length, 3: A.DIARIOS[3].paginas.length }; hh.paginas = 6;
  d.vioCarta1 = true;
  d.jefesVistos = [...new Set(Object.values(A.ZONAS).filter((z) => z.acto <= 3 && z.jefe && !z.id.startsWith('zs_')).map((z) => z.jefe))];
  d.jugado = 15 * 3600;
  // ---- nivel 30 con la experiencia justa: lo que dan los 29 niveles (5 atributos y 1 habilidad cada uno, como `ganarXp`)
  d.nivel = 30; d.xp = H.xpPara(30); d.puntosAtrib += 29 * 5; d.puntosHab += 29;
  // ---- habilidades: todas aprendidas menos la última fila (nivel 30), y lo que sobra en las principales. Queda 1 punto (el del 30)
  const mias = HAB.HABILIDADES.filter((h) => h.clase === clase && h.nivelReq < 30).sort((a, b) => a.nivelReq - b.nivelReq || a.rama - b.rama);
  const aprender = (hb) => { if (!H.puedeAprender(d, hb)) return false; d.habs[hb.id] = (d.habs[hb.id] ?? 0) + 1; d.puntosHab--; return true; };
  for (const hb of mias) if (!d.habs[hb.id] && !aprender(hb)) nota.push('no aprendió ' + hb.id);
  for (const [id, n] of extras) for (let i = 0; i < n && d.puntosHab > 1; i++) if (!aprender(HAB.HABILIDADES.find((h) => h.id === id))) { nota.push('tope en ' + id); break; }
  d.der = der; d.izq = 'ataque'; d.atajos = Array(10).fill(null); atajos.forEach((id, i) => { d.atajos[i] = id; });
  // ---- equipo: lo mejor que puede llevar a nivel 30 (req 30 o menos), probado con `calcular` del juego
  const atr0 = { fue: d.fue, des: d.des, vit: d.vit, ene: d.ene };
  d.fue = 200; d.des = 200; // (solo para elegir: después se reparten los puntos de verdad para cumplir lo que pide cada pieza)
  const LANZAN = new Set(['arcanista', 'nigromante', 'druida']);
  const dps = (c) => { let el = 0; for (const v of Object.values(c.elem)) el += v ?? 0; const dur = Math.min(1, Math.max(0.25, 0.62 / (1 + c.vel_ataque / 100))); return (((c.dano[0] + c.dano[1]) / 2 + el) * (1 + c.critico / 100)) / dur; };
  const hech = (c) => (1 + (c.st.dano_hechizos ?? 0) / 100) * (1 + 0.08 * (c.mas_habilidades ?? 0)) * (1 + (c.vel_lanzar ?? 0) / 200);
  const res = (c) => ['fuego', 'frio', 'rayo', 'veneno'].reduce((s, k) => s + Math.min(75, Math.max(0, c.res[k])), 0);
  const valor = (eq) => { const c = H.calcular({ ...d, equipo: eq }); const at = LANZAN.has(clase) ? hech(c) * 100 + dps(c) * 0.25 : dps(c) + hech(c) * 25; return { c, v: Math.log(at) * 4 + Math.log(Math.max(20, c.def)) * 0.5 + Math.log(c.vidaMax) * 1.2 + res(c) / 100 + (c.mas_habilidades ?? 0) * 0.25 }; };
  const okReq = (o) => { const b = B.get(o.base); return b && (!b.clase || b.clase === clase) && Math.max(b.req.nivel ?? 1, H.reqNivel(o)) <= 30 && (b.req.fue ?? 0) <= 75 && (b.req.des ?? 0) <= 90; };
  const unicos = (ranura) => D.UNICOS.filter((u) => !u.soloMision && (u.req ?? u.nivel) <= 30 && B.get(u.base)?.ranura === ranura).map((u) => O.crearUnicoId(u.id, u.nivel)).filter(Boolean);
  const raros = (ranura, n) => { const out = []; for (let i = 0; i < n; i++) out.push(O.crearObjeto(30, 'raro', (b) => b.ranura === ranura && O.sirveA(clase)(b))); return out; };
  // las armas: legendarias vivas con nombre (las fijas de `armas`); el juego II va en armas2
  const leg = (id) => { const o = premiosObj.find((x) => x.leg === id || D.UNICOS.find((u) => u.id === id)?.nombre[0] === x.nombre[0]) ?? O.crearUnicoId(id, 30); return o; };
  const eq = {};
  eq.arma = leg(armas.I[0]); if (armas.I[1]) eq.izq = leg(armas.I[1]);
  d.armas2 = { arma: leg(armas.II[0]) }; if (armas.II[1]) d.armas2.izq = leg(armas.II[1]); d.juegoArmas = 0;
  const casillas = ['torso', 'cabeza', 'manos', 'pies', 'cinturon', 'amuleto', 'anillo1', 'anillo2', 'talisman'];
  if (!eq.izq && !B.get(eq.arma.base)?.dosManos) casillas.push('izq');
  const cand = {};
  for (const cas of casillas) { const r = cas.startsWith('anillo') ? 'anillo' : cas; cand[cas] = [...unicos(r), ...raros(r, 70), ...premiosObj.filter((o) => B.get(o.base)?.ranura === r)].filter(okReq); }
  for (let vuelta = 0; vuelta < 3; vuelta++) for (const cas of casillas) {
    let mejor = eq[cas], vm = valor(eq).v;
    for (const o of cand[cas]) { if (o.rareza !== 'raro' && Object.entries(eq).some(([k, x]) => k !== cas && x && x.nombre[0] === o.nombre[0])) continue; // (la misma pieza con nombre no se repite)
      if ((cas === 'anillo1' && eq.anillo2 === o) || (cas === 'anillo2' && eq.anillo1 === o)) continue; const v = valor({ ...eq, [cas]: o }).v; if (v > vm + 1e-9) { vm = v; mejor = o; } }
    if (mejor) eq[cas] = mejor;
  }
  for (const o of [...Object.values(eq), ...Object.values(d.armas2)]) { o.identificado = true; o.durab = o.durabMax; }
  d.equipo = eq;
  // ---- atributos: lo que piden las piezas, el resto según la clase; quedan sin gastar los 5 del nivel 30
  Object.assign(d, atr0);
  const piden = [...Object.values(eq), ...Object.values(d.armas2)].map((o) => { const b = B.get(o.base), red = 1 - (o.stats.find((s) => s[0] === 'reduc_req')?.[1] ?? 0) / 100; return [Math.ceil((b.req.fue ?? 0) * red), Math.ceil((b.req.des ?? 0) * red)]; });
  const gastar = (k, n) => { n = Math.max(0, Math.min(n, d.puntosAtrib - 5)); d[k] += n; d.puntosAtrib -= n; };
  gastar('fue', Math.max(...piden.map((x) => x[0])) - d.fue); gastar('des', Math.max(...piden.map((x) => x[1])) - d.des);
  const libres = d.puntosAtrib - 5; for (const [k, f] of reparto) gastar(k, Math.round(libres * f)); gastar('vit', d.puntosAtrib - 5);
  const cF = H.calcular(d); for (const o of [...Object.values(eq), ...Object.values(d.armas2)]) if (!H.cumpleReq(d, cF, o)) nota.push('NO CUMPLE ' + o.nombre[0]);
  // ---- cinturón y bolsa
  d.tiposCinturon = [...H.CINTURON_DEF];
  d.cinturon = [H.pila(O.crearPocion('vida', 3), 4), H.pila(O.crearPocion('vida', 3), 4), H.pila(O.crearPocion('mana', 3), 4), H.pila(O.crearPocion('rejuv', 1), 4)];
  d.bolsa = d.bolsa.filter((e) => D2.esRelicario(e.o));
  for (const o of [H.pila(O.crearPocion('vida', 3), 10), H.pila(O.crearPocion('mana', 3), 8), H.pila(O.crearPocion('rejuv', 0), 3), D2.crearTomo(20), D2.crearLlave(4), O.crearPergamino('portal'), O.crearPergamino('portal'), O.crearPergamino('portal'), O.crearPergamino('identificar'), O.crearPergamino('identificar')]) if (!H.meterEnBolsa(d, o)) nota.push('no cupo ' + o.nombre[0]);
  d.oro = oro;
  // ---- Thor: su nivel es el del héroe; el mejor collar y la mejor barda que caen a nivel 30 (barda de tramo 4)
  let collar = null, barda = null;
  for (let i = 0; i < 400; i++) { const c = O.crearObjetoThor('collar', 30), s = (k) => c.stats.find((x) => x[0] === k)?.[1] ?? 0, v = s('thor_dano') + s('thor_vida') + s('thor_vel') * 2; if (!collar || v > collar[1]) collar = [c, v]; }
  for (let i = 0; i < 400 && !(barda && barda.tramo >= 4); i++) { const b = O.crearObjetoThor('barda', 30); if (!barda || b.tramo > barda.tramo) barda = b; }
  d.thor = { collar: collar[0], bardaObj: barda, barda: barda.tramo };
  // ---- el Ceniciento: contratado de su oficio, con lo mejor de su nivel que le sirve (`sirveMerc`)
  const mg = ME.nuevoMerc(oficio); d.merc = mg;
  const armasMerc = [...D.UNICOS.filter((u) => !u.soloMision && (u.req ?? u.nivel) <= 30 && B.get(u.base)?.ranura === 'arma').map((u) => O.crearUnicoId(u.id, u.nivel)).filter(Boolean), ...Array.from({ length: 300 }, () => O.crearObjeto(30, 'raro', (b) => b.ranura === 'arma' && ME.OFICIOS[oficio].armas.includes(b.arma ?? b.familia)))].filter((o) => ME.sirveMerc(mg, 'arma', o, 30));
  const vArma = (o) => { let el = 0; for (const [k, v] of o.stats) if (/^dano_(fuego|frio|rayo|veneno|sombra|luz|sangre)$/.test(k)) el += v; return (o.dano ? (o.dano[0] + o.dano[1]) / 2 : 0) + el + (o.vivo ? 5 : 0); };
  const vRopa = (o) => (o.def ?? 0) + o.stats.reduce((s, [k, v]) => s + (k === 'vida' ? v * 2 : /^res_/.test(k) ? v : k === 'def' ? v : 0), 0);
  mg.equipo.arma = armasMerc.sort((a, b) => vArma(b) - vArma(a))[0];
  for (const cas of ['cabeza', 'torso']) mg.equipo[cas] = [...unicos(cas), ...Array.from({ length: 120 }, () => O.crearObjeto(30, 'raro', (b) => b.ranura === cas && !b.clase))].filter((o) => ME.sirveMerc(mg, cas, o, 30)).sort((a, b) => vRopa(b) - vRopa(a))[0];
  for (const o of Object.values(mg.equipo)) if (o) { o.identificado = true; o.durab = o.durabMax; }
  return { d, nota };
};

const LAVIT = { clase: 'alquimista', nombre: 'Lavit', aspecto: { genero: 'h' }, oro: 20000, oficio: 'lancero',
  eleccion: { m1_pastor: 1, m1_reliquia: 0, m2_nombres: 0, m2_sol: 0, m3_tunde: 1, m3_ixel: 0, m3s_idolo: 1 },
  extras: [['bomba_cluster', 6], ['bomba_ignea', 6], ['polvora_negra', 6]],
  der: 'bomba_cluster', atajos: ['bomba_cluster', 'bomba_ignea', 'frasco_rayo', 'tormenta_virotes', 'lluvia_acida', 'torreta', 'destilar', 'elixir', 'tonico_hierro', 'miasma'],
  reparto: [['ene', 0.15], ['des', 0.15]],
  armas: { I: ['pico_garza_negra'], II: ['ultimo_favor', 'tratado_nueve_humos'] } };
const RICK = { clase: 'monje', nombre: 'Rick', oro: 20000, oficio: 'tirador',
  eleccion: { m1_pastor: 1, m1_reliquia: 0, m2_nombres: 0, m2_sol: 0, m3_tunde: 1, m3_ixel: 0, m3s_idolo: 0 },
  extras: [['patada_voladora', 6], ['puno_rayo', 6], ['puno_eco', 6]],
  der: 'puno_eco', atajos: ['puno_eco', 'patada_voladora', 'rodilla_volcan', 'mil_palmas', 'ciclon', 'palma_dragon', 'cortina_viento', 'mantra_piedra', 'grulla', 'loto_dorado'],
  reparto: [['des', 0.3]],
  armas: { I: ['zarpas_monje_tormenta'], II: ['garras_del_manglar'] } };

(async () => {
  const b = await chromium.launch({ ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}) });
  const c = await b.newContext({ viewport: { width: 1280, height: 720 } });
  const p = await c.newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.addInitScript(() => { localStorage.setItem('marca.intro', '1'); });
  await p.goto(URL0 + '?modo=b');
  await p.waitForFunction(() => window.__T && window.__T.H, null, { timeout: 90000 });
  const hechos = [];
  for (const def of [LAVIT, RICK]) { const r = await p.evaluate(ARMAR, def); hechos.push(r.d); console.log(def.nombre, 'notas:', r.nota.join('; ') || 'ninguna'); }
  // los dos guardados; el último jugado es Lavit
  await p.evaluate((hs) => { localStorage.setItem('marca.heroes', JSON.stringify(hs)); localStorage.setItem('marca.ultimo', String(hs[0].id)); }, hechos);
  // entrar a jugar con cada uno y que el juego guarde (su propio guardar normaliza lo que haga falta)
  for (let k = 0; k < 2; k++) {
    await p.evaluate((id) => localStorage.setItem('marca.ultimo', id), String(hechos[k].id));
    await p.reload();
    for (let i = 0; i < 120; i++) { await p.waitForTimeout(500); if (await p.evaluate(() => window.__estado && window.__estado()) === 'menu') break; }
    await p.waitForTimeout(3000);
    let cont = null; for (let i = 0; i < 150 && !cont; i++) { cont = await p.evaluate(() => window.__menuFilas && window.__menuFilas.continuar); if (!cont) await p.waitForTimeout(200); }
    if (!cont) { await p.screenshot({ path: SAL + '/sin_continuar.png' }); throw new Error('sin Continuar'); }
    const L = await p.evaluate(() => { const c = document.getElementById('juego'); const r = c.getBoundingClientRect(); const v = window.__vista ? window.__vista() : { W: c.width }; return { k: r.width / v.W, l: r.left, t: r.top }; });
    await p.mouse.click(L.l + cont[0] * L.k, L.t + cont[1] * L.k);
    for (let i = 0; i < 120; i++) { await p.waitForTimeout(500); const e = await p.evaluate(() => window.__estado()); if (e === 'juego') break; if (e === 'cine') await p.keyboard.press('Escape'); if (e === 'entreacto') await p.mouse.click(640, 360); }
    await p.waitForTimeout(2500);
    const est = await p.evaluate(() => { const j = window.__juego(); window.__guardar(); return { zona: j.zona.id, nombre: j.heroe.d.nombre, nivel: j.heroe.d.nivel, thor: !!j.monstruos.find((m) => m.dueno && /thor/.test(m.def.sprite)), merc: !!j.monstruos.find((m) => m.invocaId === 'merc' && !m.muerto) }; });
    console.log('dentro', JSON.stringify(est));
  }
  await p.evaluate((id) => localStorage.setItem('marca.ultimo', id), String(hechos[0].id));
  const cod = await p.evaluate(async () => (await import('/src/ui/traslado.ts')).codigoPartida());
  fs.writeFileSync(SAL + '/partida.txt', cod);
  const hs = await p.evaluate(() => JSON.parse(localStorage.getItem('marca.heroes')));
  fs.writeFileSync(SAL + '/partida.json', JSON.stringify(hs, null, 1));
  // resumen legible
  const res = await p.evaluate(async (hs) => {
    const H = await import('/src/juego/heroe.ts'), HAB = await import('/src/datos/clases.ts'), O = await import('/src/juego/objetos.ts');
    const L = [];
    const obj = (o) => o ? `${o.nombre[0]} [${o.rareza}${o.vivo ? ', viva de ' + o.vivo : ''}${o.nivel ? ', nivel ' + o.nivel : ''}${o.req ? ', pide ' + o.req : ''}] ${o.dano ? 'daño ' + o.dano.join('-') + ' ' : ''}${o.def ? 'def ' + o.def + ' ' : ''}${o.stats.map(([k, v]) => O.textoStat(k, v, 0)).join(', ')}` : '-';
    for (const d of hs) {
      const c = H.calcular(d);
      L.push(`== ${d.nombre} (${d.clase}${d.aspecto?.genero ? ', ' + (d.aspecto.genero === 'h' ? 'él' : 'ella') : ''}), nivel ${d.nivel}, xp ${d.xp}, acto ${d.acto}, zona ${d.zona}, oro ${d.oro}`);
      L.push(`Atributos: fuerza ${d.fue}, destreza ${d.des}, vitalidad ${d.vit}, energía ${d.ene} (sin gastar ${d.puntosAtrib}); vida ${c.vidaMax}, maná ${c.manaMax}, defensa ${c.def}, res fuego/frío/rayo/veneno ${c.res.fuego}/${c.res.frio}/${c.res.rayo}/${c.res.veneno}`);
      L.push(`Habilidades (sin gastar ${d.puntosHab}): ` + Object.entries(d.habs).map(([k, v]) => `${HAB.HABILIDADES.find((h) => h.id === k)?.nombre[0] ?? k} ${v}`).join(', '));
      L.push(`Botón derecho: ${d.der}; atajos: ${d.atajos.filter(Boolean).join(', ')}`);
      for (const [k, o] of Object.entries(d.equipo)) L.push(`  ${k}: ${obj(o)}`);
      L.push(`  juego II (W): arma ${obj(d.armas2?.arma)}${d.armas2?.izq ? ' | izq ' + obj(d.armas2.izq) : ''}`);
      L.push(`  cinturón: ${d.cinturon.map((o) => o ? o.nombre[0] + ' x' + (o.cantidad ?? 1) : '-').join(' | ')}`);
      L.push(`  bolsa: ${d.bolsa.map((e) => e.o.nombre[0] + (e.o.cantidad > 1 ? ' x' + e.o.cantidad : '')).join(', ')}`);
      L.push(`  Thor: collar ${obj(d.thor.collar)}; barda ${obj(d.thor.bardaObj)} (tramo ${d.thor.barda})`);
      L.push(`  Ceniciento: ${d.merc.nombre[0]} (${d.merc.tipo}); arma ${obj(d.merc.equipo.arma)}; casco ${obj(d.merc.equipo.cabeza)}; pecho ${obj(d.merc.equipo.torso)}`);
      L.push(`  Misiones entregadas: ${Object.keys(d.misiones).filter((k) => d.misiones[k] === 3).join(', ')}`);
      L.push(`  Actos hechos ${d.actosHechos.join(',')}; piedras: ${d.viajes.join(', ')}`);
    }
    return L.join('\n');
  }, hs);
  fs.writeFileSync(SAL + '/resumen.txt', res);
  console.log(res);
  console.log('código', cod.length, 'caracteres; errores', errs.slice(0, 5));
  await b.close();
})();
