// La hoja en llamas (23 dic 2026). Rick: "las armas vivas más vivas que nunca, armas increíbles". La llama del arma era un autómata de Doom de celdas
// de dos puntos alrededor del filo. Ahora la hoja arde con el fluido simulado (render/llamas.ts): quieta, lenguas que nacen a lo largo del filo, cada una
// con su fase, más altas hacia la punta; corriendo se acuestan hacia atrás; y en el golpe cada tramo es un cometa con su cola y el arco que dibujó la
// punta queda ardiendo en el mundo un tercio de segundo. Cada elemento con lo suyo: fuego y sombra arden siempre; el frío, la luz, el veneno, la sangre y
// el rayo encienden el arco solo al golpear. `__llamaArmaDoom` vuelve a la de antes, `__sinArcoVivo` apaga el arco que queda.
import { E } from '../nucleo/lienzo';
import { bolaEn, llamaDePie, llamasListas, ponerFx, type ElFx } from './llamas';

import { barreCinta, hayCinta } from './cinta_fuego';
const G = globalThis as any;
export type ElHoja = 'fuego' | 'frio' | 'rayo' | 'veneno' | 'sombra' | 'luz' | 'sangre' | 'acero';
const FX: Record<string, ElFx> = { fuego: 'fuego', sombra: 'sombra', frio: 'frio', luz: 'luz', veneno: 'veneno', sangre: 'sangre', rayo: 'rayo' };
export const hojaFluida = () => !G.__llamaArmaDoom && llamasListas();
interface Est { t: number; ult: number; vx: number; vy: number; golpe: number; rastro: number; hilo?: object | null; /** a qué distancia salta la próxima llama suelta */ paso?: number }
const ests = new WeakMap<object, Est>();
type Seg = [number, number, number, number];
/** De puntos de pantalla por segundo a casillas (para elegir el rumbo de la cola). */
const aMundo = (sx: number, sy: number): [number, number] => [sx / 32 + sy / 16, sy / 16 - sx / 32];

/**
 * Prende la hoja `h` (coordenadas de pantalla relativas al ancla `px, py`). `antes` es la del cuadro anterior, `ve` los tramos que se ven, `act` la
 * fuerza (0,5 quieto, 1 pegando), `cabeza` el remate de los que lanzan (0 si es una hoja). Devuelve cuánto alumbra (cerca de 1).
 */
export function hojaArde(ctx: CanvasRenderingContext2D, e: object, el: string, h: Seg, antes: Seg | null, ve: number, px: number, py: number, act: number, dt: number, cabeza = 0, alfa = 1): number {
  const fx = FX[el] ?? 'fuego'; let s = ests.get(e); if (!s) { s = { t: Math.random() * 9, ult: 0, vx: 0, vy: 0, golpe: 0, rastro: 0 }; ests.set(e, s); } s.t += dt;
  const dx = h[2] - h[0], dy = h[3] - h[1], L = Math.hypot(dx, dy) || 1, d = Math.max(0.008, dt);
  if (antes && dt > 0) { const k = Math.min(1, dt * 22), vx = (h[2] - antes[2]) / d, vy = (h[3] - antes[3]) / d; if (Math.hypot(vx, vy) < 4000) { s.vx += (vx - s.vx) * k; s.vy += (vy - s.vy) * k; } } else { s.vx *= 0.8; s.vy *= 0.8; }
  const v = Math.hypot(s.vx, s.vy), corre = Math.min(1, Math.max(0, (v - 90) / 260)), ve_ = (u: number) => (ve >> Math.min(5, Math.floor(u * 6))) & 1, t = s.t;
  if (cabeza > 0) { // el remate del báculo o la varita: una sola llama que lo envuelve
    if (ve_(0.95)) { const x = px + h[2], y = py + h[3], w = (cabeza > 1 ? 13 : 9) * (0.8 + 0.4 * act); if (corre > 0.5) { const [a, b] = aMundo(s.vx, s.vy); bolaEn(ctx, fx, x, y, a, b, cabeza > 1 ? 6 : 4, t, alfa); } else llamaDePie(ctx, fx, x, y + 4, w, t, 3, 1, alfa); }
    return 1; }
  // las lenguas del filo: de la guarda a la punta, más grandes hacia la punta y desparejas
  const n = Math.max(3, Math.min(E.tactil ? 5 : 7, Math.round(L / 7)));
  for (let i = 0; i < n; i++) { const u = 0.2 + 0.78 * ((i + 0.35 * Math.sin(t * 2.1 + i * 2.4)) / Math.max(1, n - 1)); if (u < 0.1 || u > 1.02 || !ve_(Math.min(0.99, u))) continue; const x = px + h[0] + dx * u, y = py + h[1] + dy * u;
    if (corre > 0.35) { // en el golpe: cada tramo, un cometa (lo de la guarda se mueve menos)
      const k = 0.35 + 0.65 * u, [a, b] = aMundo(s.vx * k, s.vy * k); if (i & 1 || u > 0.55) bolaEn(ctx, fx, x, y, a, b, (u > 0.75 ? 6.4 : 5) * (0.8 + 0.25 * act), t + i * 0.09, alfa); continue; }
    const late = 0.78 + 0.34 * Math.sin(t * (5.3 + i * 0.7) + i * 1.9), w = (6.6 + 4.6 * u) * (0.72 + 0.46 * act) * late; llamaDePie(ctx, fx, x - s.vx * 0.012, y + 2, w, t + i * 0.31, i * 5 + 1, 1, alfa); }
  return 1;
}

