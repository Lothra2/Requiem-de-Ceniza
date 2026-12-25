# Los siete jefes con pelea propia y su presentación

## La presentación del jefe de acto (12 dic 2026, rama `movimiento`)

Pedido: que los siete jefes que cierran un acto se presenten como en Diablo o Souls antes de que baje el dintel.

- **Qué hace** (`ui/presenta_jefe.ts`, ganchos en `main.ts`): la primera vez por sesión que despierta un jefe de acto
  (`JEFE_CIERRA`: abadesa, rey_sin_sombra, madre_cienaga, rey_escarcha, senor_demonio, campana_ahoga, aun_saar), 2,6 s: la
  izquierda se hunde en negro, entra su retrato pintado con un barrido de tinta de canto mordido y filo de brasa, al llegar la
  tinta tiembla (por `acc.temblor`) y el retrato se enciende un instante (por `acc.destellos`), suben brasas, y a la derecha va
  «Acto N», el nombre en la letra gótica (`textoGotico`, se enciende y se apaga, con una pincelada de tinta debajo) y el epíteto
  en sangre, sobre una sombra ovalada. Suenan la campana honda (`campana`, tono 0,5) y el rugido del jefe. El mundo va casi
  quieto el primer cuarto de segundo y después lento, volviendo a su paso al final (`ritmoMundoActo`: la lógica nunca para más
  de 0,25 s). Un clic o una tecla la cortan (se los come, para que no caminen). El dintel espera (`dintelPausa` en
  `forja_jefe.ts`) y baja al terminar; tampoco sale la barra clásica ni la frase del jefe colgada de la barra mientras dura.
  Lo dibuja después del mundo y antes del HUD: botones, palanca y orbes quedan encima. En el táctil el retrato va más chico y
  más arriba. La vieja (`presentar` de `horror.ts`) sigue para los demás jefes. **`__presentacionVieja`** vuelve a lo de antes.
  Nada se guarda (el "una vez por sesión" vive en memoria). Ganchos: `__presentaActo`, `__presActoFijo` (fija el reloj).
- **Epítetos nuevos** (los que el nombre no trae: la Abadesa «Guardiana del Pozo de la Brasa», Madre Ciénaga «la que guarda el
  Vientre de Yhuantl», la Campana «la Abadesa de la Sal»): esperan que Rick los lea (`NOMBRE` en `presenta_jefe.ts`).
- **Retratos** (`juego/public/assets/portada/jefes/<id>.webp` y la copia de la prueba en `public_prueba/mov/extra/portada/jefes/`;
  `raizDe` de `portada.ts` ahora también manda `jefes/` a la prueba): óleo de Higgsfield (`juego/hornear/retratos_jefes_hf.py`,
  grok-imagine 2:3, cada jefe descrito desde su diseño del catálogo) pasado a pixel por `juego/hornear/retratos_jefes.py`:
  240 x 360, la derecha y el pie fundidos a negro, 40 colores por retrato con trama Bayer donde el tono cambia despacio, sin
  pérdida, unos 33 KB cada uno. Se pegan a puntos enteros del aparato (x2 a 720, x3 a 1080, x2 en un teléfono de 3 puntos por
  punto). 9 imágenes pedidas: una por jefe, una del Rey sin Sombra que se perdió por un 502 al preguntar el estado (ahora se
  reintenta) y otra de Madre Ciénaga (la primera no tenía la cara de vieja con boca de rana; la segunda sí, con pechos de vieja
  monstruosa al aire: mirarlo). Los originales quedan en `/tmp/requiem-pruebas/jefes_hf`.
- **Prueba**: `node juego/herramientas/t2300_presenta_jefe.cjs <etiqueta> [pc|pc1080|movil] [zonas]` (va a cada zona, despierta al
  jefe, captura cuadro a cuadro con el reloj fijo, corta con un clic y revisa que no salga dos veces) en
  `/tmp/requiem-pruebas/jefes_pres/<etiqueta>/<vista>`. Pasó en pc, pc1080 y movil (y movil con `DPR=3`), t450 y t500.
- **Flojo**: en el teléfono el retrato queda en parte bajo la misión y el registro de arriba a la izquierda (el HUD va encima a
  propósito). El sonido es el de siempre, nadie lo oyó con la presentación. No se miró en un aparato de verdad.

## Jefes con pelea propia: la Abadesa (13 dic 2026, rama `jefes-abadesa`)

La auditoría de dinámicas (`juego/herramientas/b3d/dinamicas/informe.md`) dijo que los siete jefes de acto eran el mismo jefe con otro
dibujo y que se les ganaba tomando pociones. Hechas las mejoras 1 (la Abadesa con kit propio y tres fases, y el molde para los otros
seis) y 3 (avisar duele, el golpe básico no). Nada se guarda en la partida.

- **Mejora 3, para todo jefe de acto** (`def.jefe`, en mundo.ts; `__avisoBlando` vuelve a lo de antes): el golpe básico pega 0,7 y sale
  cada 1,4 a 2 s (antes 0,5 a 1,1); las maniobras pegan pisotón 2,4, golpazo 2,2, salto 2,4 y embestida 2,8 veces el daño (antes 1,15 a
  1,35); los charcos pegan 0,45 por tick (0,3) en una mancha de 1,2 (1,5). Los jefes de zona no cambian.
- **El molde** (`juego/src/juego/jefes.ts`, como `familias.ts`: datos y motor). Un `KitJefe` es datos: `fases` (`FaseDef`: en qué vida
  entra, segundos de transición, banner, sonido, luz, `alEntrar`), `ataques` (`AtaqueDef`: fases en que sale, `cd`, `aviso`, `accion`,
  `recupera`, `vulnerable` y `vulK`, `rodillas`, `anim`, `sonidoAviso`, `prioridad`, `cuando`, `acerca`, `arma` que arma las `Marca`
  que dibuja el render, `avisa`, `corta`, `alEmpezar`, `enAccion`, `alTerminar`, `fuga` para el simulador), `vidaK`, `resFuego`, `tope`,
  `escolta`, `hueco`, `bandera`. El motor elige el ataque, lo avisa, lo resuelve, lo deja vulnerable y cambia de fase. **Otro jefe = una
  fila en `KITS`** con su `KitJefe` (y sus sonidos `jefe_*` y, si hace falta, un estilo de `Marca` en el render). Estado en `m.kit`.
  Ganchos de una línea en mundo.ts: `kitPaso` (antes de las maniobras: transición y ataque en curso), `kitDecide` (elige y si no pelea
  como siempre; el jefe con kit no usa maniobras, fases viejas, invocar ni escolta de siempre), `kitVidaK` en `crearMonstruo`,
  `kitVul` y `kitTope` en `danar`, `kitInterrumpe` (aturdir o congelar corta el canto), `depsJefes`. Más `kitLuz` (luces.ts),
  `kitCiego` (números del daño escondidos), `peligroKit` (el esquivador de t3500). `m.fase` se sincroniza (el filo de furia lo lee).
- **La Abadesa** (`KITS.abadesa`, `__abadesaVieja` la devuelve a las maniobras de siempre, `__jefesViejos` apaga todos los kits). Su
  vida sube x2,3 (`vidaK`), su resistencia al fuego baja de 60 a 30 (dejaba a la arcanista y al alquimista al doble de lentos), un
  **manto de brasa** (`kitTope`: si recibe más de 1,7 % de su vida en un segundo se envuelve en brasa 1,5 s, con llamas de pixel por el
  cuerpo, dos aros a los pies, luz, `jefe_manto` y el letrero «¡Manto de brasa!»; mientras dura, lo que pasa de ahí cuenta a la mitad, y
  no se echa otro hasta 1,5 s después: sin esto la clase más rápida la derretía y la razón entre clases no bajaba de 3) y no llega la
  escolta por oleadas: la reemplazan sus hermanas. Todos los avisos duran 0,95 s o más.
  - **Fase 1, «La misa»**: *Rosario de brasas* (cinco sellos en línea quebrada hacia el héroe que se encienden de a uno y caen cada
    0,12 s, aviso 1,0 s, 18 % cada cuenta), *Incensario* (si el héroe está cerca: sello de radio 2,6, 0,95 s, 32 %, deja humo 3 s que
    ciega y esconde los números, y queda 1,2 s vulnerable x1,5), *Llamada de las hermanas* (una monja hueca cada 12 s, nunca más de 2).
  - **Transición a 66 %** (2,2 s sin atacar): grita, tiembla, los braseros, antorchas, candelabros y faroles de la sala (a menos de 24 casillas del pozo, `kitApagado`) se apagan de verdad
    (se dibujan con su gemelo sin llama, sin luz y humean; `jefe_apaga`), la luz de lo demás baja (`kitLuz`) y se abre el pozo del medio (el de su origen: boca oscura con brasa y grietas, con su luz). Cartel «El pozo se abre».
  - **Fase 2, «El pozo se abre»**: *Brasas del techo* (cada 3 s, 3 a 4 sombras que crecen 1,15 s, una sobre el héroe, caen con 15 %) y
    el *Canto de la brasa* (cada 14 s: va al borde del pozo y canta 2,6 s con una barra sobre la cabeza y otra roja con lo que falta
    para cortarlo; si recibe el 3,2 % de su vida (el daño con el manto puesto no cuenta, la barra roja se pone gris) o la aturden cae de rodillas 2,5 s
    x1,5 con «¡Callada!»; si no, nova de todo el cuarto a 41 % salvo un sector de 60° marcado, que nunca cae donde está el héroe. La onda
    es materia de brasa (70 cuentas que corren y suben, un aro de pixel naranja y poca luz), no un fogonazo: blanco en la caja del héroe,
    peor cuadro, 10,8 a 0,0 % con `t3510_blanco.py`). Rosario e incensario siguen.
  - **Transición a 33 %**: saca la brasa del pozo; ya no invoca (brasa en las manos, paso x1,1) y su brasa vuelve a encender los braseros de la sala.
  - **Fase 3, «La brasa en las manos»**: *Barrido* (arco de 100° con cheurones, 1,1 s, el rayo pasa en 0,8 s, 41 %, después 2 s de
    rodillas x1,5), *Salto al rescoldo* (si el héroe está a más de 5 casillas: sombra 0,95 s, 33 %, charco 4 s) y las brasas cada 4 s.
- **El aviso del jefe** (`render/jefes_mundo.ts`, en el orden del mundo, `__avisosViejos` lo apaga): sello de aro doble con runas que
  giran, canto oscuro, relleno tramado y luz propia (si no, la sala oscura se lo comía); el que pega más de un cuarto de la vida termina
  en borde blanco que late. El común sigue con el disco rojo de siempre. Cartel de fase en la interfaz (`bannerJefe`).
- **Sonidos** (`audio/sonido.ts`, síntesis, nadie los oyó): `jefe_rosario_aviso`, `jefe_cuenta`, `jefe_incensario_aviso`, `jefe_incensario`,
  `jefe_brasas_aviso`, `jefe_brasa_cae`, `jefe_canto`, `jefe_canto_corta`, `jefe_nova`, `jefe_fase`, `jefe_barrido_aviso`, `jefe_barrido`,
  `jefe_quema`, `jefe_salto_aviso`, `jefe_salto`. La llamada usa `invocar`.
