# Los enemigos: reparto, firmas, mods, cuerpos del acto 1 y el recorrido del modo B

## Enemigos repartidos, no campamentos (22 nov 2026, rama `enemigos`)

Rick: "la dinámica de enemigos, que aparecen como en grupos. No parece natural [...] van apareciendo mientras descubro el mundo y si
hay zonas con más pero no como en grupitos de x". Lo de la oleada 1 juntaba todo el presupuesto en campamentos de 6 a 10 cuerpos a
24 celdas uno de otro, que despertaban enteros, y entre uno y otro no había nada: islas de grupitos iguales.

- **Dónde**: `juego/reparto.ts` (`repartir`, `campoDensidad`, `pasoRonda`) y en `juego/mundo.ts` `poblar`, `oir` y la ronda en
  `actualizarMonstruo`. La generación NO cambia: `acampar` y `asentarCampamentos` siguen poniendo los sitios (`z.spawns`), así los
  relatos, las trampas, la roca y todo lo de la zona salen igual (t1000, t1014 y t855 no se mueven). Solo cambia dónde se paran los
  cuerpos al entrar, y nada se guarda. `__campamentos` vuelve a todo lo de antes (reparto, oído y rondas).
- **El mismo presupuesto**: `poblar` tira cada sitio con el dado de siempre (mismas tiradas, élites, escolta, el de tiro que se mete,
  los `mansos` y el `primero`/`segundo` de la bienvenida) y anota dónde empieza cada tirada; `repartir` solo los mueve.
- **Lo anclado**: cada élite (campeones, único) se queda en su sitio con su escolta a un lado (4 a 7 celdas, el mismo `camp`: la
  segunda oleada sigue igual), y cada sitio común guarda una manada (una tirada, a veces dos juntas, a veces solo un par): es la
  guardia del relato (castigo, fogata, ofrenda). El sitio a la vista de la puerta de llegada (16 casillas, 24 si se ve) o a 9 de
  cualquier otra no se ancla: lo suyo va al reparto (el élite, a lo más denso que quede lejos de todo).
- **Lo repartido**: las demás tiradas se parten y se juntan: un 30 % de las de 3 o más se parte en 1 o 2 y el resto, un 30 % de
  las parejas en dos sueltos, el 16 % se junta con la siguiente (el 60 % si trae un chamán, `invocador`). Van primero los grupos
  grandes. Cada uno tira 48 candidatos del **campo de densidad** y se queda con el mejor: el campo pide más en lo abierto (despeje 4
  o más), en los claros, en los cruces (de 3 caminos o más), junto a lo que hay que cuidar (sitios, relatos, escenas, horror,
  matanzas, cofres, altares), menos en los pasillos y junto a las salidas, nada a la vista de la puerta de llegada (y poco hasta 28),
  nada a 9 de otra puerta, en el ruedo del jefe (14, 22 si se ve) ni a 16 de un desvío, y todo por una ondulación de 18 celdas
  (rincones con más y con menos). Separación entre grupos de 4 + 1,25 x raíz de los dos tamaños, por una holgura al azar de 0,75 a
  1,5 (sin cuadrícula), y un sitio lejos de todo grupo pesa más (así no queda media pantalla vacía). Los sueltos y parejas no le
  hacen asco al pasillo. Dos cuerpos no quedan en la misma celda. Los de cuerpo a cuerpo van hacia el frente (la puerta más cercana)
  y los de tiro y conjuro 1,2 a 2,8 casillas detrás de su manada.
- **Cada grupo despierta solo**: cada grupo lleva su `camp` (desde 10000), así `alertarCampamento` despierta al grupo y no al
  campamento. Lo que ve (la vista de siempre) y lo que **oye** (`oir`): cuando le pegan a uno, los de otros grupos a 6,5 casillas
  si se ve o a 3 detrás de un muro se vienen con su grupo, con demora; no en cadena (el que despierta por oído no hace oír a nadie).
- **Merodeadores** (`ronda`, `pasoRonda`): un 40 % de los sueltos y parejas, 25 % de las manadas de 3 a 4 y 12 % de las mayores
  rondan despacio (0,42 de su paso) alrededor de su sitio: cada 6 a 14 s eligen otro punto a 4 a 11 celdas que se alcance en línea
  recta y van juntos, cada uno en su lugar del grupo. No rondan los de a 30 de la puerta de llegada.
- **Bienvenida**: para un héroe de nivel 3 o menos en una zona de nivel menor que 6, a 40 celdas de su puerta solo hay grupos de 3 o
  menos y ningún élite (además de los `mansos` y el `primero` de siempre).
- **Medida** `npx tsx juego/herramientas/t1040_reparto.mts <etiqueta> [zonas|todas] [semillas]` (`BANDERAS=__campamentos` el antes,
  `NIVEL=1`): un explorador entra por su puerta y va siempre a lo más cercano que no vio (lo que queda a 12 casillas de camino) y
  anota cuándo aparece cada grupo (a 14 y a la vista). Una pantalla descubierta son 900 celdas caminables nuevas. Láminas:
  `python3 juego/herramientas/t1042_reparto_lamina.py <antes> <ahora> [zonas]` (`/tmp/requiem-pruebas/enemigos/lamina_<zona>.png`: cada
  grupo de su color, élites con aro de oro, merodeadores con aro celeste, los de tiro con un punto blanco, la puerta y su vista).
  Video: `t1041_video_recorrido.cjs <etiqueta> [zonas]` (el héroe invulnerable explora y pelea con lo que lo persigue; cuenta
  encuentros, segundos entre uno y otro y cuántos grupos despiertan a la vez).
