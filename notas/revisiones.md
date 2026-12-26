# Revisiones, arreglos sueltos y las reglas de Diablo 2

## Arreglos del 22 nov 2026

- **El portal no cruza de acto** (`irAZona` en `main.ts`): Rick venció al jefe del acto 1, subió por su portal, la cinemática lo
  pasó al Oasis y al volver a entrar al portal (que seguía en el pueblo del acto 2) apareció otra vez en la guarida del acto 1, sin
  saber cómo volver. Ahora el portal al pueblo es de su acto: al entrar al pueblo de otro acto se cierra (como en Diablo 2). Y al
  entrar a un pueblo de un acto anterior al más alto alcanzado, el registro recuerda que la piedra de viaje lleva al acto que sigue
  (pestaña del acto en la piedra). Probado en el juego: portal abierto en a1_guarida, en a1_refugio sigue, en a2_oasis no está.
- **El nigromante con guadaña en la vigilia** (`nigromante` en `seleccion.ts`): con un arma de dos manos la izquierda quedaba colgando
  detrás del cuerpo y no se veía ese brazo. Ahora agarra el mango (`agarreI`, `pegaI`) y lo suelta solo para el gesto de invocar.
  Toca `src/engine/gotico/`: cambia `__PINTOR__` y los héroes con equipo se repintan solos una vez.

- **Atajos de poderes** (Rick no sabía cómo asignarlos): antes, clic en una casilla de atajo llena ponía ese poder en el botón
  derecho y la única forma de cambiarla era abrir la elección del botón derecho, pasar el ratón por un poder y apretar F1 a F10,
  pero F1 llenaba la casilla que dice 5 (las casillas dicen 5 a 9, 0 y F7 a F10) y en la elección las plaquitas decían F1, F2...
  Ahora: **clic derecho en cualquier casilla de atajo** (o clic en una vacía) abre la elección para esa casilla («Atajo 8») y el clic
  en un poder lo pone ahí; en la elección del botón derecho, la tecla que dice la casilla (5 a 9, 0, F7 a F10) pone el poder en esa
  casilla; jugando, esas mismas teclas cambian el poder del botón derecho (F1 a F6 ya no hacen nada: F5 recargaba la página). Las
  plaquitas de la elección dicen la tecla de verdad. Cada poder vive en una sola casilla (`ponerAtajo`). Nada del guardado cambia.

## Auditoría de la primera hora (28 nov 2026)

Un bot jugó el acto 1 desde cero (informe y videos en `/tmp/requiem-pruebas/auditoria`, scripts en el scratchpad de la sesión).
Lo que se arregló:

- **Brasero volcado**: a los 6 s la lengua de fuego dejaba `o.dato` vacío dentro de la lista cacheada de trampas y desde ahí
  cada cuadro reventaba y se saltaba medio `actualizar` (proyectiles colgados, números y partículas que no vencían). Ahora se
  salta y la lista se rearma, y `actualizarTrampas` va en su propio try. Probable causa del congelamiento del acto 2.
- **La carta del acto 1** no salía nunca en partida nueva (la imagen no llegaba en el primer cuadro y `vioCarta1` ya quedaba
  puesta): `dibujarEntreacto` espera hasta 3 s en negro (`__cartaSinEspera` lo de antes).
- **La Madre del Pozo** (primer jefe, en la Guarida a donde manda la primera misión): 0 de 13 intentos ganados. En
  `a1_guarida` va con 3/4 de su vida (`__jefeEntero`; en el Nido del acto 3 sigue igual). Los jefes se reponen enteros al salir
  el héroe de la zona (`__jefeNoSeCura`: antes ganaba ir y volver hasta gastarlo). Si te mata un jefe de una zona que te queda
  grande, Odrán (o la Marca, fuera del acto 1) dice que juntes fuerza en otro lado, una vez por zona.
- El aviso de "B abre un portal" ya no lo promete si no llevas pergaminos (dice que la curandera los vende). El berserker sin
  maná oye que la furia no lo paga y que sus golpes normales se lo devuelven.
- La flecha de mejora no recomienda armas de otra clase, torpes para la clase, ni a quien lanza un arma que no le suma a los
  hechizos (`__mejoraVieja`).
- "Forjando tu equipo" va centrado sobre el panel (se encimaba con la misión).
- El paso de la lógica se topa en 0,066 s (antes 0,05: bajo 20 cuadros por segundo todo iba en cámara lenta; `__pasoCorto`).
- **Segunda vuelta (Rick, 29 nov: "dale a los 3 puntos")**:
  - **La Guarida en dos niveles**: zona nueva `a1_guarida1` (los Túneles Roídos, nivel 2, 20 x 20, sin jefe) entre el Páramo y
    `a1_guarida` (el Nido de la Madre, nivel 3, el mismo id: la misión y las partidas guardadas no cambian). La boca del Páramo
    ahora lleva a los Túneles. El Páramo sale igual (su generación no mira el id del destino), `MAPA_V` sigue en 6. **Ahora son
    97 zonas** (t370 da 291 y conectividad 20 da 1940). La Madre sigue con 3/4 de su vida.
  - **Botín de los primeros niveles**: el multiplicador de único, legendario y conjunto hasta el nivel 12 baja de 2,2 a 0,9 y
    hasta el 30 de 1,5 a 1,2 (`tirarRareza`, `__prontoViejo`). t1300 hasta el nivel 15 (12 semillas): únicos 11 a 6, legendarios
    4 a 3, conjuntos 9 a 5, raros 35 a 44; las mejoras de arma siguen igual de seguido (cada 1,8 a 8 niveles según la clase).
  - **Morir**: Normal igual (10 % del oro). Pesadilla 20 % del oro y 5 % de la experiencia del nivel, Infierno 30 % y 10 %, nunca
    se baja de nivel (`revivir` en main.ts, `__muerteBarata`).

## Reglas de Diablo 2 (29 nov 2026, rama `reglas-d2`)

Rick: sumar las reglas de combate y de partida que Diablo 2 tiene y el juego no, originales en nombres y estética. Todo va en
módulos nuevos con ediciones chicas en los archivos compartidos (para que el merge con las otras ramas sea fácil), cada cosa con su
bandera para volver a lo de antes, y lo que se guarda son campos opcionales nuevos del héroe (`armas2`, `juegoArmas`, `cadaveres`,
`extremo`, `apagado`, `merc`): una partida vieja carga igual (t1001 y t500 pasan).

