# Los mundos: trazado, lugares, muros, roca, monumentos y cada zona con lo suyo

## Mundos: campamentos, lugares y salas (oleada 1, 20 nov 2026)

Rick: los mundos se sentían pegados. "Espacios abiertos y explotables para peleas frenéticas", "no quiero solo ensanchar,
tiene que haber intención", "que no quede todo montado". La auditoría (20 nov) midió que el problema no era el tamaño: a
cielo abierto el adorno bajaba la arena de 91 % a 31 %, bajo tierra casi no había un 9 x 9 libre, y los grupos de 3 cada 9
celdas despertaban de a 3. Definiciones: **despeje** de una celda = anillos libres alrededor (4 = cabe un 9 x 9);
**arena** = la unión de todos los 9 x 9 libres; **montado** = adorno cuyo rectángulo de sprite se pisa 60 % con otro.

- **`MAPA_V`** (`juego/mundo.ts`): versión del trazado en la clave del mapa descubierto (`zid[~o]~m2`). Se sube cuando una
  fase mueve el trazado: se pierde SOLO la niebla. Héroe, bolsa, misiones, viajes, casas y restos van por id de zona. Nunca
  cambiar ids de zona ni nombres de entrada. `t1001_partida_vieja.cjs` arma una partida con las claves de antes y lo revisa.
- **Campamentos** (`acampar` y `asentarCampamentos` en `zona.ts`, `poblar` y `alertarCampamento` en `juego/mundo.ts`).
  `sembrar` ya no existe. El presupuesto es el de antes: `n` grupos de los de antes (7 % únicos, 9 % campeones) se juntan
  en campamentos (`Spawn.grupos`: cuántos grupos de antes vale) de 6 a 10 cuerpos, a 24 celdas uno de otro (se afloja si
  no hay sitio), en la celda más abierta, primero en los sitios que lo piden (los claros de un exterior, las salas grandes).
  El único lleva 1 + 3 + un grupo, los campeones 3 + un grupo. Al final de `generarZona`, ya curado el adorno, cada campamento
  se corre a lo más abierto que tenga a 5 celdas y anota su `frente` (hacia la entrada más cercana). `poblar` tira cada grupo
  con el dado de antes (no sube la experiencia ni el botín), mete uno de tiro si la zona tiene y no salió, y los para con
  papeles: el jefe al centro, cuerpo a cuerpo hacia el frente, tiro y conjuro detrás. `Monstruo.camp` es el índice del
  campamento: al despertar uno (vista 13 a cielo abierto, 11 bajo tierra, 15 y 12 los de élite; el jefe sigue por su sala) o
  al recibir un golpe, todos los de su campamento se vienen con demora escalonada. `__vistaVieja` vuelve a la vista de 8 y
  al contagio de antes. El grupo de bienvenida de un héroe nuevo (`primero`) son 2. Un `Spawn` sin `grupos` (casas, lo
  viejo) sale como antes. Medida: `t1002_presupuesto.cjs <etiqueta> [otra]` entra a las 89 zonas con monstruos y suma
  cuerpos, experiencia y élites (el dado de `poblar` es al azar por sesión: por zona hay ruido, vale el total).
- **Lugares de los exteriores** (`exterior`, `escenasLugares`, `gargantaDe`, `Constructor.racimos`). Antes de regar nada,
  con azar propio, se eligen tres o cuatro **claros** (radio 9 a 13, 4 en mapas de más de 12 000 celdas), el **hito** del
  acto (`acto_hito`, radio 6) y, si la zona tiene jefe, su claro (radio 12 a 14, sin escena). `z.lugares` y `z.claros` (no se
  guardan): `Constructor.poner` no deja caer en un claro nada que no sea plano o de capa `escena`, `horror` o `jefe`. Cada
  claro lleva su **escena** (caravana, guarida, altar, patíbulo) armada contra el fondo (del lado contrario al centro del
  mapa) en arco, con su cofre, y el medio libre para el campamento (que pone `acampar`: la escena ya no trae guardia). Una
  **senda** reservada sale de la celda de camino más cercana hasta cada lugar y la más larga lleva la **garganta** (dos
  frentes del borde que dejan 5 celdas por unas 10). Lo disperso va en **racimos** (3 a 6 piezas de la misma fila del tema,
  9 celdas entre racimos), lo grande a la mitad, las matas solo como falda (a 2 celdas de algo que bloquea), el borde de
  árboles a 2 celdas del filo. Cada claro tiene nombre (`NOMBRE_LUGAR`) y `historiaPaso` lo anuncia la primera vez que se
  pisa. `__sinLugares` vuelve al riego de antes.
- **Bajo tierra** (`mazmorra`, `cavarCueva`, `tamZona`). Mazmorras de obra: `tamZona` les suma 4 baldosas por lado si hay
  jefe y 2 si no (islas y casas no), salas de 4 a 6 baldosas (una cada 80), una **sala mayor** que se pone primero (6 a 7 x
  5 a 6 con dos filas de columnas; con jefe es su sala, de 8 a 10 baldosas) y pasillos siempre de doble ancho. La entrada es
  el cuarto más lejos de la mayor y el jefe se une al final de la cadena. Cuevas: cámaras de radio 9 o más, una gran
  caverna a media cadena (15), la del jefe 17,5, túneles de 3,7. En salas y cámaras el medio queda libre (`z.claros`: lo que
  adorna va en una franja de 3 celdas contra el muro o la roca; las matanzas entran, a 5 a 8,5 del campamento).
  **Ruedo del jefe**: 10 anillos reservados alrededor de donde sale antes de decorar; los estorbos de su arena, las rarezas
  y el tesoro van por fuera (`fuera`), y `curarAdornos`, `ambientarVida` y `ambientarHorror` lo respetan. `__salasViejas`
  vuelve al trazado de antes (ojo: cambia el tamaño). Excepciones a propósito: las islas sobre el vacío (abismo, islas de
  la Corona) y las casas.
- **Pruebas**: `node juego/herramientas/t1000_espacios.mjs [etiqueta] [semillas]` genera las 96 zonas SIN navegador (Vite
  como cargador de módulos, 3 semillas, unos 40 s) y mide por familia arena, arenas de 120, campamentos en arena, adornos
  por pantalla, montados, piso legible y el ruedo de cada jefe; falla si algo baja de `t1000_pisos.json` (`ANTES=<etiqueta>`
  imprime contra otra corrida, `ZONAS=1` cada zona, `SOLO=`). Las medidas están en `medir_espacios.mjs`.
  `t1003_mundos_fotos.cjs <etiqueta> [zonas]` (`VISTA=pc|pc1080|movil`) saca fotos en plena pelea en el campamento más
  grande, uno típico y el jefe o un élite, y `python3 juego/herramientas/t1003_lamina.py <antes> <ahora> [vista]` arma las
  láminas y los mapas de despeje en `/tmp/requiem-pruebas/mundos1`. `t920_adornos` compara los campamentos por cantidad y
  tipo (su sitio se asienta después de curar).

## Mundos, oleada 2 (20 nov 2026)

**Etapa A: que los campamentos se puedan jugar.** La oleada 1 dejó peleas de 6 a 10 cuerpos con el daño de cuando eran 3.

- **Simulador** `npx tsx juego/herramientas/t1010_campamentos.mts [--clases] [--niveles 1,5,10,20,35,50,65] [--semillas 6]
  [--zonas a,b] [--banderas __frenteViejo] [--diag] [--inicio] [--salida x.json] [--md x.md]`: el héroe típico de
  `balance.mts` entra de verdad a 4 zonas de su nivel (2 abiertas, 2 mazmorras) y las limpia con un jugador simple (va al
  más cercano, pega con su poder, poción al 45 %, no esquiva). Mide por pelea cuerpos encima, duración, pociones, vida
  mínima y muertes, y con `--diag` reparte el daño recibido por quién lo hizo (`__danoHeroe` en `danar`). `RAIZ=<otra
  copia>/juego` corre el mismo jugador contra otra copia del repo (el antes). Al morir vuelve a la entrada y deja ese
  campamento. Ojo: muertes por hora = muertes por baja x bajas por hora, y con campamentos se mata 1,3 a 1,5 veces más
  rápido. Con 6 semillas cada clase muere 0 a 10 veces por nivel: por clase es ruido, vale la media.
- **El frente** (`enFrente`, `rondar`, `topeFrente`, `ritmoFrente` en `juego/mundo.ts`; `__frenteViejo` lo apaga todo):
  contra el héroe entran cuerpo a cuerpo 2 a la vez en zonas de nivel menor que 4, 3 hasta el 12 y 4 después; un campeón
  vale por dos y van de a dos, **un solo bruto a la vez** (común o campeón: carceleros y gigantes de a tres eran lo que
  mataba a las clases de tiro en las Llanuras y el Trono Helado), el único siempre. El resto cierra un corro a 3 o 4
  casillas, ronda y entra cuando hay hueco. **Turnos**: entre el arranque de un golpe común y el siguiente pasan 1,2 a
  1,5 s (el bruto ocupa dos). **Andanada**: un tiro común cada 1,5 s (1,9 desde el nivel 24). Las maniobras (embestida,
  salto) son del que tiene turno. **Escolta**: en un campamento de élite el grupo que acompaña (`escolta`) es la segunda
  oleada: entra cuando un élite cae o baja de media vida, si le pegan o a los 15 s.
- **Bienvenida**: en zonas de nivel menor que 6 los campamentos juntan 2 o 3 grupos (4 a 6 cuerpos). Para un héroe de
  nivel 3 o menos, el campamento más cercano a la puerta por la que entra es de 2, el segundo de 2 grupos, y los de élite
  a menos de 40 celdas de esa puerta salen como comunes (`mansos`, solo en esa partida de `poblar`).
- **Atascos**: `buscarCamino` marca `parcial` si se acabó el presupuesto; `avanzar` busca entonces a fondo (20 000 nodos,
  con montículo, `caminoLargo`, una vez por cuadro) y sigue ese camino 2,5 s. `t1011_atascos_sim.mts [zonas|todas]
  [semillas]` es t995 sin navegador (todas las mazmorras en 30 s). El criterio de las dos pruebas ahora mira lo que falta
  por el camino de verdad, no en línea recta, y no cuenta al que hace cola detrás de otros.
- **Ruedo del jefe** (`asentarJefe`, al final de `generarZona`): 10 anillos libres garantizados. Si no los hay, quita el
  adorno suelto que estorba y, si el terreno no da, muda al jefe al punto con ruedo más cercano. En las islas del abismo
  el jefe tiene su isla mayor de 6 x 6 baldosas. `cabe` (lugares de los exteriores) mira también el medio del claro.
- Herramientas: `t1012_desglose.mjs` (de qué capa y pieza sale cada adorno y qué tapa el piso), `t1020_pieza_lab.mts <id>`
  (pinta piezas del catálogo sin servidor, con su huella y una persona de 75 puntos), `t1021_vistas.cjs` +
  `t1021_lamina.py` (vistas de cada lugar de una zona sin niebla ni pelea).

**Etapa B (en marcha).** Hecho: el borde de los exteriores va por **macizos** (`arb_macizo` en `catalogo/arboles.ts`: una
pieza de 9 x 3 o un nudo de 5 x 5 con silueta, cuatro especies), solo donde el vacío queda al norte o al oeste (**lo alto
atrás, lo bajo adelante**: un risco del borde con piso detrás va bajo); la orilla ya no lleva matas ni cascajo, la garganta
es de roca y hay dos viñetas como mucho. `__sinMacizos` vuelve a lo de antes. Piezas del relato horneadas y todavía sin
poner en el mundo (`catalogo/horror.ts`): `sed_cuerpo_seco`, `sed_brasa`, `ves_rastro`, `sed_sello_roto`. Hornear una pieza
suelta: `RELIEVE=1 GRUPOS=o SOLO=<id> npx tsx juego/hornear/hornear.mts && python3 juego/hornear/atlas_webp.py` (25 s).
- **Relatos por campamento** (`curarAdornos` paso 3b, capa `relato`, `__sinRelatos`): el único guarda una ofrenda a la sed
  (`sed_brasa` con cuerpos bebidos de rodillas), los campeones una última defensa (barricada, muertos del acto, charco),
  los comunes por turno el campamento que come (fogata, asador, muerto), los bebidos o solo el muerto; un rastro de sangre
  llega desde el frente. Cada cofre escondido tira un rastro hacia el centro del mapa con su muerto. En la zona de un
  guardián de los actos 1 a 5: el sello roto bajo el jefe y el paso de Vesperio (atril, hileras de velas, partitura).
  Los comunes van por turno castigo, fogata, castigo, bebidos. El **castigo** (`CASTIGO` por tema, a 9 a 12,5 del centro
  del campamento, contra el fondo) usa piezas horneadas que no salían en ningún mapa: árbol de ahorcados y empalados en el
  páramo, tumba abierta y doliente en cementerio y abadía, mesa de embalsamar y amortajados en catacumbas y cripta,
  vagoneta con sangre y mineros muertos en la mina, poste de cráneos en selva y templo, osamenta y jaula en la nieve,
  cerca de púas y doncella en el infierno, potro y jaula en santuario y fortaleza, y en los actos 6 y 7 la brasa fría con
  bebidos (canon: ahí tira el dios directo). Lo de alrededor del ancla no bloquea (se pisa) y nada del relato cae a menos
  de 6,5 celdas del centro de otro campamento (le quitaba el despeje). Cuesta 1 a 2 puntos de arena. Piezas sin usar: `_m_nousadas.mjs` (no se sube).
- **a3_selva** salía oscura: la zona lleva su propia `oscuridad: 0.24` (el tema selva sigue en 0,5 para el Manglar Negro).
  Brillo medio del mundo en las vistas de t1021 de 27 a 38 a unos 35 a 40 (el páramo da 30). El despeje ya no era el
  problema: arena 59 a 69 % y 6 a 8 campamentos de 9 a 11 en arena.
- **Lugares en el mapa** (`dibujarMapa` en `ui/juego_ui.ts`): cada claro visto lleva su rombo de hueso y en el mapa grande
  su nombre (el hito, rombo de brasa). Solo lo explorado. Los signos de salidas, piedras, cofres y altares se apartan
  antes que cualquier nombre, y una etiqueta que choca prueba arriba, abajo y a los lados antes de no ponerse (antes la
  piedra de viaje y los cofres caían encima de los nombres). Se mira con `MAPA=1 t1021_vistas.cjs`.
- **Nada montado** (`desmontar`, paso 5b de `curarAdornos`, `__montados` lo apaga): dos adornos cuyas cajas de sprite se
  pisan 55 % del más chico: queda el que pesa más (tag, estructura, relleno, macizo, garganta, jefe, horror, escondido,
  interactivo, columnas y las anclas del relato nunca salen; después escena, matanza y relato, viñeta, macabro, riego). Lo
  que no bloquea primero se corre a 2 a 6 celdas donde no pise a nadie; lo que bloquea sale (correrlo cerraba arena); la
  escena se corre pero no se desarma. Pueblos y casas no. Las cajas son `juego/src/mundo/cajas_sprite.json`, sacadas del
  manifiesto con `node juego/herramientas/t1013_cajas.mjs`: **correrlo después de hornear piezas nuevas** (sin caja una
  pieza no se desmonta). t1000 (3 semillas), exterior antes de la etapa B y ahora: montados 54 a 15 %, adornos por
  pantalla 55 a 48, arena 62 a 59 (el relato bloquea algo), piso legible 30 a 31; bajo tierra montados 35 a 6 %, adornos
  por pantalla 30 a 25 (cueva 32 a 29).
- **Puertas y cuellos** (`mazmorra`, solo las de obra; `__pasillosLargos` vuelve a la siembra de antes, `__sinPuertas` quita
  las jambas): tres de cada cuatro salas nacen junto a otra (a 1 o 2 baldosas, centros alineados), y entre dos salas a 2
  baldosas o menos el paso es de una baldosa de ancho. Donde un cuello de una baldosa entra a una sala van dos braseros o
  antorchas del tema a los lados, contra el muro (capa `umbral`, no se quitan ni se desmontan). Baldosas de pasillo por
  enlace (93 mazmorras x 3 semillas): mediana 3,3 a 2 (las de doble ancho cuentan 2), p90 8,7 a 3,75. t1000 obra: arena
  57 a 60, campamentos en arena 77 a 83, adornos por pantalla 25 a 33. Medida: `juego/herramientas/_m_pasillo.mjs` no se
  sube (los `_m_` están en .gitignore): contar `suelo && !sala` por enlace en `mazmorra`.
- **Puesta en escena del jefe** (`curarAdornos` 3b, `FOCO_JEFE` y `BRASERO_JEFE` por tema, `__sinEscenaJefe`): de espaldas
  a la entrada más cercana, al borde del ruedo (12,5 a 19 del jefe), su asiento (trono, altar, ídolo, púlpito, mausoleo;
  si no cabe, un trono en ruinas o un relicario) con capa `jefe`, y hasta cuatro braseros del tema a los lados (no en el
  eje de la entrada) que cierran la arena en luz. Donde el anillo de 12 a 19 no tiene sitio (lo llenaban el tesoro del jefe,
  los hitos de la sala y el riego: a3_inundadas, a4_grieta y a7_boveda según la semilla) va `asientoForzado`: el punto más
  de espaldas a la entrada (hasta un coseno de 0,45) a 13 a 19 del jefe, sobre piso que se alcanza y sin roca, muro ni agua;
  saca solo lo suelto que pisa (nunca tags, cofres, escena, umbral ni relato) y muda el tesoro que estaba ahí a los costados
  del asiento (es su botín). `__sinAsientoForzado` lo apaga. Las cuevas y minas llevan `cue_antorcha` (antes `mon_brasero`,
  de monasterio). 93 de 93 jefes con asiento en 3 semillas y unos 72 braseros por semilla (`_m_asientos.mjs`, no se sube).
  El ruedo sigue en 10.
