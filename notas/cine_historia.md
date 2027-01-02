# Películas, intro, historia y canon, voces y pueblos vivos

## Cinemáticas de acto en el motor (23 nov 2026, rama `cine`)

Rick: "las cinemáticas de los actos están muy flojas". Eran diapositivas 3D fijas (ui/cine.ts) con otro estilo, sin el héroe, y la
historia se contaba dos veces (al matar al jefe y en el entreacto). Eligió rehacerlas en pixel art dentro del motor, como una
película de 60 a 90 s por acto con el mismo arte del juego, una sola por acto. Aprobó la del acto 1 el 23 nov.

- **El director** (`ui/director.ts`): un guion por acto (`Guion`, lista de `Toma`) como datos. Cada toma: la zona real (generada con
  la semilla con que el héroe la jugó, `semillaDe`, y `explorado` lleno), su `ancla` (una función que la busca en la zona: el ruedo del
  jefe, la fachada, el hito), la cámara por claves (`CamClave`: x, y relativos al ancla, `alt`, `fx`, `fy`, curva; `zoom` respecto de la
  pantalla, 1 deja unos 640 puntos del dibujo de alto, siempre a puntos enteros del aparato, y cambia en seco en su clave: el corte de
  acercamiento), los actores (`Actor`: 'heroe' con su equipo, 'thor', 'mon' con id de MONSTRUOS; claves con posición, `acc` con su
  `ritmo` y `bucle`, `dir` o `mira`, `alfa`; la muerte horneada de 22 o 29 cuadros a cámara lenta; `sinTinte`, `sombra`), la brasa,
  `luces` (con sombra o no), `focos` (luz de cine: todo se hunde con `hundir` menos el sujeto), `primer` (primer término en silueta,
  más grande y con parallax, con un canto de luz), `temblores`, `textos` (letra gótica de pixel en la franja; `voz` va en su color y
  entre « » o “ ” en inglés), `sonidos` (`cine: true` la música escrita), `sinClima`, `entra`/`sale` y los ganchos `preparar` (una vez:
  sacar lo que tapa en la copia de la zona), `paso`, `mundo` (dentro del pase del mundo) y `pantalla` (encima, o en vez del mundo), y
  `omitir` (si lo que necesita no está, la toma se salta sin aviso). Se evalúa por tiempo (`__cineT` salta a cualquier segundo); lo
  suelto (chispas, partículas) se integra. Pinta con `dibujarMundo` sobre un Juego propio de la película (la partida no se toca) y la
  cámara la manda `camCine` (escena.ts). La cámara siempre respira un poco (`__camaraQuieta` la para).
- **Nada de la interfaz en cuadro**: con `camCine.on` escena.ts no pinta los umbrales de las salidas, el aro de Thor y los invocados,
  las auras ni el torbellino; las barras de vida, las criaturas de ambiente (`__sinAmbientePfx`) y el plano de llegada van apagados, y
  luces.ts toma `lucesCine` y `sinAntorcha` del Juego de la película.
- **Espera**: no arranca hasta que las zonas están generadas, lo que pinta bajado y el héroe pintado con su equipo
  (`progresoPintura`; a los 60 s sigue igual). Se prepara al caer el jefe, durante la cámara lenta.
- **La brasa** (`render/brasa_cine.ts`): núcleo de pixel que late lub-dub, fuego de Doom chico, estela de celdas, chispas
  (`estallido`) y su luz con sombra en el mundo. En planos abiertos crece hasta pesar en la pantalla, con halo grande y estela de cometa.
- **El primer plano** (`ui/cine_rostro.ts`): el grande de la vigilia (`pedidoGrande` en ui/vigilia.ts, la misma K y equipo: sale de
  IndexedDB `marca_vigilia` si el jugador eligió el héroe ahí). Si no está, se pide en segundo plano al entrar a la zona del jefe y al
  caer el jefe; si no llegó, la toma se salta. La luz de la Marca se suma sobre el color real del cuadro en penumbra, con el relieve
  (o, sin GPU, uno sacado del brillo), desde el pecho y el brazo del arma, con el filo y el metal que devuelven el rojo. Solo cuadros
  enteros del reposo, nunca el boceto.
- **Música y efectos** (`Sonido.cine(id)` y `CINE` en audio/sonido.ts, su propio bus con el volumen de la música, `cineCortar` al
  saltar o terminar): órgano y coro que entran lentos, campana honda, zumbido de campana, timbal, sub, latido, la brasa que nace y la
  que vuela, el cartel. Nadie lo escuchó con oídos todavía: solo se verificó que cada sonido se pida a su hora.
- **El acto 1** (`ui/cine_acto1.ts`, 75 s): pozo (Ilvara muere, corte a ×3 en el golpe), la brasa sale del cuerpo, la catedral (lo que
  la tapa sale de la copia, los vitrales arden de abajo arriba, tres campanadas, cuervos), el campanario caído con Vesperio (sin
  texto), Vesperio de cerca («Gracias. Una puerta menos.», violeta), el camino del sur (cometa), la Marca en el pozo (corte a ×4), el
  primer plano y el cartel «Acto II, Las arenas de Sahrim» en gótica con brasa.
- **Cómo entra al juego** (main.ts, `PELICULAS`): al caer el jefe que cierra el acto, la cámara lenta y la película (`peli_<acto>`);
  el Códice la vuelve a pasar. Al entregar la misión del acto ya no hay entreacto: se viaja directo al pueblo del acto siguiente.
  Sin partida (desde el menú) va un héroe de muestra. Las líneas viven en `PELICULA` de mundo/actos.ts y el Libro de Odrán las lee
  para `{ t: 'entreacto', a }`. `conPelicula(acto)`; **`__cineViejo` vuelve a la cinemática y al entreacto de antes**.
- **Prueba**: `CHROMIUM=... node juego/herramientas/t1400_pelicula.cjs <etiqueta> [acto] [pc|pc1080|movil]` graba cuadro a cuadro a
  25 por segundo con el reloj controlado y arma el mp4 en `/tmp/requiem-pruebas/cine2/<etiqueta>/`. Viste al héroe con piezas raras
  y espera al pintor y al grande de la vigilia antes de grabar. `LAMINA=1` (tres cuadros por toma, `SOLO=tomas`, y
  `python3 juego/herramientas/t1400_lamina.py <etiqueta>`), `COSTO=1` (en tiempo real, ms por toma), `ID=` (la semilla del héroe:
  revisar con tres), `DESNUDO=1`, `SIN_ROSTRO=1`, `BANDERAS=`. Ganchos: `__peli(acto)`, `__peliLista()`, `__peliEstado()`, `__peliJ()`,
  `__cineToma`, `__peliCosto()`, `__rostroListo()`.
- Costo en la nube (sin tarjeta): 23 ms de media por cuadro, la catedral 65 y el páramo 37 (muchos objetos a ×1); el montaje de la
  primera toma, unos 0,5 s.
- Flojo: el primer plano no elige un cuadro que mire a cámara (el reposo de la vigilia va en tres cuartos) y el grano de los
  materiales se nota a ×3; con yelmo cerrado no hay cara. Vesperio en el campanario sale rosado cuando lo alumbra la brasa. Los
  vitrales encienden también algún rincón oscuro de la piedra. El sonido no lo oyó nadie.

- **Actos 3, 4 y 5** (`ui/cine_acto3.ts`, `cine_acto4.ts`, `cine_acto5.ts`; el 3 aprobado, el 4 con la segunda vuelta, el 5 en borrador).
  - Las líneas viven en `PELICULA[n]`. Las de una variante llevan `si: [clave, valor]` y el Libro de Odrán solo escribe las de la
    decisión tomada (`vigdis`, `brasa`; Vigdis sin elección cuenta como salvada).
  - Las variantes son tomas con `omitir`. El director decide si se omite cada toma que se alcanza, también las que un salto pasa
    de largo (`evaluadas`).
  - Gancho `suelo` en la Toma: lo plano del piso (huellas, nieve pintada), en escena.ts con las manchas (`j.sueloCine`).
  - **La revelación del acto 5 va dentro de la película**: la toma `eleccion` lleva `pausa`. main.ts la para al final
    (`pausaEn`) hasta que se elige con los botones góticos (`eleccionPeli`), y guarda `finalElegido` igual que la de antes. Saltar
    lleva a la elección. Si `finalDe` ya está, la toma se omite. `__cineViejo` vuelve a la pantalla de texto.
  - Un monstruo se alza con `alto` (Vesperio en la escalera de la pirámide). Las luces y el foco van al punto del piso que cae bajo
    su cuerpo alzado, porque si no la luz no le llega.
  - t1400 descuenta las tomas omitidas y acepta `DECIDE=vigdis=sacrificar` y `FINAL=destruir|absorber`.
- **Actos 6 y 7 y los finales** (`ui/cine_acto6.ts`, `ui/cine_acto7.ts`, 27 nov 2026).
  - Acto 6, «La Campana calló»: la Abadesa y la campana rajada, el mar que vuelve al barco de Oyá (`cine_barco|varado`), la Marca
    que calla y vuelve en oro (otra voz), el cielo roto sobre la costa (`cieloRoto`: radiales rectos quebrados en cada anillo, de
    largos distintos, anillos sueltos que los cortan y astillas en ángulo, gruesos cerca y finos lejos, con el filo de oro, a puntos
    de 2 del dibujo; el hueco es dentado, se pinta encima de las grietas y lo domina una escalera de oro de 26 losas en caracol a
    contraluz; los pedazos giran de canto y destellan), la boca del pecho de Aun-Saar que dice el nombre y la Escalera al Trono.
  - 7a, «La Corona tibia» (`CINE_ACTO7`): Aun-Saar cae (grietas de oro rectas en el piso que se apagan de afuera adentro,
    `grietasOro`), la Corona rueda de canto a ×4 hasta los pies del héroe, humea y destella, la gloria de la Escalera se apaga en
    cuatro etapas y el primer plano con la Marca. Vuelve al juego.
  - 7b, los cuatro finales (`guionFinal(fin, d, vigdis, ecos)`; el flujo de main.ts es el de siempre: ciclo la primera vez,
    `trasFinal` en la repetición). Una toma por línea de `EPILOGOS`; cada una dura lo que tarda en leerse (`leer`, unas 16 letras
    por segundo, y `estirar` estira claves, sonidos y textos), y `T` parte el texto por frases en trozos de dos renglones como
    mucho. Después la de Vigdis (salvar o sacrificar), los ecos y la última, y el título con «Fin» en la letra gótica de pixel
    (`tituloGotico` en cine_kit: brasa, o escarcha en la Corona Fría). **La Vigilia**: Auren recibe la Corona al pie de la Escalera
    apagada y baja con el bulto de tela oscura contra el pecho; doce monjes vivos con velas en corro alrededor de la fosa nueva en
    Santa Oria; la abadía que vela; la ronda del fuego (héroe, Odrán y Thor, la luz desde las brasas). **El Cielo Abierto**: Mira
    alza la Corona hacia tres estrellas y sube; arriba estalla y llueve oro; Santa Oria gris; Mira cuenta estrellas junto al fuego
    con el cielo que se llena. **El Rey de Ceniza**: se la pone (brasas, la sombra roja del 5 en el piso), el asiento del dios
    (`anclaAsiento`), el Refugio vacío con el fuego rojo y campanas solas, y la tercera brasa: la misma de la película del acto 1, que
    cruza un cielo de noche, se para, late, gira y viene a la cámara hasta un fundido rojo. **La Corona Fría**: se la pone y no pasa
    nada, la gente del Refugio en corro, el invierno con Ysolde y la carta del rey escarchada, y él solo a ×4 con escarcha.
  - La Corona puesta o en las manos es la pieza horneada dibujada aparte (`coronaEnMano`, sin su sombra de piso). Puesta, se apoya
    en la coronilla del cuadro que se ve de verdad: escena.ts la mide con camCine encendida (`cimaCine` en el héroe, por la máscara
    del cuadro, con o sin casco y para cada clase).
  - **Piezas de película** (catalogo/cine.ts y otros; no las pone ningún mapa): `cine_barca` (acto 2), `cine_barco|varado` (actos 5 y
    6), `cine_corona` (r0..r7 rueda, t0..t3 tambalea, `echada`; usa `corona` y `colocar`, que ahora exporta botin.ts) y el monumento
    `cine_escalera` (v1, v2, v3, apagada: el mismo `armar` de monumento_escalera.ts con `APAGA`; el haz se adelgaza, las losas caen y
    el oro se seca; `mon_escalera` no cambia). Cuerpos de película en hornear_extra.ts, horneados solo quieto, caminar y lanzar
    (`RELIEVE=1 ACCS=quieto,caminar,lanzar SOLO=cine_auren,cine_monje,cine_vigdis,cine_mira GRUPOS=m`): `cine_auren` (sin alas, manto
    negro, el bulto), `cine_monje` (hábito pardo, capucha, vela), `cine_vigdis` (con su lámpara) y `cine_mira`. Las NPC de siempre solo
    tienen 'quieto': si caminan, patinan.
  - **La muerte de Aun-Saar rehorneada** (catalogo/jefes2.ts): al morir sus tres aros de halos se rompen en esquirlas que vuelan
    cada una por su lado (antes caían enteros al piso y se leían como un aro de interfaz). `RELIEVE=1 ACCS=morir SOLO=aun_saar
    GRUPOS=j`. Cambia también en el juego.
  - **Fundir piezas** (escena.ts y luces.ts): un objeto con `alfaCine` se pinta a esa alfa y su luz baja igual. Con 0 no se pinta ni
    alumbra, y si es el ancla de una salida tampoco van su cono de puerta ni su luz. Lo usa la escalera que se apaga
    (`prepararEscalera`, `apagarEscalera`; las etapas se ponen una sola vez en la copia de la zona, porque la toma se vuelve a montar al
    saltar).
  - **Ojo, error del juego (no solo de la película)**: en a7_campamento algo del piso de vidrio del cielo se pinta encima de las
    figuras (las rayas de la rejilla atraviesan al héroe y a quien esté parado ahí, con cualquier bandera de luz). No se arregló:
    las tomas de Auren y Mira van al pie de la Escalera apagada (a7_jardin). La bruma de la puerta de la catedral (`z.niebla`) lavaba
    la toma de la cripta: en la copia de la zona va en 0.
  - Herramientas: t1400 con `fin` (`FINAL=destruir|absorber`, `DECIDE=corona=auren|mira|quedarse,vigdis=salvar|sacrificar`), `CLASE=`,
    `DESNUDO=1`. En el scratchpad de la sesión: `una.sh <et> <acto|fin> <tomas>` (lámina y tira), `tres.sh` y `tresfin.sh` (hojas de 3
    semillas), `pruebas.sh` y `s/flujo_fin.cjs` (los cuatro finales).
  - Flojo: los pedazos de vidrio que caen todavía parecen polígonos lisos de cerca; la tumba tibia de Vigdis del Rey de Ceniza casi
    no se distingue de la común; en una lámina el cuadro a 62 % a veces cae en el fundido entre dos trozos de texto; el sonido de las
    películas no lo oyó nadie todavía.

