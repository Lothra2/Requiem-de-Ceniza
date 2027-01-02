# Rick, no leas esto todavía: cuenta las sorpresas del acto 4

(2 de enero de 2027. El diseño del acto 4, «El invierno de Hrimgard», antes de dibujar nada. Quien construya una tierra lee «Lo que vale para todo el acto» y su tierra, y nada más. A Rick no se le cuentan las leyes ni los secretos, ni en el chat ni en los commits.)

## Lo que vale para todo el acto

**El tema, en una línea del propio juego**: «El calor es prestado y se devuelve dándolo» (lo decía Eirik, lo repite Vigdis en `piedra.ts`). En el norte todos tienen a alguien bajo el hielo que los vuelve tibios de esperar. Cada tierra pregunta lo mismo de otra manera: qué
haces con el calor que llevas.

**El personaje es el frío: lo que se congela se queda como estaba.** El 1 es noche, lluvia y barro. El 2 es sol y sombra. El 3 es agua que crece. El 4 es lo contrario de la selva: **todo está quieto, todo está guardado y todo se ve por dentro**. Silencio, y después viento.

**El verbo del acto: quedarte.** Llevas una brasa. Si te quedas quieto al lado de algo helado, lo calientas: la escarcha se abre en un claro, lo de adentro se ve, lo trabado se suelta. Cuesta un poco de vida (baja despacio hasta un cuarto y vuelve sola) y **lo que calentaste queda tibio para siempre**. Es lo
opuesto de correr y pegar, no sale en ningún cartel, y sirve en las nueve tierras para cosas distintas. `mundo3d/calor3d.ts`.

**Cómo se aprende, sin texto**: el petirrojo. Está en la nieve de la puerta del Fortín, duro como una piedra, con la pechera roja. Es el único rojo del acto que no es sangre. Si te paras a su lado, tiembla, se sacude y vuela. Después aparece, de vez en cuando, posado en algo que se puede calentar, y no en todo. Nunca
señala un camino ni una misión. Viejo cuento del norte que alguien del Fortín cuenta una sola vez: le llevó el fuego a la gente en el pico y por eso tiene el pecho quemado. Si no lo calentaste, sigue ahí cada vez que vuelves. En la película del cierre está posado en la corona.

**El aliento (un secreto de la historia, en los commits «un detalle de la historia»)**: en este frío todo lo vivo echa vapor por la boca. Los vecinos, los perros, los bandidos, Thor. Los muertos no. **Tú tampoco. Y el niño de la nieve tampoco.** Nadie lo dice nunca. Los perros del Fortín no ladran cuando pasas: se paran y te miran la boca. Se
junta con «La piedra boca abajo» (`juego/src/mundo/piedra.ts`) y con lo que dice Vigdis cuando te da la mano: «Tibia. No me importa de dónde sale.» Solo echas aliento en un sitio, y dura un instante: sentado en el trono de Hjaldur.

**Luz y color**: nieve azul en la sombra y dorada donde hay fuego, pizarra negra, madera vieja, hielo verde de botella en lo hondo. Nada de blanco plano: que no se parezca a las Dunas. El día del acto es una sola tarde larga que se hace noche: el Fortín a la hora azul, los Picos con el último sol rasante (sombras de cien
pasos), el Glaciar con la ventisca y el cielo verde, la Grieta y las Cuevas con luz que baja por dentro del hielo, el Trono con la aurora entera. El cielo no se ve desde arriba: se ve su luz pasando despacio por la nieve y reflejada en el hielo.

**Sonido**: la nieve apaga todo. Pasos que crujen, un viento con nota, hielo que truena lejos. La montaña canta (`m4_paso`) y es la nana de Vesperio (`coro3d.ts`), cada vez más clara a medida que se sube.

**El motor nuevo** (del coordinador, antes que las tierras): `nieve3d.ts` (huellas de cada uno que se quedan en todo el mapa, surco con borde, brillo de cristal, se derrite con fuego y con sangre tibia, el viento la barre y la junta), `hielo3d.ts` (se ve por dentro: grietas, burbujas, lo que hay abajo, se
raja con el golpe), `viento3d.ts` (un campo que empuja nieve, capas, flechas, fuego y cuerpos), escarcha que trepa por cualquier cosa, aliento, aurora y `calor3d.ts`. En el teléfono, barato desde el primer día.