- **Inmunidades** (`juego/inmunes.ts`, `__inmunesViejos`). En Pesadilla e Infierno una parte de los monstruos sale inmune a un
  elemento (resistencia de 100 a 110 en Pesadilla, 105 a 125 en Infierno): comunes 7 y 13 %, élites 20 y 34 %, y un élite de cada
  tres en Infierno con dos (bajado el 30 nov a 4 y 5 %, 14 y 17 %, uno de cada cinco: ver "Flojo de contenido") (medido con 1.500 por caso: 6,5, 20, 13, 33 %). En Normal ninguno, ni los jefes de acto. Se elige por lo
  que el monstruo ya es (su elemento, su resistencia alta, el mod ardiente, helado o eléctrico). **Nunca a lo físico ni a la
  sangre**: el golpe del arma de cualquier clase siempre entra. Lo asigna `poblar` al final (`asignarInmunidad`); `danar` pregunta
  `resMonstruo` y si da 100 o más ese daño no entra ni su estado (veneno, quemadura, frío) y flota «Inmune» del color del elemento
  (`inmuneGolpe`). **Cómo se rompe** (lo nuestro): contra un inmune las maldiciones y el aura de sentencia cuentan a la mitad, y el
  afijo nuevo «del Quiebre» (6 a 12, desde el nivel 38) o «del Cisma» (13 a 22, desde el 64) en armas, varas, orbes y amuletos
  (`quiebra`, se suma a `SUFIJOS` al importarse, como los talismanes) cuenta entero, a inmunes y no inmunes. Si queda bajo 100 se
  quiebra (`vigilarQuiebres`): esquirlas del color del elemento, el sello que se abre en cuatro, «¡Quebrada!» y un crujido; cuando la
  maldición se va se cierra sola. Se lee en la ficha del enemigo de arriba («Inmune al fuego», tachado y gris si está quebrada,
  `lineaInmune`) y con una gema del color a la derecha de su barra de vida (`gemasInmune`).
  Balance (t1010 con `DIF=1`, nivel 67, Dunas y Tumbas, 2 semillas, sin y con inmunes): bajas por minuto berserker 24,5 a 24,4,
  templario 19,9 a 18,6, arcanista 26,4 a 24,3, cazadora 22 a 23,5, nigromante 24,7 a 24,9, monje 25,5 a 25,1, druida 12,5 a 12,3,
  alquimista 24,4 a 22,8; ninguna clase se queda sin poder matar (el jugador del simulador no cambia de poder: uno de verdad lo
  hace y anda mejor). En Infierno (`DIF=2`, nivel 88, Selva y Templo, 1
  semilla) el simulador sin cambiar de poder dejaba a la arcanista de 37 a 12 bajas por minuto (todo fuego contra los de fuego de la
  Selva): ahora el jugador simple cambia a otro poder suyo de otro elemento o al arma contra el inmune, y queda en 28 (−24 %),
  nigromante −9 %, alquimista −13 %, cazadora −4 %, druida +7 %, berserker y templario sin cambio que se mida. Lo de la arcanista es
  a propósito (como la hechicera de un solo árbol en Diablo 2), y para que no parezca un error, la primera vez por elemento en la
  sesión sale la pista «Inmune al fuego: con otro poder, con el golpe del arma o con una maldición que lo quiebre».
  Maldiciones en Normal (t1010, nivel 35, 2 semillas, con y sin): bajas por minuto y muertes por hora dentro del ruido (la suma de
  muertes por hora 66,8 a 45,7, la nigromante 26 a 9,7: ruido de 2 semillas, ninguna clase sube de forma clara).
- **Maldiciones al héroe** (`juego/maldiciones.ts`, `__maldicionesViejas`). Los chamanes (los de conjuro y los que levantan muertos;
  la mitad en Pesadilla e Infierno, uno de cada tres en Normal desde las zonas de nivel 8) y los élites con el mod nuevo **Agorero**
  (`agorero` en `MODS`) le echan una a la vez: **Carne de ceniza** (−40 % de defensa), **Sed del pozo** (−20, −30 o −35 a todas las
  resistencias), **Plomo de campana** (−30 % al paso, −15 % al ataque) y **Mano de cera** (−30 % de daño del arma y de hechizos).
  Dura 5 s más 1,2 por dificultad y va como una mejora de signo contrario (`h.buffs.mal_*`), así `calcular` la cuenta sola. **Nunca
  a traición**: el que maldice se para, alza la mano (un hilo de luz hasta el sello) y abre un sello en el piso donde estaba el
  héroe (aro firme, velo y cuatro glifos que se cierran girando): hay 0,95 s para salir. Si lo aturden, lo congelan o lo matan
  mientras lo arma, se deshace. Cada uno vuelve a probar a los 9 a 14 s, y no mientras el héroe ya lleve una. En el pueblo se va.
  Se ve con su glifo de 5 x 5 sobre la cabeza con lo que le queda (`render/reglas_mundo.ts`) y en el aro del orbe de vida del HUD
  forjado (PC y táctil, `malesOrbe` en `estadosOrbe`: un aro del color que se consume y la placa con el glifo); en la barra de
  siempre, junto al orbe (`malesSuelto`, con su nombre al pasar el ratón).
- **Aguante** (`juego/aguante.ts`, `__aguanteViejo`). Correr gasta 7 por segundo en pelea (3,5 fuera de pelea, 5 s sin pegar ni
  recibir) y caminar o estar quieto repone 9 y 16. Con 0 camina hasta juntar un quinto («Sin aliento»). Máximo 70 + 1,2 por nivel +
  0,9 por vitalidad (unos 95 en el nivel 1, 140 en el 40). En los pueblos no se gasta. No se guarda (sale lleno). Se dibuja como una
  canaleta en la placa de correr del HUD forjado (`aguantePlaca`), como un arco alrededor de la palanca en el táctil (`aguanteAro`) y
  llenando la placa de siempre en la barra clásica; solo cuando no está lleno. `window.__aguanteSube(n, seg?)` suma n y, con seg, no
  gasta esos segundos (para la poción de aguante de la otra rama).
- **Dos juegos de armas** (`juego/armas2.ts`, `__armasViejas`). W cambia. El juego activo vive siempre en `equipo.arma` y
  `equipo.izq` y el otro en `armas2`: `calcular`, el muñeco y el pintor del héroe usan el activo sin saber nada (cambiar repinta
  como cualquier cambio de equipo). Pestañas «I» y «II» encima de la casilla del arma en el inventario (`pestanasArmas`) y, en el
  táctil forjado, un botón junto al del registro. Al cambiar: «I» o «II» sobre la cabeza, un tajo de luz cruzado y el sonido del
  equipo. El herrero repara también el otro juego.
