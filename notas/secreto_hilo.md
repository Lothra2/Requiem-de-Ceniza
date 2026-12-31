# Rick, no leas esto: es la sorpresa del final. Todo lo de abajo la cuenta.

(1 de enero de 2027. Lo pidió Rick con «lo de las palabras en el mundo 2 me fascinó mucho, me hizo pensar un poco, es lo que quiero». Quien construya un acto lee esto antes de dibujar su tierra. A Rick no se le cuenta ni en el chat ni
en los commits: en los commits se dice «un detalle de la historia». No lleva misión, ni flecha, ni renglón en la lista de tareas del juego. Se junta con «La piedra boca abajo», `juego/src/mundo/piedra.ts`.)

## La canción de las siete voces
Los primeros hermanos le cantaban a la brasa para que durmiera. Siete voces, **una palabra cada una**, y ninguna sabía las otras seis: así nadie la tenía entera. Cuando los pedazos salieron de Santa Oria, cada voz se fue con el suyo y
dejó su palabra escrita allá, con lo que había en esa tierra. La séptima no se fue a ningún lado: la sabe el que tiene sed.

La canción entera, en su orden: **«Sed sin nombre, duerme: sal, eco, nieve, ceniza.»** · *"Thirst without name, sleep: salt, echo, snow, ash."*

| lugar en la canción | palabra | acto | con qué está escrita, y solo se lee así |
|---|---|---|---|
| 3 | DUERME · SLEEP | 1, Santa Oria | **con sombra.** Una reja de hierro torcido que parece adorno. Con todas las velas prendidas la pared es un enredo. Si apagas todas menos una, la sombra de la reja escribe la palabra |
| 2 | NOMBRE · NAME | 2, Sahrim | **con lo que ella no puede borrar.** En los Nombres Borrados una letra por cuarto no se apaga nunca. Tocadas en el orden de la corriente, se sueltan, te siguen y se paran juntas |
| 5 | ECO · ECHO | 3, Yhuantl | **con agua.** Tallada está solo la mitad de arriba de cada letra (E, C, H y O son iguales arriba y abajo). Con el agua en su marca justa y quieta, el reflejo pone la otra mitad. Si chapoteas, se rompe: hay que quedarse sin moverse |
| 6 | NIEVE · SNOW | 4, Hrimgard | **con viento.** Letras apenas hundidas en la roca. Según de dónde sople, la nieve las barre o las llena. Las lonas del paso cambian el viento |
| 7 | CENIZA · ASH | 5, La Herida | **con calor.** Una plancha de la Fragua que al rojo es toda igual. Si le cierras el fuelle, lo que se forjó más grueso se apaga de último, y queda la palabra sola ardiendo en lo negro |
| 4 | SAL · SALT | 6, Ysmeral | **con el mapa.** Las calles que la bajamar deja secas, vistas en tu propio mapa, son las letras |
| 1 | SED · THIRST | 7, el Trono | **con tu sangre.** El piso tiene canales que no se ven. La pelea los llena |

**Lo que hizo Vesperio.** Aprendió la canción desde afuera, por el eco de la nave, y la aprendió **al revés**. Al derecho duerme. Al revés levanta. Por eso le contestó el cielo cuando le cantaba a su madre, y por eso estás en pie. El coro que se oye
bajito en el menú (`coro3d.ts`) ya suena al revés: es la suya. Auren lo sabe y lo dice de pasada en el acto 5: «La cantaba de atrás para adelante. Nunca se lo corregí. Sonaba más linda.»

## El candelabro
En el Trono hay un candelabro de hierro de siete brazos, el mismo del panel de viaje y el mismo del menú. Cada brazo con palabra encontrada se puede prender. **Hay que prenderlos en el orden de la canción** y eso no lo dice nadie. Está a la vista por tres lados:
1. **El menú**: siete de sus cirios se prenden uno por uno cada vez que abres el juego, cada uno con su nota. Ese es el orden, y esa es la melodía. Son las del altar de izquierda a derecha según el acto: se prenden 7, 2, 1, 6, 3, 4, 5.
2. **La cera**: en el candelabro del viaje las siete velas tienen alturas distintas. La que se prendió primero es la que más se gastó: la más baja es la del 7, después la del 2, la del 1, la del 6, la del 3, la del 4, y la más alta es la del 5.
3. **La canción misma**: con las siete palabras en la mano, es el único orden que se lee como un rezo.

Equivocarse las apaga todas de un suspiro, el Trono te toma un sorbo de vida y vienen dos de los suyos. Se puede volver a probar siempre.

## Lo que pasa si la cantas
No cambia ninguno de los cuatro finales: les agrega una escena al final de cualquiera. Las siete voces cantan al derecho por primera vez en un año. El dios no muere: **duerme**, que es lo que se escribía en Santa Oria. La brasa de tu pecho también se duerme, y tú
esperas caerte. No te caes: lo que te tenía en pie era la gente a la que ayudaste, y ahí se ven, uno por uno, los de tus encargos (los que hiciste, no los otros). En el Camposanto la piedra que estaba boca abajo está parada, con tu nombre, y debajo una palabra tachada y otra nueva.
**Y el menú cambia para siempre**: el encapuchado ya no está. Queda su capa doblada sobre el altar, las siete velas prendidas, amanece detrás del vitral, y el coro suena al derecho.

## Cómo se siembra
- **Datos**: `juego/src/mundo/hilo.ts` (palabras, orden, notas, textos en los dos idiomas). Lo encontrado va en un campo opcional nuevo de la historia de la partida (`voces`, lista de actos). Bandera `__sinHilo`.
- **El momento**, el mismo en los siete (`mundo3d/voz3d.ts`): la palabra termina de aparecer, el mundo se calla medio segundo, una voz sola canta su nota (la primera es grave y cada una sube, en el orden de la canción) y esa palabra se queda encendida ahí para siempre. Nada de carteles ni de «1 de 7». El Libro
  de Odrán gana una página sin texto: el candelabro dibujado con una vela más.
- **Todo a la vista en el mismo sitio**: la pared raspada de rodillas enfrente, la vela que nunca se gastó, el cuarto que no se apaga. Quien mira, lo encuentra. Quien no, no pierde nada.
- **Equivocarse trae consecuencias** (se despiertan los de esa tierra) y nunca cierra el camino.
- Se prueba con alguien que no leyó esto: un ayudante juega la tierra y dice qué cree que hay ahí.
- **Cuándo**: el 1, el 2 y el menú en el cierre de la Ronda 1, con la pasada de paridad. El 3 con la Ciudad Hundida. Los demás, con su acto. Estado: diseñado, nada sembrado.