- **Hitos de los actos 1 y 2** (`acto_hito` en `catalogo/hitos_acto.ts`, `HITO_ZONA` en `zona.ts`; el armado de los cuatro
  nuevos en `catalogo/hitos_mayores.ts`, rehechos el 21 nov 2026 porque los primeros eran primitivas sueltas: Rick vio el
  obelisco como un bloque con un disco amarillo y dos óvalos de arena planos). Se suman a la cruz del páramo y el coloso de
  las dunas, misma huella 4 x 4 (2,4 veces). Lo alto va atrás (-x -y) y el relato adelante (+x +y), que es lo que ve la
  cámara; una persona mide unas 31 unidades adentro. **Campanario de Santa Oria** (camposanto): torre de sillares
  (`abo_sillar_grueso`) partida en diagonal hilada por hilada (`muroRoto`), vanos ojivales con su moldura, puerta vencida,
  contrafuertes, hiedra, vigas quemadas del bastidor, derrumbe hacia adelante con un paño entero caído y el pináculo, y la
  campana tumbada y rajada (`campana`, perfil de verdad, bronce con verdín `hit_bronce_verdin`) con su yugo partido, la soga
  enrollada y cuervos. **Roble de las sogas** (bosque): tronco de masa con contrafuertes de raíz y musgo, cinco brazos
  (`ramaM`), el hueco al camino, tres sogas (una cortada con cintas), un muerto que nadie bajó (`muneco` con `colgado`:
  ojo, `colgado` baja la figura 21 sin escalar), el banquillo pateado, el cerco de piedras con nombres raspados y velas.
  **Pozo del Oasis Muerto**: estrado de dos gradas, brocal de sillares con la albardilla gastada por las sogas, cabria de
  piedra con viga, polea y cadena, cubo volcado, abrevadero partido con arena, palmeras secas (`palmaSeca`) y una caída,
  ánforas rotas, osamenta de camello y el fondo del oasis en barro seco en placas (`hit_barro_seco`) hundido en la arena.
  **Obelisco del sol** (Ruinas): estrado de tres gradas de sillares, muñón con glifos y la rotura cavada (`resta` con
  `des2_piedra_pulida`: la cara rota sale lisa), el sol de bronce con ombligo de oro al que le falta un rayo, la aguja caída
  en dos tramos con el piramidión dorado al final, dunas de masa arrimadas (`duna`) y el saqueador con el rayo en la mano.
  Hornear: `RELIEVE=1 GRUPOS=o SOLO=acto_hito ...` (13 s) y después `t1013_cajas.mjs`. Lab:
  `t1020_pieza_lab.mts "acto_hito:a1_campanario+a1_roble+a2_pozo+a2_obelisco"` (láminas en
  `/tmp/requiem-pruebas/mundos3/hitos`). En el juego: `juego/herramientas/_m_hitos_vista.cjs <etiqueta> [zonas]` (no se sube;
  `DX`, `DY` ponen al héroe respecto del hito; ojo: con el héroe detrás, el hito se pinta al 45 % como todo lo alto).
- **Desvíos de los mundos abiertos** (`DESVIO`, `trazarDesvio`, `senderoDesvio` y `vestirDesvio` en `zona.ts`, `__sinDesvios`):
  en los seis exteriores de los actos 1 y 2, un claro chico (radio 4) escondido contra el borde (puntúa el vacío cerca, doble
  al norte y al oeste: detrás de los macizos) a 10 a 34 del camino, lejos de salidas, lugares y el centro. Un sendero propio
  lo une a la celda de camino más cercana, reservado de ancho 2 que se angosta a 1 cerca del claro, bordeado de matas bajas y
  con un cuello de dos peñas (o cruces) que deja pasar de a uno. Al fondo lo que se ve de lejos (la capilla del caminante, el
  nicho de las cintas, la linterna de los muertos con el ángel, la última palmera viva, el obelisco del aguador, el pórtico del
  vigía), el relato del tema y el primero de los dos cofres escondidos de la zona (no suma botín; `lejos` se sigue llamando
  igual para no mover el azar). Es un `Lugar` con `papel: 'desvio'`, `nombre` y `relato`: `historiaPaso` anuncia los dos al
  pisarlo y el mapa lo marca como lugar visto. Ningún campamento a menos de 16. Azar propio, sin tocar pisos. 18 de 18
  (6 zonas x 3 semillas) con cofre alcanzable (`_m_desvios.mjs`, no se sube). t1000: la arena no se mueve (exterior 57).
  Fotos: `_m_desvio_vista.cjs` (no se sube) en `/tmp/requiem-pruebas/mundos3/desvios`.
- **Paredes de bajo tierra** (paso 5a de `curarAdornos`, `vestirParedes`, `PARED_TEMA`, `RINCON_OBRA`, `RINCON_CUEVA`,
  `__sinParedes`): bajo tierra se sentía vacío y el medio de las salas es para pelear, así que se viste el muro de atrás
  (norte u oeste, el que se ve) y los rincones. Por tema: cadenas, candeleros de pared, hornacinas con velas, placas, frescos,
  tumbas cavadas, momias, raíces (cripta, catacumbas, abadía), canopos y momias de pie (tumba), algas, nasas y cruces de
  marinos (catedral ahogada), estandartes y pertrechos (santuario, fortaleza), oro (celestial), runas y reliquias (abismo),
  cristales y congelados (hielo), puntales y herramientas (mina), huesos y raíces (cueva); en los rincones velas, osarios y
  telarañas, y al pie de algunas columnas lo mismo. Lo largo usa su variante `_der` contra el muro oeste. Nada bloquea ni
  ocupa (se pasa por delante, como por delante de una antorcha): la arena no baja. Va solo donde la huella entera toca el
  muro, con paso delante, fuera de pasillos (ancho 6 o menos), puertas, el medio de las salas y el ruedo del jefe, sin pisar
  la caja de otro sprite (lo de pared, que no tiene caja, a 2,5 celdas de otro adorno). Capa `pared`: `desmontar` no la muda
  (la saca si pierde). Azar propio. 17 piezas por mazmorra (`_m_paredes.mjs`, no se sube). t1000 (3 semillas), antes y
  ahora: obra adornos por pantalla 29 a 35 (p90 40 a 44), cueva 31 a 38 a 40, montados obra 9 a 7 y cueva 8 a 5 a 6, arena
  igual (obra 56, cueva 40). Ojo: la medida no cuenta como adorno lo que tiene `pared`, `muro` o `nichos` en el id (las
  cadenas, los candeleros de pared y las momias se ven pero no suman). El tope de `propsPant` de obra en `t1000_pisos.json`
  pasó de 36 a 46.
- **Entrega 2 revisada (21 nov 2026)**: hitos rehechos, asiento de los 93 jefes (3 semillas), un desvío por exterior de los
  actos 1 y 2 y paredes vestidas. Pasaron t1000, t1001, t1011 (0 atascados de 2504), t855 (0 distintas), t370 (288, 0
  malas), conectividad 20 (1920 conectados), t440, t450 y t500. Flojo todavía: el sendero del desvío se lee poco (se
  reserva y lo bordean matas, pero el piso no cambia), la obra queda en 35 adornos por pantalla (meta 40) y las fotos de
  t1021 de los jefes salen con la pelea encima (los jefes despiertan).
- **Nichos secretos** (`mazmorra`, solo las de obra, `__sinNichos`): una o dos baldosas que se abren en el muro de atrás
  (norte u oeste) de una sala que no es la de entrada ni la del jefe: el muro lo tapa desde el medio y la boca va sin luz.
  Adentro un cofre noble (`escondido`, con su rastro de sangre hacia el centro como los de afuera), huesos y velas. El
  cofre va al final de `mazmorra` para no mover el azar de lo de antes. 52 nichos en 31 mazmorras (semilla 12345), todos
  alcanzables (`_m_nichos.mjs`). Ojo: el piso nuevo cambia el azar de los muros y lo que sigue: obra arena 58 a 56 y
  adornos por pantalla 33 a 29 (grupos de monstruos 968 a 976, campamentos 484 a 475 en 3 semillas).

## Mundos, entrega 3 (21 nov 2026)

Rick: "haz todo lo que falte, lo que quedó flojo y lo que falta de los actos 3 al 7, no quiero nada flojo".

- **Sendero de los desvíos** (`vestirDesvio`, `__sinSendero`; piezas en `catalogo/senderos.ts`): el camino del mundo se
  pinta por baldosa y el sendero es de una o dos celdas, así que va por piezas planas a lo largo de la traza: `sendero_paso`
  (2 x 2, plano) un tramo pisado por celda y media con su rumbo (`<fam>_<x|y|d|e>[2]`: el material del piso del tema más
  oscuro, huellas de ida y vuelta, y lo de cada tierra: pasto aplastado, losas hundidas, rizos de arena, tablones sobre el
  barro, nieve sucia, basalto y brasas apagadas, tablas de naufragio con conchas, mármol con filete de oro), las piedras del
  borde (`<fam>_piedras`) cada cuatro puntos de la traza, y `sendero_mojon` (1 x 1) en la boca donde deja el camino (montón
  de piedras con trapo, estela con cruz, piedras con cuerno, estaca con cráneo y plumas, piedra rúnica, púa con cráneo y
  cadena, remo con farol, tambor de columna). `FAM_SENDERO` da la familia por tema. Azar propio (`rs`). Lab:
  `t1020_pieza_lab.mts sendero_paso,sendero_mojon`; en el juego `SENDA=1 _m_desvio_vista.cjs` pone al héroe en medio del
  sendero. Ojo: registrar cualquier pieza nueva en el catálogo cambia el armado de algunas zonas (a4_picos lo mostró con una
  pieza vacía de prueba); no es azar de sesión (t855 da igual), pero mueve objetos. Los pisos no cambian.
- **El roble con luz**: un farol colgado del brazo que mira al camino (jaula de hierro, vidrio que es luz y llama) y tres
  velas vivas en el labio del hueco. `robleSogas` devuelve escena con `resplandor` (ojo: en unidades ya agrandadas 2,4 veces,
  el resplandor no pasa por `conEscala`), y el juego le da su luz (`fuenteDe`).
- **Pozo y obelisco sin manto**: se sacó el disco de arena de debajo (se gastan los mismos números del azar para no mover lo
  demás); solo quedan lenguas de arena arrimadas a las gradas, con el material del piso (`arena`, no `des2_arena`). `duna`
  ahora recibe el material (nieve, ceniza).
- **Obra más vestida** (`vestirParedes`): el rastro al pie de lo que cuelga (`__sinPieMuro`: huesos bajo las cadenas, cera y
  velas bajo el candelero, lo que se les deshizo a las momias), los refugios (`__sinRefugios`: contra el muro norte u oeste de
  algunas salas, el jergón, sus velas, el taburete volcado y los huesos del que esperó; no en celestial, ahogada ni infierno,
  8 por zona como mucho, a 14 celdas), las paredes de la obra más juntas (2,8 en vez de 3,6; `__paredRala` vuelve a lo de
  antes) y los pasillos de 4 a 6 de ancho con lo plano de pared (lo suelto no). t1000 obra: adornos por pantalla 35 a 38
  (p90 44 a 49), montados 7 igual, arena 56 a 57. No llegó a 40: los muros que se ven están llenos y la medida no cuenta lo
  que tiene `pared` en el id.
- **Hitos de los actos 3 a 7** (`catalogo/hitos_lejanos.ts`, `HITOS_LEJANOS`, filas nuevas en `HITO_ZONA`): uno por mundo
  abierto, con el oficio de `hitos_mayores.ts` (de ahí se exportan `campana`, `duna`, `ramaM`, `mezV`, `muroRoto`...). Ojo con la
  escala: lo que es de tamaño de mundo (`cadaver`, `esqueleto`, `calavera`) va a 0,45 adentro de un hito (se agranda 2,4), y lo
  que corre a lo largo de la diagonal x = y se ve de punta (vertical) en pantalla: lo largo va sobre x = -y.
  Tambor de Yhuantl (a3_selva: terraza de tres gradas, ceiba con raíces que la agarran, tambor de tronco con cuero en zigzag y
  manos de sangre, mazas de fémur, tambores chicos, ofrendas, braseros), barco de Ama (a3_pantano: casco de tablones por
  cuaderna con el boquete y las cuadernas al aire, mástil partido, vela en jirones, Ama tallada en la proa, su nombre en la popa,
  el manglar que lo atraviesa, farol), puerta de los jarls (a4_picos: dos piedras con la sierpe de runas frías y el dintel, muro
  de escudos con lanzas, cuerno, el último de guardia), gigante del glaciar (a4_gigante: frente de hielo con seracs, la cabeza
  con el aro de hierro y los ojos de escarcha, el brazo con el hacha clavada, la escala, picas, trineo y farol de los que
  quisieron sacarlo), yunque de Sahrim (a5_llanuras: plinto, yunque de perfil con cuerno, la hoja al rojo, tenazas, martillo
  caído, cadenas a cuatro bolardos, escoria viva, herreros), crisol volcado (a5_rio: pórtico con polea y cadena cortada, crisol
  en su cuna, chorro y canaleta al molde del sello), campana de la marea (a6_costa: mástiles en A, campana con percebes y algas,
  la soga del badajo que se va al agua, bote volcado, ahogado en la red, barriles, farol), Abadesa de la Sal (a6_arrecife:
  estatua velada de sal con la campanilla, peregrinos de sal de rodillas, costillar de ballena con coral, luz del mar),
  campanario ladeado (a6_barrio1), coro de nueve campanas enterradas (a6_barrio2), escalera de los siete (a7_cielo: sube hacia
  la izquierda y se corta en el aire, baranda de oro, seis marcados bebidos, el bastón y el manto del séptimo al pie) y cáliz de
  Aun-Saar (a7_jardin: cáliz de oro seco con corona de puntas, seis suplicantes de mármol, árbol de oro muerto). Todos con su
  `resplandor` menos la puerta. Lab: `t1020_pieza_lab.mts "acto_hito:a3_tambor+..."` (láminas en `/tmp/requiem-pruebas/e3`);
  en el juego `DX=7 DY=7 _m_hitos_vista.cjs <etiqueta> <zonas>`.

- **Entrega 3 revisada**: pasaron t1000 (exterior arena 57 a 59, obra 56 a 57, montados exterior 16 a 18 por el corrimiento de
  a1_bosque, a1_cementerio y a4_picos), t1001, t855 (0 distintas en 192), t370 (288, 0 malas), t440, t450, t500 y
  conectividad 20 (1920). t1011 da 1 o 2 atascados de unos 2500 en cada corrida, igual que en cc59d12 (a1_mina1, un zombi
  pegado a 3 de Thor): ya estaba, no es de esto. `MAPA_V` sigue en 3: los pisos no cambiaron, solo objetos.

## Mundos, entrega 4 (21 nov 2026)

- **El azar de las casas iba adentro de un `REGISTRO.find`** (las salidas `casa` de los exteriores): una tirada por cada pieza
  del catálogo hasta dar con la casa, así que registrar cualquier pieza nueva corría el azar de todo lo que venía después
  (a1_bosque, a1_cementerio, a4_picos). Ahora se tira una vez. Nada de `r()` adentro de un callback de `find`, `filter` o
  `some` sobre el catálogo. Prueba: `node juego/herramientas/t1014_catalogo_azar.mjs [semilla]` genera las 96 zonas con y sin
  una pieza de más y falla si alguna cambia. El arreglo movió una vez las zonas con casa (los pisos no).
- **Desvíos de los actos 3 a 7** (filas nuevas en `DESVIO`): el tambor callado (a3_selva), el embarcadero de los que esperaban
  el barco de Ama (a3_pantano), el vigía del jarl (a4_picos), el refugio del cazador (a4_glaciar), la forja del desertor
  (a5_llanuras), la orilla de los que cantaban (a5_rio), la caleta de las viudas (a6_costa), la perla del buzo (a6_arrecife),
  el patio del sacristán (a6_barrio1), el altar de la pescadora (a6_barrio2), el último descanso de los siete (a7_cielo) y
  los que se abrazaron (a7_jardin). Cada uno con lo que se ve de lejos, su cuello, su relato y su sendero (`FAM_SENDERO`). En
  los mundos angostos (el Paso del Glaciar) `trazarDesvio` da una segunda vuelta más floja solo si la primera no dio (así no
  mueve los de antes). 36 de 36 con cofre alcanzable en 3 semillas (`ZONAS=... _m_desvios.mjs`, no se sube).
- **Relatos de los actos 5 a 7**: el muerto de cada tierra (`MUERTO`: quemados de la fragua, ahogados de Ysmeral, bebidos
  del dios; antes era el soldado de la fortaleza en todas partes), la fogata (`FOGATA`: la pira del acto 5, el brasero
  blanco del 7) y lo de al lado (en el 6 la cesta de pescado, en el 7 un bebido sentado: sed, nunca hambre). Castigos nuevos:
  selva (la jaula con el preso, el poste de cuernos, el muerto tribal y las estacas con cráneos), nieve (la horca con su
  ahorcado, el congelado, el trofeo de escudos y la jaula), infierno (los empalados, el desollado, la charca de sangre y la
  doncella) y la costa de Ysmeral (la red llena de huesos, los ahogados enredados y contra el ancla, el pescado podrido).
- **Trampas con intención** (oleada 4; `ponerTrampas` al final de `generarZona`, azar propio, capa `trampa`; piezas en
  `catalogo/trampas.ts`; lógica en `actualizarTrampas` y `volcarBrasero` de `juego/mundo.ts`; `__sinTrampas` apaga las dos).
  Losas de púas (`trampa_puas`) en los pasillos de la obra, 2 a 4 por mazmorra, lejos de entradas y del ruedo: saltan con
  quien las pise (héroe 5 % de su vida, monstruo común 30 %, élite 12 %, jefe 4 %; 2,4 s de respiro). Brasero flojo
  (`trampa_brasero`, tag `volcar`) delante de uno de cada dos campamentos de obra (no en el agua ni en el cielo): de un clic
  se vuelca hacia el lado contrario al héroe y deja una lengua de fuego de 4 celdas que quema 6 s (al monstruo 6 % por medio
  segundo, al héroe 3 %). Barriles de aceite (`com_barril_explosivo`, el `romper` de siempre) delante de los campamentos de
  afuera y de las minas. Grietas que respiran (`trampa_grieta`) en el acto 5: quieta de 4 a 6 s, aviso 1 s, erupción que
  quema al que esté encima (héroe 6 %, monstruo 35 %). Lazos (`trampa_lazo`) en la selva: agarran al primero que pisa el aro (héroe 1,1 s, monstruo
  3,5 s) y quedan saltados. Nada se guarda (el estado vive en `dato`). Prueba en el juego: `_m_trampas.cjs <etiqueta> <zonas>`
  (no se sube): pisa las púas, el lazo, mira la grieta y vuelca el brasero con un monstruo delante.
- **Hitos rehechos tras la revisión**: el gigante del glaciar ahora es un cuerpo atrapado (pecho, hombros, el brazo derecho
  afuera con el hacha, el izquierdo comido por el hielo, cara de carne helada con cuencas hondas y barba de carámbanos,
  melena en mechones) en un glaciar de cristales (`cristal`: prismas de seis caras con punta, cantos duros) con la losa
  rajada; el yunque y el coro de campanas más grandes; el campanario con el campanario más alto y la campana a la vista entre
  los arcos; el tambor de Yhuantl con el arco de la llamada (dos postes pintados con cráneos y plumas, el travesaño con
  cráneos y tamborcitos), la pintura verde que brilla en el tambor, fuego más alto y su luz más grande.

- **Entrega 4 revisada**: t1000 (exterior arena 59 a 57, obra 57 a 55 con los braseros y las púas, montados obra 7 a 9,
  adornos por pantalla obra 38 a 39; el ruedo de a6_arrecife bajaba a 8 por el desvío nuevo: en los actos 3 a 7 el desvío va
  a 14 celdas más del claro del jefe), t1014 (96 iguales), t1011 (1 de 2545, el de siempre), t1001, t855 (0 de 192), t370
  (288, 0 malas), t440, t450, t500 y conectividad 20 (1920). t1010 (niveles 35 y 50, 3 semillas, contra cc59d12): muertes por
  hora 8,5 a 6,2 y 0 a 0, pociones por 100 bajas 16,3 a 17,4 y 9,3 a 5,9: dentro del ruido. El daño de las trampas al héroe
  quedó en 5 % las púas y 6 % la grieta (con 7 y 10 % el nivel 35 subía).

## Mundos, entrega 5 (21 nov 2026)