- **Pruebas**: `t3500_jefes_sim.mts` ahora acepta `BANDERAS=` y separa lo avisado por ataque (`kit <id>`); `JEFES=a1_pozo ESQUIVA=1 npx tsx
  juego/herramientas/t3500_jefes_sim.mts --semillas 2` (`__kdAbadesa` no existe: los números están en `KD`). `t3510_abadesa_fotos.cjs
  <etiqueta> [escenas]` (una escena por ataque, forzándolo, y una por fase, cuadro a cuadro) + `t3510_lamina.py` (láminas sin texto en
  `/tmp/requiem-pruebas/abadesa/revision`; escenas `manto` y `sala` para el manto y las dos transiciones junto a un brasero) y
  `t3510_blanco.py <etiqueta>` (puntos casi blancos de la nova). t450 ahora exige que la Abadesa llegue a la fase 1 y muera sin errores.
- **Medidas t3500** (8 clases x 2 semillas, jefe a su nivel; antes = código de antes, ahora = esto):
  - Abadesa (con el manto de brasa): mediana 49 a 83 s, razón entre clases 3,6 a 2,7, lo que avisa 16 a 75 % del daño, pociones sin
    esquivar 131 a 189 y esquivando 109 a 61 (un tercio), muertes 1 de 16 sin esquivar y 1 esquivando; las 32 ganan. Golpe medio de cada ataque: rosario 18 % (1,9 cuentas por uso, 34 %), incensario 32, canto 41, barrido 41, brasa 15, salto 33.
  - Los otros seis con la mejora 3 sola: medianas casi iguales (33 a 64 s; Ozmaren 42 a 80 s sin esquivar), lo que avisa sube de 14 a 21 %
    a 24 a 37 %, y esquivando las pociones bajan (Khamer-Ul 102 a 76, Madre Ciénaga 127 a 86, Hjaldur 289 a 123, Ozmaren 170 a 108, La
    Campana 101 a 55, Aun-Saar 61 a 52).
- **Flojo, dicho**:
  - De los otros seis, sin esquivar, 2 de 128 peleas no terminan en 600 s (la cazadora contra Ozmaren, la druida contra Hjaldur: la
    cola larga de las clases de poco daño del simulador, que ya existía: antes 409 y 436 s y una de 600 esquivando). Siguen triviales La
    Campana con la cazadora (12 s) y la Madre del Pozo: es la vida, no los avisos (mejora 2 y 4 del informe).
  - El manto de brasa comprime la razón entre clases (la clase rápida lo prende casi siempre): se ve y se entiende, pero sigue siendo
    un tope. Cambiar `tope` en `KITS.abadesa` lo mueve.
  - Con vida 2,3 veces mayor la pelea dura más pero el simulador toma poción instantánea: en el juego cura en 4 s.
  - Quien esquiva termina más lento que quien no (95 contra 83 s de mediana).
  - El salto casi no sale en el simulador (el jefe se pega al héroe y la condición es estar lejos); se vio forzado.
  - Los sectores a salvo del canto no usan columnas reales: la línea tapada suma al elegir, pero el sector es mágico y marcado.
  - El humo de los braseros apagados es tenue. Los números se probaron en el
    simulador y en el juego con capturas, nada se oyó ni se jugó con las manos. Los textos de los carteles esperan que Rick los lea.

## Jefes con pelea propia: Khamer-Ul (18 dic 2026, rama `b3d-jefe2`)

El segundo jefe de acto sobre el molde de la Abadesa: Khamer-Ul, el Rey sin Sombra (acto 2, `a2_tumbas2`, nivel 21). Canon de siempre:
vendió su sombra para dormir más hondo, la sombra se fue con la brasa y despertó a buscarla («Tu sombra servirá»). Su pelea es de luz y
sombra. Nada se guarda en la partida. **`__khamerViejo`** lo devuelve a las maniobras de siempre (y `__jefesViejos` apaga todos los kits).

- **Dónde**: `juego/src/juego/jefe_khamer.ts` (el kit, se registra en `KITS.rey_sin_sombra`; lo importa mundo.ts en una línea). En el
  molde (`jefes.ts`) solo se sumó lo que un segundo jefe necesita, sin cambiar a la Abadesa: la marca `linea` (`ang`, `w`), el hijo
  `acecho` (el que persigue, `vel`), `techo` y `pozo` en `KitJefe` (las brasas del techo y el pozo eran de la Abadesa para todo kit:
  ahora ella los pide con `techo: true, pozo: 'brasa'`), un gancho `paso` por cuadro y `e.d` para lo propio de cada kit. El dibujo en
  `render/jefes_mundo.ts` (`linea`, `ojoSol`, `acecho`, los estilos `cetro`, `robada`, `sol` y `refugio`, la barra de la hora y sus
  luces) y los sonidos en `audio/sonido.ts` (`jefe_cetro_aviso`, `jefe_cetro`, `jefe_sombra_aviso`, `jefe_sombra`, `jefe_hora`,
  `jefe_hora_cae`, `jefe_oro_quiebra`, `jefe_fase_rey`; síntesis, nadie los oyó). No toca `src/engine/gotico/`: `__PINTOR__` no cambia.
- **El kit** (los números en `KK`; vida x1,8, sin escolta por oleadas, sin tope de daño):
  - *Juicio del cetro* (las tres fases): una franja de sol de 10 casillas (o hasta el primer muro) y 1,5 de ancho que sale del cetro hacia
    el héroe; lo sigue 0,54 s y se clava 0,66 s, el rayo corre en 0,22 s, 19 % de la vida (borde blanco que late), y queda 0,7 s
    vulnerable x1,25. En la fase 3 son tres en abanico (±24°) y avisa 1,4 s.
  - *Tu sombra servirá* (las tres fases): la sombra del héroe se le despega de los pies (un sello violeta con dedos de sombra que se
    cierran), lo sigue 0,65 s y se queda 0,55 s, después revienta: 11 a 12 %. Pega menos que el cetro y avisa menos.
  - *Los que duermen* (fases 1 y 2): llama a una momia insomne con el daño a la mitad, nunca más de dos cerca.
  - *La hora sin sombra* (fases 2 y 3, cada 15 a 17 s): camina al ojo del sol del medio de la sala y llama al mediodía con una barra de
    oro sobre la cabeza (3 s, no se corta). Pega en toda la sala (radio 14) salvo en tres refugios: la sombra que echan las columnas, las
    estatuas y los sarcófagos del lado contrario al sol (`refugios`; sin columnas a mano, sombras sueltas), siempre uno a 2,4 a 6 casillas
    y nunca donde ya está el héroe. Azul hondo con un rombo que late encima: no se confunde con lo que pega. 35 % de la vida y deja al rey
    de rodillas 2,5 s x1,5 con «¡El oro se quiebra!». Es lo que más duele y lo que más avisa.
- **Fases**: 1, «El rey despierta». Transición a 66 % (2,2 s): «La hora sin sombra», la sala baja a 0,62 de luz y se abre el ojo del sol
  en el piso (un disco de oro con rayos donde la Abadesa tiene su pozo). Transición a 33 % (2,4 s): «Su sombra vuelve», la luz a 0,45, el
  ojo se apaga a brasa vieja, el rey va 1,12 veces más rápido, el cetro sale de a tres y **su sombra se suelta**: sale del piso a 6 o 7
  casillas del héroe, camina hacia él a 1,5 casillas por segundo (más lento que cualquier héroe) como una figura negra con corona y ojos
  de oro sobre un charco con canto violeta; si lo alcanza lo agarra una vez (10 %) y se hunde, y vuelve a salir a los 4 s.
- **Jerarquía de avisos** (lo que se esquiva después de que se clava): la hora 3 s con barra, sol y refugios (35 %), el cetro 0,66 s (0,77
  con tres) con borde blanco (19 %), la sombra 0,55 s sin borde blanco (11 %), la sombra suelta se ve venir unos 4 s (10 %).
- **Medidas t3500** (`JEFES=a2_tumbas2`, 8 clases x 2 semillas, el jefe a su nivel; antes = `__khamerViejo`):
  - Sin esquivar: mediana 60 a 81 s, razón entre clases 3,0 a 3,4, lo que avisa 34 a 82 % del daño, pociones 127 a 184, muertes 0 y 0,
    vida mínima 0,42 a 0,24. Esquivando: mediana 74 a 94 s, razón 3,9 a 3,2, pociones 68 a 48 (esquivar ahora sirve: antes casi daba
    igual), muertes 0. Las 64 peleas se ganan, las 64 pasan por las tres fases.
  - Golpe medio de cada ataque sin esquivar: cetro 19 % (máximo 35), sombra 11 % (23), hora 35 % (60), sombra suelta 10 % (16). El que
    esquiva no come la hora (43 de 43 veces a la sombra), casi nunca la sombra (1) y come un cetro de cada nueve.
  - Por clase sin esquivar: arcanista 54 s, druida 69, templario 70, berserker 88, nigromante 90, cazadora 114, alquimista 165, monje 186.
  - La Abadesa no cambió (a1_pozo, mismas 16 peleas contra `origin/movimiento`: mediana 83 y 83 s, razón 3,0 y 3,0, pociones 177 y 187,
    dentro del ruido: el simulador no da lo mismo dos veces).
- **Pruebas**: `t3520_khamer.cjs [pc|movil]` (en su sala, en tiempo real: cada ataque en su fase, las dos transiciones, la hora con el
  héroe a la sombra no pega y al sol sí, la sombra suelta y el cetro de tres en la fase 3, y que muera sin errores; `BANDERAS=__khamerViejo`
  el de antes: sin kit, pelea, cambia de fase a su modo y muere). `t3521_khamer_fotos.cjs <etiqueta> [escenas] [pc|movil]` (cuadro a
  cuadro, una escena por ataque y por fase: cetro, sombra, durmientes, hora, cetro3, acecho, fase2, fase3) y las láminas con
  `DIR=/tmp/requiem-pruebas/b3d/jefe2/frames ATAQUES=cetro,sombra,durmientes,hora,cetro3 FASES=fase2,fase3,acecho python3
  juego/herramientas/t3510_lamina.py <etiqueta> <salida>` (`t3510_lamina.py` ahora acepta `ATAQUES` y `FASES`). Láminas en
  `/tmp/requiem-pruebas/b3d/jefe2/laminas_pc` y `laminas_movil`.
- **Flojo, dicho**:
  - La cola larga del simulador sigue: el monje (186 s) y el alquimista (165 s) tardan tres veces lo de la arcanista. Antes ya era 3,0.
    No le puse tope como a la Abadesa: su manto es de fuego y de ella, y uno propio del rey sería otra pieza.
  - El simulador toma la poción al toque y huye en línea recta: la sombra suelta lo agarra igual (58 veces esquivando) porque vuelve
    al jefe a pegar. Un jugador de verdad la rodea.
  - Los refugios usan las piezas que bloquean y se llaman columna, pilar, estatua, sarcófago, obelisco o coloso: en algunas semillas
    caen dos o tres juntos a 4 casillas uno de otro. La sombra no sale de la luz de verdad del motor: es marcada.
  - La figura de la sombra suelta es pixel a mano (46 puntos de alto), no un cuerpo horneado: de cerca se lee como silueta.
  - Nada se oyó (los ocho sonidos nuevos son síntesis revisada solo en el código) ni se jugó con las manos: simulador y capturas.
  - Los textos nuevos esperan que Rick los lea: los nombres de los ataques, los carteles «El rey despierta», «La hora sin sombra»,
    «Su sombra vuelve» y los letreros «¡El oro se quiebra!» y «Su sombra se suelta».

