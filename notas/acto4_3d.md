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
- **El papá de Kari queda acá** (decidido en los Picos, 2 ene): allá se ve su noche entera en la nieve, sus huellas se van por la salida al Glaciar y se oyen de lejos sus dos notas graves. Es el mismo de `f_glaciar` (`actos.ts`), y quien levante esta tierra llama `trae(d, 'silbato')`.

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
- **Sentarse ahí ya está hecho** (2 ene 2027, `sentarse3d.ts`): cada héroe tiene sus tres movimientos en un asiento de alguien dos veces y media más grande (`trono_sube`, `trono`, `trono_baja`, en `cuerpos/sentarse/<heroe>_trono.bin`, de 83 a 132 KB, que solo se bajan cerca). Se sube de un brinco, con las manos atrás, y los pies no llegan al piso. El templario, tieso, la espada de plano en los muslos: se mira los pies que cuelgan y levanta la cabeza. La arcanista mece los pies sin darse cuenta, como cuando era chica, se da cuenta y los deja quietos. El monje cruza las piernas. El alquimista se echa atrás en las dos manos y le pega con los talones a la piedra hasta que se oye solo. La cazadora no se sienta: se posa en el borde, en cuclillas. Al berserker nunca algo le quedó grande: se mira los pies, resopla una risa corta y se queda callado. Para ponerlo: `M.asientos.pon({ id: 'trono', x, z, giro, alto: 1.12, fondo, ancho: 1.2, trono: true, de: 'piedra', al: (sentado, j) => {...} })`. `al` avisa cuándo se sentó y cuándo se paró (lo de la guardia que deja de moverse cuelga de ahí), y `M.asientos.fase` dice en qué anda. Al salir andando cae y pisa a los 0,3 s, sin arrastrar. Falta verlo en su tierra: se probó en el laboratorio sin navegador.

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
| **la luz** | `luzNorte(A, hora)` en `mapas/norte.ts` (con `CAPAS_NORTE`, las pinturas: lo que toda tierra nevada importa) | es el punto de partida: la nieve devuelve casi todo, así que el ojo se cierra y lo que dibuja es la sombra azul. `mia` (0,42) baja la luz que lleva uno |
| **dar calor** | `calor3d.ts` | `M.calor.pon({ id, x, z, r, tarda, pieza: true, mientras, hecho })` o `p.mec('tibio', ...)` en el plano. Queda en la partida (`visto3d`, `tibio:<id>`) |

**Pinturas nuevas** (`suelos_hrimgard.py`): nieve, nieve_sucia (por donde pasa la gente), pizarra, turba_helada, lajas_vel, hielo, roca_pizarra (el farallón, con repisas de nieve y colmillos de hielo), turba_muro, tablas_negras, hielo_cortado, piedra_seca y cuero_foca. Las que usa cada quien se dicen en `capas`.
**Banderas**: `__sinHuellas`, `__sinNevada`, `__sinCopos`, `__sinAliento`, `__sinAurora`, `__sinCalor`.
**Medido** en modo teléfono con `ms.cjs`: lo nuevo cuesta un 5 % (220 contra 213 ms en la tarjeta de mentira), y esa tierra pinta más rápido que el Camposanto (281). No suma ninguna textura a ningún programa: la lámina de las huellas es la misma de la arena. Los actos 1 y 2, mirados, iguales.
**El rebote de la nieve en los cuerpos** (2 ene, `devuelve` en `luz.ts`, puesto en `luzNorte`): la nieve llena el ojo y al lado todo cuerpo sale negro, sobre todo de espaldas. Lo que mira hacia uno recibe lo que el piso le devuelve, según la hora: 0,96 de día azul, 0,78 tibio al sol rasante, 0,3 a 0,45 de noche. Con 0,2 no se notaba. `__devuelve3d` lo multiplica para probar, `__sinRebote3d` lo quita.

**Falta**: el campo de viento con bocas (el Glaciar), el piso de hielo con otro piso abajo (la Grieta) y la escarcha que trepa por el cuerpo (el Trono). Los hace quien levante esas tierras, sobre esto.

## Los cuerpos
- **Enemigos**: `escarchado` (tres siluetas: el que se quedó de pie, el que murió abrazando algo, el que gatea bajo la nieve), `gigante_helado` e Ymrak, `espectro`, `caballero_espectral` y Eirik, Hrodulf y su ejército (una sola malla repetida doscientas veces), lobos (ya hay).
- **Jefe**: Hjaldur, el de su retrato pintado, con escarcha que late en el pecho.
- **Gente**: `sigrun`, `vigdis`, `hakon`, `nino_nieve`, seis del Fortín, Ulfar, Sigrid. Perros de trineo (siete, del esqueleto de Thor con otro cuerpo). El petirrojo.

## Las tandas
1. **Motor, Fortín, Picos, los Socavones y la Veta**, y el berserker. Se publica.
2. **Glaciar, Cripta, Grieta** y el druida (tres cuerpos). Se publica.
3. **Cuevas, Trono, Hjaldur y la película.** Batería de los cuatro actos.

## El Fortín (`a4_fortin`), vestido y cerrado (2 ene 2027)

**La idea que se recuerda: el pueblo tiene dos calles.** Cada casa está metida en la cuesta y tiene dos puertas. La de abajo da a la calle de adelante: trabajo, gente, nieve pisada. La otra es una trampa en el borde de atrás del techo, sale una altura más arriba y mira a la montaña: ahí está el banco, el plato y la lámpara. Así que hay
una calle para los que están y otra para los que faltan, las dos van del puerto a la puerta norte, y se tocan en los callejones. Nadie lo dice. Desde la calle de adelante se ven las lámparas por encima de los techos, y hay que buscar por dónde se sube.

**La ficha.**
- **Qué decide**: a quién le quita la espera. Los cuatro vecinos tienen en el banco la mitad de algo, y la otra mitad está en la montaña. Cuando la traes, la dejas en su banco o te callas.
- **Qué le cuesta**: decirlo apaga una luz del pueblo para siempre. Callarse deja la luz, y cada vez que pasas te preguntan. Calentar un plato es quedarse quieto casi cinco segundos.
- **Por qué volvería**: casi cada misión del acto cambia un banco (abajo, la tabla), los siete platos de la jarla dicen cuántos exploradores faltan por hallar, cada noche los pies descalzos terminan en otra puerta, y hay una décima lámpara.
- **Las cinco ideas más obvias de un pueblo nevado, ninguna usada**: el medidor de frío con hogueras para no morirse, la taberna de hidromiel con cuernos y barco dragón, el palacio de cristal celeste, la gran hoguera en medio de la plaza con todos alrededor, y la aldea de Navidad (chimeneas, pinos, muñecos, niños que patinan). Los únicos muñecos
  son diez, están escondidos y son otra cosa.

**La gramática de un banco** (se aprende mirando, no sale en ningún texto):

| lo que se ve | lo que quiere decir |
|---|---|
| banco barrido, plato que humea, lámpara | lo esperan |
| banco barrido, plato helado | lo esperan por costumbre. Quedarse al lado lo calienta para siempre, y esa casa empieza a hablarte en presente del que falta |
| plato boca abajo, lámpara apagada, banco adentro | ya saben (como a los muertos: boca abajo. En el camposanto cada piedra tiene su plato así, y es lo que enseña la palabra) |
| banco volcado, palo partido, nieve encima | nadie lo espera |
| alguien sentado, de espaldas, lámpara apagada | volvió |
| un plato con una velita en la puerta de **abajo** | ese te lo pusieron a ti. Quedarse al lado cura, y la primera vez en cada casa de las cuatro dejan algo |

El matrimonio que cura tripa la enseña peleando sin hablar: de noche él voltea el plato de la hija, antes de amanecer ella lo para y lo vuelve a servir.

**La décima** (lo que Rick tiene que encontrar solo). Está en la punta del muelle, es lo primero que se ve al llegar, y mira al mar: es el único banco que mira para el otro lado, hacia donde llega uno. Su palo es corto porque la prende un niño. Las señas, de la más fácil a la más difícil: el marinero dice que ya estaba prendida cuando
llegaron, si te paras ahí y después pasas por delante de los vecinos cada uno cambia de tema una vez, en la casa del aceite hay diez jarras y la última es chica y tiene una mano, el telar de Asa tiene diez tiras y una «amanece tejida», los pies descalzos salen siempre del muelle, y en el rincón del patio hay diez muñecos de nieve que miran a la
montaña menos uno, que mira al mar y lleva un palo violeta (vestido: la punta del arma del héroe, y su color). El que ya sabe leer un banco (vio seis y alguno cambió, `entiende()`) se queda ahí seis segundos y **se apaga sola, como cuando alguien vuelve**. Se calla el viento, la mirada sube hasta la empalizada y ahí arriba, en un palo corto
al lado de los nueve ganchos, queda prendida: ahora también sales a la montaña y te esperan. Antes de saber leer no pasa nada, a propósito.
- Si al niño le diste el corazón (`m4_nino`, 0), ya no hay quien la prenda: queda apagada y el plato helado. Quedarte ahí **se la prende tú a él**, y en el banco queda la nieve con forma de niño.
- Si la Marca se lo bebió (1), el plato está boca abajo, y es lo único del acto que no se calienta.
- La mirada de la llegada baja de la empalizada al barco, y la de este final sube del muelle a la empalizada: es la misma, al revés. No cambiar una sin la otra.

**Quién espera a quién, y qué lo cambia** (`fortin_puestos.ts`, `estados(d)`, solo cuenta: lo puede llamar cualquier tierra):

| puesto | quién | a quién | cambia con |
|---|---|---|---|
| `gemela` | Halla, la que corta hielo | a su gemela. Se ve en cada bloque y no sabe a cuál | `trae(d, 'peine')`: medio peine de hueso, los dientes finos. Cuevas del Aliento |
| `guante` | Una y Ketil, curan tripa | a la hija que bajó por hierro. «Yo le dije que fuera» | `trae(d, 'guante')`: de lana roja, el cordón cortado. Los Socavones |
| `perro` | Orm | a la Vieja, la perra que guiaba. En el piso, con correa | `trae(d, 'perro')`: viva, helada al lado de un explorador. Los Picos. Entra contigo y se sienta sola |
| `padre` | Kari, el que mira el camino | al papá, que salió a buscarlo a él | `trae(d, 'silbato')`: el grave. Es un escarchado que todavía lo busca. Picos o Glaciar, y que conteste de lejos las dos notas |
| `familia` | Hakon, en su casa (cuatro platos) | a su mujer y los tres hijos | `m4s_abrazados` |
| `sigrid` | Hakon, en la fragua | a su sobrina | `m4t_loba` (mientras va, la lámpara arde más) |
| `siete` | Sigrun, un banco largo | a los siete exploradores | `m4_paso` deja de servirse. `encuentra(d, 1..7)` voltea un plato por cada uno hallado, y con los siete se guarda |
| `eirik` | Vigdis | a Eirik | `m4_grieta`. Si ella se fue (`m4_sangre`), se hiela y arde a medias. Si se quedó, `m4_grieta` y `m4_rey` hechas, la vuelve a prender, para ti |
| `ulfar` | nadie | a Ulfar | `m4s_desertor`: el banco derecho, y él sentado de espaldas |
| `tuya` | el niño | | lo de arriba |

Aparte (`resto(d)`): la silla tapada de Sigrun y el banco de piedra del primer rey (`m4_rey`), la tumba tibia junto al fuego, la piedra sobre las runas y el niño dormido encima (`m4t_runas`, 1). `cuenta(d)` da luces, vueltos y platos boca abajo, para la película del cierre y para **los Picos: desde la cumbre se tienen que ver tantas lámparas como dejaste**.

**Quedarse, con el ratón.** El calor (`calor3d.ts`) no arrancaba si uno llegaba con un clic: el destino queda puesto al llegar y contaba como que seguía caminando. Arreglado para todas las tierras (2 ene).

**Las horas.** Tarde azul 200 s, silencio 3, la hora del plato 27, noche con aurora 116. El aviso es que **el yunque de Hakon se calla**: se oye en todo el pueblo, y cuando para, cada uno deja lo suyo, entra por la puerta de abajo, sale por la de atrás, sirve y mira la montaña. La primera vez espera a que uno esté en el patio y la mirada
camina por la calle de atrás: Vigdis, la jarla, Hakon, cada uno en su banco (con dar un paso vuelve). De noche cada uno mira una vez su lámpara, el niño baja a prender la suya (si uno está cerca de él no se mueve: espera a que mire para otro lado) y sus pisadas siguen hasta la puerta de alguien.

**El verbo, por orden.** La puerta de abajo tarda en abrir, y el petirrojo está ahí al lado: esperando se aprende. Vuela al banco de Halla, que se ve por encima del techo. Ese plato es el segundo. La escalera helada del patio (ahorra 58 celdas) y un bloque con algo adentro, en la cantera, son del que ya entendió. Y la puerta norte no cede: el
que no lo aprendió se queda parado delante, pensando, y se abre.

| archivo | qué tiene |
|---|---|
| `mundo3d/fortin_forma.ts` | **todas** las medidas, en `a` y `b` como el Muelle: alturas (`Y`), `TIRAS`, `CASAS`, `PUESTOS`, `BULTOS`, por dónde sube cada uno (`SUBEN`), lo que se cierra (`CIERRAN`) |
| `mundo3d/fortin_puestos.ts` | los estados, los textos, la gente, y lo que llaman las otras tierras: `trae`, `encuentra`, `cuenta`, `estados` |
| `mundo3d/guion_fortin.ts` | las horas, la gente que va a servir, el petirrojo, las puertas, el calor, los pies descalzos, las tres miradas |
| `mundo3d/fortin_obras.ts` y los que trae | lo que se ve, vestido: abajo, «Cómo quedó vestido» |
| `mundo3d/fortin_gris.ts` | lo mismo en gris, detrás de `__fortinGris` (antes de cargar) |
| `mapas/a4_fortin.ts` | el plano: lugares, cofres, huellas de antes, quién está. `mapas/norte.ts`: la luz y las pinturas, para todas |

La partida solo gana `fortin3d` (opcional) y los `tibio:` de siempre en `visto3d`.

**Probarlo.**
```
npx tsx juego/herramientas/acto3d/fortin_plano.mts /tmp/x.json && python3 juego/herramientas/acto3d/fortin_lamina.py /tmp/x.json /tmp/x.png      # un segundo: qué se pisa, distancias, qué cierra cada puerta, y el plano dibujado
turno.sh sim node juego/herramientas/acto3d/fortin_bot.mjs <recorre|quedarse|estados|rito>
URL=... turno.sh nav node juego/herramientas/acto3d/fortin_mira.cjs /tmp/x.png [pc|movil] 'patio;bancos;noche'      # nombre:a,b:noche:js
URL=... turno.sh nav node juego/herramientas/acto3d/fortin_pagina.cjs /tmp/x [pc|movil]      # la página de verdad. SOLO=llegada|verbo|rito|final: entera pasa de cinco minutos
```
A mano, `__acto4` antes de abrir y `__ir('a4_fortin')`. `__fortin4.ya(a, b)`, `.fase('sirven')`, `.trae('peine')`, `.E()`. `__sinLlega4` sin la llegada, `__sinVistazos` sin la mirada.

**Lo medido.** 10 254 celdas que se pisan. Del barco a la puerta norte, 294 por adelante y 287 por atrás. Los nueve puestos sin pararse, 77 s y 335 celdas. Con los 38 rincones, cofres y vecinos, casi 10 minutos corriendo (582 s). Nada queda a más de 21 celdas de algo que mirar, 7 de media. De 120 sitios al azar se vuelve siempre. El petirrojo
tarda 4,8 s y la puerta abre a los 6. De 23 cosas que se pueden hacer (misiones, decisiones, hallazgos) 20 cambian algo a la vista, y los diez puestos cambian con alguna. Las tres que no: `m4_aliento`, `m4_barbaro` (cambia el yunque: tres golpes seguidos y una pausa, como una risa) y detener a Vigdis. Tres noches enteras: cada uno sirve el suyo y vuelve, nadie pisa donde no se pisa. El guion cuesta 0,01 ms por cuadro sin dibujar. En el banco, de 182 a 293 llamadas y de 230 a 476 mil triángulos (lo más caro, los corrales: ocho veces el cuerpo de Thor). En modo teléfono, de 154 a 235 llamadas y de 164 a 231 mil triángulos, menos que el Muelle. En la página de verdad, sin errores: la
llegada, la puerta con el petirrojo y el primer plato caminando con el ratón, la hora del plato, la puerta norte, la salida (dice que el camino todavía no se abre) y el banco del muelle.