- **Cadáver** (`juego/cadaveres.ts`, `__cadaverViejo`). En Pesadilla e Infierno, al revivir, el cuerpo queda donde cayó con todo lo
  puesto (las dos armas, armadura, joyas y talismán) y el héroe despierta en el pueblo sin eso (`dejarCadaverDe` en `revivir`, antes
  de lo de siempre: oro y experiencia se pierden igual). El cuerpo es su último cuadro de morir, oscurecido, con ceniza y una brasa;
  clic en él («Tu cuerpo»): vuelve todo, y lo que llevara puesto va a la bolsa (o al piso). Si muere otra vez antes quedan dos (hasta
  8; el noveno se junta con el más viejo). Se guarda (`cadaveres`: zona, posición y equipo) y en el mapa va una calavera de hueso
  que late («Tu cuerpo» en el grande). En Normal, como siempre.
- **Una sola vida** (`extremo`, `apagado`; `__extremoViejo`). Al crear, la llave «Una sola vida» junto a Crear (con la pista «La
  Marca se apaga al morir: no hay vuelta atrás»). Al morir, «La Marca se apagó» bajo el cartel de muerte y el clic lleva a la
  vigilia: su carta queda gris con ceniza que cae y «Apagada», el grande sin color, «La Marca se apagó» en lugar de Jugar. No se
  borra sola (Borrar sigue), no sale en Continuar.
- **El Ceniciento** (`juego/merc.ts`, `ui/reglas_ui.ts`; `__mercViejo`). **Hald, capitán de los Cenicientos** está en los siete
  pueblos (`GENTE`, con el cuerpo horneado del bandido). Contrata a uno de tres oficios: ballestera o ballestero (tira de lejos con
  arco o ballesta, cuerpo del ballestero oscuro), lancera o lancero (adelante, con lanza, alabarda o guadaña, cuerpo del guardia) y la
  Vela (tira fuego, con báculo, varita o cetro, cuerpo del cultista); los tres teñidos de ceniza. Precio `120 + 45·n + 1,2·n²` (3.840
  en el nivel 40), revivir `60 + 25·n + 0,6·n²`. Sube de nivel con el héroe; arma de su oficio, casco y pecho en su panel a la
  izquierda del de Thor (el arma suma el 60 % de su daño; el casco y el pecho le quitan daño hasta la mitad; vida, resistencias y
  daño de los afijos). Pelea con la cabeza de los invocados y sigue al héroe con la de Thor, del otro lado. Si cae queda caído hasta
  que Hald lo levante pagando. En el pueblo se repone entero. Se guarda en `merc`.
- **Pruebas nuevas**: `t1600_reglas.cjs [inmune,maldicion,aguante,armas,merc,cadaver,extremo]` (todo de verdad en el juego, con
  clics donde se puede: inmune y su quiebre, reparto de inmunes por dificultad, maldición que cae y que se esquiva, aguante que se
  gasta, agota y vuelve, W de ida y vuelta, el Ceniciento contratado, peleando, muerto, revivido y guardado, cadáver de ida y vuelta
  guardando y recargando con dos cuerpos y el clic, y una sola vida) y `t1601_reglas_fotos.cjs` (las fotos en
  `/tmp/requiem-pruebas/reglas/fotos`). Ganchos: `window.__reglas`. t1010 acepta `DIF=1` o `2` (Pesadilla o Infierno, con
  `--zonas` y `--niveles` a mano).
- Pasaron: tsc, t1600 (todo), t500, t1001, t440, t450, t961, t520, t810, t880, t995 (0 atascados, 0 pegados) y t1011 `todas 2`
  (`SEMILLA=5000`: 0 atascados, objetiva 0).
- **Flojo**: el cuerpo del héroe caído es su muerte horneada con el equipo de salida, no con lo que llevaba
  (el pintor no pinta muertos). El Ceniciento no muestra su equipo en el cuerpo (como en Diablo 2) y su panel es otra columna a la
  izquierda de Thor: en el teléfono sus casillas ya miden 44 pt (ver «Lo flojo del táctil y la voz»); no se miró con oídos. Hald usa el cuerpo del bandido (no tiene
  sprite propio, no se horneó nada). Los textos nuevos (nombres de maldiciones, de Hald y sus líneas, los oficios, «Una sola vida»)
  esperan que Rick los lea. Los sonidos propios de lo nuevo están en "Flojo de contenido" (nadie los oyó con oídos humanos).

## Flojo de contenido (30 nov 2026, rama `flojo-contenido`)

Rick: "Corrige lo flojo, no quiero nada flojo." Lo flojo de "Objetos de Diablo 2", "Reglas de Diablo 2" y "Pulido visual". Todo con
su bandera y sin tocar la partida (nada nuevo se guarda).

- **El Sueño de Vesperio, quién está** (`juego/sueno_coro.ts`, gancho en `poblar` después de `repartir`; `__suenoPobladoViejo`
  vuelve al dado de antes). El primero de la población salía el 55 % de las veces y la monja hueca era 25 de 43. Ahora, ya
  repartidos, cada grupo (`camp`) toma quién es por dónde quedó: los grupos a 7 celdas de un banco del coro o del atril son
  monjas huecas (el coro, hasta un 150 % de lo que les toca, con a lo sumo un élite: la que lo lleva), el grupo común más cercano al jefe son sus cultistas (la corte) y
  la escolta que llega por oleadas es su coro y su corte (`CORTE_SUENO`: monjas, cultistas y un sin rostro); lo demás y los élites,
  por turno, lo que más le falta a la mezcla (`MEZCLA_SUENO`: monja 28 %, penitente y sin rostro 19, aparecida y cultista 12,
  ahogado 10; un élite de monja pesa menos). Se rehace el cuerpo con otra ficha (`rehacerMonstruo` en mundo.ts: sitio, grupo,
  calidad, nivel, mods y nombre de único quedan; los que seguían a un líder siguen al nuevo).
- **El coro** (`coroSueno` en `mundo/zona_secreta.ts`, `tras` nuevo en `VarianteZona`, lo llama `generarZona` después de
  `desmontarFinal`; `__suenoSinCoro`). Con el riego salía un banco por zona, a veces ninguno. Ahora, con su azar propio, dos a
  cuatro coros: dos bancos en fila a tres celdas (más juntos el de atrás quedaba montado) y el atril de Vesperio cinco celdas
  delante, mirando a +x (o con los bancos `_y` a +y), en lo abierto, a 12 de las puertas y 14 de otro coro, también en la isla del
  jefe fuera de su ruedo (el que dirige el coro tiene su coro). Si no salen dos, coros de un banco. Lo suelto y chico del riego
  (riego, vida, macabro, horror, refugio, pie; sin tag, de 6 celdas o menos) le cede el sitio; la caja de dibujo de cada pieza no
  pisa más del 45 % la de otro adorno ni la otra pieza del coro más del 50 %, y un coro que corta el paso no se pone (se cuenta lo
  que se alcanza antes y después). `z.coros` (no se guarda).