## Jefes con pelea propia: la Madre Ciénaga (18 dic 2026, rama `b3d-jefe3`)

El tercer jefe de acto sobre el molde de la Abadesa: la Madre Ciénaga (acto 3, `a3_templo2`, el Vientre de Yhuantl, nivel 29). Canon de
siempre: vive bajo el templo, pare monstruos con el barro de la brasa y le cantaba en sueños a Vesperio («Otro hijo. Ven. Mamá tiene
hambre»). Su pelea es de ritmo y de tirón, no de esconderse (Khamer-Ul) ni de cortar un canto (la Abadesa): el tambor golpea el piso en
anillos que se turnan, los huevos se pisan, y la nana se gana caminando en contra. Nada se guarda en la partida. **`__madreVieja`** la
devuelve a las maniobras de siempre (y `__jefesViejos` apaga todos los kits).

- **Dónde**: `juego/src/juego/jefe_madre.ts` (el kit, `KITS.madre_cienaga`; lo importa mundo.ts en una línea) y
  `juego/src/render/jefe_madre_mundo.ts` (su dibujo y sus luces; `render/jefes_mundo.ts` lo llama en tres líneas y exporta `aro`,
  `rellena` y `pt`). En el molde (`jefes.ts`) solo campos opcionales que no cambian a los otros dos: `propio`, `r0`, `golpe`, `ox`, `oy`
  en `Marca` (lo dibuja el archivo del kit, no el sello de siempre), `est` en `Hijo` (el charco de barro), `pozo: 'tambor'` y `meta` en
  `KitJefe` (solo el simulador: a dónde va el que esquiva cuando no hay nada que esquivar; `peligroKit` la mira al final). Sonidos en
  `audio/sonido.ts`: `jefe_tambor_aviso`, `jefe_tambor`, `jefe_puesta`, `jefe_huevo_cae`, `jefe_huevo_rompe`, `jefe_huevo_nace`,
  `jefe_escupe`, `jefe_barro_cae`, `jefe_nana`, `jefe_mordida`, `jefe_atraganta`, `jefe_fase_madre` (síntesis, nadie los oyó). No toca
  `src/engine/gotico/`: `__PINTOR__` no cambia.
- **El kit** (los números en `KM`; vida x1,6, sin escolta por oleadas, sin tope de daño):
  - *El tambor del Vientre* (las tres fases): tres anillos de 2,4 casillas alrededor de ella. El golpe 1 pega en el de adentro y el de
    afuera, el 2 en el del medio y (desde la fase 2) el 3 otra vez adentro y afuera, cada 0,75 s, con 1,3 s de aviso antes del primero.
    Se esquiva cambiando de anillo con el golpe o saliendo de los tres (7,2). El anillo del golpe que viene va encendido en crema con su
    trama y sus rombos (uno, dos o tres) y los que siguen a trazos con su número. 13 % por golpe, 0,6 s vulnerable x1,25.
  - *La puesta* (fases 1 y 2): dos huevos de barro (tres en la fase 2) caen a 2,6 a 5,2 casillas del héroe con 1 s de aviso. Cada huevo
    late con un aro de su tiempo (verde, amarillo, rojo) y una flecha encima: el que lo pisa lo rompe (sin daño, «Huevo roto»), el que no
    se pisa revienta a los 6,5 s (5,5 en la fase 2) en un hombre ciénaga con el daño a la mitad. Nunca más de tres entre huevos e hijos.
  - *Barro de la brasa* (las tres fases): una masa que vuela de su boca y cae donde está el héroe (lo sigue 0,35 s), 0,95 s de aviso, 9 %, y
    deja un charco de barro 4 s que pega poco. En la fase 3 son dos, la segunda adonde va el héroe.
  - *La nana* (fases 2 y 3, cada 13 y 11 s): canta 3,2 s la canción de cuna y tira del héroe hacia su boca (1,85 casillas por segundo,
    2,2 en la fase 3, más fuerte al final: menos que el paso de cualquier héroe). Al final muerde todo lo que esté a 3 casillas: 37 %. Lo
    que más duele y lo que más avisa: el disco de la boca con 18 dientes que se cierran, su borde de adelante dibujado encima del cuerpo
    de ella (si no, su cuerpo lo tapaba), el borde blanco que late al final, los hilos de notas del héroe a la boca, tres flechas blancas
    a los pies que dicen por dónde salir y un velo verde y morado por los bordes de la pantalla. Si mordió al héroe «Se atraganta» (2,2 s
    de rodillas x1,5); si muerde el aire, «¡Muerde el aire!» y 3 s.
- **Fases**: 1, «Otro hijo». Transición a 66 % (2,2 s): «El tambor sube del barro», la sala a 0,7 de luz y el tambor de Yhuantl sale en
  el medio de la sala (el parche de cuero visto desde arriba, el aro con el cordaje en zigzag, las manos de sangre). Transición a 33 %
  (2,4 s): «Mamá tiene hambre», la luz a 0,5, va 1,12 veces más rápido, los huevos que quedaban revientan, ya no pone más y **el tambor
  de la sala toca solo**: un golpe cada 7 s en los anillos pares o impares (cuatro de 2,4) alrededor del medio, en salmón, con 1,6 s de
  aviso y 10 %; no mientras canta la nana.
- **Jerarquía de avisos**: la nana 3,2 s con dientes, borde blanco y tirón (37 %), el tambor 1,3 s con el anillo encendido (13 % por
  golpe), el tambor de la sala 1,6 s (10 %), el barro 0,95 s (9 %), el charco nada (1 a 2 % por toque).
- **Medidas t3500** (`JEFES=a3_templo2`, 8 clases x 2 semillas, el jefe a su nivel; antes = `__madreVieja`):
  - Sin esquivar: mediana 64 a 79 s, razón entre clases 5,2 a 3,4, lo que avisa 41 a 82 % del daño, pociones 135 a 159, muertes 0 y 1,
    vida mínima 0,25 a 0,15. Esquivando: mediana 72 a 85 s, razón 3,0 a 3,2, pociones 89 a 25, muertes 0 y 0, vida mínima 0,35 a 0,45.
    Las 64 peleas se ganan y pasan por las tres fases.
  - Golpe medio sin esquivar: tambor 13 % (máximo 23), barro 9 (17), tambor de la sala 10 (16), nana 37 (63), charco 1 (2). El que no
    esquiva come la nana 31 de 32 veces y deja nacer 69 hijos; el que esquiva no come ninguna nana (34 al aire), rompe 66 huevos y deja
    nacer 6, y come 2 golpes de tambor en 16 peleas.
  - Por clase sin esquivar: arcanista 56 s, druida 57, templario 63, nigromante 79, cazadora 87, berserker 100, monje 111, alquimista 189.
  - La Abadesa y Khamer-Ul no cambiaron (`a1_pozo` y `a2_tumbas2`, las mismas 32 peleas contra una copia de `origin/movimiento` con
    `RAIZ=`: Abadesa mediana 83 y 81 s, pociones 188 y 182; Khamer-Ul 81 y 77 s, 187 y 180; dos corridas de `origin/movimiento` sola
    dieron 0 y 5 muertes de la Abadesa: el simulador no repite). t450 (la Abadesa) y t3520 pc y movil pasan.
- **Pruebas**: `t3530_madre.cjs [pc|movil]` (en su sala, en tiempo real: cada ataque en su fase, las dos transiciones, un huevo pisado se
  rompe y el otro revienta en un hijo, el tambor con el héroe quieto en el anillo del medio pega 1 vez y adentro 2, la nana tira y muerde
  al que se queda y no al que camina en contra (con `caminarA` del juego) y la deja más vulnerable, el tambor de la sala toca solo y el
  barro sale de a dos en la fase 3, y que muera sin errores; `BANDERAS=__madreVieja` la de antes: sin kit, pelea, cambia de fase a su
  modo y muere). `t3531_madre_fotos.cjs <etiqueta> [escenas] [pc|movil]` (cuadro a cuadro: tambor, tambor3, puesta, huevos, escupe,
  escupe3, nana, solo, fase2, fase3) y las láminas con `DIR=/tmp/requiem-pruebas/b3d/jefe3/frames ATAQUES=puesta,escupe,escupe3,nana
  FASES=tambor,tambor3,huevos,solo,fase2,fase3 python3 juego/herramientas/t3510_lamina.py <etiqueta> <salida>`. Láminas en
  `/tmp/requiem-pruebas/b3d/jefe3/laminas_pc` y `laminas_movil`.
- **Flojo, dicho**:
  - En el modo B su cuerpo 3D es enorme y tapa el anillo de adentro del tambor y el tambor de la sala cuando ella está encima; la boca
    de la nana se arregló dibujando su borde de adelante encima del cuerpo, el tambor no. En el teléfono (390 de alto), con el héroe
    pegado a ella, la cámara del jefe no le alcanza y su cabeza queda bajo la barra de arriba (sus pies, los anillos, la boca y los
    huevos sí se ven): es la cámara de todos los jefes (`escena.ts`), no se tocó.
  - La cola larga del simulador sigue: el alquimista tarda 189 s (antes 137) y es 3,4 veces la arcanista. Sin tope, como Khamer-Ul.
  - El que esquiva en el simulador termina con 25 pociones contra 89 antes: esquivar rinde mucho, quizás de más (el simulador pisa
    huevos a la primera y sale de la nana en línea recta sin pegar).
  - El tirón de la nana mueve al héroe aunque esté usando un poder; no se probó con un teletransporte ni con el teléfono a mano.
  - Los huevos, la boca y el tambor son pixel a mano, no piezas horneadas. Nada se oyó (doce sonidos de síntesis) ni se jugó con las
    manos: simulador y capturas.
  - Los textos nuevos esperan que Rick los lea: los nombres de los ataques («El tambor del Vientre», «La puesta», «Barro de la brasa»,
    «La nana»), los carteles «Otro hijo», «El tambor sube del barro», «Mamá tiene hambre» y los letreros «Huevo roto», «Se atraganta» y
    «¡Muerde el aire!».

## Jefes con pelea propia: Hjaldur (18 dic 2026, rama `b3d-jefe4`)

El cuarto jefe de acto sobre el molde de la Abadesa: Hjaldur, el Rey de Escarcha (acto 4, `a4_hielo2`, el Trono de Hjaldur, nivel 35).
Canon de siempre: se sentó sobre el sello y juró no levantarse, su guardia juró quedarse de pie a su lado, Vesperio le cantó y se
levantó («Juré no levantarme. Mentí.»), y ya no tiene frío. Su pelea es de piso: el aliento congela el suelo, **el hielo resbala** y,
desde la fase 2, **el hielo se quiebra** con lo que tenga encima. No es esconderse (Khamer-Ul), cortar un canto (la Abadesa) ni caminar en
contra de un tirón (la Madre): es leer el piso y salir patinando a tiempo. Nada se guarda en la partida. **`__hjaldurViejo`** lo devuelve
a las maniobras de siempre (y `__jefesViejos` apaga todos los kits).

