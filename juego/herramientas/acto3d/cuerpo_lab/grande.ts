// de cerca y grande: lo que se pide por línea: id dir vel momento rumbo(cámara) alza
import { corre, toma, DIRS } from './corre'; import { guarda, Lamina } from './lab';
const H: Lamina[] = [], [, , sal, cols, w, h, esc, ...P] = process.argv; for (const q of P) { const [id, dir, v, t0, cam, alza, base] = q.split(':'), g = Math.PI / 4, [x, z] = dir === 'q' ? [0, 0] : DIRS(g + (+dir * Math.PI) / 180, +v); corre(id, +t0 + 0.1, () => ({ vx: x, vz: z }), (t, e) => [[e.x + Math.sin(g) * 6, e.y + Math.cos(g) * 6]], ({ t, a }) => { if (Math.abs(t - +t0) < 1 / 120) H.push(toma(a, +w, +h, +esc, cam === 'j' ? undefined : Lamina.vista(45 + +cam, +(alza || 30)), 1.95)); }, { giro: g, base: base || undefined }); }
guarda(sal, H, +cols);
