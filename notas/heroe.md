# El héroe: cuerpo, movimiento, muñeco, vigilia, aspecto y golpes

## El muñeco del inventario

- `ui/muneco.ts` (lo dibuja y lo gira) y `motor/muneco.ts` (lo pinta). El héroe del nicho es el mismo motor y el mismo
  equipo que en el mundo (`equipoVisual`, `firmaVisual`), pintado por los obreros de `pintor.worker.ts` (opción `muneco`)
  a K veces su alto y a una muestra por punto: pixel art, nada liso. Se pega a la pantalla a puntos enteros del aparato
  (`getTransform`, sin suavizado): K y d (puntos de pantalla por punto del muñeco) salen del tamaño del nicho en pantalla
  (720: K 1,4; 1080 nativo: K 2,1; `__munecoKmax` tope 2,2). El reposo en los 8 rumbos, el de frente primero (unos 3 a
  8 s el primero, los demás detrás, 2 obreros).
- La luz de retrato (`iluminar`: principal cálida arriba a la izquierda y contraluz fría por la normal y el borde) se
  calcula UNA vez por cuadro al llegar, con el relieve que trae el pintor. Si se cambia, subir `LUZ_V`. `__munecoLuz = 0`
  lo pinta sin ella.
- Guarda en su propia base de IndexedDB (`marca_muneco`, los últimos 4 equipos en `muneco.claves`): la del pintor poda
  todo lo que no empieza con `R|` y se llevaría los héroes pintados.
- Mientras se pinta un equipo nuevo se ve el anterior (`previo`); sin nada pintado, el sprite del mundo a escala entera.
- El arma viva va a la escala del mundo ampliada K (la llama guarda su tamaño respecto del arma), con su propia bolsa de
  partículas (`pozoArma` en `arma_viva.ts`: lo que suelta no cae en el mundo).
- Se gira arrastrando en el nicho (ratón o dedo), con las flechas del teclado o con los botoncitos de abajo. Con algo en la
  mano no se gira. `panelInventario` va con `sinHeroe` (antes el render liso se pintaba en el hilo principal en cada cambio).
- Pruebas: `t880_muneco.cjs <etiqueta> [vistas] [clases] [base,reliquias,raros,alto] [giros]` (`RAPIDO=1` no espera al
  pintor del mundo, capturas en `/tmp/requiem-pruebas/muneco`) y `t881_muneco_giro.cjs [pc|movil]` (girar, casillas, mano,
  cambio de casco). Ganchos: `__muneco()`, `__munecoGirar(n)`, `__rectPanel(lado)`.

## La vigilia (elegir héroe guardado, 21 nov 2026)

Rick: "quiero que hagas estas animaciones mejores, más pro, más sprites, más todo". Antes el héroe grande era el sprite
del mundo agrandado a puntos gruesos (o un retrato liso de 4 cuadros), la espada en llamas un bloque amarillo y las cartas
mostraban al héroe de salida aunque llevara capucha, escudo y espada.

- Vive en `ui/vigilia.ts` (el dibujo) y `motor/vigilia.ts` (los cuadros); `dibujarSeleccion` en `ui/menus.ts` los llama.
  `__vigiliaVieja = true` vuelve a lo de antes, `__tSel` fija el reloj de la pantalla (las pruebas).
- **El grande**: la acción `seleccion` del motor (48 cuadros a 12 por segundo: 0 a 11 el gesto de la clase, 12 a 47 el
  reposo que respira, pasa el peso y mece la tela) con el equipo de verdad (`equipoVisual`, `firmaVisual`), pintada por los
  obreros (`pintor.worker.ts`, opción `vigilia`) a K veces su alto (hasta 2,6) con la luz de la fogata de la presentación de
  las clases, el grano a la escala y los rasgos grandes (`detalle: 2`), una muestra por punto. Se dibuja en un lienzo propio
  a la resolución del héroe y se pega a d puntos enteros del aparato (720: K 2,6 y d 1; 1080: K 2 y d 2; teléfono d 2).
  La luz vive en `motor/luz_retrato.ts` (`hornear/luz_retrato.mts` la reexporta): fuera del motor, no mueve `__PINTOR__`.
- El gesto sale al elegirlo y cada 10 s (`cuadroVigilia`). Al elegirlo aparece desde la penumbra (la silueta se va con la
  luz en 0,9 s) y la fogata se aviva. Con arma viva la hoja se pinta sin el encanto del motor (era el bloque amarillo) y
  `arma_viva.ts` pone el elemento a la escala de la figura con su propia bolsa (`pozoArma`).
- La fogata (las piedras horneadas y el fuego de Doom) va delante a la izquierda de su cara, como en la presentación: con
  la luz avanzada `spriteConLuz` reilumina el relieve del cuadro (ahora acepta `q.rel` y `q.alt` del cuadro; las texturas
  se sueltan por peso, 48 MB); en la clásica se suma el calor horneado del lado del fuego (`calorDe`) con el latido. La
  sombra es la silueta del cuadro echada lejos del fuego. Brasas que suben de la fogata y ceniza que cae, la mitad por
  detrás y la mitad por delante, y la lluvia salpica en la cabeza y los hombros (`techo` de cada columna).
- **El orden de pintado** (`ordenGrande`): el cuadro con que arranca el reposo, el reposo de a 9 y de a 4 (quien dibuja usa
  el pintado más cercano al que toca: el bucle se afina mientras llegan), el gesto y lo que falta. Antes que nada el primer
  cuadro de la carta elegida (sale en un segundo y se ve agrandado en la penumbra mientras llega el grande). Mientras el
  grande se pinta, el pintor del mundo espera (`vigiliaOcupada` en main.ts: los dos a la vez se peleaban los núcleos), y en
  la portada se va pintando el héroe que saldrá primero (`precalentarVigilia`). Todo queda en IndexedDB `marca_vigilia`
  (los últimos 5 grandes y 16 cartas, `vigilia.claves.*`), con `__PINTOR__` en la clave: la segunda vez sale entero.
- **Las cartas**: el reposo del mundo (`quieto`, 8 cuadros, opción `muneco`) con su equipo a la escala de la carta; la
  elegida respira, se mueve y lleva una brasa que corre por el canto (`brasaCanto`); la del ratón se enciende; «Nuevo
  héroe» con su forja (`forjaNueva`). Hasta que se pinta, la silueta del de salida a oscuras (nunca el equipo que no lleva).
- Prueba: `node juego/herramientas/t1100_vigilia.cjs <etiqueta> [pc,pc1080,ipad,movil] [héroes]` (cuatro héroes vestidos;
  `VIDEO=1` 9 s a 25 por segundo, `LUZ=1` la luz avanzada a la fuerza, `ANTES=1` sin los ganchos nuevos) y
  `python3 juego/herramientas/t1100_vigilia_lamina.py <etiqueta> [vista] [antes]` o `video <etiqueta> [vista]` (láminas, antes y
  después y el mp4 en `/tmp/requiem-pruebas/vigilia`). Sin servidor: `npx tsx juego/herramientas/t1101_vigilia_lab.mts
  <clase> [acc:desde-hasta/paso] [K]` pinta tiras con la luz de la vigilia y el tiempo por cuadro.
- Costo (en la nube, 4 núcleos y el lienzo por software, 21 nov 2026): pintar el grande la primera vez, sin caché, 30 a 45
  s a 720 (el primer cuadro en 5 a 7 s; antes se ve el de la carta en la penumbra) y 40 a 65 en 1080, iPad y teléfono; un
  cuadro tarda 1,7 s en un núcleo solo a K 2,25 (t1101). La segunda vez sale de IndexedDB. Por cuadro, ya pintado
  (`__vigiliaPartes`): el héroe 3,5 a 4,8 ms de JS (3,2 son el arma viva; con `__sinDerrame` 0,2), pegarlo 0,6 a 7 (este
  último con el lienzo por software), la fogata 0,4 a 0,6, la ceniza y las brasas 0,3 a 0,5. El cuadro entero de la
  pantalla pasa de unos 33 a unos 50 ms en la nube con el arma viva (sin ella queda igual que antes).

## La presentación de las clases

En la pantalla de elegir clase el héroe es **pixel art** (grupo `r`) y se dibuja a puntos enteros, igual que la fogata y
el piso. No volver a presentarlo como render liso en grande: el modelo de cuerpo (manos, nariz, torso) no lo aguanta y
Rick lo rechazó (16 nov 2026).

- Desde el 18 nov 2026 se hornea a **2,25** veces el tamaño del juego (`K_RETRATO`, `RETRATO_ALTO = 225`): a ×2 en 720 y
  ×3 en 1080 nativo. Con los rasgos grandes de la cara (`detalle: 2`) y el grano de los materiales 1,5 veces más grande
  (`conGrano`: si no, la tela parecía arena). La luz y el grano están en `juego/hornear/luz_retrato.mts`, NO en el motor:
  así no cambia `__PINTOR__` y nadie repinta su héroe. El color va sin pérdida (`atlas_webp.py`).
- La fogata va a la **izquierda** del héroe, frente a su cara (mira a 'so'): con la fogata a la derecha la cara quedaba
  en la sombra, gris como una calavera. Luz de frente apenas corrida, baja, relleno frío muy bajo y contraluz fría de
  atrás a la derecha. La piel no se aclara (`piel.luz` 0) y el techo baja (antes la cara salía con bandas blancas).
- **Luz avanzada** (Opciones, Luz, con WebGL2): `spriteConLuz` en `render/luz_gpu.ts` reilumina el cuadro con sus gemelos
  `_n` y `_h` por **punto del dibujo** (un lienzo del tamaño del cuadro con su propio WebGL, después agrandado sin suavizar):
  la fogata (`luzFogataSprite` en `seleccion.ts`, en puntos del cuadro desde los pies) calienta lo que la mira, hunde lo de
  atrás, enciende el filo del lado del fuego y late y se mece con la llama. Sin WebGL2, en Clásica o mientras baja el
  relieve, va el horneado tal cual. `window.__luzRet = { fuerza, sombra, filo, aire, rim, radio, alto }` ajusta al vuelo.
- Hornear: `RELIEVE=1 GRUPOS=r npx tsx juego/hornear/hornear.mts` (5 min) y `python3 juego/hornear/atlas_webp.py`. Los
  retratos sueltos para ajustar la luz se pintan sin hornear importando `luzRetrato`/`conGrano` (cada cuadro unos 3 s).
- La cara y las manos de los héroes están talladas (19 nov 2026, ver "Caras y manos").

## Caras y manos (19 nov 2026)

Solo los héroes (`cu.presentacion`): monstruos, gente y cinemáticas siguen con la cabeza y la mano de siempre, así que
después de tocar esto se hornea `h,g,r` (con `RELIEVE=1`) y nada más.

- **Cara** (`rostro.ts`): `cabezaHeroe` arma la cabeza en la masa (cráneo más atrás y frente aparte, arco de las cejas con
  entrecejo, reborde de la órbita, pómulo, nariz con lomo, punta y aletas, maxilar, labios con su material `<piel>_labio`,
  mentón, ángulo de la mandíbula, orejas). El ojo queda hundido en la cuenca: la sombra sale de la forma y de la
  oclusión, no de pintura. Ella: cejas, mandíbula y nariz más finas, labios llenos y más rojos. `rasgos` pone encima
  según `detalle` (sale de la escala si no lo piden: 1 en el juego, 2 desde S 1,35, o sea muñeco y selección): en el
  juego el ojo es un trazo oscuro (blanco y pupila a un punto eran anteojos) y las cejas; desde 2, el globo casi al ras
  del arco (hundido se leía dormido), iris, un punto de luz (`cu_ojo_brillo`), párpados abiertos, pestañas, boca y
  surcos. Las cejas se afinan hacia afuera y bajan al entrecejo según `GESTO` de la clase (berserker el ceño más duro).
  Frente, cráneo, pómulos y arco van con uniones anchas para que la luz caiga de a poco (las repisas eran franjas),
  pero la frente no pasa de la de antes: los cascos se arman a esa medida y la piel asomaba por el borde. Las rayas oscuras van HUNDIDAS en la masa: solo
  asoman en el pliegue (entre los labios, junto a la aleta). `barbaHeroe`: bigote que cae, carrillos, mentón, mechones
  con punta en el borde, chorro de mechones (larga) o trenza de nudos (trenzada); deja ver el labio de abajo. El
  flequillo es parte de la masa del pelo (`flequilloHeroe`) con cortes hundidos entre mechas.
- **Manos** (`manoHeroe` y `agarresDe` en `cuerpo.ts`): palma, cuatro dedos de tres falanges con nudillo y pulgar aparte.
  'agarre': cada dedo da la vuelta al mango que pasa por `b.mano` (en `eje`, hacia la cabeza del arma, del lado del
  pulgar); con guarnición (`CON_GUARDA`) el índice queda bajo la cruz y los demás bajan al pomo. 'puno' (puños, garras,
  la mano que tira del arco, escudo), 'abierta' (sin arma, conjuro, orbe, libro). La izquierda cierra sobre el mango
  cuando la pose la manda ahí (`izq.eje === der.eje`), el arco por su `arriba`. La palma mira adentro según `b.s`
  (s = 1 es la derecha anatómica). Guantes: la misma mano más gruesa; guanteletes: láminas por falange, placa de
  nudillos y de dorso; vendas: palma y base de los dedos (las puntas a la vista); brazales: la mano desnuda.
  No mueve armas ni `filoDe`/`hoja`.
- **Costo**: cada mano y la cabeza tallada van en su propia masa chica (`extra.manos`, `extra.cabeza` en `partes`): en la
  masa del cuerpo cada componente se recorre en cada rayo. Así el pintor quedó igual o un poco más rápido que antes
  (juego 218 a 200 ms por cuadro, muñeco 839 a 830 ms, medido en la nube a una muestra por punto).
- Pruebas: `npx tsx juego/herramientas/t890_caras.mts <salida> [caras|manos|todo]` (8 clases y variantes de género, piel
  y barba; juego en 4 rumbos, muñeco a 2,1 con su luz, retrato a 2,25 con la fogata; manos vacía, puño, espada, mandoble,
  hacha, lanza, báculo, arco, daga, escudo, guantes, guanteletes, vendas, brazales; `SUJ=` y `MAN=` filtran; `RAIZ=`
  pinta el antes con otra copia del repo), `python3 juego/herramientas/t890_lamina.py <antes> <despues>` (láminas en
  `/tmp/requiem-pruebas/caras`), `t890_zoom.py` para ampliar recortes y `t891_cabeza.mts` (cabeza o mano, `MANO=0|1`, a K
  alto para modelar).

## Héroe encerrado (27 nov 2026)

Rick se quedó pegado en el Pozo de los Nombres con la arcanista. El teletransporte (`paso_tormenta`), las cargas y los saltos solo
miraban que el punto de llegada fuera pasable: se podía caer en un bolsillo cerrado del otro lado de un muro (un nicho, un hueco del
relleno) y no había camino de salida. `caidaSegura` en `juego/mundo.ts` exige que al punto se llegue caminando desde donde está el
héroe (`buscarCamino` completo, no parcial); si no, recorre la línea de vuelta hacia él y, si nada sirve, se queda. Y en
`actualizarHeroe`, si el héroe queda dentro de una celda que no se pisa, sale a la libre más cercana. `__caidaVieja` vuelve a lo de
antes. Prueba: `pegado.cjs` en el scratchpad de la sesión (no se sube). Pasaron t223 arcanista, t500, t1001, t440, t450, t961, t995 y
t1011.
- **Juego congelado** (mismo día, Rick: "todo congelado" en el PC, sin teletransporte; no se pudo reproducir: 4 min de pelea de una
  arcanista con todos sus poderes en a2_nombres1 sin cuelgue, `estres.cjs` en el scratchpad). Lo que sí se encontró: el cuadro pedía
  el siguiente al final y solo `paso` estaba protegido, así que un error fuera de `paso` mataba el juego para siempre con la última
  imagen. Ahora `cuadro` pide el siguiente primero y todo va protegido (`cuadroSeguro`), y la lógica del mundo y la historia tienen
  su propia protección (un error ahí ya no se salta el dibujo). Cada error distinto se anota en `marca.fallos` (las últimas 12, con
  versión, zona y pila; no es la partida) y se avisa una vez en el registro en naranja para que Rick mande la foto; `__fallos()` las
  lee. Héroe y monstruos con posición que no es número vuelven a su última buena (o a su sitio). Prueba: `fallo.cjs` (scratchpad).
- **La misión en el HUD** (mismo día, Rick: "no sé a dónde ir, no sé cómo completar el acto 2"). En PC el HUD no mostraba la misión
  en ninguna parte (solo el táctil, arriba a la izquierda). Ahora `rumboMision` (`ui/juego_ui.ts`) da la misión principal del acto
  en curso (o la que hay que pedir en el campamento), qué hacer y **por qué zona seguir**: la vecina en el camino más corto por las
  salidas (`siguienteZona`, solo el nombre: nada de flechas ni guía en el mapa, Rick quiere explorar). En PC va arriba a la
  izquierda (`misionPC`, se esconde con un panel abierto) y en el táctil en el rastreo de siempre con un renglón más. `__sinRumbo`
  quita el renglón de por dónde seguir. Prueba: `rumbo.cjs` (scratchpad). Pasaron t950 pc y movil, t500, t1001, t450 y t961.

## Héroe vivo (29 nov 2026, rama `heroe-vivo`)

Pedido: que el héroe se sienta de mucha más calidad, con Diablo 2 como vara. Todo es de lo que se ve y se oye: no cambia daño,
tiempos de golpe, movimiento ni nada de la partida (nada se guarda, el estado vive en `vivo` de `juego/heroe_vivo.ts`).
`__heroeVivoViejo` apaga todo de una vez; cada parte tiene además su bandera.

- **Dónde**: `juego/heroe_vivo.ts` (la lógica y el estado: golpe, sangre, suciedad, cansancio, quietud, muerte),
  `render/heroe_vivo.ts` (el dibujo, los cuadros del gesto y de la muerte lenta, el paso que suena), `mundo/pisos_familia.ts`
  (la familia de piso), `audio/pasos.ts` (la tabla de familia a sonido), `src/engine/gotico/gesto.ts` (la acción `gesto` del
  motor). En los archivos grandes solo hay ganchos de una línea: `danar` (`golpeAlHeroe`, `salpicaAlHeroe`), `actualizarHeroe`
  (`vivirHeroe`, el paso de siempre callado), `dibujarEnt0` en escena.ts (`cuadrosHeroeVivo`, `dibujarHeroeVivo`), `recolectar`
  en luces.ts (la luz de la Marca y la antorcha que baja), `controlar` en main.ts (la cola del golpe, la espera al morir).
- **Golpes que se sienten** (`__golpeViejo`): con un golpe de más del 8 % de la vida, el filo de la silueta del cuadro que se ve
  se enciende de rojo 0,12 a 0,2 s (`filo`, de `mascaraDe`, con un poco de luz sumada), el cuerpo recula más que antes (el
  `sacud` de siempre por 1,25) y la cámara se va en el rumbo del golpe (`j.patada`, que ya multiplica `acc.temblor`). El de un
  jefe (o un élite de calidad 3) o el que se lleva un quinto de la vida es grave: filo más largo, retroceso por 1,7, cámara de
  6,5 y 0,07 s de congelado. El destello baja con `acc.destellos`. El golpe propio deja uno o dos puntos de sangre en el cuerpo.
- **Cansancio** (`__cansancioViejo`): bajo el 30 % de vida el héroe toma aire cada 2,4 s (1,6 corriendo, el efecto `jadeo`:
  entra corto por la boca, sale largo por la vocal a, a veces con un gemido), suelta vaho de pixel por la boca (más blanco en
  la nieve) y los pasos suenan más fuertes, más graves y con más peso. El latido sordo ya lo hacía `Sonido.latido` con el HUD:
  no se tocó. Hombros que suben y bajan: no (pide hornear o un cuadro nuevo; el vaho y el aliento lo cubren).