### Cómo quedó vestido (2 ene 2027)

**Las cinco manos.** La gente de Hrimgard hace todo con lo mismo: el tepe cortado en sesgo y puesto en dos rumbos, la tabla alquitranada, la soga con su piedra, el hielo aserrado y **la trenza de tres con un plomo en la punta**. La trenza es su signo: está tallada en los postes de la sala y de la puerta norte, cuelga cortada de las lápidas, y
cerrada en un aro corona las dos puertas y el sitio de la silla. Quien haga otra tierra del norte, que la use. **El único rojo que no es sangre es el pecho del petirrojo**: ninguna lana, ningún escudo, ninguna correa es roja (`LANA`). La excepción es el guante, que era de ella.

**De quién es cada casa, sin leerlo**

| casa | lo que se ve |
|---|---|
| Halla | la ventana es un vidrio de hielo con luz atrás. Dos sierras y dos tenazas: unas usadas, las otras con escarcha. En la pila que tiene al lado, un bloque aserrado justo por el medio de una cara |
| la sellada | tepes en la puerta, una tabla atravesada, el plato boca abajo en el umbral y los carámbanos más largos del pueblo, que nadie rompe |
| el depósito | la puerta doble con su tranca, el pescado en la vara, la red y los remos |
| Una y Ketil | la ventana de tripa, un cuero estirado en su bastidor, las vejigas infladas y el barril de sal. Afuera, las vueltas de tripa, los cueros con sus aletas y una camisa |
| el aceite | la grasa colgada, los cazos, la olla y la repisa de las diez jarras (a la altura de los ojos: abajo las tapaba el dintel) |
| Kari | el fuego apagado, la cama grande hecha y la chica deshecha, un silbato a medio tallar. En la pared tiznada, la forma limpia de unas raquetas grandes. Las chicas siguen colgadas |
| huéspedes | lo que dejaron los que vinieron de lejos: un sombrero de palma con nieve, una manta rayada, un capote claro, las botas a la puerta |
| Asa | las madejas que se helaron tiesas, sopladas para un lado, con su gota en la punta. Adentro el telar, las tinas y los ovillos |
| Vigdis | las noches contadas a cuchillo en la tabla, el capote de él cepillado y sus botas al derecho. En la entrada, dos rodillas, dos manos y una oreja gastadas en las tablas |
| la fragua | los martillos por tamaño, y abajo, a la altura de una niña, un delantal, un martillo y un banquito. Están limpios |
| Hakon | ventanas cerradas, una herradura de otra medida por cada hijo, las rayas de cuánto crecían y el trineo chico que nadie movió |
| Orm | siete arneses y un clavo solo con su collar, la puerta rasguñada, los huesos |
| la sala | los siete escudos (cada uno hecho por su dueño: uno es la puerta de su casa), la mesa con siete puestos, siete cueros hundidos alrededor del fuego, los siete plomos del dintel, y la silla debajo de una manta amarrada |

**Los platos** se leen de lejos: servido es ámbar con el borde claro y humea, helado lleva encima una joroba blanca (`helados`, una pieza aparte), boca abajo es una cúpula de barro con su anillo y una cruz de cal. Cada banco es de quien lo hizo, y cada palo lleva colgado algo de ese alguien, que se repite en su gancho de la empalizada.

**Lo de arriba**, que era lo que tenía menos adentro:
- **La pared de los nombres**, contra la peña del camposanto (`nombres` en `fortin_alto.ts`): el hielo está pulido y hace de espejo, así que se ven las nucas de las piedras con su nombre al revés. Uno es EIRIK: el pueblo ya lo enterró y nadie se lo dijo a Vigdis. La última es nueva y está lisa.
- **El trineo que iba a salir a buscarlos**: siete mantas enrolladas, la pala, el farol sin prender, las correas tendidas para el norte. Nunca salió.
- **Las varas de la ventisca**: cada una lleva un nudo más que la de antes, del patio a la puerta norte (seis). De noche y sin ver, con la mano se sabe cuánto falta. **En los Picos siguen: siete, ocho, nueve.** Sirve en el Glaciar, cuando el temporal no deja ver.
- **Las rayas de trineo** que bajan de la ladera y terminan en el banco de los cuatro platos: tres anchos. Nadie las pisa.
- El cortaviento de costillas de ballena, el redil con sus doce campanillas, y **el arco de la subida**: las dos quijadas de la ballena más grande, con una tira y un plomo por cada uno que pasó.

**En el muro de hielo** (`EN_EL_MURO` en `fortin_puerto.ts` dice qué hay y dónde): peces, una bota, una trenza con su plomo, una mano, un barquito, y en la fila de abajo, a la izquierda de la puerta, alguien hondo que mira. En la puerta hay un redondel frotado: se ve que adentro hay fuego.

| archivo | qué tiene |
|---|---|
| `fortin_obras.ts` | `armaObras`, que entrega lo mismo que el gris: lo quieto se junta todo y va por trozos del mapa, lo que cambia va suelto. Los bancos, los platos, los bultos y las lámparas |
| `fortin_casas.ts` | el casco (costados, frente) y lo de cada dueño, en `FRENTE` y `ADENTRO`. Los techos, en `fortin_techo.ts` |
| `fortin_sala.ts`, `fortin_puerto.ts`, `fortin_alto.ts` | la sala y la fragua / el muro, el barco, el muelle, la cantera y los muros de piedra / todo lo de arriba |
| `fortin_talla.ts` | `Obrero`: con qué se hace cada cosa (`tepes`, `tablazon`, `seca`, `cuerda`, `trenza`, `aro`, `plomo`, `bloque`, `lomo`, `manto`, `cornisa`, `junta`, `hielos`, `flecos`). Sirve para todo el norte |
| `fortin_hielo_glsl.ts` | el hielo de las piezas que se ve por dentro. `fortin_luz.ts`, la luna corrida |
| `fortin_obra_glsl.ts` | el tepe, la tabla, la brasa, el fleco, las lajas del patio y la nieve de los techos, en cuentas |
| `fortin_vivo.ts` | lo que arde, lo que humea y el aire que tiembla, cuadro por cuadro |

**Tres mañas que sirven para el resto del acto**
- **La nieve la decide la normal.** El programa posa nieve según la inclinación y la rompe con su grano. En `lona` y en `tablaDe`, `ne` (0 a 1) inclina la normal a propósito: el borde entre lo pelado y lo blanco sale mordido y no recortado. Así están los techos, el muelle y las bardas. Lo que no junta nieve va `seco`.
- **Algo adentro del hielo.** `k.vidrio(pulido)` hace una cara de hielo vivo (clase 5 con `metal` y `pasa` llenos), y `k.adentro` y `k.raya` pintan encima una figura que el hielo tapa a medias. La cámara siempre mira igual: no hace falta que lo hondo sea hondo. Lo mismo con los pozos de la cantera: la pared del pozo es un paño parado del alto justo.
- **Solo el frente y lo de arriba.** La cámara no ve los costados de nada que esté derecho: no se hacen, dejan su sombra con `sombraDe`. Y lo que cuelga adentro de una casa abierta se tiene que ver por encima o por debajo del dintel (tapa de 78 a 95 puntos para arriba del frente).

**La luz** (`fortin_luz.ts`): la luna entra de la izquierda y un poco de adelante. Venía de costado y por detrás, y todos los frentes salían negros. Luces nuevas: cuatro ventanas, chicas, y dos resplandores en la grada de la sala que tiñen la nieve del patio. Todas en la calle de adelante. En la de atrás, ninguna. El fuego de la sala tira la sombra de los
postes (en PC). Las casas donde vive alguien echan humo.

**Medido.** Todo lo quieto pesa 260 mil triángulos en PC y 178 mil en el teléfono (`node juego/herramientas/acto3d/fortin_cuenta.mjs movil 20` dice cuánto pesa cada cosa, en un segundo y sin navegador). A la vista, en el banco: en PC de 170 a 309 llamadas y de 250 a 491 mil, y en modo teléfono de 132 a 217 llamadas y de 180 a 288 mil
(el tope es 330 y lo más caro es la sala). 16 texturas en el programa que más lleva (`limites.cjs movil` con `ZONAS=a4_fortin`: todo cabe). Al salir queda viva una sola tierra (`vivos.cjs`). Los cuatro bots, bien, con lo nuevo que no se atraviesa (las tinas, el barril de sal, las varas, las costillas y los pies del arco, al final de
`BULTOS`). En la página de verdad, sin errores: en PC la llegada, la puerta con el petirrojo, el primer plato, la hora del plato, la salida a los Picos y la vuelta, y la mirada del final, y en modo teléfono hasta el primer plato (91 llamadas y 163 mil triángulos).

**Flojo del vestido, dicho.** Nadie de afuera lo miró todavía, y en un teléfono de verdad tampoco. Los vecinos siguen con cuerpos prestados y ropa de otros pueblos: es lo que más desentona. Las pilas de hielo pegadas al muro casi no se ven desde la calle (las tapa el muro), por eso la cara está en la otra. Desde la mitad de arriba de la explanada hasta la empalizada sigue habiendo más nieve que cosas, a propósito: es el sitio del frío.

### La segunda mano (2 ene 2027)

El coordinador lo miró de cerca y marcó seis cosas, todas de acabado: rayas blancas de un punto en cada tabla, paredes de confeti, techos recortados, un fuego de conos repetidos, rocas negras con manchas parejas, y el humo y los escudos. Nada se movió de sitio ni se agregó.

| qué | cómo quedó | dónde |
|---|---|---|
| **la madera** (muelle, puente, entablado, bancos, mesas) | la veta, el nudo, la rajadura y la junta las hace la tarjeta. La nieve va a manchas blandas que pasan de una tabla a la otra y se borra por donde se pisa | `tablaDe` (`ne` cuánta nieve, `ga` cuánto la gastaron, `pegada` y `sube` para un piso) |
| **el tepe** | una tira por hilada, con su panza. La tierra es parda, los terrones van en sesgo, y el pasto cuelga en mechones, pardo y gris, todo para el mismo lado, con su sombra | `tepes`, `cesped` (lo que se ve de arriba), `flecos`, `mata` |
| **los techos** | la nieve es una pieza sola: panza donde pesa, labio que se vence por delante y por los dos hastiales, el costado de la derecha en sombra azul, hundida y tiznada donde sale el humo. Atrás se pierde debajo de la calle de arriba. Cada uno tiene su contorno | `fortin_techo.ts` |
| **el fuego de la sala** | uno solo de punta a punta: cama de brasa que se aviva con el aire que le pasa, troncos enteros a medio quemar, llamas bajas que corren de un lado al otro y vuelven, y dos o tres que se levantan cada vez en otro sitio. Por el paso del medio la brasa sigue por debajo de las lajas. La luz va detrás de la más alta, y encima el aire tiembla (`__sinTiembla`) | `hogar` en `fortin_sala.ts`, `fortin_vivo.ts` |
| **la roca** | la pizarra de los Picos, `uPizarra.x` en 2 (en gris: la hora azul ya la pone la luna). Adentro, la misma sin nieve (`C.losa`) | `armaObras`, que la suelta al salir |
| **las lajas** | cada una de su tamaño, junta fina con barro y hielo sucio, nieve solo hacia el borde. La sala tiene su propio piso (`M.salon`), donde no nieva | `PATIO_SUELO` en `fortin_obra_glsl.ts` |
| **los escudos** | el del hallado queda dado vuelta: la madera sin pintar, la correa y una cruz de cal, como los platos. Van de izquierda a derecha, del 1 al 7 de `encuentra`. No cuesta ni una llamada: los dos están puestos y se prende uno | `escudo` y `reves` en `fortin_sala.ts`, `X.escudos` |
| **el humo** | de cada casa donde vive alguien, seguido y acostado por el viento. El de los ahumaderos, negro | `fortin_vivo.ts` |

**Por qué titilaba, que sirve para todas las tierras.** Eran tres cosas juntas. El canto de cada tabla medía menos que un punto y el programa le ponía nieve (ahora la posa solo en lo que mira de verdad para arriba, `desde` en 0,78, y lo fino va `seco`). Las tablas estaban a la misma altura que el piso y la nieve de abajo se asomaba entre una y otra (van un dedo más arriba). Y la pintura de las
piezas se lee sin suavizar. Lo nuevo sabe cuánto mide un punto (`finaV`: una raya más fina no se corta, se apaga) y va **clavado al punto del mundo** (`clavaV`): si la cámara se corre un pedazo de punto, cada punto sigue leyendo su mismo sitio.

| `node juego/herramientas/acto3d/fortin_titila.cjs pc` (la cámara corrida un tercio de punto: cuánto cambia de 0 a 255, y cuántos puntos saltan) | antes | ahora |
|---|---|---|
| la nieve lisa, que es la vara | 0,28 / 0,1 % | 0,29 / 0,1 % |
| el entablado de Vigdis | 14,4 / 20,7 % | 0,60 / 0,2 % |
| el puente del muelle | 7,8 / 10,7 % | 0,89 / 1,1 % |
| las tablas del muelle | 18,2 / 19,3 % | 1,85 / 3,2 % |
| una pared de tepe | 8,1 / 10,2 % | 1,32 / 0,9 % |
| un techo | 7,4 / 7,5 % | 0,58 / 0,3 % |
| el cofre | 8,8 / 6,1 % | 2,73 / 4,1 % |
| en modo teléfono, el entablado | 46,9 / 45,4 % | 1,10 / 0,6 % |

**Trampas.**
- **El número de la clase de una pieza puede tener dueño.** La 12 y la 17 son la seda del acto 3, la 13 el fango, la 18 el barro vivo, de la 20 a la 25 y la 29 el recuerdo, y de la 30 en adelante el palacio. Una tabla con el 12 salía con agujeros y parecía sombra: se fueron veinte pasos en eso. Las del Fortín son 14, 15, 16, 19, 26, 27 y 28 (`C` en `fortin_talla.ts`), y de la 11 en adelante el programa no les pone nieve.
- `k.fo` (lo prende `armaObras`) es lo que cambia para el Fortín solo en el obrero que comparten con los Picos: la piedra, la nieve, la soga, el manto y el carámbano.
- El círculo de la tarjeta para clavar el dibujo no puede salir de `dFdx` tal cual: con el error de la división, las filas enteras saltan. Es un punto o medio, y nada más.

**Medido.** Lo quieto pesa 270 mil triángulos en PC y 170 mil en el teléfono (antes 260 y 178). A la vista en modo teléfono, la peor es la sala con 282 mil (antes 288). 16 texturas en el programa que más lleva, y todo cabe (`limites.cjs movil`). Los bots, bien. Lo que sí cuesta más es pintar cada punto: en modo teléfono, en la tarjeta de mentira, entre un 12 y un 25 % más que antes según el sitio (`ms.cjs`, 230 contra 190 ms, con la máquina ocupada). Sigue por debajo del Camposanto.

**Flojo, dicho.** No se vio en un iPhone ni en una tarjeta de verdad. Lo que todavía salta un poco es la trenza de los postes, el borde de los cueros y la soga de los palos (geometría fina, no dibujo). Los cofres quedaron barridos del todo, sin nada de nieve encima. En la sala, el cuerpo de la mesa y los tablones del fondo siguen con la pintura de antes.

### La llegada (`llegada_hielo.ts`, 2 ene 2027)

