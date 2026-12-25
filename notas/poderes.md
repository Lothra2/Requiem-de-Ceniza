# Poderes, armas vivas, efectos y su orden en el mundo

## Armas vivas, cofres, poderes y siluetas

- **Armas vivas** (`juego/src/render/arma_viva.ts`, rehechas el 18 nov 2026: antes cada elemento era la misma llama de
  Doom teñida, tapaba la hoja, se pintaba encima del héroe de espaldas y se apagaba justo al pegar). Todo va sobre el
  **tramo vivo** que arma el motor (`filoDe` en `cuerpo.ts`: la hoja, la cabeza del hacha o la maza, el remate del báculo,
  la gema de la varita), que el pintor guarda en `hoja[5..8]` junto con la **máscara** de tramos que se ven (`hoja[4]`,
  `motor/hoja.ts`): lo que pasa por detrás del cuerpo no se dibuja. Capas: el filo encendido a puntos enteros (con su
  latido por elemento), la forma del elemento (fuego y sombra: la llama de Doom en una grilla fija por portador,
  `armaArdeViva` en `fuego_especial.ts`, donde solo cambia dónde nace el calor, así sigue viva en el golpe y deja su cola;
  escarcha: cristales en el filo, vaho que cae y destellos; rayo: arcos quebrados por el filo, a tierra y chispas; veneno:
  perlas que corren, gota que se junta y cae, miasma y burbujas; luz: runas y estrella en la punta; sangre: latido y
  goteo), lo que suelta en el vuelo (queda atrás en el mundo), el estallido al conectar (`golpeVivo`, lo pide
  `danar` con `golpesVivos`, solo visual) y la luz en la hoja (`luzViva`, la lee `luces.ts`: contenida quieto, entera
  pegando, y un fogonazo corto en el blanco). El arco del golpe (`estelaArma`) toma la materia del elemento
  (`estiloEstela`). Los cetros, báculos y varitas llevan un orbe con volumen (canto oscuro, núcleo corrido a la luz,
  brillo duro, motas por delante y por detrás). Los enemigos encantados, campeones, únicos y jefes con arma de elemento
  la llevan también (`elemMonstruo`, más contenida, sin luz, seis a la vez como mucho). Las únicas y legendarias sin
  `vivo` toman el elemento de su daño elemental más alto (`vivoPorStats` en `heroe.ts`, solo visual) o el brillo de filo.
  Prueba: `t870_armas_vivas.cjs <clase> <fam,...> [etiqueta]` (`ELEMS`, `DIRS`, `BLANCO=1` pega a un zombi) y las láminas
  con `t870_lamina.py` en `/tmp/requiem-pruebas/armas`. `__sinDerrame`, `__sinLlamaArma` y `__sinVivaMonstruos` apagan
  partes para comparar.
- **En marcha** (Rick, 19 nov 2026: el veneno no dejaba nada al correr): veneno y sangre chorrean por lo barrido mientras
  se camina o corre (gotas con la inercia del paso que caen y dejan mancha de 2,8 a 3,4 s, y el veneno su estela de
  miasma); la gota de la punta sigue juntándose aunque la hoja se mezca. Probar con `recalc(j)` tras poner `arma.vivo`.
- **Lo que sueltan las armas en el orden** (`derramesDelMundo` y `moverDerrames` en `arma_viva.ts`): cada gota, miasma o
  chispa entra en la lista de pintado con la fila de suelo que tiene debajo (`piso/8`), las manchas con lo plano. Antes iban
  encima de todo y se veían sobre las rocas de delante (Rick, 19 nov 2026). El muñeco sigue con `dibujarDerrames`.
- **Objetos en cubetas** (`objetosVisibles` en `escena.ts`): 8 x 8 casillas, solo las que ve la pantalla; los rasgos del
  nombre (mece, cuelga, blanda) se calculan una vez por objeto (`flagsObj`). `__sinCubetas` para comparar.
- **Recoger equipo** (`prefsRecoger` en `mundo.ts`, Opciones): por omisión el equipo solo con clic, como en Diablo; solos
  van el oro, las pociones y lo consumible. Al ir por una poción el héroe se llevaba lo que pisaba.
- **Huellas del héroe** (`pisadaNueva` en `ambiente.ts`): del mismo esqueleto con que se pinta (`esqueleto` del motor), el
  pie que apoya en el cuadro que se ve (`pisadaHeroe`, lo deja escena.ts con el rumbo real y el pie clavado): una huella
  por paso, en el talón y la punta de ese pie. Antes salían cada 0,46 casillas (tres veces más seguidas que los pasos) a
  un costado fijo. `__huellaVieja` vuelve a lo de antes, `__huellasArr` para las pruebas.
- **Cofres**: se abren con sus propios cuadros (`abriendo`), nunca con un efecto que traiga otro cofre. La luz
  (`luzCofre` en `escena.ts`) se dibuja con el cofre en el orden de fondo: el héroe parado delante la tapa.
- **Grano de los efectos**: `dibujarPfx` no agranda un efecto a más de 2 puntos de pantalla por punto del dibujo. No
  subir ese tope: a 3 o 4 salen bloques gruesos que tapan todo.
- **Siluetas de los exteriores** (`exterior` en `zona.ts`): ensenadas, penínsulas y macizos con azar propio por zona.
  Nada de rectángulos. Después de tocarla correr `conectividad.cjs 20` y `t370_zonas`.

- **Auditoría de poderes**: `node juego/herramientas/t760_auditoria_poderes.cjs <clase>` lanza cada habilidad contra
  tres zombis pegados (las trampas en un sitio libre que pisan a los 0,55 s, con cadáveres a mano para las invocaciones), en campo abierto, cinco cuadros (0,15 a 1,1 s), y `python3 juego/herramientas/t760_lamina.py
  <clase> [carpeta]` arma la lámina en `/tmp/requiem-pruebas/pa` (`SALIDA=` otra carpeta, `SOLO=a,b` solo esos). Antes de
  cada poder despeja lo de alrededor: objetos a 12 casillas, los monstruos de la zona, el perro, el remolino de polvo del
  ambiente (`__sinAmbientePfx`) y el piso que arde (`__apagarSuelos`). Hasta el 19 nov 2026 el fuego de un poder pasaba
  al siguiente (el piso que ardía de la tanda anterior) y Thor se paraba delante de todo: las láminas engañaban. Importar
  un módulo desde la prueba da otra copia si Vite ya lo recargó: los ganchos van por `window`. No correr otras pruebas a
  la vez: se pisan.
