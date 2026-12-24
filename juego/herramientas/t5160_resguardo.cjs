// La copia de la partida fuera del teléfono (24 dic 2026, ui/resguardo.ts): al llegar a un pueblo con un héroe crecido sale la placa, «Guardar copia» abre «Sacar la partida» con la hoja de compartir
// del sistema, el archivo que se comparte trae la partida de verdad, y no vuelve a salir hasta que el héroe crezca. En el PC no sale nunca.
// Uso: CHROMIUM=... URL='http://127.0.0.1:5195/?modo=b' node juego/herramientas/t5160_resguardo.cjs
const { entrar } = require('./comun_pruebas.cjs'); const fs = require('fs');
(async () => {
  let mal = 0; const ok = (b, q) => { console.log(b ? 'ok   ' : 'FALLA', q); if (!b) mal++; }; fs.mkdirSync('/tmp/requiem-pruebas/resguardo', { recursive: true });
  { const { b, p, errs } = await entrar('movil', 'monje', 30);
    await p.evaluate(() => { window.__guardar?.(); window.__compartido = null; navigator.canShare = () => true; navigator.share = async (d) => { window.__compartido = { n: d.files[0].name, t: await d.files[0].text() }; }; });
    await p.evaluate(() => window.__ir('a4_campamento')).catch(() => 0); await p.waitForFunction(() => window.__estado?.() === 'juego' || window.__estado?.()?.estado === 'juego', null, { timeout: 60000 }).catch(() => 0); await p.waitForTimeout(2000);
    ok(await p.evaluate(() => window.__faltaCopia()), 'un héroe de nivel 30 sin copia: hace falta');
    await p.evaluate(() => window.__ofrecerCopia(false, () => !window.__ui.izq && !window.__ui.der)); await p.waitForTimeout(700); const dentro = await p.locator('#resguardo').count(); await p.evaluate(() => { window.__ui.der = 'inv'; }); await p.waitForTimeout(900);
    ok(dentro === 1 && await p.locator('#resguardo').count() === 0 && await p.evaluate(() => window.__faltaCopia()), 'al abrir la bolsa la placa se va, y la vuelve a ofrecer otro día'); await p.evaluate(() => { window.__ui.der = null; }); await p.waitForTimeout(300);
    await p.evaluate(() => window.__ofrecerCopia()); await p.waitForTimeout(700); ok(await p.locator('#resguardo').count() === 1, 'sale la placa'); await p.screenshot({ path: '/tmp/requiem-pruebas/resguardo/placa.png' });
    const bs = await p.locator('#resguardo button').evaluateAll((L) => L.map((x) => { const r = x.getBoundingClientRect(); return [x.textContent, Math.round(r.width), Math.round(r.height)]; })); ok(bs.length === 2 && bs.every((x) => x[2] >= 44), 'botones de 44 o más ' + JSON.stringify(bs));
    await p.locator('#resguardo button').first().tap(); await p.waitForTimeout(1500); const g = p.getByText('Guardar en mis archivos'); ok(await g.count() === 1, '«Sacar la partida» con la hoja del sistema'); await p.screenshot({ path: '/tmp/requiem-pruebas/resguardo/sacar.png' }); await g.tap(); await p.waitForTimeout(800);
    const c = await p.evaluate(() => window.__compartido); ok(c && /^requiem-partida-\d{4}-\d\d-\d\d\.txt$/.test(c.n) && /^REQ[12]\./.test(c.t), 'comparte ' + c?.n + ' de ' + c?.t.length + ' letras');
    const vuelve = await p.evaluate(async (t) => { const s = t.slice(5).replace(/-/g, '+').replace(/_/g, '/'), u = Uint8Array.from(atob(s), (x) => x.charCodeAt(0)); const o = t.startsWith('REQ2') ? new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()) : u; const d = JSON.parse(new TextDecoder().decode(o)); return d['marca.heroes'] === localStorage.getItem('marca.heroes'); }, c.t); ok(vuelve, 'el archivo trae la misma partida');
    ok(!(await p.evaluate(() => window.__faltaCopia(Date.now() + 48 * 3600e3))), 'con la copia hecha no vuelve a pedirla'); ok(await p.evaluate(() => { const h = JSON.parse(localStorage.getItem('marca.heroes')); h[0].nivel = 35; localStorage.setItem('marca.heroes', JSON.stringify(h)); return window.__faltaCopia(Date.now() + 48 * 3600e3); }), 'cinco niveles después, sí'); ok(!errs.length, 'sin errores ' + JSON.stringify(errs.slice(0, 2))); await b.close(); }
  { const { b, p } = await entrar('pc', 'monje', 30); await p.evaluate(() => window.__guardar?.()); ok(!(await p.evaluate(() => window.__faltaCopia())), 'en el PC no sale'); await b.close(); }
  console.log(mal ? 'MAL ' + mal : 'todo bien'); process.exit(mal ? 1 : 0);
})();
