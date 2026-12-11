// El héroe al moverse, sin navegador (rama movimiento, 11 dic 2026, "Movimiento vivo"). Pasos de la lógica a 60 por segundo:
//   arranque   s hasta el 90 % de su velocidad desde quieto (clic a 8 casillas)
//   frenada    casillas desde que empieza a frenar hasta parar y cuánto se pasa del clic
//   sostenido  el botón apretado siguiendo un cursor que da vueltas (caminarA cada 0,12 s como main.ts): pasos hacia atrás (el paso
//              va contra el anterior), vueltas del rumbo (A → B → A en menos de 0,25 s) y velocidad media / la de la clase
//   palanca    la palanca del táctil (caminarA 4,4 casillas adelante cada 0,08 s, como hud_tactil.ts): error medio entre adonde
//              apunta el pulgar y adonde va (grados), tiempo hasta ir a menos de 15° tras un giro de 90°, pasos hacia atrás
//   muro       caminar pegado a un muro (clic al otro lado en diagonal): pasos hacia atrás, vueltas del rumbo
// Uso: npx tsx juego/herramientas/t3101_heroe_sim.mts [clases]   (BANDERAS=__movVivoViejo el antes, ZONA=a2_dunas)
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';
const nada: any = new Proxy(function () {}, { get: (_t, k) => (k === Symbol.toPrimitive ? () => 0 : nada), apply: () => nada, construct: () => nada });
(globalThis as any).document ??= nada; (globalThis as any).window ??= globalThis;
let sem = 7; Math.random = () => ((sem = (sem * 1103515245 + 12345) % 2147483648) / 2147483648);
for (const b of (process.env.BANDERAS || '').split(',').filter(Boolean)) { const [k, v] = b.split('='); (globalThis as any)[k] = v === undefined ? true : isNaN(+v) ? v : +v; }
// (sin pantalla no hay rumbos pintados: se simula lo que dice el dibujo del B, 16 al caminar y correr)
(globalThis as any).__rumbosHeroe ??= () => 16;
const raiz = process.env.RAIZ ?? fileURLToPath(new URL('..', import.meta.url));
const sv = await createServer({ root: raiz, configFile: false, logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
const HE = await sv.ssrLoadModule('/src/juego/heroe.ts'), MU = await sv.ssrLoadModule('/src/juego/mundo.ts'), ZO = await sv.ssrLoadModule('/src/mundo/zona.ts');
const CLASES = (process.argv[2] || 'berserker,templario,arcanista,cazadora,nigromante,monje,druida,alquimista').split(',');
const DT = 1 / 60, ZONA = process.env.ZONA || 'a2_dunas';
// pantalla → mundo (isométrico 2:1): un rumbo de pantalla a un vector del mundo
const deP = (a: number) => { const sx = Math.cos(a), sy = Math.sin(a); const wx = sx / 2 + sy, wy = sy - sx / 2; const l = Math.hypot(wx, wy); return [wx / l, wy / l]; };
const R: any[] = [];
for (const cl of CLASES) {
  sem = 7;
  const d = HE.nuevoHeroe(cl, 'Sim'); d.nivel = 20; const j = MU.crearJuego(d, 0); MU.olvidarZonas(); MU.entrarZona(j, ZONA, 'arriba'); j.t = 100;
  const z = j.zona, h = j.heroe; j.monstruos.length = 0; h.vida = h.vidaMax = 1e7;
  // un sitio abierto de 24 x 24 y uno contra un muro largo
  let abierto: [number, number] | null = null, muro: [number, number, number] | null = null;
  for (let y = 14; y < z.H - 14 && !abierto; y += 3) for (let x = 14; x < z.W - 14 && !abierto; x += 3) { let ok = true; for (let dy = -7; dy <= 7 && ok; dy++) for (let dx = -7; dx <= 7; dx++) if (!ZO.pasable(z, x + dx + 0.5, y + dy + 0.5)) { ok = false; break; } if (ok) abierto = [x + 0.5, y + 0.5]; }
  for (let y = 6; y < z.H - 6 && !muro; y++) for (let x = 6; x < z.W - 16 && !muro; x++) { let ok = true; for (let k = 0; k < 10 && ok; k++) ok = !ZO.pasable(z, x + k + 0.5, y - 0.5) && ZO.pasable(z, x + k + 0.5, y + 0.5) && ZO.pasable(z, x + k + 0.5, y + 1.5) && ZO.pasable(z, x + k + 0.5, y + 2.5); if (ok) muro = [x, y, 10]; }
  if (!abierto) { console.log(cl, 'sin sitio abierto'); continue; }
  const paso = (n: number, cada?: (t: number) => void) => { for (let i = 0; i < n; i++) { const t = i * DT; cada?.(t); h.vida = h.vidaMax; MU.actualizar(j, DT); } };
  const poner = (p: number[]) => { h.x = p[0]; h.y = p[1]; h.camino = null; h.destino = null; h.acc = 'quieto'; h.objetivo = null; paso(20); };
  const vClase = 3.4 * (({ monje: 1.08, cazadora: 1.08, templario: 0.94 } as any)[cl] ?? 1);
  const out: any = { clase: cl };
  // arranque y frenada
  poner(abierto); h.correr = false;
  { const meta = [h.x + 6, h.y]; MU.caminarA(j, meta[0], meta[1]); let px = h.x, py = h.y, i = 0; const vs: number[] = [], xs: number[] = [];
    for (; i < 300; i++) { h.vida = h.vidaMax; MU.actualizar(j, DT); vs.push(Math.hypot(h.x - px, h.y - py) / DT); xs.push(h.x); px = h.x; py = h.y; if (h.acc === 'quieto' && i > 10) break; }
    const vmax = Math.max(...vs), i90 = vs.findIndex((v) => v >= vmax * 0.9); let iF = vs.length - 1; while (iF > 0 && vs[iF - 1] < vmax * 0.95) iF--; while (iF > 0 && vs[iF] < vmax * 0.95 && vs[iF - 1] >= vmax * 0.95) break;
    let k = vs.length - 1; while (k > 0 && vs[k] < vmax * 0.95) k--;
    out.arranque = +((i90 + 1) * DT).toFixed(3); out.frena = +(xs[xs.length - 1] - xs[k]).toFixed(2); out.tFrena = +((vs.length - 1 - k) * DT).toFixed(3); out.pasa = +(h.x - meta[0]).toFixed(3); out.vmax = +vmax.toFixed(2); }
  // sostenido: el cursor da vueltas a 3 casillas del héroe, cambia cada 0,12 s
  poner(abierto);
  { let atras = 0, vueltas = 0, n = 0, dist = 0, prev: number[] | null = null, dirs: any[] = [], tt = 0;
    for (let i = 0; i < 600; i++) { tt += DT; if (i % 7 === 0) { const a = tt * 0.9; MU.caminarA(j, h.x + Math.cos(a) * 3, h.y + Math.sin(a) * 3); } const x0 = h.x, y0 = h.y; h.vida = h.vidaMax; MU.actualizar(j, DT); const dx = h.x - x0, dy = h.y - y0; if (Math.hypot(dx, dy) > 1e-4) { if (prev && dx * prev[0] + dy * prev[1] < 0) atras++; prev = [dx, dy]; n++; dist += Math.hypot(dx, dy); }
      const dd = dirs[dirs.length - 1]; if (!dd || dd[1] !== h.dir) { const pr = dirs[dirs.length - 2]; if (dd && pr && pr[1] === h.dir && tt - pr[0] < 0.25) vueltas++; dirs.push([tt, h.dir]); } }
    out.sostAtras = atras; out.sostVueltas = vueltas; out.sostVel = +(dist / (600 * DT) / vClase).toFixed(2); }
  // palanca: el pulgar apunta a un rumbo de pantalla 1,2 s y gira 90°, cinco veces
  poner(abierto);
  { let err = 0, ne = 0, atras = 0, prev: number[] | null = null; const lat: number[] = []; let tt = 0;
    for (let k = 0; k < 9; k++) { const a = k * Math.PI / 2 + 0.17 * k; const [ux, uy] = deP(a); let lleg = -1;
      for (let i = 0; i < 72; i++) { tt += DT; if (i % 5 === 0) { MU.caminarA(j, h.x + ux * 4.4, h.y + uy * 4.4); (h as any).palancaT = j.t; } const x0 = h.x, y0 = h.y; h.vida = h.vidaMax; MU.actualizar(j, DT); const dx = h.x - x0, dy = h.y - y0, l = Math.hypot(dx, dy);
        if (l > 1e-4) { const e = Math.acos(Math.max(-1, Math.min(1, (dx * ux + dy * uy) / l))) * 180 / Math.PI; if (i > 30) { err += e; ne++; } if (lleg < 0 && e < 15) lleg = i * DT; if (prev && dx * prev[0] + dy * prev[1] < 0) atras++; prev = [dx, dy]; } }
      if (k) lat.push(lleg < 0 ? 1.2 : lleg);
      if (Math.hypot(h.x - abierto[0], h.y - abierto[1]) > 7) { h.x = abierto[0]; h.y = abierto[1]; prev = null; } }
    out.palErr = +(err / (ne || 1)).toFixed(1); out.palLat = +(lat.reduce((a, b) => a + b, 0) / lat.length).toFixed(3); out.palAtras = atras; }
  // pegado al muro: clic lejos en diagonal hacia el muro, hace que vaya rozándolo
  if (muro) { h.x = muro[0] + 0.6; h.y = muro[1] + 0.55; h.camino = null; h.acc = 'quieto'; paso(10);
    let atras = 0, vueltas = 0, prev: number[] | null = null, dirs: any[] = [], tt = 0;
    for (let i = 0; i < 150; i++) { tt += DT; if (i % 7 === 0) MU.caminarA(j, h.x + 3, h.y - 1.2); const x0 = h.x, y0 = h.y; h.vida = h.vidaMax; MU.actualizar(j, DT); const dx = h.x - x0, dy = h.y - y0; if (Math.hypot(dx, dy) > 1e-4) { if (prev && dx * prev[0] + dy * prev[1] < -1e-9) atras++; prev = [dx, dy]; }
      const dd = dirs[dirs.length - 1]; if (!dd || dd[1] !== h.dir) { const pr = dirs[dirs.length - 2]; if (dd && pr && pr[1] === h.dir && tt - pr[0] < 0.25) vueltas++; dirs.push([tt, h.dir]); } }
    out.muroAtras = atras; out.muroVueltas = vueltas; out.muroAvance = +(h.x - muro[0] - 0.6).toFixed(2); }
  R.push(out);
}
console.table(R);
await sv.close(); process.exit(0);