La primera vez que alguien pisa el Fortín, venga del acto 3, de un viaje o de «Otro acto»: quince segundos sin un corte, en perspectiva, y termina en la vista del juego con el héroe y Thor de espaldas en la cubierta. El ojo de la proa con sus pestañas de hielo (0 a 3) · por encima de la borda, el banco de la punta del muelle, con la lámpara prendida y el plato que humea, y nadie (4,5 a 6) · se abre: el pueblo entero en la hora azul, la montaña, la aurora (7 a 11). Ahí se prenden las lámparas, **de la montaña hacia el mar**, primero la del palo de arriba y un pelo después la de la casa, cada una con una nota más grave (`PRENDE`, `NOTAS`) · y la grúa de siempre (12,1 a 15,4).

- **La del muelle no está en la lista, a propósito**: ya estaba prendida. Es la primera seña de la décima y coincide con lo que dice el marinero. No agregarla.
- Quién decide: `vieneEnBarco` (`llegada.ts`), con `fortin3d.llego`. Entra por `barco`, así el héroe ya nace en la cubierta. `entra` del guion solo pone su propia mirada (`llega`) si no hay toma.
- Lo que el guion deja tocar: `S.vela` (cuánto alumbra cada lámpara) y `S.lejos` (que se dibujen las llamas de lejos). `tira()` los devuelve.
- La aurora del cielo es de esta toma (`V_AUR`): desde arriba el juego solo muestra su luz en la nieve. Los halos y los charcos de luz también, porque las luces de verdad llegan a 27 celdas.
- En modo teléfono, la vista del pueblo entero son unos 780 mil triángulos durante cuatro segundos. Si en un iPhone se traba ahí, lo primero que se saca es la sombra de las casas de atrás.
- `__sinBarco4` la quita. Se retrata en la página de verdad con `llegada4.cjs pc|movil <salida.jpg> [segundos]` (`HEROE=`).
- **La llegada y el final son la misma mirada al revés** sigue valiendo: el `sento` sube del muelle a la empalizada. Si se cambia el orden de las lámparas, mirar también ese.

**La fragua, abierta al frente** (2 ene, después de poner a Hakon): tenía un poste justo delante de él y la viga le cruzaba las manos. `abierta` toma `en` (dónde van los postes) y `hueco` (entre qué y qué no hay viga, con sus riostras), y el hierro al rojo le alumbra la barba (luz 3199 del guion). Antes de poner a alguien a trabajar adentro de una casa abierta, mirarlo desde la cámara del juego: lo que tapa casi siempre es la viga de adelante.

### Los cuerpos del Fortín (2 ene 2027)

Sigrun, Vigdis, Hakon y el niño tienen cuerpo propio (llevaban uno prestado: `__fortinPrestados`, antes de cargar, vuelve a eso). Salen del taller de la gente más un guardarropa nuevo, `norte.py`, que es para todo el que viva en el invierno.

| quién | la idea | su oficio (clip) | al hablar |
|---|---|---|---|
| `sigrun.py` | el cucharón en el cinto, envuelto como una empuñadura y con su pomo de plomo: la mano izquierda descansa ahí como en una espada. **Siete trenzas, siete plomos**: una por cada explorador que subió (no lo dice nadie). No tiene ningún clip sentada, a propósito | `servir` (1,8 s, un plato) y `anda_sirve`: va por detrás del banco largo con la olla en la zurda y llena los siete, y la cara, todo el rato, hacia la montaña | `quieto_2`: mira la silla por encima del hombro y cuenta los plomos con el pulgar. `asustarse`: desenvaina el cucharón. Con lo que duele mira el fuego (`duele: 'vela'`) |
| `vigdis.py` | el pellejo de Eirik, con las **mangas vacías** y los hombros de otro; el vestido azul con las rodillas remendadas de arrodillarse | `oir`: de rodillas, la oreja en las tablas. Cuando los pasos se paran, se para ella. Después de `m4_grieta`, `manos`: va a arrodillarse, no, se alisa el vestido, no sabe | `quieto_2`: se mira las manos y las guarda debajo del pellejo de él |
| `hakon.py` | la zamarra de oveja, el delantal con tres herraduras marcadas a fuego (la mano de cada hijo), la trenza de la barba chamuscada, un solo guante: el de las tenazas | `martillar` (4,62 s): tres golpes cada 1,16 y uno que no da, se queda escuchando. `mira_camino`, y cuando ya sabe, `mira_fuego`. `platos`: cuatro, uno tras otro, sin mirarlos | `saludar` es un golpe de martillo parado en el yunque; `quieto_2`, se endereza y le cruje |
| `nino_nieve.py` | la ropa de su hermano, que le queda grande: la camisa de lana gruesa azul gris, cerrada hasta el cuello con botones de hueso, los puños doblados, un remiendo en el hombro, y el pantalón remendado hasta la canilla. Descalzo, nada más. **No respira** (`aire` en cero) y no se asusta | `prender`, en puntas de pie y del lado de acá del farol (detrás, el resplandor se lo comía), y `sentado`, con los pies colgando en el banco del muelle | `quieto_2`: apenas lo miran da vuelta la cara (`esquiva` en la ficha) y dibuja en la nieve con el dedo gordo |
| `nieve_nino.py` | lo que queda de él con `m4_nino` en 0: la nieve con su forma, y una bufanda que alguien le puso | quieta, toda en `root` | |
| `halla.py` | el jersey amarillo de liquen del lobo con su canesú, arremangado, la correa de arrastrar bloques, el delantal tieso de hielo. **Una sola trenza**, a su izquierda, con cuatro plomos, y medio peine clavado encima: del otro lado, nada. Escarcha en las pestañas | `serrar` (12,8 s): cinco tirones, el último lento, se apoya en el bloque y se mira en el hielo, ladea la cabeza, espera, y de golpe para el otro lado. `torno`: el cigüeñal de la puerta con todo el cuerpo. `servir` y `anda_sirve` | `quieto_2`: hunde el medio peine y baja la mano por la trenza hasta el último plomo |
| `una.py` | redonda, el pañuelo verde mar atado atrás, la pañoleta cruzada, el delantal de lona con la sal seca en el ruedo. La guarda de rombos la teje ella | `raspar` (16 s): raspa, saca la tripa del balde, la enjuaga, la sala y la estira para el costado sin mirar. `para_plato` (5,4 s): el que él volteó, le sopla la nieve, le pasa el delantal y lo pone | se seca las manos en la barriga. `quieto_2`: se saca el pelo de la frente con la muñeca |
| `ketil.py` | una garza encorvada **para el lado de ella**, el gorro largo del mismo ovillo que el pañuelo, el abrigo de dos ovejas (una blanca, una negra) con la guarda de ella. A un pedazo se le acabó la lana y está seguido con otra, amarilla | `colgar` (16 s, el reloj es el de ella): la corre por la vara, empieza a mirarla a ella y no llega, estira la mano, y la tripa está ahí. La mira a contraluz y la cuelga. `voltea` (2,6 s), sin mirar el plato | `quieto_2`: se echa la punta del gorro para atrás y sorbe |
| `asa.py` | seca y derecha, tres mantas una sobre otra, los dedos teñidos de diez colores, la trenza blanca que le da la vuelta a la cabeza con hilos de todas las tiras | `tejer` (13,2 s): el ovillo cruza, tres golpes de peine para arriba, cuenta los hilos con la cara pegada, se echa para atrás a mirarla. `cerrar` (8,6 s): el nudo, el tirón, corta el hilo con los dientes | `quieto_2`: se mira los dedos uno por uno. Habla con un dedo de color casi en la cara del otro |

**El aliento.** En el acto 4 se le ve a toda la gente (`gestos3d.ts`), y a él no.

**Lo que enganchan** (una línea en cada uno): `actores.ts` (`entra` en la ficha: el que está de rodillas se para antes de hacer otra cosa y mientras tanto no gira; `esquiva`; los clips `anda...` para andar con algo en las manos), `gente3d.ts` (`cuerpo` en un puesto: otro cuerpo en su lugar), `charla_gente.ts` (`mira` y `duele`), `gestos_fortin.ts` (lo que suena y salta), `guion_fortin.ts` (`UNO`: los que sirven de a un plato; `lleva`: la olla y los platos aparecen al salir por la trampa), `fortin_casas.ts` (las marcas de las
tablas, giradas: está de costado a la cámara, que de espaldas era un bulto, y a lo largo de por donde él camina).

**`norte.py`, para los vecinos.** `foca` y `anillos` (la piel de foca: los anillos son piezas con el borde que se pierde, pintados se corren), `greca` y `aro` (guardas tejidas de verdad: `copo`, `rombo`, `diente`, `onda`, `punto`), `vellon`, `vellon_tela` y `bordes` (el pelo para adentro que asoma; con `rollos`, el borde dado vuelta: sin él las hebras parecen dientes), `plomo` y `trenza_plomo`, `parche_en` (remiendos, tapeta, bolsillos sobre cualquier prenda) y `costura_tela` (puntadas gruesas, lo que dice que un cuero liso es un abrigo), `saya` (lo que ocupa una falda debajo de una capa: sin eso se le sale por atrás), `frio` (las manos cuarteadas), `descalzo`, `ralea` (menos
cuadros en lo lento: 60 KB).

**La ropa contra la piel** (lo primero que hay que mirar en un vecino nuevo). A la luz de la vela de la charla, el ocre, la gamuza y el crudo liso se ven como piel: el niño parecía sin camisa y ellas con los hombros desnudos. Nada del color de la piel en lo liso, y la lana con su punto: con `"punto": true` en la ficha, lo que tenga 0,90 o más de aspereza se ve tejido de cerca (`punto_glsl.ts`, sin texturas, de lejos se apaga solo, `__sinPunto` lo deja liso). El pueblo azul y la vela piden colores opuestos (un pardo que se lee allá es naranja acá), así que el cuerpo se pinta para el pueblo, y el cuero y la foca llevan una marca en su materia (`MCU` y `MFO`, 11 de 255 en lo que pasa la luz): de cerca el sombreador los oscurece y los enfría. Medido en la charla: el abrigo de Vigdis tenía el mismo color que su mejilla.

**Lo que costó.** La hora azul se come el rojo: un ocre parejo sale verde y una foca gris, celeste, así que todo va un punto más cálido de lo que se quiere ver. Para quien tiene la espalda vencida los lugares de la mano se dicen derechos y no desde el pecho (`mm` en `hakon.py`): desde el pecho caían detrás del cuerpo. El yunque está a 0,50 m: él se dobla entero para pegarle. Los puños van como manga (`tag=1`): con otra marca se abren como un embudo.

**Los que esperan** (2 ene 2027): Kari, Ulfar, Orm con sus siete perros y la Vieja, y el marinero de Oyá. Guardarropa `norte_espera.py`, lo que hacen en el pueblo `fortin_esperan.ts`, el farol de los corrales `fortin_corral.ts`, la prueba `esperan_prueba.cjs`. Con `__fortinPrestados`, los de antes.

| quién | la idea | lo suyo (clip) | cuando pasas |
|---|---|---|---|
| `kari.py` | once años adentro del chaquetón de su papá: los hombros del abrigo le caen al codo, los puños dados vuelta son dos rollos claros, el cinto le da dos vueltas y le sobra un palmo. El cuello, con su jersey, lo único de su talla. **El gorro naranja es lo más claro del pueblo**: se lo tejieron para que lo vean desde el camino. Las manoplas cuelgan, porque para silbar hacen falta los dedos | `vigilar`; `silbar` (5,4 s): dos notas a los 0,55 y 0,97, y desde los 2,1 **escucha**: ladea la cabeza, no se le ve el aliento (`aguanta`), y a los 4,55 afloja los hombros y lo suelta todo | si te quedas con él (menos de 14 celdas), a la segunda vez **le contestan**: las mismas dos notas una octava más abajo, de la montaña, casi nada. `puntas`. Solo mientras el banco de su papá siga prendido |
| `ulfar.py` | siempre de espaldas, así que lo que cuenta lo cuenta la espalda: la capa de la guardia **del revés**, y en el fieltro las puntadas de una corona por el lado de atrás, la lana ya parda, dos puntas descosidas y el hilo colgando. Nieve en los hombros: no se mueve | todo sentado. `quieto_2`: alza el vaso para tomar y se arrepiente. De noche `manos_cara`, el vaso al lado | no se da vuelta: levanta la cabeza (`escuchar`) y contesta por encima del hombro, media mejilla (`hablar`). Tres frases nuevas, sin leer por Rick |
| `orm.py` | añil gastado en codos y hombros, los pantalones de foca llenos de pelo de los siete, la correa al pecho con siete cascabeles y un ojal vacío | `contar` (11 s): pasa siete arneses de una mano a la otra, cada uno con su cascabel. **Le queda uno**: lo mira, mira el camino, y los vuelve a juntar. `quieto_2`: lo hace sonar dos veces, como para llamar a alguien, y espera | |
| `marinero.py` | todo lo que tiene puesto a la vez: la ropa de la selva, una oveja prestada, la faja de las fiestas, trapos de cada color en la cabeza, dos botas distintas, y encima la vela vieja con el ojo de la proa descascarado | `patea` (6,4 s): zapatea, se sopla las manos, se las frota. `quieto_2`: le cae un copo en la palma y **deja de tiritar** mientras lo mira | habla con los brazos afuera |
| `perros_fortin.py` | **un cuerpo, siete perros** (`perros_fortin.c3d`, 620 KB los siete). El que guía (negro, cuatro medias blancas), los dos hermanos, el del ojo celeste, el viejo de la oreja partida, la chica, el que cojea con la mano vendada | el que guía, sentado delante del clavo con el collar solo. Un hermano le lava la cara al otro (`lame` y `lamido`, al mismo tiempo). El viejo duerme hecho rosca. La chica no le saca los ojos a los arneses. El que cojea va y viene (`anda_cojo`). De noche, todos rosca menos dos | dejan lo que hacían, **se paran y te miran la boca** (`mira`), cada uno cuando te siente: el del ojo celeste enseguida, el viejo 5 segundos después, sacudiéndose la nieve. La chica se te acerca. Giran dando pasos, no patinan. Ninguno hace un ruido |
| `vieja.c3d` | la de los Picos | sola en su banco: un rato derecha, y después apoya la cabeza y suspira | |

**Un cuerpo con siete pelajes, cómo se usa.** El taller arma la malla una vez y escribe al lado una tabla de colores por punto y por perro (`capas` en el encabezado). En la ficha, cada variante dice `capa` (cuál), `forma` (cuánto se estira cada hueso, siempre), `talla` y sus grupos (oreja partida, oreja caída, venda, gorguera). `deCapa` en `cuerpo.ts` cambia nada más el color: todo lo demás se comparte, en la bajada y en la tarjeta. Sirve para cualquier manada.

**Lo que costó.** En el barro de los corrales, a la hora azul, no se veía a nadie: antes de tocar un pelaje hacía falta una luz, del lado de la cámara. Lo fino va con `chata` **mayor** que uno (con 0,3 las orejeras salían como parlantes). Una media color crudo en una pierna flaca se lee como una pierna desnuda: pantalón oscuro hasta la bota. El fieltro y la lona, lisos y claros, se ven de cuero con la vela: llevan la marca de `MCU` en lo que pasa la luz. El cuello entre la barba y el abrigo lleva siempre su jersey (`cuello_alto`). La nieve sobre una tela sale de la tela misma (`nevado_tela`): hecha de bolas parecía un cojín. Y una pintura vieja son escamas sueltas que faltan donde la vela estuvo doblada (`trazo`), no una raya con otro color. Nada que cuelgue de la cabeza se esculpe liso y oscuro: la gorra de foca de Orm se leía como un casco, y ahora es un gorro del pelo que sueltan sus perros.

**Medido.** Kari, 805 KB y 9,3 mil triángulos. Ulfar, 739 y 7,4. Orm, 923 y 10,7. El marinero, 861 y 10,6. El liviano, de 2,5 a 2,8 mil. Los siete perros, 620 KB entre todos, 8,2 mil triángulos contando las orejas y la venda que no todos llevan, y 2,2 mil el liviano. `limites.cjs movil`: el programa que más usa, 16 texturas. `vivos.cjs`: una sola tierra viva. Los cuatro bots del Fortín, bien. `esperan_prueba.cjs`: los siete se paran (del que tarda nada al que tarda 5,5 s) y quedan mirando a menos de 4 grados, cero ladridos; Kari aguanta el aire 2,6 s, y a la segunda le contestan a los 3 s; Ulfar contesta sin girar.

