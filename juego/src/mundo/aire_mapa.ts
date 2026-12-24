// Cada cosa de usar, con su sitio y su aire (23 dic 2026, Rick: "revisa ubicación de portales, del atril que transporta a niveles, cofres y resto de cosas en los
// mapas para que no queden todos tan encima y que se vea un mapa de calidad bien pensado"). La piedra de viaje se buscaba desde el portal hacia afuera y se quedaba con el
// primer hueco: siempre a cuatro pasos del arco, a veces dos, con un santuario y un cofre en la misma pantalla. Al final de la generación, ya con las salidas en su
// sitio, lo que quedó encima de otra cosa se muda a donde se llega caminando y se lee solo: la piedra junto al camino y lejos de los campamentos (es donde se llega
// viajando), el cofre contra algo, los santuarios y los pozos en lo abierto. Sin azar; no toca pisos, entradas, salidas, el tesoro del jefe, las escenas ni lo escondido.
// `__sinAireMapa` lo apaga. Medida: t4604_separacion.mjs.
import type { ObjZ, Zona } from './zona';

type K = 'salida' | 'viaje' | 'santuario' | 'pozo' | 'cofre' | 'hito' | 'libro';
/** Cuántas casillas tienen que quedar entre una y otra (afuera; bajo tierra, el 80 %). */
const LEJOS: Record<string, number> = {
  'salida|viaje': 15, 'hito|viaje': 15, 'cofre|viaje': 11, 'santuario|viaje': 14, 'pozo|viaje': 12, 'libro|viaje': 9, 'salida|santuario': 14, 'santuario|santuario': 20, 'hito|santuario': 14, 'pozo|santuario': 11, 'cofre|santuario': 9, 'libro|santuario': 8,
  'cofre|salida': 11, 'cofre|hito': 11, 'cofre|cofre': 11, 'cofre|pozo': 9, 'cofre|libro': 7, 'pozo|salida': 12, 'hito|pozo': 13, 'pozo|pozo': 16, 'libro|salida': 8,
};
const lejos = (a: K, b: K) => LEJOS[[a, b].sort().join('|')] ?? 0;
const queEs = (o: ObjZ): K | null => (/piedra_viaje/.test(o.id) ? 'viaje' : o.tag === 'santuario' ? 'santuario' : o.tag === 'pozo' ? 'pozo' : o.tag === 'cofre' ? 'cofre' : o.tag === 'libro' ? 'libro' : o.id === 'acto_hito' ? 'hito' : null);
const ORDEN: K[] = ['viaje', 'santuario', 'pozo', 'cofre', 'libro'];

