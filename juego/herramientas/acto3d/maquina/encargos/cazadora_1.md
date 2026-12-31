# Encargo: la cazadora, primera parte: su cuerpo y su traje

Lee primero y nada más: `/tmp/w/acto3d/encargos/comun.md`, en `notas/plan_3d.md` «Qué es AAA para Rick» y «Los dos héroes» de la Ronda 1, `notas/acto1_3d_heroes.md` de «Quién hace qué» a «Cómo se mira y se prueba» (es el contrato: grupos, zonas, huesos, presupuesto), y en `acto1_3d_cuerpos.md` lo de las caras y las manos (`grep -n "^## "` y lee solo eso). Es el personaje entero de un juego, en pantalla: el arco es parte de ella, de fantasía y simple, y nada se exporta ni se imprime.

Es la cuarta heroína del juego en 3D, y Rick la eligió. Los tres que ya están (`heroina.py`, `heroe_monje.py`, `heroe_alquimista.py`, en `juego/herramientas/acto3d/cuerpos/`) son la vara y tu punto de partida: mismo taller, mismas herramientas (`gente.py`, `gente_ropa.py`), mismos nombres.

**Quién es.** Su hoja de diseño: `juego/herramientas/b3d/referencias/cazadora_hoja.jpg`. Mírala bien antes de tocar nada: la cara, la trenza, la capa corta, los cueros, el carcaj. Sus textos y su historia, en `juego/src/datos/clases.ts` (busca `cazadora`) y en las líneas de su voz. Tiene que reconocerse a contraluz: por la silueta, sin color, no se confunde con ninguno de los otros tres.

**Lo que haces en este encargo** (los movimientos, el ropero y los poderes son de los que siguen):
1. `cuerpos/heroina_cazadora.py` y su `.c3d` con sus tres niveles: cuerpo adulto y atlético, cara propia esculpida (que mire, que tenga edad y vida, nada de muñeca), manos de tiradora, pelo con su trenza de huesos propios, traje propio completo, el arco en la mano izquierda con su cuerda (dos huesos: el centro de la cuerda que se tensa y la flecha), el carcaj con sus flechas sueltas (resorte), la capa corta y lo que cuelgue con sus cadenas de tela.
2. Lo que se tiñe, pintado en gris donde el contrato lo pide, y el resto con su color. **Nada oscuro**: tiene que leerse de noche en el Páramo y de día en las Dunas. Rick no aguanta un héroe negro.
3. `quieto` y `caminar` propios, para poder mirarla viva: camina en silencio, mirando el piso y el viento, con el arco bajo. Los pies clavados.
4. Metida en el juego detrás de `window.__cazadora3d` (en `heroes3d.ts`, `fichas.ts`, `SUPLENTE` de `actores.ts`), con lo que falte prestado de la arcanista, sin que se rompa nada de los otros.

**Se aprueba** con una lámina: su hoja de diseño al lado del cuerpo en cuatro vistas, la cara de cerca de frente y tres cuartos, las manos con el arco, y ella al tamaño del juego en el Páramo de noche, en las Dunas y junto a los otros tres. Si su cara no aguanta al lado de la de la arcanista, no está lista. Triángulos y peso contra el presupuesto.

Láminas en `/tmp/w/acto3d/cazadora/`. Puerto 5322. Notas: una sección «La cazadora» en `notas/acto1_3d_heroes.md`, con lo que tiene que saber el que siga con los movimientos (huesos nuevos, cómo se tensa la cuerda, de dónde sale la flecha, medidas del agarre).
