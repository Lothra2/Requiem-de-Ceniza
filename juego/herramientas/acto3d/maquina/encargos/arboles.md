# Encargo: los árboles que crecen (la selva del acto 3, y los del acto 1)

Lee primero y nada más: `/tmp/w/acto3d/encargos/comun.md`, y en `notas/plan_3d.md` «Qué es AAA para Rick» (con la tabla de las doce técnicas y «El acto 1, al nivel del 2») y «Cómo tiene que verse» de la Ronda 1. Mira cómo están hechas las palmas del acto 2 (`palmas3d.ts`, `grep -n -i "palma" notas/acto2_3d.md`) y los árboles de hoy (`arboleda3d.ts`, `vivo_bosque.ts`).

**Lo que tiene que quedar: `juego/src/mundo3d/crece3d.ts` (nuevo)**: un árbol no se copia, crece. Reglas de crecimiento (L-system con peso, luz y estorbo: la rama busca el claro, se cansa, se quiebra, se dobla por lo que carga), tronco con su corteza y sus nudos, raíces que salen a la vista y agarran lo que encuentran (piedra, muro, escalón), y hojas en matas con su dirección, no en bolas. Con semilla: el mismo árbol siempre sale igual en el mismo sitio.
1. **La selva de Yhuantl**: tres árboles que mandan (una ceiba de raíces como paredes, un matapalo que se comió a otro árbol, un árbol caído que rebrotó), dos de media altura, y lo que vive en ellos: lianas con resortes que se mueven cuando pasas y cuando pega un golpe cerca, helechos, hongos que alumbran, orquídeas pocas y con intención. Suelo de hojas podridas.
2. **Los haces de luz entre las copas**: sol que baja por los huecos de verdad (los que dejan esas ramas y no una textura puesta), con polen y vapor adentro.
3. **Las copas no tapan la pelea**: vista desde arriba, el jugador tiene que verse siempre. Decide cómo (las copas de cerca se abren con el paso, solo su sombra llega al piso, o lo que quede mejor) y que no se note el truco.
4. **Los del acto 1**: el roble del Bosque de los Ahorcados y sus vecinos, y los árboles pelados del Páramo, con las mismas reglas y otra edad (muertos, torcidos por el viento, con sus sogas y sus cuervos). Se cambia el dibujo y no el mapa: cada uno ocupa las mismas celdas y nada de lo que cuelga de ellos se mueve de sitio.
5. **Vivos**: el viento los recorre por ráfagas (raíz quieta, punta que azota, hojas que tiemblan después), y el fuego, el hielo y el rayo los marcan.

**Barato**: en el teléfono, lo que hoy cuesta el Bosque es el techo. Mide triángulos, llamadas y milisegundos en el banco, antes y después, y pásale `limites.cjs movil 1`. Crecer se hace al cargar la tierra, en menos de un segundo entre todos, o se hornea.
Bandera `__arbolesViejos`.

**Se aprueba** con: los tres árboles que mandan solos y al tamaño del juego, un claro de selva entero con el héroe peleando adentro (en el laboratorio o en un pedazo del Muelle, detrás de `__acto3`), y el Bosque y el Páramo antes y después, en PC y en iPhone. Láminas en `/tmp/w/acto3d/arboles/`. Puerto 5323, página 4207 con tu propia carpeta de armado. Notas: «Los árboles que crecen» en `notas/acto3_3d.md`, con cómo se pide un árbol nuevo en cinco renglones.
