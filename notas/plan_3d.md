# El plan del juego en 3D: del acto 3 al 7 y los cinco héroes que faltan (rama `acto1-3d`)

> **Decidido por Rick el 29 dic 2026: los arreglos van solo en esta rama, la del 3D.** El juego de pixel no se toca, ni siquiera para fallas compartidas (el sonido que sigue al cerrarlo, Vesperio en `mov_vivo.ts`). No volver a preguntarlo.

Escrito el 29 de diciembre de 2026 (hora de Vietnam). Rick: «deja el plan hecho para que el viernes 3:01 am VNT continúes con más héroes y más actos. Vamos con 2 héroes más y acto 3 a esa hora, que es cuando se me renuevan los créditos.
Cuando este paso esté listo que siga con más héroes y acto 4, y así sucesivamente». Hasta el viernes **no se gasta nada**: sus créditos se acabaron.

Hay una tarea programada cada viernes a las 3:01 am de Vietnam que manda a seguir este plan donde haya quedado (y una sola vez, el viernes 1 de enero a las 3:31, por si la primera no entró). Cuando todo esté hecho, se apaga.

## Dónde estamos
- Publicado en las dos direcciones el 31 de diciembre, con todo lo de abajo y los arreglos de «El arranque». Antes, `69be535` (actos 1 y 2 enteros, la arcanista, Rick el monje y Lavit el alquimista, menú de sangre, se juega sin internet, y en el iPad y el iPhone se camina con una mano y se pega con la otra). La rama suma solo notas y este plan. Nada a medias.
- La ronda anterior salió entre las 00:15 y las 20:57 UTC del 28 de diciembre: el acto 1 y el 2 con dos héroes, 74 commits. Con lo que gastó, lo sensato es contar con **una ronda (un acto y dos héroes) por semana de créditos**, y si sobra se empieza la otra.
- La receta de todo está escrita y manda: `acto1_3d.md` (el motor, cómo se prueba y se publica), `acto1_3d_mapas.md` (mapas), `acto1_3d_cuerpos.md` (escultura), `acto1_3d_heroes.md` (héroes y ropero), `acto2_3d.md` (el contrato de un acto entero, que es el molde).

## Qué es AAA para Rick: la vara de todo (31 de diciembre)
En sus palabras: «es un juego premium con todas las instrucciones que hemos aplicado hasta ahora, lo de los 12 pasos y más, que tengan intención, que vayan con el juego, que se conecte con toda la historia». Vale igual para una tierra, un héroe, un enemigo, un poder, un menú o un sonido. Quien la hace
contesta estas cinco al cerrar, en una línea cada una, y quien aprueba las revisa jugando. Con una floja no se publica:
1. **Intención.** Para qué está, y qué decide o qué siente el que juega. Si no sale en una línea, no va.
2. **Historia.** Qué cuenta de la brasa, los sellos, Vesperio, Aun-Saar o la tierra donde está (el canon, en `CLAUDE.md`, «Historia y canon»). Los menús también.
3. **Las doce técnicas** (`acto2_3d.md`) y lo de los cuatro videos (abajo): cuáles lleva y dónde se notan. Donde no suman, no se fuerzan.
4. **Va con el juego.** Al lado del menú de afuera y de la mejor tierra publicada parece de la misma mano: misma luz, misma piedra, mismo rojo.
5. **Se siente.** Peso, sonido y respuesta en el mismo cuadro, en PC, iPad y iPhone.

**Las doce en el acto 3:**
| técnica | dónde se tiene que notar |
|---|---|
| L-Systems | las copas de la Selva, las lianas, las raíces que agarran el Templo |
| Poisson Disk Sampling | helechos, hongos, huesos y nasas: distancia natural, nunca en fila ni encimados |
| Relieve de verdad | el barro que guarda cada huella, los signos del Templo que la luz rasante enciende |
| Spring Bones | lianas, redes, hilos de la Tejedora, plumas de los cazacabezas, la ropa de la cazadora |
| Skeletal Animation | el paso propio de cada cuerpo, con los pies clavados en raíz, escalón y pasarela (y la cinemática inversa) |
| Triplanar Mapping | raíces gigantes, escalones y muros tragados por la selva |
| Marching Cubes / masas por distancia | las cavernas, y la piedra que se vuelve carne en el Vientre |
| Boids | peces bajo el agua, luciérnagas, murciélagos, garzas que se espantan al pasar |
| Blackbody Radiation | el fuego que corre por los hilos del Nido, las antorchas mojadas, la brasa |
| Flow Maps | la corriente del río que empuja, el agua que entra y sale con la campana |
| Fluid Simulation | la onda de cada pisada, la bruma que se abre a tu paso, la sangre que se va con el agua |
| Behavior Tree | los cazacabezas que te cazan por el ruido, y todos los enemigos que piensan |