export function darAire(z: Zona, plano: (id: string) => boolean, camino: (id: string) => boolean) {
  if ((globalThis as any).__sinAireMapa || z.tipo === 'pueblo') return; const { W, H } = z, N = W * H, bajo = z.tipo === 'mazmorra' ? 0.8 : 1;
  const x0 = (o: ObjZ, cx = o.cx) => Math.round(cx - (o.hw - 1) / 2), y0 = (o: ObjZ, cy = o.cy) => Math.round(cy - (o.hh - 1) / 2), ocup = new Uint8Array(N);
  const cubre = (o: ObjZ, d: number, cx = o.cx, cy = o.cy) => { for (let y = y0(o, cy); y < y0(o, cy) + o.hh; y++) for (let x = x0(o, cx); x < x0(o, cx) + o.hw; x++) if (x >= 0 && y >= 0 && x < W && y < H) ocup[y * W + x] += d; };
  for (const o of z.objetos) if (!plano(o.id)) cubre(o, 1);
  // hasta dónde se llega caminando desde las entradas
  const A = new Uint8Array(N), pila: number[] = []; for (const e of Object.values(z.entradas)) { const i = Math.floor(e[1]) * W + Math.floor(e[0]); if (!A[i] && z.bloq[i] !== 1 && z.bloq[i] !== 2) { A[i] = 1; pila.push(i); } }
  while (pila.length) { const i = pila.pop()!, x = i % W, y = (i - x) / W; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (!A[j] && z.bloq[j] !== 1 && z.bloq[j] !== 2) { A[j] = 1; pila.push(j); } } }
  const puntos: { k: K; x: number; y: number; o: ObjZ | null }[] = []; for (const s of z.salidas) puntos.push({ k: 'salida', x: s.cx, y: s.cy, o: s.obj ?? null }); const deSalida = new Set<ObjZ>(z.salidas.flatMap((s) => [...(s.obj ? [s.obj] : []), ...(s.piezas ?? [])]));
  for (const o of z.objetos) { const k = queEs(o); if (k && !deSalida.has(o)) puntos.push({ k, x: o.cx, y: o.cy, o }); }
  const falta = (p: { k: K; o: ObjZ | null }, x: number, y: number) => { let f = 0; for (const q of puntos) { if (q.o === p.o && q.o) continue; const n = lejos(p.k, q.k) * bajo; if (!n) continue; const d = Math.hypot(q.x - x, q.y - y); if (d < n) f += (n - d) * (q.k === 'salida' || q.k === 'viaje' ? 1.3 : 1); } if (p.k === 'viaje') for (const s of z.spawns) { const d = Math.hypot(s.cx - x, s.cy - y), n = s.tipo === 'jefe' ? 24 : 15 * bajo; if (d < n) f += (n - d) * 0.5; } return f; };
  const esCamino = (x: number, y: number) => { const t = z.pisos[Math.floor(y / 5) * z.tw + Math.floor(x / 5)]; return !!t && camino(t.id); };
  for (const k of ORDEN) for (const p of puntos.filter((q) => q.k === k)) {
    const o = p.o!; if (k !== 'viaje' && o.capa !== 'interactivo' && o.capa !== 'riego') continue; const f0 = falta(p, o.cx, o.cy); if (f0 < 1.5) continue;
    cubre(o, -1); const R = k === 'viaje' ? 30 : 22, an = k === 'viaje' ? 2 : 1, mio = new Set<number>(); for (let y = y0(o); y < y0(o) + o.hh; y++) for (let x = x0(o); x < x0(o) + o.hw; x++) mio.add(y * W + x); let mejor: { p: number; f: number; dx: number; dy: number } | null = null;
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { const r = Math.hypot(dx, dy); if (r < 2 || r > R) continue; const cx = o.cx + dx, cy = o.cy + dy, a = x0(o, cx), b = y0(o, cy); let ok = true;
      for (let y = b - an; y < b + o.hh + an && ok; y++) for (let x = a - an; x < a + o.hw + an; x++) { const i = y * W + x; if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1 || !z.pisos[Math.floor(y / 5) * z.tw + Math.floor(x / 5)] || (z.hueco && z.hueco[i]) || ocup[i] || (!mio.has(i) && (z.bloq[i] !== 0 || !A[i]))) { ok = false; break; } }
      if (!ok || z.spawns.some((s) => s.tipo === 'jefe' && Math.hypot(s.cx - cx, s.cy - cy) < 13)) continue; const f = falta(p, cx, cy); let v = f * 3 + r * 0.14 + (z.claros?.[Math.round(cy) * W + Math.round(cx)] ? 5 : 0);
      if (mejor && v > mejor.p + 4) continue;
      if (k === 'viaje') { let dc = 9; for (let q = 0; q <= 8 && dc === 9; q++) for (const [sx, sy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]]) if (esCamino(cx + sx * q, cy + sy * q)) { dc = q; break; } v += Math.abs(dc - 4) * 0.35; } // (al borde del camino: se ve al pasar y no lo tapa)
      else if (k === 'cofre') { let t = 0; for (let q = -2; q <= 2; q++) for (const [x, y] of [[cx + q, b - 2], [a - 2, cy + q]]) { const i = Math.round(y) * W + Math.round(x); if (i < 0 || i >= N || z.bloq[i]) t++; } v -= Math.min(4, t) * 0.5; } // (contra algo: un cofre en medio de la nada parece tirado)
      if (!mejor || v < mejor.p) mejor = { p: v, f, dx, dy }; }
    if (mejor && mejor.f < f0 - 1.5) { for (const i of mio) if (!ocup[i] && !(z.hueco && z.hueco[i]) && (z.bloq[i] === 1 || z.bloq[i] === 3)) z.bloq[i] = 0;
      if (k === 'viaje') for (const m of z.marcas) if (m.tipo === 'viaje' && Math.abs(m.cx - o.cx) < 2 && Math.abs(m.cy - o.cy) < 2) { m.cx += mejor.dx; m.cy += mejor.dy; }
      o.cx += mejor.dx; o.cy += mejor.dy; p.x = o.cx; p.y = o.cy; for (let y = y0(o); y < y0(o) + o.hh; y++) for (let x = x0(o); x < x0(o) + o.hw; x++) z.bloq[y * W + x] = o.bloquea ? 1 : 3; }
    cubre(o, 1);
  }
}