**Flojo, dicho (los que esperan).** Orm y el marinero se pasan unos mil triángulos de lo que se pide para la gente. Ulfar no se para ni camina: cuando vuelva al Trono hay que darle esos dos movimientos. Cuando contesta se le ve el gorro girado, pero la media mejilla no se comprobó desde la cámara del juego. El gorro de Orm, de lejos, todavía se puede tomar por pelo. La corona de su capa no se ve desde la cámara del juego, a propósito: se descubre de cerca. Los siete perros comparten cuerpo: sin el color, tres tienen la misma silueta. El que cojea y la chica van en línea recta (`VUELTA`, `arrima`): si se mueve una perrera hay que mirarlos. Nadie oyó los sonidos, ni lo jugó con las manos, ni lo vio en un iPhone. Las tres frases de Ulfar esperan que Rick las lea.

**Flojo, dicho.** A Hakon en su fragua lo tapa el poste del medio de la propia fragua: para verlo entero hay que correr el poste o el yunque con sus pisadas. Vigdis de rodillas, chica y desde arriba, se lee a medias. La capa de foca, que es plomo en el pueblo y en la charla, al lado del fuego de la sala se ve parda. El tejido no se ve desde la cámara del juego, a propósito. Los sonidos del oficio nadie los oyó.

**Los que trabajan (2 ene 2027).** Halla, Una, Ketil y Asa. El guardarropa que comparten es `norte_oficios.py`, encima de `norte.py`: `guarda_en` (una guarda tejida que sigue cualquier superficie: el canesú, la vincha, la vuelta de un gorro), `franjas` (una manta a franjas encima de un paño que se mueve, cada franja su tira), `ochos`, `hebras_trenza` (una trenza gorda sin sus hebras parece pan), `panuelo`, `gorro_largo`, `dedos_tenidos` y las herramientas. `SoloCerca` es lo que solo existe en la charla y de lejos no pesa.

| qué | dónde |
|---|---|
| **los sitios**: a tres hubo que correrlos. A Halla la tapaba una pila de hielo, a Asa no se la veía (estaba adentro, detrás de las madejas) y Una y Ketil estaban a cuatro metros: así las manos no calzan | `OFICIO` en `fortin_forma.ts`. Si se corre uno se corre todo lo suyo, que está dicho en metros desde sus pies (`deOficio`), y Una y Ketil se corren juntos |
| lo que tocan: el bloque con su corte, el caballete, el balde, la sal, el telar de un palo, una lamparita de aceite para cada uno, y el eje del torno, que gira con la mano de Halla | `fortin_oficios.ts` |
| **los dos a la vez**: él sigue el reloj de ella. A los 11,6 s la tripa de ella se esconde y aparece la de él en el mismo lugar. Si a uno lo manda el pueblo, el otro se para y espera | `armaOficios` |
| los platos: el del banco se esconde mientras está en la mano | `PLATO4` en `guion_fortin.ts` |
| los sonidos, catorce, todos bajitos: sierra, hueso contra tripa, balde, sal, peine, hilo, torno | `juego/hornear/sonido/oficios3d.py`, `gestos_fortin.ts` |

Una de cada tres veces, lo que hay en el hielo ladea la cabeza para el otro lado.

**Lo que costó.** La lana cruda lisa, de noche y con un fuego cerca, es un hombre sin camisa: a Ketil lo arreglaron las franjas, no el color, y tienen que ser cinco y anchas (con ocho finas, a la distancia del juego se promedian en un pardo del tono de la mano) y la oveja negra, negra (parda, al fuego se vuelve cuero). Por eso una ropa se mira con las tres luces, la hora azul, la vela y el fuego de la sala, y se mide contra la mano. El pelo y el jersey de Halla eran del mismo amarillo y la trenza no se veía: entre una cosa y la otra tiene que haber casi el doble de claridad. Lo que se esconde adentro de un cuerpo encorvado gira con su espalda, no derecho. Los bucles de la gente arrancan cada uno por una fase al azar (`persona` en `actores.ts`): dos que van juntos necesitan quien los junte.

**Medido.** Halla pesa 921 KB (pasa el tope de 900), Una 767, Ketil 800 y Asa 848, con 52 a 53 s de gestos cada uno. De cerca, de 7.954 a 9.656 triángulos, y de lejos unos 2.700. Alrededor de Halla se dibujan 53,6 mil y alrededor de Una 63,2 mil. En el teléfono, 16 texturas como mucho. Claridad de la ropa contra la mejilla, con la vela de la charla: Una 67 contra 108, Asa 49 contra 106. Halla 117 contra 107, y ahí las separa el tono (28 contra 18) y el punto. Frente al fuego de la sala, que es la luz más brava (se los paró ahí a propósito): la cara de Ketil 123 y su mano 105, contra 52 el hombro del abrigo, 81 la manga y una falda en franjas de 23 a 136. Con las ocho franjas finas eran 103 la manga y 101 la falda, parejas: piel. Una 97 contra 136, y morada. Halla 98 contra 113, del mismo tono. `__fortinPrestados` trae de vuelta a los prestados sin un error.

**Flojo, dicho.** El jersey de Halla, al fuego de la sala, queda en el tono de su antebrazo: lo separa el canesú, no el color (de oficio no entra ahí). Cuando deja el plato se agacha y no se le ve la cara. El torno es chico desde la cámara del juego. Asa, de tarde y bajo su alero, queda oscura: se lee mejor de noche, con su lamparita. En el rito, Ketil pisa dos celdas que no se caminan (dos segundos en 22,49 y nada en 15,46). Ninguno tiene todavía charla de cerca en el juego: las caras se miraron en el banco. Los catorce sonidos nadie los oyó.

### La mirada de afuera, primera vuelta (2 ene 2027)

Alguien que no sabía nada del juego miró cinco láminas (`/tmp/w/miradas/ciega7/08` a `12`). Esto es lo que dijo y cómo quedó. Las de ahora, para otra persona, en `/tmp/w/miradas/no1/`.

| lo que dijo | cómo quedó | dónde |
|---|---|---|
| el pelo y la barba son papel rasgado, madera tallada | mechones angostos, todos del mismo tono, que de cerca la tarjeta abre en tres hebras, cada una con su largo, su claro y su cana. Uno de cada diez se escapa | `norte_pelo.py` (lo pide `@de_hebras` en `gente_cabezas.py`), `norte_cerca_glsl.ts` |
| piel de cera | la cara trae su lámina aparte, de 512 x 256 y 16 a 26 KB: surcos, poros, y lo de cada uno (a Orm se le pela la nariz, Ulfar tiene el tajo que se la partió, a Kari le pegó el viento, al marinero el frío lo puso ceniza). Se pide al hablarle y se suelta con él | `norte_piel.py` (`SUYO`), `ui/cara_<quién>.webp` |
| lana digital pegada a un molde | el punto mide 11 x 9 mm (medía 16), apretado en un lado y flojo en otro, con pliegues largos, motas y pelusa en la orilla | `punto_glsl.ts`, `norte_cerca_glsl.ts` |
| los cuatro miran igual de tristes | Kari con ganas, Ulfar duro y cansado, Orm con paciencia, el marinero con rabia y con risa | las cejas, los párpados y las comisuras en `gente_cabezas.py` |
| Una y Ketil son ruido, él un maniquí con armadura y casco | él mide 1,83 (medía 1,98), con hombros y cadera, y son tres manchas: abrigo blanco, mangas negras, bufanda. El gorro se vence para el lado de ella, con su pliegue, la vuelta inclinada y apagada, y la borla de la otra lana, la amarilla: parejo y con la raya clara derecha era un yelmo, y una borla cruda se perdía contra el abrigo. Ella levanta la cara | `ketil.py`, `una.py`, `gorro_largo(liso, borla, ladea, franja, tb)` |
| fideos, hoja seca, pared de olas | la tripa es rosada, está mojada y se hincha abajo, y ninguna mide lo que la de al lado: una larga y fina, una corta y gorda, una cortada, una doblada sobre la vara; el cuero de foca es plomo y está tirante en su marco, lejos de él; el secadero tiene piso de tablas (era el barro con su fibra) | `tripa` en `fortin_obras.ts`, `aceite` en `fortin_casas.ts` |
| casetas repetidas | siete casetas que cada uno hizo con lo que tenía: tablas con piedras, un cuero, media barca, turba, un barril, bloques de nieve | `perrera` |
| el piso termina en picos de sierra | donde se encuentran dos pisos, cada uno empuja al otro con su ruido. Vale para todo el acto (`__bordesSierra` lo de antes). La orilla del puerto, además, va y viene (`ORILLA4`) y su cuesta ya no se pela triángulo por triángulo: de noche esos picos se leían como montañas recortadas | `MUERDE` en `nieve_glsl.ts`, `suelo` en `fortin_forma.ts` |
| el tarro con fuego flota | era la mesita del plato que le dejan al que trajo noticias: un tocón tapado hasta el piso por su paño. Ahora tiene raíces y está parado en su hoyo de nieve, con el paño en punta. De paso, los candiles son bloques cuadrados sobre una laja | `mesa` en `fortin_obras.ts`, `candil` en `fortin_camino.ts` |
| un pedazo de tablas cortado, una barra blanca en el agua | la primera es la trampa de un techo: ahora sale luz por la boca y la tapa tiene travesaños, soga y nieve. La segunda era una placa de hielo echada: ya no hay ninguna echada | `trampas` en `fortin_casas.ts`, `placas` |
| en el muelle, de noche, el personaje se pierde y la nieve se quema | la luz del farol sale un paso para acá y más alta: alumbra al que se sienta y no la nieve del borde (`__luzAtras4` la de antes) | `luces` en `guion_fortin.ts` |
| las huellas son puntadas de costura | ningún paso es igual a otro: uno largo y uno corto, el talón que arrastra, la orilla que se desmorona, y a trechos el viento ya rellenó casi todo (`__huellasParejas`) | `camina` en `nieve3d.ts`, el sello de `rastro3d.ts` |
| las losas son láminas con una foto estirada | las caras grandes se abren en lascas de orilla derecha, cada una con su tono y su canto (`__losaLisa`) | `LASCAS` en `picos_glsl.ts` |
| el grupo no se separa, dos figuras copiadas, «fichas de parchís» | cada uno con su ropa, lo de arriba de una lana y lo de abajo de otra, con su piel y su pelo, más sueltos, y uno solo en el piso hasta doce (`__mismoTono4`) | `tonos3d.ts`, `siluetas3d.ts` |
| Kari es una muchacha de veinte | tiene once años: cara corta, nariz chata, orejas salidas, cejas tupidas y derechas, labios finos, pecas, sin pestañas, el mechón, y el cuello corto saliendo del jersey. Si se le cambia la boca de lugar, también `largo` en `charla_gente.ts` | `kari` en `gente_cabezas.py`, `kari.py` |
| el marinero, de lejos, es ruido de colores | desde la cámara del juego se le juntan en tres manchas y se le aclara la cara. De cerca no cambia | `DE_LEJOS` en `tonos3d.ts` |
| el muro de hielo es azulejo de baño | va por tramos, cada uno con sus hiladas, la junta hundida con nieve adentro, y cada bloque asoma lo suyo | `HILADAS` en `fortin_puerto.ts`, `filo` en `bloque` |
| la cara del hielo es una calcomanía, la flecha blanca un ícono | la cara mide lo que una de verdad, fría y turbia. La flecha era el cuerno de la torre: oscuro y colgado | `rostro` en `fortin_puerto.ts`, `torre` en `fortin_alto.ts` |
| (la cumbre) la montaña de arriba a la derecha se corta derecha | ahí el terreno deja de subir: cinco peñascos lo tapan y salen de la niebla cuando la vista ya está arriba (a ras taparían el pueblo). De paso, las cumbres lejanas perdieron la punta de escuadra, y las lámparas del pueblo, que eran bolas naranjas, están cada una en su palo (`__cumbreAntes4` las de antes) | `esquina` y `cerro` en `picos_cumbre.ts`, `lamparas` en `picos_gris.ts` |
| (la cumbre) rayitas negras iguales | cada huella es un hoyo: la sombra azul del lado del sol y la orilla encendida del otro, unas hondas y otras casi borradas. Las que hay que poder seguir se pierden menos (`deja`) | `fila` en `picos_cumbre.ts` |

**Lo que sirve para otros.** Los tonos de la gente van (medio, claro, hondo) y `gente_pelo.tinta` los lee como (hondo, medio, claro): por eso las puntas salían negras. `norte_pelo.py` los ordena. La lana cruda con franjas se lee como metal: una prenda, un tono. Cambiarle la nariz a alguien obliga a volver a hornear su piel (`$PY norte_piel.py orm`).

### Lo que falta

**Los cuerpos** de los vecinos (hoy, prestados):

| quién | cuerpo de ahora | qué pide |
|---|---|---|
| el héroe | | sentarse en un banco (lo pide también el Trono). Hoy se queda de pie al lado |

**Los sonidos** (hoy, de los que había): el yunque que se oye lejos y su silencio, que es lo más importante del pueblo. Las dos notas del silbato de Kari y las del que contesta ya están, por código (`silbato` y `silbato_largo` en `sonido.ts`), con los cascabeles de Orm y el suspiro de la Vieja. Los pasos de Eirik debajo de las tablas de Vigdis (van de un lado al otro, se paran justo abajo si uno se queda quieto encima, y dejan
de oírse con `m4_grieta`: es la misma seña que sirve contra él en la Grieta). El plato de barro contra la madera, boca arriba y boca abajo, que se distingan con los ojos cerrados. Las campanillas del redil, el cascabel del trineo viejo, el hielo que aprieta el barco, la lámpara que se apaga.

**No mover sin volver a correr los bots**: `TIRAS`, `CASAS`, `PUESTOS`, `SUBEN` y `CIERRAN`.

**Flojo, dicho.** Nadie lo jugó con las manos: los bots dicen que se puede, no que se entienda. El petirrojo mide casi el triple de lo que mide uno de verdad, para que se vea desde arriba, y aun así es chico. Los cuatro hallazgos todavía no existen en ninguna tierra. El calor no cuesta casi nada en un
pueblo (la vida vuelve sola). Los vecinos van derecho de un punto a otro: si se mueve un bulto, hay que mirar `SUBEN`. La boca a los Picos sigue pidiendo el arco del catálogo, que no está horneado (`umbral_arco|nieve`, un aviso en la consola que no hace nada): el que se ve es el propio. Los textos nuevos (34 líneas de vecinos y 10 de lugares) esperan que Rick los lea, y no se le pueden mostrar sin contarle la ley.

## Los Picos (`a4_picos`), vestidos y cerrados (2 ene 2027)

**La idea que se recuerda: la cuenta no da.** Siete salieron del Fortín y cada vez que falta uno la nieve dice cómo, hasta que el que juega encuentra una fila con su propia suela, que no viene de ninguna parte (sale de una piedra volteada) y que termina parada en la punta de la cumbre, justo donde hay que pararse para mirar. Ahí no hay
nadie abajo. El que está donde se acaban esas huellas es él.

**La ficha.**
- **Qué decide**: por dónde pisa. Cortar derecho por la nieve limpia es más corto y deja un hilo que las manadas siguen. Ir por la pizarra, por la cresta o encima de lo que ya pisó otro es más largo y nadie lo encuentra. Y delante de unas huellas que se acaban: pegarle primero a esa nieve, rodear, o pasar.
- **Qué le cuesta**: mirar el piso es ir más lento. El que no mira paga con sangre (abajo, los números). En la cresta el viento borra lo que no se leyó a tiempo.
- **Por qué volvería**: su propio rastro queda en la partida y se ve la próxima vez. Los siete no se hallan en una vuelta, la perra que los guiaba sigue sentada en el hielo, los cuatro del fuego se pueden calentar en vez de matar, y la cumbre muestra el camino entero de todas las veces que subió, con tantas lámparas abajo como dejó prendidas.
- **Las cinco ideas más obvias de una montaña nevada, ninguna usada**: la ventisca que mata de frío con hogueras para salvarse, el yeti, el puente colgante que se corta, el lago que se quiebra al pisarlo y el ermitaño de la cueva que te da una misión. El tobogán y la cornisa los pedía el encargo: uno sale de seguir a un niño, la otra ya se comió a
  uno antes de que llegues y se ve el mordisco.

