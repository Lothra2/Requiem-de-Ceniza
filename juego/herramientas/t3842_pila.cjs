// (tanda 4 de la revisión de Fable) La «pila de cuerpos gigante y borrosa con un !» del Páramo (error 12 del informe). Recorre el Páramo y
// las zonas vecinas en el teléfono con la pelea despierta (el héroe invulnerable salta de un punto a otro cada pocos segundos) y anota
// cada cuerpo dibujado (`__cajas`, render/escena.ts) con su alto en la pantalla contra el del héroe, más los efectos de pantalla (pfx) con
// su escala. Marca lo que pase de `TOPE` veces el alto del héroe (sin los jefes) y saca la foto de ese cuadro.
// Uso: node juego/herramientas/t3842_pila.cjs <etiqueta> [zonas] [vueltas]   (SEG por zona y vuelta)
// Salida: /tmp/requiem-pruebas/movil4/pila/<etiqueta>/ (datos.json y fotos de lo marcado)
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
const ET = process.argv[2] || 'ahora', ZONAS = (process.argv[3] || 'a1_paramo,a1_cementerio,a1_bosque,a1_guarida1').split(','), VUELTAS = +(process.argv[4] || 2);
const SEG = +(process.env.SEG || 50), TOPE = +(process.env.TOPE || 2.2);
const OUT = `/tmp/requiem-pruebas/movil4/pila/${ET}`;
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const datos = { porSprite: {}, marcados: [], efectos: {}, objetos: {}, cuadros: 0 };
  for (let v = 0; v < VUELTAS; v++) {
    const { b, p } = await entrar(process.env.VISTA || 'movil', ['berserker', 'cazadora', 'nigromante'][v % 3], 4 + v * 3);
    for (const zona of ZONAS) {
      await p.evaluate((z) => window.__ir(z), zona); await p.waitForTimeout(6000);
      await p.evaluate(() => { const h = window.__juego().heroe; h.vida = h.vidaMax = 1e7; window.__cajas = []; });
      // los objetos del mapa (las piezas de matanza no se agrandan, pero alguna puede ser enorme): alto del cuadro contra el héroe horneado
      const obs = await p.evaluate(async () => { const A = await import('/src/motor/assets.ts'); const j = window.__juego(), z = j.zona; const hq = A.cuadrosHeroe(j.heroe.d.clase, 'quieto', 's')[0]; const hh = hq ? hq.h : 90; const out = {};
        for (const o of z.objetos) { const m = A.objetoMeta(o.id, o.v); const q = m && m.f && m.f[0]; if (!q) continue; if (!/pila|cadaver|cuerpo|muert|matanza|empal|ahorc/.test(o.id) && o.capa !== 'matanza') continue; const k = o.id + '|' + (o.capa || ''); out[k] = Math.max(out[k] ?? 0, +(q.h / hh).toFixed(2)); } return out; });
      for (const [kk, v2] of Object.entries(obs)) datos.objetos[kk] = Math.max(datos.objetos[kk] ?? 0, v2);
      const t0 = Date.now(); let k = 0;
      while (Date.now() - t0 < SEG * 1000) {
        if (k % 15 === 0) await p.evaluate(async () => { const ZO = await import('/src/mundo/zona.ts'); const j = window.__juego(), z = j.zona, h = j.heroe; h.vida = h.vidaMax;
          // a un monstruo vivo lejano (despierta la pelea) o a un punto al azar
          const vivos = j.monstruos.filter((m) => !m.muerto && !m.dueno); const m = vivos[Math.floor(Math.random() * vivos.length)];
          for (let i = 0; i < 40; i++) { const x = m ? m.x + (Math.random() - 0.5) * 6 : 5 + Math.random() * (z.W - 10), y = m ? m.y + (Math.random() - 0.5) * 6 : 5 + Math.random() * (z.H - 10); if (ZO.pasable(z, x, y)) { h.x = x; h.y = y; h.camino = null; h.destino = null; break; } } });
        else await p.evaluate(() => { const j = window.__juego(), h = j.heroe; const m = j.monstruos.find((q) => !q.muerto && !q.dueno && Math.hypot(q.x - h.x, q.y - h.y) < 2.5); if (m && h.acc !== 'atacar') window.__mundo.usarHabilidad(j, 'ataque', m.x, m.y, m, false); });
        const r = await p.evaluate(([tope]) => { const C = window.__cajas || []; window.__cajas = []; const hz = C.filter((c) => c.tipo === 'heroe'); if (!hz.length) return null; const hh = Math.max(...hz.map((c) => c.q.h * c.esc));
          const out = { n: 1, sp: {}, marc: [] }; for (const c of C) { if (c.tipo === 'heroe') continue; const rel = (c.q.h * c.esc) / hh, k = (c.tipo || '') + ':' + c.sp; out.sp[k] = Math.max(out.sp[k] ?? 0, rel); const m = window.__juego().monstruos.find((q) => q.id === c.id); const jefe = m && (m.def.jefe || m.calidad >= 3 || m.jefeZona);
            if (rel > tope && !jefe) out.marc.push({ k, rel: +rel.toFixed(2), esc: c.esc, h: c.q.h, muerto: m ? !!m.muerto : null, acc: m ? m.acc : null, calidad: m ? m.calidad : null, x: c.x, y: c.y }); }
          return out; }, [TOPE]);
        if (r) { datos.cuadros++; for (const [kk, v2] of Object.entries(r.sp)) datos.porSprite[kk] = Math.max(datos.porSprite[kk] ?? 0, +v2.toFixed(2));
          if (r.marc.length && datos.marcados.length < 40) { const f = `${OUT}/marca_${datos.marcados.length}.png`; await p.screenshot({ path: f }); datos.marcados.push({ zona, ...r.marc[0], foto: f }); } }
        k++; await p.waitForTimeout(200);
      }
      console.log('vuelta', v, zona, 'cuadros', datos.cuadros, 'marcados', datos.marcados.length);
    }
    await b.close();
  }
  datos.porSprite = Object.fromEntries(Object.entries(datos.porSprite).sort((a, b) => b[1] - a[1]));
  fs.writeFileSync(`${OUT}/datos.json`, JSON.stringify(datos, null, 1));
  console.log('mayores', JSON.stringify(Object.entries(datos.porSprite).slice(0, 12)));
  console.log('objetos mayores', JSON.stringify(Object.entries(datos.objetos).sort((a, b) => b[1] - a[1]).slice(0, 10)));
  console.log('marcados', datos.marcados.length, JSON.stringify(datos.marcados.slice(0, 6)));
})();