- **Medidas** (96 zonas x 2 semillas, héroe de nivel 30, antes y ahora): cuerpos 5399 a 5356 (el dado es por sesión), grupos 824 a
  1508, cuerpos por grupo 6,6 a 3,6; tamaños antes 1: 6 %, 2: 1 %, 3 a 4: 14 %, 5 a 6: 37 %, 7 a 9: 30 %, 10 o más: 12 %; ahora
  17, 22, 29, 21, 9 y 1 %. Pantallas descubiertas sin ningún encuentro 23 a 10 % (exterior 23 a 10, bajo tierra 22 a 11), pantallas
  entre un encuentro y el siguiente mediana 0,57 a 0,31 y p90 1,31 a 0,79 (lo más largo 3,2 a 2,8); grupos a la vista de la puerta al llegar 17 a 2 (los dos que
  quedan son casas, que no pasan por el reparto); el primer grupo que se encuentra mediana de 6 a 3 cuerpos (máximo 20 a 8). Nivel 1
  en el acto 1 (6 zonas x 3): grupos de 5,7 a 2,6 cuerpos, el primero de 6 a 3 (máximo 12 a 7), a la vista de la puerta 4 a 0.
  t1002 (las 89 zonas, héroe de nivel 30): cuerpos 2714 a 2740 (+1 %), experiencia -0,7 %, campeones 288 y únicos 92 iguales, grupos
  396 a 739 (6,8 a 3,7 cuerpos), de 6 o más 67 a 27 %. t1010 (niveles 1, 10, 35 y 50, 3 semillas, contra main): cuerpos por pelea
  3,9 a 3,0, 4,9 a 3,7, 6,0 a 4,4 y 4,7 a 3,7, a la vez 3,5 a 2,3, 4,5 a 3,1, 5,9 a 3,8 y 4,7 a 3,3, pociones por 100 bajas 2,9 a
  1,8, 6,6 a 5,2, 19,4 a 19,1 y 5,6 a 7,2, muertes por hora 0,4 a 0,4, 0,3 a 0,3, 9,3 a 6,3 y 0 a 0, bajas por minuto 21 a 19, 23 a
  19, 22 a 18 y 23 a 19 (se camina más entre un grupo y otro). Costo de `repartir`: mediana 20 ms por zona, las peores 200 a 400 ms
  con la nube cargada (el campo de densidad).
- Pruebas: tsc, t1000 (todo en su piso, igual que antes: la generación no cambia), t1014 (96 iguales), t855 (0 de 192), t370 (288,
  0 malas), conectividad 20 (1920), t1002 (arriba), t1011 `todas 2` con `SEMILLA` 5000, 5001, 6000, 7000, 8000, 9000 y 9500 (0
  atascados en las siete; la objetiva dio 1 de 2759 en la 6000: un zombi de a1_abadia2 en el aro de espera con el corro lleno que
  sale tarde a un hueco a 26 casillas de camino. t1011 saca los monstruos de `poblar` y pone los suyos, así que lo único que cambia
  ahí es cuánto azar gasta `poblar` antes: es la IA del corro, que no se tocó, con otra tirada), t995 dos tandas (0 y 0 atascados, 0
  pegados; una primera corrida con la máquina en carga 17 dio 2), t440, t450, t500, t1001 y t961. Videos (`t1041`, 60 s, el héroe
  explora y pelea): a1_paramo 3 encuentros de 6, 5 y 5 antes y 4 de 5, 5, 3 y 2 ahora; en ningún momento despierta más de un grupo
  a la vez. En `/tmp/requiem-pruebas/enemigos/video/{antes,ahora}`.
- Flojo: el explorador de t1041 tarda unos 30 s en el primer encuentro antes y ahora (recorre a fondo lo que rodea a la puerta, donde
  a propósito no hay nadie); un jugador que sale derecho lo encuentra antes. La bajas por minuto de t1010 bajan un 10 a 18 % porque
  entre grupo y grupo se camina más (la experiencia de la zona es la misma).

## Más enemigos, como en Diablo 2 (22 nov 2026, rama `enemigos`)

Rick: "Sube la densidad de enemigos como propusiste, quiero que se vaya sintiendo más Diablo 2". El Páramo tenía unos 60 cuerpos en
todo el mapa y en las láminas se veía mucho vacío. Ahora hay un 50 % más de cuerpos, con lo que da cada baja común bajado para que
la experiencia y el botín por hora queden como antes.

- **Dónde**: `DENSIDAD` y `densidad()` en `juego/reparto.ts`, `poblar` y `morirMonstruo` (el botín) en `juego/mundo.ts`.
  `__densidadVieja` vuelve a todo lo de antes, `__densidad = { ... }` cambia los números (pruebas). La generación no cambia (los
  sitios, relatos y todo lo de la zona salen igual) y nada se guarda: solo cuántos cuerpos se paran al entrar.
- **Más grupos, no grupos más grandes**: por cada sitio común (y la parte común de los de élite) `poblar` tira `mas` (0,6) tiradas
  de más por cada una de siempre (la parte fraccionaria al azar). Cada tirada es un grupo de los de antes y va al reparto como las
  demás: se parte en sueltos y parejas, se junta, ronda. Nunca se suman a la escolta ni a la guardia anclada del sitio. El
  `primero` y el `segundo` de la bienvenida no llevan de más y, para un héroe de nivel 3 o menos en una zona de inicio, las de más
  van a un cuarto (`bienvenida`). La separación entre grupos se aprieta a 0,85 (`sep`) para que entren sin irse al azar.
- **Élites un poco**: uno de cada diez sitios de élite (`elites`) trae otro trío de campeones, que va a lo denso lejos de todo
  (`suelto` en `SitioTirado`, como el élite que quedaba a la vista de la puerta). Los únicos no suben. Nunca en la bienvenida.
- **Lo que da cada baja común**: experiencia por 0,92 (`xp`, en `m.xp` al poblar) y su botín sale con 0,9 de probabilidad
  (`botin`, `fBotin` en el monstruo: si no, no tira nada). Los élites y los jefes dan lo de siempre. Los números salen de t1010:
  con 0,78 y 0,75 la experiencia por minuto bajaba a 0,85 de main y el equipo por hora a 0,83, porque **matar no se acelera
  como sube la densidad** (bajas por minuto +2 a +16 %: la pelea manda más que el camino). Así una zona entera da más experiencia
  que antes (t1002 +14 %, la parte común +38 %), pero también lleva más tiempo limpiarla.
- **t1010 ahora mide por hora**: `xp/min`, `equipo por hora` (piezas de equipo que caen) y `caídas por hora` (todo lo que cae:
  oro, pociones, gemas, equipo) en la tabla por nivel.
