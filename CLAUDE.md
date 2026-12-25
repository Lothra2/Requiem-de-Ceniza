# Réquiem de Ceniza: notas de trabajo

ARPG gótico isométrico original de Rick, en Vite + TypeScript + Canvas 2D. Este repo es la casa del juego desde el
16 nov 2026 (antes vivía en `lothra2/pixel_forja`, carpeta `juego/`, rama `claude/juego-gotico`; allá queda la Forja).

## Reglas de Rick

- Hablarle en español venezolano casual, directo y crítico. Sin rayas largas ni punto y coma.
- Calidad premium (la vara es Diablo 2 remasterizado). Nada a medias. Decir con honestidad qué se probó y qué no.
- **La partida no se toca**: el guardado está en localStorage (`marca.heroes`, `marca.cofre`, `marca.ultimo`,
  `marca.opciones`, `marca.intro`). Solo se agregan campos opcionales, nunca se rompe la compatibilidad.
- Las fotos de la familia son privadas: nunca se suben a ningún lado. El correo de Rick tampoco.
- No usar `git stash` a secas. No abrir PR si no lo pide.
- Este repo es público: nada privado en el código ni en los commits.

## Trabajo en curso y decisiones tomadas (para no repetir)

Leer esto primero en cada sesión nueva. Actualizarlo al cerrar cada frente.

- **Mundos** (rama `mundos`, copia en `/home/user/requiem-mundos`, respaldada en origin): entregas 1 a 9 publicadas en main
  (la 9, atascos repetibles, sin espera larga con hueco y cuenta objetiva, `485f3c7`, 21 nov). Cada entrega tiene su sección
  abajo; lo flojo que queda, al final de la 9. La 10 (roca viva de minas y cuevas, 22 nov) se publicó en `63e3477` y su tercera vuelta (lo flojo cerrado) en `637fe0d`.
- **Cada zona con lo suyo** (rama `acto2`, 22 nov 2026): los siete actos hechos (ver sus secciones).
- **Libro de Odrán** (rama `odran`, publicado en `b4ef6bb`, 21 nov 2026): el Códice por hilos de la historia. Pendiente: que
  Rick lea y apruebe los textos nuevos de `juego/src/mundo/libro_cierres.ts` (cierres, notas al margen, pistas y nombres).
- **Botín en evolución** (rama `botin`, 22 nov 2026): bases y grados de afijo por nivel, parte del botín para la clase, varas con
  daño de hechizos, la ficha y el piso dicen qué es mejora. Ver "Botín en evolución". El daño del arma que se lleva sube un 17 %.
- **Jefes con pelea propia** (rama `jefes-abadesa`, 13 dic 2026): la Abadesa con kit y tres fases, el molde `juego/jefes.ts` para los otros seis y la mejora 3 (avisar duele). Ver "Jefes con pelea propia: la Abadesa".
- **Khamer-Ul con pelea propia** (rama `b3d-jefe2`, 18 dic 2026): el jefe del acto 2 sobre el molde de `jefes.ts`, con cuatro ataques, tres fases y su sombra suelta. Ver "Jefes con pelea propia: Khamer-Ul". Los textos nuevos (nombres, carteles y letreros) esperan que Rick los lea.
- **La Madre Ciénaga con pelea propia** (rama `b3d-jefe3`, 18 dic 2026): el jefe del acto 3 sobre el mismo molde, de ritmo y de tirón: el tambor del Vientre en anillos, los huevos que se pisan, el barro y la nana que arrastra a su boca, en tres fases. Ver "Jefes con pelea propia: la Madre Ciénaga". Los textos nuevos esperan que Rick los lea.
- **Hjaldur con pelea propia** (rama `b3d-jefe4`, 18 dic 2026): el jefe del acto 4 sobre el mismo molde, de piso: el aliento que congela, el hielo que resbala, el hachazo que se clava, su guardia y el hielo que se quiebra con lo que tenga encima, en tres fases. Ver "Jefes con pelea propia: Hjaldur". Los textos nuevos esperan que Rick los lea.
- **Ozmaren con pelea propia** (rama `b3d-jefe5`, 18 dic 2026): el jefe del acto 5 sobre el mismo molde, de sed: la tierra del Corazón bebe al que se queda quieto (revienta y deja rescoldos), el aliento de la Herida que gira, el martillo de la fragua con sus grietas y la Sed que se bebe todos los rescoldos, en tres fases. Ver "Jefes con pelea propia: Ozmaren". Los textos nuevos esperan que Rick los lea.
- **Jefes con pelea propia: lo flojo cerrado** (rama `b3d-jefes-flojo`, 18 dic 2026): la razón entre clases de los cinco jefes de 3 a 5 a 2,5 o menos (simulador sin ruido de equipo, el aguante de los cuatro, el alquimista y el monje contra los fuertes, la sombra de Ozmaren), esquivar con reacción humana y el anillo de afuera del tambor, los avisos sobre el cuerpo del jefe, la vista que se abre en el teléfono, el aliento y la transición de Hjaldur, las grietas y la Herida de Ozmaren, y las pruebas de jefes sin azar (`__forzarAtaque`). Ver "Jefes con pelea propia: lo flojo cerrado". Los letreros nuevos del aguante esperan que Rick los lea.
- **La Campana y Aun-Saar con pelea propia** (rama `b3d-jefe67`, 18 dic 2026): los jefes de los actos 6 y 7 sobre el molde de `jefes.ts`. La Campana que Ahoga es de aire (el mar entra y solo queda aire bajo las campanas hundidas, y el tañido revienta la campana donde respiras); Aun-Saar, el final, es de sed (lo que te sangra llena su copa, al rebosar la bebe, y lo que le pegas de rodillas se la derrama). Ver "Jefes con pelea propia: la Campana que Ahoga" y "...: Aun-Saar". Los textos nuevos esperan que Rick los lea.
- **Fantasma de Vesperio** publicado (`187f377`): sus textos también esperan que Rick los lea.
- **Portada ilustrada** (rama `b3d-portada2`, dic 2026): la ilustración de Santa Oria pasada a pixel en el juego, en capas y
  viva. Ver "La portada ilustrada (dic 2026)". `__portadaIlustradaVieja` la de antes.
- **Cinemáticas de acto en el motor** (rama `cine`, 23 a 27 nov 2026): los siete actos y los cuatro finales hechos como películas
  con el mismo director (el 1 aprobado por Rick; del 2 al 7 y los finales, aprobados por el coordinador). Ver "Cinemáticas de acto en el
  motor".
- **Enemigos repartidos** (rama `enemigos`, 22 nov 2026): el mismo presupuesto por todo el mapa en grupos de tamaños distintos que
  despiertan solos, en vez de campamentos de 6 a 10. Ver "Enemigos repartidos, no campamentos". Espera que Rick lo juegue.
  Después, un 50 % más de cuerpos con la experiencia y el botín por baja común bajados (ver "Más enemigos, como en Diablo 2").
- **Héroe vivo** (rama `heroe-vivo`, 29 nov 2026): golpes que se sienten, cansancio, pasos por piso, cola del golpe, sangre y
  suciedad en el héroe, gesto del reposo por clase y la muerte lenta con la Marca. Ver "Héroe vivo". Las líneas de la Marca al
  morir esperan que Rick las lea.
- **Reglas de Diablo 2** (rama `reglas-d2`, 29 nov 2026): inmunidades con quiebre, maldiciones al héroe, aguante, dos juegos de
  armas, cadáver, una sola vida y el Ceniciento (Hald). Ver "Reglas de Diablo 2". Los textos nuevos esperan que Rick los lea.
- **Voz del héroe** (rama `voz-heroe`, 30 nov 2026): una voz de FishAudio por clase y por idioma, 193 líneas por idioma en
  14 momentos (sin maná, bolsa llena, nivel, zona nueva, jefe, legendario...). Ver "Voz del héroe (30 nov 2026)". Las líneas
  (`juego/hornear/voz/armar_lineas.py`) y las voces esperan que Rick las oiga: nadie las escuchó con oídos humanos.
- **Héroe propio** (rama `heroe-propio`, 30 nov 2026): aspecto al crear (piel, pelo, peinado, barba, él o ella) con el héroe vivo
  de la vigilia, reinicio de puntos (curandera gratis una vez por dificultad y el Cirio del Primer Abad del Relicario), títulos
  por vencer a Aun-Saar y la hoja de vida con las caídas en el mapa. Ver "Héroe propio". Los textos nuevos esperan que Rick los lea.
- **Flojo del héroe** (rama `flojo-heroe`, 30 nov 2026): la muerte con intermedios en los 8 rumbos, el cuerpo caído sin esperar
  al pintor, el héroe que no miente mientras se pinta su aspecto, el cansado que respira, lo mojado, las manchas por prenda, las
  huellas del cuerpo con aspecto, el filo sobre el blanqueado y el acento del gesto en el teléfono. Ver "Flojo del héroe (30 nov
  2026)". No toca `src/engine/gotico/` ni `motor/pintor.ts`: nadie se repinta.
- **Flojo de contenido** (rama `flojo-contenido`, 30 nov 2026): el Sueño de Vesperio con su coro y la población pareja, las monjas
  del banco que se leen, los dos encargos de los herreros jugados de punta a punta, sonidos propios de las reglas y los objetos y
  las inmunidades de Infierno medidas y bajadas. Ver "Flojo de contenido (30 nov 2026)". Los sonidos nuevos nadie los oyó.
- **Pulido visual** (rama `pulido-visual`, 30 nov 2026): el cuerpo caído con su equipo, Hald con figura propia, piezas propias del
  Sueño de Vesperio, el equipo gastado que se nota, el gesto del templario y del nigromante más marcado y el filo rojo del golpe
  trabajado. Ver "Pulido visual (30 nov 2026)". Toca `gesto.ts` y `pintor.ts`: los héroes con equipo se repintan solos una vez.
- **Dinámica del golpe** (rama `dinamica-golpe`, 1 dic 2026): puentes entre acciones con cuadros horneados de verdad (el paso
  que termina, el arranque y la vuelta al reposo en fase) y la reacción al golpe según de dónde viene (se echa atrás, el pesado
  empuja y sostiene, el crítico hace trastabillar). Ver "Dinámica del golpe (1 dic 2026)". No toca `src/engine/gotico/`.
- **Lo flojo del táctil y la voz** (rama `flojo-tactil`, 30 nov 2026): lo nuevo probado con toques de verdad en el teléfono y el
  iPad y llevado a 44 pt, frascos que apuntan en el táctil, armas y rosetón en los dos HUD táctiles, el nombre de la clase según el
  cuerpo, la voz que oye los avisos por etiqueta y medida contra la pelea, íconos precalentados. Ver «Lo flojo del táctil y la voz».
- **El giro y el equipo nuevo** (rama `dinamica-giro`, 1 dic 2026): los monstruos giran pasando por los rumbos de en medio (nada
  de media vuelta de un cuadro al otro) y el equipo nuevo se ve de a rumbo apenas está pintado, empezando por hacia donde mira. Ver
  "El giro y el equipo nuevo (1 dic 2026)". No cambia `__PINTOR__`: nadie se repinta.
- **Pueblo vivo** (rama `pueblo-vivo`, 1 dic 2026): la gente de los siete pueblos trabaja en su oficio (yunque, olla, libro,
  esfera, guardia, canto, el azote de Ciro), uno por pueblo camina entre dos lugares y todos dejan lo suyo para mirar al héroe y
  hablarle. Ver "Pueblo vivo". Toca `figura.ts` (el gancho de los oficios): los héroes con equipo se repintan solos una vez.
- **Revisión del 11 dic 2026** (rama `movimiento`, publicada en /prueba): "Revisión jugando", "Movimiento vivo", "Los primeros 10
  minutos", "Familias con firma" y "El informe de la sesión" (secciones al final). GitHub Pages falla cerca de la mitad de los
  despliegues por el peso del sitio (2,45 GB contra 1 GB): si falla, volver a publicar con un commit de verdad. Rick todavía no
  jugó nada de esto en su iPhone.
- **Monstruos con firma y mods que se leen** (rama `dinamica-monstruos`, 13 dic 2026): siete firmas para los `normal` del acto 1 y cuatro mods que cambian la pelea. Ver "Monstruos con firma y mods que se leen (13 dic 2026)". Nadie lo jugó ni lo oyó; los nombres de los dos mods nuevos esperan que Rick los lea.
- **Monstruos del acto 1 en el B, tanda 1** (rama `b3d-monstruos1`, 18 dic 2026): zombi, bandido, murciélago, guardia corrompido,
  penitente y desollado con diseño propio, cada uno con `__<id>Viejo`. Ver "Monstruos del acto 1 en el B, primera tanda". Espera que Rick los mire.
- **Monstruos del acto 1 en el B, tanda 2** (rama `b3d-monstruos2`, 18 dic 2026): sin rostro, gárgola, lobo sombrío, sacerdote caído,
  cangrejo de cripta y necrófago con diseño propio, cada uno con `__<id>Viejo`. Ver "Monstruos del acto 1 en el B, segunda tanda". Espera que Rick los mire.
- **Recorrido del B, Fase 5** (rama `b3d-recorrido`, 18 dic 2026): las 98 zonas (70 zonas y 28 casas) en `?modo=b` con monstruos de cada
  zona despiertos alrededor del héroe. Ningún monstruo sin cuerpo B, ningún error de consola, ningún cuadro vacío. Un arreglo: el escudo del
  ladrido de Thor ya no se dibuja como la jaula del nigromante (`__ladridoCorazaViejo`). Ver "Recorrido del B (Fase 5)". Espera que Rick mire las láminas.
- **La noche del 23 de diciembre** (rama `movimiento`): piso, luz, sangre, portales, agua, lluvia, sonido, portada, HUD pintado, héroe en vuelo, poderes, armas vivas, películas, tronos de los jefes, Thor, fauna y mapas con aire, todo publicado en /prueba/ (`?modo=b`). Ver la tabla de "La noche del 23 de diciembre" (cada frente con su archivo, su bandera y su prueba). Espera que Rick lo juegue en su iPhone.
- **25 de diciembre** (rama `movimiento`): el acto 4 y las paredes de los siete actos, 102 estatuas de verdad, los poderes que respetan el escenario, la luz avanzada sin rectángulos ni rayas, las 631 formas de
  objetos pintadas y el misterio de los siete actos (no contárselo a Rick). Ver "25 de diciembre" al final. Espera que Rick lo juegue en su iPhone.
- **Ya decidido por Rick, no volver a preguntar**: perder el mapa explorado está bien (héroe, objetos, misiones, viajes y
  casas no se tocan); se pueden modelar piezas nuevas (casas, torres, muertos, lava, lo que haga falta); la vara es mejor
  que Diablo 2 pero original; nada montado, todo con intención; respaldar ramas de trabajo en origin está bien.
- **Agentes**: nunca con el modelo Fable (Rick, 20 nov 2026). Usar opus o sonnet.
- **Seguir solo**: la tarea de cada hora se borró el 21 nov al publicar la entrega 9 de mundos y el Libro de Odrán. Si hace falta otra vez, crear una nueva.
- **El teléfono en pelea** (rama `b3d-movil1`, 19 dic 2026, tanda 1 de la revisión de Fable): el héroe al medio del alto, la fila de
  arriba que se recoge en pelea, el minimapa en la esquina, el modo jefe (dintel ancho, la vista que se abre con los jefes altos, una sola
  frase, sin consejos), los avisos de los 7 jefes con canto oscuro y filo de color, el contorno de luz del héroe, los letreros de las
  salidas enteros y el héroe que habla al lado de la gente. Ver "El teléfono en pelea (revisión de Fable, tanda 1)". Espera que Rick lo
  juegue en su iPhone.
- **El teléfono, menús** (rama `b3d-movil2`, 19 dic 2026, tanda 2 de la revisión de Fable): el inventario, la tienda y el baúl a
  pantalla entera en el teléfono (casillas de 45 pt, pestañas grandes, la tienda en lista con nombre y precio), el Libro de Odrán sin
  texto encimado (y t1200 que lo detecta) y el mapa grande sin el HUD encima en el táctil, con los nombres del pueblo apartados. Ver "El
  teléfono, menús (revisión de Fable, tanda 2)". Espera que Rick lo pruebe en su iPhone.
- **Lo que delataba el taller y los detalles** (rama `b3d-movil3`, 19 dic 2026, tanda 3 de la revisión de Fable): el equipo nuevo sin
  parpadeo (el anterior entero hasta que lo nuevo tiene reposo, andar y carrera en los 8 rumbos), Opciones sin el modo A o B ni «Sin GPU»
  (con `?taller` vuelve), nada de teclas en el táctil, «Una sola vida» lejos de Crear y con pregunta, fichas sin líneas repetidas, la
  reliquia del templario y la cazadora que dicen qué son, el botón de armas con dos espadas y la palanca sin temblor en diagonal. Ver "Lo
  que delataba el taller y los detalles (revisión de Fable, tanda 3)". Espera que Rick lo pruebe en su iPhone.
- **Lo flojo de la revisión de Fable cerrado** (rama `b3d-movil4`, 19 dic 2026, tanda 4): el equipo nuevo a los 12 s (la puerta es reposo y
  andar, pintados primero), Aun-Saar entero en el teléfono, la vista del jefe en medio segundo, el jefe que faltaba cuadros (de verdad: el
  atlas), la caravana del Páramo con muertos de su tamaño, el contorno que se oscurece sobre lo claro, pestañas y flechas del equipo de 45 pt,
  el iPad a pantalla entera, la guarda del libro que sigue en la hoja, el mapa sin nombres afuera, sin texto fantasma, la cazadora legible y
  «Agregar a inicio» en el iPhone. Ver "Lo flojo de la revisión de Fable cerrado (tanda 4)". Espera que Rick lo pruebe en su iPhone.
- **Lo leve del B** (rama `b3d-visual5`, 20 dic 2026): los monstruos que se pierden en su piso en los actos 4 y 7 llevan contorno de dos
  tonos y sombra a sus pies; y tres propuestas del HUD Rosetón en el teléfono (solo láminas, nada en el juego). Ver "Lo leve del B (tras la
  revisión de Fable)". Las propuestas esperan que Rick elija.
- **La arcada, HUD del teléfono** (rama `b3d-hudmovil`, dic 2026): la propuesta 1 que eligió Rick, hecha HUD vivo en el teléfono y el iPad
  con el Rosetón. Ver "La arcada, HUD del teléfono (dic 2026)". La arcada baja (rama `b3d-arcada2`, 20 dic): todo el centro en una fila
  de unos 92 pt. Espera que Rick la pruebe en su iPhone.
- **HUD Rosetón** (rama `b3d-hud3`, 18 dic 2026): el HUD nuevo de por omisión, la arcada en ruinas del concepto que eligió Rick
  (rosetón con la Marca, vitrales, arbotantes, gárgola y doliente). Opciones, HUD vuelve al Forjado o al Clásico. Ver "HUD
  Rosetón (tercera vuelta)". Espera que Rick lo mire.
- **HUD**: publicado (`9be8834`, `bc0a1e1`). Rick aprobó el cinturón partido en dos pares (20 nov). Sexta pasada (rama
  `pulido-poderes`, 21 nov): grietas de vida baja talladas, ceniza del jefe que se lee y el cinturón siempre de 4 por columna (Rick, la regla por cinto quedó apagada).
- **Poderes**: seis pasadas (la sexta en `pulido-poderes`, ver "Sexta pasada" en Poderes en vivo): Coro de los sellos y
  Puño de dios bajo 10 % de blanco de día y de noche, sonidos de las formas y del Festín, garras con el color del arma viva.
  Séptima (rama `pulido2`): las formas y el Festín rehechos de verdad (ver "Sonidos de las formas y del Festín"). Flojo: siguen
  sin oídos humanos, solo WAV, espectrograma y volumen medidos (los WAV quedan para Rick en `/tmp/requiem-pruebas/sonidos`).
- **No publicar** nada que no se haya revisado mirando las láminas y corrido las pruebas. Main publica solo al hacer push.
- **Interfaz pulida** (rama `pulido-ui`, 21 nov 2026): barras de vida legibles y apiladas, letra gótica nueva en todos los
  menús, la vigilia con boceto y sus arreglos. Ver "Pulido de la interfaz". Segunda pasada de la vigilia (`pulido2`): se pintan 24 cuadros y
  24 se arman (ver "La vigilia, segunda pasada"). Flojo: con la nube cargada por otras sesiones no llega a 15 y 25 s.

- **Libro de Odrán** (rama `odran`, 21 nov 2026): el Códice ordenado por hilos, un libro de pixel que se va llenando. Ver "El
  Libro de Odrán". Los cierres y textos nuevos (`mundo/libro_cierres.ts`) esperan que Rick los lea.

## Dónde está cada cosa

- `juego/src`: el juego (`main.ts`, `juego/mundo.ts` la lógica, `render/` el dibujo, `ui/` paneles y HUD, `motor/` el
  pintor del héroe en vivo, `nucleo/lienzo.ts` el lienzo, la entrada y la vista).
- `src/engine/gotico`: el motor que pinta personajes, monstruos, jefes y escenarios.
- `juego/public/assets`: atlas horneados en webp y `manifiesto.json`.
- `juego/hornear`: el horneador. `juego/herramientas`: pruebas de Playwright (`*.cjs`).

## Trabajar

```
npm ci
npx vite --config juego/vite.config.ts --port 5190    # desarrollo; se cae seguido, reiniciar si las pruebas dan conexión rechazada
npx tsc --noEmit -p juego                              # tipos
mkdir -p /tmp/requiem-pruebas && node juego/herramientas/t440_matanza.cjs   # una prueba (necesita el servidor en 5190)
```

- En las sesiones en la nube el Playwright del proyecto no encuentra su navegador: correr las pruebas con
  `CHROMIUM=/opt/pw-browsers/chromium node juego/herramientas/<prueba>.cjs`.
- Pruebas de regresión de siempre: `t223_poderes <clase>`, `t440_matanza`, `t450_jefe`, `t500_guardar`, `t370_zonas`,
  `t520_thor`, `t650_zoom`, `t651_zoom_pick`, `t660_traslado`. Las capturas salen en `/tmp/requiem-pruebas`.
- Ganchos de prueba en `window`: `__juego()`, `__mundo`, `__T`, `__ir(zona)`, `__aPant`, `__estado()`, `__menuFilas`,
  `__pantalla`, `__vista()`.
- La vista (Opciones, Vista) acerca solo el mundo: `ZM`, `MW`, `MH`, `RES` y `enMundo()` en `nucleo/lienzo.ts`. Dentro
  del pase del mundo `W` y `H` son el tamaño del mundo visible. Fuera de él, usar `aPantUI`.

## Hornear sprites

`GRUPOS=h,m,n,r npx tsx juego/hornear/hornear.mts` (unos 40 min) y `GRUPOS=b,j,f` (unos 45 min), después
`python3 juego/hornear/atlas_webp.py`. Grupos: h héroes, m monstruos humanoides, n PNJ, b bestias, j jefes, r retratos,
f direcciones finas. Hornear `m` borra las finas de esos ids, así que después hay que hornear `f`. `g` es el paso fino del héroe
con su equipo de salida (los 8 rumbos intermedios y los medios cuadros, 6 min): hornear `h` lo borra, así que van juntos
(`GRUPOS=h,g`). El héroe se hornea con lo que lleva un héroe recién creado (`equipoVisual(nuevoHeroe())`), que es lo
que `firmaVisual` llama 'base'. Con otro equipo lo pinta el aparato (`motor/pintor.ts`). Los PNG intermedios
no se suben (están en `.gitignore`): se hace commit recién después de pasar a webp.