## Historia y canon (19 nov 2026)

Rick aprobó la revisión entera de la historia (70 propuestas). Lo que quedó como canon, para que nada nuevo lo contradiga:

- **Arriba** está Aun-Saar, el Dios **Sediento** (sed, nunca hambre). Su sed cae como brasas, una cada mil inviernos.
- **Hace mil inviernos** cae la primera (Ozmaren). Los primeros hermanos de Santa Oria la parten en **cinco pedazos, cinco
  sellos**, con **siete voces** que les cantan "por si alguna se cansa". El primer abad anuncia la segunda brasa.
- Los monjes reparten los pedazos: Sahrim hace mil años, Hrimgard hace trescientos, Yhuantl hace una generación en el barco
  de **Ama, la madre de Oyá**. Ysmeral pactó con el mar hace siglos y sube a veces: hace treinta años se llevó a Ama.
- **Hace cuarenta años** el cielo se raja un dedo y suben siete marcados (Eskel es el único que queda). Odrán los vio salir.
- **Hace un año** Vesperio canta de noche (Auren, su maestro de coro, le enseñó la canción, Lys lo oía y calló) y guía a la
  segunda brasa. Cae en el claustro y suelta una astilla que se mete en el héroe dormido: la Marca que no se apaga.
- **Actos 1 a 5**: Vesperio ablanda a cada guardián, el héroe lo mata y el pedazo se suelta (el héroe es la llave). Vesperio le
  da las gracias cada vez. **Actos 6 y 7**: sin Ozmaren tira el dios directo, y la voz de la Marca cambia de dueño.
- Lo de la selva suena a **tambores**. Las campanas son de Santa Oria y de Ysmeral. La villana de Ysmeral es la Abadesa de la
  Sal. Al héroe nadie le dice hijo ni hija (criatura, sangre de su sangre). En inglés el pueblo del acto 3 es Kesh Landing (the
  Landing) y los nombres van sin tilde (Oya, Odran, Tomas). La tercera brasa es la del final del Rey de Ceniza.

Dónde vive cada hilo nuevo (nada de esto toca la partida salvo `restos`, campo opcional nuevo):

- **Frase del jefe de zona** (`FRASE_JEFE_ZONA` en `mundo/actos.ts`, 20 zonas): el jefe de zona lleva `jefeZona` (no se guarda)
  y `hablarJefe` en `juego/mundo.ts` la dice al despertar, antes que la del cuerpo (`FRASE_JEFE`). Antes los jefes de zona
  (calidad 2) no hablaban nunca. La placa sobre la cabeza (`frasesMonstruos`) y la de la barra del jefe cortan en 3 renglones.
- **La voz de la Marca** (`VOZ_MARCA` en `actos.ts`, 10 zonas): `vozMarca` en `juego/historia.ts` la pone en el registro y
  flotando sobre el héroe (un eco que lo sigue, `sigue`), después de la línea de ambiente. Una vez por sesión, como `ENTRADA_ZONA`.
- **Llegada a los campamentos**: filas de los siete pueblos en `ENTRADA_ZONA`.
- **Restos de las matanzas** (`RESTOS_ACTO` en `actos.ts`, 4 por acto): `marcarRestos` (historia.ts) marca al entrar las piezas
  de capa 'matanza' de `curarAdornos`, NO al generar: la zona sale igual (lo mide `t855_determinismo`). El texto sale de la
  posición de la pieza (orden por huella de cx, cy y un corrimiento por zona), sin repetir en la misma zona (las que sobran
  quedan mudas). La carta de Vesperio a su madre (el cuarto de los actos 1 a 5) sale solo en la zona donde se te aparece
  (`HERALDO.zonas`). Clic en el bulto del medio (`escena.ts`), se lee en la página de las pistas con el lugar en vez del
  número (`paginaSub`) y queda en el Códice (`hist(d).restos`, claves 'acto:i').
- **Ecos en el epílogo** (`ECOS_FINAL` en `mundo/decisiones.ts`): hasta dos líneas según las elecciones de los encargos, antes
  de la última. Solo lee `elecciones`. Auren recuerda el juicio en sus relatos del acto 7 (`DIALOGOS` en `datos/npcs.ts`).
- El texto de las cinemáticas (`marcoCine` en `menus.ts`) crece hacia arriba: con 3 o 4 renglones se metía en la franja.
- No se tocó: el orden de las páginas del abad (la partida guarda un contador) ni el tipo de objetivo de ninguna misión. Las
  ideas sin texto final del informe (epígrafe en la presentación del jefe, bestiario con historia, página del niño de la
  nieve) siguen pendientes. El fantasma de Vesperio está hecho (abajo).
- **El fantasma de Vesperio** (Rick, 21 nov 2026: "historia épica con sus fantasmas bien"): muere en la Fragua y en los actos 6
  y 7 espera delante del hito de cuatro mundos (`v_costa`, `v_barrio` en a6_barrio2, `v_cielo`, `v_jardin`, en `FANTASMAS` con
  `junto: 'hito'` y `trasHeraldo`; reemplaza el `f_jardin` de una línea). No se arrepiente: tiene celos (le preparó la casa al
  dios y el dios ahora le habla directo al héroe). Paga «la brasa es una pregunta» de Lys («¿quién va a tener sed cuando yo me
  apague?»: el dios quiere un heredero) y le manda un recado a Auren (el juicio de las cenizas ya contó lo de la canción). Dice
  de 3 a 4 líneas en violeta, una tras otra, y si te alejas más de 13 casillas espera a que vuelvas; sube ceniza pálida de él.
  Los demás fantasmas esperan ahora en el desvío del mundo abierto si lo hay. Lo escuchado entero queda en `fantasmas` (campo
  nuevo y opcional) y en el Códice con todo lo que dijo. Con los cuatro de Vesperio su línea entra al epílogo (`ECO_VESPERIO`
  en decisiones.ts, otra si bebiste la Brasa; `ecosFinal` en historia.ts, hasta dos de los encargos además). `__fantasmasViejos`
  vuelve a lo de antes. Prueba: `t961_fantasmas.cjs [pc|movil]` (no sale sin Vesperio muerto, cada uno junto a su hito, espera
  si te vas, termina, queda anotado y entra al epílogo; `__finalT(s)` pone el epílogo en un segundo, `__ecosFinal()`).
- Prueba: `node juego/herramientas/t960_historia.cjs [pc|movil]` (clic de verdad en los restos de las Catacumbas, voz de la
  Marca en el Camposanto, Ívola en la Cripta, capturas en `/tmp/requiem-pruebas/historia`).

## Voz del héroe (30 nov 2026, rama `voz-heroe`)

Frases cortas del héroe, como en Diablo 2: una voz por clase y por idioma, grabadas con FishAudio (TTS, modelo `s2.1-pro`).
Nada se guarda en la partida salvo el campo opcional `opciones.voz` en `marca.opciones` (volumen 0 a 1, sin el campo 0,8).

- **Dónde**: `juego/src/audio/voz.ts` (todo), un gancho en `msg` de `juego/mundo.ts` (`vozMensaje`, reconoce los avisos por la etiqueta
  que lleva el arreglo, `avisoVoz` en `audio/aviso_voz.ts`; antes por su texto en español: «No tengo suficiente maná», «Sin maná», «Necesito más furia», «No me quedan frascos», «No tengo lugar»,
  «Cinturón lleno», «No cumplo los requisitos»), `pasoVoz(jj)` en el bucle de `main.ts` (mira cada cuadro qué cambió: la zona,
  el nivel, un poder aprendido, el cuerpo recuperado, `__fundidos` del relicario, `j.jefe` al despertar y al morir, lo único,
  legendario o de conjunto que cae al piso sin `botado`, la vida bajo 25 % y de nuevo arriba de 45 %), `Sonido.vozSalida()` en
  `audio/sonido.ts` (un bus propio al maestro, con 0,12 a la reverberación: el volumen general y el limitador la alcanzan) y la
  vara «Voz del héroe» en Opciones (`ui/menus.ts`; en el teléfono la rejilla pasó de 3 x 5 a 4 x 4 y la cabecera deja sitio a
  Volver, que tapaba el primer rótulo).
- **Reglas**: nunca dos frases encimadas; la de más prioridad corta a la otra con un fundido de 0,12 s (jefe muerto 6, legendario
  y jefe visto 5, vida baja 4, nivel, cadáver y relicario 3, poder nuevo y zona nueva 2, los avisos 1); un aviso que encuentra otra
  frase sonando vale solo 0,8 s y se pierde (los demás esperan hasta 3,5 s); espera mínima por momento (sin maná y sin furia 10 s,
  bolsa llena 9, zona nueva 25, vida baja 30, jefe visto 40...); 1,4 s de respiro después de una frase antes de otra de poca
  prioridad; las variantes al azar sin repetir la última; cada momento con su retraso (zona nueva 1,6 s, jefe visto 1,1, nivel
  0,7...) para no pisar el sonido del momento. Zona nueva solo la primera vez (las zonas de `d.mapas` cuentan como vistas, los
  pueblos no hablan). Los archivos de la clase y el idioma del héroe se bajan al entrar (unos 300 KB) y se decodifican de a poco
  con el audio andando; los de las otras clases nunca. El idioma es `j.idi`.
