# HUD, menús, portada, teléfono y el Libro de Odrán

## HUD Rosetón (tercera vuelta, 18 dic 2026, rama `b3d-hud3`)

Rick eligió `juego/herramientas/b3d/referencias/hud/concepto_2.jpg` (la arcada de piedra en ruinas con musgo, el rosetón
con la Marca, cinco vitrales y los arbotantes de hierro) y sumó la gárgola y la doliente de `concepto_0.jpg`. No se pegó la
imagen: se talló en pixel con el mismo `Taller`. Ficha: `juego/herramientas/b3d/fichas/hud_roseton.md`.

- **Opciones, HUD** ofrece Rosetón (el de por omisión), Forjado (el del 20 nov) y Clásico. Campo opcional `opciones.hud`: sin
  el campo el Rosetón, `'forjado'` el forjado, `'clasico'` la barra de siempre. Un `'forja'` guardado de antes (lo que escribía
  elegir el de por omisión) cuenta como el Rosetón. `modoHud()`, `hudRoseton()` y `fijarHud` en `nucleo/lienzo.ts`; `hudForja()`
  sigue siendo verdad con los dos de piedra. `window.__hudRosetonViejo = true` vuelve al forjado (pruebas); `__hudVisto` dice
  `roseton`, `forjado` o `clasico`. Nada de la partida cambia.
- **Cómo está hecho**: es otra talla y otro tallado sobre la misma geometría del forjado. `ui/roseton_panel.ts` tiene
  `geometriaRoseton` (la de `forja_panel.ts` con `ajuste` y `hfMin`: la consola 4 puntos más alta, los atajos más abajo para
  que su arco quepa, el nicho de la reliquia bajo el rosetón, el rosetón de radio 53 a 720 y 42 en la talla compacta),
  `tallarRoseton` (el marco), `cajaAtajosRoseton` y `rectAtajoRoseton` (el pedazo de los vitrales encendidos) y `rosetonVivo`
  (el vidrio con la cruz de brasa, horneado una vez). `hud_forja.ts` elige con `hudRoseton()` en `marcoDe` y dibuja todo lo
  vivo igual que antes: los orbes, las grietas, la vela, la racha, los estados, el trago, el jefe, la ceniza, la reliquia, el
  cinturón, las placas, el aguante, las maldiciones y el cambio de armas no se tocaron. Lo nuevo por cuadro: el vidrio del
  rosetón se pega con la fuerza de la brasa (`0,42 + 0,58 brasa`) debajo del sello del nivel, y la experiencia se recorta para
  no correr por encima del rosetón (`g.xpCorte`).
- **El Taller** (`forja_taller.ts`) suma materiales: los vidrios (`M.V_VERDE`, `V_AMBAR`, `V_GRIS`, `V_MORADO`, `V_AZUL`,
  `V_ROJO`, en paños de 3 a 5 puntos), `M.MUSGO` y `M.RUINA` (piedra más fría y gris), `hornear({ vidrioVivo })` (un número o
  una función por punto: el vidrio con luz detrás), `musgo(semilla, dens)` (en lo que mira al cielo, colgando) y `romper`
  (mellas en el canto de arriba). El forjado no usa nada de eso: sale igual.
- **Lo tallado**: los vitrales de los diez atajos en el orden del concepto (verde, ámbar, gris, morado y azul a cada lado),
  apagados vacíos y encendidos con poder, con la tecla en latón; los dos poderes en vitrales altos que rompen la cornisa (rojo
  de brasa y azul, siempre encendidos, con el botón del ratón en el vidrio); el rosetón en un bloque de sillares entre dos
  pilares de punta rota, rueda con dovelas, ocho pétalos de plomo y la cruz flordelisada; los marcos de los orbes con remate
  alto en punta, trébol de hierro, pilares con pináculo y púas en cruz; los arbotantes (nervio de piedra con musgo, cinta de
  hierro, eses y espinas) del marco de cada orbe al rosetón; la gárgola y la doliente encaramadas al pilar de adentro de cada
  marco, detrás del remate; musgo y cantos mordidos por todo.
- **Táctil** (`marcoRoseton` en `hud_forja_tactil.ts`): las mismas medidas y toques. Cambia la piedra, los marcos de los orbes
  (remate, trébol en el iPad, púas), el rosetón de la Marca alrededor del sello en la punta de la casa de la vida, la banda
  de la rueda y la bandeja en piedra y hierro, y los aros de los medallones en hierro (`medallon` en `hud_tactil.ts`). La
  gárgola y la doliente con su vela solo en el iPad. Sin arbotantes (el pulgar izquierdo queda libre).
- **Pruebas** (`?modo=b`, servidor fresco): tsc limpio; t950 en pc, pc1080, ipad y movil (clics y toques bien, 19 toques sin
  chicos ni cruces, 0 errores); t953 pc, pc1080 e ipad; t955 estados en pc, pc1080, movil e ipad y recursos de las 8 clases
  en pc y movil (0 errores, el panel se apaga al morir y la Marca no: `muerto 1`, brasa 0,53 a 0,59); t954 (ahora con las
  tres opciones, guardado, recarga y el `'forja'` viejo) BIEN en pc y movil; t1102 movil (33 toques de Opciones de 44 pt o
  más); t2100 movil (ningún toque bajo 44 pt); t500, t440 y t450. Lab sin servidor: `npx tsx
  juego/herramientas/t3700_roseton_lab.mts [ampliación]` (el marco, los vitrales encendidos y la Marca, en
  `/tmp/requiem-pruebas/hud3/lab`; el marco de 1280 x 720 se hornea en unos 270 ms). Láminas: `python3
  juego/herramientas/t3701_lamina.py <salida> <título> <forjado.png> <roseton.png> [fracción de abajo] [ancho]` (el concepto
  arriba). t950, t953, t954, t955, t956 y `comun_pruebas.cjs` aceptan `HUD=forjado`, saltan la cinemática del arranque y vuelven
  a tocar Continuar si el menú no estaba listo (con `?modo=b` la segunda vista de una corrida se quedaba en la portada).
- **Costo** (t956, mediana de la fase interfaz con el héroe quieto, dos tandas alternadas de cada uno, en la nube): pc 0,45
  contra 0,44 ms del forjado, pc1080 0,49 contra 0,44, teléfono 0,6 a 0,8 los dos. Con todo latiendo, 0,8 a 1,1 los dos. Suma
  menos de 0,05 ms. Ojo: t956 en el teléfono da a veces una tanda entera de 14 a 28 ms (pasó con el Rosetón y con el forjado,
  no se repite al medir aparte: no es del panel, `__hudTactilHornea` muestra que el marco se hornea una sola vez).
- Láminas en `/tmp/requiem-pruebas/hud3/`: `lamina_pc720.png`, `lamina_pc1080.png`, `lamina_ipad.png`, `lamina_movil.png`
  (concepto, forjado y Rosetón), `lamina_vida_baja.png`, `lamina_jefe.png`, `lamina_jefe_1080.png` y `lamina_muerte.png`.
- **Flojo**: la revisión ciega no la hizo un revisor aparte (en esta sesión no había cómo lanzar subagentes): la hice yo con
  las láminas lado a lado. La arcada sigue siendo más baja y más ancha que el concepto (el concepto es un muro alto; acá manda
  el mundo que se ve), así que los arbotantes se leen más tendidos y los vitrales van a los lados y no juntos bajo el rosetón
  (son doce casillas, no cinco). La gárgola y la doliente son las del forjado, encaramadas más arriba, no las retallé; a 720 se
  leen chicas. En el teléfono el cambio es poco: el rosetón de la Marca casi lo tapa el sello y la piedra de la rueda es
  oscura. Los rótulos Golpe y Poder del táctil y las placas del menú siguen en latón. Nada se miró en un PC con tarjeta.

## Barras de vida y arrastre del inventario (21 nov 2026)

- **Barras de vida de los enemigos** (`render/barras_vida.ts`, Rick: "ponle barra de salud a los enemigos"). `escena.ts`
  anota cada monstruo o invocado vivo al pintarlo (`anotarBarra`, a la altura de la cabeza del cuadro `quieto`, así no salta
  con el ataque) y `dibujarBarras` las pinta después de la luz, antes de los números y de las frases (que van encima). A
  puntos enteros del aparato (`P` = escala del mundo redondeada): canto oscuro, sangre con luz arriba y sombra abajo, la punta
  encendida, el tramo recién quitado en pálido que baja a los 0,4 s, latido bajo 25 %, marcas en los cuartos en las largas.
  Placa: común sin placa, campeón azul, único oro, jefe de zona oro con gema de brasa y remaches. Invocados y Thor verde,
  solo heridos. Los jefes de acto y el que tiene el dintel (`j.jefe`) no llevan. Ancho por clase y `sqrt(escala)`, entre 16 y
  44. Modo En pelea (por omisión): golpeado en los últimos 4 s del reloj del juego, o herido, persiguiendo y con el héroe en
  pelea (`tCombate` a 5 s); se apaga en 0,5 s. Solo en baldosa explorada. Opciones, Barras de vida (Siempre, En pelea, Nunca):
  campo opcional `opciones.barras` en `marca.opciones` (sin el campo, En pelea). Nada se guarda en la partida: el estado de cada
  barra vive en un WeakMap. `__sinBarras` la apaga, `__barrasVida.modo` (0, 1, 2), `__barrasVistas` lo dibujado en el cuadro y
  `__barrasCosto` lo que cuesta. Prueba: `t1101_barras.cjs <etiqueta> [pc|pc1080|movil]` (pelea con cada clase de barra,
  recortes, se apaga sola, modos, niebla con `__rv = 0`, 60 enemigos en Siempre), capturas en `/tmp/requiem-pruebas/barras`.
  Costo en la nube con 60 barras: 0,19 a 0,27 ms por cuadro (720, 1080 y teléfono).
- **Lo que va en la mano cuelga de su casilla de arriba a la izquierda** (`dibujarCursor` y `rejillaObjetos` en
  `ui/juego_ui.ts`, Rick: "el mouse queda como en la mitad del objeto y no es fácil moverlo al baúl"). Antes se dibujaba desde
  el cursor pero caía según el centro del objeto: el resaltado y el dibujo no coincidían. Ahora la casilla bajo el cursor es la
  de arriba a la izquierda (bolsa, baúl, tienda), y sobre una rejilla el objeto se pega a las casillas donde va a caer (con su
  sombra): lo que se ve es lo que pasa. Se dibuja a la escala del panel (`escPanel`, `origenPanel`): en pantallas bajas el
  panel se achica y antes la mano seguía a 29. El equipo sigue mirando la casilla bajo el cursor. **Táctil** (`toqueMano` en
  `main.ts`): con algo en la mano el toque suelta al levantar el dedo, no al apoyarlo; si el dedo se mueve más de 8 puntos o se
  sostiene 0,3 s, el objeto sube arriba del dedo (`alzadoMano`: entero a la vista, la casilla de arriba a (alto − 0,5) casillas
  + 30) y la rejilla, el equipo y el cinturón miran ese punto (`ui.alzado`, se corre `E.y` mientras se dibujan paneles y HUD).
  Un toque corto sin mover suelta donde se tocó; lo que mide si fue corto es el tiempo de los eventos (`E.toqueT`, `E.sueltaT`),
  no el de los cuadros: con un cuadro lento el toque parecía sostenido. En t1100 el toque corto va dentro de la página (por CDP
  el levantar espera a que se atienda el apoyar y con un cuadro lento duraba más de 0,3 s de verdad). `__arrastreViejo` vuelve a lo de antes. Ganchos: `__rejillas`,
  `__casillasEquipo`, `__manoDestino`, `__manoDibujo`. Prueba: `t1100_arrastre.cjs [pc|movil] <etiqueta>` (1x1 a 2x4 de la
  bolsa al baúl, del baúl a la bolsa y al equipo; en táctil arrastre con toques de verdad por CDP y el toque corto) y
  `python3 juego/herramientas/t1100_lamina.py <etiqueta>` (`/tmp/requiem-pruebas/arrastre/lamina_<etiqueta>.png`).

## Pulido de la interfaz (21 nov 2026, rama `pulido-ui`)

Rick: "Acomodá lo flojo, quiero perfección". Lo flojo de las barras, la letra gótica y la vigilia.

- **Barras de vida** (`render/barras_vida.ts`): un mínimo legible en puntos CSS de la pantalla (`MIN_W` y `MIN_H` por clase:
  común 34 x 4 de canal, campeón 40 x 5, único 46 x 5, jefe de zona 54 x 5, invocados 28 x 3), pasado a puntos del aparato con
  lo que mide el lienzo en la página; en Lejos medían 20 a 30 de ancho y 5 o 6 de alto. Las marcas de los cuartos solo en
  los élites. Dos enemigos pegados ya no las enciman: se apilan hacia arriba (la del de adelante, más abajo en pantalla, queda
  en su sitio y la de atrás sube lo justo), con el corrimiento suavizado por barra (`off` en su estado, 14 por segundo: nunca
  un salto) y un margen más ancho para soltar la pila que para armarla (no tiembla en el borde). `__barrasEncimadas` y
  `__barrasChicas` vuelven a lo de antes. Ojo: el corrimiento empieza con `tOff` vacío (con `undefined` daba NaN y no se
  dibujaba ninguna).
- **La letra gótica** (`ui/letra_gotica.ts`, rehecha): la grande (11 puntos) con espolones (la púa arriba a la izquierda de
  cada fuste), pies en cuña que patean a la derecha, la A con punta de arco, la M y la N con su cuña, y la C, la O, la G, la Q
  y la S facetadas con el nudillo hacia adentro a media altura. Y una menuda de 7 puntos (cabeza de cada fuste en diagonal)
  para lo chico. `LIGA` escribe Æ, Œ, Ø, Ð, Þ, Ł y ẞ con las nuestras; las tildes sin glifo caen a su base (à, ö, â y la ç
  con su cedilla) y lo demás (un nombre en otro alfabeto) al glifo de reserva, un rombo tallado con su cruz. Tonos: hierro,
  brasa, oro, hueso, ceniza, sangre o un color (la clase). `ui/texto_gotico.ts` (`textoGotico`, `medirGotico`) elige talla y
  puntos del aparato por punto que dan la versal más cerca de la del tamaño pedido, achica si no entra en `max` (un punto
  menos, la menuda, y al final corta) y pega a puntos enteros. Va en el detalle de Continuar (dos renglones: el nombre, y la
  clase, el nivel y el acto), en Opciones (título, rótulos, llaves, porcentajes y Volver), en la vigilia (título, ficha,
  Jugar, Borrar, Volver, los nombres y el nivel de las cartas, todas en la misma talla, y «Nuevo héroe») y en `grabado`.
  `boton(..., { gotico: true, tono })` en `ui/comun.ts` la usa; en táctil esos botones miden al menos 44 puntos por lado
  para el dedo (crecen parejo alrededor de la placa) y cada objetivo de toque se anota en `__toquesMenu` (puntos CSS).
  `__letraVieja` vuelve a Cinzel en todo.
- **Opciones en el teléfono**: táctil y bajo va en rejilla de tres columnas por cinco filas, el rótulo encima y cada mando de
  44 puntos o más (en una columna de 15 filas cada fila medía 18), con Volver arriba a la izquierda. `__opcionesViejas`.
- **La ficha de la vigilia**: el nombre en oro grande con su resplandor, la clase en su color y la dificultad y el ciclo en
  sangre, el nivel en su nicho con la cifra grande, el resto en dos filas a una misma talla (la más grande en que entran las
  cinco cifras) con su rótulo menudo en ceniza, Jugar en oro y Borrar en ceniza (sangre cuando pide confirmar). En la carta los
  pies quedan más arriba (casi tocaban el nombre).
- **La vigilia más rápida** (`motor/vigilia.ts`): primero el **boceto** (el cuadro 12 a la mitad de K, un cuarto de los puntos,
  `kBoceto`), que se ve a puntos dobles con su calor y su entrada mientras llega el de verdad; después los 18 pares del reposo
  (el bucle entero respira a 6 por segundo con el pintado más cercano), los impares (12 por segundo) y al final el gesto.
  `__sinBoceto` y `__ordenViejo` (el orden de antes, sin boceto) para medir contra lo mismo; `__vigiliaPedidos()` y
  `__vigilia()` dan `msBoceto`, `ms1`, `msPares`, `msReposo`, `msGesto` y `msTodo`. t1100 acepta `BANDERAS=`.
  Medidas (pc 720, K 2,6, en la nube con la máquina cargada por otras sesiones, carga de 6 a 23 en 4 núcleos: el mismo
  héroe tardó de 38 a 106 s según la corrida): un héroe sin precalentar daba su primer cuadro en 2,5 a 9,6 s y el bucle a 12
  por segundo recién con los 48 (55 a 100 s); ahora el boceto en 0,8 a 2,4 s (0,8 a 1,4 en 1080 y el teléfono), el primer
  cuadro de verdad en 2,6 a 11, el bucle a 6 por segundo en 12 a 43 s (19 cuadros de 49) y el reposo entero en 17 a 81. En
  el lab, un cuadro a K 2,6 cuesta 1,45 s ya caliente y el boceto 0,55 (sin cargar, con 3 obreros: boceto ~1 s, bucle ~10 s,
  todo ~25 s). El total no baja (son los mismos 48 cuadros): baja lo que se espera para ver algo.