- **Medidas** (antes es 0e01c34 con `RAIZ=`):
  - t1040 (96 zonas x 2 semillas, nivel 30): cuerpos 5355 a 8005 (+49 %), grupos 1506 a 2365, cuerpos por grupo 3,6 a 3,4 (los
    tamaños igual: 1 18 a 19 %, 2 22 %, 3 a 4 29 a 31 %, 5 a 6 21 %, 7 a 9 9 a 6 %), pantallas descubiertas sin encuentro 10 a 7 %
    (exterior 9 a 6, bajo tierra 11 a 8), pantallas entre encuentros mediana 0,31 a 0,18, p90 0,80 a 0,52, lo más largo 2,8 a 1,9;
    a la vista de la puerta al llegar 2 a 1 (una casa). El primer encuentro llega antes (35 a 25 casillas de camino) y sigue de 3
    de mediana, pero el más grande pasó de 8 a 12.
  - t1002 (89 zonas, nivel 30): cuerpos 2691 a 4016 (+49 %), experiencia total +14 %, campeones 285 a 336, únicos 92 igual.
  - t1010 (niveles 1, 10, 20, 35 y 50, 3 semillas, contra main): xp/min 842 a 797, 5140 a 5470, 13995 a 13664, 44674 a 41649, 89520
    a 89593 (0,98 de media); equipo por hora 272 a 263, 384 a 373, 424 a 376, 354 a 342, 414 a 392 (0,95); caídas por hora 524 a
    508, 739 a 770, 785 a 769, 689 a 641, 807 a 770; bajas por minuto 19,1 a 19,4, 19,5 a 22,6, 18,5 a 20,3, 19,6 a 20,7, 19,1 a
    21,3; cuerpos por pelea 2,9 a 3,1, 3,6 a 4,5, 3,5 a 4,1, 4,4 a 4,8, 3,7 a 4,4; a la vez 2,2 a 2,3, 3,0 a 3,3, 3,0 a 3,2, 3,8
    a 3,9, 3,3 a 3,5; pociones por 100 bajas 1,6 a 1,4, 5,6 a 5,0, 8,5 a 8,3, 14,5 a 14,0, 3,2 a 4,8; muertes por hora 0,4 a 0,3,
    0,3 a 1,0, 1,0 a 0, 5,3 a 5,6, 0 a 0,5 (suma 7,0 a 7,4, ruido). `--inicio` (nivel 1 en el Páramo, 6 corridas por clase): 0
    muertes antes y ahora, cuerpos de los dos primeros encuentros 2,3 a 3,8 (antes 1,7 a 7,2).
  - Costo (`t1043_densidad_costo.cjs [zonas] [vueltas]`, ms de JS por cuadro, mediana de 3 vueltas, nube con lienzo por software):
    explorando (dormidos y rondando) lógica 0,3 a 0,3 en el Páramo (69 a 105 cuerpos) y 0,3 a 0,6 en la Selva (80 a 121); con la
    zona entera despierta encima del héroe (el peor caso) el cuadro entero 92 a 104 ms en el Páramo y 148 a 165 en la Selva (+11 a
    12 %, casi todo dibujo de cuerpos).
- Láminas: `DIR=/tmp/requiem-pruebas/densidad npx tsx juego/herramientas/t1040_reparto.mts ahora todas 2` (t1040 y t1042 aceptan
  `DIR=`) y `DIR=/tmp/requiem-pruebas/densidad python3 juego/herramientas/t1042_reparto_lamina.py antes ahora
  a1_paramo,a2_dunas,a1_cata1,a3_selva`.
- Pruebas: tsc, t1002, t1040, t1010, t1011 `todas 2` con `SEMILLA` 5000, 6000 y 7000 (0 atascados, objetiva 0, espera con hueco 2,5 s
  como mucho), t995 dos tandas (0 y 0 atascados, 0 pegados), t440, t450, t500, t1001, t961, t370 (288, 0 malas) y
  conectividad 20 (1920).
- Flojo: con la separación más apretada, en la Selva algunos sueltos quedan a 2 o 3 celdas de otro grupo (en la lámina se leen como
  un grupo de dos colores): despiertan juntos por el oído, que es lo que pasaría en Diablo 2, pero un grupo puede salir de 8 a 12
  cuerpos de golpe. Las muertes por hora de t1010 tienen mucho ruido con 3 semillas: lo que se ve es que no suben de forma clara.

## Familias con firma (11 dic 2026, rama `movimiento`)

Rick (en el B, iPhone): "cada familia de enemigos con su firma", que cada bicho se reconozca por lo que hace. Siete firmas, cada una
con su aviso (se ve o se oye), su salida y su bandera; **`__familiasViejas` apaga todo**. Nada se guarda. Daño, vida, experiencia y
botín de cada cuerpo no cambian (salvo lo dicho del esqueleto rearmado). Lógica en `juego/src/juego/familias.ts`, dibujo en
`render/familias_mundo.ts` (un `itemsFamilias` en el orden del mundo, como `itemsReglas`), sonidos nuevos por síntesis en
`audio/sonido.ts` (`agarre`, `huesos_arman`, `llamada`, `aullido_manada`, `arana_cae`, `aparecida_pasa`). Ganchos de una línea en
`juego/mundo.ts`: `actualizarMonstruo` (`rearmar` en la rama del muerto), `actualizarMonstruo2` (`familiaAntes` antes de surgir),
`pelear` (`familiaPelea` después del sobresalto), `golpeMonstruo` (`agarrar` tras el golpe cuerpo a cuerpo), `actualizarHeroe`
(`familiaHeroe` tras `vivirHeroe` y `frenoAgarre` en el paso), `romperCerca` (`rematarHuesos`), `morirMonstruo` (`sinPremio` antes de
la experiencia), `avanzarManiobra` (`brutoEmpuja` en el pisotón y el golpazo, `brutoRompe` en la embestida) y `depsFamilias` junto a
`depsMovVivo`. Qué cuerpo es de qué familia: `FAMILIA` en familias.ts (nunca élites de calidad 2 o más, jefes ni invocados).
- **Agarre** (zombi, momia, ahogado; `__agarreViejo`): el golpe cuerpo a cuerpo que le quita vida al héroe lo sujeta un 32 % de las
  veces el zombi y 24 % los otros (cada uno cada 8 a 11 s, uno a la vez, 3,5 s entre agarres; no en el pueblo). Frena el paso a 0,28
  hasta 1,5 a 1,8 s y el que agarra no pega mientras sujeta. Se suelta tironeando (0,5 s queriendo caminar), pegándole (el zombi queda
  herido 0,3 s), solo, o si al que agarra lo aturden o congelan. Aviso: «¡Te agarra!», el sonido, dos manos podridas de pixel en las
  piernas del héroe con los brazos tirantes hasta el zombi y un aro verde sucio bajo los pies que late. `__agarreProb` lo fuerza.