- **Poderes en vivo** (`render/poderes_vivos.ts`, Rick, 19 nov 2026: "un rayo de nivel 12 que no funciona bien, la
  combustión de fuego podría verse mejor"). `__sinPoderesVivos` vuelve al dibujo de antes.
  - **Rayo saltarín y Arco voltaico** (`cadena` en `mundo.ts`): salta de a uno cada 0,06 s (`seguirCadenas`, antes todos
    en el mismo cuadro), el primer blanco a no más de 13 casillas del héroe (`ALCANCE_CADENA`) y siempre a la vista, el
    siguiente a 6 del anterior; si el que iba a recibir murió en el medio busca otro. Sin nadie a tiro el rayo cae a tierra
    donde se apuntó (hasta 7 casillas, cortado por el muro): antes no salía nada y el maná se iba igual. Cada arco
    (`arco_cadena`, `arcoCadena`) sigue a los dos cuerpos mientras dura (`de` y `a`, los mueve `actualizar`) y se dibuja
    como relámpago de pixel (`dibujarArcos`): rama principal por desplazamiento del punto medio, una hebra al lado y 2 a 4
    bifurcaciones, rasterizado a puntos enteros en un solo camino por capa (halo, cuerpo, núcleo blanco), se vuelve a
    quebrar 24 veces por segundo, nace grueso, se apaga a tirones y pega con una estrella de pixel. El estallido horneado
    (`impacto_rayo`) solo en el primero: en cada salto tapaba el arco con una bola blanca. Suena un chasquido por salto.
  - **El relámpago que cae** (`efecto(j, 'relampago', ...)`: Tempestad, Furia del firmamento y otros) trae además un rayo
    de pixel que baja del cielo (`arco_cadena` con `cielo`, `za` 230 a 290). Las novas de rayo (Latido galvánico) tiran
    un arco a cada uno que tocan.
  - **Combustión** (`combustion`): el efecto `combustion` dura 2,4 s y el área de daño cae a los 0,2 s (`caida`, con
    `quemar` que deja la marca quemada y `congela` 0,05 s de golpe). Antes era el anillo de fuego del piso
    (`fx_anillo_fuego`), que tardaba casi 4 s y no se leía como estallido. Ahora: implosión (40 motas con su raya que
    acuden en espiral, el punto que se enciende, el aire que tiembla y un anillo que se cierra en el piso), fogonazo y
    onda de pixel en el aire, una bola de pixel en racimo de bocanadas (cinco capas de rojo oscuro a blanco que se
    enfrían de adentro hacia afuera, `disco` con el borde que hierve), la bola de fuego de Doom (`bolaFuego` en
    `fuego_especial.ts`, un disco de fuente que crece 0,1 s, se alimenta hasta 0,24 s y sube en humo; cuatro a la vez
    como mucho, dos en táctil), humo oscuro, brasas (`chispasLibres` de energia.ts) y pedazos de piso que rebotan
    (`itemsPoderes`, en el orden del mundo), el piso que sigue ardiendo (`prender`) y la luz (`luzCombustion`: crece con
    la implosión, golpe y se apaga con el fuego). El sonido de lanzar es `fuego_lanzar` y la explosión suena al caer.
  - **El aire que tiembla** (`calima`): copia lo ya pintado a un lienzo de la rueda (nunca la pantalla sobre sí misma) y lo
    vuelve a pegar en tiras de 2 puntos corridas por una onda. No en táctil. `__sinCalima` lo apaga.
  - Pruebas: `node juego/herramientas/t970_poderes_cerca.cjs <etiqueta> [rayo,suelo,combustion,hab:<id>]` (reloj del
    juego controlado, cuadro a cuadro: el rayo contra seis zombis regados, el rayo a tierra, la combustión sobre tres;
    `VIEJO=1` el dibujo de antes, `CLASE=` para otra clase) y `python3 juego/herramientas/t970_lamina.py <etiqueta>
    [otra]` (`/tmp/requiem-pruebas/poderes/cerca`, al doble). Con el reloj quieto el héroe sale como silueta blanca (el
    pintor espera temporizadores): es de la prueba. Costo: `t971_poderes_fps.cjs [ids]` lanza el poder cada 0,35 s con doce
    zombis, con y sin lo nuevo (en la nube la diferencia queda dentro del ruido, los arcos cuestan 0,1 a 0,3 ms).
  - **La materia de cada poder** (segunda pasada, Rick, 19 nov 2026: "cada poder tiene que verse increíble"; la sangre
    del berserker, el cuerpo a cuerpo y los proyectiles chicos no dejaban casi nada después del golpe). mundo.ts anota de
    qué poder es cada cosa, solo para el dibujo y sin guardar nada: `habEnCurso` (lo pone `resolverHabilidad`, el final
    de la carga y el salto, el remolino, cada proyectil y cada área, que lleva `hab`) llega a `efecto` (`e.hab`, `e.de`) y
    a `danar`, que deja cada golpe del héroe con un poder en `j.golpesPoder` (sitio, rumbo, crítico, si mata, si el blanco
    sangra hueso). `seguirMateria` en poderes_vivos.ts los consume y suelta la materia del elemento: sangre en abanico con
    gotas que caen y manchan (`ponerMancha`, forma gota) y pedazos que rebotan, el tajo en media luna del color del poder
    (cuerpo que tapa y filo blanco sumado, los golpes de un combo alternan el lado), chispas de acero, astillas de flecha,
    de hueso, de hielo y de vidrio (giran y destellan), el reventón de pixel del proyectil (`puf`, cinco capas por elemento
    que se enfrían de adentro afuera), estrellas de pixel, el haz de luz que baja con su runa, espinas, púas de hueso y de
    hielo que brotan (`puas`), la ola de sangre (`ola`, cresta que corre partida por delante y por detrás del héroe y suelta
    gotas), fuentes de sangre, remolinos de viento, grietas en el piso que brillan mientras están frescas (lava, sangre,
    rayo) y polvo. La Sangría y la Ejecución beben: hilos de sangre que vuelven al héroe. La carga y el salto dejan polvo
    (el Torrente un reguero de sangre) y al llegar rajan el piso con un golpe seco de cámara (`patada`, lo baja
    `acc.temblor`). Los frascos del alquimista estallan en vidrio con lo que traían. Los proyectiles chicos llevan cabeza
    viva (`cabezaFuego` en racimo de pixel con su cola, `cabezaRayo` que chisporrotea y pica el piso, `cabezaHielo` que
    destella) y sueltan brasas, escarcha, gotas o polvo de hueso en el vuelo. Las definitivas tienen un golpe propio por
    elemento (`definitiva`): luz, haces y runas; sangre, dos olas, fuentes y charco; hueso, anillo de púas y grieta morada;
    bosque, espinas y hojas; frío, púas de hielo; rayo, cinco rayos del cielo; fuego, la bola de la Combustión sin la
    implosión (`sinImplosion`); tierra (Ira del jarl, Rugido, Cacería), grieta, piedras, polvo y hojas. La salpicadura de
    sangre horneada no se dibuja si el golpe es de un poder (`sinHorneado`): salía borrosa encima del tajo. Las áreas que
    pegan cada medio segundo sueltan menos. Topes: 520 piezas y 90 marcas (220 y 40 en táctil, donde todo va a la mitad).
    Sin lecturas del lienzo y sin cachés nuevos. `__sinMateria` lo apaga (`VIEJO=1` en t760 y `SIN_MATERIA=1` en t970;
    `CERCA=1` en t970 pone los zombis pegados para el cuerpo a cuerpo).
    Medidas (19 nov 2026, en la nube): t971 con `CLASE=berserker BANDERA=__sinMateria` lanzando el Río carmesí cada
    0,35 s sube el tramo `otros` del mundo de unos 2 a 3,6 a 4,5 ms; la Marea roja y el Lamento del osario quedan dentro
    del ruido. t781 mide con mucho ruido (lo de `(nada)` va de 19 a 32 % entre corridas): el Orbe glacial da 44 a 55 %
    con y sin la materia, no se movió por esto. `SIN_MATERIA=1` en t781 compara.
  - **De día los fogonazos no lavan la pantalla** (`nochePfx` en pfx.ts, 0 a pleno día y 1 desde 0,55 de oscuridad): el
    resplandor de pantalla entera de energia.ts y el destello de luces.ts van de 20 % a pleno día a entero de noche, los
    fogonazos de impacto al 60 % y el halo grande de la Combustión al 35 % (en el desierto la pantalla quedaba naranja una
    décima de segundo). Medido con la Combustión en las dunas: el rojo de más en una esquina lejos del estallido bajó de
    unos 29 a unos 12 niveles (lo que queda es la sacudida de cámara). `__fogonazoParejo` vuelve a lo de antes.
  - **Tercera pasada: invocaciones, trampas, auras, mejoras y el tajo** (Rick, 19 nov 2026: "nada afuera, nada a
    medias"). `render/presencias.ts` y `render/tajos.ts`, todo a puntos enteros, en el orden del mundo y sin lecturas del
    lienzo (en táctil la mitad de motas y el tajo a pasos de 2). mundo.ts solo anota lo que se ve, sin guardar nada:
    `nace` y `habInv` en cada invocado, `ang` y `tiro` en la torreta, `disparo` y `j.trampasDisparadas` cuando salta una
    mina (con `habEnCurso` puesto, así la trampa suelta su materia), `j.pulsosAura` (`pulsoAura`) cuando el aura toca a
    alguien (el fuego de la brasa santa, las púas del zarzal, el golpe con el brío, la presteza, la sentencia o la llama,
    el golpe recibido con la firmeza) y `sinHumo` en la maldición que solo frena o baja resistencias (la Sentencia y las
    raíces del Despertar del bosque ya no llevan el humo morado y la calavera de `fx_maldito`).
    - Invocaciones: los esqueletos, el sabueso y el gólem suben del piso armándose (la muerte al revés, `surgiendo` con
      `surgeT` 0,75, también para `tipo: 'invocado'` en escena.ts); las bestias, el árbol, el espíritu y el halcón toman
      cuerpo (`alfaInvocado`). Cada uno llega con lo suyo (grieta con luz morada o de brasa, sello que se dibuja, huesos
      que asoman y almas que suben; charco que hierve y fuentes el gólem; sello verde, hojas y motas en espiral las
      bestias; haz el espíritu; picada con plumas el halcón) y se va con lo suyo. De a muchos (la Legión) solo el primero
      enciende la luz del centro. El aro de los pies toma el color de cada uno (`aroInvocado`).
    - Trampas: la torreta es una ballesta en trípode que apunta al blanco, retrocede al tirar y se desarma al gastarse; el
      cepo, un aro de dientes con un brillo que corre y que se cierra de golpe al morder; el pilar de chispas, una púa con
      su runa y arcos chicos; la mina de brasas, una olla enterrada que respira; el coto, brasas de oro y runas de rayo
      unidas por un hilo de runas; el corro, seis hongos que sueltan esporas. Saltan con lo suyo (la brasa con la bola de
      la Combustión chica, la runa con un rayo a cada uno que la pisó, las esporas, las mandíbulas). El glifo horneado
      `glifo_trampa` y la explosión de piedras del cepo ya no se dibujan.
    - Auras: un sello bajo los pies (dos aros, seis glifos de su aura que giran, cuatro brazos, sombra oscura debajo para
      que se lea sobre arena), el borde del campo a trazos que respira, motas del elemento dentro del campo, un latido cada
      2,4 s y lo propio de cada una (llamitas, púas, viento, hojas). Va en el piso: lo tapan el cuerpo y los muros y no se
      pinta donde no hay piso.
    - Mejoras (`BUFF`): un estallido al pedirla (grito, metal con el brillo que baja por el cuerpo, sangre, luz, cura,
      escarcha, rayo, viento, bestia, vidrio, piedra, hueso), mientras dura el canto del cuerpo de su color (la silueta
      corrida un punto a cada lado, detrás del cuerpo, `rimHeroe` y `siluetaCuadro` en motor/assets.ts) y pocas motas, y al
      terminar se apaga. Las que tienen dibujo propio no llevan el bucle horneado del lanzador (`tieneEstilo`): la burbuja
      de oro del escudo divino salía en el tónico, la piel de yunque, el mantra y la cortina. La armadura de hueso son
      placas de hueso que giran alrededor del pecho (las calaveras horneadas no van).
    - El tajo (`TAJO` en tajos.ts, una fila por golpe): la media luna sigue la punta del arma de cada cuadro horneado
      alrededor del pecho y se abre un poco más allá, a la medida del alcance; solo el golpe (el tramo que gira rápido
      con la punta bajando), no el levantar del arma. Cuerpo oscuro que tapa, el color del golpe y el filo encendido;
      gruesa pasando la mitad y fina en la cola. Se pinta como su propio paso del orden, delante de los enemigos pegados
      (`tajoPend` en escena.ts, a 1,1 casillas delante del héroe: más lejos se pintaba encima del muro de delante). Además estocadas (lanza), conos de puño con su anillo de choque (rayo, fuego, piedra,
      eco), la cuña del escudo, las tres uñas del druida y las fauces de la Mordida, el segundo arco del Hachazo de
      barrido, las tres rayas del Desgarro, runas en el Corte del sello y el aro de acero del Remolino de hierro. La media
      luna del blanco sale del mismo estilo, más grande, con chispas de su color, y el crítico de un poder cuerpo a cuerpo
      congela 0,07 s como mínimo. Las medias lunas grises horneadas (`fx_tajo_espada`, `fx_hachazo`, `fx_zarpazo`...) ya
      no se dibujan.
    - De día: los efectos horneados grandes de luz sumada bajan además según su ancho (`dibujarPfx`: uno de 200 puntos
      queda a pleno día a un 55 % de lo de antes) y la luz de los efectos y las áreas en luces.ts va de 45 % a pleno día a
      entera de noche. El resplandor del rayo también baja de día. `__fogonazoParejo` vuelve a lo de antes.
    - `__sinPresencias` y `__sinTajos` apagan lo nuevo. Pruebas: `t975_poderes_lento.cjs <clase> <etiqueta> <ids>` (el
      juego en cámara lenta con `__camaraLenta` y el pintor vivo, sin la silueta blanca del reloj quieto de t970; `CERCA`,
      `FIN` termina la mejora a mitad, `ZONA`, `VIEJO`, `FOGONAZO`) y `t975_lamina.py <etiqueta> [otra]` en
      `/tmp/requiem-pruebas/poderes4/cerca`. t760 y t970 dejan cada poder limpio de verdad (el aura activa, las trampas que
      seguían tirando, los cuervos, la armadura de hueso, la tempestad, el huracán, el remolino, la furia fija, las cargas y
      lo que guardan los módulos de dibujo por `window.__limpiadores`), ponen cadáveres para los que levantan muertos (antes
      salía "Necesito un cadáver" y la lámina vacía) y arman las trampas en un sitio libre que un zombi pisa a mitad.
    - **Cuarta pasada** (Rick, 20 nov 2026: "no dejes nada por fuera ni a medias"). Lo que la tercera dejó flojo:
      - Cadáveres del nigromante: el Estallido fúnebre, la Cosecha del osario, el Festín de tumba y la Ofrenda salían vacíos en
        las láminas porque la auditoría no ponía cadáveres ni siervos. Ahora el muerto se hincha 0,18 s y revienta
        (`revienta` en el monstruo, solo visual, lo pone mundo.ts: el golpe del Estallido y de la Cosecha cae cuando revienta,
        antes caía en el acto), el cuerpo deja de pintarse y `cadaver` en poderes_vivos.ts suelta hueso y carne en cuatro
        rumbos, costillas que giran, un aro de púas, el charco y en la Cosecha almas moradas y huesitos que vuelven al héroe.
        El Festín seca y hunde el cuerpo (`consume`) y le bebe la sangre y un alma verde al héroe. La Ofrenda revienta al
        siervo en sombra con su grieta morada. El que revienta queda 2 s más en la lista (`tMuerto` 598) para hincharse.
        `__sinHincha` apaga la hinchazón. De cerca: `t981_cadaver.cjs <id> <etiqueta>` (un muerto suelto, cámara lenta,
        lámina en `/tmp/requiem-pruebas/poderes4/cadaver`, `SIN=1` sin lo vivo).
      - Puños del monje: rayas de velocidad detrás del puño, el puño encendido de su color y un aro de choque grueso de canto
        (`puno` en tajos.ts). En el blanco, en vez de la media luna, la onda de choque (`choque`: dos anillos de canto, tres el
        Puño del eco, rayas, estrella, aro en el piso y lo del elemento: rayos a tierra, fuego, piedra). El barrido horneado de
        cuerpo a cuerpo de los puños y del escudo (el gancho naranja del Codo de piedra) no va. El Golpe de escudo usa la misma
        onda, con estrella blanca, astillas de acero y cheurones de aire gruesos desde el escudo.
      - Aturdido y presa marcada: las cruces negras de `fx_aturdido` y los corazones de `fx_presa_marcada` (status/charmed) se
        cambiaron por cuatro estrellitas de oro que giran sobre la cabeza (`dibujarAturdido`) y una mira roja de pixel
        (`dibujarMarcaPresa`), en electro.ts.
      - Golpes pesados: el arma viene horneada arriba en un cuadro y abajo en el siguiente. El salto grande se toma como el
        barrido entero (`salto` en `arcoBarrido`), la media luna nace completa en el cuadro del golpe y con cuerpo lleno
        (`lleno` en `mediaLuna`), y lo que sigue después del golpe ya no la alarga. `__tajoDbg = []` guarda las muestras.
      - Orden del tajo: va justo después del cuerpo del héroe (lo de delante lo tapa) y se pinta otra vez justo después de
        cada enemigo pegado de delante, recortado a su cuerpo (los del cuadro anterior, `picksAnt`), sin pintar dos veces
        donde se enciman. `__tajoViejo` vuelve a lo de antes. Prueba: `t980_tajo_muro.cjs <clase> <ids>` (muro del cementerio
        en las dunas, `HX`, `HY`, `MX`, `MY` ponen al héroe y al zombi, capturas en `/tmp/requiem-pruebas/poderes4/muro`). El
        porcentaje que imprime no sirve de mucho: el muro que tapa al héroe se vuelve translúcido igual.
      - Coro de los sellos y Ascenso del espíritu: la columna que nace en el héroe (el haz del centro, `pilar_luz`, `castigo` y
        el fogonazo de la definitiva en energia.ts, `tras`) va detrás del cuerpo (`colDetras` en escena.ts), y su luz en
        luces.ts baja además a 40 % a pleno día. El héroe queda delante de la luz.
      - Manto de escarcha: `fx_estallido_copos` venía opaco. De día va a medias opaco y a medias sumado (`SUMA_LUZ` en pfx.ts),
        de noche como siempre.
      - Halcón: llega en picada (`picadaHalcon` en presencias.ts: la silueta de pixel con su estela, la sombra que se acerca,
        el golpe de aire, plumas y polvo, y remonta con las alas abiertas). La Picada hace lo mismo sobre el blanco con tres
        garras (la de `tajo_garras` horneada no va). La Mordida rabiosa cierra dos hileras de colmillos sobre el blanco
        (`fauces`), arranca carne y la vida vuelve al héroe en hilos.
      - Cuervos y halcones de los poderes: eran una V de línea negra encima de todo. Ahora pájaros de pixel que aletean, miran
        hacia donde vuelan, bajan a picotear y llevan su sombra, en el orden del mundo (`dibAve` en presencias.ts). Cada
        picotazo lleva su poder (`habEnCurso`) y suelta plumas y sangre.
      - Auditoría: t760 y t975 ponen cadáveres para todo poder de `efecto: 'cadaver'`, dos esqueletos para la Ofrenda y el
        halcón para la Picada, y el templario lleva escudo (t760 siempre, t975 con `ESCUDO=1`, se espera al pintor). t975
        guarda en `/tmp/requiem-pruebas/poderes4/cerca`.
      - Formas del druida (solo se miró): el héroe no se vuelve bestia, solo cambia de tono y de tamaño (`h.tinte`,
        `h.escala` en mundo.ts). El lobo se podría pintar con el atlas de `lobo_sombrio` (quieto, caminar, correr, atacar,
        herido y morir en 8 rumbos) sin hornear, pero el oso no tiene cuerpo propio (el oso invocado es el ogro teñido) y
        hay que armarlo en el motor y hornear `b` y `f`.
- **Arreglos del 20 nov 2026** (video de Rick en una cripta):
  - **Luces que saltaban** (`recolectar` en `luces.ts`): con más de 18 luces el tope elegía por peso, y el peso tiembla (radio
    con azar, fuego de Doom que late): las del borde entraban y salían cuadro a cuadro. La que ya está adentro pesa 1,8
    veces más y la que entra o sale se funde en 0,25 s (`presencia` por id, hasta 6 de más mientras se apagan).
    `__lucesSaltan` vuelve a lo de antes. `t996_luces_saltan.cjs` (`VIEJO=1`): 174 saltos en 960 cuadros antes, 2 ahora.
  - **Enemigos contra los muros** (`avanzar` en `mundo.ts`): van directo solo si pasa el cuerpo entero (`lineaPasable`, la
    línea de un punto se pegaba a las esquinas), el camino dura hasta gastarse o 0,7 s, se pide otro si en medio segundo no
    avanzó (8 caminos por cuadro como mucho) y `apartarDeMuros` no deja el centro a menos de 0,3 de un muro.
    `__atascoViejo` vuelve a lo de antes. `t995_atascos.cjs` (`VIEJO=1`): 6 atascados de 168 antes, 0 de 160 ahora. Ojo: Thor
    atrae a los enemigos, la prueba solo cuenta los que van por el héroe. No editar código mientras corre (Vite recarga).
  - **Embestida que se deslizaba** (`avanzarManiobra`): movía el cuerpo sin sumar `recorrido`, de donde sale el cuadro de
    caminar y correr: el jefe o el bruto se corría con la imagen congelada. Suma lo recorrido y el rumbo (también en el paso
    atrás del aviso). `__embestidaVieja` compara. `t997_embestida.cjs [id] [etiqueta]` (lámina en `/tmp/requiem-pruebas/embestida`).
  - **Descarga prismática**: sin cargas dispara un rayo simple al 80 % (antes se negaba con un aviso y parecía rota).
  - **Pozos**: avisan "está seco" o cuánto llenaron (antes nada en ninguno de los dos casos).
      - Formas del druida: en la cuarta solo se miró (el héroe cambiaba de tono y de tamaño). Hecho en la quinta, abajo.
    - **Quinta pasada** (Rick, 20 nov 2026: "metele y déjalo bien perfecto"). Lo que la cuarta dejó flojo:
      - **Formas del druida de verdad** (`render/formas.ts`). Con la Piel de lobo o la Piel de oso el héroe ES la bestia:
        `lobo_druida` (el lobo de `bestias.ts` más grande, gris plata con el pecho claro y ojos de ámbar verde, para no
        confundirse con los lobos sombríos) y `oso_pardo` (cuerpo nuevo: giba, panza, patas cortas y gruesas, cuatro uñas
        claras, cabeza ancha de hocico corto, orejas redondas, pelo largo en la gorguera y el lomo; ataca alzándose y
        descargando la zarpa derecha, `ataque: 'zarpazo'`). Las dos traen 'especial' (el lobo aúlla sentado, el oso se alza
        y ruge), que es lo que se ve al lanzar (`accForma`). `cuadrosForma` da los cuadros con el rumbo real en 16 al andar,
        `zancadaForma` el ritmo de patas (las patas no patinan), las huellas son de pata (`pisadaHeroe.bestia` en
        ambiente.ts) y el golpe sin poder también es de la bestia (`estiloTajoDe` y `TAJO_FORMA` en tajos.ts: el lobo muerde,
        el oso desgarra, con `bocaForma` a su altura; mundo.ts anota ese golpe en `golpesPoder` solo para el dibujo). El
        cambio dura 0,5 s (`vistaForma`): el cuerpo de antes se encoge y se enciende de verde musgo, a los 0,21 s pasa al
        otro, que crece con un rebote mientras se apaga, y presencias.ts suelta la luz verde que acude en espiral, el pelo
        de la bestia, hojas, polvo, un anillo, los rayos y el golpe de cámara (`cambioForma`). El remolino de hojas horneado
        del lanzador y el canto de la mejora no van en forma. **Nada del juego cambia**: estadísticas, choque, velocidad y
        `h.escala` siguen igual (la escala la leen los números y el peso del golpe) y nada se guarda. Los atlas de las formas
        bajan con la zona si el druida tiene el poder (`atlasZona` en main.ts). El Oso espíritu se pinta con el oso pardo
        (`aspecto` en `INVOCADOS`): la ficha, la huella y la escala siguen siendo las del ogro. `__sinFormas` vuelve a todo
        lo de antes. Lab sin servidor: `npx tsx juego/herramientas/t995_formas_lab.mts <id,...> [acciones] [rumbos]`; en el
        juego `t995_formas.cjs [acciones] [rumbos]` (druida, lobo y oso lado a lado en cada acción y rumbo con
        `__poseHeroe`, el cambio de forma en cámara lenta y el Oso espíritu) y `python3 juego/herramientas/t995_lamina.py`
        (láminas en `/tmp/requiem-pruebas/poderes5`).
      - **Menos blanco en el golpe**: Puño de rayo, Coro de los sellos y Ascenso del espíritu dejaban al héroe y al blanco casi
        blancos una décima de segundo, sobre todo de noche. Los puños pintan su color tapando y suman solo el alma
        (`kdia × 0,7`), el núcleo del puño es más chico, el anillo de choque pinta el color y suma el filo fino a media
        fuerza, la estrella del contacto va del color del golpe, los rayos a tierra del puño son chicos (`chico`: arco fino,
        resplandor chico y luz de 70 puntos en vez de 220), la radiografía del rayo es celeste a 0,4. En las definitivas
        de luz que nacen en el héroe: el haz es de oro, tapa a medias y su alma es de un punto, el del centro chico (1,1),
        las brasas de oro, la columna horneada a 0,45 (0,37 de noche, `alfaEf`), su luz en luces.ts a 0,3 de día y 0,5 de
        noche (antes 1 de noche), de oro y sin el destello de pantalla, el fogonazo chico va detrás y la pantalla, los
        anillos y el fogonazo de toda definitiva bajan (0,13, 0,42 y 0,32). Todo golpe cuerpo a cuerpo de un poder (no
        definitivo) revienta en energia.ts a 0,4 (`suave`: ya tiene su materia), su fogonazo en el héroe va detrás a 0,2 y
        su luz en luces.ts a la mitad (`GOLPES`). `__blancoViejo` vuelve a lo de antes. Medida: `python3
        juego/herramientas/t996_blanco.py <etiqueta...>` sobre las capturas de t975 (que ahora guarda `<id>_pos.json` y
        acepta `NOCHE=1`, la oscuridad de la zona a 0,85 en el mismo sitio, y `BANDERAS=`): puntos casi blancos (los tres
        canales en 225 o más) en la caja del héroe y del blanco, peor cuadro. Puño de rayo (pegado) de día 14,9 y 26,6 % a
        3,8 y 4,5, de noche 43,5 y 67,8 a 8,5 y 15,8; Ascenso de día 23,5 y 14,8 a 7,3 y 4,2, de noche 48,8 y 30,2 a 8,7 y
        12,5; Coro de los sellos de noche 54,7 y 27,7 a 25,2 y 7,3, de día 21 a 22 (lo que queda es la columna y los
        anillos detrás y debajo del templario, no su cuerpo: falta bajarla más sin que la definitiva se apague).
      - **Cuervos y halcones de pixel del doble** (`spriteAve` en presencias.ts): unos 18 a 22 puntos de envergadura,
        armados una vez por especie, rumbo (16), aleteo (8) y plegado: alas en tres cuartos (la de cerca baja, la de lejos
        sube, en X planas, en V arriba), cola en abanico, contorno oscuro, luz arriba, el pecho claro del halcón, ojo y pico
        con su punto de luz; las primarias del cuervo abiertas como dedos. La sombra crece con el pájaro y se achica con la
        altura. La picada del halcón usa el mismo halcón, plegado y apuntando a donde cae, y abre las alas al remontar.
        `__avesViejas` vuelve a lo de antes. Lámina: `t996_aves.cjs` (`/tmp/requiem-pruebas/poderes5/aves_lamina.png`, y la picada
        en cámara lenta con `__picadaHalcon` en `poderes5/picada`).
      - **Festín de tumba** (se leía flojo): el muerto se seca 0,65 s (antes 0,32, solo lo que se ve): late rojo, se pone
        gris ceniza, se aplasta y se ensancha a tirones y al final la cáscara se deshace en polvo y huesitos. Un chorro grueso
        de sangre (`chorro` en poderes_vivos.ts, en arco, con las rayas que fluyen hacia el héroe y el alma verde enroscada)
        sale del muerto y entra en el pecho del héroe, suelta gotas que manchan el piso, y cuando llega el héroe late
        (`latido`: dos aros rojo y verde y una cruz de luz). `__festinViejo` vuelve a lo de antes. De cerca:
        `ANCHO=240 DESDE=0 node juego/herramientas/t981_cadaver.cjs festin_tumba <etiqueta>` (`VIEJO=1` el de antes).
      - t975 elige el sitio lejos de toda salida (24 casillas, se afloja a 18 y 14 si no hay): el remolino del umbral "Volver
        a El Oasis" entraba en los recortes.
    - **Sexta pasada** (Rick, 21 nov 2026: "acomodá lo flojo, quiero perfección"). `__blancoQuinta` vuelve a lo de la
      quinta en todo lo de abajo; `__sinNumeros` saca los números de daño (para medir el blanco sin contarlos).
      - **Puño del dios dormido** (monje): la onda triple ya no son tres columnas de `trueno` horneadas apiladas sobre el
        blanco (más la del `explota`): las áreas llevan `hab` y `ondaRayo` (poderes_vivos.ts) dibuja cada una como un aro
        azul hondo en el piso con rayitos pegados al suelo (`hondo`, alma celeste, `sinLuz`). Los cinco rayos de la
        definitiva caen en corro (`corro`: a 2,2 a 4 casillas, con la x de pantalla lejos del héroe y del blanco, ramas solo
        en lo alto, resplandor y luz a media fuerza sin destello). Lo que reparte la onda (`area` en `golpesPoder`, lo pone
        `golpeArea` en `actualizarAreas`) no revienta como el puño. El reventón va con la paleta `rayo_hondo`, el filo del
        puño celeste, la carga de rayo horneada al 45 % y su luz sin destello, los anillos de la definitiva de azul hondo.
      - **El rayo sobre los cuerpos** (electro.ts): el cuerpo del arco y el alma tapan (no se suman), azul eléctrico con
        alma celeste (la luz de luces.ts pasa después y la aclara: con alma blanca de noche quedaba blanca); el titileo y la luz del cuerpo sacudido más bajos y más azules. Baja también el Puño de rayo.
      - **Coro de los sellos y Ascenso del espíritu**: la columna (`pilar_luz`) y el castigo horneados que nacen en el
        héroe no se dibujan (`sinHorneado`; su luz sí queda, de oro): la columna es el haz del centro, más ancho y de oro
        hondo, detrás del cuerpo; los siete haces de alrededor no caen en la columna de pantalla del héroe; los anillos, los
        fogonazos (`hondo`: sin el centro blanco de `luzSpr`) y las brasas son de oro viejo.
      - Medida (t975 + t996_blanco.py, `BANDERAS=__sinNumeros`, peor cuadro héroe / blanco; antes con `__blancoQuinta`):
        Coro de día 23,8 / 5,8 a 3,8 / 3,4, de noche 30,0 / 4,5 a 5,9 / 4,7. Puño de dios (`CERCA=1`) de día 48,5 / 65,3 a
        3,2 a 5,1 / 3,2 a 3,7, de noche 82,5 / 90,8 a 7,9 a 9,1 / 8,7 a 12,6 (dos corridas; la media de 2,6 a 4 %). Ascenso de día 5,6 / 3,6 a 1,6 / 1,5, de noche 9,1 / 10,5 a 1,7 / 6,0.
        Puño de rayo de noche 9,0 / 18,8 a 4,8 / 9,3. Ojo: el sitio y el azar cambian entre corridas (unos ±3 puntos).
      - **Sonidos** (audio/sonido.ts, síntesis): `forma_lobo` (huesos que se rompen y se acomodan, `huesosCambian`, y el
        aullido, `aullido`: casi tono puro con armónicos que sube, tiembla y cae), `forma_oso` (huesos más graves y el
        gruñido que sube a rugido, `grunidoOso`), `forma_hombre` (huesos espaciados, algo húmedo y el aliento) y `festin`
        (sorbo borboteante y latido húmedo a los 0,3 y 0,52 s, con el chorro y el latido del dibujo). Las formas suenan en
        `actualizarHeroe` cuando cambia `h.escala` (cuando se ve el cambio); la forma ya no suena el rugido de jefe al
        empezar a lanzar. `_renderEfecto(id, seg, true)` devuelve las muestras (para el espectrograma).
      - **Sonidos de las formas y del Festín, séptima pasada** (rama `pulido2`, Rick: "resuelve lo flojo"; los de la sexta eran
        tonos casi puros con un LFO parejo y sonaban a sintetizador). Todo síntesis propia en `audio/sonido.ts`, sin archivos:
        - **Aullido** (`aullido`, `vozLobo`): una onda propia con los armónicos de unos pliegues (`ondaDe`, `createPeriodicWave`,
          el 2.º y el 3.º fuertes), la boca que va de u a o y vuelve a u (`bocaQueCambia`, tres formantes que se deslizan),
          un poco de la fuente sin filtro para que los armónicos se lean claros, vibrato de unos 5 Hz que entra a los 0,5 s y
          se corre (otro LFO de 3,3 Hz y `temblor`: ruido marrón muy filtrado, nada parejo), el aliento (rosa en la banda de la
          boca y el filo del aire, más fuerte al entrar y al morir), la reverberación del bosque (`bosque`: corta, oscura,
          40 reflejos tempranos de los troncos, la respuesta se arma una vez por contexto) y otro lobo que contesta lejos,
          más grave y apagado. Curva: 290 Hz, quiebre a 470 en 0,22 s, sube a 565, baja, vuelve y cae a 330 en 2,2 s.
        - **Oso** (`grunidoOso`): el resoplido de antes, sierra de unos 82 a 118 Hz con sus subarmónicos (la mitad y el tercio),
          aspereza (la amplitud tiembla a unos 31 Hz que se corren, 19,5 Hz y un temblor de 40 Hz), saturación, la garganta
          grande (formantes de 230, 520, 980 y 1900 Hz que se abren al rugir), el aire por la misma garganta, el resuello al
          final y dos golpes de pecho.
        - **Huesos** (`huesosCambian`): ráfagas de 2 a 5 chasquidos de ruido en banda corta (2 a 9 ms, a 4 a 18 ms uno del otro,
          con huecos de 25 a 110 ms), el filo de 1 ms, el cuerpo del hueso (un tono que cae en 20 a 40 ms) y dos o tres que
          revientan más fuerte y más grave (la articulación); el tendón con temblor irregular, algo húmedo y el golpe del pecho.
        - **Festín**: cuatro tirones de sorbo (rosa por una banda que sube de 380 a 1100 Hz y se angosta), lo líquido grave con
          los mismos tirones, 18 burbujas (`burbuja`: un tono que sube 1,5 a 2,1 veces mientras se apaga, la resonancia de la
          burbuja que se cierra), el trago (la garganta que cierra) y el latido lub-dub a los 0,3 y 0,52 s (con el dibujo).
        - **De vuelta a hombre**: los huesos, lo húmedo, el jadeo que entra (ruido por la boca de a a e) y el gemido grave.
        - Prueba sin oído: `node juego/herramientas/t1120_sonidos.cjs [ids] <etiqueta>` (`_renderEfecto(id, seg, true, true)`:
          con la cadena del juego, la reverberación y el compresor y el limitador del maestro; `MODULO=` otra copia del módulo,
          `SECO=1`, `VECES=`) deja los WAV en `/tmp/requiem-pruebas/sonidos` y `python3 juego/herramientas/t1120_espectro.py
          <etiqueta>` los espectrogramas (0 a 6 kHz) y, en el aullido, la fundamental encima con sus medidas. Ahora: la
          fundamental va de 353 a 556 Hz, el vibrato a 4,9 Hz y 31 cents con 23 % de ciclo a ciclo (irregular), los armónicos
          23 dB sobre el ruido de entre medio (el de antes 478 a 604 Hz, casi sin vibrato que se mida, 2 ciclos). Volumen, la
          ventana de 100 ms más fuerte con la cadena del juego: lobo -14,2 dB, oso -13,5, Festín -13,7, de vuelta a hombre
          -17,2, contra el rugido del jefe -14,8, el grito de guerra -15,8 y invocar -11 (antes -16, -15,7, -12,7 y -21,3).
          `REVERB_EXTRA` del lobo baja de 0,45 a 0,15 (lleva su bosque).
      - **Formas y equipo**: el equipo no se pinta sobre la bestia (el druida se vuelve el animal, como en Diablo 2), pero el
        arma viva sigue: el tajo de la mordida y del zarpazo toma el color de su elemento (`VIVO_FORMA` en tajos.ts,
        `__formaSinVivo`) y el estallido del arma viva ya revienta en el blanco.
- **Fogonazos**: los de `energia.ts` no se apilan y van bajos sobre el héroe. Los efectos que se suman como luz bajan
  con la claridad de la zona (`claridadPfx`). Un efecto grande y opaco plantado sobre el héroe va a media fuerza.
- **Maldiciones**: cada una lleva su efecto (`MALDICION_PFX` en `mundo.ts`). La jaula de hueso es solo del nigromante.
  Lo que inmoviliza sin ser hielo marca `preso` ('raices' o 'hueso') y no se dibuja como bloque de hielo.
- **Estados sobre el cuerpo de verdad** (`render/electro.ts`, Rick, 19 nov 2026: un jefe grande se electrocutaba con la
  silueta de un muñeco genérico). `fx_electrocutado`, `fx_congelado` y `fx_envenenado` traían horneado el contorno de un
  cuerpo humano de 50 puntos. Ahora el rayo (`electroT`, lo pone `danar` con daño de rayo, no se guarda) dibuja arcos que
  nacen en el borde del cuadro que se ve, corren por dentro de la silueta y saltan afuera, con parpadeo del sprite y luz
  azul; el frío pone escarcha en lo que mira arriba, motas y piso escarchado del ancho del cuerpo; el veneno burbujas,
  gotas y charco a su medida. La silueta sale de leer el cuadro una vez (`mascaraDe`, como mucho 3 lecturas nuevas por
  cuadro). Lo que va sobre la cabeza (aturdido, confundido, maldito, la marca) se sube a la cabeza real (`cabeza` en
  `dibujarPfx`): con el tope de grano no crecía con el cuerpo. Prueba: `t900_electro.cjs <ids> <etiqueta>` (`ESTADO=frio`,
  `veneno`, `aturdido+marca`...). `__sinElectro` y `__estadosViejos` para comparar.
- **El rayo no cruza muros** (Rick, 19 nov 2026): la cadena le pegaba al enemigo apuntado aunque hubiera un muro en
  medio (el primer salto no miraba la línea de vista desde el héroe). Ahora el primero tiene que verse desde la mano y
  `lineaLibre` mira a cuartos de celda (a media celda una diagonal saltaba la esquina). Prueba: `t940_rayo_muro.cjs [zona]`
  (héroe y zombi con un muro en medio: 0 golpes; sin muro: todos).
- **Números de daño** (`render/numeros.ts`): cifras de pixel con canto negro, brinco y apertura lateral, sin encimarse.

- **Ríos**: el camino cruza el agua siempre por un puente, nunca por vado (se veía igual que lo hondo y Rick creyó que
  se podía atravesar el río). También donde el arreglo de conectividad abre paso.
- **Rodela**: puesta usa el modelo del ícono como los demás escudos (quedaba afuera por el nombre).
- **Frases de jefes y campeones**: van encima de todo en una placa (`frasesMonstruos`), no dentro del orden del mundo.
- **Mapa y minimapa** (`dibujarMapa` y `SIGNO` en `ui/juego_ui.ts`): cada cosa lleva su signo de pixel (carpa dorada
  al campamento, cada salida según su rumbo, flecha verde otra región, casita, óvalo celeste tu portal, rombo azul piedra de
  viaje, cofre, altar, calavera jefe, misión nueva y por entregar). El mapa grande trae la leyenda de lo que hay a la vista.
- **Salidas por su rumbo** (`mundo/rumbos.ts`, Rick, 19 nov 2026: "identificar bien los portales que suben y los que
  bajan"). Antes el signo salía del tipo del destino: en una mazmorra la escalera de subir y la de bajar eran la misma boca
  morada, y el umbral del mundo el mismo verde azulado. `rumboSalida` da bajar (flecha abajo y escalera que baja, brasa),
  subir (flecha arriba y escalera que sube, azul frío), superficie (arco abierto con la flecha arriba, cielo pálido),
  guarida (calavera sobre la escalera que baja, carmesí: el destino tiene `jefe`), región, campamento y casa. Sale del
  `lado` de la salida y del nivel (`nivelMazmorra`, contado desde la superficie por la salida 'arriba'). Las Islas de Oro
  son mazmorra pero se cruzan por los costados: cuentan como superficie (`honda`). En las mazmorras de varios niveles el
  signo lleva la cifra del nivel (`cifraMapa`, 3 x 5) y el nombre dice "Catacumbas, nivel 3". El mapa grande lista cada
  salida vista con su verbo y destino en la leyenda (filas de 22 por los signos de 9 x 9) y el ratón sobre un signo da la
  pista (mapa grande y minimapa de PC). En el mundo el umbral, su halo y su luz en el piso toman el color del rumbo, el
  letrero dice "Bajar a ..." o "Subir a ..." y tres cheurones de pixel caen o suben sobre la escalera, pintados después de
  la luz (dentro del orden los tapaba el sprite de la escalera). Nada guía ni revela: solo lo ya explorado, sin marcar la
  salida "que sigue" (Rick quiere explorar). `__sinRumbos` vuelve al umbral y al letrero de antes. Prueba:
  `t952_salidas_mapa.cjs <etiqueta> [zonas]` (camposanto, abadía 2, catacumbas y páramo: mapa grande y cada salida con el
  minimapa) y `python3 juego/herramientas/t952_lamina_mapa.py antes despues` (`/tmp/requiem-pruebas/mapa/lamina_mapa.png`).

## Auditoría en video

- `node juego/herramientas/t770_video.cjs heroe <clase>`, `monstruos <id,id,...>` o `jefes <id>` (un jefe por corrida:
  matar a uno dispara la cinemática de cierre). Graba cuadro a cuadro con el reloj del juego controlado (25 por segundo)
  en `/tmp/requiem-pruebas/vid`: un mp4 y un json con acción, rumbo y posición de cada cuadro.
- `t770_lineas.py` imprime la línea de tiempo de cada enemigo (velocidad, tramos de caminata, duración de ataques),
  `t770_tiras.py <clip>` arma las tiras por acción y `t770_zoom.py` las amplía.
- No editar código mientras graba: Vite recarga la página y el lote se cae. Con el reloj congelado los atlas tardan en
  aparecer (siluetas blancas al principio): es de la prueba, no del juego.
- Lo que salió de la primera pasada (17 nov 2026): los jefes temblaban entre caminar y parar (decidían al azar en cada
  cuadro, ahora sostienen la decisión), todos los enemigos pegaban en 0,8 s (ahora según su peso), el cartel de muerte
  tapaba la caída y las bestias soltaban un alma con forma humana.

- **Viento sin mover el piso** (`escena.ts`, Rick, 19 nov 2026: la horca, el árbol del ahorcado y otras piezas del
  campamento se corrían desde la base): lo plantado se mece de la franja del piso para arriba (`PISO_QUIETO`, el pie, las
  raíces y la sombra horneada no se mueven) y el péndulo (`CUELGA`) es solo para lo que cuelga suelto sin apoyo dibujado.
  Antes `CUELGA` agarraba por el nombre horcas, mástiles, postes y armas clavadas.
- **Arco del arma** (`estelaArma` en `escena.ts`): lo que barre la hoja entre cuadros se pinta como un arco curvo
  alrededor de la mano, para el héroe y los enemigos con arma. Usa `hoja` de cada cuadro horneado.
- **Enemigo que tapa**: el monstruo que queda delante del héroe y lo cubre va medio transparente (`tapa`).
- **Paso por clase**: `PASO_CLASE` en `mundo.ts` (monje y cazadora más veloces, templario más lento).

- **Orden de los efectos** (`escena.ts`): nada del mundo se dibuja encima de todo. Efectos, proyectiles, fogonazos,
  chispas de impacto y el piso que arde entran en el orden de pintado. Lo tendido en el piso (`esDePiso`) se corta en
  franjas de 16 puntos, cada una con la profundidad de su fila: un anillo pasa por detrás del muro del fondo y por
  delante del de acá. Lo que envuelve un cuerpo va partido por los pies. Lo de pie va justo después de quien está ahí.
  Arriba solo quedan los de pantalla entera, el rayo en cadena, las partículas y los números. Rick lo vio en el
  teléfono (17 nov 2026): el hielo de un congelado tapaba la reja de delante.
- **Prueba de tapado**: `node juego/herramientas/t781_tapado.cjs <clase>` planta un muro en campo abierto del desierto,
  pone el blanco detrás y mide por cada poder cuánto del dibujo del muro se pierde (10 % es nada encima). Con `FOTO=1`
  guarda capturas en `/tmp/requiem-pruebas/or`, con `SOLO=a,b` corre solo esos. Los que nacen en el héroe o lo mueven
  (cargas, saltos, auras) dan alto y está bien.

- **Luz y sombra de los cuerpos** (`luces.ts`, referencia: el video de Rick de brutaldiablo, 17 nov 2026): la sombra
  sigue a cada fuego y es un núcleo nítido, a puntos enteros y del mismo negro de los pies a la punta (hasta 0,82), con
  un borde apenas difuso. El cuerpo junto al fuego queda en clave baja (el realce baja con `luzFuerte`) y lo dibuja el
  **filo**: los puntos del borde de la silueta que miran a la luz se encienden de su color (`reflejos`), más fuerte con
  la luz de costado y más suave en figuras flacas como los esqueletos. `__sinFilo` lo apaga para comparar.

- **Piso negro** (auditoría `t850_negro.cjs`, 18 nov 2026). Tres causas: (1) los temas de mazmorra con dos parches
  (abadía, tumba, cueva, mina, catedral ahogada, interior celestial) pedían `parches[2]` y una de cada cinco baldosas
  salía sin piso: se caminaba sobre negro. Ahora el tercer parche cae al primero y `generarZona` no deja baldosas sin
  nombre. (2) Lo que no es piso y queda entre lo que se juega (`rellenarBolsas` en `zona.ts`, antes solo en cavernas): roca
  del tema en las bolsas encerradas de cuevas, mazmorras de obra (escombro de `ESCOMBRO_TEMA`) y exteriores (macizos,
  ensenadas angostas y una orilla de tres celdas por el filo, que tapa también las zonas donde la costa se deshace). En
  tres vueltas, peñascos bajos si hay piso detrás a 3 celdas, medianos hasta 7. No bloquea, no toca lo caminable, azar
  propio al final. Las islas del abismo y del cielo no se rellenan. (3) La niebla no tapa `z.roca` con piso visto a 3
  baldosas (antes al lado: el centro de un macizo quedaba como un ojo negro). Además a cielo abierto se explora todo lo que
  entra en pantalla (en pantallas grandes el círculo dejaba los costados negros). `__sinRelleno` apaga el relleno.
  El relleno es un derrumbe compuesto, no una montaña de la misma piedra: el suelo del hueco va en penumbra (`z.relleno`
  y `z.rellenoPiso`, el piso del lugar oscurecido y cortado por celda en `escena.ts`) y encima piezas sueltas con distancia
  entre ellas (más juntas y bajas en la orilla, raras y grandes adentro), sin repetir la misma cerca: en mazmorras de obra
  lienzos de `muro_obra` rotos, pilas, contrafuertes, columnas y cascajo (`cat2_escombro`, `for2_escombros`,
  `campo_escombros`); a cielo abierto roca del tema con matas, ruinas y piezas propias (`EXTRA_FUERA`). Los peñascos de la
  costa, el contorno de las cuevas y el escombro del frente cambian de cara (misma huella y mismo `bloq`).
  `CLARO=1 FOTOS=1 FOTO=1 node juego/herramientas/t850_negro.cjs 2` recorre las 96 zonas (unos 25 min) y guarda las
  peores vistas en `/tmp/requiem-pruebas/negro`. Ojo: las zonas visitadas quedan en `zonasVivas`, para comparar hay que
  generar con `generarZona` directo o abrir otra página.
- **La misma zona siempre** (`t855_determinismo.cjs`): las escenas de los mundos abiertos barajaban con
  `.sort(() => r() - 0.5)` y Chrome ordena distinto en frío (inserción binaria) que con la función compilada (de a uno):
  según cuántas zonas se hubieran generado antes en la sesión, la misma zona salía con otros cofres, otro relieve y otro
  `bloq`. Ahora se baraja a mano como en frío (lo que ve una partida al cargar). Nada de comparadores al azar en la
  generación. La prueba genera las 96 zonas en frío y en caliente y las compara; con `FRESCO=archivo.json` genera cada
  zona abierta en una página nueva (frío de verdad) y guarda o compara lo caminable.
- **Clima en mosaico sin costuras** (`dibujarClimaPfx` en `pfx_mundo.ts`): las teselas se enciman 48 puntos y se funden
  (`mascaraTesela`) y el cuadro recortado va con su corrimiento (`tesela` en `pfx.ts`). Antes la ventisca dejaba una raya
  negra a lo ancho (y = 360) y un corte a lo alto (x = 640).
- **Rosetón del nivel** (`ui/sello_nivel.ts`, lo llama `selloNivel` en `ui/juego_ui.ts`): pieza forjada pixel a pixel
  con la paleta y la luz de la barra (hierro con cuatro lóbulos remachados, filete de latón, esmalte oscuro y cifras de
  pixel en relieve, 6x9 y 5x7 para el 100) en la punta de la ojiva del orbe de vida (entre los orbes en el táctil, a 1 o
  1,5 puntos). El canal de oro se llena con la experiencia hacia el nivel siguiente, desde arriba en el sentido del reloj.
  Al subir arde 3,5 s (esmalte al rojo, anillo y chispas, con `acc.destellos`). No va en `src/engine/gotico` para no
  cambiar `__PINTOR__`. El de antes Rick lo vio "como un parche" (18 nov 2026). Prueba: `t840_nivel.cjs [etiqueta] [vistas]`
  (pc, pc1080, ipad, movil; capturas en `/tmp/requiem-pruebas/nivel`).
- **HUD forjado (el de por omisión desde el 19 nov 2026)** (Rick: "un HUD que cubra todo el borde de abajo como
  Diablo 2, encima del juego y no en una franja negra", y lo aprobó el mismo día). Sale en PC, iPad y teléfono. Opciones,
  HUD (Forjado o Clásico) guarda el campo opcional `opciones.hud = 'clasico'` para volver a la barra de siempre (sin el
  campo es el forjado, `hudForja()` y `fijarHud` en `nucleo/lienzo.ts`). `window.__hudNuevo` (true o false) manda por
  encima, para las pruebas. La red de seguridad sigue: si la pantalla de PC no tiene ancho para el panel va la barra.
  - **Rehecho el 20 nov 2026** (Rick: "un HUD mejor que el de Diablo, con intención"; la crítica: los orbes metidos 160
    puntos adentro robaban ancho de pelea, seis renglones de mensajes encima de la pelea, piedra muerta en la banda, el
    recurso de la clase no se entendía y el canto de arriba era un corte recto). Mismo taller, otra disposición y otro
    sentido. Lo de abajo describe lo de ahora.
  - PC (`ui/hud_forja.ts`, geometría y talla en `ui/forja_panel.ts`): los orbes anclan las esquinas (centro a 64 puntos
    del borde a 720, antes 240) en casas de arco apuntado más chicas; la gárgola (vida) y la doliente (maná) se asoman por
    detrás del riñón de cada casa, sobre su pedestal. El medio es una consola baja (62 puntos a 720, antes 88; 112 a 1080,
    antes 156): las placas del menú de a dos por dos en las puntas (personaje, inventario, habilidades, mapa | agresivo,
    correr, registro, menú), los dos poderes en torres que rompen la cornisa con el botón del ratón grabado en la cresta,
    cinco atajos a cada lado con su tecla, el cinturón partido en dos pares (1 y 2, 3 y 4, cada uno con su tecla y sus
    cuentas en la misma fila) y en el centro el **altar**: arriba la Marca (el rosetón) en su frontón y abajo el nicho de
    la reliquia de la clase. La experiencia corre por la cornisa de pozo a pozo. Pináculos en cada pilastra, y la sombra del
    panel sobre el mundo es larga y suave (`sombraMundo: 14`). Entre cada casa y la consola va un hombro de muro bajo (y
    más allá de las casas en pantallas de más de 1494 puntos de dibujo). El núcleo pide 924 puntos (antes 936).
    Lo tallado: 11,1 % de la pantalla a 720 (antes 14,8), 13,4 % a 1080 (antes 17,1): 34 mil y 77 mil puntos más de mundo.
  - **La Marca es el corazón del HUD** (`ui/forja_viva.ts`, `pulsoHud`): el rosetón del nivel es la brasa que el héroe
    lleva clavada (`dibujarRoseton(..., brasa)`, solo el forjado: el esmalte es carbón con manchas que arden). Respira con
    la experiencia hecha, arde al subir de nivel (y la canaleta de la experiencia relumbra), late con aros cuando la voz
    de la Marca habla (`vozMarca` deja `j.vozMarcaHud`), late más con un jefe despierto, se cubre en los pueblos y con el
    héroe muerto el panel entero se apaga y ella no (canon: la Marca que no se apaga). Fisuras encendidas en el frontón y
    chispas que suben.
  - **El estado hecho cosa**: vida bajo 30 %, las grietas de la casa sangran luz con el latido y bajo 25 % el vidrio del
    orbe se raja (entero al morir); la vela de la doliente es el maná (se consume, con menos de un cuarto tiembla y humea,
    sin maná o sin lo que cuesta el poder derecho se apaga); la racha de 3, 5, 8 y 12 muertes (`j.racha`) hace correr
    sangre por la piedra, que se seca en 12 s y se va en 30; en el aro del orbe de vida el veneno (cuentas verdes y
    burbujas), la escarcha (agujas hacia adentro), el sangrado (regueros por el vidrio) y el fuego recién recibido
    (`h.ardeT`, lo pone `danar`); el trago sube por el orbe (`h.bebio`, lo pone `beberPocion`) y la copa relumbra; con un
    jefe cae ceniza con brasas y se junta en el canto de la piedra. Nada de esto se guarda.
  - **El jefe** (`ui/forja_jefe.ts`): un dintel de piedra con herrajes que baja colgado de dos cadenas, rebota y queda;
    la vida es un canal de sangre con el tramo recién quitado en pálido, se sacude con cada golpe y al morir el jefe las
    cadenas lo sueltan. La frase del jefe sigue debajo. La barra de siempre queda para el Clásico.
  - **La reliquia de la clase** (`ui/forja_reliquia.ts`, `reliquiaClase`; `recursoClase` queda para el Clásico): arcanista,
    tres gemas engastadas que se encienden del color del elemento guardado (Rick no entendía las cargas); berserker, un
    canal de brasa con casquillos que arde al tope; monje, tres cuentas en un cordón que se consume; nigromante, seis
    calaveras; cazadora, halcón, mira con las marcas y cepo con las trampas; templario, el sol del aura con su nombre y su
    fuerza; druida, hombre, lobo y oso con el tiempo de la forma; alquimista, sus frascos (el que se llena, a medias).
    Con su rótulo abajo y la ayuda al pasar el ratón (en el táctil, tocándola).
  - **El registro** (`ui/registro.ts`): los mensajes son a lo sumo tres renglones en combate (cuatro fuera), cada uno
    cortado a dos, y se van en 5 s (antes seis renglones largos durante 7 s). Nada se pierde: `msg` guarda todo en
    `registroDe(j)` (300 líneas, no se guarda en la partida) y el registro entero se abre con H, con su placa en la consola
    o, en el táctil, con su botón junto a la misión. Rueda, flechas o arrastrar; H, Esc, la X o un clic afuera lo cierran.
  - Pruebas de lo nuevo: `t955_hud_estados.cjs <etiqueta> [vistas] [estados|recursos|todo] [clases]` fuerza cada estado
    con ganchos (vida, maná, estados, trago, racha fresca y seca, nivel, voz, mensajes, registro, jefe, pueblo, muerte y
    la reliquia de cada clase vacía, a medias y llena) y `python3 juego/herramientas/t955_lamina.py <etiqueta> [vistas]`
    arma las láminas en `/tmp/requiem-pruebas/hud2/estados`. `window.__hudPulso` es el pulso del último cuadro.
  - Costo (`t956_hud_costo.cjs [vistas]`, la fase interfaz del F3 con la vida fija; `PARTES=1` cada estado por separado;
    `URL=` otro servidor para comparar): en la nube, quieto 0,44 a 0,47 ms a 720, 0,42 a 0,54 a 1080 y 0,57 a 0,70 en el
    teléfono (antes y ahora). Con vida al 12 % suma 0,1 a 0,15, veneno 0,05, racha 0,03, el jefe nada que se mida. Con todo
    a la vez (12 % de vida, veneno, jefe y racha de 12) a 1080 sube de 0,43 a 1,0 a 1,4: ese caso sí pasa de 0,3 ms.
    El dintel del jefe y los mensajes se dibujan en `dibujarArriba`, fuera de esa fase (igual que la barra de antes).
    Ojo: `t950` mide con la vida subiendo (cuadros nuevos del orbe) y da números que saltan de 0,5 a 20 ms; no sirve
    para comparar. `t950`, `t953` y `t951` aceptan `SALIDA=`, y `t650` y `t651` ahora `URL=`.
  - Todo se esculpe en un mapa de alturas con material (`Taller` en `forja_taller.ts`: formas con bisel por distancia de
    chaflán, elipsoides y cápsulas con unión suave, anillos, pozos, surcos, sillares) y se hornea una vez por tamaño con la
    luz de la barra: normales, sombra que cae, oclusión, contorno y tramado (unos 150 a 400 ms la primera vez, `__hudForjaMs`).
    Por cuadro solo van los orbes (`orbe` del motor con el nivel a punto entero, cacheado, dos nuevos por cuadro como mucho),
    los íconos, las recargas, las cuentas y los números.
  - Pixel entero: el panel va en puntos de dibujo de D puntos del lienzo (D = redondeo de RES × 1,15: 1 a 720, 2 a 1080 y
    1440, 3 a 2160) pegados en el espacio del aparato. A 1080 va la talla compacta. El rosetón se dibuja con `rejilla`.
  - Casillas de poder (`ui/forja_habilidad.ts`, Rick: "mucho, mucho mejores"): el ícono de `iconos_hab.ts` pintado al
    tamaño exacto, con bisel de vidrio a pixel (`iconoPixel`), la sombra que gira a pixel con los segundos,
    tinte azul sin maná y rojo sin furia, encima y apretado, y un destello al quedar listo. Lo usan el panel de PC, los
    medallones del táctil y la elección de poderes (`casillaElegir`, solo con el HUD forjado).
  - Cámara: `ALTO_HUD` en `lienzo.ts` (96 el de siempre) entra en `aPant`, `aMundo` y la cámara del jefe. El panel pone
    su banda + 10 y el héroe queda en el medio de lo que se ve arriba del panel. Los clics, `__aPant` y el minimapa siguen
    la misma cuenta. Lo tallado (máscara del marco) no deja caminar; lo transparente encima de la banda es del mundo.
  - Táctil (`ui/hud_forja_tactil.ts`, lo llama `hud_tactil.ts` cuando `disposicion()` trae `orbV`): orbes en las esquinas
    de abajo en sus casas, el rosetón (la Marca, con su brasa) en la punta de la de vida, el cinturón de cuatro en su
    bandeja al centro con el nicho de la reliquia de la clase encima (tocarla dice qué es; en el teléfono va al doble y
    sin rótulo), la rueda (Golpe, Poder y tres
    atajos) sobre un cuarto de rosetón de piedra alrededor de la casa del maná, y la experiencia en una canaleta por el
    borde. La misión pasa arriba a la izquierda, con el botón del registro a su derecha (44 pt). Lleva lo mismo que late
    en PC (grietas, vidrio, estados, trago, racha, ceniza, dintel del jefe, la muerte) menos las esculturas y la vela. El
    teléfono va más chico. La zona del pulgar izquierdo queda libre. Manda el aparato: un PC con pantalla táctil (puntero
    fino) lleva el panel de PC, que también se toca (`aparatoTactil` en `main.ts`).
  - Con el HUD forjado en 2560 × 1080 el lienzo ya no se corta en 1600 de ancho (quedaba una franja negra a la derecha).
  - **Orbes** (`ui/forja_orbe.ts`, Rick: lleno "se lee como una bola de billar"): el orbe es propio del HUD (no el del
    motor, que queda para la barra de siempre y no se toca por `__PINTOR__`). El líquido llega a la vista hasta 0,93 del
    alto (`nivelVisto`; con 0,8 Rick lo vio el 20 nov como vida que faltaba: "tengo la vida full pero no parece"): lleno
    queda un casquete fino de vidrio y siempre se ve la lámina, con su canto de adelante claro, la
    cara de arriba vista de canto con destellos que corren, el canto de atrás que cierra la elipse, el menisco que trepa
    por el vidrio y olas que no se quedan quietas ni llenas. Adentro volutas de ruido torcido que dan la vuelta en 16
    cuadros a 10 por segundo (`CUADROS_LIQ`, `cuadroLiq`), hilos de luz, más claro al frente y hundido hacia el borde y
    el fondo. Lab sin servidor: `npx tsx juego/herramientas/t953_orbes.mts` (el del motor y tres cuadros del nuevo al
    100, 50 y 15 %, en `/tmp/requiem-pruebas/hud/orbes_lab.png`).
  - **Íconos de habilidad** (Rick, 19 nov 2026: "¿y los íconos nuevos de las habilidades?"): las 240 son pixel art pintado
    al tamaño exacto en que se ven (46 y 26 en el panel, 40 y 22 a 1080, 34 en el árbol, la elección y los medallones
    del táctil a lo que pidan; más de 64 se pinta a una base chica y se agranda por enteros). `icono_pintor.ts` (sin DOM)
    pinta formas por distancia con signo en 32 x 32 unidades, cada una con su rampa de 6 tonos de sombra corrida de matiz,
    la luz de arriba a la izquierda del HUD, sombra que cae, contorno selectivo y el filo del elemento en el canto de la
    sombra, sobre el fondo del elemento en bandas (lo físico toma el tono de la clase) con Bayer solo entre banda y banda.
    `iconos_motivos.ts` tiene los motivos (armas, cuerpos, bestias, elementos, signos) y `iconos_recetas.ts` una
    composición propia por id (las definitivas con el aro de oro y gemas). Las seudo habilidades (el golpe con el arma de
    la clase, agresivo y calmo) caen a la receta de su glifo. `iconoPintado` y `iconoPixel` siguen con la misma firma y
    `iconoHab` y `discoHab` pegan a puntos enteros del aparato. Se pinta cuando se pide, unos 2 a 3 ms cada uno
    (`window.__iconosHorneado`). Habilidad nueva: su fila en `RECETAS`, distinta de las de su clase. Lab sin servidor:
    `npx tsx juego/herramientas/t971_iconos_lab.mts todo` + `python3 juego/herramientas/t971_lamina.py` (una lámina por
    clase en `/tmp/requiem-pruebas/iconos`, `REV=id,id` arma una de revisión). En el juego: `t970_iconos.cjs <etiqueta>`
    (las 240 a cada tamaño y el tiempo), `t970_antes_ahora.py` y `t972_iconos_juego.cjs [vistas] [clases]` (HUD, árbol y
    elección).
  - **Atajos vacíos** (Rick: "llenan el panel de cajas vacías"): el marco de todos los cuadros lleva cada atajo como un
    rebaje apenas tallado en la piedra y la tecla apenas marcada en una plaquita de piedra. El marco con los atajos llenos
    (`tallarMarco(g, true)`: bisel de hierro, hueco, remaches y la tecla de latón) se hornea solo en el pedazo de los
    atajos (`cajaAtajos`, `Taller.recorte`) y se pega encima de cada atajo con poder (`rectAtajo`: los vecinos se reparten
    el hueco). Vacío se asoma a medias con el ratón encima (y una luz tibia) o latiendo mientras se elige un poder
    (`ui.der === 'elegirHab'`). Los clics siguen iguales.
  - **Letra de pixel** (`ui/letra_pixel.ts`): 5 x 7 con minúsculas, cifras, signos y los acentos (á é í ó ú ü ñ y
    mayúsculas), a puntos enteros del aparato, en relieve (luz arriba, sombra abajo, canto que cae) o grabada (hundida
    con su labio de luz). `textoPixel`, `anchoPixel`. La usan el rótulo y las cifras de la reliquia de la clase (elige el
    rótulo que entra), el nombre del jefe en su dintel, los letreros al pasar por las placas, la experiencia y los orbes
    (`letrero`) y los números de los orbes del táctil. Las fichas de los poderes, las pistas de los objetos, los mensajes y
    el registro siguen con la letra de siempre (son párrafos).
  - **Esculturas**: van del tamaño que Rick quiere, medio escondidas tras cada casa. La doliente se talla sin vela
    (`doliente(f, s, sinVela)`): la vela se dibuja por cuadro (`velaMana`).
  - Opciones: con la fila del HUD y la de las barras de vida son 15 filas y el alto de la fila baja lo que haga falta para que la losa entre.
    `t954_hud_opcion.cjs [pc|movil]` elige Clásico, recarga y vuelve a Forjado (`__hudVisto` dice cuál se dibujó).
  - Prueba: `node juego/herramientas/t950_hud.cjs <etiqueta> [vistas]` (pc, pc1080, ultra, ipad, movil, pctactil;
    `HUD=0` saca la barra de siempre). Los recortes de cerca: `t953_hud_detalle.cjs <etiqueta> [pc,pc1080,ipad]` y
    `python3 juego/herramientas/t953_lamina.py <etiqueta>` (`/tmp/requiem-pruebas/hud/detalle/lamina_detalle.png`): vida baja con latido, un poder en recarga, el destello de listo, clics de verdad
    (cinturón, tecla 2, bolsa, personaje, poder derecho, el mundo encima del panel), toques de 44 pt sin cruces y el costo
    de la interfaz. `python3 juego/herramientas/t950_lamina.py antes <etiqueta>` arma `lamina_hud.png` en
    `/tmp/requiem-pruebas/hud`. Sin servidor: `npx tsx juego/herramientas/t951_esculturas.mts [ampliación]` (las esculturas
    y el marco entero a 1280 x 720, 960 x 540 y 1707 x 540). `HUD=0` también saca la barra de siempre en
    `comun_pruebas.cjs`, `t650_zoom` y `t651_zoom_pick`.
  - **Filas del cinturón** (sexta pasada, `pilaCinturon` y `FILAS_CINTO` en `juego/heroe.ts`): cuántas pociones apila cada
    columna según el cinto, como en Diablo 2. Los cintos no traen el dato: va por la base (faja de tela 2, cinturón de cuero
    y tahalí 3, de malla, cinto del verdugo y ceñidor de placas 4, otra base 3) y sin cinto 2 (en Diablo 2 es 1: el héroe de
    salida no lleva cinto). Lo que ya está en el cinturón no se toca: si hay más que las filas se ven todas las cuentas
    (`filasColumna`) y solo no entra más. **Rick lo descartó el 21 nov 2026 ("es Diablo 2 amigo, 4 pociones"): toda columna apila 4,
    con o sin cinto.** La regla por cinto queda apagada detrás de `__cinturonPorCinto` (también el renglón del tooltip).
  - **Sexta pasada**: las grietas de vida baja se tallan (`grietasHondas`: surco oscuro con labio de luz) antes de sangrar luz y
    no se apagan entre latidos; la ceniza del jefe sube hasta 4 con cresta clara y brasas, más copos y algunos de 2 x 2.
- **Paso fino y caché**: tocar el motor de cuerpos cambia `__PINTOR__` y el héroe con equipo se repinta entero (en PC unos
  40 s los 8 rumbos y otros 45 s los 16 con 2 obreros, ahora van 4). En ese rato camina en 8: no es que se pierdan.

- **Copias de la partida** (`copiaRotativa` en `main.ts`): antes de escribir, la partida anterior pasa a `marca.copia1`
  (como mucho una vez cada 10 min) y la copia1 vieja a `marca.copia2` una vez por día. Opciones, Partida, Copias vuelve a
  una (`abrirCopias` en `traslado.ts`, deja la de ese momento en `marca.respaldo`). Al traer o recuperar una partida se
  marca `__sinGuardar` para que el autoguardado no la pise. Prueba: `t800_copias.cjs [pc|movil]`.
- **Tope de oscuridad** (`dibujarLuz` en `escena.ts`): 0,88 (antes 0,97, el piso lejos de la luz quedaba negro puro). Lo negro que
  queda es la niebla de lo no explorado. `__topeOscuro` para comparar.
- **Accesibilidad** (`nucleo/accesible.ts`): Temblor (0 a 100 %) multiplica todo temblor de cámara, la patada de cámara y
  las cinemáticas; Destellos suaves baja a 30 % los fogonazos de pantalla completa (relámpago, poderes grandes).
- **Topes de estadísticas** (`calcular` en `heroe.ts`): crítico 75, esquiva 60, robo de vida y de maná 30, además de
  resistencias 75, reducción 50 y bloqueo 75. Lo roto no suma daño %. Auditoría: `t810_estadisticas.cjs` (poner y quitar
  objetos deja todo igual, cambiar equipo no cura, las mejoras que terminan no dejan nada, topes por clase).
- **Lo botado no vuelve solo**: lo que el jugador suelta al piso lleva `botado` y `recogerSolo` lo salta (con clic sí).
  Prueba: `t820_botar.cjs`. `window.__ui` es el estado de la interfaz para las pruebas (importar el módulo da otra copia).

- **Pantalla grande de PC** (`ajustar` en `nucleo/lienzo.ts`, 1080 o más puntos de alto, sin táctil): el lienzo va a la
  resolución exacta de la pantalla y el mundo a 1, 2 o 3 puntos por punto (Lejos, Cerca, Muy cerca). Lejos es como se ve
  en el Artifact (Rick, 18 nov 2026: a 1920 × 1080 salía duplicado y con Windows al 125 %, borroso). La barra y los menús
  van a unos 720 de alto lógico. `__sinNativo` vuelve a lo de antes.
- **Pistas y páginas**: `envolver(texto, ancho, tam, fuente)` mide con la letra con que se dibuja (medir Georgia y dibujar
  Cinzel sacaba el texto del marco). Prueba: `t830_pista.cjs`.

## El peso de los poderes (4 dic 2026, rama `movimiento`)

Rick jugó el modo B: "los poderes de verdad dejan mucho que desear", "smooth movements". Todo es de lo que se ve, más un respiro de
cámara al soltar: daño, alcance y el momento del golpe no cambian. Vive en `render/peso_poder.ts`, con ganchos de una línea en
`escena.ts` (`pesoHeroe` y `dibujarGolpesPoder` después del cuerpo, `posturaPoder` junto a `reaccion`, `desdeMano` en
`dibujarProyectil`, `lujoArma` en `estelaArma`), `energia.ts` (el fogonazo del pecho va detrás y a media fuerza) y `mundo.ts`
(`soltarPoder` al resolver un poder que se lanza). `inclinar` de `dinamica.ts` ahora se exporta. **`__poderesPlanos` vuelve a todo
lo de antes**, en el modo actual y en el B.

- **Lo que estaba mal** (videos de t2950 a 25 por segundo): el conjuro salía de un punto fijo (media casilla adelante, a 34 puntos
  del piso), que en el B cae en la cadera mientras la mano está extendida a la altura del pecho; durante la carga no pasaba nada
  en la mano; al soltar, nada en la mano (el fogonazo iba en el pecho y lavaba al héroe); el cuerpo no se echaba atrás ni salía al
  soltar. Los cuadros horneados del B y del motor caen bien con el `golpeEn` del juego (impacto 5 a 8 de 12): la sincronía no era.
- **La mano de verdad** (`manoDe`): el punto de la silueta del cuadro que se ve más adelantado hacia el blanco, en la banda del
  pecho y los brazos (sirve para el sprite y para el B). El templario conjura por la punta de la hoja alzada; gritos, novas, auras,
  mejoras, maldiciones e invocaciones nacen en el pecho. Lo lanzado nace ahí y en 0,16 s se funde con su vuelo de siempre.
- **La carga**: motas del color del poder acuden a la mano, un núcleo de pixel que crece con su halo en rombo que late; en los
  golpes de poder la hoja se carga del color del poder. **Al soltar**: fogonazo en disco de pixel, aro que se abre y se rompe y
  chispas en cono hacia el blanco, del tamaño del poder (`pesoHab`: maná, recarga, definitiva), empujón de cámara hacia el blanco
  y, si pesa (definitivas), un congelado de 0,02 a 0,08 s. **El cuerpo**: lo de arriba se echa atrás 1 a 3 puntos al final de la
  carga y sale hacia el blanco al soltar (franjas enteras, los pies quietos).
- **El arma que luce** (`lujoArma`: rareza y nivel): la estela del golpe dura más, es más viva y toma el color de la rareza (mágico
  azul, raro amarillo, conjunto verde, único oro, legendario naranja); el golpe común con un arma rara o mejor se carga y suelta
  su chispa en la punta.
- Pruebas: `t2950_poderes_b.cjs <etiqueta> <clase> [ids]` (graba cada poder con el reloj a 25 por segundo, anota cuadro, golpe,
  dónde nace lo lanzado y la mano; `BANDERAS=__poderesPlanos` el antes; videos y cuadros en `/tmp/requiem-pruebas/poderes_b/<et>/
  <clase>`), `t2951_templario_armas.cjs <etiqueta> [armas]` (el templario con espada, maza, lanza, cetro, martillo y mandoble en
  el B: espera que el 3D lo pinte y graba un golpe y un poder en cámara lenta) y `t2952_peso_costo.cjs <clase> <ids>`
  (`__pesoMs`: lo que cuesta por cuadro). Ojo: con muchos servidores de Vite andando el vigilante de archivos deja de ver los
  cambios (el servidor sirve el código viejo): reiniciar el servidor antes de creerle a una corrida.
- **El tramo vivo de las cabezas anchas en el B** (`render/tramo_b.ts`, `tramoCabeza`, gancho junto a `respirar` en `dibujarEnt0`;
  `__tramoEje` lo de antes): el horneado del 3D deja el tramo vivo (`hoja[5..8]`) a lo largo del eje, del 72 % a la punta; en el
  hacha doble, la maza, el martillo y el mangual eso es una raya fina por el medio de la cabeza y las hojas quedaban sin fuego, sin
  filo y sin desgaste. Con la silueta del cuadro que se ve, el tramo pasa a cruzar la cabeza de canto a canto (perpendicular al
  mango, hasta 13 puntos por lado) y su máscara de lo que se ve se rehace. Solo modo B; espada, lanza y báculo quedan igual (su
  tramo ya cae en la hoja y el remate: `hoja_check.py` en el scratchpad de la sesión, 0 puntos fuera del cuerpo en quieto y lanzar).
  Prueba: `t2953_tramo_b.cjs [clase]` (hacha rota y en llamas, antes y ahora, en `/tmp/requiem-pruebas/poderes_b/armas_vivas/tramo`).
- **Medidas**: lo que cuesta (`t2952`, ms de JS por cuadro del héroe lanzando cada 0,35 s): bola de fuego 0,33, combustión 0,21,
  espadas votivas 0,19, golpe sagrado 0,18, canto del último invierno 0,9 la primera vez (se arman las inclinaciones) y 0,18 después.
  El templario con espada, maza, lanza, cetro, martillo y mandoble en el B: el 3D lo pinta con cada arma en 83 a 104 s y cada cuadro
  de atacar y lanzar lleva el arma de verdad (`lamina_templario_armas_golpe.png`). Las armas vivas del templario, actual contra B
  (`armas_vivas/lamina_templario_actual_vs_b.png`): fuego, frío, rayo y veneno sobre la hoja en el B igual que en el actual.
- Pasaron tsc, t223 de las ocho clases (el templario falla `golpe_escudo` también con `__poderesPlanos`: no es de esto), t440,
  t450 y t500.
- Flojo: las poses de lanzar del B las hace el horneado y algunas casi no se mueven (el nigromante tiene el brazo afuera desde el
  reposo, la arcanista abre el brazo desde el primer cuadro, el templario alza la espada y la sostiene): eso pide recetas nuevas en
  `hornear_b.cjs` y empacar, que no se hizo. El gran fogonazo blanco de las espadas votivas sigue (es del proyectil horneado). El
  desgaste del hacha rota sobre el tramo nuevo se lee poco a la escala del juego. Nada se miró con tarjeta ni en un teléfono.
- **Las poses de lanzar y de los golpes del B** (bloque `PODER_B` en `juego/herramientas/b3d/hornear_b.cjs`, `PODER_B=0` lo de antes):
  el templario descarga la espada de lo alto en el cuadro del golpe al lanzar (antes la alzaba y la sostenía), los golpes de arma de
  los héroes (`hachazoDe`) llegan arriba, se sostienen un cuadro, bajan de un solo cuadro y rematan antes de volver (antes subían y
  bajaban parejo en dos cuadros), y arcanista, druida y nigromante recogen la mano y el arma y sueltan con el brazo hacia el blanco
  (antes el brazo del reposo quedaba afuera de punta a punta). El cuerpo carga y suelta con la curva `lanza` de `estDe`. Sin empacar:
  se hornea solo atacar y lanzar a otra carpeta (`CUADROS_B=/tmp/requiem-pruebas/poderes_b/cuadros_b ACCS=atacar,lanzar FORZAR=1
  node hornear_b.cjs <clases>`, 20 s por clase) y `b3d/poses_poder.py` junta esas recetas en `public_prueba/mov/b/poses_poder.json`
  (ojo: vuelve a poner atacar de nigromante y monje, que no cambian: sacarlos). El juego las pone encima de las del empaque
  (`motor/assets.ts`, cambia la versión del B para que el héroe con equipo se repinte en vivo con ellas) y `render/poses_b.ts`
  repinta en segundo plano solo atacar y lanzar del héroe de salida (`pintarSueltoB`, unos 60 s los 8 rumbos; mientras, lo
  horneado). `__posesViejas` lo de antes. Láminas de las poses: `/tmp/requiem-pruebas/poderes_b/pose_<clase>_<acc>_so.png` (arriba
  el empaque, abajo lo nuevo).

## Poderes del templario rehechos (4 dic 2026, rama `movimiento`)

Rick jugando el templario en el B: "pasamos a 3D, todo debería verse mejor". A la escala del juego los 24 poderes se veían casi
iguales en los tres modos y modestos (un arco fino de oro y una columna fina en casi todos, la Embestida casi sin nada, las Espadas
votivas lavando la pantalla a blanco, el Veredicto y la Sentencia como montones de luz con números). Ahora cada uno tiene su forma.
Todo vive en `render/templario.ts` (de pixel a puntos enteros, por capas: cuerpo oscuro que tapa, el color y el filo; formas
armadas una vez por rumbo y tamaño en lienzos, `spriteGira` y `spriteFrente`; lo del piso queda un rato). Solo de lo que se ve y se
oye: daño, alcance, tiempos y la partida no cambian. **`__templarioViejo` vuelve a todo lo de antes** (también los tajos y lo que se
ocultó). Funciona igual en el actual y en el B. No toca `src/engine/gotico/`.

- **Ganchos** (una línea cada uno): `seguirMateria` de `poderes_vivos.ts` llama `seguirTemplario` y le pasa primero cada golpe
  (`golpeTemplario`) y cada efecto nuevo (`efectoTemplario`) de un poder del templario; `sinHorneado` no pinta lo horneado de esos
  poderes (`ocultoTemplario`: castigo, columna, pilar, martillazo, estocada, impacto y saeta sagrados, pilar sagrado, lluvia de
  astros, bendición, polvo de la carga), `energia.ts` no los hace estallar ni pone la cinta a sus proyectiles y `luces.ts` no los
  alumbra (`lucesTemplario` da su luz, más contenida); `escena.ts` dibuja sus proyectiles (`proyectilTemplario`, antes del cometa) y
  mete `itemsTemplario` en el orden del mundo; `tajos.ts` usa `TAJO_T` (la media luna de cada golpe más ancha y con su color; el
  golpe con el arma del templario en acero con filo de oro pálido); `presencias.ts` no hace el haz blanco de la mejora del Corte, el
  Juramento, el Rezo ni la Égida (lavaba al héroe).
- **Cada poder**: Golpe sagrado, un mazo de luz que cae sobre el blanco (rayas de la caída encima, se levanta y se apaga), el sello de
  la orden marcado en el piso que se enfría de oro a marca oscura, dos ondas, grietas que brillan y la luz que le sale de adentro.
  Racha devota, tres tajos rectos de acero (el último de oro) que se ven de a uno, cada 0,09 s, con su chispa y su golpe de metal (el
  daño cae junto, como siempre). Filo del alba, la raya de horizonte y el sol rosa y naranja que sube detrás del blanco con sus
  rayos, y la vida que vuelve en motas. Embestida, el escudo de lágrima por delante, la luz en franjas atrás y polvo en el camino; al
  llegar el choque del escudo, tres cuñas de aire, la onda, grietas y los surcos del blanco que se arrastra. Corte del sello, el sello
  de la orden queda en el aire sobre el blanco, gira como una moneda, vuela al héroe y le aviva el aura con un aro. Veredicto, la
  espada de luz enorme que cae y se clava (hundida en el piso), el círculo del juicio del radio del estallido y grietas. Espadas
  votivas, seis espadas que se forman en corro mientras conjura, giran alrededor del héroe y salen por su rumbo; en el blanco se
  clavan con un destello en cruz. Sentencia final, la campana de bronce que cae sobre el lugar, tres ondas, el sello grande y ocho
  espadas que se clavan en corro una tras otra. Saeta de fe, la lanza con cabeza de cruz y su estela. Mazo de la vigilia, el mazo que
  gira con su rastro. Campana de penitencia, la campana sobre el héroe que tañe (las ondas del tañido en el aire) y tres ondas por el
  piso. Cielo abierto, cada columna con su mira que se cierra antes de caer, el haz con canto oscuro y el sello donde pega. Coro de
  los sellos, siete sellos que suben en corro con su hilo de luz, giran, y la ola. Juramento, la espada clavada delante del héroe y
  las cruces del aura que suben. Rezo, la cruz verde sobre la cabeza y las motas que entran. Égida, el escudo grande de luz delante
  que se achica hacia el héroe. Embate de escudo, el escudo que golpea, las cuñas y el blanco que se arrastra. Las auras, cada una
  con lo suyo de pie alrededor del héroe además del sello de siempre: brío, cinco espadas rojas que giran; vigilia, el halo sobre la
  cabeza y cruces que suben; zarzal, púas que salen del piso; firmeza, seis escudos que giran; brasa santa, lenguas de fuego;
  presteza, cheurones de viento; sentencia, el ojo sobre la cabeza y un grillete de runas sobre cada enemigo adentro.
- **Sonidos** (revisados uno por uno con una sonda que intercepta `Sonido.efecto`): los golpes de poder (`anim: 'atacar'`) solo
  sonaban `tajo` al empezar y el del elemento al pegar; el Veredicto y la Sentencia declaran `explosion` y el Embate `bloqueo` y
  nunca sonaban. Ahora suenan al pegar, y además: Golpe sagrado metal y luz, Racha los dos golpes de metal escalonados, Filo luz y
  curar, Embestida metal al salir y escudo al chocar, Corte luz al pegar y al llegar el sello, Sentencia la campana, Campana de
  penitencia la campana (antes `luz`), Coro dos campanas, Juramento metal, Égida luz, Mazo metal al pegar, Cielo luz y metal por
  columna. Nada nuevo de síntesis. Nadie lo oyó con oídos.
- **Pruebas**: `t2963_templario.cjs <etiqueta> [ids]` (URL con `?modo=b` o `?modo=actual`; los 24 y el golpe, el Embate con un
  escudo puesto solo al pedirlo, los zombis a un lado para que no tapen al héroe, la Embestida con los blancos lejos;
  `BANDERAS=__templarioViejo` el antes; salida `/tmp/requiem-pruebas/templario/<et>/<modo>`, con `<id>_pos.json`),
  `python3 t2963_lamina.py antes ahora b|actual` (tres cuadros alrededor del golpe, antes y ahora: `lamina_<modo>_<n>.png`;
  `CERCA=ids` al doble), `python3 t2963_blanco.py <et> <modo>` (el t996_blanco de estas capturas), `t2964_combo.cjs <et>` (combo
  a velocidad real en mp4: `combo_<et>.mp4`) y `t2965_templario_costo.cjs <ids>` (ms de JS por cuadro con un poder activo,
  `__medirTemplario`, `POR=1` por pieza, `TACTIL=1` el teléfono, `INTERVALO=`). Ganchos: `__templarioMs`.
- t223 templario: `golpe_escudo` fallaba porque el héroe de la prueba no lleva escudo (el poder lo pide y avisa: es lo que tiene
  que pasar). La prueba le pone uno para ese poder.
- **Medidas** (4 dic 2026, en la nube cargada). Blanco (t2963_blanco, el peor cuadro, héroe / blanco, B antes y ahora): Espadas
  votivas 40,3 / 11,2 a 1,2 / 0,8 (el lavado era la luz de la salva de saetas sagradas junto a la mano y su cinta de energia.ts, no
  el dibujo), Sentencia 6,9 / 17,8 a 2,5 / 4,2, Veredicto 3,3 / 12,1 a 2,4 / 4,6, Juramento 12,6 a 3,7, Égida 10,4 a 3,0, Rezo 9,2
  a 2,2, Coro 9,0 a 2,4, Cielo abierto 8,9 a 5,6, Mazo 7,1 a 1,3, Campana 6,5 a 4,4, Corte 5,9 a 0,9; los demás quedan igual o
  bajan; todo bajo 6 % en los dos modos (en el actual lo mismo). Costo (`t2965`, un poder activo a la vez, ms de JS por cuadro de
  este módulo): de 0,02 a 0,3 casi todos, Embestida 0,2 a 0,7 (el polvo del camino), Coro 0,38, Cielo abierto 0,52 a 0,64 (ocho
  columnas con sello y grietas), auras 0,07 a 0,18; con el poder lanzado cada 0,35 s (varios encima) Cielo y Coro llegan a 2 a 3 ms
  con la máquina a 9 cuadros por segundo. Teléfono (`TACTIL=1`): Cielo 0,52, Espadas 0,12, aura de sentencia 0,14 (la mitad de
  chispas, aros con menos tramos, grilletes sobre 4). Lo caro era el sello del piso armado cada cuadro: ahora sale de un lienzo por
  tamaño y calor (`selloImg`), y los aros van por tramos (`aro`).
- Láminas: `/tmp/requiem-pruebas/templario/lamina_{b,actual}_{1..5}.png` (cada poder, tres cuadros alrededor del golpe, antes a la
  izquierda), `cerca_b.png` (los seis más fuertes al doble), `combo_{antes,ahora}.mp4` y `combo_*_tira.png`.
- Pasaron: tsc, t223 templario (24, 0 malos), t440, t450, t500, t1001 y t760 templario (24, sin errores).
- Flojo: el héroe y los blancos de las pruebas quedan muy pegados en la pantalla y el mazo y la campana caen encima de los dos: se
  leen, pero tapan un instante al héroe (el blanco de los dos queda bajo 5 %). El golpe con el arma cambió poco (acero con filo de
  oro y una cruz chica al pegar). Las auras se ven chicas a la escala del juego (son de pie y alrededor, a 1,6 casillas); el aro del
  sello grande de siempre sigue siendo lo que más dice el color. El Filo del alba se lee como una rueda rosa más que como un sol si
  el blanco es alto. Los sonidos son los que había (nadie los oyó). Nada se miró con tarjeta ni en un teléfono de verdad.

## Las auras del templario a su radio (5 dic 2026, rama `movimiento`)

Las siete auras del templario se veían chicas: un sello del tamaño del héroe y piezas de pie a 1,6 casillas, cuando el efecto llega
a 5 casillas (brasa santa), 6 (brío, vigilia, zarzal, firmeza, presteza) o 7 (sentencia), según `radio` en `datos/clases.ts`.
Ahora vive en `render/aura_grande.ts`, con ganchos de una línea en `presencias.ts`: `itemsAuraGrande` en vez de `dibAura`,
`seguirAuraGrande` en `seguirPresencias` y `rimAura` al final de `rimHeroe`. Lo de pie de `templario.ts` sigue igual (espadas, halo,
zarza, escudos, llamas, viento, el ojo y los grilletes). **`__aurasChicas` vuelve a todo lo de antes.** Solo es dibujo: el juego y
la partida no cambian, no toca `src/engine/gotico` y el druida (roble) sigue con lo de siempre.

- **El campo consagrado en el piso, al radio de verdad**, en el color del aura. Se arma punto por punto según la distancia al borde
  en puntos de pantalla:
  - un velo que se espesa hacia el borde, con trama Bayer 4 x 4: 4 % en el medio y 55 % junto al borde;
  - un resplandor de 6 puntos por dentro del borde;
  - el borde, de 3 puntos, con el canto de afuera más claro y la sombra oscura por fuera.

  Así se lee como un área y no como un aro de puntería. Encima van:
  - lo propio de cada aura en el borde: las puntas de espada del brío, las cruces de la vigilia, las púas del zarzal, los remaches
    de la firmeza, las lenguas de la brasa santa, los tramos en remolino de la presteza y la cadena de la sentencia;
  - un aro de adentro a trazos y los rayos del centro;
  - un corro de runas de 7 x 7 que gira (la presteza rápido, la sentencia al revés);
  - cada 3 s, un latido que corre del centro al borde; el borde se enciende al llegar.

  Va en la capa del piso: debajo de los cuerpos y tapado por los muros.
- **Solo sobre el piso explorado.** El sello se recorta con una máscara de las casillas pisables y exploradas:
  - La máscara es por casilla, a media resolución. Se rehace solo cuando el héroe cambia de casilla o se explora algo nuevo cerca
    (la firma de lo explorado alrededor).
  - Está erosionada medio paso alrededor de lo que no es piso. El recorte se arma centrado en la casilla y se pega corrido con el
    héroe, que se mueve hasta media casilla dentro de ella, así que el sello nunca se pasa al muro. A cambio, junto a un muro se
    queda hasta media casilla antes.
  - El recorte se arma en un lienzo de reserva en dos cuadros (la mitad de arriba y la de abajo), nunca en el mismo cuadro que la
    máscara. Mientras tanto se ve el de antes.
  - Con todo el piso explorado alrededor, el sello se pega tal cual, sin recorte.
- **Partículas por todo el campo**, del material de cada aura: filos rojos que suben (brío), cruces azules (vigilia), púas que
  brotan (zarzal), escudos que flotan y destellan (firmeza), brasas con su estela y lenguas de fuego (brasa santa), cheurones que
  dan la vuelta (presteza) y runas que caen (sentencia). Son 18 a 38 en PC y la mitad en táctil, y solo nacen sobre piso explorado.
- **La brasa santa** va más cálida y clara que las otras (`#ff9a2c` con el canto `#ffde70`), pegada un 25 % más fuerte y con 38
  brasas más grandes.
- **La marca sobre los aliados de adentro**: la runa del aura flota sobre Thor y los invocados, 6 como mucho (3 en táctil), más arriba en
  el B porque sus cuerpos son más altos. La sentencia no la pone, porque es contra los enemigos: su grillete ya lo pone
  `templario.ts` (8 como mucho, 4 en táctil).
- **El canto del héroe** toma el color del aura (`rimAura`) cuando no hay otra mejora puesta.
- **Prueba**: `t2966_auras.cjs <etiqueta> [pc|pc1080|movil] [auras]`, **en el modo B por omisión** (`?modo=b`; `MODO=actual` el de los
  sprites viejos).
  - Viste al templario con equipo raro de nivel 30, siempre el mismo, y espera al pintor del 3D: `progresoPintura` en 1 y
    `__fuenteVeraz.ult === 'propio'`. En la nube son 140 a 200 s.
  - Pone ocho zombis quietos alrededor y a Thor, en las dunas, con un héroe de id fijo (`auras1`) para que salga el mismo sitio.
  - Mide lo que cuesta en tiempo real (`__medirAura`, y `__templarioMs` de lo de pie) y con `__auraBanco = n`, que repite n veces en
    un cuadro el dibujo y el seguir. Con `MOVER=1`, el banco rehace la máscara (`mascara`) y medio recorte en cada vuelta.
  - Graba cuadros con el reloj controlado. `VIDEO=1` agrega 3 s por aura con los zombis sueltos, `ZONA=` usa otra zona y
    `BANDERAS=__aurasChicas` saca el antes.
  - Deja mudo el websocket de Vite, para que otra sesión que edita no recargue la página a mitad. Las pruebas de siempre se pueden
    correr igual con un `node -r` que haga lo mismo.
  - Láminas y blanco: `PREF=b_ python3 t2966_lamina.py <antes> <ahora> <vista> [cuadro]` y `python3 t2966_lamina.py blanco <et> <vista>`.
  - Todo queda en `/tmp/requiem-pruebas/auras/`: `lamina_b_{pc,movil,pc1080}.png` (antes a la izquierda) y `auras_b_pc.mp4` (antes y
    ahora lado a lado).
- **Medidas en el B** (5 dic 2026, en la nube con la carga en 5 a 7 en 4 núcleos):
  - **Blanco** (puntos casi blancos, el peor cuadro, héroe / zombi): pc 1,1 / 0,2 como mucho (antes 1,5 / 0,3), movil 0,4 / 0,2
    (antes 0,5 / 0,3), pc1080 1,4 / 0,2 (antes 1,4 / 0,3).
  - **Costo** con el banco y el sello quieto, ms de JS por cuadro: pc 0,11 a 0,36, movil 0,11 a 0,19, pc1080 0,16 a 0,38.
  - **Con `MOVER=1`**, en una catacumba, junto a los muros: la máscara 0,23 a 0,34 ms, y el cuadro con medio recorte 0,29 a 0,45 ms
    con todo lo demás del aura incluido. Antes de esta vuelta el recorte entero costaba 0,5 a 1,7 ms y se rehacía cada 4 o 5
    cuadros caminando.
  - **Medido cuadro a cuadro en tiempo real**: 0,8 a 2 ms. Con la máquina cargada, el reloj de cada pieza chica cuenta los cortes
    del procesador.
- Pasaron tsc, t223 templario (24, 0 malos), t440, t450, t500 y t1001. Ojo: la primera corrida de t223 se cayó porque otra sesión
  editaba `escena.ts` y Vite recargó la página; con el websocket mudo pasó.
- **Flojo**:
  - En el cuadro en que se rehace la máscara, máscara más dibujo quedan cerca de 0,5 ms.
  - Junto a un muro el sello se queda hasta media casilla antes (la erosión).
  - En las láminas, el héroe del antes y el del ahora llevan otro equipo, aunque las dos corridas usan la misma semilla: el
    `R = Math.random` que el juego guarda al cargar también reparte. Las auras y los zombis sí son los mismos.
  - En la firmeza mandan los escudos blancos grandes de pie de `templario.ts`, que no se tocaron.
  - El zarzal va en un verde vivo para leerse sobre la arena.
  - Las runas se ven como puntos a la escala del juego.
  - Nada se miró con tarjeta de verdad ni en un teléfono de verdad.

## Poderes de la arcanista rehechos (5 dic 2026, rama `movimiento`)

Rick juega la arcanista en el modo B. Como con el templario: a la escala del juego sus poderes se leían poco o lavaban a blanco (el
Latido galvánico, la Furia del firmamento, la Tempestad y la Descarga pasaban de 20 a 49 % de puntos casi blancos sobre el héroe o el
blanco), lo de escarcha y rayo dejaba poco en el piso y nada decía qué carga se guardaba. Todo vive en `render/arcanista.ts` (de
pixel a puntos enteros, por capas: cuerpo oscuro, color del elemento, filo claro; lo que no cambia se hornea una vez en su lienzo,
`hornea`, y se pega). Solo dibujo y luz: daño, alcance, tiempos y la partida no cambian. **`__arcanistaVieja` vuelve a todo lo de
antes** (también los rayos violetas, el alma celeste de los rayos, la nube y lo oculto). No toca `src/engine/gotico`.

- **Ganchos** (una línea cada uno, como los del templario): `seguirMateria` de `poderes_vivos.ts` llama `seguirArcanista` y le pasa
  cada golpe (`golpeArcanista`) y cada efecto nuevo (`efectoArcanista`); `sinHorneado`, `energia.ts` y `luces.ts` saltan lo horneado
  que se reemplaza (`ocultoArcanista`: el destello del teletransporte, el relámpago, el estallido de copos, la nova de escarcha, el
  latido y el trueno, el estallido galvánico, el bloque `fx_congelar`, la carga de rayo, el impacto del rayo, los arcos de la
  tempestad, la explosión oscura del Sol negro, el estallido de hielo); `escena.ts` dibuja sus proyectiles (`proyectilArcanista`) y
  mete `itemsArcanista` en el orden; el bloque horneado del congelado no sale si la heroína es la arcanista (`congelaArcanista`: el
  congelado queda en su sepulcro); `luces.ts` pone `lucesArcanista` y baja a 0,55 lo que alumbra lo suyo; `tajos.ts` usa
  `ataque_arcanista` (el arco violeta del báculo); `peso_poder.ts` exporta `manoAhora` y `puntaAhora` (la mano y la punta del arma
  del cuadro que se ve) y en la arcanista el centro de la carga y del fogonazo es del color del elemento aclarado, no blanco;
  `presencias.ts` no tira el rayo sobre ella al pedir la Tempestad ni su estallido a la Armadura de escarcha; `fuego_especial.ts`
  `prender` acepta paleta y duración (el piso que arde con el fuego de Doom de la casa, `sombra` para el Sol negro); `mundo.ts`
  anota (solo para el dibujo) de qué poder es cada salto del rayo (`Cadena.hab`, `violeta` y `suave` en el arco) y la descarga de
  la Tempestad (`habEnCurso = 'tempestad'`), y no echa el rayo genérico del relámpago de la Tempestad y la Furia. En
  `poderes_vivos.ts` el arco con `suave` lleva el alma celeste (no blanca), tapa en vez de sumarse y alumbra a 0,42; con `violeta`,
  violeta.
- **Fuego**: Dardo de brasa y Brasas saltarinas revientan en un disco que se enfría por capas, una marca quemada con brasas que se
  apagan y lenguas de fuego de pixel (tres por fuego, horneadas en 8 cuadros de vaivén). Esfera ígnea: el reventón grande, dos ondas,
  el piso ardiendo con el fuego de Doom (`prender`), la marca negra, grietas al rojo y humo. Cerco de llamas: la marca en anillo,
  lenguas en el borde y humo encima del fuego de Doom de siempre. Combustión: la de siempre más la marca, grietas y un corro de
  lenguas. Lanza de magma: lanza de roca con costra y grietas al rojo que gotea magma (las gotas caen y quedan en charcos que se
  enfrían a costra negra). Astro caído: la sombra que crece con la mira antes de caer y, donde cae, cráter, grietas, fuego de Doom,
  lenguas, dos ondas, humo y roca que salta. Sol negro: el agujero horneado de la Forja (se lee bien) y donde cae lo mismo en fuego
  negro (paleta `sombra`, lenguas moradas con punta naranja).
- **Escarcha**: cristales de pie que crecen del piso, se quedan y se derriten (horneados por alto y ancho), la escarcha del piso en
  estrellas, la niebla fría. Astilla y carámbano de verdad (formas que giran), el orbe facetado que gira con seis astillas alrededor y
  revienta al final (nova, corro de cristales, niebla). Anillo gélido: el frente de cristal grueso con cristales en el borde y 26
  cristales que salen con el frente. Sepulcro de hielo: un prisma facetado translúcido sobre cada blanco de verdad (a su alto y su
  escala), que se rompe en esquirlas; lo usa todo congelado de la arcanista. Tormenta blanca: escarcha a su radio, niebla y
  carámbanos que caen y se rompen. Edad del hielo: el glaciar (escarcha a 7 casillas, 34 cristales altos en olas, dos novas, niebla,
  cada blanco en su sepulcro). Armadura de escarcha: cristales y nova a los pies y tres astillas que giran mientras dura.
- **Rayo**: la marca del rayo en estrella con las puntas al azul que se enfrían. Chispas errantes: nudo de pixel que chisporrotea
  (sin la bola blanca) y quema el piso por donde corre. Latido galvánico: el aro quebrado que chisporrotea a su radio y rayos chicos a
  tierra. Arco voltaico violeta, Rayo saltarín azul (cada salto con su marca y su aro). Paso de tormenta: un rayo del cielo donde sale
  y donde llega. Tempestad: la nube (cuatro filas de bocanadas con su canto) sobre ella mientras dura, y cada descarga sale de la nube.
  Furia del firmamento: cada rayo del cielo con su marca, su aro y grietas, el aro grande a sus pies. Descarga prismática: los tres
  aros de colores en la mano y cada proyectil con su prisma (bola de fuego de pixel, carámbano, nudo de rayo).
- **Las cargas** giran como tres gemas de su color alrededor del pecho (la de atrás detrás del cuerpo) y, al gastarse, revientan en
  la mano en su elemento. **La gema del báculo** se enciende del elemento que conjura (y en fuego echa una lengua). **En la mano**,
  mientras carga: lenguas (fuego), astillas que se juntan girando (escarcha) o arcos chicos (rayo). **El golpe con el báculo**: el
  arco violeta y una estrella del color de la última carga.
- **Pruebas** (siempre en el modo B: `?modo=b`, falla si `__modoAnim` no es `'b'` en algún cuadro):
  `t2970_arcanista.cjs <et> [pc|movil] [ids]` (la arcanista con equipo raro de nivel 30, espera al pintor del 3D hasta
  `__fuenteVeraz.ult === 'propio'`, los zombis del B quietos a un lado, sin las salidas cerca ni los números; `BANDERAS=__arcanistaVieja`
  el antes; `COSTO=1` lo que cuesta en tiempo real con el poder cada 1,6 s, `__medirArcanista`/`__arcanistaMs`; `COMBO=1` el combo a
  velocidad real) y `python3 t2970_lamina.py antes ahora pc|movil` (tres cuadros alrededor del golpe; `CERCA=ids` al doble; `blanco
  <et> <vista>` el peor cuadro de puntos casi blancos). Todo en `/tmp/requiem-pruebas/arcanista/`. Ganchos: `__arcanistaFx`,
  `__arcanistaPrueba`.
- **Medidas** (5 dic 2026, en la nube, modo B comprobado en cada cuadro; héroe / blanco, el peor cuadro de puntos casi blancos, sin
  números). PC, antes y ahora: Furia 37,1 / 48,8 a 4,6 / 9,1, Latido 32 / 28,5 a 5,3 / 6,6, Descarga 21,9 / 27,9 a 1,9 / 6,2, Chispas
  21,5 / 21,9 a 2,3 / 0,6, Tempestad 18,1 / 27,5 a 3,0 / 4,1, Sepulcro 4,3 / 29,9 a 1,6 / 1,3, Edad del hielo 12,9 / 28,4 a 4,9 / 1,1,
  Tormenta blanca 6,1 / 23,5 a 3,7 / 3,2, Orbe 14,6 / 16,2 a 2,2 / 2,8, Sol negro 14 / 23,8 a 1,3 / 8,0, Astro 1,9 / 14,3 a 1,0 / 6,8;
  el peor de todos 48,8 a 9,1 (teléfono 35,7 a 8,5). El héroe queda bajo 6 % en los 25; los blancos que pasan de 6 lo hacen un cuadro
  (la media de todos queda bajo 3 %), y entre corridas el mismo poder varía 2 a 3 puntos. Costo (`COSTO=1`, el poder lanzado cada
  1,6 s, ms de JS por cuadro de este módulo): 0,2 a 0,9 casi todos; los que duran 3 a 4 s y quedan encimados (dos o tres a la vez):
  Cerco de llamas 1,3 a 2,3, Sol negro 1,3 a 1,8, Astro 1,0 a 1,5, Furia 1,4, Edad del hielo 1,0 a 1,1. Teléfono (la mitad de chispas,
  menos lenguas y cristales) 0,2 a 1,4. Lo caro era armar cristales, escarcha, manchas, grietas, humo, lenguas y sepulcros con
  rectángulos cada cuadro: ahora salen de `hornea` (Edad del hielo de 5,7 a 1,0 ms).
- Láminas: `/tmp/requiem-pruebas/arcanista/lamina_pc_{1..5}.png` y `lamina_movil_{1..4}.png` (cada poder, tres cuadros, antes a la
  izquierda), `cerca_pc.png` (Esfera ígnea, Astro, Edad del hielo, Sepulcro, Furia y Tempestad al doble), `combo_ahora.mp4`.
- Pasaron: tsc, t223 arcanista (24, 0 malos), t440, t450, t500, t1001 y t760 arcanista (24, sin errores).
- **Flojo**: el Astro y el Sol negro dejan un cuadro de 7 a 9 % sobre el blanco (el impacto horneado del meteoro y el fuego de Doom
  encimado); la Furia sobre cuatro zombis juntos llega a 9 % un cuadro. La nube de la Tempestad a la escala del juego se lee como una
  nube oscura chata. En las láminas el antes y el ahora llevan otro equipo (el `R = Math.random` guardado reparte distinto) y algún
  báculo trae arma viva de veneno (verde). Las lenguas de pixel se mezclan con el fuego de Doom y a la escala del juego se notan sobre
  todo en el Cerco y donde cae el Astro. El Sol negro usa el agujero horneado de la Forja (no se rehízo). Los sonidos son los de
  siempre (nadie los oyó). Nada se miró con tarjeta de verdad ni en un teléfono de verdad.

### Segunda pasada de la arcanista (5 dic 2026)

Lo flojo de la primera: la Esfera ígnea seguía reventando en una bola amarilla y blanca que lavaba al blanco, siete poderes pasaban
de 6 % de puntos casi blancos sobre el blanco, la nube de la Tempestad era una mancha chata, el Sol negro era el agujero horneado
de la Forja, cinco poderes encimados pasaban de 1 ms y las lenguas de pixel se perdían en el fuego de Doom. Todo sigue en
`render/arcanista.ts` y lo de cada archivo compartido es de una o dos líneas. `__arcanistaVieja` sigue volviendo a todo lo de antes
de las dos pasadas; `__arcanistaVieja2` (de prueba) vuelve solo lo de esta a la primera, salvo los colores y las luces de
`electro.ts`, `luces.ts` y `poderes_vivos.ts`, que no la miran. Nada de la partida cambia.

- **El reventón por capas** (`reventon`, `reventonEsfera`, `bocanada`): la Esfera ígnea ya no lleva las dos `explosion_fuego`
  horneadas ni el `suelo_ardiente` (`ocultoArcanista`) y revienta desde el efecto de la explosión (también contra un muro): humo
  oscuro con el canto claro que sube detrás, el fuego de Doom de la casa en el piso pintado **con su alfa** (`prender(..., tapa)`,
  `pintarEn(..., tapa)` en `fuego_especial.ts`: no pasa del color más caliente de la paleta, nunca suma a blanco; la bola de Doom
  en el aire, `bolaFuego(..., tapa)`, costaba 0,7 ms por reventón y va solo con `m.conBola`), bocanadas de
  fuego que se enfrían de naranja a rojo hondo, el núcleo amarillo solo tres cuadros, pedazos que salen, la onda, la marca, las
  grietas y el piso ardiendo. El Astro y el Sol negro revientan igual (sin la bola de Doom: ya arde el cráter), la Descarga de fuego
  con uno chico.
- **El Astro cae de pixel** (`astro`, forma `roca`): la roca horneada `fx_meteoro` y su impacto blanco van ocultos; cae una roca
  facetada con grietas al rojo que gira, desde arriba a la derecha, con su cola de bocanadas que se enfrían a humo y su luz.
- **El Sol negro propio** (`solNegroCae`, `solNegro`, `coronaNegra`): `fx_agujero_negro` va oculto. Un disco apagado con el canto
  rojo de eclipse y el creciente morado baja creciendo (20 a 38 puntos de radio) con su corona de fuego oscuro (26 lenguas de
  violeta negro a rojo hondo con la punta naranja, horneadas por radio de a 4 puntos y 4 cuadros), el halo oscuro, motas y hebras de
  polvo que caen en espiral hacia él, la sombra que crece y la mira roja que se cierra en el piso, y el piso que se raja en dos tandas
  antes de que pegue (`rajaNegra`, grietas que se abren en 0,3 s). Al pegar, el reventón negro y el fuego negro (paleta `sombra`).
- **La nube de la Tempestad** (`nubeImg`, `lluviaNube`, horneada en 16 cuadros y 3 de relámpago): tres pisos de bocanadas con volumen
  (cara de luz arriba a la izquierda, sombra abajo, la panza chata y oscura, el canto negro solo abajo), el borde que rueda, el rayo
  quebrado que la enciende por dentro, su sombra en el piso, la lluvia de dos tonos que cae alrededor (40 rayas, 20 en táctil) con su
  golpe en el piso y chispas azules con el relámpago.
- **Las lenguas**: sobre el fuego de Doom ya no van (Esfera, Astro, Sol negro, Combustión, el piso de `fuegoQueda` de 0,9 casillas o
  más). En el Cerco quedan 13 lenguas solas y anchas en el borde (`m.uno`), con el canto oscuro de dos puntos: marcan la cerca; el
  anillo lleva sus brasas gordas. En el Dardo y las Brasas siguen (es su único fuego), con el canto más grueso.
- **El blanco** (lo que lavaba, medido quitando cosas de a una con `VARIOS`): el `crater_ardiente` horneado y el fuego que deja el área
  al terminar, sumados (ahora con su alfa: `tapaFuego` y `paletaFuego` en el área, solo dibujo, los lee `seguirSuelo`); el destello
  blanco del golpe (`escena.ts`: con la arcanista, gris frío a 0,18); el filo de las luces de sus poderes (`filoSuave` en `luces.ts`: a
  0,4); los arcos de `rayoDe` sin `hab` que no contaban como suyos (`arca`); la estrella del arco que se pintaba sumada; el alma y la
  estrella de sus rayos `suave` un escalón más honda; el tinte y la luz del cuerpo sacudido (`__electroSuave`, lo pone `seguir0`); la
  estrella blanca horneada del crítico (`fx_critico` oculto: va `critico`, del color del poder); el núcleo y el fogonazo de la mano
  (`peso_poder.ts`: tapan, a 0,6); la luz de la nube (0,9 y no 2); las chispas, que se suman, un escalón más hondas; la bola de la
  Combustión con su alfa.
- **Costo**: se hornea lo que se repite (las puntas calientes de la marca del rayo, la estática ya abierta, la corona, la niebla, la
  nube, los cristales de a 2 puntos) y se topan las partículas (humo 10, reventón 12, brasas 22, motas 26, cola del Astro 16).
- **Pruebas**: t2970 ahora acepta `EQUIPO=<json>` (el mismo equipo antes y después: el `R` de `objetos.ts` es el `Math.random`
  guardado al cargar y la semilla no alcanzaba; si no existe lo escribe), `DIR=`, `VARIOS='et1:__a,__b;et2:'` (varios juegos de
  banderas en la misma sesión: mismo equipo, sitio y pintor) y `RAPIDO=1` (sin esperar al pintor, solo para depurar). El antes se
  midió con una copia de `HEAD` servida aparte (`git worktree`), no con la bandera.
- **Medidas** (5 dic 2026, en la nube, modo B comprobado en cada cuadro por t2970, la arcanista pintada por el 3D con el mismo
  equipo raro de `equipo.json` antes y después; peor cuadro de puntos casi blancos, héroe / blanco). Antes (HEAD, una corrida) y
  ahora (dos corridas en la misma sesión), PC: Esfera 1,4 / 9,3 a 1,6 / 0,3; Sol negro 1,3 / 15,8 a 0,9 / 1,4; Astro 0,9 / 6,8 a
  0,5 / 0,6; Latido 6,0 / 7,8 a 4,4 / 3,9; Arco voltaico 3,7 / 5,4 a 3,9 / 4,4; Furia 3,4 / 5,7 a 4,2 / 2,0; Descarga 2,6 / 3,1 a
  2,8 / 2,8; Edad del hielo 4,7 / 2,0 a 5,4 / 1,8; Tempestad 3,5 / 4,4 a 3,1 / 0,8. Teléfono: el peor de todos 7,1 a 2,0 (Esfera 6,5 a
  0,8, Sol negro 7,1 a 0,5). Costo (`COSTO=1 SEG=10 PARTES=1`, el poder cada 1,6 s, ms de JS por cuadro de este módulo, antes con la
  copia de HEAD en el mismo rato): Cerco 2,47 a 0,93, Sol negro 1,76 a 0,93, Astro 1,19 a 0,58, Furia 1,26 a 0,76, Edad del hielo
  1,07 a 0,73, Esfera 0,80 a 0,35, Tempestad 0,58 a 0,49; ninguno pasa de 1 ms (entre corridas varía 0,1 a 0,3). Archivos en
  `/tmp/requiem-pruebas/arcanista2/` (`lamina_{pc,movil}_{1,2}.png` antes a la izquierda, `cerca_pc.png`, `blanco_*.txt`,
  `costo.txt`, `combo_ahora.mp4`).
- Pasaron: tsc, t223 arcanista (24, 0 malos), t440, t450, t500, t1001 y t760 arcanista (24, sin errores).
- **Flojo**: la Edad del hielo deja a la heroína en 4,5 a 5,7 % un cuadro (las chispas y el disco de la mano), cerca del tope; la
  Combustión llegó a 6,2 una vez (con la bola de Doom con su alfa queda en 3,5 a 4,8). La nube de la Tempestad tiene volumen pero
  sigue leyéndose algo de dibujo animado (bocanadas redondas). El Sol negro propio se lee menos de lejos que el remolino horneado de
  la Forja (es un disco con corona, no un remolino de media pantalla). Sin la bola de Doom en el aire el reventón de la Esfera es
  más chico que antes. Los sonidos siguen siendo los de siempre y nada se miró con tarjeta de verdad ni en un teléfono de verdad.

## Poderes de la cazadora rehechos (5 dic 2026, rama `movimiento`)

Como el templario y la arcanista: a la escala del juego, en el modo B, las flechas de la cazadora eran un fogonazo blanco sin asta
(la Andanada dejaba 10,8 % de puntos casi blancos sobre la heroína, la Ira del cielo 8 y 11, la Jabalina de rayo 14 sobre el
blanco), las trampas eran los glifos horneados, el halcón un murciélago gigante teñido y la marca de la presa traía corazones.
Todo vive en `render/cazadora.ts` (pixel a puntos enteros, por capas: canto oscuro, color, filo; lo que se repite se hornea en su
lienzo y se gira en 32 pasos). Solo dibujo, luz y algunos sonidos: daño, alcance, tiempos y la partida no cambian. **`__cazadoraVieja`
vuelve a todo lo de antes.** No toca `src/engine/gotico` ni el fuego de Doom (la Flecha ígnea, la Cometa, la Mina y el Coto siguen
con su fuego de Doom y su resplandor sumado de siempre).

- **Ganchos** (una línea cada uno y solo con la cazadora): `poderes_vivos.ts` llama `seguirCazadora`, le pasa cada golpe
  (`golpeCazadora`) y cada efecto nuevo (`efectoCazadora`) y salta lo horneado que se reemplaza (`ocultoCazadora`); `energia.ts` y
  `luces.ts` saltan lo mismo y las estelas y luces de sus flechas (`proyCazadora`, `rayoTrampaCazadora` para las chispas del pilar,
  que salen sin el poder en curso); en `energia.ts` el color de las motas, el anillo del pie y el fogonazo de sus conjuros sale de
  `__colorConjuroCazadora` (el color hondo de cada poder: el de la Ira del cielo era `#ffffff`) y con ella el anillo y las chispas
  del pecho van más bajos; `escena.ts` dibuja sus proyectiles (`proyectilCazadora`), mete `itemsCazadora` en el orden, el halcón
  (`halconCazadora`) y la mira de la presa en vez de la marca de siempre (`marcaCazadora`), con el destello del golpe en hueso a 0,16;
  `presencias.ts` deja a la cazadora la llegada del halcón, las trampas, las aves y el estallido de la Cacería; `tajos.ts` no echa
  la media luna de la estocada y la Furia de lanza; `peso_poder.ts` anota el arco y la mano del cuadro que se ve (`__arcoVisto`) y
  tiñe el núcleo y el fogonazo de la mano al color hondo (`__tinteCazadora`), que tapan en vez de sumarse.
- **Las flechas** (`flechaImg`, horneadas por tipo y en 32 rumbos): asta de madera, punta de hierro, plumas y atadura, a 1,2 a 1,5
  veces lo de antes. Nacen en el arco de verdad (la punta encajada en la cuerda mientras tensa, `__arcoVisto.f`) y se funden con su
  vuelo en 0,16 s. Cada una deja lo suyo: la certera una estela fina de acero, la de rastro gotas de sangre y la marca roja, la ígnea
  el fuego de Doom de la casa (la cometa de siempre) con la flecha de pixel adentro, la helada escarcha que cae y cristales que crecen
  y se derriten en el blanco, la cometa el reventón con el piso ardiendo. Al pegar: rayos cortos que se abren, la flecha clavada que
  tiembla (o de canto en el piso), polvo, astillas por material (madera, sangre, hielo, acero, tierra). La Andanada sale en abanico
  de flechas de verdad (se lee la tanda), el Racimo revienta con su estallido y pica el piso en corro (metralla con su hoyo).
- **Cielo de astas**: el sello del coto a su radio, una tanda de seis flechas que sube con su chasquido y la lluvia que cae (cada
  0,025 s, la mitad en táctil) y queda clavada en el piso. **Estocada y Furia de lanza**: la cuña larga del pecho a través del blanco
  en rayas paralelas (cinco seguidas en la Furia, cada una con su sonido). **Jabalina de rayo** y **Ira del cielo**: la jabalina de
  pixel con rayos chicos que saltan a tierra, la marca del rayo en estrella y arcos `suave` (alma azul, tapan).
- **Las trampas** son aparatos: el cepo un aro de dientes que se cierra de golpe (las dos mandíbulas que muerden, la cadena), el
  pilar de chispas un tótem de cobre con su runa que tira chispas (su impacto, que llega como del arco, va con su marca y no con el
  disco blanco), la mina un cántaro de barro enterrado que respira y revienta en tiestos con el fuego de Doom de la Combustión, el
  coto seis semillas que vuelan en arco desde la mano y se clavan.
- **El halcón** (`halconImg`): una rapaz vista desde arriba, alas en M que aletean, cola a bandas, cabeza clara con el ojo de oro y
  el pico amarillo, su sombra; la Picada cae plegado con su estela y tres garras, el Cielo de halcones con aves de pixel que bajan.
  **La marca de la presa** es una mira roja con pluma que llega girando y se cierra sobre la cabeza (sin corazones). **Espíritu**,
  **Savia del bosque** (raíces, gotas de ámbar, hojas) y **Cacería salvaje** (tres anillos del cuerno de oro, la cornamenta del ciervo
  que se alza sobre ella, la mira sobre cada presa del radio, `Sonido.cine('cuerno')`).
- **Sonidos** pedidos a su hora (mirado con `SONDA=1`): la flecha y el trueno en la Ira del cielo, la flecha en la tanda del Cielo
  de astas, el golpe de metal en la estocada, la explosión de la Cometa, el chillido del halcón, el cuerno de la Cacería.
- **Pruebas** (siempre en el modo B, `?modo=b`; falla si `__modoAnim` no es `'b'` en algún cuadro; espera al pintor del 3D hasta
  `__fuenteVeraz.ult === 'propio'`): `t2976_cazadora.cjs <et> [pc|movil] [ids]` (la cazadora con arco y el equipo fijo de
  `EQUIPO=<json>`, zombis quietos delante, las trampas armadas antes del blanco que un zombi pisa, el halcón llamado antes de la
  Picada; `VARIOS='antes:__cazadoraVieja;ahora:'` el antes y el ahora en la misma sesión, `COSTO=1 SEG=10 PARTES=1`, `COMBO=1`,
  `SONDA=1`) y `python3 t2976_lamina.py antes ahora pc|movil` (`CERCA=ids`, `blanco <et> <vista>`). Todo en
  `/tmp/requiem-pruebas/cazadora/`. Ganchos: `__cazadoraFx`, `__cazadoraPrueba`, `__medirCazadora`/`__cazadoraMs`.
- **Segunda vuelta** (6 dic 2026, el coordinador rebotó la primera: el fuego había bajado, la Furia de lanza pesaba menos y la
  certera, la de rastro y la helada se leían finas de lejos). Lo que cambió:
  - **El fuego, igual que con `__cazadoraVieja`**: el estallido de la mina y del coto lo echa otra vez la casa a su hora
    (`saltaTrampa` de `presencias.ts` deja pasar las de fuego; la cazadora ya no empuja su propia `combustion`, solo suma encima
    los tiestos, las grietas y la quemadura) y la casa dibuja otra vez la olla y las brasas de la mina debajo del cántaro
    (`dibTrampa`); el coto de fuego queda con las brasas de oro y el hilo de la casa (las semillas vuelan de la mano hasta ahí, pero no se
    dibujan encima). La mancha negra de la quemadura no va sobre el fuego (solo las brasas). Los golpes de fuego (y la metralla, que revienta en
    el fuego naranja de la casa) dejan entero el destello del golpe en el blanco (`marcaCazadora(e)`, mira también los golpes que
    todavía no pasaron por `golpeCazadora` en ese cuadro): bajarlo a 0,16 era bajar el fuego. La Flecha de metralla va con la flecha
    y la estela sumada de la casa (`CASA_F`) y el humo de la metralla sale cuando el fuego se apaga (encima lo tapaba).
    Medido con t2976 en la misma sesión (`VARIOS='antes:__cazadoraVieja;ahora:'`) y los puntos de fuego de cada poder sumados en
    todos los cuadros (`r > 190, g > 90, r > b + 50`; el scratchpad tiene `cz/comp.py`): teléfono ígnea 256 a 253 mil, cometa 434 a
    434, mina 519 a 513, coto 681 a 675, metralla 278 a 267; PC (una corrida, varía unos 10 % entre corridas) cometa 377 a 429,
    mina 345 a 360 y 338 a 327, coto 596 a 596. Blanco casi blanco sobre el blanco en la mina (es fuego) PC 41,1 a 40,3, teléfono
    32,8 a 31,1.
  - **Furia de lanza**: el fogonazo de oro de la mano y el anillo del pie vuelven a ser los de la casa (`__tinteCazadora` y
    `__colorConjuroCazadora` no la tocan), las cinco estocadas son de oro, más gruesas y largas con su filo sumado (`luz` en el
    efecto), cada una revienta en el blanco (impacto, onda y chispas) y el blanco se tiñe de oro al golpe. Blanco: héroe 1,0 %,
    blanco 1,7 % (antes 1,1 y 2,1).
  - **Certera, rastro y helada**: además de la flecha de la casa, la estela de pixel encima (`estelaFlecha`, con su canto oscuro
    para la arena; la de rastro roja), el golpe más grande (impacto 3,4, onda que se abre) y el blanco teñido del color de la flecha
    al pegar (`tinteGolpeCazadora`: oro, rojo o celeste a 0,55, nunca blanco). Sobre la lanza de hielo de la casa no va el aire
    sumado propio (la dejaba blanca). Blanco PC certera 0,3 / 0,7, rastro 0,2 / 1,2, helada 5,7 / 2,2 (lo de la helada sobre la
    heroína es la lanza de hielo horneada de la casa que le pasa por encima; antes 5,9 / 10,4).
  - Banderas nuevas para comparar: `__estelaFina` (sin la estela de pixel sobre las flechas de la casa) y `__golpeFino` (sin el
    tinte del golpe).
  - Costo (t2976 `COSTO=1 SEG=6`, PC en la nube, ms por cuadro de `render/cazadora.ts` con el poder lanzado cada 1,6 s): todos
    entre 0,08 y 0,75 menos el Cielo de halcones, 2,5 (ya daba 2,2 en la primera vuelta: los halcones de pixel de a muchos; queda
    por bajar).
  - Pruebas: tsc, t2976 pc y teléfono (todo en el B, firma del equipo fijo, `__fuenteVeraz.ult === 'propio'`), t223 cazadora (23,
    0 malos), t760 cazadora, t440, t450, t500 y t1001. Láminas `lamina_{pc,movil}_*.png` y `cerca_pc.png` (el antes a la
    izquierda), `combo_ahora.mp4`, blanco en `blanco_pc_r2.txt` y `blanco_movil_final.txt`, todo en `/tmp/requiem-pruebas/cazadora/`.

## Poderes del nigromante rehechos (5 dic 2026, rama `movimiento`)

Como el templario y la arcanista: a la escala del juego los poderes del nigromante eran cometas blancos y lavanda que se parecían
entre sí (la Pica, los Dientes y las Vértebras eran la misma bola con estela), las seis maldiciones de sombra levantaban el humo
morado con la calavera de siempre más un horneado grande y blanco (el reloj de la Decrepitud, la bola negra de la Mano marchita) y
el Lamento del osario dejaba la pantalla en blanco (48 % de puntos casi blancos sobre el héroe). Todo vive en `render/nigromante.ts`
(de pixel a puntos enteros, por capas: cuerpo oscuro, color, filo; lo que no cambia se hornea una vez y se pega). Solo dibujo, luz y
sonido: daño, alcance, tiempos y la partida no cambian. **`__nigromanteVieja` vuelve a todo lo de antes.** No toca `src/engine/gotico`.

- **Ganchos** (una línea cada uno): `poderes_vivos.ts` llama `seguirNigromante`, le pasa primero cada golpe (`golpeNigromante`, saca
  del arreglo los que atiende) y cada efecto nuevo (`efectoNigromante`, los marca vistos), y `sinHorneado` salta lo oculto
  (`ocultoNigromante`); `energia.ts` no hace estallar lo oculto ni pone la cinta a sus proyectiles (`proyNigromante`); `luces.ts` no
  alumbra lo oculto y suma `lucesNigromante` (contenidas); `escena.ts` dibuja sus proyectiles (`proyectilNigromante`) y mete
  `itemsNigromante` en el orden; `tajos.ts` usa `ataque_nigromante` (el arco de hueso del cetro). Ningún otro archivo compartido.
- **Hueso**: la Pica de osario es una pica de hueso de verdad (epífisis con médula, nudo a media vara, vena de alma, punta astillada
  con barbas) con su estela de polvo de hueso; al pegar, astillas que saltan y quedan clavadas en el piso y cuatro púas que brotan.
  Los Dientes de la tumba son colmillos curvos que giran con su reguero de sangre. El Enjambre de vértebras, vértebras que giran con
  su estela de almas moradas. La Jaula de costillas, siete costillas por blanco que salen del piso curvándose hacia el centro (las de
  atrás en sombra), con la tierra removida al pie; se parten en astillas al irse. La Coraza de costillas suelta un corro de púas a los
  pies (los huesos que giran siguen siendo los de `presencias.ts`). El Lamento: dos olas de púas en corro hasta 5 casillas, la grieta
  morada, las almas y el corro de picas de hueso (sin el fogonazo blanco de antes).
- **Muerte**: el Estallido fúnebre, la Cosecha y la Ofrenda revientan el cuerpo en carne oscura (o en sombra el siervo), con el
  cráneo que salta, el corro de púas, el charco, la grieta roja y las astillas; la Cosecha además manda las almas al héroe. Los dos de
  fuego **conservan su estallido horneado con su brillo sumado** (regla del fuego). Los siervos que suben (Despertar, Sabueso, Arquero,
  Marcha, Legión) abren un hoyo con el borde de tierra levantada, sueltan la tierra, asoman dos manos de hueso y, al terminar de subir,
  dan el golpe sordo con polvo y temblor; la grieta morada horneada de siempre se queda (se lee bien y no lava). El Coloso de sangre
  brota de un charco en cinco chorros. La Legión pone además el sello de brasa en corro. El Festín de tumba es el de siempre.
- **Maldiciones**: cada una con su sello en el piso (un pozo oscuro con el aro de su color y su dibujo: heridas en corro y el ojo de
  carne, la podredumbre, la mano marchita, la espiral del pavor, las gotas que beben hacia adentro, el vidrio rajado, el reloj, la
  condena con dos aros y cruces), la marca grande que baja sobre el sello y se clava, el humo de su color que sube de cada maldito, y
  **mientras dura** una marca de pixel con su forma sobre la cabeza de cada maldito (`GLIFO`: herida, hongo que gotea, mano seca, cara
  que grita, gota, esquirla, reloj de arena, cráneo coronado) y un aro de su color a los pies. El humo morado con calavera genérico ya
  no va sobre ellos (`sinHumo`, solo dibujo). Extras: tajos abiertos en el pecho (Carne abierta), el hilo de sangre al héroe (Sifón),
  esquirlas de vidrio (Huesos de vidrio), polvo de los siglos (Peso de los siglos), rayas que huyen y el cráneo que grita (Pavor). La
  Condena: el sello grande, el corro de púas, la jaula sobre cada uno, el cráneo coronado y, al morir cada maldito, su reventón.
- **Cadáveres que se leen** (solo con el nigromante): cada cadáver que todavía se puede usar a 14 casillas lleva un charco de sombra con
  el canto a trazos de hueso y morado y, de vez en cuando, un alma que sube.
- **Sonidos** (sonda en t2984: cada `Sonido.efecto` con su hora): el de cada poder sigue sonando al empezar a lanzar; además el
  reventón y los huesos que crujen cuando el muerto revienta (antes solo la `explosion` al empezar), los huesos al brotar la jaula y la
  condena, el crujido al abrirse el hoyo y el golpe al terminar de subir cada siervo, el golpe de hueso al pegar la pica, los dientes y
  las vértebras, y el de cada maldición (sombra, susurro, veneno) cuando cae el sello. Nada nuevo de síntesis; nadie lo oyó con oídos.
- **Pruebas** (siempre en el B, falla si `__modoAnim` no es `'b'` en algún cuadro, si la firma del equipo sale `base` o si el héroe no
  queda pintado con lo suyo): `t2984_nigromante.cjs <et> [pc|movil] [ids]` (copia de t2970: el nigromante con el equipo raro de
  `EQUIPO=/tmp/requiem-pruebas/nigromante/equipo.json`, cuatro cadáveres para lo que los pide, dos esqueletos levantados de verdad para
  la Ofrenda, la sonda de sonidos `<id>_sonidos.json`, `COSTO=1`, `SOLO_COSTO=1`, `COMBO=1`, `VARIOS=`) y `python3 t2984_lamina.py antes
  ahora pc|movil` (`CERCA=ids`, `blanco <et> <vista>`). Ganchos: `__nigromanteFx`, `__nigromantePrueba`, `__medirNigromante`.
  Ojo: el antes y el ahora se corren en sesiones nuevas a la par (en una misma sesión, a los tantos minutos el sol cambia las sombras y
  la comparación miente), y no con el B empacándose (sin `manifiesto.json` del B la firma sale `base`).
- **Medidas** (5 dic 2026, en la nube cargada por otras sesiones, B comprobado en cada cuadro, el nigromante pintado por el 3D con el
  mismo equipo antes y después; antes con `__nigromanteVieja`). Blanco (el peor cuadro de puntos casi blancos, héroe / blanco), PC
  antes y ahora: Lamento 48,1 / 31,2 a 1,1 / 0,2; Mano marchita 11,2 / 42,2 a 1,2 / 0,0; Enjambre 14,5 / 9,3 a 0,6 / 0,0; Dientes
  9,7 / 10,1 a 0,5 / 0,0; Legión 10,7 / 3,9 a 3,6 / 2,5; el peor de todos 48,1 a 3,6 (teléfono 35,2 a 2,2). Costo (ms de JS por
  cuadro de este módulo): con un poder activo a la vez (`INTERVALO=6000 SEG=12`) Lamento 1,1, Estallido 0,65, Cosecha 0,45, Legión
  0,45, Condena 0,41, Carne abierta 0,18; lanzado cada 1,6 s (dos o tres encima, la máquina a unos 20 cuadros por segundo) de 0,2 a
  1 casi todos y Lamento 2,4, Condena 1,8, Legión 1,8, Estallido 1,6, Cosecha 1,35; en el teléfono (la mitad de piezas, menos púas y
  humo) de 0,06 a 0,8 casi todos, Lamento 1,5, Condena 1,6 (la Legión 4,5 antes de sacarle la grieta repetida, que ya pone
  `presencias.ts`). Lo caro eran las piezas sueltas de a una con su alfa (ahora en cuartos y por franjas de una casilla), las astillas
  y las grietas armadas cada cuadro (ahora horneadas) y la grieta de cada siervo de la Legión.
- Archivos en `/tmp/requiem-pruebas/nigromante/`: `lamina_pc_{1..5}.png` y `lamina_movil_{1..3}.png` (cada poder, tres cuadros
  alrededor del golpe, antes a la izquierda), `cerca_pc.png` (Lamento, Condena, Estallido, Jaula, Legión y Cosecha al doble),
  `blanco_{antes,ahora}_{pc,movil}.txt`, `costo_pc.txt`, `costo_uno_pc.txt`, `combo_ahora.mp4`.
- Pasaron: tsc, t223 nigromante (24, 0 malos), t440, t450, t500, t1001 y t760 nigromante (24, sin errores).
- **Flojo**: las maldiciones se leen distintas y no lavan, pero tienen menos espectáculo que los horneados de antes (el reloj gigante,
  la bola negra): son un sello oscuro, la marca que baja y el humo. Las marcas sobre las cabezas se amontonan cuando los malditos están
  pegados. El Enjambre de vértebras sigue chico a la escala del juego. La Jaula se lee como estacas pálidas más que como costillas de
  lejos. Los siervos que suben dependen de que su cuerpo del B suba del piso (`surgiendo`): el hoyo y las manos se tapan con los
  cadáveres si hay muchos. Con varios poderes encimados el Lamento y la Condena pasan de 1 ms. Nada se oyó con oídos, nada se miró
  con tarjeta de verdad ni en un teléfono de verdad.

## Poderes del berserker rehechos (5 dic 2026, rama `movimiento`)

Como el templario y la arcanista: a la escala del juego los golpes del berserker no pesaban (una media luna y algo de sangre) y los
gritos eran el mismo aro horneado naranja en todos. Todo vive en `render/berserker.ts` (de pixel a puntos enteros, por capas: cuerpo
oscuro, color, filo; lo que no cambia se hornea una vez y se pega sin save/restore, `pegaR`). Solo dibujo y sonido: daño, alcance,
tiempos y la partida no cambian. **`__berserkerVieja` vuelve a todo lo de antes.** No toca `src/engine/gotico`.

- **Ganchos** (una línea cada uno): `poderes_vivos.ts` (`seguirBerserker`, los golpes con `golpeBerserker`, que devuelve false en los
  golpes de arma para que la media luna y la sangre de siempre sigan, y los efectos con `efectoBerserker`; `sinHorneado` con
  `ocultoBerserker`: las ondas horneadas de los gritos, el aro del aterrizaje y de la carga, las novas de sangre y de escarcha),
  `energia.ts` y `luces.ts` (no revientan ni alumbran lo oculto; `lucesBerserker` con `filoSuave`), `escena.ts` (`itemsBerserker` en
  el orden), `presencias.ts` (el estallido de las mejoras de grito, sangre y la piel de yunque no va: `__heroeBerserker`) y
  `peso_poder.ts` (`__tinteBerserker`: la carga del pecho con un color hondo por poder y el núcleo y el fogonazo tapan, como los de la
  arcanista; el color de cada poder casi blanco lavaba la túnica clara del B). Esos dos van por `globalThis`: importar el módulo desde
  `peso_poder.ts` armaba un ciclo con `templario.ts` y la página no cargaba (`Cannot access 'Lote' before initialization`).
- **El golpe pesado** (`golpePesado`, todos los golpes y el golpe con el hacha): el reventón por capas hacia donde iba el golpe, la
  raja que se abre en una décima hacia adelante (al rojo cerca del golpe y fría a marca después, `grietasB`, gruesa: las de un punto de
  templario.ts no se leían en la arena), la sangre en abanico con su peso que cae y mancha (`ponerMancha`, 14 por segundo como mucho),
  piedras que saltan y rebotan, polvo, golpe de cámara hacia el blanco y un respiro corto. Tajo salvaje la raja más larga; Hachazo
  gemelo la cruz de los dos tajos en el aire; Hachazo de barrido el surco en el piso; Desgarro el blanco que queda sangrando 2,4 s;
  Sangría los hilos de sangre que vuelven y el latido en el pecho; **Ejecución** el hacha del verdugo que empieza a caer antes del
  golpe y se clava justo cuando pega (fuente de sangre, charco, raja, respiro largo); Remolino de hierro las rayas que el filo raya en
  el piso, chispas de lado y la sangre tangente; Salto del lobo la sombra que crece donde va a caer y el cráter; Torrente de sangre el
  reguero por donde pasa y la ola hacia adelante; Desatar la furia los rayos rojos quebrados que corren hacia afuera, dos ondas y el
  piso partido que brilla; **Ira del jarl** la tierra abierta a su radio, tres ondas, piedras y polvo, y la furia (brasas) que le sale
  del cuerpo mientras dura.
- **Los gritos se ven alrededor de él** (`grito`): ondas de sonido en el aire que salen del pecho y se abren a su radio, trazo de pixel
  quebrado en tramos con su estela y el aire que tiembla, la mitad de atrás detrás del héroe y la de adelante delante (`mitadGrito`),
  y el aro en el piso. Rugido dentado de ocre y polvo; Bramido de bronce y la marca del valor encogido sobre cada uno (sin el humo
  morado del maldito, que es del nigromante: `sinHumo`); Clamor de sangre rojo con el estallido; Canto del remero tres tiempos de remo
  verdes con las motas de vida y el aro de runas; Piel de yunque las placas de hierro que se le cierran encima con su chispa; Cuerno de
  los ancestros ondas de oro largas y el aro de runas; Alarido dentado y rápido que raja el piso; Pacto de la herida el sello de sangre
  bajo los pies; **Canto del último invierno** ondas frías a 8 casillas, la escarcha a su radio, púas de hielo que salen en olas y la
  nieve. **Marea roja** y **Río carmesí**: la ola de sangre con su lámina detrás, la cresta desigual que suelta gotas y los charcos;
  el río además el charco que hierve, las fuentes en cada uno y la sangre de todos que vuelve.
- **Sonidos** (`son` y `sonLuego`, con el reloj del juego): cada poder suena al pegar o al soltar con lo suyo además del de siempre
  (golpe de metal grave en los golpes, la explosión baja en los pisotones y el salto, el rugido en el Rugido, campana grave en el
  Bramido, el aliento curativo a compás en el Canto del remero, metal y bloqueo en la Piel, cuerno con trueno lejano, hielo en el
  Canto). Nada de síntesis nueva. Nadie lo oyó con oídos.
- **Pruebas** (siempre en el modo B, falla si `__modoAnim` no es `'b'` o si el héroe no es el pintado por el 3D con su equipo):
  `t2974_berserker.cjs <et> [pc|movil] [ids]` (copia de t2970: `EQUIPO=` el mismo equipo raro de nivel 30 con hacha,
  `/tmp/requiem-pruebas/berserker/equipo.json`; `COSTO=1`, `INTERVALO=`, `PARTES=1`, `COMBO=1`, `VARIOS=`; `__berserkerMs`) y las
  láminas con `DIR=/tmp/requiem-pruebas/berserker python3 t2970_lamina.py antes ahora pc|movil` (y `blanco`, `CERCA=`).
- **Medidas** (5 dic 2026, en la nube cargada; el antes de PC es el código sin el módulo, el del teléfono `__berserkerVieja`; héroe /
  blanco, peor cuadro de puntos casi blancos). PC: Ira del jarl 11,2 a 5,0 a 7,1 según la corrida; Canto del último invierno 10,2 a
  3,6 a 4,0 (el blanco 0,8 a 14,6: la escarcha horneada del estado frío y las calaveras del miedo, que son del juego); Piel de yunque
  8,6 a 6,0 a 6,3; Alarido 7,4 a 3,3 a 4,1; Rugido 6,9 a 3,4; Cuerno 5,6 a 3,0; los demás bajo 3. Teléfono, el peor de todos 4,2 a 2,6.
  Costo (ms de JS por cuadro del módulo, el poder relanzado cada 1,6 s, dos o tres encimados): 0,17 a 0,75 casi todos; Ejecución,
  Desatar y Canto 1,1 a 1,4; Ira del jarl 2,3. De a uno (cada 4 s): Ira 0,57, Canto 1,19, Desatar 0,38, Piel 0,12. En táctil va la
  mitad de partículas (`KT`), sin medir en un teléfono.
- Archivos: `/tmp/requiem-pruebas/berserker/lamina_pc_{1..4}.png` y `lamina_movil_{1..4}.png` (antes a la izquierda),
  `cerca_pc.png` (Ejecución, Ira, Salto, Canto, Río y Desatar), `blanco_*.txt`, `costo.txt`, `combo_ahora.mp4`.
- Pasaron: tsc, t223 berserker (22, 0 malos), t440, t450, t500, t1001 y t760 berserker (22, sin errores).
- **Segunda vuelta (6 dic 2026)**, lo que el coordinador rebotó de la primera (Ira, Canto, Pacto y Ejecución quedaron aceptados):
  - **Bramido**: en la primera eran cheurones chicos y un aro fino, más flojo que los aros naranjas horneados de antes. Ahora cuatro
    **anillos gruesos de bronce** que barren el piso hasta 7 casillas (`anillo`/`anilloBanda`: la sombra fina por fuera, el resplandor
    ancho, el cuerpo y el filo sumados como luz, en el piso: el héroe se pinta encima y no se lava; `ANILLO_BRONCE`, más rojo que el
    bronce de las ondas porque sumado sobre la arena el otro quedaba amarillo), las ondas en el aire del mismo bronce y la marca del
    valor encogido. Sin el humo morado.
  - **Remolino de hierro** (`giroAcero`): dos hojas de hierro que dejan detrás su abanico de acero lleno (de 0,95 a 2,1 casillas, a la
    altura de la cintura, que se apaga hacia la cola, con rayas de luz que corren, el filo claro afuera y la sangre a media banda), la
    cabeza maciza de cada hoja, la sombra pesada en el piso y el aro que tiembla; al arrancar, un anillo de acero, arena en corro,
    piedras y golpe de cámara; cada media vuelta el silbido del hierro (`tajo`) y un golpe chico de cámara; en cada blanco el reventón
    de acero, el tajo marcado y piedras. Mitad de atrás detrás del cuerpo, la de adelante delante.
  - **Los golpes de arma** (`golpePesado`): el reventón más grande y con forma (núcleo chico, halo oscuro, nueve rayos gruesos y
    quebrados hacia donde iba el golpe; antes un disco naranja que se leía como mancha), el tajo marcado sobre el blanco cruzado al
    golpe (`cicatriz`) y un anillo de furia o de sangre en el piso a su pie.
  - **El blanco del héroe**: sin el canto de la mejora en la Ira y la Piel (`rimBerserker` devuelve null; aun a 0,3 la llevaba sobre el
    6 %), y cuatro ganchos de una línea guardados por el berserker: `peso_poder.ts` (el centro de la carga de su color, no blanco, y sin
    el cono de chispas de punta blanca al soltar), `energia.ts` (las motas que acuden y el fogonazo y las chispas del pecho en el color
    hondo del poder, `__conjuroBerserker`), `luces.ts` (el fogonazo de la mano a 0,45) y `presencias.ts` (sin las chispas claras de la
    Piel). Lo que dejaba la Ira en 5 % era la columna de motas claras que acuden al pecho al cargar.
  - **El Canto en los congelados**: el bloque de hielo horneado del juego (`pfx:fx_congelar`, casi blanco) lo toma este módulo y no lo
    pinta; quedan la escarcha sobre la silueta (electro.ts), la escarcha y las púas del Canto.
  - **Costo**: la escarcha grande se hornea una vez a su radio y se agranda mientras crece (antes un horneado por radio, 1 ms por
    cuadro); las grietas abiertas en dos tonos y en su propio cajón (`hornoGr`); las púas a puntos en el lote, menos y
    más cortas de vida; el grito grande con menos puntos; la Ira con menos piedras, polvo y rayos.
- **Medidas, segunda vuelta** (en la nube cargada, mismo equipo; el antes en la misma sesión con `__berserkerVieja`; héroe / blanco,
  peor cuadro de puntos casi blancos). PC antes y ahora: Ira 9,2 a 2,6 a 3,1; Piel 8,2 a 4,7 a 5,0; Canto 9,4 a 2,7 a 3,0 (el blanco
  13,8 en una corrida por el bloque de hielo horneado, ahora 0,6 a 1,6); Alarido 7,4 a 2,8; Rugido 6,8 a 2,8; Bramido 3,3 a 0,9;
  Remolino 2,5 a 1,0; todos los demás bajo 3. Teléfono: Ira 4,4 a 0,5; Piel 3,4 a 2,2; Canto 5,9 a 0,5; el peor de todos 2,2.
  Costo (ms de JS del módulo por cuadro, `RAPIDO=1 COSTO=1`: el costo del módulo no depende de que el héroe esté pintado). De a uno
  (cada 4 s, `INTERVALO=4000 SEG=8`): PC casi todos 0,2 a 0,9, Canto 1,0 a 1,6 según la corrida (el mismo código), Ira 0,5 a 0,9,
  Bramido 0,3 a 0,8, Remolino 0,4 a 0,9; teléfono 0,1 a 0,9, Canto 0,3 a 0,6. Encimados (cada 1,6 s): Ira 1,6 (antes 2,3 a 3),
  Ejecución 1,1 a 1,8, Desatar 0,8 a 1,5, Canto 0,9, los demás bajo 1. El ruido de la nube mueve cada cifra ±50 %: la misma prueba
  del Canto dio 1,0 y 1,6. `PARTES=1` además cuenta cuántas cosas de cada clase se pintan (`n_*`) y los horneados nuevos (`hornos`).
  Las púas del Canto van a puntos en el lote, de a dos filas (pegar quince lienzos chicos o recortarlos costaba más de 1 ms).
- Archivos: `/tmp/requiem-pruebas/berserker/lamina_pc_{1..4}.png` y `lamina_movil_{1..4}.png` (antes a la izquierda), `cerca_pc.png`
  (Bramido, Remolino, Tajo, Ira, Piel y Canto, el ahora es `ahora5`), `blanco_{antes3,ahora3,ahora5}_{pc,movil}.txt`, `cst_*.log` y
  `cs1_*.log` (costo encimado y de a uno), `combo_ahora3.mp4` (antes de los últimos retoques del Remolino y del Canto).
- Pasaron (segunda vuelta): tsc, t223 berserker (22, 0 malos), t760 berserker (22, sin errores), t440, t450, t500 y t1001.
- **Flojo**: el Bramido arranca un poco más chico que el de antes y lo pasa a la mitad; el Remolino en la prueba dura poco (el héroe
  llega al blanco y para); las calaveras blancas del miedo sobre los enemigos son del juego (estado, no se tocó). El hacha del
  verdugo clavada queda en parte detrás de los otros zombis. Nada se miró con tarjeta de verdad ni en un teléfono de verdad, y nadie
  oyó los sonidos.

## Poderes del monje rehechos (5 y 6 dic 2026, rama `movimiento`)

Como el templario, la arcanista, el nigromante y el berserker: a la escala del juego los poderes del monje eran casi todos el mismo
fogonazo blanco de puño con la onda de choque horneada, los de viento el mismo remolino de humo gris y los de espíritu columnas de
luz blanca (el Puño del eco lavaba la pantalla, el Ojo del tifón dejaba al héroe blanco). Todo vive en `render/monje.ts` (de pixel a
puntos enteros, por capas: cuerpo oscuro, color, filo; lo que no cambia se hornea una vez y se pega). Solo dibujo, luz y sonido: daño,
alcance, tiempos y la partida no cambian. **`__monjeVieja` vuelve a todo lo de antes.** No toca `src/engine/gotico`.

- **Ganchos** (una línea cada uno): `poderes_vivos.ts` llama `seguirMonje`, le pasa cada golpe (`golpeMonje`) y cada efecto nuevo
  (`efectoMonje`), y `sinHorneado` salta lo oculto (`ocultoMonje`); `energia.ts` no hace estallar lo oculto ni pone la cinta a sus
  proyectiles (`proyMonje`); `luces.ts` no alumbra lo oculto y suma `lucesMonje`; `escena.ts` dibuja sus proyectiles
  (`proyectilMonje`) y mete `itemsMonje` en el orden; `peso_poder.ts` toma el color hondo de cada poder en la mano (`__tinteMonje`);
  `presencias.ts` no pone el estallido genérico de las mejoras del monje (`__heroeMonje`). El fuego (Palma del dragón, Rodilla de
  volcán) conserva su materia de siempre entera con su brillo sumado: lo nuevo va encima, también sumado.
- **El golpe** (puños o garras, el combo de tres): en cada golpe una media luna de choque de cara al golpe con sus rayas de
  velocidad y piedrecitas; con garras, tres rayas de acero; el remate del combo pone el sello octogonal del monasterio (con los ocho
  trigramas) del color del poder, que se enfría a marca en el piso.
- **Puño**: el Puño de rayo, el impacto y un rayo fino que atraviesa al blanco y se clava detrás con su quemadura azul y ramas; la
  Ráfaga, tres puños fantasma chicos que llegan de a uno desde ángulos distintos con su imagen que se queda atrás; el Codo de piedra,
  la losa que se raja (pozo, grietas, lajas que saltan, polvo); el Puño del eco, el puño que se queda sobre el blanco y late dos veces,
  cada latido con su media luna, cinco rayos cortos, el sello y las grietas violetas; la Patada voladora, el polvo al despegar y el
  cráter con el sello al caer; el Puño del dios dormido, un puño de luz azul y oro que cae de lo alto (el antebrazo se funde, solo el
  puño entero) sobre el mandala del monasterio, con los cinco rayos en corro de siempre.
- **Fuego**: la Palma del dragón suelta una cabeza de dragón de fuego que cruza al blanco y deja la palma que humea en el piso; la
  Rodilla de volcán, una columna de magma que sube a bocanadas desparejas, se abre arriba en gotas, y deja las grietas de lava, el
  basalto que salta y las brasas.
- **Viento y escarcha**: el Puño de viento es el puño helado con tres remolinos y rayas; la Ola de escarcha, medias lunas de hielo; la
  Navaja de viento, una media luna finísima que raya el piso a su paso; el Ciclón, el remolino doble con la escarcha en el piso; la
  Cortina de viento, el viento que gira alrededor (atrás antes que el héroe, adelante después) con la tierra que levanta; el Ojo del
  tifón, el tifón con sus paredes de nieve y la escarcha.
- **Espíritu**: las Mil palmas, palmas de oro con el ojo en el medio que vuelan y quedan estampadas sobre el blanco; la Lanza del
  espíritu, la lanza de oro con hilo de jade; la Campana interior, la campana del templo que baja sobre el héroe y tañe tres ondas de
  oro; la Palma serena, el loto de jade; el Mantra de piedra, las tablillas de piedra en corro con sus trazos encendidos; la Grulla,
  dos alas blancas de puntas negras que se abren detrás del héroe; el Loto dorado, el loto de oro que se abre; el Ascenso del
  espíritu, el espíritu sentado en loto que se eleva, el mandala grande y seis pilares de luz que nunca caen en la columna del héroe.
- **Sonidos** (sonda en t2988): el de cada poder sigue al empezar; además el golpe de carne de cada puño fantasma y de cada latido del
  eco a su hora, el rayo al clavarse, la piedra al rajarse la losa, el trueno y la campana cuando cae el puño del dios, el tañido de la
  campana (dos veces), el hielo del ciclón y del tifón, la tierra del mantra. Nada nuevo de síntesis; nadie lo oyó con oídos.
- **Pruebas** (siempre en el B: falla si `__modoAnim` no es `'b'` en algún cuadro, si la firma del equipo sale `base` o si el héroe no
  queda pintado con lo suyo, `__fuenteVeraz.ult === 'propio'`): `t2988_monje.cjs <et> [pc|movil] [ids]` (copia de t2984, el monje con
  el equipo raro de `EQUIPO=/tmp/requiem-pruebas/monje/equipo.json`, katar; `REMATE=1` lanza los golpes con el combo listo para el
  remate; `COSTO=1`, `SOLO_COSTO=1`, `COMBO=1`) y las láminas con `DIR=/tmp/requiem-pruebas/monje python3 t2984_lamina.py antes ahora
  pc|movil` (`CERCA=ids`, `blanco <et> <vista>`). Ganchos: `__monjeFx`, `__monjePrueba`, `__medirMonje`, `__monjeMs`.
- **Segunda vuelta** (6 dic 2026, lo que la primera dejó a medias, mirado cuadro a cuadro en el B): el puño de pixel era una caja con
  fajas que se leía como un cajón (la Ráfaga lo ponía grande junto a la cadera del héroe, apuntando al revés): ahora es un puño de
  perfil (nudillos redondos, masa redondeada con los surcos de los dedos, pulgar que cruza, muñeca corta) y los fantasmas de la Ráfaga
  son chicos, llegan desde 20 puntos antes del blanco con dos imágenes detrás. El destello del impacto crecía con la fuerza del golpe
  hasta un disco lleno de 37 puntos (en el Codo y en los latidos del eco se leía como un escudo o una lente): tope de 1,35 y la media
  luna de choque solo adelante y más fina. **El Puño del eco no hacía su eco**: el golpe a veces no llega a la tercera parte (el eco
  cuenta dos pasos del combo) y el puño que retumba (`eco`) no se creaba nunca; ahora sale con la segunda parte: el puño que late, tres
  rayos que suben, cinco que salen por el piso, dos ondas grandes con grietas y el sonido del rayo y de los dos latidos. El Puño de
  rayo con un rayo fino (eran grumos azules) y otro espectral al lado. El Puño del dios: el antebrazo a 0,4 y solo el puño entero
  (todo a la misma fuerza era una columna de máquina azul). La columna de la Rodilla con huecos y bocanadas desparejas y las gotas
  regadas (el aro de gotas arriba se leía como una aureola). La luz de la cabeza de dragón y de la columna de magma baja a la mitad
  (sobre el fuego de siempre quemaba al blanco a 11,5 % de blanco; el fuego de siempre no se tocó).
- **Medidas** (6 dic 2026, la nube cargada por otras sesiones, B comprobado en cada cuadro, el monje pintado por el 3D con el mismo
  equipo antes y ahora, antes con `__monjeVieja` en una sesión nueva a la par). Blanco (peor cuadro de puntos casi blancos, héroe /
  blanco), PC: Mil palmas 34,0 / 4,2 a 1,3 / 0,0; Ascenso 8,6 / 1,1 a 1,6 / 0,1; Paso del viento 8,0 / 8,6 a 3,4 / 3,9; Ojo del tifón
  7,5 / 6,1 a 1,5 / 6,5; Patada 7,3 / 7,1 a 2,7 / 2,5; Ola de escarcha 6,9 / 7,5 a 2,3 / 0,0; Puño del dios 3,9 / 6,3 a 6,3 / 2,8;
  Rodilla de volcán 5,9 / 14,5 a 5,4 / 11,9 (es el estallido de fuego de siempre, que se queda con su brillo); Palma del dragón 0,2 /
  1,6 a 0,3 / 1,7; los demás bajo 3,5. Teléfono: el peor 23,2 a 6,1 (la Rodilla, fuego de siempre); los demás bajo 3. Costo
  (ms de JS por cuadro del módulo, el poder relanzado cada 1,6 s con dos o tres encimados, unos 25 cuadros por segundo): 0,13 a 0,67
  casi todos; Puño del eco 0,98, Ojo del tifón 1,10, Ascenso 1,08, Puño del dios 1,24, Rodilla 1,24. En táctil va la mitad de piezas.
- **Tercera vuelta** (6 dic 2026, lo que el coordinador no aceptó): el **Puño del eco** es una nova de verdad: en cada latido siete y
  después diez rayos que corren por el piso hasta 2 a 4,6 casillas (cuerpo oscuro, color y alma, no sumados), el sello grande, dos ondas
  con grietas, tres rayos que suben y el puño que late; la luz de esos rayos va contenida (diez juntas lavaban al héroe). El **Puño del
  dios** cae de verdad: el puño de perfil con los nudillos abajo, en luz azul honda (`PAL.hondo`), baja 120 puntos en 0,2 s sobre el
  blanco con una columna honda que lo sigue desde arriba, y al clavarse abre dos aros (hondo y oro); el trueno y la campana suenan al
  caer (antes aparecía arriba de la pantalla como un ícono pegado). El **Puño de viento** es más grande, deja su raya en el piso al volar y
  al pegar abre dos remolinos, la escarcha grande, el hielo que brota (`cristales`: prismas de pixel que crecen y se hunden a los 2,6 s) y
  tres rayas de viento hacia donde empuja. La **Ola de escarcha** deja escarcha por donde pasa y al pegar brota hielo y queda la escarcha
  3,6 s. `t2988` busca el sitio a 34 casillas de las salidas y limpia 20 alrededor (en el sitio de antes una casa tapaba los poderes).
- **Medidas de la tercera vuelta** (sitio nuevo, B comprobado en cada cuadro, antes con `__monjeVieja` a la par). Blanco, PC (héroe /
  blanco): Mil palmas 32,6 / 7,9 a 1,2 / 0,0; Paso del viento 8,3 / 9,2 a 3,6 / 4,0; Patada 7,2 / 7,1 a 2,9 / 2,4; Puño del eco 3,8 / 5,9
  a 1,8 / 2,4; Puño del dios 6,7 / 6,4 a 4,3 / 2,2; Ola de escarcha 4,6 / 4,5 a 2,2 / 0,5; Puño de viento 1,6 / 1,9 a 1,1 / 0,3; Rodilla
  5,0 / 15,2 a 5,5 / 11,1 (el estallido de fuego de siempre). Teléfono: el peor 22,0 a 6,7 (la Rodilla), el resto bajo 4.
- Archivos en `/tmp/requiem-pruebas/monje/`: `lamina_pc_{1..4}.png` y `lamina_movil_{1..4}.png` (cada poder y el golpe, tres cuadros
  alrededor del golpe, antes a la izquierda; capturas en `antes4/` y `ahora4/`), `cerca_pc.png` (Puño del eco, Puño del dios, Puño de
  viento, Ola de escarcha, Ascenso y Rodilla al doble), `blanco_{antes,ahora}_{pc,movil}.txt`, `costo_pc.txt` (de la segunda vuelta),
  `combo_ahora.mp4` (de la segunda vuelta).
- Pasaron: tsc, t223 monje (23, 0 malos), t760 monje (23, sin errores); en la segunda vuelta también t440, t450, t500 y t1001.
- **Flojo**: la nova del eco llega a unas 4,6 casillas y el aro de antes era más ancho; el viento y la escarcha ganaron hielo y marcas en
  el piso, pero no tienen el remolino de humo grande del horneado de antes (que era gris y lavaba); el puño del dios sigue siendo chico al
  lado de los cinco rayos en corro. La Rodilla queda en 11 % de blanco sobre el blanco por el fuego de siempre (regla del fuego). El costo
  y el combo en video son de la segunda vuelta (lo nuevo suma la nova del eco y los cristales: sin medir aparte). Nada se oyó con oídos,
  nada se miró con tarjeta ni en un teléfono de verdad.

## Poderes del alquimista rehechos (6 dic 2026, rama `movimiento`)

Como el templario, la arcanista, el nigromante, la cazadora y el monje: a la escala del juego, en el modo B, el frasco que se tira era
un punto de color de 4 puntos (`p.arco` en escena.ts), las nubes de veneno, de peste y de humo eran la misma nube verde horneada (la
bomba de humo salía verde), el virote de escarcha pasaba con una lanza de hielo horneada gigante por encima del héroe, la torreta era la
ballesta de trípode de siempre, los cuatro tragos (Destilado, Elixir, Tónico, Panacea) el mismo estallido de vidrio, y el Frasco helado,
el de relámpago y la Tormenta de virotes lavaban a blanco (14,8, 20,3 y 13,5 % sobre el blanco o el héroe). Todo vive en
`render/alquimista.ts` (pixel a puntos enteros, por capas: cuerpo oscuro, color, filo; lo que se repite se hornea una vez y se pega).
Solo dibujo, luz y sonido: daño, alcance, tiempos y la partida no cambian. **`__alquimistaVieja` vuelve a todo lo de antes.** No toca
`src/engine/gotico` ni el fuego de Doom: el virote de pólvora, el del dragón, la bomba ígnea, la de racimo y el gran crisol conservan su
estallido, su piso que arde, su cometa y su brillo sumado de siempre; lo nuevo va encima (vidrio, quemadura, grietas al rojo, aceite,
humo que sale cuando el fuego ya pasó su golpe, la columna de humo negro del crisol).

- **Ganchos** (una línea cada uno, guardados por la clase del héroe): `poderes_vivos.ts` (`seguirAlquimista`, `golpeAlquimista`,
  `efectoAlquimista`; `sinHorneado` con `ocultoAlquimista`), `escena.ts` (`proyectilAlquimista` justo después de `desdeMano`, antes del
  punto de color de los frascos; `itemsAlquimista`), `energia.ts` y `luces.ts` (saltan lo oculto y los proyectiles que dibuja entero
  este módulo; `lucesAlquimista`, contenidas), `peso_poder.ts` (`__tinteAlquimista`: la carga y el fogonazo de la mano del color hondo
  del poder y tapando), `presencias.ts` (sin el estallido genérico de sus tragos, `__rimAlquimista` el canto hondo de su color mientras
  dura el trago, y la torreta de la casa no se pinta: va la de relojería). Las áreas que deja el frasco de peste y la bomba de humo y el
  bloque de hielo horneado del congelado (`pfx:fx_congelar`) no traen su poder: `seguir` se lo pone solo para el dibujo.
- **La ballesta**: virotes de pixel (asta gruesa, punta de bodoque, aletas de cuero) en 32 rumbos que nacen en la mano del cuadro que se
  ve. Cada uno con su carga: el perforante de acero con su estela larga (atraviesa: lo arrancado sale por delante, sin clavarse), el
  lastrado con su bola de plomo (onda, polvo y dos surcos donde arrastra), la ampolla azul del de escarcha (revienta en vidrio, el aro de
  hielo que brota a su radio, la escarcha y el agua), el saquito y la mecha que chisporrotea del de pólvora, la bobina de cobre con rayos
  del de tormenta (un rayo a tierra y su quemadura en cada uno que atraviesa), el envenenado que gotea (el charco que burbujea) y el del
  dragón con su corazón de brasa. Al pegar, el golpe de rayos de su color (más largos por donde siguió el virote), la onda y el virote que
  queda clavado y tiembla. El de escarcha y el envenenado: el cometa de Doom de la casa lo pinta este módulo tal cual (`cometa`), sin la
  lanza horneada que pasaba sobre el héroe.
- **Los frascos**: el frasco de vidrio que gira en su arco con el líquido de su color, el brillo arriba a la izquierda, el corcho (la
  mecha en los de fuego), su sombra en el piso que crece al bajar y lo que gotea (y mancha). Al romperse: el vidrio que salta y queda
  brillando en el piso, lo derramado y su charco. Helado: el aro de hielo de prismas a su radio, la escarcha en estrella, la niebla fría,
  el agua. Relámpago: rayos violetas a cada enemigo del radio y en estrella al piso, la quemadura, las grietas y la estática que queda.
  Humo: la nube gris que se queda (no verde). Peste: la nube amarilla parda con sus moscas y el charco que hierve. Racimo: el frasco
  enjaulado en latón y los cinco chicos (los chicos con menos encima). Gran crisol: el alambique con fajas de latón, el cráter, tres
  ondas y la columna de humo negro.
- **Las mezclas**: la nube tóxica de bocanadas de gas (centro lleno con su cara de luz y el borde que se deshace en trama Bayer, sin
  contorno) que rueda a su radio sobre un charco hondo que burbujea; la lluvia ácida (la nube chata arriba, las gotas que caen y salpican,
  el piso que se quema con su vaho); el miasma que se arrastra y se le pega a los pies de cada maldito (sin el humo morado con calavera).
  Los tragos: Destilado, seis frascos chicos que nacen en corro (los de atrás detrás del héroe), se llenan de ámbar y entran; Elixir,
  tres zarpazos en el piso, ondas y bocanadas de ámbar; Tónico, las limaduras que acuden, ocho tuercas que suben y se cierran sobre el
  pecho con su golpe de latón y el anillo de placas a los pies mientras dura; Panacea, el icor negro que se derrama en hilos, el humo
  negro en anillo, la fuente de icor y la sangre que vuelve. **La torreta** de relojería: tres patas de hierro con pie de latón, la
  caldera de latón con fajas, remaches, manómetro y chimenea, la rueda dentada que gira y encima la ballesta que apunta, retrocede y
  recarga su virote; al tirar echa vapor y chispas de latón; sus tiros son virotes.
- **Sonidos** (sonda de t2996, cada `Sonido.efecto` con su hora): el vidrio que estalla en cada frasco (`hielo_impacto` agudo), el hielo,
  el rayo y el trueno del de relámpago, la sombra del humo, el veneno de la nube y del miasma, el siseo de la lluvia cada segundo,
  `transmutar` y la poción del Destilado, el trago amargo (`antidoto`) y el gruñido del Elixir, el metal y el bloqueo del Tónico, la
  sombra y la explosión baja de la Panacea, el metal y la trampa al plantar la torreta, el metal grave del lastrado, el metal del
  perforante. Nada nuevo de síntesis; nadie lo oyó con oídos.
- **Pruebas** (siempre en el B: falla si `__modoAnim` no es `'b'` en algún cuadro, si la firma del equipo sale `base` o si el héroe no
  queda pintado con lo suyo, `__fuenteVeraz.ult === 'propio'`): `t2996_alquimista.cjs <et> [pc|movil] [ids]` (copia de t2988: el
  alquimista con la ballesta y el equipo raro fijo de `EQUIPO=/tmp/requiem-pruebas/alquimista/equipo.json`, el sitio a 34 casillas de
  las salidas, frascos de sobra, la torreta a un lado; `COSTO=1`, `SOLO_COSTO=1`, `COMBO=1`, `DBG=1`) y `python3 t2996_lamina.py antes
  ahora pc|movil` (`CERCA=ids`, `blanco <et> <vista>`). Ganchos: `__alquimistaPrueba`, `__medirAlquimista`, `__alquimistaMs`.
- **Medidas** (6 dic 2026, en la nube, B comprobado en cada cuadro, el mismo equipo antes y ahora en sesiones nuevas a la par; antes con
  `__alquimistaVieja`). Blanco (peor cuadro, héroe / blanco), PC antes y ahora: Frasco helado 4,3 / 14,8 a 0,6 / 0,1; Frasco de
  relámpago 2,7 / 20,3 a 1,0 / 0,4; Tormenta de virotes 11,2 / 13,5 a 0,6 / 0,0; Tónico 5,1 a 0,6; Virote de tormenta blanco 10,7 a 0,0;
  todos los que no son de fuego bajo 2 %. Los de fuego (regla del fuego, el brillo de la casa entero): la bomba de racimo sobre el héroe va de 1,9 a
  24 % según la corrida (un frasquito del racimo cae al azar junto a él y revienta con el fuego de la casa), gran crisol 6,2 a 6,3. Costo (ms de JS por
  cuadro del módulo, el poder relanzado cada 1,6 s, dos o tres encimados): 0,1 a 0,9 casi todos; Frasco helado 0,97, Frasco de peste
  0,9, Bomba de racimo 1,28 (seis estallidos encimados). En táctil va la mitad de piezas (`KT`), sin medir en un teléfono.
- Archivos en `/tmp/requiem-pruebas/alquimista/`: `lamina_pc_{1..5}.png` y `lamina_movil_{1..5}.png` (antes a la izquierda),
  `cerca_pc.png` (Gran crisol, Frasco helado, Frasco de relámpago, Lluvia ácida, Virote del dragón y Torreta), `blanco_*.txt`,
  `costo_pc.txt` y `costo2_pc.txt`, `combo_combo.mp4`.
- Pasaron: tsc, t223 alquimista (24, 0 malos), t760 alquimista (24, sin errores), t440, t450, t500 y t1001.
- **Segunda vuelta** (lo que el coordinador pidió): la **lluvia ácida** es una nube de tormenta chata y ancha (`nubeChataImg`: bocanadas
  anchas, arriba oscuras y con la panza encendida de amarillo verdoso por donde cae la lluvia, el borde deshecho en trama y en jirones, y
  algunas más chicas arriba en el medio que le dan alto), con jirones que se le van por el borde, más gotas, salpicaduras más anchas y el
  piso quemado y el charco ácido más fuertes. El **frasco helado** pone el aro de prismas a su radio de verdad (se abren del centro al
  borde en 0,18 s) y una banda de escarcha con agujas hacia afuera en ese mismo radio. Costo: `manchaP` horneaba un lienzo por cuadro
  mientras la quemadura crecía (ahora de a octavos y seis formas), los prismas salen de un lienzo por alto de a cuatro puntos, los
  frasquitos del racimo llevan menos, y menos aceite, vidrio y escombro. Con un poder activo a la vez (`INTERVALO=4000`): racimo 0,77,
  frasco helado 0,71, lluvia ácida 0,67 y gran crisol 0,76 ms; relanzados cada 1,6 s y encimados, el racimo queda en 1,2 a 2 ms según
  cuánto carguen la máquina las otras sesiones (la medida salta mucho). Lámina de los tres: `lamina_pc_cambios.png`.
- **Flojo**: a la escala de la lámina los virotes y sus golpes se leen menos que el fogonazo blanco horneado de antes (que era blanco);
  la nube de la lluvia ácida se lee algo a matas; las bocanadas del miasma son chatas; el Destilado trae además la llama horneada de la
  casa por el piso (su elemento es fuego: se dejó); la bomba de racimo pasa de 1 ms con varias encimadas. Nada se oyó con oídos, nada se
  miró con tarjeta ni en un teléfono de verdad.

## Poderes del druida rehechos (6 dic 2026, rama `movimiento`)

Como el templario, la arcanista, el nigromante, la cazadora, el berserker y el monje: a la escala del juego, en el modo B, el druida casi no
tenía forma propia. Los poderes de raíz eran el horneado de enredaderas verdes con el humo morado y la calavera del maldito encima (la
Enredadera), las Lanzas de raíz y la Raíz madre casi no dejaban nada, el Espíritu del roble no se veía, el Aliento del norte y el Relámpago
dejaban 11 y 16 % de puntos casi blancos, la Granizada eran picos de hielo horneados en fila, el Rugido una mancha blanca y el Trueno del
valle una sombra negra con un rayito arriba. Todo vive en `render/druida.ts` (pixel a puntos enteros, por capas: cuerpo oscuro, color,
filo; lo que no cambia se hornea una vez y se pega). Solo dibujo, luz y sonido: daño, alcance, tiempos y la partida no cambian.
**`__druidaVieja` vuelve a todo lo de antes.** No toca `src/engine/gotico` ni el fuego de Doom: la Grieta ardiente y la Ira de la estación
conservan entera su materia de fuego y su brillo sumado (la columna de fuego, la explosión del meteoro); lo nuevo va encima.

- **Ganchos** (una línea cada uno, solo con el druida): `poderes_vivos.ts` (`seguirDruida`, los golpes con `golpeDruida`, que devuelve
  false en el golpe de la bestia sin poder, los cuervos y los de fuego para que su materia siga, los efectos con `efectoDruida`, y
  `ocultoDruida` en `sinHorneado`, antes de mirar el `hab`: también oculta `pfx:fx_raices_atrapan` y `pfx:fx_congelar`, que escena.ts
  echa sin `hab`), `energia.ts` y `luces.ts` (no revientan ni alumbran lo oculto ni el remolino; `lucesDruida` con `filoSuave`),
  `escena.ts` (`proyectilDruida` y `itemsDruida`) y `peso_poder.ts` (`__tinteDruida`: el color hondo de cada poder en la mano, el núcleo y
  el fogonazo tapan, como los del monje). Las áreas (Granizada, Trueno, Grieta, Raíz madre, Ira) ya traen su `hab` (lo pone
  `resolverHabilidad`). Lo que se oculta de las invocaciones y del corro **no**: el torbellino de hojas de la llegada y la nube del corro se
  quedan y lo nuevo va encima (sin ellos se veía menos que antes).
- **Bestias**: el golpe del lobo son las fauces de dos mandíbulas que se cierran con sus dientes y la sangre en abanico que cae y mancha;
  el del oso, tres garras curvas rojas en diagonal con su surco en el piso. La Mordida, las fauces grandes, la fuente de sangre y los
  hilos que vuelven al lobo. El Zarpazo, cuatro garras enormes, el surco largo hacia adelante y la pisada que raja el piso (rajas
  oscuras: las del color de la tierra no se leían en la arena). El Frenesí, fauces de plata que se alternan en cada dentellada y los
  aullidos. Las formas: la Piel de lobo, la luna de plata detrás (a media luz), tres aullidos y el sello de la luna; la Piel de oso, la
  pisada y el rugido; solo cuando se piden (el estallido de pelo y luz verde sigue siendo de presencias.ts). Llamar lobos, el sello de la
  luna donde llega, la niebla de plata, los aullidos y las huellas que llegan desde el druida. El Oso espíritu, el sello de la garra, la
  pisada, la columna de polvo y el rugido. Los Cuervos, el remolino de plumas negras que sale del druida y el chillido. El **Rugido
  primigenio**, tres rugidos en anillo a su radio, cuatro zarpazos en cruz que rajan el aire, la tierra que se levanta en púas de tierra
  en corro, ondas, grietas y polvo (se probó una cabeza de oso espectral encima: se leía como un osito de peluche y después como un
  hidrante, se sacó).
- **Tormenta**: el Aliento del norte es niebla helada en volutas alrededor de un cristal que gira (sin la bola blanca), y al pegar escarcha
  y cristales de pie. El Relámpago de cañada usa los arcos `suave` de la casa (alma celeste, tapan) y el cuerpo sacudido a media luz
  (`__electroSuave`, como la arcanista) con la marca en estrella en el piso. La **Granizada**: la nube negra de bocanadas desparejas con su
  sombra, el granizo de verdad (piedras que caen, rebotan y quedan un rato), las rayas que caen y la escarcha. El **Trueno del valle**:
  la misma nube y cada rayo baja de ella y se clava con su marca, grietas azules, polvo y trueno. El Remolino de polvo: un embudo oscuro
  con anillos de viento que giran (la mitad de atrás oscura, la de adelante clara) y lo que levanta, con su rastro en el piso. La
  Galerna: bandas de nieve que giran alrededor del druida mientras dura y escarcha en el piso. La Grieta ardiente: el abismo que se abre
  con el labio de piedra y la lava adentro (sumada), basalto que salta y brasas, encima de su fuego de siempre. La **Ira de la estación**:
  cada roca de basalto con grietas de lava cae del cielo con su cola de fuego y su sombra que crece, y al pegar el cráter, el basalto,
  las brasas y un charco del fuego de Doom de la casa (`prender`) además de la explosión de siempre. El congelado del druida (la Galerna,
  el Aliento, el granizo) ya no lleva el bloque blanco horneado: le crece hielo en los pies y escarcha.
- **Raíces**: las lanzas de raíz son púas curvas de corteza con su contorno, el filo, anillos y espinas, que asoman del piso (`pegaRaiz`:
  la raíz entera horneada, recortada a lo que asoma). Lanzas de raíz, dos anillos alrededor del druida; Enredadera, el sello de la raíz,
  un corro de raíces y las raíces enroscadas en los pies de cada atrapado mientras dura (sin el humo morado: `sinHumo`); Raíz madre, la
  mancha envenenada con grietas verdes y la raíz que sale en arco, se retuerce y se hunde una y otra vez; Despertar del bosque, la
  erupción de terrones donde sale el árbol y dos olas de raíces en corro a su radio con todos enredados. La Zarza que gira con espinas y
  gotea (encima del cometa verde de la casa), y al pegar las espinas, la savia y tres raíces chicas. La Piel de corteza, las placas que
  vuelan y se le cierran encima. El Espíritu del roble, el roble fantasma detrás del druida mientras dura el aura. El corro de hongos,
  el sello del hongo al plantarlo y, al saltar, la nube de esporas que se abre y sube.
- **Sonidos** (sonda de t2992 en `<id>_sonidos.json`): el de cada poder sigue al lanzar; además desgarro en la Mordida, el Zarpazo y cada
  dentellada del Frenesí, el golpe sordo de tierra (la explosión grave y baja: ojo, 'tierra' y 'piedra' son pasos y por
  `Sonido.efecto` suenan a un pitido genérico; el monje los usa) en la pisada, las raíces y el rugido, hielo en el granizo (cada 0,28 s) y
  la galerna, trueno en cada rayo del Trueno del valle, fuego al abrirse la grieta, bloqueo y tierra al cerrarse la corteza, veneno y
  chapoteo al reventar el corro, chillido en los cuervos y al llegar los lobos. Nada nuevo de síntesis; nadie lo oyó con oídos.
- **Pruebas** (siempre en el B: falla si `__modoAnim` no es `'b'` en algún cuadro, si la firma del equipo sale `base` o si el héroe no queda
  pintado con lo suyo, `__fuenteVeraz.ult === 'propio'`): `t2992_druida.cjs <et> [pc|movil] [ids]` (copia de t2988 con las trampas de
  t2976: el druida con el equipo raro de `EQUIPO=/tmp/requiem-pruebas/druida/equipo.json`, báculo de raíz negra; `ataque_lobo` y
  `ataque_oso` son el golpe en forma; los de forma se lanzan ya transformados; el corro se planta delante del blanco y un zombi lo pisa; el
  aura se apaga entre poderes; `VARIOS='antes:__druidaVieja;ahora:'`, `COSTO=1`, `SOLO_COSTO=1`, `PARTES=1`, `COMBO=1`) y las láminas
  con `python3 t2992_lamina.py antes ahora pc|movil` (`CERCA=ids`, `blanco <et> <vista>`). Ganchos: `__druidaFx`, `__druidaPrueba`,
  `__medirDruida`, `__druidaMs`, `__druidaKind`.
- **Medidas** (6 dic 2026, la nube cargada, B comprobado en cada cuadro, antes y ahora en la misma sesión con `VARIOS`). Blanco, el peor
  cuadro de puntos casi blancos (héroe / blanco), PC antes y ahora: Ira 16,7 / 31,3 a 6,3 / 30,9 (es fuego: su explosión de siempre se
  queda); Aliento 10,7 / 7,5 a 2,7 / 0,2; Relámpago 8,6 / 19,4 a 2,3 / 4,5; Granizada 2,6 / 16,6 a 1,8 / 0,0; Galerna 5,9 / 12,7 a 2,4 /
  1,0; Corro 2,3 / 7,9 a 1,3 / 1,2; Rugido 6,2 / 1,5 a 3,4 / 0,8; Despertar 5,6 / 3,2 a 1,6 / 1,1; Lanzas 4,7 / 0,6 a 1,5 / 0,5; Frenesí
  3,6 / 6,1 a 1,0 / 2,7; Zarpazo 1,6 / 5,3 a 0,7 / 1,6; Grieta 1,6 / 26,9 a 1,8 / 23,9 (fuego); los demás bajo 5 (la Zarza 4,8 / 2,7,
  por el cometa verde de la casa, que se quedó). Teléfono: todo bajo 5,1 salvo la Ira (2,4 / 12,6) y la Grieta (0,2 / 22): fuego. Costo en
  `/tmp/requiem-pruebas/druida/costo_pc.txt`: con un poder activo a la vez de 0,3 a 1,3 ms (la Ira y la Raíz madre arriba de 1); relanzado
  cada 1,6 s con dos o tres encimados, 0,1 a 2 ms (las Lanzas llegaron a 3 en una corrida con otra sesión a la par). Lo caro era rehornear
  las raíces en cada alto (ahora `pegaRaiz`), las grietas de semilla única (ahora ocho formas por tamaño, `grs`), la sombra de la roca que
  crecía punto a punto y su cola de fuego (ahora horneada).
- **Segunda vuelta** (el coordinador rebotó tres): el **Trueno del valle** usa el relámpago de pixel de la casa (`arco_cadena` con `cielo`,
  el de la Tempestad, `suave`) que cae de una nube de tormenta grande horneada (`nubeImg`: bocanadas anchas con su canto, más oscura
  abajo, jirones que cuelgan, y el canto de abajo encendido de azul cuando cae cada rayo), centrada en el punto pedido; los rayos
  ondulados de antes se leían de caricatura. Tercera vuelta: la nube es gas (como las mezclas del alquimista): un campo de densidad sin
  contorno, el borde que se deshace en trama Bayer y deja ver el piso, la masa a media luz hacia afuera, seis grises pizarra con la
  cara de luz arriba y la panza oscura, horneada en cuatro formas que se funden mientras deriva (`nubeImg` con `fase`). La **Granizada**: la misma nube, ancha y baja sobre su radio, granizo más tupido y grande que
  se lee cayendo y rebotando, y el hielo que queda a su radio (cristales altos en corro, escarcha y una onda). El **Rugido primigenio**: las
  púas son lajas de roca (`piedraImg`, piedra en cuña facetada parda y gris con el canto claro y tierra al pie) en dos anillos y polvo; los
  cuatro zarpazos en cruz se sacaron (rojos y blancos curvos, parecían bastones de caramelo). Blanco (héroe / blanco), PC antes y ahora:
  Trueno 3,8 / 4,7 a 2,1 / 1,2; Granizada 3,5 / 2,5 a 1,6 / 0,0; Rugido 5,3 / 1,1 a 2,9 / 0,7; teléfono bajo 1,2. Láminas de los tres:
  `lamina_pc_tres.png`. t223 y t760 druida otra vez sin errores.
- Archivos en `/tmp/requiem-pruebas/druida/`: `lamina_pc_{1..4}.png` y `lamina_movil_{1..4}.png` (cada poder y los tres golpes, tres
  cuadros alrededor del golpe, antes a la izquierda), `cerca_pc.png` (Despertar, Rugido, Ira, Granizada, Raíz madre y Trueno al doble),
  `blanco_{antes,ahora}_{pc,movil}.txt`, `costo_pc.txt`, `combo_ahora.mp4`.
- **Flojo**: el golpe con el bastón (sin forma), las dos formas y el Oso espíritu cambiaron poco (la transformación de presencias.ts y el
  torbellino de hojas de la llegada siguen mandando). El Remolino de polvo se lee como remolino en movimiento pero en un cuadro suelto es
  una columna de puntos. La luna de la Piel de lobo es un disco de frente (a media luz) y el Espíritu del roble un roble de bultos
  redondos: los dos son de dibujo simple. La nube de la Granizada y del Trueno es de bocanadas redondas y se puede leer como de dibujo
  animado. Las raíces se leen como estacas de corteza de lejos. La Ira encimada pasa de 1 ms. En el sitio de la prueba los zombis tapan
  al héroe en los golpes de cerca (igual antes y ahora). Nada se oyó con oídos, nada se miró con tarjeta de verdad ni en un teléfono de verdad.

## Los poderes no se montan sobre lo alto (7 dic 2026, rama `movimiento`)

Rick: "cuando estoy en batalla y detrás de alguna casa o edificación, algunas veces he notado que los poderes que lanzo se montan
sobre las casas". Solo dibujo: daño, tiempos y la partida no cambian. **`__poderesEncima` vuelve a todo lo de antes.**

- **Las causas** (medidas con `t3100_tapado_b.cjs`): (1) muchas piezas de los poderes van con la profundidad de donde nacen más un
  poco (0,3 a 1,3, para pintarse delante de los cuerpos pegados: el impacto, la estrella, la nube, lo que gira alrededor) y algunas
  con la del héroe aunque estén en el blanco; contra una franja de muro (profundidad de su celda menos 0,1) ese poco las pasaba
  delante del muro y de las casas largas que van en franjas. (2) Lo regado alrededor (los cristales de la Nova y la Edad de hielo,
  las lenguas del Muro de fuego, las púas del nigromante) iba en dos mitades con la profundidad del centro ±0,6 (0,9 del radio las
  púas): las de un costado se pintaban encima de lo que tenían delante. (3) Las partículas (`j.particulas`), las estelas de lo
  lanzado, las motas del conjuro y el rayo del que muere se pintaban encima de todo. Con la casa de dos pisos (9 x 7) entera
  delante casi no pasa (le sobra profundidad); pasa con muros, ruinas y casas largas.
- **Arreglo** (`render/bajo_lo_alto.ts`, lo llama escena.ts justo antes de ordenar): cada pieza de poder lleva su ancla (`ax`, `ay`:
  dónde nace en el mundo; los módulos de clase, presencias, poderes_vivos, aura_grande, energia, el fuego del piso de fuego_especial,
  los proyectiles y los efectos del orden). Si el ancla queda del todo detrás de la huella de una pieza alta (`q.ay` de 30 o más, como en
  `profHeroe`), los dibujos se pisan en pantalla (110 puntos de margen a los lados: el fuego del piso y las explosiones son anchos) y la
  pieza iba después, baja justo antes de ella. Las franjas de lo tendido en el piso (`banda`) miran el punto del piso de su fila de
  arriba en la columna de cada pieza (antes el fuego del piso detrás de un muro se pintaba en rectángulos sobre la cara del muro). Contra los
  cuerpos sigue igual. Lo regado va por cubetas de media celda, cada una con su profundidad y su ancla (`cubetasPts`; arcanista
  `soloEl`, nigromante `soloEl`), las piezas sueltas de los módulos en cubetas finas con ancla, y las partículas, estelas, motas y
  el rayo del que muere entran en el orden (`energiaEnOrden`, cubetas de partículas en escena.ts). Los objetos del orden llevan su
  cuadro (`q`, y `fa`/`fb` las franjas). Costo (nube cargada, `__bajoLoAltoMs`): 0,02 a 0,5 ms por cuadro con un poder grande junto
  al muro. `__bajoLoAltoN = 0` cuenta las piezas que se pintaban encima (también con `__poderesEncima`) y `__ordenDbg` deja el
  orden del último cuadro en `__ordenUlt`.
- **Prueba** `t3100_tapado_b.cjs <clase> [muro|muro_tras|casa|casa_tras] [b|actual]` (t781 en el B: el muro del cementerio o la casa
  de dos pisos plantados en las dunas, el héroe y el blanco delante o detrás; `UNA=1`, `SOLO=`, `FOTO=1`; la ventana de lo alto no
  cuenta) y `t3100_lamina.py <escenario> <etiqueta>`; `t3101_abierto.cjs <clase> <ids>` + `t3101_lamina.py` los poderes en campo
  abierto antes y ahora. Ojo: la medida visual tiene mucho ruido con el muro chico (lo que cae delante del muro de verdad cuenta);
  lo que dice es `montadas`. En `/tmp/requiem-pruebas/tapado_b`. Con la portada en obra, las pruebas van con `BANDERAS=__portadaVieja`.
- **Segunda vuelta** (7 dic 2026, lo que quedaba flojo de la primera). Todo en `render/bajo_lo_alto.ts` y con `__poderesEncima` vuelve a
  lo de antes de la primera vuelta:
  - **El rayo** (relámpago del cielo, rayo en cadena, arcos del monje y del druida: `arco_cadena`) va después de la luz para que la
    noche no lo apague. Ahora, si la caja del rayo pisa una pieza alta que tiene delante, lo que cae sobre esa pieza se pinta en un
    lienzo chico, se le borra la silueta de la pieza (`siluetasTramo`) y se pega con su mezcla (`arcoTapado` en poderes_vivos.ts; los
    `suave` de la arcanista en tres capas: trazos, resplandores y estrella, porque mezclan tapar y sumar, `arco(..., capa)`). Si una
    punta está detrás y la otra delante, la silueta borra solo del cruce hacia la de atrás.
  - **La luz de los poderes** (luces.ts marca `poder` las de los proyectiles, efectos, áreas, invocados y el piso que arde, que pasó a
    ese tramo) no aclara la cara de la pieza alta que tiene delante: escena.ts junta las luces que tienen delante las mismas piezas y
    `luzTapada` pinta su hueco y su tinte, en la caja de esas piezas y a media resolución, con la silueta borrada. La luz avanzada (tarjeta)
    no se tocó: por el código, el relieve no aclara lo que le da la espalda a la luz (lo hunde); no se pudo mirar sin tarjeta.
  - **Lo que gira alrededor** (`rodea: { r, lado }` en las piezas de los módulos de clase, presencias y poderes_vivos: anillos,
    campana, tifón, raíces, armadura de hueso, la galerna, la nube de la tempestad, las espadas votivas...) se parte en tiras de 20
    puntos de pantalla, cada una con la profundidad de su punto del anillo; las vecinas que tienen lo mismo delante y detrás van
    juntas (2 a 4 tiras). Solo si hay una pieza alta cerca.
  - Lo que está DENTRO de la huella de una pieza que bloquea cuenta como detrás (el muro de fuego cruzaba el muro). Las piezas en
    tiras por diagonal con lo de atrás por tramos (orden_piezas.ts) entran todas, con sus filas (`fy0`, `fy`). Las siluetas de las
    tiras de una misma pieza se pintan juntas (una casa en sesenta tiras es un drawImage).
  - Invocados y el gólem de sangre: no era el cuerpo (los cuerpos van por su x + y y quedan detrás del muro): era su salida (el sello,
    el charco, la sangre) que antes se pintaba encima. Con las anclas ya no.
  - Costo: las piezas altas se arman una vez por cuadro y solo cerca de lo que las pide, cada poder mira solo las de su columna de
    pantalla. La luz y el rayo tapados tienen un tope por cuadro (`__presupuestoTapado`, 0,25 ms cada uno) solo sin tarjeta gráfica
    (`__gpu.ok`): lo que no entra se pinta como siempre. Con tarjeta no hay tope (no se pudo medir en la nube).
  - Medidas (`t3100` en `muro`, 8 clases, `ET=v2`; tabla con `t3102_tabla.py muro v2`): piezas montadas de 1.731 a 9.967 por clase
    antes, 0 ahora en las 8; también 0 en la empalizada del Refugio, el muro de la cripta, la casa del Oasis (14 x 13) y la roca de la
    mina (`pieza`), y 0 los que mueven al héroe con la cámara quieta. La luz que aclara el muro con un poder detrás: de 70 a 110 a 3 a
    10 en los de fuego (los que siguen altos son luces que caen delante del muro de verdad: la Ira de la estación, el Coro). Costo en
    la nube con el tope (`TOPE=1`): mediana 0,27 a 0,39 ms por cuadro, peor 0,64 a 0,92 con la máquina cargada; la cuenta sola
    (`BANCO=1`) 0,05 a 0,55 ms. Sin tope (lo que costaría todo sin tarjeta) el relámpago de la Furia llega a 6 a 11 ms.
  - Prueba: `t3100_tapado_b.cjs` ahora con la cámara quieta (`__camFija`, así se miden la carga, el salto, el paso del viento y el
    teletransporte), el héroe sin gestos, la ventana de lo alto donde esté el héroe en cada cuadro, escenarios `muro_pegado` (el
    héroe pegado a la espalda del muro: lo que gira pasa por delante) y `pieza` (`MOLDE=zona:regex`, una pieza de verdad del juego
    plantada en las dunas), `luz` (lo que se aclara la silueta, menos lo que se aclara un rincón lejos: los fogonazos de pantalla),
    `NOCHE=1`, `ms` (lo de bajo_lo_alto más lo que la luz tapada cuesta de más que esas luces pintadas como siempre), `BANCO=1` (la
    cuenta corrida 30 veces sobre el mismo cuadro, sin el ruido del lienzo) y `TOPE=1` (con el tope del juego; si no, sin tope).
    Tabla: `python3 juego/herramientas/t3102_tabla.py <escenario> <etiqueta>`. Lámina: `PREFIJO=v2_ IDS=a,b python3
    juego/herramientas/t3100_lamina.py <escenario> <etiqueta>`.

## Los poderes a su tamaño (11 dic 2026, rama `movimiento`)

Rick (iPhone, modo B): "el eléctrico de primer nivel (uno que lanza 3) usando arcanista se ve muy pequeño, ¿intencional o error?".
Era error de calibración: Chispas errantes (`chispa`) pega en 0,5 casilla más el radio del blanco (0,42), una elipse en el piso de
unos 42 x 21 puntos, y se dibujaba como un nudo de 5 puntos con un aura casi transparente (un tercio de la cabeza del héroe del B,
que mide unos 80). Solo dibujo: daño, radios, alcance y la partida no cambian. **`__tamanoViejo` vuelve a todo lo de antes**;
`__tamanoViejo_<clase>` solo a esa clase. Las escalas viven en `render/tamano_poder.ts` (`kCometa`, `kSprite`).

- **Medidas** (sin servidor de por medio, en el juego con el reloj controlado):
  - `t3200_tamanos.cjs <etiqueta> <clase> [ids] [nivelHab]` (`VISTA=movil`, `BANDERAS=__tamanoViejo`): lanza cada proyectil contra
    un zombi a 14 casillas y, a medio vuelo (4,2 casillas o más del héroe), saca el mismo cuadro con lo lanzado y sin él
    (`__proyOcultos` en `dibujarProyectil` de escena.ts y `__camaraLenta = 0`: la luz y el mundo quedan iguales). La diferencia es
    el dibujo del proyectil. `python3 t3200_tamanos.py <etiqueta> [vista] [clases]` da el núcleo (lo que cambia más de 90) y el
    total (más de 22), en puntos del mundo, contra la caja de golpe, y arma `lamina.png` con la caja de golpe encima (amarilla en
    el piso, cian a la altura del vuelo), el núcleo en rojo y el total en verde.
  - `t3201_areas.cjs` + `t3201_areas.py`: las áreas (nova, área, grito, maldición, bomba, trampa) sin nadie alrededor; cada toma
    contra el cuadro de antes de lanzar, el héroe tapado, el ancho de lo que cambió en la franja del piso desde el centro hacia cada
    lado (un hueco de más de 10 puntos corta), contra el radio. Lámina con el aro del radio encima.
  - `t3200_par.py <antes> <ahora> <vista> <clase> [areas]`: antes y ahora lado a lado en `/tmp/requiem-pruebas/tamanos/`.
  - Ojo: las corridas en la nube a veces se cuelgan o se caen al entrar (servidor cargado): volver a correr esa clase sola.
- Criterio: el núcleo de lo lanzado no menos de un tercio del ancho de su caja de golpe (unos 14 puntos, una cabeza del héroe) y con
  el brillo llegar a la caja; un área dibuja su borde donde pega (entre la mitad y el doble).
- **Lo que se cambió (entrega 1)**, puntos del mundo (escala 1; el teléfono va a ×1,6 con el héroe igual, así que la proporción es la
  misma), núcleo / total contra la caja de golpe de 41,6 de ancho, antes y ahora:
  - **Chispas errantes** (`arcanista.ts`, bloque `chispa` de `proyectilArcanista`): el nudo de rayo de unos 11 a 13 puntos con su
    canto oscuro, el alma celeste (nunca blanca), cuatro púas que cambian cada tic, cinco arcos que llegan al borde de la caja de
    golpe, la cola quebrada de 12 tramos y el aire azul hasta la caja. Medido (tres juntas): 11,2 / 22,4 a 26,7 / 54,4.
  - **Saeta ígnea** y **Brasas saltarinas** (el cometa de fuego de Doom, `cometa` en `fuego_especial.ts` con `kCometa`): núcleo,
    halo y ancho de la cola por 1,55 y 1,6 (el largo por la raíz). Saeta 9,5 / 21,8 a 16,9 / 32,2; brasas 3,0 / 25,1 a 11,6 / 35,5.
  - **Esquirla** (`kSprite`, la astilla que gira por 1,55, un aire frío y una estela de dos puntos): 8,4 / 10,8 a 14,4 / 25,9.
- **Lo que se midió y está bien** (intencional): las flechas, los virotes, las espadas votivas, la saeta de fe, la jabalina y la pica de
  hueso son cosas largas y finas (40 a 90 de largo, 9 a 16 de grueso), como en Diablo 2: se leen por el largo. Lanza de hueso 19 /
  28, Puño vendaval 20 / 24, Aliento del norte 34 / 64. Las áreas de nivel 1 dibujan su borde donde pegan: Latido galvánico 0,9 del
  radio, Rugido 1,08, Bramido 1,39 (los aros salen un poco más allá), Toque pútrido 1,0, Nube tóxica 1,1, Bomba ígnea 1,9 (el
  fuego que queda se corre), Marca de presa 1,0, Enredadera 0,78, Nova de escarcha 1,0. El cepo armado mide la mitad de su radio
  de mordida (es la trampa quieta; la mordida no se midió: nadie la pisó).
- **La chispa en pelea de verdad** (`t3202_chispa_contexto.cjs <etiqueta> [pc|movil] [zonas]` + `t3202_lamina.py <antes> <ahora>`:
  la arcanista contra cuatro zombis en el Páramo y la Cripta, 6 cuadros cada 90 ms desde que nacen, `chispa_contexto.png` y
  `chispa_contexto_cerca.png` en `/tmp/requiem-pruebas/tamanos`; deja los cuadros con su `_pos.json` para `t996_blanco.py`). La
  primera vuelta se leía como una mancha azul marino: el aura honda y el canto oscuro de las tres chispas se juntaban. Ahora el aire
  es un solo escalón celeste a 0,55, el canto del nudo a 0,45 y el centro claro (`#e4ecff`, nunca blanco). Blanco (peor cuadro,
  héroe / blanco) bajo 2 % antes y ahora en las cuatro tomas.
- **Lo que crece con el nivel**: los radios de las áreas no cambian con el nivel del poder (son fijos en `clases.ts`); lo que crece
  es la cantidad. Chispas y Brasas a nivel 10 del poder son 5 (t3200 `n10`), y se ven 5.
- **Proyectiles que la medida da chicos pero están bien**: zarzas, flecha ígnea, flecha racimo, dientes de tumba y mil palmas. Son
  objetos opacos y pardos sobre la arena (la diferencia fuerte no los cuenta entera): en la lámina miden 25 a 45 de largo, como una
  cabeza o más. Se dejaron.
- **Todas las áreas** (`t3201 todas`, nivel 1, una sola toma por poder): entre 0,8 y 1,6 del radio casi todas. Fuera: gran crisol
  2,6, bomba ígnea y racimo 1,85, corro de hongos 2,35 (el fuego y las esporas que quedan se corren más allá del golpe, a propósito);
  bomba de humo 0,56, cepo y mina de brasa 0,5 a 0,6 (la trampa armada quieta); lluvia de flechas 0,37 y lanzas de raíz 0,48 son de
  la medida (el aro de la lluvia, mirado en la foto, cae a su radio; las lanzas salieron con el fuego de antes encima); rugido
  primigenio 0,39 no pintó nada sin forma de oso. Las del nigromante que piden cadáveres o blancos (explosión, cosecha, festín,
  ofrenda, amplificar, debilidad, sifón, huesos de vidrio, decrepitud) dan 0: sin nadie no pintan nada en el piso y no se midieron.
- **Costo** (`BANDERA=__tamanoViejo t971_poderes_fps.cjs chispa,saeta_ignea,brasas_saltarinas,esquirla`, el poder cada 0,35 s contra
  doce zombis, nube): el tramo `otros` del mundo, antes y ahora, chispa 1,2 y 4,1 a 1,0 y 1,2 ms, saeta 3,5 y 2,3 a 4,8 y 3,0, brasas
  9,0 y 6,0 a 10,8 y 5,3, esquirla 1,1 y 1,0 a 1,0 y 1,1: dentro del ruido de la nube, nada que se mida.
- Pruebas: tsc, t223 de las 8 clases (0 malos), t440, t450, t500, t3100 arcanista y druida (`muro`, montadas 0 en lo que imprimió),
  t3200 antes y ahora (pc y teléfono), t3201, t3202 y t996_blanco.
- **Flojo**: los golpes y los conos (el tajo, la estocada, el puño) no se midieron contra su alcance: el tajo ya se arma a la medida
  del alcance (`TAJO` en tajos.ts) y no se tocó. El Martillo bendito no se midió (gira cerca del héroe y t3200 no lo agarra a medio
  vuelo). Las áreas que piden cadáveres o blancos y el Rugido primigenio quedaron sin medir. Mirado en Chromium en la vista del
  teléfono, no en un iPhone de verdad.
- **Ronda final (con blancos de verdad)**: `t3201_areas.cjs` acepta `BLANCOS=1` (cuatro zombis vivos y tres cadáveres alrededor del
  centro, puestos antes de la foto de antes de lanzar), `OSO=1` (en forma de oso), `LARGO=1` (tomas hasta 2,4 s, para lo que vuela
  antes de reventar) y con ids a mano mide también golpes (`tipo: 'golpe'`: el blanco a 1,5 casillas, el radio es el de su
  `explota` o 1,6). Resultado, todo entre 0,74 y 1,5 menos lo dicho: explosión de cadáver 2,4 en el cuadro del reventón (los
  pedazos vuelan; después 2,2), cosecha 1,5, festín 1,37, amplificar, debilidad, sifón, huesos de vidrio y decrepitud 0,85 a 1,2
  (el sello de la maldición, un pelo más ancho que el radio), Rugido primigenio en oso 0,91, Lanzas de raíz sola 0,86 (lo de antes
  era el fuego del poder anterior), Bomba de humo con tiempo para reventar 0,74 (la nube sube y se corre arriba; no es la mitad),
  Lluvia de flechas 0,25 a 0,37 es de la medida: las flechas caen sueltas por todo el aro (mirado en la lámina). Golpes: tajo
  salvaje y hachazo de barrido (la media luna es alta, se mira en la foto: calza con el blanco y su barrido), golpe sagrado 1,13,
  juicio 1,12, estocada 0,97, furia de la lanza 1,0, puño de rayo 1,22, puño del dios dormido 1,18, mordida 1,11 y zarpazo del oso
  0,93. No se cambió código: nada quedó fuera sin razón. La Ofrenda no se midió (pide esqueletos propios). Lámina con el radio
  encima: `/tmp/requiem-pruebas/tamanos/e3/lamina.png`. Pasaron tsc, t440 y t500.

## Poderes de otro nivel (13 dic 2026, rama `fase3b-poderes`)

Rick: "en los poderes pasivos o auras también debería ser mejor cómo se ven". Fase 3b del plan de pulido del 3D. Auditoría en el
juego con `?modo=b` (t760 con `NOCHE=1` y t975 con `SEGUIR` por omisión: la caja de captura sigue al héroe, porque la cámara sube
frente a los hitos), nota de 1 a 5 por poder y ranking por uso en `/tmp/requiem-pruebas/fase3b/ranking.md` (lo puse yo mirando las
láminas: no hubo revisor ciego). Todo en `render/poderes3b.ts`, de pixel a puntos enteros, en el orden del mundo, con topes por
tipo (la mitad en táctil) y sin lecturas del lienzo. Solo dibujo: nada del juego ni de la partida cambia. **`__poderes3bViejo`
vuelve a todo lo de antes** (y `__solNegroViejo` al fuego del Sol negro de 2,8 casillas).

- Ganchos: `seguir3b` en `seguirMateria` (poderes_vivos.ts, mira `golpesPoder` sin vaciarlo, antes de los módulos de cada clase),
  `items3b` en escena.ts, y tres condiciones `!poderes3b()` en las placas viejas de la armadura de hueso (presencias.ts) y las astillas
  de la armadura de escarcha (arcanista.ts).
- Los doce: **armadura de hueso** (costillas flotantes de 17 puntos con juntas, de atrás y de adelante a media fuerza, polvo de
  hueso y almas), **armadura de escarcha** (seis cristales con facetas a distintas alturas, aro de escarcha, copos),
  **flecha certera**, **virote perforante** y **virote de lastre** (fogonazo al soltar, estela con la materia de cada uno, estrella
  del impacto, lo clavado, la salida del perforante, onda y trozos del lastre), **estocada** (cuña de acero de punta encendida),
  **ráfaga de golpes** (puño con rayas y estrella), **patada voladora** (el arco de la pierna y el polvo del despegue), **dientes de
  la tumba** (corro de dientes que sube y se cierra), **espiral de huesos** (vértebra que gira con cola de alma), **Sol negro** (el
  fuego morado baja de 2,8 a 1,7 casillas y de 4 a 2,6 s: lavaba la pantalla) y **muro de fuego** (el efecto horneado baja a 0,62,
  `escena.ts`).
- Pruebas: `t975_poderes_lento.cjs` (con `BANDERAS=__poderes3bViejo` el antes, `NOCHE=1`, `CERCA=1`) + `t975_lamina.py`;
  `t996_blanco.py <etiqueta...>`; `t971_poderes_fps.cjs` con `BANDERA=__poderes3bViejo`; `t760_auditoria_poderes.cjs` con `NOCHE=1`.
  Para entrar con `?modo=b` en una prueba hay que servir `/mov/**` desde `juego/public_prueba/mov` (ver `b3d/juego_b.cjs`).
- Medidas (nube cargada, mucho ruido): el blanco del héroe y del blanco no sube (peor cuadro 0,0 a 1,1 %, media 0,0 a 0,2 %), salvo
  el muro de fuego de día, que pasó de 0,4 a 3,4 % en un cuadro (chispas; media 0,1 a 0,2 %). Costo de objetos+otros por cuadro con
  el poder lanzado sin parar: dentro de ±1 ms y casi siempre menos que antes; la armadura de hueso +0,4 ms.
- Flojo: la ráfaga de golpes y la patada se leen poco a 720 (mejoraron, no brillan); las auras del templario no se tocaron (3,8);
  `fisura`, `flecha_cometa` y `festín` quedaron como estaban; nadie las vio en un PC con tarjeta ni en el teléfono; sin imágenes de
  Higgsfield (la auditoría pesó más que el concepto y los 12 salieron de las láminas).
- **Segunda vuelta (13 dic, revisión a ciegas)**: el revisor dio MEJOR solo a dientes de la tumba y patada voladora; los otros diez
  volvieron. Rehechos y quedan: **armadura de hueso** (piezas de pixel con volumen y sombra de un punto: costilla, vértebra, cráneo
  chico y hueso largo, 7 en órbita con su sombra en el piso; sin el aro amarillo del piso de nigromante.ts ni el polvo en aro),
  **armadura de escarcha** (el que te pega y se congela queda con el hielo hasta la rodilla y un canto de cristales, `r` del sepulcro
  en arcanista.ts: el prisma entero era una vitrina delante del héroe), **estocada** (una línea recta con canto oscuro y el pico de luz,
  sale con el golpe pegue o falle; sin la media luna de tajos.ts, sin el aro, sin el fogonazo de energia.ts ni el rosado del crítico
  `fx_critico` en luces.ts y poderes_vivos.ts), **flecha certera** (sin el sol de rayos ni el aro de `pegaFlecha`, impacto puntual y
  chispas), **virote perforante** (sin las barras grises: un chorro de sangre a la salida de cada cuerpo que mancha el piso; sin el
  destello blanco del cuerpo, `secoT` en escena.ts), **Sol negro** (sin el charco de fuego de Doom morado ni el reventón: una corona
  de lenguas negras al grano del resto alrededor del cráter; ojo, el charco del fin del área se salta en fuego_especial.ts mirando
  `globalThis.__poderes3bOn`, porque importar poderes3b ahí cerraba un círculo con templario.ts y rompía la carga) y **muro de
  fuego** (sin el efecto horneado naranja: una franja de lenguas de alturas, anchos y cuatro formas distintas, `forma` en
  `lengua1`, con la base encendida). **Vuelven a lo de antes** (`APAGADOS` en poderes3b.ts, `__apagados3bNo` muestra lo de v2):
  ráfaga de golpes, virote de lastre y espiral de huesos (de cerca la hélice salía como una columna de esquirlas y no se leía; el
  choque del monje quedaba tapado por sus puños; el lastre sin el blanco quedó igual al antes). El glifo de la maldición sobre la
  cabeza (no es de estos poderes: lo echaban zombis de prueba) en el modo B va a 112 y no tapa la cara (reglas_mundo.ts).
  `poderes3b.ts` ya no crea su `Lote` al cargar (se crea al primer uso: lo importan módulos en círculo con templario.ts).
  Láminas en `/tmp/requiem-pruebas/fase3b/revision` (las de la primera vuelta en `revision.v1`). Blanco: el peor cuadro no sube
  salvo el muro de fuego de día en el blanco (0,0 a 0,8 %, chispas). Costo (t971): con mucho ruido en la nube (el mismo par da ±20 ms),
  sin una suba que se repita.
- **Tercera vuelta (13 dic)**: la revisión a ciegas no aprobó ninguno. Un intento por poder. Quedan: **Sol negro** (el disco sin la corona
  de lenguas, `coronaNegra(..., sinRayos)`; sin el doble aro de impactoAstro, sin el lavado rosa de su luz y sin las púas: un aro
  bajo de fuego de Doom negro alrededor del cráter, `anilloFuego` en fuego_especial.ts), **muro de fuego** (el cerco es fuego de
  Doom de verdad: dos grillas de celdas de 2, la mitad de atrás detrás de lo de adentro y la de adelante delante, bajo, con su alfa
  sin sumar, fuente rota a tramos), **armadura de hueso** (placas de hueso con volumen a la altura del pecho; sin el sello morado
  de presencias.ts), **armadura de escarcha** (sin la neblina de `hieloQueda` ni la nova al pedirla, y el que pega y se congela ya no
  lleva bloques), **estocada** (sin la neblina: su luz y su horneado fuera), **virote perforante** (sin la estrella ni los rayos de
  `clavar`, la sangre en gotas de pixel con cola y tonos oscuros) y **virote de lastre** (sin el peine de rayos de `clavar`).
  `fuera3b(hab)` en poderes3b.ts junta lo genérico que tapaba: el horneado (poderes_vivos.ts), el estallido y los aros de los pies de
  energia.ts y su luz (luces.ts, también la de las áreas). Lo que nace cuando un área cae sale sin `hab`: `etiquetar3b` se lo pone.
  **Vuelven a lo de antes** (`APAGADOS`): ráfaga de golpes, espiral de huesos y flecha certera (sus intentos de v3 no se leían
  mejor). Ojo: en energia.ts el berserker y la cazadora tocaban `anillos[anillos.length - 1]` dando por hecho que se había puesto
  uno; con el aro salteado se rompía (ya se mira). Flojo: el Sol negro conserva dos aros naranjas a los pies mientras cae (salen de
  energia.ts, con `__sinEnergia` se van, y no encontré cuál); las placas de hueso son chicas; el congelado del Manto se ve gris.
- **Revisión ciega de la tercera vuelta** (13 dic): pasaron la armadura de escarcha (4), la estocada (4) y el virote perforante (4).
  Mejoraron pero no llegaron a 4 y quedan apagados (`APAGADOS` en poderes3b.ts, `__apagados3bNo` los prende): el sol negro (disco
  negro que tapa y dos aros naranjas al caer que salen de energia.ts), el muro de fuego (se lee como anillo, no como muro), la
  armadura de hueso (placas chicas como pines) y el virote lastre (igual que antes). La ráfaga, la espiral y la flecha ya estaban apagadas.

## Los siete poderes viejos (18 dic 2026, rama `poderes-viejos`)

Los siete que la revisión ciega dejó apagados (`APAGADOS` en poderes3b.ts) seguían con el horneado de antes: Sol negro y Cerco de
llamas (arcanista), Coraza de costillas y Enjambre de vértebras (nigromante), Virote lastrado (alquimista), Ráfaga de golpes (monje)
y Flecha certera (cazadora). Rehechos desde cero en `render/poderes7.ts` (no se prendió lo de 3b). Solo dibujo: daño, tiempos,
alcances y la partida no cambian. **`__poderesViejos7` vuelve a todo lo de antes.**

- Ganchos: `seguir7` en `seguirMateria` (poderes_vivos.ts, después de `seguir3b`: se queda con los golpes de estos siete y marca sus
  efectos como vistos, así no pasan por la materia genérica ni por la de cada clase), `items7` en escena.ts (todo en el orden del
  mundo), `proyectil7` al principio de `dibujarProyectil`, `luces7` en luces.ts y `__tinte7` en peso_poder.ts (la carga en la mano
  de su color hondo: la vértebra y la coraza la dejaban blanca). `fuera3b` ahora también es verdad para estos siete (horneado,
  estallido de energia.ts y su luz fuera). Lo de cada clase que quedaba encima se salta con `__vivo7`: `impactoAstro` y el cerco de
  arcanista.ts, el charco de fuego de Doom de fuego_especial.ts, el sello y las placas viejas de presencias.ts, el tajo de la ráfaga
  en tajos.ts, las almas en vuelo y la luz de las vértebras de nigromante.ts, y en energia.ts los dos aros naranjas de la definitiva
  a los pies (eran el `estallar` del héroe al soltar) y el fogonazo blanco del pecho a un tercio.
- **Sol negro**: el sol muerto cae con su humo, la cara con manchas de ceniza y venas que laten, el filo de fuego de un lado (un
  eclipse) y la corona de lenguas; al llegar una ola de ceniza oscura corre por el piso con apenas un filo al rojo, salta roca, el
  cráter queda quemado a trama con grietas que se enfrían de violeta encendido a marca oscura, y lenguas de fuego negro (casi negras,
  el centro carmesí y la base naranja) que se parten arriba. Sin el manchón morado de 2,8 casillas.
- **Cerco de llamas**: una empalizada de lenguas de fuego que nacen de a una alrededor desde el lado del héroe, cada una con su
  profundidad (lo de adentro se ve entre las de adelante), filas que cambian de ancho a saltos y lenguas que se parten, una franja
  baja que las une, brasas, humo y la tierra quemada del borde. Sin el horneado naranja que tapaba todo.
- **Coraza de costillas**: ocho costillas (seis en táctil) que suben del piso, se abomban a la altura del pecho y se curvan hacia
  adentro arriba, y giran; las de atrás detrás del cuerpo. Cada costilla es un tramo del escudo: al gastarse se rompe en huesos que
  caen. Cada lanzada llena la jaula de nuevo.
- **Enjambre de vértebras**: cada una es una columna de cinco vértebras que serpentea por donde pasó, unida por el hilo de alma, con
  los ojos de alma en la de adelante; al pegar se desarma y los huesos quedan en el piso.
- **Virote lastrado**: el plomo con su aro de latón, el aire cortado a los lados y su sombra; al pegar la estrella oscura de tierra y
  plomo, el polvo que revienta hacia el empuje, piedras, los dos surcos y el virote clavado que sigue al blanco.
- **Ráfaga de golpes**: los golpes del mismo cuadro salen de a uno; cada puño (molde de pixel con la venda) llega de un lado con dos
  fantasmas, revienta el aire en un aro de canto y un abanico de rayas; desde el tercero, un aro de polvo en el piso.
- **Flecha certera**: la flecha de pixel con su hilo de oro recto; al pegar la mira de cuatro marcas se cierra sobre el blanco con
  su destello en cruz, la flecha queda clavada temblando, saltan astillas y sangre.
- Pruebas: `t975_poderes_lento.cjs` acepta `CAP_W` y `CAP_H` (una caja más grande para las áreas). Láminas (antes arriba, ahora
  abajo, de día y de noche) en `/tmp/requiem-pruebas/poderes7/laminas`, el blanco en `poderes7/blanco.txt`. Blanco (t996, peor
  cuadro del blanco, antes y ahora, día): coraza 1,4 a 0,6 %, vértebras 0,1 a 0,2, flecha 1,4 a 0,1, cerco 1,5 a 0,3, ráfaga 0,9 a
  0, sol 0,3 a 0,1, virote 0,1 a 0,1; el héroe en 0 salvo la coraza al lanzar (0,4). De noche todos en 0 a 0,2. Pasaron tsc, t223
  de arcanista, nigromante, alquimista, monje y cazadora (0 malos), t500 y t440 con `?modo=b`.
- Flojo: no hubo revisor ciego (las notas son mías mirando las láminas); no se midió el costo por cuadro (t971) ni se miró en el
  teléfono (en táctil va la mitad de piezas, sin probar); en `CERCA` el puño de la ráfaga queda medio tapado por el montón de
  zombis; los zombis que arden por el Sol negro llevan el fuego naranja de la quemadura de siempre (es del estado, no del poder).

## Los poderes que se ven crecer (23 dic 2026)

Rick: "haz todo". El dibujo de los poderes no sabía en qué nivel iban: a nivel 1 y a 20 se veían igual. Ahora cada poder tiene tres
escalones: lo de siempre, desde el nivel **5** y desde el **12** (contando el +a todas las habilidades). A Rick se le había dicho 1, 8 y 16, pero
el tope es 20 y un héroe de nivel 30 tiene pocos puntos por poder: con 8 y 16 casi nadie los vería. Solo dibujo: daño, radios, tiempos
y partida, iguales. **`__sinEscalones`** vuelve a lo de antes, `__escalonFijo` (0, 1 o 2) lo fuerza.

- **Dónde**: `render/escalones.ts` (`seguirEscalones` lo llama `seguirMateria`, `itemsEscalones` escena.ts, `lucesEscalones` luces.ts). Mira
  `golpesPoder`, áreas, efectos, proyectiles, mejoras, auras, invocados y torretas y suma la materia del poder (`matDe`: fuego, hielo, rayo,
  veneno, raíz, sombra, luz, sangre, piedra, hueso, acero, flechas; `PROPIA` para los que no van con la de su clase). Brota del piso alrededor
  del que recibe, le hace cerco al área, una hélice de motas a lo lanzado, corro y sello a la mejora (con esquirlas que giran mientras dura), el
  borde del aura, el corro del invocado y estacas a las trampas y la torreta. Lo de delante de los cuerpos va más bajo (`bajo`) y los que
  ya hacían brotar lo mismo llevan la mitad (`YA_BROTA`). Un poder nuevo no necesita nada: su materia sale de su elemento y su clase.
- **Costo**: lo que no se mueve solo se pinta una vez por forma (`molde`) y se copia. Topes en `tope()`, la mitad en táctil. Pocas formas a
  propósito: con más caras y altos el caché pasaba de 260 en 3 s y se rehacían en plena pelea (+3 ms por cuadro); ahora se queda en unas 96.
  Medido en la nube (la Nova de escarcha al último escalón cada 0,35 s contra doce, mediana de 5 tandas): `m.otros` 6,6 a 7,1 ms, la luz igual,
  el mundo 34,0 a 34,6. Con mucho ruido (de 3,5 a 7,8 en el mismo lado).
- **De paso**: los pedazos grandes del Codo de piedra son rocas (`__cascoteCuadrado` los cuadrados de antes) y los golpes de arco ancho que
  casi no giran ya no dejan una "hoja de árbol" amarilla o roja en el aire (`estocada` en tajos.ts, sobre todo en los críticos;
  `__estocadaAncha` lo de antes). La mancha verde plana junto al héroe es la mano del zombi que agarra (`familias_mundo.ts`), no un error.
- **Prueba**: `[T=0.3,0.5,0.8] [NOCHE=1] [VISTA=movil] node juego/herramientas/t4003_escalones.cjs <clase> <etiqueta> <ids>` (una fila por escalón,
  en `/tmp/requiem-pruebas/escalones/<etiqueta>`, un poder por corrida: con tres pasa de dos minutos). Costo:
  `CLASE=... ESCALON=2 BANDERA=__sinEscalones node juego/herramientas/t971_poderes_fps.cjs <id>`.
- Pasaron: tsc, t223 en las ocho clases, t440, t450, t500, t1001, t961 y t2100 movil. Láminas miradas: 28 poderes de las ocho clases, dos
  de ellos de noche y dos en el teléfono. `LAMINA_PODERES` se arma a mano con los recortes de t4003.
- Flojo: no se miraron los 240 poderes, solo esos. En los proyectiles finos (la Lanza de hueso) el salto entre escalones se nota menos que en las
  áreas, y en las definitivas que ya llenan la pantalla (la bomba ígnea, el coto de caza) lo tapa su propia explosión. El sonido no cambia
  con el escalón. Sin mirar ni medir en un iPhone de verdad.