- **Pasos según el piso** (`__pasosViejos`): `familiaPiso` lleva el id de la baldosa (z.pisos, 5 x 5 celdas) a tierra, piedra,
  madera, nieve, arena, agua, hueso o metal (regex en `REGLAS`; los puentes son madera o piedra). Cada familia tiene su síntesis
  en `PASO_SINT` (sonido.ts): talón y punta, el material (tierra sorda con grava, piedra que chasca y raspa, tabla hueca que a
  veces cruje, nieve que se aprieta en granos, arena que sisea, agua que chapotea con gotas, hueso y ceniza que se astillan,
  plancha que tañe) y azar en cada paso. Bajo tierra con eco (`conEco`: retardo de 75 a 130 ms realimentado y oscuro; en las
  casas a 0,35). Suena cuando el pie apoya de verdad (`pieQueApoya` en ambiente.ts, el mismo esqueleto de las huellas); el druida
  transformado cada 0,34 o 0,42 casillas. **Para enchufar grabaciones**: `PASOS` en `audio/pasos.ts`, poner los archivos de cada
  familia en `archivos` (rutas de juego/public): sale uno al azar por paso con el tono corrido, y mientras baja suena la síntesis.
- **Controles**: el golpe normal también se encola (`colaHab` de main.ts, antes excluía 'ataque'), con la ventana de lo que le
  falta al golpe más 0,3 s (`__colaGolpeVieja` lo de antes). La poción ya se tomaba a mitad del golpe (la tecla y el cinturón no
  miran la acción): se midió y quedó igual. Medido con `t1411_controles.cjs` (abajo).
- **Sangre y suciedad** (`__sangreVieja`, `__suciedadVieja`): la sangre de lo que mata cuerpo a cuerpo (a 2,6 casillas o menos,
  no los de hueso): 2 manchas si muere, 1 más si es crítico, a veces 1 por golpe; 35 % van al arma (a lo largo del tramo vivo
  `hoja[5..8]`, solo donde se ve). Cada mancha cae a su altura dentro de la silueta del cuadro que se ve, con su gota que corre;
  fresca es roja y a los 40 s casi negra. Tope 46. El barro sube por las botas en lodo, pantano, barro y carne (un manto hasta un
  borde irregular por columna y salpicaduras arriba, del color del piso: mojado oscuro con brillo, a los 25 s seco, claro y
  agrietado), el agua oscurece las piernas con brillos, la nieve se pega a las botas y a lo que mira arriba (hombros), la ceniza y
  el polvo de la arena se riegan de la cintura o la rodilla abajo. Todo se junta caminando de a poco, la nieve se derrite fuera de
  la nieve, el agua limpia lava el barro y la sangre, la lluvia lava todo, y al llegar a un pueblo queda limpio. Es una capa a
  puntos del cuadro (`capaSucia`), rearmada solo cuando cambia de escalón, pegada sin suavizar a la escala del sprite.
- **Gesto del reposo** (`__gestoViejo`): tras 8 a 10 s quieto y fuera de pelea (2,5 s sin pegar ni recibir), uno cada 9 a 15 s.
  Acción nueva del motor `gesto` (24 cuadros a 8 por segundo, `GESTO_CUADROS` en figura.ts, `gesto.ts`): sale del reposo de la
  clase, que sigue respirando debajo, y vuelve a él. Berserker rueda los hombros, cruje el cuello y sacude el brazo; templario se
  apoya (en el escudo si lo lleva) con la cabeza baja; arcanista alza la mano libre a la cara y la mira (o mira el remate de la
  vara); nigromante ladea la cabeza al piso y abre la garra; cazadora se hace sombra con la mano y otea; monje abre los brazos con
  una inspiración honda; druida se agacha y toca la tierra; alquimista alza el frasco a los ojos y lo agita. **No se hornea**: lo
  pinta en vivo `pintarSuelto` (motor/pintor.ts, un obrero aparte) a los 3 s de quieto, hacia donde mira, cuando el pintor de
  siempre terminó (unos 5 a 10 s en la nube). Si no está pintado a tiempo, sigue el reposo. Ojo: tocar `src/engine/gotico/*.ts`
  cambió `__PINTOR__`: **los héroes con equipo se repintan solos una vez** (lo horneado no cambia: `gesto` no está en el
  manifiesto de animaciones ni en el atlas). Hornear el gesto no hace falta; si algún día se quiere horneado, sería sumar 'gesto' a
  las acciones del grupo `h` y a `animacion_heroes.json`.
- **La muerte** (`__muerteVieja`): cae en 1,7 s (antes 0,57) con 22 cuadros con intermedios hacia donde mira, pintados aparte
  cuando la vida baja de la mitad (si no llegan, los 8 de siempre a ese ritmo), las rodillas despacio y el final más rápido. La
  Marca sigue encendida en el pecho del caído: brasa de pixel que late, chispas, un resplandor y su luz en luces.ts, mientras la
  antorcha baja al 30 %. A los 1,2 s el mundo calla 5,5 s (`Sonido.silencioMuerte`: música, ambiente y efectos al 4 % y un zumbido
  bajo de tres graves que se baten, un pitido lejano y aire). A los 2 s habla la Marca (`vozMarca`, una de cuatro líneas que rotan;
  en los actos 6 y 7 habla el dios, dos líneas), y el cartel y el clic para despertar llegan a los 3,4 s (Esc despierta ya).
  `revivir` y el costo de morir no se tocaron. **Las líneas son nuevas y esperan que Rick las lea** (`VOZ_MUERTE` y
  `VOZ_MUERTE_DIOS` en `juego/heroe_vivo.ts`).
- **Pruebas**: `t1410_heroe_vivo.cjs <etiqueta> [clase] [estados]` (recortes del héroe limpio, con sangre fresca y seca, barro
  mojado y seco, mojado, nieve, ceniza, el golpe en cámara lenta, cansado, el gesto que sale solo y la muerte, y los pasos por
  familia en tres zonas; `BANDERAS=__heroeVivoViejo` el antes) y `python3 juego/herramientas/t1410_lamina.py estados|muerte|gestos
  ...` (`/tmp/requiem-pruebas/heroe/lamina_*.png`). `t1411_controles.cjs <etiqueta>` mide con el reloj de la página: del clic al
  golpe, el clic a mitad de un golpe, el golpe del táctil a mitad de un tiro y la poción a mitad de un golpe.
  Sin servidor, el gesto: `CONJ=base npx tsx juego/herramientas/t1101_vigilia_lab.mts <clase> gesto:0-21/3 2.25 <salida>`.
- **Medidas** (en la nube, pc 1280 x 720): t1411, antes (`__colaGolpeVieja`) y ahora: del clic en el enemigo al golpe 22 a 56 ms y
  17 a 47 ms (uno a tres cuadros: ya respondía al toque); el clic a mitad de un golpe encadena el siguiente en el mismo cuadro en
  que termina, antes y ahora (0 ms: ya se encolaba por el objetivo); el golpe del táctil a mitad de un tiro de la cazadora antes no
  salía nunca (5 de 5 perdidos) y ahora sale en el cuadro en que termina el tiro (0 ms); la poción a mitad de un golpe se bebe en
  15 a 46 ms, antes de que termine el golpe, antes y ahora. t1410: los pasos suenan uno por pie apoyado (16 en 17,6 casillas a pie
  en el Páramo, `tierra`; en los Picos `nieve` y `tierra` según la baldosa; en la Cripta `piedra` o `hueso`); el gesto sale solo
  en las 8 clases (`gestoSolo` 1) y se pinta en unos 5 a 15 s; 10 bajas a cuchillo con crítico dejan 29 a 35 manchas.
- Pasaron tsc, t500, t1001, t440, t450, t961, t223 berserker (22, 0 malos), t1410 en las 8 clases (gesto) y t1411.
- Láminas: `/tmp/requiem-pruebas/heroe/lamina_estados.png` (berserker antes y ahora: limpio, sangre seca, barro mojado y seco,
  mojado, nieve, ceniza, el golpe en cámara lenta y cansado), `lamina_muerte.png` (0,4, 0,9, 1,6 y 2,5 s después de caer, antes y
  ahora) y `lamina_gestos.png` (las 8 clases, el reposo y cuatro momentos del gesto).
- **Flojo**: nada se oyó con oídos humanos (pasos, aliento, silencio de la muerte: síntesis revisada solo en el código y por
  conteo). Las líneas de la Marca al morir son nuevas y no están aprobadas. Lo demás que quedaba flojo (hombros del cansado,
  mojadura, manchas por altura, la muerte a saltos en un rumbo sin pintar) se cerró en "Flojo del héroe (30 nov 2026)".

## Héroe propio (30 nov 2026, rama `heroe-propio`)

Rick pidió las cuatro cosas juntas: apariencia al crear, reiniciar puntos como en Diablo 2, títulos y una hoja de vida. Todo en
módulos nuevos con ganchos de una línea en los archivos grandes. Lo que se guarda son campos opcionales nuevos del héroe
(`aspecto`, `reinicios`, `vitDon`, `hoja`): una partida vieja carga y se ve igual (t500 y t1001 pasan). **No se tocó nada de
`src/engine/gotico/`, `visual.ts`, `motor/pintor.ts` ni `motor/hoja.ts`: `__PINTOR__` no cambia y nadie se repinta.**

- **Aspecto** (`juego/aspecto.ts`, la pantalla en `ui/crear_aspecto.ts`, ganchos en `ui/seleccion.ts`; `__aspectoViejo` lo apaga
  todo). Pestañas «Clase» y «Aspecto» sobre la ficha de la pantalla de crear. Cuerpo (él o ella), piel (pálida, clara, trigueña,
  morena y oscura: `cu_piel_oscura` se registra en `aspecto.ts`, fuera del motor, y el obrero lo importa en `pintor.worker.ts`),
  pelo (negro, castaño, rojizo, rubio, ceniza), peinado (los nueve del motor) y barba (sin, bigote, corta, larga, trenzada; ella
  sin barba). «Al azar» y «Como la clase». Se guarda solo lo que difiere de la clase (`aspectoPropio`). `cuerpoDe(d)` (ahora
  acepta el héroe) pone el aspecto sobre el cuerpo de la clase y `firmaVisual` le suma la clave (`base|a:...` con el equipo de
  salida): un héroe con aspecto nunca es el horneado, así que el mundo, el muñeco, la vigilia, las cartas, la muerte con
  intermedios y el primer plano de las cinemáticas lo pintan en vivo, como con el equipo (todas las llamadas pasan el héroe).
  El héroe de la pestaña es el grande de la vigilia (`heroeVigilia`, `pedidoGrande` acepta ahora el alto) junto a la fogata, a
  0,6 del alto de la pantalla (puntos dobles a 720, como la presentación). El pedido nuevo sale cuando el aspecto se queda
  quieto 0,35 s y se muestra cuando tiene su boceto; mientras, se ve el anterior con tres brasas a los pies. En el táctil piel y
  pelo van en selectores ‹ muestra › (las pastillas no llegaban a 44 pt) y todo va en dos columnas.
- **Reinicio** (`juego/reinicio.ts`, `juego/cirio.ts`, la interfaz en `ui/heroe_propio.ts`; `__reinicioViejo` vuelve a la Lágrima
  de antes, `__sinCirio` quita la receta). La curandera del campamento (Lys, Nahla, Tlalli, Vigdis; donde no hay curandera, el
  sabio del acto: Odrán, Sor Salitre, Mira) ofrece «Olvidar lo aprendido (gratis)» una vez por dificultad, con confirmación y su
  frase propia; la segunda vez dice que ya y nombra el cirio del Relicario. Receta nueva del Relicario: diamante perfecto,
  calavera perfecta y una runa de Thessa en adelante dan el **Cirio del Primer Abad** (1 x 1, ícono de pixel en `iconos_d2.ts`),
  que se enciende con clic derecho o «Usar» y pide confirmación; la Lágrima del Olvido pasa por lo mismo. Devuelve atributos y
  habilidades (queda la de arranque, que fue gratis), saca mejoras, aura, formas e invocados de habilidades (Thor y el Ceniciento
  se quedan) y deja los atajos con la de arranque. **La vitalidad de las misiones no se devuelve** (`vitDon`: antes la Lágrima la
  devolvía como puntos); se anota al entregar y en una partida vieja se estima una vez (lo de esta vuelta y la cadena principal
  de las vueltas anteriores, nunca más que la vitalidad sobre la base). De paso: en el táctil, tocar el «Sí» de una
  confirmación con un panel abierto cerraba los paneles y se comía el toque (`!ui.confirmar` en `dibujarPaneles`).
- **Títulos** (`juego/titulos.ts`, `__titulosViejos`): salen del guardado (dificultad, ciclo, actos hechos, `extremo`), no se
  guarda nada. Pesadilla vencida «Brasa Fría», Infierno «Marca sin Dueño», una sola vida «Una Sola Llama» (y en el Infierno «Llama
  sin Ceniza»). Bajo el nombre en la vigilia (gótica en brasa), menudo entre los pies y el nombre en la carta (en el teléfono una
  brasa), junto al nombre en la ficha del personaje y en la pista del rosetón del HUD. Al ganarlo, un aviso con campana.
- **Hoja de vida** (`juego/hoja.ts`, el panel `hoja` en `ui/heroe_propio.ts`, botón en la ficha; `__hojaVieja` no cuenta nada nuevo,
  `__sinMarcasCaida` quita las cruces). Horas, monstruos muertos (comunes, élites, jefes; `contarBaja` en `morirMonstruo`), muertes
  y quién lo mató más veces (`matador` en `danar`, `anotarCaida` en `morirHeroe`; sangre y veneno con su nombre), actos, zonas
  pisadas de las del juego con su barra (lo anotado más los viajes y los mapas de la partida), lo mejor que encontró
  (`notarHallazgo` en `recoger`; en una partida vieja, lo mejor que lleva) y las últimas caídas. En el mapa cada caída de la zona
  es una cruz de sangre seca («Cayó aquí», la más nueva más viva). Todo acotado: 6 caídas, 16 asesinos, las zonas del juego.
- **Pruebas**: `t1700_aspecto.cjs [pc|movil] <clase> <etiqueta>` (pestaña, cada mando con clic o toque de verdad, el héroe vivo,
  crear con Enter, guardado, firma, pintado en el mundo y el muñeco; falla con mandos de menos de 44 pt en el táctil),
  `npx tsx juego/herramientas/t1701_aspecto_lab.mts <clase> [K]` + `python3 juego/herramientas/t1701_lamina.py <clase>` (cada opción
  pintada con el motor, sin servidor), `t1702_heroe_propio.cjs [pc|movil]` (título, la hoja abierta desde la ficha, bajas, caída
  con quién y su cruz, reinicio de Lys con el «Sí», el segundo que ya no es gratis, la receta del cirio y su uso, guardado) y
  `t1703_vigilia_titulos.cjs [pc|movil]` (cuatro héroes: los títulos y uno con aspecto). Capturas en
  `/tmp/requiem-pruebas/heroe_propio`. Ganchos: `__aspectoCrear`, `__aspectoMandos`, `__heroePropio`, `__guardar`.
- **Costo**: el aspecto no cuesta nada por cuadro; lo que cuesta es pintar: un héroe con aspecto propio y el equipo de salida se
  pinta en vivo la primera vez como cualquier héroe con equipo (la vigilia y el mundo, decenas de segundos en la nube; después
  sale de IndexedDB). En la pestaña, el boceto del aspecto nuevo sale en 0,9 a 2,7 s desde el último toque (pc y teléfono, nube).
  El lab pinta un cuadro de la vigilia a K 2 en unos 1,4 s.
- **Flojo**: el héroe horneado de la clase mientras se pinta el aspecto, las huellas del cuerpo de la clase y el cuerpo caído
  horneado se cerraron (ver "Pulido visual" y "Flojo del héroe").
  Los textos nuevos (frases de las curanderas, el cirio y su receta, los títulos y su porqué,
  la hoja) esperan que Rick los lea. Nada se oyó: los sonidos son los de siempre (campana, misión).

## Pulido visual (30 nov 2026, rama `pulido-visual`)

Lo flojo de "Héroe vivo", "Reglas de Diablo 2" y "Objetos de Diablo 2". Todo con su bandera y sin tocar la partida (nada nuevo se
guarda). Prueba de todo en el juego: `t1900_pulido.cjs <etiqueta> [pc|movil] [golpe,desgaste,cadaver,gesto,hald,sueno] [clase]`
(capturas en `/tmp/requiem-pruebas/pulido/<etiqueta>/<vista>`, `BANDERAS=` para el antes).

- **El cuerpo caído con su equipo** (`render/cadaver_vivo.ts`, gancho en `itemsReglas` de `render/reglas_mundo.ts`; `__cadaverSalida`
  vuelve a lo horneado). El cadáver de Pesadilla e Infierno se ve con lo que llevaba (`cad.equipo` pasado por `equipoVisual` y
  `firmaVisual`): `pintarSuelto` pinta solo el último cuadro de morir (el 7 del motor) en su rumbo, en un obrero aparte (`fs` nuevo
  en `pintarSuelto`, que usa la opción `muneco: 1` del obrero). Espera a que el pintor de siempre termine. Se guarda en memoria y
  en su propia IndexedDB (`marca_cadaver`, los últimos 8; la del pintor poda y se llevaría los héroes). Mientras se pinta, el
  horneado del equipo de salida; con el equipo de salida, el horneado tal cual. Pintar uno: 4,5 a 6,8 s en la nube (con el pintor
  del héroe recién terminado; t1900 lo vio listo a los 4,4 s en el teléfono y a los 48 s en PC, donde esperó al pintor del equipo).
  Ganchos: `__cadaverVivo()`, `__cadaverMs`.
- **Hald con figura propia** (`FIGURA_HALD` y la fila `hald` en `datos/npcs.ts`, para que el horneador la vea; `juego/merc.ts` le
  pone los textos y `sprite` es un getter: `__haldViejo` vuelve al bandido). Un veterano de pelo gris rapado y barba corta, cuero
  oscuro tachonado, pieles grises en los hombros, capa ceniza con forro vino, botas altas, la espada colgada de la mano y la brasa
  de los Cenicientos encendida en la hebilla (`cu_ojo_brasa`, que emite). Horneado: `RELIEVE=1 GRUPOS=n SOLO=hald npx tsx
  juego/hornear/hornear.mts && python3 juego/hornear/atlas_webp.py` (15 s, 272 KB con relieve). **El Ceniciento** (los tres
  oficios) lleva la misma brasa en el pecho, un punto que late con su resplandor, solo de frente (`itemsReglas`, `__mercSinBrasa`):
  sin hornear nada.
- **El Sueño de Vesperio con piezas propias** (`src/engine/gotico/catalogo/sueno.ts`, tema `sueno`; la variante en
  `mundo/zona_secreta.ts`, `__suenoViejo` vuelve al abismo vestido con la abadía). Todo flota un palmo sobre la nave rota con la
  herida roja debajo: `sv_banco_coro` (1 x 3, con `_y`: el banco suspendido con dos o tres monjas de piedra de pie con la boca
  demasiado abierta y lágrimas rojas, o vacío), `sv_atril` (el atril de Vesperio con la partitura que alumbra, velas, la cinta roja
  y las hojas sueltas que suben), `sv_campana_congelada` (2 x 2, la campana detenida en plena caída con el badajo, el yugo partido,
  la soga y los pedazos de la torre quietos en el aire, y el piso rajado en estrella) y `sv_vitral` (2 x 1, no bloquea: el vitral
  ojival ladeado con tracería, plomo y vidrios por anillos, rosa, santo o roto, con esquirlas). Lo del sueño va tres veces en
  `disperso` y dos en `grande` (el riego elige parejo entre todas las piezas que encuentra). Horneado: `RELIEVE=1 GRUPOS=o
  SOLO=sv_banco_coro,sv_atril,sv_campana_congelada,sv_vitral ...` (15 s, 175 KB) y `t1013_cajas.mjs`. Lab:
  `t1020_pieza_lab.mts "sv_banco_coro:tres+dos+tres_y,sv_atril,sv_campana_congelada,sv_vitral"`. En la zona (t1900, una
  corrida): 4 bancos, 2 atriles, 1 campana y 1 vitral.
