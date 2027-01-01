# Encargo: la fe del templario, que dé gusto usarla

Lee primero y nada más: `/tmp/w/acto3d/encargos/comun.md`; en `notas/plan_3d.md` «Qué es AAA para Rick»; en `notas/acto1_3d_heroes.md` «La fe del templario» y «Los poderes del templario» (la espada). Mira una vez `/tmp/w/acto3d/templario_c/LAMINA_noche.png` y `LAMINA_cielo_dia.png`.

Las ideas están aprobadas y se quedan: el sol por una rendija, el vitral que se monta lámina a lámina, el cielo que se abre de noche, la ceniza que florece. Lo que falta es **espectáculo**. Alguien que no conoce el juego las miró y les puso de 3 a 7 de 10: «casi todo es dorado pálido sobre un mundo dorado pálido y los enemigos casi no se enteran». Rick pide poderes que sorprendan, brutales, y tiene razón. El daño, el alcance y a quién le toca no se mueven (son de `mundo.ts`).

**Cuatro reglas para los siete:**
1. **El momento del impacto manda.** En el cuadro en que pega: núcleo blanco corto y duro, un borde que lo separa del fondo (el plomo del vitral: oscuro), y el color alrededor. Un cuadro o dos, y se va.
2. **Su color no es el dorado pálido: es el vitral.** Azul cobalto, rubí y ámbar, saturados, con el blanco adentro y el plomo por fuera. Es lo que ya se recuerda de él (la égida azul fue lo que más gustó). En la hierba de noche y en la arena de día se tiene que recortar igual.
3. **El que lo recibe se entera.** Sale volando, cae de espaldas, queda clavado, se quema, se arrodilla de verdad. Mide cuánto se mueve: si en la tira quieta no se nota, no sirve. El más débil vuela, el grande se dobla y arrastra los pies, el jefe acusa el golpe sin moverse del sitio.
4. **Deja huella.** Quemado, surco, vidrio roto en el piso, grieta con brasa. Unos segundos, y se va.
Y para los dos grandes (Cielo abierto y la Campana), **el mundo se aparta**: por un cuarto de segundo lo de alrededor baja de luz (la tarjeta ya sabe: mira `aire` y `expo` en `luz.ts` y cómo lo hace la sentencia), de día también, y ahí entra lo suyo.

**Uno por uno:**
- **Embate de escudo** (4): destello en el choque con la forma de la cruz del escudo, polvo hacia adelante, y el otro sale despedido dando la vuelta. Contra una pared, la pared se raja y suelta piedra.
- **Mazo de la vigilia** (5): el doble de presencia. Una estela de bronce y cobalto que se queda colgada en el aire lo que dura media vuelta, chispas donde pega, y el que recibe sale de lado. Hacia el nivel 10 lo acompañan dos más chicos (se ven, no pegan de más). Al acabar cae de verdad: se clava y raja la tierra.
- **Rezo de alivio** (5): una claridad de colores que sube por él desde la rodilla hasta el yelmo, y a su paso las heridas se cierran. Que se entienda que curó sin mirar la barra.
- **Saeta de fe** (4): la rendija es una raya parada, no un plato. El rayo cruza la pantalla, blanco adentro y cobalto y ámbar en los bordes, atraviesa a los que le tocan y al último lo clava contra lo que tenga detrás.
- **Campana de penitencia** (6): que se vea la campana. Un golpe de badajo, medio segundo de bronce entero con su borde oscuro, grande, sobre él, y se deshace en la ola que ya tienes. Bajo techo y a cielo abierto.
- **Égida del alba** (6): que no se vaya al amarillo. Cada golpe destella en la lámina que lo recibe, el que pegó rebota, y cuando se acaba (o cuando se rompe) estalla hacia afuera en vidrios que se clavan en el piso.
- **Cielo abierto** (7 de noche, 3 de día): el mejor, y de día no existe. Se oscurece, se abre, y las columnas caen con canto duro, una tras otra, con un golpe seco cada una: los enemigos vuelan, queda el redondel quemado con la brasa viva unos segundos. De día tiene que ser tan grande como de noche.
- Las pasivas quedan como están.

**Cuidado con**: el blanco quemado (nunca más del 10 % del cuadro, mídelo como siempre), el héroe que no se pierde adentro de lo suyo, los aros (ninguno), y el iPhone (16 texturas, y en el teléfono la mitad de chispas y vidrios, no menos impacto).

**Se aprueba** con una tira de seis cuadros por poder, en el Páramo de noche y en las Dunas de día, con cuatro enemigos alrededor de tamaños distintos, a 450 px de ancho cada cuadro y sin textos: **se la doy yo a alguien que no sabe nada, y pasa con 7 o más en los siete y 8 en la Campana y el Cielo.** Deja esas tiras en `/tmp/w/acto3d/templario_d/`, una imagen por poder (`embate.png`, `mazo.png`, `rezo.png`, `saeta.png`, `campana.png`, `egida.png`, `cielo_noche.png`, `cielo_dia.png`). Además 100 poderes al azar en modo teléfono sin un error, `limites.cjs movil` con él, y cuánto cuesta por cuadro contra lo de ahora. Los sonidos que cambien de peso, más graves y con su golpe. Bandera `__fePalida` (la de hoy). Puerto 5325. Notas: pon al día «La fe del templario».
