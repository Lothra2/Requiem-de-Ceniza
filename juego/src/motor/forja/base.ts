/** De dónde cuelgan los archivos (contra la página, no contra la dirección: la raíz abre lo de prueba/ con <base>). */
export const BASE: string = (import.meta as any).env?.BASE_URL && (import.meta as any).env.BASE_URL !== './' ? (import.meta as any).env.BASE_URL : (typeof document !== 'undefined' ? new URL('.', document.baseURI).href : './');
