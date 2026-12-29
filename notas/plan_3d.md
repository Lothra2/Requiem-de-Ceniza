# El plan del juego en 3D: del acto 3 al 7 y los cinco héroes que faltan (rama `acto1-3d`)

Escrito el 29 de diciembre de 2026 (hora de Vietnam). Rick: «deja el plan hecho para que el viernes 3:01 am VNT continúes con más héroes y más actos. Vamos con 2 héroes más y acto 3 a esa hora, que es cuando se me renuevan los créditos.
Cuando este paso esté listo que siga con más héroes y acto 4, y así sucesivamente». Hasta el viernes **no se gasta nada**: sus créditos se acabaron.

Hay una tarea programada cada viernes a las 3:01 am de Vietnam que manda a seguir este plan donde haya quedado (y una sola vez, el viernes 1 de enero a las 3:31, por si la primera no entró). Cuando todo esté hecho, se apaga.

## Dónde estamos
- Publicado en las dos direcciones: `69be535` (actos 1 y 2 enteros, la arcanista, Rick el monje y Lavit el alquimista, menú de sangre, se juega sin internet, y en el iPad y el iPhone se camina con una mano y se pega con la otra). La rama suma solo notas y este plan. Nada a medias.
- La ronda anterior salió entre las 00:15 y las 20:57 UTC del 28 de diciembre: el acto 1 y el 2 con dos héroes, 74 commits. Con lo que gastó, lo sensato es contar con **una ronda (un acto y dos héroes) por semana de créditos**, y si sobra se empieza la otra.
- La receta de todo está escrita y manda: `acto1_3d.md` (el motor, cómo se prueba y se publica), `acto1_3d_mapas.md` (mapas), `acto1_3d_cuerpos.md` (escultura), `acto1_3d_heroes.md` (héroes y ropero), `acto2_3d.md` (el contrato de un acto entero, que es el molde).

## Cómo se trabaja para que rinda
1. **Tandas que se publican solas.** Cada ronda va en tres tandas y cada una queda jugable y publicada. Si los créditos se acaban entre dos, lo que hay en el link está completo. Nunca una tierra abierta a medias: la salida a lo que falta la cierra la historia (el río crecido, el paso con nieve).
2. **La primera tierra y el primer héroe van primero, enteros, y Rick los juega** antes de repetir el molde en los demás. Lo que no le guste se corrige una vez y no nueve. Mientras juega se sigue con lo que no depende de eso (los cuerpos de los enemigos). No se lo espera parado.
3. **Cada tierra se prueba en gris antes de decorarla**: el plano jugado de punta a punta por el bot, con peleas y jefe, sin adornos. Si así no da ganas de seguir, se cambia la idea ahí, que cuesta poco.
4. **La fila de cada tierra lleva tres respuestas** antes de dibujarla: qué decide el que juega, qué le cuesta y por qué volvería. Sin eso no se empieza.
5. **Prueba quien no la hizo.** El que construyó una tierra o un héroe no la aprueba: la juega otro de punta a punta y contesta PASA o NO PASA con lo que encontró. (Los puntos 2, 3, 4 y 5 salen de mirar el método de Game Architect, el enlace que mandó Rick. El complemento no se instala: es para juegos chicos desde cero y trae sus propias reglas.)
6. **Créditos**: a lo sumo seis ayudantes a la vez (opus, esfuerzo max), cada uno con un encargo corto, su archivo propio y las notas que tiene que leer, no el historial. Nada de repetir baterías enteras por un retoque: la prueba del trozo que cambió y la batería una vez por tanda. Commit y push al cerrar cada cosa.
7. La barra de tareas al día todo el tiempo, y un mensaje corto a Rick en el chat al publicar cada tanda, con el link y qué probar.

## Tanda 0, lo primero del viernes: el nombre en llamas, los menús de adentro y lo que Rick vio jugando
Rick, 29 dic: «Mejora también los menús dentro del juego. El de afuera quedó espectacular, le falta fuego a donde dice Réquiem de Ceniza. El fueguito ese le da un toque importante. Haz lo que quede increíble». Es lo primero que se publica.

**El arranque, todos a la vez**: el coordinador con el fuego del nombre y la mesa común de los menús. Dos ayudantes con los menús. Uno con la corrida de Lavit y la tela viva de todos (3A y 3B). Uno con Thor, los cofres, el oro y sus sonidos (3C y 3D). Uno con el de la
sangre (1B) y después el cuerpo de la cazadora. El templario y los enemigos de la selva entran cuando se libere el primero. Se publica por partes, apenas esté cada una.
**El orden, por lo que Rick más ve**: primero cómo se mueven los tres héroes y su ropa (se ve cada segundo de juego), junto con el nombre en llamas. Después el de la sangre y la entrada del menú. Después Thor, los cofres, el oro y el puntero. Después los menús de adentro, empezando por el inventario.
**Los créditos**: esta tanda creció mucho y es media ronda ella sola. El acto 3 avanza en paralelo con sus mapas en gris y sus cuerpos, pero si no alcanza se termina el viernes siguiente. Mejor la mitad perfecta que todo a medias, y a Rick se le dijo.

### 1. El nombre arde (corto, se publica solo apenas esté)
Hoy `menu3d.ts` (línea 172) pinta la hoja de hierro del nombre y su resplandor quieto. En el juego de pixel las letras arden de verdad: `ui/nombre_vivo.ts` con `ui/fuego_fluido.ts` (fuego que se mueve como un fluido, nace del canto de las letras). Se trae ese oficio acá, mejor:
- Las llamas nacen de los cantos y las grietas, suben y se cortan solas, más bravas en la R, la Q y la M. **DE CENIZA** se tiene que leer siempre. Chispas que caen hacia el ojo de sangre y se apagan al tocarla.
- **Es luz de verdad**: alumbra la piedra, hace temblar las sombras de las velas y se refleja en la sangre. Al entrar, el nombre prende de izquierda a derecha. Al tocar Empezar, un golpe de llama. Cada tanto una racha.
- También en la pantalla de carga y, más bajo, detrás de la pausa. En el teléfono, la mitad de grilla y el mismo dibujo. Con «Destellos suaves», sin golpes. Se apaga con `__nombreSinFuego3d`.

