# Ficha de lectura: templario (modo B), el novato

Hoja: `juego/herramientas/b3d/referencias/templario_hoja.jpg` (frente, perfil, espalda). La hoja muestra al cruzado entero, con yelmo,
placas y grebas. **Por decisión de Rick (13 dic 2026), el héroe arranca simple y la armadura se va viendo a medida que la equipa, como en
Diablo 2.** El templario nuevo solo lleva la espada (`nuevoHeroe`), así que el diseño base del B es el **novato de la hoja**, la versión de
la hoja del nivel 0 del modo Actual (`catalogo/personajes.ts`: malla, tabardo blanco y escudo). El yelmo, las hombreras, las grebas y las
placas llegan con el equipo que cae, y el pintor del B los pone encima.

## Silueta en una frase
Un cruzado de a pie, ancho y sin casco: cara a la vista con el pelo casi negro rapado al ras y una barba corta oscura de tres días, cota de malla oscura en los brazos, el
sobreveste blanco sucio con la cruz paté roja grande en el pecho, una capa corta vino a la espalda, el escudo de madera con la cruz al
costado izquierdo y la espada larga con la punta al piso a la derecha.

## Proporciones
- Unas 7 cabezas de alto. Hombros de 1,7 a 1,9 anchos de cabeza (sin hombreras de placa).
- Sobreveste: del cuello a la mitad de la canilla, con el ruedo en dientes; el cinto ancho bajo el ombligo.
- Capa corta: de los hombros a la rodilla.
- Espada: más larga que la pierna, la punta al piso. Escudo heater: de la cadera a la rodilla, casi un tercio del alto.

## Paleta
| uso | hex |
| - | - |
| sobreveste, blanco sucio | `#a39787`, luces `#c8bfb0` (manchas pardas `#6d3b34`) |
| cruz del pecho y del escudo, rojo plano | `#7a2f33` |
| capa de lana vino | `#4a1f24`, luces hacia `#7a2f33` |
| malla oscura (brazos) | `#3c3834` a `#7c766f` |
| cuero del cinto, las calzas y las botas | `#4a2f22` |
| escudo de madera pintada | `#a89c8b` con el borde de cuero |
| hoja de la espada | `#8d8a84` a `#dcd9d1`, cruz y pomo oscuros |

## Los 4 rasgos que tienen que leerse a escala de juego (45 a 150 puntos de alto)
1. **La cruz paté roja grande en el pecho**: cuatro brazos que se abren hacia las puntas, rojo plano, con un margen de sobreveste limpio
   (sin manchas) alrededor; el cinto va debajo y no la corta. Se lee como un "+" a 96 puntos.
2. **La cara a la vista**: a 96 puntos, piel de la frente al mentón, el pelo al ras como una franja oscura pegada al cráneo, dos puntos
   oscuros de ojos y a lo sumo 1 o 2 puntos de barba bajo la boca.
3. **El escudo heater de madera con la misma cruz paté**, al costado izquierdo con la punta abajo.
4. **La espada larga** con la punta al piso, la hoja clara con su canto, la cruz recta y el pomo de bola oscuros.

## El arma y el escudo
- Espada: quieto, caminar, herido y gesto con la punta al piso afuera y adelante del pie derecho; correr con la hoja baja; atacar con el
  hachazo de arriba abajo; lanzar con la espada en alto.
- Escudo: a lo largo del antebrazo, la cara afuera y girada hacia adelante, en guardia al costado en todo (nunca delante del pecho).

## Lo que llega con el equipo
Un yelmo o unas grebas que caen se pintan encima del novato (`equipoParaB`). Un pecho que cae va **debajo** del sobreveste con la cruz
(`sobretodoFijo` del diseño; se ven sus mangas y sus hombreras; `__sobretodoCae` lo de antes); el acero martillado (`martillo`), la
hombrera en copa con láminas (`hombros.copa`) y las grebas con la malla entre piezas (`piernas.junta`) quedan en el pintor por parámetro
del diseño, sin usar en el novato.

## Qué se compara en la revisión
Silueta, color, cara y manos, arma y escudo, y los 4 rasgos de arriba, a escala de juego, en la pelea con 8 enemigos y contra el templario
de antes (origin/movimiento).

## Vuelta 5 (13 dic 2026)
- La cara del novato propia (`cara: 'novato'`): sin la cara adelantada del yelmo (se leía como una mano en la cara) ni los anillos claros de
  las cejas; ojo hundido con un punto oscuro, ceja canosa, nariz, bigote y barba gris claros.
- El pelo corto canoso (`peloNovato`): casquete con mechones de dos tonos, la frente y las orejas a la vista.
- La cruz del pecho es una pieza paté limpia sobre el frente plano del sobreveste (`sobretodo.plano`, `cruzGeo`): sin la línea curva del
  pecho que la cruzaba.