**Que lo haga pensar.** Rick, 31 dic: «Lo de las palabras en el mundo 2 me fascinó mucho, me hizo pensar un poco, es lo que quiero». Habla de los Nombres Borrados y del Pozo. Desde ahora es regla:
- Cada tierra tiene al menos una cosa que se resuelve **pensando**, no matando ni barriendo el mapa. Se aprende mirando: sin flechas ni carteles que la expliquen, y con todo lo que hace falta a la vista.
- Cada acto tiene una tierra donde esa es la idea entera, como la Borradora en el 2.
- Lo que se resuelve cuenta algo de la historia, y equivocarse trae consecuencias pero nunca cierra el camino.
- **Un hilo de palabras cruza los siete actos** y se junta al final. **Diseñado entero el 1 de enero en `notas/secreto_hilo.md`** (lo lee quien construya cada acto, no Rick). Se siembra también en los actos 1 y 2, al cierre de la Ronda 1. Es secreto: no se escribe acá ni se le cuenta a Rick.

**Mundos grandes y sin desconexión.** Rick, 31 dic: «agrégalas al acto 1 por si le faltan, no quiero nada de desconexión», «mundos grandes explorables, historia, conexión». Una tierra nueva no es más chica que la más parecida del acto 2, y de cada una se sale sabiendo algo que sirve en otra.

**El acto 1, al nivel del 2.** Se hizo antes de tener las doce escritas. Buscando en el código el 31 ya tiene lo regado con distancia natural, resortes, fuego por calor, agua con ondas, cuervos en bandada y espantapájaros que deciden. Le falta, seguro: árboles que crecen por reglas (el Bosque y el Páramo), el
barro que guarda cada huella (el desierto la guarda) y lo tallado que la luz rasante enciende. Un ayudante en alto juega las 14 tierras con las cinco preguntas y las doce en la mano y deja una tabla. Va al cierre de la ronda («La paridad», abajo). Se agrega **primero lo que ya existe en el 2 y solo hay que llevar**. Los árboles se hacen una vez, para la Selva, y
sirven a los dos. No se rehace una tierra que Rick ya aprobó: se le suma.

**Los menús, con la historia:**
- **Inventario**: la losa es del altar de Santa Oria, donde los primeros hermanos partieron la brasa. Lo que apoyas ahí toca esa piedra.
- **Personaje y habilidades**: la luz de las velas y la sangre de los canales salen de la Marca. Cada poder que aprendes la aviva.
- **Viaje**: los siete brazos son las siete voces que cantaban sobre los sellos. Prendes una por cada acto que despiertas.
- **Misiones y Libro**: la mano de Odrán y su lacre. **Relicario**: la cajita de los primeros hermanos. **Tienda**: cada mercader con el paño, las monedas y las mañas de su tierra.
- **Muerte**: se apaga la vela y la Marca no. **Nivel**: las velas se avivan y ella susurra.

## El arranque del viernes 1 de enero (repasado con Rick el 31 de diciembre)
Lo que manda, en sus palabras: «no quiero gastar tokens innecesarios, quiero usarlos más eficientemente», «si no estás seguro de entregar la calidad que seguimos buscando, para en tu prueba inicial y sigamos como antes», «recuerda mobs inteligentes».

Ya HECHO de lo que sigue en estas notas: el nombre en llamas y el de la sangre (1 y 1B), la corrida de Lavit y del monje con la ropa viva (3A y 3B), los cofres, el oro y sus sonidos (3D), jugar sin internet, y de yapa el golpe de gracia, la Noche de Sangre, Thor que
busca tesoros, el juego que sabe la hora, el que te mata te recuerda, la luz que va delante del héroe y la palanca que manda el rumbo del dedo.

### Paso 1. La prueba inicial, y ahí se decide
**HECHA el 1 de enero, y pasó.** Las armas de la arcanista quedaron mejor que lo publicado (62 formas, cada una distinta) y costaron 12,3 (millones, con los pesos de `gasto.py`). El plano del Muelle, 3,2. Un ayudante de la ronda anterior costaba 27,6 de mediana. Se sigue así.

Dos piezas cortas con la forma nueva de trabajar (encargo chico, ayudante limpio, ver «Créditos»), y nada más hasta tener el resultado:
- **Una que se ve**, en max: las armas puestas de UN héroe, la arcanista (3F).
- **Una mecánica**, en alto: el plano en gris del Muelle, jugado de punta a punta por el bot.

Se pone la primera al lado de lo publicado y se mide lo que costó cada una con `maquina/gasto.py`. **Si no queda igual o mejor, o si hay duda, se para ahí**, se vuelve a la forma de antes (max en todo) y se le dice a Rick en una línea. Si queda, se sigue así.