Rick mandó dos capturas: "mira como salen cofres y otros assets como debajo de las paredes" (un cofre metido en el muro de
atrás de una mazmorra de damero y sillares, y mesas de embalsamar con su muerto contra el muro de una cripta, con la pared
pintada encima).

- **La causa no era solo dónde se ponían las cosas**: un muro de 5 x 1 se ordenaba entero con la profundidad de su punta de
  adelante (`prof` = la celda de más x + y), así que todo lo que estaba delante de sus cuatro celdas de atrás se pintaba ANTES
  y el muro lo tapaba: cofres, jergones, braseros de las puertas, lo que viste las paredes, el castigo y los relatos contra el
  muro (y al héroe, que por eso hacía translúcido el muro). Medido con `t1015_tapados.mjs` (3 semillas, punto por punto con
  las máscaras de los atlas, sin contar la sombra horneada ni el escombro, que es del muro): 1.660 adornos tapados (1.587 en
  las mazmorras, el 15 % de los adornos de bajo tierra, 66 en los pueblos), por capa pared 850, umbral 232, interactivo 185
  (cofres, urnas, barriles), riego 160, sin capa 116, y menos macabro, vida, horror, escondido, relato y jefe. Por pieza
  encabezan el jergón (218), las vasijas, los barriles, las cadenas de pared, las velas y los braseros.
- **Franjas** (`franjasDe` en `render/escena.ts`, `__murosEnteros` vuelve a lo de antes): todo lo largo (el lado largo de 3 o
  más y el corto de a lo sumo la mitad: muros, empalizadas, sarcófagos de 3) que no se mece, no arde, no es ancla de salida ni
  se pisa por dentro se pinta en franjas de 16 puntos, una por celda a lo largo del eje largo, cada una con la profundidad de
  su celda (un pelo menos, para que lo de la celda de delante gane el empate); las de las puntas llegan al borde del cuadro
  con la sombra. Lo alto con bruma también. El muro se vuelve translúcido solo si la franja que tiene al héroe está delante de
  él (antes, con el héroe delante de la punta de atrás de un muro, el muro entero se aclaraba).
- **Nada metido en un muro** (`despegarDeMuros` al final de `generarZona`, sin azar, `__pegadosAlMuro` lo apaga): (1) lo
  suelto cuya huella pisa la de un muro (la esquina a inglete va al final y caía encima de las velas, los huesos y los
  braseros de los rincones) se corre de 1 a 2 celdas hacia la sala, a piso libre; si bloquea o no hay sitio, sale. (2) Lo que
  no está metido pero cuyo dibujo cae bajo una franja de muro que se pinta después (lo tendido y ancho que pasa de su huella:
  un crucifijo caído, un estandarte, una pila de cadáveres que se ordena por su borde de atrás) se mide con su caja
  (`cajas_sprite.json`) contra las franjas del muro (`franjasMuro`, con `cajas_muro.json`, que ahora también escribe
  `t1013_cajas.mjs`) y se corre o sale. Lo que bloquea solo se corre a piso libre con anillo libre; el asiento del jefe va más
  lejos si hace falta (`PASOS_LEJOS`) y nunca sale. Lo que tiene `tag` no se toca (salvo urnas y barriles, `romper`, y los
  restos), ni el escombro (es del muro; correrlo cerraba pasos en la cuenta estricta de t370), ni la jamba de una puerta (`umbral`) si
  no tiene a dónde ir. En 3 semillas: 352 corridos y 76 quitados.
- **Nichos secretos que se leen**: el cofre iba al medio del nicho y quedaba detrás del muro de la sala de al lado (bien
  ordenado, pero se leía como un cofre atravesado por la pared). Ahora va contra la boca, del lado que se ve desde la sala
  (la cámara mira a -x -y), con los huesos y una vela al fondo, dos velas a los lados de la boca (luz tenue que la marca) y el
  rastro de sangre de siempre. `__nichoViejo` vuelve al cofre del medio.
- Resultado de `t1015_tapados.mjs` (96 zonas x 3 semillas): de 1.660 (antes, `ENTEROS=1 BANDERAS=__pegadosAlMuro,__nichoViejo`) a 0.
  Uso: `node juego/herramientas/t1015_tapados.mjs <etiqueta> [semillas]` (`SOLO=`, `RECORTES=16` los peores pintados con los
  atlas de verdad en `/tmp/requiem-pruebas/tapados/<etiqueta>/recortes`, `NICHOS=6` cómo se ve cada nicho, `ENTEROS=1` el
  orden de antes, `BANDERAS=`). Falla si queda alguno. En el juego: `t1016_tapados_fotos.cjs <etiqueta> [zonas]` (elige
  nichos y lo que está contra el muro en la corrida de ahora y la del antes vuelve a los mismos sitios con
  `BANDERAS=__murosEnteros,__pegadosAlMuro,__nichoViejo`) y `python3 juego/herramientas/t1016_lamina.py antes ahora`
  (`/tmp/requiem-pruebas/tapados/fotos`).
- **Losa de púas que avisa**: dos manchas de sangre vieja corridas a lo largo del paso (`gore_sangre_seca` y `cri_sangre_seca`,
  planas, `__puasLimpias` las quita) y las puntas de acero que destellan de a una cada 2,6 s, con un brillo frío que respira
  en las 16 (`brilloPuas` en escena.ts, `__puasMudas`).
- **Desvíos de los actos 3 a 7 lejos de bocas y casas**: `trazarDesvio` pide 38 celdas al punto de una salida `abajo` o `casa`
  (las bocas y las casas son grandes y van al norte de su punto) y 26 a las del borde; si no da, 28 y 14, y una tercera vuelta
  con 22 (el Paso del Glaciar). Los de los actos 1 y 2 no cambian. 36 de 36 con cofre alcanzable; la distancia del claro al
  borde de la boca o la casa más cercana va de 20 a 94 (antes de 19 a 74, con varios en 19 a 21).
- **Gigante del glaciar con cara de viejo jarl** (antes se leía de simio: cara ancha, hocico chato, cabeza hundida entre los
  hombros): cuello que la levanta, cabeza más alta que ancha, frente alta, cejas finas, pómulos, nariz larga y recta en su
  propia masa, mandíbula angosta, bigote y barba blanca que baja por el pecho y se congela en carámbanos, y la melena larga
  que cae por la espalda y los hombros. Horneado con `SOLO=acto_hito`.
- Pruebas: t1000 (exterior arena 57 a 56, obra 55 a 54, montados obra 9 a 8, adornos por pantalla obra 39), t1014 (96
  iguales), t1011 (1 o 2 de unos 2500, el de siempre), t1015 (0 tapados), t1001, t855 (0 de 192), t370 (288, 0 malas: la primera
  corrida dio 6 porque el escombro del frente se corría hacia la sala y su ocupado, que t370 cuenta como muro, cortaba un
  pasillo; el escombro ya no se mueve), conectividad 20 (1920), t440, t450 y t500. `MAPA_V` sigue en 3 (los pisos no cambian).
  Flojo: el destello de la losa es chico (5 puntos, a propósito: se nota si se mira) y el gigante en el juego no entra entero en
  la pantalla de 720 con el héroe al pie (mide 464 puntos).

## Mundos, entrega 6 (21 nov 2026)

Rick: "Acomodá lo flojo, quiero perfección." Lo que quedó flojo de la entrega 5 y un recorrido por las 96 zonas.

- **Hitos que entran en 720** (`exterior` y `conectar` en `zona.ts`, la cámara en `dibujarMundo` de `escena.ts`). Con el héroe
  al pie 17 de 72 puestos se cortaban arriba (el gigante 46 puntos, la escalera de los siete 119, el tambor de Yhuantl 299
  porque la selva lo tapaba y no había desde dónde mirarlo). Tres cosas: (1) el hito mira a +x +y y ahora necesita su
  **explanada** delante (`frente`: piso a 8 celdas por la diagonal con radio 6, o 7 con radio 4, y lejos de las bocas y casas);
  queda reservada como claro y lo que bloquea y cayó ahí después sale (`desmontarFinal`). Después de los claros no se tira
  más `rl`, así que no mueve otro lugar. (2) El hito se iba entero en 1 de cada 10 zonas (`destapar` y `conectar` lo partían
  para abrir paso): `destapar` lo saca solo si no hay otra cosa y en `conectar` pesa 450 (más que el vacío). 0 sin hito en
  18 zonas x 30 semillas. (3) **La cámara sube** frente a un hito lo justo para que entre entero, a lo sumo 150 puntos (o 0,48
  del medio alto visible): el héroe queda en el tercio de abajo, nunca bajo el HUD (`hitosDe`, `__hitoCortado` lo apaga). No
  se achicó ninguna pieza: siguen monumentales. `__hitoViejo` vuelve a la colocación de antes. Prueba:
  `t1030_hitos_pantalla.cjs <etiqueta> [zonas] [frente,izq,der,detras]` (falla si alguno se corta; 72 de 72 enteros, el
  héroe baja hasta 453 de 648 con la escalera y el tambor). Ojo: la explanada y el paso que rodea el hito abren alguna
  baldosa distinta a cielo abierto: **`MAPA_V` pasó a 4** (se pierde solo la niebla).
- **La ventana de lo alto** (`render/recorte.ts`, `__alfaViejo` lo de antes): con el héroe detrás, lo alto que lo tapa ya no
  baja entero a 0,45 (el hito quedaba como un fantasma): se abre un óvalo de 76 x 100 puntos del dibujo alrededor del pecho,
  con un velo de 0,26 de la pieza en el medio y el borde a escalones de un octavo tramados en Bayer 4 x 4, pegado a la grilla
  de la pieza. Se abre y se cierra en 0,25 s por pieza. Los muros en franjas solo abren las franjas que están delante del
  héroe. El relieve de la luz avanzada va a media fuerza en la pieza abierta (`relieveDe` en assets.ts).
- **Obra: 40 adornos por pantalla** (t1000, antes 39). La medida cambió y es más justa: `DECO` en `medir_espacios.mjs` cuenta
  lo que una capa de adorno puso aunque su id diga pared, muro o puerta (cadenas y candeleros de pared, momias de pared, la
  pared de carne, los santuarios, que caían por el `rio_` de `com_santuario_`), y lo que cuelga de la pared y su rastro al pie
  no cuentan como montado. `MEDIDA_VIEJA=1` vuelve a la cuenta de antes (con ella la obra queda en 39: lo que suman los faroles y los refugios
  del fin lo pierde `desmontarFinal` al sacar lo que estaba montado). Con intención: **vías alumbradas** (`alumbrarVias`, `__viasOscuras`): en las minas un farol de mina cada 8
  a 11 celdas donde había una piedra de la orilla del túnel, y en las galerías sin túnel faroles al pie del muro de atrás
  cada 9 a 12 celdas (no bloquean, capa `pared`); y **refugios del fin** (`FIN` en `vestirParedes`, `__sinRefugiosFin`):
  donde no había refugios, el cielo (el bebido sentado o de rodillas con sus velas), lo ahogado (el marino con su nasa o el
  pescado) y el infierno (el desollado o el calcinado con velas en calaveras). Montados obra 8 a 4, arena 54 igual.
- **Nada montado al final** (`desmontarFinal`, sin azar, al final de `generarZona` antes de las esquinas; `__montadosFinal` lo
  apaga): `desmontar` no veía lo que se pone después (trampas, asiento del jefe), lo de la pared (sin caja: ahora
  `cajas_deco.json`, que escribe `t1013_cajas.mjs`) ni los pares que pesan lo mismo (urna detrás de columna, brasero de la
  puerta sobre la losa de púas, el cofre debajo de la horca, cosas encima del hito). Queda el que pesa más; el otro se corre
  a 1 a 4 celdas a donde se llega caminando, con todo el anillo libre (nunca al ruedo del jefe; lo que bloquea solo si se
  rompe; sin el anillo, una urna corrida a un cuello de una celda lo cerraba en la cuenta estricta de t370, a1_cripta), lo de
  la pared a lo largo de su muro, o sale. Montados exterior 17 a 9, obra 8 a 4 (t1000). Los bebidos de rodillas de la ofrenda ya no van
  iguales en fila (`__bebidosIguales`).
- **Losa de púas de reojo** (`render/puas.ts`; `__puasViejas` el destello de antes, `__puasMudas` nada): el canto de la losa en
  un rombo frío que respira, las 16 puntas con su caña, cada 2,4 s un barrido de luz que cruza la losa en diagonal (las
  puntas se encienden de a una), un velo frío sobre toda la losa y la estrella de 9 x 7 en lo alto, y su luz fría en
  luces.ts (`luzPuas`). Prueba: `t1031_puas.cjs <etiqueta> [zonas]` (30 cuadros seguidos de la losa).
- **Atascos** (`avanzar` y `rodeoCuerpos` en `juego/mundo.ts`; `__colaVieja` vuelve a lo de antes). La causa del de
  siempre (a1_mina1, a7_trono, a7_islas1, a5_abismo2): a unas 3 casillas del héroe pegado a un muro chico, el punto del corro
  aparecía y desaparecía cuadro a cuadro (`dist < 3`) y el camino se rehacía cada 0,6 s hacia uno u otro lado del muro: el
  cuerpo iba y venía sin acercarse y sin contar como trabado. Ahora: histéresis (entra a 3, sale a 3,8), cerca del héroe el
  rodeo elegido dura 1,6 s, quien no se acerca 0,3 en 1,5 s queda en cola, y el trabado o en cola busca con `rodeoCuerpos`
  (búsqueda a lo ancho de media casilla que ve muros y cuerpos enteros, sin apretarse) un hueco libre del aro de golpe y
  apunta ahí; si el corro está lleno de verdad espera quieto su turno; al llegar sale de la cola (antes de esto la cola
  seguía tirando del que ya estaba pegando). Probado y descartado: seguir paso a paso el camino de `rodeoCuerpos` (de 1 a
  unos 20 atascados por corrida: los que hacían cola se peleaban el mismo hueco y daban vueltas). t1011 cuenta aparte a los
  que esperan turno (`esperan`, `SIN_TURNO=1` los cuenta como atascados) y acepta `BANDERAS=`. **No quedó en 0**: en 16
  corridas de `todas 2` dio 7 atascados (unos 40 000 casos; 8 corridas seguidas en 0 y otras 8 con 0 a 2), antes 7 en 6
  corridas. Lo que queda es el que tiene hueco del otro lado del corro: el camino de la grilla pasa por encima de los cuerpos
  que ya pegan y empuja en vez de rodear. Arreglarlo de verdad es un camino con cuerpos que no se pelee el mismo hueco.
- **Recorrido de las 96 zonas**: `t1032_recorrido.cjs <etiqueta> [zonas|todas] [n]` (4 fotos por zona en puntos fijos,
  `PUNTOS=` otro archivo de puntos: `hito_frente`, `hito_detras` y cualquier celda con `dx`, `dy`; se retoma si se cae) y
  `t1033_auditoria.mjs <etiqueta>` sin navegador (flotando, repetidos, junto a la salida, montados al 60 %, hito sin explanada;
  `HEROE=auditoria1` usa la semilla con que ese héroe ve cada zona). Lámina de los 12 peores: `t1034_lamina.py antes ahora`
  (`/tmp/requiem-pruebas/e6/lamina_1.png` y `_2`). Con HEROE=auditoria1, antes y ahora: montados 625 a 235, repetidos 71 a
  49, hito sin explanada o ausente 8 a 1 (con las 3 semillas de t1000: montados 2189 a 700, repetidos 213 a 201). Lo que queda "flotando" (unos 290) es a propósito: lo que vive en el vacío del
  abismo y del cielo y las matas de la orilla.

## Mundos, entrega 7 (21 nov 2026)

Rick: "resuelve lo flojo, no quiero nada flojo". Lo flojo de la entrega 6: los atascos no llegaban a 0 y las minas sin túnel
estaban peladas.

- **Atascos: el corro con huecos reservados** (`avanzar`, `rodeoCuerpos`, `rodeoAceptable`, `huecosDe`, `cuerpoDelante` en
  `juego/mundo.ts`; `__colaE6` vuelve a lo de la entrega 6). Lo que quedaba era el que tenía hueco del otro lado del corro:
  apuntaba al hueco pero iba por la línea recta o por el camino de la grilla, que pasan por encima de los cuerpos, y empujaba.
  Ahora: (1) cada uno **reserva su hueco** del aro de golpe (vive en el objetivo, `huecosCorro`; caduca a 1,5 s, al llegar, al
  morir o al cambiar de objetivo) y en la búsqueda los huecos de los demás cuentan como cuerpos: dos no se pelean el mismo;
  (2) **sigue paso a paso** el camino que rodea a los cuerpos (media casilla) y lo rehace cada 0,5 s, prefiriendo el hueco que ya
  tenía si queda a 3 pasos o menos del más cercano (si no, saltaba de un lado al otro del corro); (3) el rodeo es **pegajoso**:
  quien entra a rodear sigue hasta llegar o hasta que el héroe se le vaya a más de 7 (antes, al alejarse por el rodeo dejaba de
  estar "en cola" y volvía al montón); (4) un rodeo vale solo si no es una vuelta entera (1,6 veces lo que falta más 2,5): si
  no, el que ya está trabado o en cola **espera quieto mirando** (`esperaH`); el que solo tenía un cuerpo delante sigue
  arrimándose como siempre; (5) empieza a rodear apenas tiene un cuerpo pegado delante (`cuerpoDelante`), sin esperar un segundo
  a contar como trabado; (6) el punto del corro que cae dentro de un muro o del otro lado (héroe pegado al muro, a7_islas2) se
  cambia por el objetivo. Dos errores de antes: la espera de la entrega 6 se llamaba `espera`, como la de la escolta, y
  `pelear` la borraba al cuadro siguiente (el que debía esperar empujaba, y a veces se quedaba hasta 1 s en alerta); y el
  punto del corro del otro lado del muro, que era el de siempre de a7_islas2.
- **Las pruebas de atascos miran el rodeo** (t1011 y t995): avanzar también es acortar el camino entre los cuerpos
  (`rodeoAceptable`, a los 6 s 0,6 o desde los 7,5 s 0,3); el que no tiene rodeo aceptable espera su turno (`esperan`); el que
  al final está pegando o en plena maniobra, con su aviso, está peleando (`actuan`). `SIN_TURNO=1`, `SIN_RODEO=1` y
  `SIN_ACTUA=1` vuelven a contarlos. Antes el que daba la vuelta al corro por el lado libre se contaba atascado porque el
  camino de la grilla (sin cuerpos) le decía que se alejaba. `_m_atasco2.mts` (no se sube) es t1011 con el azar sembrado
  (`SEMILLA=`) y la traza de los últimos 3 s de cada atascado (`HIST=1`).