**La gramática de una huella** (se aprende mirando, no sale en ningún texto):

| lo que se ve | lo que quiere decir | dónde se aprende |
|---|---|---|
| una fila que se acaba en la nieve | hay alguien abajo | el primero, entre el camino de los siete y la peña de la entrada: se apartó, los pies juntos de cara a la piedra, una mancha amarilla |
| una fila que se une a las demás con los pasos cortos y abiertos | no llegó: se fue caminando de espaldas | al pie del farallón: la sigues «hacia atrás» y está sentado en la cueva con las siete raciones |
| dos filas que se vuelven una, más honda | lo va cargando | en la cuesta. Al fuego llegan tres filas y los asientos son cuatro |
| la honda que de pronto vuelve a ser liviana | ahí lo dejó | al lado de un cuerpo con dos abrigos. El que los puso está de rodillas más allá, sin el suyo, mirando para atrás |
| una fila que termina en el aire | mirar para abajo | el mordisco de la cornisa, y el montón con una bota |
| una fila que empieza en un hoyo | alguien se paró, y anda por ahí | los seis hoyos de arriba: los dueños están de espaldas a uno, mirando la salida |
| muchas vueltas alrededor de lo mismo | no quiso irse | la perra, en la laguna |
| un montículo que echa vapor | el que espera respira | los cinco bandidos tapados con telas del paso. Los otros montículos no echan nada |
| pies chicos que casi no hunden | solo se leen con el sol de lado, y se pierden en cada sombra | cruzan la montaña entera y pasan por las tres pistas de `m4_sangre` sin que nadie lo diga |
| la misma suela que traes, con las dos puntas de hierro adelante | nunca estuviste aquí | sale de la quinta piedra volteada y termina en la cumbre |

**Los siete** (`encuentra(d, n)` da vuelta su plato en el Fortín, y dice una línea de lo que se ve, nada más):

| n | quién | cómo se acaba | dónde |
|---|---|---|---|
| 1 | el que se apartó | sale de la nieve: hay que vencerlo | peña de la entrada |
| 2 | el que fue por agua | debajo de la ventana que la perra le limpió al hielo, con el balde en la mano | la laguna |
| 3 | el que caminó de espaldas | sentado al lado de la leña sin prender. La yesca la tenía otro | la primera cueva |
| 4 | el enfermo | con dos abrigos encima | contra la peña, al oeste del fuego |
| 5 | el que lo cargó | de rodillas, sin abrigo | a veinte pasos del otro |
| 6 | el que se asomó a contar bandidos | se cayó con el pedazo de cornisa | al pie del farallón de arriba |
| 7 | el que contaba | sentado al lado del vigía de trescientos inviernos: seis rayas en la piedra y una empezada | el risco |

**Los de abajo** (`ENTIERROS`, 31 en nueve sitios). No se ven ni se pueden señalar. Salen cuando uno pasó a menos de 3,3 celdas y ya se está yendo, o sea por la espalda, o si se queda parado encima 1,9 s. Cualquier golpe o poder tirado a esa nieve (`menteUsa` avisa por `__usa3`, un enganche de una línea en `mente3d.ts`) los deja a tiro 1,8 s: el primer daño
que reciben vale por tres y quedan aturdidos 1,6 s. Con el ratón, al pasar por encima de donde se acaban las huellas sale una sola palabra, «Nieve», y el clic pega ahí (hace falta: sin nadie a la vista, el que pelea con las manos solo caminaría). Dos sitios son otra cosa:
- **el fuego de anoche**: cuatro que llegaron de cuatro lados y se acostaron alrededor de las cenizas. Vinieron a calentarse. Si uno se queda quieto en el centro cinco segundos y medio (el verbo del acto), el fuego prende y se sientan. No hay pelea, y se quedan ahí para siempre (`picos3d.paz`).
- **el Campo Liso**: ni una huella y un cofre en el medio. Tres que gatean por debajo, y se les ve el lomo y el surco que dejan. Sienten los pasos: si te quedas quieto te pierden.

**Las manadas** (`MANADAS`, tres: 5, 5 y 4) no buscan a uno, buscan sus pisadas: andan su vuelta, y si cruzan un rastro fresco lo siguen nodo por nodo (aúllan al encontrarlo). El olfato salta 5,2 celdas sin marca, no más. En la pizarra, en las lajas, en lo pisado y encima de una fila ajena no queda marca: ahí se paran a oler y vuelven a lo suyo.

**La cornisa.** Caminar por ella no hace nada, correr un segundo la raja y se cae con uno (un quinto de la vida, y a empezar la subida de nuevo). Tocarla desde atrás la tira encima de los ocho bandidos de abajo: mueren todos menos el que manda, que queda a un tercio. Su campamento lo dice: pusieron la guardia mirando al camino.
**El tobogán.** Las huellas de Kari se acaban en la nieve de arriba. No hay nadie abajo: hay un agujero. Doce segundos y 235 celdas por el canto derecho de la montaña hasta la entrada. Queda abierto en la partida.
**La cumbre.** Uno se para en las dos huellas que ya están ahí, se calla el viento, la vista da la vuelta por detrás, sube y se ve la montaña entera: las filas de los siete acabándose una por una, la de la misma suela, la propia, y abajo el Fortín con las lámparas que dicen `cuenta(d)`. Moverse la corta. Al volver, hay pasos nuevos con esa suela que llegan
a tres de la espalda y se acaban. (El cuerpo es `estudia`, y vale la ley: pegarle primero.)

**Dos secretos en el código.** Al final de los pies descalzos, al lado de las Minas, si uno se queda quieto aparecen más, uno por uno, hasta lo que él guardaba detrás de la polea. Y el que llega arriba con menos de treinta huellas en nieve limpia (se puede: pizarra, lajas y pisar donde ya pisó otro) ve la montaña sin su línea, el viento de la cresta no
vuelve a soplar, encuentra algo en las dos huellas y nadie le sale por detrás, porque no supo por dónde iba.

**Kari y su papá, decidido.** El papá se queda en el Glaciar: el juego ya lo tiene ahí (`f_glaciar`, en `actos.ts`: «¿Hijo? ¿Eres tú? Te busqué toda la noche»). Aquí está la noche entera escrita: las botas chicas, las grandes que buscan de lado a lado y se paran a silbar cada tanto, el hueco entre dos piedras donde se sentó el niño y las grandes que le
pasan a cuatro pasos, el tobogán por donde Kari volvió «por el otro lado», y las grandes que se van solas por la salida al Glaciar. Arriba, cada medio minuto, se oyen desde ese lado las dos notas del silbato una octava más graves. `trae(d, 'silbato')` lo llama quien haga el Glaciar, y desde ahí esto se calla solo (mira si `dio` tiene el silbato).
**La Vieja**: `trae(d, 'perro')` al calentarla (4,6 s quieto a su lado). Desde ahí va adelante de uno y se para a mirar donde hay alguien abajo, sin ladrar. Es la ayuda del que lee.

| archivo | qué tiene |
|---|---|
| `mundo3d/picos_forma.ts` | **todas** las medidas en `a` y `b`, como el Fortín: farallones (`F1`, `F2`), `TIRAS`, `PENAS`, `SITIOS`, `ENTIERROS`, `MANADAS`, las filas de huellas (`filas`, `TUYA`, `PARADOS`) y `celdas` |
| `mundo3d/guion_picos.ts` | lo que pasa. `__picos4` para probar: `.ya(a, b)`, `.raja(false)`, `.destapa(d)`, `.paz()`, `.despierta()`, `.S` |
| `mundo3d/picos_gris.ts` | lo que se veía en gris (`__picosGris`), y el pueblo de abajo con sus lámparas, que se sigue usando en la cumbre |
| `mundo3d/picos_obras.ts` | lo que se ve vestido: junta la roca, las cosas y la gente, y hace lo que cambia (la cornisa, lo que se cae, los hoyos, el oso, el hielo del tobogán). Lo demás, en «Cómo quedaron vestidos» |
| `mapas/a4_picos.ts` | el plano: lugares, cofres, peleas, rastros |

La partida gana `picos3d` (opcional): el camino en letras (unas 1 200), el tobogán, los del fuego, si ya vio y si llegó limpio.

**Probarlo.**
```
npx tsx juego/herramientas/acto3d/picos_plano.mts /tmp/x.json && python3 juego/herramientas/acto3d/picos_lamina.py /tmp/x.json /tmp/x.png      # dos segundos: qué se pisa, distancias, en qué cae el que va derecho, filas que pasan por la roca, y el plano con las sombras de verdad
turno.sh sim node juego/herramientas/acto3d/picos_bot.mjs <recorre|lee|nomira|fuerza> [semillas] [corta|larga]      # VERBO=1 dice el tiempo y la sangre de cada tramo
URL=http://127.0.0.1:<puerto>/ turno.sh nav node juego/herramientas/acto3d/picos_mira.cjs /tmp/x.png [pc|movil] 'campo;laguna;cumbre'      # nombre:a,b:js, y cumbre@7 la mirada a los 7 s. @archivo.js en vez del js, y si devuelve una función sale en `dato`. En Fino: BANDERAS=__fino3d=2 REC=0,0,1520,1000 MAG=1
/tmp/w/acto3d/py/bin/python juego/hornear/sonido/picos3d.py      # los once sonidos (SAL=<carpeta> los deja en wav)
```

**Lo medido.** 28 410 celdas que se pisan, casi el triple del Fortín, de ellas 25 212 de nieve que guarda huellas. 57 filas, 6 271 huellas de anoche. Del Fortín al Glaciar, 256 celdas por lo derecho (56 s corriendo) y 264 sin pasar cerca de nadie. La vuelta entera sin pelear, con los 27 sitios y los ocho cofres, 8 min 38 s. Nada queda a más de 31 celdas de algo que
mirar, 10 de media. De todas las celdas libres se vuelve a la entrada. 80 enemigos, 31 de ellos abajo.

(Los bots de hoy y las cuentas del teléfono, en «Cómo quedaron vestidos».) Las tres pistas de `m4_sangre` caen a media celda de su sitio. Las manadas huelen a uno de una a cinco veces por vuelta y casi siempre lo pierden.

### Cómo quedaron vestidos (2 ene 2027)

El plano, el sol y las filas son los del gris: se vistió encima y no se movió una huella. Lo único que cambió de sitio es **el primer enterrado**, que pasó del costado de la peña al lado del camino de los siete (5,35 · 105,5, a tres pasos y medio del medio de las huellas): se apartó igual, de cara a la misma piedra, pero ahora el que sube sin mirar lo despierta siempre (3 de 3) y es donde se aprende.

| qué | cómo está hecho | dónde |
|---|---|---|
| **la pizarra** | toda la montaña cae para el mismo lado, como las hojas de un libro tirado (`S` en picos_talla.ts, `PZ` en picos_glsl.ts: **si cambia uno, cambia el otro**). La cara lisa mira al sol y se pone de cobre; el canto roto mira para acá y queda azul. Láminas de grueso desparejo, diaclasas con hielo viejo, óxido que chorrea, líquen, y la nieve en la repisa de un banco de cada dos. Lo mismo en el terreno (pinturas 2 y 7) y en las piezas de clase 2, en cuentas, sin una textura nueva. Se prende con `uPizarra` y se suelta al salir | `picos_glsl.ts` |
| **las peñas, los farallones, el risco, el borde** | tajadas cortadas del bulto que el terreno ya tenía, partidas en escalera hacia acá. Ninguna de las 28 se repite (`MANERA`, una de ocho formas más su semilla). `hundePena` baja el bulto del terreno un 44 % debajo de cada una: la punta la ponen las láminas, del mismo alto, y la sombra cae donde caía | `picos_roca.ts`, `picos_talla.ts` |
| **la nieve con espesor** | labios, mantos, ventisqueros, la cornisa y lo que se cae llevan la misma costra que el piso (`nieveP`), y en lo parado las capas de cada nevada | `nevero`, `ventisca` en `picos_talla.ts` |
| **lo que alguien hizo** | los túmulos (el abierto, el del barco boca abajo con dos remos cruzados, el de las trenzas con plomos, el de las astas y el del trineo chico), cada uno con su piedra boca abajo; las cinco del rincón (la quinta, levantada de un lado: de ahí sale la fila); el trineo, la piedra de los nombres, el banco del vigía con sus seis rayas y una empezada, las siete raciones y la leña sin prender, el fuego de anoche, los dos campamentos, las cuevas, la polea y los dos arcos (las quijadas de la ballena al Fortín, tres láminas vencidas con una soga de plomos al Glaciar) | `picos_cosas.ts` |
| **los siete, el vigía y los de la puerta** | vecinos que ya había, puestos en su postura a la fuerza (`POSES`) y pasados a pieza quieta: no cuestan más que una piedra. La herramienta del vecino no va. Lo que dice de lejos quién era es su ropa: la faja, la bufanda que se heló tirando para donde sopla el viento, el abrigo con la manga vacía | `picos_gente.ts` |
| **el de la laguna** | el mismo cuerpo aplastado en el plano del hielo por donde mira la cámara, con la pintura de «algo adentro» del Fortín | `bajo` en `enHielo` |
| **la cornisa** | labio gordo, hueca por debajo, el corte fresco del mordisco en capas, y un pelo azul a tramos por donde se va a partir (está desde el principio: se ve si uno sabe mirar) | `picos_obras.ts`, `grieta_cornisa` en el guion |
| **el tobogán** | los costados son hielo que se ve por dentro. El que baja va sentado: una postura encima de lo que traiga puesto (`RESBALA`), sirve a los ocho | `canto` en `picos_obras.ts`, `posa` de `templo_pose.ts` |
| **la cumbre** | el cielo de la tarde, las cumbres que asoman de la niebla, el sol con sombra en la montaña entera y las filas que se dibujan una por una hasta donde se acabaron. El terreno de lejos va con un punto de cada dos y su sombra con uno de cada cuatro; todo vuelve a como estaba al terminar | `picos_cumbre.ts` |
| **lo vivo** | la nieve que se vuela de los filos en hilos, dos cuervos que se paran al lado del que te falta y lo miran (cuando llegas se corren al siguiente, y en la cumbre no se van), la sombra de una nube que cruza cada minuto y pico, el vapor del oso | `picos_vida.ts`, `uNubeS` en `luz.ts` |
| **los sonidos** | once, del código (`juego/hornear/sonido/picos3d.py`): la costra, la nieve honda y la laja suenan distinto y **es la misma costra que se ve** (`costra` copia la cuenta de la tarjeta); el filo hueco y cuando se viene; las dos notas graves del Glaciar; la soga de la polea; lo que va por debajo; el lobo que halló el rastro y el que lo perdió. En la cumbre se calla el ambiente | `picos_suena.ts`, `pi_banco.json`, `acto1/sonido/pi.bin` |

**Banderas**: `__picosGris` (todo lo de antes), `__sinHilosP`, `__sinCuervosP`, `__sinNubeP`, `__sinPicosSuena`.

**Arreglado de paso**: el tobogán del gris no se bajaba por el hielo. El juego saca al héroe de lo que no se pisa en cada cuadro (mundo.ts, «caída segura») y lo dibujaba diez celdas al costado, pegado a la pared; `encarrila` se lo impide mientras dura. Y la montaña de afuera le pasaba por delante a la mitad de la bajada: `topeTobogan` le pone techo a lo que no se pisa.

**Lo medido** (lo del gris vale: celdas, distancias, filas). En modo teléfono, cuadro parejo: 151 a 218 mil triángulos andando, el filo con los bandidos 221, el campamento 253, la polea 216. El primer cuadro de una luz nueva pica a 480 o 580 mil, porque rehace las sombras de golpe. La cumbre, 260 a 317 mil (eran 680). `limites.cjs movil`: 16 texturas, 7 atributos, 9 varyings, 95 uniformes.

