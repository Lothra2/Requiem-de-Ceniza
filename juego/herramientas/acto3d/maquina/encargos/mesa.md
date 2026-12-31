# Encargo: la mesa del inventario, tres láminas a calidad final (primera parte de los menús de adentro)

Lee primero y nada más: `/tmp/w/acto3d/encargos/comun.md`, y en `notas/plan_3d.md` las secciones «Qué es AAA para Rick», «La vara de los menús, afuera y adentro» y «2. Los menús de adentro, al nivel del de afuera». Es un juego: todo pasa en pantalla.

**Qué se busca ahora**: elegir cómo es el inventario antes de construirlo. Tres composiciones de verdad, pintadas por el motor con las piezas del juego (no bocetos ni imágenes de afuera), y con las mismas piezas de base para que la que gane se construya encima. Nada de tocar todavía el inventario que se juega.

## Lo que hay
- El menú de afuera, que es la vara: `altar3d.ts` (la losa partida de Santa Oria, los cirios que chorrean, la piedra calculada por punto), `sangre3d.ts`, `grabado3d.ts` (palabras cavadas que se llenan), `losa3d.ts` (la pausa y las opciones). De ahí salen la piedra, la cera, la llama y las letras. Reusa sus funciones, no las copies.
- El héroe vivo del inventario: `retrato3d.ts` y `muneco3d.ts`. El panel que se juega hoy es el del juego de pixel (`ui/juego_ui.ts`, busca `Inventario`), una losa negra lisa con cuadros vacíos: es lo que hay que dejar atrás. Mira ahí qué contiene, porque **no se pierde nada**: las doce casillas del cuerpo, los dos juegos de armas, las tres bolsas, ordenar, el oro, el peso, daño, defensa y resistencias, y Thor con su collar y su barda.
- En PC el inventario se abre a la derecha y el mundo sigue a la izquierda, jugable. Eso se queda. En teléfono y iPad, a pantalla entera.
- Los objetos: los dibujos pintados de siempre (busca de dónde los saca el panel). Otro ayudante está haciendo que cada cosa sea un cuerpo en 3D: cuando exista `cosas3d.ts` con `fotoCosa(objeto, ancho, alto)` se usa, y si da `null`, el dibujo con su luz y su sombra. Deja ese gancho.

## Las piezas (`juego/src/mundo3d/mesa3d.ts`, nuevo)
La losa del altar con cera, hollín y sangre vieja en las juntas. Los nichos tallados con la forma de cada prenda (yelmo, amuleto, peto, guantes, cinto, botas, anillos, las dos manos): el hueco se lee solo, sin letrero, y vacío sigue siendo lindo y callado. El cuero de la bolsa, abierto y gastado, con sus costuras y hebillas: los cuadros casi no se ven hasta que se arrastra algo. Tres o cuatro cirios de verdad que mandan la luz: cada cosa con su sombra, que tiembla con la llama. La luz se decide como en un cuadro de Caravaggio: el héroe y lo que lleva, primero, y el resto más bajo, pero nunca negro sobre negro.
**Tiene que ser barato en un teléfono**: lo quieto se pinta una vez y se guarda, y lo que vive (llama, sombras, héroe, brillo de lo legendario) va por capas encima. Mide y dilo: cuánto tarda en abrir y cuánto cuesta por cuadro abierto, en el banco del teléfono.
El grano es el del juego: puntos enteros, el mismo tamaño de punto que el mundo. Las letras góticas de pixel se quedan, 12 puntos o más en el teléfono.

## Las tres composiciones
- **A. El retablo.** El héroe de pie en una hornacina, como el santo de un altar, alumbrado desde abajo por los cirios. Alrededor, los nichos de cada prenda, con la forma tallada. Abajo, sobre el canto de la losa, el cuero de la bolsa que cuelga un poco hacia uno.
- **B. La losa desde arriba.** Uno está inclinado sobre el altar. La pila en forma de ojo, llena de sangre quieta, y **el héroe es lo que se refleja en ella**. Las prendas descansan en huecos alrededor de la pila y el cuero ocupa la mitad de cerca.
- **C. La tuya.** La que a tu juicio se come a las otras dos. Una sola idea fuerte, que salga de la historia y que se use mejor.

Cada una en PC (1440 × 900, con el mundo de verdad a la izquierda), iPad (1180 × 820, héroe y bolsa juntos) y iPhone (844 × 390). Con un héroe de nivel 30 bien vestido (el monje, con un legendario puesto y otro en la bolsa), con la bolsa a medio llenar, una cosa inspeccionándose grande con su ficha (nombre, lo que ganas y lo que pierdes contra lo que llevas, propiedades), y a un lado, en chico, la misma pantalla con la bolsa vacía.

**Qué entregas**: `mesa3d.ts` y una página de laboratorio que las muestra con un parámetro (mira cómo lo hace `juego/_lab1.config.ts` y `menu_lab.ts`), commit, y cuatro láminas en `/tmp/w/acto3d/mesa/`: `A.jpg`, `B.jpg`, `C.jpg` (PC grande y abajo iPad e iPhone, 1400 px de ancho cada una) y `al_lado.jpg` con el menú de afuera, el inventario de hoy y las tres, en fila. Tu recomendación, en cinco líneas, con lo que cada una hace peor. Puerto de laboratorio 5318.
Antes de cerrar pregúntate de cada una: si se la muestras a alguien al lado del menú de afuera, ¿parecen de la misma mano? Si una no llega, dilo, no la maquilles.
