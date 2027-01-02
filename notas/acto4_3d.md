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
| **la luz** | `luzNorte(A, hora)` en `mapas/norte.ts` (con `CAPAS_NORTE`, las pinturas: lo que toda tierra nevada importa) | es el punto de partida: la nieve devuelve casi todo, así que el ojo se cierra y lo que dibuja es la sombra azul. `mia` (0,42) baja la luz que lleva uno |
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

## El Fortín (`a4_fortin`), en gris y cerrado (2 ene 2027)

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
| `mundo3d/fortin_gris.ts` | lo que se ve, en gris (ya con las pinturas del norte) |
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

### Lo que le toca a quien lo vista

**La luz.** La hora azul es la base y la noche la trae el guion (`luz()`, entre `luzNorte` 0 y 2). Los bancos de la calle de atrás tienen que leerse de un vistazo: la lámpara es la única luz cálida de esa calle, la de adelante tiene el fuego de la sala, la fragua y la casa del aceite. La noche con las ocho lámparas contra la roca negra ya funciona en
gris: no agregarle luces. El banco de la punta del muelle se ve antes que cualquier otra cosa al llegar, y así tiene que quedar. Al que se le apaga la lámpara, su pedazo de calle se queda oscuro de verdad.

**Los materiales.** La casa es turba por capas con la nieve encima y tablas negras, y el techo sigue la cuesta (por detrás se camina hasta el borde). Abajo, hielo cortado: el muro lo hizo Halla, bloque por bloque, y adentro de alguno hay algo. La tripa de foca deja pasar la luz: el que está detrás se ve en sombra. Los platos, de barro rojo, son
la única cosa pequeña que tiene que distinguirse boca arriba o boca abajo a distancia de juego (medio radio de celda, no achicarlos). Los bancos no juntan nieve mientras a alguien lo esperan: los barren. La montaña, pizarra con colmillos, y que no sea solo la pared de arriba: los muros que sostienen las alturas son de la misma piedra. El muro que
da a la cámara, bajo (`bajito` en `suelo`): la primera versión tapaba el rincón de los muñecos.

**Los cuerpos** (hoy, prestados):

| quién | cuerpo de ahora | qué pide |
|---|---|---|
| `sigrun` | yusra | de pie al lado de su silla y nunca sentada. Servir: siete platos con el mismo cazo, uno por uno, sin mirar. Trenzas con plomos |
| `vigdis` | lys | de rodillas con la oreja en las tablas (su sitio está gastado en el piso), y se para cuando los pasos se paran |
| `hakon` | jorun | martillar con pausa. Dejar el martillo y mirar el camino, y después de saber, mirar el fuego. En su casa pone cuatro platos y se va sin mirar |
| `nino_nieve` | al1_nino | descalzo, no hunde, no echa aliento. Prender una lámpara en puntas de pie. Sentarse con los pies colgando. Su variante de nieve, para después de `m4_nino` |
| Halla | al1_lenador | una trenza sola con plomos (la gemela lleva la otra). Serrar el hielo, pararse y mirarse en el corte. Mover el torno de la puerta |
| Una / Ketil | al2_aguadora / al1_sepulturero | raspar y salar la tripa. Él: voltear un plato. Ella: pararlo, soplarle la nieve y servir |
| Orm | al2_mercader | contar correas: siete, y una más en la mano |
| Asa | al2_tejedora | tejer diez tiras, y cerrar con un nudo la del que se cierra |
| Kari | al1_miliciano | un muchacho. Silbar con dos dedos en el silbato, dos notas, y escuchar |
| Ulfar | al2_dados_a | sentado de espaldas, con un vaso, y de noche las manos en la cara |
| los perros | thor, siete copias | flacos, de trineo, cada uno distinto. **No ladran nunca**: se paran y te miran la boca. La Vieja, blanca del hocico |
| marinero | al2_camellero | |
| el héroe | | sentarse en un banco (lo pide también el Trono). Hoy se queda de pie al lado |

**Los sonidos** (hoy, de los que había): el yunque que se oye lejos y su silencio, que es lo más importante del pueblo. Las dos notas del silbato de Kari, y las mismas, más graves, para el que contesta en los Picos. Los pasos de Eirik debajo de las tablas de Vigdis (van de un lado al otro, se paran justo abajo si uno se queda quieto encima, y dejan
de oírse con `m4_grieta`: es la misma seña que sirve contra él en la Grieta). El plato de barro contra la madera, boca arriba y boca abajo, que se distingan con los ojos cerrados. Las campanillas del redil, el cascabel del trineo viejo, el hielo que aprieta el barco, la lámpara que se apaga.

**No mover sin volver a correr los bots**: `TIRAS`, `CASAS`, `PUESTOS`, `SUBEN` y `CIERRAN`.

**Ideas que quedan para vestirlo.** Detrás del camposanto, una pared de hielo pulido donde se lean al revés los nombres que las piedras no muestran de frente. En un bloque del patio de Halla, su cara cortada por la mitad. La tira del telar de la décima, del color del héroe.

**Flojo, dicho.** Nadie lo jugó con las manos: los bots dicen que se puede, no que se entienda. El petirrojo mide casi el triple de lo que mide uno de verdad, para que se vea desde arriba, y aun así es chico. La explanada de arriba es la parte con menos adentro. Los cuatro hallazgos todavía no existen en ninguna tierra. El calor no cuesta casi nada en un
pueblo (la vida vuelve sola). Los vecinos van derecho de un punto a otro: si se mueve un bulto, hay que mirar `SUBEN`. La boca a los Picos pide un arco del catálogo que no está horneado (`umbral_arco|nieve`, sale un aviso en la consola): hoy no se ve nada ahí, y le toca el suyo. Los textos nuevos (34 líneas de vecinos y 10 de lugares) esperan que Rick los lea, y no se le pueden mostrar sin contarle la ley.
