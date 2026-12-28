// El Bosque de los Ahorcados por dentro: los árboles con su carga, las cintas, el roble, y lo que ahí se mueve. El plano (mapas/bosque.ts) dice dónde va cada cosa en `extra.bosque`; acá se arma y se hace andar. Se suma a `HACE` de guion3d.ts.

/** Un árbol puesto a mano: qué es, hacia dónde echa el brazo y qué lleva colgado en cada punto, de adentro hacia afuera. */
export interface ArbolP { que: 'horca' | 'pino' | 'abedul' | 'flaco' | 'roble' | 'tocon' | 'roto' | 'raigon'; x: number; y: number; lado?: 1 | -1; giro?: number; talla?: number; /** 'cuerpo' (no hace nada), 'soga', 'cortada', nada, o el nombre del grupo que se descuelga de ahí */ cuelga?: string[] }
/** Una hilera de cintas de un punto a otro (x, z, alto sobre el piso). */
export interface CintaP { a: [number, number, number]; b: [number, number, number]; color?: 'blanca' | 'roja'; n?: number }
export interface TallaP { que: 'roble' | 'cabana' | 'carbonera' | 'cabria' | 'boca' | 'cascada' | 'altar'; x: number; y: number; mira?: [number, number]; v?: string }
export interface ObraBosque { arboles: ArbolP[]; cintas: CintaP[]; tallas: TallaP[]; /** zapatos en fila: de a hasta b */ zapatos: { a: [number, number]; b: [number, number]; n: number }[]; /** donde el monte se aclara */ ralo: { x: number; y: number; r: number }[]; /** qué monte crece en cada parte: talado, de abedules o de pinos */ zonas: { que: 'tala' | 'abedul' | 'pinar'; x: number; y: number; r: number }[] }
