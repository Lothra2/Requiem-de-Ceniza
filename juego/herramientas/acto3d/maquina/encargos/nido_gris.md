# Encargo: El Nido de la Araña (`a3_nido`), el plano en gris

Lee primero y nada más: `/tmp/w/acto3d/encargos/comun.md`; en `notas/plan_3d.md` «Qué es AAA para Rick», «Cómo tiene que verse» y la fila del Nido en la Ronda 1; en `notas/acto3_3d.md` «La Selva» hasta «Lo medido» (el molde de cómo se hace y se prueba); y en `notas/acto1_3d_mapas.md` cómo se dibuja un plano y una cueva. Definición en `juego/src/mundo/actos.ts` (`a3_nido`, y su misión `m3_tunde` con su decisión): ids, salidas, entradas y textos no se tocan.

**La idea: todo está atado.** Los hilos no son adorno: cada uno va de algo a algo. Tiemblan y avisan, y alguien adentro canta una canción de cuna con la voz de otro.

**Lo que hace pensar, que es la tierra entera** (es la semilla, mejórala):
- **Leer los hilos.** El que tiembla tiene algo vivo en la otra punta. El flojo está suelto. El tenso sostiene algo. Pisar uno llama a las que están de ese lado (y se ve el temblor correr hasta allá). Cortarlo suelta lo que cuelga: una piedra, un puente, un capullo. Antes de tocar se puede mirar a dónde va.
- **Cortar o quemar.** El fuego corre por la seda y limpia una sala en tres segundos. Pero en los capullos hay marineros de Oyá, y algunos siguen vivos: se los oye tararear. Quemar es rápido y cuesta gente. Cortar es lento y te expone. Nadie te lo dice: se oye, y se ve el que respira. Los que bajaste vivos aparecen después en el Muelle (`historia` de la partida, campo opcional nuevo), cada uno con su línea. Con cualquiera de los dos se llega.
- **La que te está tejiendo.** En cada sala hay una figura de seda a medio hacer. La primera es un bulto. La segunda tiene tu altura. La tercera ya tiene tu arma y tu forma de pararte, con lo que llevas puesto hoy. La última está terminada, sin cara. Nadie la nombra. En la sala de la Tejedora, ella la mueve con sus hilos contra ti, con tus propios golpes, y se cae como un trapo si le cortas los hilos de arriba.
- **La canción de cuna** se oye más fuerte por el camino bueno. Quien escucha no se pierde.

**El mapa**: cueva alta y honda, de arriba hacia abajo, para explorar (mira cuánto se pisa en los Escarabajos y no bajes de ahí). Se camina también por encima de la tela: puentes de seda que ceden y se mecen. Un hoyo en el medio, sin fondo a la vista, que se rodea cada vez más abajo, y desde arriba ya se ve, chiquita, la luz de la sala final. Atajos que se abren cortando desde un lado. Cinco o seis rincones que premian al que mira y dos secretos (van solo en el código, con «no contárselo a Rick»). Lugares con nombre en español e inglés.
**Conexión**: la canción de cuna es la de la gente de Yhuantl y es la misma de la Madre Ciénaga (`jefe_madre.ts`, su nana). La Hondonada de los Hilos de la Selva es la otra cara de esta boca, y la Madre del Pozo del acto 1 es hermana de esta.

**La ficha**, antes de dibujar: qué decide el que juega, qué le cuesta y por qué volvería.

**Lo que entregas**: `mapas/a3_nido.ts`, `guion_nido.ts` (los hilos, el temblor, el fuego que corre, los capullos, la figura de seda, la sala de ella), las medidas en su archivo, en gris y detrás de `__acto3`, con cuerpos prestados (`arana_cueva` y `arana_reina` ya tienen el suyo). Los hilos, con `lianas3d.ts`, que ya ata dos puntas y cuelga con peso. La figura de seda usa el cuerpo del héroe con otra piel: pregunta antes de cargar otro. Cuida el teléfono: los hilos van en lotes.
Un bot que lo recorre cortando y otro quemando, que llega a la Tejedora y la pelea: nadie encerrado, todo se alcanza, cuánto tarda cada uno y cuántos marineros salva. Lámina del plano con sus hilos y otra con seis momentos, en `/tmp/w/acto3d/nido/`. Puerto 5332. Notas: «El Nido» en `notas/acto3_3d.md`, con lo que le toca al que lo vista.
