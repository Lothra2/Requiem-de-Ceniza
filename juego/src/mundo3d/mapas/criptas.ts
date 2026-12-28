// Bajo el camposanto y bajo la abadía: la Cripta de los Olvidados, las Catacumbas y el Pozo de la Brasa.
import type { DefZona } from '../../mundo/zona';
import { Plano, PISO } from './plano';

/**
 * La Cripta de los Olvidados. Una rotonda con cuatro brazos: al norte, detrás de una reja con tres velas apagadas, espera la Hermana Ívola. Cada vela está al fondo de un brazo y cada brazo se pelea distinto: los
 * arqueros del otro lado de la zanja (oeste), lo que sale del agua (este) y los caballeros que se levantan cuando la enciendes (sur). Desde el brazo oeste se abre una reja que da a la entrada.
 */
export function cripta(def: DefZona, semilla: number): Plano {
  const p = new Plano(def, 'cripta', `
                  ,,,,,,,,,,,,,,,,,
                  ,,,,,,,,,,,,,,,,,
                  ,,o,,,,,,,,,,,o,,
                  ,,,,,,,,Z,,,,,,,,
                  ,,,,,,,,,,,,,,,,,
                  ,,o,,,,,,,,,,,o,,
                  ,,,,,,,,,,,,,,,,,          ....
                  ,,,,,,,,,,,,,,,,,          .C..
                  ,,o,,,,,,,,,,,o,,          ....
                  ,,,,,,,,Y,,,,,,,,          ....
                         ///                  ..
                         ///                  .Q
  ::::::::::             .R.                  ..
  ::::::V:::             ...             """"""""""
  ::::::::::             ...             """"""""""
  :a::::a::a             ...             ""o""""o""
  ::::::::::             ...             """"""""""
  ::________                             """"""""""
  ::________                             """"m"""""
  ..........                             ...."""""W
  ..........                             ...."""""W
  ..o....o.........                ../...""""""""""
  ..........b......                ../...""""o""""o
  ................                 ../...""""""""""
  ..........                             """"""""""
  ..o....o..                             """"""""""
  ..........                             """"n"""""
  ..........                             ""o""""o""
      ...                ...             """"""""""
      .G.                ...
      ...                ...
  ;;;;;;;;;;    .....................
  ;;;;;;;;;;    .....................
  ;;;;;;;;;;    ..o.....o.....o...o..
 S;;E;;;;;;;////........K.........U..
  ;;;;;;;;;;////.....................
  ;;;;;;;;;;////..o.....o.....o...o..
  ;;;;;;;;;;    .....................
  ;;;;;;;;;;    .....................
`, semilla);
  const [rx, ry] = [55, 47]; p.rect(38, 44, 10, 6, PISO, 0).rect(62, 44, 12, 6, PISO, 0); p.disco([rx, ry], 11, PISO, 0); p.en.O = [rx, ry];
  p.nivel('E', 1.6).nivel('O', 0).nivel('Z', 1.6).nivel('m', -0.8).nivel('C', -0.8);
  p.salida('a1_cementerio', 'S', 'sube', [1, 0], 6);
  p.lugar('O', 11, ['La Rotonda', 'The Rotunda'], ['Los nombres dan toda la vuelta. Todos raspados, menos uno.', 'The names run all the way around. All scraped off, save one.'], 'hito').lugar('Z', 14, ['La Capilla de Ívola', 'Ivola\'s Chapel']).lugar('K', 9, ['La Sala de los Caballeros', 'The Knights\' Hall']).lugar('b', 8, ['La Zanja', 'The Trench']).lugar('m', 8, ['El Brazo Anegado', 'The Drowned Wing']);
  p.jefe = { cx: p.en.Z[0], cy: p.en.Z[1], r: 14 };
  // los que duermen
  [[-10, -5, 'intacto'], [-2, -5, 'musgo'], [8, -5, 'profanado'], [18, -5, 'con_velas'], [-10, 4, 'marmol_negro'], [-2, 4, 'intacto'], [8, 4, 'musgo'], [18, 4, 'intacto']].forEach(([dx, dy, v]) => p.pon('cri_sarcofago_caballero', v as string, 'K', { dx: dx as number, dy: dy as number }));
  // la rotonda: el sello en el piso, los candelabros y las que rezan para siempre
  p.pon('cri_sello_suelo', 'roto', 'O'); for (const [dx, dy, v] of [[-7, -5, 'siete'], [6, -6, 'tres'], [-6, 6, 'goteado'], [7, 5, 'siete']] as const) p.pon('cri_candelabro', v, 'O', { dx, dy }); p.pon('cri_estatua_guardian', 'roto', 'O', { dx: -5, dy: -8 }); p.pon('cri_estatua_guardian', 'ojos', 'O', { dx: 6, dy: -8 });
  // la capilla: un altar de huesos, la danza y las lápidas de las que ella olvidó
  p.pon('cri_altar_huesos', 'con_velas', 'Z', { dy: -4 }); p.pon('cri_candelabro', 'siete', 'Z', { dx: -5, dy: -4 }); p.pon('cri_candelabro', 'siete', 'Z', { dx: 5, dy: -4 }); for (const [dx, dy, v] of [[-14, -2, 'rota'], [-10, 6, 'grabada'], [10, 6, 'calavera'], [14, -2, 'hundida']] as const) p.pon('cri_lapida_suelo', v, 'Z', { dx, dy });
  p.pon('cri_pila_craneos', 'con_vela', 'E', { dx: -3, dy: -6 }); p.pon('cat2_ataudes_estante', 'podridos', 'E', { dx: 4, dy: -7 }); p.pon('cri_cofres_osarios', 'caidos', 'E', { dx: 6, dy: 5 }); p.pon('cri_candelabro', 'tres', 'E', { dx: 1, dy: -4 }); p.pon('cri_brasero_huesos', 'rojo', 'b', { dx: -14, dy: -4 }); p.pon('cri_columna_calaveras', 'con_velas', 'V', { dx: 6, dy: 0 }); p.pon('cri_cuerpo_amortajado', 'momia', 'b', { dx: -10, dy: 6 }); p.pon('cri_brasero_huesos', 'azul', 'm', { dx: -4, dy: -9 }); p.pon('cri_brasero_huesos', 'azul', 'n', { dx: 7, dy: 2 }); p.pon('cri_sarcofago_abierto', 'esqueleto', 'n', { dx: -4, dy: 2 });
  p.cofre('C', 'cerrado', { id: 'cofre_noble', escondido: true }); p.cofre('V', 'cerrado', { id: 'com_cofre_herrado', dx: -4, dy: 1 });
  p.pelea('K', [['esqueleto', 5]], { r: 6, surge: 'huesos', vista: 9 }).pelea('b', [['esqueleto', 4], ['necrofago', 1]], { r: 4 }).pelea('a', [['esqueleto_arquero', 3]], { forma: 'puntos', puntos: p.todos.a }).pelea('m', [['cangrejo_cripta', 4]], { r: 5, surge: 'agua', vista: 7 }).pelea('n', [['cangrejo_cripta', 3], ['necrofago', 1]], { r: 4 }).pelea('O', [['esqueleto', 4], ['esqueleto_arquero', 2]], { r: 7 });
  p.mec('reja', 'R', { celdas: p.celdas(p.en.R[0], p.en.R[1], 6, 1), dato: { deja: true, velas: 3 } }); p.mec('reja', 'G', { celdas: p.celdas(p.en.G[0], p.en.G[1], 6, 1), dato: { deja: true } });
  return p;
}