### 1B. El de la sangre: vivo, y que dé miedo
Rick, 29 dic, con una foto de su teléfono: «Este man en la intro se ve patético, dale vida. Y que se vea intimidante.» Es lo primero que se ve del juego: tiene que ser lo que uno cuenta después.

**Por qué hoy da risa** (`parado3d.ts`, `espejo3d.ts`, mirado el 29): está esculpido en la tarjeta una sola vez por sitio y **nunca se mueve a la vista**, solo gira apenas la cabeza. Es una foto. La cara es de porcelana, con pupilas de punto y labios: un muñeco. El hábito es oscuro sobre lo oscuro: en el teléfono desaparece y queda una máscara
sola, torcida y chiquita, y las ondas de la sangre se la comen a pedazos, como un plato roto. A media distancia tiene brazos y manitos de títere.

Con la segunda foto, a media distancia: «Se ve muy mal el muñeco ese». Hombros inflados de gorila, dos manitos blancas sueltas que parecen peines, y una cara redonda de payaso, con nariz, labios y un ojo pintado, que es **lo más blanco de toda la pantalla**: el ojo va derecho a lo peor. **Ese cuerpo no se arregla: se bota y se hace de nuevo.**
Nada blanco en él. La máscara es del color del hueso quemado, más oscura que el incendio, y lo único que brilla son las brasas de los ojos y la raja. Alto y angosto, no ancho: hombros caídos bajo el peso del hábito, el cuello largo que se adelanta. Las manos solo se ven cuando salen a buscarte.

**Cómo tiene que ser**: es un reflejo, así que **está parado detrás de ti**. Se lo ve desde abajo, encima de uno. Llena el ojo: la capucha toca el borde de arriba y los hombros se salen por los costados.
- **La silueta manda**: negra, enorme, recortada contra el incendio. Se tiene que entender en el teléfono con el brazo estirado. El canto de fuego le dibuja la capucha y los hombros, y la sangre lo alumbra de rojo desde abajo.
- **La cara se muestra de a poco**: primero solo dos brasas hondas en lo negro de la capucha. Nada de pupilas. Cuando se inclina, los cirios le sacan la máscara: hierro quemado y hueso, más larga y angosta que una cara de gente, sin boca (tres clavos la cierran), rajada. Por la raja se ve arder lo de adentro y chorrea negro.
- **Está vivo**: respira y se le mueven los hombros. El calor le mueve el hábito, le caen brasas y ceniza, las brasas de los ojos laten con el corazón que ya suena y a veces se apagan un instante. **Te sigue**: la cabeza va detrás del dedo o del ratón, tarde y un poco de más, y si dejas quieta una palabra, la mira. De golpe ladea la cabeza y cruje.
- **Hace cosas**, cada 8 a 14 s y nunca dos veces seguidas la misma: se inclina hasta que las brasas quedan a un palmo, apoya la mano por debajo y la sangre se abomba como una piel con los cinco dedos marcados, o la saca: dedos largos y quemados que se agarran del borde de la piedra, arañan y dejan la marca, y la marca queda. O no está, los cirios se
  acuestan todos hacia un lado, y cuando vuelves a mirar está más cerca.
- **El ojo del altar es su ojo**: en lo más cerca se agacha tanto que su brasa queda en el centro de la pila y es la pupila que te mira. (Es el susto que ya existe, ahora hecho por él.)
- **Al tocar Seguir o Empezar** la mano sale, se cierra sobre la pantalla y te hunde: es la hundida de ahora, con dueño.
- **Cambia con tu partida**: por cada acto que terminas la máscara está más rota. Lo que se asoma debajo se decide al hacerlo y **no se le cuenta a Rick**.
- **Lo que suena**: el aire que entra despacio, el cuero que cruje, las uñas en la piedra, una palabra que casi se entiende. Bajo y cerca. El latido se apura con él.

**Cómo se hace**: cuerpo de verdad en el taller, como los jefes (`cuerpos/el_de_la_sangre.py`: esqueleto, hábito con tela viva, manos con dedos, unos diez movimientos), pintado en cada cuadro en la escena del reflejo. El archivo, de 1 MB o menos, baja cuando el menú ya está: los primeros segundos no hay nadie, y eso ya es parte del cuento. La cabeza y los ojos se
mueven por código hacia donde miras. Cerca de él la sangre está quieta: las ondas no le tocan la cara, salvo cuando la mano rompe la superficie. Con «Destellos suaves» sin apagones ni golpes. Bandera `__paradoViejo`.
**Se aprueba**: treinta segundos de video sin tocar nada en los que siempre pasa algo. Achicado a 300 puntos de ancho se entiende la capucha, los hombros y los ojos. Diez cuadros al azar mostrados a quien no lo hizo, con una sola pregunta: ¿da miedo o da risa? Uno que dé risa y no pasa. En el teléfono, el menú no abre más tarde que hoy ni baja de fluidez.

### 1C. El menú de afuera, un escalón más
Rick, 29 dic: «Mejorar menú mucho más, como dije es un juego AAA.» El altar le gustó. Con el nombre en llamas (1) y el de la sangre (1B) queda lo que lo termina:
- **Una entrada**: oscuro total, un fósforo, el primer cirio. La llama pasa de vela en vela, la piedra aparece de a poco, el fuego trepa al nombre, y recién ahí la sangre se mueve. Seis segundos, se salta con un toque, y la segunda vez en el día dura dos.
- **Es tu partida**: el altar guarda lo que hiciste. La campana de Santa Oria rajada cuando terminas el acto 1, arena en los rincones y una rosa del desierto después del 2, y así. Al que vuelve, el menú le cuenta dónde quedó sin leer una línea.
- **Sin cortes**: a elegir héroe se llega con la cámara girando del altar a la fogata, y al juego, hundiéndose en la sangre. Nunca una pantalla negra con una barra.
- **Vive solo**: una polilla que se quema, una gota que cae, un trueno lejos que alumbra el vitral, el viento que acuesta las velas. Algo distinto cada 10 a 20 s.
- **La música** entra con el primer cirio y crece con las velas. Las palabras suenan a piedra al pasar y a hierro al elegir.