- **Rearme** (esqueleto y arquero de hueso comunes; `__rearmeViejo`): el que cae y nadie remata se vuelve a armar a los 3,8 s (una
  vez), con media vida, con la muerte al revés de los invocados (`surgiendo`). No se arma si murió por un elemento, por un crítico, con
  efecto de muerte, si el nigromante usó el cadáver o si el héroe se fue a más de 18. Aviso: desde el segundo 1 una brasa pálida en el
  pecho del muerto que crece y un aro violeta que se cierra girando, astillas que acuden en el último segundo y el castañeteo al
  pararse. Se remata pisándolo, con un golpe cuerpo a cuerpo hacia él (`rematarHuesos` en `romperCerca`) o con cualquier área del
  héroe encima (crujido y astillas). El rearmado no da experiencia, botín ni baja la segunda vez (`sinPremio`, y `xp` 0 y `fBotin` 0).
- **Llamada** (cultista, chamán diablillo, sacerdote caído, sacerdote chacal, bruja; `__llamadaVieja`): la primera vez que te enfrenta
  (a 3 o más casillas), si hay un grupo dormido a menos de 15 (sin élites), alza los brazos 1,15 s con el canto y aros de brasa; al
  terminar una onda corre hasta el grupo, que despierta con su sobresalto y viene escalonado. Pegarle mientras llama lo corta
  («¡Callado!»). Una llamada cada 10 s en toda la zona.
- **Manada** (lobo sombrío, perro de la Herida; `__manadaVieja`): al despertar, el más cercano aúlla 0,9 s quieto (sonido y ondas de
  pixel sobre la cabeza) y la manada se abre en semicírculo a 4,3 casillas del héroe; entran de a dos (cada par 0,8 s después del
  anterior, desde 1,7 s). Se sueltan antes si el héroe se les acerca a 2,4, si les pegan o a los 4,5 s. Solo con dos o más.
- **Brutos** (`__brutoViejo`): la embestida rompe lo que se rompe a su paso (barriles, urnas, vasijas, cajas: como `romperCerca`,
  a veces suelta oro) y el pisotón y el golpazo de un bruto empujan al héroe hacia afuera del golpe (1,4 y 0,85 casillas en 0,22 s,
  `empujeF`): aleja, no pega más.
- **Emboscada** (araña de pozo bajo tierra; `__emboscadaVieja`): seis de cada diez grupos de arañas que se ven por primera vez a más de
  15 casillas esperan en el techo (`estado: 'surgir'`, ni se ven ni se les pega). Con el héroe a 5,2 a la vista, o despierto su grupo
  con el héroe a 10, bajan: 0,6 s de aviso (la sombra que crece en el piso, un aro, el hilo que baja, tierra que cae, el siseo del
  hilo) y 0,42 s de caída (`alto`), polvo al tocar el piso y un instante para girar antes de atacar. La caída no pega.
- **Aparecida y espectro helado** (`__aparecidaVieja`): con el héroe a menos de 2,4, en vez de retroceder lo atraviesa: se desvanece,
  cruza como bruma a 3,4 a 4,2 casillas del otro lado (o a un costado si no hay piso) en 0,6 s y vuelve a tomar cuerpo, con el soplo
  helado. Cada 5,5 a 7,5 s. Usa `alfaCine` del dibujo de monstruos.
- **Prueba**: `t3200_familias.cjs <etiqueta> <escena>` (una escena por navegador: con el reloj de la prueba, la segunda zona en la misma
  página se trababa) en el B, escenas `agarre`, `agarre2`, `rearme`, `remate`, `manada`, `llamada`, `bruto`, `emboscada`, `aparecida`;
  cuadros a 25 por segundo y `datos.json` en `/tmp/requiem-pruebas/familias/<etiqueta>/<escena>`, y lo que contó cada firma
  (`__familias.cuenta`). `python3 juego/herramientas/t3200_lamina.py <etiqueta> <escena>:i,i,...` arma la tira
  (`/tmp/requiem-pruebas/familias/lamina_<escena>_<etiqueta>.png`). Las siete firmas salieron en su escena.
- **Balance** (t1010, niveles 10 y 35, 3 semillas, `--banderas __familiasViejas` el antes): nivel 10 pociones por 100 bajas 4,7 a 5,1,
  muertes por hora 0,3 a 0, bajas por minuto 20,4 a 21,0; nivel 35 pociones 16,9 a 15,4, muertes por hora 5,2 a 5,7, bajas por minuto
  18,3 a 18,9 (todo dentro del ruido de 3 semillas; por clase va y viene).

## Monstruos con firma y mods que se leen (13 dic 2026)