- **Equipo gastado que se nota** (`render/desgaste.ts`; ganchos en `dibujarHeroeVivo` de `render/heroe_vivo.ts` y en
  `munecoInventario` de `ui/muneco.ts`; `__desgasteViejo` lo apaga, `__desgasteFijo = [arma, armadura]` lo fuerza). Bajo el 25 %
  de durabilidad, gastado; en 0, roto (lo indestructible nunca). El arma (el tramo vivo de `hoja[5..8]`) pierde el color y el filo
  encendido y se mella en el canto (bocados oscuros, herrumbre; rota, más mellas y una grieta); la armadura (la peor pieza, el
  pecho y el casco mandan) pierde saturación y sobre todo el brillo, y rota lleva rayones y manchas de óxido de 2 x 2. Por cuadro
  del sprite y grado se arman una vez cuatro capas a puntos del cuadro que se pegan sobre lo ya pintado con `multiply`, `darken`
  (el tope de lo claro), `saturation` y encima las marcas: no pisa la luz ni el realce del héroe. En forma de bestia no va.
  Costo (t1900, nube): pegar 0,02 ms por cuadro en PC y 0,16 en el teléfono; armar una capa 2 a 3 ms, como mucho 2 por cuadro.
- **Gestos más marcados** (`src/engine/gotico/gesto.ts`; `__gestoSutil` en la página vuelve a los de antes: el obrero lo recibe en
  el mensaje). El templario hace la **vela de armas**: clava el arma delante con la punta al piso, apoya las manos en el pomo (o
  el escudo al lado), hinca una rodilla con la cabeza bien gacha, respira y se levanta: la figura baja casi un tercio. El
  nigromante se encorva sobre la tierra con la cabeza ladeada al hombro, la garra baja abierta casi a la rodilla y tiembla, y
  sube despacio como si tirara de algo de abajo hasta pasar la cabeza. **Cambia `__PINTOR__`** (y `pintor.ts` también cambió):
  los héroes con equipo se repintan solos una vez. Lab: `CONJ=base npx tsx juego/herramientas/t1101_vigilia_lab.mts templario
  gesto:0-21/3 1 <salida>`.
- **El filo rojo del golpe** (`render/filo_golpe.ts`, el dibujo en `dibujarHeroeVivo`; `__filoPlano` vuelve al contorno de un
  punto). El canto de la silueta rojo vivo y naranja del lado de donde vino el golpe (con un punto de luz donde ese canto mira
  arriba), un halo oscuro de un punto afuera, dos escalones que caen hacia adentro (rojo hondo, sangre a media luz) y brasas
  sueltas del lado del golpe. Se arma una vez por cuadro y por rumbo del golpe (8). Se apaga en dos tiempos (adentro primero) y
  dura 1,4 veces lo de antes; la luz sumada solo al principio.
- Láminas: `/tmp/requiem-pruebas/pulido/lam_golpe.png` (arriba el filo de antes, abajo el nuevo), `zoom_golpe.png`,
  `lam_desg.png` y `zoom_desg.png` (sano, gastado, roto y el cuerpo caído de salida y con equipo), `lam_muneco.png`,
  `lam_gesto_templario_juego.png` (arriba antes), `lam_gesto_{templario,nigromante}.png` (lab, arriba antes), `lam_hald.png`,
  `lab_sueno.png`, `lam_sueno.png` y `lam_movil.png`.
- Pasaron: tsc, t1900 (pc y movil, todas las partes, antes y ahora), t500, t1001, t440, t450, t961, t1600 (todo), t1501 pc,
  t1000 (todo en su piso; zs_sueno solo 49 a 53 adornos por pantalla y montados 6 a 9 %), t1014 (98 iguales), t1015 (0
  tapados), t370 (294, 0 malas), conectividad 20 (1960) y t855 (0 de 196).
- **Flojo**: el cuerpo caído que esperaba al pintor, el desgaste en la cara y el filo sobre el héroe blanqueado se cerraron en
  "Flojo del héroe (30 nov 2026)". El filo del golpe se lee mejor en cámara lenta que a velocidad real (dura unos 7 cuadros). Las monjas del banco se leen como bultos de piedra encapuchados a la escala del juego (la boca abierta se
  ve de cerca). El nigromante termina el gesto con la garra por encima de la cabeza, que se puede leer como saludo. Hald no tiene
  gesto ni más cuadros que su reposo (como toda la gente). Nada se oyó (no hay sonidos nuevos).

## Flojo del héroe (30 nov 2026, rama `flojo-heroe`)

Rick: "Corrige lo flojo, no quiero nada flojo." Lo que "Héroe vivo", "Héroe propio" y "Pulido visual" dejaron flojo. Todo con su
bandera, nada nuevo se guarda en la partida y **no se tocó `src/engine/gotico/`, `motor/pintor.ts` ni `motor/hoja.ts`**: `__PINTOR__`
no cambia y nadie se repinta. Módulos nuevos: `render/heroe_cuadros.ts` (lo pintado aparte, la muerte, el héroe que no miente, la
respiración) y `render/partes_heroe.ts` (dónde está cada parte del cuerpo en el cuadro). Ganchos de una línea en `escena.ts`
(`sinMentira` sobre `framesHeroe` y `respirar` sobre el cuadro del héroe) y en `main.ts` (`empezarPartida` pinta ya).

- **Partes del cuerpo en el cuadro** (`partes_heroe.ts`): el ancla del cuadro es el origen del mundo y el motor proyecta con
  `aPantalla`, así que cada articulación del `esqueleto` (cabeza, cuello, pecho, cadera, hombros, codos, manos, piernas) cae en
  (ax + sx, ay + sy) a puntos del cuadro. `mapaPartes` da por punto de la silueta cabeza, cara, manos, brazos, torso, piernas y pies
  (y `pierna`: 0 en la cadera, 1 en el tobillo) una vez por cuadro. La pose de cada cuadro la anota `respirar` (`metaDe`): acción
  (el gesto y la muerte con intermedios aparte), rumbo (el fino de 16 al caminar) y cuadro con medios.
- **La muerte en los 8 rumbos** (`precalentarMorir`, `__morirSinPrecalentar`): apenas el pintor del mundo termina, se pinta la caída
  con intermedios (22 cuadros) en cada rumbo, de a uno, el que mira primero. Se guarda en su IndexedDB (`marca_vivo`, los últimos
  40). Si al caer falta el rumbo: el de al lado (45°) y si tampoco, los intermedios se arman de las 8 claves que se ven en un obrero
  (`armarMuerte`, el `entre` de pintor.worker.ts con `intermedio`, desde que la vida baja de la mitad en ese rumbo), y mientras
  llegan va la clave más cercana. `__morirSaltos` es lo de antes (las 8 a saltos), `__morirSinArmar` sin armar. `__fuenteMuerte()`
  dice cuál fue (pintada, vecina, armada, claves). Medido (t2000, nube cargada): los 8 rumbos tardan 81 s en pc y 100 s en el
  teléfono después del pintor (unos 10 s cada uno); la segunda vez salen de la IndexedDB en 0,6 y 5 s; armar los 14 intermedios en
  el obrero 2,8 a 4,9 s (los primeros llegan a tiempo para el principio de la caída; antes de eso, la clave).
- **El cuerpo caído sin esperar** (`cadaver_vivo.ts`, `__cadaverEspera` lo de antes): toma el último cuadro de morir que ya pintó el
  pintor del mundo con ese equipo; si no está, lo pinta ya en su obrero (no espera al pintor del mundo). Al caer (`precalentarCadaver`,
  una vez por muerte en Pesadilla e Infierno) guarda ese cuadro de los 8 rumbos o pinta los que faltan mientras dura la muerte. El
  cuerpo lleva además el aspecto del héroe (antes salía con el cuerpo de la clase). Con el equipo recién cambiado: antes 50 a 91 s
  (esperaba al pintor), ahora 1,2 a 5,2 s (pc y teléfono).
- **El héroe que no miente** (`sinMentira`, `__heroeMiente` lo de antes): con aspecto propio, si lo que se va a ver es de otro cuerpo
  (lo horneado de la clase, que trae atlas, o el último héroe pintado de la clase), va lo suyo de ese rumbo si ya está pintado y si
  no su silueta oscura con un hilo de brasa en el canto de arriba. Además `empezarPartida` pide pintar al héroe antes de cargar la
  zona (`__sinPrecalentarHeroe`). Con el equipo nuevo sin aspecto nuevo no cambia nada (se ve el equipo de antes, que es el mismo
  cuerpo, mientras dice "Forjando tu equipo").
- **El cansado respira** (`respirar`, `__respiroViejo`): con poca vida, en reposo, caminando o herido, la cabeza y los hombros suben
  1 o 2 puntos del cuadro (cansado de más de 0,7 y quieto, 2: el pecho 1) cada 1,05 a 0,75 s, tomar aire corto y soltarlo largo.
  Es una copia del cuadro corrida desde un corte bajo los hombros (del esqueleto), con su relieve para la luz avanzada. Medido sobre
  las capturas: lo de arriba se mueve 0 a 2 puntos y lo de abajo 0.
- **Lo mojado** (`capaSucia`, `goteo`; `__sinGoteo`): el agua sube por las piernas hasta su marca con una línea de agua, oscurece más
  y brilla en los cantos de arriba y de la izquierda y en gotas sueltas; bajo la lluvia todo el cuerpo un poco y solo brilla el
  canto de arriba. Recién salido del agua o bajo la lluvia caen gotas del canto de abajo de la silueta que revientan en el piso.
- **Manchas por prenda** (`puntoMancha`, `__manchasViejas`): cada mancha lleva su prenda (torso, un brazo o una pierna), su altura y
  hacia dónde mira; se pone en su hueso del esqueleto del cuadro, se pega al punto de su prenda más cercano y no se ve si queda de
  espaldas (la de frente no sale en la espalda al girar). El barro, el agua, la nieve, la ceniza y el polvo suben por las piernas
  del esqueleto (el ruedo de la capa por abajo), no por la altura de la silueta.
- **El desgaste no toca la cara** (`fueraArmadura`, `__desgasteCara`): ni la cara, ni la cabeza sin casco, ni las manos sin guantes;
  también en el muñeco (las partes a K).
- **Huellas del cuerpo con aspecto** (`pieApoyado` en ambiente.ts, `__huellaClase`): el esqueleto del cuerpo con su aspecto, y el
  cuadro del motor bien contado (antes usaba 8 cuadros por paso para un ciclo de 12: el pie que apoya salía corrido de fase).
- **El filo sobre el blanqueado** (`__filoSinBlanco`): con el cuerpo blanco del golpe se multiplica primero una silueta roja (a
  media fuerza) y lo de adentro del filo, y lo de adentro va más fuerte.
- **Sin la quemadura al morir** (`muerteLenta` en juego/heroe_vivo.ts, `__quemarMuerte` la vuelve a poner): `morirHeroe` pedía la
  transición de pantalla entera `fx_trans_quemar` (un manto de bloques pardos sobre todo, del primer commit), que tapaba al héroe
  justo cuando empieza a doblar las rodillas (unos 0,3 s; va en tiempo real, así que con la cámara lenta de las pruebas tapaba
  varios cuadros). Con la caída lenta puesta ya no va. El blanco del primer cuadro tras el golpe es el destello de siempre.
- **Gestos en el teléfono** (`t2001_gestos_movil.cjs`): los ocho se leen a la escala del teléfono (el héroe mide unos 45 puntos);
  los de mano del arcanista y del alquimista se perdían: la mano que sube lleva una luz arcana con motas que giran o el frasco que
  brilla y burbujea (`acentoGesto`, `__gestoSinAcento`, en pc también).
- Pruebas: `t2000_heroe_flojo.cjs <etiqueta> [pc|movil] [aspecto,muerte,cadaver,respira,agua,manchas,cara,filo,huellas] [clase]`
  (antes y ahora de cada cosa en la misma corrida, capturas en `/tmp/requiem-pruebas/heroe_flojo/<etiqueta>/<vista>`),
  `t2001_gestos_movil.cjs <etiqueta> [clases] [vista]` y `python3 juego/herramientas/t2001_lamina.py gestos <etiqueta> [antes] [vista]`
  o `serie <etiqueta> <vista> <prefijo>` (láminas en `/tmp/requiem-pruebas/heroe_flojo`). Ganchos: `__pintadosVivo`,
  `__pintadosMedidas`, `__olvidarPintados`, `__armadoMedidas`, `__fuenteMuerte`, `__mentira`, `__respiros`, `__gotas`,
  `__olvidarCadaver`.
- **Flojo**: los intermedios armados (solo cuando falta la caída pintada) tienen algo de grano donde el cuerpo se mueve mucho y en un
  par de cuadros el arma fina se pierde. Los 8 rumbos tardan un minuto y medio en la nube después del pintor: si se muere antes en
  un rumbo nuevo va lo armado. Con un equipo nuevo, mientras se pinta, se ve el equipo de antes (es el mismo cuerpo: se dejó así a
  propósito, mezclar rumbos se veía peor). Las manchas van a una distancia fija del hueso (el torso a 4,2 de radio): en un cuerpo
  muy ancho o con capa la mancha se pega al punto más cercano. El acento del gesto es solo del arcanista y del alquimista. Nada se
  oyó (no hay sonidos nuevos).
- **Flojo**: el cuerpo caído espera al pintor del héroe (si se acaba de cambiar de equipo, hasta un minuto con el de salida). El
  desgaste de la armadura va por todo el cuerpo (cara incluida, apenas): las capas no saben qué punto es de qué prenda. El filo
  del golpe se lee mejor en cámara lenta que a velocidad real (dura unos 7 cuadros) y sobre el héroe blanqueado por el golpe lo de
  adentro se nota poco. (Las monjas del banco se rehicieron: ver "Flojo de contenido".) El nigromante termina el gesto con la garra por encima de la cabeza, que se puede leer como saludo. Hald no tiene
  gesto ni más cuadros que su reposo (como toda la gente). Nada se oyó (no hay sonidos nuevos).

## El giro y el equipo nuevo (1 dic 2026, rama `dinamica-giro`)

Pedido: que la dinámica de los cuerpos se sienta premium, con Diablo 2 remasterizado como vara. Dos cosas: los monstruos se daban
vuelta de golpe (90 y 180° de un cuadro al otro) y con un equipo nuevo se veía el viejo de 40 a 90 s mientras se pintaba.

- **Auditoría de rumbos** (manifiesto, 1 dic 2026): 110 cuerpos en `m`, 74 son sprites de monstruos, bestias y jefes (los demás son
  PNJ y cine, solo `quieto`). **Los 74 tienen caminar en 16 rumbos** (grupo `f`, `r22.5`...) y los 15 que corren también correr en
  16. Atacar, lanzar, quieto, herido, especial y morir van en 8 en todos (67, 23, 74, 67, 12 y 67 cuerpos). Cómo se elige el rumbo
  al dibujar (`dibujarEnt0` en escena.ts): caminando o corriendo, el rumbo real (`rumbo`, de `moverHacia`) en 16 si cae a 34° o
  menos del `dir` de la lógica y está horneado; si no, el `dir` en 8. **No hizo falta hornear**: el hueco de caminar ya estaba
  cerrado. Hornear atacar y quieto en 16 serían unos 250 MB más de atlas con relieve (lo que pesan hoy los de caminar), con el
  disco en menos de 1 GB y el teléfono justo de memoria: no se hizo. Lo que se veía mal era el salto, y eso es del dibujo.
- **El giro que se ve** (`render/giro_vista.ts`, `rumboVisto` y `parVisto`, gancho en `dibujarEnt0`; `__giroSeco` vuelve a lo de
  antes). Solo del dibujo: la lógica (`e.dir`, `girarHacia`, los caminos) no se toca y nada frena. Cada monstruo, invocado y Thor
  tiene su rumbo visto en 16 que va hacia el que quiere mirar de a 22,5° cada 0,03 s (180° en 0,24 s; pegando, lanzando o en su
  especial cada 0,018 s), como mucho dos rumbos por cuadro. La media vuelta justa sigue para el lado que ya venía girando. El que
  aparece o vuelve después de 0,3 s sin dibujarse va directo; el muerto no gira en el piso. Caminando, los rumbos impares de paso
  salen con su cuadro fino horneado; en las acciones de 8, el impar se dibuja con el par vecino hacia donde gira. `__dirVistos`
  (un `Map`) anota el rumbo dibujado de cada id (para las pruebas).
- **El equipo nuevo** (`motor/pintor_orden.ts` y `render/equipo_nuevo.ts`; `__pintorEnBloque` vuelve al orden y a la muestra de
  antes). Antes: el reposo, caminar, correr y atacar hacia donde mira, después reposo, caminar y correr en todos los rumbos y al
  final el resto, y cada acción se cambiaba al equipo nuevo recién con sus 8 rumbos pintados (`accListas` en pintor.ts): el reposo
  después de 11 trabajos y atacar casi al final. Ahora: (1) **el orden** (`ordenarTrabajos`): lo que hacía al pedirlo
  (`accionPreferida`, la pone main.ts) y el reposo hacia donde mira, después sus dos vecinos, y después caminar, atacar y correr de
  a anillos alrededor de ese rumbo; lo demás (lanzar, herido, morir) al final como antes. (2) **La muestra** (`equipoNuevo`, en
  `framesHeroe` de escena.ts): cada rumbo de cada acción se ve con el equipo nuevo apenas está pintado, desde que el reposo y lo que
  hacía están listos hacia donde miraba (`__puertaAncha`: también sus dos vecinos). Lo que falta de una acción, si el rumbo de al
  lado ya está, sale con ese (45° de más un momento, pero con el equipo nuevo: al girar un poco no vuelve al viejo;
  `__equipoSinVecino` lo apaga); si no, con el viejo.
- **La huella del pintor no cambia**: `pintor.ts` lleva dos líneas nuevas (el import y la llamada a `ordenarTrabajos`) marcadas
  `/*sin huella*/`, y `vite.config.ts` saca de la huella las líneas con esa marca. Solo cambian el orden, no lo que sale: `__PINTOR__`
  da lo mismo que antes (`16e948500a`) y nadie se repinta. Usar la marca solo para eso.
- **Pruebas**: `t2400_giro.cjs <etiqueta> [ids]` (el héroe invulnerable da vueltas alrededor del monstruo y lo cruza por detrás,
  reloj a 25 por segundo, 22 s por cuerpo; cuenta los saltos del rumbo dibujado entre un cuadro y el siguiente; `BANDERAS=__giroSeco`
  el antes) y `t2401_equipo.cjs <etiqueta> [pc|movil] [clase]` (el héroe pelea con un zombi que no muere y cambia de lado cada 5 s;
  se le pone un equipo, se espera al pintor, se le pone otro y se anota cuadro a cuadro cuál se dibuja; `BANDERAS=__pintorEnBloque`
  el antes). Láminas: `python3 juego/herramientas/t2400_lamina.py giro antes ahora` y `... equipo antes ahora pc,movil`, en
  `/tmp/requiem-pruebas/dinamica/giro`. `t770_video.cjs` ahora anota también el rumbo dibujado (`kv`) y `t770_lineas.py` cuenta
  sus saltos de 67,5° o más (el salto entre el muerto de un clip y el monstruo del siguiente no es un giro).
- **Medidas** (en la nube, con la máquina cargada por otros agentes, carga 9 a 14 en 4 núcleos). t2400, 12 cuerpos (zombi,
  esqueleto, chacal, momia, hombre de la ciénaga, escarchado, diablillo, ahogado, ángel sediento, lobo sombrío, araña y el
  Verdugo), 550 cuadros cada uno, antes y ahora: saltos del rumbo dibujado de 67,5° o más 85 a 2, de 90° o más 26 a 1, medias
  vueltas 7 a 0, el salto más grande 180° a 45° en 11 de 12 (el que quedaba, un chacal lanzando a 90°, era un cuadro largo que se
  comía cuatro rumbos: de ahí el tope de dos por cuadro; con el tope, 4 cuerpos más, 0 saltos de más de 45°). Los saltos de 45°
  que quedan son de la prueba (a 25 por segundo caben dos rumbos entre foto y foto) y del paso de caminar en 16 a pegar en 8.
  t2401 (templario, equipo de reliquias a uno de legendarios, antes y ahora): pc, el primer cuadro con el equipo nuevo 36,4 a
  13,4 s (11 trabajos del pintor a 3), atacar 85,5 a 32,3 s, de lo que se ve pegando el 36 al 68 % ya nuevo, vueltas del nuevo
  al viejo 29 a 10; teléfono, 34 a 12,9 s, atacar 76,8 a 32,4 s, vueltas 29 a 15. El pintor tarda lo mismo (112 y 121 s en pc,
  107 y 105 en el teléfono: ruido de la carga). Lámina `equipo_lamina.png`: a los 20 s el de antes sigue con el escudo viejo.
