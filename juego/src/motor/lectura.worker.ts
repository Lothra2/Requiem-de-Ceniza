// El hilo que lee dibujos (25 dic 2026, motor/lectura.ts). Recibe una imagen (se le pasa entera, sin copiarla) y devuelve lo que el juego pregunta:
//  - `mascara`: qué puntos son cuerpo (un bit por punto) y la luz a la mitad de resolución (0 donde no hay cuerpo);
//  - `puntos`: los cuatro canales tal cual;
//  - `indices`: un solo canal (las hojas de fuego guardan un número de color por punto).
// Si la imagen vive en la tarjeta, el que espera a que la devuelva es este hilo y no el del juego.
let cv: OffscreenCanvas | null = null, g: OffscreenCanvasRenderingContext2D | null = null;
self.onmessage = (e: MessageEvent) => {
  const { id, b, que } = e.data as { id: number; b: ImageBitmap; que: 'mascara' | 'puntos' | 'indices' }, w = b.width, h = b.height;
  try {
    if (!cv) { cv = new OffscreenCanvas(w, h); g = cv.getContext('2d', { willReadFrequently: true })!; }
    if (cv.width < w || cv.height < h) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, h); }
    g!.globalCompositeOperation = 'copy'; g!.drawImage(b, 0, 0); b.close();
    const d = g!.getImageData(0, 0, w, h).data;
    if (que === 'puntos') { (self as any).postMessage({ id, w, h, d }, [d.buffer]); return; }
    if (que === 'indices') { const u = new Uint8Array(w * h); for (let i = 0, k = 0; i < u.length; i++, k += 4) u[i] = d[k]!; (self as any).postMessage({ id, w, h, d: u }, [u.buffer]); return; }
    const a = new Uint8Array((w * h + 7) >> 3), lw = (w + 1) >> 1, lh = (h + 1) >> 1, l = new Uint8Array(lw * lh);
    for (let y = 0; y < lh; y++) for (let x = 0; x < lw; x++) {
      let s = 0, n = 0;
      for (let dy = 0; dy < 2; dy++) { const yy = y * 2 + dy; if (yy >= h) break;
        for (let dx = 0; dx < 2; dx++) { const xx = x * 2 + dx; if (xx >= w) break; const i = yy * w + xx, j = i * 4; if (d[j + 3]! > 90) { a[i >> 3]! |= 1 << (i & 7); s += 0.2126 * d[j]! + 0.7152 * d[j + 1]! + 0.0722 * d[j + 2]!; n++; } } }
      if (n) l[y * lw + x] = Math.max(1, Math.round(s / n));
    }
    (self as any).postMessage({ id, w, h, a, l, lw }, [a.buffer, l.buffer]);
  } catch { try { b.close(); } catch { /* ya estaba cerrada */ } (self as any).postMessage({ id }); }
};
