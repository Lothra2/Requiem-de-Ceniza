// La letra de leer (23 dic 2026): el juego escribía los párrafos con la Georgia o la Times de cada aparato y se veía a página web. Ahora va Alegreya (Huerta
// Tipográfica, licencia OFL, mov/extra/letra): una letra de libro con trazo de pluma, hecha para leer chico. Baja sola al arrancar (73 KB); mientras no está, o con
// `__fuenteVieja`, sigue la del aparato. `size-adjust` la lleva al ojo de la Georgia para que nada cambie de lugar.
const RAIZ = './mov/extra/letra/alegreya-latin-';
export function pedirLetra() {
  if ((window as any).__fuenteVieja || typeof FontFace === 'undefined' || !(document as any).fonts) return;
  for (const [arch, peso, estilo] of [['500-normal', '400', 'normal'], ['700-normal', '700', 'normal'], ['500-italic', '400', 'italic']]) try {
    const f = new FontFace('Alegreya', `url(${RAIZ}${arch}.woff2) format("woff2")`, { weight: peso, style: estilo, display: 'swap', sizeAdjust: '107%' } as FontFaceDescriptors); (document as any).fonts.add(f); f.load().catch(() => { /* sigue la del aparato */ });
  } catch { /* sigue la del aparato */ }
}