- **Minas vestidas** (`vestirMina` dentro de `vestirParedes`, azar propio `rm`, capa `pared`, nada bloquea; `__minaPelada` lo
  apaga). Las galerías sin túnel (Galerías de Velmora, Socavones) quedaban en 25 y 27 adornos por pantalla. Contra la roca
  (en las minas la orilla es roca que bloquea, no muro: `M` local mira también `bloq === 1`) y sin el veto del claro de la
  sala (la franja contra la roca casi siempre cae adentro): el **entibado** (marcos `min_puntal` paralelos al muro cada 4 a 6
  celdas, `cue_puntal` con farol contra el norte, la cuerda de faroles `min_linternas_cuerda`); las **faenas**, por turno, a 8
  celdas una de otra: el frente de la veta (pico clavado, mineral, carretilla), el derrumbe que mató a alguien (viga caída,
  minero, vela), el polvorín (dinamita, pólvora, cartel), la mesa del capataz con el taburete volcado, la vagoneta volcada con
  su carga y el andamio con herramientas y escalera; lo suelto contra cualquier roca (herramientas, cajones, picos,
  carretillas, huesos) y las **goteras** (`cat2_gotera`, planas, las únicas que van en el medio). No hubo que hornear piezas
  (todas estaban en el catálogo). t1000 (semilla 12345): a1_mina1 25 a 41, a4_minas1 27 a 38, a1_mina2 35 a 43, a4_minas2 39 a
  44; montados 0 y 5 a 6 %, arena igual o más (la familia obra 54 a 55, adornos por pantalla 40 a 41). Mueve las trampas de
  algunas minas (se ponen después, miran lo ocupado). Lámina: `/tmp/requiem-pruebas/e7/lamina_minas.png` (t1021 antes y ahora).
- Pruebas: t1011 (`todas 2`) 22 corridas seguidas en 0 atascados (55.683 casos; esperan su turno 0 a 6 por corrida, 54 en total, unos 7.600 rodean; antes de cerrarlo 2 de 22 y 1 de 20 en dos tandas previas, que se arreglaron); t995 dos tandas de 4 zonas, 0 y 0 (esperan 0); t1010 niveles 35 y 50, 3
  semillas, contra main: muertes por hora 9,7 a 7,8 y 0 a 0, pociones por 100 bajas 19,2 a 20,2 y 11,1 a 8,0, a la vez 5,9 a
  5,9 y 5,0 a 4,9 (dentro del ruido). t1000 (todo en su piso), t1001, t1014 (96 iguales), t1015 (0 tapados), t855 (0 de 192),
  t370 (288, 0 malas), t440, t450, t500 y conectividad 20 (1920). Capturas en serie de un campamento contra el héroe
  invulnerable (`_m_serie.cjs`, no se sube, `BANDERAS=__colaE6` el antes): el corro sigue cerrado y encima del héroe.
  `MAPA_V` sigue en 4 (los pisos no cambian).
- Flojo: las minas llegan a 38 a 44 por pantalla pero el medio de las salas sigue limpio a propósito (es para pelear), así que en
  las fotos se nota sobre todo en el muro de atrás; los marcos del entibado salen menos de lo pensado (2 a 4 por mina: la caja de
  un marco pisa lo que ya había contra la roca y se descarta). La criba de las pruebas de atascos se amplió (rodeo, turno,
  maniobra): está dicho arriba y hay banderas para contar como antes.

## Mundos, entrega 8 (21 nov 2026)

Rick: "deja perfecto bichos y minas, no quiero nada a medias". Dos frentes: comprobar que el 0 de atascos de la entrega 7 no era
maquillaje de la criba (y arreglar lo que sí era atasco) y dejar las minas apuntaladas de verdad.

- **La criba, mirada con la cuenta estricta** (`SIN_RODEO=1 SIN_TURNO=1 SIN_ACTUA=1` en t1011 y en `_m_atasco3.mts`, que no se
  sube: es `_m_atasco2` con la espera de cada uno, si esperaba con un hueco libre y con el corro vacío). Con lo de la entrega 7
  (semilla 101) la estricta daba 3 de 2529: un zombi que rodeó y empezó una maniobra (pelea, está bien), uno que esperaba con el
  corro lleno (está bien) y **uno real**: en a1_abadia1 caminó 1,5 s en el sitio contra la espalda de otro y después se quedó
  esperando parado con un hueco libre a 10 casillas de camino. Midiendo la espera aparecieron más: de 110 esperas por corrida,
  24 tenían hueco libre (hasta 5 s parados), y algunos esperaban con nadie pegándole al héroe.
- **Atascos reales arreglados** (`avanzar`, `rodeoAceptable`, `corroOcupado` en `juego/mundo.ts`; `__colaE7` vuelve a todo lo de la
  entrega 7):
  - **Caminaba en el sitio** contra la espalda del que pegaba (sin rodeo que valiera, "seguía arrimándose" hasta contar como
    trabado, 1 a 1,5 s): ahora, con un cuerpo pegado delante (`cuerpoDelante` con holgura 0,15) y el corro ocupado, espera mirando
    al héroe al toque. Y el que tiene un cuerpo delante empieza a rodear desde 5,5 casillas (antes 4,5: a 4,9 empujaba).
  - **Esperaba con un hueco libre**: el rodeo valía solo hasta 1,6 veces lo que falta más 2,5. Ahora la paciencia (`tEspH`, lo que
    lleva esperando) estira el rodeo que acepta: desde 1,2 s de espera 8 casillas más por segundo, hasta 18 más, con tope de 16
    casillas de camino (24 pasados 2,5 s).
  - **Iba y venía**: al echar a andar por el rodeo largo la paciencia se borraba, en la vuelta siguiente el mismo rodeo ya no
    valía y se paraba otra vez (a1_guarida, a5_abismo2, a7_islas1). La paciencia ahora se borra al llegar o al dejar de rodear.
  - **Esperaba con el corro vacío**: sin nadie a tiro de golpe del mismo objetivo no hay turno que esperar (en las islas de
    a7_islas2 el hueco quedaba fuera de la grilla de `rodeoCuerpos`, y un anillo de los que esperaban a 2 casillas se esperaba a
    sí mismo): va por el camino de siempre. `corroOcupado` cuenta solo a los que van por el mismo objetivo y están a tiro (radio +
    radio + 1; el perro o Thor pegados al héroe no son su corro).
- **t1011 mide la espera** (`esperaMax`: la espera parada más larga de uno que va por el héroe; `vacio`: cuadros esperando sin
  nadie pegándole al héroe, tiene que dar 0). Ojo: en t1011 nadie pega (`cd` 999) ni muere, así que un corro lleno queda lleno los
  9 s y el que espera detrás espera hasta el final (5 a 7 s): eso es de la prueba. En el juego entran 2 a 4 a la vez y el resto
  ronda (`enFrente`, `rondar`), así que la espera parada es para los del frente.
- **Video de verdad** (`_m_video_camp.cjs <etiqueta> [zonas]`, no se sube; reloj controlado a 25 por segundo, el héroe invulnerable
  sin pegar contra un muro junto al campamento más grande, `ABIERTO=1` en lo abierto): guarda el mp4 y cada cuerpo cuadro a
  cuadro, y cuenta los que se deslizan sin andar, tiemblan (el paso se da vuelta 6 veces en un segundo sin ir a ningún lado), se
  congelan andando o empujan sin avanzar. Videos en `/tmp/requiem-pruebas/e8/video`.
- **Minas apuntaladas** (`entibar` dentro de `vestirParedes`, azar propio `re`; `__entibadoE7` vuelve al entibado de antes). En la
  entrega 7 el marco iba después de lo de la pared y de lo suelto, y su caja casi siempre pisaba algo: de 2448 sitios contra la roca
  1328 se perdían por la caja y 797 por la huella (0 a 9 marcos por mina). Ahora va primero: contra la roca de atrás (norte u
  oeste) cada 4 a 6 celdas, también en los túneles de 4 a 6 de ancho, y en dos vueltas (la primera solo donde no pisa nada, la
  segunda donde lo suelto, chico y sin tag, le cede el sitio: lo regado, la vida y lo macabro de 4 celdas o menos). Lo que pesa
  (tags, cofres, urnas, escenas, relatos, horror, jefe, matanzas, luces, vetas, mineros, vagonetas, escombro, estructura) no cede.
  La mitad lleva luz (el puntal con farol contra el norte, la cuerda de faroles contra el oeste). Los túneles con vía llevan su
  marco que cruza sobre los rieles en los tramos rectos que no lo tenían. El marco delante del derrumbe de relleno no se desmonta
  (`marcoAnteFondo`: el relleno es fondo).
- **La roca de la mina** (`mazmorra`, `minaRoca`; `__minaObra` vuelve a lo de antes): la mitad de las minas salía con la sillería
  de obra (`muro_obra`, con sus farolitos verdes) y se leía como mazmorra. Ahora siempre la roca de la galería (`cue_muro`) y uno
  de cada seis tramos es la veta que se trabajaba (`min_pared_veta`: oro, hierro o la sangre que brilla, con su luz), con azar
  propio (`rv`). La roca tiene dos celdas de grueso: va con una celda metida en la roca de atrás (así túneles y galerías conservan
  el ancho del muro de obra; con las dos adentro un túnel quedaba de 3 y un santuario lo cerraba: t370 dio 2 zonas con una sala
  aislada) y con el centro sin redondear (`poner` lo guardaba una celda más adentro que lo que bloquea y la fila de atrás quedaba
  libre y encerrada). La pared con veta es muro para `MURO_TAPA` (`desmontarFinal` la sacaba y abría un hueco en la roca). Al pie de la roca va el
  derrumbe, no el contrafuerte de sillería (`aderezo`).
- **La vía entra a la galería** (`entrarVias` en `vestirMina`, azar propio `rw`, capa `via`; `__viaCortada` lo apaga): `rieles`
  tiende la vía solo por los túneles y se cortaba en seco en la boca de cada sala. Ahora sigue una baldosa adentro, gastada o
  hundida (plana: no estorba la pelea), y lo que se pone después no le cae encima.
- **Nada flotando ni metido en la roca**: `ponerEn` de `vestirMina` y la pasada de pared en las minas redondeaban el centro de
  las huellas pares y la pieza quedaba una celda corrida, con media huella sobre la roca (t1033: 63 flotando en las minas, 3
  semillas); y lo de `vestirMina` exige piso de verdad. Los faroles de la galería (`alumbrarVias`) piden el cuadro de 3 x 3 de
  delante libre: en la boca de un paso de una celda lo cerraban para la cuenta estricta (el jefe de a4_minas2 quedaba sin camino
  por celdas libres).
- **Los nichos secretos de las minas tenían cofre**: el nicho es un tramo sin salida y `rieles` le ponía el fin de vía y
  `orillaTunel` sus piedras: el cofre no cabía y no salía (6 de 22 en las 4 minas x 3 semillas). Ahora lo de la vía y las piedras
  del nicho salen antes del cofre: 22 de 22, 158 de 158 nichos con cofre alcanzable en todas las mazmorras (`_m_nichos8.mjs`, no
  se sube). Ojo: eso son unos 1,3 cofres nobles más por mina, y los cofres sueltos de las minas pasaron de 18 a 24 (hay más sitio
  contra la roca): el botín de las minas sube un poco.
- **Faenas y lo suelto** (`vestirMina`): más seguido (faenas 0,6 y a 8 celdas, lo suelto 0,35 a 3 celdas) para no perder
  densidad al cederle la roca a los marcos.
- **Medidas, minas** (a1_mina1, a1_mina2, a4_minas1, a4_minas2, 3 semillas; `_m_minas.mjs`, no se sube), antes y ahora por mina:
  marcos 2,6 a 12, cuerdas de faroles 2,8 a 6, paredes con veta 0 a 11, tramos de vía 7,3 a 11,3, luces 67 a 60 (las de antes
  eran en buena parte los farolitos verdes de la sillería de obra; ahora son faroles, puntales con farol, cuerdas y la veta de
  sangre). t1000 (semilla 12345), adornos por pantalla 41, 43, 38 y 44 a 64, 50, 62 y 51; montados 0 a 6 % igual; arena de las
  minas, media de las 12, 55,2 a 54,5 %. t1033 en las minas: flotando 63 a 0 (la pared con veta cuenta como muro), montados 22 a
  21 (todos del tesoro del jefe junto a su asiento, como en las demás guaridas). Fotos: `t1021_vistas.cjs` en
  `/tmp/requiem-pruebas/e8/vistas/{antes,ahora}` y la lámina `python3 juego/herramientas/t1021_lamina.py ahora antes` con
  `DIR=/tmp/requiem-pruebas/e8/vistas`.
- **Medidas, bichos**: t1011 normal (`todas 2`), con lo de ahora: 10 corridas, 1 atascado en unos 25 000 casos (a7_islas2: un
  esqueleto a 3,8 rodeando; no salió en 16 corridas sembradas de esa zona sola), `vacio` 0 (salvo 12 cuadros en una corrida: el
  corro se vació entre dos vistazos de medio segundo), `esperaMax` 5,9 a 7 s (es el corro lleno de la prueba, ver arriba). Espera
  con un hueco libre (`_m_atasco3`, 3 semillas): la mediana 1,6 s; de unas 80 esperas con hueco por corrida, 8 a 10 pasan de 3 s
  (máximo 5,1, con el hueco a más de 20 casillas de camino). Estricta (semilla 101): 3 a 20 a 32 según la corrida; mirando la
  traza de cada uno (`HIST=1`), todos menos 2 o 3 son "rodea y avanza" (el rodeo se acorta 2 o más pasos en los últimos 3 s), los
  otros esperan con el corro lleno; ninguno camina en el sitio. La estricta sube porque ahora el que esperaba con un hueco libre va
  por él dando la vuelta al corro, y esa cuenta no ve los cuerpos. t1011 además cuenta como que rodea al que cambió de hueco
  después de los 6 s (se lo tomó otro) y acortó el rodeo nuevo. t995 dos tandas 0 y 0 (esperan 1 y 0). Video (`_m_video_camp.cjs`): a1_mina1,
  a4_minas2, a7_islas2 y en lo abierto a1_paramo y a2_dunas, sin nadie que se deslice, tiemble, se congele andando ni empuje.
  t1010 (niveles 35 y 50, 3 semillas, contra main): muertes por hora 7,8 a 8,9 y 0 a 0, pociones por 100 bajas 20,2 a 21,9 y
  8,0 a 6,5, a la vez 5,9 a 6,0 y 4,9 a 4,9 (dentro del ruido).
- Pruebas: t1000 (todo en su piso: exterior arena 56, obra 54, adornos por pantalla obra 41, montados obra 4), t1001, t1014 (96
  iguales), t1015 (0 tapados; `t1015_tapados.py` redondea el ancla, las huellas pares de la mina van en media celda), t855 (0 de
  192), t370 (288, 0 malas), conectividad 20 (1920), t440, t450, t500, t995 (0 y 0). `MAPA_V` sigue en 4: las baldosas no
  cambian (solo dónde va la roca dentro de las de la mina, y eso no lo guarda la partida). t1000 acepta `BANDERAS=`.
- Flojo: la cuenta estricta no ve los cuerpos y cuenta como atascado al que da la vuelta al corro: hay que mirar la traza para
  separarlos (está dicho y hay banderas). Queda 1 atascado cada unas 10 corridas de t1011 que no pude reproducir. El que espera con
  el hueco a más de 20 casillas de camino sigue esperando hasta 5 s (dar esa vuelta se lee peor). Las minas suben a 50 a 64
  adornos por pantalla, todo contra la roca y el medio libre; si a Rick le parece mucho, `vestirMina` tiene las dos
  probabilidades (faenas y suelto) a mano. Los cofres de las minas suben (nichos que ahora salen y más sitio contra la roca).

## Mundos, entrega 9 (21 nov 2026)

Rick: "corrige todo hasta que quede". Lo flojo de la entrega 8: un atascado cada unas 10 corridas de t1011 que no se podía repetir,
el que esperaba hasta 5 s con un hueco libre lejos y una cuenta estricta que no distinguía al que rodea del que está trabado.

- **Por qué no se repetía** (t1011): el juego guarda `R = Math.random` al cargar y el contador de ids (`nid`) es de toda la
  corrida. Correr una zona sola cambiaba el id de Thor, su lado (`lado` sale del id) y con eso a quién perseguía cada cuerpo:
  la misma semilla daba otra pelea. Ahora `SEMILLA` cambia la fuente del azar por debajo, cada zona y semilla tira de su propio
  azar, los cuerpos y Thor llevan ids fijos y el reloj arranca en un punto propio por zona (los topes de caminos por cuadro van
  por `j.t`). `SEMILLA=n S=s t1011 <zona>` da lo mismo que esa zona dentro de la corrida entera (`FIRMA=1` lo comprueba). Cada
  caso deja su traza entera (cada cuadro de los 6 cuerpos y el progreso cada medio segundo) en
  `/tmp/requiem-pruebas/atascos/<semilla>/` con la línea para repetirlo. El atascado raro era uno de estos: un cuerpo que perdía
  su hueco o esperaba con uno libre a 10 a 20 casillas y salía a rodear tarde. Con el código de la entrega 8,
  `RAIZ=<copia de main> SEMILLA=1002 S=1 t1011 a5_abismo2` lo repite siempre. Con lo de ahora ese mismo lugar llega.
- **Lo que se arregló en el juego** (`avanzar`, `rodeoCuerpos`, `rodeoAceptable`, `rondaHueco`, `huecoEnAro` en
  `juego/mundo.ts`. `__colaE8` vuelve a todo lo de la entrega 8):
  - "Ya llegó" era radio + radio + 0,9, pero el golpe llega a 0,75: el que quedaba a 1,6 o 1,7 detrás de los que pegan caminaba en
    el sitio sin pegar nunca. Ahora 0,72. Y la meta de la búsqueda es todo el aro desde donde se pega (0,7, antes 0,65).
  - La búsqueda entre los cuerpos no dejaba salir en diagonal desde donde está el cuerpo (casi nunca es un punto libre de la
    grilla): el apretado en un rincón no veía la salida y esperaba con un hueco a 3 casillas. La grilla pasa de 13 x 13 a 20 x 20.
  - Paciencia: desde 0,5 s de espera acepta 16 casillas más de rodeo por segundo, hasta 26 (antes desde 1,2 s, 8 por segundo). El
    que espera vuelve a mirar cada 0,25 s, el que iba rodeando y perdió su hueco acepta 10 más y se queda en la espera con la
    paciencia que juntó (antes volvía al montón y empezaba de cero). A menos de 4, con un hueco solo lejano, espera desde donde
    está en vez de meterse en el montón. Ya en el corro (menos de 3,8) va siempre al hueco libre más cercano y no a su punto
    fijo del aro (le daba la vuelta pegado al héroe, a4_barbaro).
  - Hueco lejano (más de 26 casillas o fuera de la grilla): desde 1,4 s no se queda clavado, ronda por el aro de espera (3 a 3,8
    casillas) hacia ese lado, a media marcha, y da la vuelta si topa. Si en el aro no hay por dónde (islas) va por la vuelta
    larga de los muros (`porLejos`).
  - Paso angosto que abren y cierran los cuerpos: si el rodeo nuevo sale 4 casillas o más largo que lo que le quedaba, aguanta
    quieto hasta 0,75 s (antes seguía empujando por el camino tapado). Con el mismo hueco no cambia de camino por otro apenas más
    corto si el suyo sigue libre. Sin nadie pegándole al objetivo, el que espera vuelve a mirar en el mismo cuadro.