| bot (la arcanista, tres semillas) | al Glaciar | la vuelta entera | emboscadas | pegó primero | sangre | pociones |
|---|---|---|---|---|---|---|
| el que lee | 1:16 a 1:24 | 4:25 a 5:02 | 0 | 4 en la corta, 8 en la larga | 0 a 0,1 en la corta. En la larga, con seis semillas: 0,1 a 0,4 en cuatro y 2,8 y 3,7 en dos | 0, y 3 y 5 en esas dos |
| el que no mira el piso | 1:20 a 1:26 | 6:14 a 8:21 | 4 en la corta, 8 en la larga, **el primero siempre** | nunca | 1,2 a 1,6 y 4,3 a 6,5 vidas | 1 a 2 y 4 a 8 |
| el que entra a la fuerza | 1:22 a 1:24 | | 4 | nunca | 1,2 a 1,4 | 1 a 2 |

Nadie murió. **Lo del que lee no es nuevo**: el gris de antes, con las mismas seis semillas, da 0 a 0,3 en cuatro y 2,9 y 3 en dos. Las tres semillas con las que se midió habían caído todas del lado bueno. Una vuelta larga de cada tres, una manada lo encuentra y pelea de frente.

**No mover sin volver a correr los bots**: `TIRAS`, `PENAS`, `ENTIERROS`, `SITIOS`, `F1`, `F2`. Una fila que pase por la roca la dice `picos_plano.mts`.

**Los cuerpos** propios, hechos: ver «Los cuerpos de los Picos», abajo.

**Flojo, dicho.** Los sonidos están hechos y medidos en volumen, pero nadie los oyó. Nadie lo jugó con las manos. Las manadas caminan sin bajar la cabeza. Con las botas de los héroes que no son la arcanista ni el templario no corrió ningún bot, y la postura del tobogán se miró solo con la arcanista. Las presentaciones (la hora azul, la cornisa, la cumbre) no llevan música propia ni voz. Falta verlo en un teléfono de verdad. Los textos siguen siendo los del gris: esperan que Rick los lea, y no se le pueden mostrar sin contarle la ley.

### Los cuerpos de los Picos (2 ene 2027)

Detrás de `__picosPrestados` (antes de cargar) los de antes: el zombi, el bandido, Thor y el oso de masa.

| quién | la idea | lo propio |
|---|---|---|
| **el escarchado** (`escarchado.py`, `escarchado_clips.py`) | no es un muerto azul: es un pastor de la misma gente del Fortín que se congeló haciendo algo y lo sigue haciendo. **Tres cuerpos, uno por silueta**: `escarchado` (el que llama, las manos en bocina; el pelo y la bufanda volando para un lado y la cencellada creciendo para el otro), `escarchado_abraza` (vencida sobre un hueco debajo de una manta) y `escarchado_gatea` | no respira nunca (ni el pecho). Rodillas duras: el pie da la vuelta por afuera. Cuando te ve cree que eres el suyo y corre con los brazos abiertos. No muerde: **agarra** y te cierra contra él. Al morir se le cae la costra, mira las manos y se sienta. Ahí se queda |
| **la que abraza, el pecho** | cuando abre los brazos para agarrarte, toda la pechera es costra blanca menos un sitio del tamaño de un niño: ahí está la lana del vestido, hundida un pelo, con su punto, y unos cristales gordos en la orilla. Es una falta, no un dibujo (la primera vez fue una figura azul de borde limpio y parecía un estampado) | pieza `pechera` y `cristales` |
| **el bandido de la nieve** (`bandido_nieve.py`, hace también de `saqueador` en el acto 4) | un desertor del Fortín debajo de una vela de barco vieja, la cara envuelta, raquetas de sauce y el cuchillo de desollar. Uno de cada tres, con antiparras de hueso. **El que manda** (`manda`, el campeón) no se tapa: lleva el abrigo de alguien más grande, con las mangas que le comen las manos | vivo: echa vapor, también echado debajo de la tela. Anda con las piernas abiertas y la rodilla alta. `atacar_1`, de abajo para arriba como se abre una foca; `atacar_2`, te agarra de la ropa con la zurda y mete el cuchillo de costado. Cae de dos maneras (`muertes` en la ficha) |
| **la Vieja** (`perro_trineo.py`) | la base de todos los perros de trineo: los huesos se llaman como los de Thor, la forma no. Blanca del hocico, flaca, un ojo nublado, una oreja vencida, el arnés con la tira cortada | al calentarla se levanta, se sacude la escarcha y recién ahí te sigue. `senala`: la cabeza baja y una mano en el aire, donde hay alguien abajo. Si no hay nadie se para y **te mira la boca** (`mira`), después se sienta, y si te quedas da la vuelta entera y se hace rosca. No hay ningún clip de ladrar |
| **el oso** (`oso.py`) | pardo, enorme, dormido. Se esculpe echado y no se para nunca | **avisa**: la oreja, el ojo, la cabeza, la mano que sube y se queda arriba, 1,2 s en total. Recién ahí pega (el mismo 12 % de antes). El que se aparta en ese momento no pierde nada |

**`helados.py`, para los que vengan del hielo** (el ejército de Hrodulf, Eirik). Cada uno se esculpe **en la postura en que se quedó** (`en_postura`), la ropa se suelta con el viento de costado y se deja tiesa ahí mismo (`helada`: ni un hueso, ni un resorte, no cuesta nada por cuadro), y esa postura es el reposo del archivo. `escarcha` pinta la costra del lado de donde venía el viento, `piel_helada` la cera debajo del hielo y las puntas negras, `plumas` la cencellada (crece contra el viento, la tela vuela a favor) y `nevada` la nieve con espesor. Lo que es costra va en sus propios huesos (`costra_...`) para poder caerse.

**Un perro más**: un renglón en `PERROS` (talla, `flaco`, `pelaje`, `orejas`, `cola`, `arnes`, `pelo`, `anos`) y, si hace falta, otro en `PELAJES` (hay cinco pelajes ya hechos). `perro_trineo.py <nombre>` lo escribe con los quince clips: `quieto`, `mira`, `senala`, `alerta`, `caminar`, `correr`, `galopar`, `olfatear`, `sentarse`, `sentado`, `apoya` (la cabeza en una rodilla), `sacudirse`, `echarse`, `echado`, `levantarse`. `ver <nombre> clip:f:rumbo` lo retrata sin el motor.

**Lo que enganchan**: `actores.ts` (`siluetasDe`; `muertes` y `tono` en la ficha), `mapas/siluetas3d.ts` (qué silueta le toca a cada uno de un grupo: no van en fila, ni alternados, ni a la misma distancia, y el que gatea queda atrás y arranca un momento después. No toca vida, daño ni velocidad), `gestos_picos.ts` (lo que suena y salta), `cuerpo.ts` (`pelaje` en la ficha) y el guion. Dieciséis sonidos del código (`juego/hornear/sonido/helados3d.py`, `he.bin`): el que llama no tiene voz, es el viento que le pasa por las manos, y al quebrarse suena una sola vez el cencerro que llevaba helado.

**Hallado de paso**: fuera de un pueblo nadie llamaba a `__gente3d`, así que **la Vieja no salía** en el juego de verdad. Ahora la llama el guion.

**Lo que costó.** Devolver a la figura de pie lo esculpido con los codos muy doblados hacía estallar los puntos: por eso el reposo es la postura. Una manga cruzada sobre el pecho, en la misma pieza que el tronco, se estira como un chicle al abrir los brazos: van aparte, y la manta casi no sigue al brazo (`tieso`). La nieve en la cabeza como un casquete se leía a gorrito, y las botas nevadas a pies descalzos.

**Lo medido.** Triángulos de cerca, del teléfono y del detalle al tope: el que llama 6 358, 1 730 y 7 296; la que abraza 6 257, 1 729 y 6 814; el que gatea 4 749, 1 677 y 5 308 (27 huesos, 12 movimientos, 926 KB los tres juntos: lo que pesa un enemigo de siempre). El bandido 6 927, 2 487 y 7 141 (516 KB). La Vieja 12 024 y 2 877 (533 KB) y el oso 11 522 y 2 726 (355 KB), que son uno solo cada uno y no llevan tercer nivel. Diez en pelea, en modo teléfono: **207 mil triángulos el cuadro entero, contra 250 mil con los de antes**, con las mismas 191 llamadas. `limites.cjs movil`: 16 texturas, todo cabe. `vivos.cjs a4_picos,a1_refugio`: queda viva una sola tierra. El oso con la lógica de verdad: el que se aparta en el aviso, 0; el que se queda, 42 de 369. El bot que no mira el piso, tres semillas: 4 emboscadas, 1,2 a 2,2 vidas y 1 a 3 pociones (antes 1,2 a 1,6 y 1 a 2), ninguna muerte: los escarchados se paran en otro lado.

**Ver a los cuatro**: `cuerpos_hoja.cjs` con `"antes": "O.claro = __picos4.cel(4, 84)"`, `QS='&entrada=s&acto=4&heroe=arcanista'` y `BANDERAS=__acto4`.

**Flojo, dicho.** Nadie oyó los sonidos ni lo jugó con las manos. En las cuevas oscuras del acto no se los vio todavía, porque esas tierras no existen: el valor está pensado para eso (cara, escarcha y manos claras), falta mirarlo. El que llama corre con los brazos abiertos pero con la falda tiesa, y en la zancada larga la tela no acompaña a la pierna. La rosca de la perra se lee de lejos; de cerca, las patas quedan metidas debajo del lomo. El ballestero de los bandidos sigue siendo el de Santa Oria. Falta verlo en un teléfono de verdad.

### La segunda mano de los Picos (2 ene 2027)

El acabado de cerca. No se movió una medida, una fila ni un color de la nieve: las cuentas de `picos_forma.ts` son las mismas y los bots no hacen falta otra vez.

| qué | cómo está hecho ahora | dónde |
|---|---|---|
| **la pizarra** | mirada en fotos de pizarra partida: la cara por donde se abre es lisa y mate, con dos o tres escalones de hoja que empiezan y se acaban (`hojaP`); el canto son hojitas cortas, unas metidas y otras salidas. Cada capa se parte en pedazos de a lo sumo celda y pico, girados a su manera (`trozoP`), y **la raya entre dos capas solo se ve donde una asoma más que la otra** (`filoP`): por eso ninguna sigue derecho. Donde la cara va casi paralela a la hoja, lo que se dibuja por capas se apaga (`par`): ahí estirado era la veta de madera | `picos_glsl.ts` |
| **el color** | el sol es naranja y el cielo azul: una piedra azulada da violeta. La pintura se compensa según para dónde mira (`sl`), y sale gris tibio al sol y gris azulado en la sombra. El óxido nace en una grieta y chorrea | lo mismo |
| **las peñas** | hojas enteras de lomo quebrado (`hoja`), de tres gruesos, **partidas por manojos**: unas cuantas se quebraron juntas, a la misma altura. Si cada una sale por su lado son tablas paradas, y si todas son bloques, cajones. Al pie, losas caídas (`caida`), que van con su propia cara como plano de partida | `picos_roca.ts`, `picos_talla.ts` |
| **el filo mellado** | la pieza trae en la pintura a cuántas celdas está su orilla (`vUv.x`, y lo avisa con el brillo) y la tarjeta la mella y la llena de polvo | `losa`, `pzFilo` |
| **la sombra larga** | horneada una vez al entrar, porque el sol no se mueve: la montaña vista desde el sol, y para cada punto del piso cuánto sol le llega y a cuántas celdas está lo que se lo tapa. Nítida al pie y más blanda cuanto más lejos cae (5 % de la distancia). Cerca sigue mandando la de cada cuadro, así que la del héroe y los enemigos no cambia. En la garganta, mientras el sol se corre, se rehace solo lo que se ve. Va en el hueco de la lámina de la Selva (`uRebT`): **ni una textura más**. Sirve igual para cualquier tierra de sol quieto: `new SolHorneado(M, sol)` y `paso` después de poner la luz. Si algo grande cambia de sitio, `otra()` (la cornisa lo hace) | `picos_sombra.ts`, `solBlando` en `luz.ts` |
| **el viento** | velos bajos y anchos que corren pegados al piso, llegan al filo entero y se derraman por delante de la roca. Su color sale de la misma luz que alumbra a la nieve, y adentro de una sombra se apaga con ella: nunca más blanco que lo que tiene detrás. Quietos en la tarjeta: no cuestan nada por cuadro en el procesador | `picos_viento.ts` |
| **el hueso y la soga** | clase 11, en cuentas: hueso pálido y sucio (en cuanto se va a pardo parece un tronco), con rajas a lo largo que empiezan y se acaban, poros a manchas, la punta blanqueada, líquen del lado de la sombra y nieve arriba y a la derecha. Las quijadas están talladas (`quijada`): chatas, con la acequia del nervio. La soga, con sus vueltas, y el hielo que la mordió a pedazos. Lo llevan también las astas, los patines y los plomos | `picos_hueso_glsl.ts`, `Peon` en `picos_cosas.ts` |
| **las rayas blancas** | el barco y los remos usan la tabla del Fortín. El cofre, una marca (`sinRayas`) que le dice a la nieve que se junte solo en lo que mira para arriba de verdad: sirve para todo el norte | `cofres3d.ts`, `nieve_glsl.ts` |
| **la orilla de la nieve tallada** | `nevero` ya no saca cuadros enteros: el punto de afuera se corre hasta donde la nieve se acaba. Era una escalera en todos los filos, y ahora también se arma cinco veces más rápido | `picos_talla.ts` |

**Banderas** (antes de cargar): `__picosPi1`, la roca, el hueso, el barco y los hilos de la primera mano; `__sombraDura`, la sombra de antes (también en caliente); `__sinHilosP`, sin viento.

**Lo medido.** En modo teléfono, con las mismas cuentas de antes y de ahora (miles de triángulos): campo 177 y 177, laguna 159 y 160, filo 187 y 188, abrigo 171 y 172, la cumbre 279 y 283. Texturas por programa, 16 (`limites.cjs movil`). Un cuadro en la tarjeta de mentira, entre 1 y 5 ms más sobre 35. La sombra se hornea en un cuadro solo, al entrar y cuando cae la cornisa; en la garganta, un pedazo cada tres cuadros. Lo que titila al correr la cámara un tercio de punto (la vara es la nieve lisa: cambia 2,4 y salta un 3,5 %): barco 3,0 y 4,1 %, remos 1,6 y 1,7 %, arco 3,3 y 5 %, peña 2,6 y 4,2 %, farallón 1,4 y 1,3 %, cofre 5,3 y 8,7 % (con las rayas, 7,1 y 8,2 %; los puntos de raya blanca fina en el mismo cuadro bajaron de 480 a 113, lo que queda es el herraje). La roca que tira a violeta en las mismas cinco tomas, de 26 a 15 %, contando el cielo.

**Flojo de esta mano.** De muy lejos (la mirada de la cumbre) las paredes del terreno se leen a teja chica. El hueso, al lado del portal encendido, se pone amarillo por la luz y de un vistazo puede pasar por madera vieja. Falta verlo en un teléfono de verdad.

## Los Socavones (`a4_minas1`), en gris y cerrados (2 ene 2027)

**La idea que se recuerda: la balanza no miente. Pesa a todos, y a ti no te encuentra.** Dos pisos enteros cuelgan de la misma soga (la de la polea de los Picos, «gruesa como un hombre, todavía tensa»). Cuando uno baja, el otro sube, con la gente que tenga encima. Nadie lo dice nunca, y por qué uno no pesa, menos.

**Dónde estamos.** No es una mina con cosas grandes: es el cuarto de ellos. Las alturas son sus muebles: la mesa (8), el asiento (0), el piso (-8) y el hoyo que cavaron en él buscando el corazón del niño (-16), de donde sale la luz roja.
**La brújula**, que se aprende con los pies: al norte se sube, al sur se baja, a los lados es el medio. Cada piso colgado atraca arriba por su borde norte, abajo por el sur y a media altura por el lado de la roca. A la misma altura los dos se tocan y se cruza.