- **Las formas del druida** (`lobo_druida` y `oso_pardo` en `catalogo/bestias.ts`, quinta pasada): van en `catalogo/`, que no
  entra en la huella de `__PINTOR__` (solo los `.ts` de `src/engine/gotico/` y no sus carpetas): tocarlas no repinta el héroe
  de nadie. Se hornean solas: `RELIEVE=1 SOLO=lobo_druida,oso_pardo GRUPOS=b,f npx tsx juego/hornear/hornear.mts && python3
  juego/hornear/atlas_webp.py` (75 s). Con `SOLO` los atlas llevan un prefijo con la hora (`bmwog...`), así que el webp
  sale sin pérdida. Un cuerpo nuevo de bestia necesita además su fila en `BESTIAS_OTRAS` (`datos/zancada_monstruos.ts`) y
  los JSON gemelos (`zancada_monstruos.json`, `zancada_correr_monstruos.json`, `animacion_monstruos.json`) al día.
- **Morir con intermedios** (Rick, 19 nov 2026: "más sprites en la muerte para que se vea más fluida"). El motor sigue con
  sus 8 poses clave de morir (`CUADROS.morir`, lo que piden cinemáticas y adornos con un cuadro fijo), pero los enemigos se
  hornean con dos intermedios entre cada par: 22 cuadros (la clave k en el cuadro 3k) y los jefes tres (29, la clave en
  4k), `MORIR_N` en `hornear.mts`. Entre claves `claveSuave` (figura.ts): cúbica que no se pasa, pareja donde el movimiento
  sigue y cortada en los golpes (rodillas y cuerpo contra el piso, `golpes` en `morir`) para que no se vuelvan masa. Las
  tablas `K` de bestias y jefes van suaves solo dentro de un cuadro de morir (`armarMorir`). El arma que se suelta pasa
  del puño al piso de a poco (`armaMez` en la pose, el hacha del Rey de Escarcha y la cuchilla del Verdugo caen con
  gravedad). Los cuadros enteros dan lo mismo que antes. En el juego (`fr` en escena.ts) morir dura 0,8 s y 1,3 el jefe
  con los cuadros que trae el atlas (uno viejo de 8 sigue a 14 por segundo). Hornear solo una acción:
  `RELIEVE=1 ACCS=morir GRUPOS=m npx tsx juego/hornear/hornear.mts` (m 22 min, b y j aparte), van a sus propios atlas
  (`m_<id>_morir_0`) y el resto del manifiesto no se toca. Los cuadros de morir de antes quedan muertos dentro de los
  atlas viejos hasta el próximo horneado entero del grupo. Lab sin servidor: `npx tsx juego/herramientas/t930_morir_lab.mts
  <id,...> [dir]` (`N=8` las claves de antes). En el juego: `t770_video.cjs` + `t770_tiras.py` (la tira de muerte va entera).

## Objetos y ambientación

- **Lo que se ve puesto es lo del ícono**: `src/engine/gotico/apariencia.ts` traduce cada casilla al cuerpo. Los escudos y
  los talismanes de mano se arman con el mismo modelo del ícono (`escudoPuesto` en `iconos3d.ts`). Se revisa con
  `juego/herramientas/t720_escudo.cjs <base> <clase>`.
- **Reliquias** (`juego/src/datos/reliquias.ts`): únicos y legendarios en formato de tabla, uno de arranque por clase.
  `req` fija el nivel necesario aunque caigan más adelante. Se agregan filas ahí.
  Cada una lleva su **aspecto propio** en la tabla `ASPECTO` del mismo archivo (línea, grado, color, ribete, gema y
  brillo para armadura, `cara` para escudos, `arma` con metal, gema y nivel de forja): se ve en la casilla y puesto.
  Una reliquia sin fila en `ASPECTO` sale con el aspecto de su base: no entregar reliquias así. Se revisa con
  `juego/herramientas/t740_reliquias.cjs`.
- **Trajes** (`juego/src/datos/trajes.ts`): cada armadura que cae (pecho, casco, guantes, botas, cinto) lleva su traje:
  línea por la base (tela, cuero, tachonado, malla, placas, hueso), color de tela o cuero y metal de la placa o la cota
  según la tierra del acto (por el nivel del objeto; más allá del 64 cualquiera), ribete por rareza (nada o paño en lo
  común, bronce o acero en lo mágico, oro o plata en lo raro, oro entero solo en lo raro), tabardo, y corte (túnica,
  hábito, vestido, camisa, pieles, púas). Sale de `uid` + base + nivel + rareza: no se guarda nada y las piezas viejas
  también lo tienen. `aLoot` lo pone en `design.traje`, el ícono lo lee en `iconoDeLoot`/`estilo` y el cuerpo en
  `trajePecho` (apariencia.ts). Reliquias, conjuntos, míticas, épicas y coronas no pasan por ahí. Antes el 54 % de los
  pechos era la túnica morada (el color de la tela salía solo del escalón) y los cascos de hierro se veían de cuero.
  Diagnóstico: `npx tsx juego/herramientas/t850_trajes.mts 4000 40`. Lámina (héroe e íconos):
  `npx tsx juego/herramientas/t851_lamina_trajes.mts <clase> 24 && python3 juego/herramientas/t851_lamina.py <clase>`.
  En el juego: `t852_traje_vivo.cjs <clase> <semilla>`.
- **Cascos forjados** (`cascoForma` en `iconos3d.ts`): el casco que se lleva puesto se arma con el mismo modelo del
  ícono (`cascoPuesto`, como los escudos), con los materiales del cuerpo (`matCu`, metales y cueros pulidos para que en
  14 puntos de cabeza no se lean como piedra). Cada base tiene su forma en `traje.corte` (dado propio, no mueve nada):
  capucha, turbante, gorro, cofia, nasal, abierto, celada, bacinete, gran_yelmo, astado, mascara, calavera y ciervo; sin
  traje sale por línea y nivel (`formaCasco`). Vistas, ranuras y respiros son piezas oscuras por fuera de la cáscara, nunca
  `resta` (cavaría la cara). Unidades de cabeza: ojos a 0,75 y la nariz llega a 5,3 adelante (lo cerrado va más afuera).
  Las coronas y la capucha también usan su ícono puesto. La capucha cava su abertura con `resta`: por eso `personaje`
  pone al principio lo de la cabeza que cava (así no cava la cara). Los yelmos cerrados tapan la barba. Guantes, vendas
  y botas llevan `ribete` (`ribeteCuerpo`): una banda en el puño y la caña. En la casilla, la cara abierta muestra el
  cuenco forrado oscuro con degradé hacia el fondo, canto acolchado con pespunte y costuras finas
  (`forroInterior`), no un hoyo negro ni bolas.
- **Metales de las piezas que caen** (`tintes.ts`): oro, bronce y acero de trajes y cascos usan `cu_oro_pieza`,
  `cu_bronce_pieza` y `cu_placa_pieza`, con la saturación del ícono (los de siempre salían más naranjas y vivos puestos).
  Los `cu_oro`, `cu_bronce` y `cu_placa` de siempre quedan para lo horneado: no tocarlos sin volver a hornear.
- (Cascos, historia) Antes los cascos forjados de `armadura.ts` quedaban hundidos en la cabeza del héroe (que es 1,2 veces más grande)
  y el gran yelmo era el balde viejo de `tocado`. Los monstruos siguen con `armadura.ts`. Láminas:
  `npx tsx juego/herramientas/t853_cascos.mts <clase> [guantes|botas]` + `t853_lamina.py` (cada base con sus trajes) y
  `t854_formas_cascos.mts` + `t854_lamina.py` (cada forma con varios metales, `FORMAS=` y `METALES=`).
- **Dinámica del equipo** (`t855_dinamica.mts <clase> <conjunto> [acciones] [rumbos]` + `t855_lamina.py`): el héroe con
  hábito, vestido, túnica, tabardo, capa, pieles, cada escudo (`escudo_cometa`...) o cada arma (`arma_lanza`...) en cada
  acción, rumbo y cuadro, pintado con el motor (sin servidor). Lo que salió (18 nov 2026): al morir el escudo quedaba
  parado junto al muerto (ahora gira con el cuerpo, `caer` en cuerpo.ts) y la túnica larga del muerto quedaba levantada
  en bultos (el ruedo medía su alto de pie; `faldon`). Esto último cambia el morir de arcanista, nigromante, monje y
  druida: hornear `h,g` de esos héroes (y los monstruos con túnica, si se vuelven a hornear, también mejoran).
- **Tono de los íconos**: la tela y el cuero de la casilla llevan su color alto en la rampa y poca luz blanca
  (`rampaDe` con `centro`), y el latón tiene su material (`ic_laton`, la rampa de `cu_laton_viejo`): antes la casilla
  salía más clara y viva que la prenda puesta.
- **Ambientación** (`ambientarVida` en `juego/src/mundo/zona.ts`): matas, telarañas, cráneos y velas del tema, siempre
  sin tapar el paso y con su propio azar al final de la generación, para no mover nada de una partida guardada.
  `juego/herramientas/t730_ambiente.cjs` genera las 96 zonas y revisa que todo exista horneado.
- **Esquinas de muro** (`muro_esquina` en `src/engine/gotico/catalogo/muros.ts`, `esquinasMuro` en `zona.ts`, Rick,
  19 nov 2026: "plano contra plano, con una rendija"). Donde un muro en x y uno en y se juntan en V hacia la sala, las dos
  puntas quedaban a un grueso de muro: rendija negra y cada cornisa cortada por su lado. La esquina es el muro que sigue
  en cada eje (su paño liso, `ESQUINAS_MURO`), cortado a inglete: hiladas, imposta y cornisa doblan. Va al final de la
  generación, sin azar, sin tocar `bloq` (la celda sigue de piso) y no tapa lo que tiene `tag`. La L del fondo de una sala
  ya cerraba sola. Un muro nuevo en un tema necesita su fila en `ESQUINAS_MURO` y hornear solo eso:
  `RELIEVE=1 GRUPOS=o SOLO=muro_esquina npx tsx juego/hornear/hornear.mts && python3 juego/hornear/atlas_webp.py` (10 s).
  Pruebas: `t911_esquina_lab.mts` (sin servidor, antes y después por variante, `L=1` la L), `t910_esquinas.cjs` +
  `t910_lamina.py` (en el juego, `__sinEsquinas` para comparar) y `t912_esquinas_todas.cjs` (todas las zonas).
- **Adornos con intención** (`curarAdornos` en `zona.ts`, Rick, 19 nov 2026: "dos cofres uno al lado del otro", "no
  quiero adornos por todos lados sin intención"). Los cofres salían de cinco pasos que no se miraban (escenas, los dos
  escondidos, los sueltos de `colocarInteractivos`, el del mini jefe a la fuerza y el de la casa) y los cofres de adorno del
  tema (`hie2_cofre`, `ahg_cofre_barco`, `arc_cofre`, `tum_cofre`) caían pegados a uno de verdad. Va al final de la
  generación, con su propio azar, y cada objeto sabe de qué paso salió (`capa`: riego, vida, macabro, relleno, escena,
  horror, jefe, matanza...). Reglas: ningún cofre a menos de 10 celdas de otro (el que sobra se muda junto a un grupo de
  élite o no sale), sin cofres de adorno cerca, urnas y barriles no pegados al cofre. Nada del riego en pasillos de 6 celdas
  o menos ni junto a entradas y salidas. El gore suelto se junta donde pasó algo (horror, escenas, jefe y las **matanzas**:
  junto a los campeones y únicos sin horror cerca, o a un grupo, una pieza de horror del acto con charcos de
  sangre, de 2 a 5 por zona afuera y de 4 a 9 en las mazmorras, donde pasa lo peor), las velas junto a altares, lápidas y santuarios, las telarañas contra el muro. La misma
  pieza no se repite a menos de 6 celdas (3,5 las matas, 5 en un lugar de gore) y como mucho 2 adornos sueltos por cuadro de 8 x 8 en mazmorras (3 afuera).
  Los escalones del relieve en tramos de menos de 4 piezas se quitan (se leían como ladrillos regados). Lo que se quita solo
  abre paso. Lo que se muda o se agrega con bloqueo va con todo el anillo de alrededor libre y sobre piso que se alcanza.
  De la zona la partida solo guarda el mapa descubierto por baldosa: pisos, tamaño, entradas, salidas y grupos no cambian.
  `__sinCurar` lo apaga. Medida: `node juego/herramientas/t920_adornos.cjs <etiqueta> [semillas]` (`SIN_CURAR=1` el antes,
  y además compara cada zona contra la misma sin curar: tamaño, pisos, entradas, salidas, grupos y lo que se alcanza). Fotos:
  `t921_adornos_fotos.cjs <etiqueta> [zonas]` (héroe de id fijo, mismos puntos en `puntos.json`) y
  `python3 juego/herramientas/t921_lamina.py antes ahora` (láminas en `/tmp/requiem-pruebas/adornos`).
- **Haces de luz del techo** (`haces` en `render/ambiente.ts`, Rick, 20 nov 2026: "muy geométrica, cortada"). En criptas,
  catacumbas, abadías, templos, tumbas, cuevas y minas. Antes era un trapecio con degradé a lo largo y los cantos a
  cuchillo, y se pintaba también sobre lo no explorado (cuñas en el negro). Ahora es un cono con volumen horneado una vez
  por color en dos texturas (`texturaHaz`): campana de lado a lado con el borde que respira, hebras claras y oscuras que
  no llegan parejas al piso, aire con ruido, nace de a poco arriba y se funde abajo en un charco moteado (`charcoHaz`). Las
  dos texturas se funden despacio y una nube pasa (la fuerza sube y baja). Va en un solo drawImage inclinado (sin
  costuras). Polvo que deriva adentro, más claro en el centro, y alguna mota destella. Solo sobre piso ya explorado, y el
  charco pierde fuerza si delante hay muro (va en la capa del aire). `__hazViejo` vuelve al de antes, `__hazFuerza` ajusta.
  Prueba: `t990_haz.cjs <etiqueta> [zonas]` (`VISTA=movil`, `VIEJO=1`), fotos en `/tmp/requiem-pruebas/haz`.
- El servidor de desarrollo se cae seguido: `sh juego/herramientas/servidor.sh &` lo vuelve a levantar solo.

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
## Botín en evolución (22 nov 2026, rama `botin`)

Rick: "aparecen armas a medida que avanzo pero difícil encontrar una mejor que una que encontré en el nivel 3, esperaba armas en
evolución". Todo cambia solo lo que cae de ahora en adelante: lo guardado no se toca. `__botinViejo` vuelve a todo lo de antes
(sin una tirada de más: el azar sale igual que antes). Los números viven en `BOTIN` de `juego/objetos.ts` y las pruebas los
cambian con `__botin = { ... }`.

- **Simulador** `npx tsx juego/herramientas/t1300_botin.mts [--semillas 24] [--clases] [--hasta 60] [--hallazgo 30]
  [--banderas __botinViejo] [--detalle] [--md x.md] [--salida x.json]` (`BOTIN='{"clase":0}'` cambia los números, `RAIZ=` otra
  copia). Un héroe recorre la campaña Normal en orden (las zonas de combate de verdad, `entrarZona`), mata todo con la
  experiencia del juego y tira el botín del juego con la clase (`botin`, lo extra del jefe, su talismán y su legendaria). Cada
  clase lleva siempre la mejor arma y la mejor armadura que puede usar (atributos del héroe típico de balance.mts) y guarda lo
  que todavía no puede llevar. Mide mejoras reales (15 % o más sobre la anterior), niveles entre mejoras, tramos de más de 8
  niveles sin mejora, de qué rareza viene cada una, cuánto dura un arma de nivel bajo y la defensa. El arma vale por el daño
  por segundo del héroe (`calcular`) y en arcanista, nigromante y druida por lo que suma a los hechizos. `python3
  juego/herramientas/t1300_comparar.py antes.json ahora.json` compara el arma que lleva cada clase nivel a nivel. Ojo: con
  menos de 20 semillas el máximo de unas pocas legendarias mete un ruido de unos 7 %.
- **Diagnóstico (24 semillas, antes)**: cae un equipo por cada 3 bajas (945 piezas hasta el 64, 553 armas) pero la clase ve
  poco de lo suyo: el monje 40 garras en toda la campaña, la cazadora 63 arcos y ballestas, el arcanista 73 varas. El 35 % de
  las armas que caen tienen la base 15 niveles o más por debajo del objeto (basura en el piso). Mejoras reales del arma en 60
  niveles: berserker 13,7, templario 10,4, cazadora 8,8, monje 8,5, alquimista 7,1 (cada 4,2 a 7,3 niveles, tramos secos de
  hasta 22 a 31) y los lanzadores 1,8 a 2,1 (cada 24 a 26 niveles: una vara de nivel 2 les duraba la mitad del juego). Un
  arma de nivel bajo (la reliquia de arranque, el raro del 8) dura hasta el 13 a 15 en los que pegan.
- **Lo que cambió** (`juego/objetos.ts`):
  - **Bases**: ya no salen parejas en la ventana de 30 niveles: cada base pierde la mitad de su chance cada 9 niveles que
    queda por debajo del objeto (`elegirBase`, `mediaBase`). Armas con la base 15 o más niveles abajo: 35 a 17 %.
  - **Grados de afijo**: Feroz, Cruel, Brutal... se reparten el peso que el grupo tenía y el grado lejos por debajo del nivel
    del objeto pierde la mitad cada 18 niveles (`pesosAfijo`, `mediaAfijo`): el tipo de afijo sale igual de seguido, el grado
    sube con el nivel. `sesgo` (la tirada de un grado viejo tira más alto) y `piso` (el piso de daño contra la curva de la
    familia, `curvaFamilia`) existen pero quedan en 0: subían el daño típico sin dar más mejoras.
  - **Únicos**: el de tu nivel sale más que el de 30 atrás (la mitad cada 10 niveles, `mediaUnico`).
  - **Para la clase** (`sirveA`, `clase`: 0,25): una de cada cuatro piezas comunes, mágicas o raras se tira entre lo que sirve
    a la clase del héroe (arma de familia afín, pieza de su clase o cualquier armadura y joya). Los únicos, legendarios y
    conjuntos siguen siendo suerte pura. `botin` recibe la clase (mundo.ts al morir un monstruo, main.ts en cofres y urnas).
  - **Varas de los lanzadores**: varitas, báculos y cetros traen daño de hechizos propio por el nivel de la base (`2 + nivel x
    0,5`, `hechizo`), fijo, sin tirada.
- **Después (24 semillas)**: mejoras reales berserker 14,3, templario 12,1, cazadora 10,8, monje 11,3, alquimista 9,5 (cada
  4 a 5,6 niveles; tramos secos de más de 8 niveles por campaña 1,6 a 2,3, antes 1,8 a 2,7) y lanzadores 2,9 a 3,5 (cada 16 a
  20). Lo de su tipo que cae por clase: monje 88, cazadora 104, arcanista 131 (antes 40, 63 y 73). Las mejoras vienen más del
  raro (berserker 21 a 32 %, templario 18 a 22, cazadora 23 a 36, monje 26 a 35) y menos del legendario. **El daño del arma
  que lleva sube**: media de las clases nivel a nivel +17 % (templario +3, berserker +15, nigromante +6, arcanista +9, druida
  +13, cazadora +17, alquimista +23 y monje +50: antes casi no veía garras). t1010 (niveles 10, 20, 35 y 50, 3 semillas, contra
  main, el héroe típico con el botín nuevo): bajas por minuto 22,8 a 22,6, 21,2 a 22,2, 21,9 a 22,9 y 21,1 a 23,1; pociones por
  100 bajas 6,4 a 6,2, 11,1 a 7,9, 18,5 a 15,7 y 9,8 a 6,7; muertes por hora 0,5 a 1, 0,8 a 0,9, 8 a 5,6 y 0 a 0. Algo más fácil,
  dentro de lo que ya movían otras entregas.
- **Lo que no quedó**: después de un único o legendario fuerte (+100 a +250 % de golpe) el que sigue tarda 15 a 25 niveles: es
  el salto del único (como en Diablo 2) y bajarlo era quitarle la emoción. Los lanzadores mejoran de vara cada 16 a 20 niveles:
  su poder está en las habilidades, la vara suma poco.
- **Que se note en la interfaz** (`juego/mejora.ts`, `cuantoMejora` y `mejoraCacheada`): prueba el objeto puesto con `calcular`
  y da la diferencia de daño por segundo (o de hechizos), defensa, vida y resistencias con un veredicto. La ficha (tooltip y
  ficha táctil) abre la comparación con "▲ Daño por segundo +147 %" en verde o "▼ ... −52 %" en rojo, defensa y vida, y avisa
  si todavía no se puede llevar (`titularMejora` en `ui/juego_ui.ts`). La flechita de cada casilla de la bolsa sale de ese
  veredicto (antes sumaba los números del objeto) y solo si se puede llevar. En el piso, la etiqueta de lo que es mejora y se
  puede llevar ya lleva una flecha verde de pixel de 9 x 9 que late (`flechaMejora` en main.ts): nada más, no guía.
  `__comparaVieja` vuelve a la comparación de antes, `__sinMarcaMejora` quita la flecha del piso, `__mejora(o)` y
  `__marcasMejora` para las pruebas. Prueba: `t1301_botin_ficha.cjs [pc|pc1080|movil] [clase]` (ficha de un arma mejor y una
  peor y el piso con la que mejora, la que empeora, una de nivel 60 que no puede llevar y oro; falla si la marca no sale
  exactamente una vez), capturas en `/tmp/requiem-pruebas/botin/ficha_*.png`.
- Pruebas: tsc, t1300 antes y después, t1010 contra main, t1301 pc y movil, t810, t740, t500, t1001, t440, t450, t830.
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

## Publicar

- **Ojo con el peso del sitio** (7 dic 2026): gh-pages ya pesa 2,45 GB (el juego más /prueba/) y GitHub Pages avisa que pasa de
  1 GB. El despliegue de `d5557af` se cortó por tiempo (10 min) aunque el armado pasó: el sitio quedó en la versión anterior.
  Si pasa, ver el paso "Deploy to GitHub Pages" del flujo "pages build and deployment" y volver a publicar con un commit de
  verdad. Pendiente: bajar el peso de /prueba/ (atlas del B) antes de que deje de desplegar.

- **Sitio**: cada push a `main` arma el juego y lo deja en `gh-pages` (`.github/workflows/publicar.yml`).
  Dirección: https://lothra2.github.io/Requiem-de-Ceniza/
- **Siempre la última versión**: `vite.config.ts` graba la versión (commit y hora) en el juego y en `dist/version.json`.
  Al abrir, al volver a la pestaña y cada 5 min el juego la pide sin caché y, si es otra, guarda y recarga una sola vez
  (`buscarVersion` en `main.ts`). La versión se lee abajo a la derecha del panel de Pausa. GitHub Pages cachea 10 min.
- **Caché de héroes pintados**: el pintor guarda los cuadros del héroe con su equipo en IndexedDB con la clave
  `VER = 'p' + __PINTOR__`, una huella de `src/engine/gotico/*.ts`, `visual.ts` y `pintor.ts` (`vite.config.ts`). Si
  cambia cómo se pinta el cuerpo o el equipo, el héroe guardado se repinta solo. Antes era una versión a mano que nadie
  subió y Rick seguía viendo el escudo viejo en su héroe.
