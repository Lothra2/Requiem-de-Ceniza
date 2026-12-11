// Guardia de todo el juego para las imágenes que el teléfono ya soltó (11 dic 2026).
// El cuidado de memoria del táctil cierra el ImageBitmap de un atlas (`close()`) y quedan copias de cuadros que lo siguen
// apuntando: dibujarlo tira "The image source is detached" y el cuadro entero se cortaba (sin HUD, el mundo quieto).
// motor/assets.ts ya lo detecta y lo vuelve a pedir en lo suyo; esto cubre cualquier otro drawImage del juego: una imagen
// cerrada mide 0 de ancho y simplemente no se dibuja ese cuadro. `__imagenCerradaVieja` (desde el arranque) lo apaga.
const G = globalThis as any;
if (typeof CanvasRenderingContext2D !== 'undefined' && typeof ImageBitmap !== 'undefined' && !G.__imagenCerradaVieja) {
  const guardar = (proto: any) => {
    const orig = proto.drawImage;
    if (!orig || orig.__guardia) return;
    const nuevo = function (this: any, img: any, ...resto: any[]) {
      if (img instanceof ImageBitmap && img.width === 0) { G.__imagenesCerradas = (G.__imagenesCerradas ?? 0) + 1; return; }
      return orig.call(this, img, ...resto);
    };
    (nuevo as any).__guardia = true;
    proto.drawImage = nuevo;
  };
  guardar(CanvasRenderingContext2D.prototype);
  if (typeof OffscreenCanvasRenderingContext2D !== 'undefined') guardar(OffscreenCanvasRenderingContext2D.prototype);
}
export {};