// ------------------------------------------------------------------ lo que suelta el filo que no es fuego: astillas de hielo, gotas, destellos, hilos de rayo
type KR = 'astilla' | 'gota' | 'destello' | 'hilo';
interface Resto { k: KR; el: string; x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; d: number; s: number; an: number; g: number; pts?: [number, number, number][]; sem: number; cae?: boolean }
const restos: Resto[] = []; ((window as any).__limpiadores ??= []).push(() => { restos.length = 0; });
const TOPE_R = () => (E.tactil ? 70 : 170), az = (a: number, b: number) => a + Math.random() * (b - a);
const soltar = (r: Partial<Resto> & { k: KR; el: string; x: number; y: number; z: number; d: number }) => { if (restos.length >= TOPE_R()) restos.shift(); restos.push({ vx: 0, vy: 0, vz: 0, t: 0, s: 1, an: 0, g: 0, sem: Math.floor(Math.random() * 1e5), ...r }); };
/** cuerpo oscuro, color, claro, alma */
const CR: Record<string, [string, string, string, string]> = { frio: ['#16386c', '#4a98e0', '#a8dcff', '#f4fcff'], rayo: ['#241a80', '#5a7cff', '#a8c4ff', '#ffffff'], veneno: ['#1c3c0a', '#5cb022', '#a4e84c', '#f0ffc0'], luz: ['#5a3808', '#e0a030', '#ffd878', '#fffbe0'], sangre: ['#2c0406', '#a81216', '#e84a34', '#ffc0a0'] };
export function moverRestos(dt: number) { for (let i = restos.length - 1; i >= 0; i--) { const r = restos[i]; r.t += dt; if (r.t >= r.d) { restos.splice(i, 1); continue; } if (r.k === 'hilo' || r.cae) continue; r.x += r.vx * dt; r.y += r.vy * dt; r.z += r.vz * dt; r.vz -= r.g * dt; r.vx *= 1 - 1.8 * dt; r.vy *= 1 - 1.8 * dt; if (r.z < 0 && r.g) { r.z = 0; r.cae = true; r.d = Math.min(r.d, r.t + (r.k === 'gota' ? 0.5 : 0.28)); } } }
const hsr = (a: number, b: number) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };
export function itemsRestos(ctx: CanvasRenderingContext2D, aP: (x: number, y: number) => [number, number]): { prof: number; draw: () => void; ax: number; ay: number }[] {
  return restos.map((r) => ({ prof: r.x + r.y + (r.cae ? -0.4 : 0.35), ax: r.x, ay: r.y, draw: () => { const [px, py0] = aP(r.x, r.y), py = py0 - r.z, u = r.t / r.d, [o, m, l, w] = CR[r.el] ?? CR.luz, a0 = ctx.globalAlpha, f = (x: number, y: number, c: string, a: number, W = 1, H = 1) => { ctx.globalAlpha = a0 * a; ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), W, H); }, fin = Math.min(1, (1 - u) * 2.6);
    if (r.k === 'astilla') { const an = r.an + (r.cae ? 0 : r.t * 5 * (r.sem & 1 ? 1 : -1)), ca = Math.cos(an), sa = Math.sin(an) * 0.8, L = r.s; for (let i = -L; i <= L; i++) { const g = Math.abs(i) < L * 0.45; f(px + ca * i, py + sa * i + 1, o, fin * 0.7); f(px + ca * i, py + sa * i, g ? l : m, fin); } f(px, py, w, fin * (Math.sin(r.t * 40 + r.sem) > 0 ? 1 : 0.35)); }
    else if (r.k === 'gota') { if (r.cae) { f(px - 2, py, o, fin * 0.8, 5, 1); f(px - 1, py - 1, m, fin, 3, 1); f(px - 1, py - 1, l, fin); } else { const n = r.vz > 60 || r.vz < -60 ? 3 : 2; f(px - 1, py - 1, o, fin * 0.8, r.s + 2, n + 1); f(px, py, m, fin, r.s, n); f(px, py, w, fin); } }
    else if (r.k === 'destello') { const L = Math.round(r.s * Math.sin(Math.min(1, u * 1.15) * Math.PI)); if (L > 0) { for (let i = 1; i <= L; i++) { const c = i < L * 0.5 ? l : m; f(px + i, py, c, 0.95); f(px - i, py, c, 0.95); f(px, py + i, c, 0.95); f(px, py - i, c, 0.95); } f(px, py, w, 1); } }
    else if (r.pts) { // el hilo de rayo: por donde pasó la punta, quebrado de nuevo 26 veces por segundo, con sus ramitas
      const s = r.sem + Math.floor(r.t * 26) * 31, P = r.pts, dib = (c: string, a: number, W: number) => { ctx.globalAlpha = a0 * a; ctx.fillStyle = c; let ax = 0, ay = 0; P.forEach(([x, y, z], i) => { const [qx, qy] = aP(x, y), j = i === 0 || i === P.length - 1 ? 1 : 3.4, X = qx + (hsr(s, i) - 0.5) * 2 * j, Y = qy - z + (hsr(s, i + 50) - 0.5) * 2 * j; if (i) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(X - ax), Math.abs(Y - ay)))); for (let k = 0; k <= n; k++) ctx.fillRect(Math.round(ax + (X - ax) * k / n) - (W >> 1), Math.round(ay + (Y - ay) * k / n) - (W >> 1), W, W); if (W < 3 && hsr(s, i + 90) > 0.62) { const an = hsr(s, i + 120) * 6.28, L = 4 + hsr(s, i + 150) * 9; for (let k = 1; k < L; k++) ctx.fillRect(Math.round(X + Math.cos(an) * k + (hsr(s, i * 20 + k) - 0.5) * 2), Math.round(Y + Math.sin(an) * k * 0.8), 1, 1); } } ax = X; ay = Y; }); };
      dib(m, 0.3 * fin, 5); dib(m, 0.9 * fin, 3); dib(u < 0.6 ? w : l, fin, 1); }
    ctx.globalAlpha = a0; } }));
}
/**
 * El arco que deja la hoja al golpear: por donde pasó la punta queda lo del elemento. El fuego y la sombra, lenguas prendidas en el aire; el frío,
 * astillas que giran, caen y se quiebran; el rayo, el hilo de la descarga; el veneno y la sangre, gotas que salen del filo y manchan; la luz, destellos.
 * `x0..y1` y `antes` en puntos del mundo (sin la cámara); (wx, wy) las casillas de quien pega y `pie` la fila de sus pies en esos puntos.
 */