**La ficha.**
- **Qué decide**: a quién hace pesar y dónde lo deja. Uno que te persigue vale más vivo en el sitio justo que muerto en cualquiera, y los muertos se quedan donde caen y siguen pesando: dónde muere cada uno decide a dónde se va el piso.
- **Qué le cuesta**: dejarse seguir. El que los mata donde estén se queda sin nadie que pese y paga con la vuelta larga, a oscuras. El agua arregla cualquier cosa, pero tarda, y lo que le das a un piso se lo quitas al otro.
- **Por qué volvería**: la balanza queda distinta cada vez, desde cada piso se ve un sitio al que no se llegaba, y quedan tres cosas que no se resuelven peleando: la del pozo del hierro, Sigrid y el último plato.
- **Las cinco ideas más obvias de una mina, ninguna usada**: vagonetas sobre rieles, barriles de pólvora y derrumbes, cristales de colores que alumbran, el ascensor con su palanca, y el gigante que se despierta y te corre.

**Cómo se enseña, y cómo se da vuelta** (sin un cartel):

| dónde | lo que se ve | lo que enseña |
|---|---|---|
| la puerta del balde | una gota cae y la piedra sube un dedo (27 gotas, 31 s). Al que se queda al lado esperando se le vuelve un chorro (6 s) | se abre con peso, y quedarse sirve |
| el puente de la grieta | uno está sentado en un plato y el puente está bajo. Te ve, se para, y detrás de él el puente se levanta. Tú te subes al plato y no pasa nada | los demás pesan, tú no. Si cae en el plato, el puente se queda. Si no: traer a otro, o soltar el nudo de la red de piedras |
| los siete del borde | helados, mirando el fondo. Al entrar al piso se sueltan uno por uno, y cada uno que se mueve (o que cae) raja el hielo que lo pegaba al muelle. Al quinto el piso entero se viene abajo, y del otro lado sube otro con cinco bandidos alrededor de su fuego | la balanza grande |
| abajo | se asienta solo a media altura, al lado del de ellos. Si vienen a buscarte y caen del tuyo, se hunde otra vez. Si cruzas tú, el camino queda abierto | dónde muere cada uno |
| el agua | helada a mitad de caer. Se calienta, y una canaleta que gira la manda al piso del oeste, al del este o al pozo chico | un peso que se manda de lejos, con tiempo para llegar |
| la pared de las cuentas | un dibujo por renglón y sus rayas: un hombre una, un lobo media, uno de hielo una y media, una piedra seis, un corazón rojo catorce, y un hombre sin ninguna | quien la lee sabe cuánto pesa cada uno |
| **el último plato** | no queda nadie que pese por uno. Se sube y no pasa nada. Se queda pensando, y baja con cada latido (seis, 7 s). Si camina, vuelve a subir | **se da vuelta: sí pesas, cuando te quedas** |

La primera lección es una gota que abre una piedra y la última un latido que baja un plato: es lo mismo, y el verbo del acto cierra la ley de la tierra. Antes hay dos avisos: quieto encima del hierro, ella sube un poco y vuelve a bajar. Y Thor (0,4) hace crujir lo que tú no.

**Las cuatro maneras de cruzar**: a nivel (tú, y cualquiera que te siga). **La cuchara**, de la mesa al banco: aguanta a quien no pesa, y al que viene detrás lo voltea. Montado, hasta arriba o hasta abajo. Y **por las tablas** de los que vinieron después por hierro, la vuelta entera por debajo: no hay que entender nada. Pasa por la cama, por adentro de un guante remendado con soga de barco, por donde duermen los lobos (cinco
camas, y al lado de una un par de botas) y por **el balcón**, debajo de todo, donde la vista sube y se ve la balanza entera: si nadie la movió todavía, los siete lo ven pasar allá abajo y se mueve ahí, con gente. Atajo que se abre desde abajo: **el farol**, por dentro. Sube solo con quien no pesa; arriba, baja con el que se queda quieto.

**La que bajó por hierro** (`trae(d, 'guante')`). Es una mujer hecha, de oficio. En el pozo del hierro hay dos platos chicos: arriba el hierro, atado con un cordón rojo (el de sus guantes: «El cordón se lo cortó ella. Para trabajar mejor»), abajo algo rojo a oscuras. Bajó para que el hierro subiera, que era lo único que tenía para pesar, y no quedó nadie arriba. Cualquiera que pese y se pare en el hierro la sube, o el agua. Uno
solo, quieto, casi: con Thor al lado, sí. Sale sentada, mirando para arriba, entera. Hay que quedarse a su lado para que abra la mano. Una sola línea, la del guante.

**Sigrid.** Espera abajo, al lado de su lumbre. Los dos pisos llevan su farol, así que la luz va a donde va el piso, y ella camina mientras haya luz. Se le dice que espere o que venga: esperando se para debajo del farol, encima de lo que lo lleva, y ahí no le pasa nada nunca, tampoco si uno se va a otra tierra y vuelve (`seQueda3d`). A oscuras da tres señas sin una letra (a los 2,2 s se abraza, a los 4,4 mira atrás, a los 6,6 deja
de contestar) y a los 9 pasa lo que pasa: es la traición de la misión, la misma, pero la manda la oscuridad y no la distancia (`destinoEscolta.d0`). Por las tablas no llega nunca. El camino bueno es dejarla en el piso del oeste, mandar el agua al del este y subirse cuando ella pasa a la altura de la terraza. **Pesa como tres**, y la balanza lo dice antes que nadie: al farol que a ti te sube, a ella no.

**Cuánto pesa cada uno** (`PESA`, `AGUA`, `BALANZA`): un hombre 1, vivo o muerto. Un helado 1,5, y 1 cuando se le cae la costra. Un lobo 0,6, Thor 0,4, Sigrid 3, el hierro 1, ella 1,7. El que juega 0, hasta 0,6 si lleva cinco segundos quieto. Un piso se va al fondo con 7 de diferencia y lo suelta con menos de 5,8. El agua entra a 0,8 por segundo, gotea a 0,3 y caben 22; cuerpos cuentan hasta 13: por eso el agua siempre puede más. La
primera vez manda el hielo: cinco que se movieron o cayeron encima, y 3 de agua valen uno.

**Dos secretos** (a Rick no se le cuentan). En la balanza chica se para el petirrojo y su platito baja. Uno se para en el otro y nada: el pájaro pesa más. Si se queda, se nivelan. Y en la mesa de ellos hay un puesto de más, con un plato de tu tamaño encima de un dedal: al que se lo calienta le viene el de la casa, que no se ve (tres pasos, el plato de la sopa, la cuchara que se levanta sola), y le sirve.

| archivo | qué tiene |
|---|---|
| `mundo3d/socavon_forma.ts` | **todas** las medidas: `TRAZOS` (lo que se pisa), `PLATOS`, `MUELLES`, los pesos, `SITIOS`, `FAROLES` (hasta dónde se camina con luz), `BULTOS` (lo que dejaron), `ALTOS` (lo que taparía a uno) |
| `mundo3d/mapas/a4_minas1.ts` | el plano: lugares, cofres, quién anda, el color del mapa grande |
| `mundo3d/guion_socavon.ts` | la balanza, los pesos, el hielo, el balde, el puente, el agua, el pozo, la cuchara, el farol, el último plato, los tres de la tabla (un nudo, y bajan solos), Sigrid, los dos secretos |
| `mundo3d/socavon_gris.ts` | lo que se ve, en gris |

**Enganches nuevos, de una línea, en `juego/mundo.ts`** (sirven a cualquier tierra con pisos a distinta altura): `__otroPiso3d` (a otra altura no se pega), `__salta3d` (dónde cae un salto: no cruza la roca, no sube más de 4,6 ni baja más de 9,5, y al hoyo no se salta), y `seQueda3d` en un aliado (no viaja con uno). La partida gana `socavon3d` (opcional): lo abierto, el agua, dónde descansa la balanza, los caídos y dónde quedó Sigrid.

**Los que caen en lo que cuelga** se quedan y pesan: `S.caidos` los anota aparte, mientras dure su cuerpo de verdad se ve ese, y cuando el juego lo retira sale uno barato en el mismo sitio. Se guardan al salir y vuelven al entrar (y los siete y los cinco que ya cayeron no se levantan de nuevo). `sobre` le dice al que va encima dónde va a estar el piso un suspiro después (`vel`), porque el cuerpo lo sigue con atraso y los pies se hundían.

**Probarlo.**
```
npx tsx juego/herramientas/acto3d/socavon_plano.mts /tmp/x.json && python3 juego/herramientas/acto3d/socavon_lamina.py /tmp/x.json /tmp/x.png [tres|arriba|nivel|abajo]      # un segundo: qué se pisa, distancias, y el plano con la balanza en cada posición
turno.sh sim node juego/herramientas/acto3d/socavon_bot.mjs <recorre|entiende|camina|sigrid|oscuro|encerrado|saltos|escena> [semillas]      # HEROE=monje,templario  FUERTE=1 (nivel 48)  VERBO=1  y `js` con JS='...' para mirar algo
URL=... turno.sh nav node juego/herramientas/acto3d/socavon_mira.cjs /tmp/x.png [pc|movil] 'siete;baja;nivel;ella;latido'      # en el banco. GRANDE=1, la vista abierta
URL=... SOLO=llega|escena|vuelve|sigrid|veta turno.sh nav node juego/herramientas/acto3d/socavon_pagina.cjs /tmp/x [pc|movil]      # la página de verdad
```
A mano, `__acto4` antes de abrir y `__ir('a4_minas1')`. `__socavon4.ya('muelleA')` va a un sitio, `.balanza(1|0|-1)` pone el piso del oeste arriba, a nivel o abajo, `.despierta()` los siete, `.manda()` le dice a Sigrid, `.S` todo lo que se mueve. `__sinVistazos` sin las dos miradas.

**Lo medido.** 14 972 celdas de piso y 1 625 que cuelgan, 69 enemigos, 7 cofres. De la boca a la Veta, 558 celdas a pie sin tocar un plato. La vuelta entera sin pelear, con cada cosa que se mueve, los 7 cofres y los dos secretos, 10 min 43 s. De 600 sitios al azar, con la balanza en sus tres posiciones y a mitad de camino, se sale siempre. 940 saltos desde los bordes con los cuatro que saltan: ninguno en el abismo, ninguno sin salida.

| bot (tres semillas por héroe) | tarda | sangre (vidas) | pociones |
|---|---|---|---|
| el que entiende | monje 1:47 a 1:58, berserker 1:55 a 1:59, cazadora 2:01 a 2:15, templario 2:22 a 2:26, alquimista 2:31 a 2:39, arcanista 2:22 a 3:22 | 1,5 a 6,4 | 0 a 10 |
| el que solo camina | monje 2:22 a 2:30, berserker 2:33 a 2:36, cazadora 2:28 a 2:40, arcanista 2:58 a 3:07, alquimista 3:06 a 3:14, templario 3:12 a 3:25 | 2,4 a 7,1 | 1 a 11 |

Nadie murió. La que pasa más justa es la cazadora: llegó a quedar con el 5 % de la vida. **La escena grande pasa siempre**: con los seis, también a nivel 48 con el doble de golpe, el hielo se suelta a los 6 s con seis o siete de ellos vivos y el héroe encima, y el piso tarda 10 s en llegar abajo. Sigrid por la luz, 3 min, y a lo más 3 s a oscuras. El guion cuesta 0,06 ms por cuadro, y en el peor, de 4 a 19. En el teléfono cabe todo (16 texturas), queda viva una sola tierra al salir, y `tapados.cjs` dice bien con la balanza en las tres posiciones. En la página de verdad,
sin errores: la puerta, la escena entera con la vista abierta, salir a los Picos con siete caídos y Sigrid esperando y volver, el último plato y la salida a la Veta (dice que el camino todavía no se abre).

**Lo que le toca a quien la vista.**
- **No se puede perder**: que los dos pisos sean de la misma soga, el tonel que se llena, el hielo del muelle que se raja de a pedazos (`hielo(n)`), las rayas de la pared que se cuentan, el cordón y el guante como lo único rojo arriba, y que lo que lleva un farol se lo lleve de verdad. La esquina de adelante de cada piso va sin soga a propósito: cruza justo por delante de todo lo que hay encima.
- **La luz**: `FAROLES` dice dónde y hasta dónde, y Sigrid camina por esa cuenta: lo que se ve alumbrado tiene que ser lo mismo. Lo demás puede ir más oscuro que ahora. El piso de tierra pareja es del gris: con la pizarra nevada de los Picos no se leía nada.
- **El teléfono**: entre 218 y 360 mil triángulos (los Picos, 151 a 253). Lo que pesa es la roca de los tajos y las sombras de los faroles, no las formas grises.
- **Cuerpos**: Sigrid va prestada (`halla`, con su serrucho en la mano): le falta el suyo, con un clip de sentada, otro de abrazarse y otro de quedarse. La del pozo es una figura gris: merece `helados.py`. Los helados, los bandidos y los lobos ya son los suyos. Ballestero, el de Santa Oria.
- **Sonidos**: todos prestados. Hacen falta: el hielo que se raja cinco veces, cada vez más hondo; el piso que baja y el que llega; la gota en el balde; el plato que cede. Y la escena grande sin música es media escena.
- Si se mueve una medida, volver a correr `socavon_plano.mts`, los bots y `tapados.cjs` con `HORNEA=1` y todo abierto: `ANTES='const X=__socavon4,S=X.S;S.puerta=true;S.gotas=27;S.puertaK=1;S.calzado=true;S.farol=true;S.ella=true;S.p=-8;X.balanza(0);'`.

**Flojo, dicho.** Nadie lo jugó con las manos: los bots dicen que se puede, no que se entienda. Las señas de Sigrid se leen de cerca, y de lejos la tercera (se queda atrás) es la que más se nota. La canaleta dice con letras a qué piso apunta, además de con un dibujo: hay que ver si sobra. El que mata a los cinco bandidos en su propio piso nunca llega a saber del agua. El que va por las tablas llega a la Veta sin pasar por el último plato, y se pierde la vuelta de la tierra. El que llega por los Picos sin la misión de Hakon no ve a Sigrid, así que
la lumbre está sola. Los textos nuevos esperan que Rick los lea, y no se le pueden mostrar sin contarle la ley.

## Se abre Hrimgard (2 ene 2027)

El Fortín y los Picos se juegan de punta a punta con los seis héroes. Hasta que se abran llevan `gris`: se prueban con `__norte4`, y `/tmp/w/acto3d/norte_abre/abre.patch` es lo único que falta. `__sinActo4` quita el acto entero (el que iba por él abre en Yhuantl con todo lo suyo, y si cae despierta ahí) y `__acto4` sigue abriendo las tierras que todavía llevan `gris`.

**Las dos bocas cerradas** (`bocas_picos.ts`, lo que se ve, y `muestra.ts`, lo que se dice). Ninguna es un muro de mentira: cada una se cierra por algo que pasa en la montaña, se mira, contesta y se abre sola el día que exista su mapa (`abierta`), sin tocar nada.
- **El Paso del Glaciar** está tapiado de nieve dura en el arco, con tres huecos por los que sopla y canta. Si uno se queda al lado se abre un palmo y el viento lo cierra otra vez. Si lo toca, está dura como piedra. Después de la decisión de la sangre tibia cambia.
- **Las Minas** tienen la losa de los gigantes abajo, con la soga que no cede y la piedra de la polea colgada arriba. Alguien cava del otro lado y para cuando uno se acerca. Con el calor sube un palmo y cae. Con el mapa puesto sale levantada, con la piedra de la polea abajo.
- La primera vez que uno se queda parado delante, la vista sube y la muestra entera (`levanta`): de cerca quedaba cortada por arriba y no se entendía qué era. El que anda no la ve. Ojo con `vistazo` en lo alto: la cámara ya cuenta lo que subió el héroe, y sin restarlo se va al cielo (igual que en el Muelle).
- El letrero de la salida y el mapa dicen el nombre y nada más («Bajar a» prometía un paso que no hay: `__aun3d`, en `escena.ts` y `juego_ui.ts`).
- La primera vez el héroe dice por qué, y una sola vez en la partida sale el cierre de siempre (`CIERRE`). Queda en `bocas3d`, el mismo campo de Yhuantl. Viajar, el pergamino, caer o una misión no llevan nunca al juego de pixel.
- El rastreador manda primero a la boca y, cuando ya se la vio, dice por qué no se pasa.