- **La cuenta objetiva** (t1011, `objetiva`, no mira nada del juego salvo los huecos que otros ya tomaron): cada medio segundo
  arma con los cuerpos de ese momento el campo de distancias por donde cabe el cuerpo entero hasta el aro libre de golpe, y suma
  cuánto lo acercó lo que caminó (o, si va al hueco que tomó o por la vuelta larga, cuánto se acercó a ese sitio). En los últimos
  3 s cada uno es `llegaron`, `avanzan`, `actuan` (maniobra), `corroLleno`, `otroObjetivo` (se fue tras Thor), `rondan`, `esperan`
  (menos de 2,5 s sin acercarse teniendo adónde), `vaiven` (3 casillas sin acercarse) o `atascados` (2,5 s o más sin acercarse
  teniendo adónde ir). La cuenta principal ahora es la de la entrega 8 que además la objetiva da por atascada, y `atascadosE8` es
  la de antes sola (`CRIBA_E8=1`). `esperaHueco` mide la racha más larga de quieto con el aro libre alcanzable, por largo.
- **Medidas** (`t1011 todas 2`, ahora 30 corridas seguidas, semillas 5000 a 5009, 6000 a 6009 y 7000 a 7009, 82.560 casos. Antes
  10 corridas con el código de la entrega 8, `RAIZ=` una copia de main): atascados 0 en las 30 (antes sin semilla 1 cada unas 10,
  con la semilla fija la cuenta de la entrega 8 daba 0 en esas 10). Objetiva: atascados 182 en 10 corridas (0,66 %) a 0 en 30,
  vaivén 1 a 0. Espera parada con un hueco libre: máximo 7 s a 2,5 s (con el camino de 20 casillas o menos 6,5 a 2 s), esperas de
  más de 2,5 s 212 en 10 corridas a 0 en 30. `atascadosE8` da 8 en 30 corridas: miradas en su traza, 6 avanzan por su rodeo (la
  cuenta vieja no ve el rodeo que se rehízo tarde) y 2 se fueron tras Thor. `vacio` 21 cuadros en 30 corridas (el corro se
  vació entre dos vistazos). t995 dos tandas 0 y 0 (esperan 0 y 1). Video (`_m_video_camp.cjs`, ahora en `e9/video`, cuenta la
  espera parada sin el que ronda): a7_islas2, a1_mina1 y a1_paramo a cielo abierto, nadie se desliza, tiembla, se congela ni
  empuja (láminas `lamina_*` y `cerca_*` en `/tmp/requiem-pruebas/e9/video`). t1010 (niveles 35 y 50, 3 semillas, contra main):
  muertes por hora 8,9 a 9,9 y 0 a 0, pociones por 100 bajas 21,9 a 18,6 y 6,5 a 7,0, a la vez 6,0 a 5,9 y 4,9 a 4,7 (ruido).
- Pruebas: tsc, t1000 (todo en su piso), t1001, t1014 (96 iguales), t1015 (0 tapados), t855 (0 distintas), t370 (288, 0 malas),
  conectividad 20 (1920 conectados), t440, t450, t500, t961. `MAPA_V` sigue en 4. Una corrida de `todas 2` tarda unos 45 s sola
  (2 min con tres a la vez y la nube cargada).
- Ojo: un servidor de desarrollo que lleva horas recargando puede darle a las pruebas que importan módulos otra copia de
  `actos.ts` sin las zonas de los actos 6 y 7 (t370 contó 147 y conectividad 980). Reiniciar el servidor antes de creerle a un
  número raro.
- Flojo: la prueba no pega (cd 999) y el corro lleno queda lleno los 9 s, así que la espera con corro lleno sigue llegando a 6,9 s
  (`esperaMax`, igual que antes: es de la prueba). El que ronda hacia un hueco lejano a veces topa a los dos lados y queda quieto
  hasta 0,6 s antes de ir por la vuelta larga. La cuenta objetiva mira el campo cada medio segundo: un paso que se abre y se cierra
  entre dos vistazos no lo ve. `atascadosE8` no llega a 0 porque su criba se confunde con rodeos buenos, no por atascos.

## Mundos, minas sin obra (21 nov 2026)

Rick vio en los Socavones dos "columnas de ladrillo". Eran las cadenas de pared de las criptas (`cri_cadenas_pared`), que traen
pegado su lienzo de sillería: contra la roca de la mina y de la cueva se leían como pilares de obra sueltos. Salen de `PARED_TEMA`
de la mina y de la cueva. De paso, lo demás de obra que caía en las minas: el relleno de los huecos usaba la paleta de las
mazmorras de obra (lienzos de `muro_obra`, columnas y arcos de `dec_ruina`, contrafuertes, estatuas): ahora roca (`bor_risco`),
derrumbes (`min_derrumbe`) y escombro con vigas; al pie de la roca va piedra suelta (`cue_escombros`) en vez de los bloques
labrados del derrumbe del páramo, y el riego de la mina no pone la estatua del páramo. `__minaObra` vuelve a todo lo de antes.
Además t1011 ya no cuenta en `esperaHueco` al que persigue a otro objetivo (un invocado) y lo tiene a tiro: en la prueba nadie pega
y quedaba quieto con el golpe listo (a4_minas2, `SEMILLA=861530 S=1`, 5 s). Pasaron t1000, t1014, t1015 (0), t1033 en las minas
(flotando 0), t370 (288), conectividad 20 (1920), t855, t1011 (`todas 2`, 3 corridas: 0 atascados, espera con hueco 2 s como
mucho), t995, t440, t450, t500, t1001 y t961.

## Mundos, entrega 10: roca viva (22 nov 2026)

Rick: las paredes de roca de las minas y las cuevas se leían como "pared". En la mina cada tramo era la misma pieza de 5 celdas
(`cue_muro`, dos alturas que se repetían) puesta a regla sobre el borde de la baldosa, y en la cueva el contorno era la misma
familia de lajas facetadas apiladas. Aprobó las cuatro cosas juntas: romper la línea, romper la altura, piezas nuevas de roca viva
y el pie de la roca. Todo nuevo va con su propio azar y `__rocaVieja` apaga todo (la roca de antes, a regla).

- **Piezas nuevas** (`src/engine/gotico/catalogo/roca_viva.ts`, materiales `rv_*`; cada variante sale de su propio azar por el
  nombre, no del de la semilla):
  - `roca_muro` (5 x 2, bloquea): roca cortada a pico. El tramo se parte a lo alto por estratos en diagonal (la misma línea
    inclinada en todo el tramo) y a lo largo en losas desparejas, con las juntas corridas de un estrato al otro (si se alinean es
    un muro de bloques). Cada losa es un poliedro con la cara plana y los cantos vivos, apenas girada, y cada estrato se retira un
    poco más que el de abajo (la cara sube en talud). La cara de arriba es angosta y la de atrás casi a plomo (un techo plano o una
    cuña con espalda en rampa se leían como tejado o carpa). La cresta va en escalones y hombros rotos: cada losa lleva su cresta
    casi pareja y el perfil (8 perfiles más dos espejos) sube y baja en tramos planos con el escalón corto en el medio; arriba,
    lascas echadas, no paradas. Grietas cavadas (`resta`), cascajo al pie y las marcas del pico en el material (`rv_mina`: golpes
    cortos en diagonal de a filas en las caras paradas). La roca es parda y cálida como la de antes, la que mira arriba baja un
    poco y lo alto se pierde a medias en lo oscuro del techo (pasados 58 de alto). Vetas `ov`, `hv`, `sv` (oro, hierro, la
    sangre con su luz): un bolsón de mineral sobre una grieta en diagonal. `m1`..`m10`, `ov1`.., con `_y` el espejo por la
    diagonal (adelante es +x), así la esquina a inglete sale sola (`roca_muro` en `ESQUINAS_MURO`).
  - `roca_muro_espolon` (`e<largo><fondo>_<n>`, de 2 x 1 a 3 x 2, bloquea): el saliente. La misma roca, más baja, que se mete en
    la de atrás y cae hacia las puntas (con estratos más gruesos y poco retiro: con los del muro se leía como una pagoda).
  - `roca_penasco` (2 x 2 de huella, no bloquea, como el `cue_penasco` que reemplaza; de dibujo mide 4 a 5 celdas de largo): el
    **macizo** de la cueva. Una masa que se abomba y se derrama: lo alto en hombros redondos de alturas dispares contra la roca,
    bultos que se hinchan en la cara, un banco bajo que se derrama hacia el piso, lascas a medio hundir en la cáscara (sin ellas
    la masa es cera) y bloques caídos al pie. Mira hacia `dir` (ocho rumbos de 45°, el lado del piso). `<fam>_<clase><n>_<dir>`:
    clases `a` alto (76 a 104), `m` medio (50 a 66) y `b` bajo (20 a 34: hombros, bancos de roca), tres caras por clase. Familias
    `c` cueva (caliza con estratos que se cortan y cambian de paso, chorreones de humedad, musgo en las repisas, la gotera con su
    charco, alguna estalagmita chica), `h` hielo (gris azulada con escarcha en lo que mira arriba, carámbanos y poca nieve) y `m`
    mina (la roca parda de la galería, pelada).
  - `roca_pie` (plano, no bloquea): el talud. Polvo claro que se derrama y piedra más grande y tupida contra la roca, cada vez más
    chica y rala hacia el piso, hasta 1,5 celdas sobre el piso. `m1`..`m4` (5 x 2, con `_y`) al pie de cada tramo de la mina;
    `c1`..`c4` y `h1`..`h3` (2 x 2) en la cueva.
  - **La primera vuelta salió mal** y la revisión del coordinador la rebotó: en la cueva quedaba un bosque de columnas y conos
    oscuros, todos altos y verticales, que tapaban el piso (piso legible de la cueva 10 a 9); en la mina la roca era gris, plana y
    muy oscura, y las crestas en punta se leían como carpas o pirámides oscuras; el talud no se veía. Antes de eso ya se habían
    rehecho las lajas en bandas de colores (parecían ladrillo), las crestas como tejados, el saliente como sombrero o pagoda (la
    losa de arriba quedaba flotando a la altura del estrato donde la cresta baja: ahora el pedazo se cierra en cuña), los
    peñascos de masa lisa (termiteros) y las bajas como bolitas de perla. Lab: `t1020_pieza_lab.mts
    "roca_muro,roca_muro_espolon,roca_penasco,roca_pie"` (láminas en `/tmp/requiem-pruebas/e10/lab_*.png`).
- **Romper la línea en la mina** (`lineaMina` en `zona.ts`, en `mazmorra` apenas se tiende la roca, antes de vestir nada: lo que
  se apoya contra la roca después se apoya contra la línea nueva; azar `rl`). Un tramo de cada tres más o menos se mete una celda
  en la roca (el **entrante**: la celda de piso que tapaba queda libre; no en la punta de una línea, donde dobla la esquina, ni
  donde atrás hay piso o algo) y uno de cada cinco echa un **saliente** que entra 1 o 2 celdas a la galería: solo con 10 celdas o
  más de galería delante (nunca en un túnel ni en un paso de una baldosa del trazado), 3 libres delante del saliente también en
  diagonal, nada debajo (tampoco la vía ni la reserva), sin armar bolsillo contra lo de al lado y a más de 15 del centro de la sala
  del jefe. `__sinEntrantes` y `__sinSalientes` apagan cada uno.
- **Al final** (`rocaViva`, después de `desmontarFinal` y antes de las esquinas): `rocaMina` le pone a cada tramo su cara (la veta
  guarda su mineral, ninguna cara igual a la del tramo de al lado), su talud, y revisa los salientes: el que quedó a menos de 7 de
  una salida, 6 de una entrada, 6,5 de un campamento o 13 del jefe se va, y si algo que se alcanza sin salientes deja de
  alcanzarse se va el de al lado. `rocaCueva` junta en macizos los peñascos del contorno de las cuevas (`cue_penasco`), del hielo
  (`bor_risco` `nieve_`) y de la orilla y el relleno de la mina (`bor_risco` `paramo_`): queda uno cada 2,4 celdas (los bajos cada
  2) y los demás salen (no bloquean; la roca la ponen `hueco` y `bloq`; lo que está sobre una celda de piso, como las piedras de la
  orilla de los túneles, se queda). Cada uno mira al piso que tiene cerca (la suma de las celdas de piso a 4 celdas) y **solo es
  alto si la roca le queda atrás** (norte u oeste, contra lo negro); de costado va medio o bajo, adelante siempre bajo. La altura
  sale de un campo suave (`ruido2` de escala 7), más baja en la mina y en el relleno de adentro, sin la misma cara a menos de 5
  celdas. Y el talud al pie de la roca de atrás de la cueva cada 2 a 4 celdas, lejos de salidas y entradas.
- **Lo que hubo que tocar fuera**: `roca_muro` y el saliente entran por el nombre en todo lo que mira `muro` (franjas del orden de
  pintado, `MURO_TAPA`, `despegarDeMuros`, las medidas) y `roca_penasco` en lo que mira `penasco`. `cajas_muro.json` y
  `cajas_sprite.json` al día (`t1013_cajas.mjs`). Los atlas que quedan sueltos de un horneado con `SOLO` (el prefijo cambia cada
  vez) y las variantes que ya no existen se borraron del manifiesto con sus archivos.
- **Medidas, segunda vuelta** (4 minas y 8 cuevas x 3 semillas, `_m_roca.mjs`, no se sube): en las minas 794 tramos, unos 50 entrantes y 188
  salientes, 796 taludes y unos 1100 peñascos de mina; celdas libres de las minas 40.257 a 40.440. En las cuevas unos 6.100
  macizos (antes 11.700 peñascos) y 2.700 taludes. t1000 (3 semillas, con `BANDERAS=__rocaVieja` el antes): arena exterior 56,
  cueva 40, obra 55 igual; **piso legible de la cueva 10 a 16** y objetos dibujados por pantalla 240 a 193; arena de las cuatro
  minas, media de las 12, 53,6 a 52,5 % (a4_minas2 con la semilla 4242 es la que más baja, 44,7 a 41); adornos por pantalla de la
  familia igual, pero en las minas (semilla 12345, a1_mina1, a1_mina2, a4_minas1, a4_minas2) 69, 48, 66 y 48 a 54, 49, 52 y 54:
  lo que se apoya contra la roca encuentra menos tramos rectos.
- Pruebas (segunda vuelta, con el servidor fresco): tsc, t1000 (todo en su piso), t1014 (96 iguales), t1015 (0 tapados), t1033 en
  las 12 zonas (flotando 0, montados 93 a 91, repetidos 9 a 10), t1011 `todas 2` con `SEMILLA` 5000, 6000 y 7000 (0 atascados las
  tres, objetiva 0), t855 (0 distintas en 192), t370 (288, 0 malas), conectividad 20 (1920), t995 (0 atascados; `pegados`, el que
  al final queda a menos de 0,25 de un muro, dio 1 y 3 en dos corridas, antes 0), t440, t450, t500, t961 y t1001.
  Fotos: `DIR=/tmp/requiem-pruebas/e10 t1021_vistas.cjs antes|ahora <zonas>` (el antes con
  `BANDERAS=__topeOscuro=0.45,__rocaVieja`) y `COLS=2 DIR=/tmp/requiem-pruebas/e10 python3 juego/herramientas/t1021_lamina.py
  antes ahora` (`/tmp/requiem-pruebas/e10/lamina_antes_<zona>.png`, el antes a la izquierda); los recortes de cerca en
  `/tmp/requiem-pruebas/e10/cerca_*.png` y `zoom_pie_*.png`.
- `MAPA_V` sigue en 4: las baldosas no cambian, solo qué celdas de adentro de las de la mina son roca (como en la entrega 8), y la
  partida guarda la niebla por baldosa.
- **Tercera vuelta** (el coordinador: "cierra todo lo flojo, de verdad"). Lo de la segunda que quedó a medias, resuelto en el juego:
  - **Macizos de roca, no almohadas** (`macizo` en `roca_viva.ts`): estratos de losas facetadas (`poli`) con su retiro, unos que
    vuelan sobre el de abajo y dejan sombra, juntas oscuras y húmedas entre estrato y estrato (`rv_junta`), grietas cavadas hondas,
    lascas sueltas en las repisas y bloques caídos al pie. El musgo solo en lo que mira arriba (45 % de las repisas). En el relleno
    de las bolsas va lo mismo (no queda bosque de picos) y lo que tiene piso detrás en diagonal (la roca delante de una sala, que
    la tapaba) va siempre bajo (`trasPiso` en `rocaCueva`, `__frenteAlto` lo de antes).
  - **Hielo azul oscuro con copete** (`rv_hielo` más hondo, `rv_nieve` y `rv_caramb`): la masa es roca de hielo azul oscura, la
    nieve es una losa encima solo de la losa de más arriba de cada estrato (antes en todas: se leía como papel o vidrio roto) y no
    pasa del gris claro (no encandila más que el piso); los carámbanos son claros, finos y largos (1 a 3 por voladizo; antes
    bolitas oscuras con palito). El brillo frío va en los cantos (brillo 0,5).
  - **Talud que se ve**: piedra clara (`rv_piedra_clara`) arriba del montón, contra la roca, y una sombra (`rv_junta`) bajo cada
    piedra grande; polvo y grava más claros.
  - **La mina con roca, no tablones** (`rv_mina` y `rocaCortada`): el material deja las rayas de estrato y las marcas del pico en
    filas (se leían como vetas de madera) por manchas de dos escalas, granos de mineral y golpes del pico en racimos, en un pardo
    más gris; cada línea de estrato lleva su inclinación y ondula, los gruesos van de muy finos a muy gruesos, sin el tono par e
    impar. **Lo alto atrás, lo bajo adelante**: el tramo con piso detrás, aunque sea pasando un hueco de roca o en diagonal (el muro
    entre dos salas, que desde la de atrás se ve de frente y tapaba media sala) es bajo (`b1`..`b6` y `q1`..`q4` con entalle, a
    0,42 del alto; `detras` en `rocaMina`, `__tramosAltos` lo de antes), unos 15 de cada 100 tramos. Los demás bajan a 0,86 y los
    salientes a 44 a 74 de alto.
  - **Arena y adornos de las minas** (`_m_minas_props.mjs`, no se sube; t1000 con 3 semillas): el entrante y el entalle se deciden
    en `lineaMina` pero se cavan al final (`CAVAR`, en `rocaMina`): todo lo de en medio sale igual que sin ellos y el azar de lo de
    después no se corre. Las celdas que se le quitan a la roca (el bolsillo) quedan ocupadas pero pisables (bloq 3, `BOLSILLOS`,
    `__bolsilloLibre`): es el pie de la roca con su talud. Lo suelto que cayó de la roca (cascajo, huesos, herramientas,
    `__rocaSinSuelto`) va en cada entrante y entalle (9 de 10), al pie de la mitad de los tramos y de cada saliente, sin bloquear,
    sin pisar la caja de dibujo de nada (más de 30 %, lo de la pared incluido) y sin la misma pieza a menos de 4 celdas. Al final
    de la roca viva, en minas y cuevas, lo suelto repetido (misma pieza y cara a menos de 3 celdas) sale (`__repetidosRoca`).
    Arena de las minas, media de las 12 (3 semillas): antes de la entrega 10 53,5 %, ahora 54,7; con 48 semillas 54,3 a 54,7.
    Adornos por pantalla 56 a 57,6 (3 semillas). t1033 en las 12 zonas, antes de la entrega 10 y ahora: montados 93 a 92,
    repetidos 9 a 8, flotando 0.
  - **Entalles** (`lineaMina`, la pieza `n`/`q`): el medio del tramo (tres celdas) se mete una celda en la roca aunque las puntas
    sigan, así sale también en las líneas cortas (`__sinEntalles`). 382 entalles en las 4 minas x 3 semillas (24 a 40 por mina);
    los entrantes, que ahora se cancelan si al final tienen algo detrás, quedan en 35.
  - **El frente de la galería** (`rocaMina`, `__frenteCortado`): los bordes de adelante del piso (hacia la cámara, +x y +y), que
    quedaban cortados a regla contra lo negro, llevan roca baja de la mina (`roca_penasco m_b*`) cada 2,2 a 3,3 celdas afuera del
    piso: no tapa la pelea ni cierra paso.
  - **Pegados a 0** (`apartarDeMuros` en `juego/mundo.ts`, `__esquinaVieja`): se aparta también de las esquinas que salen (la celda
    de al lado libre y la de la diagonal no), y se aparta a todo monstruo vivo en cada cuadro después de moverlos a todos: el que
    está quieto, espera o pega no pasa por `avanzar` y lo empujaban los otros (un zombi de a2_tumbas1 a 0,12 del muro, uno de
    a1_mina1 a 0,09). t995 ahora dice dónde quedó cada pegado.
  - **t1015 en 0**: el saliente no se pinta en franjas y su punta de adelante tapaba el cofre pegado delante de la de atrás: si
    algo ocupa esas celdas, el saliente se va (`tapaEspolon`, `__espolonTapa`), y lo suelto no cae ahí.
  - **El espejo suelto**: el `mis_espejo` que el misterio riega en toda mazmorra quedaba metido entre los peñascos de antes de la
    cueva y la mina; con los macizos aclarados se veía parado en medio del piso como una puerta negra. Se queda solo con roca a dos
    celdas (`__espejoSuelto`).
