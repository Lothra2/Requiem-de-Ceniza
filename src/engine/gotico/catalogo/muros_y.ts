import { REGISTRO, type V3 } from '../objeto';
import { girarPiezas } from '../render';

/**
 * Los muros con cara (tallas, nichos, runas, hornos) a lo largo de y (`<variante>_y`), con la cara hacia la sala. (25 dic 2026) `conVarianteY` gira la pieza +90°: a un muro, que lleva
 * la cara en +y, le queda en -x, de espaldas a la cámara, y la mitad de las paredes de las mazmorras de los siete actos salían lisas. Acá se gira -90°: la cara queda en +x.
 */
export function muroY(...ids: string[]) {
  for (const id of ids) {
    const d = REGISTRO.find((x) => x.id === id); if (!d || d.variantes.some((v) => v.endsWith('_y'))) continue; const base = d.armar;
    d.variantes = [...d.variantes, ...d.variantes.map((v) => v + '_y')];
    d.armar = (v, f, a) => { if (!v.endsWith('_y')) return base(v, f, a); const r = base(v.slice(0, -2), f, a); if (Array.isArray(r)) return girarPiezas(r, -90); return { ...r, piezas: girarPiezas(r.piezas, -90), resplandor: r.resplandor ? { ...r.resplandor, c: [r.resplandor.c[1], -r.resplandor.c[0], r.resplandor.c[2]] as V3 } : undefined }; };
  }
}