export function arcoVivo(e: object, el: string, ahora: Seg, antes: Seg, wx: number, wy: number, pieX: number, pieY: number, pega: boolean, dt: number, vara = false) {
  if (!pega || G.__sinArcoVivo || !hojaFluida() || !FX[el]) return; let s = ests.get(e); if (!s) { s = { t: Math.random() * 9, ult: 0, vx: 0, vy: 0, golpe: 0, rastro: 0 }; ests.set(e, s); }
  const mx = ahora[2] - antes[2], my = ahora[3] - antes[3], m = Math.hypot(mx, my), d = Math.max(0.008, dt); if (m < 3 || m > 170 || m / d < 330) { s.rastro = 0; s.hilo = null; return; } // (solo lo rápido: el levantar del arma no deja nada)
  const arde = el === 'fuego' || el === 'sombra', tac = E.tactil ? 1.6 : 1, sueltas = arde && hayCinta() && !G.__llamasEnFila, regados = el === 'luz' && !G.__llamasEnFila; let paso = (sueltas ? s.paso ?? 40 : regados ? s.paso ?? 14 : arde ? (hayCinta() ? (vara ? 64 : 26) : 7.5) : el === 'luz' ? 9 : 6) * tac; s.rastro += m;
  const en = (b: number, u: number): [number, number, number] => { const hx = antes[0] + (ahora[0] - antes[0]) * b, hy = antes[1] + (ahora[1] - antes[1]) * b, X = hx + (antes[2] + mx * b - hx) * u, Y = hy + (antes[3] + my * b - hy) * u, ox = (X - pieX) / 32; return [wx + ox, wy - ox, Math.max(0, pieY - Y)]; }, tx = mx / m, ty = my / m;
  if (el === 'rayo') { const h = (s.hilo && (s.hilo as Resto).t < 0.1 && restos.includes(s.hilo as Resto) ? s.hilo : null) as Resto | null, [x, y, z] = en(1, 0.96); if (h?.pts && h.pts.length < 16) { h.pts.push([x, y, z]); h.t = 0; } else { const [x0, y0, z0] = en(0, 0.96); soltar({ k: 'hilo', el, x: wx, y: wy, z: 0, d: 0.24, pts: [[x0, y0, z0], [x, y, z]] }); s.hilo = restos[restos.length - 1]; } }
  const lamina = barreCinta(e, el, ahora, antes, wx, wy, pieX, pieY, d); // (el arco entero encendido, render/cinta_fuego.ts; lo que sigue son las llamas, las astillas y las gotas que se sueltan de él)
  for (let q = 0; s.rastro >= paso && q < 10; q++) { s.rastro -= paso; const b = Math.max(0, 1 - s.rastro / m), u = q % 3 === 2 ? az(0.45, 0.75) : az(0.86, 1.02), [x, y, z] = en(b, u);
    // (26 dic 2026: las llamas que el golpe arranca. Eran la misma llamita parada cada 26 puntos, en fila, como velas de cumpleaños: ahora pocas, a distancia despareja, chicas, cada una a
    // lo suyo y llevadas por donde iba la hoja; lo demás lo pinta la cinta. `__llamasEnFila` lo de antes)
    if (sueltas) { s.paso = az(vara ? 70 : 46, vara ? 150 : 120); paso = s.paso * tac; const k = az(0.12, 0.5), hd = az(-0.5, 0.5); ponerFx(Math.random() < 0.72 ? 'hoguera_p1' : 'hoguera_p2', FX[el], x, y, { z: Math.max(0, z - 3), d: az(0.14, 0.32), vel: az(1.1, 2), luz: q ? 0 : 0.3, alfa: az(0.5, 0.92), vx: tx * k * 3 + hd, vy: -tx * k * 3 + hd, vz: az(10, 46) - ty * 40 * k, prof: 0.35 }); continue; }
    if (arde) { ponerFx(['hoguera_p1', 'hoguera_p2', 'hoguera_c1'][Math.floor(Math.random() * 2.35)], FX[el], x, y, { z: Math.max(0, z - 4), d: az(0.26, 0.5) + (lamina ? 0.12 : 0), luz: q ? 0 : 0.35, alfa: 0.95, vz: 14, prof: 0.35 }); continue; }
    // (sale disparado por donde iba la punta: la velocidad de pantalla pasada a casillas y a altura)
    const v = az(0.5, 1.5), vh = (tx * 1.6 + az(-0.5, 0.5)) * v, vz = -ty * 60 * v + az(-10, 40);
    // (26 dic 2026: también hacia el fondo y hacia acá. Iban todas de lado y al caer dibujaban una raya derecha de punta a punta. `__gotasEnRaya` lo de antes)
    const ph = G.__gotasEnRaya ? 0 : az(-1, 1) * (0.8 + Math.abs(vh) * 0.9), vx = vh + ph, vy = ph - vh;
    if (el === 'frio') soltar({ k: 'astilla', el, x, y, z, vx, vy, vz, g: 260, d: az(0.5, 0.95), s: Math.random() < 0.35 ? 4 : Math.random() < 0.5 ? 3 : 2, an: Math.atan2(ty, tx) + az(-0.5, 0.5) });
    else if (regados) { s.paso = az(7, 34); paso = s.paso * tac; const jx = az(-0.22, 0.22), jy = az(-0.22, 0.22); soltar({ k: 'destello', el, x: x + jx, y: y + jy, z: Math.max(0, z + az(-7, 7)), vx: vx * 0.3, vy: vy * 0.3, vz: az(2, 30), d: az(0.16, 0.6), s: Math.random() < 0.26 ? Math.floor(az(3, 6)) : 1 }); } // (regados por el aire: uno cada nueve puntos hacían una guirnalda de crucecitas)
    else if (el === 'luz') { soltar({ k: 'destello', el, x, y, z, vx: vx * 0.15, vy: vy * 0.15, vz: az(4, 18), d: az(0.22, 0.6), s: Math.floor(az(2, 6)) }); }
    else if (el === 'rayo') { if (q % 2) soltar({ k: 'destello', el, x, y, z, vx: vx * 0.6, vy: vy * 0.6, vz, g: 200, d: az(0.14, 0.34), s: Math.floor(az(1, 4)) }); }
    else soltar({ k: 'gota', el, x, y, z, vx: vx * 1.1, vy: vy * 1.1, vz, g: 420, d: 1.6, s: Math.random() < 0.4 ? 2 : 1 }); }
}
