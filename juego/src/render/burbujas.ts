// Las burbujas del veneno, del ácido y de lo que hierve, redondas de pixel (23 dic 2026): eran cuadraditos macizos y se leían como un error.
// `r`: 0 la que revienta (cuatro gotas), 1 (3 puntos), 2 (5), 3 (7), 4 (9): canto del color, el vidrio oscuro adentro y el brillo arriba a la izquierda.
const FILAS: number[][] = [[], [0, 1, 0], [1, 2, 2, 2, 1], [1, 2, 3, 3, 3, 2, 1], [2, 3, 4, 4, 4, 4, 4, 3, 2]];
type Pon = (x: number, y: number, w: number, h: number, c: string, a: number) => void;
function burbuja(pon: Pon, x: number, y: number, r: number, c: string, l: string, o: string, a: number) {
  if (r <= 0) { pon(x - 2, y - 1, 1, 1, l, a * 0.8); pon(x + 2, y - 2, 1, 1, l, a * 0.8); pon(x, y - 3, 1, 1, c, a * 0.7); pon(x + 1, y + 1, 1, 1, c, a * 0.6); return; }
  const F = FILAS[Math.min(4, r)], m = (F.length - 1) / 2; F.forEach((w, i) => { const yy = y + i - m; if (i === 0 || i === F.length - 1) { pon(x - w, yy, w * 2 + 1, 1, c, a); return; } pon(x - w, yy, 1, 1, c, a); pon(x + w, yy, 1, 1, c, a); if (w > 0) pon(x - w + 1, yy, w * 2 - 1, 1, o, a * 0.38); });
  pon(x - Math.max(0, r - 1), y - Math.max(0, r - 1), r > 2 ? 2 : 1, 1, l, a); if (r > 2) pon(x + 1, y + 1, 1, 1, l, a * 0.5);
}
export function burbujaPx(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, c: string, l: string, o: string, a = 1) { const a0 = ctx.globalAlpha; burbuja((X, Y, w, h, k, al) => { ctx.globalAlpha = a0 * al; ctx.fillStyle = k; ctx.fillRect(X, Y, w, h); }, Math.round(x), Math.round(y), r, c, l, o, a); ctx.globalAlpha = a0; }
/** Lo mismo sobre un lote de rectángulos (`L.r`). */
export function burbujaL(L: { r: Pon }, x: number, y: number, r: number, c: string, l: string, o: string, a = 1) { burbuja((X, Y, w, h, k, al) => L.r(X, Y, w, h, k, al), Math.round(x), Math.round(y), r, c, l, o, a); }
