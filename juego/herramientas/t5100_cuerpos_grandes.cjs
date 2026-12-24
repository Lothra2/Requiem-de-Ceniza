// Los cuerpos grandes por rumbos (24 dic 2026, motor/cuerpos_grandes.ts). Dos cosas:
//   igual: cada cuadro del atlas chico es punto por punto el del atlas grande de donde salió (color y relieves), en una muestra de cada cuerpo
//   pelea: el jefe de verdad en su sala, en el teléfono o en el PC: cuánta memoria de imágenes llega a haber, cuántos cuadros faltó el jefe y
//          cuántos se vieron desde el rumbo de al lado mientras se armaba el suyo, y cuánto tarda en armarse un atlas
// Uso: CHROMIUM=... URL='http://127.0.0.1:5190/?modo=b' node juego/herramientas/t5100_cuerpos_grandes.cjs <igual|pelea> [movil|pc] [jefe,...]   (BANDERAS=__cuerposEnteros el antes, SEG=20)
const { entrar } = require('./comun_pruebas.cjs');
const J = { hjaldur: ['a4_hielo2', 'rey_escarcha', 36], ozmaren: ['a5_santuario2', 'senor_demonio', 44], madre: ['a3_templo2', 'madre_cienaga', 28], khamer: ['a2_tumbas2', 'rey_sin_sombra', 20] };
(async () => {
  const que = process.argv[2] || 'igual', vista = process.argv[3] || 'movil';
  if (que === 'igual') {
    const { b, p } = await entrar(vista, 'berserker', 20); let malos = 0, n = 0;
    const ids = (await p.evaluate(() => window.__grandes().ids)); console.log('por rumbos:', ids.join(', '));
    for (const id of process.argv[4] ? process.argv[4].split(',') : ids) {
      const r = await p.evaluate(async (id) => {
        const A = window.__assets, crudo = window.__crudo ??= await (await fetch('./mov/b/manifiesto.json')).json(), base = window.__crudoBase ??= await (await fetch('../assets/manifiesto.json').then((q) => (q.ok ? q : fetch('./assets/manifiesto.json')))).json(); const M = crudo.m[id + '/quieto/s'] ? crudo : base, raiz = M === crudo ? './mov/b/' : './assets/';
        const claves = Object.keys(M.m).filter((k) => k.startsWith(id + '/')), muestra = [claves.find((k) => k.includes('/quieto/')), claves.find((k) => /correr\/r/.test(k)) ?? claves.find((k) => /caminar\/r/.test(k)), claves.find((k) => k.includes('/morir/no')), claves.find((k) => k.includes('/atacar/o'))].filter(Boolean);
        const L = {}, saca = async (u) => (L[u] ??= await createImageBitmap(await (await fetch(u)).blob())); const cv = new OffscreenCanvas(900, 900), c = cv.getContext('2d', { willReadFrequently: true }); const lee = (im, x, y, w, h) => { c.clearRect(0, 0, w, h); c.drawImage(im, x, y, w, h, 0, 0, w, h); return c.getImageData(0, 0, w, h).data; };
        let n = 0, malos = 0, pares = 0; const det = [];
        for (const k of muestra) { const [, acc, dir] = k.split('/'), fs = A.cuadrosMonstruo(id, acc, dir), cr = M.m[k]; if (fs.length !== cr.length) { malos++; det.push(k + ' largo'); continue; }
          await A.cargarAtlas(fs[0].atlas); const im = A.imagenDe(fs[0].atlas); if (!im) { malos++; det.push(k + ' sin imagen'); continue; }
          const rel = !!M.rel?.[cr[0][0] + '_n']; let rn = null, rh = null; if (rel) { window.__relSinTope = true; for (let i = 0; i < 200 && (!rn || !rh); i++) { rn = A.relDe(fs[0].atlas + '_n'); rh = A.relDe(fs[0].atlas + '_h'); if (!rn || !rh) await new Promise((q) => setTimeout(q, 50)); } }
          for (let i = 0; i < fs.length; i += 5) { const q = fs[i], e = cr[i]; n++; if (q.w !== e[3] || q.h !== e[4] || q.ax !== e[5] || q.ay !== e[6]) { malos++; det.push(k + i + ' medidas'); continue; }
            const pares2 = [[im, './' + (raiz + M.atlas[e[0]][0]).slice(2)]]; if (rn) pares2.push([rn, raiz + M.rel[e[0] + '_n'][0]], [rh, raiz + M.rel[e[0] + '_h'][0]]); else if (rel) det.push(k + ' sin relieve');
            for (const [mio, u] of pares2) { const a = lee(mio, q.x, q.y, q.w, q.h).slice(), z = lee(await saca(u), e[1], e[2], e[3], e[4]); let d = 0; for (let t = 0; t < a.length; t++) if (a[t] !== z[t]) d++; pares++; if (d) { malos++; det.push(`${k} ${i} ${u.slice(-14)} ${d} distintos`); } } } }
        return { n, malos, pares, det: det.slice(0, 4) }; }, id);
      n += r.pares; malos += r.malos; console.log(id.padEnd(22), 'cuadros', r.n, 'comparaciones', r.pares, 'malas', r.malos, r.det.join(' | '));
    }
    console.log(malos ? 'MAL' : 'todo igual', n, JSON.stringify(await p.evaluate(() => window.__grandes()))); await b.close(); process.exit(malos ? 1 : 0);
  }
  let mal = 0;
  for (const k of (process.argv[4] || 'ozmaren').split(',')) {
    const [zona, id, nivel] = J[k], { b, p, errs } = await entrar(vista, 'berserker', nivel); await p.evaluate((z) => window.__ir(z), zona); await p.waitForTimeout(3000);
    const entra = await p.evaluate(() => [Math.round(window.__assets.memoriaAtlas()), Math.round(window.__assets.memoriaRel())]);
    const ok = await p.evaluate((id) => { const j = window.__juego(), h = j.heroe, m = j.monstruos.find((x) => x.def.id === id); if (!m) return false; j.monstruos = [m]; window.__m = m; h.vida = h.vidaMax = 1e7; m.vida = m.vidaMax = 1e6; window.__contarJefe = { cuadros: 0, sin: 0, motivos: {} };
      // el héroe camina en corro alrededor del jefe, de cerca y de lejos: el jefe da la vuelta entera y corre hacia él
      window.__mem = { col: 0, rel: 0 }; setInterval(() => { const a = window.__assets, q = window.__mem; q.col = Math.max(q.col, a.memoriaAtlas()); q.rel = Math.max(q.rel, a.memoriaRel()); q.suma = Math.max(q.suma ?? 0, a.memoriaAtlas() + a.memoriaRel()); }, 60); return true; }, id);
    if (!ok) { console.log(k, 'sin jefe'); mal++; await b.close(); continue; }
    const T0 = Date.now(), SEG = +(process.env.SEG || 24); let i = 0;
    await p.evaluate(() => { const m = window.__m, h = window.__juego().heroe; m.x = m.ox ?? m.x; m.y = m.oy ?? m.y; h.x = m.x + 6; h.y = m.y + 3; m.estado = 'perseguir'; m.objetivo = h; });
    while ((Date.now() - T0) / 1000 < SEG) { const u = (Date.now() - T0) / 1000, an = u * 0.9, r = u % 8 < 4 ? 3.2 : 7.5; i++; await p.evaluate(([an, r]) => { const j = window.__juego(), m = window.__m, h = j.heroe; h.vida = h.vidaMax; m.vida = m.vidaMax; if (window.__mundo?.caminarA) window.__mundo.caminarA(j, m.x + Math.cos(an) * r, m.y + Math.sin(an) * r); }, [an, r]); await p.waitForTimeout(120); if (i === 60 && process.env.FOTO) await p.screenshot({ path: `/tmp/requiem-pruebas/grandes_${k}_${vista}.png` }); }
    // y lo mata: la caída tiene que verse
    await p.evaluate(() => { const m = window.__m; m.vida = m.vidaMax * 0.3; }); await p.waitForTimeout(1500); await p.evaluate(() => { window.__antesM = JSON.parse(JSON.stringify(window.__contarJefe)); const j = window.__juego(); window.__mundo.danar?.(j, window.__m, 1e9, {}); window.__m.vida = Math.min(window.__m.vida, 0); });
    const r = await p.evaluate(() => ({ mem: window.__mem, con: window.__contarJefe, gr: window.__grandes?.() })); const q = r.con, R = (x) => Math.round(x ?? 0);
    console.log(vista, k, `al entrar ${entra[0]} MB de color y ${entra[1]} de relieve; peleando, lo más ${R(r.mem.col)} y ${R(r.mem.rel)} (juntos ${R(r.mem.suma)})`, `cuadros ${q.cuadros} sin el jefe ${q.sin} sostenidos ${q.sostenidos ?? 0}`, JSON.stringify(q.motivos), `atlas armados ${r.gr?.n} de ${R(r.gr?.ms / Math.max(1, r.gr?.n))} ms, el peor ${R(r.gr?.peor)}, en la página ${r.gr?.enPagina}`, 'errores', JSON.stringify(errs.slice(0, 2)).slice(0, 200)); if (q.sin > q.cuadros * 0.01) mal++; await b.close();
  }
  process.exit(mal ? 1 : 0);
})();