**Lo que no**: medidor de frío, tormenta que te quita vida por estar afuera, cuevas celestes de catálogo, cristales de colores en fila, osos polares, vikingos con cuernos, carámbanos que caen como trampa de siempre, resbalar sin querer. La gente de Hrimgard es propia: pizarra, tripa de foca, trenzas con plomos, muertos boca
abajo.

## Las nueve tierras

| tierra | el verbo | la ley, que nunca se dice |
|---|---|---|
| Fortín de Vel | recordar | Cada casa le guarda el puesto a alguien |
| Picos de Hrimgard | leer | Unas huellas que se terminan, se terminan en alguien |
| los Socavones | pesar | Aquí nada se abre a la fuerza, se abre con peso |
| la Veta Madre | llamar | El que cava es ciego y va hacia donde oye |
| Paso del Glaciar | tapar | El viento sale de bocas, y las bocas se tapan |
| Cripta del Rey Bárbaro | mandar | El que mueve la mesa mueve la sala |
| Grieta Glaciar | mirar hacia arriba | El que busca mira siempre hacia adelante |
| Cuevas del Aliento | ser mirado | Las caras miran lo que se mueve |
| Trono de Hjaldur | sentarse | Mientras haya alguien sentado, nadie se mueve |

### El Fortín de Vel (`a4_fortin`), el pueblo
«Muros de hielo, perros que no ladran y una jarla que no duerme. Aquí a los muertos los entierran boca abajo.»
- **Lo que se juega**: en cada casa hay un puesto servido de más, con el plato tibio, y en la empalizada que mira a la montaña una lámpara prendida por cada uno que falta. Lo que averiguas o traes cambia eso: una lámpara se apaga, una silla se guarda, otra se usa por fin. El pueblo se va poniendo más oscuro y más en
paz, o más lleno, según lo que hiciste. Nadie te da las gracias con un cartel: te sirven el plato.
- **Lo que hace pensar**: hay una lámpara de la que nadie habla. Si preguntas, cambian de tema. La prende el niño de la nieve todas las noches, y es la tuya.
- **El sitio**: un puerto chico con el barco de Oyá apretado entre placas de hielo, una calle que sube entre paredes de turba y hielo cortado, la sala larga de la jarla con su fuego de punta a punta, la fragua de Hakon, la casa de Vigdis con el piso de donde se oyen los pasos de Eirik, el camposanto de piedras talladas por la nuca, y la
puerta norte. Sigrun nunca se sienta: su silla está tapada con una manta desde que el rey se levantó.
- **Memorable**: de noche, con las nueve lámparas contra la montaña negra.
- **Gente**: Sigrun, Vigdis, Hakon, el niño de la nieve, Ysolde, Hald y seis vecinos con su oficio (la que corta hielo, dos que curan tripa, el de los perros, una vieja que teje el nombre de los que faltan, un muchacho que mira el camino). Las pisadas del niño aparecen cada noche en otra puerta.

### Los Picos de Hrimgard (`a4_picos`), la montaña de los jarls
«El frío corta. En la nieve hay pisadas de niño, descalzo.»
- **Lo que se juega**: la nieve guarda lo que pasó anoche y se puede leer. Siete exploradores subieron en fila: más adelante son seis, después cinco. **Donde unas huellas se terminan, hay alguien abajo**: a veces un cofre, a veces uno que se para cuando pasas. Quien lee nunca cae en una emboscada. Quien no lee cae en
todas. Las tuyas también quedan, toda la partida.
- **Lo que hace pensar**: las hay que van para atrás (el que quiso engañar), las que de pronto pesan más (iba cargando a otro), las del niño, que no hunden. Y una fila de las tuyas, con tu misma bota, en un sitio donde nunca estuviste: es el que te estudia (`estudia3d.ts`).
- **El viento** borra las crestas cada tanto, a la vista: lo que se quiere leer se lee antes.
- **El mapa**: el más abierto del acto, en tres alturas, con el sol rasante. Túmulos boca abajo, el vigía del jarl que miró trescientos inviernos, los que intentaron la puerta (las tres pistas de `m4_sangre`), la boca de las Minas. Una cornisa que se puede tirar abajo encima de un grupo.
- **Memorable**: llegar a la cumbre y ver abajo, entera, la línea de tu propio camino.