- **Dónde**: `juego/src/juego/jefe_hjaldur.ts` (el kit, `KITS.rey_escarcha`; lo importa mundo.ts en una línea) y
  `juego/src/render/jefe_hjaldur_mundo.ts` (su dibujo y sus luces; `render/jefes_mundo.ts` lo llama en dos líneas y suma el estilo
  `llamada_hielo`). El molde (`jefes.ts`) no se tocó. Sonidos en `audio/sonido.ts` (síntesis, nadie los oyó): `jefe_aliento_aviso`,
  `jefe_aliento`, `jefe_hachazo_aviso`, `jefe_hachazo`, `jefe_hielo_forma`, `jefe_quiebre_aviso`, `jefe_quiebre`, `jefe_arrodilla`,
  `jefe_fase_hjaldur`. No toca `src/engine/gotico/`: `__PINTOR__` no cambia.
- **El hielo** (`e.d.hielos`, placas redondas o conos, cuajan en 0,35 s): sobre el hielo el héroe lleva inercia (`resbalar`, en el
  `paso` del kit, después de que el héroe se movió en el cuadro): lo que pide (caminar, pararse, doblar) llega de a poco (`AGARRE` 2,4 por
  segundo, unos 0,4 s), y al pararse sigue de largo unas 1,4 casillas. Un salto, una carga o un teletransporte no resbalan. Levanta polvo
  de hielo al patinar y la primera vez dice «Resbala». Las placas se dibujan horneadas por forma y estado (`cuerpoPlaca`): pintarlas punto
  por punto costaba unos 30 ms con ocho placas y tres conos en la nube, horneadas 1,1 ms (con el horneado de la primera vez). Como mucho 12.
  `__resbalaViejo` apaga solo el resbalar, `__agarreHielo` cambia el agarre (pruebas).
- **El kit** (los números en `KH`; vida x2, sin escolta por oleadas, sin tope de daño):
  - *El aliento de la montaña* (las tres fases): un cono de 6,5 casillas y 63° hacia el héroe que lo sigue 0,4 s y se clava 0,55 s, 17 %
    de la vida, y deja el piso del cono congelado (se derrite a los 9 s en la fase 1, a los 16 en la 2 y en la 3 espera al quiebre).
  - *El hachazo del juramento* (las tres fases, si el héroe está cerca): el hacha cae 1,6 casillas delante de él en un disco de 2,3, no
    sigue (1,15 s de aviso), 27 % (borde blanco que late, la mitad de adelante del aro encima del cuerpo para que no lo tape) y queda 1,1 s
    vulnerable x1,4 con «¡El hacha se clava!».
  - *Los que juraron* (fases 1 y 2): llama a un escarchado de su guardia con el daño a la mitad, nunca más de dos cerca.
  - *El hielo se quiebra* (fases 2 y 3, cada 16 y 13 s): clava el hacha y la escarcha corre hasta los pies del héroe (si no está sobre
    hielo, se le forma una placa debajo); 3 s con una barra de hielo sobre la cabeza, grietas blancas que crecen en cada placa, el borde
    que late blanco al final y tres flechas blancas a los pies del héroe hacia el piso firme más cercano. Pega a todo lo que esté adentro de
    una placa (en el canto mismo se salta): 41 %. Todas las placas se parten y el piso queda limpio; él queda 2,5 s de rodillas x1,5 con
    «¡Se arrodilla!». Lo que más duele y lo que más avisa.
- **Fases**: 1, «El rey se levanta». Transición a 66 % (2,2 s): «El invierno entra al salón», la luz a 0,72, cuatro placas grandes en el
  salón (nunca debajo del héroe) y desde ahí la escarcha vuelve: una placa nueva cada 9 s a unas casillas del héroe. Transición a 33 %
  (2,4 s): «Ya no tiene frío», la luz a 0,55, va 1,12 veces más rápido, dos placas más, la escarcha cada 6 s y **el hielo crece solo**
  (0,12 casillas por segundo, hasta 3,8 las placas y 7,5 los conos): el salón se va quedando sin piso firme hasta el próximo quiebre.
- **Jerarquía de avisos**: el quiebre 3 s con barra, grietas, borde blanco y flechas (41 %), el hachazo 1,15 s clavado con borde blanco
  (27 %), el aliento 0,95 s (0,55 clavado) sin borde blanco (17 %).
- **La cámara del jefe en el teléfono** (`escena.ts`, para todos los jefes; `__camJefeVieja` lo de antes): solo en táctil, la barra del
  jefe se pasa de puntos de la interfaz al mundo (estaba sin dividir por `ZM`) y el héroe puede bajar hasta H − 112 en vez de H − 170
  (los pies quedan justo sobre el cinturón). Solo cambia algo cuando el jefe y el héroe no entran a la vez. Hjaldur en el B es enorme: se
  le ve el torso y la cabeza llega a la barra, pero no entra entero; la Madre Ciénaga ahora entra casi entera. t3520 y t3530 movil pasan.
- **Medidas t3500** (`JEFES=a4_hielo2`, 8 clases x 2 semillas, el jefe a su nivel; antes = `__hjaldurViejo`):
  - Sin esquivar: mediana 43 a 71 s, razón entre clases 10,9 a 4,2, lo que avisa 40 a 69 % del daño, pociones 251 a 115, muertes 1 y 1,
    vida mínima 0,11 a 0,32. Esquivando: mediana 57 a 76 s, razón 4,1 a 3,8, pociones 124 a 35, muertes 1 y 0, vida mínima 0,10 a 0,37.
    Las 64 peleas se ganan y pasan por las tres fases.
  - Golpe medio sin esquivar: aliento 17 % (máximo 29), hachazo 27 (45), quiebre 41 (64). El que no esquiva come el quiebre 25 de 27
    veces; el que esquiva sale patinando 31 de 32 y come 22 alientos y 10 hachazos en 16 peleas.
  - Por clase sin esquivar: templario 43 s, berserker 54, arcanista 60, monje 69, nigromante 74, druida 81, cazadora 169, alquimista 181.
- **Pruebas**: `t3540_hjaldur.cjs [pc|movil]` (en su sala, en tiempo real: cada ataque en su fase, el aliento deja hielo, sobre hielo
  resbala 1,4 casillas al pararse y en piso firme 0, las dos transiciones con las placas del salón, el quiebre le forma hielo debajo al
  que se queda y le pega, y al que sale caminando con `caminarA` del juego no, lo deja de rodillas, en la fase 3 el hielo crece y el
  quiebre sigue, y que muera sin errores; `BANDERAS=__hjaldurViejo` el de antes: sin kit, pelea, cambia de fase a su modo y muere).
  `t3541_hjaldur_fotos.cjs <etiqueta> [escenas] [pc|movil]` (cuadro a cuadro: aliento, aliento3, hachazo, juraron, quiebre, quiebre3,
  resbala, fase2, fase3) y las láminas con `DIR=/tmp/requiem-pruebas/b3d/jefe4/frames ATAQUES=aliento,hachazo,juraron,quiebre,quiebre3,aliento3
  FASES=resbala,fase2,fase3 python3 juego/herramientas/t3510_lamina.py <etiqueta> <salida>`. Láminas en
  `/tmp/requiem-pruebas/b3d/jefe4/laminas_pc` y `laminas_movil`.
- **Flojo, dicho**:
  - La cola larga del simulador sigue: la cazadora (169 s) y el alquimista (181 s) tardan cuatro veces lo del templario. Antes era 10,9
    (la druida tardaba 333 s). Sin tope, como Khamer-Ul y la Madre.
  - Sin esquivar se toman menos pociones que antes (251 a 115): las maniobras de siempre de Hjaldur pegaban sin aviso que sirviera; ahora
    casi todo se puede esquivar. Quien esquiva toma 35, quizás de más fácil (el simulador sale patinando en línea recta al piso firme).
  - En el teléfono su cabeza todavía llega a la barra de arriba con el héroe pegado (su cuerpo del B mide más que lo que entra).
  - El cono del aliento en su aviso se lee poco sobre el piso de baldosas de hielo azul de la sala (los bordes sí). Las placas sí se leen.
  - La transición de fase usa el grito y las brasas naranjas de siempre del molde (`empezarTransicion`, común a todos): sobre un rey de
    hielo se ven fuera de tono. No se tocó el molde para no cambiar a los otros tres.
  - El aliento enfría (el daño es de frío): sobre hielo y con frío el héroe sale más lento. Es a propósito, pero suma.
  - Las placas, el cono, el sello del hacha y la barra son pixel a mano, no piezas horneadas. Nada se oyó (nueve sonidos de síntesis) ni se
    jugó con las manos: simulador y capturas.
  - Los textos nuevos esperan que Rick los lea: los nombres de los ataques («El aliento de la montaña», «El hachazo del juramento», «Los
    que juraron», «El hielo se quiebra»), los carteles «El rey se levanta», «El invierno entra al salón», «Ya no tiene frío» y los
    letreros «Resbala», «¡El hacha se clava!» y «¡Se arrodilla!».

## Jefes con pelea propia: Ozmaren (18 dic 2026, rama `b3d-jefe5`)

El quinto jefe de acto sobre el molde de la Abadesa: Ozmaren, la Sed que Arde (acto 5, `a5_santuario2`, el Corazón de la Brasa, nivel 44;
el id es `senor_demonio`). Por canon Vesperio muere en la Fragua (`heraldo`, un encargo), pero el jefe que cierra el acto es Ozmaren: la
primera brasa, la sed del dios, que los hermanos partieron en cinco sellos y que ahora está entera otra vez («Llevas mi ceniza en la piel.
Ven, vuelve a mí»). Al morir sigue la revelación y la elección de siempre (`main.ts`, no se tocó). Su pelea es de **sed**: la tierra bebe al
que se queda quieto. No es esconderse (Khamer-Ul), cortar un canto (la Abadesa), caminar contra un tirón (la Madre) ni salir patinando del
hielo (Hjaldur): es no quedarse, y cada sitio donde uno se quedó queda marcado. Nada se guarda en la partida. **`__ozmarenViejo`** lo
devuelve a las maniobras de siempre (su aliento de 90°, el pecho abierto y los carceleros; `__jefesViejos` apaga todos los kits).