- **Lo demás de la vigilia** (`ui/vigilia.ts`): el orbe azul junto a la cadera de la arcanista era el **portal azul del
  campamento** del fondo (no estaba horneado: el motor lo pinta limpio); detrás de la vigilia y Opciones ya no se pinta
  (`sinPortal` en `fondoVigilia`, `__portalFondo` lo vuelve a poner), y un velo de noche detrás del héroe lo despega del fondo
  (`__sinVelo`). La luz avanzada quemaba lo claro cerca del fuego (el cuello de piel): `quema` en `LuzSprite` (luz_gpu.ts, 0 por
  omisión: lo demás igual) calienta menos lo claro y dobla el techo antes; la vigilia va con 1 (`__quemaVieja`). La fogata va
  con la grilla fina (`fuegoSueltoFino` y `dibujarVivosPixel` en fuego_vivo.ts, `specFuego` con la celda forzada: unos 2,5
  puntos del aparato por celda, sin suavizar; a 1080 eran de 7, `__fogataGruesa`). Las chispas del gesto son un estallido
  (fogonazo, aro de pixel que se rompe, 46 chispas de toda la hoja con su estela y brasas que suben, a la escala de K;
  `__chispasViejas`). La llama del arma en el gesto quedaba medio paso atrás: `armaRapida` en fuego_especial.ts enfría la llama
  vieja y da un paso más, y en el gesto no va el barrido del cuadro anterior (`__llamaLenta`).
- Pruebas: `t1102_menus_gotico.cjs <etiqueta> [pc,pc1080,movil]` (portada con Continuar, Opciones con una llave encendida y la
  vigilia con un nombre de otro alfabeto y uno largo; en el teléfono falla si un toque mide menos de 44 pt) y
  `python3 juego/herramientas/t1102_lamina.py <antes> <ahora>` (`/tmp/requiem-pruebas/gotico/lamina_<vista>.png` y `_cerca`).
  Ojo al medir la vigilia en la nube: con otras sesiones corriendo pruebas la carga pasa de 15 en 4 núcleos y el mismo héroe
  tarda de 38 a 100 s; comparar siempre de a pares alternados (`BANDERAS=__ordenViejo`) y contar cuadros.
- **La vigilia, segunda pasada** (rama `pulido2`, Rick: "resuelve lo flojo"; el total seguía en los 48 cuadros pintados).
  Del reposo se pintan solo las **claves**, una cada 3 cuadros (12 de 36, regadas por el bucle), y los 24 de entre medio se
  **arman** de sus dos claves (`motor/intermedio.ts`, en el obrero: mensaje `entre` de `pintor.worker.ts`, unos 0,2 a 1 s cada
  uno contra 1,5 a 5 de pintar). Para cada punto busca el corrimiento (hasta 8 puntos entre claves) que mejor casa las dos
  claves en un parche de 3 x 3 (color, alfa, alto), lo suaviza con una mediana y toma el punto **entero** de una de las dos
  con un dado fijo (con la clave de después con probabilidad S, la altura entre las dos): nada de promedio, que lavaba el
  grano y salía blando (se veía en la lámina). El relieve y el alto salen con el mismo corrimiento, la hoja del arma exacta
  del esqueleto de ese cuadro. Si las claves no casan (`falla` > 0,04) ese cuadro se pinta. **El gesto se pinta entero**:
  se mueve mucho y entre dos claves que se parecen puede pasar otra cosa (el lab lo mostró en el hachazo del berserker).
  Lab (`_m_falla_lab.mts`, `_m_falla3.mts`, no se suben): berserker a K 2,6, el armado contra el pintado 8 a 12 de
  diferencia media, lo mismo que hay entre dos pintados seguidos (es el grano que cambia de cuadro a cuadro); arcanista 3 a
  5; falla del reposo 0,004 a 0,017. Lado a lado (t1100 `VIDEO=1`, pintado, de a 2 y de a 3, el mismo héroe con el mismo uid)
  no se distingue. `__sinIntermedios` pinta los 48, `__pasoEntre = 2` una clave cada dos, `__vigiliaPedidos()` da `entre` y
  `nEntre`. Los obreros de la vigilia suben de 3 a 5 como mucho (núcleos menos uno: en 4 núcleos siguen 3). t1100 ahora fija
  el uid de cada pieza (el traje sale del uid: dos corridas visten igual), acepta `BANDERAS=__pasoEntre=2` y `PEDIDOS=1`.
  Medidas (pc 720, en la nube con otras sesiones corriendo pruebas, carga de 5 a 12 en 4 núcleos; cada cuadro tardaba 3,5 a
  5 s en el obrero contra 1,45 en el lab), bucle entero / todo: antes (`__sinIntermedios`) 36 a 55 s / 44 a 67 s; ahora 18
  a 29 s / 22 a 45 s (el berserker es el lento: su gesto, con el hacha arriba, cuesta más). pc1080 19 a 24 / 26 a 32, teléfono
  19 a 21 / 26 a 29. **No llega a 15 y 25 s con esa carga**; sin carga (lab: 1,45 s el cuadro, 3 obreros) la cuenta da unos
  7 s el bucle y unos 13 s todo. Lo que queda es el gesto (12 cuadros pintados, la mitad del trabajo).

## La portada

La catedral de la portada es una toma 3D en perspectiva (`src/engine/gotico/catedral_portada.ts`), no el sprite del
juego. Para volver a pintarla con sus capas (luz, fuego tras los vitrales, niebla, camposanto):
`npx tsx juego/hornear/portada_catedral.mts && python3 juego/hornear/portada_webp.py` (10 s). Encuadre con `X`, `Y`,
`ALTO` (coordenadas de la capa de 1536x800). Se revisa con `juego/herramientas/t680_portada.cjs` (`URL=` para otro puerto).

- **La luna de sangre** (19 nov 2026, Rick la vio como un disco rojo plano con manchas grises): es una esfera horneada
  por `python3 juego/hornear/portada_luna.py` (8 s, `QUE=luna` o `QUE=nubes`) en `fondo/luna.webp` (768, 92 KB): mares con
  la cara de la luna de verdad y bordes torcidos con ruido, unos 12 000 cráteres con cuenco, borde, eyecta y pico central,
  rayos de Tycho y Copérnico, relieve por normales, luz Lommel-Seeliger corrida arriba a la izquierda, limbo y el cobre
  del eclipse. `luna()` en `ui/portada.ts` la achica una vez al tamaño de pantalla (`lunaA`, escalones de 3 %) y le pone
  un solo resplandor sumado y un velo chico. Los jirones de delante (`fondo/luna_nubes.webp`, R el cuerpo y G el filo)
  se tiñen una vez (`nubesDeLuna`) y se arman cada cuadro en dos lienzos propios a media resolución: el cuerpo recortado
  a un óvalo ancho (no raya el título) y el filo a contraluz pegado al disco.
- La noche de arriba (`grado_cielo`) se oscurece sobre el cielo antes de la luna: el grado de antes iba encima de todo y
  apagaba la luna. Al final queda solo el oscuro del piso.
- Humo de la torre rota y la nave (`humoCatedral`, bocanadas hechas una vez), cuervos en silueta llena (antes heredaban
  el 'lighter' del fuego y no se veían), brasas que nacen en la puerta de ahora (el `nacen_en` del manifiesto era de la
  catedral vieja), el fuego del título más parejo y con resplandor barato (achicado a un cuarto), el paño y la franja del
  menú difuminados en los cuatro lados, y el relámpago respeta `acc.destellos`.
- `catedral_luz.png` traía copias fantasma de los vitrales en el cielo (columnas claras a la izquierda de la catedral):
  `desenfocar(..., 26, 3)` en `catedral_portada.ts` leía la lámina RGBA como de 3 canales. Ya va con 4.
- `__pOff` para comparar: `luna`, `jirones`, `humo`, `niebla`, `cat`, o `-<capa>,` para quitar una capa.
- **El título arde en pixel** (Rick, 21 nov 2026: "más dramático, con fuego en las letras, pixelado, más Diablo 2").
  `ui/titulo_fuego.ts` corre dos fuegos de Doom en una grilla de celdas de 2 o 3 puntos enteros del aparato (unas 240
  de ancho en PC, 260 en el teléfono: el grano de las letras; con celdas de 5 puntos a 1080 no pegaba) y
  `ui/fuego_pixel.ts` los pinta en bandas (`BANDAS_LLAMA`, `BANDAS_METAL`, `BANDAS_HUMO`) con trama Bayer 4 x 4 y los
  pega sin suavizar (`pegarPixel`). El calor pasa antes dos veces por un 1-2-1 (sin eso el autómata sale como sal regada)
  y lo de menos de 0,22 no se pinta (si no, una neblina a cuadros). El de atrás nace del canto de arriba de cada letra
  (la fila de abajo a 0,72 para no tapar el DE) y es el fuego grande. Dentro de la letra NO va fuego en bloques (Rick
  lo vería como un tablero encima del hierro): solo el hierro al rojo, liso y sin trama (`calentar`: lo que toca la
  llama, el calor que vive en lo bajo de cada trazo, `bajo`, y respira en vetas que suben, las rachas y la forja de la
  entrada; el canto oscuro del título no se enciende) y lenguas finas de una celda (el fuego de adelante, con la letra
  como forma, nace solo en columnas sueltas del canto de abajo y en algunas grietas, pintado sin trama y solo lo
  caliente). Cada 5 s una **racha** aviva el fuego y una ola de calor cruza el título (`racha`): el bucle no se apaga.
  Las brasas son cuadros de una celda que se enfrían de banda en banda (`dibujarChispas`). El resplandor sigue blando
  (es luz, no fuego). No toca `fuego_doom.ts` (`__PINTOR__`).
- **La entrada es un golpe de forja** (segundos desde que aparece el título, `GOLPE_T` y `ENCIENDE_T`): las letras se
  calientan mientras aparecen, a los 0,7 s el martillazo (`golpeTitulo`: las letras al blanco sumando el título sobre sí
  mismo, fogonazo, un temblor de 7 puntos que se va en 0,13 s, `golpe_metal` y 130 chispas que saltan de los cantos, 60 en
  táctil: rápidas, de 0,3 a 0,8 s, con estela de hasta 6 celdas y de blanco a rojo) y a los 1,45 s el fuego se enciende del centro a los lados en 0,7 s con una bocanada (`avivar`, `fuego_lanzar`).
  El temblor va por `acc.temblor` y los fogonazos por `acc.destellos`. La escena se agranda apenas mientras tiembla.
- **Canto de brasa en los botones** (`ui/brasa_menu.ts`, `brasaRenglon`): el renglón encendido lleva un fuego de Doom chico
  que nace del canto de abajo de cada letra y lo lame por detrás, y el borde de las letras en brasa de pixel, más vivo
  abajo y donde lo toca la llama. Celdas de 2 puntos del aparato. Una grilla por renglón, solo se mueve mientras está encendido.
- **Sexta pasada de poderes (21 nov 2026)**: las llamas de RÉQUIEM quedaban cortas. Más aire sobre el título (0,42 del alto),
  llama de `altura` 0,5, el título a 6 % del alto en PC (antes 3,5) y el techo a 4,5 %; las filas de arriba de la grilla
  también enfrían (en el teléfono chocaban con la fila de arriba y salía un borde recto). `__tituloCorto` vuelve a lo de
  antes. El golpe suena a su hora con el audio ya desbloqueado (t683: golpe a 0,74 s para 0,7, encendido a 1,51) y, sin gesto,
  apenas se desbloquea (los dos dentro de 0,2 s del clic).
- **Tercera pasada (21 nov 2026)**: las llamas mueren antes del borde de arriba de la pantalla (`filaK`: cada fila del fuego
  se enfría según dónde cae, en el 6 % de arriba) y el título baja un 3,5 % en PC: nunca un corte recto, en ninguna vista.
  En las bandas oscuras no va la trama (`tramaDesde`, 2,6 en PC y 3,6 en táctil: el tablero en el hueco de la Q). El metal
  al rojo es de brasa a naranja con su verde (el rojo solo dejaba rosado el hierro gris). La grilla se mide con `RES`, no
  con la transformación del cuadro: el temblor del golpe la cambiaba y se rearmaba (0,7 s trabado en el golpe y en el
  encendido), y los fuegos nacen sin precalentar. Las hojas del título se piden con `decode()`. La bocanada del encendido
  aviva 2,8 veces, suelta brasas desde el frente que corre y tiñe la pantalla. **Sonido**: el golpe y el encendido
  quedan pendientes hasta que el audio se desbloquea (`pendiente`, `sonar`; `Sonido.mudo()`): el golpe vale hasta 2 s
  después del encendido y el encendido suena 0,4 s detrás del golpe si llegan juntos. `__sonidosPortada` anota lo que
  sonó. Prueba: `t683_portada_video.cjs <etiqueta> [pc|pc1080|movil]` (video real con el grabador de Playwright a mp4 de
  25 por segundo y cuadros sueltos, la API de audio interceptada, sin gesto y ya desbloqueado).
