# Ficha de lectura: el druida novato (modo B)

Hoja: `referencias/druida_hoja.jpg` (el druida con su mejor equipo). El diseño base del B es el **novato** (decisión de Rick, 13 dic):
la identidad de la clase con ropa simple y el arma de salida; la cornamenta grande, la capa de corteza y el cinto lleno llegan con lo
que cae.

## Silueta

Un viejo alto y derecho, de hombros caídos bajo un manto corto de piel gris, la barba larga gris que baja hasta el pecho, la túnica
hasta la rodilla con el ruedo roto, y el bastón de madera viva de pie a su derecha, más alto que él, con el cristal verde arriba.

## Proporciones

- Adulto alto, unas 7 cabezas (cabeza del maniquí a 1,08, figura a 1,04, piernas 1,1, torso y brazos 1,05).
- Hombros anchos por el manto de piel, que llega a media espalda y en punta atrás.
- Túnica hasta la rodilla; piernas envueltas, botas de cuero con la caña de piel.
- El bastón: unas 1,15 veces su alto, tomado a la altura de la cadera, el pie cerca del piso.

## Paleta (muestreada de la hoja con PIL, percentil 50 / 85)

| qué | hoja | rampa del B |
| - | - | - |
| barba y pelo gris | `#6d6359` / `#9d9389` | `b_dr_pelo` |
| piel de lobo gris | `#504d48` / `#82756c` | `b_dr_lobo` |
| lana parda | `#534940` / `#7d6e67` | `b_dr_lana` |
| madera del bastón | `#52534e` / `#685f56` | `b_dr_madera` |
| cristal verde | `#7c9e6b` / `#cee9e0` | `fuego_verde` (emite) |

El verde musgo de la túnica (`b_dr_musgo`) es más vivo que el musgo de la hoja (que es casi negro, `#17140f`): a la escala del juego es
lo que dice "druida" y separa la figura del piso oscuro.

## Los 3 rasgos que se tienen que leer a 96 puntos

1. **La barba larga gris**, con la cara a la vista arriba (cejas grises, ojos oscuros hundidos, la nariz).
2. **El manto de piel gris** sobre los hombros, con su borde deshilachado.
3. **El bastón alto con el verde arriba**: grueso (2 a 3 puntos), de pie al lado del cuerpo, el cristal verde que brilla en la punta.

## El arma (bastón de madera viva, `arma.raiz`) por acción

- **Quieto, caminar, correr, herido, gesto**: de pie, casi vertical, un poco hacia afuera del hombro (`abreParada` 0,12), tomado con la
  derecha a la altura de la cadera, el pie cerca del piso, el cristal sobre la cabeza y lejos de la cara.
- **Lanzar**: sigue de pie (la mano lo sostiene; el conjuro sale de la otra mano y del cristal).
- **Atacar**: sale de parado y el brazo hace el hachazo: el bastón sigue al puño y golpea con la copa; vuelve a parado.
- **Morir**: sigue a la mano y se suelta como cualquier arma.
- Un báculo que cae se lleva igual: de pie, más grueso (`grueso` 1,6) y tomado más arriba del pie (`bajar` 0,42).

## Lo que no va en el novato

La cornamenta de ciervo, la capa de corteza con liquen, las bolsas grandes y los amuletos en cantidad. Van con lo que cae.

## Vuelta 2 (revisión ciega: el manto de fieltro, la espalda casco, el verde, la falda contra la arena, el golpe y el conjuro)

- Manto de piel de lobo más cálido y oscuro que la barba (`b_dr_lobo`), con vetas finas de pelo y no manchas, el borde de abajo en
  mechas finas (`mechas`, `mechaR`, `mechaL`) y el cuello en mechones (`gorguera`); el hombro bajo el manto es de piel (el verde ya no
  asoma como hombrera).