### La vara de los menús, afuera y adentro (con esto se aprueban)
Un menú bueno se ve bien quieto. Uno AAA se siente bien al tocarlo. Cada panel pasa esta lista o no sale:
1. **Contesta en el mismo cuadro**: todo lo que se puede tocar reacciona al pasar, al apretar y al soltar, con luz, movimiento y sonido. Nada cambia de golpe y nada espera a una animación para obedecer.
2. **Una sola cosa manda** en cada pantalla, y se sabe cuál es a dos metros. Lo demás espera más bajo de luz.
3. **Las cosas son cosas**: cada objeto es un cuerpo con volumen, luz de vela y sombra. Al inspeccionarlo se agranda, gira con el dedo o el ratón y se le leen las marcas. El hierro pesa al caer, el pergamino cruje, el frasco se mueve por dentro.
4. **El movimiento tiene peso**: entra rápido y se asienta, sale más rápido. Las filas llegan una detrás de otra, con dos cuadros entre ellas. Nada lineal, nada que rebote como un dibujito.
5. **Los números viven**: suben contando, y lo que ganas o pierdes se ve antes de decidir.
6. **El héroe está ahí y se entera**: se mira el brazo cuando le pones guantes, prueba el filo del arma nueva, resopla con la armadura pesada.
7. **Se aprende solo**: sin manual, con ratón, con teclado y con dedo. Escape o la X siempre vuelven, y nunca se pierde nada por error.
8. **Aguanta lo feo**: la bolsa vacía, la bolsa llena, un nombre larguísimo, el inglés, el teléfono más chico, el iPad y una pantalla de 1440.
9. **Hay un momento para contar** en cada panel, uno solo y corto.
Primero se hacen **tres láminas del inventario a calidad final**, con piezas del juego y no un dibujo. Se elige la mejor, y recién entonces se construye. Los demás paneles salen de ella.

### 2. Los menús de adentro, al nivel del de afuera
**Lo que hay** (mirado el 29 dic): la pausa, las opciones, las preguntas, el registro, el mapa y elegir héroe ya son del mundo nuevo, con velas. Lo demás es el panel del juego de pixel (`ui/juego_ui.ts`): una losa negra lisa con marco fino de oro, 40 cuadros vacíos que pesan más que lo que llevas, letra chica, ninguna luz, y la
ficha de Thor asomada a medias por detrás. Faltan: inventario, Thor y el Ceniciento, personaje, habilidades y elegir poder, ficha del objeto, tienda, baúl, conversación, viaje, misiones, relicario, Libro de Odrán y Códice, hoja de vida, subir de nivel y la muerte.

**La idea**: el altar del menú de afuera viaja contigo. Al abrir cualquier cosa el mundo baja la luz y se desenfoca detrás, prenden las velas y queda una mesa de piedra gastada con cera, cuero y sangre seca. Cada panel es un lugar y no una ventana:
| panel | cómo es |
|---|---|
| Inventario | La losa del altar con el héroe vivo en el medio, a la luz de las velas, y alrededor un nicho tallado con la forma de cada prenda. La bolsa es un cuero abierto: los cuadros casi no se ven hasta que arrastras algo. Cada cosa descansa con su sombra, y lo legendario alumbra el cuero. Al ponerte algo, el héroe lo siente y las cifras que cambian suben |
| Personaje | **Los cuatro atributos son cuatro velas y su altura es tu número.** Al sumar un punto la vela crece y prende más. Lo demás, en dos columnas que se leen de un vistazo |
| Habilidades | El árbol tallado en la piedra con canales. La sangre corre de lo que ya sabes a lo que sigue, y el sello del poder se enciende al aprenderlo. Cada clase con su árbol |
| Ficha del objeto | Lo más leído del juego. El objeto grande arriba, después lo que ganas y lo que pierdes contra lo que llevas, y al final las propiedades. Letra grande |
| Tienda | El paño del mercader con sus cosas encima, y él vivo del otro lado: mira lo que tocas, regatea con la cara, y las monedas caen de verdad |
| Baúl | El cofre de hierro que abre la tapa y se cierra al irte |
| Conversación | La cara esculpida de quien habla, con una vela entre los dos. Las respuestas son tiras de pergamino |
| Viaje | Un candelabro de siete brazos, uno por acto: cada vela encendida es un sitio donde ya estuviste |
| Misiones | Pergaminos clavados en la madera, con sello de lacre cuando están cumplidas |
| Relicario | La cajita de plata abierta vista desde arriba: lo de adentro se funde a la vista |
| Muerte y nivel | Una vela que se apaga con su humo y la Marca que sigue encendida. Al subir de nivel, todas las velas se avivan |

**Reglas que no se negocian**:
- Se abre en menos de dos décimas y se cierra al instante. Si estorba para jugar, está mal, por lindo que sea.
- **Nada se pierde**: todo lo que hoy se puede hacer se sigue pudiendo, con las mismas teclas y los mismos gestos. La partida no se toca.
- Primero se lee y después se adorna: letra de 12 puntos o más en el teléfono, nada oscuro sobre oscuro, y dedos de 44 puntos. Las letras góticas de pixel se quedan.
- Sin aros, sin marcos de oro de catálogo, sin cuadros vacíos mandando. Cada panel con su sonido (piedra, cuero, vidrio, pergamino).
- El iPad es su propia mesa: hoy la bolsa a pantalla entera deja vacía la mitad de abajo y al héroe en otra pestaña. Ahí entran las dos cosas juntas, el héroe vivo y la bolsa.
- En el teléfono el panel abierto no puede costar más que la pelea: velas y objetos baratos, medido.

**Cómo se hace**: el coordinador escribe `mundo3d/mesa3d.ts` (la losa, las velas, la cera, el paño, la luz, abrir y cerrar, los botones y las letras) y el **inventario entero** en PC y en teléfono. Se pone al lado del menú de afuera en una lámina: si no parecen del mismo juego, no está listo. Con eso aprobado, los demás salen de
las mismas piezas, un ayudante con lo del héroe (personaje, habilidades, ficha, hoja, nivel, muerte) y otro con lo del mundo (tienda, baúl, conversación, viaje, misiones, relicario, libro). Cada uno con su bandera para volver al de antes.
**Se prueba** con clics y toques de verdad en cada panel: poner, quitar, arrastrar, vender, comprar, aprender, viajar, aceptar, cobrar, fundir, leer. Con la bolsa llena y con la bolsa vacía, en español y en inglés, en PC, iPad y teléfono, y una partida vieja.

