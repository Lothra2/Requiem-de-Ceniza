// Cuánto de la pantalla tapa lo tallado del HUD forjado de PC (máscara del marco), sin servidor.
// Uso: npx tsx juego/herramientas/t957_hud_area.mts   (VIEJO=1 con la bandera __hudConceptoViejo)
import { geometria, tallarMarco } from '../src/ui/forja_panel';
if (process.env.VIEJO) (globalThis as any).window = { __hudConceptoViejo: true }; else (globalThis as any).window ??= {};
for (const [w, h, nom] of [[1280, 720, '720'], [960, 540, '1080'], [1707, 540, '2560x1080']] as [number, number, string][]) {
  const g = geometria(w, h)!; const tl = tallarMarco(g);
  let n = 0; for (let i = 0; i < tl.mat.length; i++) if (tl.mat[i]) n++;
  let top = tl.h; for (let y = 0; y < tl.h && top === tl.h; y++) for (let x = 0; x < tl.w; x++) if (tl.mat[y * tl.w + x]) { top = y; break; }
  console.log(`${nom}: tallado ${(100 * n / (w * h)).toFixed(3)} % de la pantalla, alto máximo ${tl.h - top} de ${h} (${(100 * (tl.h - top) / h).toFixed(1)} %), consola ${g.t.hC}`);
}
