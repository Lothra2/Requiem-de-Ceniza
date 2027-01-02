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

## Índice de notas (carpeta `notas/`)

Este archivo es lo que hay que saber siempre. Lo demás vive en `notas/`, por tema (25 dic 2026: todo junto pesaba casi 1 MB y releerlo gastaba créditos). Cuando algo de arriba dice «ver "…"», el
título está en una de estas listas: buscarlo con `grep -n "^## .*<título>" notas/*.md` y leer solo esa sección. Al cerrar un frente, su sección va en el archivo de su tema (lo nuevo, en `notas/diciembre.md`) y acá
arriba solo queda el renglón en «Trabajo en curso».

- **`notas/mundos.md`** (Los mundos: trazado, lugares, muros, roca, monumentos y cada zona con lo suyo): Mundos: campamentos, lugares y salas · Mundos, oleada 2 · Mundos, entrega 3 · Mundos, entrega 4 · Mundos, entrega 5 · Mundos, entrega 6 · Mundos, entrega 7 · Mundos, entrega 8 · Mundos, entrega 9 · Mundos, minas sin obra · Mundos, entrega 10: roca viva · Cada zona con lo suyo: el acto 1 · Cada zona con lo suyo: el acto 2 · Cada zona con lo suyo: el acto 3 · Cada zona con lo suyo: el acto 4 · Cada zona con lo suyo: el acto 5 · Cada zona con lo suyo: el acto 6 · Cada zona con lo suyo: el acto 7 · Monumentos de los actos 2 a 7 · El pueblo grande, a la altura de la gente · El héroe debajo de las piezas · Nada sobre el río.
- **`notas/enemigos.md`** (Los enemigos: reparto, firmas, mods, cuerpos del acto 1 y el recorrido del modo B): Enemigos repartidos, no campamentos · Más enemigos, como en Diablo 2 · Familias con firma · Monstruos con firma y mods que se leen · Monstruos del acto 1 en el B, primera tanda · Monstruos del acto 1 en el B, segunda tanda · Recorrido del B (Fase 5).
- **`notas/objetos.md`** (Objetos, trajes, botín, relicario, armas y armaduras): Objetos y ambientación · Botín en evolución · Objetos de Diablo 2 · La ficha larga del objeto · Revisión de armas y armaduras en el B · Matriz del equipo en el modo B · La forja del B: el arma con la forma de su nivel.
- **`notas/poderes.md`** (Poderes, armas vivas, efectos y su orden en el mundo): Armas vivas, cofres, poderes y siluetas · Auditoría en video · El peso de los poderes · Poderes del templario rehechos · Las auras del templario a su radio · Poderes de la arcanista rehechos · Poderes de la cazadora rehechos · Poderes del nigromante rehechos · Poderes del berserker rehechos · Poderes del monje rehechos · Poderes del alquimista rehechos · Poderes del druida rehechos · Los poderes no se montan sobre lo alto · Los poderes a su tamaño · Poderes de otro nivel · Los siete poderes viejos · Los poderes que se ven crecer.
- **`notas/jefes.md`** (Los siete jefes con pelea propia y su presentación): La presentación del jefe de acto · Jefes con pelea propia: la Abadesa · Jefes con pelea propia: Khamer-Ul · Jefes con pelea propia: la Madre Ciénaga · Jefes con pelea propia: Hjaldur · Jefes con pelea propia: Ozmaren · Jefes con pelea propia: lo flojo cerrado · Jefes con pelea propia: la Campana que Ahoga · Jefes con pelea propia: Aun-Saar.
- **`notas/heroe.md`** (El héroe: cuerpo, movimiento, muñeco, vigilia, aspecto y golpes): El muñeco del inventario · La vigilia · La presentación de las clases · Caras y manos · Héroe encerrado · Héroe vivo · Héroe propio · Pulido visual · Flojo del héroe · El giro y el equipo nuevo · Dinámica del golpe · Prueba de movimiento A y B · Pies sin deslizar · Lo que faltaba hornear del B · El héroe de crear en el B, a su tamaño · Movimiento vivo · La arcanista del B, rehecha a la hoja de diseño · El héroe que se lee y la luz que no quema · La vigilia del B · La corrida con equipo recién puesto en el B · Gestos de la vigilia del B.
- **`notas/interfaz.md`** (HUD, menús, portada, teléfono y el Libro de Odrán): HUD Rosetón · Barras de vida y arrastre del inventario · Pulido de la interfaz · La portada · La portada de pixel · La portada ilustrada · El Libro de Odrán · Subir el nivel: animación del héroe, el paso a la vigilia, los viajes y el legendario · Lo flojo del táctil y la voz · El arte pintado de las clases · El teléfono en pelea (revisión de Fable, tanda 1) · El teléfono, menús (revisión de Fable, tanda 2) · Lo que delataba el taller y los detalles (revisión de Fable, tanda 3) · Lo flojo de la revisión de Fable cerrado (tanda 4) · Lo leve del B (tras la revisión de Fable) · La portada AAA · La arcada, HUD del teléfono.
- **`notas/cine_historia.md`** (Películas, intro, historia y canon, voces y pueblos vivos): Cinemáticas de acto en el motor · Historia y canon · Voz del héroe · Pueblo vivo · La intro y la llegada en el motor · El prólogo pintado de la intro.
- **`notas/rendimiento.md`** (Luz avanzada, imagen de cine, memoria y fluidez): Luz avanzada · El B en el iPhone: la memoria · Imagen de cine en WebGL · Rendimiento: corrida y arreglos · Rendimiento, segunda pasada · El PC con tarjeta: nadie lee esperando · Blindaje: el sitio contesta «ocupado» · Fluidez en el PC con Cine.
- **`notas/revisiones.md`** (Revisiones, arreglos sueltos y las reglas de Diablo 2): Arreglos del 22 nov 2026 · Auditoría de la primera hora · Reglas de Diablo 2 · Flojo de contenido · Arreglos del 1 dic 2026 · Revisión jugando · El informe de la sesión · Los primeros 10 minutos · El sitio en Cloudflare.
- **`notas/forja3d.md`** (Los siete jefes y las tomas de las películas en 3D: el taller que esculpe por código, el motor WebGL2, cómo se hace un jefe o una toma y las trampas).
- **`notas/acto1_3d.md`** (El acto 1 en 3D con acabado de pixel, rama `acto1-3d`, página aparte `/acto1/`: cómo está hecho, las 14 tierras, cómo se prueba y cómo se publica), **`acto1_3d_mapas.md`** (cómo se dibuja un mapa), **`acto1_3d_cuerpos.md`** (cómo se esculpe un cuerpo), **`acto1_3d_heroes.md`** (los héroes en 3D: el contrato de su cuerpo, su ropa y sus poderes) y **`acto2_3d.md`** (el acto 2 en 3D: sus diez tierras, el desierto, los jefes, cómo se mide y se juega).
- **`notas/acto3_3d.md`** (el acto 3 en 3D, Yhuantl: sus nueve tierras, sus cuerpos, el agua) y **`notas/acto4_3d.md`** (el acto 4, Hrimgard: el diseño de las nueve y el motor del frío. Cuenta sorpresas: no mostrárselo a Rick).
- **`notas/plan_3d.md`** (LEER PRIMERO para seguir con el 3D. El plan por rondas: el nombre en llamas y los menús de adentro, los actos 3 al 7 y los cinco héroes que faltan. Jugar sin internet ya está hecho. Arranca solo el viernes 1 de enero de 2027 a las 3:01 am de Vietnam, cuando a Rick se le renuevan los créditos, y sigue cada viernes a esa hora. Antes de eso no se gasta nada).
- **`notas/diciembre.md`** (Del 23 al 28 de diciembre: lo último y lo más usado (tablas por frente, archivo, bandera y prueba)): La noche del 23 de diciembre: el mundo, la luz, los poderes, el héroe y las películas · 24 de diciembre: el nombre, las cargas, el Paso del Glaciar, los jefes de su retrato, Aun-Saar vivo y las películas nuevas · Aldeas vivas, el fuego de verdad y nadie patina en los pueblos · 25 de diciembre: el acto 4 y las paredes de los siete actos, las estatuas, los poderes que respetan el escenario y el misterio · 26 de diciembre: el arma viva, por delante y a grano fino · 27 de diciembre: los siete jefes esculpidos en 3D y las tomas flojas de las películas · 28 de diciembre: el acto 2 en 3D, los dos héroes y el menú de sangre.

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
- **El arma viva por delante y a grano fino** (26 dic 2026): en la pantalla de elegir, las cartas, el muñeco y el mundo el fuego del arma va delante de lo que va delante, y el arma por fuera de la ropa en las 8 clases. Ver "26 de diciembre: el arma viva" en `notas/diciembre.md`. `t5610_arma_viva.cjs`.
- **Los siete jefes y las tomas flojas de las películas, en 3D** (27 dic 2026): cada jefe es el de su retrato pintado, esculpido por código, con luz física, luz en el aire, partículas en la tarjeta y desenfoque, en la
  pelea y en su película. El oficio en `notas/forja3d.md`, la tabla de banderas en "27 de diciembre" de `notas/diciembre.md`. `__jefes3dViejos` y `__tomas3dViejas` vuelven a lo de antes. Falta verlo en un iPhone y con una RTX.
