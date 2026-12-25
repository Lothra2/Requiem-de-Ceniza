// (25 dic 2026) Sale otra versión con el juego abierto: tiene que entrar sola, guardando antes, pero nunca en plena pelea, y una sola vez. Corre contra el juego ARMADO (en desarrollo no se busca
// versión): node _m_build.mjs, PUERTO=5198 node _m_servir.mjs y  URL='http://127.0.0.1:5198/prueba/?modo=b' DIST=/tmp/w/dist_p node t5411_version_nueva.cjs [pc|movil]
const { entrar } = require('./comun_pruebas.cjs'); const fs = require('fs'); const VI = process.argv[2] || 'pc', DIST = process.env.DIST || '/tmp/w/dist_p', V = DIST + '/version.json', NUEVA = 'prueba' + Date.now();
(async () => {
  const antes = fs.existsSync(V) ? fs.readFileSync(V, 'utf8') : null, mal = []; const listo = () => { if (antes === null) fs.rmSync(V, { force: true }); else fs.writeFileSync(V, antes); };
  try {
    if (antes === null) fs.writeFileSync(V, JSON.stringify({ v: 'igual' })); const { b, p, errs } = await entrar(VI, 'alquimista', 34, process.env.URL || 'http://127.0.0.1:5198/prueba/?modo=b', `d.id = 'version1'`);
    let recargas = 0; p.on('framenavigated', (f) => { if (f === p.mainFrame()) recargas++; }); const en = () => p.evaluate(() => [window.__estado?.(), window.__marcaPag === 1, location.search]).catch(() => ['cargando', false, '']);
    await p.evaluate(() => { window.__marcaPag = 1; window.__pelea = setInterval(() => { const j = window.__juego?.(); if (j?.heroe) { j.heroe.vida = j.heroe.vidaMax; j.heroe.tCombate = j.t; } }, 100); }); const oro = await p.evaluate(() => { const j = window.__juego(); j.heroe.d.oro = 4321; return j.heroe.d.oro; });
    // 1) en plena pelea: se entera y espera
    fs.writeFileSync(V, JSON.stringify({ v: NUEVA })); await p.evaluate(() => dispatchEvent(new Event('falta_archivo'))); await p.waitForTimeout(32000); let e = await en(); console.log('peleando', e, 'recargas', recargas); if (!e[1] || recargas) mal.push('recargó en plena pelea');
    // 2) se calma: entra sola, con la partida guardada
    await p.evaluate(() => clearInterval(window.__pelea)); for (let i = 0; i < 60 && !recargas; i++) await p.waitForTimeout(500); await p.waitForTimeout(9000); e = await en(); console.log('en calma', e, 'recargas', recargas); if (!recargas) mal.push('no entró la versión nueva'); if (!e[2].includes(NUEVA)) mal.push('la dirección no lleva la versión');
    const g = await p.evaluate(() => (JSON.parse(localStorage.getItem('marca.heroes') || '[]').find((h) => h.id === 'version1') || {}).oro); if (g !== oro) mal.push('no guardó antes: oro ' + g);
    // 3) el sitio sigue sirviendo la página vieja: no se queda recargando en círculo
    const r0 = recargas; await p.evaluate(() => dispatchEvent(new Event('falta_archivo'))); await p.waitForTimeout(26000); console.log('otra vez', await en(), 'recargas', recargas); if (recargas !== r0) mal.push('recarga en círculo');
    console.log(mal.length ? 'MAL: ' + mal.join(', ') : 'OK', 'errores', errs.filter((x) => !/version\.json/.test(x)).slice(0, 4)); await b.close();
  } catch (x) { mal.push(String(x).slice(0, 300)); console.log('MAL', mal); } finally { listo(); } process.exit(mal.length ? 1 : 0);
})();