**Las misiones con el paso cerrado** (`norte_hoy.ts`, `espera` en `historia.ts`, `__sinHoy4` lo apaga). «El viento que canta» pide ir hasta el glaciar, y eso es lo que se puede: verlo. Al volver, Sigrun contesta por el paso («Tapiado») y pide «La sangre tibia», que hoy se cumple entera en los Picos, con sus dos salidas. El día que el Glaciar exista el orden vuelve solo, porque «en espera» se calcula y no se guarda. Lo demás se acepta y lleva a la boca que toca.

**La gente** (`norte_gente.ts`, `__sinHablarVecinos`). Los ocho que solo soltaban su frase ahora se tocan, se habla con ellos de cerca y cada uno tiene su «Cuéntame». Ulfar contesta sin darse vuelta. Es un campo nuevo del vecino (`charla`), así que los de los otros pueblos siguen como estaban. Hakon y Vigdis tienen su mostrador: su gancho con cuatro clavos y su estante (`trasHakon`, `trasVigdis` en `trato_panos.ts`).

**Por dónde se sube** (`fortin_camino.ts`, `__sinCandiles`). En las primeras pruebas nadie encontraba la cuesta: del portón se veía el callejón de enfrente, que termina en pared. Ahora hay trece candiles de hielo a la altura de la rodilla desde el portón hasta la sala, las huellas de muchos pies van todas para ese lado y el callejón está a oscuras con la nieve sin pisar. Halla lo dice al abrir la puerta y el rastreador también.

**Lo que tapaba la llegada** (en todos los actos). «Guarda una copia en tus archivos» salía encima del barco. Ahora espera a que se cierre el baúl por primera vez o a que se salga a la portada (`copiaTrasBaul` en `resguardo.ts`), nunca durante una llegada ni una película.

**La sangre del arma viva en la nieve** era papel picado. Ahora una de cada tres gotas marca, en un hilo oscuro detrás del que camina, hundida (`__goteaViejo`).

**Dureza de los Picos** (`nivel3d.ts`, con `sim.mjs` y `picos_bot.mjs`). Pociones cada 100 bajas y muertes en 6 a 8 corridas de 4 minutos:

| | Selva | Picos antes | Picos ahora |
|---|---|---|---|
| arcanista | 4,8 | 1,1 | 3,9 sin muertes |
| Rick el monje | 3,8 | 2,4 | 4,6 sin muertes |
| Lavit | 11,3 | 13,3 y una muerte | 8,6 sin muertes |
| cazadora | 9,0 | 3,4 | 5,6 y una muerte en ocho |
| templario | 2,3 | 1,2 | 4,2 sin muertes |
| berserker | 2,6 | 1,0 | 4,5 sin muertes |

Cruzando la montaña entera sin mirar el piso (`picos_bot nomira larga`, tres veces cada uno) no muere ninguno.

**Sin internet.** Todo lo del acto 4 suma unos 22 MB a la bajada (13,1 de cuerpos, 6,8 de suelos, 1,8 de sonidos y la carta del acto 5). `compartido.mjs` toma ahora las cartas `a1` a `a5`.

**Probado en la página armada, con toques y clics de verdad** (`hrimgard.cjs pc|movil`, cada caso por separado con `CASOS=`).
- En modo teléfono, el berserker entero: cae la Madre, su película, Oyá y el barco, los trece de cerca, las dos tiendas y el baúl, el plato y el banco, los Picos a pie, la cumbre, las dos bocas, la sangre tibia con sus dos salidas, el pergamino, la muerte, cuatro viajes imposibles, guardar y abrir, la partida que ya tenía el acto 3 cerrado (el barco la lleva sola), la que nunca pasó del 1 (no se entera), `__sinActo4` y cien pasos al azar. En PC, lo mismo repartido entre los otros cinco. Ningún error de la página.
- La hora del plato (`CASOS=sirven`): los seis salen y cada uno sirve el suyo, y mientras tanto se les puede hablar. Hablarle a alguien que está al lado de un banco no lo sienta a uno.
- El que no lee nada y solo va hacia la luz que ve llega a la puerta de la sala en 24 segundos con el pulgar en la palanca y en 19 con clics, sin entrar nunca al callejón.
- `limites.cjs movil`, las dos tierras con los seis: todo cabe en un iPhone (16 texturas por programa, justo el tope).
- `vivos.cjs`: siempre una sola tierra viva. `memoria.cjs movil`, tres vueltas: lo del juego y las texturas no crecen de la segunda a la tercera, y lo que pide la página entera sube unos 45 MB por vuelta, también en la Selva.
- `tapados.cjs`: 6 celdas de 28.272 en los Picos y 2 de 10.037 en el Fortín quedan tapadas sin que se abra nada.

**Flojo, dicho.** Nadie lo jugó con las manos ni lo oyó. Falta verlo en un iPhone y en un PC con tarjeta. La cazadora es la que más sufre en los Picos. Las misiones que no son la sangre tibia se aceptan y esperan, así que lo que hay para hacer hoy es una misión entera, la montaña y el pueblo. Con `__acto4` las Minas ya tienen mapa y su losa sale levantada: para ver la cerrada, `__bocasCerradas`.

**Si cambian los cuerpos de Una, Ketil u Orm**, lo que hay que volver a mirar:
- **De cerca** (`charla_gente.ts`): lo alto de su cara (`largo`, el mismo número del taller, que acomoda la cámara de la charla), cuánto abren la boca (`boca`) y el ritmo con que hablan (`ritmo`). `hrimgard.cjs` con `CASOS=gente` les habla a los trece y deja la foto de cada uno (`FOTOS=1`).
- **Lo que tocan con las manos** (`fortin_oficios.ts`, y `OFICIO` en `fortin_forma.ts`): está dicho en metros desde sus pies. Una y Ketil se pasan la tripa, el uno sin el otro no se mueve. Los de Orm, en `fortin_esperan.ts`.
- **Los sonidos de cada gesto** (`gestos_fortin.ts`) van por el nombre del clip (`una raspa_1`, `orm pasa_1`): si cambia el nombre, se callan sin avisar.
- **Lo que dicen** (`norte_gente.ts`): habla de lo que llevan y de lo que hacen (la tripa, la sal, los arneses y las mantas).
- **El tope del teléfono**: los programas de estas dos tierras ya usan 16 texturas de 16. Una textura más en un cuerpo lo deja negro solo en el iPhone: `limites.cjs movil` con `ZONAS=a4_fortin,a4_picos`.
- **Sin internet** no hay que tocar nada: los cuerpos entran solos en `lista.json` al armar. `compartido.mjs` solo se corre si alguno empieza a usar algo del juego de pixel (una voz, un ícono, un sonido).
- **Si se corren de lugar**: los candiles de `fortin_camino.ts` pasan a los dos lados de ellos (16 y 25 a la derecha), y `hrimgard.cjs` con `CASOS=luces` dice si el que va hacia la luz termina hablándole a alguien sin querer.
- La tienda es solo de Hakon y de Vigdis (`trato_gente.ts`, `trato_panos.ts`, `trato.cjs`).

**Los textos nuevos esperan que Rick los lea**: los saludos y los «Cuéntame» de los ocho, lo que dicen Hakon, Vigdis, Sigrun, el niño y Oyá (`norte_gente.ts`, `norte_hoy.ts`, `trato_gente.ts`) y las frases de las bocas (`muestra.ts`, `bocas_picos.ts`).

## Hjaldur, el cuerpo del jefe (2 ene 2027)
Está hecho el cuerpo entero (silueta, cara, manos, ropa, hielo, las tres fases, 22 movimientos y la muerte) y su trono. Falta la sala y la pelea puesta en ella: lo que sigue es lo que tiene que saber quien la haga. Es un hombre de trescientos años al que el hielo le creció encima como a una casa abandonada, no un gigante de hielo, y pide perdón mientras levanta el hacha: si algo de la pelea lo hace más fiero, sobra. **Cómo termina no lo explica nadie**: ni un texto, ni un cartel, ni un letrero, ni un commit. Se ve, y ya.

| qué | dónde |
|---|---|
| el cuerpo y el trono | `acto1/cuerpos/hjaldur.c3d` (23 888 triángulos, 6 359 en el teléfono, 102 huesos, 990 KB) y `trono_hjaldur.c3d` (4 680, 107 KB). La cara, en `acto1/ui/hjaldur_cara.webp` (84 KB, 21 la del teléfono), y el retrato de su presentación en `jefe_hjaldur.webp` (ya se carga solo en `__retratos3d.rey_escarcha`) |
| el taller | `herramientas/acto3d/cuerpos/hjaldur.py` (la ropa, el hielo, la ventana del pecho, las placas), `hjaldur_cara.py`, `hjaldur_piel.py`, `hjaldur_mano.py`, `hjaldur_hielo.py`, `hjaldur_trono.py`, `hjaldur_clips.py` (esperar, el trono, andar) y `hjaldur_pelea.py` (los ataques, las fases, la muerte). Se esculpe a tamaño de persona y se agranda 2,5 al exportar |
| la materia | `hjaldur_glsl.ts`: la clase de cada punto va en `parte.w` (4 hielo, 1 lana, 8 lino, 3 foca, 5 pelo, 6 barba, 11 la ventana). El hielo deja ver la lana de abajo, corrida en cada pedazo entre raja y raja: con ruido redondo parecía mármol y de lejos camuflaje |
| lo que lo mueve | `hjaldur_vivo.ts`, enganchado en `actores.ts` con una línea |
| las pruebas | `hjaldur_mira.cjs` (láminas de cualquier movimiento, con la arcanista al lado, y cuenta las texturas de sus programas) y `hjaldur_pelea.cjs` (la pelea de verdad en la nieve de prueba, de punta a punta, y mide cuánto se corre cada pie) |

Para rehacerlo: `cd juego/herramientas/acto3d/cuerpos && turno.sh taller python hjaldur.py armar clips todos exportar` (un minuto y medio; `clips <nombres> exportar` si solo cambió un movimiento, `tira <salida.png> <clip:rumbo:cuántos,...>` para mirarlos sin el motor), y `hjaldur_trono.py armar` para el trono.

### El contrato para quien haga la pelea
1. **El trono**: `new TronoHjaldur(M, x, z, giro, pedirModelo)` en el guion de la sala. `x`, `z` es el medio del asiento en el piso y `giro` hacia dónde mira el que se sienta. Ocupa unas 5 celdas de ancho por 4 de fondo: que el plano lo haga duro. El asiento está a 1,12 m, el de los héroes: `M.asientos.pon({ id: 'trono', x, z, giro, alto: 1.12, fondo: 1.6, ancho: 1.2, trono: true, de: 'madera', al })`. Le falta el respaldo porque se lo llevó él a la espalda: cuando se sienta, encajan.
2. **Dónde nace**: a `TRAS` (2,3) celdas delante del trono, mirando como él. Deja libres 3 celdas más hacia adelante: por ahí vuelve.
3. **Antes de la pelea**: `const H = hjaldurDe(M)` (existe desde que su actor se dibuja una vez). `H.sentado()` lo deja quieto en el trono (se le cae una gota de la barba cada 8 s) y `H.levanta()` lo para y dice cuánto tarda (5,2 s: cruje a los 1,35, se arranca a los 2,5, el pie se trae un pedazo de piso a los 3,4). Mientras `H.enTrono` sea cierto la pelea no tiene que correr (`m.estado = 'dormido'`): él queda clavado ahí.
4. **Los ataques no hay que tocarlos**: mira `kit.at` y le pone el cuerpo con el reloj del ataque, así que el aviso termina justo cuando pega aunque la dificultad lo acorte.

| ataque | movimiento | qué se ve venir |
|---|---|---|
| `aliento` | `aliento` | los hombros le tapan las orejas, junta la nieve de alrededor, cierra los ojos y se dobla (0,95). El chorro sale de la boca 0,42 s |
| `hachazo` | `hachazo` | la sube con las dos, **duda medio segundo**, dice algo y cierra los ojos (1,15). Queda clavada y tira de ella dos veces |
| `juraron` | `llamar` | un toque con el mango, y el golpe (0,95). Después los busca con la mirada, uno por uno |
| `quiebre` | `quiebre` | da vuelta el hacha, la clava (0,62) y hace fuerza hasta los 3,0. De rodillas hasta los 5,4 |
| fases 2 y 3 | `fase_2`, `fase_3` | con el reloj de `kit.trans`. Las placas caen con su peso y se quedan en el piso (también si uno se va lejos y vuelve: viven en `m.hj3d`) |

   Las rajas del hielo se le encienden con cada aviso. De cerca pega con `atacar_1` (barrido) y `atacar_2` (el hombro). Aturdido, `rodillas`.
5. **Lo que ya pone él en el mundo**: la escarcha y la huella de cada pisada, la sombra donde apoya, astillas, el hoyo del hachazo, el aliento, los ruidos de cada momento, la luz baja de la cara y el temblor de la vista. **Lo que falta y es de la sala**: el cono y el disco del aviso en el piso (con espesor, no aros), el piso que se congela y se quiebra (`hielosDe(kit)`), la guardia que se levanta y que no lo mira a la cara, la música y el silencio. De dónde salen las cosas: `H.punto('quijada')`, `H.punto('hacha')`, `H.punto('hand_l')`.
6. **La muerte es un camino, y uno la acompaña**: `H.muerte.en` pasa por `cae` (3 s: suelta el hacha, que queda ahí), `anda` (hasta el trono, a unas 2 celdas por segundo, por `buscarCamino`), `sienta` (15 s) y `sentado`. El bicho de la lógica, y lo que suelta, se quedan donde cayó: el que se mueve es el cuerpo. `m.durCaida` (cuánto se queda la cámara) es 3,2 s: después **hay que devolverle el mando al jugador**, porque lo que pasa al final depende de si se acercó. `H.alAbrir` avisa a los 10,3 s de haberse sentado, y a los 12,1, si el héroe está a menos de 4 celdas de su mano, pasa una sola vez. Si llega más tarde, pasa cuando llega. La película del cierre, no antes de `sentado`. Después la nieve lo va tapando.
7. `__hjaldurPrestado`, antes de cargar, vuelve al cuerpo prestado. `__hjaldurSentado` lo sienta apenas nace (para probar). `__sinPesoHjaldur` le quita la sombra de apoyo.

### Lo que costó
- **El orden de una mirada**: la cara y las manos primero, después los movimientos, y recién ahí la materia. La lana lisa se leía como torso desnudo, las placas con ruido redondo como camuflaje y como mármol, y con el punto de la lana muy marcado debajo, como una tela brillante. Quedó cuando cada pedazo entre dos rajas mostró lo de abajo en otro sitio.
- **Una ventana redonda con borde es un medallón** (y con la mano delante, una bola de cristal). Es un roto en la camisa, torcido, con el hielo que le crece de la orilla.
- **Lo que tiene en la mano se confundía con el remiendo azul de la camisa, que quedaba justo detrás**: el remiendo se fue al codo. Antes de agrandar algo, mirar qué tiene atrás.
- Las placas del tronco se cortan contra el tronco solo (`solo_t` en `placas`): si no, se llevan un pedazo del brazo y al subir el hacha quedan en el aire.
- La barba no va con el resorte de todos (la dejaba tiesa contra el pecho): cuelga a plomo en `cuelga`, y nunca más adentro que donde la puso el movimiento.
- Un hueso cuyo nombre empieza con `pelo_` o `tela_` lo bate el viento en la tarjeta: los mechones se llaman `guedeja_`.
- El comentario con comillas invertidas dentro de un programa volvió a romper el árbol un rato: escribir siempre con `pon.py`.
