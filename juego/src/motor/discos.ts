/**
 * Los discos de tierra de las piezas, fundidos con el piso (23 dic 2026). Casi toda pieza de afuera trae horneado debajo un disco de tierra o
 * pasto de borde limpio que sobre el piso nuevo se leía como un plato puesto encima. `juego/hornear/discos.py` busca con el alto horneado qué
 * puntos son esa tierra y deja una máscara por atlas con lo que hay que borrar del borde (a puntos, comido por ruido) y otra con la sombra
 * que sigue por debajo. Acá se aplican una sola vez, al bajar el atlas. Si algo no llega, el atlas queda como siempre. `__discosEnteros` lo apaga.
 */
const RAIZ = 'mov/extra/discos/';
let lista: Record<string, number> | null = null, pedida: Promise<void> | null = null;
const pedirLista = () => (pedida ??= fetch(RAIZ + 'discos.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({})).then((d) => { lista = d; }));
/** Las capas de un atlas (lo que se borra y lo que sigue por debajo), para el obrero que recorta (motor/cuerpos_grandes.ts). Nada si no tiene. */
export async function capasDisco(nombre: string): Promise<string[] | undefined> { if ((window as any).__discosEnteros) return undefined; if (!lista) await pedirLista(); const n = lista?.[nombre]; return n ? [RAIZ + nombre + '.webp', ...(n === 2 ? [RAIZ + nombre + '_s.webp'] : [])] : undefined; }
type Img = HTMLImageElement | ImageBitmap | HTMLCanvasElement;
async function capa(url: string): Promise<ImageBitmap | null> { try { const r = await fetch(url); if (!r.ok) return null; return await createImageBitmap(await r.blob()); } catch { return null; } }
export async function fundirDiscos(nombre: string, im: Img): Promise<Img> {
  if ((window as any).__discosEnteros || typeof createImageBitmap !== 'function') return im;
  if (!lista) await pedirLista();
  const n = lista?.[nombre]; if (!n) return im;
  // (de a una y soltando: en el teléfono la memoria es justa)
  const m = await capa(RAIZ + nombre + '.webp'); if (!m) return im;
  try {
    const propio = im instanceof HTMLCanvasElement, c = propio ? im : document.createElement('canvas');
    if (!propio) { c.width = im.width; c.height = im.height; }
    const g = c.getContext('2d'); if (!g) { m.close(); return im; }
    if (!propio) { g.drawImage(im as ImageBitmap, 0, 0); (im as ImageBitmap).close?.(); }
    g.globalCompositeOperation = 'destination-out'; g.drawImage(m, 0, 0); m.close();
    if (n === 2) { const s = await capa(RAIZ + nombre + '_s.webp'); if (s) { g.globalCompositeOperation = 'destination-over'; g.drawImage(s, 0, 0); s.close(); } }
    g.globalCompositeOperation = 'source-over';
    if (propio) return c;
    const b = await createImageBitmap(c); c.width = c.height = 0; return b;
  } catch { return im; }
}
