// Fase 0 del pulido del 3D del modo B: la foto de partida, en el juego (no en el laboratorio) y a escala real.
// Solo mide: no toca nada del juego. Guarda tomas crudas en /tmp/requiem-pruebas/fase0/_tomas/<sujeto>/ y un meta.json por sujeto;
// t3500_medir.py las convierte en láminas y medidas.
//
// Uso: CHROMIUM=... URL="http://127.0.0.1:5194/?modo=b" node juego/herramientas/t3500_fase0.cjs <heroes|monstruos> [ids] [vistas]
//   heroes:    ids = clase:h|m (berserker:h,arcanista:m...). Por omisión las 16 (cada clase con él y con ella).
//   monstruos: ids = id de MONSTRUOS (zombi,abadesa...). Por omisión los 68.
//   vistas: pc,pc1080 (por omisión las dos; la de 1080 se pone con setViewportSize después del 720 en la misma sesión).
// Cada sujeto: 8 rumbos x 5 acciones (quieto, caminar, atacar, golpeado, morir) sobre el piso claro (a2_dunas) y el oscuro (a1_cripta).
// Los monstruos van en fila (8 rumbos a la vez, con las acciones fijadas por getters y la lógica congelada) y los héroes de a uno con
// `__poseHeroe`. Además un grupo de 8 encima del héroe (como t3400_legible) para la lectura en pelea.
const fs = require('fs');
const { entrar } = require('./comun_pruebas.cjs');
const TOMAS = '/tmp/requiem-pruebas/fase0/_tomas';
const modo = process.argv[2] || 'monstruos', idsArg = process.argv[3] || '', vistas = (process.argv[4] || 'pc,pc1080').split(',');
const URL = process.env.URL || 'http://127.0.0.1:5194/?modo=b';
const PISOS = [['claro', 'a2_dunas'], ['oscuro', 'a1_cripta']];
const ACCS = ['quieto', 'caminar', 'atacar', 'golpeado', 'morir'];
const DIRS = ['n', 'ne', 'e', 'se', 's', 'so', 'o', 'no'];
const TAM = { pc: [1280, 720], pc1080: [1920, 1080] };
fs.mkdirSync(TOMAS, { recursive: true });
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

// ---- en la página: sitio libre, limpieza y utilidades (todo por window para no depender de módulos recargados) ----
const PREPARAR = () => {
  const j = window.__juego(), z = j.zona, h = j.heroe;
  h.vida = h.vidaMax = 1e7; h.d.agresivo = false; window.__sinLluvia = true; window.__sinAmbientePfx = true; window.__sinNumeros = true; window.__giroSeco = true; window.__sinBarras = true;
  // el sitio: la celda con menos bloqueo en 25 x 25 (un claro), lejos de salidas; el que más se acerque al medio del mapa si empatan
  let mejor = null, mb = 1e9;
  for (let y = 14; y < z.H - 14; y += 2) for (let x = 14; x < z.W - 14; x += 2) {
    let b = 0; for (let dy = -12; dy <= 12; dy += 1) for (let dx = -12; dx <= 12; dx += 1) { const i = (y + dy) * z.W + x + dx; if (z.bloq[i]) b++; else if (!z.pisos[(((y + dy) / 5) | 0) * z.tw + (((x + dx) / 5) | 0)]) b += 2; }
    for (const sa of z.salidas) if (Math.hypot(sa.cx - x, sa.cy - y) < 18) b += 400;
    const d = Math.hypot(x - z.W / 2, y - z.H / 2) * 0.05; if (b + d < mb) { mb = b + d; mejor = [x, y]; }
  }
  h.x = mejor[0] + 0.5; h.y = mejor[1] + 0.5; h.camino = null; h.destino = null; h.objetivo = null; h.dir = 's'; h.acc = 'quieto';
  z.objetos = z.objetos.filter((o) => Math.hypot(o.cx + 0.5 - h.x, o.cy + 0.5 - h.y) > 17);
  z.salidas = z.salidas.filter((sa) => Math.hypot(sa.cx - h.x, sa.cy - h.y) > 24);
  j.portal = null; j.npcs.length = 0;
  j.monstruos.forEach((o) => { if (o.dueno) { o.x = h.x + 80; o.y = h.y + 80; } });
  j.monstruos = j.monstruos.filter((o) => o.dueno);
  if (z.explorado) z.explorado.fill(1);
  // (el piso oscuro con la oscuridad al medio: con la de la cripta entera la fila a 5 casillas de la lámpara salía negra y no se medía nada)
  window.__oscuridadZona = z.oscuridad; if (window.__oscuro && typeof z.oscuridad === 'number') z.oscuridad = Math.min(z.oscuridad, 0.5);
  window.__sitio = { x: h.x, y: h.y, bloqueo: mb };
  return window.__sitio;
};