- **Dónde**: `juego/src/juego/jefe_ozmaren.ts` (el kit, `KITS.senor_demonio`; lo importa mundo.ts en una línea) y
  `juego/src/render/jefe_ozmaren_mundo.ts` (su dibujo y sus luces; `render/jefes_mundo.ts` lo llama en tres líneas, más la Herida como
  `pozo: 'herida'` y el color de su llamada). En mundo.ts el aliento viejo de Ozmaren no sale si tiene kit (`!kitDe(m)`). En el molde
  (`jefes.ts`) dos campos opcionales que no cambian a los otros cuatro: `pozo: 'herida'` y **`trans`** (`{ colores, tipo?, msg? }`: los
  colores propios de la transición de fase, las chispas del grito y el mensaje; sin el campo, las brasas naranjas de siempre). Ozmaren los
  usa en carmesí y brasa al blanco; Hjaldur podría usarlos y no se tocó. Sonidos en `audio/sonido.ts` (síntesis, nadie los oyó):
  `jefe_bebe`, `jefe_aliento_oz_aviso`, `jefe_aliento_oz`, `jefe_martillo_aviso`, `jefe_martillo`, `jefe_grieta`, `jefe_sed_aviso`,
  `jefe_sed`, `jefe_sed_quema`, `jefe_fase_ozmaren`. No toca `src/engine/gotico/`: `__PINTOR__` no cambia.
- **La tierra bebe** (la mecánica central, en el `paso` del kit; `__sedQuieta` la apaga para las pruebas): donde el héroe se queda, el
  piso se calienta (7 s en la fase 1, 5,5 en la 2 y 4,5 en la 3 hasta llenarse). Para que pare hay que irse 1,7 casillas o más (el calor
  se corre adonde está y baja mucho); bailar en el sitio no sirve. Se ve: tierra chamuscada bajo los pies, grietas que se encienden de rojo
  a blanco, el borde claro desde la mitad y blanco que late al final, brasas que suben, y la primera vez «La tierra bebe». Lleno, revienta
  en una columna de fuego de 1,5 casillas (13 %) y deja un **rescoldo** que quema poco al que lo pisa (1 % cada medio segundo) y se apaga a
  los 8 s (12 en la fase 2). No corre en las transiciones, mientras la Sed bebe ni con el héroe lejos. Lo quieto (el piso caliente, los
  rescoldos, la Herida, las venas y la boca de la Sed) va horneado por escalón y se pega.
- **El kit** (los números en `KO`; vida x1,9, resistencia al fuego 75 a 35, sin escolta por oleadas, sin tope de daño):
  - *El aliento de la Herida* (las tres fases): un cono de 6,4 casillas y 48° que sigue al héroe 0,5 s y se clava (1 s de aviso); después
    el chorro dura 1,3 s (1,6 en la fase 3) y **gira detrás del héroe** a 0,75 rad/s (1,2 en la fase 3), más lento que el que corre de
    costado. 4 % cada cuarto de segundo, unos 20 % si se lo come entero.
  - *El martillo de la fragua* (las tres fases, si el héroe está cerca): el puño cae 1,4 casillas delante de él en un disco de 2,3 sin
    seguir (1,15 s, borde blanco que late, la mitad de adelante del aro encima del cuerpo), 27 %, y medio segundo después corren tres
    grietas (cinco en la fase 3) del golpe hacia adelante y en abanico, 11 %. Se esquiva de costado (por detrás está él). Queda 1,2 s
    vulnerable x1,4 con «¡El puño queda en la roca!».
  - *Los carceleros* (fases 1 y 2): llama a un carcelero con el daño a la mitad, nunca más de dos cerca.
  - *La Sed* (fases 2 y 3, cada 15 y 12 s): bebe 3,2 s con una barra carmesí sobre la cabeza. Pega en la boca alrededor de él (3
    casillas), en **cada rescoldo** que quedó y en tres venas nuevas que se abren cerca del héroe (cuatro en la fase 3, nunca debajo de él:
    hay sitio entre ellas), con hilos de brasa que corren de cada una hacia él, el borde blanco que late y flechas blancas a los pies del
    héroe hacia el sitio a salvo más cercano. 38 %. Se bebe los rescoldos (el piso queda limpio) y lo deja 2,5 s de rodillas x1,5 con «¡La
    sed lo quema!». Lo que más duele y lo que más avisa.
- **Fases**: 1, «La Sed que Arde». Transición a 66 % (2,2 s): «La Herida se abre», la luz a 0,72 y se abre la Herida en el medio de la sala
  (una raja larga, carne y brasa carmesí, no un pozo redondo), sale la Sed y la tierra bebe más rápido. Transición a 33 % (2,4 s): «El
  corazón al blanco», la luz a 0,55, va 1,12 veces más rápido, la Herida pasa al blanco, el martillo saca cinco grietas, el aliento gira
  más rápido y **los rescoldos ya no se apagan**: la sala se llena de los sitios donde uno se quedó hasta que la Sed se los bebe. Las
  transiciones echan chispas carmesí y blancas (`trans` del kit), no las naranjas de siempre.
- **Jerarquía de avisos**: la Sed 3,2 s con barra, borde blanco, hilos y flechas (38 %), el martillo 1,15 s con borde blanco (27 %), el
  aliento 1 s sin borde blanco y un chorro del que uno sale (unos 20 % entero, 4 % por toque), la tierra que bebe 2 a 3 s con el borde
  claro y medio segundo blanco (13 %), las grietas medio segundo (11 %), el rescoldo nada (1 %).
- **Medidas t3500** (`JEFES=a5_santuario2`, 8 clases x 2 semillas, el jefe a su nivel; antes = `__ozmarenViejo`):
  - Sin esquivar: mediana 65 a 60 s, razón entre clases 8,6 a 4,1, lo que avisa 37 a 83 % del daño, pociones 244 a 192, muertes 2 y 2
    (una pelea cada una), vida mínima 0,19 a 0,29. Esquivando: mediana 84 a 62 s, razón 6,1 a 5,0, pociones 114 a 59, muertes 0 y 1 (el
    alquimista, semilla 2), vida mínima 0,37 a 0,45. Las 64 peleas se ganan; antes 2 de 16 no llegaban a la fase 3, ahora todas.
  - Golpe medio sin esquivar: la Sed 38 % (máximo 66), martillo 27 (44), grieta 11 (17), la tierra que bebe 13 (22), aliento 4 por toque
    (20 por uso), rescoldo 1 (2). El que no esquiva revienta el piso 10 veces por pelea; el que esquiva 2,6, sale de 21 de 29 Sedes y no
    come ningún martillo en 89.
  - Por clase sin esquivar: templario 47 s, berserker 49, monje 52, druida 56, arcanista 74, alquimista 150, nigromante 154, cazadora 191.
  - Los otros cuatro no cambiaron (las mismas 64 peleas contra una copia de `origin/movimiento` con `RAIZ=`; el simulador no repite):
    Abadesa 78 y 79 s, 182 y 178 pociones; Khamer-Ul 83 y 82 s, 180 y 177; la Madre 83 y 83 s, 159 y 158; Hjaldur 71 y 69 s, 116 y 120.
- **Pruebas**: `t3550_ozmaren.cjs [pc|movil]` (en su sala, en tiempo real: cada ataque en su fase, la tierra bebe al que se queda quieto 10 s
  y deja rescoldo y no al que camina, las dos transiciones, la Herida abierta, la Sed pega al que se queda en una vena y no al que sale
  caminando con `caminarA` del juego, lo deja de rodillas y se bebe los rescoldos, en la fase 3 el rescoldo no se apaga y el martillo trae
  cinco grietas, y que muera sin errores; `BANDERAS=__ozmarenViejo` el de antes: sin kit, pelea, cambia de fase a su modo y muere).
  `t3551_ozmaren_fotos.cjs <etiqueta> [escenas] [pc|movil]` (cuadro a cuadro: aliento, aliento3, martillo, martillo3, carceleros, sed,
  sed3, bebe, fase2, fase3) y las láminas con `DIR=/tmp/requiem-pruebas/b3d/jefe5/frames ATAQUES=aliento,aliento3,martillo,martillo3,carceleros,sed,sed3
  FASES=bebe,fase2,fase3 python3 juego/herramientas/t3510_lamina.py <etiqueta> <salida>`. Láminas en `/tmp/requiem-pruebas/b3d/jefe5/laminas_pc`
  y `laminas_movil`. `t3552_ozmaren_costo.cjs [pc|movil]`: lo que cuesta su dibujo por cuadro (ms de JS, mediana): la Sed con doce
  rescoldos 1,4 en pc y 0,8 en el teléfono (antes de hornear las venas y la boca, 7,9), el chorro 1,5 y 1,3, el martillo 0,7 y 0,6, quieto
  0,4 y 0,3.
- **Flojo, dicho**:
  - La cola larga del simulador sigue: la cazadora (191 s), el nigromante (154) y el alquimista (150) tardan tres a cuatro veces lo del
    templario. Antes era 8,6. Sin tope, como los otros tres.
  - Las de tiro esquivando tardan más que sin esquivar (la cazadora 209 contra 191): la tierra que bebe las hace moverse cada pocos
    segundos y el simulador deja de tirar mientras camina. A propósito (es la mecánica), pero pesa más en las de tiro que en las de cerca.
  - El piso de su sala es lava naranja con hexágonos: lo que avisa va en oscuro con bordes claros para leerse (el carmesí solo se perdía).
    El piso caliente queda medio tapado por el cuerpo del héroe: se lee el borde, no el centro.
  - La Herida, a la escala del juego, se lee como una raja larga y roja (de lejos puede parecer una lanza tirada en el piso).
  - Las grietas del martillo se ven medio segundo y las tapa el humo del golpe.
  - Lo que se pinta (el piso caliente, los rescoldos, la Herida, el cono, las venas, la boca, las grietas) es pixel a mano, no piezas
    horneadas del motor. Nada se oyó (diez sonidos de síntesis) ni se jugó con las manos: simulador y capturas.
  - Los textos nuevos esperan que Rick los lea: los nombres de los ataques («El aliento de la Herida», «El martillo de la fragua», «Los
    carceleros», «La Sed»), los carteles «La Sed que Arde», «La Herida se abre», «El corazón al blanco» y los letreros «La tierra bebe»,
    «¡El puño queda en la roca!» y «¡La sed lo quema!».

## Jefes con pelea propia: lo flojo cerrado (18 dic 2026, rama `b3d-jefes-flojo`)

Rick: "corrige lo flojo". Lo que dejaron flojo las cinco secciones de arriba (la Abadesa, Khamer-Ul, la Madre Ciénaga, Hjaldur y Ozmaren).
Cada cosa con su bandera y nada se guarda en la partida.