- **Banderas y ganchos**: `__vozVieja` la apaga entera. `window.__voz`: `decir(momento)`, `sonadas` (cada frase con su archivo y
  su hora), `estado()`, `opciones` (`vol`) y `olvidar()` (borra las esperas, para las pruebas).
- **Voces** (id de FishAudio y título; elegidas entre 3 candidatas por clase por su descripción, el ejemplo de su ficha y las
  medidas, sin oírlas; se evitaron las que clonan a gente real o personajes conocidos y las de acento de España o Argentina):
  | clase | español | inglés |
  | - | - | - |
  | berserker | `f35802b0656a4390a01e6231b8626dd8` Marcus («la voz de un hombre guerrero», ronca) | `1d6c5254aad84af9a8089b6662435bec` Gritty Storyteller (áspera, intensa; la primera, BOOK RECORD REGULAR, era de audiolibro lenta, y Warrior Chant metía gritos y cantos que no estaban en el texto) |
  | templario | `8d2c17a9b26d4d83888ea67a1ee565b2` Valentino Narración Bíblica (madura, solemne) | `bf322df2096a46f18c579d0baa36f41d` Adrian (grave, pausada) |
  | arcanista | `edbe850c6b7d40f195edd8c043b18748` Voz de mujer muy real (grave, calma) | `e3cd384158934cc9a01029cd7d278634` Laura (grave, segura) |
  | cazadora | `c34f5b3f8aca4192981d8e4325d8f7ca` Narradora (joven, latina) | `cb2f8b64574743a5ac1d6c95cd9795be` Shadow Huntress |
  | nigromante | `f9488c0dd5b84b748fd51c6deda08846` Narrador Terror | `ef9c79b62ef34530bf452c0e50e3c260` horror (grave, misteriosa) |
  | monje | `dc0746cd45dd40deb6bca32dc87fd7f5` Elite (baja, medida) | `0327fdb5da9e4fd782899a8058c8ae2b` Narrator (joven, calma) |
  | druida | `f53102becdf94a51af6d64010bc658f2` jesus narrador (mayor, suave) | `d6f4a2aa61ed424693e81f01e1b46f5f` Mysterious Guide («viejo druida») |
  | alquimista | `2a16794d7f324e73a71dffafdb688aab` Secreto de bruja (mayor, misteriosa) | `26de115f3ab4476bbc529906d4675a6d` Grandma (rasposa) |
- **Líneas**: `juego/hornear/voz/armar_lineas.py` es la fuente (correrlo escribe `lineas.json`): 24 por clase (25 el berserker,
  que suma «sin furia»), en 14 momentos, 193 por idioma, 386 archivos. Cada línea puede llevar su tono para FishAudio (`tono_es`,
  `tono_en`; por omisión `TONO` por momento: `[panting]` la vida baja, `[determined]` el jefe, `[soft tone]` la zona nueva,
  `[resigned]` sin maná, `[frustrated]` sin furia). La marca no se lee: se interpreta (lo confirmó la transcripción).
- **Archivos**: `juego/public/assets/voz/<clase>/<idioma>/<momento>_<n>.mp3` (mono, 32 kHz, 48 kbps, 4,42 MB en total, de 0,85
  a 3,4 s, mediana 1,75) y `assets/voz/indice.json` (archivo y texto de cada línea). Entran solos en `dist/lista.json` y en el
  service worker (no filtran por extensión).
- **Generar y regenerar** (`juego/hornear/voz_generar.py`; la clave en `FISH_API_KEY`, nunca en el código: en la nube de Claude la
  pone el proxy): sin nada genera lo que falte; `SOLO=berserker:es:nivel:1,...` rehace esas; `SOLO_INDICE=1` solo el índice;
  `REPROCESAR=1` vuelve a recortar desde los wav del temporal sin pedir nada. Cada línea: recorta el silencio (umbral -45 dB,
  deja 30 ms antes y 110 después), acorta las pausas de adentro de más de 0,45 s a 0,4, lleva el habla a -19 dB RMS con el pico
  a -1,5 como mucho y funde las puntas. Para cambiar un texto: editarlo en `armar_lineas.py`, correrlo y `SOLO=` esa línea.
- **Cómo se revisó sin oír**: cada archivo pasó por la transcripción de FishAudio (`transcribe-1-pro`) y se comparó con su texto;
  se rehicieron las que no coincidían o salían con un gesto que no iba (el berserker que decía «Caeo», la arcanista con «estaba»,
  y en inglés vidas bajas que se transcribían con risa, `[chuckle]`, ahora con `groaning`; «Tomo nota» se cambió por «Anoto
  este lugar»). Medidas: silencio al principio 80 ms como mucho y al final 320 (con la cola), pausa interna 0,48 s como mucho,
  pico -0,1 dB, habla de -24 a -19 dB RMS, sin recortes.
- **Crédito**: 2,47 dólares al empezar y 2,15 al terminar: 0,33 en total (48 muestras de candidatas, 386 líneas, unas 12
  rehechas y la transcripción de todo).
- **Prueba**: `CHROMIUM=/opt/pw-browsers/chromium URL=http://127.0.0.1:5202/ node juego/herramientas/t1800_voz.cjs [pc|movil]
  [clase]` (intercepta `AudioBufferSourceNode.start`: sin maná pedido 20 veces suena una vez, también por `usarHabilidad` en el
  Páramo; el nivel; el legendario corta a la bolsa llena; lo de igual prioridad no pisa; la zona nueva una vez y al volver no; la
  vida baja una vez; el inglés; `__vozVieja` y el volumen en 0 callan; cada frase anotada arrancó en el audio y ninguna encima de
  otra). Pasó en pc (templario) y movil (arcanista). También tsc, t1102 (Opciones del teléfono: 29 toques, todos de 44 pt o más),
  t500, t1001, t440, t450 y t961.
- **Flojo**: nadie las oyó con oídos humanos: las voces se eligieron por descripción y medidas, y el acento latino solo se infiere
  del texto de ejemplo de cada voz (usan «ustedes», «andar con juegos»). Son voces de la comunidad de FishAudio: pueden ser clones
  de alguien aunque el título no lo diga. (El volumen contra la pelea y los avisos por su texto: cerrado en «Lo flojo del táctil y la voz».) No
  hay voz para el oro, las pociones ni los pasos (los pasos siguen sintetizados en `audio/pasos.ts`).

- **La voz del otro cuerpo** (30 nov 2026, al juntar con el héroe propio): con `aspecto.genero` distinto al de la clase (arcanista,
  cazadora y alquimista son ella; los demás él) habla la segunda voz de la clase (`vozDe` en `audio/voz.ts`, carpetas
  `<clase>_h` y `<clase>_m`, `ALT` en `armar_lineas.py`; `__vozUnGenero` la apaga). Las mismas líneas; las que llevan género en
  español cambian (`CAMBIO_GENERO`: cargado, lento) y la druida dice «No me cabe ni un frasco más» (la voz se comía «poción»).
  Voces: es berserker_m Dama Oscura, templario_m voz espiritual serena, nigromante_m anciana misteriosa, monje_m Julianna Sabia,
  druida_m Anciana sabia, arcanista_h Voz Narrativa Misteriosa, cazadora_h Sombra Misteriosa, alquimista_h viejo rasposo; en
  Commanding Warrior Voice, Island Priestess, Witch, priestess, Old Woman, Mysterious Narrator, Mysterious Baritone, Wise
  Alchemist. Las 386 pasaron la transcripción de FishAudio contra su texto (10 rehechas). Ojo: la transcripción a veces
  devuelve vacío por saturación: volver a pedir esa sola antes de rehacerla. 772 archivos, 9,5 MB. Crédito al terminar: 1,99.
  t1800 lo prueba (7b).

## Pueblo vivo (1 dic 2026, rama `pueblo-vivo`)

Rick quiere la dinámica de los personajes premium. Antes toda la gente de los siete pueblos se quedaba en su reposo (`quieto`,
4 cuadros) donde la ponía el anillo de siete lugares alrededor del fuego, y solo giraba hacia el héroe. Nadie caminaba ni
trabajaba, y en los actos 6 y 7 (ocho o nueve PNJ para siete lugares) Hald quedaba parado encima de Lys.

- **Auditoría** (`datos/npcs.ts`, `GENTE`; el lugar sale de `pueblo()` en `zona.ts`: siete marcas `npc` en anillo, y
  `crearNpcs` en `juego/mundo.ts` reparte por índice). Horneado: solo `quieto` en 8 rumbos (grupo `n`). Ciro va con el dibujo
  del penitente y Vigdis viva con el de Vigdis. Por pueblo: 1 Odrán, Lys, Brannoc, Ysolde, Tomás, Ciro, Hald; 2 Qadir, Nahla,
  Barzin, Ysolde, el cartógrafo, Hald; 3 Oyá, Tlalli, Jorun, Ysolde, Ixel, Hald; 4 Sigrun, Vigdis, Hakon, Ysolde, el niño de la
  nieve, Hald; 5 Auren, Lys, Brannoc, Ysolde, Odrán, Hald (y Vigdis viva); 6 Oyá, Lys, Brannoc, Ysolde, Tarn, Nerea, Sor
  Salitre, Hald (y Vigdis viva); 7 Auren, Lys, Brannoc, Ysolde, Mira, Eskel, Hollin, Hald (y Vigdis viva).
- **Los oficios** (`src/engine/gotico/catalogo/oficios.ts`): `of_forjar` (12 cuadros, el martillo grande a dos manos por encima
  de la cabeza y abajo sobre el yunque, rebota y mira la pieza; a una mano la izquierda sujeta la pieza y pega más corto),
  `of_leer` (16, el libro delante del pecho, la cabeza baja y sigue los renglones, levanta la vista; con la derecha libre pasa la
  hoja), `of_rezar` (16, el libro o las manos contra el pecho, la reverencia lenta y la mirada que sube), `of_remover` (12,
  inclinada sobre la olla, las manos o la vara dan dos vueltas), `of_orbe` (16, la esfera alzada y la otra mano que la rodea),
  `of_vigilar` (16, el peso de una pierna a la otra, la mirada que barre de lado a lado y el arma que se alza para mirarle el
  filo), `of_cantar` (16, la cabeza arriba, el pecho que se llena y la mano libre que se abre) y `of_azotar` (12, el penitente
  se echa el mangual por encima del hombro). Todos salen del reposo y vuelven a él. **Van en `catalogo/` a propósito**: figura.ts
  solo tiene el gancho (`ACCIONES_EXTRA`, que mira `pose()` y `cuadrosDe()`) y los oficios se registran al cargarse ese archivo,
  así que tocar un oficio no cambia `__PINTOR__`. El gancho sí lo cambió una vez: los héroes con equipo se repintan solos una vez.
- **Quién hace qué** (`datos/pueblo_vivo.ts`, `OFICIO_PNJ` por id del dibujo y `CAMINANTES` por acto): forjan Brannoc, Barzin,
  Jorun, Hakon y Tarn (este sobre un bote volcado); remueven la olla Nahla, Tlalli (con su vara) y Vigdis; rezan Lys, Sor Salitre
  y Hollin; leen Odrán y el cartógrafo ciego; la esfera Ysolde y Mira; de guardia Hald, Sigrun y Oyá; canta Auren; Ciro se
  azota. Caminan Tomás (1), Qadir (2), Ixel (3), el niño de la nieve (4), Odrán (5, en el acto 1 lee), Nerea (6) y Eskel (7).
  Vigdis viva se queda en su reposo (es otro id).