Auditoría de las dinámicas (`juego/herramientas/b3d/dinamicas/informe.md`, mejora 5): 19 de 62 monstruos eran `normal` sin nada propio y 6 de
10 mods eran solo números. Todo en módulos nuevos: `juego/firmas.ts` (lógica, estado en `m.fm`, nada se guarda), `render/firmas_mundo.ts`
(avisos de pixel, a puntos enteros y en el orden del mundo) y once sonidos de síntesis en `audio/sonido.ts`. Ganchos de una línea en
mundo.ts: `firmaAntes` (después de las familias en `actualizarMonstruo2`), `firmaInvulnerable` y `firmaRecibe` (`danar`), `firmaMuere` y
`ardienteAviso` (`morirMonstruo`), `costeMas` (`costoMana`), `firmaHeroe` (cada cuadro) y `modAzar` (el sorteo de mods). No toca
`src/engine/gotico`, atlas ni jefes (`__PINTOR__` igual). `__firmasViejas` apaga todo; cada una tiene la suya.
- **Necrófago** (`__necrofagoViejo`): si el héroe está a más de 3,4 casillas, va al muerto de carne más cercano (7 casillas), come 1,5 s con
  una barra verde sobre la cabeza y un aro en el muerto, se cura un 40 % y crece un 6 % (hasta un 19 %); el cadáver desaparece. Pegarle
  mientras come corta la comida ("¡Se atraganta!"). 7 a 10 s entre comidas.
- **Penitente** (`__penitenteViejo`): bajo el 40 % de vida se azota 0,8 s (látigo rojo, aro rojo) y entra en frenesí: paso x1,4, golpe un 45 %
  más seguido, aura roja que late y sangre que corre; se desangra un 3 % por segundo sin pasar del 5 %.
- **Gárgola** (`__gargolaViejo`, solo común): estatua invulnerable ("Piedra", chispas grises) hasta que el héroe está a 4,6 casillas;
  despierta 0,8 s con grietas desde los pies, aro de polvo y ojos rojos. Nada la despierta de lejos, ni el oído.
- **Sin rostro** (`__sinRostroViejo`): grita 1 s (barra violeta, aros que se cierran y el aro punteado de hasta dónde llega, 9,5 casillas).
  Si el héroe está dentro, le corta todas las mejoras con tiempo; si no tiene, le sube el maná un 50 % 3 s (aro violeta bajo el héroe).
  Pegarle mientras grita lo corta ("¡Callado!"). Cada 13 a 17 s.
- **Desollado** (`__desolladoViejo`, solo común): bajo el 30 % de vida huye 3,2 s a paso x1,35 (rastro de sangre, "¡Huye!"), se lame 1,6 s
  (barra rosa; se cura un 30 %) y vuelve. Si lo alcanzas y le pegas mientras se lame, no se cura. Una vez por vida.
- **Guardia corrompido** (`__guardiaViejo`): escudo de placas que se dibuja al frente y gira a 1,5 rad/s. Lo que entra dentro de ±57° del
  escudo pega al 25 % ("Escudo: rodéalo", chispas y destello); de costado o por la espalda, entero. Baja al pegar. Lo bloqueado se
  acumula (x2 si es crítico): al 55 % de su vida la guardia se rompe 3,2 s (aturdido 0,8 s, aro dorado).
- **Bandido** (`__bandidoViejo`, solo común): cuando cae un élite de su grupo (mismo `camp`, `lider` o a 10 casillas) huye 4,5 s y vuelve.
- **Mods**: ardiente (`__ardienteViejo`) avisa 0,8 s antes de reventar (aro que crece hasta el radio 2, brillo en el piso) y el daño cae al
  terminar el aviso (antes el fuego salía a los 0,3 s sin aviso). Eléctrico (`__electricoViejo`) chispea siempre (arcos de pixel por el
  cuerpo) y si le pegas cuerpo a cuerpo devuelve una chispa (0,4 de su daño de rayo, cada 1,4 s). **Parpadeante** (`teletransporta`,
  `__teletransportaViejo`): cada 7 a 10 s, con el héroe a 5,5 a 20 casillas, desaparece 0,6 s (aro azul de origen y aro y columna de luz
  en el sitio de llegada) y aparece a 1,5 a 2,5 junto a él. **Vengativo** (`vengativo`, `__vengativoViejo`): cuando cae un élite de su
  grupo, 6 s de daño x1,4 y paso x1,25 con aura roja ("¡Venganza!"). Los dos nuevos salen desde zonas de nivel 4 (`modAzar`).
- **Ojo**: el sorteo de mods ahora tiene 12 en vez de 10 (cambia qué élite sale, no cuántos). `firmaAntes` va antes del despertar: la gárgola
  fuerza `estado = 'dormido'` mientras es estatua.
- **Medidas** (t1010, niveles 5 y 13, 3 semillas, 8 clases, `--banderas __firmasViejas` el antes): zonas de siempre del simulador (poco
  de esto en ellas), nivel 5 vida mínima 89 a 92 %, pociones por 100 bajas 2,4 a 2,3, muertes por hora 0 a 0, bajas por minuto 15,5 a 15,7;
  nivel 13 vida mínima 82 a 81 %, pociones 20,9 a 20,7, muertes por hora 0,3 a 0,5. En las zonas donde viven (`--zonas a1_paramo,
  a1_abadia1,a1_cata1`) nivel 5: bajas por minuto 16,3 a 12,3, pociones 17,7 a 19,3, muertes por hora 3,9 a 2,8, vida mínima 89 a 90 %;
  nivel 13: bajas por minuto 22,2 a 16,0, pociones 3,9 a 4,4, muertes por hora 0 a 0, vida mínima 97 a 97 %. El jugador del simulador no
  rodea, no corta ni persigue al que huye: lo que mide es el tiempo que cuesta (se pierde un 25 a 28 % de bajas por minuto), no la
  decisión. No se acercó la vida mínima a 70 a 80 %: eso no se consiguió con el simulador.
- **Pruebas**: `node juego/herramientas/t3600_firmas_video.cjs [escenas]` (14 escenas de verdad en el Páramo: cada firma y mod, con la
  guardia, el corte y la variante; `BANDERAS=__firmasViejas` el antes, `VID=`) y `python3 juego/herramientas/t3600_tira.py <escena> [desde]
  [hasta] [n]` (tira sin texto, escogida por tiempo de juego). Ojo: bajo carga cada cuadro del video avanza 0,1 a 0,16 s de juego y los
  monstruos se paran encima del héroe (que no los empuja): es de la prueba. Láminas en `/tmp/requiem-pruebas/firmas/revision/`.