- La malla con anillos por punto (`anillos`), brazos de malla y botas menos gruesos (`fino`), las manchas del ruedo distintas en cada paño,
  la capa más ancha a los lados, la cruz y el pomo de la espada en acero medio sobre el mango de cuero.
- `__templarioB15` en la página vuelve a lo de la vuelta 4.

## Vuelta 6 (13 dic 2026): piezas compartidas
Lo que volvía en todas las clases (pelo como casco, espada como listón, manchas de dálmata, emblema mordido) va como piezas de
`pintar_b.html` que pide el diseño; sirven a cualquier héroe. `__templarioB16` en la página las apaga.
- `emblema: { forma: 'cruz_pate', mat, tam, y, z }`: el emblema del pecho como parche propio delante de todo lo del pecho, con `spine_03`.
- `pelo: { estilo: 'corto', mechones, tonos: [raíz, punta], entradas }`: casquete en el tono de la raíz, frente con entradas, orejas y
  patillas a la vista, mechones en punta con cortes oscuros que rompen el contorno; el cuero cabelludo va del color de la raíz.
- `arma.hojaB: { lomo, filo, guarda, pomo, guardaK, ancho }`: la hoja en dos biseles de dos tonos, lomo y filos claros, punta afinada,
  cruz recta y pomo de bola oscuros.
- `sobretodo.manchas: { cantidad, zona: 'ruedo', mat }`: pocas manchas chicas solo junto a los dientes del ruedo (`b_mancha_ruedo`).
- El escudo cuelga al costado (`izq.lado` sin abrir, `bajaK` 1,15): medido en los 8 rumbos, la caja del escudo pisa a lo sumo el 1 % de
  la de la cabeza en el quieto (antes 56 % en `o`). La cabeza alzada (`cabeza: -13`).

## Vuelta 7 (13 dic 2026)
Decisión del coordinador: el pelo gris contra la malla gris y la piel clara se leía como casco. El novato va con el pelo **castaño muy
oscuro casi al ras** (`b_pelo_oscuro`), canas solo en las sienes y la barba gris.
- `pelo: { estilo: 'rapado', mat, canas, mechones, sinRim }`: sin casquete; el cuero cabelludo pintado del pelo desde la frente alta con
  entradas, las sienes canosas, mechones cortos y planos que rompen el contorno, las orejas; sin la contraluz fría en el pelo.
- Los ojos, puntos oscuros más grandes; la cabeza más alzada al caminar (`cabeza: -20`).
- `emblema` con `cuello`, `punta`, `lados` y `abajo`: brazos más parejos (0,3 y 0,55 de `tam`) para el "+".
- `emblemaEscudo: { mat, tam }`: cualquier escudo que caiga lleva la cruz paté pintada (`izq.emblema` en el pintor, `equipoParaB`;
  `__escudoSinEmblema` lo de antes).
- La malla sin el moteado de cara: tono parejo y las anillas por punto.
- `__templarioB17` en la página vuelve a la vuelta 6.

## Vuelta 8 (13 dic 2026)
Decisión del coordinador: a esta escala hay que simplificar la cabeza.
- `pelo: { estilo: 'rapado', ras: true, mat }`: el pelo al ras casi negro pardo (`b_pelo_rapado`) pintado en el cráneo y una capa fina
  pegada, sin copete ni volumen; la frente de piel; sin canas; las orejas de piel.
- `barbaCorta: { mat }`: la barba de tres días, oscura (`b_barba_oscura`), solo en el mentón y el borde de la quijada.
- `izq.emblema` en los escudos que caen sigue lo abombado de la cara del escudo (antes quedaba a medias tapada y salía en mancha).
- La malla sin brillo especular (sin parches claros), antebrazos a 0,85 (`antebrazoK`).
- El golpe con `TreeChopping_Loop` (de arriba abajo) y la hoja que sigue al brazo (`TEMPLARIO_B17=1` el de antes).
- `emblemaEspalda: { mat, tam, y, z }`: la cruz chica sobre la capa.
- `__templarioB18` en la página vuelve a la vuelta 7.

## Vuelta 9 (14 dic 2026): plan B, la cofia de malla
- `cofia: { mat, cara, radio, abre }` (función `cofiaB`): cáscara de malla sobre el cráneo y las orejas con la abertura de la cara adelante,
  el almófar del cuello a los hombros (bajo el sobreveste), la cabeza y el cuello del maniquí pintados de malla salvo el óvalo de la cara,
  y la malla (`b_malla_cofia`, gris acero) en hileras de anillas finas con brillo. Sin pelo. La cara del novato y la barba corta de la vuelta 8.
- `__cofiaNo` en la página vuelve a la cabeza de la vuelta 8.