- **En el juego** (`juego/pueblo_vivo.ts`, `prepararPueblo` al entrar y `actualizarPueblo` cada cuadro; `__puebloQuieto`
  vuelve a todo lo de antes): (1) nadie encima de otro ni tapado: el que tiene a otro a menos de 2,6 celdas, o delante o detrás
  en la pantalla (el de adelante se robaba el clic), o algo que bloquea justo delante del lado de la cámara, o algo alto que
  se pinta delante aunque no bloquee (Hollin quedaba detrás de un estandarte, Hald detrás de una barricada de tablas), se corre a la celda holgada más cercana. (2) El que trabaja con taller va al del pueblo más cercano a 20 celdas,
  solo piezas bajas (`camp_yunque`, `camp_asador`, `mue_caldero`: detrás de la forja de piedra del bastión Brannoc quedaba
  tapado entero), y si no hay, se le pone uno al lado con todo el anillo
  libre (`tag: 'taller'`, `dato.npc`; el yunque, la olla con su asador o el bote volcado de Tarn; bloquea sus celdas). Se para
  detrás del taller mirándolo en uno de los tres rumbos hacia la cámara (`RUMBOS_OFICIO`: so, s, se, los únicos horneados del
  oficio). Los que trabajan sin taller lo hacen en su rumbo de siempre. (3) El que camina va y vuelve entre dos lugares del
  pueblo (fuego, pozo, fuente, carpa, puesto, asador, carreta) a 6 a 20 celdas uno del otro, por un camino de 4 a 22 celdas
  donde cada punto tiene 6 de sus 8 vecinas libres y no pasa a menos de 2,4 de otro PNJ, y las puntas (donde se para 3 a 7 s
  mirando el lugar) no quedan delante ni detrás de nadie en la pantalla. Si no hay, una segunda vuelta más floja (los
  pueblos apretados: el Barco Varado a veces). Nada de eso se guarda (la tumba y el taller viven en la zona mientras dura la sesión, como la tumba de siempre).
- **Mirar al héroe**: a menos de 4,5 celdas el PNJ termina lo que hacía si le falta menos de 0,9 s (el martillo no se queda en
  el aire), se da vuelta y lo mira en su reposo. Si el héroe va hacia él (`h.hablar`) o tiene su panel abierto (`hablando`, lo
  pone main.ts cada cuadro con `ui.npc`) se queda quieto mirándolo aunque se aleje; el que camina se para ahí. Al irse (1,2 a
  2,5 s lejos) vuelve a su rumbo de trabajo y retoma el bucle desde el primer cuadro.
- **El yunque suena y echa chispas**: en el cuadro del golpe (`GOLPE_FORJA`) el metal (`golpe_metal`, 0,32, un poco agudo) y
  nueve chispas de la pieza, solo a menos de 22 celdas del héroe.
- **El que camina se para con el puntero encima** (`encima`, lo pone main.ts con `pickEncima`): así no se escapa del clic.
- **El clic**: la gente del pueblo tiene una caja de clic pareja alrededor del cuerpo (al menos 26 puntos de ancho y 52 de
  alto a escala 1), no del cuadro: el martillo en alto ya no la cambia y Tomás, que es chico, no se escapa.
- **Horneado**: `OFICIOS=1 RELIEVE=1 GRUPOS=n SOLO=<ids> npx tsx juego/hornear/hornear.mts && python3
  juego/hornear/atlas_webp.py` (`OFICIOS=1` no vuelve a pintar el reposo; con `SOLO` van a sus propios atlas). Los 26 ids
  (los de `OFICIO_PNJ` más los que caminan, `penitente` incluido) en unos 2 min 20 s, 12,5 MB en webp. Un PNJ nuevo con oficio
  necesita su fila en `OFICIO_PNJ`; uno que camina, en `CAMINANTES` (y su zancada sale de `man.za`). Lab sin servidor:
  `npx tsx juego/herramientas/t2500_oficios_lab.mts <id[:acc]>,... [rumbos] [salida]` (láminas en `/tmp/requiem-pruebas/dinamica/lab`).
- **Atlas de los pueblos** (`atlasZona` en main.ts): de cada PNJ su reposo y solo lo que hace en ese pueblo (su oficio o su
  andar). Ojo: con `SOLO` cada PNJ queda en un atlas con todas sus acciones nuevas, así que se baja entero igual.
- **Pruebas**: `t2500_pueblo_vivo.cjs [pc|movil] [zonas] [etiqueta]` (en los siete pueblos: nadie pisa nada en 24 s de juego,
  cada uno con oficio trabaja, el que camina camina y no se va lejos, y con un clic o un toque de verdad a cada PNJ mientras
  trabaja o camina se le habla, deja lo suyo, mira al héroe y vuelve a lo suyo al irse; espera en tiempo del juego porque la
  nube cargada lo corre a un tercio; `FOTOS=1` las tiras de cada PNJ, `BANDERAS=__puebloQuieto` el antes) y
  `python3 juego/herramientas/t2500_lamina.py <etiqueta>_<vista>` (una lámina por pueblo en
  `/tmp/requiem-pruebas/dinamica/pueblo`). `t2501_pueblo_costo.cjs [pc|movil]`: memoria de los atlas, lo que cuesta el paso
  (`__puebloMs`) y el cuadro. Ganchos: `__pueblo()` (qué hace cada uno), `__memoriaAtlas()`.
- **Medidas** (1 dic 2026, la nube cargada por otras sesiones): el paso del pueblo vivo 0,03 a 0,08 ms por cuadro de media
  (peor 0,4 a 4,7 ms, picos de la máquina). Atlas nuevos: 12,5 MB en webp; decodificados, lo que suma cada pueblo 4,5 a 7,6 MB
  (16 en el Refugio, que tiene más gente). En el teléfono los pueblos quedan en 364 a 380 MB con y sin lo nuevo (lo sujeta
  `cuidarMemoria` en 380). El cuadro entero en la nube va de 25 a 77 ms con y sin, sin diferencia que se pueda separar del
  ruido. Con `__puebloQuieto` t2500 da 3 fallas que ya estaban: a Tomás (chico) no se le podía hacer clic y en el Barco Varado
  el clic a Hald le hablaba a Lys (estaban uno encima del otro).
- Pasaron: tsc, t2500 pc y movil (los siete pueblos, 250 revisiones cada uno, 0 fallas), t500, t1001, t960, t961, t1501 pc,
  t1600 merc, t370 (294, 0 malas), t855 (0 distintas en 196), t1014 (98 iguales), conectividad 20 (1960) y t1000 (todo en su
  piso). La generación de las zonas no cambia: el taller y los lugares nuevos se ponen al entrar, como la tumba.
- **Flojo**: los oficios se hornearon en tres rumbos (so, s, se): para mirar al héroe usan su reposo, y el que tiene el taller
  de costado trabaja en el rumbo más cercano. En una de cada pocas sesiones a Nahla no le cabe la olla (el asador es de 3 x 2
  con su anillo libre) y se queda en su reposo. En el bastión todavía algún estandarte tapa las piernas de Hald. El yunque suena
  con el `golpe_metal` de siempre, un poco más agudo: nadie lo oyó con oídos humanos. Vigdis viva (actos 5 a 7) no trabaja.
  Los poses se miraron en láminas a escala del juego; de cerca, el `of_remover` sin vara se lee poco (las manos juntas en
  círculo) y la olla lo explica. No hay textos nuevos.

## La intro y la llegada en el motor (2 y 3 dic 2026, rama `movimiento`)

Rick: "los videos intro están como geométricos", "la catedral sale como pegada ahí en el video". Había dos cosas viejas: la intro
(once diapositivas 3D de la Forja, `ui/cine.ts` con la clave `intro` de portada.json, que además mostraba las páginas de atlas a
cuadros mientras bajaban) y, al crear un héroe, la carta ilustrada del acto 1 (`dibujarEntreacto(0)`: la catedral recortada
encima de un cielo). Las dos son ahora películas del director (`ui/cine_intro.ts`), en las zonas de verdad del acto 1.
`__introVieja` vuelve a las dos de antes (el resto de `ui/cine.ts` solo corre con `__cineViejo`).

- **La intro** (`GUION_INTRO`, 83 s, las once líneas de siempre de portada.json, sin texto nuevo): el páramo con nieve fina junto a
  la cruz del camino; Santa Oria entera (`catedralEntera`: las piezas de la copia de la zona pasan a la variante `entera`) con
  los monjes (`cine_monje`) que suben a la puerta y las campanas del alba; la nave de noche con los hermanos en silencio y sus
  velas; la misma cruz en la tormenta con la luz roja que baja de arriba del cuadro (el cielo que se abrió, sin pintar un cielo:
  el mundo no tiene); la brasa que cae lenta sobre la catedral; el golpe en el claustro con dos hermanos; los vitrales que se
  encienden y las campanas solas; la nave vacía al amanecer con las velas donde estaban y brasas que suben del piso; la gente del
  Refugio alrededor del fuego bajo la ceniza; "tú": el héroe de muestra junto al fuego con la Marca que late; el fondo del pozo
  con un latido rojo debajo y dos ojos de brasa que se abren (`ojos`). Sin partida, el héroe es `heroeIntro` (templario de
  salida, id fijo `intro_cine`: las zonas salen siempre iguales). Se prepara en el cartel de "Haz clic para comenzar"; al
  terminar o saltarla, el título forjado como antes y `marca.intro`.
- **La llegada** (`GUION_LLEGADA`, 31,5 s, la línea de la carta del acto 1 partida en sus dos frases): Santa Oria herida en su
  niebla con los vitrales que laten, el páramo con los muertos que andan, el cartel "Acto I" y el héroe con Thor que llega
  caminando por el camino del este hasta el fuego del Refugio. **Termina en lo que ve el juego**: `prepararLlegada` anota dónde
  dejó el juego al héroe, a Thor y a la gente (`main.ts`, `empezarLlegada`), la última toma los pone ahí, con la antorcha
  (`antorcha` en la Toma), el acercamiento del jugador (`zoom: 0` en la cámara) y el héroe en el mismo punto de la pantalla
  (`fy` con `ALTO_HUD`), y en su último 1,6 s se van las franjas y la viñeta (`alJuego`); el último cuadro no pasa por negro.
  Medido cuadro a cuadro en pc y móvil: el mundo queda en el mismo lugar al aparecer el HUD (Thor a unos pocos puntos). No espera
  al pintor del héroe (`sinEsperarPintor`: el héroe sale recién al final). `vioCarta1` se guarda como siempre.
- Director (`ui/director.ts`): `zoom: 0`, `antorcha`, `alJuego`, `sinEsperarPintor`; un texto que no entra en dos renglones baja
  la letra hasta entrar (antes se salía de la franja). `olvidarCubetas` (render/escena.ts) cuando una película cambia los objetos
  de su copia de la zona. La máscara de los vitrales de `cine_acto1.ts` va por cuadro del atlas (la intro usa la fachada
  entera y el cierre la sellada). Música nueva en `CINE` (sonido.ts): `organo_valle`, `canto_alba`, `cielo_abre`, `fondo_pozo`.
- No se horneó nada: todo sale de piezas y cuerpos que ya estaban (`cine_monje`, la gente del Refugio, `cem_velas`).
- Pruebas: `t1401_intro.cjs <etiqueta> [intro|llegada] [pc|pc1080|movil]` (`LAMINA=1`, `DESDE=s` graba desde ese segundo; el
  video de la llegada sigue un segundo dentro del juego) + `python3 juego/herramientas/t1401_lamina.py <etiqueta>/<vista>`, y
  `t1402_intro_flujo.cjs [vista]` (la primera vez, saltar, Ver la intro, la llegada que termina en el juego en el mismo lugar,
  `vioCarta1`, y `__introVieja`). Láminas en `/tmp/requiem-pruebas/intro2` (`lamina_intro_antes_ahora.jpg`,
  `lamina_llegada_antes_ahora.jpg`).
