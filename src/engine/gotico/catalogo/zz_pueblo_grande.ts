// Las piezas del pueblo grande (7 dic 2026, Rick: "si quedaron altos entonces haz el campamento más grande para desplazarme más
// fácil y que se guarden todas las proporciones"). Cada pieza del campamento que quedaba chica al lado de la gente tiene su gemela
// `<id>_g`: el MISMO armado agrandado entero (ancho, fondo y alto con la misma escala, la silueta de siempre) y la huella agrandada
// igual. La puerta de cada una queda en unos 100 a 107 puntos (el héroe más alto del B mide 90, el de siempre 82). El pueblo las
// pone en un trazado más grande (juego/src/mundo/pueblo_grande.ts). Tema propio: ningún riego las toma.
// Importa explícito los archivos de donde salen: así se registran antes, en cualquier orden en que se lea la carpeta.
import { REGISTRO, registrar, type ObjetoDef, type Tema } from '../objeto';
import { escalarPueblo } from './escala_pueblo';
import './campamento';
import './desierto';
import './desierto2';
import './paramo';
import './fortaleza2';

/** Cuánto crece cada pieza del pueblo grande (sobre la escala que ya traía). Puerta de antes, en puntos sobre el piso, comentada. */
export const PUEBLO_GRANDE: Record<string, number> = {
  camp_carpa: 2.1, // 51
  camp_carpa_grande: 2.5, // 40
  camp_pabellon: 1.9, // 56
  des_casa: 1.6, // 66
  des_puesto: 1.6, // toldo 57 adelante
  des_toldo: 1.4,
  des_puerta_palacio: 1.3, // el arco, unos 95
  des2_tienda: 2, // la boca, 39 (la tienda beduina es baja: la cumbrera queda en unos 106)
  par_tienda_bandidos: 1.5,
  // lo que se usa y se mira junto a la gente: un 15 a 30 % más (el héroe del B mide 77 a 90, estas piezas se hicieron para 75)
  camp_carreta: 1.2, camp_carro_mano: 1.2, des2_caravana: 1.2, camp_armero: 1.2, camp_soporte_armadura: 1.2, camp_muneco: 1.2,
  camp_fuente: 1.2, camp_yunque: 1.2, camp_cajas: 1.15, camp_sacos: 1.15, camp_heno: 1.15, camp_lena: 1.15, des_cajas: 1.15,
  for2_mesa_guerra: 1.3, for2_catapulta: 1.2, for2_ballesta: 1.2, for2_armeria: 1.2, for2_aljibe: 1.2, for2_pertrechos: 1.15,
  for2_barricada: 1.2,
};

const H = (h: [number, number], s: number): [number, number] => [Math.max(1, Math.round(h[0] * s)), Math.max(1, Math.round(h[1] * s))];
for (const [id, s] of Object.entries(PUEBLO_GRANDE)) {
  const base = REGISTRO.find((d) => d.id === id); if (!base || REGISTRO.some((d) => d.id === id + '_g')) continue;
  const armar = base.armar;
  const g: ObjetoDef = {
    ...base, id: id + '_g', tema: 'pueblo_b' as Tema,
    huella: base.huella ? H(base.huella, s) : undefined,
    huellaPor: base.huellaPor ? Object.fromEntries(Object.entries(base.huellaPor).map(([k, h]) => [k, H(h, s)])) : undefined,
    armar: (v, f, a) => { const r = armar(v, f, a); return Array.isArray(r) ? escalarPueblo(r, s) : { ...r, piezas: escalarPueblo(r.piezas, s) }; },
  };
  registrar(g);
}