- **Flojo**: atacar, quieto, herido y morir siguen en 8 rumbos (el giro pasa por el par de al lado, no por un cuadro propio). El 90 %
  del equipo nuevo sostenido no mejora (pc 85 a 102 s, teléfono 76 a 50 s): mientras se pinta, girar hacia un rumbo que todavía
  no está vuelve al viejo, sobre todo en lo que va al final (herido, lanzar, morir). El primer trabajo del pintor tarda 10 a 19 s
  en la nube (arrancar el obrero y el motor): eso no se tocó (está en pintor.ts y cambiaría la huella). Nadie lo miró jugando:
  solo fotos, números y láminas.

## Dinámica del golpe (1 dic 2026, rama `dinamica-golpe`)

Pedido: que los cuerpos se sientan premium, con Diablo 2 remasterizado como vara. Dos cosas: lo que pasa entre una acción y la
otra, y la reacción al golpe según de dónde viene. Todo es de lo que se ve, salvo una cosa chica del crítico (abajo). Nada se
guarda y **no se tocó `src/engine/gotico/` ni `motor/pintor.ts`**: `__PINTOR__` no cambia y nadie se repinta.

- **Dónde**: `render/dinamica.ts` (todo), con ganchos de una línea en `dibujarEnt0` de `escena.ts` (`puente` sobre los cuadros que
  se van a ver, `reaccion` sobre el cuadro, `empujon` en el corrimiento del golpe, `pesoDe`), `imgDe` en `motor/assets.ts`,
  `relieveActivo` en `render/luz_gpu.ts` y en `danar` (`juego/mundo.ts`) el golpe anota en `sacud` cuánto se llevó (`f`) y si fue
  crítico (`crit`).
- **La auditoría** (antes de tocar nada, con `t770_video.cjs` con `VID=` y `BANDERAS=`, la medida nueva `t2300_saltos.py`): el juego
  anota con `__anotarCuadros` qué cuadro se vio de verdad y cuánto cambió la pose desde el cuadro anterior (`distanciaPose`:
  silueta y luz alineadas por el ancla, sin el fondo, 0 iguales). El salto de un cambio de acción se divide por la mediana de los
  cambios de cuadro dentro de una acción: 1 es tan suave como un cuadro más, 2 es un tirón. Lo que salió: el héroe al pararse 1,87
  (berserker) y 2,06 (arcanista), al arrancar 1,89 y 1,90, al pararse corriendo 2,12 y 2,36, de caminar a pegar 2,32 (t2301). El
  zombi al pararse 1,73, al arrancar 1,71, de pegar a quieto 2,09 y de caminar a pegar 2,30. El Verdugo de pegar a quieto 2,97, de
  quieto a pegar 2,53 y al arrancar 2,02. Lo que ya era suave: el héroe de quieto a pegar 0,2 (el primer cuadro del golpe es casi
  el reposo) y de pegar a quieto 0,74. **La reacción al golpe**: el cuadro `herido` horneado del rumbo en que mira, igual venga de
  donde venga, y el cuerpo entero corrido 4,5 puntos (2 los de calidad 3) en el rumbo del golpe, que se iba en 0,2 s. El crítico
  era un golpe más (herido solo si se llevaba más del 12 % de la vida).
- **Los puentes** (`puente`, `__sinPuentes` lo de antes), solo con cuadros horneados (el grano de pixel tal cual):
  - **El paso que termina**: al pararse, o al ir de caminar a pegar, el ciclo de caminar sigue hacia adelante (a lo sumo un cuarto
    de ciclo, nunca para atrás) hasta la pose más parecida a lo que sigue, en 1 a 3 cuadros de 45 ms. Al pegar, a lo sumo dos
    cuadros y hasta un tercio del tiempo al impacto: **el golpe no se atrasa** (el cuadro del impacto sale a la misma hora).
  - **El arranque en fase**: de quieto a caminar o correr (mismo rumbo o uno al lado) el ciclo de caminar empieza en la pose más
    parecida al reposo que se veía. Se corre por cuadros enteros: el pie clavado y las huellas siguen igual.
  - **La vuelta en fase**: al volver al reposo (de pegar, de lanzar, de herido o después del paso que termina) el ciclo del reposo
    empieza en la pose más parecida a lo último que se vio. Se decide en el primer cuadro del reposo (si no se pudo leer, nada:
    correrlo después sería un salto). No toca el gesto del reposo.
  - Las poses se leen una vez por cuadro (`huella`, como mucho 12 lecturas por cuadro de pantalla) y la distancia una vez por par.
  - **Se probó y se descartó** fundir las dos poses punto a punto con el dado de `motor/intermedio.ts` (sin seguir el movimiento):
    en la lámina se leía como estática de televisor.
- **La reacción al golpe** (`reaccion`, `__golpeParejo` lo de antes, también el trastabillar):
  - **Se echa atrás**: lo de arriba del cuerpo se corre en el rumbo del golpe en x de pantalla, a puntos enteros por franjas (cada
    franja entera, como `respirar`), y el último 22 % sobre el ancla (los pies) no se mueve. Sale en 0,04 s, el pesado (más del 18 %
    de la vida) lo sostiene y vuelve. Un golpe que viene de frente o de atrás en pantalla además encoge lo de arriba un punto. Común
    de 2,4 + 9 x lo que se llevó (+1,5 el crítico) por el alto (70 puntos es 1), hasta 6, el élite por 0,75, el héroe por 0,55 y hasta 3, el
    jefe (de acto o de zona, `ia: 'jefe'`, o calidad 3) un punto y nada más. Con la luz avanzada la copia lleva su relieve, con la
    clásica no se pide (no baja nada de más).
  - **El pesado empuja** (`empujon`, `__empujeViejo` el de antes): 8 puntos el común con un golpe pesado o crítico, sostenido hasta
    0,4 del tiempo y de vuelta (antes 4,5 que se iban solos). 4,5 el común, 3 el élite, 3,5 el héroe y 1,5 el jefe. Solo de dibujo:
    x e y no cambian (el `lanz` del que muere sigue como estaba).
  - **El crítico hace trastabillar**: se va, vuelve pasándose del medio y se asienta (0,46 s). Y lo único que no es de dibujo: el
    crítico deja `herido` 0,42 s al común y al campeón que no está pegando aunque el golpe sea chico (como el "hit recovery" de
    Diablo 2). Nunca a los únicos ni a los jefes. `__golpeParejo` lo apaga también.
- **Medidas** (t770, antes con `BANDERAS=__sinPuentes,__golpeParejo,__empujeViejo` y ahora, misma medida): el berserker al pararse
  1,87 a 1,44, al arrancar 1,89 a 0,73, al arrancar a correr 1,56 a 1,03, de pegar a quieto 0,74 a 0,11, de herido a quieto 1,33 a
  1,23. La arcanista al pararse 2,06 a 1,64, al arrancar 1,90 a 1,46, de pegar a quieto 0,92 a 0,13 y de lanzar a quieto 0,93 a 0,15
  (al arrancar a correr 0,97 a 1,46, con dos casos). El Verdugo al pararse 1,76 a 1,26 y al arrancar 2,02 a 1,08. El lobo de
  caminar a pegar a 1,00. En t2301 (berserker, camina, pega y se para en línea recta): de caminar a pegar 2,32 a 1,95, al arrancar
  2,27 a 1,70, de pegar a caminar 2,06 a 0,70. t2302: el zombi se inclina 2 puntos con un golpe común, 5 con uno pesado y 4 con el
  crítico (y queda herido 0,42 s), el Verdugo 0 a 1 y no trastabilla, el golpe del héroe sale a la misma hora con y sin (golpeEn
  0,329 de 0,564). t1411 del clic al golpe, 15 clics con y sin, alternados: mediana 39,6 y 40,4 ms (uno o dos cuadros en la nube,
  igual que antes), y B, C y D iguales. Lo que cuesta leer las poses: unas 190 lecturas al caminar por el Páramo con sus monstruos, 0,15
  a 0,18 ms cada una, la peor 2 a 6 ms (tope de 4 por cuadro de pantalla: con 12 una lectura de 32 ms subía el clic al golpe a 140
  y 207 ms en dos casos, por eso el tope y el lienzo de lectura que se arma y se lee una vez al cargar).
- **Pruebas**: `t2300_saltos.py <clip> [h|m|s]` (con `VID=` la carpeta de t770 o de t2301, `FILAS=1` cada cambio, `IMAGEN=1` la
  diferencia de imagen en vez de la de pose), `t2301_dinamica.cjs <etiqueta> heroe [clase]` (camina hacia un zombi, le pega, se
  para y vuelve a caminar en dos rumbos, y le pegan cuatro zombis desde los cuatro rumbos: común, pesado y crítico) y
  `t2301_dinamica.cjs <etiqueta> golpes berserker <ids>` (el monstruo quieto y el héroe le pega desde los cuatro rumbos), con
  `BANDERAS=` el antes, y `python3 juego/herramientas/t2301_lamina.py antes ahora <clip>` (láminas en
  `/tmp/requiem-pruebas/dinamica/golpe/lamina_<clip>.png` y `_secuencia`, el antes y el ahora de cada evento juntos).
  `t2302_dinamica_chequeo.cjs [clase]` falla si algo no se cumple (banderas sin nada, puentes, rumbo de la inclinación, jefe
  contenido, el crítico, la hora del golpe). Ganchos: `__anotarCuadros`, `__dinamica` (lo contado, `distanciaPose`, `huella`).
- Pasaron: tsc, t2302 (berserker y arcanista), t1411, t440, t450, t500, t1001, t995 (48 lugares, 0 atascados, 0 pegados), t223
  berserker (22, 0 malos) y arcanista (24, 0 malos), t1410, t961 y t2000 pc (todo ok).
- **Flojo**: lo que más salta sigue siendo el arranque del golpe (de quieto o de caminar a pegar, 1,9 a 2,5 en el zombi, el
  Verdugo y la arcanista): el primer cuadro del golpe es el que es y no se puede atrasar, arreglarlo es hornear un cuadro de
  entrada por golpe. Los monstruos al volver de pegar casi no mejoran (zombi 2,09 a 2,01, Verdugo 2,97 a 2,81): su reposo tiene
  4 cuadros y ninguno se parece al final del golpe. Correr a quieto en el héroe no mejora (2,12 a 2,00 y 2,36 a 2,38: el cuarto de ciclo de
  correr no llega a una pose de reposo). La inclinación se lee en la lámina de cerca (2 a 5 puntos de un cuerpo de 70), a velocidad real
  es un tirón chico, a propósito. Los puentes se midieron con 1 a 9 casos por tipo: hay ruido (en t2301 el berserker al pararse
  dio 1,32 a 1,75 con dos casos). Las poses se leen de a poco (4 por cuadro): el primer cambio de un cuerpo nuevo puede
  salir sin puente o con el arranque elegido entre lo que ya se leyó.

## Prueba de movimiento A y B (2 dic 2026, rama `movimiento`, en /prueba/)

Rick: "quiero que lo hagas en una rama paralela todo completo a y b. Quiero ver cómo se siente jugarlo", "no dañes nada actual".
Se juega en https://lothra2.github.io/Requiem-de-Ceniza/prueba/ (Opciones, Movimiento: Actual / A / B; o `?modo=a|b`).

