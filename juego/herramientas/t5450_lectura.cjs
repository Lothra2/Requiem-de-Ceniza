// Nadie para el juego a esperar a la tarjeta (25 dic 2026, Rick en su PC: unos 20 cuadros por segundo peleando en el acto 4). En un PC con tarjeta los dibujos viven en ella y leerlos
// (`getImageData` de un lienzo de la tarjeta, dibujar uno de esos en un lienzo de lectura, `readPixels`, `getBufferSubData`) para el hilo del juego hasta que la tarjeta vacía su cola.
// Se cuentan esas lecturas en plena pelea, caminando y matando, y se compara lo que contesta el hilo aparte (motor/lectura.ts) con lo leído directo: la silueta, la luz y el contorno.
// Uso: node juego/herramientas/t5450_lectura.cjs [zonas] [clase]     (URL=, VIEJA=1 lo de antes: tiene que dar muchas; GPU=2 con la tarjeta simulada, más lento)
process.env.BANDERAS = ['__atlasLienzo', ...(process.env.VIEJA ? ['__lecturaVieja'] : []), ...(process.env.BANDERAS || '').split(',')].filter(Boolean).join(',');
const { entrar } = require('./comun_pruebas.cjs');
(async () => {
  const zonas = (process.argv[2] || 'a4_hielo1,a1_cata1').split(','), clase = process.argv[3] || 'templario', mal = [];
  process.on('unhandledRejection', (e) => { console.log('FALLA', String(e).slice(0, 400)); process.exit(1); });
  const { b, p, errs } = await entrar('pc', clase, 34, process.env.URL || undefined, "d.id='lectura1';");
  await p.evaluate(() => {
    setInterval(() => { const j = window.__juego && window.__juego(); if (j && j.heroe) { j.heroe.vida = j.heroe.vidaMax; j.heroe.mana = j.heroe.manaMax; j.heroe.muerto = false; } }, 50);
    const C = (window.__fr = { on: false, n: 0, q: {} }), quien = () => (new Error().stack || '').split('\n').slice(3, 9).map((x) => (x.match(/at (?:async )?([^ ]+) .*\/([a-z0-9_]+\.(?:ts|html)).*?:(\d+):\d+\)?$/i) || []).slice(1).join(' ')).filter(Boolean).slice(0, 2).join(' < ');
    const anota = (k) => { if (C.on) { const w = k + ' | ' + quien(); C.q[w] = (C.q[w] || 0) + 1; } };
    const cpu = new WeakMap(), esCpu = (cv) => { let v = cpu.get(cv); if (v === undefined) { let c = null; try { c = cv.getContext('2d'); } catch { /* nada */ } v = c ? !!c.getContextAttributes().willReadFrequently : null; cpu.set(cv, v); } return v; };
    const engancha = (W) => {
      const P = W.CanvasRenderingContext2D.prototype; { const o = P.getImageData; P.getImageData = function (...a) { if (!this.getContextAttributes().willReadFrequently) anota('getImageData'); return o.apply(this, a); }; }
      { const o = P.drawImage; P.drawImage = function (s, ...r) { if (C.on && s && s.tagName === 'CANVAS' && esCpu(this.canvas) === true && esCpu(s) !== true) anota('dibujo de la tarjeta en un lienzo de lectura'); return o.call(this, s, ...r); }; }
      const G = W.WebGL2RenderingContext.prototype; { const o = G.getBufferSubData; G.getBufferSubData = function (...a) { anota('getBufferSubData'); return o.apply(this, a); }; }
      { const o = G.readPixels; G.readPixels = function (...a) { if (typeof a[6] !== 'number') anota('readPixels'); return o.apply(this, a); }; } };
    engancha(window); for (const f of document.querySelectorAll('iframe')) try { if (f.contentWindow?.WebGL2RenderingContext) engancha(f.contentWindow); } catch { /* otra página */ }
    const f = () => { C.n++; requestAnimationFrame(f); }; requestAnimationFrame(f); });
  for (const z of zonas) {
    await p.evaluate((z) => window.__ir(z), z); await p.waitForFunction((z) => window.__estado() === 'juego' && window.__juego().zona.id === z, z, { timeout: 120000 }); await p.waitForTimeout(6000);
    const junta = () => p.evaluate(() => { const j = window.__juego(), h = j.heroe, M = window.__mundo, V = j.monstruos.filter((m) => !m.muerto && !m.dueno && m.tipo !== 'pnj').sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y)).slice(0, 14); let i = 0;
      for (const m of V) { const a = (i / 14) * 6.28, r = 2 + (i % 3) * 1.4; i++; m.x = h.x + Math.cos(a) * r; m.y = h.y + Math.sin(a) * r; m.vida = m.vidaMax = 1e7; m.estado = 'alerta'; m.objetivo = h; m.despierto = true; try { M.alertarCampamento(j, m); } catch { /* nada */ } } return V.length; });
    const mide = async (nombre, seg) => { const r = await p.evaluate((s) => new Promise((ok) => { const C = window.__fr; C.q = {}; const n0 = C.n; C.on = true; setTimeout(() => { C.on = false; ok({ n: C.n - n0, q: C.q }); }, s * 1000); }), seg); const tot = Object.values(r.q).reduce((a, b) => a + b, 0), por = tot / Math.max(1, r.n);
      console.log(`${z} ${nombre}: ${tot} lecturas que paran en ${r.n} cuadros (${por.toFixed(2)} por cuadro)`); for (const [k, v] of Object.entries(r.q).sort((a, b) => b[1] - a[1]).slice(0, 6)) console.log('    ', v, k); return por; };
    const cuantos = await junta(); await p.waitForTimeout(3000);
    const pelea = await mide(`pelea con ${cuantos}`, 7);
    await p.evaluate(() => { const j = window.__juego(); for (const m of j.monstruos) if (!m.muerto && m.vida > 1e6) m.vida = 1; const h = j.heroe, M = window.__mundo; window.__mata = setInterval(() => { const jj = window.__juego(), v = jj.monstruos.filter((m) => !m.muerto && m.vida <= 1)[0]; if (v) try { M.danar(jj, v, 50, { de: jj.heroe }); } catch { v.vida = 0; } }, 350); });
    const mata = await mide('matando', 6); await p.evaluate(() => clearInterval(window.__mata));
    // todos ardiendo y el héroe encendido por una mejora (la bomba de la alquimista y las auras paraban el juego varias veces por segundo por cada cuerpo)
    await p.evaluate(async () => { const C = await import('/src/datos/clases.ts'), j = window.__juego(), h = j.heroe, mejora = C.HABILIDADES.find((x) => x.clase === h.d.clase && x.efecto === 'mejora') ?? C.HABILIDADES.find((x) => x.clase === h.d.clase && /aura|mejora|buff/.test(x.efecto + x.id)); if (mejora) h.d.habs[mejora.id] = 5; let k = 0;
      window.__quema = setInterval(() => { const jj = window.__juego(); for (const m of jj.monstruos) if (!m.dueno && !m.muerto && Math.hypot(m.x - jj.heroe.x, m.y - jj.heroe.y) < 9) { m.quema = 3; m.vida = m.vidaMax; } if (mejora && k++ % 4 === 0) { jj.heroe.recargas = {}; try { window.__mundo.usarHabilidad(jj, mejora.id, jj.heroe.x + 1, jj.heroe.y, null, false); } catch { /* nada */ } } }, 400); });
    await junta(); await p.waitForTimeout(1500); const arden = await mide('todos ardiendo y una mejora', 7); await p.evaluate(() => clearInterval(window.__quema));
    if (!process.env.VIEJA) { if (pelea > 0.12) mal.push(`${z}: ${pelea.toFixed(2)} lecturas por cuadro en pelea`); if (mata > 0.35) mal.push(`${z}: ${mata.toFixed(2)} por cuadro matando`); if (arden > 0.12) mal.push(`${z}: ${arden.toFixed(2)} por cuadro con todos ardiendo`); }
    else if (pelea < 1) mal.push(`${z}: lo de antes da ${pelea.toFixed(2)}: la prueba no ve las lecturas`);
    // lo que contesta el hilo contra lo leído directo, en los cuadros de los monstruos que se ven
    const c = await p.evaluate(async () => {
      const L = await import('/src/motor/lectura.ts'), A = await import('/src/motor/assets.ts'), j = window.__juego(), ids = [...new Set(j.monstruos.map((m) => m.def?.sprite ?? m.def?.id))].slice(0, 6), out = { cuadros: 0, sin: 0, malos: 0, puntos: 0, luz: 0, peorLuz: 0 };
      const cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true });
      for (const id of ids) for (const acc of ['quieto', 'caminar', 'atacar']) for (const dir of ['s', 'e', 'no']) { let fs; try { fs = A.cuadrosMonstruo(id, acc, dir); } catch { continue; } for (const q of (fs ?? []).slice(0, 6)) { if (!q || !A.imgDe(q)) continue; const R = L.lecturaDe(q); if (!R) { out.sin++; continue; }
        cv.width = q.w; cv.height = q.h; g.drawImage(q.img, q.x, q.y, q.w, q.h, 0, 0, q.w, q.h); const d = g.getImageData(0, 0, q.w, q.h).data, a = L.cuerpoDe(R, q); let dif = 0, s = 0, n = 0; for (let i = 0; i < a.length; i++) { const v = d[i * 4 + 3] > 90 ? 1 : 0; if (v !== a[i]) dif++; if (v) { s += (0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2]) / 255; n++; } }
        out.cuadros++; out.puntos += dif; if (dif) out.malos++; const e = Math.abs(L.luzMedia(R, q) - (n ? s / n : 0)); out.luz += e; out.peorLuz = Math.max(out.peorLuz, e); } }
      // (de dónde nace el fuego de un cuerpo que arde: por el hilo y directo, a su escala)
      out.fuego = { cuadros: 0, puntos: 0, distintos: 0, peor: 0 }; for (const id of ids) for (const dir of ['s', 'no']) { let fs; try { fs = A.cuadrosMonstruo(id, 'caminar', dir); } catch { continue; } for (const q of (fs ?? []).slice(0, 4)) for (const e of [1, 1.2]) { if (!q || !A.imgDe(q)) continue; const n = window.__silueta(q, e, 10, 26); if (!n) continue; window.__lecturaVieja = true; const v = window.__silueta(q, e, 10, 26); window.__lecturaVieja = false; let d = 0, t = 0; for (let i = 0; i < v.a.length; i++) { if (v.a[i] || n.a[i]) { t++; if (v.a[i] !== n.a[i]) d++; } } out.fuego.cuadros++; out.fuego.puntos += t; out.fuego.distintos += d; out.fuego.peor = Math.max(out.fuego.peor, +(d / Math.max(1, t)).toFixed(3)); } }
      out.luz = +(out.luz / Math.max(1, out.cuadros)).toFixed(4); out.peorLuz = +out.peorLuz.toFixed(4); return { ...out, hilo: window.__lectura }; });
    console.log(`   el hilo contra lo directo: ${JSON.stringify(c)}`); 
    if (!process.env.VIEJA) { // el contorno armado con números contra el de siempre, punto por punto
      const k = await p.evaluate(async () => { const A = await import('/src/motor/assets.ts'), j = window.__juego(), ids = [...new Set(j.monstruos.map((m) => m.def?.sprite ?? m.def?.id))].slice(0, 6), C = window.__contornos, out = { cuadros: 0, puntos: 0, distintos: 0, peor: 0, sin: 0 }; if (!C) return null;
        const lee = (cv) => { const t = document.createElement('canvas'); t.width = cv.width; t.height = cv.height; const g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(cv, 0, 0); return g.getImageData(0, 0, t.width, t.height).data; };
        for (const id of ids) for (const acc of ['quieto', 'atacar']) for (const dir of ['s', 'no']) { let fs; try { fs = A.cuadrosMonstruo(id, acc, dir); } catch { continue; } for (const q of (fs ?? []).slice(0, 4)) for (const s of [1, 2]) { if (!q || !A.imgDe(q)) continue; C.limpia(); const N = C.de(q, s); if (!N) { out.sin++; continue; } const n = lee(N); C.limpia(); window.__lecturaVieja = true; const V = C.de(q, s); window.__lecturaVieja = false; const v = lee(V); let d = 0, t = 0; for (let i = 0; i < n.length; i += 4) { if (n[i + 3] > 20 || v[i + 3] > 20) { t++; if (Math.abs(n[i + 3] - v[i + 3]) > 40 || (n[i + 3] > 60 && Math.abs(n[i] - v[i]) + Math.abs(n[i + 1] - v[i + 1]) > 50)) d++; } } out.cuadros++; out.puntos += t; out.distintos += d; out.peor = Math.max(out.peor, d / Math.max(1, t)); } }
        C.limpia(); out.peor = +out.peor.toFixed(3); return out; });
      console.log(`   el contorno, con números contra el de siempre: ${JSON.stringify(k)}`); if (k && (k.distintos > k.puntos * 0.02 || !k.cuadros)) mal.push(`${z}: el contorno cambia`); }
    if (!process.env.VIEJA && c.fuego.distintos > c.fuego.puntos * 0.08) mal.push(`${z}: el fuego del cuerpo nace de otra silueta`);
    if (!process.env.VIEJA && (c.malos || c.peorLuz > 0.03 || !c.cuadros)) mal.push(`${z}: el hilo no contesta lo mismo`);
  }
  if (!process.env.VIEJA) { // la tabla del héroe al vuelo: por el hilo y leída de la tarjeta, del mismo cuadro
    const t = await p.evaluate(async () => { const L = await import('/src/motor/lectura.ts'), w = [...document.querySelectorAll('iframe')].map((f) => { try { return f.contentWindow; } catch { return null; } }).find((x) => x?.__vueloTabla); if (!w) return null; const out = { cuadros: 0, cuerpo: 0, arma: 0, distintos: 0 };
      for (let k = 0; k < 12; k++) { const id = w.__vueloPedir(), P = w.__vueloTabla(); if (id < 0 || !P) { await new Promise((r) => setTimeout(r, 120)); continue; } const d2 = await new Promise((ok) => L.leerImagen(P, ok)); await new Promise((r) => setTimeout(r, 150)); const d1 = w.__vueloLeer(id, true); if (!d1 || !d2 || d1.length !== d2.length) { out.distintos += 1e6; continue; } out.cuadros++; for (let j = 0; j < d1.length; j += 4) { const a = d1[j + 3] ? 1 : 0, b = d2[j + 3] ? 1 : 0, c = a && d1[j + 1] & 1, e = b && d2[j + 1] & 1; out.cuerpo += a; out.arma += c; if (a !== b || c !== e) out.distintos++; } } return out; });
    console.log(`la tabla del héroe al vuelo: ${JSON.stringify(t)}`); if (t && (t.distintos || !t.cuadros)) mal.push('la tabla del héroe no da lo mismo'); }
  const E = errs.filter((e) => !/404/.test(e)); if (E.length) mal.push(E.length + ' errores'); console.log(mal.length ? 'MAL: ' + mal.join('. ') : 'OK', 'errores', JSON.stringify(E.slice(0, 3))); await b.close(); process.exit(mal.length ? 1 : 0);
})();