- Espalda: el pelo claro en 4 mechones desparejos con sus huecos, y la sombra de la nuca sobre el manto.
- Túnica gris fría y oscura (`b_dr_lana`) hasta la rodilla, recta (`radio` 0,9), con el ruedo de cuero negro.
- Bastón: madera torcida en vetas en espiral, dos nudos desparejos con su rama cortada, en un pardo oscuro verdoso.
- Golpe: de parado sube y baja adelante, hacia el blanco, con el cristal por delante, y la mano corre al tercio de abajo (`desliza`).
- Conjuro: el pecho gira hacia el blanco (`giroPecho` en hornear_b.cjs); el bastón sigue de pie en la otra mano.
- Barba: dos trenzas finas a los lados con su atadura.

## Vuelta 3 (14 dic)

- Figura: cabeza 0,95, piernas 1,25, torso y brazos 1,1, figura 1,06 (antes se leía achaparrado, unas 5,5 cabezas).
- Pelo y barba gris pardo (`b_dr_pelo` hasta `#aa9f90`); de espaldas 6 mechones angostos que se abren abajo, con sus huecos y la masa honda.
- Manto: el grano de la piel (`tufos`: mechas cortas por toda la cara), mechas del borde más gruesas y la piel más clara que la túnica.
- En el juego el bastón no lleva la media luna del tajo ni la estela blanca a lo largo del asta: solo una estela verde en el cristal
  (`varaDruidaB` en render/tajos.ts y escena.ts, `__estelaDruViejo` lo de antes).
- Fuera la receta vieja del druida de `poses_poder.json`: repintaba en vivo el golpe y el conjuro con el diseño viejo encima de lo horneado.
- La cornamenta de los cascos de ciervo y alce del tamaño de la hoja (`__ciervoChico` la de antes).

## Vuelta 4 (14 dic)

- Manto largo hasta la pantorrilla en dos capas (`mantoDru` ahora es una lista): la larga de musgo gris verdoso con pardo
  (`b_dr_manto`, borde `b_dr_musgo`), con puntas y tiras, abierta adelante (`abre`) para que asome la túnica, y encima la corta de
  piel de lobo con su gorguera. Abre la silueta abajo.
- Bastón: el asta serpentea (`serpentea`), tres nudos, madera parda con verdín, y cuatro raíces que suben y se cierran en jaula
  (`jaula`) alrededor de un cristal más chico (`cristalK`) con su brillo verde.
- Cabeza: el pelo largo gris en mechones al frente y dos trenzas finas que caen sobre el manto (`peloLargo`), la corona de ramitas
  arriba; la masa del pelo ya no es un casco gris oscuro.
- Túnica gris parda oscura (`b_dr_lana`, `abrigo` en `b_dr_manto`), el verde solo como musgo apagado; dos bolsas de cuero colgando
  del cinto (la segunda con `x`).
- Botas envueltas en vendas (`pies.vendas`) con el borde de piel (`pies.pelo`).
- Arreglado: un comentario pegado a la línea de la bolsa se comía la llamada a `pieza` (la arcanista salía con 109 de 256 cuadros
  distintos); ahora va como `/* */` y la arcanista sale idéntica.

## Vuelta 5 (14 dic)

- Manto pardo gris oscuro (`b_dr_manto`), ya no verde, con manchas de musgo apagado (`musgo`, `musgoU` en el manto y en el abrigo:
  islas por material, `__mantoVerde` las quita). Entre zombis verdes y en la cripta el druida se lee pardo.
- Flecos en capas sobre hombros y espalda (`flecos`: tres filas de tiras planas que caen en punta, de manto, piel de lobo y algo de
  musgo; `__flecosV4` lo de antes): rompen el bloque liso de arriba.
- Bastón: el eje serpentea de verdad en ondas largas (`onda`, quieto en la mano, en el tercio donde corre en el golpe y en la punta),
  nudos más grandes (`nudoK`), madera propia más oscura (`b_dr_baston`, la corona de ramitas sigue con `b_dr_madera`), la raíz del pie
  en dos tramos que se abren (`raizPie`) y la jaula más gruesa con ramitas cruzadas (`jaulaG`, `nido`). `__bastonV4` lo de antes.
- Botas: puño de piel grueso y claro (`puno`, `punoK`, material `b_dr_puno`) y vendas cruzadas (`cruz`). `__vendasV4` lo de antes.