### 3. Lo que Rick vio jugando
Rick, 29 dic: «Mi jugador Lavit corre como raro, no tiene movimiento en ropas, así que asegúrate que los movimientos sean de cada héroe diferentes pero naturales. Thor no tiene el hocico tan largo, es más bien corto como boxer. Y solo tiene pecho blanco. Mejora cofres y sus sonidos y también cómo se ve el oro.»
(Lo que vaya diciendo antes del viernes se suma acá, con sus palabras.)

**3A. Lavit corre de nuevo.** Medido el 29 (`cuerpos/mide_marcha.py`, y mirado con `mira_ropa.py lamina`): tiene razón. Corre encorvado, como sentado, con las dos manos pegadas a la barriga (era la idea: la ballesta cruzada al pecho y la otra en la bandolera, `heroe_alquimista_clips.py` línea 105), da pasitos y el abrigo queda igual en
todo el ciclo. No patina: flota, porque avanza lo mismo que los otros con la mitad de paso.
| corriendo | arcanista | Rick | Lavit hoy | Lavit tiene que dar |
|---|---|---|---|---|
| lo que barre el pie adelante y atrás | 62 a 65 cm | 75 | **42** | 72 o más |
| lo que se mueven las manos | 26 y 42 | 57 y 57 | **31 y 29** | 50 o más la libre, 25 la de la ballesta |
| lo que sube y baja la cadera | 5,0 | 4,0 | **2,9** | 4 a 6 |
| la punta de los faldones de atrás y de los lados | 13 a 30 | 25 a 40, y la faja 49 a 74 | **14 a 16** | 35 a 60, con la onda bajando de la cadera al ruedo |
| lo que se le va la cabeza de lado a lado | 4 | 9 | **20** | 5 o menos: la cabeza de quien corre va quieta |

Cómo corre: un hombre flaco y nervioso que lleva peso y sabe que lleva vidrio encima. Zancada larga, el tronco adelante y no doblado, la ballesta baja en la mano, al costado, el otro brazo suelto y al revés de las piernas, la cabeza quieta mirando adelante. Los faldones del abrigo se abren y vuelan atrás, los frascos saltan en la bandolera
y el farol se balancea. Cada tanto, si corre mucho rato, se tantea los frascos sin perder el paso. Caminar también se revisa (hoy son dos pasos distintos en un ciclo de 2 s, eso está bien).

**3A bis. El monje camina de nuevo.** Rick, 29 dic: «También el caminado del monje, muy chimbo. Quiero movimientos de ropa, movimientos acorde al personaje.» Mirado y medido: camina agachado, el tronco echado 14 grados, las rodillas siempre dobladas, los brazos abiertos en arco y los puños colgando junto a las rodillas. Es un gorila, no un monje.
La cadera sube 1,9 cm (la arcanista 3,7): va deslizándose. Y la túnica se mueve **a la par** de la pierna, con atraso de 0,00 a 0,03 de ciclo: es una tabla atada al muslo. (Lavit al caminar tampoco: los hombros le giran 4 grados. Es un maniquí.)
Cómo camina: **como quien no tiene nada que demostrar.** Derecho (3 a 5 grados), los hombros bajos, la vista adelante. Descalzo, apoya primero la punta y después el talón, sin ruido. Una mano pasa las cuentas de a una y el otro brazo acompaña suave. La cadera sube 4 a 5 cm. La túnica llega tarde (0,15 a 0,35 de ciclo) y la faja más tarde todavía. Toda la
fuerza se la guarda para el golpe: cuanto más tranquilo camina, más pega el contraste cuando estalla.
**Con enemigos cerca cambia**, él y todos: más bajo, manos arriba, pasos cortos, sin dar la espalda. Al terminar la pelea vuelve a lo suyo en medio segundo. Son dos caminadas por héroe, la de paz y la de guardia.

**3B. La tela viva, en los tres y en todos los que vienen.** Hoy la falda y la capa vienen horneadas dentro de cada movimiento (`"fija": true` en `cadenas`): por eso al arrancar, frenar o girar no pasa nada. Lo horneado queda de base y encima va lo de verdad, en vivo: la tela se queda atrás al arrancar, sigue de largo al frenar, se abre al
girar, y la mueve el viento de cada tierra (la tormenta de las Dunas se tiene que notar). El sistema ya existe para lo que cuelga (`cuelga_*`). Topes para que no atraviese las piernas ni se dé vuelta (`mira_ropa.py lupa` y `vuelo` no pueden empeorar). Con las 38 prendas puestas, no solo con el traje propio. Bandera `__telaFijaVieja`.
Medido en el teléfono: 11 cadenas por héroe no pueden costar más de 0,3 ms.

**Nadie camina ni corre como otro.** Natural quiere decir: pies clavados, peso, los brazos al revés de las piernas, la cabeza estable, y arranque, frenada y media vuelta con su propia pose. Cada uno con lo suyo:
| héroe | camina | corre | lo que vuela |
|---|---|---|---|
| arcanista (está, le gusta) | la barbilla alta, la vara toca el piso cada dos pasos | derecha y liviana, casi no toca el piso | las mangas, el manto, la túnica |
| Rick el monje | lo de 3A bis | bajo y echado adelante, zancada larga (está) | la túnica, la faja y las cuentas |
| Lavit | apurado, pasos desparejos, mira a los costados, una mano cuida los frascos | lo de 3A | los faldones, los frascos, el farol |
| cazadora | en silencio, mirando el piso y el viento, el arco bajo | inclinada, rápida, el arco en la mano de atrás | la trenza, la capa corta, el carcaj que salta |
| templario | lento y pesado, el escudo le cuesta, la mano en el pomo | el hombro del escudo adelante, cada paso se siente en el piso | el tabardo, la capa, las correas |
| berserker | balancea los hombros, el hacha al hombro | a zancadas, el pecho afuera, el hacha arrastrando atrás | las pieles y las trenzas |
| druida | descalzo, roza las plantas con la mano al pasar | trota como un animal, bajo y elástico | el musgo, las hojas, los colgantes de hueso |
| nigromante | no se le ven los pasos, la cabeza ladeada | no mueve los hombros, parece que el piso lo trae | la túnica rota, que llega un paso después que él |

