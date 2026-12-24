// (no se sube) la sala del jefe con su asiento: node _m_asiento_foto.cjs <etiqueta> <zonas> [vista]   (URL=)
const { entrar } = require('./comun_pruebas.cjs'); const fs = require('fs');
(async () => {
  const [et, zs, vista = 'pc'] = process.argv.slice(2), DIR = `/tmp/requiem-pruebas/asientos/${et}`; fs.mkdirSync(DIR, { recursive: true });
  const { b, p, errs } = await entrar(vista, process.env.CLASE || 'templario', 40, process.env.URL, "d.id = 'auditoria1';");
  await p.evaluate(() => { setInterval(() => { const j = window.__juego && window.__juego(); if (j && j.heroe) { j.heroe.vida = j.heroe.vidaMax; } }, 100); });
  const lista = zs === 'todas' ? await p.evaluate(async () => { const A = await import('/src/mundo/actos.ts'); const Z = Object.values(A.ZONAS ?? {}); return Z.filter((z) => z.jefe || z.jefeZona).map((z) => z.id); }) : zs.split(','); console.log(lista.join(','));
  for (const zid of lista) {
    try {
      await p.evaluate((z) => window.__ir(z, 'arriba'), zid); await p.waitForFunction((z) => window.__estado() === 'juego' && window.__juego().zona.id === z, zid, { timeout: 90000 }); await p.waitForTimeout(1500);
      const DES = !!process.env.DESPIERTO; const r = await p.evaluate(async (DES) => { const j = window.__juego(), z = j.zona, Z = await import('/src/mundo/zona.ts'); z.explorado.fill(1); const s = z.objetos.find((o) => /trono|catedra|cabeza_idolo|a2_boca_pozo|a2_altar_sol|a2_nido_esc|linterna_faro|altar_huesos|esfera_armilar|altar_sed|altar_antiguos/.test(o.id) && o.capa === 'jefe') ?? z.objetos.find((o) => o.capa === 'jefe' && o.hw >= 3), jf = z.spawns.find((q) => q.tipo === 'jefe');
        for (const m of j.monstruos) if (!m.dueno) { const esJ = m.calidad >= 2 && Math.hypot(m.x - jf.cx, m.y - jf.cy) < 3; if (DES && esJ) continue; m.vel = 0; m.cd = 1e9; if (m.calidad !== 3 && Math.hypot(m.x - jf.cx, m.y - jf.cy) < 16) m.muerto = true; m.estado = 'dormido'; }
        if (!s || !jf) return { nada: true, jefe: !!jf }; const dx = jf.cx - s.cx, dy = jf.cy - s.cy, l = Math.hypot(dx, dy) || 1, t = DES ? l - 3.4 : l * 0.55, c = Z.libreCerca(z, Math.round(s.cx + dx / l * t), Math.round(s.cy + dy / l * t)); j.heroe.x = c[0] + 0.5; j.heroe.y = c[1] + 0.5; j.heroe.camino = null; j.heroe.destino = null; return { id: s.id + '|' + s.v, l: +l.toFixed(1) }; }, DES);
      await p.waitForTimeout(3800); await p.screenshot({ path: `${DIR}/${zid}_${vista}.png` }); console.log(zid, JSON.stringify(r));
    } catch (e) { console.log(zid, 'FALLA', String(e).slice(0, 160)); }
  }
  console.log('errores', JSON.stringify(errs.filter((e) => !/404/.test(e)).slice(0, 4))); await b.close();
})();