- **Por qué la cola larga entre clases** (t3500 con `DIAGJ=1`: de dónde sale el daño que recibe el jefe y en qué se le va el tiempo al
  héroe; `__danoDado` en `danar` es un gancho solo para eso). No era el tiempo: todas las clases pegan el 90 % de la pelea. Eran cuatro
  cosas:
  - **El simulador**: la cazadora de nivel 44 llevaba el arco corto único de nivel 1 (daño 12 a 37) y el monje de nivel 21 las garras de
    cuero (2 a 7). Ahora un único con la base 20 niveles por debajo no lo lleva nadie (`SIM_UNICO_VIEJO=1`) y el arma es la mejor de
    cuatro tiradas (`SIM_ARMA_VIEJA=1`). Con el código de antes y el simulador nuevo la razón sigue en 3,6 a 7 (`antesSimNuevo` abajo): el
    ruido del equipo no era todo.
  - **El berserker se los comía**: golpes de 1.500 a 3.000 y el golpe aplastante (5 % de la vida que le queda, sin tope). Los cuatro
    llevan ahora **el aguante** (como el manto de brasa de la Abadesa, `tope` y `manto` en `KitJefe`, `TOPE_JEFE` y `KTOPE` en `jefes.ts`):
    lo que recibe en un segundo por encima de 1,3 % de su vida (0,9 % Ozmaren) cuenta 0,3 (0,15 Ozmaren), sin pausa, y se ve: lenguas
    de su color por el cuerpo, dos aros y el letrero (como mucho cada 2,5 s): «¡Oro que no cede!», «¡La carne se cierra!», «¡Escarcha que
    cubre!», «¡La Sed lo cubre!». El golpe aplastante contra un jefe con kit también pasa por el aguante (también el de la Abadesa).
    `__topeJefesViejo` lo apaga.
  - **El alquimista contra todo**: sus bombas pegan poco a un solo cuerpo. Contra un élite o un jefe el racimo cae sobre el cuerpo y pega
    entero (no a la mitad), el frasco pega ×1,4 (`__racimoViejo`) y cada virote que le entra le adelanta 1,5 s al frasco que se rellena
    (`__frascosViejos`). Contra un grupo de comunes no cambia nada.
  - **El monje entre el 3 y el 24**: las garras saltan de 2 a 7 a 14 a 30. Ahora el puño del monje con garras pega como mínimo tres
    cuartos de la curva de las garras de su nivel (`pisoGarras` en `heroe.ts`, `__punosViejos`); con unas mejores no cambia.
  - Y **Ozmaren** resistía la sombra al 50 %: con el kit baja a 0 (`resTope` en `KitJefe`, `__resOzmarenVieja`), como el fuego de 75 a 35.
  - No se tocó a la arcanista.
- **Esquivar ya no regala**: el que esquiva en t3500 reacciona 0,3 s después de que aparece el aviso, como una persona (`REACCION=0` lo de
  antes: salía en el mismo cuadro y nada lo alcanzaba). Y en el juego, desde la fase 2 el golpe del medio del tambor de la Madre pega
  también en un cuarto anillo (de 7,2 a 9,6): salir corriendo de los tres ya no salva siempre (`__tamborCorto`).
- **Lo que tapa el cuerpo** (`avisosSobreCuerpo` en `render/jefes_mundo.ts`, `__avisosBajoCuerpo`): los avisos del piso del jefe se pintan
  otra vez en un lienzo del tamaño de su cuerpo, se recortan a la silueta del cuadro que se dibujó (`__dibCuerpo`, lo anota escena.ts) y se
  pegan encima a media luz. El pozo de la sala, el hielo quieto y los rescoldos no (solo en el quiebre y en la Sed, que son el aviso).
  Sobre el héroe, solo el piso que bebe de Ozmaren, a 0,4.
- **La cámara del jefe en el teléfono** (`vistaJefe` en `nucleo/lienzo.ts`, la llama main.ts; `__camJefeVieja`): con «Muy cerca» (×1,6)
  el jefe del B no entraba con el héroe por mucho: no es la cámara, es el alto. Mientras dura la pelea con el jefe la vista se abre un
  paso (×1,3, entero) y al terminar vuelve. Además la cámara toma el cuadro más alto que se le vio al jefe (la Madre quieta mide 139 y en
  la nana 216). Ahora entran la cara de Hjaldur, los cuernos de Ozmaren y el héroe arriba del cinturón.
- **Hjaldur**: el cono del aliento es una sombra honda con bandas de escarcha blanca que corren hacia afuera y bordes blancos con canto
  negro grueso (`conoAlientoLegible`, `__alientoPalido`), y su cambio de fase echa escarcha azul y blanca con el campo `trans` del molde
  (`__hjaldurTransVieja`).
- **Ozmaren**: las grietas del martillo se ven desde que el puño sube (la raja apagada), se encienden de la punta hacia afuera, el fuego
  queda 1 s y la raja negra humea medio segundo más; el golpe suelta menos polvo y una onda más chica (`grietaLegible`, `__grietasViejas`).
  La Herida es más corta y mucho más ancha, con los labios desgarrados, lajas de roca levantadas, un halo chamuscado y la carne que respira
  y late (`heridaCarne`, `__heridaVieja`).
- **Pruebas sin azar**: `__forzarAtaque = 'id'` hace salir ese ataque en cuanto el jefe puede, aunque su `cuando` no se cumpla (el barro de
  la Madre pide más de 2,2 casillas y ella se pegaba al héroe: por eso t3530 fallaba a veces). t3520, t3530, t3540 y t3550 lo usan para lo
  que fuerzan y, en la fase 1, dejan 20 s a que salga cada ataque solo y fuerzan el que falte.
- **Medidas t3500** (8 clases × 2 semillas, el jefe a su nivel; antes = código y simulador de antes, ahora = todo esto), sin esquivar y
  esquivando:
  - La Abadesa: mediana 82 a 76 s y 98 a 80, razón entre clases 2,9 a 1,7 y 2,3 a 1,8, pociones 177 a 133 y 65 a 57, muertes 2 a 0 y 3 a 1, vida mínima 0,04 a 0,16 y 0,40 a 0,18.
    Por clase sin esquivar, ahora: monje 48, berserker 57, templario 61, alquimista 67, druida 78, nigromante 81, cazadora 85, arcanista 85.
  - Khamer-Ul: mediana 81 a 90 s y 100 a 96, razón entre clases 3,1 a 2,1 y 3,3 a 2,0, pociones 180 a 156 y 48 a 43, muertes 0 a 0 y 0 a 0, vida mínima 0,22 a 0,21 y 0,45 a 0,45.
    Por clase sin esquivar, ahora: templario 58, berserker 70, arcanista 82, druida 86, nigromante 92, alquimista 94, cazadora 99, monje 126.
  - La Madre Ciénaga: mediana 81 a 83 s y 86 a 92, razón entre clases 3,2 a 1,9 y 3,1 a 1,7, pociones 146 a 111 y 19 a 24, muertes 1 a 0 y 0 a 0, vida mínima 0,16 a 0,20 y 0,45 a 0,45.
    Por clase sin esquivar, ahora: berserker 58, arcanista 78, templario 79, nigromante 79, druida 79, monje 88, cazadora 88, alquimista 111.
  - Hjaldur: mediana 70 a 81 s y 74 a 88, razón entre clases 4,0 a 1,8 y 3,8 a 1,7, pociones 119 a 65 y 34 a 41, muertes 0 a 2 y 0 a 0, vida mínima 0,45 a 0,45 y 0,39 a 0,45.
    Por clase sin esquivar, ahora: berserker 57, cazadora 57, alquimista 75, arcanista 78, monje 81, templario 82, nigromante 88, druida 103.
  - Ozmaren: mediana 62 a 118 s y 69 a 132, razón entre clases 4,3 a 2,1 y 5,2 a 2,2, pociones 219 a 197 y 55 a 81, muertes 0 a 0 y 0 a 0, vida mínima 0,25 a 0,24 y 0,45 a 0,45.
    Por clase sin esquivar, ahora: berserker 62, cazadora 82, arcanista 112, alquimista 113, monje 121, druida 122, templario 127, nigromante 134.
  - Con el código de antes y el simulador nuevo (`antesSimNuevo`): razón Abadesa 1,9 y 1,8, Khamer-Ul 5,0 y 3,6, Madre 4,8 y 4,1, Hjaldur
    5,0 y 4,2, Ozmaren 7,1 y 6,7.
  - Archivos en `/tmp/requiem-pruebas/b3d/jefes_flojo/sim` (`antes_*`, `antesSimNuevo_*`, `final_*`, `final2_*` para Ozmaren).
- **Láminas** (antes arriba, ahora abajo): `/tmp/requiem-pruebas/b3d/jefes_flojo/laminas` (`madre_tambor`, `ozmaren_martillo`,
  `ozmaren_fase2`, `ozmaren_bebe`, `hjaldur_aliento`, `hjaldur_fase2`, en `pc` y `movil`) y la cámara del teléfono en
  `/tmp/requiem-pruebas/b3d/jefes_flojo/cam/lam_cam_movil.png` y `lam_cam_hj_oz.png`. Los cuadros salen de t3531, t3541 y t3551 con
  `DIR=/tmp/requiem-pruebas/b3d/jefes_flojo/frames/<jefe>`.
- **Pruebas** (servidor propio en 5250, `?modo=b`): tsc; t3520, t3530, t3540 y t3550 en pc y en el teléfono, dos veces cada una, todas
  pasan (t3550 otra vez dos y dos después del último ajuste de Ozmaren); t440, t450 (`a1_pozo`) y t500.
- **Flojo, dicho**:
  - Ozmaren quedó largo: mediana de 62 a 118 s (la más larga de los cinco). Para que el berserker no tardara la mitad que la clase más
    lenta su aguante es el más duro (0,9 % y 0,15), y eso alarga a todos. La otra salida era subir a las lentas (el nigromante sigue
    siendo la más lenta contra él aun sin resistencia a la sombra) y no la encontré sin tocar la clase.
  - La razón es de 2 semillas por clase: con 3 semillas Ozmaren dio 1,9 y 2,4 con el aguante de antes del último ajuste. El simulador no
    repite y por clase hay mucho ruido de equipo.
  - El aguante es un tope: comprime a las rápidas en vez de subir a las lentas. Se ve y se dice (como el manto de la Abadesa), pero es un
    tope. El monje y el alquimista sí subieron por su clase (el piso de las garras, el racimo, el frasco y el virote).
  - El cambio del monje (el piso de los puños) y el del alquimista contra los fuertes cambian a esas clases en todo el juego contra
    élites y jefes, no solo en estos cinco. No se corrió t1010 ni t1300 con eso.
  - Esquivar sigue rindiendo mucho con la Madre (24 pociones esquivando contra 111 sin esquivar, antes 19 contra 146): ahora el que
    esquiva come barro y tambor (antes casi nada), pero la nana la sale siempre. En los otros cuatro esquivar deja un tercio o la mitad.
  - Los avisos sobre el cuerpo se pintan dos veces (una en el piso y otra recortada al cuerpo): con el cuerpo del B se lee el aviso, pero
    el cuerpo queda medio velado mientras dura. No se midió el costo por cuadro.
  - La vista que se abre en el teléfono es un salto (no una transición) al entrar y al salir de la pelea con el jefe. Con el banner de
    fase arriba, la cabeza de Hjaldur queda pegada al cartel.
  - Los letreros nuevos del aguante esperan que Rick los lea. Nada se oyó ni se jugó con las manos: simulador y capturas.

## Jefes con pelea propia: la Campana que Ahoga (18 dic 2026, rama `b3d-jefe67`)