**Y se revisan todos los movimientos de los tres que ya están**, no solo estos dos: 28 de la arcanista, 49 del monje y 42 de Lavit. Uno que no los hizo mira la lámina de cada uno (`mira_ropa.py lamina`, segundos por postura) y le pone nota: es suyo, sirve para cualquiera, o es chimbo. Se rehace lo que más se ve primero: parado, caminar, correr, frenar, darse
vuelta, la cadena de golpes, recibir uno, abrir y recoger. Nada queda en «sirve para cualquiera».

**Se aprueba** con los ocho rumbos en el juego (correr, frenar en seco, media vuelta, correr en círculo) filmados de cerca y a la distancia de siempre, los héroes uno al lado del otro en la misma lámina (si tapando la cara no se sabe quién es, no pasa), los números de arriba, y el visto bueno de quien no lo hizo.

**3C. Thor, el de verdad.** Rick, 29 dic: «Ese es Thor, mételo en tu plan :)», con tres fotos y un video. Son privados: **ni ellos ni un recorte entran al repositorio ni se suben a ningún lado**. Están en las subidas de esta conversación, para mirarlos al esculpir. Lo que se ve, por si no están a mano (se toca `cuerpos/thor.py`: la
cabeza en 44 a 64, los colores en 149, los blancos en 158 a 165):
- **La cabeza, que es lo que él mira**: grande y cuadrada. Del ojo a la trufa hay la mitad de lo que hay del ojo a la nuca. El hocico es tan ancho como largo y termina recto. Trufa negra, ancha, de agujeros grandes, alta y apenas respingada. El escalón de la frente muy marcado, arrugas entre las cejas y a los lados del hocico. Belfos negros y
  gruesos, de borde mojado y con picos, que cuelgan más abajo que la quijada, y la quijada apenas salida. Ojos grandes, pardos oscuros, mansos, con su antifaz negro. Orejas enteras, chicas, altas y separadas, dobladas hacia los lados, más oscuras que el cuerpo y rosadas por dentro.
- **El cuerpo**: macizo. Cuello grueso con pliegues, pecho ancho y hondo, hombros fuertes, patas rectas y firmes. El de hoy es flaco y patilargo.
- **Los colores** (sacados de las fotos): caramelo y no pardo. Base `#b8763f`, donde da el sol `#d9a066`, lo hondo `#8a5428`, orejas `#673a20`, máscara `#2a1f1b`, antifaz `#453124`, y canas a los lados del hocico `#a79286`: pocas y sueltas, no una mancha. Hoy la base es `#94704f`.
- **Lo blanco**: en el pecho, como un pájaro con las alas abiertas. Una raya fina baja del cuello y se abre en dos, y el ala de su derecha es más ancha y cae hacia la axila. Una mancha chica bajo el mentón. Y la punta de los dedos de las cuatro patas, un poco más en las de atrás: Rick dijo «solo el pecho», pero en las fotos están, y se le avisó.
  Nada en la frente y nada de medias.
- **El collar**: cadena de acero de eslabones con su argolla, en vez del azul con placa.
- **Cómo es él** (gestos nuevos): **muerde el aire**. Cuando le soplan levanta el hocico, entrecierra los ojos, abre la boca de golpe y le tira mordiscos al viento con los belfos temblando, y después ladea la cabeza para un lado y para el otro. En el juego le pasa con la tormenta de las Dunas, con las ráfagas y al lado de un portal. Se sienta con las
  manos abiertas y el peso adelante. Se echa con las manos estiradas y la cabeza alta. Después de correr o pelear anda con la lengua afuera. Y mira lo que se mueve.
- Los seis trajes calzan en la cabeza y el cuello nuevos (el yelmo sobre todo). Se hornea otra vez su ficha del inventario en los cuatro tamaños (`muneco.cjs` y `empacar_muneco.py`) y se mira en el mundo, junto al fuego, en el inventario y en la película. El del juego de pixel queda como está, salvo que lo pida.
- **Se aprueba** con su lámina al lado de las fotos, solo en la máquina: tiene que ser él y no un bóxer cualquiera.

**3D. Los cofres, el oro y cómo suenan.** Lo que hay: el cofre es la pieza del juego de pixel que cambia de forma unas pocas veces, sin bisagra. El oro del piso (y todo lo que cae) son las **calcomanías planas** del juego de pixel (`oro_monton_0.webp`, 3 KB), sin sombra ni luz. El sonido del cofre es un crujido hecho por código más los mismos tres pitidos
del oro.
- **El cofre** (`cofre3d.ts`, nuevo): de verdad, con tapa, bisagras y cerradura. Tres: el de madera con sus cuerdas, el herrado con candado, y el noble, que pide llave y la muestra girando. Cada acto con sus materiales. Cerrado, al pasar cerca, un hilo de luz le corre por la rendija. Al abrirlo: la mano del héroe en la tapa, salta el pestillo, la tapa
  sube con peso y rebota en sus bisagras, cae polvo, y la luz de adentro le sube por la cara al héroe y a las paredes. Lo que trae sale en arco, pega en el piso y se queda. Vacío, queda abierto con su forro y dos monedas olvidadas. **No frena al que juega**: el botín cae en el mismo instante que hoy. Bandera `__cofresViejos`.
- **El oro**: monedas de verdad, acuñadas, que saltan de a una, ruedan de canto, tiemblan y se acuestan. Pocas, un montón, o un tesoro con su copa según cuánto sea. Brillan con la luz que tengan cerca, tienen sombra, y cada tanto a una le corre un destello. Al recogerlas vuelan al héroe y la cifra sube en oro. En el teléfono, un tercio de monedas y el
  mismo dibujo. Bandera `__oroViejo`. Si queda bien, el mismo oficio para lo demás que cae, que hoy también es calcomanía.
- **El sonido**: grabaciones de verdad en capas, de paquetes libres como los que el juego ya usa (nada pago sin preguntarle a Rick). Madera vieja, pestillo, bisagra, el golpe de la tapa y las monedas de adentro. Un sonido por tipo de cofre. La moneda suena distinto en piedra, madera, arena y tierra, y según sean tres o trescientas. Cinco versiones de
  cada una para que nunca salga dos veces igual, con el eco del lugar, medidas contra la pelea. Son lo que más se repite en el juego: tienen que dar gusto la vez número mil.
- **Se aprueba** abriendo los tres cofres en cada acto, de día y de noche, en PC y teléfono, y con diez montones a la vez en el piso sin que se note en la fluidez.