- **Las monjas del banco que se leen** (`monjaCoro` en `catalogo/sueno.ts`; al hornear, `__bancoViejo` vuelve a las tres
  encapuchadas). Eran tres bultos de piedra encapuchados con un hueco negro. Ahora dos (o una) monjas más grandes (52 a 57 de
  alto, antes 38 a 43): hábito y velo casi negros, la toca blanca que enmarca la cara clara, ojos hundidos, la boca negra
  demasiado abierta con el labio rojo, las lágrimas rojas, las manos y el libro de horas claros. 'tres' es una que canta hacia
  adelante y otra con la cabeza echada atrás, la boca al cielo; 'dos' una sola de cara al cielo. Horneado de las cuatro piezas del
  Sueño juntas (`RELIEVE=1 GRUPOS=o SOLO=sv_banco_coro,sv_atril,sv_campana_congelada,sv_vitral`, 7 s, 184 KB; el atlas viejo se
  borró con sus gemelos) y `t1013_cajas.mjs`. Lab: `/tmp/requiem-pruebas/sueno/lamina_banco.png` (arriba antes).
- **Medidas del Sueño** (`t2200_sueno_coro.cjs <etiqueta> [vueltas]`: entra varias veces, olvidando la zona, y suma; fotos del
  banco con más monjas y del jefe en `/tmp/requiem-pruebas/sueno/<etiqueta>`; `BANDERAS=__suenoPobladoViejo,__suenoSinCoro` el
  antes). 4 y 6 entradas, antes y ahora: monja hueca 56 a 30 % (penitente 13 a 17, sin rostro 5 a 18, aparecida 6 a 13, cultista 12,
  ahogado 8 a 9), de lo que queda a 7 celdas de un banco o del atril las monjas 48 a 93 %, la escolta del jefe al azar a su corte.
  t1000 en zs_sueno (3 semillas): montados 9, 6 y 4 % (antes 9, 6 y 4 sin coro; con la primera vuelta del coro 21 %), adornos por
  pantalla 53 a 54. Con los coros hay más sitios densos y entran unos 50 cuerpos (antes unos 43; la zona pide 2,2 de densidad).
- **Los encargos de los herreros, jugados** (`t2201_encargos.cjs [yunque,taladro] [pc|movil]`, con clics de verdad: hablarle al
  herrero, aceptar, ir, matar al blanco, volver, entregar y cobrar el favor eligiendo la pieza; capturas en
  `/tmp/requiem-pruebas/encargos`). Andaban, pero dos cosas no se entendían: (1) al matar a Gorm o a Hassur salía solo "Misión
  cumplida", sin decir que ya llevabas el pico o el taladro: ahora `alMatar` en la misión (lo muestra main.ts con la misión
  cumplida); (2) el favor miraba solo la bolsa y, con el hacha común en la mano, decía «No llevas ninguna pieza común»: ahora
  entra también lo puesto, marcado «puesto», y al forjarlo se cambia en su casilla (`__favorSoloBolsa`). Gorm (nivel 8, 300 de
  vida) cae en unos 20 s con el nivel 14; Hassur (nivel 20, 756) pide un arma de su nivel (con el hacha de salida, más de un
  minuto). El blanco queda a 77 a 120 casillas de la entrada, sin marca (se explora). Ganchos nuevos: `__botonPos` (cada botón,
  en puntos del lienzo) y `__favorCasillas`. `comun_pruebas.cjs` acepta `BANDERAS=` desde el arranque.
- **Sonidos propios** (síntesis en `audio/sonido.ts`; `__sonidosReglasViejos` vuelve a los de siempre en cada gancho):
  `maldicion_cae` (golpe hueco de campana tapada, dos voces graves a medio tono que bajan, el soplo y la ceniza),
  `maldicion_esquiva` (el soplo que sube y se corta, el aro que se cierra vacío y dos notas de vidrio que suben), `inmune_quiebra`
  (crujido, golpe con campanazo agudo, lluvia de esquirlas y un zumbido grave que baja), `cambio_arma` (cuero, el acero que sale,
  el clic del agarre y el golpe de la otra a la espalda), `llave` rehecha (el paletón que raspa, tres guardas que ceden, el
  pestillo de hierro y la bisagra), `cerrado` rehecho (la tapa sacudida tres veces contra el pestillo, el candado que tiembla),
  `cadaver_recupera` (el aliento, la tela, el metal que vuelve de a una pieza y la brasa tibia), `merc_contrata` (la bolsa en la
  mesa, las monedas, el apretón y el acero que se envaina), `antidoto` (el trago y lo amargo que hierve), `deshielo` (el trago, el
  hielo que se raja, gotas y el soplo tibio) y `marca_apagada` (la brasa que sisea y se ahoga, el último latido, una campana muy
  grave y lejana, el aire; suena una vez cuando aparece «La Marca se apagó»). Medido con t1120 (`reglas`), la ventana de 100 ms
  más fuerte con la cadena del juego: entre -24 y -13 dB (maldición -16,7, esquiva -23,9 y se llama a 1,3, quiebre -16,1, cambio
  -20,3, llave -18,7, cerrado -18,8, cadáver -22,6, Hald -19,8, antídoto y deshielo -21,1, la Marca -13,2), contra sombra -11,5,
  poción -21,5, identificar -20,2, misión -14,7 y rugido del jefe -14,3. WAV y espectrogramas en `/tmp/requiem-pruebas/sonidos`
  (`reglas_*.wav`, `reglas_lamina.png`).
- **Hald no camina ni gesticula**: ningún PNJ lo hace (todos se pintan con su reposo, `escena.ts`), así que Hald queda como los demás.
- **Inmunes en Infierno, medidos de verdad** (`juego/inmunes.ts`; `__inmunesInfiernoViejos` vuelve a los números y pesos de
  antes, `__inmunesViejos` sigue apagando todo). La medida de antes era de una semilla y engañaba por tres lados: (1) con
  `__inmunesViejos` no se tiraba el dado de la inmunidad y todo lo que venía después salía distinto (la misma clase sin inmunes
  daba 32 o 43 bajas por minuto según eso): ahora se tira igual y no se pone; (2) el jugador de t1010 se quedaba pegándole con la
  varita al inmune más cercano aunque al lado hubiera diez que se morían con su bola de fuego: ahora le tira al que no es inmune
  (hasta 8 casillas más lejos, `SIM_INMUNE_VIEJO=1` lo de antes) y (3) contra un inmune a todo lo suyo lo deja a los 10 s, como se
  hace en Diablo 2 (`SIM_SIN_SALTAR=1`). `DIAGINM=1` imprime cuántos salen inmunes y a qué por zona. Medido así (nivel 88, Selva,
  Glaciar y Llanuras, 5 semillas, 12 la arcanista y la nigromante), bajas por minuto contra sin inmunes, con los números de antes
  y los de ahora: berserker -2 y -3 %, templario -2 y -3, arcanista -37 y -13, cazadora +2 y -5, nigromante -46 y -18, monje -6
  y -9, druida +28 y +6 (la druida sin inmunes va de 11 a 18 según la tanda: es ruido), alquimista -23 y -12. Lo que cambió: menos
  inmunes (Pesadilla 7 y 20 % a 4 y 14; Infierno 13 y 34 % a 5 y 17; el élite con dos en Infierno uno de cada cinco, antes uno de
  cada tres), lo propio de cada monstruo pesa menos al elegir a qué (su elemento +4 a +1,5, su resistencia alta +3 a +1, los mods
  +5 a +2: en el Glaciar casi todos los inmunes eran al frío y los tríos de campeones ardientes salían enteros inmunes al fuego),
  la sombra sale la mitad (como la luz: es el hueso del nigromante) y nunca en un común. Muertes por hora dentro del ruido.