El sexto jefe de acto sobre el molde de la Abadesa: la Campana que Ahoga, la Abadesa de la Sal (acto 6, `a6_catedral2`, el Campanario
Hundido, nivel 53; id `campana_ahoga`). Canon de siempre: la última sacerdotisa de Ysmeral se ató a la campana mayor para que la ciudad no
se hundiera, se hundió igual y ahora son una sola cosa; cada vez que toca, el mar se acerca un palmo («Toca conmigo. El mar escucha cuando
tocamos juntas»). El registro de la campanera lo dice: Ysmeral no tiene muralla, tiene campanas. Su pelea es de **aire**. No es esconderse
de un sol (Khamer-Ul): el refugio es lo que ella ataca. No es cortar un canto (la Abadesa), ni anillos ni tirón (la Madre), ni el piso que
resbala (Hjaldur), ni la tierra que bebe al que se queda (Ozmaren). Nada se guarda en la partida. **`__campanaVieja`** la devuelve a las
maniobras de siempre (`__jefesViejos` apaga todos los kits).

- **Dónde**: `juego/src/juego/jefe_campana.ts` (el kit, `KITS.campana_ahoga`; lo importa mundo.ts en una línea) y
  `juego/src/render/jefe_campana_mundo.ts` (su dibujo y sus luces; `render/jefes_mundo.ts` lo llama). Sonidos en `audio/sonido.ts`
  (síntesis, nadie los oyó): `jefe_ola_aviso`, `jefe_ola`, `jefe_ancla_aviso`, `jefe_ancla`, `jefe_cadena`, `jefe_ahogo`,
  `jefe_bolsa_vuelve`, `jefe_tanido_aviso`, `jefe_tanido`, `jefe_fase_campana`. No toca `src/engine/gotico/`: `__PINTOR__` no cambia.
- **Lo que se sumó al molde** (`jefes.ts`, campos opcionales que no cambian a los otros cinco): `pozo: 'marea' | 'gloria'`, `recibe` y
  `herido` (lo que el jefe recibe de verdad y lo que recibe el héroe: `kitHerido`, una línea en `danar`), y **`dotTope`**: el daño que
  corre solo (veneno, sangrado, quemadura, `kitDot`, tres líneas en mundo.ts) pasa por el aguante solo en los kits que lo piden (estos dos):
  el fuego del racimo del alquimista le quitaba a Aun-Saar dos tercios de la vida sin pasar por el tope. `__dotLibre` lo apaga.
- **El aire** (la mecánica central, en el `paso` del kit; `__aireQuieto` la apaga para las pruebas): desde la fase 2 el mar entra a la sala
  (13 casillas alrededor del medio, el agua horneada una vez por sala) y solo queda aire bajo **tres campanas hundidas** repartidas a 4,5 a
  7,5 casillas del medio (bolsas de radio 1,9; 1,55 en la fase 3). El héroe tiene un aliento (ocho burbujas sobre la cabeza): en el agua se
  gasta en 10 s (7,5 en la fase 3) y bajo una campana se llena en 1,6 s. Sin aire se ahoga: 1 % de la vida cada medio segundo, «¡Te
  ahogas!» y la fila de burbujas late en rojo. La primera vez «Te falta el aire».
- **El kit** (los números en `KC`; vida x1,25, resistencia al frío 70 a 35, sin escolta por oleadas, aguante 0,85 % por segundo y lo que pasa
  vale 0,06: «¡La sal la cubre!»):
  - *La ola de la campana* (las tres fases): un frente de agua de 16 casillas de ancho que sale de ella hacia el héroe y cruza la sala a 7
    casillas por segundo, con **un solo hueco** de 2,5 casillas (2,1 en la fase 3) a un costado del héroe, nunca sobre él. El aviso (1,1 s)
    marca el camino tramado, el carril del hueco con sus dos cantos blancos y cheurones que corren, y el frente que se levanta junto a ella.
    14 % y arrastra un paso. En la fase 3 vienen dos olas seguidas con el hueco del otro lado.
  - *El ancla* (las tres fases, de 2,2 a 9,5 casillas): cae donde está el héroe (radio 1,85, aviso 1,15 s con la sombra que crece y el ancla
    que baja, borde blanco), 23 %, y **vuelve arrastrando la cadena** hacia ella en 1 s: lo que esté en el camino entre el ancla y ella come
    9 %. Queda 1,3 s vulnerable x1,4 con «¡La cadena le pesa!». En la fase 3 caen dos, la otra a 2,7 casillas de costado.
  - *Los campaneros ahogados* (fases 1 y 2): llama a un `ahogado_campanero` con el daño a la mitad, nunca más de dos cerca.
  - *El tañido* (fases 2 y 3, cada 14 y 11 s): 2,6 s (2,3 en la fase 3) con la barra y la campana que se mece sobre su cabeza. **Marca la
    campana donde respira el héroe** (o la más cercana): tiembla, las ondas se cierran sobre ella, borde blanco, y flechas a otra campana.
    Al tocar, al que sigue bajo esa campana 20 a 43 %, al que está en el agua el golpe del mar (18 %) y le saca un tercio del aire, al que
    está bajo otra campana nada. La campana marcada se hunde 9 s (10 en la fase 3; un arco cuenta lo que le falta) y ella queda 2,2 s de
    rodillas x1,5 con «¡El tañido la dobla!». Nunca toca con menos de dos campanas abiertas.
- **Fases**: 1, «La campana mayor» (la sala seca). Transición a 66 % (2,4 s): «El mar entra», la luz a 0,78, el agua sube y aparecen las tres
  campanas con «Respira bajo las campanas». Transición a 33 % (2,4 s): «La campana se raja», la luz a 0,62, va 1,1 veces más rápido, las
  campanas se achican, el aire dura menos, la ola viene doble y el ancla de a dos. Las transiciones echan chispas de sal y mar (`trans`).
- **Jerarquía de avisos**: el tañido 2,3 a 2,6 s con barra, borde blanco, ondas y flechas (20 a 43 % bajo la campana, 18 % en el agua), el
  ancla 1,15 s con borde blanco (23 % más 9 % la cadena), la ola 1,1 s y se la ve venir cruzando la sala (14 %), el aire 7,5 a 10 s con la
  fila de burbujas (1 % por medio segundo).
- **Medidas t3500** (`JEFES=a6_catedral2`, 8 clases x 2 semillas, el jefe a su nivel; antes = `__campanaVieja`, con el mismo simulador):
  - Sin esquivar: mediana 36 a 136 s, razón entre clases 15,6 a 1,6, lo que avisa 38 a 82 % del daño, pociones 71 a 138, muertes 2 a 0,
    vida mínima 0,09 a 0,38. Esquivando: mediana 39 a 135 s, razón 7,1 a 1,7, avisa 33 a 47 %, pociones 51 a 32 (esquivar ahora deja un
    cuarto de las pociones: antes casi daba igual), muertes 0 y 0, vida mínima 0,06 a 0,45. Las 64 peleas se ganan y pasan por las tres fases.
  - Antes la cazadora la mataba en 14 s y la druida en 213: era un saco de vida para unas clases y una pared para otras.
  - Golpe medio sin esquivar: ancla 23 % (máximo 45), cadena 9 (17), ola 14 (29), el mar del tañido 20 (36), el tañido bajo la campana 20
    (31), ahogo 1 % por medio segundo (el que no esquiva se ahoga 86 veces por pelea; el que esquiva 2). El tañido bajo la campana casi
    no pega: el que no esquiva nunca va a respirar (se ahoga) y el que esquiva cambia de campana.
  - Por clase sin esquivar: cazadora 96 s, alquimista 101, arcanista 111, nigromante 135, berserker 137, druida 142, templario 147, monje 151.
  - Para llegar ahí: el golpe crudo de la cazadora y del alquimista es siete veces el del monje (`DIAGJ=1`), así que el aguante va bajo
    (0,85 % por segundo y 0,06 de lo que pasa) y la vida sube poco (x1,25). Casi todas las clases pegan contra el aguante.
  - Archivos en `/tmp/requiem-pruebas/b3d/jefe67/sim` (`camp_antes*`, `camp_v7*`). Resumen: `python3 juego/herramientas/t3562_sim_resumen.py
    <json...>` (mediana, razón, avisa, pociones, muertes, vida mínima y golpe medio de cada ataque).
- **Pruebas**: `t3560_campana.cjs [pc|movil]` (en su sala, en tiempo real: cada ataque en su fase sin azar (`__forzarAtaque` para el que no
  sale solo en 20 s), la ola pega al que se queda y no al que va al hueco con `caminarA`, el ancla pega donde cae, la transición con el mar y
  las tres campanas, el aire se gasta en el agua y el que se queda sin aire se ahoga, bajo la campana se llena, el tañido pega al que se
  queda bajo la campana marcada y no al que nada a otra, la deja de rodillas y hunde la campana, en la fase 3 las campanas se achican, la
  ola viene doble y el ancla de a dos, y que muera sin errores; `BANDERAS=__campanaVieja` la de antes). `t3561_jefe67_fotos.cjs campana
  <etiqueta> [escenas] [pc|movil]` (cuadro a cuadro: costo, fase2, ola, ola3, ancla, ancla3, ahogados, tanido, tanido3, aire, fase3) y
  las láminas con `DIR=/tmp/requiem-pruebas/b3d/jefe67/frames/campana ATAQUES=ola,ola3,ancla,ancla3,ahogados,tanido,tanido3
  FASES=aire,fase2,fase3 python3 juego/herramientas/t3510_lamina.py <etiqueta> <salida>`. Láminas en
  `/tmp/requiem-pruebas/b3d/jefe67/campana/laminas_pc` y `laminas_movil`. Costo de su dibujo por cuadro (ms de JS, mediana): la ola 0,4, el
  ancla 0,2, el tañido 0,6 y quieta con el mar 0,1, igual en pc y en el teléfono (el agua se hornea una vez por sala).
- **Flojo, dicho**:
  - La pelea quedó larga (mediana 136 s, como Ozmaren): para que la razón entre clases bajara de 15,6 el aguante es bajo y casi todas las
    clases pegan contra él. Es un tope: comprime a las rápidas en vez de subir a las lentas.
  - El cuerpo de la Campana (horneado, no se tocó) echa sus propias ondas de mar al lanzar y al tocar: se ven como aros grandes alrededor de
    ella y compiten un poco con los avisos.
  - El simulador que no esquiva nunca va a respirar: se ahoga casi toda la fase 2 y 3 (86 veces por pelea) y por eso el tañido bajo la
    campana casi no pega en las medidas. Un jugador de verdad va a la campana.
  - Esquivar rinde mucho (32 pociones contra 138): el simulador sale de la ola por el hueco casi siempre. Como la Madre.
  - El agua es una capa horneada sobre las baldosas (rombos tramados con su brillo), no agua del motor. La campana hundida y el ancla son
    pixel a mano. Nada se oyó (diez sonidos de síntesis) ni se jugó con las manos: simulador y capturas.
  - Los textos nuevos esperan que Rick los lea: los nombres de los ataques («La ola de la campana», «El ancla», «Los campaneros ahogados»,
    «El tañido»), los carteles «La campana mayor», «El mar entra», «La campana se raja» y los letreros «Te falta el aire», «¡Te ahogas!»,
    «Respira bajo las campanas», «¡La cadena le pesa!», «¡El tañido la dobla!» y «¡La sal la cubre!».

## Jefes con pelea propia: Aun-Saar (18 dic 2026, rama `b3d-jefe67`)