- Flojo: la nieve del valle es poca y el páramo no se lee de invierno; los monjes de cerca son bultos (el cuerpo de película
  `cine_monje` no aguanta ×3); los ojos del pozo son pixel a mano; en el teléfono los acercamientos de ×2 y ×3 quedan en ×1 o ×2
  (el director es así para todos); la toma "tú" es con el templario de muestra (no hay partida); la gente del Refugio y la aura
  de Thor aparecen con el HUD al cortar (en la película no van los aros). La música nueva nadie la oyó.
- **Segunda vuelta** (el coordinador: "perdió drama, varias tomas no se leen"). Lo de arriba que cambió:
  - **El cielo se abre de verdad** (`cieloAbre`, toma `cielo`, 7,2 s, `pantalla`): las capas de pixel de la portada (cielo, gas
    alto y bajo que corren con la tormenta y se tiñen de rojo, montes, niebla), la grieta de la portada (`grieta_luz.png`)
    encima del gas alto, a puntos de 2 y después de 3 de la escena, tres relámpagos de pixel de la herida al valle con su
    fogonazo, y desde los 4,4 s la cámara baja hasta los montes.
  - **La brasa es un cometa** (toma `cae`): cruza el cuadro en línea recta de arriba a la izquierda hasta la aguja, más grande
    (`tam` 3,6) y con su estela larga; los cuervos salen de la torre.
  - **El claustro**: el piso sin la sangre pintada (`repisar` a la variante 0), dos hermanos que alzan la cabeza; al golpe uno cae
    (`morir`) y el otro recula y se cubre (`herido`), fogonazo, temblor, piedras que saltan, chispas y la marca quemada. Se
    hornearon `herido` y `morir` de `cine_monje` (`RELIEVE=1 ACCS=herido,morir SOLO=cine_monje GRUPOS=m`).
  - **Las campanas se mueven**: pieza nueva `cine_campanil` (`catalogo/cine_intro.ts`, tema `cine`, `s0`..`s7`): campanil de
    roble con tejadillo y tres campanas de bronce con verdín que se mecen cada una a su ritmo, el badajo atrasado y las sogas
    sueltas (`mecer` pasa los cuadros). Va en la toma del alba (despacio) y en "las campanas doblaron solas" (fuerte), a la
    izquierda de la fachada (`anclaCampanil`). `despejar` no lo saca.
  - **"Tú también la tienes" es el primer plano** (`cine_rostro`, el grande de la vigilia, `pedirRostro` en `prepararIntro`); sin
    el grande va la toma "tú" de antes. Las dos se deciden juntas (`vioRostro`): nunca salen las dos ni ninguna.
    `__peliOlvidar` (director) vuelve a decidir las omitidas, para las pruebas que esperan el grande.
  - **El pozo** (`caraPozo`): una cara enorme sugerida por la luz roja del latido en su canto de abajo, las cuencas hondas y dos
    ojos de almendra al doble, párpado pesado que se abre, iris de brasa, pupila de raya que se cierra con el latido y el brillo
    húmedo; la roca se ve (no es casi negra).
  - **El valle es de invierno**: la copia del páramo con nieve en el piso (`repisar` a `nieve`), nieve que cae y el aliento.
  - Los monjes van a ×1,6 o ×2 (no ×3). Al cortar al juego el aro de Thor entra en 1,2 s (`aroEntra` en escena.ts con
    `__finCineJuego`), la gente del Refugio sigue en su oficio desde la película (`actualizarPueblo` en la toma) y el círculo de
    llegada de Thor no se dispara (`empezarLlegada`).
  - Pasaron tsc, t500, t1001, t961 y t1402 en pc y móvil (en pc la primera corrida, con la máquina en carga 12, dio 3 fallas
    que no quedaron anotadas; las dos siguientes, todo bien). Láminas de la vuelta en `/tmp/requiem-pruebas/intro2/v10/{pc,pc1080,movil}`,
    antes y ahora en `vuelta2_antes_ahora_{1,2}.jpg` y el corte al juego en `l8/pc/corte.png`.
  - Flojo: al bajar del cielo la cámara termina en los montes y la niebla de la portada, no en el valle de verdad (el corte va
    después a la catedral); en el primer plano el templario de muestra sale sin camisa y con el grano de la piel muy marcado a
    la luz de la Marca (es el mismo `cine_rostro` del cierre del acto 1); el campanil se mece a ocho cuadros por vuelta (en el
    video se ve el paso); la cara del pozo debajo de los ojos se lee como una trama de puntos rojos más que como rasgos. La
    música y los sonidos nuevos no los oyó nadie.
- **Tercera vuelta** (el coordinador):
  - **El primer plano con la Marca en el pecho** (`dibujarRostro(..., pecho)`, `luzPecho` en `ui/cine_rostro.ts`, solo la intro;
    los cierres de los actos siguen con la luz de siempre): una luz chica y suave en el medio del pecho que toma el color
    alisado (caja de 5 x 5), sin las normales sacadas del brillo de cada punto, que con la malla hacían hervir el grano como un
    sarpullido; la cara y lo demás en penumbra fría (lo gris, la malla, más frío y un poco más claro que la piel) y el filo rojo
    del contorno de los hombros para arriba. El héroe de muestra lleva lo de salida de verdad (`equipoVisual`: la cota de malla,
    el pantalón, las botas, el cinto y la espada; el tabardo y el escudo del diseño de la clase no los da `nuevoHeroe` y tampoco
    los lleva un héroe nuevo en el juego).
  - **El cielo baja al valle**: la toma del cielo (5,6 s) baja solo hasta los montes y corta a `valle_rojo` (3,6 s): el mismo
    páramo nevado de la primera toma bajo la luz roja de la herida (la nieve devuelve toda la luz: la noche roja se baja con un
    `multiply` sobre el mundo), un relámpago y la grieta reflejada en la nieve (`grietaEnNieve`). La intro dura 85,7 s.
  - **El portal blanco del corte** era la salida al Páramo (el único umbral del Refugio, con su remolino de siempre), no un
    portal: en la película no van los umbrales y aparecía de golpe con el HUD. Ahora el umbral y sus cheurones entran en 1,2 s
    con el aro de Thor (`aroEntra`).
- **Cuarta vuelta**: el héroe de muestra (`heroeIntro`, sin partida) va armado como la referencia del cierre del acto 1: placas
  del templo con tabardo, gran yelmo de acero, guanteletes y sabatones de malla (piezas de base mágicas con su uid fijo, así el
  traje sale siempre igual). Con héroes guardados la intro usa el del jugador (`heroeDeIntro` en main.ts: el de Continuar);
  `__peliIntro` sigue con el de muestra para las pruebas. Lámina: `/tmp/requiem-pruebas/intro2/vuelta4_rostro.jpg`.
- **Quinta vuelta** (4 dic 2026, "no quiero nada flojo"): los monjes con hábito propio (`cu_habito`, lana casi negra y lisa,
  registrada en `catalogo/cine_intro.ts` porque los obreros del horneado cargan el catálogo; rehorneados `cine_monje` quieto,
  caminar, lanzar, herido y morir) y en la nave de perfil hacia el altar con las velas más fuertes; el campanil a 16 cuadros por
  vuelta (`s0`..`s15`, `mecer` a 16); la cara del pozo es un relieve medido una vez (`relieveCara`: arco de la frente sobre cada
  ojo, pómulos, lomo de la nariz, labio) pasado a seis tonos lisos sin trama (`__caraTrama` la de antes); el reflejo de la grieta
  en la nieve es la grieta dada vuelta en tiras de 2 puntos que el aire corre de lado, con su charco de luz (`__reflejoViejo`);
  el primer plano con penumbra más clara, una luna fría arriba a la izquierda, la Marca que sube por el cuello y sin motas azules
  en la malla (`__rostroOscuro`). Láminas en `/tmp/requiem-pruebas/intro3`.
- **Menús, tercera vuelta** (4 dic 2026): crear héroe con el emblema de cada clase pintado con el pintor de los íconos
  (`ui/emblema_clase.ts`) y cada placa con su detalle tallado (`placaClase` en forja_menu.ts: mellas, cruz, runa, vendas, hueso,
  cuentas, rama, caño); los atributos en canaletas de hierro con la brasa del color de cada uno; las calaveras de la dificultad
  pintadas; la ficha de la vigilia en su panel de piedra; en el modo B el héroe junto a Continuar va en silueta mientras el 3D
  pinta; la pausa con su sello y la letra gótica; los títulos de Copias, Sacar, Traer e Instalar en la letra gótica de pixel; las
  cartas de los viajes rehechas con curva y trama solo donde el tono cambia despacio (`cargas.py`; en /prueba van en
  `mov/extra/portada/carga`, que copia `capa_extra.py`). Láminas en `/tmp/requiem-pruebas/menus3`.
- **B7 (3 dic 2026)**, Rick: "dale con furia, que no se sienta inconsistencia con los mundos":
  - Héroes, los 40 humanoides, la gente y jefes, alados y bestias pulidos de nuevo (golpes por claves, correr erguido,
    oficios a mano, agarre de astas, tope de agachado, muertes planas, alas que siguen al pecho, clave dura de contraste).
  - **Pasada de color** (`COLOR` en pintar_b.html y pintar_bestias.html, `__colorViejo` la apaga): rampas con cambio de matiz
    (sombras frías, luces cálidas, sin llegar al blanco), bandas con dither solo en el borde, sin puntos sueltos y contorno
    selectivo. Ideas de las skills Codixel y Pixel Art Studio (medido con su `quality_check.py`). Arreglo de paso: el primer
    cuadro de cada página salía con la luz girada (`cam.updateMatrixWorld`).
  - **Coherencia con los mundos**: el B lleva su relieve (_n, _h) para que la luz del juego le pegue como al escenario; el
    relieve va con pérdida (`REL_Q`, 80 por omisión: sin pérdida pesaba unos 800 MB). La prueba pesa unos 465 MB.
  - **Capa extra de la prueba** (`juego/herramientas/capa_extra.py`, `capaExtra` en motor/assets.ts): /prueba lee los atlas
    del juego publicado; lo horneado en esta rama que main no tiene va en public_prueba/mov/extra. Correrlo antes de publicar.
  - Flojo: el agente de coherencia se cortó por cuota antes de su informe (el horneado completo sí terminó); el ogro con
    manchas de su piel; Ozmaren con la mitad del contraste del sprite; nada se oyó.
- **B8 (4 dic 2026)**, lo flojo de enemigos, jefes y bestias (láminas en `/tmp/requiem-pruebas/enemigos_b3`, el B de antes en
  `antes/`):
  - Ogro con la piel del sprite y grano propio, y los parches de todos los enemigos en manchas chicas (`__parchesGrandes`).
  - Ángel en mármol claro con vetas (`cu.vetasLuz`), guardián que no da la espalda al atacar (`GUARDIAN_GIRA=1` lo de antes),
    hacha del Rey de Escarcha en facetas de hielo (`"hielo": true`, `__hachaLisa`), Madre Ciénaga de una sola masa
    (`__madreTresPisos`), el sin rostro con la tela que cae al morir (`telaCae`), muertes con peso (`caidaPeso`,
    `MORIR_B7=1`), verdugo con capucha en pliegues y esclavina (`__capuchaLisa`), gigante con melena (`melenaK`).
  - Los 46 comunes calibrados contra el sprite de siempre (`lum_comunes.py`, `CAL_COMUNES=0` la apaga): error de luz 8,3 a
    4,7 y de contraste 20,3 a 10,6.
  - **Ozmaren va con el B de antes**: las placas quemadas nuevas se leían como camuflaje naranja y ruidoso; se copió su
    carpeta de `antes/` sobre la de cuadros antes de empacar. Si se vuelve a hornear, sale con las placas.
  - Flojo: el ángel queda 9 puntos más claro que el sprite; la araña, el escorpión y Thor por debajo de contraste; los dos
    caballeros tienen otro diseño que el sprite; el sin rostro tendido es una sábana plana; la melena del gigante se lee como
    tiras de papel blanco de cerca. Nada se miró en un teléfono de verdad ni con una tarjeta gráfica, y nada se oyó.