- **Flojo**: nadie oyó los once sonidos (solo se hicieron con las mismas piezas de síntesis que el resto; sin medir volumen). Los avisos
  se miraron en tiras, no jugando; el escudo y el aura del vengativo se leen chicos con el héroe encima. Las bajas por minuto bajan por
  las estatuas y los que huyen, y un jugador que no los entiende pierde tiempo: puede pedirse pista en pantalla. El eléctrico que devuelve
  chispa y el vengativo suman daño al élite: no se midió con t1010 en zonas de élites de nivel 4 o más con muchos semillas.

## Monstruos del acto 1 en el B, primera tanda (18 dic 2026, rama `b3d-monstruos1`)

Fase 2 del ranking de `juego/herramientas/b3d/fase0/ranking.md`: los seis monstruos del acto 1 que peor se leían, con diseño propio (fichas en
`juego/herramientas/b3d/fichas/<id>.md`, escritas antes de modelar). Ninguno sale de Diablo ni de otro juego.
- **zombi**, el enterrado de Santa Oria: piel gris azulada fría, la mortaja de lino hueso hasta la canilla abierta adelante y sucia de tierra
  de fosa, la cuerda al cuello y a la cintura, el sello de cera roja de la abadía en el pecho, la venda de la quijada suelta, la quijada caída
  con los dientes, los ojos lechosos y mechones grises ralos.
- **bandido**, el salteador del páramo: manto y capucha en punta de lana pizarra, el pañuelo rojo óxido hasta la nariz con el nudo atrás, los
  ojos claros, el jubón de cuero vino, la estola robada de un monje (banda hueso con cruces rojas) terciada, y la cimitarra curva de acero
  claro con el filo (`arma.curva`).
- **murcielago_gigante**, el de los campanarios: un 25 % más de cuerpo y un 35 % más de ala, orejas grandes, gorguera de pelo ceniza, membrana
  vino con cinco dedos de hueso claro, ojos de brasa y colmillos. Es bestia: `murcielagoB` en `catalogo/bestias.ts` (exportada, **no se
  registra**: el juego de siempre no cambia) y `bestias_datos.mts` la usa en vez de la del motor, con sus materiales (`b_mu_*`).
- **guardia_corrupto**, el de la puerta de la abadía: sombrero de hierro de ala ancha sobre la cofia de malla, hombreras de láminas, el acero
  gris azulado con verdín, el tabardo verde agua con el sello de la abadía (la brasa en un aro, de hueso) y la alabarda grande (`arma.grande`:
  asta gruesa, púa, hoja en media luna con el filo claro, pico y barretas).
- **penitente**, el flagelante: el saco de arpillera con dos agujeros (los ojos de brasa al fondo), la punta caída y la soga al cuello, la
  corona de espinas, el torso de cera cruzado de latigazos rojos, el faldón negro y a la espalda la tabla de culpas, más alta que la cabeza,
  con hojas de pergamino clavadas, lacre y las cuerdas cruzadas. De pie (`Idle_Loop`, cabeza alta): encorvado, de frente la tabla era una
  tapa sobre la cabeza y el saco una bola.
- **desollado**, el que lleva su piel: carne roja con las fibras en surcos a lo largo de cada miembro y los tendones claros en muñecas,
  rodillas, tobillos y vientre, su pellejo gris violáceo de capa rota con la cara vacía del pellejo colgando atrás, los ojos sin párpado, la
  boca sin labios con dos filas de dientes, garras de hueso largas y la cadena con ganchos de carnicero.
- **Dónde**: `mon1B` y `mon1Mat` en `pintar_b.html` (todo por el parámetro `mon1` del diseño en `disenos_b.json`: los demás cuerpos salen
  igual), las rampas `b_zo_*`, `b_ba_*`, `b_gu_*`, `b_pe_*`, `b_de_*`, `b_mu_*` en `materiales.json` y en `datos_b.mts`. Los diseños de antes en
  `disenos_viejos_b.json`. Los rehechos no se calibran contra la luz del sprite de siempre (su paleta es otra; `LUZ_MON1` en hornear_b.cjs
  para fijar una).
- **Banderas**: `__<id>Viejo` (`__zombiViejo`, `__bandidoViejo`, `__murcielago_giganteViejo`, `__guardia_corruptoViejo`, `__penitenteViejo`,
  `__desolladoViejo`) en la página (el diseño trae el de antes en `equipo.antesMon`) y con `BANDERAS=` al hornear (hornear_b.cjs usa el
  diseño viejo y el movimiento viejo; `bestias_datos.mts` el murciélago del motor; también en `BANDERAS_B`). Comprobado: los seis con su
  bandera salen idénticos al horneado de origin/movimiento (14.652 cuadros de los humanoides y 2.448 del murciélago, 0 distintos, meta incluida).
- **Lo demás no cambia** (horneado entero antes y después con `CORRER_TODOS=1`, comparado con `comparar_cuadros.py`): las 20 bestias, 44.160
  cuadros, 0 distintos; la vigilia de los 8 héroes, 1.920, 0 distintos; los 91 humanoides restantes (héroes, monstruos y gente), 209.664
  cuadros: todos los de color y de altura iguales, y solo difieren unos pocos mapas de normales (`_n`) de lich, guardian_halo, sacerdote_caido
  y jefe_rey_escarcha y la calibración de luz del meta (`piv`, `duro`) de seis cuerpos. **Ojo: es ruido del horneador**: horneando dos
  veces el código de origin/movimiento sale lo mismo (lich con los mismos 16 `_n`, guardian_halo con 21, el rey de escarcha con 2, y las
  calibraciones que bailan en la tercera cifra). No hay "0 distintos" posible en esos cuerpos con este horneador.
- Pruebas: tsc, t440, t500 y t450 en `?modo=b` (pasaron).
- Hornear: `CORRER_TODOS=1 NODE_PATH=$(npm root -g) HILOS=2 node juego/herramientas/b3d/hornear_b.cjs zombi,bandido,guardia_corrupto,penitente,desollado`,
  `node juego/herramientas/b3d/hornear_bestias.cjs murcielago_gigante` y `python3 juego/herramientas/b3d/empacar_uno.py <los seis>` (el
  manifiesto cambia solo sus claves y `versionB`; mismas claves y cuadros que antes).