### Paso 2. El orden, por lo que más se nota con menos gasto
**Estado, 2 de enero, 13:30 de Vietnam.** Rick probó al templario y marcó cinco cosas (la embestida que patinaba, la Égida que dejaba puntas en el piso, los pasos de lata, la espada hacia atrás al correr y el plato del Cielo abierto): las cinco rehechas, con la Saeta, el Coro y el embate de paso. Con la hoja de todos los poderes (`acto1_3d.md`, al final) salieron además dos poderes invisibles de la arcanista y lo quemado que era un agujero. **El acto 3 está cosido y jugado de punta a punta**: se abre quitando `gris` en las cuatro tierras del fondo (`93b470ed` lo hacía, y se volvió a cerrar en `5bf88ff1` solo para publicar lo del templario). Faltan, en marcha, la segunda mano de la película (`pelicula3_2`) y la del Palacio (`hundida2_2`), y el ciervo y el tifón (`raros_1`). Cuando estén: abrir las cuatro, batería, publicar el acto entero y lanzar la primera tanda de la Ronda 2.
**Estado, 2 de enero, 9:30 de Vietnam.** Publicado (`f4a769e1`, probado en el sitio de verdad): todo el número 1 y el 2 de abajo, los menús de adentro enteros, la cazadora y **el templario completos**, y del **acto 3** la llegada en barco, el Muelle de Kesh, la Selva, las Cavernas Inundadas, **el Nido** y **el Manglar Negro**. También **la paridad del acto 1, lo del motor** (la tabla está en `acto1_3d.md`).
Hecho y todavía sin publicar: la arena nueva de Sahrim, los enemigos con más espacio, el Pozo sin tanto rojo, las Calles y **el Palacio Ahogado** vestidos, la gente de esa noche, **Nahue**, **la Madre Ciénaga** con su pelea entera (la nana ahora muerde: es su firma y se queda) y **la película que cierra el acto 3**. Las cuatro tierras del fondo están **conectadas, medidas con los cinco y jugadas de punta a punta** («Se abre la Ciudad y el Templo» en `acto3_3d.md`): se abren con el commit que les quita `gris`, que es solo eso.
En marcha: el golpe de siempre del templario (la quinta mano: el tajo mismo es el vitral. El mazo ya pasó, 7 y 7), la segunda mano de Nahue, los últimos retoques de la película y **vestir el Templo** (`templo_viste`).
Lo que sigue, con su encargo escrito en `juego/herramientas/acto3d/maquina/encargos/`, en este orden: `acto3_cierra` (abre las cuatro y cose las misiones), `madre_2`, `hundida2_2`, y de la paridad `cuevas_acto1`, `exteriores_acto1`, `exteriores_acto2`, el detalle de la historia (no se sube), `menu_afuera`, `vecinos_muelle` y de `clips_flojos` la arcanista.
**La Ronda 2 ya tiene el piso puesto**: el diseño de las nueve tierras, la nieve, el hielo, la aurora y el calor en `notas/acto4_3d.md`, la puerta del acto cerrada (`mapas/acto4.ts`, `__acto4`) y los encargos de la primera tanda: `fortin_gris`, `picos_gris`, `socavones_gris`, `veta_gris` y `berserker_1`.
**Lo que se ve, antes de darlo por bueno, pasa por `encargos/ojos.md`** (lo que siempre marca quien mira sin saber nada, y desde hoy lo que se aprendió de los golpes) y por una prueba a ciegas.
1. **Los enemigos que piensan y el que te estudia** (abajo). Es puro código, no hay que esculpir nada, y se siente en cada pelea de los dos actos que ya están.
2. **Las armas en los otros dos héroes** (3F), **el puntero** (3E), **Thor como en sus fotos** (3C) y la caminada de guardia.
3. **El inventario**, y después los demás menús de adentro (sección 2) y lo que falte del de afuera (1C).
4. **La Ronda 1, tanda 1**: el agua viva, el Muelle, la Selva y la cazadora. Rick la juega antes de seguir.

5. **El cierre de la ronda: la pasada de paridad**, empezando por el acto 1 (abajo). Sin ella la ronda no está cerrada.

Cada número se publica solo. Si los créditos se acaban, lo que esté en el link está completo.

### La paridad: lo que se aprende en un mundo va a todos
Rick, 31 dic: «incluye al final la revisión con la técnica para el nivel 1, no quiero ninguna discrepancia. Si llegamos a encontrar una técnica nueva para algún nivel, debe aplicarse a cualquier otro nivel».
- **Toda técnica nueva nace como pieza común** (en `mundo3d/`, con sus números afuera) y no metida en una tierra: llevarla a otro mundo es configurarla, no rehacerla. Es también lo que menos gasta.
- **Entra en esta tabla el mismo día**, con una fila. Una fila con huecos es trabajo pendiente. Si en un mundo no va, se escribe por qué.
- **Se lleva a los demás al cierre de cada ronda**, todas juntas y en una sola batería. El acto 1 va primero, que es lo que ve quien llega. Al terminar los siete actos, una última vuelta entera del 1 al 7.
- Vale también al revés: lo bueno del 1 que falte en el 3.