- **Pruebas**: tsc, t2200 (antes y ahora), t2201 pc (los dos encargos), t1120 + t1120_espectro (`reglas`), t1010 (arriba), t1000
  (todo en su piso), t1014 (98 iguales), t1015 (0 tapados), t1600 (todo), t1501 pc, t1502, t500, t1001, t440, t450, t961, t370,
  conectividad 20 y t855. `__botonPos` se arma en cada botón (cuesta una lectura de la transformación por botón).
- **Flojo**: nadie oyó los sonidos nuevos con oídos humanos (solo WAV, espectrograma y volumen). La arcanista de fuego sola y la
  nigromante de hueso sola siguen perdiendo un 13 a 18 % en Infierno: es la regla (con otro poder o el arma vuelven), y el
  simulador ya saltea los inmunes. El coro sale dos a cuatro veces por Sueño según cuánto lugar dejan las islas (en las chicas, de
  un banco). Los textos nuevos (`alMatar` de Gorm y Hassur, «puesto») esperan que Rick los lea. t2201 no se corrió en el teléfono.

## Arreglos del 1 dic 2026 (rama `arreglos`)

- **La catedral con bloques de luz** (Rick: el héroe detrás de la catedral, al pegar con la espada de fuego "sale algo raro").
  Al abrir la ventana de lo alto (`render/recorte.ts`), la pieza con bruma (`q.ay > 200`, que se pinta sin relieve con `conBruma`)
  pintaba su relieve encima de todo el rectángulo del sprite, y la luz del arma encendía bloques de canto duro. Ahora la ventana
  no pinta relieve en una pieza con bruma (`escena.ts`). `__relieveVentana` vuelve a lo de antes. Publicado en `8dac76e`.
- **La puerta sellada de la catedral** (Rick: sin "la llave" para bajar, el clic iba a la puerta, el héroe caminaba hasta ella, no
  podía entrar y quedaba metido junto a la catedral; ahí pegaba y salían los bloques de arriba). La "llave" es la misión de las
  campanas (`m1_campanas`, la da Odrán). Antes el clic llevaba al héroe al pie de la fachada y recién ahí decía "sellada".
  Ahora el clic avisa en el acto con el sonido `cerrado` y el héroe no camina. El aviso nombra a Odrán. La pista del ratón y el
  letrero del mundo dicen "Sellada: habla con Odrán en el Refugio" y la puerta sellada no lleva las flechas de bajar
  (`main.ts`, `escena.ts`). `__puertaVieja` vuelve a lo de antes.
- **Las puertas de los monumentos no dejaban entrar** (`main.ts`, la llegada a una salida con obra). La puerta queda metida en la
  huella que bloquea, y en el Paso del Glaciar, el Río de Lava y el Barrio de las Campanas lo más cerca que se llega queda a 3 o 4
  casillas (un hueco cerrado delante de la puerta): el héroe se quedaba parado delante sin entrar. Ahora llega también si ya no
  tiene camino por delante y quedó a 6,5 o menos (y no está pegando). `__puertaVieja` lo de antes. Prueba
  `t2600_puertas.cjs`: antes 6 de 14 no entraban, ahora 14 de 14. Ojo: la primera vez cerca de un monumento la panorámica se come
  el primer clic (a propósito: un clic la corta); la prueba la apaga con `__sinPanoramica`.
- **La llama del arma con la hoja parada** (Rick: "desde este ángulo la flama no se ve bien", el templario mirando al sur, y
  por eso en la vigilia). El fuego de Doom del arma (`armaArdeViva` en `fuego_especial.ts`) siembra calor a lo largo del tramo
  vivo: con la hoja de lado son muchas celdas y sube una llama ancha, pero con la hoja parada en pantalla (rumbos s, so, n y el
  golpe de arriba) la siembra era una columna de una celda y salían palitos amarillos. Ahora, según lo parada que está la hoja
  (`dy / (dx + dy)`), siembra 1 a 3 celdas a cada lado (más tibias y con huecos que cambian cada 4 cuadros) y la llama sube un
  poco más alta. Con la hoja de lado no cambia. `__llamaFina` vuelve a lo de antes. Revisado con t870 en las 18 familias de
  arma, fuego y sombra, rumbos s, so, n y e, quieto, golpe y caminar (láminas en `/tmp/requiem-pruebas/armas/lam_<elemento>_<rumbo>_p*.png`,
  fino arriba y nuevo abajo), los demás elementos (frío, rayo, veneno, luz, sangre, acero; `lam_otros_*.png`, sin cambios) y la
  vigilia en pc y teléfono (t1100).
- **El clic a la gente del pueblo** (`encimaDe` en `main.ts`): con la gente que camina, dos cajas de clic se enciman y ganaba la
  de más profundidad (Qadir pasando delante de Nahla se llevaba el clic). Entre dos PNJ gana el que tiene el cuerpo más cerca del
  cursor (5 puntos de empate, ahí la profundidad). `__pickPnjViejo` vuelve a lo de antes. t2500 pc y movil pasan (antes fallaba
  en el Oasis).

## Revisión jugando (11 dic 2026, rama `movimiento`)

Rick: "pégale una buena revisada al juego, corrige errores y mejora cosas". Un bot jugó en el B (`?modo=b`) con la vista del teléfono
(844 x 390, táctil) y en PC: la intro, partida nueva por la interfaz (nombre tecleado, Crear), el Refugio, hablar con Odrán, Lys y
Brannoc, pelear tocando a los enemigos en el Páramo, los Túneles, la Guarida, la Cripta, el Camposanto y las Catacumbas, morir y
revivir (cuatro veces), guardar, recargar y Continuar. Sin errores de página. Los scripts quedan en el scratchpad de la sesión
(`rv_juega.cjs`, `rv_ver.cjs`); las capturas en `/tmp/requiem-pruebas/revision`. El movimiento (andar, girar, el corro) es del otro
frente y no se tocó. Lo arreglado, cada cosa con su bandera:

- **Números de daño sobre el héroe** (`render/numeros.ts`; en escena.ts solo se le pasa el héroe a `dibujarNumeros`;
  `__numerosHeroeViejo` lo de antes): lo que recibe el héroe se suma en un solo número por medio segundo (`fundirHeroe`) y va chico
  a su izquierda, a la altura del pecho, cayendo (`numeroHeroe`). Los demás números ya no suben en columna sobre su cabeza: prueban
  a los lados antes de subir, nunca encima de la caja de su cuerpo, y con más de ocho a la vez los golpes menores se callan (el
  crítico y el que mata se leen igual).
- **La Tempestad bajo techo** (`bajoTecho` y la nube en `itemsEnCurso` de `render/arcanista.ts`, `__tempestadLlueveViejo`): en las
  mazmorras de obra, las cuevas y las minas no llueve ni hay sombra de nube; la nube va más chica y más baja. Las islas del abismo
  y del cielo cuentan como cielo abierto. Ojo: en las zonas oscuras la nube casi no se ve (la oscuridad la tapa), y eso es de antes.
- **Las Dunas recargadas**: los remolinos de arena del ambiente (`fx_tornado`, la mitad de lo que vivía en la zona: cinco a la vez
  en la pantalla) quedan uno de cada cuatro y a 20 celdas uno de otro (`armar` en `render/pfx_mundo.ts`, `__tornadosViejos`); y
  al final de la generación sale lo suelto, chico y sin tag de huesos, restos de batalla, osamentas, esqueletos, matas, fogatas y
  ruinas que queda a menos de 4,5 celdas de otro igual o, uno de cada dos, por un dado propio por posición (`ralearDunas`, `tras`
  de a2_dunas en `mundo/acto2_zonas.ts`, `__dunasRecargadas`). t1000 (3 semillas): adornos por pantalla 43 a 36, piso legible 46
  a 47,5 %, arena igual. No toca pisos ni el azar de lo demás (`MAPA_V` igual).
- **Hald encima de lo fijo** (`cajaPnj` en `juego/pueblo_vivo.ts`, `__cajaPnjVieja`): cuando el pueblo se arma antes de que bajen
  los cuadros de alguien, su caja era la chica de antes (56 x 98) y Hald, con la espada, podía quedar sobre el baúl o una salida
  (t2500 1 de 4 en a3_muelle). Sin cuadros va una caja holgada (80 x 114).
- **El cartel de la muerte en el teléfono** (`dibujarMuerte` y `cartelTactil` en `ui/juego_ui.ts`, `__muerteEscVieja`): decía
  "Pulsa Esc para volver al pueblo"; en el táctil dice "Toca para volver al pueblo". El cartel horneado vive en el motor
  (`hud.ts`) y no se tocó para no cambiar `__PINTOR__`: se cambia el renglón sobre una copia.
- **La placa del enemigo en el teléfono** (`ui/juego_ui.ts`, `__placaTapadaVieja`): el botón de cambiar armas tapaba el principio
  del nombre («[I II]eleto de la cripta campeón»); la placa se corre a su derecha.
- **Crear sin nombre** (`dibujarCrear` en `ui/seleccion.ts`, `__crearMudoViejo`): tocar Crear sin nombre no hacía nada; ahora la
  placa del nombre late en rojo y dice "Escribe un nombre".
- **La descripción de la clase en el teléfono** (`ui/seleccion.ts`, `__descCortadaVieja`): se cortaba a media frase en el segundo
  renglón ("lo paga con"); ahora tres renglones a 12 y, si igual no entra, termina en «…».
- **t2951 daba "mundo: muneco:" de mentira**: apretaba Esc sin nada abierto, eso abre la pausa y con la pausa el mundo no anota su
  fuente ni la I abre el muñeco. Ahora cierra los paneles a mano.
- **Segunda vuelta (mismo día)**:
  - **Las etiquetas del botín** (`etiquetasBotin` en main.ts, `__etiquetasViejas`): al morir un grupo subían en columna sobre el
    sitio y le tapaban la cabeza al héroe. Ahora, como en Diablo 2, lo de más rareza va primero y más cerca de donde cayó; cada
    una busca el hueco libre más cercano (arriba y abajo de a renglón, a los lados de a media etiqueta), nunca sobre el cuerpo del
    héroe; en el táctil cada etiqueta es un toque de 44 pt de alto (y de ancho como mínimo), letra 14, fuera de la franja de los
    botones de arriba y del cinturón. Medido en el teléfono con 10 cosas: 0 encimadas, 0 sobre el héroe, alto mínimo 44,4 pt, un
    toque en una la recoge. `__etiquetasVistas` las da para las pruebas.
    Tercera vuelta: ninguna sale de la pantalla ni pisa la interfaz (en el táctil los rectángulos de `__toques`, la franja de arriba
    con la misión y los botones, la placa del enemigo y la de abajo con el cinturón y los orbes; en PC el panel de abajo); el nombre
    largo se corta con «…»; lo que no es único, legendario ni de conjunto y no entra a unos 3 renglones de su sitio se junta en
    «+N objetos», que se toca y despliega todo por 8 s (`__etiquetasGrupo`). Medido con 6, 11 y 23 cosas en el teléfono: 0 fuera,
    0 sobre la interfaz, 0 encimadas (`rv_f3.cjs` del scratchpad, láminas en `/tmp/requiem-pruebas/revision/e3`). Con la pantalla
    llena, lo que no cabe ni en el grupo no se ve hasta que se levanta otra cosa.
  - **La portada en el teléfono** (`menuPrincipal` en ui/menus.ts, `__menuChicoViejo`): renglones de 44 pt (antes 27); el bloque
    baja hasta casi el borde, a la izquierda (no choca con el título).
  - **Crear sin nombre**: el botón apagado no devuelve el clic (`boton` exige `activo`), así que el aviso no salía: ahora mira el
    toque a mano. Fotografiado.
  - **Las sombras con un atlas soltado** (`silueta` en render/luces.ts, `__sombraSoltadaVieja`): en el teléfono, con el cuidado de
    la memoria, la sombra dibujaba un ImageBitmap ya cerrado y el error ("The image source is detached") cortaba el cuadro entero:
    sin HUD y el héroe quieto (lo vio el bot con el berserker en los Túneles). Ahora un cuadro soltado no echa sombra.
  - **La Tempestad, vista**: con `__topeOscuro = 0` y la oscuridad de la zona en 0 la nube se ve: bajo techo sin lluvia y un poco
    más chica; afuera igual que antes. Láminas en `/tmp/requiem-pruebas/revision/e2` (`lam_tempestad_e2.png`, `lam_botin_movil.png`,
    `lam_portada.png`, `lam_crear_*.png`, `zoom_sinnombre.png`, `lam_placa.png`).