**3E. El puntero.** Rick, 29 dic: «Mejora el puntero, quiero algo AAA también». Hoy (`dibujarCursor` en `ui/juego_ui.ts`) es un dibujito quieto del juego de pixel que se pinta dentro del cuadro: llega un cuadro tarde a donde está la mano, y si el juego se traba, se traba con él.
- **Sin atraso**: el puntero pasa a ser el del sistema con nuestra imagen (`cursor: image-set(...)`), que lo mueve la tarjeta y no el juego. Va pegado a la mano aunque el juego baje de cuadros. Donde el navegador no deja (iPad con trackpad), se pinta como hoy.
- **Qué es**: una garra de hierro quemado, fina, con la brasa de la Marca en la punta. La punta es el punto exacto del clic. Canto oscuro y filo claro para que se lea en la arena, en la nieve y en la cripta.
- **Está vivo y te dice qué va a pasar**: la brasa respira, y al moverlo rápido suelta tres o cuatro chispas. Sobre un enemigo la punta se abre en hoja y arde en rojo, y al enemigo se le prende el canto. Sobre alguien que habla, la garra baja y la brasa se vuelve vela. Sobre algo que se toma, la mano se abre. En una puerta apunta hacia donde lleva. Si no se puede, la
  brasa se apaga y sale un hilo de humo. Con un poder elegido, la punta es de su elemento: escarcha, rayo, veneno, luz. En los menús lleva una gota de sangre que cae al hacer clic.
- **El clic se siente**: baja dos puntos y vuelve, con su chispa. En el suelo queda un instante una huella de brasa donde vas a llegar. **Nada de aros.**
- **Con el dedo** no hay puntero, pero sí lo mismo que él dice: donde tocas salta la brasa, y el enemigo al que le va a ir tu próximo golpe lleva la marca, para saber a quién le pegas antes de pegar.
- Tres tamaños en Opciones. Bandera `__punteroViejo`. **Se aprueba** en las Dunas a mediodía, en una cripta y junto al fuego, a 1080 y a 1440, con veinte clics seguidos en blancos chicos sin fallar uno, y moviéndolo rápido con el juego a 20 cuadros: no se puede separar de la mano.

## Jugar sin internet: hecho el 29 de diciembre
Rick lo pidió antes del viernes. Está en «Jugar sin internet» de `acto1_3d.md`. Lo que toca en cada ronda: al sumar un héroe, un acto o cualquier cosa que se lea de `/prueba/` o `/assets/`, volver a correr `compartido.mjs` y la prueba con el servidor apagado.
El juego de pixel tiene «Instalar el juego», pero hoy son 10.078 archivos y 2,7 GB (medido). No es alternativa para el teléfono.

## Ronda 1: el acto 3, Las aguas de Yhuantl, con la cazadora y el templario
**Los eligió Rick** (29 dic). Son las dos puntas de una pelea: ella de lejos, con arco y trampas, y él de cerca, con espada, escudo y placas.

### Cómo tiene que verse
El 1 es noche, lluvia y barro. El 2 es sol. El 3 es **agua viva**: todo está mojado y todo crece. Luz que baja en haces entre las copas, verde negro, vapor, hongos que alumbran, lluvia que se oye distinta sobre hoja, tabla y río. **El agua es el personaje**, como la sombra en el 2: sube y
baja con los tambores, y con ella cambian los mapas. El día del acto: el Muelle al amanecer con niebla, la Selva a media mañana, el Manglar con la tormenta encima, la Ciudad Hundida y el Templo ya de noche. Paleta: oliva y negro, barro rojo, jade, hueso y un solo rojo, el de la sangre.
Nada de Yhuantl de catálogo: signos, máscaras y trajes propios. Lo de la selva suena a tambores, las campanas son de Santa Oria. Al héroe nadie le dice hijo ni hija.

**Lo nuevo del motor** (del coordinador, antes que las tierras): el río y las charcas (corriente que se ve y empuja, orilla, espuma, reflejo del cielo entre las copas, ondas de cada pisada, profundidad que cambia el paso), el nivel del agua en vivo (`M.agua.nivel` con quien escuche cuando cambia), las
copas de los árboles por crecimiento (L-systems, como las palmas), haces entre hojas, lianas y telas con resortes, lluvia sobre hojas, barro que marca huella y mancha, y bruma a ras del agua. Barato en el teléfono desde el primer día: se mide con `limites.cjs` antes de que nadie construya encima.

### Las nueve tierras (ids, salidas y misiones de `actos.ts`, no se tocan)
Las ideas son el punto de partida: el dueño de cada una las tiene que mejorar. Los secretos se deciden en la ronda y no se escriben acá ni se le cuentan a Rick.
| tierra | la idea que se juega | jefe y misión |
|---|---|---|
| `a3_muelle` El Muelle de Kesh | Un pueblo sobre pilotes y el barco de Oyá amarrado. El río sube y baja: unas pasarelas quedan bajo el agua y otras aparecen, según lo que se haya hecho | Oyá, Tlalli, Jorun, Ixel. Las seis misiones salen de aquí |
| `a3_selva` La Selva de Yhuantl | **Te cazan a ti.** Los cazacabezas siguen tu ruido desde las hojas: se los ve por lo que se mueve. Se puede dar vuelta la cacería con sus propias trampas. El gran tambor abre el camino | bocas de Inundadas y del Nido |
| `a3_inundadas` Las Cavernas Inundadas | **La campana mueve el agua**: cada vez que suena, la cueva sube o baja un nivel. Se aprende a pelear y a cruzar con la marea | Bocaferro, el de la Campana (`m3_ixel`, con decisión) |
| `a3_nido` El Nido de la Araña | **Todo está atado.** Los hilos tiemblan y avisan: pisar uno llama, cortarlo suelta lo que cuelga, el fuego corre por ellos. Alguien canta una canción de cuna | la Tejedora de Gente (`m3_tunde`, con decisión) |
| `a3_pantano` El Manglar Negro | **Te llaman por tu nombre** desde donde no hay nadie, y la niebla cierra detrás. Raíces, pasarelas y el agua negra que se mueve sola. El barco de Ama | la que Llama (`m3_bruja`). Bocas del Templo y de la Ciudad |
| `a3_hundida1` La Ciudad Hundida: las Calles | **Una ciudad por los techos.** Se cruza por azoteas y canoas, y con el agua baja aparecen las calles de abajo, que son otro mapa | piedra de viaje |
| `a3_hundida2` El Palacio Ahogado | **Una boda que no termina.** Salas de agua quieta que reflejan lo que hubo: lo que falta en el cuarto está en el reflejo | Nahue, la Novia Ahogada (`m3_idolo`) |
| `a3_templo1` Los Escalones Hundidos | **El templo respira.** Las raíces abren y cierran los pasos con el golpe del tambor. Los escalones no siempre son los mismos (`m3_escalones`) | aparece Vesperio (`HERALDO`). Piedra de viaje |
| `a3_templo2` El Vientre de la Madre | La piedra se vuelve carne a medida que se baja. Lo que ella pare depende de lo que se deje vivo | la Madre Ciénaga (`m3_madre`, cierra el acto) |