| técnica | acto 1 | acto 2 |
|---|---|---|
| L-Systems | sí, el Bosque y el Páramo (`arboleda3d.ts`, 1 ene) | sí |
| Poisson Disk Sampling | sí | sí |
| Relieve de verdad | a medias: **faltan** las huellas en el barro y lo tallado que enciende la luz | sí |
| Spring Bones | sí, en sogas y telas. Revisar cadenas y toldos | sí |
| Skeletal Animation | sí | sí |
| Triplanar Mapping | por revisar | por revisar |
| Marching Cubes / masas | por revisar | sí |
| Boids | sí, los cuervos. Revisar murciélagos y ratas | sí |
| Blackbody Radiation | sí | sí |
| Flow Maps | sí, el arroyo del Páramo (1 ene). Las demás tierras no tienen agua que corra | sí |
| Fluid Simulation | sí, en el agua y en los charcos (`agua3d.ts`, 1 ene). Revisar la bruma | sí |
| Behavior Tree | sí, todos (`juego/mente3d.ts`, 1 ene) | sí, todos |
| La cara de la guardia al pelear (`guardia3d.ts`, 1 ene) | sí, los cuatro héroes | sí |
| El botón del golpe con la foto del arma puesta (`iconos_oleo.ts`, 1 ene) | sí | sí |
| Copiar la postura de otro y esconderse de verdad (`tapa3d.ts`, el que te estudia) | sí | sí |
| Huellas en piso de piedra (`pisadas3d.ts`) | sí, las de él | sí, las de él |
| Pasar por arriba y por abajo del mismo sitio (`cruce`, `guion_selva.ts`, 1 ene) | **falta**: servirían los puentes de la mina y del claustro | **falta**: las murallas de las Ruinas |
| Algo que se resuelve pensando | por revisar, tierra por tierra | sí, los Nombres Borrados y el Pozo |
| Telaraña de verdad (`seda_glsl.ts`, clase 12: tirantes, travesaños y velo; 2 ene) | **falta**: rincones de la Cripta, las minas y el Pozo | **falta**: los Escarabajos y las Tumbas |
| Hilos y sogas que obedecen de punta a punta (`nido_hilos.ts`, 2 ene) | **falta**: la soga de la campana de Santa Oria y las del Pozo | por revisar |
| Lo que cuelga se pierde en lo oscuro y no termina cortado en el aire (`hebra`, 2 ene) | por revisar: cadenas y sogas altas | por revisar |
| El agua que sube y baja, y que se pisa a cualquier altura (`nivel_agua.ts`, 1 ene) | no va: su agua es el arroyo | por revisar: el Oasis |
| El momento del impacto en los poderes (núcleo blanco, borde oscuro, el otro vuela, deja huella; 2 ene, `templario_fe_2`) | revisar poder por poder en la arcanista, el monje, Lavit y la cazadora, con una prueba a ciegas | igual |
| Agua entre el barro con una sola cuenta para el piso, lo que crece en la orilla y el reflejo de cada luz (`extra.charco`, `turba`; 2 ene) | el Páramo, el Camposanto y el Bosque con lluvia: charcas que reflejan antorchas y relámpagos, con su junco y su hojarasca | el Oasis y la orilla del río |
| Al que le pegan fuerte se cae de verdad (`vuelco3d.ts`: lo tira, lo clava o lo arrastra; 2 ene, lo estrena el templario) | **falta** en la arcanista, el monje, Lavit y la cazadora: qué golpe de cada uno lo merece, y con qué muñeco | igual |
| El pelaje que se ve de lejos y sin barniz con la lluvia (`PELAJE` en 2, `pelaje_glsl.ts`; 2 ene, lo estrena Thor) | por revisar: el lobo sombrío, las ratas, el necrófago | por revisar: los camellos, los chacales |
| Lo que se enciende corre por el piso y se paga (la mecha, `guion_nido.ts`; 2 ene) | por revisar: la paja del Refugio, el aceite de la mina | por revisar |
| El primer fuego avisa antes de quemar a alguien que uno quiere salvar (`chamusca`, 2 ene) | por revisar: los presos de la mina | no hace falta |
| La prueba a ciegas: alguien que no sabe nada mira cuatro tomas y dice qué pasa | **falta**: ninguna tierra del acto 1 la tuvo | **falta** |

(El acto 1 salió de buscar en el código el 31 de diciembre y no de jugarlo. El 2, de lo aprobado el 28. Lo confirma quien haga la pasada.)

