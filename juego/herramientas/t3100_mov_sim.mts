// Cómo se mueven los monstruos en una pelea de verdad, sin navegador (rama movimiento, 11 dic 2026, "Movimiento vivo").
// En cada zona y semilla el juego puebla como siempre; se toman los grupos más cercanos a la entrada, el héroe (invulnerable) se
// pone a 9 casillas del grupo y se corre 14 s: quieto 5 s pegándole al más cercano cada 0,9 s (un cuarto de su vida), después se
// aleja 6 casillas y vuelve. Cada cuadro de cada cuerpo despierto se mide:
//   desliza   s/min de cuerpo moviéndose a más de 0,45 casillas por segundo con el cuadro de quieto, pegar o herido (sin golpe reciente)
//   enSitio   s/min caminando sin avanzar (0,5 s seguidos con caminar o correr y menos de 0,08 casillas)
//   tiembla   vueltas del rumbo por minuto (A → B → A en menos de 0,3 s)
//   giros     cambios de rumbo por minuto
//   vaiven    s/min yendo y viniendo (1,5 s con más de 1,2 casillas caminadas y menos de 0,3 de avance)
//   solape    s/min encimado a otro cuerpo (a menos de 0,7 de la suma de los radios)
//   tiroCerca % del tiempo que un tirador pasa a menos de 2,5 casillas del héroe (con el héroe quieto)
//   rodean    largo medio del vector de los ángulos de llegada al héroe por pelea (1 todos del mismo lado, 0 repartidos)
//   huyen     veces que un cobarde huyó; arranques simultáneos: cuántos echan a andar en la misma décima de segundo al despertar
// Uso: npx tsx juego/herramientas/t3100_mov_sim.mts [zonas|todas] [semillas]  (SEMILLA=n, BANDERAS=__movVivoViejo el antes, DETALLE=1)
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';
const mulberry = (seed: number) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const fnv = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const BASE = +(process.env.SEMILLA || 5000); let azar = mulberry(BASE); Math.random = () => azar();
const nada: any = new Proxy(function () {}, { get: (_t, k) => (k === Symbol.toPrimitive ? () => 0 : nada), apply: () => nada, construct: () => nada });
(globalThis as any).document ??= nada; (globalThis as any).window ??= globalThis;
for (const b of (process.env.BANDERAS || '').split(',').filter(Boolean)) { const [k, v] = b.split('='); (globalThis as any)[k] = v === undefined ? true : isNaN(+v) ? v : +v; }
const raiz = process.env.RAIZ ?? fileURLToPath(new URL('..', import.meta.url));
const sv = await createServer({ root: raiz, configFile: false, logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
const HE = await sv.ssrLoadModule('/src/juego/heroe.ts'), MU = await sv.ssrLoadModule('/src/juego/mundo.ts'), ZO = await sv.ssrLoadModule('/src/mundo/zona.ts');
const ZONAS = process.argv[2] && process.argv[2] !== 'todas' ? process.argv[2].split(',') : ['a1_paramo', 'a2_dunas', 'a3_selva', 'a4_picos', 'a1_cata1', 'a1_mina1', 'a2_tumbas1', 'a3_templo1', 'a5_llanuras', 'a6_costa'];
const SEM = +(process.argv[3] || 2), DT = 1 / 30;
const T: any = { seg: 0, desliza: 0, enSitio: 0, tiembla: 0, giros: 0, vaiven: 0, solape: 0, tiroT: 0, tiroCerca: 0, peleas: 0, rodeanSum: 0, huyen: 0, fila: 0, filaN: 0, filaIndia: 0, cercoS: 0, cercoN: 0, flR: 0, flN: 0, persT: 0, persD: 0, alcanzado: 0, solAcc: {} as Record<string, number>, arrMax: 0, arrMed: 0, arrN: 0, golpes: 0, flanco: 0, flancoN: 0, reposT: 0 };
const POR_IA: Record<string, any> = {};
for (const zid of ZONAS) for (let s = 0; s < SEM; s++) {
  azar = mulberry(fnv(`${BASE}|${zid}|${s}`));
  const d = HE.nuevoHeroe('templario', 'Sim'); d.id = 'mov' + s; d.nivel = 30;
  const j = MU.crearJuego(d, 0); MU.olvidarZonas(); MU.entrarZona(j, zid, 'arriba');
  j.t = 1000; MU.actualizar(j, DT);
  for (const o of j.monstruos) if (o.dueno) { o.x = -500; o.y = -500; o.vel = 0; }
  const z = j.zona, h = j.heroe;
  // los grupos (camp) con su centro
  const grupos = new Map<number, any[]>();
  for (const m of j.monstruos) if (!m.dueno && !m.muerto && m.camp != null && !m.def.jefe) { if (!grupos.has(m.camp)) grupos.set(m.camp, []); grupos.get(m.camp)!.push(m); }
  const lista = [...grupos.values()].filter((g) => g.length >= 3).slice(0, 3);
  for (const g of lista) {
    const cx = g.reduce((a, m) => a + m.x, 0) / g.length, cy = g.reduce((a, m) => a + m.y, 0) / g.length;
    // el héroe a 9 casillas, en piso libre que vea al grupo
    let hp: [number, number] | null = null;
    for (let k = 0; k < 64 && !hp; k++) { const a = (k / 16) * Math.PI * 2 + Math.floor(k / 16) * 0.2, r = 9 + Math.floor(k / 16); const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; if (ZO.pasable(z, x, y) && ZO.lineaLibre(z, x, y, cx, cy)) hp = [x, y]; }
    if (!hp) continue;
    // lo de los demás grupos, lejos (no se mezclan en la medida)
    for (const o of j.monstruos) if (!o.dueno && !g.includes(o)) { o.estado = 'dormido'; (o as any).ronda = undefined; o.x = -800 + o.id % 50; o.y = -800; }
    h.x = hp[0]; h.y = hp[1]; h.camino = null; h.destino = null; h.objetivo = null; h.vida = h.vidaMax = 1e7; h.acc = 'quieto'; h.muerto = false; (h as any).huecosCorro = []; (j as any).frente = null;
    T.peleas++;
    const st = new Map<any, any>();
    for (const m of g) st.set(m, { px: m.x, py: m.y, hist: [] as any[], dirs: [] as any[], vida: m.vida, tGolpe: -9, mov0: -1, llego: false, huia: false });
    const t0 = j.t, llegadas: number[] = [];
    let tHit = 0, x0 = h.x, y0 = h.y; const tiradores = g.filter((m) => m.def.ia === 'distancia' || m.def.ia === 'mago');
    for (let t = 0; t < 14; t += DT) {
      h.vida = h.vidaMax;
      // el héroe: quieto pegando, se aleja, vuelve
      if (t < 5) { tHit -= DT; if (tHit <= 0) { tHit = 0.9; let b: any = null, bd = 2.2; for (const m of g) if (!m.muerto) { const dd = Math.hypot(m.x - h.x, m.y - h.y); if (dd < bd) { bd = dd; b = m; } } if (b) { MU.danar(j, b, { min: b.vidaMax * 0.25, max: b.vidaMax * 0.25, elem: 'fisico', deHeroe: true, fuente: h, sinFallo: true }); T.golpes++; } } }
      else if (t < 9.5 && tiradores.length) { tHit -= DT; const b = tiradores.filter((m) => !m.muerto).sort((a, c) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(c.x - h.x, c.y - h.y))[0]; if (b && tHit <= 0) { tHit = 0.3; MU.caminarA(j, b.x, b.y); } if (b && process.env.DETALLE && Math.abs(t - 7) < DT / 2) console.log('  tirador', b.def.id, Math.hypot(b.x - h.x, b.y - h.y).toFixed(1), b.estado, b.acc, h.x.toFixed(1), h.y.toFixed(1), b.x.toFixed(1), b.y.toFixed(1));
        if (b) { T.persT += DT; T.persD += Math.hypot(b.x - h.x, b.y - h.y); if (Math.hypot(b.x - h.x, b.y - h.y) < 1.6) T.alcanzado += DT; } }
      else if (t < 5 + DT) { const a = Math.atan2(h.y - cy, h.x - cx); let tx = h.x + Math.cos(a) * 6, ty = h.y + Math.sin(a) * 6; if (!ZO.pasable(z, tx, ty)) { tx = h.x - Math.cos(a) * 0; ty = h.y; } MU.caminarA(j, tx, ty); }
      else if (t >= 9.5 && t < 9.5 + DT) MU.caminarA(j, x0, y0);
      MU.actualizar(j, DT);
      const vivos = g.filter((m) => !m.muerto);
      if ([1, 1.5, 2, 2.5].some((q) => Math.abs(t - q) < DT / 2)) { const L = vivos.filter((m) => { const d = Math.hypot(m.x - h.x, m.y - h.y); return m.estado === 'perseguir' && d > 3.5 && d < 10 && m.def.ia !== 'distancia' && m.def.ia !== 'mago'; }); if (L.length >= 3) { let ax = 0, ay = 0; for (const m of L) { const d = Math.hypot(m.x - h.x, m.y - h.y); ax += (m.x - h.x) / d; ay += (m.y - h.y) / d; } const al = Math.hypot(ax, ay) || 1; ax /= al; ay /= al; const A = L.map((m) => (m.x - h.x) * ax + (m.y - h.y) * ay), Lt = L.map((m) => -(m.x - h.x) * ay + (m.y - h.y) * ax); const sd = (v: number[]) => { const mu = v.reduce((a, b) => a + b, 0) / v.length; return Math.sqrt(v.reduce((a, b) => a + (b - mu) ** 2, 0) / v.length); }; T.fila += sd(A) / Math.max(0.3, sd(Lt)); T.filaN++; if (sd(A) > 1.5 * Math.max(0.3, sd(Lt))) T.filaIndia++; } }
      if (Math.abs(t - 3.5) < DT / 2 || Math.abs(t - 4.5) < DT / 2) { const an = vivos.filter((m) => m.def.ia !== 'distancia' && m.def.ia !== 'mago' && m.def.ia !== 'invocador' && Math.hypot(m.x - h.x, m.y - h.y) < 5).map((m) => Math.atan2(m.y - h.y, m.x - h.x)); if (an.length >= 3) { T.cercoS += Math.hypot(an.reduce((a, b) => a + Math.cos(b), 0), an.reduce((a, b) => a + Math.sin(b), 0)) / an.length; T.cercoN++; } }
      for (const m of vivos) {
        const q = st.get(m), o: any = m, acc = o.accVis ?? m.acc, mov = Math.hypot(m.x - q.px, m.y - q.py);
        if (m.vida < q.vida) q.tGolpe = t; q.vida = m.vida;
        if (m.estado !== 'perseguir' || o.surgiendo > 0) { q.px = m.x; q.py = m.y; continue; }
        if (q.mov0 < 0 && mov > 0.004) q.mov0 = t;
        const ia = m.def.ia, P = (POR_IA[ia] ??= { seg: 0, desliza: 0, enSitio: 0, tiembla: 0, vaiven: 0, solape: 0 });
        T.seg += DT; P.seg += DT;
        const anda = acc === 'caminar' || acc === 'correr';
        if (!anda && mov > 0.015 && t - q.tGolpe > 0.35 && !o.man && acc !== 'especial') { T.desliza += DT; P.desliza += DT; }
        q.hist.push([t, m.x, m.y, anda]); while (q.hist.length && t - q.hist[0][0] > 1.5) q.hist.shift();
        { const w = q.hist.filter((p: any) => t - p[0] <= 0.5); if (w.length > 12 && w.every((p: any) => p[3]) && Math.hypot(w[0][1] - m.x, w[0][2] - m.y) < 0.08) { T.enSitio += DT; P.enSitio += DT; } }
        { let L = 0; for (let i = 1; i < q.hist.length; i++) L += Math.hypot(q.hist[i][1] - q.hist[i - 1][1], q.hist[i][2] - q.hist[i - 1][2]); if (q.hist.length > 40 && L > 1.2 && Math.hypot(q.hist[0][1] - m.x, q.hist[0][2] - m.y) < 0.3) { T.vaiven += DT; P.vaiven += DT; } }
        const dd = q.dirs.length ? q.dirs[q.dirs.length - 1] : null;
        if (!dd || dd[1] !== m.dir) { if (dd) { T.giros++; const pr = q.dirs[q.dirs.length - 2]; if (pr && pr[1] === m.dir && t - pr[0] < 0.3) { T.tiembla++; P.tiembla++; } } q.dirs.push([t, m.dir]); if (q.dirs.length > 4) q.dirs.shift(); }
        for (const b of vivos) if (b !== m && Math.hypot(b.x - m.x, b.y - m.y) < (b.radio + m.radio) * 0.7) { T.solape += DT; P.solape += DT; T.solAcc[acc + '/' + ((b as any).accVis ?? b.acc)] = (T.solAcc[acc + '/' + ((b as any).accVis ?? b.acc)] ?? 0) + DT; break; }
        const dh = Math.hypot(m.x - h.x, m.y - h.y);
        if ((ia === 'distancia' || ia === 'mago') && t < 5) { T.tiroT += DT; if (dh < 2.5) T.tiroCerca += DT; }
        if (!q.llego && dh < m.radio + h.radio + 0.8 && ia !== 'distancia' && ia !== 'mago' && ia !== 'invocador') { q.llego = true; llegadas.push(Math.atan2(m.y - h.y, m.x - h.x)); if (m.def.ia === 'enjambre' || m.vel >= 3.6) { q.flA = Math.atan2(m.y - h.y, m.x - h.x); } }
        if (o.huye > 0 && !q.huia) { q.huia = true; T.huyen++; }
        q.px = m.x; q.py = m.y;
      }
    }
    { const fl = [...st.values()].filter((q) => q.flA !== undefined).map((q) => q.flA); if (fl.length >= 2) { T.flR += Math.hypot(fl.reduce((a, b) => a + Math.cos(b), 0), fl.reduce((a, b) => a + Math.sin(b), 0)) / fl.length; T.flN++; } }
    if (llegadas.length >= 2) { const sx = llegadas.reduce((a, b) => a + Math.cos(b), 0) / llegadas.length, sy = llegadas.reduce((a, b) => a + Math.sin(b), 0) / llegadas.length; T.rodeanSum += Math.hypot(sx, sy); T.flancoN++; }
    // arranques al despertar: cuántos en la misma décima
    const arr = [...st.values()].map((q) => q.mov0).filter((v) => v >= 0).map((v) => Math.floor(v * 10));
    if (arr.length) { const c = new Map<number, number>(); for (const v of arr) c.set(v, (c.get(v) ?? 0) + 1); T.arrMax += Math.max(...c.values()) / arr.length; T.arrN++; const ss = [...st.values()].map((q) => q.mov0).filter((v) => v >= 0).sort((a, b) => a - b); T.arrMed += ss[ss.length - 1] - ss[0]; }
    if (process.env.DETALLE) console.log(zid, s, g.length, g.map((m) => m.def.id).join(','));
  }
}
// (TURBA=1) diez del mismo cuerpo a 8 a 12 casillas del héroe quieto (invulnerable, no pega), en lo abierto y bajo tierra: el cerco a
// los 6 y 8 s (largo medio del vector de los ángulos de los que están a menos de 5: 1 todos del mismo lado), cómo llegan, encimados
const TU: any = {};
if (process.env.TURBA) for (const cu of (process.env.TURBA === '1' ? 'zombi,esqueleto,diablillo,lobo_sombrio,bandido,cultista' : process.env.TURBA).split(',')) for (const zid of ['a1_paramo', 'a2_dunas', 'a1_cata1', 'a2_tumbas1']) for (let s = 0; s < SEM; s++) {
  const MO = await sv.ssrLoadModule('/src/datos/monstruos.ts');
  azar = mulberry(fnv(`${BASE}|turba|${cu}|${zid}|${s}`));
  const d = HE.nuevoHeroe('templario', 'Sim'); d.nivel = 30; const j = MU.crearJuego(d, 0); MU.olvidarZonas(); MU.entrarZona(j, zid, 'arriba'); j.t = 2000; MU.actualizar(j, DT);
  const z = j.zona, h = j.heroe; j.monstruos = j.monstruos.filter((o: any) => { if (o.dueno) { o.x = -500; o.y = -500; o.vel = 0; return true; } return false; });
  let hp: number[] | null = null; for (let k = 0; k < 3000 && !hp; k++) { const x = 8 + Math.floor(azar() * (z.W - 16)) + 0.5, y = 8 + Math.floor(azar() * (z.H - 16)) + 0.5; let libre = 0; for (let a = 0; a < 16; a++) if (ZO.pasable(z, x + Math.cos(a / 16 * 6.283) * 3, y + Math.sin(a / 16 * 6.283) * 3)) libre++; if (libre >= 14 && ZO.pasable(z, x, y)) hp = [x, y]; }
  if (!hp) continue;
  h.x = hp[0]; h.y = hp[1]; h.vida = h.vidaMax = 1e7; (h as any).huecosCorro = []; (j as any).frente = null;
  const base = azar() * 6.283, ms: any[] = [];
  for (let k = 0; k < 400 && ms.length < 10; k++) { const a = base + (azar() - 0.5) * 1.6, r = 8 + azar() * 4, x = Math.floor(h.x + Math.cos(a) * r) + 0.5, y = Math.floor(h.y + Math.sin(a) * r) + 0.5; if (!ZO.pasable(z, x, y) || ms.some((o) => Math.hypot(o.x - x, o.y - y) < 1)) continue; const m = MU.crearMonstruo(MO.MONSTRUOS[cu], 20, x, y, 0, 0); m.vida = m.vidaMax = 1e7; m.camp = 77; m.estado = 'dormido'; j.monstruos.push(m); ms.push(m); }
  if (ms.length < 6) continue;
  for (const m of ms) { m.estado = 'perseguir'; m.objetivo = h; (m as any).alerta = 0.2 + Math.hypot(m.x - ms[0].x, m.y - ms[0].y) * 0.09; }
  const P = (TU[cu] ??= { n: 0, cerco: 0, cn: 0, sol: 0, seg: 0, vai: 0, ens: 0, cerca: 0 }); P.n++;
  const hist = new Map<any, any[]>(), lleg: number[] = [];
  for (let t = 0; t < 9; t += DT) { h.vida = h.vidaMax; MU.actualizar(j, DT);
    for (const m of ms) { if (!(m as any).__ll && Math.hypot(m.x - h.x, m.y - h.y) < m.radio + h.radio + 1.2) { (m as any).__ll = 1; lleg.push(Math.atan2(m.y - h.y, m.x - h.x)); }
      P.seg += DT; const o: any = m, acc = o.accVis ?? m.acc; const H = hist.get(m) ?? []; hist.set(m, H); H.push([t, m.x, m.y, acc === 'caminar' || acc === 'correr']); while (H.length && t - H[0][0] > 1.5) H.shift();
      for (const b of ms) if (b !== m && Math.hypot(b.x - m.x, b.y - m.y) < (b.radio + m.radio) * 0.7) { P.sol += DT; break; }
      { let L = 0; for (let i = 1; i < H.length; i++) L += Math.hypot(H[i][1] - H[i - 1][1], H[i][2] - H[i - 1][2]); if (H.length > 40 && L > 1.2 && Math.hypot(H[0][1] - m.x, H[0][2] - m.y) < 0.3) { P.vai += DT; if (process.env.DETALLE && Math.random() < 0.05) console.log('  vaiven', cu, t.toFixed(2), m.acc, (Math.hypot(m.x - h.x, m.y - h.y)).toFixed(2), 'frente', !!(j as any).frente?.ids?.has(m.id), 'rod', !!o.rodeando, 'esp', !!o.esperaH, 'hueco', !!o.hueco, 'cerco', o.cercoL, 'huye', o.huye > 0, 'corro', !!o.corro, 'tr', o.trabado, 'topa', (o.topaT ?? 0).toFixed(2)); } }
      { const w = H.filter((p: any) => t - p[0] <= 0.5); if (w.length > 12 && w.every((p: any) => p[3]) && Math.hypot(w[0][1] - m.x, w[0][2] - m.y) < 0.08) { P.ens += DT; if (process.env.DETALLE && Math.random() < 0.05) console.log('  ensitio', cu, t.toFixed(2), m.acc, o.accVis, (Math.hypot(m.x - h.x, m.y - h.y)).toFixed(2), 'cost', !!o.costado, 'sitio', !!o.tiroSitio, 'huye', o.huye > 0, 'rod', !!o.rodeando, 'esp', !!o.esperaH, 'cd', m.cd.toFixed(2), 'tr', o.trabado, 'cam', m.camino?.length); } } }
    if ([1.5, 2, 2.5].some((q) => Math.abs(t - q) < DT / 2)) { const L = ms.filter((m) => { const d = Math.hypot(m.x - h.x, m.y - h.y); return d > 3.5 && d < 10; }); if (L.length >= 4) { let ax = 0, ay = 0; for (const m of L) { const d = Math.hypot(m.x - h.x, m.y - h.y); ax += (m.x - h.x) / d; ay += (m.y - h.y) / d; } const al = Math.hypot(ax, ay) || 1; ax /= al; ay /= al; const A = L.map((m) => (m.x - h.x) * ax + (m.y - h.y) * ay), Lt = L.map((m) => -(m.x - h.x) * ay + (m.y - h.y) * ax); const sd = (v: number[]) => { const mu = v.reduce((a, b) => a + b, 0) / v.length; return Math.sqrt(v.reduce((a, b) => a + (b - mu) ** 2, 0) / v.length); }; P.fila = (P.fila ?? 0) + sd(A) / Math.max(0.3, sd(Lt)); P.filaN = (P.filaN ?? 0) + 1; } }
    if (Math.abs(t - 8.9) < DT / 2 && lleg.length >= 3) { P.ll = (P.ll ?? 0) + Math.hypot(lleg.reduce((a, b) => a + Math.cos(b), 0), lleg.reduce((a, b) => a + Math.sin(b), 0)) / lleg.length; P.lln = (P.lln ?? 0) + 1; }
    if (Math.abs(t - 6) < DT / 2 || Math.abs(t - 8) < DT / 2) { const an = ms.filter((m) => Math.hypot(m.x - h.x, m.y - h.y) < 5).map((m) => Math.atan2(m.y - h.y, m.x - h.x)); P.cerca += an.length; if (an.length >= 3) { P.cerco += Math.hypot(an.reduce((a, b) => a + Math.cos(b), 0), an.reduce((a, b) => a + Math.sin(b), 0)) / an.length; P.cn++; } }
  }
}
for (const [cu, P] of Object.entries<any>(TU)) console.log(`turba ${cu.padEnd(13)} fila ${(P.filaN ? P.fila / P.filaN : 0).toFixed(2)} llegan ${(P.lln ? P.ll / P.lln : 0).toFixed(2)} cerco ${(P.cn ? P.cerco / P.cn : 0).toFixed(2)} (a menos de 5: ${(P.cerca / (P.n * 2)).toFixed(1)}) | por minuto de cuerpo: encimados ${(P.sol / P.seg * 60).toFixed(2)} s, vaivén ${(P.vai / P.seg * 60).toFixed(2)} s, en el sitio ${(P.ens / P.seg * 60).toFixed(2)} s`);
const pm = (v: number, seg = T.seg) => (seg ? (v / seg) * 60 : 0).toFixed(2);
console.log(`peleas ${T.peleas} | s de cuerpo ${T.seg.toFixed(0)} | por minuto de cuerpo: desliza ${pm(T.desliza)} s, enSitio ${pm(T.enSitio)} s, vaiven ${pm(T.vaiven)} s, solape ${pm(T.solape)} s, giros ${pm(T.giros)}, tiembla ${pm(T.tiembla)}`);
console.log(`persiguiendo al tirador: distancia media ${(T.persT ? T.persD / T.persT : 0).toFixed(2)}, alcanzado (a menos de 1,6) ${(T.persT ? (T.alcanzado / T.persT) * 100 : 0).toFixed(0)} % de ${T.persT.toFixed(0)} s | solape por acción ${Object.entries(T.solAcc).sort((a: any, b: any) => b[1] - a[1]).slice(0, 5).map(([k, v]: any) => k + ' ' + v.toFixed(0)).join(', ')}`);
console.log(`fila al venir (largo/ancho del grupo) ${(T.filaN ? T.fila / T.filaN : 0).toFixed(2)}, en fila india (largo > 1,5 ancho) ${(T.filaN ? T.filaIndia / T.filaN * 100 : 0).toFixed(0)} % de ${T.filaN} vistazos`);
console.log(`tiroCerca ${(T.tiroT ? (T.tiroCerca / T.tiroT) * 100 : 0).toFixed(1)} % (${T.tiroT.toFixed(0)} s de tirador) | rodean (1 todos del mismo lado) ${(T.flancoN ? T.rodeanSum / T.flancoN : 0).toFixed(2)} | rápidos al llegar ${(T.flN ? T.flR / T.flN : 0).toFixed(2)} (${T.flN}) | cerco a los 4 s ${(T.cercoN ? T.cercoS / T.cercoN : 0).toFixed(2)} (${T.cercoN}) | huyen ${T.huyen} | arranque juntos ${(T.arrN ? (T.arrMax / T.arrN) * 100 : 0).toFixed(0)} % en la misma décima, del primero al último ${(T.arrN ? T.arrMed / T.arrN : 0).toFixed(2)} s`);
for (const [ia, P] of Object.entries(POR_IA)) console.log(`  ${ia.padEnd(10)} ${P.seg.toFixed(0).padStart(5)} s  desliza ${pm(P.desliza, P.seg)} enSitio ${pm(P.enSitio, P.seg)} vaiven ${pm(P.vaiven, P.seg)} solape ${pm(P.solape, P.seg)} tiembla ${pm(P.tiembla, P.seg)}`);
await sv.close(); process.exit(0);