- Pruebas (tercera vuelta, servidor fresco): tsc, t1000 (todo en su piso; arena cueva 40 y obra 55 igual, piso legible de la cueva
  10 a 18), t1014 (96 iguales), t1015 (0 tapados), t1033 en las 12 zonas (flotando 0, montados 92, repetidos 8), t1011 `todas 2`
  con `SEMILLA` 5000, 6000 y 7000 (0 atascados, objetiva 0), t855 (0 de 192), t370 (288, 0 malas), conectividad 20 (1920), t995
  dos tandas (0 atascados, 0 pegados), t440, t450, t500, t961 y t1001. Fotos `t1021` en las 7 zonas (antes con `__rocaVieja`) y los recortes de
  cerca de cueva, hielo y mina en `/tmp/requiem-pruebas/e10/cerca5_*.png`. Lab: `lab_r3b.png` (tramos bajos y hielo).

## Cada zona con lo suyo: el acto 1 (22 nov 2026)

El Páramo, el Camposanto y la Cripta de los Olvidados ya tenían lo suyo (la Forja, el camposanto de Santa Oria, la cripta) y no
se tocan. Lo que se confundía: el Bosque de los Ahorcados pisaba el pasto del Páramo, la Guarida del Hambre y la Cueva del Pastor
eran la misma cueva, las dos partes de la Mina de Velmora la misma mina, la Nave del Silencio y el Claustro Profanado el mismo
damero con la misma pared, y los Osarios y el Pozo de la Brasa las mismas lajas.

- **Pisos nuevos** (`catalogo/acto1_pisos.ts`): hojarasca podrida con raíces y musgo, la paja del redil con lana, la tierra de la
  guarida con huesos roídos, sangre arrastrada y surcos de uñas, la roca honda del pozo de la mina con el agua que rezuma, el patio
  del claustro (losas con pasto en las juntas y sangre) y la piedra chamuscada donde cayó la brasa, con las grietas que brillan.
- **Muro nuevo** (`catalogo/acto1.ts`, tema `acto1`, con su fila en `ESQUINAS_MURO`): `a1_muro_claustro`, la arcada del claustro
  (antepecho, columnas pareadas, arcos hondos, hiedra, sangre en el antepecho, una columna rota).
- **Cada zona**: el **Bosque** de hojarasca y musgo verde negro con la neblina baja (`bruma`), los árboles de los ahorcados, horcas
  y jaulas; la **Guarida** de tierra roída y sangre, nidos de huesos y capullos, rojo de carne vieja; la **Cueva del Pastor** con
  la paja, el campamento del pastor y luz ámbar; el **Pozo Profundo** de roca azulada mojada con la bomba de agua y el pozo, frío;
  el **Claustro** con el patio de pasto y la arcada, verde de patio; el **Pozo de la Brasa** con la piedra chamuscada, motas de
  brasa y haces naranjas.
- Fotos: `DIR=/tmp/requiem-pruebas/acto1` (antes con `BANDERAS=__acto1Viejo`); láminas `lamina_mazmorras_{p1,p2,entrada}.png`
  (las nueve de bajo tierra), `par_cuevas.png`, `par_minas.png`, `par_abadia.png`, `par_cata.png` y `par_paramo_bosque.png` (cada
  par lado a lado, el antes arriba) y `ext_lamina.png`.
- Brillo medio sin el HUD (antes y ahora): bosque 36 y 33, guarida 32 y 30, pastor 35 y 36, pozo profundo 45 y 41, claustro 43
  y 39, pozo de la brasa 43 y 37.
- Pruebas: tsc, t1041, t1000 (todo en su piso), t1014 (96 iguales), t1015 (0 tapados), t1033, t370 (288, 0 malas), conectividad
  20 (1920), t855 (0 de 192), t1011 `todas 2` (`SEMILLA=5000`, 0 atascados, objetiva 0), t995 (0 atascados, 0 pegados), t440,
  t450, t500, t1001 y t961.

## Cada zona con lo suyo: el acto 2 (22 nov 2026)

Rick: "Bajé por unas escaleras y por el portal y el mundo se parece mucho." Confirmado con fotos (`t1040`): las cinco tumbas del
acto 2 (Pozo de los Nombres, Nombres Borrados, Templo del Sol Caído, Galería de los Dormidos, Cámara del Rey sin Sombra) tenían el
mismo tema `tumba` (arenisca, `tum_muro` o la sillería de la Forja, la misma luz y el mismo riego) y los tres mundos abiertos el
mismo `desierto` (arena, arenisca, el mismo bazar de viñeta). Eran la misma mazmorra con otro nombre.

- **El mecanismo** (`juego/src/mundo/acto2_zonas.ts`, `VARIANTE_ZONA`; `tematicaDe(def)` en `zona.ts`): lo propio de cada zona va
  encima de su tema sin tocar el tema (las tablas por tema siguen igual para las demás zonas). Campos: `piso`, `parches`,
  `camino`, `oscuridad`, `borde`, `disperso`, `grande`, `luces`, `deco`, `extra`, `vinetas`, `muroX`/`muroY` (con muro propio no
  va la sillería genérica de la Forja), `estilo` (escombro, relleno y aderezo), `pared` (`PARED_TEMA`), `castigo` (el relato de
  los campamentos comunes), `foco` y `brasero` (el asiento del jefe), `sala` (ancho, alto, galerías largas, área por sala y sala
  mayor), `hileras` (lo grande de las salas va en filas a lo largo de la galería), `pisoExt` (el piso por baldosa afuera),
  `silueta` (ensenadas y macizos), y para el dibujo `tinta` (el color de la oscuridad, `dibujarLuz` en escena.ts), `haz` (color y
  densidad de los haces del techo, `null` sin haces) y `motas`. **`__acto<N>Viejo`** apaga lo de ese acto (`varianteDe`). Los
  dados de antes se tiran igual donde se pudo, pero las zonas del acto cambian (pisos, trazado, silueta, viñetas): **`MAPA_V`
  pasó a 5** (se pierde solo la niebla).
- **Pisos nuevos** (`src/engine/gotico/catalogo/acto2_pisos.ts`, en el catálogo para no mover `__PINTOR__`; se empujan a `PISOS`
  y van en `PISO_DOBLE` de motor/assets.ts): arena de duna con rizos del viento, barro seco en placas con costra de sal, losas
  de calle con arena en las juntas, piedra negra del pozo con charcos, agua negra, losas doradas con el sol de bronce embutido,
  basalto pulido con filete de oro y pórfido, losas largas de fosa con el polvo de las vendas y el suelo de la cueva con la
  arena que entra y quitina. Lab sin servidor: `npx tsx juego/herramientas/_m_pisos_lab.mts <ids>` (no se sube).
- **Piezas nuevas** (`catalogo/acto2.ts`, tema `acto2`: ningún riego viejo las toma): los muros de cada tumba
  (`a2_muro_pozo` con los nombres de los que bajaron, sogas, el reguero y los nombres raspados; `a2_muro_sol` con el gran disco,
  los rayos, la procesión y el friso de oro y lapislázuli; `a2_muro_dormidos` con tres hileras de nichos y sus dormidos, vendas y
  nichos sellados; `a2_muro_rey` de basalto con el rey de oro y el hueco claro donde debería ir su sombra, los reyes de antes con
  la suya y paneles de oro con el nombre raspado), con su fila en `ESQUINAS_MURO`; la boca del pozo con su cabria, sogas y cubos,
  la charca negra, la piedra de los nombres; la columna del sol, el altar que mira hacia abajo, el sol caído; el lecho del
  dormido, las vendas; la estatua del rey, su tesoro; el nido de escarabajos, la nidada que alumbra verde, las mudas, la arena que
  cae del techo; y afuera la columnata, la casa caída y la fuente seca de las Ruinas y la barca varada del Oasis. Lab:
  `t1020_pieza_lab.mts a2_muro_pozo,...` (`/tmp/requiem-pruebas/acto2/lab`).
- **Cada zona**: las **Dunas** sin viñetas ni ruinas, casi sin ensenadas (se ve lejos), dunas altas, caravanas; el **Oasis Muerto**
  con el lecho seco en el medio (barro en placas y su orilla de tierra), palmeras muertas, la barca varada, el oasis seco; las
  **Ruinas** con calles enlosadas en cuadrícula y plazas, casas caídas, columnatas, fuentes, esfinges; el **Pozo** negro azulado
  con la luz fría de arriba y piedras de nombres en filas; los **Nombres Borrados** casi todo agua negra, nombres raspados, sin
  haces; el **Templo del Sol** de oro, con la sala mayor grande, columnas con disco, haces de oro y motas de oro; la **Galería de
  los Dormidos** en galerías largas con los lechos en hilera a los dos lados del paso; la **Cámara del Rey** de basalto y pórfido,
  salas grandes, la avenida de estatuas, sin un solo haz, oscuridad morada; la **Cueva de los Escarabajos** verde parda con nidos,
  huevos que alumbran y arena que cae. Cada una con su castigo de campamento y su asiento del jefe.
- **Segunda vuelta (revisión del coordinador)**: el lecho del Oasis Muerto se leía como un damero oscuro que tapaba todo: ahora
  es solo el medio (`a2_barro_seco` en placas de dos tamaños que se mezclan, tonos de barro pardo a casi arena, el canto claro
  donde se levanta la costra, grietas pardas y no negras) con su orilla (`a2_barro_orilla`: arena con costras sueltas) y la
  arena domina afuera. La Galería de los Dormidos: sin el escombro del frente, las piedras sueltas ni el aderezo de los muros
  (`limpio`), los huecos entre galerías son la arena que entró (`relleno`: dunas en vez de pilas de sillares), los lechos en
  hilera en todas las salas (también la mayor), y su color: caliza tostada, vendas de lino, resina ámbar en los cuencos y en
  las vendas, el friso pintado de ocre y turquesa con el ojo que vela, el surco de ocre en las tapas, oscuridad y haces ámbar.
  En el desierto el santuario de runas moradas (`com_santuario_obelisco`) se leía como una pieza de otro mundo parada en la
  arena: las zonas del acto 2 dan solo el altar de cuernos y el monolito pálido (`santuarios`, el efecto es el de siempre).
- Ojo: un servidor de desarrollo que se levantó antes de crear un archivo nuevo en `catalogo/` no lo ve (el `import.meta.glob`
  se resuelve al cargar): la zona sale sin esas piezas (sin muros). Reiniciar el servidor después de agregar archivos al catálogo.
- Fotos: `node juego/herramientas/t1040_acto2_fotos.cjs <etiqueta> [zonas]` (mismos puntos relativos del mapa: entrada, tres
  fijos, jefe, hito; `BANDERAS=__acto2Viejo` el antes) y `python3 juego/herramientas/t1040_lamina.py antes ahora`
  (`/tmp/requiem-pruebas/acto2/lamina_<zona>.png` y `lamina_tumbas_{p1,p2,entrada}.png`: las seis de bajo tierra lado a lado).
- Pruebas: tsc, t1000 (todo en su piso), t1014 (96 iguales), t1015 (0 tapados), t1033 en las 9 zonas (antes y ahora: flotando 23 a
  14, repetidos 43 a 34, montados 143 a 83), t855 (0 de 192), t370 (288, 0 malas), conectividad 20 (1920), t1011 `todas 2`
  (`SEMILLA=5000`, 0 atascados, objetiva 0), t995 (0), t440, t450, t500, t1001 y t961.

## Cada zona con lo suyo: el acto 3 (22 nov 2026)

La Selva y el Manglar tenían `selva`, las Cavernas Inundadas y el Nido `cueva`, y las Calles, el Palacio, los Escalones y el
Vientre `templo` (el mismo muro de glifos con musgo, la misma arenisca y la misma luz de brasas): las cuatro de obra eran una sola.

- **Pisos nuevos** (`catalogo/acto3_pisos.ts`): la hojarasca de la selva (hojas de dos verdes y alguna roja, raíces y tierra
  negra), el lodo negro del manglar con charcos y raíces, la cueva inundada (roca mojada y media cueva de agua quieta), el piso de
  seda del nido (mantos de seda, hilos sueltos y huesos), el mosaico de jade y oro del palacio con agua encima, los escalones del
  templo con musgo en el canto y la carne de la Madre con venas y raíces.
- **Muros nuevos** (`catalogo/acto3.ts`, tema `acto3`, con su fila en `ESQUINAS_MURO`, igual que `tem_muro_musgo`):
  `a3_muro_casas` (las fachadas que se tragó el agua: revoque claro, la piel verde hasta la marea, puertas con arco abiertas o
  tapiadas, ventanas con la contraventana colgando, el alero de vigas y las lianas) y `a3_muro_jade` (obsidiana con tres paneles
  de jade en marco de oro, la greca escalonada, la serpiente emplumada, los discos con su ojo verde y las cabezas que escupen agua).
- **Cada zona**: la **Selva** de hojarasca verde oliva; el **Manglar** de lodo negro con charcos, chozas en pilotes, barcas y
  canoas; las **Cavernas Inundadas** azul negro con agua, gours y hongos que alumbran, haces fríos; el **Nido** de seda gris con
  capullos, nidos de huesos y árboles de telaraña, violeta negro y sin haces; las **Calles** con fachadas ahogadas sobre el adoquín
  con musgo, canoas, columnas de serpiente y ruinas, verde agua; el **Palacio** de jade, obsidiana y oro con ídolos y pedestales con
  orbes, motas de oro; los **Escalones** ocres con el muro de musgo y raíces, ídolos y altares; el **Vientre** de carne roja con la
  pared de carne, huevos y capullos. Cada una con su castigo de campamento.
- **El Manglar, segunda pasada** (el coordinador: en la lámina la Selva y el Manglar eran el mismo verde negro): agua de verdad
  (`a3_agua_negra`: agua negra verdosa con el cielo gris reflejado en manchas anchas y las ondas a lo ancho de la pantalla, anillos,
  lenteja de agua y alguna hoja; caminable como todo piso) en canales que serpentean y charcas (`pisoExt`, con su orilla de
  `pantano`), los manglares de raíces zancudas en el riego, lo grande y el borde, oscuridad 0,42 y la tinta verde gris fría
  ([9, 14, 15], la Selva va cálida), y la neblina baja propia (`bruma` en `VarianteZona`: más jirones, más tupida y verde gris;
  `ambienteAire` en ambiente.ts la lee). Brillo 39 (selva 37).
- Brillo medio sin el HUD (antes y ahora): selva 36 y 36, manglar 38 y 39, inundadas 42 y 43, nido 36 y 35, calles 33 y 39,
  palacio 38 y 34, escalones 43 y 40, vientre 45 y 34.
- Fotos: `DIR=/tmp/requiem-pruebas/acto3` (antes con `BANDERAS=__acto3Viejo`); láminas `lamina_mazmorras_{p1,p2,entrada}.png`,
  `lamina_<zona>.png` y `ext_lamina.png` (selva y manglar, antes arriba).
- Pruebas: tsc, t1041, t1000 (todo en su piso), t1014 (96 iguales), t1015 (0 tapados), t1033 en las 8 zonas, t370 (288, 0
  malas), conectividad 20 (1920), t855 (0 de 192), t1011 `todas 2` (`SEMILLA=5000`, 0 atascados, objetiva 0), t995 (0 atascados,
  0 pegados), t440, t450, t500, t1001 y t961.

## Cada zona con lo suyo: el acto 4 (22 nov 2026)

Los Picos y el Paso del Glaciar tenían `nieve` (la misma nieve con placas de hielo), las dos Minas de los Gigantes `mina`, la
Grieta, las Cuevas del Aliento Helado y el Trono de Hjaldur `hielo` (la misma cueva de roca escarchada) y la Cripta del Rey
Bárbaro era la cripta del acto 1 (`cripta`: lajas, nichos de calaveras, Santa Oria en el norte).

- **Pisos nuevos** (`catalogo/acto4_pisos.ts`): nieve barrida sobre pizarra negra con liquen, el hielo azul del glaciar con
  grietas hondas, la tierra negra del socavón con tablones y charcos, la roca de la veta con vetas de oro y mena roja, las losas
  de pizarra del túmulo con escarcha y alguna runa, el hielo hondo de la grieta en capas, la roca escarchada en plumas y las
  tablas heladas del salón.
- **Muros nuevos** (`catalogo/acto4.ts`, tema `acto4`, con su fila en `ESQUINAS_MURO`): `a4_muro_tumulo` (piedra seca de pizarra
  entre postes de madera, la tierra del túmulo encima con poca nieve, escudos con lanza, la losa con la sierpe de runas que
  brilla) y `a4_muro_salon` (la pared de tablones de un gran salón del norte, postes tallados con cabezas de dragón, escudos,
  y el hielo que se lo tragó: costras, carámbanos de la viga).
- **El trazado**: `organica` en `VarianteZona` (`tematicaDe` la copia): con `null` una zona de un tema de cuevas sale con salas de
  obra. El **Trono de Hjaldur** ahora es el salón (salas de 5 a 7, la mayor de 8 x 7, `limpio`), no otra cueva.
