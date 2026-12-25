// La letra de leer (23 dic 2026): el juego escribía los párrafos con la Georgia o la Times de cada aparato y se veía a página web. Ahora va Alegreya (Huerta
// Tipográfica, licencia OFL, mov/extra/letra): una letra de libro con trazo de pluma, hecha para leer chico. Baja sola al arrancar (73 KB); mientras no está, o con
// `__fuenteVieja`, sigue la del aparato. `size-adjust` la lleva al ojo de la Georgia para que nada cambie de lugar.
// (25 dic 2026) La de los títulos (Cinzel, OFL) venía de Google y el juego no arrancaba hasta que ese otro sitio contestara: ahora es nuestra y baja igual que esta.
const RAIZ = './mov/extra/letra/';
const LETRAS: [string, string, string, string, string?][] = [
  ['Alegreya', 'alegreya-latin-500-normal', '400', 'normal', '107%'], ['Alegreya', 'alegreya-latin-700-normal', '700', 'normal', '107%'], ['Alegreya', 'alegreya-latin-500-italic', '400', 'italic', '107%'],
  ['Cinzel', 'cinzel-latin-500-normal', '500', 'normal'], ['Cinzel', 'cinzel-latin-700-normal', '700', 'normal'],
];
export function pedirLetra() {
  if (typeof FontFace === 'undefined' || !(document as any).fonts) return;
  // (se piden los bytes con `fetch`, que insiste si el sitio contesta «ocupado» recién publicada una versión; pedida por su dirección, la letra se rendía a la primera y el juego quedaba toda la
  // sesión con la del aparato)
  for (const [familia, arch, peso, estilo, ojo] of LETRAS) {
    if (familia === 'Alegreya' && (window as any).__fuenteVieja) continue;
    void fetch(`${RAIZ}${arch}.woff2`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error('letra ' + r.status)))).then((bytes) => {
      const f = new FontFace(familia, bytes, { weight: peso, style: estilo, display: 'swap', ...(ojo ? { sizeAdjust: ojo } : {}) } as FontFaceDescriptors); (document as any).fonts.add(f); return f.load();
    }).catch(() => { /* sigue la del aparato */ });
  }
}