### Los enemigos que piensan
Hoy ya entran por turnos, los rápidos abren por el flanco, los de tiro se reacomodan, los cobardes huyen una vez, la escolta llega por oleadas, despiertan por lo que ven y oyen y algunos esperan escondidos (`juego/mov_vivo.ts`, `acecho3d.ts`, `juego/reparto.ts`). Lo que falta para que se
sientan inteligentes va en un módulo propio (`juego/mente3d.ts`, `__sinMente` lo apaga). **Sin subir vida ni daño**: la dificultad sale de lo que hacen.
- **Te buscan.** Si te pierden van a donde te vieron por última vez, miran alrededor y siguen tus huellas un rato. Un ruido (un frasco que revienta, una puerta) hace venir a mirar a uno, no a todos.
- **Avisan.** Uno corre a buscar a los demás. Si lo alcanzas antes, no viene nadie.
- **Pelean por oficio.** El del escudo tapa al que lanza, el de tiro busca lo alto y se corre si le llegas, el rápido te corta la salida, el que cura se esconde detrás.
- **Usan el mapa.** Te esperan en la esquina y en la puerta, te empujan hacia las púas, vuelcan el brasero cuando pasas, rodean por el otro pasillo. No pisan la trampa que ya vieron saltar.
- **Te aprenden.** Si repites el mismo poder, la manada siguiente se abre, se agacha o entra cuando estás recargando. Con un gesto que se vea, para que sea justo, y a lo sumo dos mañas por tierra.
- **Tienen ánimo.** Si cae el que manda, unos corren y otros se enfurecen. Con tu vida baja se envalentonan. Los muertos dudan delante del fuego.

Cada cuerpo nuevo, del acto 3 en adelante, trae dos mañas propias desde el plano. **Se aprueba** con la misma manada en video antes y ahora, que se note sin que nadie lo explique, las muertes por hora del simulador sin subir más de una décima parte, y sin costo que se mida en el teléfono (piensan por
turnos, unas diez veces por segundo).

### El que te estudia (en vez de la sombra que cruza)
Rick, 31 dic: «en el mundo 2 hay como una sombra que aparece en medio de la pantalla, pasa de vez en cuando, o la eliminas o haz algo mejor con ella que sí sea AAA». Era el susto de `juego/miedo.ts` pintado de negro liso (`espantos3d.ts`, `que: 'pasa'`): el doble de alto que el héroe, en medio de la
pantalla y cruzando paredes. En el acto 2 ya no sale (`__sombraCruzaVieja` la devuelve). En el acto 1 sigue hasta que esto la reemplace en todas:
- Uno por mazmorra, con cuerpo de verdad de los que ya están esculpidos, que vive donde no llega la luz. **Nunca cruza el medio de la pantalla ni atraviesa paredes**: camina por donde se camina y lo tapan los muros.
- Se asoma por el borde de una columna, le brillan los ojos un segundo y se esconde si lo miras o le acercas la luz. Te sigue de lejos, deja sus huellas junto a las tuyas y apaga una antorcha por donde ya pasaste.
- Cuando peleas con poca vida entra por la espalda, con aviso (sus pasos). Si lo arrinconas, pelea y suelta algo suyo. Si lo dejas vivo tres tierras, vuelve con nombre.
- **Se aprueba** en una tumba oscura, en un pozo con luz y en el acto 1, en PC y teléfono: siempre un cuerpo con su luz, nunca un recorte.

### Lo que se deja de hacer para no gastar de más
- Cuatro ayudantes a la vez como mucho, y ninguno sigue con otra cosa cuando termina la suya.
- La batería entera, una vez por tanda. En un retoque, solo la prueba de lo que cambió.
- Una lámina chica por vuelta, no diez grandes. Los registros, con `tail` y `cut`.
- La barra de tareas, corta: lo terminado de rondas viejas se borra (la lista entera entra en la conversación a cada rato y se paga).
- El coordinador no rehace lo que hizo un ayudante ni lee sus registros: lee su cierre y mira la lámina.
- `df -h /` antes de repartir. El 31 quedaban 2,2 GB libres. Rick dijo que sí a borrar las capturas viejas del juego de pixel de `/tmp/requiem-pruebas`, nunca `sonidos`, `portada_ia` ni el arte (`clases_arte`, `hud_concepto*`, `arcanista_b`, `baculo_b`).

