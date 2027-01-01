# Encargo: las habilidades, talladas en la piedra

Lee primero y nada más: `/tmp/w/acto3d/encargos/comun.md`; en `notas/plan_3d.md` «Qué es AAA para Rick» (con «Los menús, con la historia»), «La vara de los menús, afuera y adentro» y la fila de Habilidades de la sección 2; en `notas/acto1_3d.md` «El inventario (1 de enero)» entera, con «Cómo se hace otro panel con las mismas piezas». Mira una vez `/tmp/w/acto3d/inventario/pc.jpg`: es la vara, y tu panel tiene que parecer la página de al lado.

**Lo que hay**: `panelHabs`, `panelElegir`, `aprender`, `ponerEnPoder`, `lineasHab`, `posArbol` en `ui/juego_ui.ts` (un tablero de hierro con treinta cuadros). Léelo para hacerte la lista de todo lo que hoy se puede: aprender, ver lo que hace y lo que hará con un punto más, lo que pide, poner en los dos botones y en los atajos, las pasivas, los puntos que quedan, en PC, iPad y teléfono. **Nada se pierde y la lógica no se toca.**

**La idea.** En el mismo altar, del otro lado de la losa, está tallado lo que cada uno puede llegar a ser. De la Marca sale un hilo de sangre que corre por los canales: llena lo que ya sabes y se queda temblando en la puerta de lo que sigue. Al aprender, la sangre entra, el sello se enciende desde adentro y las velas se avivan: cada poder que aprendes aviva la Marca.

**Cada clase con su dibujo, no un árbol igual para todos.** Tres ramas, los mismos poderes en el mismo orden, pero el tallado cuenta quién es:
- **la arcanista**: un rayo que parte la losa en tres, y las grietas son las ramas;
- **Rick el monje**: un hombre sentado de frente, y los canales son por donde le corre la fuerza;
- **Lavit**: un alambique de vidrio y cobre, y por los tubos corre líquido de color en vez de sangre;
- **la cazadora**: la cabeza de un ciervo de frente, y las astas son las ramas;
- los otros cuatro (todavía sin cuerpo en 3D), un tallado común bien hecho, y el lugar listo para que su ronda le ponga el suyo.
Los sellos son medallas de piedra con el dibujo del poder en relieve: apagado es piedra, aprendible respira, aprendido arde con el color de su elemento, y su nivel se ve en cuánto arde y en un número claro. Las pasivas tienen otra forma.

**Cómo contesta**: al pasar por un sello, el camino que lleva hasta él se marca y a un lado sale la lasca con qué hace, qué hará con el punto siguiente (lo que gana, primero y en verde) y qué le falta si no se puede. **El héroe está ahí**, chico, a la luz de los cirios, y hace el gesto de ese poder (sus clips ya existen: la ficha dice cuál va con cada uno). Ponerlo en un botón es arrastrarlo o tocarlo, y el botón del HUD lo recibe con un golpe. El punto gastado por error no existe hoy: no lo inventes, pero que gastar se sienta a propósito.
Primero se lee: los nombres de las ramas y los números a 12 puntos o más en el teléfono, sellos de 44 puntos o más, contraste 4,5 a 1.

**Dónde**: en PC, del lado que se abre hoy, con el mundo jugable al lado. En iPad y teléfono, a pantalla entera. `panelElegir` (elegir qué poder va en un botón) sale con las mismas piezas, chico y rápido, sobre el mundo.

Se abre en menos de dos décimas, con lo quieto armado antes. `habilidades3d.ts` nuevo y ganchos de una línea. Bandera `__habilidadesViejas`. Sonido con lo que dejó el inventario (`inv_sonido` o como se llame) y la sangre del menú.

**Se aprueba** con `juego/herramientas/acto3d/habilidades.cjs pc|movil|ipad` (clics y toques de verdad: aprender, no poder, poner en cada botón y atajo, las pasivas, y que en la partida quede lo mismo que con el panel de antes en 100 acciones al azar), y láminas: los cuatro dibujos en PC, uno en iPad y dos en iPhone, el momento de aprender en seis cuadros, y una tira al lado del menú de afuera y del inventario. Láminas en `/tmp/w/acto3d/habilidades/`. Puerto 5318, página 4203 con tu propia carpeta de armado. Notas: «Las habilidades» en `notas/acto1_3d.md`.