- **No toca lo actual**: la rama no se mezcla con main. En main solo entró una línea en `public/sw.js` (el juego instalado no
  guarda ni pisa nada de `/prueba/`). La prueba se arma con `PRUEBA=1` (`__PRUEBA__`): `prueba.ts` va primero en main.ts y pasa
  toda clave `marca.*` a `prueba.marca.*` (la primera vez copia la partida de verdad) y las bases de IndexedDB a
  `prueba_<modo>_*`; no registra service worker; lee los atlas de siempre de `../assets/` (BASE en motor/assets.ts) y solo sube
  lo nuevo (`public_prueba`, unos 110 MB). Se publica con `.github/workflows/prueba.yml` en cada push a `movimiento`, a
  `gh-pages/prueba/` sin tocar lo demás. **Cada publicación de main borra /prueba/**: volver a correr ese workflow.
- **El movimiento capturado**: la biblioteca libre de Quaternius (Universal Animation Library, CC0), extraída a
  `src/engine/gotico/datos/mocap_ual.json` (30 clips, posiciones de huesos por cuadro).
- **A** (`src/engine/gotico/mocap.ts`, `poseA` en `pose()` de figura.ts cuando `__modoAnim === 'a'`): cada cuadro del clip se
  traduce a la Pose del motor (pies plantados donde pisó, cadera, columna y cabeza con sus giros medidos respecto de hacia dónde
  mira el cuerpo, manos a su punto con el codo, la hoja con la muñeca en el golpe). Golpe de una mano `Sword_Regular_A`, a dos
  `Sword_Heavy_Combo`, puños `Punch_*`, lanzar `Spell_Simple_Shoot` (alquimista `OverhandThrow`), herido `Hit_Chest`, morir
  `Death01` con la caída del motor, zombis `Zombie_*`. Arco, ballesta, báculo y astas siguen con el golpe del motor. El impacto
  del clip cae en el cuadro de impacto del juego. El cuerpo, la ropa y el equipo son los del motor (el héroe con equipo se pinta
  en vivo en A). Horneado: `MODO_ANIM=a GRUPOS=h,g|m|f npx tsx juego/hornear/hornear.mts` escribe en `public_prueba/mov/a` y
  `DIR=... python3 juego/hornear/atlas_webp.py` (sin relieve, para que pese poco). Lab: `MODO=a t2700_modo_lab.mts`.
- **B** (`juego/herramientas/b3d/`, su README): el maniquí 3D vestido por clase y por cuerpo, con los clips, pasado a pixel
  con las rampas de los materiales del motor, la cámara de `aPantalla`, borde y trama. 8 héroes, 43 humanoides y 24 de la gente.
  Sin el equipo puesto (en B `firmaVisual` es siempre 'base'). Fuera: alas, bestias, jefes armados a mano.
- **A y B caminan con la zancada del clip** (`zancada` en figura.ts con `modoMocap`). La capa de cada modo
  (`public_prueba/mov/<modo>/manifiesto.json`) se mezcla encima del manifiesto (`capaDeModo` en assets.ts) y borra los rumbos
  finos de siempre de lo que reemplaza.
- Flojo: A y B sin mapas de relieve (con luz avanzada se ven algo más planos); en A los golpes siguen siendo dinámicos de más
  (agacha mucho); en B las caras son lisas, el arco es aproximado y los oficios son clips parecidos. Nadie lo jugó con manos
  humanas todavía.
- **B2 (2 dic 2026)**, Rick: "el B parece un maniquí", "lúcete". Todo en `pintar_b.html` y `hornear_b.cjs`:
  - **Diseño propio por clase** (`disenos_b.json`): en B el héroe no sigue el equipo, así que cada clase va con lo que la
    representa (el templario con yelmo cerrado, sobretodo blanco con la cruz, hombreras en láminas, capa roja y escudo de
    lágrima; el berserker con pieles, cuernos y hacha doble; la arcanista con vestido, diadema y báculo; la cazadora con capucha,
    capa y carcaj; el nigromante con túnica, hombreras de hueso y báculo de hueso; el monje con faja y vendas; el druida con
    astas, pieles y báculo; la alquimista con delantal, gafas y frascos). `DISENO=0` vuelve al equipo de salida.
  - **Volumen**: la ropa sobresale del cuerpo según el material (`VOL`: placa 3 cm con lamas, malla, cuero, tela), sobre la
    malla indexada (sin grietas). El sobretodo es un caparazón de las caras del torso con los mismos pesos de piel
    (`sobreCuerpo`) y faldas partidas que van con cada pierna (`faldasPartidas`). `?sinVolumen` lo apaga.
  - **Luz**: un solo pase (`MAT_LUZ`, ShaderMaterial con piel) da la luz principal con un relleno de frente, la contraluz y el
    brillo del metal (Blinn); el metal va con su curva y su destello, y una oclusión por hondura baja un tono lo hundido.
  - Piezas nuevas: yelmo cerrado (`forma: 'cerrado'`), gola, hombreras `laminas`, codales y rodilleras, `escudo_templario`
    (lágrima abombada), capa con pliegues y cuello, astas, faldón de pieles, hacha de media luna, pelo en mechones, cara con
    cejas, nariz y boca. Con escudo, al caminar y correr el brazo queda en guardia (`BRAZO_I`).
  - `liso`: menos ruido por cara y una rampa más abierta (va en todos). `ZOOM_B=3` hornea de cerca para videos.
  - Video de muestra: `video.py` en el scratchpad de la sesión (de cerca y 8 rumbos a tamaño de juego).
- **B3 (2 dic 2026)**, Rick: "16 direcciones", "corre pero no al ritmo", "a medida", "pisadas saliendo del pie", "no repitas
  cosas por héroe", enemigos, gore y sangre:
  - **16 rumbos**: el héroe camina y corre con `@k` (impares) y los medios cuadros `@k~` como el de siempre (`FINO=0` los saca).
  - **Zancada medida** (`__zancada`, `meta.zb`, `zb` en el manifiesto del B): `zancadaDe` (escena.ts) la usa si está. El juego
    usaba la del motor (correr 47 contra 78 del trote 3D): por eso patinaba.
  - **Pisadas**: cada cuadro de caminar y correr guarda dónde están los dos pies (`pies` en el manifiesto: talón y punta,
    adelante y derecha, y el alto); `pieApoyado` (ambiente.ts) apoya el más bajo. Medido: una huella por paso, alternando.
  - **A medida**: el héroe del B a 0,95 (`ESCALA_HEROE`: con la cabeza grande quedaba un 5 % más alto) y horneado de cerca
    (`muneco14`, `muneco21` en 8 rumbos, `muneco26` en so y s) para el inventario (muneco.ts) y la vigilia (vigilia.ts), sin agrandar.
  - **Movimiento propio** (`MOV_HEROE`, `MOV_FAMILIA`, `familia` en hornear_b.cjs): cada clase con su reposo, su andar, su golpe,
    su poder, su golpe recibido y su muerte, y un porte encima (`aplicarPorte` en pintar_b.html: pecho, cabeza, hombros, piernas,
    rodillas). Los enemigos por familia (zombi, flota, tirador, bruto, hueso, brujo, caballero, rápido, soldado) y la muerte de
    cada uno por su nombre entre tres (`MUERTE`: de espaldas, sale volando, se desploma). `MOV=0` vuelve a lo de antes.
  - **Sangre** (`prepararSangre`, `ponerSangre`, `sangreDe`): al recibir un golpe, el chorro; al morir, el chorro, las heridas que
    se abren y el charco que crece. Los que caminan muertos sangran oscuro, los esqueletos sueltan astillas y lo que flota nada.
    `SANGRE=0` la saca.
- **B4 (2 dic 2026)**, Rick: "haz todo, no quiero nada a medias", "ajusta posturas dependiendo del enemigo":
  - **Cada enemigo con lo suyo** (`monstruos` en disenos_b.json, encima de su equipo del juego): el cráneo con quijada, pómulos,
    dientes y vértebras de los esqueletos; el sombrero de la bruja (`sombrero`); la cabeza del chacal (`chacal`); y `extras`
    (cadenas, cráneos de trofeo, algas, percebes, vendas que cuelgan, espinazo con púas, pañuelo, costillas al aire, mechones,
    collar, corona de espinas). Los caballeros con yelmo cerrado, hombreras en láminas, gola, codales y rodilleras.
  - **Postura y andar por enemigo** (`MOV_ENEMIGO` en hornear_b.cjs, encima de su familia): su reposo, su andar (o una mezcla
    de dos clips del mismo largo: `mez`) y su porte, con `ladeoCab`, `adelante` (brazos adelante, la momia) e `inclina`.
  - **Gore**: uno de cada tres enemigos de carne pierde la cabeza al morir (`d` en la sangre: sale volando y rueda, el cuello es
    la fuente); `GORE=0` lo saca.
  - **Arma viva**: la hoja del B trae la máscara de lo que se ve y el tramo vivo (`hoja[4..8]`, como el pintor del motor): el
    fuego o el hielo del arma ya no cubre el mango ni se pinta cuando el arma queda detrás del cuerpo.
  - **Crear héroe** (seleccion.ts): en el B, el héroe del 3D de cerca en vez del retrato.
- **B5 (2 dic 2026)**, Rick: "quiero que quede perfecto, haz TODO":
  - **El héroe con su equipo y su aspecto, en vivo con el 3D** (`motor/pintor_b.ts`, `pintarConB` en pintor.ts): un iframe escondido
    con la misma página del horneado (`mov/b3d/pintar_b.html`, la copia `empacar_b.py` con three.js, los modelos y los materiales)
    pinta cada cuadro con la receta con que se horneó (`recetas` en el manifiesto del B), uno por vez y con respiro. En el B,
    `firmaVisual` da 'base' si el equipo es el del diseño y no hay aspecto; si no, `'b' + versión + equipo + aspecto` y lo pinta
    el 3D. `equipoParaB` (heroe.ts) pone encima del diseño cada casilla que difiere del equipo de salida; un pecho que cae saca el
    sobretodo, el tabardo y lo de la armadura del diseño y pone el suyo; el casco que cae va con la forma de su ícono
    (`cabezaB`: `formaCasco` y su ribete) y pintar_b.html tiene cada forma (gorro, nasal, celada, bacinete, astado, gran yelmo,
    máscara, abierto, cofia, ciervo; los cerrados tapan el pelo y la barba). Los materiales teñidos de lo que cae (no están en
    materiales.json) van con su rampa del motor (`armarB`). El gesto, la caída y el cuerpo caído del héroe en el B salen del 3D
    (`pedir` en heroe_cuadros.ts, `pintarSueltoB` para el cadáver), nunca del motor. Medido: templario con pecho y casco raros
    y piel morena, 100 % pintado en unos 3 a 4 min en la nube (GL por software), sin errores.
  - **El gesto del reposo** (`GESTO_HEROE` en hornear_b.cjs, 24 cuadros, sale del reposo y vuelve en 5 cuadros): berserker se
    estira y sacude el brazo, templario hinca la rodilla, arcanista alza la mano y conjura, nigromante se encorva sobre la tierra,
    cazadora otea con la mano de visera, monje junta las manos, druida riega la tierra, alquimista alza el frasco.
  - **El arco de verdad** (`armaGeo` y `tensarArco` en pintar_b.html; `__arcoAcostado` el de antes): el lomo en la mano, de pie y
    con el lomo hacia el blanco, las puntas atadas a la cuerda; al apuntar la cuerda se abre en V hasta la cara (`tensa` por cuadro,
    `tensaDe`) y suelta en el cuadro del tiro. El de antes iba acostado a lo largo del brazo y la vara no tocaba la cuerda.
  - **La gente** (`MOV_GENTE`): cada uno con su porte y su reposo (Odrán y Eskel encorvados, los herreros de brazos cruzados, las
    que rezan con la cabeza baja, Hald y Sigrun plantados con escudo, Qadir hablando) y los que caminan con su andar (Qadir carga).
- **B6 (2 dic 2026)**, Rick: "no dejes nada flojo":
  - **Muertes desde el reposo** (hornear_b.cjs, todos los cuerpos; `MORIR_SECO=1` lo de antes): los primeros cuadros de morir se
    mezclan desde el reposo, así nadie empieza la caída ya agachado o en el aire. Héroes con 22 cuadros por rumbo.
  - **El arma se suelta al morir** (`soltarArma` en pintar_b.html, después de `animarB`): entre u 0,3 y 0,72 sale de la mano, cae
    con aceleración y queda de plano en el piso junto al puño, como `armaMez` del motor. `armaFija` en el cuerpo la deja (Ozmaren,
    el demonio alado), `__armaFija` la deja en todos. Ojo al mirar la lámina de frente: la hoja tendida hacia atrás se ve vertical.
  - **Bestias, segunda vuelta** (`pintar_bestias.html`, `hornear_bestias.cjs`): el grano y el relieve del motor por punto (pelo,
    piedra, hueso, quitina), el metal de Thor en clave baja, lo emisivo y el `resplandor` del motor (boca del perro infernal,
    veneno de la reina, núcleo del dragón), el chorro de sangre que se lee y las astillas de oro de la mano, y una exposición por
    bestia (`expo` en su meta, 0,85 a 1,45) que iguala la luz media del reposo con la del sprite de siempre (las arañas de la
    guarida ya no se pierden). La gárgola va con la versión de bestia (`FUERA` en hornear_b.cjs).
  - **Jefes y alados, segunda y tercera vuelta**: alas con grosor, membrana con dedos y festón, plumas del ángel y de Auren por
    filas; en el golpe las alas quedan abiertas y baten (sin²) y solo encogen en los rumbos donde taparían el cuerpo
    (`recogeRumbo`, tope 0,38 del cuerpo tapado, `MEDIR_ALAS=1`); tamaños a ±3 % del sprite; la Campana se raja y se vuelca, la
    Madre se hunde en su barro (`recortarSuelo`), Aun-Saar cae con peso; el especial de Ozmaren abre las costillas sobre la
    cavidad de lava con el corazón de cinco lóbulos; el herido de los jefes con Hit_Chest y meseta (`HERIDO_K`, `HERIDO_CLIP`);
    sin el mismo clip dos veces en una mezcla (se colaba la pose de T). `picos.py` y `tapa.py` (scratchpad) lo miden.
  - Flojo: el senor_demonio en `so` pasa el ala de canto a vertical en un cuadro (el giro del hachazo); a la escala del juego las
    costillas de Ozmaren se leen como trazos; la gárgola y el gólem tienen menos contraste que el sprite viejo; nada se oyó.

## Pies sin deslizar (4 dic 2026, rama `movimiento`)

Rick: "que respeten físicas al caminar, no quiero deslizamientos" y, jugando el B, "cuando camina a sus 16 posiciones desliza de
lado, quiero que se mueva a donde es". Nada se guarda: es dónde se dibuja el cuerpo y hacia dónde camina. `__piesViejos` vuelve a
todo lo de antes (también la marcha y el arranque de abajo).

- **Las causas** (medidas, no supuestas):
  - El cuadro salía de lo recorrido con una zancada pareja (`zancadaDe`: `zb` del B, que es dos veces lo que va y viene el tobillo, o
    la tabla de la Forja) y el cuerpo se corría medio cuadro para clavar el pie (`resto`; los monstruos solo a medias, `kc` 0,5).
    Pero el pie apoyado no retrocede parejo: en la punta, al despegar, se queda; al correr retrocede 2 a 2,4 veces lo que suponía
    `zb` (el vuelo es largo); el zombi del B arrastra un pie pegado al piso.
  - El cuerpo caminaba en cualquier rumbo y se dibuja en 16 (8 mientras el paso fino del equipo nuevo no está pintado): hasta 11°
    de lado, 33° con el paso fino sin pintar y más al girar. Medido en pantalla (t2920): error medio 5,8° a 6,7°, p95 13° a 22°,
    entre 7 % y 25 % de los cuadros con más de 12°. Los cuadros están bien: medido el pie apoyado en los pixeles de cada rumbo del
    B (`@k` y `@k~` incluidos), cada uno mira a su rumbo con 0 a 6° de error (ruido del pixel).
  - El monstruo que echaba a andar seguía 0,2 s con el reposo de pie mientras se corría (`accVis`) y el paso atrás de la embestida
    pasaba el ciclo hacia adelante mientras el cuerpo retrocedía.
- **Los pies de cada cuerpo, cuadro a cuadro**: del B, `pies` de su manifiesto (la bola de cada pie); del motor,
  `juego/src/datos/pies_motor.json` (`npx tsx juego/herramientas/t2900_pies_motor.mts`: humanoides y gente por el esqueleto,
  bestias, Thor y jefes por lo más bajo de cada pieza; las bestias del B son esas mismas poses); del héroe del modo de siempre, su
  esqueleto en vivo con su aspecto y su arma. Apoya el pie cerca del piso que no va hacia adelante (el que se arrastra no apoya) y
  que va y viene (la panza de la araña toca el piso pero no es pie).
- **Pies clavados** (`render/pies_clavados.ts`, el gancho en `dibujarEnt0` de escena.ts): el cuadro sale de lo recorrido por una
  tabla de lo que retrocede el pie apoyado entre cada par de cuadros (`cuadroPorDistancia`) y el cuerpo se dibuja donde hace falta
  para que ese pie no se mueva del piso (`clavar`). Si otro pie ya estaba apoyado el peso pasa sin mover nada; la diferencia con
  donde está el cuerpo de verdad se corrige solo cuando un pie aterriza sin que el otro siga apoyado (o en el vuelo de la carrera).
  Al girar pivota sobre el pie clavado (o sobre sí mismo si se iría lejos). Lo corrido al pararse se queda hasta el próximo paso.
  Las huellas del héroe salen de ese mismo corrimiento.
- **Camina hacia donde mira** (`marchaHeroe` en `moverHacia`, `__marchaLibre` lo de antes): el héroe, los monstruos, los
  invocados y Thor caminan por uno de los rumbos que tienen pintados (`__rumbosHeroe`, `__rumbosCuerpo` en escena.ts: 16, u 8 sin
  paso fino); cambian de rumbo solo si el destino se corre más de medio rumbo y 4° y a más de 0,3 casillas de la línea (sin zigzag),
  giran de a un rumbo cada 20 ms (30 los monstruos) trazando la curva, la última media casilla siguen por su rumbo hasta quedar a
  la par (`__puntaLibre`: a lo sumo 0,08 casillas del clic) y si el rumbo los mete contra un muro, ese paso va derecho. La simulación
  sin pantalla (t1010, t1011) no tiene los ganchos y camina como antes. La gente del pueblo no (camina en 8 sobre su ruta).
- Además: echar a andar se ve al toque (`__accVisViejo`) y el paso atrás de la embestida va con el ciclo al revés.
- **Pruebas**: `t2910_pies.cjs <et> [b|actual] [cuerpos|heroes]` (el banco: cada cuerpo camina y corre en varios rumbos con el reloj
  controlado; `CUERPOS=`, `CLASES=`, `BANDERAS=__piesViejos MARCHA_LIBRE=1` el antes) y `python3 juego/herramientas/t2910_tabla.py
  <log> [otro]` (por cuerpo y acción, cuánto se mueve en la pantalla de 720 cada pie mientras sigue apoyado: máximo, p95, y aparte
  lo que se mueve al girar de rumbo); `t2920_rumbo.cjs <et> [b|actual] [clase]` (el héroe con la lógica de verdad: clic en 32
  rumbos, el botón apretado, la palanca y en círculo; el error en pantalla entre la marcha y el cuadro, `VIDEO=1` el mp4, y
  `pies.json` para t2910_tabla); `t2911_pies_video.cjs <et> [b|actual] <cuerpo:acc:grados,...>` + `t2911_lamina.py <carpetas>`
  (video al doble y lámina cuadro a cuadro con una cruz donde aterrizó cada pie). Todo en `/tmp/requiem-pruebas/pies/`.
- **Medidas** (pantalla de 720, el pie apoyado mientras sigue apoyado, máximo de cada cuerpo; antes con `__piesViejos` y la marcha
  libre, `/tmp/requiem-pruebas/pies/tabla_*.txt`):
  - B, 106 filas de cuerpo y acción (todos los humanoides, la gente, jefes, bestias, Thor 0 a 5): antes de 1,8 a 34,4 (humanoides 4
    a 8 caminando y 13 a 34 corriendo, la gente de las películas 14 a 18, el ogro 15, el cangrejo del relicario 16); ahora 0 en los
    humanoides, jefes y gente, 0,1 a 0,7 en bestias y Thor, 1,2 el cangrejo del relicario y el escorpión.
  - Modo de siempre (18 filas de muestra): antes 1 a 16 (Odrán 16, Ozmaren 15, zombi 8,7); ahora 0 a 0,6 y el escorpión 1,2.
  - Héroes B, las ocho clases caminando y corriendo en cinco rumbos: antes 3,6 a 5,4 caminando y 12 a 21 corriendo (berserker,
    cazadora y monje); ahora 0, salvo la alquimista caminando 1,7 (al pasar el peso los dos pies apoyan y el del clip no va parejo).
  - El héroe con la lógica de verdad (t2920, berserker en B y templario en el de siempre): pie apoyado 0 en clic, botón apretado,
    palanca y círculo. Rumbo contra marcha en pantalla, antes medio 5,8° a 6,7° y p95 13° a 22°; ahora 0° (los únicos cuadros de
    más de 12° son el cuadro en que cambia de rumbo: corriendo hacia un destino entre dos rumbos corrige una o dos veces).
  - Video (t2911, 9 cuerpos de cada familia): antes 0,4 a 5,8 px, ahora 0 a 0,22.
  - Lo que se mueve al girar de rumbo (aparte: el cuerpo pivota sobre el pie): 0 a 13 px en el cuadro del giro.
- Pruebas que pasaron: tsc, t440, t450, t500, t1001, t995 (0 atascados, 0 pegados; con la nube cargada dio 1 o 2 también con la
  marcha libre: es la carga), t1011 `todas 2` `SEMILLA=5000` (0 atascados, objetiva 0).
- Flojo: el escorpión y el cangrejo del relicario quedan en 1,2 px (sus patas apoyadas no retroceden todas al mismo paso en el
  motor: se arregla en el armado de la bestia, no en el juego) y la alquimista 1,7 en el cuadro en que pasa el peso (su clip). Al
  girar el pie no queda clavado (pivota). La gente del pueblo camina en 8 rumbos y se ve de lado un instante al doblar en su ruta.
  Corriendo hacia un destino entre dos rumbos el héroe corrige el rumbo una o dos veces (se ve el giro, no patina). Nada se probó con manos humanas ni en un teléfono de verdad.
- **El cuerpo entre cuadros** (`clavar`, `__pasoSeco` vuelve al paso a saltos): la cámara ya seguía la posición de verdad, suave; el
  que saltaba era el cuerpo, de a un cuadro. En el aire (correr sin pie apoyado) el cuerpo sigue el paso de verdad y se acerca de a
  poco a la posición de su cuadro (así al caer casi no corrige y no se atrasa), y con el pie apoyado se corre a lo sumo 0,45 px a
  720 hacia su promedio (`ROCE`). Medido con `t2930_fluidez.cjs <et> b <clase>` (`RELOJ=60`: la página a 60 cuadros por segundo
  con el reloj de la prueba, un pasillo libre de las dunas, video y `datos.json` en `/tmp/requiem-pruebas/pies/fluidez/`; con el
  reloj de verdad la nube no pasa de 12 a 16): el héroe contra la cámara, por cuadro pintado, antes y ahora. Berserker caminando
  0,92 a 0,46 px (p95 1,11 a 0,75), corriendo 2,10 a 1,00 (p95 4,04 a 3,51); templario caminando 0,94 a 0,52 (p95 1,12 a 0,77),
  corriendo 2,09 a 0,83 (p95 4,32 a 2,51). Sin deriva (vaivén en 6 s, corriendo, 9,6 y 7,1 a 5,2 y 4,0). Flojo: corriendo el p95
  queda en 2,5 a 3,5 px porque la animación cambia solo 17 a 18 veces por segundo y con el pie clavado el cuerpo salta lo que va
  de un cuadro (3,5 px) menos lo que aguanta el roce; para bajar de 1,5 hace falta hornear la carrera con más cuadros.
- **La carrera de 48** (`render/carrera_fina.ts`, el gancho en `framesHeroe` de escena.ts; `__correrCorto` vuelve a la de 24): el
  héroe del B corría con 24 cuadros por ciclo (12 y sus medios) y la animación cambiaba 17 a 22 veces por segundo. Ahora se pintan en
  vivo con el 3D y la misma receta dos juegos más por rumbo, a un cuarto y a tres cuartos del paso (`entre`: el tiempo del clip entre
  el cuadro y su medio), y se intercalan: 48 por ciclo, 35 a 44 cambios por segundo. Va para el héroe de salida y el que lleva equipo,
  después de lo de siempre (`progresoPintura` en 1 y las poses de los poderes libres), primero el rumbo en que corre y sus vecinos;
  mientras falta un rumbo va la carrera de 24. Los pies de los cuadros nuevos salen entre los del manifiesto (`aLista` con 4n). Pintar
  los 384 cuadros cuesta 46 a 65 ms cada uno en la nube (18 a 25 s de pintar, 44 a 55 s de reloj): ahora se hornea y se guarda (abajo).
  t2930 (`RELOJ=60`, sin los primeros 0,5 s), corriendo, héroe contra la cámara, p95 antes y ahora: berserker 3,51 a 1,15, templario
  2,51 a 0,94, arcanista 2,43 a 1,02, monje 3,31 a 1,13 (máx 3,7 a 4,4 a 1,3 a 1,5); caminando igual (0,75 a 1,0). t2910 héroes:
  todos 0,9 o menos caminando y corriendo. `__carreraFina()` dice qué hay pintado. Videos y láminas en `/tmp/requiem-pruebas/carrera/`
  (`par_<clase>.mp4`: antes a la izquierda; `lamina_<clase>.png`: 16 cuadros seguidos a 60 por segundo, arriba antes).
- **La carrera de 48 casi siempre** (4 dic 2026, segunda vuelta de `render/carrera_fina.ts`; antes se pintaba en vivo al final de todo,
  unos 50 s por sesión, y no se guardaba):
  - **Horneada para el héroe de salida**: `CORRER48=1 NODE_PATH=$(npm root -g) HILOS=3 node juego/herramientas/b3d/hornear_b.cjs
    <clases>` pinta solo el cuarto y los tres cuartos del paso de correr (`correr@<k>a` y `@<k>b`, 16 rumbos) con la receta de correr
    que ya está en el meta (la misma cuenta `entre` del juego), sin tocar lo demás (los 8 héroes en 1 min con 3 hilos); después
    `empacar_b.py`. carrera_fina mira si el paquete trae `<clase>/correr@0a` y entonces no pinta nada para la firma 'base'
    (`__carreraSinHorno` la pinta como antes). `empacar_b.py` ahora copia three.js a `mov/b3d/lib3/` y le pone ese importmap a la
    página publicada (nada en node_modules, que git ignora). Empacar movió solo los atlas de los 8 héroes (el resto sale idéntico).
  - **Guardada para el héroe con equipo o aspecto**: su propia IndexedDB (`marca_carrera`; en /prueba `prueba_b_marca_carrera`), una
    fila por rumbo y juego con clave `__PINTOR__|versión del B|clase|firma§k§parte`, los últimos 3 equipos (`_orden`). Se lee apenas
    se conoce la firma (`vigilarCarrera`, desde `framesHeroe`), el rumbo en que mira primero. Abrir la base espera hasta 10 s y vuelve a
    probar si no contestó (con 1,5 s y la nube cargada no abría nunca y no se guardaba nada). `__carreraSinCache` no lee ni guarda.
  - **Antes en la cola**: el pintor del héroe (`pintarConB`) pinta, después del reposo, el andar y la carrera del rumbo hacia donde mira,
    el medio cuadro de ese rumbo y su cuarto y tres cuartos (ganchos `__recetaCarrera`, `__ponerCarrera`, `__carreraYa`; líneas
    `/*sin huella*/`: no cambia `__PINTOR__`). Y con la carrera del equipo nuevo ya entera, sus medios cuadros valen aunque el pintor
    no haya terminado (`cuadrosFinos`, `__finosTarde` lo de antes). El resto de los rumbos, cuando el pintor termina. `__carreraTarde`
    lo de antes.
  - **Arreglo**: `bombear` dejaba un reloj de 500 ms nuevo en cada cuadro mientras esperaba al pintor (carrera48 pide en cada cuadro):
    miles de relojes. Ahora uno solo.
  - **Medidas** (`t2967_carrera_cache.cjs <et> [base|equipo] [clase]`, modo B: el héroe corre de ida y vuelta en las dunas apenas entra,
    segundos desde que empieza la partida, que incluyen 3 s de cambio de zona; la segunda sesión es recargar la página):
    - Héroe de salida (berserker y templario): antes la primera lista de 48 a los 7 a 9 s y los 16 rumbos a los 47 s, en las dos
      sesiones; ahora 3,9 a 5,5 s (lo que tarda en echar a correr) y los 16 rumbos a la vez, sin pintar nada.
    - Templario con casco, pecho y arma raros, segunda sesión: antes 8,9 s el rumbo en que corre y 44,5 s los 16 (repintados); ahora
      5,9 a 6,5 s y los 16 a los 15 s, todo de la IndexedDB (4 a 5 s de leer y armar los 384 cuadros con la nube cargada).
    - Primera sesión con equipo: el rumbo hacia donde miraba al entrar está a los 35 a 54 s (antes recién al terminar el pintor); los
      demás siguen esperando al pintor del B, que en la nube tarda 200 a 520 s según la carga (con la carrera de 48 adentro, un 10 %
      más: 224 contra 201 s corriendo las dos versiones a la vez).
    - t2930 `RELOJ=60` (carrera horneada, lista a los 3 s), corriendo, héroe contra la cámara p95: berserker 1,16, templario 0,94 (igual
      que pintada en vivo). t2910 héroes: los 8 corren con 48 por ciclo, el pie apoyado 0,9 px o menos caminando y corriendo.
  - Flojo: con dos navegadores y otra sesión probando a la vez, la IndexedDB del pintor de siempre (`marca_ceniza`, 1,2 s y se da por
    muerta) no abre y en la segunda sesión el pintor repinta todo: la carrera guardada está pero no se ve hasta que el pintor rehace la
    carrera y los medios de ese equipo (131 s en esa prueba). Arreglarlo es tocar `db()` de pintor.ts, que cambia `__PINTOR__` y
    repinta a todos: no se hizo. La primera sesión con equipo sigue dependiendo del pintor para todos los rumbos menos uno.
- **El doble apoyo de la alquimista** (`armar` en pies_clavados.ts, `__dobleViejo`): en los de dos pies, si los dos están apoyados de
  un cuadro al siguiente pero uno retrocede más de 0,4 menos que el otro (el de atrás ya rueda sobre la punta), ese deja de contar como
  apoyado en el cuadro que sigue y el peso pasa al de adelante. t2910 alquimista caminando 2,1 a 0,9.
- **Los monstruos corriendo** (`CORRER_DOBLE=1` en hornear_b.cjs: el doble de cuadros solo en `correr`, sin eso lo de siempre): los
  nueve humanoides con carrera propia (`ahogado_campanero, angel_sediento, cazacabezas, diablillo, guardian_halo, necrofago,
  sacerdote_marea, sediento, suplicante_animado`) se hornearon a 32 por ciclo en `/tmp/requiem-pruebas/carrera/cuadros_monstruos` en
  4,5 min con 2 hilos (uno solo: 22 s a 32 s). **No entran al juego hasta empacar** (`empacar_b.py` no se corrió en esta vuelta): para
  meterlos, hornear con `CORRER_DOBLE=1 ACCS=correr FORZAR=1` sobre la carpeta de siempre y empacar. Los demás humanoides corren con
  su caminar.
- **Segunda vuelta de las poses** (con el juego): en el juego las poses nuevas del héroe de salida tardan unos 60 s en pintarse los 8
  rumbos de atacar y lanzar (`__posesB()`); lo que el 3D no pudo pintar se vuelve a pedir hasta tres veces. Las espadas votivas (y todo
  lo que nace en anillo alrededor del héroe) entran de a poco en 0,3 s (`alfaNacer`): sus halos juntos dejaban al héroe en blanco
  justo en el cuadro del golpe. Láminas: `t2950` con `TODOS=1` (todos los poderes; los zombis a la derecha, el héroe de tres
  cuartos) y `lamina3.py`/`cerca3.py` (scratchpad de la sesión): `/tmp/requiem-pruebas/poderes_b/lamina3_<clase>_<n>.png` (cada
  poder en una fila: actual, B de antes y B ahora, cinco cuadros alrededor del golpe) y `cerca_<clase>_<poder>.png` (once cuadros de
  cerca de los tres modos).
- **La sombra oscura en la cadera** del templario B en las láminas de armas vivas (`armas_vivas/lamina_templario_actual_vs_b.png`)
  era el escudo del diseño visto de espaldas (madera oscura): el héroe de la prueba no llevaba escudo pero `equipoParaB` dejaba el del
  diseño. Con el `__izqDiseno` de la otra rama ya no sale (`armas_vivas/cadera_ahora.png`).

## Lo que faltaba hornear del B (5 dic 2026, rama `movimiento`)

Rick: "todo lo pendiente del B horneado ya". Tres frentes y lo que salió en el camino. Todo en `juego/herramientas/b3d/`, cada cosa con su
variable para volver atrás, nada de la partida. Lo reemplazado está en `/tmp/requiem-pruebas/b/antes_hornear2` (metas, las carpetas
enteras de Ozmaren, el escorpión, el cangrejo y el chacal, la carrera de 32 de los nueve de antes y el manifiesto del B de antes).

- **La carrera de todos los humanoides que corren** (`CORRER_TODOS=1` en hornear_b.cjs, `CORRER_ENEMIGO`, `velCorrer`, `zCiclo`): en el
  juego corre todo monstruo con 2,6 de paso o más (`lejos` en mundo.ts), y con el campeón rápido (x1,5) o el jefe enfurecido (x1,15 y
  x1,32) llegan casi todos: salvo el zombi, la momia y el ahogado (no pasan de 2,4), todos los humanoides corren alguna vez. Antes solo
  nueve tenían carrera y los demás corrían con su andar. Ahora 45 cuerpos con carrera propia de 32 cuadros por ciclo en los 16 rumbos
  del andar: pesados (ogro, trol, gigante, carcelero, hombre ciénaga, demonio alado, Ozmaren, Verdugo, Rey de Escarcha) trote mezclado
  con el andar cargado; ligeros (bandido, saqueador, desollado, sátiro) esprint; soldados (guardia, escarchado, ballestero, chacal)
  trote; blindados (caballeros, Rey sin Sombra) trote con algo del andar formal; esqueletos y marinero trote con el arrastre; túnicas
  (monja, sin rostro, cultista, sacerdotes, hechicera, liche, brujo diablillo, suplicante) trote con el andar formal; bruja y penitente
  con la cojera; lo que flota (espectro, aparecida, segador, caballero espectral, Abadesa) su andar echado adelante. La gárgola (va
  como bestia) y lo que se desliza (Aun-Saar, la Campana, la Madre Ciénaga, la sirena) no: no tienen paso.
- **El paso corto** (`CORRER_CORTO_B=0` lo apaga, `CORRER_CICLO` 0,9 s, `CORRER_WMAX` 0,72): el trote y el esprint del maniquí van a
  unas 10 casillas por segundo y los monstruos corren a 3 o 4: con los pies clavados la carrera de 32 cuadros se veía en cámara lenta
  (un ciclo de 2 a 4 s, zancada larga, 12 a 15 cambios de cuadro por segundo; la de los nueve de antes también). Se mide lo que avanza un
  ciclo con la misma cuenta que pies_clavados (`zCiclo`) y las piernas se acercan al reposo (`piernas` en est, `piernasDe`: zancada y
  vuelo más cortos, el pecho y los brazos del trote enteros) hasta que el ciclo dure 0,9 s a su paso de carrera. `meta.correrCorto` guarda
  el peso. Los comunes quedan en ciclos de 0,84 a 1,56 s (antes 2,3 a 4,4), los jefes grandes en 1,4 a 2,6 s (el tope). `meta.zb.correr`
  se escala igual.
- **Patas parejas** (`patasParejas` en hornear_bestias.cjs, `PATAS_B10=1` lo de antes): en el motor las patas del escorpión y del
  cangrejo relicario apoyan y despegan a otra velocidad que el resto del apoyo. Sin tocar el motor, cada punta apoyada va derecha hacia
  atrás al paso común, la diferencia se reparte por la pata (y lo que cuelga de ella) y en el vuelo pasa de a poco de un apoyo al otro.
  El meta lleva `pies.caminar` con esas puntas para que el juego clave esas y no las del motor.
- **Ozmaren con las manos a la rodilla** (`BRAZO_LARGO`, `estFn` de jefe_ozmaren; `OZ_MANOS_B10=1` lo de antes; `MEDIR_MANOS=1` imprime
  las alturas): las muñecas quedaban a la altura de la cadera (`estira` alzaba la mano porque el brazo iba adelante). Ahora brazo 1,25 y
  antebrazo 1,4 (la mano 0,83, no crece) y el brazo cuelga un poco abierto (`apunta` por cuadro): muñeca a 1,2 a 1,35 veces la altura de la
  rodilla quieto (antes 1,9, la cadera es 2) y a la rodilla al andar; en el golpe, el conjuro y el especial sale de ahí y vuelve.
- **Lo que no era**: `jefe_ozmaren.prev` (un respaldo viejo de 142 MB de cuadros) estaba dentro de la carpeta de cuadros y se empacaba
  en el B; se movió al respaldo. Corriendo, las alas del demonio alado y de Ozmaren siguen al pecho del trote y se mecen de canto.
- **En el juego** (`motor/assets.ts`): `__correrCaminando` vuelve a lo de antes (los 37 que no tenían carrera corren con su andar).
  escena.ts y pies_clavados.ts ya leían carreras de cualquier largo (los nueve de antes iban a 32).
- Pruebas nuevas: `t2931_fluidez_monstruo.cjs <et> <cuerpos> [correr]` (un monstruo corre a 60 cuadros por segundo con el reloj de la
  prueba: tirón del cuerpo contra donde está de verdad y cambios de cuadro por segundo; `BANDERAS=__correrCaminando` el antes) y en el
  scratchpad de la sesión `zcorrer.cjs` (lo que avanza un ciclo para cualquier mezcla de clips) y `chequeo_correr.py`.
- **Medidas** (modo B, servidor fresco): t2910 cuerpos (20 cuerpos, caminar y correr), el pie apoyado como mucho 0,9 px en todos; antes
  el escorpión 1,9 y el cangrejo relicario 2,0, ahora 0,9 los dos; las carreras nuevas 0,4 a 0,9. t2931 (correr a 4,6 casillas por
  segundo, 60 cuadros por segundo; antes con su andar, ahora su carrera): esqueleto tirón p95 0,86 a 0,79 px y 28 a 47 cambios de cuadro
  por segundo, ogro 2,10 a 0,86 y 18 a 40, bandido 0,80 a 1,22 y 30 a 44, Verdugo 2,76 a 1,00 y 15 a 33, necrófago 0,89 y 42 (sin el
  paso corto, con la carrera de 32 entera, el esqueleto daba p95 2,35 y 15 cambios por segundo: la cámara lenta). Horneado: la carrera de
  los 36 en 15,7 min con 3 hilos y la segunda vuelta con el paso corto (40 cuerpos) en 17,5 min; Ozmaren entero 17 min; las dos bestias
  7,5 min. Empacar 17 a 21 min. El paquete del B pasó de 568,8 MB a 689,1 MB (los 112 MB de carreras nuevas, ya sin los 142 MB de cuadros
  de `jefe_ozmaren.prev`, que empacaba sin pasar al juego). Pasaron tsc, t440, t450, t500 y t1001.
- **Ojo con el disco**: la nube se quedó sin espacio a mitad de un empacar (el paquete quedó a medias, sin manifiesto): volver a correr
  `empacar_b.py` lo arregla. Antes de empacar mirar `df -h /` (pide unos 700 MB).
- **Flojo**: el paso corto es un arreglo (las piernas a un 28 % de la zancada del trote, el pecho y los brazos enteros): se lee como trote
  corto y apurado, no como carrera larga; los jefes grandes (Ozmaren, Rey de Escarcha, Rey sin Sombra) quedan en ciclos de 2 a 2,6 s
  porque son lentos y enormes. Corriendo, las alas del demonio alado y de Ozmaren se mecen de canto con el pecho. Las manos de Ozmaren
  llegan a la rodilla con las garras pero el brazo queda más pegado al cuerpo que en el sprite. El video de una manada persiguiendo
  (`manada.cjs` del scratchpad) no salió bien: la cámara no la siguió. Nada se miró con tarjeta ni en un teléfono, ni se jugó a mano.

## El héroe de crear en el B, a su tamaño (6 dic 2026, rama `movimiento`)

Rick en su iPhone acostado (`?modo=b`): la cazadora de la pantalla de crear salía gigante, cortada arriba y borrosa. La causa:
`dibujarSeleccion` (ui/seleccion.ts) usaba en el B el horneado de cerca `muneco26` con la escala del retrato,
`round(H × 0,55 / ay)`, sobre su alto (199 a 236 puntos, el retrato 175 a 185). En un iPhone grande (932 x 430 da H 551) las clases
de ay de 202 o menos (cazadora, nigromante, monje, alquimista) pasaban de 1,49 a 1,5 y salían al doble (unos 400 de 551, con los
pies en 0,7 H): la cabeza fuera de la pantalla. En el PC a 720 salían al doble todas, pegadas a la frase. Ahora `elegirB` elige entre
`muneco26`, `muneco21` y `muneco14` y un número entero de puntos del aparato por punto para que el héroe mida lo que el retrato del
modo de siempre (85 a 110 %, el de puntos más finos), nunca más que de los pies a la frase (si nada entra, el más chico achicado al
tope). Queda casi siempre `muneco21` (a 1 en el teléfono, 2 en el PC a 720, 3 a 1080; arcanista y druida `muneco26` a 2 en 1080).
`__selB` dice qué eligió, `__selBVieja` vuelve a lo de antes. La vigilia y la pestaña Aspecto ya entraban (el grande de la vigilia
manda el alto), pero achicaban `muneco26` a K / 2,6 con vecino más cercano: ahora `accVigiliaB` toma el horneado de cerca que mejor
llena K sin pasarse, a un punto por punto. El modo de siempre no cambia. Fotos (antes y ahora, `promax` es 932 x 430) en
`/tmp/requiem-pruebas/seleccion_b/` (`lamina_{antes,ahora}_<vista>_b.png`, `cmp_vigilia.png`, `cmp_aspecto.png`).
Flojo: en el teléfono el lienzo entero va a 1 punto por 2,34 del aparato (como el retrato del modo de siempre): nítido entre puntos
del lienzo, no a puntos enteros del aparato. Nada se miró en un iPhone de verdad.

## Movimiento vivo (11 dic 2026, rama `movimiento`)

Rick (en el B, iPhone): mejorar "dinámicas (movimientos de los héroes y enemigos)". Primero se midió, después se tocó. Todo es de cómo
se mueven: daño, vida, alcance, experiencia, botín y la partida no cambian. **`__movVivoViejo` apaga todo** (y cada parte tiene la suya).

- **Las medidas nuevas, sin navegador**:
  - `npx tsx juego/herramientas/t3100_mov_sim.mts [zonas|todas] [semillas]` (`SEMILLA=`, `BANDERAS=`, `DETALLE=1`): el juego puebla como
    siempre, el héroe invulnerable se pone a 9 casillas de cada grupo, pega 5 s, corre tras el tirador y vuelve. Por minuto de cuerpo:
    `desliza` (se corre sin el cuadro de andar), `enSitio` (camina 0,5 s sin avanzar), `vaiven`, `solape` (encimado a menos de 0,7 de la
    suma de radios), `tiembla` (el rumbo A → B → A en menos de 0,3 s), cómo llegan (`rodean`) y cuántos arrancan en la misma décima.
    Con `TURBA=1` (o `TURBA=cuerpo,...`) además diez del mismo cuerpo contra el héroe quieto en las dunas, el páramo, catacumbas y
    tumbas: `llegan` y `cerco` (largo del vector medio de los ángulos alrededor del héroe: 1 todos del mismo lado), encimados, vaivén
    y en el sitio.
  - `npx tsx juego/herramientas/t3101_heroe_sim.mts [clases]`: el héroe a 60 pasos por segundo. Arranque (s al 90 % del paso), frenada
    (casillas y s), cuánto se pasa del clic, el botón sostenido siguiendo un cursor que da vueltas (pasos hacia atrás, vueltas del
    rumbo), la palanca del táctil (error en grados entre el pulgar y la marcha, s hasta seguir un giro de 90°) y pegado a un muro.
  - En el juego: `t3102_mov_video.cjs <etiqueta> [cuerpo] [tiradores]` (pelea en el B a 25 cuadros por segundo con el reloj de la
    prueba, cuadros, mp4 y `datos.json` en `/tmp/requiem-pruebas/movimiento2/<etiqueta>`; `BANDERAS=__movVivoViejo` el antes).
- **Lo que ya estaba bien y no se tocó** (medido): el héroe arranca al 90 % en 0,10 a 0,18 s según la clase, frena en 0,25 s y 0,4
  casillas, se pasa 0,03 a 0,05 del clic; con el botón sostenido 0 pasos hacia atrás y 0 vueltas del rumbo; contra un muro 0 y 0.
  Nadie desliza sin andar (0 s/min en el simulador) ni camina en el sitio de forma que se note (0,03 a 0,1 s/min). Los grupos ya
  despiertan escalonados (`alerta` por distancia): del primero al último 0,65 a 1 s. Los brutos ya cargan con aviso (maniobras).
- **Lo nuevo** (`juego/src/juego/mov_vivo.ts`, con ganchos de una línea en `juego/mundo.ts`):
  - **Nadie encimado** (`separarDe`, `topando`; `__encimadosViejo`): el que camina contra uno quieto o que pega se aparta del todo
    (antes la mitad por cuadro y quedaba encimado para siempre detrás del que pegaba), el que ronda también se separa (antes no), y el
    que lleva 0,2 s caminando contra la espalda de otro se para 0,5 a 1 s en vez de pisar en el sitio. Turba (4 semillas x 4 zonas),
    encimados por minuto de cuerpo antes y ahora: zombi 8,2 a 3,0, esqueleto 5,6 a 0, diablillo 6,6 a 0,1, lobo 10,2 a 0,6, bandido 5,7
    a 0, perro infernal 14 a 2,6, cultista 1,3 a 0,6; pelea de verdad (t3100 `todas 4`) 1,20 a 0,22 s/min.
  - **Los de tiro se reacomodan** (`tiroReacomoda`, `tiroCostado`, `tiroTopa`; `__tiroViejo`): con el héroe a menos de 2,6 buscan un
    sitio a unas 3,5 casillas que se alcance, vea al blanco, lejos del muro y de los otros, y van ahí en vez de tirar a quemarropa o
    retroceder derecho contra la pared (tope 1,6 s escapando; después tiran como siempre). Entre tiro y tiro, a veces un paso al costado
    sin perder de vista al blanco, siempre hacia el mismo lado. El que avanza y topa con otro tirador da el paso al costado o se para.
    Cultistas (turba): en el sitio 3,0 a 0 s/min. No los jefes ni los invocadores.
  - **Los rápidos flanquean** (`puntoFlanco`; `__flancoViejo`): los comunes con paso de 3,2 o más (enjambre y normales: diablillos,
    lobos, perros, arañas, murciélagos, necrófagos, bandidos, saqueadores), entre 11 y 3,8 casillas, van en espiral hacia un costado del
    héroe (la mitad por cada lado) si desde el punto se llega derecho al héroe (en las minas uno detrás de una esquina se metía en otro
    túnel: t1011 lo mostró). `llegan` y `cerco` (8 semillas, `SEMILLA=6000`, solo esa bandera): lobo 0,64 y 0,62 a 0,54 y 0,48,
    diablillo 0,73 y 0,64 a 0,67 y 0,53, bandido 0,64 y 0,64 a 0,60 y 0,59, perro 0,57 y 0,53 a 0,45 y 0,41. Con 4 semillas la mejora
    sale más chica y a veces no sale (ruido de las zonas): es un efecto real pero chico.
  - **Los cobardes huyen** (`cobardeHuye`, `esCobarde`; `__cobardeViejo`): los comunes vivos y livianos (no muertos vivientes, brutos,
    invocadores, élites ni jefes) huyen una vez al bajar del 22 % de vida, 1 a 1,7 s, con su gruñido, y vuelven. Acorralados pelean.
  - **La palanca sigue al pulgar** (`marchaHeroe` en mundo.ts y `hud_tactil.ts`; `__palancaVieja`): con la palanca el héroe va por el
    rumbo pintado más cercano (1,5° de holgura) y no con la holgura del clic (medio rumbo y 4°, que lo dejaba hasta 15° fuera); y el
    rumbo se rehace cada 0,08 s de reloj, no cada 5 cuadros (a 30 cuadros por segundo eran 0,16 s). t3101: error medio 7,0° a 6,2°.
- **Probado y descartado**: abrir el corro de los que esperan por el aro (`giroRonda`, cada uno hacia el lado contrario al vecino más
  cercano): con el lado libre iban y venían (vaivén 0 a 0,8 s/min) y con el lado fijo el cerco no mejoraba de forma medible. Se sacó.
- **Pruebas**: tsc, t1011 `todas 2` con `SEMILLA` 5000, 6000 y 7000 (0 atascados, objetiva 0, espera con hueco 2,5, 2 y 1,5 s como
  mucho), t995 (0 atascados, 0 pegados), t440, t450, t500, t223 berserker (22, 0 malos), arcanista (24) y cazadora (23), t2500 (todo
  bien). t1010 (niveles 10 y 35, 3 semillas, antes `--banderas __movVivoViejo`): bajas por minuto 20,9 a 21,0 y 19,2 a 17,9, xp por
  minuto 4997 a 5063 y 40720 a 38343, pociones por 100 bajas 7,5 a 4,9 y 16,7 a 16,1, muertes por hora 0 a 0,7 y 3,9 a 4,7 (ruido de
  3 semillas). En el 35 bajan cazadora, nigromante y monje (ver abajo).
- **Flojo**: lo nuevo se vio en láminas chicas y en números, no jugando con las manos ni en un teléfono. En el video del juego (t3102)
  los encimados bajan de 7,7 % a 0 o 5 % según la corrida (las zonas salen distintas en cada sesión). Los que esperan su turno en el
  corro (`esperaH`) siguen sin separarse entre ellos (moverlos parado sería deslizar): queda algo de encimado quieto. El cerco alrededor
  del héroe casi no cambia (los del frente toman el hueco más cercano a su lado).
- **Entrega 2 (lo que se ve)**:
  - **Los cortes del héroe, medidos** (`t3103_heroe_cortes.cjs <etiqueta> [clase]`, en el B a 60 cuadros por segundo con el reloj de
    la prueba: correr y pegar, tres golpes, salir corriendo, doblar 90° y 180° corriendo y un golpe pesado corriendo; el salto de pose
    de cada cambio dividido por la mediana de los cambios de cuadro de la acción, de `visto.dp`). Berserker: correr a pegar 1,45 (el
    paso que termina de "Dinámica del golpe" ya lo cubre), correr a herido 1,47 (es el sacudón del golpe), pegar a quieto 1,26 y quieto
    a pegar 0,44 (el golpe encadenado pasa por un solo cuadro de reposo, el más parecido al final del golpe: dp 0,22, no se ve el
    corte), quieto a correr 1,72 (máx 3,5 si arranca girando), carrera sin cuadros repetidos (0 de 871 de más de 70 ms) y la fase del
    ciclo no se corta al doblar (sigue el mismo cuadro). Lo que más salta es doblar corriendo (2,85): cada paso de rumbo es otro
    sprite rotado 22,5° a 45° (dp 0,5 contra 0,17 de un cuadro de carrera) y no hay cuadro entre medio que se pueda poner sin hornear
    poses de giro. No se cambió nada del dibujo del héroe en esta entrega.
  - **El despertar se lee** (`sustoDespertar`, `alertaVoz`; `__despertarViejo`): el que da la voz gira hacia el héroe 0,22 a 0,4 s
    (antes 0,12 a 0,35) y siempre suena su gruñido; él y cada uno del grupo se sobresaltan (la inclinación de un golpe pesado, sin el
    empujón: `susto` en el `sacud`, `empujon` de dinamica.ts lo ignora) escalonados mientras giran (a 0,4 de su alerta). Solo de lo que
    se ve: daño y tiempos de golpe iguales. `t3104_despertar.cjs <etiqueta> [cuerpo]` (un grupo dormido, el héroe entra en su vista,
    25 cuadros por segundo; `BANDERAS=__despertarViejo,__filaViejo` el antes): de despertar a andar 0,32 a 0,68 s antes y 0,40 a 0,68
    ahora. Lámina `/tmp/requiem-pruebas/movimiento2/e2/lamina_despertar_cerca.png`: el sobresalto es sutil a la escala del juego.
  - **Sin fila india** (`puntoAbanico`; `__filaViejo`): de lejos (4,5 a 12 casillas) los que no flanquean apuntan a un punto corrido de
    costado del héroe (de -1,7 a 1,7 casillas según quién es) que se cierra al acercarse, si se llega derecho. t3100 (`fila`: largo
    del grupo sobre ancho al venir, y vistazos con el largo de más de 1,5 veces el ancho), `SEMILLA=6000 todas 5`: 1,41 y 38 % a 1,21
    y 27 %; `SEMILLA=7000 todas 4`: 1,62 y 39 % a 1,59 y 35 %. Mejora chica y en la misma dirección.
  - **Probado y descartado**: que el que espera su turno encimado camine a un sitio al lado (`esperaAparte`): en la turba los encimados
    subieron en unos cuerpos y bajaron en otros (ruido), se sacó. Los que quedan encimados en la turba son sobre todo los que rondan.
  - Pruebas de la entrega 2: tsc, t1011 `todas 2` `SEMILLA=5000` (0 atascados, objetiva 0, espera con hueco 2 s como mucho), t995 (48 lugares, 0 atascados,
    0 pegados), t440, t450, t500, t223 templario (24, 0 malos) y t2500 (todo bien). Flojo: el sobresalto se vio solo en láminas y en los
    datos, no a velocidad real en un teléfono; el giro del héroe corriendo sigue siendo lo que más salta y pide hornear.
- **Cuarta vuelta (mismo día)**:
  - **El encargo ya no tapa el oficio** (`opcionesDialogo` y `oficiosDialogo` en ui/juego_ui.ts, `__encargoTapaViejo`): con un
    encargo por ofrecer, el herrero, la curandera y la vidente (los 9 PNJ con oficio de los siete pueblos: 4 herreros, 4 curanderas,
    1 vidente) mostraban solo «Aceptar el encargo» y «Ahora no». Ahora, como en Diablo 2, van también lo de su oficio y lo de los
    objetos (`opcionesD2`: identificar con el sabio y lo demás). Cómo se acepta el encargo no cambia.
  - **Atlas cerrados** (`cerrado`, `imagenViva` en motor/assets.ts, `__atlasCerradoViejo`; `silueta` de luces.ts usa `imgDe`): el
    cuidado de la memoria del teléfono cierra el ImageBitmap de un atlas y limpia los cuadros que conoce, pero había copias de
    cuadros en otros lados con la imagen cerrada: "The image source is detached" en `dibujarTenido` cortaba el cuadro entero (lo vio
    el bot en el Oasis y en los Túneles: sin HUD, la piedra de viaje sin responder). Un ImageBitmap cerrado mide 0 de ancho: `dibujar`,
    `dibujarTenido`, `siluetaCuadro`, `imgDe` y `relieveDe` lo sueltan y lo vuelven a pedir. Después del arreglo, dos corridas del
    bot en el acto 2 sin errores.
  - **La tienda, probada de punta a punta** (`rv_tienda.cjs` del scratchpad, `VISTA=pc|movil`): hablar con Brannoc con su encargo
    pendiente, Comerciar y reparar, comprar (PC clic derecho, teléfono la ficha y Comprar), vender, Reparar todo, equipar lo
    comprado (PC clic derecho, teléfono Equipar) y sacar el arma a la bolsa (PC clic y clic, teléfono Quitar). Todo anda; con PC el
    clic derecho en un arma que pide más fuerza dice "No cumplo los requisitos" (bien). Láminas en `/tmp/requiem-pruebas/revision/e4`.
  - **El acto 2 en el teléfono** (`rv_acto2.cjs`): Dunas, Oasis Muerto y Ruinas peleando tocando; la piedra de viaje del Oasis se
    abre tocándola. El berserker de prueba (nivel 16 con el hacha de salida) muere: es la prueba, no el juego.
- **Entrega 3: el giro corriendo** (`render/giro_heroe.ts`, `rumboDibujado` y `anotarQuieto`, gancho en `framesHeroe` de escena.ts;
  `__giroSaltaViejo` lo de antes). El rumbo DIBUJADO del héroe al caminar y correr va hacia el de la marcha de a uno de los 16, con
  al menos 32 ms en cada uno y por el lado más corto (la media vuelta justa, a la derecha); el impar sin pintar se dibuja con el par
  de al lado. Al echar a andar sale desde hacia donde miraba quieto. La marcha, el control y la fase de la carrera no cambian (antes,
  con el rumbo real a más de 34° del `dir` de 8 el dibujo caía al rumbo de 8: saltos de 45°). t3103 (berserker, 3 vueltas, `kf` el
  rumbo dibujado): saltos de 45° o más de un cuadro al otro 8 a 0, doblar corriendo 2,84 a 1,77 (máx 4,23 a 3,15), dos cuadros por
  rumbo al girar, la carrera sin cuadros repetidos. t3101 igual (arranque, frenada, palanca 6,2°: la lógica no se tocó). t2920
  (cuerpo contra marcha en pantalla): clic corriendo, cuadros de más de 12° 14 a 10, máx 28° igual; ratón, palanca y círculo sin
  cambio. Lámina `/tmp/requiem-pruebas/movimiento2/e3/lamina_giro180_cerca.png` (filas 1 y 3 antes, 2 y 4 ahora: 180° corriendo, un
  cuadro cada 33 ms). Los monstruos ya giraban de a un rumbo (`giro_vista.ts`): en t3102 a 25 por segundo los de 90° o más son 1 de
  2700 y los de 45° son dos pasos dentro de los 40 ms de la foto; no se tocaron. Flojo: en una media vuelta el dibujo va hasta unos
  0,1 s detrás de la marcha (8 rumbos a 32 ms contra 8 a 20 ms); t2920 no mostró más deslizamiento por eso.
  Pruebas: tsc, t1011 `todas 2` `SEMILLA=5000` (0 atascados, objetiva 0), t995 (0 y 0), t440, t450, t500, t223 templario (24, 0
  malos) y t2500 (una corrida dio 1 falla que no quedó a la vista y la siguiente, entera, TODO BIEN; el pueblo no pasa por este dibujo).

## La arcanista del B, rehecha a la hoja de diseño (12 dic 2026, rama `movimiento`)

Rick aprobó la hoja `juego/herramientas/b3d/referencias/arcanista_hoja.jpg` (frente, perfil y espalda). Antes: vestido índigo, diadema
de oro, capa ciruela con ribete de oro y báculo. Ahora (`disenos_b.json`, clave `arcanista`, y piezas nuevas en `pintar_b.html`, todas
por parámetro del diseño: las otras 7 clases y los monstruos salen igual; `__arcanistaB11` en la página lo apaga):
- `torso.jirones` y `torso.abrigo`: el vestido gris roto y encima la túnica de sangre de buey abierta adelante, las dos con el ruedo en
  jirones y agujeros (`faldaJirones`, `dientesRuedo`); el pecho y las mangas pintados de la túnica con la abertura gris y el escote.
- `torso.manto`: el manto corto de lana carbón abierto adelante que cae en punta por la espalda, el cuello alto con la runa azul que
  emite y la capucha caída (`mantoCorto`). Las mangas anchas que cuelgan (`mangaAncha`).
- `manos`: vendas en vueltas en el antebrazo, guantes sin dedos (`sinDedos`) y la escarcha en el puño izquierdo (`escarchaPuno`).
- `cinturon.ancho`: el cinto ancho con dos correas cruzadas, la bolsa a la derecha y el grimorio con su cadena en la cadera izquierda
  (`cintoAncho`, el grimorio va con el muslo: la tela de la túnica también).
- `marca`: la brasa del pecho con sus vetas (emite). `peinado: 'cola_baja'` (solo si el cuerpo trae el de la clase, `peinadoSi`): raya
  al medio, mechones a los lados y la cola que cae sobre la capucha (`peloColaBaja`).
- `arma.cristal`: la vara delgada de madera quemada con el cristal de brasa (emite) y `arma.abre` la lleva parada al costado.
- Rampas nuevas `b_tela_buey`, `b_tela_gris`, `b_lana_carbon` en `materiales.json` y en `datos_b.mts` (sobreviven a regenerar).
- **Empacar una sola clase**: `python3 juego/herramientas/b3d/empacar_uno.py arcanista` cambia solo sus atlas y claves del manifiesto del
  B (y la página del pintor en vivo, los diseños y `versionB`); `empacar_b.py` rehace todo (~20 min).
- Láminas en `/tmp/requiem-pruebas/arcanista_b/` (`lamina_cerca.png` junto a la hoja, `lamina_juego.png`, `antes_despues.png`,
  `en_juego_*.png`); los cuadros de antes en `antes_cuadros/`. Pasaron tsc y t223 arcanista en el modo B (24, 0 malos).
- Flojo: el maniquí tiene la cabeza grande (1,25) y es más corto de piernas que la hoja; el cuello alto y la runa se leen poco a tamaño de
  juego; las mangas anchas son rígidas (al alzar el brazo se abren como campana) y al morir tendida la túnica queda como disco; con la vara
  parada, en el rumbo `o` pasa por delante de la cara. El grimorio va a la cadera izquierda como en la hoja (el pedido decía derecha).
- **Segunda vuelta (12 dic 2026)**, lo flojo de la primera (proporciones de muñeco, pelo de casco, cara sin rasgos, manto liso, muy oscura):
  - **Figura** (`figura` del diseño): `piernas: [1,2, 1,2]`, `torso: 1,13` y `brazos: 1,1` alargan corriendo la rodilla, el tobillo, el pecho,
    el cuello, el codo y la muñeca a lo largo del hueso (`estirarPiernas`), sin escalar: con `piernasK` el muslo engordaba y la bota
    crecía. El piso baja lo que crecen (`alzaEstira`, medido en `escalar`) y la zancada se mide con ellas (zb 45,8/70 a 48,5/74,1).
    `cabeza: 0,93`, `escalaHueso` los pies a 0,86. La figura queda unos 20 % más alta que la arcanista de antes (no que las otras clases).
  - **Reposo** (`hornear_b.cjs`): `Idle_Loop` con los dos brazos caídos (`ARC_TORCH=1` vuelve a la mano en alto de `Idle_Torch_Loop`, que
    en `o` se leía como un puñetazo), las piernas más juntas y los brazos pegados (`porte.quieto: { abre: -3,5, codos: -9 }`).
  - **Cara** (`cara: 'hundida'`): la sombra de la cuenca, la ceja cobriza, el ojo gris claro y la boca (`__caraV1` la de la primera).
  - **Manto** (`torso.manto`): `ancho 0,8` (más angosto), `hondo 0,11` y `hebras 40` (el borde deshilachado), `punta 1,7` y `cuello 0,155`.
    Mangas a 0,78 (`figura.manga`, menos campana). Vendas grises. Ropa más larga (`jirones.largo 0,93`, `abrigo.largo 1,06`).
  - **Color**: rampas nuevas de túnica, vestido gris más claro, lana carbón, pelo cobre (menos naranja) y piel pálida (más clara).
  - **Equipo**: la Marca se tapa bajo placas, malla o cuero (`__marcaSiempre`); un báculo que cae se lleva como la vara del diseño (bajo y
    adelante, `equipoParaB` copia `abre` y `adelante`): parado le cruzaba la cara en `o`.
  - `empacar_uno.py` dejaba vacía la página del pintor en vivo (`mov/b3d/pintar_b.html`: abría para escribir antes de leer). Arreglado.
  - Láminas en `/tmp/requiem-pruebas/arcanista_b/`: `lamina_cerca2.png`, `antes_despues2.png`, `equipo2.png`, `en_juego2_*.png` (720 de
    día y `en_juego2_1080_*` a 1080 de noche, con `_cerca`), `vivas2.png`, `poderes2.png`.
  - Probado: tsc, t223 arcanista en el B (24, 0 malos), t500 (actual y B), t1001, el equipo pintado con la página del pintor en vivo (6
    conjuntos, `equipo2.png`), el arma viva en la vara, báculo, varita y cetro con fuego, escarcha, rayo, veneno y luz (la espada solo
    fuego y escarcha: la prueba se cortó por tiempo; el efecto sale en la punta o la gema, `vivas2.png`) y seis poderes de fuego,
    escarcha y rayo en cámara lenta (t975, salen de la mano, `poderes2.png`). Ojo: el servidor 5196 recarga la página cuando otra sesión
    toca archivos (t870 moría a mitad); para pruebas largas, un Vite aparte con `server.watch.ignored` y `hmr: false`.
  - Flojo: el cuello alto y la capucha caída casi no se ven de frente (las cortinas del pelo los tapan); la cola es una sola mecha gruesa
    de espalda; la túnica es más roja y clara que la de la hoja (lo pidió el coordinador para que no se pierda de noche); con la cofia
    del casco la cara se lee lisa; nadie la jugó con manos.
- **Tercera vuelta (12 dic 2026)**, el coordinador sobre las láminas de la segunda:
  - **Alto**: medido del ancla a lo más alto en quieto y los 8 rumbos (`altura3.png`), la segunda ya quedaba a 1,004 de templario y
    berserker (el «20 % más alta» era contra la arcanista vieja). `figura.escala: 1,035` (`escalaB10`) la deja a 1,039. zb 50,2/76,7.
  - **Cara**: las cortinas del pelo van más afuera y atrás, detrás de las orejas, y el mechón suelto queda al lado de la mejilla
    (`__peloV2` el de antes): la cara entera de frente y en tres cuartos. La runa del cuello pasa al costado de atrás (de frente se leía
    como una lágrima azul) y el cuello alto baja atrás (`manto.cuelloAtras -0,04`: de espalda tapaba la nuca como una máscara).
  - **Túnica** sangre de buey (rampa `b_tela_buey` más oscura y menos saturada, punta `#70383b`); de noche a 1080 todavía se separa.
  - **Vara** tomada por el medio (`arma.bajoVara -0,8`, `largoVara 1,42`, `abre 0,3`, `adelante 0,35`): casi vertical al costado, el pie
    cerca del piso y el cristal a la altura del hombro, sin cruzar la cara en ningún rumbo; en `se` queda detrás del cuerpo.
  - **Cola** en tres mechones que se abren abajo.
  - Láminas `lamina_cerca3.png`, `antes_despues3.png` (vuelta 2 y 3), `altura3.png` y `en_juego3_1080_*` (de noche). Pasaron tsc, t223
    arcanista en el B (24, 0 malos) y t500 en el B.
  - Flojo: la vara corta se lee como un bastón chico más que como la vara larga de la hoja; el cuello alto de frente se ve poco.
  - **El báculo que cae, tomado por el medio** (`arma.bajarBaculo 0,5` del diseño; `equipoParaB` lo pasa como `bajar` solo a un báculo
    que no es la vara del diseño; `armar` baja la geometría a lo largo del asta y el puño sigue de origen): parado le dejaba la gema muy
    sobre la cabeza. Probado con t870 en el B (vara de diseño y báculo con fuego, escarcha y rayo: el efecto en el cristal o la gema,
    `vivas3.png`) y equipo de báculo+casco y espada+placas (`equipo3.png`). Error que salió y se arregló: con un encanto la vara del diseño
    también recibía `bajar` y su tramo vivo quedaba en la mano.