El séptimo jefe de acto y el final, sobre el molde de la Abadesa: Aun-Saar, el Dios Sediento (acto 7, `a7_trono`, el Trono Sediento, nivel
62; id `aun_saar`). Canon: sed, nunca hambre; sediento desde antes del agua, en su trono de oro; su sed cae como brasas y el héroe lleva una
astilla suya en la Marca («Tengo sed desde antes de que existiera el agua. Ven. Tú eres lo que me falta»); por primera vez en mil inviernos
dijo una palabra, y era tu nombre. Su pelea es de **sed**: lo que te sangra lo junta en su copa. No es esconderse (Khamer-Ul), cortar un
canto (la Abadesa), anillos ni tirón (la Madre), el piso que resbala (Hjaldur), la tierra que bebe al que se queda (Ozmaren) ni el aire bajo
las campanas (la Campana). Al morir siguen «La Corona tibia» (la película del acto 7, main.ts, no se tocó) y la Corona a los pies del héroe.
Nada se guarda en la partida. **`__aunSaarViejo`** lo devuelve a las maniobras de siempre (`__jefesViejos` apaga todos los kits).

- **Dónde**: `juego/src/juego/jefe_aunsaar.ts` (el kit, `KITS.aun_saar`; lo importa mundo.ts en una línea) y
  `juego/src/render/jefe_aunsaar_mundo.ts` (su dibujo, sus luces y la copa junto a su barra: `copaAunUI`, una línea en `ui/juego_ui.ts`).
  Usa `herido`, `recibe` y `dotTope` del molde (ver la Campana). Sonidos en `audio/sonido.ts` (síntesis, nadie los oyó):
  `jefe_halos_aviso`, `jefe_halos`, `jefe_dedo_aviso`, `jefe_dedo`, `jefe_escalera_aviso`, `jefe_losa`, `jefe_trago_aviso`, `jefe_trago`,
  `jefe_copa_vuelca`, `jefe_fase_aun`. No toca `src/engine/gotico/`: `__PINTOR__` no cambia.
- **La copa** (la mecánica central; `__copaQuieta` la apaga para las pruebas): cada golpe que recibe el héroe sube a la copa de oro que el
  dios lleva sobre la cabeza (la sangre vuela de él a la copa). Rebosa con el 110 % de la vida del héroe en la fase 1, el 95 % en la 2 y el
  80 % en la 3. Al rebosar, **el trago**: la alza 2 s (la barra de oro sobre la cabeza, «La copa rebosa»), se cura el 3, 3,5 o 4 % de su
  vida y queda **saciado** 9 s (va 1,2 veces más rápido, sus ataques vuelven antes, cinco halos en vez de tres, lenguas de oro y un aro a
  los pies). El trago no pega: es lo que pasa por dejarse pegar. Las pociones no sirven contra eso (la copa se llena igual): se le niega
  esquivando, y **lo que le pegas de rodillas le derrama la copa** (cada punto de su vida que le quitas abierto vale 20 en la copa: una caída de rodillas bien aprovechada vacía casi media copa, «¡Se le
  derrama la copa!»). En la fase 3 te llama por tu nombre y la Marca sangra sola hacia la copa (1,2 % por segundo). Como su cabeza suele
  quedar fuera de la pantalla, la copa también se ve junto a su barra (la de la interfaz), y la de la cabeza baja hasta el borde.
- **El kit** (los números en `KA`; vida x1,8, sin escolta por oleadas, aguante 0,85 % por segundo y lo que pasa vale 0,06: «¡La gloria lo
  cubre!»):
  - *Los halos* (las tres fases): sus halos salen rodando en abanico (tres, separados 0,7 rad; cinco a 0,5 en la fase 3 o saciado) hasta 8,5
    casillas o el primer muro, esperan un cuarto de segundo en la punta y **vuelven a él**. El aviso (1 s) marca cada franja con sus
    cantos y un tope. 11 % a la ida y otro a la vuelta. Se sale por fuera del abanico (entre dos halos solo hay sitio lejos de él).
  - *El dedo de oro* (las tres fases): un sello de oro donde está el héroe (radio 1,9, 1,2 s, borde blanco y la columna de luz que baja),
    25 %; en la fase 3 son tres seguidos (a los costados), con 1,05 s. Queda 1,1 s abierto x1,35 con «¡El oro se le enfría!».
  - *Las manos doradas* (fases 1 y 2): llama a una mano dorada con el daño a la mitad, nunca más de dos cerca.
  - *La Escalera cae* (fases 2 y 3, cada 15 y 12 s): doce losas de oro (catorce en la fase 3) en caracol alrededor del héroe, de 4,6
    casillas hacia él, que caen de afuera hacia adentro en 1,1 s después de 2,6 s de aviso (la que cae ya, con el canto blanco; la losa
    baja del cielo en su último tramo). 29 % cada una. Se sale del caracol. Lo deja 2,3 s de rodillas x1,5 con «¡El oro lo pesa!».
  - *El trago* (cuando la copa rebosa, en cualquier fase): ver arriba.
- **Fases**: 1, «El Dios Sediento». Transición a 66 % (2,4 s): «La copa rebosa», la luz a 0,74 y la gloria del piso (oro reseco con sus grietas
  rectas, las mismas que se apagan cuando cae en la película); la copa se llena más rápido y sale la Escalera. Transición a 33 % (2,8 s):
  «Tu nombre», la luz a 0,56, va 1,12 veces más rápido, el nombre del héroe sale en oro sobre su cabeza («Dice tu nombre. La Marca sangra
  hacia su copa.»), la Marca sangra sola hacia la copa, cinco halos y tres dedos. Las transiciones echan oro y blanco (`trans`).
- **Jerarquía de avisos**: la Escalera 2,6 s con caracol, canto blanco y las losas que bajan (29 % cada una), el dedo 1,05 a 1,2 s con borde
  blanco y la columna (25 %), los halos 1 s con sus franjas (11 % por pasada), la copa se ve llenarse todo el tiempo.
- **Medidas t3500** (`JEFES=a7_trono`, 8 clases x 2 semillas, el jefe a su nivel; antes = `__aunSaarViejo`, con el mismo simulador):
  - Sin esquivar: mediana 45 a 137 s, razón entre clases 6,5 a 1,9, lo que avisa 41 a 79 % del daño, pociones 65 a 166, muertes 0 a 11,
    vida mínima 0,08 a 0,02. Esquivando: mediana 46 a 149 s, razón 4,9 a 2,0, avisa 35 a 30 %, pociones 54 a 59 (en una pelea tres veces
    más larga; contra las 166 del que no esquiva), muertes 2 a 0, vida mínima 0,12 a 0,33. Las 64 peleas se ganan y pasan por las tres fases.
  - La copa: el que no esquiva le da de beber 38 veces en 16 peleas (2,4 por pelea; el nigromante 7 y 6, el templario 5 y 3), el que
    esquiva 11 (0,7).
  - Golpe medio sin esquivar: dedo 27 % (máximo 53), losa de la Escalera 28 (54), halo 11 (23). El que esquiva no come ninguna losa.
  - Por clase sin esquivar: alquimista 103 s, berserker 107, arcanista 130, druida 140, cazadora 142, monje 145, nigromante 191, templario 195.
  - El fuego del racimo del alquimista se le comía dos tercios de la vida sin pasar por el aguante (con eso la razón era 6): por eso
    `dotTope` en el molde.
  - Archivos en `/tmp/requiem-pruebas/b3d/jefe67/sim` (`aun_antes*`, `aun_v5*`).
- **Pruebas**: `t3570_aunsaar.cjs [pc|movil]` (en su sala, en tiempo real: cada ataque en su fase sin azar, los halos pegan al que se queda en
  su franja y no al que se aparta con `caminarA`, el dedo pega donde cae, la copa se llena con lo que recibe el héroe y se derrama con lo que
  le pegan de rodillas, al rebosar la bebe (se cura y queda saciado), la gloria de la fase 2, la Escalera pega al que se queda en el caracol y
  no al que sale y lo deja de rodillas, en la fase 3 dice el nombre, la copa se llena sola, cinco halos y tres dedos, y al morir arranca la
  película del acto 7, rueda la Corona y sigue la revelación, sin errores; `BANDERAS=__aunSaarViejo` el de antes). `t3561_jefe67_fotos.cjs
  aun <etiqueta> [escenas] [pc|movil]` (costo, fase2, halos, halos3, dedo, dedo3, manos, escalera, escalera3, trago, copa, fase3) y las
  láminas con `DIR=/tmp/requiem-pruebas/b3d/jefe67/frames/aun ATAQUES=halos,halos3,dedo,dedo3,manos,escalera,escalera3,trago
  FASES=copa,fase2,fase3 python3 juego/herramientas/t3510_lamina.py <etiqueta> <salida>`. Láminas en `/tmp/requiem-pruebas/b3d/jefe67/aun/laminas_pc` y
  `laminas_movil`. Costo de su dibujo por cuadro (ms de JS, mediana; el reloj del navegador va de a 0,1 ms): los halos 0,3, el dedo, la
  Escalera y quieto con la gloria y la copa por debajo de 0,1, igual en pc y en el teléfono (la gloria y cada sello van horneados).
- **Flojo, dicho**:
  - El que no esquiva se muere: 11 muertes en 16 peleas (el nigromante 3 y 3). Es el jefe final y el que se deja pegar le da de beber,
    pero es más duro que los otros seis para el que no esquiva.
  - La pelea es de las más largas (mediana 137 s sin esquivar y 149 esquivando) y la copa alarga más a las clases que reciben más golpes (el templario y el nigromante tardan el
    doble que el alquimista). La razón queda en 1,9 y 2,0, pero el aguante también es bajo: casi todas pegan contra él.
  - Como el aguante es bajo, derramar la copa también va al paso del aguante: se derrama lo que de verdad le entra, no lo que se pega.
  - El dios es tan alto que su cabeza (y la copa de su cabeza) queda casi siempre fuera de la pantalla: por eso la copa está también junto a
    su barra (en el teléfono, debajo del dintel: a su derecha van los botones). El cuerpo se ve translúcido cuando tapa al héroe.
  - En el teléfono la sala de oro y su luz se comen el contraste: el dios es casi una columna de luz y las losas de la Escalera se leen
    tenues (las sombras de las losas van oscuras y el canto de la que cae, blanco, pero sobre oro claro cuesta).
  - El simulador nunca se pone a derramar la copa a propósito: pega cuando puede. Un jugador que lo sepa puede vaciarla en cada caída de
    rodillas.
  - Los halos, el dedo, la copa y las losas son pixel a mano, no piezas horneadas. Nada se oyó (diez sonidos de síntesis) ni se jugó con las
    manos: simulador y capturas.
  - Los textos nuevos esperan que Rick los lea: los nombres de los ataques («Los halos», «El dedo de oro», «Las manos doradas», «La Escalera
    cae», «El trago»), los carteles «El Dios Sediento», «La copa rebosa», «Tu nombre» y los letreros «La copa rebosa», «¡Bebe! Queda
    saciado», «La sed vuelve», «¡Se le derrama la copa!», «¡El oro se le enfría!», «¡El oro lo pesa!», «¡La gloria lo cubre!» y «Dice tu
    nombre. La Marca sangra hacia su copa.».