### Las Minas de los Gigantes: los Socavones (`a4_minas1`)
«Herramientas del tamaño de un hombre. Los gigantes cavaban buscando algo.»
- **Lo que se juega**: todo está hecho para alguien diez veces más grande, así que nada cede a la fuerza: cede al peso. Una balanza enorme parte el mapa: un plato es un piso entero, y cuando uno baja el otro sube. Pesan las piedras, el agua, el mineral, los muertos y los vivos: atrae a tres escarchados al plato y subes tú.
Cortas la soga con ellos encima y bajan solos.
- **Lo que hace pensar**: tú casi no pesas. Menos de lo que deberías (no hace falta decir por qué).
- **El sitio**: se camina por encima de un banco de trabajo, por dentro de un farol, por el borde de una cuchara. Un guante de gigante donde duermen murciélagos. Nunca se ve a los gigantes vivos: se ven los huecos que dejaron.
- **Sigrid** (`m4t_loba`): que no descanse a oscuras. La luz de los faroles de gigante se mueve con las balanzas, así que su camino lo dibujas tú.
- **Memorable**: la primera vez que el piso entero baja y del otro lado del abismo sube otro, con gente encima.

### La Veta Madre (`a4_minas2`), Ymrak, el que Cava
«La veta brilla roja. No es hierro.» «Hacía trescientos inviernos que no sentía las manos.»
- **Lo que se juega**: Ymrak es ciego y cava hacia donde oye. Lleva el corazón del niño colgado del pecho y **se lo ve moverse por dentro de la roca**: una luz roja que late detrás de la pared. Hay campanas, yunques y tambores de piedra: donde golpeas, él viene y abre un túnel que se queda. El mapa lo haces tú
llamándolo. Cada vez que viene, llega más rápido.
- **Lo que hace pensar**: también oye pelear. Y oye tu brasa, que late igual.
- **La pelea**: entre golpe y golpe se calienta las manos con el corazón. Es cuando se le puede pegar, y es cuando da pena. Al morir, las manos se quedan cerradas alrededor de la piedra.
- **Memorable**: la pared que se enrojece, late, y revienta.

### El Paso del Glaciar (`a4_glaciar`)
«El viento canta un nombre. Es el tuyo.»
- **Lo que se juega**: el viento sale de cinco bocas, cabezas de jarl talladas en la roca con la boca abierta, y cada una canta su nota. Con una lona, una puerta o una avalancha se tapa una boca o se le tuerce el soplo. Lo que barre queda limpio (un puente, una escalera) y lo que junta queda enterrado. Llevas el viento de
espaldas y corres más, saltas más lejos y tus flechas vuelan. De frente, al revés. El fuego va con él.
- **Lo que hace pensar**: la canción cambia con cada boca que tapas. Hay un solo sitio donde no sopla nunca, y ahí está escondido el que huyó (Ulfar, `m4s_desertor`).
- **Memorable**: el barco preso en el hielo. Si le izas la vela con el viento justo, **navega por el glaciar** y parte el hielo de la puerta de las Cuevas.
- **El hilo** (`secreto_hilo.md`): la palabra del acto va aquí, con viento y nieve.
- Bocas de la Cripta, la Grieta y las Cuevas.

### La Cripta del Rey Bárbaro (`a4_barbaro`), Hrodulf, el Rey de Pie
«Un rey enterrado con su ejército, de pie, mirando a la puerta.»
- **Lo que se juega**: en la antesala hay una mesa de guerra con la sala en miniatura y el ejército en plomo. La llamita que se mueve eres tú. **Si corres una figura, corre esa fila entera en la sala**, doscientos muertos que marchan a la vez. Cada vez que mueves, el rey mueve. No hay reloj: es él contra ti, y
quiere jugar.
- **Lo que hace pensar**: es su última batalla, y la perdió por una sola jugada. Si la juegas bien, baja solo, sin su ejército, y te saluda. Si entras a las malas, se despiertan todos.
- **Memorable**: abrir la puerta y que doscientas caras ya te estén mirando.