- **Cuarta vuelta (12 dic 2026)**, el báculo alto y el cuello (pedido del coordinador; ojo: en la hoja la vara es corta y va hacia abajo
  con el cristal al pie, el pedido fue un báculo más alto que ella). **El báculo alto quedó descartado** (ver la quinta vuelta); del
  cuello y de la salida de `poses_poder.json` sí se quedó todo:
  - **Báculo** (`arma.alta`, `largoVara 2,15`, `bajoVara -0,92`, `abre 0`, `adelante 0,32`): casi vertical al costado, el pie a 2,5
    unidades del piso como mucho (medido en todos los cuadros con `MEDIR_VARA=1 hornear_b.cjs`), el cristal por encima de la cabeza, el
    asta 1,45 veces más gruesa, el regatón de hierro, el nudo, garras más largas y el cristal grande con su astilla y su núcleo de fuego.
    El tramo vivo va en [0,88, 1] del largo (el fuego, la escarcha y el rayo del arma viva en el cristal). `__varaV3` en la página la vara
    de antes (con los números viejos del diseño).
  - **Al lanzar y en el gesto el báculo se queda parado** en el mundo, inclinado hacia afuera del hombro (`H.arma.parada` y `agarrarAsta`
    en pintar_b.html, con el `agarre` que da `agarreDe` en hornear_b.cjs y que ahora va también en la receta): con el puño del conjuro
    barría como una pértiga de dos metros. `VARA_LANZA=0` al hornear y `__varaBarre` en la página lo de antes; en el juego
    `pintor_b.ts` pasa el `agarre` de la receta al pintor en vivo (`__agarreRecetaViejo` lo de antes). Lo mismo para un báculo que cae.
  - **Cuello** (`manto.cuelloVuelo 0,13`, `cuelloLado 0,13`, `cuelloAbre 0,55`, `cuello 0,1`, `cuelloAtras -0,09`): más alto a los lados
    y abierto hacia afuera, sale de detrás de las cortinas del pelo, con las solapas y el canto de adelante de cuero. `__cuelloV3` el de
    antes. Más alto atrás y con el canto claro alrededor se leía como un halo o unos auriculares.
  - **`poses_poder.json` ya no trae a la arcanista**: tenía sus recetas de atacar y lanzar viejas (cabeza 1,25, `Idle_Torch_Loop`) y
    `poses_b.ts` repintaba en vivo el lanzar del héroe de salida con ellas encima de lo horneado. Lo horneado ya tiene las poses del
    PODER_B. La copia de antes en `/tmp/requiem-pruebas/baculo_b/atlas_antes/`.
  - Láminas en `/tmp/requiem-pruebas/baculo_b/` (`lamina_antes_ahora.png` junto a la hoja, `lamina_cuello.png`, `juego/lamina_juego_*.png`,
    `vivas_v4.png`). Pasaron tsc, t500, t440, t223 arcanista (24, 0 malos) en el B y t870 (diseño, báculo y varita).