- **B9 (4 dic 2026)**, lo flojo de B8: cada cuerpo al menos como su sprite (láminas en `/tmp/requiem-pruebas/enemigos_b4`, el B8
  en `b8/`; en las láminas `q_*.png` las filas son sprite, B de antes de B8, B8 y ahora):
  - **La piel se pintaba en polígonos planos**: `__armar` hacía `computeVertexNormals` sobre la malla sin índice (una normal por
    cara). Con `cuerpo.suave` (o `musculos`, o `tonoVertice`) queda la normal suave de la malla indexada (`__normalPlana` lo de
    antes). Va en los rehechos y en los jefes de abajo; los demás cuerpos siguen igual.
  - **Músculo esculpido** (`cuerpo.musculos`, `musculoEn`, `posMusculo`, `normalesSuaves`; `__musculosViejos`): bultos y surcos de
    anatomía sobre la malla en reposo (deltoides, bíceps, tríceps, antebrazo, cuádriceps, gemelos, pectorales, abdomen en cuadros,
    oblicuos, dorsales, trapecios, lumbares) y las normales rehechas juntando los vértices de las costuras. `tonoVertice`: el tono de
    la piel por vértice (`__tonoCara`). `luzDura` ({relleno, lamb}: menos relleno de frente; `__luzBlanda`).
  - **Diseños con su forma de antes**: `cuerpo.antesB9 = { cuerpo, equipo }` (null borra) y `__disenoB8` vuelve a ese diseño. Las
    banderas de la página se pasan con `BANDERAS=__a,__b=1` (navegador.cjs).
  - Ozmaren: sin las placas, músculo 2,6, cara de demonio (ceño en V, pómulos, hocico, quijada; `__ozCaraVieja`), cabeza 1,22,
    cuernos más cortos, curvos y oscuros (`__cuernoGrande`), grietas de brasa por los surcos del músculo (`grietasMusculo`,
    `__grietasSueltas`), cinto de obsidiana. `DURO_MAX` 5 (`OZ_B8=1` 3,2).
  - Caballero del abismo como el sprite: yelmo con cuernos de hueso (`cuernos` del yelmo cerrado, `__yelmoSinCuernos`), peto de
    cuero oscuro con la lava en los brazos, hombreras de púas, mandoble de fuego (`ar_fuego_1`), grosor 1,25, todo en placa oscura.
    Caballero espectral: placa oscura con el ectoplasma (el diseño de hielo claro no era el del sprite) y la falda de ectoplasma
    (`cuerpo.faldaMat`).
  - Gigante: melena de mechones con masa (`melenaMechones`, `cintaCurva`; `cuerpo.mechones`, `__melenaPapel`) y la barba del
    mismo pelo con la trenza; músculo 0,9. Verdugo: la capucha con punta caída de tela gruesa (`cabeza.punta`, `__capuchaRedonda`).
    Sin rostro: la tela tendida con pliegues y peso (`__telaSabana`). Ángel: venas más anchas, exposición mínima 0,78 y clave dura
    hasta 4,6 (`ANGEL_B8=1`), músculo 0,7 y labios de oro gruesos en la boca del pecho (`__bocaFina`).
  - Jefes: suaves y con músculo Aun-Saar (1,4), el Verdugo (0,8), el Rey sin Sombra (0,6) y el Rey de Escarcha (1,2: sin la placa
    del pecho, con la capa de pelaje pardo como el sprite); suaves la Abadesa, la Madre y la Campana.
  - Calibración (`hornear_b.cjs`): `PESO_CON` (los rehechos pesan más el contraste, clave dura hasta 4,5, 9 vueltas, se miden al
    tamaño del cuadro y apuntan a un 20 % más de contraste porque la medida de la calibración da eso de más), `LUZ_K` (el caballero
    del abismo a 0,82 de la luz del sprite), `ITER_JEFE` (vueltas de los jefes). `CAL_B8=1` vuelve a la de antes.
  - Probado: la campana con mechones quedaba con el pelo tieso hacia atrás (va inclinada sobre la campana): se sacó.
  - **Segunda vuelta** (el coordinador): Ozmaren en rojo sangre (piel `cu_piel_roja`, paleta 0,98; las piezas de carne de su forma
    toman la piel del cuerpo), alas de membrana oscura (`jf_membrana_fuego`) con dedos de hueso rojo, más chicas (env 0,9) y con
    comba, hombreras de roca (`hombros.tipo: 'roca'`) con llamas grandes (`__llamaHombroChica`), garras largas de hueso
    (`garrasK`, `garrasMat`, `__garrasCortas`), costillas en relieve de la piel con el surco de brasa (`__costillasPalito`) y el
    torso ensanchado alrededor de un solo eje (`cuerpo.torsoEje`, `__torsoTramos`: por hueso dejaba rollos; también el Verdugo
    jefe). Caballero del abismo con el mandoble alzado (`cuerpo.hojaAlta`, `__hojaColgando`; la calibración lo mide alzado),
    hoja de `fuego` y hombreras en láminas con ribete de lava. Ángel con cara de estatua (`cuerpo.caraEstatua`, `__caraLisa`).
    Verdugo jefe con la cuchilla alzada de acero. Rey sin Sombra con paleta 1 y clave dura hasta 3,6.
    Números (sprite, B8, ahora): Ozmaren 36/96, 42/64, 39/99; caballero del abismo 58/170, 57/119, 48/116; ángel 72/140,
    81/130, 72/137; Verdugo jefe 43/81, 42/81, 43/81; Rey sin Sombra 55/115, 56/103, 55/113. Láminas en `final2/`. Picos iguales a
    B8 salvo el caballero del abismo (3 a 5, en el tajo de lado del clip). Ozmaren queda más bajo que el sprite (cuernos más cortos).
  - `cuerpo.paleta` ({hi, lo, gam}: el tope de la rampa por cuerpo; los brillos de Ozmaren no llegaban al naranja del sprite) y
    `cuerpo.brilloPiel` (la piel que brilla, `__pielMate`); los dos se apagan con `__disenoB8`.
  - Luz / contraste del reposo (sprite, B8, ahora): Ozmaren 36/96, 42/64, 38/91; caballero del abismo 58/170, 57/119, 45/110;
    espectral 104/210, 104/189, 101/223; ángel 72/140, 81/130, 72/137; gigante 70/162, 74/130, 69/152; verdugo 36/63, 37/54,
    36/66; sin rostro 38/71, 36/56, 38/57; Aun-Saar 87/156, 97/145, 93/147; Rey de Escarcha 57/114, 58/109, 57/116.
  - Hornear: `cd juego/herramientas/b3d && ITER_JEFE=6 NODE_PATH=$(npm root -g) HILOS=2 FORZAR=1 node hornear_b.cjs <ids>`.
    chequeo 0 faltantes, picos iguales a B8. No se corrió empacar_b.py.
  - Flojo: el caballero del abismo sostiene el mandoble hacia abajo (el sprite lo alza) y tiene menos lava a la vista, por eso su
    contraste queda en 110; el sin rostro sigue en 57 de contraste (la tela negra no da más); Ozmaren es más naranja que el rojo del
    sprite; la cabeza del ángel sigue lisa (sin cara, como el diseño B); el verdugo jefe sigue con el torso en rollos y la cuchilla
    baja; el golpe de varios cuerpos B pega antes que el del sprite (ya era así); los mechones del gigante son rígidos con la
    cabeza (no caen con la gravedad); nada se miró en un teléfono ni con tarjeta, nada se oyó.
- **B10 (4 dic 2026)**, lo flojo de B9 (láminas en `/tmp/requiem-pruebas/b10/final`: arriba el sprite, al medio B9, abajo ahora; el B9
  entero en `/tmp/requiem-pruebas/b10/b9`, lo horneado en `b10/exp` y copiado a `b/cuadros`). Cada cambio con su bandera:
  - Diseño: `cuerpo.antesB10` (como `antesB9`) y `__disenoB9` en pintar_b vuelven al diseño de B9. Nuevo en pintar_b: `torso.yugo`
    (la lava entre las placas del caballero del abismo, `__yugoViejo`), `arma.brilla` (la hoja que emite, `__hojaMate`),
    `cuernoGrande` (Ozmaren), `ojosGrandes`, `caraMarcada` y `caraClara` (el ángel, Mira, Ysolde).
  - hornear_b: la hoja alzada (`hojaAlta`) sale y vuelve a la alzada en golpe, muerte y especial (`HOJA_B9=1`); el verdugo jefe con el
    brazo abierto y la cuchilla alzada (`estFn` con `apunta`, `sostener`, `topeEn`; `VERDUGO_B9=1`); el conjuro de la bruja, el
    cultista, el brujo diablillo, la hechicera, la abadesa y cine_mira por claves desde y hasta el reposo (`LANZAR_B9=1`); el ángel
    con la cabeza alzada (`ANGEL_B9=1`); el sediento erguido (`SEDIENTO_B9=1`); calibración (`CAL_B9=1`).
  - hornear_bestias: rampas propias por bestia (`rampas`, `__rampasB9`; `RELICARIO_B9`, `ESCORPION_B9`), dedos separados de la mano
    (`MANO_B9`), juntas del escorpión y su moteado (`granoCap`, `__granoCapB9`), Thor con menos grano (`THOR_B9`, también el tope de
    exposición de thor_4). Arreglo: el `grano` y el `relieve` de META_EXTRA ya no los pisaba un undefined.
  - **Segunda vuelta** (el coordinador):
    - **El grano fino** (todos los humanoides comunes, jefes y gente; los héroes no): el ruido pegado al cuerpo va en el alfa del pase
      de luz (`uGrTodo`) y `componer` lo suma después de suavizar, sin que `sinSueltos` lo borre (`granoFijo`). Sumarlo a la luz se perdía
      en el suavizado y la rampa. `GRANO_TODO` (1,1 por omisión), `GRANO_B9=1` o `__granoTodoNo` lo apagan. Los cuerpos con `vetasLuz`
      siguen con su grano propio.
    - **La luz del caído** (`luz_morir.json`, `pd.luzMorir`, `MUERTE_B9=1`, `__muerteOscura`): medido sin lo rojo, el B tendido quedaba
      10 a 75 % más oscuro que el sprite aunque se saque el charco (no era solo la sangre). La exposición sube de a poco a lo largo de
      la muerte hasta el factor de la tabla (r^1,8 de lo medido, tope 2).
    - **Ozmaren a la talla del sprite**: erguido (porte nuevo, `OZ_B9=1` el agazapado), piernas largas (`cuerpo.piernasK`: los muslos
      más largos y el cuerpo alzado lo que crecen; la zancada se mide con ellas), el cuerpo entero un 8 % más grande
      (`cuerpo.escalaB10`), el torso sin agrandar (`spine_01` 1), la cabeza 1,38, los brazos abiertos con las cadenas, hombreras
      chicas, cuernos más cortos. La zancada de su meta (`zb.caminar`) pasa de 117,5 a 152,5.
      Tercera vuelta: cintura y panza angostas (`cuerpo.cintura`, el ancho de `spine`/`pelvis` por alto, sin barril), piernas más
      finas (`cuerpo.piernaGrosor` 0,68), un solo par de brazos con las cadenas en las manos (`cuerpo.unPar`), brazos y hombreras
      más finos (grosor 1,15, hombreras 0,85), alas abiertas a lo ancho y atrás (`alza` 0), la piel al rojo del sprite
      (`jf_piel_ozmaren` en materiales.json, sin las placas de luz) y la exposición mínima 1 (`OZ_B10=1` la calibración de la
      segunda vuelta; `antesB10` sigue volviendo a B9). Cuarta vuelta: joroba y hombros arriba (porte `pecho` 26, `hombros` 10,
      `adelante` 18; `OZ_B10=1` el porte de la tercera), hombros anchos y brazos largos (`escalaHueso` de clavícula 1,15, brazo
      1,1 y antebrazo 1,32), sin brazales, los cuernos un 30 % más chicos (`cuerpo.cuernoK` 0,7), el costillar como costillas de
      hueso con la brasa entre una y otra, los ojos rasgados en su cuenca y la boca oscura (`cuerpo.costillarSprite`,
      `cuerpo.ojosSprite`), las pezuñas hendidas, las llamas de los hombros más chicas y, de espaldas, las alas bajas
      (`alas.bajaAtras` 0,5). El porte acepta además `estira` (el codo estirado), probado y descartado para él.
    - **Escarchado rehecho**: pelaje claro con grano y escarcha, pelo y barba blancos en mechones (`melenaK`, `mechones`), sin capa ni
      hombreras de piel, el pantalón gris oscuro.
    - **Verdugo jefe**: el lanzar mezclado con el reposo en el amague (`calmar`), así la cuchilla alzada no se mece.
  - Flojo: ver el informe de B10.