## Cómo se trabaja para que rinda
1. **Tandas que se publican solas.** Cada ronda va en tres tandas y cada una queda jugable y publicada. Si los créditos se acaban entre dos, lo que hay en el link está completo. Nunca una tierra abierta a medias: la salida a lo que falta la cierra la historia (el río crecido, el paso con nieve).
2. **La primera tierra y el primer héroe van primero, enteros, y Rick los juega** antes de repetir el molde en los demás. Lo que no le guste se corrige una vez y no nueve. Mientras juega se sigue con lo que no depende de eso (los cuerpos de los enemigos). No se lo espera parado.
3. **Cada tierra se prueba en gris antes de decorarla**: el plano jugado de punta a punta por el bot, con peleas y jefe, sin adornos. Si así no da ganas de seguir, se cambia la idea ahí, que cuesta poco.
4. **La fila de cada tierra lleva tres respuestas** antes de dibujarla: qué decide el que juega, qué le cuesta y por qué volvería. Sin eso no se empieza.
5. **Prueba quien no la hizo.** El que construyó una tierra o un héroe no la aprueba: la juega otro de punta a punta y contesta PASA o NO PASA con lo que encontró. (Los puntos 2, 3, 4 y 5 salen de mirar el método de Game Architect, el enlace que mandó Rick. El complemento no se instala: es para juegos chicos desde cero y trae sus propias reglas.)
6. **Créditos**: a lo sumo cuatro ayudantes a la vez (opus, esfuerzo max), cada uno con un encargo corto, su archivo propio y las notas que tiene que leer, no el historial. Nada de repetir baterías enteras por un retoque: la prueba del trozo que cambió y la batería una vez por tanda. Commit y push al cerrar cada cosa.
   **En qué se fueron los de la ronda del acto 2** (medido el 31 de diciembre en los registros, 27 al 28, con los pesos de siempre entre leer, escribir y contestar. El límite del plan de Rick no publica los suyos, así que es una estimación): 27 ayudantes gastaron cuatro quintos y el
   coordinador uno. Siete de cada diez partes se fueron en **releer conversaciones largas**: cada ayudante hizo unos 350 pasos arrastrando medio millón de fichas de historial en cada uno. Pensar y escribir (lo que sube con el esfuerzo max) fue poco más de una de cada diez.
   Entonces: **encargos cortos con la mesa limpia**. Un ayudante por cosa chica (un cuerpo, un ropero, una tierra en gris, una batería), que arranca con su nota y no con el historial, cierra a los 100 o 150 pasos, deja escrito lo que aprendió y commit, y el que sigue es otro. Nada de seguir usando
   al mismo porque ya sabe. Las láminas, chicas y una sola por vuelta. Los registros largos, con `tail` y `cut`. El cálculo da cerca de un tercio menos de gasto sin bajar calidad (por probar: medirlo al cerrar la tanda 1).
   **El esfuerzo**: opus siempre. Rick, 31 dic: que cambiar la forma de trabajar dé «el mismo resultado de calidad AAA que venimos trabajando». Max en lo que se ve (cuerpos, ropa, movimientos, poderes, jefes, el diseño de cada tierra, los menús) y en quien aprueba. Alto en lo mecánico (planos
   en gris, cablear misiones, correr pruebas, publicar). **La vara no cambia**: las mismas láminas y pruebas, y aprueba otro que no la hizo. La primera pieza de cada tipo hecha así se pone al lado de lo publicado: si queda por debajo se rehace, y ese tipo de trabajo vuelve a max.
7. La barra de tareas al día todo el tiempo, y un mensaje corto a Rick en el chat al publicar cada tanda, con el link y qué probar.

## Los menús y lo que Rick vio jugando
El orden de todo esto lo da «El arranque del viernes», arriba. Rick, 29 dic: «Mejora también los menús dentro del juego. El de afuera quedó espectacular. Haz lo que quede increíble».

### 1 y 1B. El nombre en llamas y el de la sangre: HECHOS el 29 de diciembre
Rick pidió adelantarlos y se hicieron ese día (ver «El de la máscara clavada», «La entrada» y «El nombre en llamas» en `acto1_3d.md`). No se rehacen: se espera lo que diga Rick. Lo que no entró y vale la pena si le gustó: que las chispas del nombre caigan y se apaguen en la sangre, que con la pausa abierta el nombre arda bajito detrás, y la marca de los dedos en el
borde de la piedra. Lo que se le ve por dentro **no se le cuenta a Rick**.

### 1C. El menú de afuera, un escalón más
Rick, 29 dic: «Mejorar menú mucho más, como dije es un juego AAA.» El altar le gustó. Con el nombre en llamas (1) y el de la sangre (1B) queda lo que lo termina:
- **Una entrada**: hecha el 29 (los cirios de a uno, el nombre, y él que sube).
- **Es tu partida**: la máscara ya se rompe con cada acto. Falta el altar, que guarde lo que hiciste. La campana de Santa Oria rajada cuando terminas el acto 1, arena en los rincones y una rosa del desierto después del 2, y así. Al que vuelve, el menú le cuenta dónde quedó sin leer una línea.
- **Sin cortes**: a elegir héroe se llega con la cámara girando del altar a la fogata, y al juego, hundiéndose en la sangre. (Ya no queda negro: quedan sus dos brasas. Falta que la cámara no corte.)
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

**3A, 3A bis y 3B: HECHO el 29 de diciembre** (Rick pidió adelantarlo): la corrida y el caminado de Lavit, el caminado del monje y la tela viva de los tres. Cómo quedó, con sus números, en «Cómo andan y la tela viva» de `acto1_3d_heroes.md`. No se rehace: se espera lo que diga Rick. **Lo que falta**:
- **La caminada de guardia**, la segunda de cada héroe: con enemigos cerca, más bajo, manos arriba, pasos cortos, sin dar la espalda, y al terminar la pelea vuelve a la suya en medio segundo.
- La túnica del monje por delante sigue pegada al muslo (atrás ya llega tarde), y en cinco de sus movimientos la faja le entra 1 a 4 cm en una pierna (`levantarse`, `campana_interior`, `loto_dorado`, `elegido`, `mil_palmas`).
- Mirar la tela viva con las 38 prendas puestas, en los poderes, en las volteretas y con la tormenta de las Dunas (se probó por muestreo).

