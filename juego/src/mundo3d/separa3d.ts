// Los grupos que esperan en el campo no se enciman: en 2D dos zombis a media celda se leían como un montón, en 3D se atraviesan. Al llegar a la zona se apartan un paso unos de otros, sin salir de donde se puede caminar (no se guarda nada).
import type { Juego } from '../juego/mundo';
import { pasable } from '../mundo/zona';

export function separaGrupos(j: Juego, aire = 1.45): void {
  const L = j.monstruos.filter((m) => !m.muerto && !m.dueno), z = j.zona; for (let v = 0; v < 14; v++) { let mov = false; for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) { const p = L[a], q = L[b]; let dx = q.x - p.x, dy = q.y - p.y; if (Math.abs(dx) > aire || Math.abs(dy) > aire) continue; let d = Math.hypot(dx, dy); if (d >= aire) continue; if (d < 0.05) { const g = (a * 2.4 + b) % 6.283; dx = Math.cos(g); dy = Math.sin(g); d = 1; } const e = (aire - Math.min(d, aire)) * 0.5 + 0.02, ux = (dx / d) * e, uy = (dy / d) * e; for (const [m, s] of [[p, -1], [q, 1]] as const) { const x = m.x + ux * s, y = m.y + uy * s; if (pasable(z, x, y) && pasable(z, x + 0.35, y) && pasable(z, x - 0.35, y) && pasable(z, x, y + 0.35) && pasable(z, x, y - 0.35)) { const ex = x - m.x, ey = y - m.y, o = m as any; m.x = x; m.y = y; if (typeof o.ox === 'number') { o.ox += ex; o.oy += ey; } mov = true; } } } if (!mov) break; }
}
