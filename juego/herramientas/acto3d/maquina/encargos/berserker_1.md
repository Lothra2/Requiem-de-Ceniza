# Encargo: el berserker, primera parte: su cuerpo y su traje

Lee primero y nada más: `/tmp/w/acto3d/encargos/comun.md` y `ojos.md`; en `notas/plan_3d.md` «Qué es AAA para Rick»; en `notas/acto1_3d_heroes.md` de «El archivo de un héroe» a «Cómo se mira y se prueba» (el contrato: grupos, zonas, huesos, presupuesto) y «El templario» hasta «Lo que tiene que saber quien haga los movimientos» (el último que se hizo, con sus trampas). Es el personaje entero de un juego, en pantalla: el hacha es parte de él, de fantasía y simple, y nada se exporta ni se imprime.

Es el sexto héroe. La vara son los cinco que ya están (`juego/herramientas/acto3d/cuerpos/hero*`), con el mismo taller y los mismos nombres. Empieza por `heroe_templario*.py`. El pelaje ya existe (`pelaje_glsl.ts`, el de Thor): es lo que más te va a servir.

**Quién es.** Su hoja: `juego/herramientas/b3d/referencias/berserker_hoja.jpg`. Mírala bien antes de tocar nada. Sus textos en `juego/src/datos/clases.ts` (busca `berserker`: la furia, los cantos de los barcos del norte, el cuerno de su clan) y su voz en `juego/hornear/voz/armar_lineas.py`. Un hombre del norte, ancho como una puerta, que no está enojado: está de luto, y la furia es lo único que le queda caliente. **Lo que lo define es la masa.** Todo en él pesa y todo se mueve tarde: la piel, la barba, la panza, las tiras.

**Lo que la hoja dice, en orden de lo que más se ve** (a mitad de camino pon la hoja y el cuerpo en la misma pose, uno al lado del otro, y corrige antes de pulir):
1. **La silueta**: un bloque. Hombros enormes de piel de lobo gris que cae por la espalda en pico, sin cuello, piernas cortas y abiertas, los brazos que no llegan a cerrarse. El casco redondo con su cresta remachada, el protector de nariz y dos cuernos cortos de hueso gastado, desparejos. A contraluz no se confunde con ninguno, y menos con el templario.
2. **La cara**: ojos hundidos y claros debajo del casco, nariz ancha, y la barba larga castaña con canas, trenzada a los lados con anillas de plomo, que le llega al pecho **y se mueve con él**. Sin casco (el ropero se lo quita) tiene que aguantar el primer plano al lado del monje.
3. **La piel de lobo**: pelo de verdad, gris en la punta y oscuro en la raíz, mechones con peso, mojada en los bordes, con nieve si está nevando. No una alfombra ni púas.
4. **Los brazos desnudos**: músculo debajo de grasa, venas, cicatrices, y tatuajes azules gastados de nudos del norte (propios, nada de runas de catálogo). Muñequeras de cuero con sogas.
5. **El torso**: cuero grueso con relleno de piel cosido a mano, correas cruzadas con colmillos y huesos, el cinto ancho de tres hebillas, de él cuelgan huesos y un cuchillo. La falda de tiras de cuero y lana rotas, con el paño rojo seco adelante. Botas de piel atadas con soga, con barro.
6. **El hacha** larga de una mano y media, barbada, con el mango envuelto, mellada, sangre seca en el filo.
**Nada oscuro**: la hoja es oscura y el juego también, y a Rick no le gustan los héroes negros. La piel del lobo y los brazos son lo que lo saca del fondo. Mide la claridad media de su silueta en el Páramo de noche y en la nieve (`zona=a4_prueba`) al lado de la de la arcanista: entre nueve décimas y una vez y media. En la nieve, además, tiene que recortarse.

**Lo que haces** (los movimientos, el ropero y los poderes son de los que siguen):
1. `cuerpos/heroe_berserker.py` (y los archivos que hagan falta) y su `.c3d` con sus tres niveles, dentro del presupuesto.
2. Lo que se tiñe, en gris donde el contrato lo pide.
3. `quieto`, `caminar` y `correr` propios, para mirarlo vivo. **Camina como un oso**: el peso pasa entero de un pie al otro, la cadera va primero y los hombros contestan al revés y tarde, los brazos cuelgan separados, la cabeza baja y adelante. El hacha la arrastra con la cabeza cerca del piso. Al correr no es rápido, es imparable: inclinado, zancada corta y pesada, la piel que salta un tiempo después, el hacha atrás. Parado resopla, cambia el peso, aprieta el mango. Los pies clavados (di en las notas en qué cuadro cae cada pie).
4. Metido en el juego detrás de `window.__berserker3d` (en `heroes3d.ts`, `fichas.ts`, `SUPLENTE` de `actores.ts`), con lo que falte prestado, sin romper nada de los otros.

**Se aprueba** con: la hoja al lado del cuerpo de frente, de lado y de atrás; la cara de cerca, con casco y sin él; las manos con el hacha; los seis a contraluz; él al tamaño del juego en el Páramo de noche, en las Dunas y en la nieve; y andando en cuatro rumbos. Si al tapar los carteles alguien no dice «es el de la hoja», no está.
Láminas en `/tmp/w/acto3d/berserker/`. Puerto 5370. Notas: una sección «El berserker» en `notas/acto1_3d_heroes.md` con lo que tiene que saber quien haga los movimientos.