**Nadie camina ni corre como otro.** Natural quiere decir: pies clavados, peso, los brazos al revés de las piernas, la cabeza estable, y arranque, frenada y media vuelta con su propia pose. Cada uno con lo suyo:
| héroe | camina | corre | lo que vuela |
|---|---|---|---|
| arcanista (está, le gusta) | la barbilla alta, la vara toca el piso cada dos pasos | derecha y liviana, casi no toca el piso | las mangas, el manto, la túnica |
| Rick el monje (hecho) | derecho, tranquilo, descalzo, una mano pasa las cuentas | bajo y echado adelante, zancada larga (está) | la túnica, la faja y las cuentas |
| Lavit (hecho) | apurado, pasos desparejos, mira a los costados, una mano cuida los frascos | zancada larga, la ballesta baja al costado, el otro brazo suelto | los faldones, los frascos, el farol |
| cazadora | en silencio, mirando el piso y el viento, el arco bajo | inclinada, rápida, el arco en la mano de atrás | la trenza, la capa corta, el carcaj que salta |
| templario | lento y pesado, el escudo le cuesta, la mano en el pomo | el hombro del escudo adelante, cada paso se siente en el piso | el tabardo, la capa, las correas |
| berserker | balancea los hombros, el hacha al hombro | a zancadas, el pecho afuera, el hacha arrastrando atrás | las pieles y las trenzas |
| druida | descalzo, roza las plantas con la mano al pasar | trota como un animal, bajo y elástico | el musgo, las hojas, los colgantes de hueso |
| nigromante | no se le ven los pasos, la cabeza ladeada | no mueve los hombros, parece que el piso lo trae | la túnica rota, que llega un paso después que él |

**Y se revisan todos los movimientos de los tres que ya están**, no solo estos dos: 28 de la arcanista, 49 del monje y 42 de Lavit. Uno que no los hizo mira la lámina de cada uno (`mira_ropa.py lamina`, segundos por postura) y le pone nota: es suyo, sirve para cualquiera, o es chimbo. Se rehace lo que más se ve primero: parado, caminar, correr, frenar, darse
vuelta, la cadena de golpes, recibir uno, abrir y recoger. Nada queda en «sirve para cualquiera».

**Se aprueba** con los ocho rumbos en el juego (correr, frenar en seco, media vuelta, correr en círculo) filmados de cerca y a la distancia de siempre, los héroes uno al lado del otro en la misma lámina (si tapando la cara no se sabe quién es, no pasa), los números de arriba, y el visto bueno de quien no lo hizo.

