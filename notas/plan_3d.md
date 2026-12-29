# El plan del juego en 3D: del acto 3 al 7 y los cinco héroes que faltan (rama `acto1-3d`)

Escrito el 29 de diciembre de 2026 (hora de Vietnam). Rick: «deja el plan hecho para que el viernes 3:01 am VNT continúes con más héroes y más actos. Vamos con 2 héroes más y acto 3 a esa hora, que es cuando se me renuevan los créditos.
Cuando este paso esté listo que siga con más héroes y acto 4, y así sucesivamente». Hasta el viernes **no se gasta nada**: sus créditos se acabaron.

Hay una tarea programada cada viernes a las 3:01 am de Vietnam que manda a seguir este plan donde haya quedado (y una sola vez, el viernes 1 de enero a las 3:31, por si la primera no entró). Cuando todo esté hecho, se apaga.

## Dónde estamos
- Publicado en las dos direcciones: `05f29bd` (actos 1 y 2 enteros, la arcanista, Rick el monje y Lavit el alquimista, menú de sangre). La rama va por `e6aa01b` más este plan. Nada a medias.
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

## Tanda 0, lo primero del viernes: el nombre en llamas y los menús de adentro
Rick, 29 dic: «Mejora también los menús dentro del juego. El de afuera quedó espectacular, le falta fuego a donde dice Réquiem de Ceniza. El fueguito ese le da un toque importante. Haz lo que quede increíble». Es lo primero que se publica, junto con jugar sin internet.

**El arranque, todos a la vez**: el coordinador con el fuego del nombre, la mesa común de los menús y jugar sin internet. Dos ayudantes con los menús. Dos con los cuerpos de la cazadora y el templario. Uno con los enemigos de la selva. Nadie espera a nadie.

### 1. El nombre arde (corto, se publica solo apenas esté)
Hoy `menu3d.ts` (línea 172) pinta la hoja de hierro del nombre y su resplandor quieto. En el juego de pixel las letras arden de verdad: `ui/nombre_vivo.ts` con `ui/fuego_fluido.ts` (fuego que se mueve como un fluido, nace del canto de las letras). Se trae ese oficio acá, mejor:
- Las llamas nacen de los cantos y las grietas, suben y se cortan solas, más bravas en la R, la Q y la M. **DE CENIZA** se tiene que leer siempre. Chispas que caen hacia el ojo de sangre y se apagan al tocarla.
- **Es luz de verdad**: alumbra la piedra, hace temblar las sombras de las velas y se refleja en la sangre. Al entrar, el nombre prende de izquierda a derecha. Al tocar Empezar, un golpe de llama. Cada tanto una racha.
- También en la pantalla de carga y, más bajo, detrás de la pausa. En el teléfono, la mitad de grilla y el mismo dibujo. Con «Destellos suaves», sin golpes. Se apaga con `__nombreSinFuego3d`.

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
- En el teléfono el panel abierto no puede costar más que la pelea: velas y objetos baratos, medido.

**Cómo se hace**: el coordinador escribe `mundo3d/mesa3d.ts` (la losa, las velas, la cera, el paño, la luz, abrir y cerrar, los botones y las letras) y el **inventario entero** en PC y en teléfono. Se pone al lado del menú de afuera en una lámina: si no parecen del mismo juego, no está listo. Con eso aprobado, los demás salen de
las mismas piezas, un ayudante con lo del héroe (personaje, habilidades, ficha, hoja, nivel, muerte) y otro con lo del mundo (tienda, baúl, conversación, viaje, misiones, relicario, libro). Cada uno con su bandera para volver al de antes.
**Se prueba** con clics y toques de verdad en cada panel: poner, quitar, arrastrar, vender, comprar, aprender, viajar, aceptar, cobrar, fundir, leer. Con la bolsa llena y con la bolsa vacía, en español y en inglés, en PC, iPad y teléfono, y una partida vieja.

## Tanda 0, a la par: jugar sin internet
Rick preguntó si se podía, se le dijo que no, y contestó que sí lo quiere. Lo que ya se sabe (medido en el sitio publicado el 28 de diciembre):
- Hoy no hay service worker en `/acto1/` (`nucleo/instalar.ts:32` lo salta con `__acto3d`). Sin red: la tierra cargada sigue andando, cruzar a otra se queda en `zona` y recargar no abre.
- La página lleva `<base href="../prueba/">`: lo suyo está en `/acto1/` (261 archivos, 160 MB: cuerpos 70, suelos 39, piezas 25, programa 16, muñeco 4,5) y lo compartido en `/prueba/mov/...` y `/assets/` (letras, HUD, íconos, sonidos, portada). Calculo unos 200 MB en total.
- Si alguien abrió antes el juego de pixel, el service worker de la raíz también manda en `/acto1/`. Uno propio con alcance `/acto1/` gana por ser más específico.

Cómo se hace:
1. **La lista exacta**: servidor de pruebas que anote cada archivo pedido (`/faltan` ya existe) y correr contra él los recorridos de los dos actos, los tres héroes, menús, misiones y películas. De ahí salen las carpetas compartidas que entran.
2. `acto1.config.ts` escribe `lista.json` (archivo, huella y peso). Lo compartido se toma de `../prueba/lista.json` y `../lista.json`, filtrado con esas carpetas, así cada publicación trae sus huellas.
3. `acto1/sw.js`: cajas propias (`acto1-*`), la página primero de la red y si no la guardada, lo demás por huella, y lo que se pida jugando también se guarda. Solo limpia lo suyo. Se registra con la dirección completa (por el `<base>`). Comprobar que el juego de pixel no le borra las cajas ni al revés.
4. **En el menú y en Opciones**: «Jugar sin internet», el peso antes de bajar, el progreso, retomar si se corta, y «Listo». Pedir al navegador que no lo borre (`storage.persist`). En iPhone se guarda en el mismo Safari donde está su partida. Agregarla a la pantalla de inicio abre otra partida vacía: si se ofrece, primero lleva la partida.
5. **Se prueba con el servidor apagado de verdad**: abrir, menú, elegir, partida vieja y nueva, las 24 tierras, las dos películas y las voces, en PC y en modo teléfono. Y publicar una versión nueva encima de una guardada. Después, lo mismo en el sitio.
- De paso, para cuando pregunte: el juego de pixel tiene «Instalar el juego», pero hoy son 10.078 archivos y 2,7 GB (medido). No es alternativa para el teléfono.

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

Cada uno: cuerpo con tres niveles, caminar y correr propios, unos 45 movimientos, traje propio y las 38 prendas del ropero, los 30 poderes mirados de día y de noche, llegada, muerte, fogata, inventario, pantalla de elegir, película del acto, su voz (ya grabada) y 150 poderes al azar en modo teléfono sin un error.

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