- **Cada zona**: los **Picos** de nieve y pizarra con piedras rúnicas, hitos, túmulos, armas clavadas y pinos, gris de piedra; el
  **Glaciar** de hielo azul con la senda de hielo viejo (`camino: 'hielo'`) y lenguas de nieve, seracs, cristales, soldados
  presos, el mamut, azul frío; los **Socavones** inundados (tierra negra, tablones y charcos negros, sin haces, frío); la **Veta
  Madre** con las vetas de oro, mineral, tolvas, el horno, haces y motas de oro; la **Cripta del Rey Bárbaro** un túmulo del norte
  (losas de pizarra, el muro de piedra seca, piedras rúnicas, túmulos, cuernos y escudos, la horca de castigo, ámbar de
  brasero); la **Grieta** de hielo hondo azul casi negro con seracs, columnas con presos y cristales; las **Cuevas del Aliento
  Helado** de roca cubierta de escarcha blanca, osamentas, fuego azul, gris blanco; el **Trono** con tablas heladas, el muro del
  salón, pilares rúnicos, estatuas de hielo, braseros y el trono de escarcha.
- Brillo medio sin el HUD (antes y ahora): picos 84 y 85, glaciar 84 y 68, socavones 46 y 43, veta 43 y 41, túmulo 42 y 45,
  grieta 49 y 43, cuevas 58 y 65, trono 50 y 56.
- Fotos: `DIR=/tmp/requiem-pruebas/acto4` (antes con `BANDERAS=__acto4Viejo`); láminas `lamina_mazmorras_{p1,p2,entrada}.png`,
  `lamina_<zona>.png` y `ext_lamina.png` (picos y glaciar, antes arriba).
- Pruebas: tsc, t1041, t1000 (todo en su piso), t1014 (96 iguales), t1015 (0 tapados), t1033 en las 8 zonas, t370 (288, 0
  malas), conectividad 20 (1920), t855 (0 de 192), t1011 `todas 2` (`SEMILLA=5000`, 0 atascados, objetiva 0), t995 (0 atascados,
  0 pegados), t440, t450, t500, t1001 y t961.

## Cada zona con lo suyo: el acto 5 (22 nov 2026)

Las Llanuras de Ceniza y el Río de Lava tenían `infierno` (la misma tierra roja), el Abismo de los Susurros y las Islas sobre la
Nada `abismo`, y la Fragua de Ozmaren, la Garganta y el Corazón de la Brasa `santuario` (la tierra roja, la pared de carne y los
mismos braseros).

- **Pisos nuevos** (`catalogo/acto5_pisos.ts`): ceniza gris en dunas con carbón y ascuas, basalto negro en losas con la lava en las
  juntas, la piedra del vacío violeta con estrellas y runas, las planchas remachadas de la fragua con canaletas al rojo, la Herida
  (piedra abierta como carne con la sangre viva en las costuras) y la obsidiana con las venas de la brasa al blanco.
- **Muros nuevos** (`catalogo/acto5.ts`, tema `acto5`, con su fila en `ESQUINAS_MURO`): `a5_muro_fragua` (planchas de hierro
  remachadas, hollín, la boca del horno al rojo, herramientas colgadas) y `a5_muro_obsidiana` (lajas de obsidiana; `herida` con la
  sangre que corre por las grietas, `brasa` con las venas al blanco, `runas` con las runas violetas, `liso` para las esquinas).
- **Cada zona**: las **Llanuras** de ceniza gris sin viñetas (su tierra roja tapaba la ceniza), con árboles muertos, colosos,
  ruinas y piras; el **Río** de basalto negro con la lava, sin viñetas, obsidiana, fumarolas, géiseres y columnas de fuego; el
  **Abismo de los Susurros** violeta con el muro de runas, círculos de runas, jaulas y almas; las **Islas** de piedra del vacío
  con tinta azul de noche; la **Fragua** de hierro y hollín con hornos, forjas y calderos, naranja; la **Garganta** carmesí,
  mojada, con la obsidiana que sangra, espinas y ganchos; el **Corazón** de obsidiana y oro blanco con columnas de fuego y
  pentáculos.
- Ojo: las viñetas de un tema estampan su propio piso (`m.pisos`): en una zona con piso propio pueden tapar buena parte. En las
  Llanuras y el Río eran unas 90 baldosas de tierra roja.
- Fotos: `DIR=/tmp/requiem-pruebas/acto5` (antes con `BANDERAS=__acto5Viejo`); láminas `lamina_mazmorras_{p1,p2,entrada}.png`,
  `lamina_<zona>.png` y `ext_lamina.png` (llanuras y río, antes arriba).
- Brillo medio sin el HUD (antes y ahora): llanuras 37 y 43, río 49 y 47, abismo 15 y 14, islas 22 y 19, fragua 42 y 38, garganta
  37 y 30, corazón 46 y 43.
- Pruebas: tsc, t1041, t1000 (todo en su piso), t1014 (96 iguales), t1015 (0 tapados), t1033 en las 7 zonas, t370 (288, 0
  malas), conectividad 20 (1920), t855 (0 de 192), t1011 `todas 2` (`SEMILLA=5000`, 0 atascados, objetiva 0), t995 (0 atascados,
  0 pegados), t440, t450, t500, t1001 y t961.

## Cada zona con lo suyo: el acto 6 (22 nov 2026)

El coordinador (por Rick, "revisar todos los actos"): cuatro mundos abiertos con `ahogada` y cinco mazmorras con
`catedral_ahogada` salían con el mismo piso de lajas con musgo y agua, el mismo muro de vitrales y el mismo riego.

- **El mecanismo, para todos los actos**: `juego/src/mundo/zonas_propias.ts` junta las tablas de cada acto (`acto2_zonas.ts`,
  `acto6_zonas.ts`...) en `VARIANTE_ZONA` y da `varianteDe` (con `__acto<N>Viejo`). El ruido de los pisos de afuera está en
  `ruido_zona.ts`. `t1041_zonas_propias.mjs` revisa las tablas contra el manifiesto: cada pieza, variante, muro y piso que se
  nombra tiene que estar horneado (un muro con una variante `_der` sin hornear dejaba el tramo sin muro).
- **Pisos nuevos** (`catalogo/acto6_pisos.ts`, usa los ayudantes que exporta `acto2_pisos.ts`): arena gris mojada con las líneas
  de la marea, coral de hueso en crestas con charcas, adoquín negro y brillante con charcos, las losas de la plaza en anillos con
  la rosa de bronce, la cripta inundada (losas bajo agua verde), las tablas mojadas del campanario y la piedra del faro en
  anillos con hollín.
- **Cada zona**: la **Costa** de arena gris con lo que escupe el mar (cascos, mástiles, anclas, botes, barriles, ahogados) y luz
  azul gris; el **Arrecife** de coral blanco con charcas, ballenas, conchas, tentáculos y coral que alumbra, verde mar; las
  **Calles Mojadas** con adoquín en cuadrícula, agua entre manzanas, puertas tapiadas, casas caídas y faroles; la **Plaza de las
  Ánimas** con la plaza en anillos en el medio, santos, la pescadora, la torre, campanas y cruces de marinos, luz morada; el
  **Faro** de piedra gris en anillos con la sillería de la costa, aceite, redes y faroles fríos, sin haces; las **Criptas
  Inundadas** con agua verde, pared de toba húmeda, sarcófagos y algas, verde ahogado; el **Osario Ahogado** con piso de hueso,
  pared de cráneos, pozos de huesos y coral sobre los muertos, sin haces; la **Nave** con el damero, los vitrales, bancos,
  santos, el rosetón caído y haces fríos de los vitrales; el **Campanario** con tablas negras, el muro de la torre, campanas
  colgando y caídas y sogas. Cada una con su castigo y, las del jefe, su asiento.
- Ojo: `cri_muro_nichos` mide 5 x 2: en las criptas angostaba un cuello y un santuario de 3 x 3 lo cerraba (t370 contó una sala
  aislada en a6_criptas). Las criptas van con `cat2_pared_toba` (5 x 1). Las columnas con percebes en filas se montaban (t1033):
  la nave y las criptas usan los pilares de siempre.
- **Segunda vuelta** (el coordinador: el faro no se leía como faro y los de afuera salían oscuros):
  - **El faro es un faro** (`catalogo/acto6.ts`, tema `acto6`, fila en `ESQUINAS_MURO`): `a6_muro_faro` de cal con la faja roja,
    troneras por donde entra la luz fría del mar, sogas y algún tramo roto; adentro la escalera de caracol (`cri_escalera_caracol`
    en todas las salas), la linterna muerta (`a6_linterna_faro`, apagada o rota, es el asiento del jefe), redes, aceite y haces
    fríos y ralos (`haz.dens` 0,0085). Va `limpio` (sin escombro de obra) y el relleno es roca con percebes.
  - **Afuera con luna**: oscuridad 0,36 a 0,40 y la tinta de la oscuridad más clara; `FAROL` (farol de pescador, boya con luz y
    farol de altar encendido) va en `luces` y en `extra` (en los exteriores `deco` no se usa), y el arrecife suma coral que
    alumbra. Brillo medio de la vista sin el HUD (`/tmp/claude-0/brillo.py`, no se sube): costa 41, arrecife 56, calles 45,
    plaza 45, contra páramo 36 y selva 36.
- Fotos: `DIR=/tmp/requiem-pruebas/acto6 node juego/herramientas/t1040_acto2_fotos.cjs <etiqueta> <zonas>` (el antes con
  `BANDERAS=__acto6Viejo`) y `DIR=... LADO=<mazmorras> python3 juego/herramientas/t1040_lamina.py antes ahora`
  (`/tmp/requiem-pruebas/acto6/lamina_mazmorras_{p1,p2,entrada}.png`, `lamina_<zona>.png`, `ext_antes.png` y `ext_ahora.png`).
- Pruebas: tsc, t1041, t1000 (todo en su piso), t1014 (96 iguales), t1015 (0 tapados), t1033 en las 9 zonas (flotando 23 a 18,
  salida 1 a 0), t370 (288, 0 malas), conectividad 20 (1920), t855 (0 de 192), t1011 `todas 2` (`SEMILLA=5000`, 0 atascados,
  objetiva 0), t995 (0), t440, t450, t500, t1001 y t961.

## Cada zona con lo suyo: el acto 7 (22 nov 2026)

Dos mundos abiertos con `celestial`, las dos partes de las Islas de Oro con `celestial_islas` y cuatro interiores con
`celestial_interior` salían con la misma arenisca, la misma muralla de runas y el mismo riego de oro y mármol.

- **Ojo con `fortaleza` y `arcano`**: al final de `generarZona` esos dos pisos se cambian por `baldosa_catedral` (en las
  mazmorras) y `arenisca` (se veían de prueba). Por eso las Islas no cambiaban con solo elegir otro de esos dos: van con pisos
  propios.
- **Pisos nuevos** (`catalogo/acto7_pisos.ts`): los astros (lapislázuli con estrellas de oro, constelaciones y el aro de una
  esfera armilar), el relicario (alfombras de terciopelo carmesí con filete de oro sobre mármol), los peldaños de mármol, el
  oro reseco agrietado con la sangre seca en las grietas, la ceniza sobre mármol, el musgo de oro con piedras de paso y las losas
  de oro y mármol de las Islas.
- **Muros nuevos** (`catalogo/acto7.ts`, tema `acto7`, con su fila en `ESQUINAS_MURO`): `a7_muro_astros` (lapislázuli con
  estrellas que brillan, constelaciones y la esfera armilar), `a7_muro_relicario` (mármol con tres nichos de arco, el relicario
  de oro con su halo sobre terciopelo y las velas) y `a7_muro_sed` (placas de oro resecas que se despegan, la sangre que baja y
  las bocas).
- **Cada zona**: el **Cielo Roto** de ceniza sobre mármol con lo que se cayó del cielo (ángeles, la cabeza del coloso, alas,
  lanzas, torres), gris ceniza; el **Jardín** de musgo de oro con suplicantes, árboles de oro muertos y fuentes secas; las **Islas
  del Puente Quebrado** de mármol blanco con oro, azul de cielo y motas de oro; las **Islas Altas** de ceniza con el oro que se
  seca, gris violeta; la **Bóveda** de lapislázuli con estrellas en piso y muros, esferas y atriles, motas de oro; el
  **Relicario** carmesí y oro con nichos y relicarios; las **Escaleras** de peldaños blancos, sillería del cielo con pilastras,
  ángeles y mucha luz blanca que baja; el **Trono** de oro reseco con la sangre en las grietas, muros que sangran y brasas que
  suben. Las Islas siguen siendo islas (`celestial_islas` no cambia de trazado).
- **Segunda vuelta** (el coordinador: las Islas casi iguales, las Islas Altas oscuras, las Escaleras quemadas en blanco, una
  cuadrícula marcada y manchas negras en el Cielo, el musgo plano): las Islas del Puente van con `a7_oro_losas` (mármol gris azul
  con juntas de oro, oscuridad 0,28) y las Islas Altas con `a7_losas_ceniza` (ceniza con parches de oro y brasas que suben,
  oscuridad 0,3); mirado en el juego, no solo en el código. Las Escaleras con `a7_marmol_esc` (más oscuro: los muros siguen
  blancos y el piso se lee) y menos haces (0,006). El Cielo con la junta suave y la ceniza más clara, y menos nubes en el borde;
  el Jardín con el musgo en matas (`a7_musgo_verde`, `a7_tallo_oro`). Brillo (sin HUD): islas 31 y 25, escaleras 73, cielo 81,
  jardín 70.
- Fotos: `DIR=/tmp/requiem-pruebas/acto7` (antes con `BANDERAS=__acto7Viejo`); láminas `lamina_mazmorras_{p1,p2,entrada}.png`,
  `lamina_<zona>.png` y `ext_lamina.png` (cielo y jardín, antes arriba).
- Pruebas: tsc, t1041, t1000 (todo en su piso), t1014, t1015 (0), t1033 en las 8 zonas (antes y ahora: montados 100 a 72,
  repetidos 34 a 32; lo flotando es lo del vacío, a propósito), t370 (288, 0 malas), conectividad 20 (1920), t855 (0), t1011
  (`SEMILLA=5000`, 0 atascados), t995, t440, t450, t500, t1001 y t961.
- Ojo al limpiar atlas huérfanos de los horneados con `SOLO`: los pisos (`p`) del manifiesto son listas, no objetos con `f`. Un
  limpiador que solo mire `f` borra los atlas de pisos en uso (pasó una vez y se recuperaron de git).
  `juego/herramientas/_m_huerfanos.py` (no se sube) recorre todo.

## Monumentos de los actos 2 a 7 (22 y 23 nov 2026, rama `monumentos`)

Rick: "algo emblemático por acto como la catedral que sale en el acto 1, bien representativo del acto, MUY bien elaborado y de
tamaño BIEN grande". Y después: "no hagas la misma catedral pero con diferente material, haz algo totalmente nuevo". Cada
monumento tiene su propia arquitectura y su silueta. No llevan naves con tejado a dos aguas, agujas, rosetones ni
contrafuertes góticos, salvo Ysmeral, que por canon es catedral pero hundida y escorada. Cada uno va en el centro de un mundo
abierto, y su puerta es la salida a la mazmorra importante del acto, la que esa zona ya tenía. No cambia ningún id de zona ni
de salida. **`MAPA_V` pasó a 6**: se pierde solo la niebla.

- **Dónde**: `juego/src/mundo/monumentos.ts` (`MONUMENTOS`: piezas, puerta, salida, atrio con su piso, lo que va suelto
  alrededor, color de luz y motas). `PIEZA_MONUMENTO` es el regex de las piezas: no se riegan con el tema y no llevan bruma.
  Las piezas están en `src/engine/gotico/catalogo/monumento_<sol|yhuantl|hrimgard|fragua|ysmeral|escalera>.ts`. El oficio
  común está en `monumentos_kit.ts`:
  - el marco F: u hacia la cámara, v a la derecha, y `deAvenida` vuelve a la grilla.
  - `partir`: corta cada poliedro a la caja de su pieza (`recortarConv`) y entierra todo con una `resta` a −600. Con −80, la
    obra hundida asomaba como una losa suelta.
  - las siete piezas `atras`, `atras_i`, `atras_d`, `medio`, `izq`, `der` y `frente`, con la puerta en [10,10].
  - `fondoMonumento`.

  `monumentos_kit2.ts` tiene `tronco`, `gola`, `aro`, `sentado`, `derrumbe` y `sillares`. Cada monumento sale de su propio azar
  por el nombre. Nada de `r()` adentro de callbacks del catálogo. `__sinMonumentos` vuelve a la boca de siempre.
- **Los seis**:
  - acto 2, `a2_ruinas` → `a2_sol`: el Templo del Sol Caído, con colosos a los lados de la avenida, el sol caído con el andamio
    de los saqueadores y braseros.
  - acto 3, `a3_pantano` → `a3_templo1`: la pirámide de Yhuantl, diez gradas con la escalera, una ceiba colosal que la agarra,
    la puerta en máscara, estelas con cara, tambores y el altar de sangre.
  - acto 4, `a4_glaciar` → `a4_hielo1`: la Boca del Aliento. Terrazas de glaciar, el arco portal con la sierpe, el arco de
    hielo, el barco preso y los jarls en tres valores de piedra (`mon_hr_claro`, `mon_hr_oscuro`).
  - acto 5, `a5_rio` → `a5_fragua`: la Fragua de Ozmaren. Un cono de basalto en columnas con cintas de lava, humo, chimeneas, la
    boca encendida, yunques, cadena y moldes. El río de lava va por el costado que cruza el camino (`rioDeLava`).
  - acto 6, `a6_barrio2` → `a6_catedral1`: la Catedral de las Campanas Ahogadas, hundida y escorada. Ventanales con tracería,
    fajones, una campana en el rosetón, bronce con verdín, el campanario, el derrumbe del frente y los pilares (uno ladeado).
  - acto 7, `a7_jardin` → `a7_escaleras`: la Escalera al Trono.
    - Un corro de siete columnas sobre el estrado y el haz de luz del centro.
    - 40 losas que suben en caracol, nueve a la deriva y seis caídas.
    - Arriba, el halo partido (aro de radio 176, inclinado 52°) con la gloria y la raja en zigzag.
    - Dentro de la gloria, el trono a contraluz: un tercio del aro, en tres cuartos, con patas finas, brazos con garras,
      respaldo en punta y siete púas, y un canto de oro pálido que alumbra (`mon_es_canto`).
- **En el mundo** (`zona.ts`):
  - Mapa: los exteriores con monumento crecen 4 por lado en `tamZona`. Los campamentos siguen con el área de `def.tam`.
  - Claro del jefe: se busca con la huella de verdad y el marco, con radios de 14 bajando a 9.
  - `asentarJefe` vuelve a correr después de `asentarAtrio`:
    - las celdas que no se alcanzan cuentan como bloqueadas.
    - un tercer paso saca lo que se puede quitar cerca del punto con ruedo de 10. `__ruedoViejo` lo apaga.
  - Vista de la avenida: `enInterior` no deja casas en la cuña que se ve por la avenida. `asentarAtrio` saca de esa cuña lo alto
    (caja de más de 70). `__vistaTapada` lo apaga.
- **El dibujo** (`render/escena.ts`):
  - Cámara: sube frente a lo grande, a 290 como mucho junto a la puerta. Desde unas 12 celdas sube con la distancia hasta
    `yc − 70`. `__alzarCorto` lo apaga.
  - Niebla: cerca de un monumento bajan los bancos de niebla, `fx_niebla` y `fx_ventisca` (`cercaMon`, `__nieblaMonViejo`). Las
    piezas del monumento no llevan bruma de altura (`__brumaMonumento`).
  - Recorte: una pieza abre su ventana solo si su máscara tapa al héroe de verdad (`opacoSobre`). `__tapaCaja` vuelve a la caja.