- Los push grandes pueden rebotar: subir los atlas en tandas de unos 40 MB por commit.
- **Instalado (PWA)**: `public/manifest.webmanifest`, `public/sw.js` y `src/nucleo/instalar.ts`. El build escribe
  `dist/lista.json` (cada archivo con huella y peso). El service worker guarda cada archivo como `archivo?h=huella`, la
  página va primero a la red (y trae la lista nueva) y sin red sale la guardada. "Instalar el juego" en el menú abre el
  panel: botón de instalar (Chrome, Edge), pasos del iPad y la barra de lo guardado (~240 MB). Una vez pedido, cada
  versión nueva se completa sola y se borra lo viejo. En el iPad la app de la pantalla de inicio NO ve la partida de
  Safari: el panel manda a sacar y traer la partida (traslado). Solo corre en el build, no en `vite` de desarrollo.
  Prueba: `npm run build`, `npx vite preview --config juego/vite.config.ts --port 4180` y `t790_instalar.cjs`
  (`ACTUALIZAR=1` arma otra versión en medio y revisa que se baje sola).
- **Artifact** (copia vieja, https://claude.ai/artifact/VHUF6kHA1Tt5VG7uGUDRBb): tiene tope de 256 MB y va por 252.
  Solo actualizar si Rick lo pide: `npm run build`, `python3 juego/hornear/publicar.py`,
  `python3 juego/herramientas/sync_artifact.py juego/dist <copia de lo publicado>` y publicar `publicar.html` con los
  archivos que cambiaron.

- **Fluidez del dibujo** (19 nov 2026, rama `fps`; el F3 de Rick: 4 a 6 mil llamadas por cuadro y 15 a 21 ms de JS del
  mundo a 1920 × 1007 en Lejos). Todo sale punto por punto igual salvo lo que se dice:
  - **Atlas en lienzo** (`aLienzo` en `motor/assets.ts`): en PC con tarjeta (`__gpu.ok`, sin táctil) cada atlas y cada
    relieve se pega una vez en un lienzo de la tarjeta. Dibujar desde el ImageBitmap era lo que encabezaba el F3 de Rick
    ("drawImage pantalla <- ImageBitmap 2044x1144", 1 a 3,5 ms por atlas). Si la tarjeta se reinicia se sueltan y se
    vuelven a bajar (`siSePierdeLaTarjeta`). `__atlasBitmap` lo apaga, `__atlasLienzo` lo fuerza en la nube.
  - **Piso en trozos** (`trozosPiso` en `escena.ts`): baldosas, matiz, detalles, roca y relleno se pintan una vez por trozo
    de unos 512 puntos de pantalla (con su relieve y alto si la luz avanzada está prendida) y se copian. Las baldosas vivas
    (agua, lava, pantano, fortaleza, pentagrama) guardan su fase y la siguiente se pinta antes. Solo a escala entera (PC
    nativo); si no, `pintarPiso` como siempre. El matiz, la roca y el relleno quedan a lo sumo medio punto corridos
    respecto de antes (ahora van pegados a las baldosas). `__sinTrozos` para comparar.
  - Objetos fuera de pantalla no se pintan (siguen pidiendo su atlas). Cuervos y hojas secas son un drawImage
    (`render/mapitas.ts`, a escala entera). La niebla de guerra, los aros del umbral y las líneas del arma viva van en un
    solo camino (`__sinLotes`). El terreno del minimapa se guarda en un lienzo y se rehace al explorar (`__sinTerreno`).
  - Teselas del clima: una por lienzo (rearmar la misma en el cuadro frenaba 11 ms en el cementerio) y la niebla se arma
    una sola vez. El fuego de Doom de cada fogata va en lienzos `willReadFrequently` (putImageData por cuadro).
  - Medidor F3: además el mundo por tramos (cámara, piso, suelo, lista, objetos, cuerpos, otros, efectos, luz, luzgpu,
    clima). `__rendFases.ligero(true)` mide sin el envoltorio de las llamadas.
  - Pruebas: `GPU=1 node juego/herramientas/t890_llamadas.cjs [zonas] [luz]` (con `GPU=1` el lienzo va acelerado por
    SwiftShader en el proceso de la GPU: el JS por cuadro se parece mucho al del PC de Rick; `CARAS=1` imprime el F3,
    `PELEA=24`, `ATLAS_LIENZO=1`) y `SOLO=1 node juego/herramientas/t891_igual.cjs [zonas] [luz]` (el mismo cuadro con lo
    de antes y lo nuevo, diferencia punto por punto; `FOTO=1` guarda el mapa de diferencias).
- **Memoria en el teléfono y el iPad** (Rick, 19 nov 2026: Safari del iPhone "A problem repeatedly occurred", la página
  muerta por memoria). Una zona cargaba de entrada todos los atlas de sus monstruos (con todas las acciones) y de todos sus
  objetos: 600 a 720 MB de imágenes decodificadas (las muertes nuevas sumaron 57 a 84). En táctil (`E.tactil`) ahora:
  `atlasZona` no carga los monstruos (salvo el jefe) ni los objetos a más de 40 casillas de la entrada (las piezas grandes,
  como la catedral, sí), al entrar se suelta todo lo que la zona nueva no usa (`liberarAtlas(atl, 0, 0)`) y `cuidarMemoria`
  (main.ts) suelta cada 1,5 s lo que no se dibujó en 4 s cuando se pasa de `TOPE_TACTIL_MB` (380, `__topeTactil`). Lo
  soltado vuelve del caché del navegador al dibujarse. Queda en unos 375 MB jugando y el pico al cambiar de zona en unos
  490 (antes 720). En PC nada cambia. Medir: `memoriaAtlas()` de `motor/assets.ts`.
- **Lienzos de trabajo en rueda** (`motor/lienzos.ts`): sombras, filos y destellos de golpe se arman cada uno en un lienzo
  distinto de una rueda de 160. Reusar un solo lienzo ya pegado en el mismo cuadro frena la tarjeta gráfica (Rick, 18 nov
  2026: se trancaba con muchos monstruos y bolas de fuego). No volver a un lienzo único. En la nube no se nota porque
  Chromium pinta sin tarjeta. Prueba de fluidez: `t860_fps.cjs [n] [zona]` (sirve para comparar y ver el perfil).

- **Medidor F3** (`nucleo/rendimiento.ts`, `window.__rend()`): fps, 1 % bajo, tiempo de JS por fase (`medir`: lógica,
  mundo, interfaz), luz avanzada, llamadas de dibujo, lienzo y la tarjeta que da Chrome. Si el JS es mucho menos que el
  cuadro, frena la tarjeta.

## Luz avanzada (la versión única desde el 18 nov 2026)

- Cada atlas trae sus gemelos `_n` (normales) y `_h` (altura) en `manifiesto.json` (`rel`). Se hornea con `RELIEVE=1`
  (todo el juego unas 2 h 15 min a 4 núcleos) y `atlas_webp.py` los pasa a WebP SIN pérdida (Rick, 18 nov 2026: no se
  baja calidad en nada). La lámpara del héroe también alumbra el relieve (solo suma luz, no hunde) y entran las 48 luces
  en pantalla más cercanas al centro.
- **Solo con tarjeta de verdad** (`infoGPU` en `luz_gpu.ts`, `window.__gpu`): WebGL por software (SwiftShader, llvmpipe,
  `failIfMajorPerformanceCaveat`) no la enciende: ahí corría a un cuadro cada 2 o 3 s (Rick, 19 nov 2026). Y una guardia
  (`vigilar`): más de 90 ms por cuadro sostenido 4 s con la luz encendida (sin contar mientras bajan atlas o relieves, `bajandoAlgo`) la apaga, guarda Clásica y avisa.
- `render/luz_gpu.ts`: el pase de WebGL. Opciones, Luz (Clásica o Avanzada), tecla L para comparar, `__lab` en las pruebas.
- Prueba: `URL=http://127.0.0.1:5191/ node juego/herramientas/t870_luz.cjs` (fotos en `/tmp/requiem-pruebas/luz`). En la
  nube Chromium pinta WebGL por software: los cuadros por segundo de ahí no dicen nada del PC de Rick.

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

## Objetos de Diablo 2 (29 nov 2026, rama `objetos-d2`)

Rick: sumar las mecánicas de objetos que Diablo 2 tiene y este juego no, con nombres y estética propios. Todo lo nuevo vive en
módulos propios y los archivos grandes solo llevan ganchos chicos: `juego/identificar.ts` (puro: lo usa heroe.ts),
`juego/objetos_d2.ts` (objetos nuevos, recetas, favores, lo que cae de más, tienda), `juego/objetos_d2_mundo.ts` (beber y tirar,
cofres con llave, la herida roja), `ui/objetos_d2_ui.ts` (paneles, identificar, momentos, mira, fichas), `ui/iconos_d2.ts` (los
íconos de pixel), `mundo/zona_secreta.ts` y `mundo/misiones_objetos.ts`. En la partida solo hay campos opcionales nuevos:
`identificado` (ya existía en el tipo), `contenido`, `cargas` y `forja` en el objeto, `favores` y `relicarioDado` en el héroe.

- **Sin identificar** (`__sinIdViejo`): lo raro, único, legendario y de conjunto que cae al mundo (todo pasa por `soltar`) cae
  con `identificado: false`; los premios de misión, la vidente y la tienda no. Un objeto guardado sin el campo está identificado.
  Se lee la base en el color de su rareza y "Sin identificar" en rojo, no se leen propiedades, puesto da solo la base (`efectivo`
  en `calcular`: el daño y la defensa de la base, sin propiedades, conjunto, elemento vivo ni efecto de legendaria), la etiqueta
  del piso dice la base (`nombreVisto`), se vende por la base (`precioVisto`), la ficha no compara y `cuantoMejora` da null (la
  casilla lleva un "?" de pixel en el lugar de la flecha). Se identifica con el **pergamino de identificar** (cae en la franja del
  pergamino de regreso y lo vende la curandera) o con el **tomo** (hasta 20 cargas, se carga soltándole pergaminos encima): clic
  derecho y clic en el objeto de la bolsa o del equipo, como en Diablo 2 (en el táctil, "Identificar" en la ficha y toque). El
  **sabio** de cada acto identifica todo gratis (`SABIO`: Odrán, el cartógrafo, Ixel, Hakon, Odrán, Sor Salitre, Mira). El
  momento: la casilla se enciende, se abre un aro con rayos de pixel, suena `identificar` (y la campana del único o el trueno del
  legendario) y el nombre sube en su color. `__momentoFijo` congela el momento para las capturas.
- **El Relicario de Santa Oria** (el cubo, `__relicarioViejo`): la cajita de plata donde los primeros hermanos guardaron las
  tenazas con que partieron la brasa. Lo da el encargo de Tomás (`m1_reliquia`, las dos opciones; `premio.relicario`) y, a una
  partida que ya lo había hecho, Tomás al hablarle. Objeto de bolsa 2 x 2 con `contenido`; clic derecho lo abre (rejilla de
  3 x 4 con la misma rejilla del baúl; clic derecho en la bolsa mete, en el relicario saca), "Fundir" y la lista de recetas con su
  ayuda al pasar el ratón. Al fundir, lo de adentro se achica al medio encendiéndose (0,7 s), fogonazo y sale lo nuevo; lo que no
  es receta sacude y no gasta nada. No se vende. Recetas (`transmutar`, solo con lo justo adentro; las pilas cuentan por su
  cantidad): 3 gemas iguales la calidad siguiente, 3 runas iguales la que sigue, un raro y 6 gemas otro raro de la misma base y
  nivel, un común sin huecos y 3 calaveras le abre 1 a lo que admita su base, 3 pociones de vida una de rejuvenecer (plena si las
  tres son mayores), 2 mágicos uno mágico nuevo, y la artesanía (común o mágico + gema + runa: `FORJAS`) con nombre propio y
  color cobre (`forja`, `COLOR_FORJA`): **Sangría del Penitente** (arma, rubí, Dra), **Vela de Santa Oria** (casco, zafiro, Esk),
  **Cilicio de los Cenicientos** (armadura, esmeralda, Quel) y **Muro del Claustro** (escudo, amatista, Hirn), con propiedades
  que crecen con el nivel y la calidad de la gema.
- **El Sueño de Vesperio** (nivel secreto, zona `zs_sueno`): la receta "La herida roja" (Ceniza del Pozo de la Abadesa, la
  Sombra seca del Rey de Khamer-Ul y el Diente de la Madre Ciénaga, más un pergamino de regreso) solo se funde en el Refugio y
  abre una herida roja que respira (una salida que se suma en la sesión a `j.zona.salidas`, se ve con el umbral carmesí de las
  guaridas; no se guarda: como en Diablo 2, dura la partida). Los trofeos los sueltan siempre esos tres jefes (`TROFEOS`). Adentro,
  la abadía que cae para siempre: el tema `abismo` (islas sobre la nada) con el damero de la nave, bancos, estatuas, campanas y la
  torre invertida (`VARIANTE_ZONA`), oscuridad roja y brasas, gente de la abadía (monjas huecas, penitentes, sin rostro, aparecidas,
  ahogados, cultistas) con densidad 2,2 (unos 50 cuerpos) y el que dirige el coro (`sacerdote_caido`) con la cara de Auren. Cada
  muerte tira un 40 % de botín de más. **Hay 98 zonas**: t370 y conectividad suman una (esperado).
- **Llaves y cofres con llave** (`__llavesViejas`): el cofre noble y los escondidos piden llave al abrirlos (se decide al abrir,
  `cofrePideLlave`: la generación no cambia, t1014 98 iguales). Sin llave avisa, suena `cerrado` y no se abre; con llave la gasta
  (`llave`). Las llaves se apilan de a 12, las vende la curandera y caen poco (1,2 % común, 5 campeón, 12 único, 35 % jefe).
- **Pociones especiales** (`__pocionesViejas`): antídoto (cura el veneno y da resistencia), deshielo (saca el frío y da
  resistencia), aguante (llama a `window.__aguanteSube?.(n)`, lo hace otra sesión) y dos frascos que se tiran: fuego (revienta y
  deja el piso ardiendo, el poder `bomba_ignea` del alquimista solo para el dibujo) y veneno (nube, `frasco_peste`). Tres tamaños
  por nivel. En la tienda y una de cada catorce pociones del botín (del mismo dado). Los frascos se tiran desde el cinturón con su
  tecla (al cursor, hasta 9 casillas) o con clic derecho en la bolsa: la bolsa se cierra y una mira de pixel espera el clic en el
  mundo (Esc la guarda). Las columnas del cinturón también pueden ser de estas pociones. Íconos: el motor 3D ya tenía antídoto,
  deshielo y aguante; los frascos, el relicario y los trofeos son pixel con el pintor de los íconos de habilidad
  (`iconos_d2.ts`), se ven encima de la casilla como el equipo de Thor.
- **Favores** (`__favoresViejos`): dos premios nuevos (`huecos` y `forjar`) que quedan guardados en `favores` y se cobran hablando
  con quien los dio (panel con lo que sirve de la bolsa y confirmación). Dos encargos cortos nuevos: **El yunque frío**
  (`m1o_yunque`, Brannoc, cazar a Gorm en las Galerías de la mina: forja una pieza común en rara) y **El taladro de Hassur**
  (`m2o_taladro`, Barzin, cazar a Hassur en las Ruinas del Sol: abre en una pieza todos los huecos que admite su base).
- Sonidos nuevos (síntesis en `audio/sonido.ts`): `identificar`, `transmutar`, `llave`, `cerrado`.
- Pruebas: `t1500_identificar.cjs` (soltar, no suma, mejora, precio, pergamino y tomo con el ratón de verdad, el sabio, el piso),
  `t1501_relicario.cjs` (cada receta, lo que no es receta, la herida, el Sueño, el trofeo, Tomás y los favores),
  `t1502_llaves_pociones.cjs` (tienda, pila de llaves, un cofre noble de la Cripta sin y con llave, las tres especiales, el frasco
  del cinturón y la mira contra zombis) y `npx tsx juego/herramientas/t1503_iconos_lab.mts && python3
  juego/herramientas/t1503_lamina.py` (los íconos sin servidor). Capturas y láminas en `/tmp/requiem-pruebas/objetos`.
- **Flojo**: los textos nuevos (nombres, lore, encargos, el Sueño y las frases de los sabios) esperan que Rick los lea. El Sueño
  ya tiene piezas propias y su población pareja con el coro junto a los bancos (ver "Flojo de contenido"). La herida ya se
  guarda en el héroe (campo opcional `herida`). El momento de identificar con el sabio va en fila sobre el centro (no sobre
  cada casilla). Nada se oyó con oídos humanos. (El frasco del cinturón en el táctil y los íconos 3D que tardaban: cerrado en
  «Lo flojo del táctil y la voz».)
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

## El B en el iPhone: la memoria (5 dic 2026, rama `movimiento`)

Rick: "/prueba/?modo=b no abre en el iPhone". Sin WebKit acá: medido en Chromium con la vista de un iPhone 13 acostado (844 x 390,
táctil, DPR 3) con `t3010_memoria_iphone.cjs`, por partes (atlas, relieves, lienzos vivos con los del iframe del 3D, ImageBitmap, pila
de JS, RSS de render y GPU). El RSS de Chromium en desarrollo trae 1 GB de base (Vite, el compositor por software): no sirve para
comparar con el iPhone; vale la suma de lo propio (imágenes + lienzos + pila). Referencia: en noviembre Safari mataba el modo de siempre
con 600 a 720 MB de imágenes (un proceso de unos 1.000 a 1.100 MB); la meta es imágenes bajo 400 MB andando y 500 de pico.

- **Las causas**: (1) **al abrir**, `cargarBase` bajaba de una los atlas de reposo y golpe de las 8 clases: en el B son 2048 x 2048 y
  cada clase trae 3 o 4, **772 MB de imágenes antes de la portada** (el modo de siempre, 373). Eso solo ya mata un iPhone: es el "no
  abre". (2) Con la luz avanzada (el iPhone tiene tarjeta: `infoGPU` la enciende) los relieves `_n` y `_h` **no se soltaban nunca** ni
  contaban en el tope: 1.056 MB en tres zonas (también en el modo de siempre, 808). (3) El pintor del 3D guardaba todo lo pintado
  copiado en la pila mientras pintaba y lo clonaba entero cada 12 juegos: la pila llegaba a 800 MB al terminar. (4) El iframe del 3D
  (three.js, los modelos, WebGL) quedaba abierto para siempre. (5) Los lienzos de trabajo y los trozos del piso solo crecían.
- **Lo que se hizo, solo en el teléfono** (`motor/memoria_tactil.ts`: `esTelefono` = puntero grueso al cargar o iOS; un PC con
  pantalla táctil no lo es; **`__memoriaTactilVieja` vuelve a todo lo de antes**):
  - Al abrir: solo los pisos y el reposo de la clase del último héroe (lo demás baja al dibujarse o al entrar a la zona).
  - `liberarAtlas(..., conRel)`: el tope (`TOPE_IMAGENES_MB` 400, `__topeImagenes`) cuenta los relieves; un relieve se va con su atlas
    o si no se dibujó en 4 s (`relUsado`). Al entrar a una zona se va todo lo que esa zona no usa.
  - Al entrar a una zona no bajan de entrada los íconos de armas del piso (83 MB) ni los cuerpos de las invocaciones si la clase no
    invoca (nigromante, druida y cazadora sí).
  - El pintor del 3D (`motor/pintor_b.ts`): cada lienzo que pinta se copia exacto a uno de la página y la hoja a un arreglo de la
    página (un objeto del iframe guardado en el juego mantiene viva toda su página: 140 MB que no bajaban); la página se suelta si nadie
    pinta en 30 s (`__pintorBQueda`, `__pintorBOcioso`; antes suelta su WebGL, `__soltarGL` en pintar_b.html) y se vuelve a abrir sola.
    En pintor.ts (líneas `/*sin huella*/`, no repinta a nadie) cada juego pintado se guarda en su propio registro apenas sale
    (`clave§acc/dir`, la clave lleva la lista `__trozos`) y se lee con un cursor de a uno (`expandir`). El héroe horneado no calienta el
    3D al entrar.
  - Los lienzos de trabajo (`motor/lienzos.ts`) que son 4 veces más grandes que el pedido vuelven al tamaño del pedido; los trozos del
    piso: los que se ven, su anillo y 6 más (antes 48 o más, con la luz avanzada tres lienzos de 1 MB cada uno).
- **Falla con gracia**: sin importmap (Safari anterior a 16.4) o sin WebGL el 3D no arranca (`__pintorBMuerto` dice por qué) y el héroe
  queda con lo horneado del diseño, sin «Forjando» para siempre; si el módulo del 3D falla al cargar se sabe enseguida (`__falloB`),
  no a los 3 minutos. **Informe en pantalla** (`nucleo/fallos_pantalla.ts`, solo teléfono, `__sinAvisoFallos`): los errores que se
  escapan van a `marca.fallos` y a un recuadro arriba con la versión, para sacarle foto; cada 5 s se anota la memoria (`marca.memoria`)
  y una marca de abierto (`marca.viva`) que se borra al cerrar o esconder la página: si al abrir sigue ahí, avisa "La última vez el juego
  se cerró de golpe" con la última foto de la memoria. Nada de la partida cambia.
- **Compatibilidad de iOS**: el juego compila a es2022 (await de arriba: iOS 15), sin OffscreenCanvas, sin opciones de
  createImageBitmap, IndexedDB solo en la página. El 3D pide importmap (16.4) y WebGL (three r160 todavía acepta WebGL 1).
- **Medidas** (B, templario nivel 30; `est` = imágenes + lienzos + pila):
  - Al abrir: imágenes 772 a 97 MB.
  - Sin luz avanzada, 5 zonas, cambio de equipo pintado entero y 10 min jugando (`b_antes`, `b_ahora`, `b_ahora3`): pila máxima 798 a
    270 a 400 MB (sin la copia de lo pintado), el iframe se suelta 30 s después de terminar y la pila baja a 230 a 240 (antes quedaba en
    290 a 300 aunque terminara), est andando de 950 a 1.225 a unos 850 a 950 (las Llanuras, con el demonio alado, 1.050 a 1.200).
  - Ojo, arreglado en el camino: la primera versión soltaba el iframe a mitad de pintar y lo que faltaba salía vacío (lienzos de 300 x
    150); ahora no se suelta mientras pinta el héroe, las poses o la carrera (`__pintandoB`) y si igual pasa vuelve a abrirlo y repite el
    cuadro. El vacío es de 1 x 1.
  - Con la luz avanzada (`IPHONE_GPU=1` finge la tarjeta del iPhone; `bgpu1`, `bgpu_ahora`): relieves 1.056 MB y creciendo a 450 a 570
    acotados; imágenes andando unos 650 a 900.
  - En el PC nada cambia (todo mira `memoriaJusta`): t891 en el PC con `ANTES=__memoriaTactilVieja` da la misma diferencia que pintar
    dos veces lo mismo (el B no sale idéntico ni contra sí mismo cuadro a cuadro), y t3011 confirma que en el PC no sale el recuadro.
  - Pasaron tsc, t500, t1001, t440, t450, t2100 movil (actual y B; una corrida del B falló una vez el cuerpo caído y pasó en las tres
    siguientes, también con `__memoriaTactilVieja`) y t3011.
- **Reempaque por rumbo** (6 dic 2026, `juego/herramientas/b3d/reempacar_b.py`): en la pelea grande con cuerpos grandes del B lo que se
  dibujaba en 4 s pasaba de 600 MB porque los atlas mezclaban los cuadros por alto (el demonio alado caminando hacia un lado tocaba 6 de
  sus 23 atlas). El reempaque recorta cada cuadro (color, `_n`, `_h`) del atlas YA DECODIFICADO y lo pega agrupado por rumbo, sin pérdida
  (`exact`): no vuelve a hornear ni a comprimir con pérdida, así cada cuadro decodificado sale idéntico, también el relieve que antes iba
  con pérdida. 67 cuerpos de más de un atlas; los de uno quedan como estaban. Se arma en `mov/b_nuevo` y se cambia de golpe (`CAMBIAR=1`,
  renameat2 con intercambio). **El paquete pasó de 689 a 2.764 MB**: el color baja de 180 a 173, pero el relieve con pérdida guardado
  sin pérdida sube de 502 a 2.584 (el ruido de la compresión no se comprime). `t3012_reempaque_igual.cjs <antes> <ahora> [cuerpos]`
  compara en Chromium de PC, por el mismo camino del juego, cada cuadro de color y relieve: 9.216 cuadros (templario, berserker, demonio
  alado, Rey de Escarcha, Aun-Saar, ogro, esqueleto) x 3, 0 distintos. t3010 en el iPhone emulado, pelea con unos 10 demonios alados en
  las Llanuras y 10 min jugando (`pack_viejo`, `pack_nuevo`): atlas en las Llanuras mediana 615 a 437 MB, p90 663 a 577; en las demás zonas
  igual (unos 395); el pico al entrar a la zona sigue en unos 700 (lo que baja de una al entrar). `AGRUPAR_B=rumbo` en empacar_b.py hace
  lo mismo al empacar de cero (ahí el relieve sí vuelve a comprimirse con pérdida y cambia un poco). El paquete de antes quedó en
  `/tmp/requiem-pruebas/b_viejo_iphone` (fuera del repo).
- **Lo que queda pesado**: (1) el pico al entrar a una zona grande y el peso del paquete (2,8 GB: más descarga y más repositorio).
  (2) Con la luz avanzada encendida el B pide el triple de imágenes; si el iPhone se cierra, la luz Clásica es la salida. (3) Los
  ~6.000 lienzos del héroe pintado (114 MB) cuentan en el tope de lienzos de iOS (un cuarto de la RAM en iOS nuevos, 384 MB en viejos).
- Pruebas: `t3010_memoria_iphone.cjs <et> [b|actual]` (`ZONAS`, `EQUIPO`, `LARGA`, `IPHONE_GPU=1`, `BANDERAS=__memoriaTactilVieja` el
  antes, `PC=1`; curvas en `/tmp/requiem-pruebas/iphone/<et>.json`) y `t3011_fallo_iphone.cjs` (sin importmap, error suelto, cierre de
  golpe, nada en el PC). Nada se probó en un iPhone de verdad.
- **Medidas** (5 dic 2026, en la nube cargada, modo B comprobado en cada cuadro por t2976, la cazadora pintada por el 3D con el mismo
  equipo de `equipo.json` antes y después; peor cuadro de puntos casi blancos, héroe / blanco). PC, antes y ahora: Andanada 10,8 / 10,7
  a 0,1 / 1,4; Ira del cielo 8,0 / 11,2 a 5,1 a 6,1 / 2,2; Jabalina de rayo 4,4 / 14,0 a 1,1 / 1,3; Flecha helada 5,0 / 1,6 a 1,0 /
  1,2; Pilar de chispas 1,7 / 7,6 a 2,1 / 1,9; Racimo 1,3 / 5,5 a 0,4 / 1,0; Savia 4,0 / 0 a 2,7 / 0; Cacería 2,8 / 0 a 5,0 / 0,1 (los
  anillos del cuerno a sus pies); el resto bajo 3 / 2. Pasan de 6 solo los de fuego, por la regla del fuego de Doom: Mina 3,4 / 39,6 a
  3,4 / 27,0 (la Combustión de la casa), Coto 1,4 / 8,4 a 1,0 / 11,5, Cometa 1,4 / 4,2 a 1,2 / 6,5. Teléfono: todos bajo 6 menos la
  Mina (30,4 sobre el blanco) y la Jabalina (6,3 sobre el blanco un cuadro). Costo (ms de JS por cuadro de este módulo, el poder cada
  1,6 s, encimados los que duran más): casi todos 0,05 a 0,7; Andanada 0,45 a 0,98, Cometa 0,66 (con las manchas horneadas a quintos;
  antes 0,9 a 2), Cielo de astas 1,2 a 1,3 con dos encimados (unos 0,6 uno solo), Cielo de halcones 0,5 a 0,7 con 48 halcones (en la
  corrida de `COSTO=1`, con la máquina cargada, 2,2). Táctil: la mitad de partículas, la lluvia a la mitad.
- Archivos en `/tmp/requiem-pruebas/cazadora/`: `lamina_pc_{1..4}.png` y `lamina_movil_{1..4}.png` (antes a la izquierda),
  `cerca_pc.png` (Cometa, Cielo de astas, Racimo, Coto, Cacería y Picada al doble), `blanco_*.txt`, `costo.txt`, `combo_ahora.mp4`.
- Pasaron: tsc, t223 cazadora (23, 0 malos), t440, t450, t500, t1001 y t760 cazadora (23, sin errores).
- **Flojo**: en el B la pose de tensar lleva el arco alto y algo atrás, así que la flecha encajada sale de la mano de adelante y no
  siempre de la cuerda (la pose no se puede cambiar sin hornear). A la escala del juego la certera, la de rastro y la helada se leen
  más finas que el fogonazo de antes (son flechas, no bolas de luz): de cerca se ven mucho mejor, de lejos menos llamativas. La cabeza
  del halcón es chica, el cepo se lee algo como una reja. El destello blanco teñido del zombi golpeado y el reventón rojo de la
  sangre son de antes. La Ira del cielo queda en el borde (5 a 6 % un cuadro). Los sonidos son de la casa y nadie los oyó; nada se
  miró con tarjeta de verdad ni en un teléfono de verdad.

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

## La ficha larga del objeto (6 dic 2026, rama `movimiento`)

Rick (iPhone acostado y PC): con un raro, único, legendario o de conjunto lleno de afijos, huecos, bonos y la comparación, la ficha
crecía más que la pantalla y los botones (Equipar, Vender, Mover...) quedaban fuera: no se podía equipar ni vender. Nada se guarda.
`__fichaSinScroll` vuelve a todo lo de antes.

- **Táctil** (`armarFicha`, `entradaFicha`, `dibujarFicha` en `ui/juego_ui.ts`): si entra, sale igual que antes. Si no, la ficha mide
  lo que da la pantalla (8 de margen), los botones quedan fijos (en columna abajo a la derecha si la pantalla es apaisada, en filas
  abajo si no) y siempre de 44 pt, la comparación va en una segunda columna si hay ancho, y el texto se desliza con el dedo (con
  inercia) o la rueda, con barra de latón y velo en los cantos (`ui/ficha_scroll.ts`: `deslizar`, `marcoDesliz`; el estado vive en
  `window.__deslizEstados`). Nuevo: tocar lo puesto con la mano vacía abre su ficha (Quitar, Mover; antes lo levantaba sin poder
  leerlo), tocar algo del baúl abre la suya (A la bolsa, Mover) y con el baúl abierto la ficha de la bolsa trae «Al baúl».
- **PC** (`tooltip` y `tooltipLargo` en `ui/comun.ts`): si no entra, la comparación va al lado, lo que hace el clic (precio, vender,
  equipar) va en un pie fijo abajo y lo demás se desliza con la rueda con el puntero sobre el objeto (dice «Rueda del ratón: ver
  más»). Va al costado del objeto. Ojo, de antes: `ui.encima` guarda la posición en puntos del panel, no de la pantalla, así que el
  tooltip de lo del panel derecho sale del lado izquierdo de la pantalla (así era también el corto).
- Ganchos: `__fichaGeo()`, `__ficha()`, `__desliz(id)` ('ficha' o 'tooltip'), `__tooltipGeo`. Prueba: `t3030_ficha_larga.cjs
  [movil|ipad|pc|pc1080]` (`ANTES=1` las fotos de antes), capturas en `/tmp/requiem-pruebas/ficha_larga/<vista>/{antes,ahora}`.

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

## Revisión de armas y armaduras en el B (6 dic 2026, rama `movimiento`)

- Armas vivas: en reposo la escarcha, el rayo y la luz eran finos y casi no se veían. Ahora resplandor más ancho, cristales más
  largos, más arcos que saltan y runas siempre encendidas (`mas` en `armaViva`, `__armaVivaSuave` lo de antes). Mirado con
  `t870_armas_vivas.cjs templario espada,maza` y `cazadora arco` (láminas con `t870_lamina.py hoja`).
- Las seis armas del templario (`t2951_templario_armas.cjs`) y el equipo por nivel de las ocho clases (`t2951_equipo_niveles.cjs`)
  se ven puestos en el mundo y en el muñeco. Ojo: esa última prueba marca FALLA "mundo: muneco:" en todos porque espera
  `muneco21` y lee los ganchos antes de tiempo: es de la prueba (las capturas salen bien). Falta arreglarla.
- Flojo sin tocar: los números de daño se enciman sobre el héroe en peleas grandes, las Dunas van muy cargadas y la nube de la
  Tempestad llueve bajo techo. Nadie lo probó en un iPhone ni en un PC con tarjeta de verdad, ni oyó los sonidos.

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

## Imagen de cine en WebGL (12 dic 2026, rama `movimiento`)

Rick pidió llevar el juego "a un nivel visual increíble, que supere a Diablo 2" y aprobó una prueba de concepto en el Refugio y el
Páramo para comparar en su iPhone. No se reescribe el motor: el mundo se sigue pintando en Canvas 2D y encima va una tubería de la
tarjeta (WebGL2). **Por omisión queda la imagen Clásica**: Opciones, Imagen (Clásica / Cine), guarda el campo opcional
`opciones.imagen` ('cine' o 'clasica'); `?gl=1` (o `?gl=0`) en la dirección manda sobre la opción, `window.__cine` (true o false)
sobre todo (pruebas). Sin WebGL2 la llave dice "Sin WebGL2" y todo sale como siempre.

- **Dónde**: `render/cine_gl.ts` (`aplicarCine`, `cineActivo`, `fijarImagen`, `PELIS`, `armarLut`), el gancho en `dibujarMundo` de
  `escena.ts` (`conCine`: con Cine, `dibujarLuz(j, t, true)` no echa la oscuridad ni el tinte 2D, deja la niebla de guerra y el
  fogonazo; los arcos de rayo se pintan antes del pase para que brillen; si el pase falla, vuelve la oscuridad de siempre) y
  `relieveCine()` en `luz_gpu.ts` (la Cine toma el relieve del cuadro en vez del pase de la luz avanzada). En las películas
  (`camCine`) no corre. Todo lo de después del mundo (barras, números, frases, etiquetas, `dibujarArriba`, el HUD, los paneles) va
  encima, intacto: el pase copia el lienzo al terminar el mundo.
- **Los pases** (`aplicarCine`): (1) la **luz por punto del mundo** (`FS_LUZ`, una textura del tamaño del mundo visible, en el
  teléfono 9 a 16 veces menos puntos que la pantalla, con dos salidas): cada luz de `luces.ts` multiplica el color del dibujo con su
  color y cae con la distancia (la antorcha del héroe más pareja, lo que él lleva encima a 0,45); con la Luz avanzada encendida usa
  las normales y la altura del relieve y echa la sombra de lo alto marchando hacia cada luz (en PC; **en el teléfono nunca**: son 19
  MB más), sin relieve la normal sale del brillo del dibujo, suave; con lluvia cada luz deja su estela en el piso mojado, más en los
  charcos. Cada pixel del dibujo lleva una sola luz: los bordes siguen nítidos. (2) **Atmósfera** a 1/2 o 1/4: niebla de dos capas
  anclada al mundo que deriva con el viento; cada fuente la enciende **al tamaño de la fuente** (`la`, de la llama, no del alcance de
  su luz: una vela de alcance largo no arma una nube) con haces anchos que solo se ven dentro de la niebla y que corta lo que tapa el
  fuego; la antorcha del héroe y lo que él lleva no la encienden. (3) **Motas** de polvo y ceniza a un punto del mundo que se ven al
  cruzar la luz. (4) **Lluvia que brilla**: gotas de un punto, en la diagonal de la lluvia del juego, que solo se ven en el aire que
  alumbra un fuego. (5) **Resplandor** a 1/4 (1/8 en calidad baja) solo de lo que emite (claro y con color, el canal emisivo del
  relieve), mezclado en pantalla y no sumado. (6) **La película**: tabla de color de 32³ por zona (`PELIS`: `refugio` cálido y sucio,
  `paramo` frío y húmedo con los cálidos que cortan, `base`, `hondo`; contraste solo arriba del medio, para no hundir lo oscuro), la
  luna de cada zona, la viñeta y una trama Bayer al punto del mundo. Lo lejos de todo fuego se lee **al menos como en la Clásica**
  (`amb` por zona): el contraste lo dan los fuegos.
- **Calidad**: 0 a 3 (`CAL`); el teléfono arranca en 1. La guardia (`vigilar`, rehecha el 25 dic) **nunca la apaga**: por debajo de 24
  cuadros por segundo 4 s seguidos prueba un escalón menos y, si no mejora un 12 %, vuelve al de antes y no insiste
  (`__cineGuardiaVieja` la de antes, que a 30 parejos la apagaba a los 10 s; `t5440_cine_queda.cjs`). Banderas: `__cineCalidad`, `__cineSinGuardia`, `__cineSinRelieve`,
  `__cineRelieveTel`, `__cineSinSombras`, `__cineNiebla`, `__cineBloom`, `__cineAtm`, `__cineMotas`, `__cineMoja`, `__cineLluvia`,
  `__cineAmb`, `__cinePseudo`, `__cinePeli`; `__cineGL` el estado y `__memoriaCine()` los MB de la tarjeta.
- **La Luz avanzada vieja en el iPhone**: su relieve pide 450 a 570 MB más de imágenes en el B (ver "El B en el iPhone"): por eso
  la Cine anda sin relieve en el teléfono.
- **Pruebas**: `t3200_cine_gl.cjs <etiqueta> [pc|movil] [refugio,paramo,pelea]` (la misma escena en Clásica y Cine con el juego casi
  quieto, `COSTO=1` mide 90 cuadros por modo, `GPU=1`), láminas lado a lado en `/tmp/requiem-pruebas/cine_gl/<etiqueta>/*_lado.png`
  (con `scratchpad/lado.py`); `t3201_cine_igual.cjs <etiqueta> [vista]` saca cuadros con `__cine=false` para comparar contra el
  código de antes.
- **Medidas** (12 dic 2026, en la nube, `scratchpad/medir.py` sobre las láminas de `e2`, el mismo cuadro con el juego casi quieto;
  "lejos" es la mitad más oscura del mundo en la Clásica: lo que no alumbra ningún fuego), Clásica a Cine: brillo medio de lo lejos
  PC Refugio 25,8 a 38,5, Páramo 17,3 a 28,5, pelea 17,4 a 28,8; teléfono Refugio 27,3 a 46,8, Páramo 25,5 a 48,3, pelea 29,1 a 37,9;
  contraste (desvío) de lo lejos igual o más en todas (PC 7 a 10 a 13, teléfono 10 a 11 a 14 a 43). La interfaz no pasa por el pase
  (el registro, el HUD y los números salen iguales; la diferencia de la franja de abajo es el mundo que se ve entre las piezas del HUD).
- **Costo, honesto**: en la nube no hay tarjeta y SwiftShader corre el WebGL por CPU: el pase cuesta 60 a 100 ms en el teléfono
  emulado (DPR 1) y 110 a 190 en PC 720 (90 cuadros, `COSTO=1`, el cuadro de 17 a 100 ms). Eso no dice nada del iPhone. Por conteo:
  la luz va por punto del mundo (0,15 a 0,3 MP con 24 luces como mucho), la niebla a la mitad (0,6 MP), el resplandor a un cuarto;
  en resolución entera solo el pase final, que no recorre luces. Memoria (`__memoriaCine`): 14 MB en el teléfono emulado y 26 MB en
  PC 720; en un iPhone a DPR 3 (2,4 MP) la cuenta da unos 33 MB (el lienzo del WebGL, el cuadro subido, la niebla, el resplandor y la
  luz), sin relieve.
- Pasaron tsc, t440, t450, t500, t1001, t650_zoom y t1102 movil (32 toques de Opciones, todos de 44 pt o más; la llave cabe en la
  rejilla). t2100 movil dio una vez "FALLAN 1: la mira con «Tirar» al más cercano" en la corrida entera; la parte de frascos sola
  pasó con el código nuevo y con el de antes (es de la prueba, no de esto).
- **Flojo**: nada se miró en un iPhone ni con tarjeta de verdad. Con la llave en Clásica el camino es el de siempre por construcción
  (`dibujarLuz(j, t, false)`, los arcos y `aplicarLuzGPU` como antes), pero la comparación cuadro a cuadro contra el código de antes
  no se pudo (`t3201` crea un héroe nuevo por corrida y el adorno de la zona sale otro: 42 a 72 % de puntos distintos entre corridas,
  0 % dentro de la misma). Los haces en la niebla se ven junto a los fuegos fuertes pero son suaves; la lluvia que brilla es
  procedural (no las gotas del juego encendidas). La sombra de lo alto sobre el relieve (PC con Luz avanzada) no se miró en lámina.
  El Refugio en Cine queda más claro que en Clásica (a propósito: Rick pidió que nada se lea peor), pierde algo de penumbra.
  Láminas: `/tmp/requiem-pruebas/cine_gl/e2/{pc,movil}_{refugio,paramo,pelea_fuego,pelea_rayo}_lado.png` (Clásica a la izquierda).

## El sitio en Cloudflare (12 dic 2026, rama `movimiento`)

GitHub Pages ya no aguanta el peso (2,45 GB contra su tope de 1 GB: la mitad de los despliegues fallaban). El sitio se arma en Cloudflare
(Workers con archivos estáticos, proyecto `requiem-de-ceniza`, creado por Rick desde el panel, **rama de producción `movimiento`**,
sin builds de vista previa): `wrangler.jsonc` sirve `dist-cf`, y `npm run build:cloudflare` (`juego/herramientas/cloudflare_build.sh`)
arma el juego de siempre en la raíz y la prueba de movimiento en `/prueba/`, como en GitHub Pages (la prueba lee sus atlas por
`../assets/`). Medido: 5690 archivos, 3,1 GB, ningún archivo pasa de 12 MB. `.node-version` pide Node 22. Se publica solo con cada push
a `movimiento`. Pendiente de confirmar en el primer build: que Cloudflare acepte los 3,1 GB y que no se corte por tiempo. GitHub Pages
queda de respaldo. Desde las sesiones de Claude no hay acceso a la cuenta de Cloudflare: el estado del build se ve en los checks del commit.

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

## Matriz del equipo en el modo B (13 dic 2026, rama `matriz-equipo-b`)

Rick: que todas las armas y armaduras se vean bien en el modo B, en todas las clases. `t3300_matriz_b.cjs <etiqueta> [grupos] [solo]` pone
cada base que cae (armas, izquierda, pecho, casco, guantes, botas, cinto y los únicos) en varias clases y la pinta con el mismo camino del
juego (`equipoParaB` + `cuerpoDe` + `pintarSueltoB`): quieto de frente, el golpe y quieto de espaldas. 2.104 celdas en unos 14 min (la página
se reabre cada 200 por memoria). El uid de cada pieza es fijo por celda (el traje sale del uid). Láminas: `t3300_matriz_lamina.py <et>
[grupos] [antes]` (una celda por equipo distinto) y `t3300_matriz_catalogo.py <et> [clase] [tipos] [antes]` (las 469 armas distintas que
pinta el 3D). Salida en `/tmp/requiem-pruebas/matriz_b`.
- Arreglado: el acero elemental del arsenal de fuego, sangre y veneno se leía como un palo pardo de madera en el golpe (`b_ar_*` en
  materiales.json y datos_b.mts, `__arsenalBViejo`); las calzas de cuero de un traje se confundían con la piel (`b_cuero_calzas`,
  `__calzasPiel`); las garras no se veían (tres hojas del puño, `__garrasDedos` en la página); la hoz era el garfio de abordaje de asta larga
  (`__hozGarfio`); el talismán y el casco de calavera eran un disco y un gorro lisos (`__calaveraLisa`). `REV_B` pasó a r4.
- Sin arreglar (no es del B): los cascos míticos (coloso, máscara de estatua, cornamentas) salen como gorro de cuero teñido porque
  `equipoVisual` les da `linea: 'cuero'`; las diademas y aros salen como corona de oro, los orbes todos `magia` y los libros `madera`. Es lo
  que da el ícono, y la regla es que lo puesto sea lo del ícono. Con arco, ballesta o báculo el berserker golpea con la receta de su clase
  (lo agita como un hacha): las recetas del B son por clase, no por arma.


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

## Rendimiento: corrida y arreglos (22 dic 2026)

Rick pidió una corrida de rendimiento y arreglar lo que trabe. Medido en la nube (sin tarjeta: valen los tiempos de JS y los congelones, no
los cuadros por segundo), modo B, PC y teléfono, 6 zonas, quieto y con 20 enemigos. La lógica (0,2 a 2,2 ms) y la interfaz están bien; lo
que pesa en pelea es dibujar los cuerpos (20 a 60 ms del mundo con 20 enemigos, 127 con Ozmaren en el teléfono).

- **Velo de sangre** (`ui/horror.ts`, `veloSangre` en `catalogo/horror.ts`): se armaba entero la primera vez que la vida bajaba de 40, 25
  y 12 % (0,1, 0,36 y 0,59 s parado; con el procesador 3 veces más lento 0,4, 1,2 y 2 s). Ahora se arma de a 4 filas por cuadro desde
  que se entra al juego (1,5 ms por cuadro, 6 si ya hace falta) y mientras no está va solo el latido rojo. `veloSangre` acepta `parte`
  (filas y0 a y1) y salta los chorreados lejanos: da los mismos puntos (0 distintos, entero y por partes). `__veloViejo` lo de antes.
- **`defPorId` en `zona.ts`**: 47 `REGISTRO.find` por id (uno sin caché por objeto en `plano`) pasan a un índice. Las 98 zonas salen
  iguales (t1014 con una comprobación contra `find` en cada consulta). Generar 8 zonas: 2063 a 1345 ms (Ruinas 667 a 166).
- **Ahorro automático** (`nucleo/calidad.ts`): en táctil, con más de 40 ms por cuadro durante 3 s, los enemigos comunes echan una sola
  sombra y reciben el filo de una luz (escalón 1), y si sigue, van sin filo ni realce (escalón 2). Vuelve solo cuando el cuadro baja de
  22 ms, cada vez con más espera. Héroe, aliados, élites y jefes no pierden nada. En la nube, cuerpos 17,6 a 13 a 9,6 ms. `__ahorroFijo`
  lo apaga, `__ahorroNivel` lo fija, `__ahorroAuto` lo enciende en PC, `__ahorro()` lo lee.
- Herramientas (scratchpad de la sesión, no se suben): `perf.cjs` (tabla por zona), `prof.cjs` y `evento.cjs` (perfil de CPU con quién
  llama), `sesion.cjs` (sesión jugada con el procesador frenado y cada cuadro largo), `ahorro.cjs`.
- Ojo: en el perfil de la nube aparece un `save` de 7 ms en el realce de `dibujarEnt0`: es el vaciado de la cola de dibujo por software
  (dos veces por cuadro, en la operación que toque), no es del código.
- Pasaron tsc, t1014 (98 iguales), t500, t440 y t450. Flojo: nada medido en un iPhone de verdad; el costo de fondo de los cuerpos sigue
  (cada cuerpo son 4 a 6 dibujos); generar la zona sigue en el hilo principal (0,1 a 0,3 s en PC) durante la pantalla de carga.

## Rendimiento, segunda pasada (23 dic 2026)

Rick: "¿Viste algo más? Revisa muy bien". Lo que salió jugando una sesión con el perfilador (herramientas en el scratchpad, no se suben).

- **Íconos 3D de los objetos en un obrero** (`ui/iconos.worker.ts`, cola en `ui/comun.ts`: `pedirIcono`, `estadoIconos`; `__iconosSinHilo`
  vuelve a pintarlos en el hilo principal). Antes cada ícono nuevo se pintaba en el hilo del juego (26 a 140 ms cada uno): abrir la bolsa
  daba cuadros de 200 a 350 ms y uno de 1,2 s, y el precalentado tironeaba en el pueblo. El obrero no ve los materiales registrados en el
  hilo principal: recrea los tintes por su nombre. Devuelve una COPIA del raster (transferir el del caché del motor lo dejaba suelto).
  Comparado punto por punto con el pintado de antes: 30 iguales, 0 distintos.
- **El panel del inventario se calienta aparte** (`calentarInventario` y `datosInv` en `ui/juego_ui.ts`, cada 2 s desde `precalentarHeroe`):
  el obrero corre `panelInventario` con lo que lleva el héroe y manda las entradas nuevas de `cacheIconos3D` (iconos3d.ts) y `cacheArmas3D`
  (hud.ts). Al abrir, si todavía no está caliente, se ve el panel anterior hasta 1,5 s (o el marco vacío) y después se pinta como siempre.
  Con 6 s de ventaja el peor cuadro al abrir quedó en 133 a 167 ms (en la nube); abriéndola a los 0,6 s de cargar todavía sale uno de 850 ms.
- **El pintor B cede en pelea** (`motor/pintor.ts`, línea `/*sin huella*/`; `__pintorSinPelea` lo de antes): `danar` anota `__peleaT` y, durante
  1,5 s después de un golpe, el pintor espera más entre cuadro y cuadro. No se midió cuánto baja el tirón: se dejó porque no cuesta nada.
- Ojo: exportar los cachés tocó `iconos3d.ts` y `hud.ts` del motor: cambia `__PINTOR__` y los héroes con equipo se repintan solos una vez.
- **Memoria**: 12 visitas a zonas, el montón de JS va de 145 a 163 MB pero el muestreo solo retiene 1,7 MB entre vueltas: no hay fuga que
  importe. `zonasVivas` no tiene tope (a propósito: la zona visitada queda como estaba).
- **No son errores**: en la nube el `save`, el `restore` y algún `drawImage` salen con 5 a 10 ms en el perfil: es la cola de pintura por
  software que se vacía ahí, no el código.
- **Sin hacer**: `detalleBaldosa` pide unos 97 ms de lienzos al entrar a las Ruinas, la basura de entrar a una zona (unos 150 ms), generar
  la zona sigue en el hilo principal (0,8 a 2 s con la pantalla de carga) y el costo base de cada cuerpo (4 a 6 dibujos: bajarlo cambia
  cómo se ve, se le muestra a Rick antes). Nada de esto se midió en un iPhone de verdad.
- **Tercera vuelta (23 dic)**: el primer cuadro del mundo de una zona nueva se pinta dos veces escondido debajo de la pantalla del viaje
  (`calentarMundo` en `irAZona` y en el caso `'zona'` del cuadro, `__sinCalentarMundo` lo de antes, `__mundoCalentado` cuenta). Peor cuadro de
  los 2 s después de la carga, antes y ahora (nube): teléfono Ruinas 200 a 117 ms, Cripta 167 a 83, Selva 183 a 133, Páramo igual (250 a 267:
  es la primera zona, ahí pesa el HUD y el pintor); PC 300 a 183, 283 a 100, 333 a 217 y 367 a 283. Vuelto a medir, generar la zona ya son
  unos 300 ms (con `defPorId`) y `detalleBaldosa` salió de los primeros: no se pasó a un obrero. Sigue sin hacer el costo base de cada cuerpo.

## La forja del B: el arma con la forma de su nivel (23 dic 2026)

Rick: "¿crees poder mejorar las armas y las habilidades?", vio la muestra y dijo "haz todo". Al 3D del B le llegaban el nivel del arsenal
(`arma.nivel` 1 a 5) y el elemento (`arma.encanto`) y los ignoraba: una común y una mítica eran el mismo palo con otro color.
**`__armasSinForja`** (desde el arranque) vuelve a lo de antes.

- **Dónde**: `forjaB` y `garrasForjaB` en `herramientas/b3d/pintar_b.html` (copiar siempre a `public_prueba/mov/b3d/`, donde solo cambia el
  importmap), que `armaGeo` y `armar` llaman si el arma es de un héroe y trae `nivel`. `EL_B` da el material que alumbra y el segundo metal de
  cada elemento. `cintaB` es la hoja facetada (dos bordes y un lomo), `cantoB` su filo, que lleva el color del elemento desde el nivel 2.
- **Criterio**: cada nivel cambia la SILUETA (se piensa a 96 puntos, nada de menos de 2): 1 tosca, 2 templada, 3 con oro y gema, 4 con el metal
  del elemento, púas y vena encendida, 5 con hueso, cuernos y calavera. Todas las familias: espada, estoque, mandoble, cimitarra, katana, daga, katar, hachas,
  maza, lucero, martillo, mangual, lanza, tridente, jabalina, alabarda, guadaña, hoz, arcos, ballesta, báculos, varita, orbe, cetro,
  frascos, garras y cestos (en las dos manos si la izquierda está libre). La hoja va algo girada en el puño (la tabla junto a la llamada en
  `armaGeo`): de canto a la cámara no se veía en el golpe. El arco pasa siempre por las puntas de la cuerda (`ARCO`), que se tensa por cuadro.
- **En heroe.ts** (`equipoParaB`): `forma` guarda el arma de verdad antes de pasarla a su familia (katana, tridente...) y las bases clásicas,
  que no traen nivel, lo toman de `nivelForja` (por el nivel de la base, y uno más si es única, legendaria o de conjunto). Las 243 armas
  únicas quedan 28, 46, 74 y 95 en los niveles 2 a 5. El arma del diseño de cada clase no pasa por ahí. `REV_B` r6: los héroes con equipo se
  repintan solos una vez.
- **El personaje negro** (la queja de siempre de Rick al cambiarse de ropa): el índice del material va en 8 bits del color del vértice
  (`cod`) y la lista crecía toda la sesión (cada tinte que cae registra el suyo): pasados 255, todo material nuevo caía en el último y
  la prenda o el héroe entero salía gris oscuro. Ahora la lista empieza de cero en cada `__armar`. Prueba: `t4001_tope_materiales.cjs` (con 300
  materiales ya registrados: 3.300 a 3.700 puntos distintos antes, con `BANDERAS=__materialesSinTope`, 0 ahora).
- Pruebas: `t4000_forja_b.cjs <etiqueta> [familias]` + `t4000_lamina.py <antes> <ahora> [familias]` (los cinco niveles de cada familia) y
  `t4002_forja_rumbos.cjs` (8 rumbos quieto, andando y pegando, o `UNICOS=1` las únicas de a 36). Salida en `/tmp/requiem-pruebas/forja`.
- Flojo: el ícono de las bases clásicas sigue siendo el de siempre (el de la bolsa no se tocó); la guadaña y la alabarda se ven de canto en uno
  o dos rumbos; los enemigos con arma no pasan por la forja. Sin mirar en un iPhone de verdad.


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

## La noche del 23 de diciembre: el mundo, la luz, los poderes, el héroe y las películas (rama `movimiento`)

Rick, en orden: "mejora texturas, luces, escenarios, blood, gore", "mejora los sonidos, llévalo a AAA todo", "agua increíblemente realista, lluvia,
portales increíbles, revisa los jefes", "acomoda intro, menú, background", "revisa el HUD, que no tape", "que el modo de caminar, lanzar, atacar,
correr sea de un juego AAA, las armas vivas más vivas que nunca", "el fuego sea fuego imponente, rayos sean rayos increíbles, la alquimista cuando
lanza los frascos son pocas animaciones", "revisa a Thor", "ubicación de portales, del atril y cofres, un mapa bien pensado", "unas escenas AAA
apoteósicas". **Cada archivo nombrado acá abre con un comentario que cuenta qué hace, por qué y con qué bandera se vuelve atrás: leerlo antes de tocar.**
Todo es dibujo, sonido o sitio de las cosas: nada nuevo se guarda en la partida y `__PINTOR__` sigue en `81abdd708e` (nadie se repinta).

| Frente | Dónde | Volver atrás | Prueba |
| - | - | - | - |
| Piso vivo (78 texturas que se mezclan por alto) | `render/suelo_vivo.ts`, `suelo_pintor.ts`, `suelo.worker.ts`, `hornear/suelos/` | `__sueloViejo` | `t4110`, `t4111` (costo), `t4100` |
| Luz con forma (no atraviesa muros) | `render/luz_forma.ts`, `luz_pintor.ts`, `luz.worker.ts` | `__luzRedonda`, `__antorchaRedonda` | `t4100` |
| Sangre que es del piso y mancha muros | `render/sangre_suelo.ts`, `sangre_muro.ts`, `sangre_lente.ts` | `__sangreVieja`, `__muroLimpio` | `t4120` |
| Portales con la vista de la zona de verdad | `render/portal_vivo.ts`, `catalogo/umbrales.ts`, `hornear/vistas_zona.cjs` | `__portalViejo`, `__salidasTapadas` | `t4140`, `t4141`, `t4143` |
| Pilares en las esquinas, edificios sin nada encima | `mundo/orden_muros.ts`, `mundo/siluetas.ts` | `__sinPilares`, `__edificiosSucios` | `t4130`, `t4131`, `t4142`, `t4147` |
| Agua, ríos, mar, reflejos | `render/agua_pintor.ts`, `reflejo_agua.ts`, `mundo/rios.ts` | `__aguaVieja`, `__sinReflejoAgua` | `t4151` |
| Lluvia, piso mojado y tormenta | `render/lluvia.ts` | `__lluviaVieja`, `__rayoYa` suelta uno | `t4150` |
| Efectos y ambientes grabados (CC0, `CREDITOS.md`) | `audio/banco.ts`, `entorno.ts`, `mezcla.ts`, `hornear/sonido/` | `__sonidoViejo`, `__ambienteViejo` | `t4160`, `t4161` |
| Orquesta grabada y un tema por acto | `audio/orquesta.ts`, `partitura.ts` | `__musicaVieja` | `t4161` |
| Portada y prólogo vivos (tarjeta) | `ui/portada_viva.ts`, `lamina_viva.ts`, `letra_forjada.ts` | `__portadaSinVida`, `__laminasQuietas` | `t4300`, `t4310`, `t4311` |
| HUD pintado con orbes de líquido | `ui/hud_pintado.ts`, `hud_pintado_tactil.ts`, `orbe_gl.ts` | `__hudPintadoViejo`, `__orbeViejo` | `t4320`, `t4330` |
| Lo que hacen los monstruos antes de pelear | `juego/vida_monstruos.ts` | `__vidaVieja` | `t4200`, `t4201` |
| **El héroe pintado en vuelo** (32 rumbos, mezcla de acciones, equipo al instante) | `motor/vuelo_b.ts`, `render/heroe_vuelo.ts`, `public_prueba/mov/b3d/pintar_b.html` | `__sinVuelo` | `t4400`, `t4500`, `t4501` |
| Golpes y lanzamientos por familia y por poder (seis de la alquimista) | `motor/golpes_b.ts` | `__unGolpe` | `t4501 v <clase> <hab>`, `GOLPES=4` |
| Fuego simulado en 3D pasado a pixel | `render/llamas.ts`, `hornear/fuego3d/` (`fluido.cpp`, `hornear.py`, `hojas.py`; hojas en `mov/fx`) | `__fuegoDoomViejo` | `/tmp/ojo.sh`, `t975` |
| Rayos con árbol y tres golpes | `render/rayos.ts` | `__rayoViejo` | `t970` |
| Líquidos, hielo, raíces, sellos, onda de aire, reventones, manos, figuras de luz, bestias de luz | `render/corona.ts`, `chorro.ts`, `hielo.ts`, `raices.ts`, `sello_vivo.ts`, `aire.ts`, `reventones.ts`, `impacto.ts`, `barrido.ts`, `marcial.ts`, `manos_b.ts`, `forma_luz.ts`, `bestias_luz.ts`, `loto.ts`, `cuerpo_buff.ts` | `__sinCorona`, `__chorroViejo`, `__hieloViejo`, `__raicesViejas`, `__sellosPlanos`, `__sinOndaAire`, `__impactoViejo`, `__barridoViejo`, `__manosViejas`, `__formasPlanas`, `__bestiasPlanas`, `__lotoViejo`, `__cuerpoBuffViejo`, `__aurasPlanas` | `t4603` |
| La biblioteca vieja de efectos, rehecha nombre por nombre | `render/pfx_nuevos.ts` | `__pfxViejos` | `t4603` |
| Arma viva: la hoja arde con el fluido y deja el arco encendido | `render/hoja_viva.ts` | `__llamaArmaDoom`, `__sinArcoVivo` | `t4602` |
| La cinta del golpe: lo que barrió el filo vivo queda ardiendo entero | `render/cinta_fuego.ts` (la llama `arcoVivo`) | `__sinCinta` | `t4602` |
| Vesperio con su cuerpo propio (el de las pinturas del prólogo) | `datos/vesperio.ts`, `b3d/pintar_b.html` (`mon2` tipo `vesperio`), `b3d/hornear_b.cjs` (`MOV_ENEMIGO.vesperio`) | `__vesperioViejo` | `CUADROS_B=/tmp/w/vesB CORRER_TODOS=1 node hornear_b.cjs vesperio` y `empacar_uno.py vesperio` |
| Thor: más perro y con ladrido que se ve | `catalogo/thor.ts` (`enB`), `hornear_bestias.cjs`, `fx_ladrido` en `pfx_nuevos.ts` | `__thorViejo` (el del ladrido y los atlas de antes en git) | `t520` |
| Películas con pirotecnia | `ui/cine_fuegos.ts`, `render/brasa_cine.ts`, `ui/cine_acto1.ts` a `cine_acto7.ts` | `__cineSeco`, `__brasaVieja` | `_m_cine.cjs <et> <acto> "toma:seg,seg"` |
| Piel de los objetos (grano, grietas, musgo, cal que se cae, óxido, por tema) | `hornear/textura/` (`rampas.mts`, `enriquecer.cpp`, `enriquecer.py`, `hechos.json`) | `__pielVieja` (usa el atlas liso publicado; necesita la lista `piel` de `mov/extra`) | `enriquecer.py lab` |
| Mapas con aire (piedra de viaje, cofres, santuarios y pozos separados) | `mundo/aire_mapa.ts` | `__sinAireMapa` | `t4604`, `_m_tiempo_gen` |
| La cruz del Páramo, rehecha | `catalogo/hito_cruz.ts` | git | `t1020 "acto_hito:a1_cruz"` |
| Los tronos de los jefes (de hierro, con dosel, roto con el rey muerto adentro, y el de huesos) | `catalogo/tronos.ts` (los usan `for2_trono` y `mis_trono_huesos`) | git | `t1020 "for2_trono,mis_trono_huesos"` |
| El cielo que se rompe (acto 6): vidrio de verdad, el halo del dios y la escalera que baja al mar | `render/cielo_roto.ts` (sin DOM) | `__cieloViejo` | `t4610_cielo_lab.mts [png] [segundos]` |
| El mar que vuelve (acto 6): lámina de agua con cresta, encaje y el casco que la parte | `render/cine_mar.ts` (sin DOM) | `__marViejo` | `_m_cine.cjs <et> 6 "mar:2.4,3.6"` |
| Los pedazos de mármol de Aun-Saar al morir (eran bolas grises que se leían huevos) | `pintar_b.html` (`pedazoG`, `FORMAS.aun_saar`) | git | `hornear_b.cjs jefe_aun_saar` |
| La cámara con el jefe en PC (la barra le cortaba la cabeza en Cerca y en 1080) | `render/escena.ts` | `__camJefeVieja` | `_m_cerca_jefe.mjs` |
| Los demás asientos de jefe (el órgano ahogado, el trono de hierro con dosel sobre la lava, el ángel del pozo, el del sol, el de escarcha, el ídolo de la selva y el respaldo de dios) | `catalogo/tronos_dos.ts`, `tronos_tres.ts`; el reparto en `FOCO_JEFE` de `zona.ts` | git | `t1020 "mon_catedra,inf2_trono,cat_trono_angel,des_trono_sol,hie2_trono,sel_cabeza_idolo,cel_trono_respaldo"`, `_m_asiento_foto.cjs` |
| Un solo trono por sala de jefe (el de huesos que regaba el misterio salía al lado del asiento propio: 43 a 21 en 98 zonas x 3 semillas, ninguna sala con dos) | `unSoloTrono` en `mundo/zona.ts` | `__dosTronos` | `t1014`, `t1015` |
| La vela viva de Vesperio | `render/vela_vesperio.ts`, `datos/vela_vesperio.json` (lo escribe `b3d/vela_vesperio.py`: correrlo después de empacar a Vesperio) | `__velaQuieta` | `_m_cine.cjs <et> 1 "vesperio:3"` |
| La vara viva también barre con su elemento al golpear (la estela era una cinta plana de color) | `arma_viva.ts` (`varaA`), `escena.ts` (`estelaArma`) | `__varaSinArco` | `t4602 <et> arcanista fuego,rayo` |
| La caída de Aun-Saar se ve entera (a ×2 la franja lo decapitaba) | `ui/cine_acto7.ts` (`cae`) | git | `_m_cine.cjs <et> 7 "cae:1,2.2,3.4,4.8,6"` |
| La voz de la Marca espera a que se vaya el título del jefe, y el cartel de fase va debajo de su frase | `ui/historia_ui.ts` (`vozAbajo`), `render/jefes_mundo.ts` (`bannerJefe`) | git | `_m_asiento_foto.cjs` |
| La fauna chica de cada mundo (moscas en los muertos, polillas en las velas, la colonia de murciélagos que se descuelga del techo, escarabajos y arañitas que se abren, sapos, cangrejos, culebras, fuegos fatuos, goteras y remolinos de polvo). Reemplaza los bichos de la biblioteca genérica (rana, baba, ojo, medusa, tornado de aros), que salían de caricatura y del tamaño del héroe | `render/fauna.ts` (`itemsFauna` en `escena.ts`, `faunaAire` en `ambiente.ts`, `lucesFauna` en `luces.ts`, `DE_LIBRERIA` en `pfx_mundo.ts`) | `__faunaVieja`, `__sinFauna` | `t4620_fauna.cjs`, `__murcielagosYa()` |
| El piso sin rayitas: un solo centro por losa (dos columnas vecinas de la misma losa redondeaban a nodos distintos y salía rayada junto al musgo, la arena y la ceniza, en todos los mundos) | `centros` en `render/suelo_pintor.ts` | `__juntaRayada` | `t4110_suelo_lab.mts a7_cielo` |
| Riscos de los bordes (la pieza que más se ve afuera): caliza con musgo, pizarra con raíces, arenisca en capas, pizarra nevada, selva con enredaderas, columnas de basalto con brasa, roca de marea con percebes, mármol con vetas de oro | `catalogo/riscos.ts` (los 72 `bor_risco`) | `__riscosViejos` (al hornear) | `t1020 "bor_risco:..."` |
| Rocas sueltas en estratos, con nieve, escarcha o arena encima (eran pirámides y bolas) | `catalogo/penas.ts` (`pena`, `nevar`, `cascajo`) | `__rocasViejas` (al hornear) | `t1020 "nie_rocas,des_roca,..."` |
| Ruinas e hitos con la arquitectura de cada tierra y piedras rúnicas con signos tallados | `catalogo/ruinas.ts` (`dec_ruina`, `dec_hito`) | `__ruinasViejas` (al hornear) | `t1020 "dec_ruina,dec_hito"` |
| Matas hoja por hoja (32 plantas) | `catalogo/matas.ts` (`dec_planta`; `mata`, `brizna`, `helecho` sirven para otras piezas) | `__matasViejas` (al hornear) | `t1020 "dec_planta"` |
| Clima vivo: la sombra de las nubes, la aurora sobre la nieve, la nieve, la arena y la ceniza que corren a ras del suelo con las ráfagas, la neblina que se abre al paso, los copos que alumbra el fuego, las brasas que nacen de los fuegos y las estrellas que caen en el acto 7 | `render/clima_vivo.ts` (`climaSuelo`, `climaAire`, `lucesClima`) | `__climaViejo`, `__sinClimaVivo`, `__sinSoplo`; `__rafagaYa` suelta una | `t4630_clima.cjs`, `__climaDatos()` |
| Los ojos en lo oscuro, las nubes de ceniza y las estrellas del abismo, vivos (los ojos parpadean, te siguen y se apagan si te acercas) | `render/misterio_vivo.ts` | `__misterioViejo` | `_m_piezas_juego.cjs` |
| El sendero al rincón escondido, pintado dentro del piso (eran piezas pegadas que se leían como un cierre) | `SENDA` y `SENDA_K` en `render/suelo_datos.ts`, `cercaDe` en `suelo_pintor.ts` | `__senderoPegado` | `SENDA=1 t4110_suelo_lab.mts <zona> <png>` |
| Ningún fuego verde donde no toca y el hueco del piso del cielo roto de verdad (era un rombo negro) | `fuegoDeSuColor` en `mundo/zona.ts`, `cel_piso_roto` en `catalogo/celestial.ts` | `__columnaVerde`, git | `t1014` |
| Los muertos del mapa con el cuerpo del modo B (tendidos, sentados, de rodillas, en montón, encerrados en el hielo, colgados que se mecen, la caravana y el camello en huesos): cada pieza de siempre con varias caras según el sitio (`caras`, `cn`, `porActo` en el manifiesto, `caraDe` en `motor/assets.ts`) | `b3d/muertos_datos.cjs` (quién y cómo), `b3d/hornear_muertos.cjs` (los cuerpos), `b3d/muertos_extra.mts` (cuervos, horcas, hielo, carro) y `b3d/empacar_muertos.py` (`RECETAS`: junta todo punto por punto por la altura) | `__unaCara` (la primera en todas partes), git | `empacar_muertos.py lamina <ids> <png>` |
| Las cosas sin el plato de debajo: casi todo el catálogo venía parado sobre una elipse lisa de tierra, arena o nieve (mil piezas). Se reconoce por el relieve y se deshace en un borde comido, con la sombra que caía encima pasada al piso | `juego/herramientas/disolver_discos.py` (`hornear uso.json`; **correrlo siempre después de hornear piezas**, con `t4640_uso.mjs` para saber cuáles se usan; empieza de lo horneado, se puede repetir) | `__discosViejos` | `disolver_discos.py lamina <png> <ids>` |
| Piezas que se leían de juguete, primera tanda: barril de brea, tienda de pieles, ventisquero, serac, foso de sangre, columna de hielo, horcas, carro y osamenta | `catalogo/utileria.ts` (`relieve` arma nieve, arena, lona y carne por alturas) | `__utileriaVieja` (al hornear) | `t1020 "nie2_tienda,hie2_serac,..."` |
| Segunda tanda: cristales (hielo, azul, morado, vacío), ojo del cielo, reliquia, pozo de almas, carne viva, charco del infierno, huevos, fumarolas, calderos y hongos | `catalogo/rarezas.ts` | `__rarezasViejas` (al hornear) | `t1020 "hie_cristales,mis_pozo_almas,..."` |
| Brezo, matorral y pasto del Páramo, tallo por tallo | `catalogo/brezal.ts` | `__matasViejas` (al hornear) | `t1020 "par_brezo,par_matorral,par_pasto"` |
| La fogata donde el fuego es de ánimas (actos 4 y 7): la leña y las piedras toman el color de su fuego (seguían amarillas y se leían montón de arena) | `brasaFria` en `render/fuego_vivo.ts` | `__fogataTibia` | `_m_piezas_juego.cjs` |
| El río y las charcas de lava de verdad (acto 5): costra en placas que viaja, se parte y se suelda, la grieta al rojo, burbujas, la orilla encendida y su luz en la piedra; se enfría entero en la película | `render/lava_pintor.ts` (la usa `agua_pintor.ts` con la paleta `lava`), `lavaViva`, `charcasLava` en `suelo_datos.ts` y `suelo_pintor.ts`, `conLava` y `cielo.frio` en `suelo_vivo.ts` | `__lavaVieja` | `RIO=1 t4110_suelo_lab.mts a5_rio <png>`, `_m_lava_fotos.cjs <et> <vista>` |
| Los ríos sin rayas en las curvas (también el arroyo del Páramo: el agua tomaba el ancho del tramo vecino) y con más vueltas | `D` en `suelo_pintor.ts` (mide lo que sobra pasada la punta del tramo), `vueltas` en `mundo/rios.ts` | git | `RIO=1 t4110_suelo_lab.mts a1_paramo <png>` |
| Los dos puentes del río de lava (losas de basalto con cadenas y el espinazo del dragón), del ancho y la joroba por donde se camina | `catalogo/puentes_lava.ts` (`inf2_puente`, y `inf2_puente_seco` en el Río apagado) | git | `t1020 "inf2_puente"` |
| Grietas vivas, la trampa de la grieta, columnas de fuego y géiseres que duermen y revientan | `catalogo/grietas.ts` (`grietaViva`, `respiradero`), `render/respiraderos.ts` (`dibujarRespiradero`) | `__columnasViejas`, `__grietaVieja` (al hornear) | `t1020 "inf2_respiradero,trampa_grieta"` |
| La Fragua de Ozmaren: basalto que no brilla solo, costra de placas, cortinas de lava en la puerta, el fuego de las chimeneas y el humo vivos | `catalogo/monumento_fragua.ts`, `dibujarFragua` en `render/respiraderos.ts` | `__fraguaVieja` | `t1310 mon_fragua`, `t1311 <et> a5_rio` |

**Lote 4 (24 dic), pruebas**: tsc, t1000 (todo en su piso), t1014 (98 iguales), t1015 (0 tapados), t1033, t4604, t1011 (`SEMILLA=5000`, espera con hueco 2,5 s como mucho), t370 (294, 0 malas), t855 (0 distintas), conectividad 20 (1960), t500, t1001, t440, t450, t961, t1030 (0 cortados), t1402, t912, los poderes de la arcanista y de la alquimista y t995 (0 atascados, 0 pegados). Láminas `piezas/b4a.png` (PC) y `b4m.png` (teléfono). No se midió en un iPhone de verdad.

**Lote 5, la lava (24 dic), pruebas**: tsc, t1000 (todo en su piso), t1014 (98 iguales), t1015 (0 tapados), t1033, t4604, t1011 (`SEMILLA=5000`, espera con hueco 2,5 s como mucho), t370 (294, 0 malas), t855 (0 distintas), conectividad 20 (1960), t500, t1001, t440, t450, t961, t1030 (0 cortados), t1402, t912, los poderes de la arcanista y del alquimista y t995 (1 de 251: un necrófago a 2,9 en a5_santuario1, con otros horneados corriendo a la vez; en el lote anterior dio 0 y la IA no se tocó). La lava cuesta 2 ms por trozo en el obrero (6 como mucho, en la nube). Nadie la midió en un iPhone.

## 24 de diciembre: el nombre, las cargas, el Paso del Glaciar, los jefes de su retrato, Aun-Saar vivo y las películas nuevas (rama `movimiento`)

Rick: "mejora el nombre (logo) para que quede mucho más imponente, y la barra de carga, AAA como todo", "no olvides el fuego vivo al logo, eso le daba un toque diabólico", "mira esto en el
paso del glaciar cómo quedó, estoy como detrás de algo", "Aun-Saar métele dinámicas al cuerpo, si tiene fuego que sea vivo", "revisa la película de cada acto, no estaban AAA".

| Qué | Dónde | Volver a lo de antes | Se mira con |
|---|---|---|---|
| **El nombre del juego**, letras dibujadas a mano y forjadas (la R y la M bajan como hojas y enmarcan DE CENIZA, la tilde es la brasa que cae, la Q la guarda en el ojo, su cola separa DE de CENIZA). Con tarjeta va vivo: el relámpago lo revela en lo oscuro, el golpe lo pone al blanco y se enfría de lo fino a lo grueso, las grietas laten desde la Q | `hornear/nombre/letras.py` (el dibujo, español e inglés), `hornear/nombre/forja.py` (el relieve y las láminas a `mov/extra/portada/nombre/`), `ui/nombre_vivo.ts`, `ui/portada_viva.ts` (paso 4) | `__nombreViejo` | `t4300_portada_viva.cjs <et> movil,pc1080 0.82,2.6,2.95,3.3,4.2,14` (con el reloj quieto el fuego no se tuerce: para verlo correr, mover `__portadaReloj` de a 1/30) |
| **El fuego vivo del nombre**: una llama que se calcula en la tarjeta (el calor nace en los cantos, las grietas, la tilde y la brasa, sube, se tuerce y se enfría; nunca más de punto y medio de la grilla por paso, si no salen rayas) y alumbra el hierro. En la carga va sumado encima del quieto con su tarjeta chica, que se suelta sola | `FRAG_CALOR`, `pasoFuego`, `llamasEncima` en `ui/nombre_vivo.ts` | `__nombreSinFuego`, `__nombreFuego = 0..1` | lo mismo |
| **Las cargas**: la hoja de hierro que se llena de metal fundido, el nombre desde el primer segundo (también antes de que baje el juego, en `index.html`) y los viajes con la pintura grande de cada mundo y su clima | `ui/barra_forja.ts`, `ui/carga.ts` (`viajePintado`), `hornear/nombre/barra.py` | `__cargaVieja`, `__cargaPixel` | `HTML=1 FUEGO=1 t5000_carga.cjs <et> movil,pc1080 inicio,1,2,3,4,5,6,7` |
| **La Boca del Aliento** (Paso del Glaciar) rehecha: bloques de hielo partidos, el portal, los dos reyes, el barco preso y los guerreros en el hielo. La espalda baja de a poco: nada tapa al que pasa por detrás (una masa a distancia D del borde de atrás no pasa de 1,15 D de alto) | `catalogo/glaciar.ts`, `catalogo/monumento_hrimgard.ts` | git | `ESPERA=7000 SIN_ENTRAR=1 VISTA=movil t1311 <et> a4_glaciar puerta,cerca,lejos,izq,der,detras` |
| El gigante del glaciar, ahora un rey que quedó gritando con una mano clavada en la nieve y la otra saliendo del hielo | `catalogo/gigante.ts` (`acto_hito` `a4_gigante`) | git | `t1020 "acto_hito:a4_gigante"` |
| El teléfono abre la vista delante de un monumento (con calma, sin pelea), como con los jefes | `vistaMonumento` en `main.ts`, `zoomMonumento` en `nucleo/lienzo.ts`, `monFrente` en `render/escena.ts` | `__vistaMonVieja` | `t1311` en movil |
| **Los seis jefes con el cuerpo de su retrato**, esculpidos con carne, tela, metal y pelo | `herramientas/b3d/{escultor.js,jefes_b.js,disenos_b.json,hornear_b.cjs,pintar_b.html}` | `disenos_viejos_b.json` | `t4700`, láminas en `jefes_retrato` |
| **Aun-Saar vivo**: el cuerpo en 3D dentro del juego, con su fuego, la entrada armándose, las reacciones y la muerte; también en la película del acto 7 | `b3d/vivo_aun.js`, `b3d/exportar_vivo.cjs`, `motor/vivo3d.ts`, `render/aun_vivo.ts`, `render/aun_escena.ts`, `mov/vivo/aun.{json,bin}` | `__aunHorneado`, `__aunSinFuego`, `__aunSinArmar`, `__aunEntero`, `__botinEncima`, `__camJefePcVieja`; la corona de espinas `__coronaRey` | `t4700_aun_vivo.cjs` |
| Sonidos propios de los jefes nuevos y de Aun-Saar (nadie los oyó con oídos humanos) | `hornear/sonido/jefes.py`, `fabrica.py AGREGA=1` | git | |
| **Las películas nuevas** ("cuadros vivos"): la pintura grande con hondura, cámara, luz, fuego, agua y polvo en la tarjeta, montada con las tomas del motor. Hechos los siete actos, la intro y los finales | `ui/cuadro_vivo.ts`, `ui/cortes.ts`, `ui/pelis_kit.ts`, `ui/peli_acto1.ts`, `hornear/cuadros_vivos.py` | `__pelisViejas`, `__cuadrosQuietos` | `S=2 GPU=1 t4900_pelis.cjs <et> 1 todo pc` |
| **Película del acto 5**: la brasa en la mano (una mano de verdad, trazada en la tarjeta), la decisión con sus dos botones (44 pt o más en el teléfono), beberla o dejar que se apague | `ui/peli_acto5.ts`, `ui/mano_viva.ts`, `ui/cine_acto5.ts` (`botonesEleccion`) | `__pelisViejas` | `t4900 <et> 5`, `t4910_eleccion.cjs <pc\|movil> <destruir\|absorber>` (la elección jugada con ratón o dedo) |
| **Película del acto 6**: la Campana que calla, el mar que se echa atrás, la Marca que vuelve en oro, el cielo que se rompe como vidrio con la escalera detrás y la boca del costado de Aun-Saar | `ui/peli_acto6.ts`, `ui/vidrio.ts` | `__pelisViejas` | `t4900 <et> 6` |
| **Película del acto 7**: la Corona rueda por los escalones, tambalea y se asienta a tus pies (un cuerpo en 3D trazado en la tarjeta, con sus púas, sus siete brasas y sus grietas), la gloria se apaga y el héroe la lleva | `ui/corona_viva.ts` (la Corona, `Corona`), `ui/heroe_corona.ts` (`tomaLleva`, `tomaPonerse`), `ui/peli_acto7.ts` | `__pelisViejas` | `DECIDE=brasa=destruir\|absorber t4900 <et> 7`, `_m_corona.cjs` |
| **Los sonidos no se cortan** (Rick, 24 dic: "hay unos de fuego que se cortan"). Eran recortes a tijera al armar las tomas (la explosión se callaba en seco a los 2,4 s) y la mezcla, que con muchas voces apagaba la más vieja en 40 ms. Ahora toda toma termina en su cola (`hasta`, `suelta`, el final nunca más corto que un tercio), fuego 2 a 2,6 s, explosión 3,6 a 4,5, rayo 3,5, hielo 1,5, veneno 1,8, y la mezcla retira despacio a la que ya dijo casi todo, con cuatro colas del mismo sonido a la vez como mucho | `hornear/sonido/dsp.py`, `fabrica.py`, `jefes.py`, `audio/mezcla.ts` (`hacerSitio`, `anotarVoz`, `seVa`) | git | nadie lo oyó con oídos humanos: medido el final de las 851 tomas |
| La Marca está en el pecho (los retratos y la muerte la muestran ahí; unos textos decían el brazo) | `mundo/actos.ts`, `datos/npcs.ts`, `mundo/libro_cierres.ts`, `juego/mundo.ts`, `juego/libro.ts` | git | |
| **Golpes con arma encadenados** (Rick: "si pegas con espada el movimiento sea literal como de golpe espada, y si le das secuencia que continúe la dinámica"). Cada familia de arma tiene su cadena de tres (tajo, revés, remate; la lanza pincha, barre y se tira a fondo; el mandoble y el hacha cargan todo el cuerpo; los puños, uno dos y giro) y el tercero cierra con más fuerza y cámara. No cambia daño ni tiempos | `motor/golpes_b.ts`, `juego/heroe.ts` (`arma.golpe`), `sigueGolpe` en `main.ts`, la curva del arco en `escena.ts` | `__cadenaVieja` | `/tmp/w/golpes.sh` (`_m_golpes_lab.cjs`, no se sube) |
| **Tela y pelo con física** (Rick: "la tela va tiesa, pegada a los huesos"): capa, falda, tabardo, hábito, pieles y pelo largo son cuerdas con peso, viento y choque contra las piernas, dentro de la página que pinta al héroe | `render/heroe_vuelo.ts` (`conTela`), `pintar_b.html` (las dos copias: solo cambia el importmap) | `__telaTiesa`, `__telaSuelta` (sin choque) | `/tmp/w/telas.sh` (`_m_tela_lab.cjs`) |
| **Caminar, correr y pararse propios de cada clase** (compartían cuatro movimientos): el berserker embiste con el hombro, el templario marcha con el escudo arriba, la arcanista flota, la cazadora acecha agachada, el nigromante cojea encorvado, el monje en guardia y liviano, el druida ancho como animal, el alquimista de pasos cortos. El paso se mide solo (los pies no patinan) | `motor/andares_b.ts` (tabla `ANDAR`), `medirPasos` en `motor/vuelo_b.ts`, `pies_clavados.ts` | `__andarViejo` | `/tmp/w/andlab.sh` (`_m_andar_lab.cjs`) |
| **Los números del golpe**: letra forjada, cada uno nace donde pegó y sale hacia donde empujó, con la materia de su elemento (brasas, escarcha, arco, gotas, humo, haz), el crítico con tajo de luz y el que mata se parte. Los letreros («Falla», «¡Remate!») más chicos | `render/numeros_vivos.ts`, `render/numeros.ts` (sitio propio, los menores se callan si hay muchos), `juego/mundo.ts` (`Numero.elem`, `f`, `dx`, `dy`, `crit`, `mata`) | `__numerosViejos`, `__numerosPixel` | `_m_numeros_lab.cjs <et> [pc|movil]` |
| **Barras de vida forjadas**: marco de hierro, esmalte azul, oro o gema según quién es, el líquido cambia con veneno, frío o fuego, y el pedazo que le quitaste se desprende y cae | `render/barras_vida.ts` (`barraForjada`) | `__barrasPixel` | la misma |
| **Una sola capa de sombra** (Rick: "sombras superpuestas"): las del piso se juntan antes de oscurecer, no se suman ni caen sobre otros cuerpos; y sin la caja oscura al lado de las casas | `render/luces.ts`, `render/escena.ts` | `__sombrasMontadas` | `_m_sombras.cjs` |
| La suciedad del héroe pintada en la tarjeta (la nieve se junta en la cabeza y los hombros, el barro en las botas); el escudo del ladrido de Thor son hilos de luz (eran placas blancas) | `render/sucio_vuelo.ts`, `pintar_b.html` (`FS_SUCIO`), `render/presencias.ts` (`dibLadrido`) | `__suciedadCPU`, `__ladridoPlacas` | |
| Los remolinos de viento de las dunas, los picos y la ceniza: motas que giran (eran un embudo translúcido del tamaño de una casa que tapaba la pelea) | `render/fauna.ts` (`dibRemolino`) | `__remolinoFluido` | |
| **La intro, pintada entera** (Rick: "Intro video está flojo amigo. Mejoró mucho pero esperaba más", "la pantalla intro que sabes que es lo que engancha"). Diez tomas con las mismas líneas de siempre: el valle y la cara dormida en la tormenta, la sed que le corre por la mejilla y cae, los cinco martillazos con un pedazo que vuela a cada sello, las siete voces, Vesperio, la segunda brasa que busca y se tira, la astilla, los ocho marcados con la Marca clavada en el mismo punto, cada tierra y quien la guarda a golpe de tambor, y Ilvara que abre los ojos. 73 s (67 la primera vez, sin las voces); un toque pasa a la toma que sigue. Termina en corte seco al martillazo de la portada | `ui/peli_intro.ts`, enganches en `main.ts` (`introNueva`, `guionIntro`, `trasIntro`) | `__introMotor` (la del motor con sus láminas; también va sin tarjeta) | `S=2 GPU=1 t4900_pelis.cjs <et> intro|introc todo pc|movil`; el video entero, `_m_intro_video.cjs` (no se sube) |
| **Los cuatro finales, pintados** (La Vigilia, El Cielo Abierto, El Rey de Ceniza, La Corona Fría). Mismas líneas de siempre (`EPILOGOS`), una escena por línea, con Vigdis según lo que se decidió, los ecos del viaje cada uno en su tierra y el nombre del final encima de su cuadro. Catorce cuadros nuevos que solo salen ahí: las antorchas (`gt`), la tumba de Vigdis limpia y nevada (`t1`), abierta y vacía con sus huellas (`t2`) y con el rey sentado al lado (`t3`), Mira entre dos fuegos bajo el cielo entero (`es`) y con los brazos abiertos (`mi`), Auren sin cara (`au`), el salón helado (`co`), los inviernos (`in`), el farol en la nieve (`la`: al final, entre la niebla, hay alguien que la espera), el caldo en el escalón (`cd`), él solo frente al fuego (`fu`), el sitio de la primera noche con Odrán, el perro echado y el lugar vacío (`od`) y la carta (`ct`: a la tercera se le enciende algo debajo de los párpados). Los hizo el pintor libre que corre en la nube (Dreamshaper LCM, sin gastar créditos) sobre bocetos o pedidos, agrandados por losas y retocados a mano. Si al correr la cámara una figura deja rayitas en su orilla, es el filo claro de la pintura que quedó del lado del fondo: sube `crece` en su `C(...)` (con demasiado sale un halo). Un toque pasa a la escena que sigue, Esc la película entera | `ui/peli_finales.ts` (`peliFinal`), `ui/heroe_corona.ts` (`tomaPonerse`, `gloria`), `guionDelFinal` en `main.ts`, `hornear/cuadros_vivos.py` (cada cuadro con su medida en `ALTO` y, si trae lámina `_f`, en `CON_FONDO` de `ui/cuadro_vivo.ts`: sin eso las luces caen corridas o sale negro) | `__pelisViejas` (los del motor, `guionFinal` en `cine_acto7.ts`; también van sin tarjeta) | `S=2 DECIDE=corona=auren\|mira\|quedarse,brasa=absorber\|destruir,vigdis=salvar\|sacrificar t4900_pelis.cjs <et> fin todo pc` (`__ecosPrueba = [i]` fuerza un eco; -1, el de Vesperio) |
| La nieve que llega y se va por manchas, y lo que aparece o se borra en un cuadro (`k.mas.nevada`: del cuadro a su lámina `_f`) | `uNv` en `ui/cuadro_mas.ts` | | la misma |
| La música de los finales: 38 pistas hechas a la medida de cada escena sobre la nana y el tema, con sus golpes en su cuadro. Van en cinco grupos (`final_v`, `_c`, `_r`, `_f`, `_e`; 0,5 a 1,5 MB) y solo se baja el del final que toca. Una escena partida en dos tomas sigue con la misma pista (`desde`) | `hornear/sonido/finales.py`, `con` en `ui/peli_finales.ts`, `Sonido.pista(id, { desde })` | `__finalesSinPista` | nadie la oyó con oídos humanos: medidos volumen y largo |
| **La llegada al Refugio**: «Acto I» ya no va en una placa negra sino sobre la abadía que late, con los muertos que se levantan entre las tumbas y abren los ojos | `PELI_LLEGADA` y `acto1` en `ui/peli_intro.ts` | `__introMotor` | `t4900 <et> llegada "acto1:1.4,2.9,5" pc` |
| **La música de la intro**, compuesta para cada toma con la orquesta de la casa (instrumentos CC0): un solo tema, la nana que dormía a la brasa, que pasa de la flauta a los trombones; cada golpe cae en su cuadro. Va en su propio grupo (`intro.bin`, 2,2 MB), que se baja antes del primer toque; si el audio se destraba tarde entra por donde va la imagen | `hornear/sonido/intro.py`, `audio/banco.ts` (`adelantar`, `pendientes`), `Sonido.pista` | git | nadie la oyó con oídos humanos: medidos volumen, espectro y el momento de cada golpe (`_m_intro_audio.cjs`) |
| **El fuego del nombre es un fluido de verdad** (Rick: "revisa si el fuego que pusiste al nombre es el mejor que puedes poner"): velocidad, presión, remolinos, combustible y calor calculados en la tarjeta; nace de los cantos y de las grietas de las letras y se enrosca solo. Le sopla el ratón o el dedo, se aviva al pasar por el menú, al elegir y con cada relámpago | `ui/fuego_fluido.ts`, `ui/nombre_vivo.ts` (`soplarNombre`, `avivarNombre`), `ui/portada_viva.ts` | `__fuegoLogoViejo` (la llama de antes) | `S=2 t4300_portada_viva.cjs <et> pc,movil 9` |
| **Nadie patina** (Rick: "no quiero que los personajes patinen, que si corren sea proporcional a sus zancadas. Por favor quiero perfección"). Medido, corriendo el cuerpo avanzaba de 130 a 175 unidades por ciclo y el pie barría 38 a 52 (los enemigos 45 a 88 y 13 a 26, con los pies en el aire tres cuartos del ciclo): iban en cámara lenta, volando. Ahora las piernas van por IK (`__pasoFirme` y `pisar` en la página del 3D): el pie que pisa barre exactamente lo que avanza el cuerpo, cae de talón y rueda a la punta, el talón empuja al despegar y la cadera rebota lo que pide el paso. Cada clase con su cadencia (1,26 a 1,56 ciclos por segundo corriendo, `FIRME`), cada enemigo con la de sus piernas y su velocidad (número de Froude, `pasoFirmeDe`) | `herramientas/b3d/pintar_b.html` y su gemela de `public_prueba`, `motor/andares_b.ts`, `datos/paso_clase.ts`, `herramientas/b3d/hornear_b.cjs`, `herramientas/b3d/cambiar_accion.py` | `__pasoLargoB` (héroes, antes de armar el cuerpo), `__pisaVieja`; al hornear `PASO_FIRME=0` | `t5000_zancadas.cjs <et> todas` (sin entrar a la partida: zancada, cadencia, cuánto se corre el pie, tiras), `t5001_zancada_video.cjs <et> <clase>` + `t5001_lamina.py` (en el juego, a 60 por segundo, con una cruz donde pisa) |
| La zancada sigue a la velocidad de verdad: con botas ligeras se alarga, con frío o agarrado son pasitos (el paso se rehace para esa velocidad la primera vez que hace falta); al pasar de caminar a correr sigue en el mismo momento del paso con el mismo pie en el piso, y al arrancar sale del pie que está bajo el cuerpo | `pasoV` en `motor/vuelo_b.ts`, `pasoHeroe` en `render/heroe_vuelo.ts`, `andado` en `render/pies_clavados.ts` | `__pasoUnico`, `__faseSuelta` | `VEL=1.3 t5001`, `FRIO=1 t5001` |
| Thor trota y galopa con zancada de bóxer (al lado del héroe daba 4,5 ciclos por segundo, las patas eran un ventilador) y va al paso del héroe en vez de alcanzarlo de un pique y pararse una y otra vez | `catalogo/thor.ts`, `seguirThor` en `juego/mundo.ts`, clave `thor_b` de `datos/pies_motor.json` (`SOLO=thor_b t2900_pies_motor.mts`) | `__thorAlcanza` | `t520` |
| La pared de carne ya no sale suelta a cielo abierto (una plancha roja parada en la nieve): va la pila de muertos | `horrorDe` en `mundo/zona.ts` | `__carneSuelta` | t1014, t1015, t370 |
| Los cuerpos grandes van por rumbos. Ozmaren son 56 atlas de 2048 x 2048 (801 MB ya abiertos, el triple con sus relieves) y para verlo andar hacia un solo lado hacían falta casi todos: en el teléfono la zona los bajaba de una y Safari cerraba la página. Al leer el manifiesto, los cuerpos de más de 90 MB (60 en el teléfono) se parten en atlas chicos por rumbo (lo de pelear, el andar, la carrera y la caída), que son recetas de recortes de los grandes: los arma un obrero cuando se piden y se sueltan solos. No hay archivos nuevos y cada cuadro es punto por punto el de antes. Se tiene a mano lo que mira, hacia dónde viene y el rumbo de al lado; si falta uno, se ve el mismo momento del paso desde el rumbo vecino. En el teléfono la pelea con Ozmaren bajó de unos 1.030 MB a 483 (Hjaldur 417) sin que falte un cuadro. En el teléfono, además, los cuadros de salida del héroe con equipo y los efectos `w` ya no bajan al entrar a cada zona (120 MB) | `motor/cuerpos_grandes.ts`, `motor/mini_obra.ts`, `motor/mini.worker.ts`, `aManoGrande` y `delLado` en `render/jefe_cuadro.ts`, `soltarGrandes` en `motor/assets.ts`, `atlasZona` en main.ts | `__cuerposEnteros` (antes de cargar) | `t5100 igual` y `t5100 pelea movil ozmaren,hjaldur` |
| **La copia de la partida fuera del teléfono** (a Rick se le perdió un héroe de nivel 30 al borrar el ícono de la pantalla de inicio). Se le pide al navegador que no borre lo guardado (`storage.persist`) y, al llegar a un pueblo con un héroe crecido (nivel 5 o más, cuatro niveles desde la última copia, a lo sumo una vez cada ocho horas), una placa ofrece «Guardar copia»: abre «Sacar la partida» con la hoja de compartir del sistema y el archivo va a Archivos, Notas o donde diga. No sale con un panel o un diálogo abierto, y si se abre uno se va. Recuerda la última copia en su propia clave, `marca.resguardo`: la partida no se toca | `ui/resguardo.ts`, `ui/traslado.ts` | `__sinResguardo` | `t5160_resguardo.cjs` |
| **Los íconos de los poderes, pintados al óleo** (Rick: "las imágenes de los objetos y poderes quiero también queden AAA"). El molde es la composición de siempre de cada poder (`iconos_recetas.ts`), agrandada y pintada encima por el pintor local: se reconoce el mismo poder, con luz, materia y profundidad. Una lámina por clase (`mov/extra/iconos/<clase>.webp`), que baja al entrar con ese héroe; el HUD, el árbol y la elección la usan con sus mismos marcos | `ui/iconos_oleo.ts` (enganches en `ui/forja_habilidad.ts` e `ui/iconos_hab.ts`), `hornear/iconos/pedidos_poderes.py` (lo que se le pide al pintor), `elegidos.json` (cuál quedó de cada poder) y `atlas_poderes.py` (las láminas) | `__iconosPixel` (los de pixel), `__iconosViejos` | `t5161`, las láminas de `/tmp/requiem-pruebas/iconos_obj` |
| **Los íconos de los objetos, pintados al óleo**: 623 formas (cada base con su nivel, su ribete, su gema, su sobreveste). Cada una tiene una sola pintura en colores neutros, hecha sobre el molde del motor 3D, y un mapa de qué punto es tela, ribete, gema o metal: el juego tiñe cada zona con el material de ESA pieza (el mismo que lleva el cuerpo) al tamaño exacto en puntos del aparato. Lo que no tiene pintura sigue con el ícono 3D. Tiñe a lo sumo 6 ms por cuadro (las piezas aparecen de a varias al abrir la bolsa) y pesa de 5 a 30 KB cada una | `ui/oleo_forma.ts` (qué forma es cada pieza), `ui/oleo_objetos.ts` (el tinte), `ui/comun.ts` (`icono3D`), `ui/juego_ui.ts` (`pintadasInv`), `hornear/iconos/{formas,objetos}.mts` y `objetos.py` | `__iconosPixel`, `__iconosViejos` | `t5161_iconos_objetos.cjs <et> pc\|movil <clase> inv,cofre,tienda`, gancho `__oleoObjetos` |
| **La lámina de la zona**: las piezas del mapa vienen regadas (una zona usa unas cien, que viven en veinte o treinta atlas de 2048): eran unos 200 MB de imágenes abiertas en cada zona, y el doble más de relieves, para pintar 10. Al entrar, sus piezas se juntan en una o dos láminas propias que recorta el obrero de los cuerpos grandes (también la sangre, los sustos y las otras caras de lo que se toca); lo que aparece después lleva la suya, chica. Las películas hacen lo mismo con sus zonas. No hay archivos nuevos y cada cuadro es punto por punto el de antes. En el teléfono el Refugio bajó de 385 a 187 MB y las Catacumbas de unos 380 a 154. La barra de carga avanza con cada atlas recortado | `laminaZona`, `laminaExtra` y `suelta` en `motor/assets.ts`, `juntarEnLaminas` en `motor/cuerpos_grandes.ts`, `piezasZona` en main.ts | `__laminasViejas` (antes de cargar) | `t5170_laminas.cjs movil\|pc <zonas>` (compara cada cuadro con el de su atlas; `VIEJAS=1 BANDERAS=__laminasViejas` el antes) |
| Lo que se oye en las aldeas: gallinas, perros, cabras, el cerdo, el camello, los gatos, cuervos y gaviotas, los niños que juegan, el que tose y el que se ríe (grupo `aldea` del banco, 632 KB, baja al entrar a un pueblo) | `hornear/sonido/aldeas.py`, `vozBicho` en `juego/aldea.ts` | `__aldeaMuda` | nadie lo oyó con oídos humanos |
| **Entrar más rápido** (medido con la red frenada a 25 Mbps en un teléfono: la primera visita bajaba 10,8 MB, la segunda 3,5 y Continuar en los Picos 38 MB antes de dejar jugar). (1) **El mundo primero**: mientras se entra a una zona, la música, los ambientes, las voces y los sonidos que no son de pelea esperan detrás (`cerrarPaso` al empezar a entrar, `abrirPaso` cuando ya se juega, 25 s de seguro) y bajan con prioridad baja. (2) **Los manifiestos** se piden todos a la vez y con la versión en la dirección: antes llevaban la hora y se bajaban enteros (2 MB) en cada visita. (3) **Los efectos horneados** van una hoja por archivo (194, sin pérdida, 13 MB) y no en paquetes de texto: para ver nevar bajaba uno de 4,3 MB. (4) **Los movimientos del héroe en vuelo**: 50 clips de 85 en 0,46 MB (antes dos archivos de 5,9), cada uno se arma la primera vez que se pide, a menos de 0,13 mm y 0,012 grados del original. (5) **El código**: al empaquetar se quita cómo se arma en 3D cada pieza del catálogo (eso lo usa el horneador, el juego solo su ficha), los obreros van en su propio archivo y las curvas de luz de los fuegos ya vienen hechas: 3,55 a 2,35 MB. (6) Las piezas del mapa se bajan de a seis mientras otras se abren (`red` en `motor/mini_obra.ts`) y en PC lo que el B no usa (los héroes de las ocho clases y dos monstruos antes del menú, las armas del piso, los golpes horneados, las invocaciones de otras clases) ya no se baja de entrada: la primera visita pasó de 24,8 a 8,9 MB y la memoria en el Glaciar de 965 a 405 MB | `nucleo/red.ts`, `cargarManifiesto` en `motor/assets.ts`, `sueltas` en `render/pfx.ts` + `hornear/fx_paginas.py`, `herramientas/b3d/empacar_clips.py` + `pintar_b.html`, `juego/sin_armar.ts` + `hornear/curvas_doom.mts` | `__sinFila`, `__pfxPaquetes` | `t5180_arranque.cjs` (con `URL=` la publicada y `MBPS=`), `t5190_clips.cjs` (`UAL=`). **Si se usa un clip nuevo de UAL, correr `empacar_clips.py`** (las fuentes viven en `herramientas/b3d/fuentes`) |
| **Las piezas del mapa, cada una en su archivo** (24 dic): una zona usa unas 240 piezas regadas en 22 hojas de 2048: bajaba 13 MB y abría 84 millones de puntos para usar 2. Ahora cada pieza viaja con sus hermanas del mismo nombre en un archivo chico (2.288, unos 200 mil puntos cada uno, sin pérdida, con el borde de su disco de tierra ya fundido) y la lámina de la zona se arma con esos: unos 2 MB por zona nueva. Lo que no esté en la lista sale de su hoja de siempre, y los relieves de la luz avanzada (solo PC) también. En el teléfono la lámina va en dos tandas: lo que está a menos de 40 casillas de la puerta se espera, y el resto baja cuando ya se juega. **Después de hornear piezas nuevas o de cambiar un disco: `python3 juego/hornear/piezas_sueltas.py`** (solo escribe las que cambiaron) | `hornear/piezas_sueltas.py`, `ponerSueltas` y `desdeSueltas` en `motor/cuerpos_grandes.ts`, `piezasZona` y `laminasLuego` en main.ts | `__hojasEnteras`, `__laminasDeUna` (antes de cargar) | `t5170_laminas.cjs` (compara cada pieza con la de su hoja), `t5180_arranque.cjs` |
| **El héroe volvió a la pantalla de elegir**: desde el 23 dic no se veía ni en las cartas (el horneado de la vida de los monstruos borraba todo lo que empezara con `bv_`, y las hojas de la vigilia de las ocho clases se llaman así). Recuperadas 39 hojas, y una prueba sin navegador que revisa que todo lo que los manifiestos nombran exista y mida lo que dicen | `herramientas/b3d/empacar_vida.py` | | `t5195_manifiestos.mjs` (5 s: correrla antes de cada publicación) |
| **La nieve sobre el hielo** (Glaciar, Grieta y el hielo del tema): era de un solo tono con un escalón de borde negro, como papel recortado. Ahora el viento la barre: el borde se deshace en granos, sube de a poco y lleva sus ondas | `hielo` en `hornear/suelos/suelos.py` | | `suelos.py lamina` |
| **El contorno sabe qué pisa**: el del héroe se oscurece sobre lo claro y los monstruos de los actos 4 y 7 llevan el suyo según el color del piso, que se leía de las baldosas viejas; con el piso vivo ya no se cargan y el contorno creía que todo era negro. Ahora cada piso vivo trae su color medio en `suelos.json` (`c`) | `colorSuelo` en `render/suelo_vivo.ts`, `hornear/suelos/suelos.py colores` | | `__luzPiso(id)`, `__contornoClaro()` |
| **El fuego suena por su tamaño**: cada pieza con llama suena con la fuerza de lo que arde (`lumbreDe`, el área de sus llamas): una vela callada, un asador bajo, la torre o la pira fuerte | `fuegosDe` en `audio/entorno.ts` | | |
| **Íconos de lo que no pasa por el motor 3D**: el Relicario, los trofeos, el Cirio, la llave, el collar y la barda de Thor también van pintados al óleo (molde propio o boceto a mano) | `hornear/iconos/propios.mts` y `bocetos_propios.py`, `iconoD2` en `ui/objetos_d2_ui.ts`, `iconoThor` en `ui/comun.ts` | `__iconosPixel` | `t5161` |

Los originales de las pinturas (`/tmp/requiem-pruebas/*_hf`) y el modelo de profundidad no se suben: con lo que hay en `mov/extra/portada/pelis/` el juego no los necesita.

## Aldeas vivas, el fuego de verdad y nadie patina en los pueblos (24 dic 2026, rama de las aldeas)

Rick: "Los NPCs de las aldeas, flojos, quiero que tengan más vida, que sean más dinámicos, no así de sosos", "donde hay fuego recuerda que tenemos código de fuego, hay uno en las
aldeas que está como chimbo y esto en páramos de Velmora algo así", "no quiero que los personajes patinen, que si corren sea proporcional a sus zancadas. Por favor quiero perfección".

| Qué | Dónde | Volver a lo de antes | Se mira con |
|---|---|---|---|
| **Gente que vive en cada pueblo**: 47 personas sin nombre y 14 clases de animal con cuerpo propio, distintas en cada acto (Refugio: la viuda que reza, el leñador, el abuelo que cuenta, dos niños, el miliciano, el herido y la novicia que lo cura, el sepulturero; Oasis: aguadora, mercader, los de los dados, el camellero con su camello echado; Muelle: cargador, redera, tamborero, pescadora, cazador; Fortín: centinela, los que beben, la leñadora, el curtidor, dos niños que se tiran nieve; Bastión: soldados, el de la muleta, la enfermera, el escudero; Barco: el que hala la soga, el borracho, la que espera, el pescador; Campamento del cielo: peregrinos y la marcada). Cada uno tiene un plan de varios pasos (carga, descarga, reza, cava, corta, descansa, va al fuego) y no un bucle; conversan de a dos con gestos (46 charlas) y sueltan frases en globos que esquivan el HUD | `datos/aldeas.ts` (quién es quién y qué dice, español e inglés), `juego/aldea.ts` (dónde se paran, planes, charlas, niños, animales, reacciones), `render/aldea_mundo.ts` (globos, trastos, nieve, dados), ganchos en `juego/pueblo_vivo.ts` y `render/escena.ts` | `__aldeaVieja` | `t5100_aldea_fotos.cjs <et> <pc\|pc1080\|movil> <pueblos>`, `t5120_aldea_sim.mts todos 4 150` (sin navegador: trabados, encimados, tapando lo fijo, sin decidirse), `t5140_aldea_juego.cjs [pc\|movil]`, gancho `__aldea()` |
| **Los que tienen nombre** alternan su oficio con estirarse, mirar, calentarse las manos y conversar, cada uno a su tiempo; rodean al héroe, te llaman si tienen un encargo y no dejan de atenderte de golpe | `juego/pueblo_vivo.ts`, `juego/aldea.ts` (`Rut`) | `__aldeaVieja` | `t2500_pueblo_vivo.cjs`, `__pueblo()` |
| **Reaccionan**: te miran, saludan, se corren de tu camino con pasos de verdad, comentan la sangre que traes (la sangre se va sola a los segundos de llegar), los niños se asustan o siguen a Thor, las gallinas y los gatos huyen, los pájaros levantan vuelo, se agachan si truena. Nadie sin nombre se puede elegir y nadie tapa el baúl, la piedra ni las salidas | `juego/aldea.ts` (`reaccionar`, `apartarse`, `noTapa`), `juego/heroe_vivo.ts` | `__aldeaVieja` | t5140, t5120 |
| **Nadie patina en los pueblos**: el que anda es una cola de cuadros donde un pie nunca se mueve del piso. El paso se horneó de nuevo con el pie clavado (`__pasoFirme`, 16 cuadros, cada cuerpo con su zancada y su cadencia), y el motor planea los pasos para caer justo: camina en los 8 rumbos por tramos derechos, dobla girando sobre el pie que sostiene, se da vuelta marcando el paso, corta el último paso o reparte menos de un 4 % entre todos, y el que corre frena caminando. Los animales de cuatro patas van en diagonal y doblan al caer. Todos parados con los pies juntos | `juego/pasos.ts` (el motor), `datos/pies_aldea.json` (dónde pisa cada pata, sale de `b3d/aldea_bichos.mts`), `b3d/aldea_datos.cjs` (`PASOS`), `b3d/hornear_b.cjs` (`ALDEA_B=1`), `b3d/empacar_aldea.py` | `__pasoAldeaViejo` | `t5150_pies_aldea.mts <et>` (sin navegador, cada cuerpo en 8 rumbos y diez casos, pata por pata), `t5151_pies_tabla.py antes ahora`, `t5152_pies_juego.cjs [pc\|movil]` (en el juego), `t5153_pies_pixeles.py` (el pie dibujado), `__piesLog` |
| **El fuego del mapa, uno solo y vivo**: 294 variantes de 146 piezas (932 focos) con una llama que es un fluido por cada foco, del ancho de su leña, metida entre lo de atrás y lo de adelante; brasas que laten, chispas que suben torcidas, humo, vapor en las ollas, la leña que truena y la luz del piso y de la gente que titila con ESA llama. El viento y el que pasa corriendo la doblan. Dos fuegos vecinos nunca hacen lo mismo. También la fogata de la vigilia y de elegir clase, las velas, los tronos de los jefes, las bocas de los hornos de la Fragua y las chimeneas | `render/{lumbre_viva,hoguera,hornos,chimeneas}.ts`, `datos/lumbre_focos.ts` (generado), `hornear/lumbre/` (`lenas.ts` la leña nueva, `viejas.ts` las piezas de siempre sin su llama, `hornear.mts` y `empacar.py`) | `__fuegosViejos` | `t5111_lumbre_lab.mts <pieza>` (sin servidor), `t5112_fuegos_juego.cjs <et> <vista> <zonas>`, `__lumbre`, `__avivarFuego`, `__chimeneas()` |

- **Cómo se hornea** la gente de las aldeas: `ALDEA_B=1 CUADROS_B=<carpeta> HILOS=2 node juego/herramientas/b3d/hornear_b.cjs <ids|gente>` (`ACCS=caminar,correr` solo el paso), los animales
  `npx tsx juego/herramientas/b3d/aldea_bichos.mts` y después `PIEZAS_B=<carpeta> CUADROS_B=<otra> DATOS=0 SANGRE=0 node juego/herramientas/b3d/hornear_bestias.cjs <ids>`, y se empacan juntos con
  `python3 juego/herramientas/b3d/empacar_aldea.py <gente> <animales>` (`SAL_B=<copia>` ensaya). Solo toca las claves `al*` y lo que les faltaba a los que tienen nombre: los que ya caminaban
  en su atlas `b_<id>` llevan el paso nuevo como `p_caminar`, y el reposo del pueblo es `p_quieto`. En el teléfono el paso (`alp_`) se baja cuando alguien va a andar: hasta que está, espera parado.
- **Medidas del paso** (t5150, 86 cuerpos, pata por pata; meta: 1 punto por cuadro y 4 % de la zancada en todo el apoyo). Antes y ahora, el peor por cuadro en puntos, el peor apoyo en % de la
  zancada y los apoyos fuera de meta: caminar 20,8 y 42 % (79 % afuera) a 0,96 y 3,3 % (0); correr 10,8 y 68 % (90 %) a 0,77 y 2,4 % (0); arrancar y frenar en corto 39 y 115 % (63 %) a 0,87 y
  3,3 % (0); darse vuelta 13 y 73 % (100 %) a 0,79 y 1,2 % (0); rodear 32 y 65 % (67 %) a 0,96 y 3,3 % (0); apartarse del héroe 1,1 y 35 % (90 %) a 0,8 y 1,2 % (0); cambiar de idea 30 y 122 %
  (94 %) a 0,96 y 3,3 % (0); huir 8 y 87 % (93 %) a 0,4 y 3 % (0); los siete pueblos con el héroe paseando 28 y 116 % (92 %) a 0,85 y 3,3 % (0). Llegan a su punto exacto (el peor de cada
  veinte a 0,07 casillas). En el juego, en el
  teléfono (t5152, tres pueblos): 553 apoyos, 0 fuera de meta, el peor 0,78 puntos y 3,1 %. Tabla: `/tmp/requiem-pruebas/aldeas/pies/tabla.png`.
- **Simulación de los siete pueblos** (t5120, 3 semillas x 4 héroes x 150 s): 0 trabados, 0 encimados, 0 tapando lo fijo, 0 sin decidirse. De paso salieron y se arreglaron: el que miraba a algo
  que caía justo entre dos rumbos temblaba girando (el rumbo se mide desde donde está plantado, `plantado`), los niños se pillaban sin moverse del sitio, el que se apartaba del héroe pasaba por
  encima de otro, y el que tenía el paso tapado giraba para un lado y para el otro.
- Ojo: los atlas `o_lumbre_*` y los `al*` son archivos sin seguir hasta que se confirman: una vez se perdieron los de los fuegos (90 en cada carpeta) y se rehicieron con `hornear/lumbre/empacar.py`
  desde `/tmp/w/lumbre`. La lista exacta de lo que va está en el informe.
- **Flojo**: nadie lo jugó en un iPhone de verdad ni lo oyó. Faltan sonidos propios en el banco (el cacareo, el ladrido, la risa de los niños, la tos) y `audio/entorno.ts` no reconoce por el nombre
  los asadores, candelabros y cirios como fuego. Los textos nuevos (frases, charlas y sus versiones en inglés) esperan que Rick los lea. La nieve que queda al pie de todo en el Fortín también
  queda pegada a los leños de la fogata. El paso viejo de los siete que ya caminaban (`b_<id>/caminar`) sigue en sus atlas sin usarse.

## 25 de diciembre: el acto 4 y las paredes de los siete actos, las estatuas, los poderes que respetan el escenario y el misterio (rama `movimiento`)

Rick: "Lancé una bomba con la alquimista y parte del fuego quedó detrás de una estatua. Los poderes, sea cual sea, deben ser consistentes con los escenarios", "una historia que me deje conectado
horas y horas", "que quede AAA".

| Qué | Dónde | Volver a lo de antes | Se mira con |
|---|---|---|---|
| **Los poderes respetan el escenario.** Tres causas: (1) la estatua se ordenaba entera con el número de su punta de adelante, así que lo que ardía al costado o delante quedaba debajo; ahora lo grande también se parte en tiras cerca de un poder (`cajasPoder`) y lo que nace delante se sube encima de la pieza (`subir`). (2) Las llamas, púas y cristales se regaban en un círculo sin mirar: nacían adentro de la estatua o del otro lado del muro; ahora salen del centro y se frenan contra lo alto (`hastaDonde`). (3) La onda de un golpe no le pega al que está del todo tapado por un muro (`alcanzaGolpe`; el que asoma, cobra) y lo que se tira adentro de algo alto revienta contra la cara que mira a quien lo tiró (`caeAfuera`). Lo que llueve del cielo no mira muros (`LLUEVE`) | `mundo/tapa.ts`, `render/bajo_lo_alto.ts`, `render/llamas.ts` (`ponerDesde`), los módulos de las ocho clases | `__poderesCruzan`, `__poderesEnteros` | `t5400_poder_escenario.cjs <et> <clase> <poderes> [zona:regex]` (de 35 fallas a 0 con la bomba) |
| **El piso que arde son llamas**, cada una parada en su sitio: la mancha difusa de la biblioteca vieja iba cortada en franjas y las puntas quedaban detrás aunque el fuego estuviera delante. Con ella salieron los demás dibujos viejos que pedían los monstruos, los jefes y el piso (aros de neón, el pentagrama morado, el polvo gris): 32 nombres con la materia nueva | `MUNDO` en `render/pfx_nuevos.ts` | `__fxMundoViejos` | `window.__horneadosVistos = {}` anota lo que todavía se dibuja de la biblioteca |
| **Las estatuas de los siete actos** (102 láminas): eran muñecos del motor viejo pintados de piedra, y `mon_estatua` ni estaba horneada (un estorbo invisible en las abadías). Ahora son los cuerpos del modo B tallados (pliegues, grietas, lo que se rompió) con la piedra de cada tierra y lo que le hizo (musgo, arena, nieve y carámbanos, enredadera, brasa, percebes, oro), en su pedestal. Cuatro por tierra donde había una (`tie_estatua`), la `d` llora sangre | `b3d/{estatuas_datos.cjs,estatuas_extra.mts,empacar_estatuas.py}`, `catalogo/pedestales.ts`, `piedraDeSuTierra` en `mundo/zona.ts` | `__estatuasViejas` (solo dónde va cada una) | `empacar_estatuas.py lamina <png> [regex]` |
| **Las paredes de los siete actos y el norte**: la obsidiana viva de la Garganta y del Corazón, los pilares y la roca de las cuevas heladas, la escalera de subir de la piedra de cada acto, las paredes en y con su propia luz, lo que cuelga del muro sin su lienzo de ladrillo (`obr_*`), el derrumbe de cada tierra (`tie_escombros`, 104 formas; `pie1` a `pie4` al pie de los muros) y el contrafuerte, que eran cajas, es el pilar del muro que tiene al lado | `catalogo/{obsidiana,hielos,muros_y,escombros_tierra,ruinas}.ts` | al hornear `__obsidianaVieja`, `__hielosViejos`; en el mapa `__piedraUnica` | `t1020_pieza_lab.mts` |
| **Los braseros y la antorcha de las puertas de la abadía** (`mon_brasero`, `mon_antorcha`: cajas y tres palos rectos, y son lo que más se repite en las abadías, las catacumbas y el acto 6): hierro forjado con patas en S, corona de púas y piña, columnillas y capitel, calaveras bajo el cuenco, y el pilar de sillares oscuros con su ménsula de voluta. La boca del fuego queda donde estaba | `catalogo/monasterio.ts` | git | `t1020_pieza_lab.mts "mon_antorcha,mon_brasero"` |
| **Los hitos con gente de verdad** (el gigante, la puerta de los jarls, el cáliz, la Abadesa, la campana, la escalera): la obra sin sus muñecos y encima los cuerpos nuevos | `b3d/empacar_hitos.py`, `catalogo/hitos_gente.ts` | git | `empacar_hitos.py lamina` |
| **Una zona ya no puede quedar sin muros** porque salió otra versión con el juego abierto: si un archivo ya no está, la lámina se arma sin esa pieza (antes, al quinto intento, salía vacía entera) y el juego busca la versión nueva. Y la recarga espera un momento de calma (nunca en pelea, con un jefe despierto ni a mitad de una película) | `noEsta` en `motor/mini_obra.ts`, `faltaArchivo` en `motor/cuerpos_grandes.ts`, `entraVersion` en `main.ts` | git | `t5410_falta_archivo.cjs [pc\|movil] [zona]`, `t5411_version_nueva.cjs` (contra el juego armado) |
| **Los rectángulos oscuros alrededor de cada fuego** con la luz avanzada (la de por omisión en el teléfono y en los PC con tarjeta): el relieve y el alto de las láminas de los fuegos (`o_lumbre_*`) y de las piezas sin su plato (`o_sueltos_*`) se guardaban sin transparencia, así que cada pieza ponía un rectángulo de relieve falso encima del piso. Llevan 255 donde está la pieza, 128 donde arde y 0 en lo demás, como todas. **Ojo: en la nube el juego sale con la luz clásica: lo que ve Rick se mira con `GPU=1 LAB=1 _m_mira.cjs ... movil`** | `lumbre/empacar.py`, `disolver_discos.py` | git | `t5196_relieves.py [rapido]` (va en `despues.sh`) |
| **Los cuerpos rayados con la luz avanzada** (25 dic): el alto (`_h`) de las 649 láminas del modo B (héroes, monstruos, gente, jefes) se guardó con compresión de foto y lleva el entero en el rojo y la fracción en el verde: filas que debían decir 28, 27, 26 decían 79, 0, 82. Uno de cada diez puntos del cuerpo salía 33 niveles más claro o más oscuro. Se recuperó de las mismas láminas, sin hornear (`sanar_altos.py` explica cómo), y ahora va sin pérdida, redondeado a medio punto y pesa la mitad (375 a unos 180 MB). Los cinco empacadores pasan por `alto_sano.py` | `b3d/{alto_sano,sanar_altos}.py` | git | `t5196_relieves.py` (falla si un `_h` va con pérdida) |
| **El héroe y los cuerpos junto a un fuego se lavaban** (el tinte aclara lo que ya es claro y quedaban de un solo color, con el filo blanco como papel recortado): antes del tinte el cuerpo recibe un degradé hacia la luz (lado de luz, medio y sombra fría) y el filo del héroe pasa a oscuro | `volumenDeLuz` en `render/luces.ts`, `contorno` en `render/heroe_legible.ts` | `__cuerpoLavado` | `_m_heroeluz.cjs` |
| **La piedra alta con su propio relieve** (la Catedral de Santa Oria, las paredes de la Abadía y de la Catedral de Ysmeral, las casas, las torres, los hitos, los árboles grandes: todo lo que mide más de 200 puntos y lleva bruma): se pintaba desde su copia con bruma y sin su relieve, así que con la luz avanzada la fogata la alumbraba con el dibujo de lo que tenía detrás (el pasto, el empedrado y el escombro impresos en la fachada; el portal de la Catedral ni se leía) | `conRel` en `render/escena.ts` | `__brumaSinRelieve` | `_m_ventana.cjs` (no se sube) |
| **El muro que se abre para verte** dejaba una banda recta de arriba a abajo: la franja entera iba a medio relieve, no solo el hueco, y donde detrás no hay nada ese medio cae en la marca de lo que brilla solo (alfa 0,38 a 0,62 de `_n`) y soltaba resplandor. Ahora el relieve entra con la misma ventana que el dibujo y en sus propios lienzos (los de la rueda de 160 se podían pisar entre franja y franja en una pelea grande) | `relieveRecortado` y `mascaraRelieve` en `render/recorte.ts`, `ganchoVentana` en `render/luz_gpu.ts` | `__ventanaMedia` | `_m_ventana.cjs` |
| **El borde de luz** de los cuerpos va a menos de la mitad con la luz avanzada (la tarjeta vuelve a encender ese mismo canto: junto a una luz fría salía un neón blanco). **Los vitrales** y los fuegos no se pintan hasta que su pieza bajó (flotaban sobre el pasto). **Thor en su panel** va de tres cuartos, a puntos enteros y con su nicho de luz. La bolsa del teléfono sin la línea de restos de arriba | `reflejos` en `render/luces.ts`, `dibujarVivos` en escena.ts, `panelThor` y `vistaMovil` en `ui/juego_ui.ts` | `__filoNeon`, `__thorFrente` | `_m_vistas_movil.cjs` (no se sube) |
| **La luz de una fogata sobre los techos cortaba en seco** (una raya recta de luz en las casas de los Picos y el Refugio): la lámpara fija recortaba lo de delante con la caja de la pieza. Ahora lo alto que le queda delante se recorta con su silueta de verdad | `loDeDelante` y `recortarLoDeDelante` en `render/luz_forma.ts` | `__lamparaCaja` | `_m_var.cjs` |
| **El héroe, Thor, la gente y los monstruos junto a una luz fuerte** quedaban de un solo color (muñeco de cobre junto a la fogata, fantasma celeste junto a la luz fría): el resplandor de pantalla se suma encima de todo. Sobre cada cuerpo ya alumbrado va al 40 %, con la silueta de lo alto que tiene delante descontada. Mismo costo (medido con 24 cuerpos) | `resguardarCuerpos` en `render/escena.ts` | `__cuerpoCobre` | `_m_var.cjs` |
| **Telarañas, árboles muertos, hongos y la cabaña nevada** (18 piezas, mismos nombres, variantes y huella): la telaraña era una reja de sogas entre conos apilados, el árbol de la jaula una pajarera, los secos y los quemados tocones lisos, los hongos de cuento de hadas y el techo una losa. Ahora la seda es de cientos de hebras de un punto que cuelgan y se tapan con la piedra, hay capullos y gente que todavía se reconoce, los árboles se cierran como garras (con brasa en las grietas en el 5, nieve en cada rama en el 4 y oro con sangre seca en el 7), los hongos se deshacen en tinta, sangran o alumbran como medusas, y a la nieve del techo se le vino abajo un paño | `catalogo/{seda,telaranas,arbol_garra,arboles_muertos,arboles_tierras,hongos_muertos}.ts`, `mantoTecho` en `casas.ts` | git | `t1020_pieza_lab.mts` |
| **Las rocas del borde de cuevas y minas** (`roca_penasco` familias `c` y `m`, 144 variantes; unas 20 000 puestas en 10 semillas): tenían la espalda plana y de costado o de atrás se veían cortadas a cuchillo. Ahora la espalda se abomba, sube con su retiro y lleva sus grietas y sus bloques caídos, y el musgo lo pone la piel, metido en las juntas (las matas sueltas quedaban flotando al costado) | `macizo` en `catalogo/roca_viva.ts`, `cuadro` en `hornear/textura/enriquecer.py` | al hornear `__espaldaPlana` | `t1020_pieza_lab.mts "roca_penasco:c_a1_3+m_a1_5"` |
| **Un rectángulo de otra pieza debajo de cada telaraña de rincón** (unas 65 por partida, en criptas, catacumbas y cuevas): lo que se mece se partía contando desde el piso, y lo que está pegado arriba en el muro leía 42 filas más de las que mide y se traía de la lámina lo que hubiera abajo (cabezas, sangre, un arco). Ahora cuelga de arriba | `pende` en `render/escena.ts` | `__cuelgaBasura` | `t5420_cuadro_ajeno.cjs [movil\|pc] [zonas\|todas]` (falla si una pieza lee fuera de su cuadro) |
| **Las caras de los cadáveres, las horcas y las caravanas** (65 piezas, 292 caras) se partían junto al héroe con los datos de la primera cara: cortes corridos y hasta 8 filas de otra pieza. Cada cara lleva los suyos (`id\|v~n` en `suelo_sprite.json` y `capas_sprite.json`) | `claveSuelo` en `render/escena.ts`, `t3201` y `t3202` | `__carasSinDatos` | `t5420_cuadro_ajeno.cjs` |
| **Una raya vertical de sombra que caminaba con el héroe** sobre las piedras vecinas: las tiras que toca un cuerpo mandaban su sombra horneada al fondo y las demás la dejaban encima de lo de al lado. Ahora espera lo mismo que la pieza, salvo que haya un cuerpo de por medio (va justo debajo de él) o un poder ardiendo ahí | `profPiso` en `render/escena.ts` | `__pisoAlFondo` | `_m_var.cjs` |
| **Los cuadros que cambian de tamaño** (245 piezas que se mueven: banderas, la torre partida, los congelados) se partían con las medidas del primer cuadro y leían filas de otra pieza en los demás. Las tiras se corren lo que se corrió el ancla y no pasan del borde. Y la pieza que se cambia por la de su tierra (el puente seco, el respiradero, la lava apagada) usa sus propios datos | `correrPartes` y `cortarFranjas` en `render/orden_piezas.ts`, `cuadro0` en `render/escena.ts` | `__cuadroSinCorrer` | `t5420_cuadro_ajeno.cjs movil todas`: 98 zonas, 1,6 millones de dibujos, 0 fuera de su cuadro (antes 6 piezas) |
| **Lo que cae del cielo cortado en rectángulos junto a una pieza alta** (los meteoros de la arcanista y de la druida al lado del gigante del Glaciar, la columna del templario, las flechas de la cazadora): la pieza se partía solo en 80 x 92 puntos alrededor del pie del poder y lo de más arriba le tapaba el dibujo a pedazos. Ahora cada dibujo de poder declara lo que ocupa (`caja`: calculada en llamas, fogonazos, pilares, anillos, reventones; de la tabla `render/cajas_poder.json` en los módulos de las clases) y el TRAMO de la pieza que el poder pisa y tiene detrás **baja** justo debajo de él (antes subía el poder, y con eso la nube de la bomba quedaba encima de sus propias llamas y un cuerpo de por medio lo impedía). Y lo que llueve ya no cae adentro de la estatua (`caeAfuera` en los golpes regados de `juego/mundo.ts`), ni los brotes de cada escalón del poder (`puntoFx` en `mundo/tapa.ts`) | `cajaDe`, `cajasPoder`, `bajarLoAlto` en `render/bajo_lo_alto.ts` | `__cajaCorta`, `__altoNoBaja`, `__subidaSola` | `t5430_cajas_poder.cjs todas` mide lo que ocupa cada dibujo de los poderes de las 8 clases y falla si se sale de su caja (`ESCRIBE=1` pone al día la tabla: **correrlo al tocar el dibujo de un poder**). `t5400` ahora esconde la pieza con el tiempo casi quieto y compara punto por punto (`PARES=1` guarda las fotos) |
| **Lo que dice un fantasma parado arriba en la pantalla** del teléfono caía debajo de los botones: se corre al sitio libre más cercano (abajo o a un lado) que no pise el HUD ni caiga encima del héroe, y se queda ahí. Y el nombre largo del minimapa («La Guarida del Hambre: el Nido de la Madre») deja solo el lugar en vez de achicarse hasta no leerse | `sitioEco` en `ui/historia_ui.ts`, `marcoMinimapa` en `ui/hud_piezas.ts` | `__ecoTapado` | `_m_gira.cjs` |
| **La imagen de Cine se apagaba sola a los 10 segundos** (Rick en su PC): la guardia contaba como lento todo cuadro de más de 33 ms, y 30 cuadros parejos (una pantalla a 30, el ahorro de energía del navegador) dan justo eso. Lo que el jugador elige en Opciones no se le quita más: ni la Cine ni la Luz avanzada prendida a mano (campo opcional `luzElegida`) | `vigilar` en `render/cine_gl.ts`, `fijarAvisoLuz` en `main.ts` | `__cineGuardiaVieja` | `t5440_cine_queda.cjs` (`VIEJA=1` repite el error) |
| **Las imágenes de los objetos** (631 formas: armas, armaduras, joyas, gemas, runas, pociones, lo de Thor): pintadas con el pintor libre encima de la forma del motor, el juego les devuelve los colores de cada pieza | `juego/hornear/iconos/objetos.py`, `elegidos_obj.json`, `ui/{oleo_forma,oleo_objetos}.ts` | `__iconosViejos` | `t5161_iconos_objetos.cjs` |
| **El misterio que cruza los siete actos** («La piedra boca abajo»): huellas en el mundo, preguntas a la gente, escenas breves entre actos, una misión y su cierre. **No contarle a Rick de qué va**: que lo descubra jugando. Nada de lo guardado cambia, solo campos opcionales | `mundo/{piedra,mision_piedra}.ts`, `juego/{piedra,piedra_final,sitios}.ts`, `ui/{piedra_ui,cine_suenos,suenos_pintor}.ts`, `render/huella_viva.ts` | `__sinPiedra` | `t4800_piedra.cjs [pc\|movil] [partes]`, `t4801_piedra_sitios.mts` |

### El PC con tarjeta: nadie lee esperando (25 dic 2026)

Rick en su PC (RTX), peleando en el acto 4: unos 20 cuadros por segundo, contados en su video. En la nube no salía por ningún lado: **aquí el lienzo 2D vive en el procesador** (`chrome://gpu`: «Canvas:
Software only», también con `GPU=1`). En un PC vive en la tarjeta, y leerlo (`getImageData`, dibujar un lienzo de la tarjeta en uno `willReadFrequently`, `readPixels`, y también `getBufferSubData` aunque su
aviso ya haya llegado) **para el juego hasta que la tarjeta vacía toda su cola**. En una pelea eran 5 a 10 lecturas por cuadro.

- **Cómo se ve ahora**: `GPU=2` en `comun_pruebas.cjs` usa una tarjeta simulada (Mesa llvmpipe por EGL: `--use-angle=gl-egl` con `LIBGL_ALWAYS_SOFTWARE=1`), la única que pone los lienzos en la tarjeta. Es
  lenta (3 cuadros por segundo a 1080), pero el perfil dice la verdad: antes el 82 % del tiempo del juego era esperar (`getImageData` 63 %, `getBufferSubData` 15 %, y al quitar una crecía la otra), ahora 0 y el
  hilo queda libre el 76 %. Sumar siempre `BANDERAS=__atlasLienzo`: el juego no reconoce a llvmpipe como tarjeta y no pone los atlas en lienzo.
- **La regla**: en pelea, al caminar o al matar, nada lee un dibujo directo. Se pregunta a `motor/lectura.ts` (`lecturaDe`: qué puntos son cuerpo y cuánta luz tienen; `puntosDe`: los cuatro canales;
  `leerImagen`: una imagen ya sacada), que contesta desde un hilo aparte (`lectura.worker.ts`). `null` es «viene en camino, pregunta otra vez» y `undefined` «no vive en la tarjeta, léelo directo». Los atlas de los
  cuerpos (`esCuerpo` en assets.ts) pasan al hilo apenas bajan; lo suelto se pide la primera vez. `__lecturaVieja` vuelve a lo de antes.
- **Quién leía**: `claveRealce` (la luz de cada cuerpo; el héroe al vuelo ahora se mide cada 2,5 s), `huella` (dinamica.ts), `mascaraDe` (electro.ts), el contorno de los actos 4 y 7 (`contornoDe`: 4 o 5 por cuadro, ahora
  `contornoLeido` lo arma con números), la silueta del héroe al vuelo (`porHilo` en vuelo_b.ts y `__vueloTabla` en pintar_b.html), el charco de los muertos (`prepararSinCharco`, que lo pide apenas empieza a
  caer), los fuegos nuevos (lumbre_viva.ts) y el color de las bocanadas (`rgbDe`).
- **Prueba**: `t5450_lectura.cjs [zonas] [clase]` cuenta las lecturas que paran (antes 5 por cuadro, ahora 0; `VIEJA=1` lo de antes) y compara punto por punto lo que contesta el hilo, el contorno y la tabla del héroe (0
  distintos). Correrla al tocar cualquier cosa que lea dibujos.

- **Hornear piezas del mapa**: `RELIEVE=1 GRUPOS=o SOLO=<ids> CLAVE='<regex sobre "id|variante">' npx tsx juego/hornear/hornear.mts && python3 juego/hornear/atlas_webp.py` y **siempre** después `bash
  juego/hornear/despues.sh` (15 min: el uso de cada pieza en 10 semillas, el plato de tierra fuera, cajas, capas, siluetas, altos, la copia de /prueba y cada pieza en su archivo). `disolver_discos`
  va con el uso entero: con una lista a medias las demás vuelven a tener su plato. Una pieza con fuego tiene su gemela sin llama (`lu_<id>`): `META=9 npx tsx juego/hornear/lumbre/hornear.mts 0/1 <ids>`
  y `lumbre/empacar.py` antes de `despues.sh`.
- **La piel**: las piezas de antes del 24 de diciembre (roca, muros, árboles, cosas del campo) llevan encima la pasada de grietas, musgo, óxido y cal (`hornear/textura`). Si se vuelve a hornear una, después de
  `atlas_webp.py` y antes de `despues.sh`: `npx tsx juego/hornear/textura/rampas.mts /tmp/rampas.json`, `g++ -O3 -march=x86-64-v2 -shared -fPIC -o /tmp/enriquecer.so juego/hornear/textura/enriquecer.cpp` y
  `SOLO=<su hoja nueva> python3 juego/hornear/textura/enriquecer.py todo <carpeta vacía> 2`. Sin eso sale lisa.
- **Piezas con hilos o con un retoque por punto**: `conTejido(fn, escala)` (`catalogo/arboles_muertos.ts`) da `armar` y `pintar` a la definición. `fn(v, f, a)` devuelve a su tamaño final `ps` (piezas), `hs` (hilos:
  puntos del mundo, cuánto tapan y su color, con `brasa` alumbran solos), `luz` y `tras` (retoque sobre lo ya pintado, con su normal y su alto: `venas` la brasa en las grietas, `nevada` la nieve donde mira arriba).
  `propio(id, v)` es el azar de cada variante: con el de la semilla todos los árboles salen con los brazos en el mismo sitio.
- **Hornear estatuas**: los cuerpos (`GRANO=0.22 DATOS=./estatuas_datos.cjs SAL=/tmp/w/estatuas/cuadros DIRS=s,so,se node juego/herramientas/b3d/hornear_muertos.cjs`, y con `ESC=0.85` y `0.7` los de las
  piezas de dos y de una casilla en `chicos` y `minis`), los pedestales (`npx tsx juego/herramientas/b3d/estatuas_extra.mts`), `python3 juego/herramientas/b3d/empacar_estatuas.py hornear` y `despues.sh`.
- Lo que se cambia por la piedra de cada tierra va al final de la zona, sin azar y sin tocar `bloq`: la planta, el paso y lo guardado no se mueven.
- **Los objetos pintados**: `objetos.mts` saca el molde neutro de cada forma, `objetos.py lista <sale.json> <claves|todo> <fuerza:semilla,...>` arma los encargos del pintor libre y `ORDEN=57_1,48_1,50_1
  python3 juego/hornear/iconos/objetos.py junta [claves]` recorta y monta (20 min las 631). La versión escogida de cada forma va en `elegidos_obj.json` con la clave tal cual sale en el nombre del archivo.
- **Medido el 25 dic**: poderes de zona de las 8 clases contra una estatua, por cuatro caras, en PC y teléfono (t5400): 0 metidos adentro. Lo que marca (el gran crisol, la bola y la flecha cometa) es la
  mitad de atrás de un aro que pasa por detrás de la estatua, y está bien. Los 7 jefes ya no piden ningún dibujo de la biblioteca vieja, solo su aro de aviso.
- **Flojo**: nadie lo vio en un iPhone de verdad. El relieve (`_n`) de los cuerpos del modo B sigue comprimido con pérdida (el color de cada dos puntos se mezcla: uno de cada diez puntos sale 9 niveles
  corrido, no se nota): para dejarlo perfecto hay que hornear los cuerpos otra vez con `REL_Q=0`. Los textos del misterio esperan que Rick los lea jugando.