(async () => {
  const lista = [];
  let sujetos;
  const sesion = async (clase, nivel, ajustes) => entrar('pc', clase, nivel, URL, ajustes);
  const congelar = (p) => p.evaluate(() => { window.__camaraLenta = 0.00001; });
  const dosCuadros = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const foto = async (p, ruta, vista) => { const [W, H] = TAM[vista]; for (let i = 0; ; i++) { try { await p.screenshot({ path: ruta, timeout: 90000, clip: { x: 0, y: 0, width: W, height: Math.round(H * 0.83) } }); return; } catch (e) { if (i >= 3) throw e; await dormir(3000); } } };
  const cambiarVista = async (p, vista) => { const [W, H] = TAM[vista]; await p.setViewportSize({ width: W, height: H }); await dormir(2500); };
  const cuadroInfo = (p) => p.evaluate(() => { const h = window.__juego().heroe; const [x0, y0] = window.__aPant(h.x, h.y), [x1] = window.__aPant(h.x + 1, h.y); return { k: (x1 - x0) / 16, hx: x0, hy: y0 }; });

  if (modo === 'monstruos') {
    const info = JSON.parse(fs.readFileSync('/tmp/requiem-pruebas/fase0/_mons.json', 'utf8'));
    sujetos = (idsArg ? idsArg.split(',') : info.out.map((x) => x.id));
    const { b, p, errs } = await sesion('berserker', 30, '');
    await congelar(p);
    const MAN = await p.evaluate(async () => { const A = await import('/src/motor/assets.ts'); const man = A.manifiesto(); const o = {}; for (const [k, v] of Object.entries(man.m)) { if (!/^[^/]+\/(quieto|atacar|herido|morir|caminar)\/(s|se|e|ne|n|no|o|so)$/.test(k)) continue; const [id] = k.split('/'); const w = v.reduce((a, f) => Math.max(a, f[3]), 0), hh = v.reduce((a, f) => Math.max(a, f[4]), 0); const q = (o[id] ??= { w: 0, h: 0 }); q.w = Math.max(q.w, w); q.h = Math.max(q.h, hh); } return { m: o, zb: man.zb }; });
    for (const vista of vistas) {
      if (vista !== 'pc') await cambiarVista(p, vista); else { await p.setViewportSize({ width: 1280, height: 720 }); await dormir(1500); }
      for (const [piso, zona] of PISOS) {
        await p.evaluate((z) => { window.__camaraLenta = 1; return window.__ir(z); }, zona); await dormir(6000);
        await p.evaluate((o) => { window.__oscuro = o; }, piso === 'oscuro'); const sitio = await p.evaluate(PREPARAR); await congelar(p); await dormir(1200);
        const { k } = await cuadroInfo(p);
        console.log(vista, piso, zona, 'sitio', JSON.stringify(sitio), 'k', k.toFixed(2));
        // el fondo sin nada (el héroe sin cuerpo): una vez por sitio
        const fondoDir = `${TOMAS}/_fondo${process.env.TAG || ''}`; fs.mkdirSync(fondoDir, { recursive: true });
        await p.evaluate(() => { window.__sinCuerpoHeroe = true; }); await dosCuadros(p); await dormir(300);
        await foto(p, `${fondoDir}/${vista}_${piso}_D.png`, vista);
        await p.evaluate(() => { window.__sinCuerpoHeroe = false; }); await dosCuadros(p); await dormir(300);
        await foto(p, `${fondoDir}/${vista}_${piso}_C.png`, vista);
        for (const id of sujetos) {
          const dir = `${TOMAS}/${id}`; fs.mkdirSync(dir, { recursive: true });
          const mf = `${dir}/meta_${vista}_${piso}.json`; const SG = !!process.env.SOLO_GRUPO; if (fs.existsSync(mf) && !process.env.REHACER && !SG) continue; if (SG && vista !== 'pc') continue;
          const sp = info.out.find((x) => x.id === id).sprite, tam = MAN.m[sp] ?? { w: 80, h: 100 };
          const esc = info.out.find((x) => x.id === id).escala ?? 1;
          const anchoPx = Math.max(90, Math.min(330, tam.w * esc * k * 1.12)), n = Math.max(1, Math.min(8, Math.floor(1240 / anchoPx))), sp8 = Math.floor(1240 / Math.max(1, n));
          let meta = { id, sprite: sp, vista, piso, k, tam, esc, n, sp: sp8, fondo: `_fondo${process.env.TAG || ''}`, tomas: [] };
          if (SG) meta = { ...JSON.parse(fs.readFileSync(mf, 'utf8')), fondo: `_fondo${process.env.TAG || ''}` };
          // filas: 8 rumbos en tandas de n; cada tanda las 5 acciones
          const gentes = SG ? { S: 1, esc: 1 } : await p.evaluate(async ([id, n, sp8, k]) => {
            const j = window.__juego(), h = j.heroe, M = window.__mundo, Dm = await import('/src/datos/monstruos.ts');
            for (let i = j.monstruos.length - 1; i >= 0; i--) if (!j.monstruos[i].dueno) j.monstruos.splice(i, 1);
            window.__tomaMon = [];
            const S = sp8 / (32 * k);
            for (let q = 0; q < 8; q++) {
              const m = M.crearMonstruo(Dm.MONSTRUOS[id], 30, h.x, h.y, 0, 0); m.vida = m.vidaMax = 1e7; m.estado = 'quieto'; m.surgiendo = 0; m.objetivo = null; m.alerta = 0;
              const st = { acc: 'quieto', t: 0.4, dur: 1, golpeEn: 0, muerto: false, dir: 's', recorrido: 0, tMuerto: 0 };
              for (const key of Object.keys(st)) Object.defineProperty(m, key, { get: () => st[key], set() {}, configurable: true });
              m.__st = st; j.monstruos.push(m); window.__tomaMon.push(m);
            }
            return { S, esc: window.__tomaMon[0].escala };
          }, [id, n, sp8, k]);
          const zanc = (MAN.zb?.[sp]?.caminar ?? 45) / 16 * (gentes.esc ?? 1);
          await p.evaluate(() => { window.__sinCuerpoHeroe = true; });
          for (let t0 = 0; t0 < (SG ? 0 : 8); t0 += n) {
            const grupo = DIRS.slice(t0, t0 + n);
            // (otro punto del sitio por tanda: la fila va centrada en el sitio, un poco detrás del héroe)
            const pos = await p.evaluate(([grupo, t0, S, off]) => {
              const h = window.__juego().heroe, out = []; const mons = window.__tomaMon;
              mons.forEach((m, q) => { m.x = h.x + 400; m.y = h.y + 400; });
              grupo.forEach((d, q) => { const m = mons[t0 + q]; m.x = h.x + (q - (grupo.length - 1) / 2) * S - off; m.y = h.y - (q - (grupo.length - 1) / 2) * S - off; m.__st.dir = d; const [sx, sy] = window.__aPant(m.x, m.y); out.push({ dir: d, sx, sy }); });
              return out;
            }, [grupo, t0, gentes.S, -4]);
            for (const acc of ACCS) {
              await p.evaluate(([acc, zanc]) => {
                for (const m of window.__tomaMon) { const st = m.__st, jefe = m.def.jefe || m.def.sprite.startsWith('jefe_');
                  st.muerto = false; st.tMuerto = 0; st.golpeEn = 0; st.dur = 1; st.recorrido = 0;
                  if (acc === 'quieto') { st.acc = 'quieto'; st.t = 0.4; }
                  else if (acc === 'caminar') { st.acc = 'caminar'; st.recorrido = zanc * 0.25; st.t = 0.4; }
                  else if (acc === 'atacar') { st.acc = 'atacar'; st.t = 0.45; }
                  else if (acc === 'golpeado') { st.acc = 'herido'; st.t = 0.35; st.dur = 1; }
                  else { st.acc = 'morir'; st.muerto = true; st.t = (jefe ? 1.3 : 0.8) * 0.5; st.tMuerto = 0; } }
              }, [acc, zanc]);
              await dosCuadros(p); await dormir(t0 === 0 && acc === 'quieto' ? 2500 : 160);
              const ruta = `${dir}/${vista}_${piso}_${acc}_${t0}.png`;
              await foto(p, ruta, vista);
              meta.tomas.push({ acc, t0, ruta: ruta.replace(TOMAS + '/', ''), pos });
            }
          }
          await p.evaluate(() => { const j = window.__juego(); for (let i = j.monstruos.length - 1; i >= 0; i--) if (!j.monstruos[i].dueno) j.monstruos.splice(i, 1); window.__tomaMon = []; window.__sinCuerpoHeroe = false; });
          // el grupo de 8 encima del héroe (t3400): el sujeto en pelea (pose de ataque mirando al héroe), el héroe con y sin su cuerpo
          if (vista === 'pc') {
            await p.evaluate(async ([id]) => {
              const j = window.__juego(), h = j.heroe, M = window.__mundo, Dm = await import('/src/datos/monstruos.ts'); window.__tomaMon = [];
              const DD = ['n', 'ne', 'e', 'se', 's', 'so', 'o', 'no'];
              for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283 + 0.3, r = 0.95 + (i % 3) * 0.35, dx = Math.cos(a) * r, dy = Math.sin(a) * r;
                const m = M.crearMonstruo(Dm.MONSTRUOS[id], 30, h.x + dx, h.y + dy, 0, 0); m.vida = m.vidaMax = 1e7; m.estado = 'quieto'; m.surgiendo = 0;
                // (mira al héroe: el rumbo opuesto al desplazamiento, en los 8 de la rosa de pantalla)
                const ang = Math.atan2(-dy, -dx), k8 = Math.round(((ang * 180 / Math.PI) + 360) % 360 / 45) % 8, mapa = ['se', 's', 'so', 'o', 'no', 'n', 'ne', 'e'];
                const st = { acc: 'atacar', t: 0.45, dur: 1, golpeEn: 0, muerto: false, dir: mapa[k8], recorrido: 0, tMuerto: 0 };
                for (const key of Object.keys(st)) Object.defineProperty(m, key, { get: () => st[key], set() {}, configurable: true });
                j.monstruos.push(m); window.__tomaMon.push(m); }
            }, [id]);
            await dosCuadros(p); await dormir(1800);
            const gr = {};
            for (const [nom, sinH] of [['A', false], ['B', true]]) { await p.evaluate((s) => { window.__sinCuerpoHeroe = s; }, sinH); await dosCuadros(p); await dormir(250); const ruta = `${dir}/${vista}_${piso}_grupo${nom}.png`; await foto(p, ruta, vista); gr[nom] = ruta.replace(TOMAS + '/', ''); }
            await p.evaluate(() => { window.__sinCuerpoHeroe = false; const j = window.__juego(); for (let i = j.monstruos.length - 1; i >= 0; i--) if (!j.monstruos[i].dueno) j.monstruos.splice(i, 1); window.__tomaMon = []; });
            meta.grupo = gr;
          }
          fs.writeFileSync(mf, JSON.stringify(meta));
          console.log('listo', id, vista, piso, meta.tomas.length);
        }
      }
    }
    console.log('errores', errs.filter((e) => !/favicon|404/.test(e)).slice(0, 5));
    await b.close();
  } else {
    // ---- héroes: una sesión por clase y género (el que no es el de la clase se pinta en vivo con el 3D y hay que esperarlo) ----
    const todos = []; for (const c of ['berserker', 'templario', 'arcanista', 'cazadora', 'nigromante', 'monje', 'druida', 'alquimista']) for (const g of ['h', 'm']) todos.push(`${c}:${g}`);
    sujetos = idsArg ? idsArg.split(',') : todos;
    for (const sj of sujetos) {
      const [clase, gen] = sj.split(':');
      const dir = `${TOMAS}/heroe_${clase}_${gen}`; fs.mkdirSync(dir, { recursive: true });
      if (fs.existsSync(`${dir}/meta_final.json`) && !process.env.REHACER) continue;
      const { b, p, errs } = await sesion(clase, 30, `window.__gen = '${gen}';`);
      // (el aspecto de la otra: solo si difiere del de la clase; si es igual queda el de siempre, el horneado)
      const defGen = await p.evaluate(() => { const d = window.__juego().heroe.d; return window.__T.H.cuerpoDe({ ...d, aspecto: undefined }).genero ?? 'h'; });
      let propio = false;
      if (defGen !== gen) {
        await p.evaluate((g) => { const j = window.__juego(); j.heroe.d.aspecto = { genero: g }; window.__mundo.recalc(j); }, gen); propio = true;
      }
      console.log(sj, 'genero de la clase', defGen, 'propio', propio);
      // espera al pintor (el 3D vivo)
      const t0 = Date.now(); let r = null;
      for (let i = 0; i < 600; i++) { await dormir(1000); r = await p.evaluate(() => { const j = window.__juego(); return { m: window.__modoAnim, pr: window.__T.P.progresoPintura, firma: j.firma, f: window.__fuenteVeraz?.ult }; }); if (r.m !== 'b') break; if (r.pr >= 1 && i > 6) break; }
      console.log('  pintor', JSON.stringify(r), ((Date.now() - t0) / 1000).toFixed(0) + ' s');
      if (r.m !== 'b') { console.log('NO ES MODO B'); process.exit(1); }
      const meta = { sujeto: sj, clase, gen, propio, defGen, espera: (Date.now() - t0) / 1000, fuente: r.f, tomas: [] };
      const zb = await p.evaluate(async () => (await import('/src/motor/assets.ts')).manifiesto().zb);
      const zanc = (zb?.[clase]?.caminar ?? 60) / 16;
      for (const vista of vistas) {
        if (vista !== 'pc') await cambiarVista(p, vista); else { await p.setViewportSize({ width: 1280, height: 720 }); await dormir(1500); }
        for (const [piso, zona] of PISOS) {
          await p.evaluate((z) => { window.__camaraLenta = 1; return window.__ir(z); }, zona); await dormir(6000);
          await p.evaluate((piso) => { window.__poseHeroe = null; window.__oscuro = piso === "oscuro"; }, piso); const sitio = await p.evaluate(PREPARAR); await congelar(p); await dormir(1500);
          // (esperar al héroe otra vez: cambiar de zona puede soltar sus cuadros)
          for (let i = 0; i < 300; i++) { const q = await p.evaluate(() => ({ pr: window.__T.P.progresoPintura })); if (q.pr >= 1) break; await dormir(1000); }
          const { k, hx, hy } = await cuadroInfo(p);
          const fondo = `${dir}/${vista}_${piso}_D.png`;
          await p.evaluate(() => { window.__sinCuerpoHeroe = true; }); await dosCuadros(p); await dormir(300);
          const [W, H] = TAM[vista]; const clip = { x: Math.max(0, Math.round(hx - 90 * k)), y: Math.max(0, Math.round(hy - 120 * k)), width: Math.round(180 * k), height: Math.round(150 * k) };
          await p.screenshot({ path: fondo, clip });
          await p.evaluate(() => { window.__sinCuerpoHeroe = false; });
          console.log(' ', vista, piso, 'k', k.toFixed(2), 'clip', JSON.stringify(clip));
          for (const acc of ACCS) for (const d of DIRS) {
            await p.evaluate(([acc, d, zanc]) => {
              const base = { acc: acc === 'golpeado' ? 'herido' : acc, dir: d, rumbo: undefined, t: 0.4, dur: 1, golpeEn: 0, recorrido: 0, camino: null };
              if (acc === 'caminar') base.recorrido = zanc * 0.25;
              if (acc === 'atacar') base.t = 0.45;
              if (acc === 'golpeado') { base.t = 0.35; base.dur = 1; }
              if (acc === 'morir') { base.t = 0.4; base.dur = 0.8; base.muerto = true; }
              window.__poseHeroe = base;
            }, [acc, d, zanc]);
            await dosCuadros(p); await dormir(acc === 'quieto' && d === 'n' ? 700 : 130);
            const ruta = `${dir}/${vista}_${piso}_${acc}_${d}.png`; await p.screenshot({ path: ruta, clip });
            const fv = await p.evaluate(() => window.__fuenteVeraz?.ult ?? null);
            meta.tomas.push({ vista, piso, acc, dir: d, ruta: ruta.replace(TOMAS + '/', ''), fuente: fv, k, clip });
          }
          await p.evaluate(() => { window.__poseHeroe = null; });
          // el grupo de 8 zombis encima (t3400): el héroe con y sin su cuerpo y sin nadie
          if (vista === 'pc') {
            await p.evaluate(async () => {
              const j = window.__juego(), h = j.heroe, M = window.__mundo, Dm = await import('/src/datos/monstruos.ts'); window.__tomaMon = [];
              for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283 + 0.3, r = 0.95 + (i % 3) * 0.35, dx = Math.cos(a) * r, dy = Math.sin(a) * r;
                const m = M.crearMonstruo(Dm.MONSTRUOS.zombi, 30, h.x + dx, h.y + dy, 0, 0); m.vida = m.vidaMax = 1e7; m.estado = 'quieto'; m.surgiendo = 0;
                const ang = Math.atan2(-dy, -dx), k8 = Math.round(((ang * 180 / Math.PI) + 360) % 360 / 45) % 8, mapa = ['se', 's', 'so', 'o', 'no', 'n', 'ne', 'e'];
                const st = { acc: 'atacar', t: 0.45, dur: 1, golpeEn: 0, muerto: false, dir: mapa[k8], recorrido: 0, tMuerto: 0 };
                for (const key of Object.keys(st)) Object.defineProperty(m, key, { get: () => st[key], set() {}, configurable: true });
                j.monstruos.push(m); window.__tomaMon.push(m); }
            });
            await dosCuadros(p); await dormir(1800);
            const gclip = { x: Math.max(0, Math.round(hx - 150 * k)), y: Math.max(0, Math.round(hy - 150 * k)), width: Math.round(300 * k), height: Math.round(220 * k) };
            const gr = {};
            for (const [nom, sinH] of [['A', false], ['B', true]]) { await p.evaluate((s) => { window.__sinCuerpoHeroe = s; }, sinH); await dosCuadros(p); await dormir(250); const ruta = `${dir}/${vista}_${piso}_grupo${nom}.png`; await p.screenshot({ path: ruta, clip: gclip }); gr[nom] = ruta.replace(TOMAS + '/', ''); }
            await p.evaluate(() => { const j = window.__juego(); for (let i = j.monstruos.length - 1; i >= 0; i--) if (!j.monstruos[i].dueno) j.monstruos.splice(i, 1); window.__tomaMon = []; window.__sinCuerpoHeroe = false; });
            await dosCuadros(p); await dormir(250);
            await p.screenshot({ path: `${dir}/${vista}_${piso}_grupoC.png`, clip: gclip }); gr.C = `heroe_${clase}_${gen}/${vista}_${piso}_grupoC.png`;
            await p.evaluate(() => { window.__sinCuerpoHeroe = true; }); await dosCuadros(p); await dormir(250);
            await p.screenshot({ path: `${dir}/${vista}_${piso}_grupoD.png`, clip: gclip }); gr.D = `heroe_${clase}_${gen}/${vista}_${piso}_grupoD.png`;
            await p.evaluate(() => { window.__sinCuerpoHeroe = false; });
            (meta.grupos ??= []).push({ vista, piso, k, ...gr, gclip });
          }
        }
      }
      meta.errs = errs.filter((e) => !/favicon|404/.test(e)).slice(0, 5);
      fs.writeFileSync(`${dir}/meta_final.json`, JSON.stringify(meta));
      console.log('listo', sj, meta.tomas.length, 'tomas');
      await b.close();
    }
  }
})();
