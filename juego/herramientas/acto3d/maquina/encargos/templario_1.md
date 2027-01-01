# Encargo: el templario, primera parte: su cuerpo y su traje

Lee primero y nada más: `/tmp/w/acto3d/encargos/comun.md`; en `notas/plan_3d.md` «Qué es AAA para Rick» y «Los dos héroes» de la Ronda 1; en `notas/acto1_3d_heroes.md` de «El archivo de un héroe» a «Cómo se mira y se prueba» (el contrato: grupos, zonas, huesos, presupuesto) y «La cazadora» hasta «Lo que tiene que saber quien haga los movimientos» (la última que se hizo: su capa de tiras, su cara y las trampas que encontró). Es el personaje entero de un juego, en pantalla: la espada y el escudo son parte de él, de fantasía y simples, y nada se exporta ni se imprime.

Es el quinto héroe y Rick lo eligió. La vara son los cuatro que ya están (`juego/herramientas/acto3d/cuerpos/hero*`), con el mismo taller y los mismos nombres. Empieza por `heroina_cazadora*.py`, que es la más nueva.

**Quién es.** Su hoja: `juego/herramientas/b3d/referencias/templario_hoja.jpg`. Mírala bien antes de tocar nada. Sus textos en `juego/src/datos/clases.ts` (busca `templario`) y las líneas de su voz en `juego/hornear/voz/armar_lineas.py`. Un hombre de unos cincuenta que ya enterró a toda su orden y sigue de guardia. **Lo que lo define es el peso.**

**A la cazadora le faltó parecerse a su hoja y hubo que hacerla dos veces.** Que no pase otra vez: a mitad de camino pon la hoja y el cuerpo en la misma pose, a la misma altura, uno al lado del otro, y corrige antes de pulir nada. Lo que la hoja dice, en orden de lo que más se ve:
1. **La silueta**: ancho de hombros, yelmo de balde recto con su corona de remaches, hombreras de tres láminas, la sobreveste blanca hasta media pierna, y detrás la capa roja que casi toca el piso, deshecha en tiras largas. A contraluz no se confunde con ninguno.
2. **El yelmo abierto adelante, con su cara adentro**: barba corta canosa, ojos hundidos y claros que miran, cejas con peso, la nariz partida una vez. Que se le vea la cara a la distancia del inventario, con el hueco del yelmo haciendo sombra sin taparla. Sin yelmo (el ropero se lo quita) tiene que aguantar el primer plano al lado del monje.
3. **El acero**: mate, abollado, con óxido en las juntas y el canto gastado que brilla. Metal de verdad, no plástico gris. Cada lámina es una pieza que monta sobre la otra. Cota de malla en brazos, cuello y debajo de la falda: que se lea malla de cerca y no ruido de lejos.
4. **La tela**: sobreveste de lino grueso, blanca sucia, con sangre vieja y barro en el ruedo, rota en picos. La cruz roja pintada a mano y descascarada. Capa roja oscura, pesada arriba y en tiras abajo, con sus cadenas. Cintos cruzados con sus hebillas.
5. **El escudo** en el brazo izquierdo (de cometa, blanco con su cruz, canto de hierro mordido, con sus correas por dentro) y **la espada** en la derecha, larga, derecha, mellada, con la sangre seca corrida por la canal.
**Nada oscuro**: es el más claro de los cinco, y tampoco puede quemarse de blanco de día en las Dunas ni con un relámpago. Mide la claridad media de su silueta en el Páramo de noche y en las Dunas al lado de la de la arcanista: entre nueve décimas y una vez y media.

**Lo que haces** (los movimientos, el ropero y los poderes son de los que siguen):
1. `cuerpos/heroe_templario.py` (y los archivos que hagan falta) y su `.c3d` con sus tres niveles, dentro del presupuesto.
2. Lo que se tiñe, en gris donde el contrato lo pide.
3. `quieto`, `caminar` y `correr` propios, para mirarlo vivo. **Camina con el peso de las placas**: el pie cae entero, la rodilla recibe, los hombros contestan medio paso tarde, el escudo cuelga del brazo y la espada va baja. Al correr embiste, inclinado, con el escudo adelante. Los pies clavados, las láminas que suenan (di en las notas en qué cuadro cae cada pie para el sonido).
4. Metido en el juego detrás de `window.__templario3d` (en `heroes3d.ts`, `fichas.ts`, `SUPLENTE` de `actores.ts`), con lo que falte prestado, sin romper nada de los otros.

**Se aprueba** con: la hoja al lado del cuerpo de frente, de lado y de atrás; la cara de cerca, con yelmo y sin él, al lado de la del monje; las manos con la espada y las correas; los cinco a contraluz; él al tamaño del juego en el Páramo de noche, en las Dunas y junto a los otros cuatro; y andando en cuatro rumbos. Si al tapar los carteles alguien no dice «es el de la hoja», no está.

Láminas en `/tmp/w/acto3d/templario/`. Puerto 5323. Notas: una sección «El templario» en `notas/acto1_3d_heroes.md` con lo que tiene que saber quien haga los movimientos (huesos nuevos, agarre de la espada y del escudo, medidas).