Después la película del final (como `cierre3d.ts` y `cierre_acto2.ts`) y el viaje al Fortín, que avisa que se está levantando.

### Cuerpos por esculpir
- **Enemigos (8)**: `cazacabezas`, `jabali_demonio`, `diablillo`, `brujo_diablillo`, `hombre_cienaga`, `trol_pantano` (y Bocaferro), `bruja` (y la que Llama), `hechicera_sangre` (y Nahue). Ya están y se usan: `murcielago_gigante`, `arana_cueva`, `arana_reina`, `desollado`, `ahogado`.
- **Jefa**: `madre_cienaga`, con pelea de tres fases, avisos, muerte y restos. La lógica ya existe en `juego/jefe_madre.ts`.
- **Gente (5 y seis vecinos)**: `oya`, `tlalli`, `jorun`, `ixel`, Tunde, y del Muelle dos pescadores, una remendona de redes, un niño, una vieja que lee el agua y un marinero. Ysolde y Hald ya están. Con su cuerpo, Oyá deja de ser la mujer prestada de la película del acto 2: volver a mirarla.
- **Fauna**: garzas, ranas, peces que se ven bajo el agua, luciérnagas, cocodrilo de adorno.

### Los dos héroes (completos es completos: lo de `acto1_3d_heroes.md` entero)
| | la cazadora | el templario |
|---|---|---|
| hoja de diseño | `juego/herramientas/b3d/referencias/cazadora_hoja.jpg` | `templario_hoja.jpg` |
| lo suyo | El arco de verdad: la cuerda se tensa, la flecha está en la mano, sale, vuela en arco, cae por su peso y se queda clavada donde pegó. Camina sin hacer ruido y corre inclinada | El peso: cada paso de placas se siente, el escudo va hacia donde viene el golpe y la espada corta de verdad de un hombro al otro lado. Carga con el escudo y lo que se le atraviesa se rompe |
| poderes | sus 30: flechas de cada elemento, trampas que se arman en el piso, el halcón que baja en picada | sus 30: escudo, sellos, luz que baja y las auras |
| cuidado con | la mano y la cuerda en cada cuadro, y que la flecha salga de donde dice el arco | **las auras no son aros en el piso**: a Rick no le gustan los aros sin motivo. Se leen en la luz, en el polvo, en la hierba y en la capa. Que no quede oscuro ni quemado de blanco |
| junto al fuego | empluma flechas, al elegirla se cuelga el arco y mira al bosque | vela sus armas de rodillas, al elegirlo se levanta y toma el escudo |

Cada uno: cuerpo con tres niveles, caminar y correr propios (la tabla de 3B y sus números, medidos con `mide_marcha.py`), la tela viva, unos 45 movimientos, traje propio y las 38 prendas del ropero, los 30 poderes mirados de día y de noche, llegada, muerte, fogata, inventario, pantalla de elegir, película del acto, su voz (ya grabada) y 150 poderes al azar en modo teléfono sin un error.

### Las tres tandas
1. **El agua, el Muelle, la Selva y la cazadora.** Se publica y Rick la juega.
2. **Las Inundadas, el Nido, el Manglar y el templario.**
3. **La Ciudad Hundida, el Templo, la Madre Ciénaga y la película.** Batería entera de los tres actos y partida vieja.

Orden de los cuerpos: primero los de la tanda que viene. Dueños: uno para el agua y el motor (coordinador), dos de tierras, uno de cuerpos, y dos por héroe (cuerpo con su ropa, y poderes).

## Ronda 2: el acto 4, El invierno de Hrimgard, con el berserker y el druida
Los dos más salvajes, en la nieve. El berserker es el del norte (hacha de dos manos y pieles). El druida es el más caro de los ocho porque lleva **tres cuerpos**: el suyo, el lobo y el oso, con su paso, sus golpes y el cambio en vivo. Reusar el esqueleto del lobo sombrío, y el traje no va
sobre la bestia (el arma viva sí tiñe el golpe).
- **El personaje del acto es el frío**: lo que se congela se queda como estaba. Aliento, nieve que guarda cada paso, hielo que se ve por dentro, aurora. Que no se parezca al blanco de las Dunas.
- **Tierras (9)**: `a4_fortin`, `a4_picos`, `a4_minas1`, `a4_minas2` (gigante de la Veta Madre), `a4_glaciar`, `a4_barbaro` (el Rey Bárbaro), `a4_grieta`, `a4_hielo1` (aparece Vesperio), `a4_hielo2` (Hjaldur, lógica en `jefe_hjaldur.ts`). El fuego y las estatuas: revisar que ningún poder quede detrás de lo que tapa (Rick lo vio en
  el hielo del juego de pixel).
- **Por esculpir**: `escarchado`, `gigante_helado`, `espectro`, `caballero_espectral`, Hjaldur. Gente: `sigrun`, `vigdis`, `hakon`, `nino_nieve` y seis del Fortín.

## Ronda 3: el acto 5, La Herida, con el nigromante
- **El personaje es la brasa**: todo lo vivo se apaga y lo muerto arde. Ceniza que cae, lava que alumbra desde abajo, islas sobre la nada.
- **Tierras (8)**: `a5_bastion`, `a5_llanuras`, `a5_abismo1`, `a5_abismo2` (caballero del abismo), `a5_rio`, `a5_fragua` (el Segador, y muere Vesperio), `a5_santuario1` (dragón de hueso), `a5_santuario2` (Ozmaren, lógica en `jefe_ozmaren.ts`). La gran decisión del final cambia los actos 6 y 7: probar las dos.
- **Por esculpir**: `perro_infernal`, `demonio_alado`, `segador`, `caballero_abismo`, `lich`, `dragon_oseo`, Ozmaren. Gente: `auren` y los que viajaron, con sus frases del acto 5.
- **El nigromante** lleva ejército: esqueletos, sabueso y gólem salen de cuerpos que ya hay. Con él quedan los ocho. La semana que sobre va a lo que Rick haya pedido de los otros siete.