- Herramientas nuevas: `lamina_mon.py antes_ahora <id> <dir_antes> <dir_ahora> <salida>` (quieto, caminar, atacar, herido y morir en 4
  rumbos y la muerte entera) y `lamina_mon.py monton`; `comparar_cuadros.py <dir_a> <dir_b> [ids] [-fuera]` (cuadro a cuadro y meta);
  `monstruos1_juego.cjs <etiqueta> <zona>` (los seis en fila y el montón de 8 con el héroe en el juego a 720; `MOV_DIR=` otra copia de
  `mov/` para el antes; una zona por corrida: la segunda zona en la misma página se colgaba).
- Láminas en `/tmp/requiem-pruebas/b3d/monstruos1/`: `lamina_<id>.png` (arriba antes), `monton_cuadros_ahora.png`, `monton_muertes.png` y
  en `juego/` las filas y el montón de las dunas y la cripta, antes arriba.

## Monstruos del acto 1 en el B, segunda tanda (18 dic 2026, rama `b3d-monstruos2`)

Los seis que seguían en el ranking de la fase 0, con el método de la primera tanda (ficha antes de modelar en `juego/herramientas/b3d/fichas/<id>.md`).
- **sin_rostro**, el que le dio la cara a Aun-Saar: el óvalo liso de cera blanca (brilla en el hueco) con la raja roja que gotea, la capucha alta
  en punta, el hábito ceniza violáceo hasta el piso, los dedos de cera larguísimos y las caras de los otros colgadas de la cuerda del cinto.
- **sacerdote_caido**, el capellán que dice la misa para el Sediento: la casulla de oro viejo con la cruz de Santa Oria del revés en negro, la
  mitra alta partida, la cara gris con dos lágrimas negras, el cáliz en la mano libre, el libro de las horas colgado y el alba sucia abajo.
- **necrofago**, el sepulturero que bebe a los muertos (sed, no hambre): piel amarilla de bilis, lo bebido negro de la boca al vientre y en las
  manos, garras negras largas, la sierra del espinazo, los ojos grandes lechosos, el delantal roto y la pala rota. Un pelo más echado adelante.
- **gargola**, la que se bajó de la catedral: caliza clara con churretes negros, grietas que brillan naranja (la brasa adentro, con su
  resplandor), poco liquen, la grapa oxidada, la boca de caño abierta y el ala izquierda rota (más corta).
- **lobo_sombrio**, el mastín de la abadía: hollín pardo negro, la cresta de púas ceniza por todo el lomo, la máscara clara, los ojos ámbar,
  las costillas y el collar de hierro con la campanita. Mismas patas, medidas y paso que el de siempre (la zancada no cambia).
- **cangrejo_cripta**: quitina morada negra con las juntas rojas, el cráneo de un monje de concha (tonsura, cuencas, dientes, mortaja que cuelga),
  la pinza derecha enorme y la otra chica. Mismas patas y paso.
- **Dónde**: `mon2B` y `mon2Mat` en `pintar_b.html` (por el parámetro `mon2` del diseño, aparte de `mon1`); `loboB`, `gargolaB`, `cangrejoB` y
  `bestiaB2Armado` al final de `catalogo/bestias.ts` (exportadas, **no se registran**: el juego de siempre no cambia); `bestias_datos.mts` los usa
  con sus materiales. Rampas `b_sr_*`, `b_sc_*`, `b_ne_*`, `b_lo_*`, `b_ga_*`, `b_ca_*` en `materiales.json` y `datos_b.mts`. Los diseños de antes
  de los tres humanoides en `disenos_viejos_b.json`. Las tres bestias no se calibran contra la luz del sprite de siempre (`LUZ_B2` en
  `hornear_bestias.cjs`: la caliza se apagaba y el morado se quemaba); los humanoides tampoco (como `mon1`).
- **Banderas**: `__sin_rostroViejo`, `__sacerdote_caidoViejo`, `__necrofagoViejo`, `__lobo_sombrioViejo`, `__gargolaViejo`, `__cangrejo_criptaViejo`
  con `BANDERAS=` al hornear (o en `BANDERAS_B` las bestias; en la página de los humanoides, por `antesMon`). Ojo: `__gargolaViejo` también es la
  bandera del juego de la gárgola estatua; esta es solo del horneador. Comprobado contra el horneado de origin/movimiento: las tres bestias 5.808
  cuadros 0 distintos; sin rostro y necrófago 0 distintos; el sacerdote caído 1 `_n` y la calibración del meta, que es el ruido conocido.
- **Lo demás no cambia** (horneado entero antes y después con `CORRER_TODOS=1`): las otras 19 bestias, 42.480 cuadros, 0 distintos; la vigilia,
  1.920, 0 distintos; los 93 humanoides restantes, 212.748 cuadros: solo `_n` de lich y guardian_halo y la calibración del meta (`expo`, `duro`)
  de guardian_halo, jefe_rey_escarcha y jefe_rey_sin_sombra. Horneando origin otra vez salen las mismas diferencias (lich 25 `_n`, guardian_halo 20,
  rey de escarcha 2 y meta, sacerdote 1 y meta, rey sin sombra meta): ruido del horneador.
- Manifiesto: solo las claves de los seis y `versionB` (mismas claves y cuadros; la zancada de correr de los tres humanoides se mueve medio punto).
- Pruebas: tsc, t440, t500 y t450 en `?modo=b` (pasaron).
- Láminas en `/tmp/requiem-pruebas/b3d/monstruos2/`: `lamina_<id>.png` (arriba antes), `monton_cuadros_{antes,ahora}.png`, `monton_muertes.png` y en
  `juego/` la fila y el montón de las dunas y la cripta, antes arriba (`IDS=... TANDA=monstruos2 monstruos1_juego.cjs`).
- Flojo: el cangrejo al morir se da vuelta y el cráneo queda debajo (no se cae); al sacerdote la cabeza que salta al morir se lleva la mitra
  (desaparece en esos cuadros); en la cripta el sin rostro de violeta se lee menos que en la arena; nadie lo miró en un teléfono de verdad.

