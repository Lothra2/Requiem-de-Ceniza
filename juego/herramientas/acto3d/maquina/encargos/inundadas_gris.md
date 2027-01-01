# Encargo: Las Cavernas Inundadas (`a3_inundadas`), el plano en gris

Lee primero y nada más: `/tmp/w/acto3d/encargos/comun.md`; en `notas/plan_3d.md` «Qué es AAA para Rick», «Cómo tiene que verse» y la fila de las Inundadas en la Ronda 1; en `notas/acto3_3d.md` «La Selva» hasta «Lo medido» (el molde de cómo se hace y se prueba) y «El agua viva» entera; y en `notas/acto1_3d_mapas.md` cómo se dibuja un plano y una cueva. Definición en `juego/src/mundo/actos.ts` (`a3_inundadas`, y su misión `m3_ixel`): ids, salidas, entradas y textos no se tocan.

**La idea: la campana mueve el agua.** Un trol le robó a Ixel la campana de vísperas de Santa Oria y la lleva colgada del cuello. Cada vez que suena, la cueva entera sube o baja. Se oye desde cualquier parte, lejos o cerca, y se aprende a pelear y a cruzar con esa marea.

**Lo que hace pensar, que es la tierra entera** (es la semilla, mejórala):
- **Tres aguas**: baja, media y alta. Con la baja se abren las galerías del fondo y se ve lo que se ahogó acá, acostado en el barro. Con la alta flotan los troncos, las canoas y los muertos, y se llega a las cornisas. Ninguna sirve para todo, y lo que ves con una te dice a dónde ir con otra.
- **La piedra también suena.** Hay cuatro o cinco coladas de piedra que son campanas: se les pega con el golpe de siempre y cantan. Las largas cantan grave y llaman el agua hacia abajo, las cortas cantan agudo y la suben. No se explica: se ve el anillo que corre por el agua, se ve la raya mojada de la pared, y Bocaferro te lo enseña cada vez que camina.
- **Los ahogados son del agua**: con la baja están tirados en el fondo y los cuentas antes de pelear. Cuando sube, se paran. El que mira antes de tocar elige cuántos le salen.
- Equivocarse moja, empuja o despierta, y nunca encierra: siempre hay salida a pie con cualquiera de las tres.
- **Bocaferro**: la sala suya se pelea distinto con cada agua. Con la alta es lento y los ahogados te rodean, con la baja te embiste y está solo. Su campana la mueve él, y las piedras de la sala la mueves tú. El que lo entendió pelea con el agua de su lado. La lógica del jefe (`trol_pantano` con nombre propio) se queda: lo nuevo es el guion de la sala.

**El mapa**: grande, para explorar (mira cuánto se pisa en los Escarabajos y no bajes de ahí), con **tres alturas que se ven entre ellas**: desde una cornisa se ve la galería del fondo que todavía está tapada. Una sala grande como una catedral, con un hoyo en el techo por donde cae la lluvia y una sola columna de luz: ahí se entiende todo. Atajos que solo abren con una de las aguas y quedan abiertos. Cinco o seis rincones que premian al que volvió con otra marea, y dos secretos (van solo en el código, con «no contárselo a Rick»). Lugares con nombre en español e inglés.
**Conexión**: la campana es la que falta en Santa Oria, y su nota es la que suena en la hora del acto 1 (`guion_hora.ts`): que sea la misma. La Garganta de la Selva es la otra cara de esta boca.

**La ficha**, antes de dibujar: qué decide el que juega, qué le cuesta y por qué volvería.

**Lo que entregas**: `mapas/a3_inundadas.ts`, `guion_inundadas.ts` (la marea, las piedras que suenan, lo que flota, los ahogados, la sala del jefe), las medidas en su archivo, en gris y detrás de `__acto3`, con cuerpos prestados. Usa `nivel_agua.ts` (`Crecida`, `Asoma`), `AguaViva` y el cruce de alturas de la Selva. Cuida el teléfono: una sola agua grande a la vez.
Un bot que la recorre con las tres aguas, toca las piedras y pelea con Bocaferro: nadie encerrado con ninguna marea, todo se alcanza, y cuánto tarda el que entiende y el que no. Lámina del plano con cada agua y otra con seis momentos, en `/tmp/w/acto3d/inundadas/`. Puerto 5331. Notas: «Las Inundadas» en `notas/acto3_3d.md`, con lo que le toca al que la vista.