- **La panorámica** (`render/escena.ts`, `panoramicaActiva`): el aro del acto 7 no entra en la pantalla con el héroe a la
  vista, así que la cámara sube a la cima y vuelve.
  - Tiempos: sube 0,9 s, se queda 0,7 y baja 0,9.
  - Solo sale la primera vez por sesión, al acercarse.
  - El mundo espera mientras dura (`main.ts` pausa con `panoramicaActiva()`).
  - Una tecla o un clic la cortan.
  - Va por `acc.temblor`.
  - `__sinPanoramica` la apaga y `__panoT` da su reloj.
  - Prueba: `t1313_panoramica.cjs <etiqueta> [zona]` (`CLIC=1` la corta) graba cuadro a cuadro.
- **Herramientas**:
  - `npx tsx juego/herramientas/t1310_monumento_lab.mts <id> [variante]` (sin servidor, `SOLO=` las piezas, con una persona
    en la puerta).
  - `t1311_monumentos_juego.cjs <etiqueta> [zonas] [puestos]` (puerta, lejos, muy_lejos, costados y detrás; falla si se corta
    de frente; `CORTE`, `ALTOS=1`).
  - `python3 juego/herramientas/t1312_lamina.py <acto> <id> <etiqueta> <zona>` arma las láminas `acto<N>_lab`, `_juego` y las
    de lado a lado con la catedral en `/tmp/requiem-pruebas/monumentos/laminas` (`DIF`, `E1080`).
  - Hornear una pieza: `RELIEVE=1 GRUPOS=o SOLO=mon_<id> npx tsx juego/hornear/hornear.mts && python3
    juego/hornear/atlas_webp.py`, y después `node juego/herramientas/t1013_cajas.mjs`.
- **Pruebas**: Todas pasaron el 23 nov con el servidor fresco:
  - tsc.
  - t1000: todo en su piso, los ruedos 9 o más, a3_pantano 10.
  - t1014: 96 zonas iguales.
  - t1015: 0 tapados.
  - t1033 en las seis zonas, en 3 semillas, comparado con `__sinMonumentos`: montados 132 contra 122, flotando 38 contra 41,
    hito sin explanada 0 contra 1. Las piezas de un mismo monumento no cuentan como montadas entre ellas (`MON_JUNTO=1` las
    cuenta).
  - t1030: 72 de 72 enteros.
  - t855: 0 distintas en 192.
  - t370: 288, 0 malas.
  - conectividad 20: 1920 mapas conectados.
  - t1011 `todas 2` con `SEMILLA` 5000, 6000 y 7000: 0 atascados en las tres. La cuenta objetiva da 1 en la 6000, en
    a1_abadia2, el caso conocido de "Enemigos repartidos": no es una zona con monumento.
  - t995: 0 atascados y 0 pegados.
  - t440, t450, t500, t1001 y t961.
  - t1313: 5 cuadros de panorámica, t máximo 2,1 s, el mundo quieto, y el clic la corta.
- **Arreglos de la última vuelta** (`asentarAtrio` y los lugares de `exterior`):
  - Nada montado sobre la obra: lo suelto que queda 60 % dentro del dibujo de una pieza del monumento o de su marco sale (un
    muerto encima de una estela, matas sobre un pilar). Los cofres y los pozos que quedaban detrás de la obra se mudan al
    punto más cercano donde se ven (hasta 26 celdas), siempre sobre piso que se alcanza y con el anillo libre.
    `__montadosAtrio` lo deja como antes.
  - El hito ya no cae pegado a la obra ni en la cuña de la avenida (`lejosMon`, `__hitoContraMon`). Antes, el gigante del
    glaciar salía con la explanada debajo de la Boca del Aliento y t1030 lo daba cortado.
  - El hito ya no se pierde: la cuña de la avenida lo sacaba en 1 de cada 10 semillas, y `asentarJefe` lo quitaba al abrir el
    ruedo. Ahora da 0 sin hito en 6 zonas por 60 semillas (`_m_hitomon.mjs`, no se sube).
- **Flojo**:
  - Nada se miró en un PC con tarjeta de verdad, solo en la nube (WebGL por software).
  - El trono del acto 7 es una silueta oscura recortada contra la gloria, con poco detalle de cerca. A propósito, pero puede
    pedir más.
  - El acto 3 tuvo su segunda vuelta sin aprobación explícita.
  - Quedan tres cosas montadas que tienen que ver con la obra:
    - en a4_glaciar, la boca de otra salida (`cue_entrada`) y alguna cabaña caen detrás del glaciar en alguna semilla.
    - detrás de la Fragua, rocas del borde.
    - un cofre que no encontró sitio a 26 celdas se queda donde estaba.

    En todos esos casos la ventana de lo alto se abre al pasar detrás.
  - La obra sigue sin mirarse con los sonidos ni con oídos humanos.
  - Los monumentos pesan en atlas: subir en tandas si un push rebota.

## El pueblo grande, a la altura de la gente (6 y 7 dic 2026, rama `movimiento`)

Rick: "en el campamento las tiendas y casas y demás no son proporcionales al tamaño de los jugadores" y, tras la primera vuelta
(gemelas altas con la misma huella: tambor alto, carpa empinada), "si quedaron altos entonces haz el campamento más grande para
desplazarme más fácil y que se guarden todas las proporciones". Medido (puntos sobre los pies): el héroe del B 77 a 90, el de
siempre 75 a 82, la gente 80 a 94. Puertas de antes: carpa redonda 40, carpa 51, pabellón 56, casa de arenisca 66, boca de la
tienda beduina 39, toldo del puesto 57.

- **Piezas grandes** (`src/engine/gotico/catalogo/zz_pueblo_grande.ts`, `PUEBLO_GRANDE`): cada pieza que quedaba chica tiene su
  gemela `<id>_g`, el mismo armado agrandado entero (ancho, fondo y alto con la misma escala, `escala_pueblo.ts`) con la huella
  y el bloqueo agrandados. Carpa x2,1 (puerta 107), carpa redonda x2,5 (100), pabellón x1,9 (106), casa de arenisca x1,6 (106),
  puesto x1,6 (toldo 91 a 104), puerta del palacio x1,3, tienda beduina x2 (la boca 78, la cumbrera 106: es baja de por sí),
  cobertizo de bandidos x1,5, y lo que se usa junto a la gente un 15 a 30 % (carretas, caravana, armero, soporte, muñeco,
  fuente, yunque, cajas, sacos, heno, leña, mesa de guerra, catapulta, ballesta, armería, aljibe, pertrechos, barricada). Lo que
  lleva fuego vivo (fogata, asador, fragua, braseros, caldero) y los muros y torres no cambian. Tema `pueblo_b`: ningún riego las
  toma. El archivo importa explícito los catálogos de donde salen (así se registra después en cualquier orden). No toca objeto.ts
  ni `__PINTOR__`.
- **El trazado** (`juego/src/mundo/pueblo_grande.ts`, en `pueblo()` y `tamZona` de zona.ts): el paisaje de siempre (la misma
  receta y semilla) agrandado `FACTOR` 1,7 veces: posiciones, pisos y la poza, las empalizadas y murallas tendidas otra vez
  contiguas a lo largo del borde nuevo (`agrandarPaisaje`); la pieza que no cabe en su punto se prueba alrededor (`ponerCerca`);
  lo del riego que crece pasa a su gemela si cabe y si no sale (`agrandarSueltos`); el anillo de la gente, la reserva de la plaza,
  los horrores del Refugio, el casco del Barco y las entradas, por la misma escala. Zonas: a1_refugio 80 a 125 celdas de lado,
  a2_oasis, a5_bastion y a7_campamento 70 a 105, a3, a4 y a6 70 a 115. Celdas con un cuadro de 5 x 5 libre alrededor: x4,5 a x5,7.
  Vale en los dos modos (el héroe de siempre tenía el mismo problema). Solo cambian los siete pueblos (`_m_alta_azar.mjs`, no se
  sube: las otras 91 zonas salen iguales). `MAPA_V` no sube: el pueblo se conoce entero al entrar y en el pueblo la partida no
  guarda el punto (se entra por el centro). **`__puebloViejo`** (desde el arranque) vuelve al pueblo chico con las piezas de antes.
- **Pueblo vivo**: las distancias de la ruta del que camina crecen con `FACTOR` (`rutaEntre`); t2500 mide la caja por la misma
  escala.
- Horneado: `RELIEVE=1 GRUPOS=o SOLO=<los _g> npx tsx juego/hornear/hornear.mts && python3 juego/hornear/atlas_webp.py` (1 min) y
  `t1013_cajas.mjs`. Para /prueba/ los atlas van copiados a mano en `public_prueba/mov/extra` con sus filas.
- Fotos: `/tmp/requiem-pruebas/pueblo/lamina2_<pueblo>.png` (el héroe junto a cada puerta, antes a la izquierda),
  `general_<pueblo>.png` (cinco vistas, antes arriba), `mapa_<pueblo>.png` (bloqueo, gente y marcas, misma escala), `lab2.png`.
  Recorrido caminando: `recorrido.cjs` del scratchpad de la sesión (en `/tmp/requiem-pruebas/pueblo/recorrido_ahora`).
- **Tercera vuelta (7 dic)**: la carpa redonda con el vano rehecho (`VANO` en zz_pueblo_grande.ts: la puerta mide unos 95 sobre el
  umbral, el héroe del B 90) y la tienda beduina con la lona alzada (`centro` 80, `lado` 64, `cae` 0,2: la boca, de poste a poste,
  unos 105; antes 65 a 75 en la esquina). Los servicios cerca de la llegada (piedra de viaje y baúl a 12 a 16 celdas de camino
  del centro, la gente a 17 a 27, las salidas a 24 a 34; `_m_pueblo_dist.mjs`, no se sube). Los pueblos ralos se visten
  (`vestirPuebloGrande` y `VESTIR_PUEBLO` en zona.ts, azar propio, capa `pueblo`: racimos del tema a 16 a 34 celdas del fuego,
  lejos de marcas, entradas y del pasillo a cada salida; `__puebloPelado` lo apaga). Solo cambian los pueblos.
  Recorrido (`recorrido.cjs` del scratchpad: el héroe camina a cada salida, la piedra, el baúl, la celda libre más cercana a cada
  PNJ y la puerta de cada pieza grande, con Thor y el coloso de sangre del nigromante): 109 de 109 metas, Barzin incluido; Thor
  queda a 3 a 8 al llegar y el coloso (lento, 2,4) se atrasa hasta 14 en las caminatas largas y alcanza en unos 3 s.

## El héroe debajo de las piezas (7 dic 2026, rama `movimiento`)

Rick en el iPhone: "Mi jugador debajo de los objetos? Tiene que ser perfecto, detrás cuando toca, sobre o delante cuando toca".
La arcanista entre la fuente y una pila de tablas, delante de la carpa redonda del Refugio: se le veía la cabeza.

- **La causa** (medida, `t3200`): cada pieza se ordenaba entera con un número (la suma de su celda de adelante) y su dibujo trae
  horneado lo plano del piso (el disco de tierra, la sombra, la alfombra), mucho más ancho que la huella. Al costado o detrás de
  una pieza grande el cuerpo sumaba menos que la punta de adelante y la pieza entera, disco incluido, se pintaba encima.
  `profHeroe` corría al héroe a lo sumo 4,5 (las piezas del pueblo grande miden hasta 20 celdas) y Thor, la gente y los monstruos
  no tenían ni eso.
- **El arreglo** (`render/orden_piezas.ts`, sin DOM; en `escena.ts` solo el bucle de objetos):
  - Toda pieza de dos celdas o más se pinta en **tiras de 16 puntos, una por diagonal** de celdas (x − y), cada una con la celda
    de más adelante de su huella en esa diagonal; lo que el dibujo echa a los lados también va en tiras de una diagonal (antes una
    sola llegaba al borde del cuadro). Así lo alto tapa solo a quien está detrás de verdad en esa columna, para todo cuerpo.
  - **Lo plano de cada tira** (bajo la fila más baja que todavía es alta, medida en el alto horneado: `suelo_sprite.json`,
    `t3201_suelo_sprite.py`) va con lo plano del piso: nunca tapa un cuerpo. También bajo las franjas de los muros.
  - **Lo de atrás dentro de cada tira** (`capas_sprite.json`, `t3202_capas_sprite.py`): con el alto horneado cada punto sabe en qué
    diagonal de vista cae (x + y = (y + alto · KZ) / 8); cada banda de 8 filas que queda más de 0,75 celdas detrás del número de
    su tira va con el suyo (las alas de la carpa, la copa de un árbol, el halo y las losas de la Escalera). Una pieza de una celda
    con algo atrás (un árbol) también va en tiras. Las piezas con superficies oblicuas a la tira (la Escalera al Trono, el disco del
    sol, el yunque de la Fragua, los hitos, el árbol jaula, las piezas de los monumentos del hielo y la Fragua, un risco del desierto:
    `FINAS` en t3202) van con bandas de una fila y columnas de 4 puntos (2 el disco). 3.393 piezas, 1,3 MB (265 KB comprimido),
    unos 3,4 MB ya leído.
  - Las **anclas** de las salidas (monumentos, catedral) también van en tiras (siguen recortando la niebla con el cuadro entero);
    lo que **se mece** se cizalla tira por tira con el mismo giro; lo que **arde** lleva el fuego encima con el número de la pieza
    entera; lo largo y grueso (un macizo de 9 x 3, una casa alargada) en tiras por diagonal y no en franjas (las franjas son de una
    celda de grueso).
  - **Solo donde hay un cuerpo** (el costo): una pieza se parte solo si tiene un cuerpo cerca en pantalla (héroe, monstruos y
    muertos, gente; caja de 80 x 150 por su escala, con 48 de margen y 0,6 s de más para que no cambie cuadro a cuadro); de sus
    tiras, solo las columnas que pisa la caja de un cuerpo quedan partidas, y en esas solo las filas que pisa (con 8 de margen); lo
    demás va en trozos enteros con el número de la pieza entera y lo de al lado con el mismo número se junta en una llamada
    (`soloDondeHayCuerpo`). Las tiras se calculan una vez por pieza y cuadro de su dibujo (`_partes`, `_franjas` en el objeto).
    `__tirasSiempre` parte toda pieza, `__tirasTodas` todas sus tiras. Una pieza en tiras abre la ventana de lo alto en todas
    sus tiras (el óvalo se cortaba a regla en el borde de una tira; `__ventanaPartida` lo de antes).
  - Estar detrás de algo que se pisa por dentro (fosa, círculo, puente) ya no baja al héroe (`profHeroe`): quedaba debajo de las
    tiras de la pieza alta de al lado.
  - Banderas: `__piezasEnteras` (todo lo de antes), `__anclaEntera`, `__meceEntera`, `__fuegoEntero`, `__franjaGruesa`,
    `__sinCapas`, `__pisableBaja`.
  - Después de hornear: `t1013_cajas.mjs`, `t3201_suelo_sprite.py` y `t3202_capas_sprite.py`, en ese orden.
- **Prueba** `t3200`: `node juego/herramientas/t3200_zonas.mjs <zonas.json>` (`HEROE=<id>` la semilla de ese héroe en cada zona)
  vuelca los 7 pueblos y 12 zonas de combate; `python3 juego/herramientas/t3200_heroe_tapado.py <zonas.json> antes|ahora b|actual`
  pone al héroe (la arcanista del B o el templario de siempre) en cada celda que se pisa a 3 de una pieza, emula el orden de
  escena.ts y cuenta los puntos del cuerpo tapados por una pieza que está detrás (con su alto horneado, margen 0,75 celdas; un
  caso son 3 puntos). Ojo: emula `Math.round` de JS (el `round` de Python redondea .5 al par y corría las huellas pares).
  Un punto mal tapado no cuenta si encima lo tapa con razón una pieza que está delante (`SIN_VISTO=1` lo cuenta). Resultado (héroe
  `pueblofijo1`, 108.672 posiciones): B 2.514 a 0, el de siempre 2.302 a 0. Deja los puntos de cada caso en
  `v3_t3200_<modo>_<héroe>_puntos.json`, y **`t3205_visto.cjs`** los mira en el juego: con la cámara quieta, una foto con el héroe y
  otra sin su cuerpo (`__sinCuerpoHeroe`, su luz queda) y sin la ventana de lo alto (`__sinVentana`); un punto se ve si las dos
  difieren. Con lo de antes da los casos de verdad tapados (1 a 28 % del cuerpo a la vista); sirve para separar un error de la
  emulación de uno del juego.
- **Costo** (`t3204_costo_tiras.cjs [pc|movil] [zonas]`, `GPU=1`, en la misma página alternando `__piezasEnteras`, mediana de 6 a
  10 vueltas): llamadas por cuadro x1,02 a x1,22 (el Oasis es el de más), JS del mundo dentro del ruido de la nube (pc de -9 a
  +9 %, el Páramo y la Selva de -8 a +17 según la corrida; teléfono de -18 a +17 %). La primera versión, que partía toda pieza
  cerca de un cuerpo entera, daba x1,5 a x3,6 llamadas y hasta el doble de JS.
- Fotos: `/tmp/requiem-pruebas/pueblo/v3_tapado_<vista>_<antes|ahora>_<n>_<pieza>.png` (el caso de Rick primero).

## Nada sobre el río (7 dic 2026, rama `movimiento`)

Rick en el iPhone (a1_paramo, 109a6d2): "tengo ahora una casa sobre el río". **No era nuevo**: las 91 zonas de combate salen
iguales en c62b01d (antes del pueblo del B), 109a6d2 y ahora (`_m_gen_cmp.mjs`, no se sube, 98 zonas x 3 semillas). Las casas y
las bocas se eligen antes de tender el río (`enInterior`) y se ponen a la fuerza, y el río no las mira; lo que bloquea caía en
las celdas libres del puente.

- `fueraDelAgua` (zona.ts, sin azar; `__casaSobreRio` lo de antes): justo después de poner las salidas de un exterior y otra vez al
  final de la generación. Una casa, una boca, un hito o lo de una salida con la huella a menos de 2 celdas de un río (arroyo o
  lava) o un puente se muda, con su salida y su punto de entrada, al sitio más cercano con la huella libre de lo que pesa (lo
  suelto y chico de ahí sale), lejos del agua, fuera de claros, sitios de grupos y el ruedo del jefe, con la puerta alcanzable y
  sin cortar el paso a nada; lo que bloquea y pisa el agua o un puente sale. Los monumentos no se mudan (su río ya va por un
  costado). `lava_grietas` del piso no es agua (es roca rajada que se pisa).
- Solo cambia a1_paramo en las semillas que tenían el caso (pisos iguales: `MAPA_V` no sube).
- Prueba: `node juego/herramientas/t3203_estructuras_rio.mjs [zonas|todas] [semillas]` (`SEMS=`, `BANDERAS=__casaSobreRio`): 98
  zonas x 3 semillas, 3 a 0; a1_paramo y a5_rio con 40 semillas, 78 a 0. Fotos `v3_rio_<vista>_<antes|ahora|lamina>.png`.
