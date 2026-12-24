// Los íconos pintados de los objetos (ui/oleo_objetos.ts): la bolsa, lo puesto, el baúl, la tienda y el cinturón con piezas que tengan pintura.
//   CHROMIUM=... URL=http://127.0.0.1:5190/?modo=b node juego/herramientas/t5161_iconos_objetos.cjs <etiqueta> [pc|pc1080|movil|ipad] [clase] [inv,cofre,tienda]
// BANDERAS=__iconosViejos el antes. TODO=1 usa cualquier pieza (no solo las que tienen pintura) y dice cuántas no la tienen. Falla si algo de la bolsa que tiene pintura no quedó hecho o si hay errores.
// Capturas en /tmp/requiem-pruebas/iconos_obj/<etiqueta>/<vista>_*.png
const fs = require('fs'); const { entrar } = require('./comun_pruebas.cjs');
const et = process.argv[2] || 'ahora', vista = process.argv[3] || 'pc', clase = process.argv[4] || 'berserker', partes = (process.argv[5] || 'inv,cofre,tienda').split(','), SAL = `/tmp/requiem-pruebas/iconos_obj/${et}`; fs.mkdirSync(SAL, { recursive: true });
(async () => {
  const { b, p, errs } = await entrar(vista, clase, 30, process.env.URL || 'http://127.0.0.1:5190/?modo=b', 'd.fue = 200; d.des = 160;'); let mal = 0;
  await p.waitForFunction(() => { const q = window.__oleoObjetos; if (!q) return true; const i = q.indice(); if (i) return true; const o = window.__T.O.crearObjeto(5, 'normal'); try { window.__iconoDesc(o); } catch {} return false; }, null, { timeout: 15000, polling: 300 }).catch(() => {});
  const r = await p.evaluate((todo) => {
    const O = window.__T.O, j = window.__juego(), d = j.heroe.d, Q = window.__oleoObjetos; j.monstruos = []; let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const tiene = (o) => { try { const q = window.__iconoDesc(o); return !!(q && Q && Q.indice() && Q.indice()[Q.clave(q)]); } catch { return false; } };
    const saco = [], vistas = new Set(); let sin = 0;
    for (let i = 0; i < 9000 && saco.length < 70; i++) { const nv = 1 + (i * 7) % 60, t = i % 9; let o; try { o = t === 0 ? O.crearUnico(nv, i % 2 === 0) : t === 1 ? O.crearGema(nv) : t === 2 ? O.crearRuna(nv) : t === 3 ? O.crearPocion(['vida', 'mana', 'rejuv'][i % 3], i % 5) : O.crearObjeto(nv, ['normal', 'magico', 'raro', 'raro'][(i >> 2) % 4]); } catch { o = null; } if (!o) continue; if (!tiene(o)) { sin++; if (!todo) continue; } const k = Q ? Q.clave(window.__iconoDesc(o) ?? { pieza: '' }) : ''; if (vistas.has(k) && vistas.size > 12) continue; vistas.add(k); saco.push(o); }
    const libre = (L, o, W, H) => { for (let y = 0; y + o.h <= H; y++) for (let x = 0; x + o.w <= W; x++) if (!L.some((e) => x < e.x + e.o.w && x + o.w > e.x && y < e.y + e.o.h && y + o.h > e.y)) return [x, y]; return null; };
    const bolsa = [], cofre = []; for (const o of saco) { const a = libre(bolsa, o, 10, 5); if (a) { bolsa.push({ o, x: a[0], y: a[1], b: 0 }); continue; } const c = libre(cofre, o, 10, 8); if (c) cofre.push({ o, x: c[0], y: c[1] }); }
    d.bolsa.length = 0; d.bolsa.push(...bolsa); window.__ui.cofre = cofre;
    for (const [cas, ran] of [['cabeza', 'cabeza'], ['torso', 'torso'], ['manos', 'manos'], ['pies', 'pies'], ['cinturon', 'cinturon'], ['anillo1', 'anillo'], ['amuleto', 'amuleto'], ['arma', 'arma'], ['izq', 'izq']]) for (let i = 0; i < 500; i++) { const o = O.crearObjeto(30, 'raro', (bb) => bb.ranura === ran); if (o && (todo || tiene(o))) { d.equipo[cas] = o; break; } }
    d.equipo.torso && (d.equipo.torso.durab = 3); window.__recalc?.(); return { bolsa: bolsa.length, cofre: cofre.length, formas: vistas.size, sin, puesto: Object.keys(d.equipo) };
  }, !!process.env.TODO);
  console.log(JSON.stringify(r));
  const foto = async (n, abre) => {
    await p.evaluate(abre); await p.waitForTimeout(600); await p.waitForFunction(() => { const q = window.__oleoObjetos; return !q || ![...q.pinturas.values()].includes('baja'); }, null, { timeout: 20000 }).catch(() => { mal++; console.log('FALLA: sigue bajando'); }); await p.waitForTimeout(1600);
    await p.screenshot({ path: `${SAL}/${vista}_${n}.png` });
  };
  if (partes.includes('inv')) await foto('inv', () => { window.__ui.izq = null; window.__ui.der = 'inv'; window.__ui.bolsaActiva = 0; });
  if (partes.includes('cofre')) await foto('cofre', () => { window.__ui.izq = 'cofre'; window.__ui.der = 'inv'; });
  if (partes.includes('tienda')) await foto('tienda', () => { const O = window.__T.O, L = []; window.__ui.tiendaTipo = 'herrero'; const T = []; for (let i = 0; i < 24; i++) T.push(O.crearObjeto(10 + i, ['normal', 'magico'][i % 2])); const libre = (o) => { for (let y = 0; y + o.h <= 10; y++) for (let x = 0; x + o.w <= 10; x++) if (!L.some((e) => x < e.x + e.o.w && x + o.w > e.x && y < e.y + e.o.h && y + o.h > e.y)) return [x, y]; return null; }; for (const o of T) { const a = o && libre(o); if (a) L.push({ o, x: a[0], y: a[1] }); } window.__ui.tienda = L; window.__ui.izq = 'tienda'; window.__ui.der = 'inv'; });
  const e = await p.evaluate(() => { const q = window.__oleoObjetos; return q ? { listas: q.listas(), malas: [...q.pinturas].filter((x) => x[1] === 'mal').map((x) => x[0]), ms: +(q.estado.ms / Math.max(1, q.estado.hechas)).toFixed(1), max: +q.estado.max.toFixed(1), hechas: q.estado.hechas } : null; });
  console.log(JSON.stringify(e), 'errores', errs.slice(0, 4)); if (e && e.malas.length) mal++; if (errs.length) mal++;
  await b.close(); console.log(mal ? 'FALLA' : 'ok'); process.exit(mal ? 1 : 0);
})();