- **Quinta vuelta (12 dic 2026)**, la vara de la hoja (el báculo alto no va):
  - **La vara corta** (`arma.corta` en el diseño; `largoVara 0,58`, `bajoVara -0,07`; geometría en `armaGeo` de pintar_b.html): un cuarto
    de su alto, tomada cerca de la punta de arriba (asoma un nudo sobre el puño), el asta oscura y retorcida de 2 puntos en el juego que
    baja hacia adelante y afuera, y en la punta de abajo, a la rodilla, el cristal de brasa (emite, con su astilla, sus garras y el núcleo
    de fuego). El tramo vivo va en el cristal (`[asta/largo, 1]`): el fuego o la escarcha del arma viva salen ahí.
  - **Cómo se lleva** (`H.arma.apunta` y `agarrarAsta` en pintar_b.html, el `agarre` por cuadro en `agarreDe` de hornear_b.cjs, que va en
    la receta y el pintor en vivo lo usa): de pie, al andar, al correr, herida y en el gesto (conjura con la otra mano) la vara va en el
    mundo hacia abajo, adelante y afuera (`__varaReposo = [abajo, adelante, afuera]`, por omisión `[1, 1,05, 0,85]`, a 0,85 del agarre:
    el brazo la mece un poco); al lanzar apunta al blanco (adelante y apenas abajo, `__varaApuntaBaja`) mientras la mano libre empuja el
    conjuro; en el golpe el brazo hace el hachazo y la vara se inclina 0,85 hacia el blanco (alzada de punta se leía como antorcha). Al
    morir sigue a la mano. Medido con `MEDIR_VARA=1` en todas las acciones y rumbos: la punta nunca baja del piso (lo más bajo, al morir
    tendida, 6,7 unidades sobre el piso). `VARA_LANZA=0` al hornear y `__varaBarre` en la página: la vara sigue al puño como venga.
  - **Lo que cae** (`equipoParaB`): un báculo largo se lleva tomado por el medio, casi parado al costado y un poco adelante
    (`arma.baculoCae`, los números de la tercera vuelta; con la vara hacia abajo atravesaría el piso), y al lanzar se queda parado.
  - Horneado solo la arcanista (`hornear_b.cjs arcanista`, `CORRER48=1` aparte) y `empacar_uno.py arcanista`: el manifiesto cambia solo
    sus claves (y `versionB`). Láminas en `/tmp/requiem-pruebas/vara_b/` (`lamina_hoja.png` con la hoja arriba, `lamina_acciones.png`,
    `juego/`). Los cuadros del báculo alto en `/tmp/requiem-pruebas/vara_b/cuadros_antes_baculo/`.