## El informe de la sesión (11 dic 2026, rama `movimiento`)

Rick juega en el iPhone y las fallas que guarda el juego (`marca.fallos`) no salían del teléfono. Pausa, **Enviar informe**
(`juego/src/nucleo/informe.ts`, el botón en `panelMenu` de `ui/juego_ui.ts`; `__informeViejo` lo saca) arma un texto corto: versión
y modo, minutos de sesión, cuadros por segundo de media y el porcentaje de cuadros de más de 33 ms, los cuadros más lentos con su
zona, memoria de atlas, relieves y JS, las fallas guardadas y los cuadros por zona; abajo los datos en JSON (aparato, pantalla,
histograma de cuadros, las 8 fallas más nuevas, la última foto de memoria, `__imagenesCerradas`). No lleva el nombre del héroe ni
nada de la partida. Lo comparte con la hoja de compartir del teléfono; si no hay, lo copia; si tampoco, lo muestra en un recuadro
para copiar a mano. El medidor es un requestAnimationFrame propio (no cuenta con la pestaña escondida). Ganchos: `__informe()` (el
texto), `__informeUltimo`, `__informeSinCompartir` y `__informeSinCopiar` (pruebas). Prueba: `t3300_informe.cjs [pc|movil]`
(toca el botón de verdad, sale el recuadro, el botón mide 44 pt en el teléfono).
Ojo (arreglado en `e6bcdbb`): la primera versión leía `__pantalla` como función, pero los menús lo dejan como objeto; en la pantalla
de crear y en la vigilia el medidor tiraba un error por cuadro (en el teléfono salía el recuadro de fallas) y se detenía. Ahora lee
`__estado()` y el cuerpo del medidor va en un try. Ese despliegue de Pages falló por el peso del sitio y hubo que volver a publicar.

## Los primeros 10 minutos (11 dic 2026, rama `movimiento`)

Rick: "los primeros 10 minutos como producto". La auditoría: la intro duraba 83 s, la llegada 31,5 s antes de mover al héroe, la
primera pelea quedaba a 20 a 25 casillas de la puerta del Páramo y en el teléfono el héroe era chico. Todo con su bandera;
`__primeros10Viejo` apaga todo junto. Lo que se guarda: el campo opcional `p10` del héroe (`{ pelea?: 1, raro?: 1 }`).

- **La intro corta** (`GUION_INTRO_CORTA` en `ui/cine_intro.ts`, `introCorta()`, `guionIntro()` en main.ts; `__introCortaViejo`):
  la primera vez va el cielo que se abre, la brasa que cae y el pozo que abre los ojos (19,2 s, las mismas tomas y líneas, sin
  texto nuevo). "Ver la intro" del menú pasa la entera (`introEntera`). `marca.intro` igual que antes.
- **La llegada corta** (`GUION_LLEGADA_CORTA`, `llegadaCorta()`; `__llegadaCortaViejo`): el cartel del Acto I con "Desde entonces
  el valle no duerme..." debajo (3,4 s) y el héroe que llega al fuego desde más cerca, al mismo paso, con "Tú también la tienes..."
  (7,4 s, termina en lo que ve el juego como antes). Solo genera el Refugio (antes también el Camposanto y el Páramo).
- **Saltar** (`pistaSaltar` en `ui/director.ts`, main.ts; `__saltarViejo`): "Toca para saltar" (o "Clic o Esc") desde el primer
  instante, más grande y en hueso los primeros 4 s, también mientras la película carga, y el toque la salta aunque no haya
  arrancado (antes había que esperar a que cargara y 0,6 s de película).
- **La primera pelea** (`primeraPelea` en `juego/primeros10.ts`, al final de `poblar`; `__primeraPeleaViejo`): un héroe de nivel 1
  o 2 que entra por primera vez al Páramo encuentra dos zombis y un penitente a 8 a 11 casillas de la puerta, a la vista y camino
  adentro (`p10.pelea`). Se suma a lo de `poblar`: no toca la generación ni el azar de la zona.
- **El primer raro** (`primerRaro`, gancho en `morirMonstruo`; `__primerRaroViejo`): en Normal hasta el nivel 6, el primer élite
  o el primer grupo que cae entero suelta un arma rara de la familia de la clase, identificada, con la columna de luz y el sonido
  de lo único (`p10.raro`, una vez).
- **La subida de nivel** (`ui/momento_nivel.ts`, evento 'nivel' en main.ts; `__nivelViejo`): "Nivel N" en gótica en brasa arriba
  con "Puntos nuevos para repartir" en su franja, la columna de luz, un respiro de una décima, el golpe de cámara (por
  `acc.temblor`) y la campana; los niveles 2 y 3 más largos y fuertes. La curva de experiencia no se tocó: el bot ya subía al 2 a
  los 35 a 60 s de pelear.
- **La vista del teléfono** (`vistaPorOmision` en `nucleo/lienzo.ts`; `__zoomMovilViejo`): sin una vista guardada, el teléfono
  (táctil, lado corto de menos de 600) arranca en "Muy cerca" (×1,6). La que el jugador guardó manda; PC y tableta igual.
- **Medida** (`juego/herramientas/t3301_primeros10.cjs`, `VISTA=movil|pc ET=<etiqueta> BANDERAS=__primeros10Viejo`, `INTRO=1` la
  intro de la primera vez): partida nueva por la interfaz, un jugador simple (habla con Odrán, va al Páramo por el camino del
  juego, pelea con lo más cercano: sabe dónde está todo, es un piso). Reloj real, desde Crear (sin el nombre); `__heroeDib` (escena.ts)
  da el alto del héroe. Berserker, una corrida por vista:

  | | móvil antes | móvil ahora | pc antes | pc ahora |
  |-|-|-|-|-|
  | intro de la primera vez | 93,8 s | 22,1 s | | |
  | Nueva partida a pantalla de crear | 0,9 | 1,0 | 0,9 | 1,2 |
  | Crear a control | 38,3 | 15,0 | 40,4 | 16,6 |
  | control a primera pelea | 19,9 | 15,3 | 20,6 | 16,4 |
  | monstruo más cercano al llegar al Páramo | 20,2 casillas | 6,1 | 22,2 | 7,4 |
  | control a primer raro | no salió en 250 s | 25,4 | 194 | 25,4 |
  | control a nivel 2 | 53,6 | 54,8 | 58,1 | 75,3 |
  | alto del héroe en pantalla | 15 % (73 a 76 pt de 500) | 24 % (120 pt) | 10 % | 10 % |

  El bot habla con Odrán unos 9 s (tocar, leer 4 s, cerrar): un jugador que lee más tarda más. Láminas en
  `/tmp/requiem-pruebas/primeros10` (`lamina_movil.png`, `lamina_pc.png`, `lamina_intro.png`, el antes a la izquierda).