**3C. Thor, el de verdad. HECHO el 31 de diciembre** (cuerpo, pelo, cadena, trajes, vida propia y su ficha del inventario: «Thor, el de verdad» en `acto1_3d_cuerpos.md`. Espera que Rick lo mire). Rick, 29 dic: «Ese es Thor, mételo en tu plan :)», con tres fotos y un video. Son privados: **ni ellos ni un recorte entran al repositorio ni se suben a ningún lado**. Están en las subidas de esta conversación, para mirarlos al esculpir. Lo que se ve, por si no están a mano (se toca `cuerpos/thor.py`: la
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

**3D. Los cofres, el oro y cómo suenan. HECHO el 29 dic** (ver «El oro y los cofres» en `acto1_3d.md`). Queda de aquí: lo demás que cae (armas, pociones, gemas) sigue siendo calcomanía plana, y que la moneda suene distinto según el piso. Lo que había antes: el cofre es la pieza del juego de pixel que cambia de forma unas pocas veces, sin bisagra. El oro del piso (y todo lo que cae) son las **calcomanías planas** del juego de pixel (`oro_monton_0.webp`, 3 KB), sin sombra ni luz. El sonido del cofre es un crujido hecho por código más los mismos tres pitidos
del oro.
- **El cofre** (`cofre3d.ts`, nuevo): de verdad, con tapa, bisagras y cerradura. Tres: el de madera con sus cuerdas, el herrado con candado, y el noble, que pide llave y la muestra girando. Cada acto con sus materiales. Cerrado, al pasar cerca, un hilo de luz le corre por la rendija. Al abrirlo: la mano del héroe en la tapa, salta el pestillo, la tapa
  sube con peso y rebota en sus bisagras, cae polvo, y la luz de adentro le sube por la cara al héroe y a las paredes. Lo que trae sale en arco, pega en el piso y se queda. Vacío, queda abierto con su forro y dos monedas olvidadas. **No frena al que juega**: el botín cae en el mismo instante que hoy. Bandera `__cofresViejos`.
- **El oro**: monedas de verdad, acuñadas, que saltan de a una, ruedan de canto, tiemblan y se acuestan. Pocas, un montón, o un tesoro con su copa según cuánto sea. Brillan con la luz que tengan cerca, tienen sombra, y cada tanto a una le corre un destello. Al recogerlas vuelan al héroe y la cifra sube en oro. En el teléfono, un tercio de monedas y el
  mismo dibujo. Bandera `__oroViejo`. Si queda bien, el mismo oficio para lo demás que cae, que hoy también es calcomanía.
- **El sonido**: grabaciones de verdad en capas, de paquetes libres como los que el juego ya usa (nada pago sin preguntarle a Rick). Madera vieja, pestillo, bisagra, el golpe de la tapa y las monedas de adentro. Un sonido por tipo de cofre. La moneda suena distinto en piedra, madera, arena y tierra, y según sean tres o trescientas. Cinco versiones de
  cada una para que nunca salga dos veces igual, con el eco del lugar, medidas contra la pelea. Son lo que más se repite en el juego: tienen que dar gusto la vez número mil.
- **Se aprueba** abriendo los tres cofres en cada acto, de día y de noche, en PC y teléfono, y con diez montones a la vez en el piso sin que se note en la fluidez.

**3F. Las armas, las que llevas de verdad.** Rick, 29 dic: «¿Lavit, el monje y el otro ya tienen sus movimientos, armas y atuendos completos?» Movimientos y atuendos sí, **armas no**. Hoy en 3D cada héroe lleva siempre la de su clase (vara, ballesta, puños y garras) y la que equipas solo le cambia el color, si es rara o mejor (`ropa3d.ts`, «lo de las manos»). Falta:
- **La forma**: que se vea la que llevas puesta, por familia y por rango (la común, humilde. La legendaria, que se note a dos metros), en el mundo, en el inventario y junto al fuego. En los tres, y en cada héroe nuevo desde el principio.
- **Cómo se modelan**: siempre como parte del personaje entero en pantalla, con formas simples de fantasía. Nada de armas sueltas para exportar ni imprimir.
- **El arma viva**: fuego, escarcha, rayo, veneno, sombra, sangre y luz corriendo por ella, con su luz y su estela en el golpe, delante de lo que va delante (en el juego de pixel está en `render/arma_viva.ts`, y en 3D no existe).
- **El golpe de cada una**: una daga no pega como un báculo. Los clips de ataque se eligen por familia.

**3E. El puntero: HECHO el 1 de enero** (ver «El puntero» en `acto1_3d.md`, falta que Rick lo pruebe en su PC). Rick, 29 dic: «Mejora el puntero, quiero algo AAA también». Hoy (`dibujarCursor` en `ui/juego_ui.ts`) es un dibujito quieto del juego de pixel que se pinta dentro del cuadro: llega un cuadro tarde a donde está la mano, y si el juego se traba, se traba con él.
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
Los repositorios están en origin (`acto1-3d` para el 3D, `movimiento` y `main` para lo publicado). Los guiones cortos de `/tmp/w/acto3d` están copiados en `juego/herramientas/acto3d/maquina/`: se copian a esa carpeta (`lanza.sh` y `sitio3.cjs` a `off/`, `cerca.cjs` a `oro/`) y se les da permiso de correr. `espera_sitio.sh` pide la dirección de Cloudflare en `SITIO_CF` (no se escribe en el repositorio: lleva el nombre de Rick). Qué hace cada uno:
- `turno.sh <nav|taller|sim> comando`: fila con `flock`, cuatro navegadores, dos talleres y tres simulaciones a la vez, y espera si queda menos de 2,6 GB de memoria.
- `tipos.sh` (tsc con su log), `dev.sh` (el laboratorio en 5300 con `juego/_lab1.config.ts`), `sitio2.cjs` (sirve `/acto1/` de `dist-acto1` y `/prueba/` y `/assets/` de la otra copia, puerto en `PU`), `cong.sh` (arma y congela una copia para las pruebas largas), `hornea.sh <libro> <lista>` (piezas del catálogo a malla).
- `publica.sh "mensaje"`: empuja `acto1-3d`, escribe el commit en `juego/herramientas/acto1_commit.txt` de la otra copia y empuja `movimiento` y `main`. `espera_sitio.sh <commit>`: espera a que las dos direcciones lo sirvan (unos 4 y 12 min).
- La batería de siempre son los guiones de `juego/herramientas/acto3d/` (`acto.cjs`, `misiones.cjs`, `misiones2.cjs`, `final.cjs`, `final2.cjs`, `portada.cjs`, `partida_vieja.cjs`, `viaje2.cjs`, `limites.cjs`, `piezas_iguales.cjs`), que sí están en el repositorio. El taller de escultura también (`acto3d/cuerpos/`), falta instalarle Python con numba y Blender.

## Esperando a Rick
- Que juegue el acto 2: lo que diga entra antes de la tanda 1.
- Leer los textos nuevos y oír los sonidos.
- Que pruebe en su iPhone y su iPad de verdad: la palanca, el sonido al cerrar y la fluidez. Aquí solo se probó con toques simulados.