### La Grieta Glaciar (`a4_grieta`), Eirik el Fiel
«El hielo es tan claro que ves a los que cayeron antes que tú.»
- **Lo que se juega**: dos pisos separados por hielo transparente. Desde arriba se ve a Eirik caminando abajo, veinte inviernos, siempre el mismo camino, llamando. Lo que haces arriba pasa abajo: una hoguera abre un hueco, un golpe deja caer un pedazo sobre quien esté. Después bajas, y al mirar el techo ves tus propias pisadas por debajo.
- **Lo que hace pensar**: los dos hijos están en el hielo del techo, justo encima de donde él pasa. Los busca mirando hacia adelante. **Nunca miró hacia arriba.** Desde arriba tú los ves el primer minuto, y quizá no entiendes lo que ves.
- **La pelea**: se gana a golpes, o se logra que mire (una luz, el cascabel del trineo, quedarte quieto calentando el hielo encima de ellos). Si miró, en la última parte baja la espada y se sienta debajo. Vigdis lo sabe por cómo dejaron de oírse los pasos.
- Las runas del deshielo (`m4t_runas`).

### Las Cuevas del Aliento Helado (`a4_hielo1`)
«En el hielo hay caras. Te siguen con los ojos.» «Si hay caras en el hielo, no las mires mucho.»
- **Lo que se juega**: las caras miran lo que se mueve. Si todas miran detrás de ti, hay algo detrás de ti. Dicen dónde están los que no se ven, y una que mira siempre al mismo rincón dice dónde hay una puerta. La cueva respira: cada tanto sale el frío en una pared blanca que cruza la sala y **congela tres segundos todo lo que
esté al descubierto**, también a ellos. Después las caras quedan tapadas de escarcha y hay que limpiarlas quedándote.
- **Lo que hace pensar**: si te quedas mucho mirando una, el hielo empieza a tener tu cara. Hay una sola cara que no te mira nunca.
- **Los abrazados** (`m4s_abrazados`): los hijos de Hakon y su mujer. La cara que está del otro lado es la de ella.
- **Vesperio** (`HERALDO`): cuando aparece, todas las caras lo miran a él. Después, todas a la vez, cierran los ojos.

### El Trono de Hjaldur (`a4_hielo2`)
«Un trono vacío. Una corona en el suelo.»
- **Lo que se juega**: el trono es lo primero que se ve, vacío, en medio de la sala. La guardia juró quedarse de pie a su lado, y ahí está, trescientos inviernos después. **Puedes sentarte.** Mientras hay alguien sentado nadie se mueve, el viento se calla y las puertas del rey se abren. Y el hielo te empieza a subir por las
piernas. Cuando te paras, la montaña vuelve a cantar.
- **Lo que hace pensar**: hay que cruzar la sala con alguien sentado, y tú no puedes estar en dos sitios. ¿Quién se sienta? (La corona sola los hace dudar un rato. El guardia que no quebró el juramento se ofrece. Ulfar, si lo trajiste, vuelve.)
- **La pelea** (`jefe_hjaldur.ts`, los números no cambian): el último golpe lo sienta. «Hjaldur se sentó otra vez. Esta vez no se levantó.»
- **Memorable**: el silencio cuando te sientas.

## El motor del frío: cómo se pide y qué hace (2 ene 2027)
Una tierra es nevada si su tema lleva `nieve` (`temas3d.ts`, `DeNieve`). Con eso los programas del piso, de las piezas y de los cuerpos llevan `#define NIEVA` (`clima.nieva` en `materia.ts`, se pone antes de armar nada): **los de los otros actos salen letra por letra iguales**. La muestra entera es
`mapas/a4_prueba.ts`: se abre en el banco con `zona=a4_prueba`, y con `__horaN` en 0 (la hora azul), 1 (el último sol rasante) o 2 (la noche con aurora).