- **Segunda vuelta** (el coordinador):
  - **Llegar lejos del umbral** (`apartarDeUmbral` en `juego/primeros10.ts`, al final de `entrarZona`; `__umbralViejo`): al entrar por
    una salida el héroe aparecía encima del umbral de vuelta y un toque en el suelo junto a él lo devolvía. Ahora se aparta 3 a 4
    casillas hacia adentro (en línea recta, si hay sitio; si no, queda donde estaba), en todas las zonas, sin cambiar ids de
    entrada ni la generación. En los primeros 1,5 s después de llegar (`llegoT`, `umbralQuieto`) un toque sobre el umbral cuenta
    como suelo, y la caja del umbral es la del remolino (±19 x 62 en vez de ±26 x 82, escena.ts). Páramo desde el Refugio: el héroe
    a 5,4 casillas del umbral (antes 1,5) y un toque entre los dos ya no lo devuelve (`e2_fotos.cjs` del scratchpad).
  - **El consejo del táctil arriba** (`hud_tactil.ts`; `__consejoViejo`): arriba al centro, bajo la fila de botones, letra 11, y se va
    a los 6 s o con el primer toque en cualquier lado sin comerse el toque (ya no es un objetivo de toque). El consejo de la subida
    de nivel sale 3,3 s después, cuando se fue el cartel del nivel.
  - **El cartel de nivel** a un quinto del alto: por encima de la cabeza del héroe y de los números con la vista ×1,6.
  - **Los "bloques negros de cerca"**: son las cabezas en picas del Páramo (con sus cuervos) en lo oscuro, lejos de una luz: de cerca
    se leen como bultos negros sobre un palo. Están igual a ×1, más chicas. No es un error de dibujo (ni la niebla, ni el piso en
    trozos, ni un atlas soltado): `/tmp/requiem-pruebas/primeros10/e2/z_picas.png` es la misma pieza junto a una fogata.
  - Láminas: `/tmp/requiem-pruebas/primeros10/e2/lamina_e2_movil.png` (llegada, consejo y nivel, antes a la izquierda) y
    `serie_t3301.png`. La prueba es `t3301_primeros10.cjs` (`DIR=`, `FOTOS=1` una foto cada 15 toques en el Páramo).
  - t3301 con todo lo de la segunda vuelta: móvil Crear a control 16,2 s, pelea a 17,4 s del control, raro a 23,5, nivel 2 a 70,9,
    héroe al 25 % del alto; pc 17,2, 20,6, 33,5, 86,8 y 10 %.
  - Pasaron tsc, t440, t450, t500, t1001, t1014 (98 iguales), t855 (0 de 196), t2100 movil (0 toques chicos), t650, t651, t2500 y
    t3301 móvil y pc. t1102 movil: los 60 toques de 44 pt o más, pero falla por un error de la página que no es de esto
    (`G.__pantalla?.()` en `nucleo/informe.ts`: `__pantalla` es un objeto, no una función).
- Pruebas: tsc, t3200 (las nueve escenas), t1011 `todas 2` `SEMILLA=5000` (0 atascados, objetiva 0, espera con hueco 2 s como mucho),
  t995 (una corrida 1 atascado, un necrófago de a5_santuario1, que no es de ninguna familia; la siguiente 0 y 0 pegados), t440,
  t450, t500, t223 berserker (22, 0 malos) y templario (24, 0 malos), t2500 (todo bien), t1010 (arriba).
- **Segunda vuelta** (el coordinador: los avisos no se leían a la escala del B en el teléfono): todo aro y onda va con su canto
  oscuro debajo (`aroMarcado`, `arcoMarcado`) y a 3 puntos; las manos del agarre a 3 puntos por punto con contorno oscuro y la carne
  clara, los brazos tirantes con canto, el aro verde en el piso (no tapa al héroe) y **el héroe tiembla mientras lo sujetan**
  (tirones cortos con la inclinación del golpe, `sacud` con `susto`: sin empujón); la brasa del esqueleto de 4 a 6 puntos con canto
  y halo y su aro más grande; la sombra de la araña oscura en dos capas que crece con un aro claro, el hilo de 2 puntos con canto
  oscuro y un brillo que corre por él, y cae de 140 (antes 190) para que se lea unida a su sombra; las ondas del aullido y de la
  llamada más grandes y marcadas. `VISTA=movil` en t3200 graba en la vista del teléfono (`/tmp/requiem-pruebas/familias/e2_movil`);
  láminas de pc y teléfono en `/tmp/requiem-pruebas/familias/e2/`.
- **Flojo**: nada se oyó con oídos humanos (los seis sonidos son síntesis revisada en el código). Mirado en Chromium en la vista
  del teléfono (844 x 390), no en un iPhone de verdad. En el teléfono la onda de la llamada hasta el grupo que despierta queda
  fuera de la pantalla si el grupo está lejos (solo se ven los aros y las ondas del que llama). La manada aúlla quieta en su pose de reposo (el lobo no tiene cuadro de aullar; el aviso son las ondas y
  el sonido). La rotura de urnas de la embestida se contó (2 en la escena) pero la escena puso urnas a mano. La emboscada solo bajo
  tierra (afuera las arañas siguen como siempre). t1010 con 3 semillas: lo que mide es que nada sube de forma clara, no más.

## El sitio en Cloudflare (12 dic 2026, rama `movimiento`)

(26 dic 2026: la raíz de los dos sitios abre el mismo juego que /prueba/, `juego/herramientas/puerta.mjs`. Ver "Publicar" en CLAUDE.md.)

GitHub Pages ya no aguanta el peso (2,45 GB contra su tope de 1 GB: la mitad de los despliegues fallaban). El sitio se arma en Cloudflare
(Workers con archivos estáticos, proyecto `requiem-de-ceniza`, creado por Rick desde el panel, **rama de producción `movimiento`**,
sin builds de vista previa): `wrangler.jsonc` sirve `dist-cf`, y `npm run build:cloudflare` (`juego/herramientas/cloudflare_build.sh`)
arma el juego de siempre en la raíz y la prueba de movimiento en `/prueba/`, como en GitHub Pages (la prueba lee sus atlas por
`../assets/`). Medido: 5690 archivos, 3,1 GB, ningún archivo pasa de 12 MB. `.node-version` pide Node 22. Se publica solo con cada push
a `movimiento`. Pendiente de confirmar en el primer build: que Cloudflare acepte los 3,1 GB y que no se corte por tiempo. GitHub Pages
queda de respaldo. Desde las sesiones de Claude no hay acceso a la cuenta de Cloudflare: el estado del build se ve en los checks del commit.
