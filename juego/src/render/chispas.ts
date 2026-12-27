// Las chispas sueltas del mundo (27 dic 2026): cada una era un cuadrito plano de un color, y en las peleas de jefe se veían como confeti. Ahora es un punto al blanco con la cola por donde viene (lo que
// corre en la pantalla) y un resplandor corto. Cada forma (color, rumbo, largo y grueso) se pinta una vez en una hoja común y después es un solo dibujo por chispa. `__chispasCuadradas` vuelve al cuadrito.
const L = 24, W = 1008, H = 504, POR = W / L, MAX = POR * (H / L); let cv: HTMLCanvasElement | null = null, c: CanvasRenderingContext2D, n = 0; const donde = new Map<string, number>();
function forma(col: string, q: number, largo: number, g: number): number {
  const k = col + q + '|' + largo + g; let i = donde.get(k); if (i !== undefined) return i; if (!cv) { cv = document.createElement('canvas'); cv.width = W; cv.height = H; c = cv.getContext('2d')!; } if (n >= MAX) { n = 0; donde.clear(); c.clearRect(0, 0, W, H); }
  i = n++; donde.set(k, i); const X = (i % POR) * L + L / 2, Y = Math.floor(i / POR) * L + L / 2, an = (q / 16) * Math.PI * 2, ux = Math.cos(an), uy = Math.sin(an); c.fillStyle = col;
  c.globalAlpha = 0.09; c.fillRect(X - 2, Y - 1, 4 + g, 2 + g); c.fillRect(X - 1, Y - 2, 2 + g, 4 + g); for (let s = 1; s < largo; s++) { const x = Math.round(X - ux * s), y = Math.round(Y - uy * s); c.globalAlpha = 0.80 * Math.pow(1 - s / largo, 1.3); c.fillRect(x, y, 1, 1); if (g > 1 && s < largo * 0.5) c.fillRect(x + (Math.abs(ux) > 0.7 ? 0 : 1), y + (Math.abs(ux) > 0.7 ? 1 : 0), 1, 1); }
  c.globalAlpha = 1; c.fillRect(X, Y, g, g); c.globalAlpha = 0.72; c.fillStyle = '#fff8e8'; c.fillRect(X, Y, 1, 1); c.globalAlpha = 1; return i;
}
/** Una chispa en (x, y) de la pantalla del mundo, corriendo a (vx, vy) puntos por segundo; `a` lo que le queda de vida. */
export function chispa(o: CanvasRenderingContext2D, x: number, y: number, vx: number, vy: number, tam: number, col: string, a: number) {
  const v = Math.hypot(vx, vy), largo = v < 14 ? 1 : v < 55 ? 3 : v < 120 ? 5 : tam > 2.6 ? 9 : 7, q = largo === 1 ? 0 : (Math.round((Math.atan2(vy, vx) / Math.PI) * 8) + 16) % 16, i = forma(col, q, largo, tam > 2.6 ? 2 : 1); o.globalAlpha = Math.max(0, Math.min(1, a * 1.35)); o.drawImage(cv!, (i % POR) * L, Math.floor(i / POR) * L, L, L, Math.round(x) - L / 2, Math.round(y) - L / 2, L, L);
}