## Ronda 4: el acto 6, La marea de Ysmeral
- **Tierras (10)**: `a6_barco`, `a6_costa`, `a6_faro`, `a6_arrecife`, `a6_barrio1`, `a6_criptas`, `a6_criptas2`, `a6_barrio2`, `a6_catedral1`, `a6_catedral2` (la Campana que Ahoga, lógica en `jefe_campana.ts`). El agua del acto 3 sirve, pero esta es sal, noche y luna: mar de verdad con oleaje.
- **Por esculpir**: `marinero_percebe`, `ahogado_campanero`, `cangrejo_relicario`, `sirena_hueca`, `sacerdote_marea`, la jefa. Gente: `tarn`, `nerea`, `sor_salitre`.

## Ronda 5: el acto 7, El Trono Sediento, y los cuatro finales
- **Tierras (9)**: `a7_campamento`, `a7_cielo`, `a7_boveda`, `a7_islas1`, `a7_islas2`, `a7_relicario`, `a7_jardin`, `a7_escaleras`, `a7_trono` (Aun-Saar, lógica en `jefe_aunsaar.ts`: el más increíble de todos, con el cuerpo en movimiento y fuego vivo).
- **Por esculpir**: `suplicante_animado`, `sediento`, `angel_sediento`, `guardian_halo`, `mano_dorada`, Aun-Saar. Gente: `mira`, `eskel`, `hollin`.
- Los cuatro finales, los fantasmas de Vesperio, el ciclo nuevo y las dificultades. Batería de los siete actos. Ahí se decide con Rick si la versión en 3D pasa a la dirección principal.

## Lo que se toma de los cuatro videos de Rick (29 dic)
Casi todo lo que enseñan ya está en el juego: ruido, relieve, lo mojado que brilla, rincones oscuros, sombras suaves, reflejos, filo de luz, niebla y fuego con volumen, resplandor, tono de cine, hierba, polvo y esqueletos. Lo que falta y sí suma:
1. **Física de las flechas**: arco, peso y viento, y se quedan clavadas en el cuerpo, el escudo, la madera o el barro. La lluvia de flechas de la cazadora con cientos a la vez, en una sola llamada. (Tanda 1.)
2. **Cinemática inversa** (hoy no hay nada): la mano siempre en la cuerda y en el mango, el escudo hacia el golpe, los pies en escalones, raíces y pasarelas, y las manos de los grandes apoyadas donde de verdad hay algo. Una herramienta común en `cuerpo.ts`, barata en el teléfono. (Tanda 1.)
3. **Romper en pedazos de verdad** (fractura de Voronoi, cortada en el taller y no en vivo): urnas, barriles, puertas, estatuas y muros flojos se parten en sus propios trozos y no en astillas iguales. La carga del templario la luce. (Tanda 2.)
4. **Luz que atraviesa** lo delgado: hojas contra el sol, seda de araña, cera, la carne de la Madre, orejas y dedos junto al fuego. Existe a medias (`pasa` en los materiales): llevarla a las hojas y a los cuerpos. (Con el agua y la selva.)
5. **Desenfoque de lo lejano**, solo en las películas, la pantalla de elegir y la entrada de los jefes. Nunca jugando.
6. **Prohibida la primera idea**: antes de dibujar cada tierra se escriben las cinco ideas más obvias y no se usa ninguna.
Lo que no: los programas para Godot, Unity y Unreal (el nuestro es otro motor, y el terreno, los efectos y los caminos ya los tiene), los modelos escaneados (se ven como los de todos y pesan) y los kits que venden.

## Lo que se prueba en cada tanda, sin excepción
Tipos en 0. Cada tierra de la tanda con dos héroes, en PC y en modo teléfono: entrar, recorrer, misiones cobradas, jefe vencido, salir y volver. Límites (memoria, llamadas, tirones al entrar) contra lo publicado. Ocho puntos al azar por tierra mirados con ojo crítico. Partida vieja intacta. El juego
sin internet con lo nuevo adentro. Y el sitio publicado abierto como visitante en las dos direcciones. Al cerrar, lo flojo por escrito y dicho a Rick.

## Si el contenedor es nuevo
Los repositorios están en origin (`acto1-3d` para el 3D, `movimiento` y `main` para lo publicado). Lo que vive solo en `/tmp/w/acto3d` y habría que rehacer, son guiones cortos:
- `turno.sh <nav|taller|sim> comando`: fila con `flock`, cuatro navegadores, dos talleres y tres simulaciones a la vez, y espera si queda menos de 2,6 GB de memoria.
- `tipos.sh` (tsc con su log), `dev.sh` (el laboratorio en 5300 con `juego/_lab1.config.ts`), `sitio2.cjs` (sirve `/acto1/` de `dist-acto1` y `/prueba/` y `/assets/` de la otra copia, puerto en `PU`), `cong.sh` (arma y congela una copia para las pruebas largas), `hornea.sh <libro> <lista>` (piezas del catálogo a malla).
- `publica.sh "mensaje"`: empuja `acto1-3d`, escribe el commit en `juego/herramientas/acto1_commit.txt` de la otra copia y empuja `movimiento` y `main`. `espera_sitio.sh <commit>`: espera a que las dos direcciones lo sirvan (unos 4 y 12 min).
- La batería de siempre son los guiones de `juego/herramientas/acto3d/` (`acto.cjs`, `misiones.cjs`, `misiones2.cjs`, `final.cjs`, `final2.cjs`, `portada.cjs`, `partida_vieja.cjs`, `viaje2.cjs`, `limites.cjs`, `piezas_iguales.cjs`), que sí están en el repositorio. El taller de escultura también (`acto3d/cuerpos/`), falta instalarle Python con numba y Blender.

## Esperando a Rick
- Que juegue el acto 2: lo que diga entra antes de la tanda 1.
- Leer los textos nuevos y oír los sonidos.
- Un arreglo de una línea en el juego de pixel (Vesperio puede morir antes de su acto). Solo si dice que sí.
