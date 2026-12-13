# Ficha de lectura: templario (modo B)

Hoja: `juego/herramientas/b3d/referencias/templario_hoja.jpg` (frente, perfil, espalda). Manda el frente.

## Silueta en una frase
Un cruzado ancho y macizo, con el gran yelmo de ranura en cruz arriba, hombreras redondas enormes, un sobreveste blanco sucio que cae
hasta la rodilla en jirones sobre capa vino rota, escudo heater blanco al lado izquierdo y espada larga con la punta al piso a la derecha.

## Proporciones (leídas de la hoja)
- Unas 7 cabezas de alto contando el yelmo (el yelmo alto es una cabeza larga; sin él, 7,5). Cabeza chica contra el cuerpo: es un cuerpo de guerrero, no de muñeco.
- Hombros: con las hombreras, 2,3 anchos de cabeza (más de 1,7 veces la cadera). Pecho barrido por el sobreveste, cintura sin marcar, cinto ancho a la altura del ombligo.
- Sobreveste: del pecho a la mitad de la pantorrilla, un 40 % del alto total, con el ruedo en dientes y jirones; por debajo asoma la malla y las grebas.
- Capa: de los hombros hasta la pantorrilla, más ancha que el cuerpo en la punta, ruedo en jirones, asoma a los lados del sobreveste.
- Espada: del puño al piso, más larga que la pierna (punta al piso, hoja ancha, cruz recta, pomo de bola).
- Escudo heater: del hombro a la cadera, casi un tercio del alto del héroe, punta hacia abajo.

## Paleta (muestreada de la hoja y ajustada a las rampas del motor)
| uso | hex |
| - | - |
| sobreveste y cara del escudo, blanco sucio | `#a39787` (con manchas `#6d3b34`) |
| cruz roja y forro de la capa, rojo sangre seca | `#7a2f33` |
| capa, vino oscuro | `#4a1f24` |
| acero martillado (yelmo, hombreras, grebas, hoja) | luz `#8c8984`, sombra `#3b3835` |
| cuero (cinto y correas) y oro viejo (ribetes, remaches) | `#4a2f22` y `#8a7340` |

## Los 3 rasgos que tienen que leerse a escala de juego (45 a 150 puntos de alto)
1. **La cruz roja grande en el pecho** (y la del escudo): rojo contra blanco sucio, brazos anchos, ensanchados en las puntas.
2. **El gran yelmo abierto con la cara a la vista**: yelmo plateado cuadrado arriba y la cara de barba gris entre las dos mejillas de acero, ranura vertical en el medio y barra sobre la nariz, ojos hundidos.
3. **El escudo heater blanco con cruz** al lado izquierdo y la capa vino rota por detrás: silueta de cruzado inconfundible aun de espaldas (capa y cruz de la capa/cinto).

Secundarios: hombreras redondas con láminas, ruedo en jirones del sobreveste y la capa, cinto ancho con correa cruzada, cota de malla negra en cuello, mangas y entre piernas.

## El arma y el escudo
- **Espada larga** en la diestra, hoja ancha clara con sangre seca cerca de la punta, cruz recta de acero oscuro, mango de cuero con pomo de bola.
  - Quieto y caminar: la punta al piso, adelante y un poco afuera del pie derecho (la mano cuelga a la cadera).
  - Correr: el brazo balancea con el paso, la espada baja y atrás.
  - Atacar: hachazo del hombro, la hoja barre de arriba a abajo delante del escudo; el escudo queda en guardia.
  - Lanzar (poderes y auras): el brazo de la espada se alza hacia el blanco, la mano del escudo empuja o se queda en guardia.
  - Morir: suelta la espada, cae de espaldas, el escudo gira con el cuerpo.
- **Escudo heater** en el antebrazo izquierdo, la cara con la cruz hacia afuera, punta abajo.
  - Quieto: pegado al costado, la cara casi de frente al espectador desde adelante y de canto desde atrás.
  - Caminar y correr: la misma guardia al costado, algo alzado, nunca delante del pecho ni colgando como un plato.
  - Atacar: sigue en guardia al costado (nunca delante del pecho).
  - Morir: gira con el cuerpo y no queda parado.

## Qué se compara en la revisión
Siluetas, color (blanco sucio, rojo, acero y vino), cara y manos (rasgos legibles, guantes de placas) y arma (la espada con punta al piso, el escudo), más los 3 rasgos de arriba.

## Lo decidido en la tercera vuelta (13 dic 2026)
Las dos revisiones ciegas se contradecían en el acero (la primera lo vio casi blanco, la segunda casi negro). Se decidió un **acero de
valor medio con mucho rango**: la rampa `b_acero_martillo` (11 tonos, de `#121110` a `#d6d2c9`, con `#8c8984` en el séptimo), el
mismo para el yelmo, las hombreras, las grebas, los guanteletes, los codales y las rodilleras (antes las grebas y los guanteletes iban en
`b_acero_negro`). Medido en el sprite (luz media por material, todos los cuadros de quieto): acero 65/39 (yelmo y hombreras / grebas) a 85,
entre la sombra `#3b3835` (56) y la luz `#8c8984` (137) de la ficha, con los brillos que llegan a los tonos de arriba.
- Espada: hoja en `b_acero_hoja` (clara, luz media 131), 1,04 de largo, 0,095 de ancho, la sangre solo del 74 % a la punta, y colgando
  con la punta al piso hacia afuera y adelante del pie derecho (`arma.cuelgaDir`: afuera 0,35, abajo 1, adelante 0,5).
- Escudo: a lo largo del antebrazo con la punta abajo y la cara afuera y girada hacia adelante (`izq.alinea`), el brazo al costado con
  el codo afuera (`izq.lado`), y en guardia así en quieto, caminar, correr, herido, gesto y lanzar.
- Cara: el canto de la abertura del yelmo y la barra de la nariz en la hoja clara (`cabeza.canto`), ribetes de latón arriba y abajo
  del yelmo, la barba gris bajo la boca y en los carrillos.
- La cruz del pecho más grande (`sobretodo.cruzG`) en `b_rojo_cruz2`; las manchas pardas (`b_mancha_parda`), menos y nunca a menos de
  3,5 cm de la cruz.
- Hombreras a 1,35 con láminas (unos 2,4 anchos de cabeza de hombro a hombro), ribetes de latón `b_laton_viejo` en yelmo, hombreras,
  escudo, cinto y broche.
- Capa: dientes más hondos (0,24), agujeros y 0,45 de vuelo (más ancha que el cuerpo abajo); el sobreveste con dientes de 0,22.
- La trama solo donde cambia la luz: franja de damero de 0,035 (antes 0,1) solo para el templario (`trama.banda`).
- Caminar con `Walk_Loop` (más paso entre cuadros que `Walk_Formal_Loop`).
- `__templarioB13` en la página vuelve a la vuelta 2; `TEMPLARIO_B12=1` en el horneado, al andar y la guardia de antes.