- **La letra gótica del menú** (Rick, 21 nov 2026: "los que no quedan seleccionados están como con una letra no acorde.
  Quiero una letra pixelada que haga honor al horror y a Diablo 2"). `ui/letra_gotica.ts`: versales talladas propias de 11
  puntos de alto (fustes de dos, perfiles de uno, remates en cuña, patas que se abren), las tildes, la ü, la ñ, cifras y
  signos (las minúsculas van a versal). `rasterGotico` (sin DOM) da la tinta por punto; `lienzoGotico(texto, tono)` la
  pinta en relieve con su canto oscuro alrededor y la sombra que cae: 'hierro' apagado y frío sin elegir, 'brasa' el oro del
  renglón encendido. Cada punto de la letra mide `puntoGotico(tam, RES)` puntos del aparato (2 a 720, 3 a 1080) y se pega
  con `pegarPixel`. El canto de brasa del renglón usa la misma grilla de la letra (`brasaRenglon(..., gotico)`). Solo en
  los renglones de la portada (`menuPrincipal`); desde el pulido de la interfaz (abajo) también el detalle de Continuar,
  Opciones y la vigilia. `__letraVieja` vuelve a la letra de antes con el canto de brasa. `HEROE=1` en t681 guarda un héroe
  para que salga Continuar, y la lámina `t681_lamina.py menu <antes> <ahora> <vistas>` arma el menú al doble con un
  renglón encendido y los demás en hierro.
- Banderas: `__tituloViejo` (el fuego liso de antes y sin golpe), `__menuViejo` (el dorado de antes). `__portadaReloj`
  fija el tiempo de la escena y `__portadaMed` suma lo que cuesta por cuadro (fondo y título, ms de JS).
- Pruebas: `t681_portada_fuego.cjs <etiqueta> [pc,pc1080,ultra,ipad,movil,vertical] [es,en]` (ocho momentos, el botón encendido y el costo;
  `BANDERAS=__tituloViejo,__menuViejo` el antes), `t682_portada_golpe.cjs <etiqueta> [vista] [idioma]` (el golpe cuadro a
  cuadro con el reloj fijo, `DESDE`, `HASTA`) y `python3 juego/herramientas/t681_lamina.py <antes> <ahora>` o `golpe
  <etiqueta> <vista_idioma>` (láminas y letras al doble en `/tmp/requiem-pruebas/portada2/laminas`).
  Costo en la nube (21 nov 2026, el título con su fuego y sus hojas, sin el fondo, ms de JS por cuadro): con celdas de
  2 o 3 puntos queda como el de antes: 720 de 15 a 16, 1080 de 28 a 28 a 32 (ruidoso), teléfono de 10 a 9. Con las celdas
  gruesas de la primera pasada era 12, 20 y 7. Las vetas del hierro van separables (senos por fila y por columna).

## La portada de pixel (28 nov 2026)

Rick, primera vuelta: "Quiero un background de menú de inicio muchísimo mejor: el actual me sigue pareciendo flojo" (el fondo era
un render liso estirado que chocaba con el título de pixel, todo del mismo naranja). Segunda: "nubes reales que se vean como gas,
sombrío, cadáveres colgando, urracas, desolación, colores de abandono, una catedral imponente pero tenebrosa, ultra lujo". Eligió
**pixel fino** (cada punto de la escena es 2 x 2 en 1080) y la grieta **apagada** (queda la brasa como el único golpe de color).

- **Tercera vuelta** (Rick: "la luz de la luna, la luna, los colores de la catedral, el meteoro que hace un aro que no tiene
  sentido"; eligió seguir con código, no con arte de IA): la **luna** es la esfera de la portada vieja (`luna.webp`, mares y
  cráteres) a 49 puntos, en una rampa de plata con el borde nítido y una corona fina, sin rayos (la capa `rayos` ya no va); el
  **cielo y el gas** pasan a grises fríos con el filo plateado cerca de la luna. La **catedral** ya no sale del color mezclado:
  `catedral_noche.ts` escribe la luz fría (luna desde la izquierda y adelante, `LX LY LZ`) en r, la cálida de la puerta en g y
  el material en b, y `pixel.py` las pasa a **rampas** (`rampa`: piedra fría de 9 tonos, techo, piedra que toca el fuego que
  entra de a poco con trama, vitrales con su plomo y su color por paño, cada ventana con su brillo). **La brasa** cae detrás de
  la nave, en el claustro (se pinta antes de la colina y la catedral): el fogonazo la recorta a contraluz, el fuego asoma por
  encima del techo unos 8 s, saltan piedras, sube la columna de humo y el incendio alumbra el techo (`luzSobreLaNave`). Sin aro.
- **La escena**: cielo cubierto con la luna en un claro del gas; **gas** en tres capas (densidad con el dominio torcido y bordes
  en coliflor, la luz que la atraviesa hacia la luna: barriga oscura, canto plateado) que derivan a distintas velocidades; el pueblo vacío y los montes en la bruma;
  **Santa Oria** enorme a la derecha, gris, la mitad de los vitrales rotos y apagados, el resto con lumbre sucia, humo de la nave;
  el **roble de la horca** a la izquierda con **tres ahorcados** pintados por el motor (los cuerpos de `actos45`: el muerto
  encapuchado, el viejo pálido en harapos y otro muerto, en la pose de morir 1 o quieto, a contraluz y con su soga y su lazo), que
  se mecen cada uno a su ritmo (10 cuadros girados en alta desde el nudo); el **pueblo abandonado** en la bruma con piezas del
  catálogo (granero, casas, capilla en ruinas, atalaya rota y el molino abandonado, que gira); **urracas** de 24 x 16 posadas en
  la rama y las cruces (sacuden la cola, picotean, y la mitad cada 26 a 40 s se agacha, despega, se va volando y vuelve a
  posarse) y una **bandada** que cruza el cielo cada 14 a 26 s; el
  camposanto con la cerca rota, pasto muerto y musgo; el caminante; ceniza. La grieta, chica y casi cerrada arriba a la derecha,
  late débil; cada 12 a 22 s (la primera a los 7,5 s) suelta **la brasa**, que cae con su estela, revienta en la nave y la deja
  ardiendo unos segundos (`trueno` bajo, `acc.destellos`).
- **Dónde**: `juego/src/ui/portada_pixel.ts` (lo que se mueve; `dibujarPortada` en portada.ts lo llama y pone el título encima) y
  el horneador `juego/hornear/portada_pixel/`: `catedral_noche.ts` (copia de `catedral_portada.ts` con luz de abandono, fuera del
  motor: no mueve `__PINTOR__`), `catedral.mts` (la pinta en flotantes a `/tmp/requiem-pixel`), `piezas.mts` (los ahorcados y el pueblo con el motor, a
  `/tmp/requiem-pixel/piezas`; carga el catálogo como t1020) y `pixel.py` (todas las capas a una
  paleta de abandono de 49 colores con trama Bayer, más `escena.json`: capas, ahorcados, perchas de las urracas, la brasa).
  Hornear: `LX=-0.7 LY=0.55 LZ=-0.55 W=560 H=600 X=300 Y=520 ALTO=470 SS=3 npx tsx juego/hornear/portada_pixel/catedral.mts && npx tsx juego/hornear/portada_pixel/piezas.mts && python3
  juego/hornear/portada_pixel/pixel.py` (1 min). Se diseña en una vista de 960 x 540 (`dv`), la escena mide 1920 x 816.
- **Escala**: `s = floor(alto / 500)` puntos del aparato por punto, sube si no alcanza (2 en 1080, 1 en 720 y en el teléfono
  acostado, que ve 1082 x 500). Se arma en un lienzo de ese tamaño y se pega sin suavizar. Paralaje por capa con el ratón.
- `__portadaVieja` vuelve a la portada de antes (y baja sus capas). `__brasaYa` y `__bandadaYa` las disparan ahora (pruebas).
  `__portadaPixel` dice la escala y el trozo.
- Costo (1920 x 1080, en la nube): el fondo 7 ms de JS por cuadro (la portada de antes 27).
- Flojo: las urracas son pixel a mano (el motor no tiene pájaros de perfil a esa escala); el pueblo va muy tapado por la bruma a
  propósito; los cuerpos del motor de cerca tienen la tela algo afelpada (a contraluz casi no se nota).

## La portada ilustrada (dic 2026, rama `b3d-portada2`)

Rick pidió una portada AAA ("quiero calidad"): con pixel por código se llegó al techo, así que se generó una ilustración (Grok
Imagine por la API de Higgsfield) y se eligió `grok_a_0` (Santa Oria en llamas a la derecha, luna llena, escalinata y puerta
encendidas, el camino empedrado, el monje de la vela, el árbol de los tres ahorcados con urracas, el pueblo con molino y atalaya
en la niebla, el camposanto). `__portadaIlustradaVieja` vuelve a la portada de antes entera (la AAA de pixel3).

- **Las fuentes** (no se suben; en `/tmp/requiem-pruebas/portada_ia`): la original (2816 x 1584), la misma extendida a 4:3 (cielo
  arriba, tierra abajo) y esa extendida a 2:1 (bosque a la izquierda, lomas a la derecha), las dos con `grok-imagine-image-2.0`
  como edición (la imagen se sube con `POST /files/generate-upload-url` y el PUT con `upload_headers`), y el recorte del camino sin
  el monje (con la imagen entera la edición salía bloqueada por los ahorcados). Cuatro pedidos en total.
- **Hornear** (`juego/hornear/portada_ilustrada/`, 20 s; necesita `opencv-python-headless`):
  `python3 maestro.py && python3 capas.py && python3 paleta.py` (`PREVIA=1` en paleta.py deja cómo se va a ver en
  `/tmp/requiem-ilustrada/depura`). `maestro.py` busca dónde quedó cada imagen de adentro en su extensión (matchTemplate con escala)
  y la pega encima con el borde fundido: lo que se ve de la ilustración es la original y afuera la extensión (la maestra mide
  2732 x 1366 con la original a 600 de alto). `capas.py` la parte en tres capas (**lejos**: cielo, luna, montes y pueblo; **catedral**:
  con su loma y su escalinata; **cerca**: la tierra, el camino y los árboles con el de la horca) por la silueta contra el cielo
  (la luz de cada punto contra la del cielo de alrededor) dentro de zonas a mano y unida a la tierra, rellena (inpaint) detrás de
  cada borde lo que el paralaje puede destapar, saca los sprites (los tres ahorcados sin su soga, las tres urracas con el remiendo
  de la rama sin ellas, el monje a tamaño de la original con su contorno a mano) y los fuegos de la catedral por partes (rosetón,
  puerta, ventanas, techo, la luz en el suelo). `paleta.py` hace la paleta: 84 colores por k-medias en Lab en tres familias (la noche,
  el fuego y la plata de la luna: con 56 colores de una sola cuenta se perdía el naranja) y escribe `escena.json`.
- **Se pasa a pixel en el juego** (`ui/portada_ilustrada.ts`, `armar`): cada capa se achica a la escala de la vista (de a mitades,
  con buen filtro) y cada punto va al color de la paleta con trama Bayer 4 x 4 (anclada a la escena) buscando en Lab con una tabla
  de 64 niveles por canal (más pasos en lo oscuro) que se llena la primera vez que se pide cada caja. El alfa también va a trama
  (entero o nada). Cuesta 100 a 400 ms una vez por tamaño (`__portadaIlustrada.armar`); al estirar la ventana espera a que se
  quede quieta un cuarto de segundo. Las capas van en webp con pérdida (q 90, alfa sin pérdida): el achicado y la paleta se comen el
  grano. **Peso**: 0,68 MB toda la carpeta `portada/ilustrada/` (lejos 275 KB, cerca 289, catedral 55, lo demás chico).
- **Escala**: `s` (puntos del aparato por punto de la escena) = el menor entre `ceil(alto / 600)` y `floor(lado corto / 300)`: 2 en
  720, 920, 1080 y 1188 (la escena mide 360, 460, 540 y 594 de alto), 1 en el iPad (796 x 556) y 2 en el teléfono (677 x 313 acostado,
  400 x 866 parado). Se pega sin suavizar.
- **El encuadre** (`dibujarIlustrada`): la catedral de la aguja a la puerta (`catedral` en escena.json) mide 52 % del alto en 16:9,
  56 % en lo ancho (50 % en el teléfono) y 50 % en 4:3, pegada a la derecha con 3,5 % de aire; en vertical al medio, a 94 % del ancho
  y bajo el título. Si la maestra no cubre la vista, se acerca. `catedralPant[4]` es el borde de la catedral en las filas del
  título (`perfil`) y, menos en el táctil, la luna: el título de siempre se corre a la izquierda sobre el árbol y deja la luna libre
  (en el teléfono queda al medio, como antes, porque ahí el menú sube).
- **Lo vivo**: paralaje con el ratón (lejos 0,15, catedral 0,45, cerca 1, unos 5 puntos de escena como mucho) y la cámara que respira;
  jirones de nube que cruzan el cielo y otros que pasan delante de la luna con su halo; los fuegos de cada parte de la catedral laten
  cada uno a su ritmo en cuatro escalones de alfa a trama (siempre colores de la paleta); lenguas de fuego de pixel en el techo roto
  con su humo que se va con el viento; la luz de la puerta en la escalinata y en la niebla; tres bandas de niebla que se corren (la
  de la loma se enciende con la puerta); brasas de la puerta y del techo, ceniza en dos planos; relámpagos lejanos cada 9 a 18 s
  entre el árbol y la catedral o a su derecha, con el rayo que muere en la cresta de los montes (`acc.destellos`, `__relampagoYa`);
  los ahorcados se mecen desde el nudo con el viento en ráfagas (filas corridas a punto entero) con su soga de un punto; las urracas
  a ratos se mueven y cada tanto una se va volando y vuelve (`__urracaYa`); y el **monje** sube por el camino y la escalinata hasta
  la puerta en unos 40 s (se achica con la distancia, la vela titila y lo alumbra), entra en la luz y vuelve a salir abajo
  (`__monjeEn` de 0 a 1 lo pone en un punto). Arriba un velo a trama para el título y a la izquierda para el menú.
- **Pruebas**: `t1430_portada_ilustrada.cjs <etiqueta> [vistas]` (pc, pc1080, rick 2000 x 920, ancho 2576 x 1188, ipad, movil,
  vertical, con un héroe guardado; `BANDERAS=__portadaIlustradaVieja` el antes) y `t1430_lamina.py antes ahora` (láminas en
  `/tmp/requiem-pruebas/portada_ia/montaje/lamina_<vista>.png`); `t1431_portada_video.cjs <etiqueta> <vista> [s] [desde]` (video
  a 25 por segundo con el reloj de la portada, el ratón que se pasea, una urraca y un relámpago a mano):
  `/tmp/requiem-pruebas/portada_ia/montaje/portada_ilustrada_{pc1080,rick}.mp4`. Para /prueba `capa_extra.py` copia `ilustrada`.
- **Costo** (`__portadaMed`, ms de JS del fondo por cuadro, en la nube, antes y ahora): t681 pc 5,18 a 1,11 y teléfono 3,16 a 0,85
  (el título no cambia, 7,3 y 5,3); t1430 con héroe: 1080 3,2 a 2,3, 2000 x 920 3,0 a 1,9, 2576 x 1188 3,8 a 3,2, iPad 2,7 a 1,7,
  vertical 2,6 a 1,6. Pegar capas ya armadas sale más barato que pintar la escena de pixel3 cada cuadro.
- Flojo: en el PC los tres ahorcados quedan detrás del menú y del héroe de Continuar (están así en la ilustración y la catedral
  manda el encuadre; el velo los apaga pero se leen); en el teléfono acostado la escena mide 313 de alto y el pixel se ve más grueso;
  a 720 también es de 2 x 2 (640 x 360 de escena); armar cuesta 100 a 400 ms la primera vez (un tirón al entrar y al cambiar de
  tamaño); el monje es la figura pintada de espaldas que se desliza con un balanceo (sin piernas que se vean, el hábito las tapa); la
  urraca en vuelo es la de pixel3 oscurecida; los fuegos de las ventanas laten pero no tienen llamas adentro; las máscaras tienen
  algo de humo pegado a la catedral; nada de esto se miró en un PC con tarjeta ni con la captura de Rick al lado, y no hay sonidos
  nuevos.

## El Libro de Odrán (21 nov 2026)

Rick: "El libro de Odrán, que se vaya llenando y pueda explorarlo como libro mientras se va desarrollando la historia, buenas
animaciones de libro, gore, sangre, misterio". Reemplaza la pestaña de notas del Códice (que era una lista plana por fuente):
la historia ordenada por **hilos**, no por dónde se leyó.

- **Dónde vive**: `mundo/libro_hilos.ts` (los 12 hilos y sus piezas: cada pieza apunta a un texto que el jugador ya lee, con su
  fuente y lo que la desbloquea), `mundo/libro_cierres.ts` (**todo lo escrito nuevo, para que Rick lo revise**: nombre y línea de
  apertura de cada hilo, los 12 cierres de Odrán, los hilos rojos, las notas al margen de Vesperio, las pistas de lo que falta),
  `juego/libro.ts` (qué tiene el héroe, huecos, cierres, novedades), `juego/libro_oido.ts` (lo que se anota al oírse),
  `ui/libro.ts` (el libro: armado de hojas, animaciones, entrada) y `ui/libro_pixel.ts` (papel, mano de Odrán, capitulares,
  dibujos, sangre, huecos, cuero, guardas). Sonidos `libro_abrir`, `libro_cerrar`, `libro_pagina`, `libro_pluma`, `libro_latido`,
  `libro_arde` en `audio/sonido.ts` (síntesis).
- **Hilos**: el pozo, la Marca, Vesperio, Tomás, los cinco sellos, Ama y su hija, la sangre tibia, las siete voces (Auren),
  Ysmeral, los siete que subieron, Aun-Saar y la pregunta (el fantasma de Vesperio). Lo que dice alguien (relatos y saludos)
  se anota al oírlo y además se da por sabido cuando ya pasó el acto en que se decía y se cumplió lo que pedía la línea
  (`derivaNpc`: misión hecha, elección, heraldo, final): Odrán lo oyó en el campamento. Quedan como `extra` (se escriben si se
  oyen, no cuentan ni dejan hueco) solo tres que dependen del camino o caen en el acto 7, que no se termina nunca: lo que dice
  Oyá si le diste la bitácora y dos relatos de Auren arriba. Una pieza con varias fuentes vale con
  cualquiera (las variantes según lo elegido). Un hilo sin ninguna pieza sale como "un hilo que todavía no tiene nombre".
- **Qué se tiene**: casi todo se deriva del guardado (misiones, `diarios`, `paginas`, `restos`, `fantasmas`, `heraldo`,
  `actosHechos`, `elecciones`, `finalElegido`, `jefesVistos`, `viajes`): una partida vieja abre el libro con lo que ya encontró.
  Lo que no se puede derivar (lo que cuenta alguien, un rincón apartado, frases que no tienen misión) se anota desde ahora:
  `msg` y los diálogos (`saludoDe`, `relatoDe`) pasan por `oirLibro`, que reconoce el texto por identidad del arreglo. Campo
  nuevo y opcional `libro` en el héroe: `o` oídos, `v` piezas ya escritas (quedan aunque la historia vuelva a empezar), `el`
  la opción de cada elección escrita, `c` cierres, `m` notas al margen, `q` hojas quemadas. Nada más del guardado cambia.
- **Nada del futuro**: lo de un acto que no se alcanzó (`actoAlcanzado`) no sale ni como hueco; al final del hilo, hojas en
  blanco ("lo demás todavía no pasó"). Las pistas nombran la tierra del acto, el lugar solo si ya se pisó y a quien preguntar
  por su oficio (`EPITETO`), nunca por su nombre. t1200 lo revisa con nombres prohibidos por altura.
- **El libro**: doble hoja (una en vertical) en pixel a puntos enteros del aparato (`calcGeo`: D = 2 a 720, 3 a 1080; en
  táctil al menos 2 y la letra nunca bajo 9,5 puntos CSS). La tapa de cuero con gofrado, título dorado gastado, sello de los
  cinco pedazos, cantoneras de hierro, broche y sangre; las guardas jaspeadas con el ex libris de Odrán; la cinta roja que lleva
  al índice. Al abrir: aparece cerrado, se corre y la tapa gira. Pasar hoja: la hoja se curva columna a columna (lo de afuera gira
  primero, `hojaQueGira`), con su sombra, por rueda, flechas, clic en una mitad, arrastrar o deslizar (se suelta a medias y
  vuelve). Al pasar, cada columna de la hoja se ilumina según hacia dónde mira (luz de arriba a la izquierda), el lomo de la hoja va en
  sombra, la cresta de la curva prende un filo de luz, el canto libre muestra el grosor del papel y la hoja echa su sombra a
  bandas sobre la de abajo y un hueco de sombra junto al lomo. El índice salta pasando hojas de corrido, y al cerrar desde
  cualquier hoja las hojas vuelven de corrido hasta la primera y la tapa gira y cae (recién después se apaga). Lo nuevo, la primera vez que se ve, primero es un borrón que se disuelve
  (el hueco que se llena) y después se escribe solo con la pluma, tinta negra mojada que se seca a sepia (o al rojo de la
  rúbrica). Cada hilo abre con su capitular iluminada (campo de su color, filete de oro, la letra gótica al doble y un
  zarcillo), y lleva su portadilla. Huecos: mancha de tinta, hoja arrancada o sangre seca, con la pista a lápiz. Gotas, huellas
  de dedos con sangre y cera de vela en algunas hojas. El hilo al que le falta una sola pieza clave **late** (corazón de sangre
  lub-dub y venas desde el canto, con sonido). La carta de Vesperio que dice "quema esta carta" se quema sola la primera vez
  (brasa que corre, humo, la esquina se va). En los actos 6 y 7, con Vesperio muerto, aparecen notas de **otra mano** (la suya,
  violeta, inclinada al revés). El cierre de Odrán ("Lo que ahora entiendo") se escribe cuando el hilo junta sus claves, con su
  firma y sello de cera.
- **En el juego**: J lo abre y lo cierra (Esc también), K el Códice (jefes, decisiones, cine; la pestaña Libro del Códice abre el
  libro y en el índice hay un renglón que lleva al Códice). El mundo espera mientras está abierto. Cuando entra una pieza nueva
  jugando: "Odrán anota algo en su libro." y en PC una pluma junto al mapa (late, se toca y abre); en táctil un botón siempre,
  junto al del registro (44 pt). Cerrado solo cuesta `cuentaLibro` cada 1,2 s (sin armar textos: 0,8 ms en la nube con un
  héroe del acto 7). Abierto, las hojas quietas se pintan una vez y se guardan (24 a lo sumo); solo se repinta cada cuadro la que
  se escribe, late o arde, y el libro entero es un lienzo de unos 400 x 300 puntos que se pega a D.
- Banderas: `__sinMargen` (sin notas de otra mano), `__libroReloj` y `__libroT` (fijan los relojes, para las pruebas). Ganchos:
  `__libro`, `__libroAbrir`, `__libroCerrar`, `__libroIr`, `__libroPasar`, `__libroHojas`, `__libroHilos`, `__libroGeo`,
  `__libroRotas` (fuentes que no apuntan a nada), `__libroDatos`.
- Prueba: `CHROMIUM=... URL=http://127.0.0.1:5193/ node juego/herramientas/t1200_libro.cjs [pc|pc1080|movil|ipad] [acto1,acto3,acto7,vieja]`
  (capturas en `/tmp/requiem-pruebas/libro/<vista>`: apertura, índice, hueco que se llena, escribiéndose, hilo a medias, hoja a
  25, 50 y 78 % de la curva, cierre, nota de otra mano, carta que arde, hoja que late, aviso del HUD).
- El índice: cada hilo con su nombre corto, la cuenta a la derecha y el sello del hilo cerrado (o el corazón del que late) en el
  margen, nunca encima de un número; el hilo sin nombre va con la tinta corrida y un «?»; la nota al pie lleva al Códice. La
  sangre y las manchas no tapan texto que haga falta leer. `__libroFuera()` lista lo que se sale de la hoja (t1200 pide 0) y
  t1200 mide en táctil la X, el botón del índice y las filas (44 pt o más).
- Pasaron (21 nov 2026, segunda vuelta, con origin/main mezclado): t1200 en pc, pc1080, movil e ipad, tsc, t500, t1001, t960,
  t961, t950 pc y movil (17 toques, ninguno chico) y t440.
- Flojo: los textos nuevos (cierres, notas, pistas, nombres) esperan la lectura de Rick. En el teléfono la hoja es angosta (unas
  22 letras por renglón): entra todo, pero se lee apretado, y el índice pasa a una segunda hoja con muchos hilos (cada fila
  mide 44 pt). En una sola hoja (vertical) la tapa no gira al cerrar: el libro se apaga. Nada se oyó con oídos humanos.

## Subir el nivel: animación del héroe, el paso a la vigilia, los viajes y el legendario (28 nov 2026)

Rick: "se ven como tontos, movimientos chimbos" (la selección de clase y la vigilia) y "dale a todo".

- **La selección y la vigilia se mueven de verdad** (`seleccion.ts` del motor, `SEL_CUADROS` 82, `SEL_ENTRADA` 28, 12 por segundo en
  `figura.ts`): la entrada es el gesto de presentar de cada clase (`presentar`, ahora exportado) mezclado sobre el reposo, que entra y
  sale en 0,16 de la entrada (`mezclarPose`); antes era un gesto chico y el reposo casi quieto. El reposo amplía lo que se mueve
  (`ampliar`, `AMP_REPOSO` 2,8 por campo de `VIVO`: bajar, torso, ladeos, giros, respirar, hombros, cabeza, avanza) y cada clase puede
  llevar su `amp`. La arcanista tiene un reposo propio (pasa el peso, atiza la mano, mira). `__selGestoViejo` la entrada de antes,
  `__selAmp` la amplitud. La vigilia (`motor/vigilia.ts`, `ui/vigilia.ts`) y la presentación (`ui/seleccion.ts`) cuentan los cuadros
  nuevos: el gesto, dos vueltas del reposo y otra vez. Los retratos (grupo `r`) se hornean con la acción `seleccion` (`acc` del
  trabajo en `hornear.mts` y `obrero.mts`). Cambia `__PINTOR__`: los héroes con equipo se repintan solos una vez.
- **El paso a la vigilia** (`ui/paso_menu.ts`, `__pasoViejo` el corte seco): al elegir Héroes o Nueva partida se toma una foto del
  cuadro y la cámara entra por la puerta encendida de la catedral (`puertaPant` en `portada_pixel.ts`, a puntos enteros, sin suavizar),
  con brasas que pasan de largo y el calor que la traga; del negro sale la pantalla nueva con un resto de calor (1,15 s). No atiende
  clics los primeros 0,7 s y esconde el campo del nombre. Fotos: `scratchpad/paso.cjs` (`__pasoReloj` fija el reloj).
- **Los viajes por acto** (`ui/carga.ts`, `__cargaVieja` la de antes): la carta de cada acto pasada a pixel (400 x 225, 24 colores,
  trama Bayer 4 x 4; `python3 juego/hornear/cargas.py`, en `assets/portada/carga/`) a puntos enteros y corriéndose despacio, con lo de
  esa tierra encima (ceniza y brasas, arena, luciérnagas, nieve, brasas de la Herida, lluvia, motas de oro), el nombre del lugar en la
  letra gótica, el acto, un dicho de esa tierra (`DICHOS`, tres por acto: **esperan que Rick los lea**) y la barra forjada. Se ve al
  menos 0,5 s (`irAZona`) y se pide la del acto y la del siguiente al entrar a una zona.
- **El legendario se siente** (`soltar` en `juego/mundo.ts`, `dibujarBotinSuelo` en `escena.ts`, `__botinSuave` lo baja): único,
  legendario y conjunto suenan `objeto_unico` con la columna de luz; el legendario además sacude la cámara, congela 0,08 s y suena un
  trueno lejos, y en el piso lleva un resplandor rojo naranja que late y brasas que suben.

## Lo flojo del táctil y la voz (30 nov 2026, rama `flojo-tactil`)

Rick: "Corrige lo flojo, no quiero nada flojo." Lo que dejaban flojo «Objetos de Diablo 2», «Reglas de Diablo 2», «Héroe propio» y
«Voz del héroe» en la interfaz, el teléfono y la voz. Nada nuevo se guarda (la partida no cambia). Cada cosa con su bandera.

- **Toques de 44 pt de verdad** (`dedoLocal` en `ui/comun.ts`, `__dedoViejo`): los paneles se achican en las pantallas bajas y `DEDO`
  medía 44 antes de achicarse (34 a 35 pt en el teléfono). Ahora los botones góticos crecen a 44 pt en la pantalla de verdad. La ficha
  táctil del objeto (botones de 34 a 44 pt, `__fichaChica`), las opciones del diálogo (20 pt: se juntan y van al final, de a dos por
  fila si son más de tres y el texto entra en media, pegadas abajo, el texto del NPC se corta donde empiezan; `__dialogoViejo`), el Sí y
  el No de las confirmaciones (22 pt, la losa crece), las tres casillas del Ceniciento (23 a 27 pt: el arma a la izquierda y el casco
  sobre el pecho, el panel un poco más ancho y alto; `__mercChico`) y la llave «Una sola vida» al crear. `__medirBotones` hace que
  `boton` anote dónde quedó cada uno en puntos CSS con la transformación del panel (`__botonesVistos`), y `__rectsMerc`.
- **Identificar en el táctil**: el objeto sin identificar trae «Identificar» en su ficha si hay tomo con cargas o pergamino
  (`identificarYa`, `__fichaIdVieja`); el tomo y el sabio siguen igual (probados con toques). Con el relicario abierto, la ficha de lo
  de la bolsa dice «Al relicario».
- **Frascos en el táctil** (`blancoFrasco`, `tiro` en `juego/objetos_d2_mundo.ts`; `__tiroTactilViejo`): el del cinturón apunta solo al
  enemigo más cercano a tiro (9,5 casillas, prefiriendo el que tiene delante y el último que eligió el golpe) y sin nadie 4 casillas
  adelante (antes caía donde fue el último toque). La mira de la bolsa se planta sobre ese enemigo, con «Tirar» y «Guardar» a la
  izquierda a media altura y «Toca el suelo o un enemigo para tirarlo»: un toque en el suelo lo tira ahí.
- **Cambio de arma en el HUD táctil clásico**: a la derecha de la misión (`__armasClasicoViejo`).
- **El rosetón se toca en el táctil** (los dos HUD, `rosetonToque` en `ui/hud_tactil.ts`, `__tituloTactilViejo`): abre la misma pista de
  PC (el nombre con su título, el nivel y la experiencia) 5 s, otro toque la cierra; con título, una brasa chica late junto al
  rosetón. `lineasNivel` en juego_ui.ts arma las líneas para los dos. En PC la pista se miró en pantalla
  (`t2104_roseton_pc.cjs`): «Forjando tu equipo» ya no se pinta encima y el porcentaje no baja de 0.
- **El aguante del táctil con la palanca suelta**: mientras no está lleno, su aro tenue queda donde estuvo el pulgar (o en la zona
  del pulgar) y se ve también al caminar tocando el suelo (`__aguanteTactilViejo`).
- **El nombre de la clase sigue al cuerpo** (`nombreClase` y `nombreClaseDe` en `datos/clases.ts`, `__nombreClaseViejo`): Cazador, Templaria,
  Monja (Hunter en inglés; Templar y Monk igual); las de nombre común (Arcanista, Alquimista, Druida, Nigromante, Berserker) no cambian.
  En la pantalla de crear, la lista de clases, Continuar, la vigilia, la ficha, la hoja de vida, la afinidad del arma y el nombre por
  omisión. El id no cambia.
- **La voz oye los avisos por su etiqueta** (`audio/aviso_voz.ts`: `avisoVoz(m, [es, en])` marca el mismo arreglo que se le pasa a
  `msg`; `__vozPorTexto` vuelve al texto en español). Los nueve sitios que dicen sin maná, sin furia, sin frascos, sin lugar, cinturón
  lleno y no cumplo los requisitos lo llevan. Si alguien cambia la frase, sigue hablando; un texto sin etiqueta no la hace hablar.
- **El volumen de la voz, medido** (`t2101_voz_mezcla.cjs [clase] [idioma]`, `ANTES=1`): pelea de verdad en el Páramo con doce enemigos
  que se reponen y el héroe pegando, la cadena del juego, un analizador en el bus de la voz y otro en el maestro cada ~46 ms (el resto
  es todo menos la voz). Antes la voz quedaba **0 dB sobre la pelea** (mediana: berserker −0,7, templario 0, arcanista en inglés 0,1;
  la pelea sin voz a unos −22 dB RMS). Ahora la voz sube 2,4 dB (`GANANCIA` 1,45 en `voz.ts`, antes 1,1) y **mientras habla, si la
  mezcla suena a más de −28 dB, el resto baja** de 1,5 a 3,5 dB según lo fuerte (`agacharPorVoz` en `sonido.ts`, 80 ms de entrada y
  0,35 s de salida; `__vozSinAgachar`). Mediana de voz sobre el resto: berserker 5,8, arcanista en inglés 5,2, templario 3,3 dB (meta 3
  a 6). `__vozMezclaVieja` vuelve a todo lo de antes.
- **Íconos 3D precalentados** (`precalentarIconos` y `pasoPrecalentar` en `ui/comun.ts`, `precalentarHeroe` en juego_ui.ts;
  `__iconosFrios`): cada 2 s lo que el héroe lleva (bolsa, equipo, cinturón, el otro juego de armas) al tamaño de la rejilla y de la
  mano y, en el pueblo, lo nuevo de la curandera de su nivel, a la cola; se pinta uno cada 90 ms solo en el pueblo o con un panel
  abierto (uno puede tardar 140 ms). `t2103_iconos_pre.cjs` (pc, 12 s en el pueblo): bolsa 0 de 5 a 5 de 5 listos, lo nuevo de la
  tienda 0 de 18 a 18 de 18, 26 ms por ícono de media.
- **Pruebas nuevas**: `t2100_tactil.cjs [movil|ipad] [partes]` (todo con toques de verdad por CDP: nombre, identificar con la ficha, el
  tomo y el sabio, relicario, frascos con la mira y el cinturón, cofre con llave, Hald, la palanca con el aguante, armas forjado y
  clásico, cadáver, reinicio con el Sí, hoja, rosetón; mide cada objetivo y falla con menos de 44 pt), `t2102_vigilia_tactil.cjs`
  (carta apagada, nombres, toques de la vigilia), `t2103_iconos_pre.cjs`, `t2104_roseton_pc.cjs` y `t2101_voz_mezcla.cjs`. t1800
  ahora manda los avisos etiquetados y prueba cada aviso en inglés con el texto cambiado, el mensaje sin etiqueta y sin maná en inglés
  por `usarHabilidad`. Capturas en `/tmp/requiem-pruebas/tactil/{movil,ipad,pc}`.
- Pasaron: tsc, t2100 movil e ipad (todo, 0 toques chicos), t2102 movil e ipad, t2103, t2104, t2101 (berserker, templario y
  arcanista en inglés, antes y ahora), t500, t1001, t440, t450, t961, t1102 (pc y movil: 29 y 7 toques, todos de 44 o más), t1500 pc
  y movil, t1501 pc, t1502 pc, t1600 (todo; el tramo de una sola vida esperaba 3,2 s para el clic y la muerte lenta del héroe vivo pide
  3,4: la prueba espera 4,6), t1700 pc y movil, t1702 pc y movil, t1800 pc, movil y pc berserker.
- **Flojo**: las casillas de la bolsa, el baúl y el equipo miden 22,6 pt en el teléfono (34,8 en el iPad): la rejilla de 10 x 4 con el
  panel entero no entra en 390 pt de alto; el arrastre con el objeto alzado sobre el dedo lo hace usable pero no llega a 44 (las de
  Thor, 31 a 37). La voz se midió con instrumentos, no con oídos: el templario queda en el borde de abajo (3,3 dB) y fuera de pelea la
  voz suena 2,4 dB más que antes. Precalentar un ícono puede tardar 140 ms (un tirón, solo en el pueblo o con un panel abierto). La
  brasa del título en el rosetón táctil es chica (el título se lee al tocarlo). Todo se probó con Chromium y toques por CDP, no en un
  teléfono de verdad.

## El arte pintado de las clases (12 dic 2026, rama `movimiento`)

Pedido: que la pantalla de crear héroe y la vigilia lleven arte de clase pintado, como las cartas de clase de los ARPG buenos, sin
quitar el héroe de pixel junto a la fogata.

- **Qué hace** (`ui/arte_clase.ts`, `laminaClase`; ganchos de una línea en `ui/seleccion.ts` y en `dibujarSeleccion` de
  `ui/menus.ts`): una lámina de óleo pasada a pixel por clase. En PC (720 y 1080) va entera en el hueco entre la lista de clases y la
  fogata (192 x 288 lógicos); con la pestaña Aspecto se corta un poco abajo para no pisar la llama del héroe vivo. En el teléfono
  acostado va recortada al busto entre el héroe y la ficha (unos 115 x 104). En la vigilia de PC va arriba a la izquierda, lejos del
  fuego y del héroe; en el teléfono no (no hay hueco). No sale si el héroe eligió el otro cuerpo (`aspecto.genero`: la pintura es la
  de la clase). Al cambiar de clase la nueva sube de abajo hacia arriba sobre la anterior con un canto mordido de brasa a pixel de la
  lámina y chispas (0,75 s), y una brasa corre por la escuadra de abajo; la primera vez sube de la penumbra. Respira apenas con la luz
  de la fogata. Cuatro escuadras de latón en las esquinas y un rombo arriba, no un marco entero: los bordes de la lámina se deshacen
  en alfa tramado. Se pega a puntos enteros del aparato: de los dos tamaños (192 x 288 y `_m` 144 x 216) va el que a un número entero
  de puntos por pixel queda más grande sin pasarse (720: el grande x1; 1080: el `_m` x2; teléfono: el `_m` x1). **`__claseSinArte`**
  vuelve a lo de antes. `__claseArte` dice qué se dibujó (tamaño, escala, rectángulo, avance del barrido) por pantalla.
- **Las imágenes** (`juego/hornear/arte_clases_hf.py`, grok-imagine 2:3 de Higgsfield como los retratos de jefes; cada clase descrita
  desde su diseño del modo B y su papel, la arcanista desde la hoja aprobada; todas con la Marca sutil en el pecho; mujeres arcanista,
  cazadora y alquimista): 9 pedidas, una por clase y otra del monje (el primero salió de piel clara y el monje del juego es moreno).
  Los originales quedan en `/tmp/requiem-pruebas/clases_hf`. `juego/hornear/arte_clases.py` las pasa a pixel: recorte 2:3, dos
  tamaños, bordes en alfa de un bit tramado (Bayer), 36 colores por lámina (29 de la imagen y 7 del acento, lo más saturado: el
  cristal, el fuego verde, la Marca, que en una sola mediana se perdían), trama solo donde el tono cambia despacio, webp sin pérdida
  (8 a 24 KB cada una, 244 KB las 16). Salen en `juego/public/assets/portada/clases/` y en `juego/public_prueba/mov/extra/portada/clases/`
  (`raizDe` de `portada.ts` manda `clases/` a la prueba, como `jefes/`).
- **Prueba**: `CHROMIUM=... URL=http://127.0.0.1:5199/?modo=b node juego/herramientas/t2400_clases_arte.cjs <etiqueta> [pc,pc1080,movil]
  [crear,vigilia]` (cada clase con clic o toque de verdad, el barrido a media subida, la pestaña Aspecto y la vigilia con tres héroes
  cambiando de uno a otro; `BANDERAS=__claseSinArte` el antes). Capturas y láminas en `/tmp/requiem-pruebas/clases_arte/`
  (`lamina_crear_<vista>.png`, `antes_ahora_<vista>.png`, `lamina_barrido.png`). Pasaron t1700 pc y movil (ningún mando chico), t1102
  pc y movil (toques de 44 pt o más), t500 y tsc. Los nombres de clase del teléfono miden 43,7 pt de alto: ya era así antes.
- **Flojo**: las pinturas no siguen el aspecto elegido (piel, pelo) ni el modo de siempre del juego (son del diseño B); con el otro
  cuerpo la lámina se esconde. En el teléfono el busto es chico (el hueco entre el héroe y la ficha no da más). La vigilia del
  teléfono no la lleva. Nadie la vio en un aparato de verdad, solo en Chromium de la nube.

## El teléfono en pelea (revisión de Fable, tanda 1) (19 dic 2026, rama `b3d-movil1`)

Una revisión independiente jugó en el teléfono acostado (844 x 390, táctil) y dejó su informe en
`/tmp/requiem-pruebas/revision_fable/INFORME.md`. Rick pidió todas las mejoras; esta es la tanda del teléfono en pelea, más su pedido
directo de que los nombres de los portales se lean enteros. Nada de la partida cambia (no hay campos nuevos). Cada cosa con su bandera;
**`__movilPeleaViejo`** vuelve a todo lo del teléfono de una vez.

- **Dónde**: `ui/movil_pelea.ts` (qué es el teléfono, cuándo hay pelea y cuándo modo jefe, el encuadre), ganchos chicos en
  `ui/hud_tactil.ts` (la fila recogida, el minimapa, el dintel, el consejo), `ui/juego_ui.ts` (el dintel ancho, la frase, los mensajes),
  `render/jefes_mundo.ts` (`capaAvisos`), `render/heroe_legible.ts` (`contorno`), `render/escena.ts` (`dibujarLetrerosSalida`, la cámara
  del jefe), `nucleo/lienzo.ts` (`vistaJefe` con `grande`) y `main.ts` (encuadre, letreros, consejo, hablar). "Teléfono" es táctil de
  verdad (puntero grueso) con el lado corto de menos de 500 puntos (`esTelefono`): el PC y el iPad no cambian salvo en lo que va en todo
  (el contorno del héroe, los avisos de los jefes y los letreros, que también se salían en el PC).
- **Encuadre** (`altoHudTactil`, `__encuadreViejo`; `__altoHudMovil = n` para probar otro): en el teléfono el HUD cuenta como -8 de alto
  (antes 96): los pies del héroe quedan al 51 % del alto (antes 40,5 %, medido con `__aPant`) y la cabeza al 25,6 % (antes 15 %).
- **La fila de arriba en pelea** (`pasoPelea`, `kPelea`, `filaRecogida`; `__filaRecogidaVieja` solo esto): hay pelea si el héroe pegó o
  recibió en los últimos 3 s o si un enemigo que lo persigue está a menos de 11 casillas (entra en 0,25 s, se va 2,5 s después). En pelea la
  fila (registro, armas, el libro, personaje, bolsa, habilidades, mapa, menú) se recoge en un solo botón de 44 pt con tres puntos de latón
  (y la marca de puntos sin repartir): tocarlo la abre entera 6 s, y tocar cualquiera de sus botones la vuelve a recoger. La misión de
  arriba a la izquierda se esconde en pelea (vuelve con la fila); los mensajes suben a la esquina. Se probó con el botón «…» en el sitio de
  la fila: un botón solo, en la esquina, se lee como «hay más» y no le roba ancho a la pelea; achicar los ocho no daba 44 pt.
- **Minimapa** (`minimapa`): en el teléfono va pegado a la esquina de arriba a la derecha (antes flotaba al 70 % del ancho, junto al
  héroe): debajo de la fila fuera de pelea, arriba del todo en pelea (con el botón «…» a su izquierda) y escondido con un jefe despierto.
  Tocarlo abre el mapa grande (antes lo escondía). En el iPad, como siempre.
- **Modo jefe** (`kJefe`, `jefeDespierto`): con un jefe despierto a menos de 22 casillas, la fila recogida, la misión y el minimapa
  fuera; el dintel va ancho (hasta 460 puntos del dintel) y centrado arriba con el nombre entero (`rectJefeTactil`; antes «jaldur, el Rey
  de Escarcha»); la frase del jefe sale una sola vez, en su placa (`hablarJefe` marca el mensaje con `jefe` y `mensajesTactil` no lo pone
  en el registro de arriba en el teléfono; el registro entero la guarda igual); ningún consejo encima (el cartel se cierra). El consejo
  «Está oscuro aquí abajo…» ahora sale solo a quien empieza (nivel 12 o menos), en una mazmorra oscura (0,5 o más) y sin jefe
  (`__consejoOscuroViejo`): le había salido a un nivel 64 en la sala del trono iluminada.
- **La vista del jefe** (`vistaJefe(on, grande)` en lienzo.ts, `__camJefeGrandeVieja`): un jefe más alto que 205 puntos del mundo (el alto
  que usa la cámara, `__altoCam`: Hjaldur, la Madre, Ozmaren, Aun-Saar) abre la vista del teléfono hasta «Lejos» (×1) en vez de ×1,3.
  En la cámara del jefe el héroe ya no baja de 150 puntos de la interfaz sobre el borde (antes 112 del mundo: con ×1 quedaba detrás del
  cinturón). Medido con `t3801_movil_jefes.cjs` (abajo) con el héroe a 4,5 casillas al sur del jefe: lo alto del cuerpo del jefe en
  puntos de la pantalla del teléfono (390 de alto; el dintel ocupa unos 45 arriba y antes la fila de botones otro tanto), antes y ahora:
  la Abadesa 59 a 55, Khamer-Ul 46 a 42, la Madre 64 a 75 → 109 a 118, Hjaldur 12 a 17 → 69 a 73, Ozmaren 39 a 44 → 90 a 94, la Campana
  72 a 88 → 116 a 127, Aun-Saar **-131 a -41** (con el héroe cuerpo a cuerpo, a casilla y media, la cuenta da unos -5).
- **Avisos de los 7 jefes con contraste propio** (`capaAvisos` en jefes_mundo.ts, `__avisosContrasteViejo`; `__capaAvisos()` da su
  costo): los avisos del piso (lo que el kit de cada jefe pone entre `suelo + 0,04` y `suelo + 0,2`: sellos, conos, líneas, anillos,
  hachas, olas) se pintan en una capa aparte con los mismos dibujos de siempre (no cambia ni un tiempo ni un daño) y se pegan con dos cantos
  por fuera de lo que dibujan: uno oscuro y, por fuera de ese, un filo de un color que no hay en la sala (`FILO_AVISO`: cian en la Abadesa,
  Khamer-Ul y Ozmaren, magenta en la Madre, rojo vivo en Hjaldur, ámbar en la Campana y carmesí en Aun-Saar). Lo de adentro no se toca: el
  piso se sigue viendo. Los cantos se arman en la grilla de los puntos del mundo (a pixel) con un umbral de alfa (0,45: el tramado tenue de
  un relleno, como la ola de la Campana, no se rodea punto por punto; sin el umbral la ola salía como una reja de cuadritos ámbar) y en el
  teléfono son más gruesos (2 y 2 puntos del mundo; en el PC y el iPad 1 y 1, nunca menos de 2 puntos del lienzo). Solo en el rectángulo de
  15 casillas alrededor del jefe (la ola de la Campana llega a 13). Costo (`__capaAvisos()`, nube sin tarjeta, mientras hay un aviso):
  4,4 a 5,1 ms por cuadro en el teléfono y 8,7 a 9,3 en el PC 720 (la primera versión, en la grilla de un punto, eran 17,7 en el
  teléfono). Sin aviso no cuesta nada.
- **Contorno de luz del héroe** (`contorno` en heroe_legible.ts, `__contornoHeroeViejo`; `__contornoAlfa = n` para probar): un filo claro
  y frío de un punto del mundo por fuera de la silueta del cuadro que se ve (no tapa ni un punto del sprite), más claro arriba, a 0,4 (0,65
  rodeado). Va en todas las clases, en el A y en el B, en el PC y en el táctil. Mientras dura el filo rojo del golpe se aparta
  (`fijarGolpeVivo`, lo alimenta render/heroe_vivo.ts). Se arma una vez por cuadro del sprite (96 guardados).
- **Los letreros de las salidas** (pedido de Rick; `dibujarLetrerosSalida` en escena.ts, `__letrerosViejos`): se dibujaban dentro del pase
  del mundo, con la letra agrandada por el acercamiento y esquivando los botones con otra cuenta de puntos: en el teléfono y en el PC se
  iban por arriba de la pantalla (`y` de -10 a -12, medido) o quedaban bajo los botones. Ahora van en puntos de la interfaz (16 en el
  teléfono, 15 en el iPad, 13 a 17 en el PC), enteros dentro de lo que se ve (pegados al borde, y en dos renglones si no entran) y fuera
  de los rectángulos del HUD (arriba del que choca y, si no hay sitio, abajo). Lo mismo para el nombre de lo que se señala (la piedra de
  viaje, el portal, la gente, `textoDentro` en main.ts).
- **El héroe que habla** (`puntoHablar`, `listoHablar` en main.ts, `__hablarEncimaViejo`): ya se paraba a 2 casillas, pero de frente: en
  la pantalla quedaba encima del cuerpo del otro. Ahora camina a su lado (1,5 casillas a la izquierda o a la derecha en la pantalla, del
  lado de donde viene; si no hay piso, del otro) y al llegar se para del todo.
- **El «!» enorme del Páramo** (error 12): es el aviso de la maniobra de un enemigo (`fx_aviso`, la embestida o el pisotón), que crecía
  con el radio del cuerpo (0,8 + 0,25 por radio): con los cuerpos del B llegaba a unos 50 puntos en el teléfono. Ahora no pasa de 0,95
  (`__avisoGrandeViejo`). La «pila de cuerpos gigante y borrosa» de la misma foto no la pude repetir en cinco recorridas del Páramo
  (llegada por el Refugio, pelea de 3 minutos): miré los empalados, la sombra que cruza (`hor_sombra`), los árboles con bruma y las piezas
  del ancla; ninguna sale grande. Queda abierto.
- **Cosas de las pruebas**: `barraJefeForja` se rearma si el reloj vuelve atrás (el de `p.clock.install()` lo hacía y el dintel salía
  volando de la pantalla). Fotos: `scratchpad/m1/fotos.cjs <etiqueta> <vista> <escenas>` (pelea, salida con posición, hablar, piedra) y
  `jefes7.cjs <etiqueta> <vista> [jefes]` (cada jefe con dos ataques forzados, cuadro a cuadro con el reloj controlado durante todo el
  aviso; mide lo alto del jefe en la pantalla) y `lamina.py` (antes a la izquierda), que quedaron en el repo como
  `juego/herramientas/t3800_movil_fotos.cjs`, `t3801_movil_jefes.cjs` y `t3802_lamina.py`. El antes es el mismo código con
  `BANDERAS=__movilPeleaViejo,__avisosContrasteViejo,__contornoHeroeViejo,__letrerosViejos,__camJefeGrandeVieja,__hablarEncimaViejo,__consejoOscuroViejo`.
  `t2100_tactil.cjs` abre la fila recogida con su botón antes de buscar un botón que no está (`armasBtn` en pelea).
- **Láminas** (antes a la izquierda, ahora a la derecha), en `/tmp/requiem-pruebas/movil1/`: `lamina_{movil,ipad,pc}_pelea.png` (pelea
  común en el Páramo, la Selva, los Picos y las Escaleras), `lamina_{movil,ipad,pc}_salidas.png` (tres salidas del Páramo, una con la salida
  a la derecha y otra a la izquierda del héroe), `lamina_jefes_movil_{1,2,3}.png` (los 7 jefes, dos o tres ataques cada uno, a la mitad del
  aviso), `lamina_jefes_pc.png`, `lamina_jefes_pc_2.png`, `lamina_jefes_ipad.png`, `lamina_movil_hablar.png` y
  `lamina_{pc,ipad}_hablar_piedra.png`. Los cuadros sueltos de cada aviso (principio, mitad y final) en `jefes/{antes,ahora}/<vista>/`.
  Las láminas de los jefes se armaron antes de pasar la grilla de los cantos a 2 puntos del mundo en el teléfono (por el costo); la versión
  final de Hjaldur, la Campana y Aun-Saar en el teléfono está en `jefes/prueba5/movil/` (se ve igual, el canto un poco más cuadrado).
- **Pruebas** (servidor propio en 5254, `?modo=b`): tsc; t950 en pc, ipad y movil (clics bien; en el teléfono 19 toques, ninguno chico ni
  cruzado; el héroe a 198 de 390, el 51 %); t955 estados en pc y movil (0 errores; `pulso muerto null` en el teléfono también con
  `__movilPeleaViejo`: `__hudPulso` es del panel de PC); t2100 movil (25 bien, toques chicos ninguno); t1102 movil (33 toques de Opciones y
  7 de la vigilia de 44 pt o más); t500, t440 y t450; t3520, t3530, t3540, t3550, t3560 y t3570 en movil y en pc (pasan todas) y t3601.
  En las fotos: los letreros de las tres salidas quedaban con `y` de -10 (teléfono) y -12 (PC), fuera de la pantalla; ahora 0 fuera. El
  héroe al hablar queda a 1,56 a 1,6 casillas y a su lado (antes 1,94 a 1,99 de frente).
- **Flojo, dicho**:
  - Nada se jugó en un iPhone de verdad: todo es Chromium con toques por CDP y la nube sin tarjeta. El costo de `capaAvisos` en un aparato
    con tarjeta no se midió (lee la capa con `getImageData`: en la tarjeta eso obliga a bajarla, puede costar más o menos que aquí).
  - ~~Aun-Saar sigue sin entrar entero si el héroe pelea de lejos~~ Cerrado en la tanda 4: la vista va a ×0,62 con el lienzo a 1/ZM (un
    punto del mundo es un punto del lienzo) y entra a 2, 4,5 y 7 casillas.
  - En la pelea con los jefes altos el héroe queda bajo, con los pies a 150 puntos del borde (justo sobre la reliquia y el cinturón):
    prima el jefe entero. Lo del aviso alrededor del héroe que cae más abajo queda detrás del cinturón (el dedo de Aun-Saar, el martillo de
    Ozmaren). Subirlo corta la cabeza del jefe; no encontré un punto que sirva para los siete.
  - ~~La vista se abre a ×1 de golpe~~ Cerrado en la tanda 4: se abre y se cierra en medio segundo. Una vez abierta no se cierra hasta
    terminar la pelea.
  - La fila recogida se abre con un toque y se recoge sola a los 6 s: el que quiera cambiar de arma en plena pelea necesita dos toques.
  - Los avisos con canto se ven en todas las salas, pero el filo de color sobre los rellenos grandes (el tambor de la Madre, los aros de la
    Campana) le da a la sala un tono de interfaz mientras dura el aviso. Es lo que se pidió (contraste propio); si a Rick le parece mucho,
    el filo y el canto tienen su alfa en `capaAvisos` (0,84 y 0,9).
  - (Revisado en la tanda 4 en las 8 clases, actual y B, claro y oscuro: sobre lo claro ahora va oscuro.) El contorno del héroe es de un color frío para todas las clases. Se miró de cerca en el berserker (B) y en la nigromante (B, en la
    Selva de noche: se lee bien sobre lo oscuro); la arcanista en el A solo en una pelea apretada, donde casi no se distingue (recorte en
    `/tmp/requiem-pruebas/movil1/contorno_clases.png`). Las otras clases, no.
  - ~~La «pila de cuerpos gigante y borrosa» del error 12 no se pudo repetir~~ Cerrado en la tanda 4: era la caravana emboscada
    (`par_caravana`), con los muertos agrandados ×1,3 junto con el carro; el «!» sí era del aviso de la maniobra.
  - ~~El jefe a veces no se dibujó uno o dos cuadros~~ Cerrado en la tanda 4: era de verdad (el atlas de la acción no estaba en memoria en
    el teléfono); ver t3840.

## El teléfono, menús (revisión de Fable, tanda 2) (19 dic 2026, rama `b3d-movil2`)

Lo de los menús del informe de la revisión de Fable (`/tmp/requiem-pruebas/revision_fable/INFORME.md`, errores 6, 7 y 8): el inventario y
la tienda diminutos en el teléfono, el Libro de Odrán roto y el mapa grande con el HUD encima. Nada de la partida cambia (no hay campos
nuevos). **`__movil2Viejo`** vuelve a todo de una vez; cada parte tiene su bandera. Las decisiones viven en `ui/movil_menus.ts`.

- **Inventario, tienda y baúl a pantalla entera** (solo el teléfono, `menusMovil`, `__menusMovilViejo`; el dibujo en `panelesMovil` y
  `tiendaMovil` de `ui/juego_ui.ts`). Con la bolsa abierta (sola, con la tienda, el baúl, el relicario, el favor o la ficha del personaje)
  un velo tapa el mundo, a la izquierda va una columna de pestañas de 44 pt o más (la tienda, el baúl o el panel de la izquierda, Bolsa,
  Equipo, y abajo Cerrar) y a la derecha la vista elegida:
  - **Bolsa**: el panel de siempre recortado a la rejilla y el oro, al doble (`recorteMovil`: transforma, recorta y pasa la entrada al
    espacio del panel; lo que se toca fuera del recorte no le llega). Casilla de 22,6 a 45,2 pt (medido con t2100 y t3811). Arriba, las
    tres bolsas y Ordenar como botones grandes (antes 28 x 8 pt y 55 x 10).
  - **Equipo**: las casillas, el muñeco y el resumen a la derecha y Thor (y el Ceniciento) a la izquierda, a la misma escala (1,5 a
    1,75: casillas de 47 a 55 pt). En la columna, «Armas I / II» y dos botones para girar al héroe (las flechitas del panel siguen en
    unos 14 pt).
  - **Baúl**: la rejilla de 10 x 8 al doble (45 pt), con la ayuda en la columna.
  - **Tienda**: una lista de dos columnas, cada fila de 44 pt con el ícono, el nombre en su color, el precio (rojo si no alcanza), «No lo
    puedes llevar» o la flecha verde si es mejora, y lo repetido junto con cuántas hay («Poción de maná (4)»). Se desliza con el dedo
    (`deslizar`), tocar una fila abre su ficha con «Comprar», y con algo en la mano un toque en la lista lo vende (dice por cuánto).
    Arriba el oro y, en la herrería, «Reparar todo».
  - Lo que se abre desde la bolsa (el relicario) deja la vista donde estaba; la tienda y el baúl abren en su pestaña. Con algo en la
    mano, pasar el dedo por una pestaña (o por una bolsa) la abre: se lleva de la bolsa al baúl o al equipo de un solo gesto. El arrastre
    con el objeto alzado sobre el dedo, la ficha táctil, «Identificar», «Al relicario», «Al baúl» y «Vender» siguen igual (la ficha y la
    mano van en la pantalla, la escala de la mano es la de la vista: `escPanel` devuelve `escMovil`).
  - Ganchos: `ui.vistaMovil` (la vista; las pruebas la fijan junto con `ui.vistaMovilDe`), `__filasTienda`, `__tiendaMovil`, y los
    botones con id `vm_<pestaña>`, `vm_bolsa0..2`, `vm_ordenar`, `vm_armas`, `vm_girar_izq|der`, `vm_cerrar`.
- **El Libro de Odrán en el teléfono** (`ui/libro.ts`, `__libroMovilViejo`): en el teléfono acostado el libro queda limitado por el alto y
  las hojas medían 121 puntos del libro; ahora se ensanchan hasta casi cuadradas (160 x 168, `calcGeo`). El índice escribe el nombre
  entero y, si no entra en un renglón, en dos con la cuenta en el segundo (antes «El…», «La…»). En la guarda, si lo que escribió Odrán no
  entra ni con una frase, se quita el sello; si ni así, el texto (antes se escribía encima de la firma y se salía de la etiqueta).
  **`__libroEncimados()`** da los pares de renglones que se pisan en cada hoja armada y en la guarda, y lo que se sale de la etiqueta;
  t1200 falla si devuelve algo. Con `__movil2Viejo` en el teléfono da 3 (lo que vio Fable); ahora 0 en pc, ipad y movil.
- **El mapa grande sin el HUD** (`mapaSinHud`, `__mapaHudViejo`; en el táctil, teléfono e iPad: el iPad tenía el mismo choque): con el
  mapa abierto main.ts no dibuja el HUD ni el botón del libro, los mensajes esperan, el mapa usa todo el alto, la leyenda baja de la X, y
  se cierra con la X forjada de 44 pt o con un toque en cualquier parte (ese toque no camina). En el PC el mapa ya va en lo que deja el
  panel: no cambia.
- **Los nombres del mapa no se enciman** (`etiquetasMapaNuevas`, `__etiquetasMapaViejas`, en todo aparato): las etiquetas ya se apartaban
  de otras etiquetas y de salidas, piedras y cofres; ahora también de los signos de la gente, el héroe, el portal y el cuerpo (el signo de
  un vecino se pintaba encima: «Piedra de vi», «Hermana Ly»), prueban más lugares (diagonales, más lejos) antes de quedar afuera y la que
  se apartó lleva un hilo fino hasta su signo.
- **Pruebas**: `t3810_movil_menus.cjs <etiqueta> [movil|ipad|pc] [escenas]` (fotos de bolsa, equipo, curandera, herrería, baúl, libro y
  mapa en el pueblo y en el Páramo; `BANDERAS=__movil2Viejo` el antes) y `python3 juego/herramientas/t3812_lamina.py antes ahora`
  (`/tmp/requiem-pruebas/movil2/lamina_<vista>_<escena>.png`, el antes arriba). `t3811_movil_menus_uso.cjs`: con toques de verdad,
  comprar desde la lista, deslizarla sin comprar, vender con la ficha y con la mano en la lista, las pestañas, girar, la bolsa III,
  cerrar, «Al baúl» y cerrar el mapa con un toque; falla con un toque de menos de 44 pt. t1100 (movil), t880 y t881 fijan la vista del
  baúl, la bolsa o el equipo; t2100 toca la pestaña del relicario antes de «Fundir».
- Pasaron (servidor propio en 5255, `?modo=b`): tsc, t3811, t2100 movil (todo ok, casilla 45,2 pt, ningún toque chico), t1100 movil y pc,
  t1200 en movil, ipad y pc, t950 movil y pc (19 toques, ninguno chico), t1102 movil (33 y 7 toques de 44 pt o más), t440, t450, t500 y
  t810. t881 movil da 2 fallas («el muñeco se pintó» con `mundo: true` y el clic en la casilla del casco) **igual con `__movil2Viejo`**:
  no las trajo esto, no las arreglé.
- **Flojo, dicho**:
  - Nada se tocó en un iPhone de verdad: Chromium con toques por CDP en la nube.
  - ~~En la vista del equipo las flechitas del muñeco y las pestañas I y II siguen chicas~~ Cerradas en la tanda 4 (45 pt). Las casillas de Thor (collar y barda) quedan en unos 60 pt.
  - Del equipo a la bolsa o al revés con el dedo hay que pasar por la pestaña (o usar «Equipar» y «Quitar» de la ficha): no se ven las
    dos a la vez a 44 pt.
  - La bolsa y el baúl son el panel horneado agrandado al doble (pixel entero); el equipo va a 1,5 o 1,75 y el panel de la izquierda
    genérico (relicario, favor, personaje) a lo que entre (unos 1,1): ahí el pixel no es entero.
  - Los íconos de la lista de la tienda se pintan a su tamaño de casilla y se agrandan hasta 2 veces (con un tamaño no entero, suavizado).
  - El libro en el teléfono tiene hojas casi cuadradas: se lee mejor, pero se ve menos como un libro. La guarda pierde el sello (el texto
    de Odrán ya no se pierde: desde la tanda 4 sigue en la primera hoja).
  - ~~En el pueblo, con mucha gente junta, algún nombre todavía puede quedar afuera~~ Cerrado en la tanda 4.
  - ~~El letrero de la salida se ve tenue debajo del velo del mapa~~ y ~~el iPad con casillas de 34,8 pt~~: cerrados en la tanda 4.

## Lo que delataba el taller y los detalles (revisión de Fable, tanda 3) (19 dic 2026, rama `b3d-movil3`)

La tercera tanda del informe de la revisión de Fable (`/tmp/requiem-pruebas/revision_fable/INFORME.md`). Nada de la partida cambia (no hay
campos nuevos). **`__movil3Viejo`** vuelve a todo de una vez (`viejo3` y `taller` en `ui/movil3.ts`); cada parte tiene su bandera.

- **El equipo nuevo sin parpadeo** (`render/equipo_estable.ts`, gancho en `dibujarEnt0` de escena.ts después de `veraz`; en
  `motor/pintor.ts` solo accesores `/*sin huella*/`: nadie se repinta; `__equipoParpadeoViejo`). Mientras el pintor pintaba lo nuevo, cada
  capa elegía por su lado (equipo_nuevo.ts el rumbo de al lado, heroe_veraz.ts lo pintado a medias, el vecino o el reposo, y lo que
  faltaba volvía al viejo): al girar o al cambiar de acción saltaba de un equipo al otro. Ahora se ve el equipo anterior entero (cada
  rumbo el suyo) hasta que lo nuevo tiene el reposo, el andar y la carrera enteros en los 8 rumbos; desde ahí lo nuevo y no vuelve atrás
  (`__puertaEstable`). Lo que de lo nuevo todavía falta (atacar, lanzar, herido de un rumbo) va con el andar o el reposo nuevo del mismo
  rumbo: el equipo no cambia, nunca el rumbo de al lado, nunca a medias, negro ni vacío. Si el equipo cambia otra vez antes de terminar,
  sigue el anterior entero. La carrera del equipo anterior no se empareja con los medios del nuevo (`corridaB` en carrera_fina.ts).
  Prueba `t3830_equipo_parpadeo.cjs <etiqueta> [pc|movil] [clase]` (templario, equipo A pintado entero, después B, C a los 2,5 s y B a
  los 5 s, el héroe anda en círculo y pega; anota cada cuadro de qué firma es lo que se ve, `__estableLog`; `SEG=` cuánto mira) y
  `python3 juego/herramientas/t3833_lamina.py equipo antes ahora <vista>`. Medido (B, nube), antes y ahora: PC 120 s, cambios de firma
  visible 38 a 1, idas y vueltas (A, B, A en menos de 1 s) 16 a 0, cuadros a medias o de firma desconocida 60 a 0, negros 0 y 0;
  teléfono 150 s, cambios 52 a 1, idas y vueltas 24 a 0, desconocidos 81 a 0, negros 0 y 0. **El precio**: lo nuevo se ve recién a los
  85 s en el PC y en el teléfono de la nube (antes, a medias y alternando, desde los 8 s). Lo del «todo negro» de Rick no salió en
  ninguna corrida (0 cuadros negros en unos 11.000), la guardia de siempre sigue.
- **Opciones sin taller** (`ui/menus.ts`, `ui/opciones_forja.ts`; `__opcionesTallerViejo`): el selector Movimiento (Actual, A, B) solo
  con `?taller` en la dirección o `__taller` (sin eso va Pantalla, como en el juego publicado); `?modo=b` sigue andando igual. «Sin GPU»
  y «Sin WebGL2» dicen «No disponible»; «HUD» se llama «Panel» en español; las ayudas de Luz e Imagen no hablan de tarjetas ni WebGL.
  En el táctil la pista de abajo ya no dice «Flechas, Enter, Esc» sino «Toca una opción para cambiarla: aquí se lee para qué sirve»
  (`__pistasTecladoViejas`), y Recoger equipo dice «Al tocarlo».
- **Nada de teclas en el táctil** (`sinTeclas`, `lineasTactil` en ui/movil3.ts; `__pistasTecladoViejas`): las fichas y ayudas que decían
  «Clic derecho: …», «Shift + clic», «1-4», «Rueda del ratón», «(J)», «(H)», «botón derecho» dicen el botón de la ficha que lo hace
  («Con «Usar»: abre un portal», «Se bebe con «Beber» o desde el cinturón», «Desliza para ver más», «ponla en «Poder»») o no salen. Pasa
  por `tooltip` (comun.ts) y la ficha táctil (`armarFicha`), y a mano en «Clic o Esc para saltar» (las dos laminas de menus.ts), «Abre
  Habilidades (H)», «Tu cuerpo (clic…)», «Libro de Odrán (J)», «Clic para aprender», «Clic derecho mueve entre baúl y bolsa» y la ayuda
  de la reliquia del templario. Lo que ya tenía su variante táctil no se tocó.
- **«Una sola vida» lejos de Crear** (`ui/seleccion.ts`, `preguntarExtremo` y `modalExtremo` en ui/reglas_ui.ts, el flujo en main.ts;
  `__extremoPegadoViejo`): la llave iba a 2 puntos de Crear; ahora al otro lado del nombre (213 pt en el teléfono). Con la llave
  encendida Crear pregunta: «Una sola vida · La Marca se apaga al morir: no hay vuelta atrás · Si este héroe cae, queda apagado para
  siempre», «Crear así» o «Volver» (44 pt; Esc vuelve; mientras pregunta, lo de abajo no recibe toques y el campo del nombre se esconde).
- **Detalles**:
  - Fichas sin líneas repetidas (`unaVez` en ui/movil3.ts y `comparacion` en juego_ui.ts; `__fichaRepetidaVieja`): la comparación
    repetía con el mismo número cada propiedad que solo trae lo nuevo (ya estaba arriba) y «Defensa +n» o «+n vida» que el resumen ya
    dijo. Ahora no se repiten y abajo va «y las N propiedades nuevas de arriba». 600 objetos al azar en el teléfono (t3832): fichas con
    alguna línea repetida 252 a 0 (sin contar el nombre de lo puesto, que puede ser otra pieza igual).
  - El templario sin aura (`forja_reliquia.ts`, el clásico en juego_ui.ts; `__sinAuraViejo`): «Sin aura» en una caja con el sol
    apagado ahora dice «Elige un aura» (con un aura aprendida, el sol late despacio) o «Aura por aprender».
  - La cazadora (`__reliquiaAyudaVieja`): el rótulo «Halcón · presas marcadas · trampas»; en el teléfono (sin alto para el rótulo)
    cada cifra lleva su palabra chica («halcón», «0 presas», «0 trampas»); la ayuda al tocarla dice qué es cada cosa.
  - El botón de armas del táctil (`glifoArmas` en reglas_ui.ts, `__armasGlifoViejo`): dos espadas de pixel, la del juego que se lleva
    encendida, con su cifra I y II debajo y una flechita; 44 pt. **Estaba debajo del botón del libro** (los dos a la derecha del
    registro, el libro se pintaba encima): ahora va un lugar más allá.
  - La palanca en diagonal (`marchaHeroe` en juego/mundo.ts y la palanca en hud_tactil.ts; `__palancaRumboViejo`): la causa era el
    camino de la grilla, que termina en el medio de la casilla del destino (y el destino corre con el héroe): el rumbo saltaba hasta 6°
    a cada casilla. Con la línea libre va derecho al punto del pulgar, y el rumbo tiene histéresis (6° pasado el medio rumbo, y 0,16 s
    sin volver al de al lado). Prueba `t3831_palanca_diagonal.cjs <etiqueta>` (iPhone acostado, el pulgar por CDP en 48 ángulos con
    temblor de ±2,5° y ±3 puntos): cambios de rumbo por segundo, media 0,66 a 0,12; ángulos con temblor (1 o más por segundo) 13 a 2;
    el peor 4,8 a 1,7 (los dos que quedan son con algo en el camino, donde va el camino de la grilla).
- **Pruebas nuevas**: t3830 y t3831 (arriba) y `t3832_movil3_fotos.cjs <etiqueta> [movil|pc] [opciones,crear,hud,fichas]` (Opciones,
  crear con la llave y la pregunta con toques de verdad, el HUD del templario y la cazadora, las fichas; falla si sale el selector de
  Movimiento, si la llave queda a menos de 40 pt de Crear, si Crear no pregunta, si «Volver» crea, si un botón mide menos de 44 pt o si
  una ficha repite una línea) y `python3 juego/herramientas/t3833_lamina.py fotos antes ahora <vista> <nombre>`. Láminas en
  `/tmp/requiem-pruebas/movil3/` (`lamina_equipo_{pc,movil}.png`, `lamina_<vista>_<nombre>.png`, antes a la izquierda o arriba).

- **Pasaron** (servidor propio en 5256, `?modo=b`): tsc, t3830 (pc y movil, antes y ahora), t3831 (antes y ahora), t3832 (movil y pc, sin
  fallas), t500, t1001, t440, t450, t950 movil (19 toques, ninguno chico) y pc, t2100 movil (25 bien; la primera corrida dio una vez «tocar
  el cuerpo lo recupera», que pasó en las tres siguientes, con y sin `__movil3Viejo`), t1102 movil (32 y 7 toques de 44 pt o más) y pc,
  t1700 movil, t810, t3811 y t223 templario y cazadora (24 y 23, ningún malo).
- **Flojo, dicho**:
  - (Tanda 4: ahora unos 12 s en el teléfono de la nube; ver la tanda 4.) El equipo nuevo tarda más en verse: en el B de la nube unos 85 s (el reposo, el andar y la carrera de los 8 rumbos); en el iPhone de
    verdad, más. Es lo que se pidió (una sola cosa estable), pero Rick antes se quejó de ver el equipo viejo. Si se quiere antes, la
    puerta es `PUERTA` en equipo_estable.ts (con solo el reposo saldría antes, pero corriendo iría el andar en lugar de la carrera).
  - Mientras lo nuevo no tiene atacar o lanzar de un rumbo, pega con el reposo o el andar nuevo de ese rumbo (unos segundos): el equipo
    no cambia, la pose sí.
  - La lámina del equipo (`lamina_equipo_*.png`) es de recortes muy cerca con la pelea encima: sirve poco a ojo; los números salen del
    registro cuadro a cuadro.
  - Nada se tocó en un iPhone de verdad: Chromium con toques por CDP. El «todo negro» de Rick no se repitió (0 en unos 11.000 cuadros).
  - ~~Pantalla (Ventana, Completa) sale en el iPhone~~ Cerrado en la tanda 4 (lleva a «Agregar a inicio»).
  - Los textos nuevos (la pregunta de una sola vida, «Elige un aura», «Aura por aprender», las ayudas sin teclas, la de la cazadora)
    esperan que Rick los lea.
  - Quedan pistas de teclado que no se ven en el táctil (el panel de PC, las teclas del HUD forjado) y alguna que no busqué; la búsqueda
    fue por «clic», «Esc», «(H)», «Shift», «rueda», «tecla» y «botón derecho».

## Lo flojo de la revisión de Fable cerrado (tanda 4) (19 dic 2026, rama `b3d-movil4`)

Lo que las tandas 1 a 3 dejaron flojo, cerrado y medido (servidor propio en 5257, `?modo=b`). Nada de la partida cambia (no hay campos
nuevos). **`__movil4Viejo`** vuelve a todo de una vez (`viejo4` en `ui/movil4.ts`); cada parte tiene su bandera. Lo único sin bandera es
la caravana del Páramo (es horneado). Láminas y medidas en `/tmp/requiem-pruebas/movil4/`.

- **El equipo nuevo, a los 12 s y no a los 70** (`motor/puerta_rapida.ts`, líneas `/*sin huella*/` en `motor/pintor.ts`: nadie se
  repinta; `render/equipo_estable.ts`; `__puertaLentaVieja`). La puerta de la tanda 3 pedía reposo, andar y carrera de los 8 rumbos y el
  pintor del B los pintaba mezclados con el ataque, la carrera fina y el muñeco (que además se adelantaban por lo que hacía el héroe).
  Ahora la puerta es el reposo y el andar (la carrera sale con su andar nuevo mientras llega: el equipo no cambia, nunca el viejo), el
  pintor los pinta primero, de a anillos desde donde mira, y nada se les adelanta hasta que están. Mientras se espera, «Forjando tu equipo
  NN %» dice lo que falta de la puerta (no de todo), y desde que se ve lo nuevo ya no sale. t3830 (ahora mide `nuevoVisto`: segundos desde
  el último cambio de equipo hasta ver lo nuevo), antes y ahora: teléfono 68,3 a 11,6 y 14,8 s en dos corridas (desde el primer cambio, 78,5 a 16,6); PC 66,2 a 13 s; idas y vueltas, cuadros a medias,
  desconocidos y negros siguen en 0. Quieto, sin pelea (`orden.cjs` del scratchpad): la puerta abre a los 37,7 s antes y 19,5 s ahora.
- **Aun-Saar entero en el teléfono** (`zoomGigante` y `vistaJefe(on, grande, alto)` en `nucleo/lienzo.ts`; `__jefeEnteroViejo`): con un
  jefe que no entra a ×1 (el alto que se le vio, `__altoCam`) la vista del teléfono se abre por debajo de ×1 lo justo para que entre con el
  dintel arriba, el héroe sobre el cinturón (los mismos 150 puntos) y hasta unas 7 casillas entre los dos: Aun-Saar va a ×0,62. Cada punto
  del mundo es un punto del lienzo (el lienzo crece a 1/ZM, dentro del tope de 2,4 Mpx) y lo agranda el navegador como siempre en el
  teléfono: nada desparejo. No vuelve a acercarse en la pelea. t3801 (`DIST=`), lo alto del cuerpo en la pantalla (390 de alto; el dintel
  llega a unos 45): a 2 casillas -26 a 62, a 4,5 -48 a 62, a 7 -70 a 62; el héroe queda a 242 a 268 (antes 273). Los demás jefes no
  cambian (entran a ×1). Flojo: el héroe y el jefe se ven más chicos en esa pelea (la arena entera a la vista).
- **La vista del jefe se abre en medio segundo** (`cambiarVista`, `pasoVista`, `extraVista`, `enMundo` en lienzo.ts; `__vistaGolpeVieja`):
  al abrir se cambia enseguida y el mundo se pinta con un acercamiento de más que baja a 1 en 0,5 s; al cerrar sube hasta lo que va a ser y
  recién ahí se cambia. Medido (`scratchpad/trans.cjs`, Aun-Saar): de ×1,6 a ×0,62 en 0,54 s pasando por 1,50, 1,23, 1,00, 0,78, 0,65, y al
  irse de 0,62 a 1,6 en 0,52 s; antes en un cuadro. `__vistaTrans()` lo dice.
- **El jefe que faltaba cuadros era de verdad** (`render/jefe_cuadro.ts`; `__jefeSinCuadroViejo`). Cada acción de un cuerpo vive en su atlas
  y en el teléfono el cuidado de la memoria suelta lo que no se dibujó en 4 s: al pasar a una acción sin su atlas en memoria `dibujar`
  devolvía false y el cuerpo no se pintaba hasta que bajaba (hasta 1,5 s), y la primera vez que el jefe entraba en pantalla no había nada.
  Ahora se pinta el último cuadro que se vio de ese cuerpo (hasta 4 s; si no, su reposo) mientras baja, y cada 2 s los jefes y únicos a
  menos de 30 casillas tienen a mano su reposo, andar, carrera y ataque (`tenerAMano` en motor/assets.ts: cuentan como usados). Vale para
  todo monstruo e invocado. t3840 (nuevo: los 7 jefes, 12 s en tiempo real y 12 s con el reloj controlado, cuenta cada cuadro del mundo con
  el jefe vivo y en pantalla sin pintar y por qué, `__contarJefe`; se llega como en el juego, 3 s a unas 20 casillas, `LLEGA=0` lo pone
  encima de golpe): teléfono, antes 202 de 6.584 cuadros (la Madre 17, Hjaldur 16, Ozmaren
  86 y más, Aun-Saar 46+, siempre «atlas»), ahora 0 de 6.245 (con la llegada de la prueba: antes 194 de 6.429); PC 0 antes y 0 ahora (el PC no suelta atlas). No era de la prueba.
- **Contorno de luz del héroe** (`contorno` en render/heroe_legible.ts; `__contornoClaroViejo`): revisado en las 8 clases, actual y B, en la
  nieve de los Picos y en la Selva (t3841 + `t3841_lamina.py`, `lamina_contorno_{antes,ahora}.png`). Sobre lo oscuro se leía bien; sobre la
  nieve el filo claro no se veía (blanco sobre blanco). Ahora el filo toma el brillo del piso bajo el héroe (`luzPiso`, el primer cuadro del
  piso achicado a un punto, una vez por piso, por la oscuridad de la zona) y sobre lo claro es oscuro (0,8 de la fuerza), fundido en 0,5 s.
- **La «pila de cuerpos gigante» del Páramo era la caravana emboscada** (`par_caravana`, catalogo/paramo.ts, rehorneada con
  `RELIEVE=1 GRUPOS=o SOLO=par_caravana` y `t1013_cajas.mjs`). La caravana se agranda ×1,3 al registrarse (`ESCALA_OBRA`, para que el
  carro sea de la medida de la gente) y sus muertos con ella: medían 1,8 veces un cadáver suelto del Páramo. Se encontró comparando en el
  lab (`t1020_pieza_lab.mts par_cadaver,par_caravana`, `pila/lab_cad{,2}.png`) contra el recorte de Fable (`h1_04_recorte.png`: los
  barriles a rayas, el muerto con los brazos abiertos y el animal de tiro). Ahora los muertos van a 0,6 (la medida del cadáver suelto). El
  «!» era el aviso de la maniobra (tanda 1). t3842 (nuevo: recorre el Páramo, el Camposanto, el Bosque y la Guarida en el teléfono con la
  pelea despierta y mide cada cuerpo dibujado contra el héroe): ningún cuerpo pasa de 1,46 veces el héroe en 1.465 cuadros.
- **Equipo del teléfono** (`pestanasArmas(…, grandes)` en ui/reglas_ui.ts, `fijarGiroGrande` en ui/muneco.ts; `__equipoChicoViejo`): en la
  vista del equipo las pestañas I y II miden 45 x 45 pt (encima del arma y la cabeza, sobre una franja que tapa el título del panel y su X,
  que ahí no cerraba nada) y las flechas del muñeco se ven al doble y se tocan en 45 x 45 pt (`__pestanasArmasCss`, `__giroMunecoCss`);
  probado con toques: gira y cambia de juego. Los botones de la columna decían «◆ ◆» ('<' y '>' no están en la letra gótica): ahora «« »».
- **Inventario del iPad** (`menusMovil` en ui/movil_menus.ts; `__inventarioIpadViejo`): el iPad usa la vista a pantalla entera del
  teléfono: casillas de la bolsa 34,8 a 69,6 pt (t3810 ipad).
- **La guarda del Libro** (ui/libro.ts, `__guardaCortaVieja`): lo que escribió Odrán y no entra en la guarda sigue en la primera hoja,
  arriba del índice, con «…» en las dos puntas (antes se quitaba). t1200 movil, ipad y pc: LIBRO OK.
- **Mapa** (`dibujarMapa` en ui/juego_ui.ts, `__mapaBordeViejo`; main.ts, `__letreroBajoMapaViejo`): cada nombre se mete dentro de lo que
  se ve, se prueban anillos más lejos y, si no hay sitio, una talla más chica; el título, la X y la leyenda quedan reservados
  (`__mapaEtiquetas` cuenta). En el Refugio con la gente apiñada junto al héroe o en la esquina de arriba: antes 6 y 7 nombres de 9 (y
  encima del título), ahora 9 de 9, ninguno fuera. El letrero de la salida se dibuja después del mapa, legible, apartado de los nombres.
- **Texto fantasma** (`panelesMovil`, `__veloFinoViejo`): el velo de la bolsa, la tienda y el baúl del teléfono era de 0,985 y por debajo se
  transparentaban el mundo y los mensajes («Lona remendada…» bajo «Remedios», visto con el recorte multiplicado por 10). Ahora tapa del todo.
- **La cazadora en el teléfono** (forja_reliquia.ts, `__cazadoraChicaVieja`): sin las palabras diminutas; los tres signos al doble y las
  cifras grandes (14 puntos de alto); lo que es cada uno lo dice la ayuda al tocarla.
- **Pantalla completa en el iPhone** (`filaPantalla` en ui/menus.ts, `__pantallaCompletaVieja`; `__pantallaSinCompleta` para probarlo):
  donde el navegador no tiene pantalla completa la fila dice «Pantalla completa: Agregar a inicio» y abre el panel de instalar (los pasos
  de Safari); ya instalada no sale. En el PC y el iPad, Ventana y Completa (con el prefijo webkit).
- **t2100 movil y el cuerpo** (main.ts `encimaDe`, `__cuerpoPrioViejo`): una de las fallas era de verdad. El cuerpo del héroe caído junto a
  la piedra de viaje (en la prueba, a 2,5 casillas de la entrada del centro) perdía el toque: los dos son objetos con la misma prioridad y
  ganaba el de delante, así que tocar el cuerpo abría la piedra (la traza: `ui.izq` «viaje»). Ahora el cuerpo gana a los otros objetos. Lo
  demás era de la prueba: el proyectil se buscaba a los 80 ms (con la nube cargada el toque se atiende uno o dos cuadros después), el zombi
  se medía donde se puso y no donde estaba al tirar, el punto del suelo de la mira y el cuerpo podían caer debajo del cinturón, la reliquia o un botón del HUD (ese toque
  es del HUD: con `__picksEn` se vio que el único blanco en el punto era el cuerpo y que el toque igual no llegaba al mundo), el toque llegaba antes de los 350 ms en que el toque que cierra la bolsa todavía se come el siguiente, y si fallaba la mira
  quedaba abierta y el toque del cuerpo tiraba el frasco. Además el zombi y el cuerpo se ponían a una distancia fija del héroe sin
  mirar el piso: con la entrada del centro junto al arroyo quedaban del otro lado y no se los veía ni se llegaba (en el juego el cuerpo queda
  donde cayó el héroe, siempre en el piso). Ahora la prueba los pone en piso a la vista, espera el proyectil hasta 1,5 s, mide el zombi al
  tirar, elige el punto del suelo y el del cuerpo fuera del HUD (`__tapadoHud` en la prueba), espera 900 ms desde «Tirar», cierra la mira, pone al héroe en un claro antes de la palanca (hacia el arroyo se paraba) y, si falla el cuerpo, imprime el estado. 8 corridas
  seguidas al final: 8 de 8 todo ok, ningún toque chico (antes de cerrar la prueba del todo, 7 de 8 y 5 de 6: la palanca contra el arroyo y el cuerpo bajo el cinturón).
- **Pasaron**: tsc, t500, t1001, t440, t450, t950 movil, ipad y pc (19 toques, ninguno chico), t1102 movil (32 y 7 toques de 44 pt o más),
  t3811 (todo ok, ningún toque chico), t3520 a t3570 en movil y pc (pasan las 12), t1200 movil, ipad y pc, t3830 y t3831 (0,12 cambios de
  rumbo por segundo de media), t2100 ipad (todo ok, con la vista a pantalla entera) y t3810 movil e ipad.
- **Flojo, dicho**:
  - Nada se tocó en un iPhone de verdad: Chromium con toques por CDP en la nube sin tarjeta. En un iPhone el pintor del B puede ir más
    lento: la puerta son 160 cuadros pintados.
  - Mientras lo nuevo no tiene la carrera, corre con su andar (el equipo bien, la pose de andar acelerada unos segundos).
  - Con Aun-Saar la pelea se ve de lejos (×0,62): el héroe mide unos 30 pt.
  - La caravana horneada no tiene bandera (el atlas viejo quedó reemplazado en el manifiesto).
  - El contorno oscuro sobre lo claro toma el piso de la baldosa, no lo que hay de verdad detrás (un muro claro, la luz de un fuego).
  - t3842 se corrió en el B (dos vueltas por las cuatro zonas); en el modo actual la corrida se cortó (la página se recargó al editar) y no
    se repitió: la caravana es la misma pieza en los dos modos.
  - «Agregar a inicio» se miró en Opciones (con `__pantallaSinCompleta`), no se tocó: abre el mismo panel que «Instalar el juego».
- **Pruebas nuevas o cambiadas**: `t3840_jefe_cuadros.cjs <etiqueta> [movil|pc] [jefes]` (`SEG`, `REAL`, `LLEGA`), `t3841_contorno.cjs
  <etiqueta> [clases] [modos]` + `t3841_lamina.py` (`lamina_contorno_<etiqueta>.png`), `t3842_pila.cjs <etiqueta> [zonas] [vueltas]`; t3830
  mide `nuevoVisto` y acepta `DIR=`; t3801 acepta `DIST=` (fotos en `movil4/jefes/{antes,ahora}_d{2,4.5,7}`); t2100 (arriba). Del
  scratchpad, sin subir: `orden.cjs` (cuándo abre la puerta, quieto), `trans.cjs` (la transición de la vista), `medir44.cjs` (pestañas y
  flechas del equipo con toques), `mapa.cjs` (nombres del mapa apiñados), `fantasma.cjs` (el texto bajo el velo) y `claro.cjs` (el brillo
  del piso bajo el héroe). Láminas y fotos en `/tmp/requiem-pruebas/movil4/` (`equipo_44_*.png`, `mapa_{antes,ahora}_*.png`,
  `fantasma_*_amp.png`, `caz_{antes,ahora}_zoom.png`, `pila/lab_cad{,2}.png`, `lamina_contorno_{antes,ahora}.png`, `trans/`).

## Lo leve del B (tras la revisión de Fable) (20 dic 2026, rama `b3d-visual5`)

Lo leve que dejó el recorrido del B (t3600, puntos 2 y 3): los espectros y caballeros espectrales de tela azul se perdían en el hielo azul
del acto 4 y los grises, blancos y dorados del acto 7 (suplicante, ángel, guardián del halo, mano dorada, sediento) en sus peldaños, mármol
y oro. Nada de la partida cambia. **`__monstruoLegibleViejo`** lo apaga.

- **Dónde**: `render/monstruo_legible.ts` (`legibleMonstruo`, lo llama `dibujarEnt0` en escena.ts antes del cuerpo de cada monstruo vivo
  que no es un aliado). No cambia ni el diseño ni el color de nadie: cuando el color medio del cuerpo (una vez por cuerpo, del primer cuadro
  que se pinta) y el del piso de su baldosa (una vez por piso) se parecen (`parecido`: diferencia de luminancia más 0,6 la del matiz, desde
  ~0,3 se despegan solos; azul sobre azul tolera 0,1 más), el cuerpo lleva un contorno de dos tonos POR FUERA de la silueta (un punto del
  mundo oscuro pegado al cuerpo y otro claro y frío por fuera, como el canto de los avisos de los jefes) y una sombra de contacto de pixel a
  sus pies, a la fuerza de lo que se parecen (fundida en 0,4 s por monstruo). Dos tonos porque lo claro del piso de verdad lo da la luz y no
  la textura: los peldaños de las Escaleras son grises y se ven blancos con los haces (con un contorno de un solo tono elegido por la
  textura, ahí empeoraba). Solo en los actos 4 y 7 (`ZONAS_LEGIBLES`): la cuenta también da parecido en el Páramo y la Selva (pardo sobre
  pardo), pero ahí nadie lo marcó; `__monstruoLegibleTodo` lo prueba en todas. El contorno de cada cuadro se arma una vez (400 guardados).
- **Medida** (`t3900_contraste_monstruos.cjs <etiqueta> [zonas] [vista]`, pc, `?modo=b`: hasta 5 monstruos de la zona en fila delante del
  héroe en 3 puntos, el reloj quieto, el mismo cuadro con y sin; `borde` = diferencia de luminancia entre el canto de adentro de la silueta
  y lo que queda 1 a 2 puntos por fuera, 0 a 255; `COSTO=1`). Antes y ahora, media por zona: Glaciar 8,0 a 11,7, Grieta 12,1 a 25,4,
  Cuevas del Aliento 12,5 a 22,7, Trono 38,3 a 44,1, Escaleras 24,8 a 48,0, Islas del Puente 12,8 a 27,4, Islas Altas 25,1 a 40,4, Cielo
  16,4 a 24,6, Jardín 15,3 a 33,4. Los Picos (nieve: ya se despegan) 0 contornos; el Páramo y la Selva (control) 0 contornos y el mismo
  número. Costo con 40 cuerpos encima en el Glaciar (26 contornos por cuadro): 0,63 a 0,69 ms de JS por cuadro (nube, sin tarjeta).
  Láminas: `python3 juego/herramientas/t3901_contraste_lamina.py <etiqueta>` en `/tmp/requiem-pruebas/visual5/lamina_contraste_{acto4,acto7}.png`
  (antes a la izquierda) y `lamina_contraste_cerca_{acto4,acto7}.png` (al triple).
- **Pasaron**: tsc, t440, t450, t500, t3540, t3570, t3600 en las 10 zonas tocadas.
- **Flojo**: el contorno también rodea las motas sueltas que trae el cuadro (las chispas doradas que caen de la mano dorada salen como
  cuadritos con borde). En el Glaciar la niebla de la zona va encima y el contorno se lee menos que en la Grieta. El costo en el teléfono
  no se midió. Ningún humano lo miró en un aparato de verdad.

**Propuestas del HUD Rosetón en el teléfono** (SOLO propuestas, nada entra al juego salvo el gancho de prueba `__labSinHud` en
`dibujarHud` de main.ts, que dibuja el mundo sin el HUD de abajo con la misma cámara): `t3910_hud_movil_fotos.cjs` saca la pelea común y la
del jefe en el teléfono (844 x 390) con y sin el HUD, `npx tsx juego/herramientas/t3911_hud_movil_lab.mts` talla las tres con el `Taller`
(la arcada, la rueda es el rosetón, dos torres) sobre esas capturas y mide lo tapado, y `t3912_hud_movil_lamina.py` arma las láminas en
`/tmp/requiem-pruebas/visual5/hud_movil/`. Esperan que Rick elija.

## La portada AAA (dic 2026, rama `b3d-portada`)

Rick (captura de su PC, unos 2000 x 920): "acomoda la catedral del menú intro que se ve cortada a la derecha", "dame un AAA".
`__portadaAAAViejo` vuelve a todo lo de antes (pixel2, la cámara de antes, el menú en hierro y la silueta del héroe B).

- **La escena nueva** (`portada/pixel3/`, horneada por `juego/hornear/portada_pixel/pixel_aaa.py`, una copia de `pixel.py` que
  queda para pixel2): 1920 x 1000 (antes 816: más cielo arriba para el vertical y las pantallas bajas), la catedral más chica
  (`W=440 H=480 X=236 Y=410 ALTO=370`, 402 de alto sin la tierra) con el **canto de luna** (el borde que mira arriba a la izquierda
  en plata, dos puntos arriba, el lado de la sombra un punto más oscuro), el **camino de piedra** del primer plano que sube del
  borde de abajo hasta la escalinata (losas en hileras que se juntan, frías a la luna y doradas cerca de la puerta) y otro tramo en
  la colina, el **árbol de la horca en su capa** (`arbol.png`, el tronco baja 70 puntos para plantar donde caiga), la **luna
  aparte** (`luna.png`), el gas iluminado de arriba a la izquierda (sin el claro fijo de la luna) y la grieta con la catedral.
  Los ahorcados se copian de pixel2 (el árbol es el mismo). Hornear (1 min 10 s):
  `SALIDA=/tmp/requiem-pixel-aaa/ LX=-0.7 LY=0.55 LZ=-0.55 W=440 H=480 X=236 Y=410 ALTO=370 SS=3 npx tsx
  juego/hornear/portada_pixel/catedral.mts && python3 juego/hornear/portada_pixel/pixel_aaa.py` (`SOLO=caminante` rehace solo
  el caminante). Para /prueba: copiar la carpeta a `public_prueba/mov/extra/portada/pixel3` (ahora también lo hace `capa_extra.py`).
- **La cámara encuadra la catedral entera en cualquier proporción** (`dibujarPixel` en `ui/portada_pixel.ts`, `esc.aaa`): la escala
  es el entero más grande que deja ver 700 x 440 acostado o 380 x 600 parado (920 de pantalla da 2, 1440 da 3, 2160 da 4); la
  catedral (`catedral.vis`, su caja sin la tierra) va pegada a la derecha con 3,5 % de aire, el pie a 84 % del alto y nunca menos
  de 5 % de cielo sobre la aguja; en vertical al medio, bajo el título. El árbol se ancla a 7,5 % de la izquierda de la vista
  (con sus ahorcados y las urracas de la rama; en vertical no va), la luna a la vista (20 % y 15 %; en las angostas entre el
  título y la aguja). `catedralPant` (exportado) dice dónde quedó en pantalla: el título se corre a la izquierda y se achica si
  sus torres le quedan debajo (iPad, 4:3) y el héroe junto a Continuar no va si pisaría la catedral.
- **Lo vivo nuevo**: la luna con su corona y su luz sobre el gas; **relámpagos lejanos** detrás de los montes cada 8 a 17 s (tres
  golpes de luz en medio segundo, a veces el rayo quebrado de 1 punto, trueno bajo; `acc.destellos`; `__relampagoYa` lo dispara);
  el contraluz frío detrás de la catedral; la puerta derramada en la escalinata y en la niebla, el **haz del rosetón** que baja a
  trama hacia el camino; y el **caminante**: el monje de la vela de las películas (`cine_monje`, caminar `e`, 16 cuadros del
  motor achicados a 40 puntos y llevados a la paleta con el canto de luna; la llama queda viva con su luz) que cruza la loma
  hacia la catedral en unos 44 s y vuelve a pasar.
- **El menú** (`menus.ts`, `aaaMenu`): los renglones sin elegir en hueso (antes hierro: en el PC de Rick casi no se leían
  "Héroes" y "Ver la intro"); la **mancha negra** del centro de la captura de Rick era el héroe del modo B en silueta mientras el
  3D pinta su equipo (en su PC se quedaba así): ahora no va hasta que está pintado y entra en 0,7 s.
- **Costo** (`__portadaMed`, ms de JS del fondo por cuadro, en la nube, antes y ahora): t681 pc 3,57 a 3,90 y teléfono 2,59 a
  3,04; con héroe guardado: 1920 x 1080 2,7 a 3,3, 2576 x 1188 3,5 a 4,0, iPad 2,2 a 2,5, teléfono 2,5 a 2,7. El título no cambia.
- Láminas (antes arriba): `/tmp/requiem-pruebas/portada_aaa/lamina_{pc,ancho,rick,ipad,movil,vertical}.png`; video de 8 s a 25 por
  segundo con el reloj de la portada controlado (relámpago y brasa a mano): `portada_aaa_pc.mp4`. Pasaron tsc, t681 (pc y movil) y t500.
- Flojo: a 1280 x 720 la escala es 1 y la escena se ve más chica (más cielo) que a 1080; en vertical el menú tapa el pie de la
  catedral; el caminante es chico (40 puntos de escena) y no cambia de tamaño al alejarse; la grieta roja sigue siendo una raya
  fina; nadie lo miró en un PC de verdad ni con la captura de Rick al lado salvo la vista de 2000 x 920 simulada.

## La arcada, HUD del teléfono (dic 2026)

Rick eligió la propuesta 1 de las tres del teléfono ("Lo leve del B", t3911): **La arcada**. Ahora es el HUD táctil cuando el panel es el
Rosetón (el de por omisión), en el teléfono y también en el iPad (encaja: la misma geometría en puntos, más grande). Forjado y Clásico
no cambian. **`__arcadaMovilVieja`** vuelve al Rosetón táctil de antes. Nada de la partida cambia.

- **Dónde**: `ui/hud_forja_tactil.ts` (`arcada()`, la disposición suma `marca`, `casaMarca`, `tabla` y `arc`; `marcoArcada` talla el marco
  con el `Taller`, más `lanceta`, `medallonVitral` y `ruedaChica`), `ui/hud_tactil.ts` (`medallonVitral` de dibujo: el ícono en su vidrio
  tallado; `nombreTablilla`; la pista del rosetón al costado), `render/escena.ts` y `nucleo/lienzo.ts` (la cámara del jefe y `zoomGigante`
  leen `__marcaAlto`).
- **Lo tallado** (una vez por tamaño, como antes): la cornisa baja de punta a punta; las casas de los orbes con su remate en punta abierto
  (el mundo se ve por dentro del arco), pilares rotos, aro de hierro y púas; la gárgola encaramada a la casa de la vida y la doliente sobre
  la del maná (su vela se dibuja viva: es el maná, como en el iPad del Rosetón); la Marca **al centro**, sobre la reliquia, en una rueda de
  vidrio de brasa entre dos pilares de punta rota sobre su bloque de sillares; el cinturón en cuatro lancetas de vitral (verde, ámbar,
  morado, azul) en su bandeja; los arbotantes de hierro con espinas de cada casa a la Marca; Golpe en un rosetón chico de brasa y Poder,
  los atajos y el interruptor en medallones de vitral con plomo; las tablillas de Golpe y Poder; la canaleta de la experiencia sobre la
  cornisa; musgo y mellas. Los vitrales van encendidos (`vidrioVivo`).
- **Lo vivo** es lo de siempre (`dibujarBaseForja`): orbes, grietas y vidrio rajado con poca vida, estados en el aro, el trago, la racha
  de sangre por la piedra (corre también por los arbotantes), la ceniza del jefe, la reliquia de la clase (la cazadora con sus cifras
  grandes), el panel que se apaga al morir y la Marca que no, la vela de la doliente que se consume y humea, los ojos de la gárgola. La
  Marca (su vidrio con la cruz de brasa, el sello del nivel y sus chispas) late igual, ahora al centro. Los medallones con el vitral
  tallado solo pintan el ícono recortado en el vidrio y encima la recarga (el ícono a oscuras y la sombra que corre por el anillo de
  vidrio), los segundos, sin maná en azul, sin furia en rojo, apretado y el destello de listo; sin poder, una cruz. Los nombres Golpe y
  Poder van en sus tablillas con la letra de pixel (unos 9 pt de alto; antes 7 a 9 px de Cinzel en una plaquita). El interruptor no
  lleva nombre (el glifo lo dice). El cambio de armas, el registro, el libro, la fila recogida, el minimapa, el modo jefe y el dintel
  ancho no se tocaron.
- **La Marca y el héroe**: el bloque de la Marca sube hasta unos 170 pt del borde. En pelea común el héroe queda encima (pies al 51 %,
  como en la tanda 1). En la cámara del jefe el héroe bajaba a 150 puntos de la interfaz del borde y quedaba detrás de la Marca: ahora
  baja hasta el bloque de la Marca y no más (`__marcaAlto`, lo que sube el bloque en puntos de la interfaz, más 6) cuando en la pantalla
  cae sobre ella (la cámara va al medio entre los dos: con el jefe a un lado el héroe queda corrido y baja como antes; se funde en 30
  puntos con `__marcaAncho`, sin saltos), y `zoomGigante` lo cuenta para Aun-Saar (va a ×0,55, antes ×0,62). t3801 (lo alto del jefe en
  la pantalla de 390, el dintel llega a unos 45), antes y ahora: Aun-Saar 67 a 40, la Madre 120 a 127 → 108 a 114: el jefe sube un poco
  y entra entero (`/tmp/requiem-pruebas/hudmovil/lamina_jefes_grandes.png`, antes a la izquierda). El bloque no deja caminar un toque (`hud.casaMarca`). La pista del nivel (tocar la Marca) sale a su izquierda,
  sobre el arbotante, y no encima del héroe.
- **Lo tapado** (t3910 con `SIN_PISTA=1` y la cuenta de t3911: lo que difiere del mundo sin HUD y no se movió solo; la pelea común en el
  Páramo y la Abadesa, 844 x 390): pelea antes 17,1 % y ahora 15,9 a 16,7 % en dos corridas (de y 150 para abajo 16,0 y 14,7 a 15,4); con el jefe 39,2 a 18,3 a 18,9 %
  (la cuenta del antes con jefe infla: el dintel y la sala se mueven; visual5 midió 36). Toques: t950 movil e ipad, 19 toques, ninguno
  de menos de 44 pt ni cruzado.
- **Costo** (t956 movil, la fase interfaz, dos tandas alternadas, antes y ahora): quieto 0,56 a 0,76 y 0,53 a 0,70 ms antes, 0,59 a 0,70
  y 0,47 a 0,56 ahora; con todo latiendo 0,75 a 1,43 antes (una tanda llegó a 15 ms, el salto conocido de t956 en el teléfono) y 0,68 a
  1,00 ahora. No sube. El marco se hornea una vez por tamaño (unos 50 a 90 ms, como el lab).
- **Pruebas**: tsc; t950 movil, ipad y pc; t955 movil (estados y recursos de las 8 clases, 0 errores); t2100 movil (todo ok, ningún toque
  chico); t3811 (todo ok); t1102 movil (32 y 7 toques de 44 pt o más); t500; t440; t450; t3570 movil (PASA). Nuevas:
  `t3913_arcada_video.cjs <etiqueta> [segundos]` (10 s de pelea a 25 por segundo con el reloj controlado, toca Poder cada 2 s, la vida
  baja; mp4 en `/tmp/requiem-pruebas/hudmovil/video/`) y `python3 juego/herramientas/t3914_arcada_lamina.py` (antes a la izquierda y ahora
  a la derecha: pelea, jefe, vida baja, sin maná, pueblo, el registro abierto, muerto y la ceniza del jefe, en
  `/tmp/requiem-pruebas/hudmovil/lamina_<escena>.png`). t3910 acepta `DIR=` y `SIN_PISTA=1`.
- **Flojo, dicho**:
  - Nada se tocó en un iPhone de verdad: Chromium con toques por CDP en la nube sin tarjeta.
  - En la pelea con un jefe, con el héroe bajo el jefe en la pantalla, el héroe queda hasta unos 55 pt más alto que antes (encima del
    bloque de la Marca): al jefe le queda menos alto arriba y la pelea con Aun-Saar se ve más de lejos (×0,55: el héroe mide unos 27 pt).
  - La Marca al centro tapa lo que pisa justo al sur del héroe en la pantalla (unos 70 x 75 pt), donde antes no había HUD.
  - La gárgola y la doliente son chicas en el teléfono (como en la maqueta): de cerca se leen, a un brazo casi solo de silueta.
  - Con el panel a pantalla entera del teléfono (bolsa, tienda, baúl) el HUD no se dibuja, como antes: la lámina del panel es con el
    registro abierto.
- **La arcada baja** (rama `b3d-arcada2`, 20 dic 2026; Rick con su iPhone acostado: "una barra forjada que queda tapando mucho la
  pantalla"). La Marca, la caja negra de la reliquia y los vitrales iban apilados al centro y subían unos 187 pt del borde (la medida es
  en pt, igual en todos los teléfonos: en 390 de alto era el 48 %, en 430 el 43 %), justo debajo del héroe. Ahora va todo en **una fila
  baja**: dos vitrales, la Marca (la misma rueda, sin los pilares altos: dos pilastras bajas) y otros dos (`celdas` en la disposición,
  el cinturón partido en dos pares; `hud_tactil.ts` y `__celdasCinturon` las usan), y encima un **dintel de piedra** con moldura y
  remaches donde va la reliquia de la clase, sin caja negra (sigue al doble en el teléfono; su toque crece hacia arriba hasta 44 pt,
  `reliquiaToque`). Los vitrales arrancan la punta más abajo (`lanceta(..., arranque)`) y los arbotantes llegan casi tendidos al canto
  del dintel. El bloque del centro mide unos 92 pt en todos los teléfonos (`__marcaAlto` 118 de la interfaz: antes 240), más bajo que
  las casas de los orbes (unos 145 pt): 21 a 24 % del alto con el área segura del iPhone (21 pt abajo). La cámara del jefe lo lee
  sola. **`__arcada2Vieja`** vuelve a la arcada de antes. `__seguro = {l, r, t, b}` (lienzo.ts, solo pruebas) hace de cuenta que el
  aparato tiene esa área segura (el iPhone acostado: 59, 59, 0, 21); Chromium no la emula.
  - Medida: `t3915_arcada_tamanos.cjs <etiqueta> [i932,i852,i844,i896,i926,ipad]` (con y sin HUD en el mismo cuadro, el área segura del
    iPhone emulada) en `/tmp/requiem-pruebas/hudmovil2/<etiqueta>/`; láminas `lamina_<aparato>.png` (antes a la izquierda),
    `lamina_rick.png` (su captura contra 932 x 430 ahora) y `zoom_centro_i932_{antes,ahora}.png`.
  - **Las pruebas del teléfono tienen que correr también en 932 x 430 y 852 x 393 a 3x** (los iPhone grandes, con su área segura): con
    844 x 390 sin área segura no se vio lo que vio Rick.
  - Pasaron tsc, t950 movil e ipad (19 toques, ninguno chico; t950 toca las casillas por `__celdasCinturon`), t955 movil, t2100 movil
    (todo ok), t3811, t1102 movil, t500, t440 y t3570 movil. Flojo: las gemas de la arcanista y los signos de la cazadora asoman un
    punto por arriba del dintel (la pieza es más alta que el dintel en el teléfono); nada se miró en un iPhone de verdad.