## El prólogo pintado de la intro (12 dic 2026, rama `movimiento`)

Pedido: subir el drama de la intro con láminas pintadas donde el motor no llega (lo que pasó antes del valle), sin quitar las
tomas del motor que funcionan.

- **Qué hace** (`ui/intro_laminas.ts`, `tomaLamina`; las tomas se insertan en `GUION_INTRO` y `GUION_INTRO_CORTA` de
  `ui/cine_intro.ts` con `conPrologo`): cinco láminas como tomas del director sin zona. La lámina (480 x 270) se pega a un número
  entero de puntos del aparato por punto, la más chica que cubre el ancho y el alto de entre las franjas (x3 a 720, x4 a 1080, x3
  en el teléfono a 3 puntos), y se corre despacio a puntos enteros hacia su lado (paneo lento, nunca suavizada; lo que queda
  debajo de las franjas no se ve, así el canto nunca asoma). Encima un velo que respira, brasas de pixel del tamaño de un punto de
  la lámina que suben (o caen en la primera y la última), el texto en la letra gótica de la franja (el director) y fundidos a negro.
  Cada una con su sonido de `CINE` (sub y brasa que vuela, el golpe del martillo con la campana grave, el canto del alba, el
  zumbido, los latidos).
- **Dónde va**: la intro entera ("Ver la intro"): 1, 2 y 3 antes del valle (la primera brasa, los cinco sellos, las siete voces),
  4 antes de que el cielo se abra (Vesperio que canta de noche: sigue a «juraron no cantar nunca de noche») y 5 antes de «Tú también
  la tienes» (la astilla en el pecho del que dormía). 24,4 s; la intro pasa de 85,7 a 110,1 s. La corta de la primera vez: 1, 2 (con
  el texto de los sellos y las voces juntos, `SELLOS_CORTO`) y 4 antes del cielo, 5 entre la brasa que cae y el pozo: 17,8 s (unos
  37 s en total).
- **Clic pasa la lámina** (`clicPasa` en la Toma; `tomaQuePasa` del director, el gancho en el caso 'cine' de main.ts): clic, toque,
  espacio o Enter en una lámina van a su fundido de salida (otro clic, al final); Esc salta la película entera como siempre. Fuera
  de las láminas el clic salta como antes. En las láminas la pista dice «Clic para seguir, Esc para saltar» («Toca para seguir» en
  el táctil) y va en la franja de arriba (abajo el texto de dos renglones llega al borde). **`__introSinLaminas`** las omite (la
  intro de antes). `__laminaIntro()` dice escala, tamaño y corrimiento de lo último pegado.
- **Textos nuevos** (`PROLOGO` y `SELLOS_CORTO` en `ui/intro_laminas.ts`, esperan que Rick los lea): «Arriba tiene sed Aun-Saar, el
  Dios Sediento. Hace mil inviernos, su sed cayó como una brasa.» «Los primeros hermanos de Santa Oria la partieron en cinco
  pedazos, cinco sellos.» «Y pusieron siete voces a cantarles, por si alguna se cansa.» «Pero Vesperio, el del coro, cantó de noche.
  Y su canto le mostró el camino a la segunda brasa.» «Al caer en el claustro soltó una astilla, y la astilla buscó a alguien que
  dormía.» Corta: «Los primeros hermanos de Santa Oria la partieron en cinco sellos, y siete voces les cantan.» Con su inglés.
- **Las imágenes** (`juego/hornear/laminas_intro_hf.py`, grok-imagine 16:9 de Higgsfield como las cartas de acto, la clave la pone
  el proxy): 6 pedidas, una por lámina y otra de la primera (la cara del dios tenía ojos cerrados; la que quedó es de mármol con
  grietas de oro, una cicatriz de vacío negro donde van los ojos y los labios secos). Originales en `/tmp/requiem-pruebas/intro_hf`.
  `juego/hornear/laminas_intro.py [n=k]` las pasa a pixel: 480 x 270, 48 colores (40 de la imagen con k-medias y 8 del acento de
  brasa), trama Bayer solo donde el tono cambia despacio (AMP 18: con 11 el haz de luna salía en manchas planas), sin pérdida, 55 a
  71 KB cada una. Salen en `juego/public/assets/portada/intro/` y en `juego/public_prueba/mov/extra/portada/intro/` (`raizDe` de
  `portada.ts` manda `intro/` a la prueba). `capa_extra.py` ahora copia `carga`, `jefes`, `clases` e `intro` (antes borraba la
  carpeta y solo volvía a poner `carga`: los retratos y el arte de clases se perdían al correrlo).
- **Pruebas**: `t1403_intro_laminas.cjs [pc|pc1080|movil]` (la primera vez de verdad: empieza en la lámina 1 cargada y a puntos
  enteros, clic, toque y Enter pasan sin salir de la película, fuera de las láminas el clic salta, Esc en una lámina salta todo y
  `__introSinLaminas`), capturas en `/tmp/requiem-pruebas/intro_laminas/flujo/<vista>`. Las láminas por toma con
  `LAMINA=1 SOLO=lamina_1,... t1401_intro.cjs` (en `/tmp/requiem-pruebas/intro2/lam_<vista>`, copias en
  `/tmp/requiem-pruebas/intro_laminas/lamina_<vista>.png`).

## El cierre del acto 3 en 3D (2 ene 2027)

**La idea, en una frase: les devuelven una sola mañana, y nadie la usa para nada grande.** El tambor que sonó todo el acto se calla a mitad del toque (largo, corto, largo, y el corto no llega), y recién ahí se nota que sonaba. El río se va de la ciudad, los de esa noche tienen un minuto de día, y cada uno
hace una cosa chica: una apaga el farol que prendía, otra cierra la puerta que la tuvo afuera, el que no soltaba los palos los deja sobre el cuero, el carcelero y el preso guardan un banco entre los dos. Pasa una sábana por delante y ya no están. Los vivos llegan un minuto tarde, cae algo blanco, y el que lo escribe todo no sabe qué
palabra poner. Lo que suena lejos ya no es el tambor. Dos frases habladas en toda la película («Gracias. Van tres.» y «¿Y esto cómo se llama?»), y esperan que Rick las lea. Las seis líneas de `PELICULA[3]` siguen en el Libro: no se contradicen.

**Cambia según lo que uno hizo, y no lo dice** (`loQueHizo`, cierre_acto3.ts, solo lee la partida). Al que nadie le quitó lo suyo lo encuentra el sol todavía de agua, en lo mismo de todas las noches, y lo seca.

| lo que hizo | si sí | si no |
|---|---|---|
| la tranca, la viga, el tambor, la llave (`hundida3d.hecho`) | cada uno hace su cosa, con la ciudad pintada alrededor | la madre con la frente en la puerta (queda la mano mojada), la farolera que no llega a la mecha, los palos que caen solos, el guardia de rodillas al lado de la llave, que ahora se ve |
| los seis | la fila entera mira para el río desde la azotea | los que falten no están |
| le preguntó a Nahue (`palacio3d.fin`) | el río se va porque ella se lo lleva puesto, sin darse vuelta | se va solo |
| los nombres del barro (`visto3d`) | una luz en el agua por cada nombre, y la nieve apaga dos | el agua sin nada |
| la campana de Ixel (`misiones.m3_ixel`) | cuelga en la barca, y zumba sola con cada paso | no está |
| los hijos del Vientre (`vientre3d.paridos`) | están detrás de él, levantan la cabeza cuando el golpe no vuelve, y al final ponen las manos para agarrar la nieve | no hay nadie |

| toma | segundos | dónde |
|---|---|---|
| `ultimo`, el héroe de frente y ella caída detrás | 8,2 | el Vientre |
| `cuero`, el Gran Tambor de la Selva sin nadie que le pegue, tres segundos de nada, y un pájaro | 9,6 | un pedazo de selva aparte |
| `seco`, la cola de encaje calzada abajo y la ciudad que se pinta | 8,8 | las Calles |
| `farol`, `puerta`, `palos`, `banco` | 3,9 · 4,3 · 4,1 · 4,5 | donde vive cada uno |
| `nadie`, la sábana, y Vesperio, que estaba | 7,6 | la azotea de la esquina |
| `rio`, Oyá, Ixel y la hija de alguien | 12,6 | el pie de la calzada |
| la última (`Marca3`), el copo que se apaga en el pecho, el aliento, otra vez eso, y la cámara que sube | 6 + 3,5 | el Vientre |

| archivo | qué tiene |
|---|---|
| `mundo3d/cierre_acto3.ts` | las tomas, lo que cambia, el paso del cierre, `repasaCierre` (desde el Libro, sin el Vientre) |
| `mundo3d/cine_alba.ts` | la tierra (`a3_alba`): las Calles de verdad (`vistela`) con el sol de la mañana y la nube (`Hora`), y lo tallado para la película (`Cosas`) |
| `mundo3d/cine_gente3.ts` | `Figura` (uno de esa noche mandado por la toma) y cada cosa chica, escrita como los gestos de `noche_gestos.ts` |
| `mundo3d/foco3d.ts` | **el desenfoque, para cualquier toma**: `enfoca().pon(pintor, camara, celdas, cuanto)`. Dos láminas, lo nítido no se toca |
| `hornear/sonido/peli3.py`, `acto1/sonido/pe.bin` | los 23 sonidos (banco `pe3`). `SAL=<carpeta>` los deja en wav |

**Cómo entra.** `cierres3d.ts` ya la sabe (acto 3): al morir la Madre la pide main.ts igual que las otras dos, no hay que enganchar nada más. A mano, `__cierre3.corre('todo' | 'nada')` la corre donde uno esté en el Vientre, sin pelea. Desde el Libro, «Cierre del acto 3» la vuelve a pasar filmada en el mundo. `__sinCierre3`
vuelve a la de antes, `__sinFoco3` le saca el desenfoque.

**Probarla.**
```
HIZO=todo|nada|puerta,campana node juego/herramientas/acto3d/cierre3.cjs /tmp/x.jpg '{"w":450,"h":253,"cols":2,"tomas":[{"i":"rio","ts":[5,9.9]},{"i":"marca","ts":[3]}]}'   # láminas, con turno.sh nav. QS=movil=1, QUIEN=templario. "video": "x.mp4" la graba cuadro a cuadro
SOLO=corre,salta,repasa node juego/herramientas/acto3d/cierre3_pagina.cjs /tmp/carpeta [pc|movil|parado]      # la página de verdad: entera, saltándola, y desde el Libro, con los tirones contados
```