- **La dirección principal es el juego de ahora** (26 dic 2026): `main` y `movimiento` van juntas y las dos direcciones abren lo mismo. Cómo se publica y dónde vive la partida, en "Publicar".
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
- **El PC de Rick** (25 dic 2026): juega también en PC, con tarjeta (RTX) e imagen de Cine. Lo que se elige en Opciones no se le quita nunca (`t5440`). Nada lee dibujos esperando a la tarjeta:
  se pregunta a `motor/lectura.ts` (`t5450`). Para medir como en un PC, `GPU=2 BANDERAS=__atlasLienzo`: con las opciones de siempre el lienzo vive en el procesador y esas trabas no se ven. Ver
  "El PC con tarjeta: nadie lee esperando".
- **Fluidez en el PC con Cine** (27 dic 2026): el mismo cuadro con un 40 % menos de procesador en pelea y sin tirones al llegar a un sitio. Cómo se mide sin tarjeta y la tabla de banderas en "Fluidez en el PC con Cine" de `notas/rendimiento.md`. Falta la foto del F3 en el PC de Rick.
- **Los actos 1, 2 y 3 en 3D** (rama `acto1-3d`, desde el 28 dic 2026): los tres actos **enteros** en three.js con acabado de pixel, en su página aparte (`/acto1/`, su propia partida, desde el nivel 30): 14 tierras del acto 1, 10 del acto 2 y 9 del acto 3 dibujadas a mano, con sus misiones, sus jefes, su gente y sus películas. Se juega con **seis** héroes completos: la arcanista, Rick el monje, Lavit el alquimista, la cazadora, el templario y, desde el 2 de enero de 2027, el berserker (cuerpo, movimientos, las 38 prendas y sus poderes. Faltan la druida y el nigromante). El acto 4 se está haciendo y sigue cerrado. El menú es el altar de sangre, con el de la máscara clavada y el nombre en llamas (29 dic). **Se juega sin internet** desde el 29 de diciembre (Opciones, Juego, «Sin internet»: ver "Jugar sin internet" en `notas/acto1_3d.md`, y volver a correr `compartido.mjs` al sumar héroes o actos). Rick aprobó el aspecto ("esto es lo que quería") y quiere que queden las dos opciones de Detalle, Pixel y Fino. Todo en `notas/acto1_3d.md`, `acto2_3d.md` y `acto1_3d_heroes.md` (los mapas en `acto1_3d_mapas.md`, los cuerpos en `acto1_3d_cuerpos.md`). Falta verlo en un iPhone y en un PC con tarjeta, y que Rick lea los textos nuevos.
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

