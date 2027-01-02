# Encargo: el druida, primera parte: su cuerpo y su traje

Lee primero y nada más: `/tmp/w/acto3d/encargos/comun.md` y `ojos.md`; en `notas/plan_3d.md` «Qué es AAA para Rick»; en `notas/acto1_3d_heroes.md` de «El archivo de un héroe» a «Cómo se mira y se prueba» (el contrato: grupos, zonas, huesos, presupuesto) y «El berserker» entera (el último que se hizo: piel, pelo y tiras, con sus trampas y sus números). Es el personaje entero de un juego, en pantalla: la vara es parte de él, y nada se exporta ni se imprime.

Es el séptimo héroe. La vara son los seis que ya están (`juego/herramientas/acto3d/cuerpos/hero*`), con el mismo taller y los mismos nombres. Empieza por `heroe_berserker*.py`.

**Quién es.** Su hoja: `juego/herramientas/b3d/referencias/druida_hoja.jpg`. Mírala bien antes de tocar nada. Sus textos en `juego/src/datos/clases.ts` (busca `druida`: «Los árboles de su bosque empezaron a crecer hacia abajo. Vino a ver qué los llama») y su voz en `juego/hornear/voz/armar_lineas.py`. Un viejo que es más árbol que hombre, y lo sabe. No manda al bosque: le pide. **Lo que lo define es que está vivo por todas partes**: en él crecen cosas.

**Lo que la hoja dice, en orden de lo que más se ve** (a mitad de camino pon la hoja y el cuerpo en la misma pose, uno al lado del otro, y corrige antes de pulir):
1. **La silueta**: la cornamenta. Ancha como los hombros, de hueso claro, con musgo que cuelga y se mece. Después la capa, una pirámide de hojas que llega a las pantorrillas, rota abajo en puntas, y la vara más alta que él. A contraluz no se confunde con nadie, y menos con el berserker (ese es un bloque, este es un árbol).
2. **La cara**: ojos hundidos y tranquilos, frente de corteza, barba gris larga con trenzas de raíz, pelo que se mezcla con el musgo de la corona. Aguanta el primer plano al lado del monje.
3. **La capa de hojas**: hojas de verdad puestas como tejas, cada una con su nervio y su color (parda, cobre, verde viejo), plumas de búho, liquen. Se mueve en olas lentas y **suelta una hoja cada tanto**. No es una alfombra ni un montón de triángulos.
4. **La vara**: raíz retorcida que pisa como una garra, y arriba una jaula de ramas con una piedra verde adentro, con luz propia, chica y fría, que respira. La luz sale de ahí y de ningún otro lado.
5. **El cinto** de sogas con bolsas de semillas, dientes, hierbas colgadas. Muñequeras de soga, botas atadas con barro.
6. **Lo suyo, que no está en la hoja**: en una punta de la cornamenta, del lado de atrás, hay un nido chico con un pájaro dormido. Se despierta cuando él corre, se acomoda y se vuelve a dormir. Nadie lo dice.
**Nada oscuro**: la hoja es muy oscura y a Rick no le gustan los héroes negros. El hueso, la barba gris, el cobre de las hojas y el verde de la piedra lo sacan del fondo. Mide la claridad media de su silueta en el Páramo de noche, en la Selva (donde se puede perder: es verde sobre verde) y en la nieve (`zona=a4_prueba`) al lado de la de la arcanista: entre nueve décimas y una vez y media.

**Lo que haces** (los movimientos, las dos formas, el ropero y los poderes son de los que siguen):
1. `cuerpos/heroe_druida.py` (y los archivos que hagan falta) y su `.c3d` con sus tres niveles, dentro del presupuesto.
2. Lo que se tiñe, en gris donde el contrato lo pide.
3. `quieto`, `caminar` y `correr` propios. **Camina con tres pies**: la vara se planta cada dos pasos, adelante, y él pasa por ella. No tiene apuro. La cabeza casi no sube ni baja, por los cuernos. Al correr no corre: se deja ir, inclinado, la vara horizontal y **firme** en la mano baja, la capa que se abre como las alas de un búho y no hace ruido. Quieto se apoya en la vara con las dos manos, y a los diez segundos se le nota que escucha. Los pies clavados (di en las notas en qué cuadro cae cada pie y cada golpe de vara).
4. **Donde se queda quieto, algo brota**: pasto nuevo, una flor chica según la tierra (en la nieve, una flor de invierno; en la arena, un brote que se seca). Poquito, y se va cuando él se va. En la ceniza del Páramo es lo único que crece. (Un gancho en `hierba.ts` o lo que tengas a mano, barato.)
5. Metido en el juego detrás de `window.__druida3d` (en `heroes3d.ts`, `fichas.ts`, `SUPLENTE` de `actores.ts`), con lo que falte prestado, sin romper nada de los otros.

**Se aprueba** con: la hoja al lado del cuerpo de frente, de lado y de atrás; la cara de cerca; las manos con la vara; los siete a contraluz; él al tamaño del juego en el Páramo de noche, en la Selva y en la nieve; y andando en cuatro rumbos. Si al tapar los carteles alguien no dice «es el de la hoja», no está.
Láminas en `/tmp/w/acto3d/druida/`, cinco limpias en `/tmp/w/miradas/dr1/`. Puerto 5374. Notas: una sección «El druida» en `notas/acto1_3d_heroes.md` con lo que tiene que saber quien haga los movimientos y las dos formas (el lobo y el oso son **él**: el mismo gris, el mismo musgo, los mismos ojos tranquilos).

**Lo que Rick encontró probando al templario (2 de enero), para que no pase acá**: un arma suelta que se balancea hacia atrás, un cuerpo que se desplaza sin que los pies lo lleven, y pasos que suenan a lata. Deja escrito en las notas qué lleva encima que suene (hojas secas, semillas en la bolsa, madera contra piedra) para quien haga los sonidos.