**Lo que se aprendió.**
- **El silencio se escribe antes.** El toque se corta a la mitad (falta el corto): el oído lo espera, y por eso se nota. Medido en la mezcla: 2,8 s por debajo de -48 dB (del segundo 4,3 al 7,1 de la toma), los dos últimos en cero de verdad, sin una cama ni una gota. Hay que callar también el ambiente de la tierra donde uno está: `entorno(j, dt, 0)` en cada cuadro.
- **Irse no lleva efecto.** Se probó pensarlo con luz y con agua: con la sábana que tapa el cuadro entero alcanza, y da más impresión. El único que queda es el que nadie había visto.
- **La misma toma dos veces, con la gente y sin ella**, cuenta más que una toma nueva. La versión del que no hizo nada no es una película más corta: es la misma, y se nota lo que falta.
- **Lo que mira para el río mira para uno.** La ciudad solo tiene las caras que ve el juego (sur y este): la cámara siempre mira para el norte o el oeste, y la gente, que mira para el agua, queda de frente.
- Una toma de cerca con sol rasante necesita que el sol venga un poco de donde está la cámara (`rumbo` 158 a 172): con el del amanecer de verdad las caras y las paredes quedan en sombra. Cada toma tiene su hora, y no se nota.
- Un copo o una chispa pegada al lente es un cuadrado: se sortean a más de cinco celdas. Y el aliento en la boca de una nena de lejos es un barbijo: va corrido para un costado y casi nada.
- El primer cuadro de cada toma se pinta en negro mientras se arma la tierra (`calienta`): así la tarjeta arma sus programas ahí y no en un corte.
- Un cuerpo de la gente se agarra con `Figura` y `Rig` aunque no sea de esa noche (la nena es `al2_nina`, los hijos `hombre_cienaga`, que no tiene dedos: `noche_rig.ts` ya lo aguanta).

**Lo medido.** 63,6 s las nueve tomas y 9,5 la última, que ya vuelve al juego: 73 en total. La tierra se arma en 3,2 a 5,1 s en la nube cargada (lo que dura el negro, con los aros del tambor encima). Los sonidos pesan 877 KB. En modo teléfono, por toma: las de cerca piden de 185 a 211 llamadas y de 353 a 363
mil triángulos (lo que pide la ciudad jugando), el banco 288 y 525, y las abiertas de 340 a 390 y de 730 a 810 (la de la mañana lleva después menos gente y sin su sombra). Ningún programa pasa de 9 texturas ni de 16 varyings y ninguno falla al enlazar (`{"mide": 1}` en `cierre3.cjs`, `QS=movil=1`). `circulos.py`, 0.

**Flojo.** La nube pinta sin tarjeta y va a dos cuadros por segundo: en la página de verdad, en las tomas de cerca ningún cuadro se sale de los demás, pero en las dos primeras de la ciudad sí, y falta verla en un iPhone y en un PC. Se miró solo con la arcanista: con los otros cuatro falta. En la página de verdad se probó en PC (entera hasta la última toma, saltándola, y desde el Libro hasta el banco), y el teléfono, parado y acostado, solo en el banco de pruebas. No quedó grabada: con la máquina cargada iba a dos segundos por cuadro (`"video"` en `cierre3.cjs` la graba). Nadie oyó los sonidos, solo se midieron. La cara de la farolera es la de siempre, hecha para verse de lejos, y es la más floja de las de cerca. El cuero sigue con la pintura de
revoque de la Selva, que tira a musgo. El hocico del perro y la cabeza del niño quedan fuera de foco delante de la puerta. La primera y la última toma dependen de cómo termine vestido el Vientre (`ubica` corre al héroe para el sur del chorro, y `rumbo` la deja a ella siempre detrás). El que ya vio la ciudad de noche la reconoce, pero nadie que no sepa nada la miró todavía.

### Segunda mano (2 ene 2027): de lejos se entendía, de cerca eran muñecos

Alguien que no sabía nada la miró: «quien vea solo la que no hiciste nada no sabrá qué falta», «la farolera es un muñeco de tubos», «el pájaro es una bola de plástico», «el héroe tiene la misma cara en los dos finales». El orden, el silencio, las dos líneas y los sonidos son los mismos. Las tomas nuevas entran en el lugar de las viejas
(`renueva`, cine_tomas3.ts). `__cierre3Primera = true` antes de que empiece vuelve a las de la primera mano.

**La idea que lo ordena: las dos versiones son la misma toma hasta el segundo en que llega el sol.** Al que nadie le quitó lo suyo también se lo ve de carne y a color, con la ciudad acordándose alrededor, a punto de terminar su cosa chica. Ahí le da el sol por un costado, lo vuelve agua delante de uno, y el agua se viene abajo. Queda lo que tenía en la mano.

| toma | si se lo quitó | si no |
|---|---|---|
| `seco` | la ciudad pintada y la fila arriba | se pinta dos segundos, con todos en la azotea, y el río se lleva hasta eso |
| `farol` | tapa la llama, sopla, y la cara se le va para el sol | la misma mano, el mismo aire, y el sol llega antes que el soplido. El farol queda prendido de día. Es el de la calle forjado otra vez por encima (chapa a martillo, hollín, remaches, la cera de todas las noches) |
| `puerta` | a la altura de los ojos del niño: de ella se ve lo que ve él. La cierra, deja la palma en la madera, y baja la mano a buscar la suya: se agarran | las dos manos no llegan a tocarse. En la puerta queda la de ella, mojada, que chorrea y se seca |
| `palos` | ella con la oreja en el tambor, él los deja y la busca con los ojos | los palos caen solos |
| `banco` | el guardia llega primero y aguanta el peso hasta que el otro, con la cadena, da los dos pasos que le faltan. La bajan a la vez, y se miran | el guardia por fin encuentra las llaves. Quedan las llaves al sol |
| `nadie` | | se vuelven agua antes de que pase la sábana. Detrás quedan las manchas en el piso, el juguete del niño y el perro, de agua, esperando al lado de Vesperio |
| la última | al héroe se le llena el pecho, suelta el aire largo y el arma se le baja | lo blanco le cae en la palma, cierra la mano, aprieta y no mira, ni con el segundo paso |

| archivo | qué tiene |
|---|---|
| `cine_tomas3.ts` | las siete tomas y lo tallado para ellas (la hoja de la puerta de cerca, la rama, la mecha, las llaves, el juguete). `Nuevo.recuerda` es el recuerdo que viene y se va, `Nuevo.pierde` el sol que vuelve agua a uno |
| `cine_gestos3.ts` | el banco entre dos (`puntas`, los pies clavados con `pisa`, lo que hace el peso con `pesa`), la llave, la mano del niño |
| `cine_agua3.ts` | `Moja` (gotas, golpe y charco), `ManoMojada` (la mano en la madera), `LlamaCerca` (una llama de mecha para verla de cerca), `CueroCerca` (el cuero del tambor a un brazo, con una mano pintada fuera de foco) |
| `gesto_final3.ts` | el gesto del héroe, encima de lo que haga, para los cinco esqueletos: hacia dónde va cada tramo del brazo, cuánto cierran los dedos, hombros, pecho, cabeza y párpados |
| `petirrojo3d.ts`, `petirrojo.c3d`, `cuerpos/petirrojo.py` | **el petirrojo**, para quien lo necesite: `Petirrojo.trae(M)`, `manda(dt, 'picotea', t)` o `vive(dt)`. Posado, escucha, picotea, salta, canta, sacude, vuela, despega, aterriza y **helado** (tieso, hecho una bola, con agujas de hielo: `escarcha = 1`). 16 cm de verdad; el origen es donde apoya |
| `cine_farolera.c3d`, `cuerpos/cine_farolera.py` | un cuerpo de plano cerca que son dos: la farolera entera (grupo 1) y **la doble de manos** de la madre (grupo 2, de espaldas y sin cara). Con el movimiento de la toma hecho en el taller, tela incluida. `Figura` lo acepta porque su nombre empieza con `cine_` |

**Lo que se aprendió.**
- **Una pérdida se entiende si se interrumpe algo.** Ver a alguien que ya no está no dice nada. Verlo tomar aire para soplar y que no llegue, sí.
- **Una doble de manos**, como en el cine: nadie le pide la cara a quien se filma de espaldas, y una sola malla buena alcanzó para dos mujeres.
- **Una cabeza cortada por el cuello parece un descuido.** Cortada por debajo del hombro, con la cámara a la altura del niño, es lo que ve él. El niño de la película mide seis años (`talla` 0,9).
- Lo que se pinta a cuadros para verlo desde arriba, a un brazo son cuadros de una cuarta. Para esa toma se dibuja otra vez, sin foco desde el dibujo, y sin dejar hondura: el desenfoque se lo lleva al fondo solo.
- La herida de los cuerpos (`HERIDA`) sin usar queda en el cero del cuerpo. En la gente ahí no hay nada, en un pájaro posado están las patas, y las ponía al rojo.
- Adentro de una capucha no se recorta la cara (`tapa_craneo`): de arriba no se nota, de cerca queda un agujero al lado de la boca.
- Lo lechoso era el desenfoque: el agua no deja hondura escrita, y la tomaba por la pared de atrás. Se dibuja después del desenfoque (`renderOrder` 9995, `transparent` sin mezclar).
- Las «dos bolas» eran la pintura gastada de la puerta, tallada como dos lentejas que de arriba se leen y de costado flotan. La película trae su propia hoja.
- El sol bajo entra por el este y deja la puerta en negro: para una toma de frente, `rumbo` cerca de 200 (viene del sur).
- Un pájaro posado en algo que no se mueve no pesa: la rama es un resorte (`cede`) y cabecea con cada picotazo.
- Plumas: cada punto de la pluma con los pesos del sitio donde está, no los de su raíz. Con los de la raíz, al bajar la cabeza las del cuello se metían en el pecho y quedaba pelado.

**Retoques de paso**: la niña del tambor tiene ojos, cejas y boca de verdad (`rasgos` en `noche_gente.py`: pintados en una cara de pocos puntos no se leían), el niño de la noche ya no tiene cuernos de pelo (y su pelo también se vuelve agua: estaba marcado como metal) y el guardia lleva su casco de mosaico (`noche_gente.py`). «Hiciste lo suficiente» (`suelta`) es haberles quitado lo suyo a cuatro de los seis: con eso el héroe suelta el aire, con menos cierra la mano.

**Probarla.** En las láminas, `{"i": "marca", "ts": [3], "js": "HI(1)"}` y `HI(0)` muestran los dos gestos del héroe con cualquiera (`QUIEN=`), y `"video"` graba también la última toma.
En la página, `cierre3_pagina.cjs` dice ahora en qué segundo fue el peor cuadro, y con `RAPIDO=1` pasa de una foto a la otra sin saltarse las tomas de cerca.

**Lo probado.** En el banco, las siete tomas en las dos versiones, y el gesto con los cinco héroes en los dos finales con la pantalla acostada; parada, con cuatro (falta la arcanista): ahí el cuadro se corre para que el puño entre (`encuadra`). En la página de verdad, sin errores y de vuelta al juego: el monje en PC, el alquimista en el teléfono acostado, el templario y la cazadora en el
teléfono parado (pasando de una toma a la otra, no de corrido), y desde el Libro con la cazadora. Saltándola, con la arcanista, el monje, el templario y la cazadora: al monje, que se sienta, la cámara lo dejaba afuera del cuadro, y ahora se lo mide otra vez en el negro. En la película del acto 2 queda igual que antes. Grabadas enteras con sus sonidos las dos, con la arcanista (73 s, 12 cuadros por segundo). En modo teléfono las tomas de cerca piden de 194 a 210 llamadas y de 321 a 395 mil triángulos, las abiertas hasta 354 y 705, y ningún programa pasa de 9 texturas. El peor tirón del
cuero es el primer cuadro, en el negro, y el de la última toma llega cuando la cámara ya está subiendo.

**Flojo.** Sigue sin verse en un iPhone ni con una tarjeta de verdad, y nadie oyó nada. Cuando la madre apoya la mano en la puerta la tapa su propia manga: se ve el brazo, no la palma. La arcanista no tiene párpados que se muevan: a ella el final le cambia el cuerpo y no la cara. El pelo del niño en carne sigue siendo un casquete con mechones. Al caerse, el agua
se va desde la cabeza, y por tres cuadros queda un cuerpo sin ella. `cine_farolera.c3d` pesa 1,4 MB, el más pesado de la película. Las películas grabadas son para revisar, no para mostrar.