## Recorrido del B (Fase 5) (18 dic 2026, rama `b3d-recorrido`)

La Fase 5 del plan (`juego/herramientas/b3d/PLAN_PULIDO_3D.md`): recorrer todas las zonas con `?modo=b` y buscar lo que choca entre el B y
los mundos. La Fase 4 (HUD) no se tocó.

- **Cómo**: `t3600_recorrido_b.cjs <etiqueta> [zonas|todas] [puntos]` (los mismos puntos que t1032: entrada, campamento más grande, hito o
  jefe y lugares al azar con semilla, en `/tmp/requiem-pruebas/b3d/recorrido/puntos.json`). Falla si `__modoAnim` no es `'b'`. En cada punto
  pone hasta 5 monstruos de esa zona (cuerpos distintos primero, jefe incluido) a 5 a 7 casillas, quietos 1,6 s para que bajen sus atlas
  y después los suelta 0,7 s antes de la foto. El héroe es invulnerable (`vida` con un getter: con solo reponer la vida cada 50 ms un
  golpe grande lo mataba y desde el acto 5 todas las fotos salían con «Has caído») y sin el escudo de hueso. Por zona deja en
  `informe.json` qué monstruos tiene, cuáles no tienen cuerpo B, los errores de consola de esa zona y, por foto, dónde quedó cada uno en
  pantalla (`pos`). Se retoma si se corta. Ojo: tocar un `.ts` mientras corre hace que Vite recargue la página y lo que sigue sale negro
  o "no entra" (pasó con las casas del acto 6: se repitieron).
- **Lo que se midió** (98 zonas, 4 fotos las de afuera y las mazmorras, 2 o 3 las casas):
  - Monstruos sin cuerpo B: **ninguno** en ninguna zona. Además, contra los manifiestos: todo id de monstruo del juego tiene su B y el B
    tiene todas las acciones que tiene el de siempre (ningún cuadro cae al sprite del motor mezclado con el 3D).
  - Errores de consola: **0** en las 98.
  - Cuadros vacíos o casi vacíos en los atlas del B (`m` y `h`, por cuadro contra la mediana de su acción): **0**.
  - Escala: alto del reposo de frente del B contra el de siempre, 0,8 a 1,44; lo que se aparta es diseño (la momia y el zombi encorvados,
    el guardia, el sátiro y el penitente con el arma o el látigo en alto). El héroe B 80 a 113 de alto según la clase, la gente igual.
  - Luz: brillo medio del reposo del B contra el de siempre, 0,77 a 2,27. El zombi B es más del doble de claro (en el Páramo se lee
    pálido, no se pierde) y el cangrejo de cripta un cuarto más oscuro. Los más oscuros (segador, demonio alado, espectro) ya lo eran antes.
- **Lo que se vio en las láminas** (todas miradas, de a zona; las de cerca al doble):
  1. **El ladrido de Thor ponía la jaula del nigromante a cualquier héroe** (grave a la vista, todas las zonas en pelea): Thor ladra cuando
     hay 3 cerca y le da `escudoHueso` al héroe; la Coraza de costillas de `render/poderes7.ts` dibujaba con cualquier `escudoHueso`, así
     que un berserker o una cazadora quedaban metidos en una jaula de costillas de su alto entero en cada pelea (en el B, con `cab` 86,
     tapaba la figura). **Arreglado**: la jaula sale solo con la Coraza puesta (`h.buffs.armadura_hueso`, `corazaPropia`); el escudo del
     ladrido vuelve a las placas de hueso chicas de `presencias.ts`. `__ladridoCorazaViejo` lo de antes. Prueba: `t3601_ladrido_b.cjs
     [clases]` (berserker, cazadora y nigromante con el escudo del ladrido y la Coraza de verdad; falla si la jaula sale sin la Coraza o
     no sale con ella). Lámina `resumen/arreglo_ladrido.png` (arriba antes).
  2. Figuras de tela azul sobre el hielo azul (espectro y caballero espectral en la Grieta y las Cuevas del Aliento): se leen por el canto,
     pero poco. Leve. No se tocó: es el diseño de esos monstruos y el piso de la zona, y los dos esperan que Rick los mire.
  3. Blanco sobre blanco en el acto 7 (suplicante animado y ángel sediento en las Escaleras, el Jardín y el Cielo) y el gigante helado en la
     nieve de los Picos: se lee, pero se pierde más que en otras zonas. Leve. El de siempre tenía el mismo brillo (no lo trajo el B).
  4. Un pilar de ladrillo verde suelto en las Cuevas del Aliento Helado (`a4_hielo1`, el tercer punto): no es del B ni un objeto de la zona
     a 6 celdas del punto; no se encontró qué es. Queda anotado.
  5. Nada que se tape mal con muros por el B: donde el héroe queda detrás de un muro bajo se ve de la cintura para arriba, como el de siempre.
- **Pruebas** (todas con `?modo=b`): tsc, t3600 (98 zonas, 0 errores), t3601 (antes y ahora), t500, t440, t450, t3520, t3530, t3540, t3550,
  t3560 y t3570 (pasaron todas). No se tocó nada de mundos: no hizo falta t370 ni conectividad.
- **Láminas** en `/tmp/requiem-pruebas/b3d/recorrido/`: `resumen/acto<N>.png` (una foto por zona con sus monstruos, el acto 1 con el Sueño
  de Vesperio, cada acto con sus casas), `resumen/arreglo_ladrido.png`, `lam/antes_<zona>.png` (las 4 fotos de cada zona) y
  `lam/casas_{0,1}.png`. Las fotos sueltas se borraron (pesaban 205 MB); `antes/informe.json` queda.
- **Flojo**: todo se miró en la nube (sin tarjeta, luz clásica); con la luz avanzada los atlas del B no tienen mapas de relieve propios y
  pueden verse más planos. Las fotos son de un berserker de nivel 40: las otras clases del B se miraron solo en t3601. La mitad de las fotos
  de pelea salen apretadas (los monstruos se le vienen encima en 0,7 s) y el héroe a veces queda detrás de uno que se vuelve translúcido.
  Lo de los puntos 2 a 4 queda para Rick.