| qué | dónde | cómo se pide |
|---|---|---|
| **la nieve del piso** | `nieve_glsl.ts` (`NIEVE_SUELO`) | `nieve: { capas: [0], bajo: 2, hielo: [5], viento: 24, placas, corre, destella }`. `capas` son los huecos de pintura que son nieve, `bajo` lo que asoma donde se derrite o la cuesta es muy parada. Trae las placas que talla el viento, el polvo hondo, el brillo de cristal, la sangre que cala y se corre en rosa |
| **las huellas que se quedan** | `rastro3d.ts` | solas: todo el que pisa marca, en la tierra entera, y siguen ahí al salir y volver mientras dure la visita. Lo caminado de antes: `p.extra.rastros: Caminata[]` (por dónde, qué pie, cada cuánto, cuánto hunde, para atrás, borracho). `M.nieve.rastro.cerca(x, z, r)` las lee, `.barre(x, z, r)` las tapa |
| **el hielo que se ve por dentro** | `nieve_glsl.ts`, `hielo` | los huecos de `hielo` se pintan en cuentas: hondura, rajas a tramos que bajan, burbujas, escarcha a manchas y reflejo. `adentro` dice cuánta luz guarda |
| **la nieve en las cosas** | `NEVADA_PIEZA` | `posa`, `desde` (qué inclinación) y `pega` (del lado del viento). Lo que tiene fuego a menos de una celda o está tibio, no. Una pieza se pone tibia con `M.pz.pon(n, 3, 0.4)` |
| **los hombros y los muertos** | `nieve3d.ts` | sola: al que se queda quieto se le junta y la pierde al moverse. A los muertos los va tapando |
| **lo que cae y lo que corre** | `Copos`, `Velos` | `cae`, `corre`. En vivo, `M.nieve.cae` y `M.nieve.fuerza` (una ventisca es subir las dos) |
| **alrededor del fuego** | `derrite()` | sola: piso mojado y el borde en aguanieve |
| **el aliento** | `respira()` en `nieve3d.ts` | sola, y es un detalle de la historia: leer «El aliento» más arriba y no tocarlo |
| **la aurora** | `luz.ts`, `Ambiente.aurora` | 0,5 a 0,7 de noche cerrada. Cortinas verdes con cola violeta que pasan por el piso y se ven en el hielo |
| **la luz** | `luzNorte(A, hora)` en `a4_prueba.ts` | es el punto de partida: la nieve devuelve casi todo, así que el ojo se cierra y lo que dibuja es la sombra azul. `mia` (0,42) baja la luz que lleva uno |
| **dar calor** | `calor3d.ts` | `M.calor.pon({ id, x, z, r, tarda, pieza: true, mientras, hecho })` o `p.mec('tibio', ...)` en el plano. Queda en la partida (`visto3d`, `tibio:<id>`) |

**Pinturas nuevas** (`suelos_hrimgard.py`): nieve, nieve_sucia (por donde pasa la gente), pizarra, turba_helada, lajas_vel, hielo, roca_pizarra (el farallón, con repisas de nieve y colmillos de hielo), turba_muro, tablas_negras, hielo_cortado, piedra_seca y cuero_foca. Las que usa cada quien se dicen en `capas`.
**Banderas**: `__sinHuellas`, `__sinNevada`, `__sinCopos`, `__sinAliento`, `__sinAurora`, `__sinCalor`.
**Medido** en modo teléfono con `ms.cjs`: lo nuevo cuesta un 5 % (220 contra 213 ms en la tarjeta de mentira), y esa tierra pinta más rápido que el Camposanto (281). No suma ninguna textura a ningún programa: la lámina de las huellas es la misma de la arena. Los actos 1 y 2, mirados, iguales.
**Falta**: el campo de viento con bocas (el Glaciar), el piso de hielo con otro piso abajo (la Grieta) y la escarcha que trepa por el cuerpo (el Trono). Los hace quien levante esas tierras, sobre esto.

## Los cuerpos
- **Enemigos**: `escarchado` (tres siluetas: el que se quedó de pie, el que murió abrazando algo, el que gatea bajo la nieve), `gigante_helado` e Ymrak, `espectro`, `caballero_espectral` y Eirik, Hrodulf y su ejército (una sola malla repetida doscientas veces), lobos (ya hay).
- **Jefe**: Hjaldur, el de su retrato pintado, con escarcha que late en el pecho.
- **Gente**: `sigrun`, `vigdis`, `hakon`, `nino_nieve`, seis del Fortín, Ulfar, Sigrid. Perros de trineo (siete, del esqueleto de Thor con otro cuerpo). El petirrojo.

## Las tandas
1. **Motor, Fortín, Picos, los Socavones y la Veta**, y el berserker. Se publica.
2. **Glaciar, Cripta, Grieta** y el druida (tres cuerpos). Se publica.
3. **Cuevas, Trono, Hjaldur y la película.** Batería de los cuatro actos.