## El héroe que se lee y la luz que no quema (12 dic 2026, rama `movimiento`)

Rick jugando el B en PC: con 6 a 9 enemigos encima el héroe se perdía en la pila ("el enemigo que tapa" lo volvía una mancha) y las
fogatas y braseros reventaban a blanco con todo alrededor pardo parejo. Todo es de lo que se ve; nada se guarda. No toca
`src/engine/gotico` (nadie se repinta).

- **El héroe que se lee** (`render/heroe_legible.ts`, ganchos de una línea en `dibujarEnt0` de escena.ts y en `recolectar` de
  luces.ts; **`__heroeLegibleViejo`** vuelve a todo lo de antes). `necesidad` (0 a 1, suavizada: entra en 0,2 s y se va en 0,8) sale de
  cuántos enemigos tiene a 2,6 casillas (desde 2) o de si uno lo tapó en el cuadro anterior; en el pueblo y muerto, 0.
  - El enemigo que tapa se aclara a 0,78 como mucho (antes la caja entera a 0,4) y, después de pintarlo, el cuerpo del héroe se
    vuelve a pegar encima a 0,3 a 0,65 recortado a la caja de ese enemigo (`fantasmaHeroe`): el héroe asoma por su silueta.
  - Un canto de luz fría de un punto en el borde de arriba de la silueta (`cantoHeroe`, a 0,5 x necesidad, y sobre el fantasma). Con
    los costados se leía como contorno de interfaz: solo arriba. Se arma una vez por cuadro del sprite y se guarda (96 como mucho).
  - Una luz chica en el pecho (`id: 'cuerpo'`, blanca, radio 58, k 0,15 + 0,55 x necesidad): en Clásica abre un hueco de
    `kHeroe x k`, en la luz avanzada y en Cine alumbra como la antorcha.
  - El aro de los pies, una elipse fría de un punto a 0,38 x necesidad, debajo del cuerpo.
- **La luz que no quema** (dibujarLuz en escena.ts, `sombras` en luces.ts, los shaders de luz_gpu.ts; **`__luzQuemaViejo`** vuelve a
  lo de antes). Clásica: el tinte de los fuegos se mezcla en `screen` (frena al acercarse al blanco) en vez de `lighter`; el hueco de
  los fuegos cae más rápido (`SPR_HUECO_FUEGO`: entero hasta el 12 %, 0,4 a la mitad, 0,12 al 80 %) con el centro más abierto
  (0,94 en vez de 0,85) y el tinte va concentrado (`sprTinteFuego`: alfa (1 − t)³ desde el 10 %, a 1,4 de fuerza; el de siempre iba
  del color al negro transparente). Luz avanzada: lo que suman las luces entra con hombro de película (`base + h·(1 − e^(−extra/h))`,
  h = 0,9 − base: lo que ya era claro no se toca y nada que encienda una luz pasa de 0,9) y cae más rápido (exponente 2,5 en vez de
  2); el resplandor en `screen`. Las sombras que echa un fuego pesan 1,45 x su fuerza (antes 1,1) con tope 0,9 (antes 0,82).
- **Prueba**: `CHROMIUM=... URL="http://127.0.0.1:5199/?modo=b" node juego/herramientas/t3400_legible.cjs <etiqueta> [pc|pc1080]
  [pelea,fuego,costo]` (antes y ahora en la misma sesión y el mismo sitio, con el mundo quieto por `__camaraLenta`; `VIEJAS=` otras
  banderas, `VUELTAS=` del costo) y `python3 juego/herramientas/t3400_legible.py <etiqueta> [vista]`. PELEA: 8 zombis encima del
  berserker en el medio de un claro de a1_paramo de día (oscuridad 0,25) y de noche (0,85) y en a1_cripta; "visto" son los puntos que
  cambian entre la foto con el héroe y sin su cuerpo (`__sinCuerpoHeroe`) y "legible" eso sobre lo mismo sin zombis. FUEGO: el héroe a
  3 casillas de la fogata de bandidos del páramo (noche), la fogata del Refugio y un brasero de huesos de la cripta, en Clásica y con
  la luz avanzada forzada (`__lab.on`); "quemado" son los puntos con los tres canales en 245 o más. Láminas (antes arriba) en
  `/tmp/requiem-pruebas/legible/final2_pelea_{pc,pc1080}.png` y `final_fuego_{clasica,avanzada}_{pc,pc1080}.png`.
- **Medidas** (12 dic, nube). Legible, antes y ahora (720 | 1080): páramo de día 0,87 a 0,93 | 0,95 a 1,05, de noche 1,03 a 1,24 |
  0,87 a 1,17, cripta 0,80 a 0,93 | 0,68 a 0,80 (más de 1 es el canto y la luz del pecho, que no están sin zombis); el contraste
  medio de lo que se ve del héroe sube 4 a 6 puntos en todas. Quemado cerca del fuego (720 | 1080), Clásica: páramo 0 a 0 | 0,01 a
  0, Refugio 0,04 a 0 | 0,08 a 0, cripta 0,22 a 0,09 | 0 a 0 %; luz avanzada: páramo 0,01 a 0 | 1,17 a 0, Refugio 0,18 a 0 | 0,32 a
  0, cripta 2,11 a 0 | 0 a 0 % (en otra corrida 5,3 a 0); el p99 del brillo junto al fuego en la avanzada 236 a 249 baja a 201 a
  228. Claroscuro: la relación entre el brillo junto al fuego y lo lejano (Clásica, 720) páramo 1,56 a 1,88, Refugio 1,58 a 1,79,
  cripta 2,47 a 2,94. Costo (1080, 8 vueltas alternadas, 8 zombis encima de noche): lo del héroe 0,07 a 0,09 ms de JS por cuadro
  (mediana) con picos de hasta 2 ms en una ventana suelta (es pegar un lienzo, que vacía lo pendiente del cuadro: en la nube ese
  costo cae donde toque); la fase del mundo 32,2 a 32,9 de mediana y en otra tanda 31,0 a 27,8: dentro del ruido. La luz no suma
  llamadas (una luz más, `screen` en vez de `lighter`).
- Pasaron tsc, t440, t450, t500, t223 arcanista (24, 0 malos) y t2300 pc (todo bien).
- **Flojo**: nada se miró con una tarjeta de verdad ni a velocidad real con las manos; en la nube la luz avanzada corre por
  SwiftShader y se forzó. El canto y el fantasma se notan sobre todo de cerca: a 720 son de un punto. El hito y las casas de los
  claros abren su ventana de lo alto encima y el fantasma se suma a esa ventana (no se probó a fondo). Con el héroe pegado a la
  fogata el núcleo de la llama sigue siendo blanco (es el sprite del fuego, no la luz). Las sombras de los cuerpos desde el fuego
  pesan más pero en las láminas se notan poco. El canto es de un color (frío) para todas las clases.

## La vigilia del B (14 dic 2026, rama `b3d-vigilia`)

Rick en el iPhone (`?modo=b`): en la vigilia la arcanista "tiene solo dos frames, se ve MUY chimbo". El grande del B eran seis cuadros del
reposo de cerca (`muneco26`/`muneco14`) y la carta cuatro. Ahora (`juego/src/ui/vigilia_b.ts`, `heroeB` en `ui/vigilia.ts`):
- **Horneado aparte**, hacia la fogata (`so`): `VIGILIA_B=1 CUADROS_B=/tmp/requiem-pruebas/b/vigilia NODE_PATH=$(npm root -g) HILOS=3 node
  juego/herramientas/b3d/hornear_b.cjs heroes` (1 min las 8 clases) y `python3 juego/herramientas/b3d/empacar_vigilia.py` (sus atlas
  `bv_<clase>_<k>`, unos 3,4 MB las 8; en el manifiesto cambian solo las claves nuevas y `versionB`). Acciones: `munecoV26` y `munecoV20`
  (el reposo vivo, 48 cuadros, 4 s a 12 por segundo: el clip de reposo de la clase más lento, el peso que pasa de un pie al otro, la cabeza
  que se ladea al revés, una mirada a un lado con el porte nuevo `mira` de pintar_b.html, y una inspiración), `munecoVg26` y `munecoVg20`
  (el gesto de la clase del B en 32 cuadros, con el porte del reposo mezclado en las puntas: sale y vuelve al primer cuadro del reposo) y
  `munecoVc14` (la carta, 24 cuadros). Las recetas traen `manoL` (la mano libre por cuadro, `medirManoL`). `GESTO_VIG` en hornear_b.cjs
  le suma a la arcanista su gesto propio: alza la mano libre a la cara, la mira y la suelta adelante. Los nombres empiezan con `muneco`
  para que el pintor del héroe del mundo (`pintarConB`) no los pinte en los 8 rumbos.
- **En el juego**: con el diseño de la clase va lo horneado (2,6 o 2 según K); con equipo o aspecto, la misma receta pintada en vivo al
  zoom exacto de la pantalla, de a un cuadro y en una sola cola (el reposo salteado primero: el bucle se ve entero y se afina; después el
  gesto; las cartas al final, la mitad de sus cuadros). Mientras no hay nada, la silueta. El gesto sale al elegirlo y cada dos vueltas del
  reposo (unos 10,7 s). La arcanista lleva la luz arcana en la mano (`luzArcana`: núcleo, motas en óvalo, runas y la ráfaga al soltarla) y
  el orbe del báculo que se enciende; las demás las chispas de la hoja de siempre. La fogata le tira la sombra (su silueta echada). En el
  B ya no se pinta la presentación del motor (`pedirVigilia`) para la vigilia: se peleaba los núcleos con el 3D.
- `__vigiliaBVieja` vuelve a lo de antes; `__vigiliaBHorneada` fuerza lo horneado; `__vigiliaBSinLuz` quita la luz arcana;
  `__vigiliaBVivos()` lista lo pintado en vivo. En la nube, la arcanista con equipo queda entera (80 cuadros) en unos 27 s, el reposo en 18.

## La corrida con equipo recién puesto en el B (14 dic 2026, rama `b3d-corrida`)

Rick en el iPhone (`?modo=b`): con equipo nuevo la corrida "brinca a tirones, como si le faltaran poses". Mientras el pintor del 3D
pintaba el equipo (unos 180 s en la nube), corriendo se veían 12 cuadros por zancada: los medios valían recién con la carrera entera en
los 8 rumbos y la de 48 llegaba al terminar todo (unos 210 s). Ahora (`render/carrera_fina.ts`, `corridaB` y `corridaTrasVeraz`;
`adelantarCorrida`, `finosB`, `deFirmaB`, `claveDeListaB` en motor/pintor.ts, todo `/*sin huella*/`: nadie se repinta; **`__corridaVieja`
vuelve a todo lo de antes**):
- Corriendo, el pintor del héroe pinta primero el rumbo hacia donde corre y sus dos vecinos de 22,5° enteros (carrera, medio, cuarto y tres
  cuartos), antes que lo demás (`__corridaQuiere`, lo anota `framesHeroe`).
- Los medios y los rumbos finos impares del equipo que se pinta valen apenas están, si van con la carrera del mismo rumbo y equipo
  (heroe_veraz.ts los acepta como propios).
- Lo que falta se **arma** en un obrero (`motor/corrida.worker.ts`, motor/intermedio.ts, unos 28 ms por cuadro): con la carrera sola, el
  medio (24) y después el cuarto y los tres cuartos (48), entre cada dos cuadros de verdad; con el medio de verdad, los cuartos entre el
  cuadro y su medio. Los rumbos de al lado (45°) se arman de antemano. Lo pintado de verdad lo reemplaza apenas llega.
- En el teléfono la página del 3D no se suelta mientras falte pintar la carrera de 48 (`pintor_b.ts`).
- Prueba: `t3020_corrida_equipo.cjs <etiqueta> [segundos]` (iPhone 13 acostado, la palanca por CDP, cambia de rumbo cada 3 s; por tramos
  de 5 s: cuadros por zancada, `__corridaN`, y cuadros distintos por segundo; `VIDEO=1`, `LAMINA=1` con `__corridaLab(k)`: arriba lo de
  verdad, en el medio armado con el medio de verdad, abajo armado solo con la carrera). Sirve `/mov` desde public_prueba solo.
- Medido (arcanista, arma y pecho mágicos, nube): antes 12 por zancada casi siempre hasta los 135 s, 24 de 140 a 195 y 48 desde los 210;
  ahora 48 más del 70 % del tiempo desde los 15 s, 92 a 100 % desde los 25 s y 48 de verdad en todo desde los 55 s. El pintor entero tarda
  208 s en vez de 179 (lleva adentro la carrera de 48, que antes iba después). En los primeros 10 s sigue habiendo 12 o la silueta parcial
  mientras el pintor llega al primer rumbo. Lo armado solo con la carrera pierde puntos sueltos del arma y la mano en el paso largo.

## Gestos de la vigilia del B (18 dic 2026, rama `b3d-vigilia-gestos`)

Rick: los gestos de la vigilia de siete clases se veían mal (el hacha del berserker se volteaba sola, la daga del nigromante le cruzaba el
cuerpo, el frasco de la alquimista no se veía, el templario se arrodillaba con la capa como una tabla). La arcanista (la luz arcana, aprobada)
no se tocó: sus atlas salen idénticos.

- **Dónde**: `GESTO_VIG2` en `hornear_b.cjs` (cada clase, f(u) por cuadro: porte, brazos por IK, `arma`, `manoArma`, `flecha`, `frasco`,
  `tensa`), armado en `gestoNuevo` encima del reposo mismo (acc 'quieto', el clip del reposo corre debajo); el primer y el último cuadro son el
  cuadro 0 del reposo. En `pintar_b.html`, `gestoArma` (el arma guiada por su eje y su cara, la mano al mango, el frasco más grande) y la
  flecha en la cuerda de `tensarArco`: solo si la receta lo trae (los atlas del mundo salen igual). La copia de `public_prueba/mov/b3d` va con
  `./lib3/`.
- **Los gestos**: berserker se encoge, alza el hacha al cielo por afuera y ruge; templario alza la espada con la cruz en alto, la clava de
  punta delante y reza inclinado sobre el pomo; nigromante se encorva con la garra al piso y la sube temblando sobre la cabeza (la daga baja y
  afuera); cazadora saca una flecha del carcaj, tensa apuntando lejos, afloja y la guarda; monje junta las palmas, se asienta, suelta una palma
  arriba y otra adelante y vuelve al saludo; druida alza el bastón y lo hunde, toca la tierra y sube la mano al cielo; alquimista saca un
  frasco del cinto, lo alza a los ojos, lo agita y lo guarda.
- **Ojo, el pintor tiene memoria entre trabajos**: el reposo y la carta de siempre salen pintados detrás del gesto viejo; por eso el gesto
  viejo (`munecoVgx`) sigue en su lugar de la cola, el nuevo va al final y antes del de 2 se pinta un gesto viejo de calentamiento que no se
  guarda (`_calienta`). Sin eso el reposo de 2 cambiaba unos 900 puntos.
- `BANDERAS=__gestosVigiliaViejos` hornea lo de antes; en la página `__gestosVigiliaViejos` usa `munecoVgx` (vigilia_b.ts, `accGesto`).
- Láminas: `/tmp/requiem-pruebas/b3d/vigilia_gestos/tira_<clase>.png` (antes arriba) y `juego_<clase>.png` (la vigilia en el juego, pc 720).