## Publicar

- **Ojo con el peso del sitio** (7 dic 2026): gh-pages ya pesa 2,45 GB (el juego más /prueba/) y GitHub Pages avisa que pasa de
  1 GB. El despliegue de `d5557af` se cortó por tiempo (10 min) aunque el armado pasó: el sitio quedó en la versión anterior.
  Si pasa, ver el paso "Deploy to GitHub Pages" del flujo "pages build and deployment" y volver a publicar con un commit de
  verdad. Pendiente: bajar el peso de /prueba/ (atlas del B) antes de que deje de desplegar.

- **Una sola versión en las dos direcciones** (26 dic 2026, Rick: "Pasa a la dirección principal"). La dirección principal, https://lothra2.github.io/Requiem-de-Ceniza/ , y
  /prueba/ abren **el mismo juego, con los mismos archivos y la misma partida**. Se publica con un push a las dos ramas a la vez, siempre en el mismo commit:
  `git push origin HEAD:refs/heads/movimiento HEAD:refs/heads/main` (`main` dispara GitHub Pages, `.github/workflows/publicar.yml`; `movimiento` dispara Cloudflare). Empujar solo
  `movimiento` ya no toca GitHub Pages.
  - **Dónde vive**: los archivos siguen en `gh-pages/prueba/` (el build con `PRUEBA=1`) y la página de la raíz los abre desde ahí con `<base href="./prueba/">`: la escribe
    `juego/herramientas/puerta.mjs` después de cada build, con su service worker (el mismo `public_prueba/sw.js`, que sabe si está en la raíz), su manifiesto, sus íconos y su `version.json`.
    Así nadie vuelve a bajar nada y un ícono instalado desde /prueba/ sigue igual. **Nada de rutas contra `location.href`**: van contra `document.baseURI`.
  - `gh-pages/assets/` son los atlas de siempre (los dejó la publicación completa `6881650`) y no se rehacen: el juego lee encima lo de `mov/extra`. Por eso el proceso ya no empuja la rama
    desde cero.
  - **La partida**: vive en `prueba.marca.*` (el nombre quedó de cuando era la prueba, no cambiarlo: ahí están los héroes de Rick). Lo que hubiera en `marca.*`, de la página de antes, se suma una
    vez (`nucleo/unir_partidas.ts`): los héroes que falten y lo del baúl que falte. Nunca se reemplaza ni se borra. La página de antes sigue en `/antes.html`.
  - Prueba: `PRUEBA=1 npm run build` y `VIEJA=<carpeta con la raíz de antes> t5600_puerta.cjs movil|pc` (el visitante de antes con su service worker, la página nueva, jugar, /prueba/, sin internet).
  - **Guardar sin lugar** (`escribirFirme` en main.ts): si el aparato no tiene espacio se sueltan las copias y se vuelve a intentar, y si ni así cabe se avisa. Antes no guardaba y no lo decía.
    `t5601_sin_lugar.cjs`.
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
