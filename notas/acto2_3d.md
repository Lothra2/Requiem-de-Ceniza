# El acto 2 en 3D: Las arenas de Sahrim (rama `acto1-3d`, noche del 28 de diciembre de 2026)

Rick (el dueño), antes de dormir: «cuando me despierte quiero ver el acto 2 y jugadores listos para probar». Y antes: «necesito que recuerdes que **mapas son nuevos con más intención y búsqueda**, el 1 quedó hermoso así que tenemos que
seguir eso». Esto es el contrato de todos: qué es cada tierra, qué se busca en ella, quién hace qué y cómo se prueba sin pisarse. **Nada se copia del juego viejo**: de ahí solo salen los nombres, la historia y la lógica de las peleas.

Lo de siempre sigue mandando y se lee primero: `notas/acto1_3d_mapas.md` (cómo se dibuja y se prueba un mapa), `notas/acto1_3d_cuerpos.md` (cómo se esculpe), `juego/src/mundo3d/FORMATO.md`, `notas/acto1_3d.md` (el motor).

## Cómo tiene que verse
El acto 1 es noche, lluvia y barro. El 2 es lo contrario: **la luz es el enemigo**. Sol duro, sombras azules de canto nítido, arena que corre, aire que tiembla. Y bajo tierra, lo que el sol no toca hace mil años: oro viejo, resina, canela.
Cada tierra tiene **su hora**, y el acto entero es un solo día que se acaba: el Oasis en la mañana limpia, las Dunas al mediodía blanco, el Oasis Muerto a media tarde con el aire sucio, las Ruinas en el último sol (sombras larguísimas), y las
tumbas cuando ya es noche afuera. El canon: Khamer-Ul, el Rey sin Sombra, vendió su sombra; en el acto 2 **la sombra es un personaje**.

Paleta: arena #c9a066 a #ecd09a, sombra azul violeta, piedra dorada, lapislázuli y ocre apagados, negro de basalto, y un solo rojo: la sangre y la brasa. Nada de Egipto de catálogo: los signos, los reyes y los trajes de Sahrim son propios
(el ojo cerrado, el sol que mira hacia abajo, las manos que tapan la cara, coronas altas de placas, telas atadas con cuerda).

## Las doce técnicas (del video que mandó Rick) y dónde van
| técnica | dónde se tiene que notar |
|---|---|
| L-Systems | palmeras vivas y muertas, matas secas, raíces que rompen la piedra del Oasis Muerto |
| Poisson Disk Sampling | todo lo regado (piedras, huesos, matas, cántaros): distancia natural, nunca en fila ni encimado |
| Parallax / relieve de verdad | huellas y rodadas hundidas en la arena, inscripciones cavadas en los muros que la luz rasante enciende |
| Spring Bones | colas de chacal, la cola del escorpión, toldos, banderines, vendas de momia |
| Skeletal Animation | cada cuerpo con su paso medido, pies clavados |
| Triplanar Mapping | acantilados, colosos y rocas sin texturas estiradas |
| Marching Cubes / masas por distancia | colosos gastados por el viento, arcos de roca, la cueva |
| Boids | la alfombra de escarabajos que huye de la luz, los buitres que giran, las golondrinas del Oasis |
| Blackbody Radiation | la brasa, la punta del taladro de Hassur, el bronce al rojo del Templo: de rojo hondo a blanco, nunca naranja parejo |
| Flow Maps | arena que baja por la cara de la duna y por las grietas del techo, agua que se va por el piso del pozo |
| Fluid Simulation | la pared de la tormenta que rueda, humo de incienso que se enrosca al pasar |
| Behavior Tree | el gusano que caza por las pisadas, los chacales que rodean, tu propia sombra que te busca |

## Las once tierras
Los ids, las salidas, las entradas y las misiones son los de `juego/src/mundo/actos.ts`, `misiones_historia.ts` y `misiones_objetos.ts`: **no se cambian**. Cada tierra tiene una idea que se juega, algo que se busca y algo que se ve de lejos.

1. **`a2_oasis` El Oasis de Qadir** (pueblo, mañana). Un caravasar de adobe alrededor de un ojo de agua clara: toldos de colores que tiran sombra, palmeras, camellos echados, mujeres con cántaros, el té de Nahla, la fragua de Barzin, la torre del
   cartógrafo ciego con sus mapas al viento, Ysolde y Hald que viajaron con uno. Lo que se busca: el nivel del agua **baja** cada vez que se vuelve (marcas en la piedra), y tras matar al gusano sube de golpe. «Nadie la bebe después de medianoche».
2. **`a2_dunas` Las Dunas de Sahrim** (exterior, mediodía). **La tormenta tapa y destapa.** Cada minuto y pico entra una pared de arena que cruza el mapa: se camina a tientas, y al irse el mapa **cambió**: lo que no estaba a la ida aparece a la
   vuelta (una caravana enterrada, la cara de un coloso, una escalera, un pozo con gente adentro) y lo que estaba quedó bajo la arena. Tres tandas que rotan, con señas para aprender el ciclo. Yusra mide el camino (escolta). Boca de la cueva.
3. **`a2_escarabajos` La Cueva de los Escarabajos** (cueva). **El piso está vivo**: una alfombra de escarabajos que huye de tu luz y se cierra detrás. Siguen un río: hacia donde corren está la reina. Y **la sala que se llena**: se saca una piedra, cae la
   arena del techo y el piso sube contigo encima hasta la galería de arriba (es la única forma de llegar a lo bueno). Jefa: Caparazón de Reina, una escorpiona de bronce.
4. **`a2_oasis_muerto` El Oasis Muerto** (exterior, tarde sucia). **Camina, no corras.** El gusano (la Boca de Arena) oye las pisadas: en la arena del lecho seco, correr o pelear lo llama (un lomo que viene por debajo y revienta); sobre roca, tablas y
   barcas varadas no te siente. Se cruza de piedra en piedra, se lo engaña (una carreta que se suelta, un camello muerto que cae), y en el medio se lo pelea. Al morir **vuelve el agua**: el lecho se llena y el mapa entero cambia. Boca del Pozo.
5. **`a2_nombres1` El Pozo de los Nombres** (obra). Un **pozo escalonado**: una pirámide de escaleras al revés, miles de peldaños que bajan en zigzag hasta el agua negra, con un tajo de luz que baja desde el cielo y **camina** por las paredes. Cada
   contrahuella tiene un nombre. El encargo de las tres piedras de nombre y los altares viejos: los altares solo se leen cuando la luz les pasa por encima. Ramales detrás de las escaleras.
6. **`a2_nombres2` Los Nombres Borrados** (obra, casi todo agua negra). **La Borradora borra**: tu mapa se va borrando detrás de ti, las letras de los carteles pierden letras, y los pasillos que nadie nombró cambian de sitio cuando dejas de mirarlos. En cada
   piedra lisa puedes grabar tu nombre: lo grabado se queda quieto y con luz. Con cuatro nombres puestos el laberinto se rinde y se abre la sala de ella.
7. **`a2_ruinas` Las Ruinas del Sol** (exterior, atardecer). **La ciudad es un reloj de sol.** El gran obelisco del medio tira una sombra de cien pasos. Hay una rueda de bronce que mueve el sol (el oficio de los sacerdotes): al girarla **todas las sombras
   del mapa barren el suelo a la vez**, y donde cae la punta se abre lo que estaba cerrado. Tres horas, tres puertas, y lo que camina solo por la sombra o solo por la luz. La esfinge sin ojos, Hassur con su taladro, colosos caídos.
8. **`a2_sol` El Templo del Sol Caído** (obra). **Llevas un rayo de luz de sala en sala.** Entra uno por el techo roto y se dobla con espejos de bronce que se giran: abre puertas con el sol grabado, quema a los que cruza, y de noche no hay otro. El altar mira
   hacia abajo. Jefe: Hamun, el que Reza hacia Abajo, alrededor de un hoyo que alumbra rojo desde el fondo.
9. **`a2_tumbas1` La Galería de los Dormidos** (obra). **No los despiertes.** Cientos de dormidos en sus lechos, a tres pisos. El humo de canela los mantiene dormidos: hay pebeteros que se prenden (duran) y se apagan (los de la sala se levantan todos). Se puede
   cruzar en silencio, despertar una sala a propósito por el botín, o quedarse sin humo en el peor sitio. Aparece Vesperio (`HERALDO`). Piedra de viaje.
10. **`a2_tumbas2` La Cámara del Rey sin Sombra** (obra). En el umbral **tu sombra se suelta** y te caza por la antecámara: es tu propio cuerpo en negro, con tus golpes; solo muere donde la luz es más fuerte. Después, el rey: la lógica entera ya existe
    (`juego/src/juego/jefe_khamer.ts`) y falta darle su cuerpo, sus avisos y su muerte.
11. La película del final del acto (como `cierre3d.ts` del 1) y el viaje a Kesh que avisa que se está levantando.

## Quién hace qué (cada archivo tiene un solo dueño)
| nombre | qué | archivos suyos (en `juego/src/mundo3d/` si no se dice otra cosa) |
|---|---|---|
| coordinador (`main`) | el desierto (sol, arena, dunas, tormenta, huellas, calor, palmeras), la portada, unir todo, publicar | `desierto3d.ts`, `palmas3d.ts`, `temas3d.ts`, `terreno_plano.ts`, `suelo.ts`, `luz.ts`, `escena3d.ts`, `mapas/index.ts`, `mapas/acto2.ts`, `muestra.ts`, `nivel3d.ts` (cada quien toca SOLO la fila de su zona) |
| `oasis` | 1 y 3 | `mapas/a2_oasis.ts`, `mapas/a2_escarabajos.ts`, `guion_oasis.ts`, `guion_escarabajos.ts`, `sahrim_casas.ts` |
| `dunas` | 2 y 4 | `mapas/a2_dunas.ts`, `mapas/a2_oasis_muerto.ts`, `guion_dunas.ts`, `guion_gusano.ts` |
| `pozos` | 5 y 6 | `mapas/a2_nombres1.ts`, `mapas/a2_nombres2.ts`, `pozo_nombres3d.ts`, `guion_nombres.ts`, `guion_borradora.ts` |
| `ruinas` | 7 y 8 | `mapas/a2_ruinas.ts`, `mapas/a2_sol.ts`, `sahrim_sol.ts`, `guion_ruinas.ts`, `guion_sol.ts` |
| `tumbas` | 9 y el mapa de 10 | `mapas/a2_tumbas1.ts`, `mapas/a2_tumbas2.ts`, `sahrim_tumbas.ts`, `guion_dormidos.ts`, `guion_sombra.ts` |
| `khamer` | el jefe del acto, entero, y la película (11) | `khamer3d.ts`, `suelta_khamer.ts`, `avisos_khamer.ts`, `final_khamer.ts`, `cierre_acto2.ts`, `juego/acto1/cuerpos/khamer.fj` |
| `bestias2` | chacal, escorpión gigante (y Caparazón de Reina), gusano de arena, buitre, camello, escarabajo | `juego/herramientas/acto3d/cuerpos/{chacal,escorpion_gigante,gusano_de_arena,buitre,camello,escarabajo}.py` y sus fichas |
| `gente2` | saqueador (y Hassur), momia (y la Borradora), sátiro, gólem de piedra, Hamun | `.../cuerpos/{saqueador,momia,satiro,golem_de_piedra}.py` y la variante de `sacerdote_caido` |
| `pueblo2` | Qadir, Nahla, Barzin, el cartógrafo, Yusra y seis vecinos del Oasis | `.../cuerpos/{qadir,nahla,barzin,cartografo,yusra,al2_*}.py` |
| `menu` | el menú de la página: sangriento y misterioso | `menu3d.ts` y lo que necesite de `ui/` (ver su encargo) |

Los nombres de los cuerpos son los `sprite` de `juego/src/datos/monstruos.ts` y `npcs.ts`: el motor los toma apenas existe la ficha. Mientras un cuerpo no está, el mapa se prueba con uno del acto 1.

## Lo que ya está listo para todos
- **Cada zona tiene su archivo de arranque** con un plano mínimo y su tema (`mapas/a2_*.ts`: `export const TEMA: Tema3D`, `export function plano(def, semilla): Plano`). Ya están anotados en `mapas/acto2.ts`: el dueño solo escribe en el suyo. Su guion se
  importa desde ese mismo archivo (`import '../guion_x'`).
- **Afuera** (`forma: 'campo'` con `arena: {...}` en el tema): el suelo es arena de verdad: dunas con cresta y cara de derrumbe, rizos del viento, arena que corre a ras, huellas hundidas que el viento borra, calor que tiembla. `p.extra.dunas = (x, y) => 0..1`
  dice dónde se aplanan (los sitios de pelea y lo construido se aplanan solos). `p.extra.sol = { rumbo, alto, c, k }` la hora. `M.sol` se puede mover en vivo (Ruinas). `p.extra.tormenta = { cada, dura }` la pared de arena, y `desierto3d.ts` avisa con
  `M.tormenta.fase` (`'nada' | 'viene' | 'encima' | 'se va'`), `M.tormenta.k` y `M.tormenta.alPasar(fn)` (cuando nadie ve nada: el momento de cambiar el mapa).
- **La obra** (`forma: 'obra'`): cada tema puede traer su clase (`class X extends Obra` y `OBRAS.<tema> = X`, ver `cripta3d.ts`, `osario3d.ts`, `pozo3d.ts`): paredes, columnas y techos esculpidos por código con el oficio de `enseres3d.ts` (`Caja`, `k.torno`, `k.tubo`, `k.bola`...).
- **Las pinturas del suelo y los muros** del acto 2 salen de `juego/herramientas/acto3d/suelos5.py` (del coordinador): `arena`, `arena_dura`, `arena_losa`, `barro_seco`, `sal`, `roca_sahrim` (acantilado en capas), `adobe`, `arenisca` (sillares), `relieve` (procesiones y signos
  cavados), `losa_sol`, `basalto`, `lapis`, `losa_pozo`, `nombres` (contrahuellas grabadas), `venda`, `quitina`. Si hace falta otra, se agrega en un archivo propio `suelos_<nombre>.py` con el mismo oficio.
- **Las piezas del catálogo** (`src/engine/gotico/catalogo/`: temas `acto2`, `desierto`, `tumba`) se pasan a malla con `/tmp/w/acto3d/hornea.sh <libro> <lista>`: un libro por zona, llamado como la zona sin el `a2_` (`dunas`, `oasis_muerto`...). Lo protagonista se esculpe
  nuevo; las del catálogo son para rellenar.

## Reglas de esta noche
- **Reloj**: todo jugable a las **20:00 UTC** (se mira con `date`). A las 21:00 se publica. Primero **toda la tierra jugable de punta a punta** (entrada, ruta, peleas, jefe, salida, misión), después la belleza, y al final los secretos. Si algo no llega, se dice.
- **La máquina es de todos** (4 núcleos, 16 GB, 3 GB de disco): **un solo servidor de desarrollo, el 5300** (`URL=http://127.0.0.1:5300/`), que ya no pide reiniciarse por las fichas y no recarga las páginas abiertas. Nadie levanta otro (los cinco de los héroes que ya tienen el
  suyo, sí). Todo lo que abra un navegador va con `/tmp/w/acto3d/turno.sh nav <comando>`, y todo Blender o numba con `/tmp/w/acto3d/turno.sh taller <comando>`: espera su turno solo. `NUMBA_NUM_THREADS=2`. Lo que pase de 80 s, en segundo plano con su log.
- Temporales en `/tmp/w/acto3d/<tu nombre>/`, menos de 200 MB, y se borran los propios al terminar cada cosa.
- **Láminas, no fotos sueltas**: muchas vistas en una imagen. Mirarlas con ojo crítico y corregir: lo que no te sorprendería a ti no sorprende a Rick.
- Tipos en verde antes de avisar: `/tmp/w/acto3d/tipos.sh` (el log en `tipos.log`; `FIN 0`). Un archivo a medio escribir que no compila le rompe la página a todos: se escribe entero en un temporal y se mueve de una.
- Nada de commits, ramas ni `git stash`. No se toca `/home/user/requiem-mov`. Nada pagado. El repositorio es público: nada privado en el código. Es gráfico de videojuego: nada se exporta para imprimir ni fabricar, y no se diseñan armas nuevas sueltas (lo que un cuerpo lleva en
  la mano es parte del cuerpo, con la forma simple que ya tiene en el juego).
- Textos nuevos en español latino neutro y en inglés, secos y concretos, sin rayas largas ni punto y coma. El canon en `notas/cine_historia.md`. A Rick no se le cuentan los secretos.
- Mensajes a `main`: uno al terminar **cada** tierra o cuerpo (la mejor lámina, qué está flojo, qué falta), y se sigue sin esperar respuesta.

## El motor del desierto, ya puesto (28 dic, 15:00 UTC)

`desierto3d.ts`, `palmas3d.ts`, `terreno_plano.ts` (`altoDuna`), `suelo.ts` (la arena), `luz.ts` (la tormenta y el calor). Se prueba con `banco.cjs` (`QS='heroe=arcanista&zona=a2_dunas&entrada=S0'`, `BANDERAS=__masPalmas3d` planta unas de muestra, `__conTormenta3d` trae la tormenta a los 2 s).

- **Sol**: `TEMA.sol = { rumbo, alto, c, k }` (o `p.extra.sol`), en vivo `M.sol`. `k: 1` es el mediodía de Sahrim. Con `c` más azul que rojo es la luna y todo se pone de noche solo. El paso arma el ambiente entero desde `M.sol` (cielo, sombras azules, polvo, exposición, cuánto se nota la vara) y después llama `TEMA.amb(A)` y `M.sol.a?.(A)`: en `amb` toca solo lo que quieras distinto. Se ve mejor con el sol de costado (rumbo -50 a -80) y no a plomo.
- **Dunas**: `TEMA.arena.dunas` (alto donde se camina) y `fuera`; `p.extra.dunas(x, y)` 0 a 1 dice cuánta duna hay en cada celda (0 bajo una pelea o una construcción) y `p.extra.roca(x, y)` 0 a 1 dónde asoma el acantilado de `roca_sahrim` (sin ella todo es arena que sube).
- **La arena les devuelve luz** (28 dic, última vuelta): a pleno sol la cara y la piel quedaban oscuras contra la arena clara. `uArena` en `luz.ts` es el sol por lo que mide su altura, del color de la arena, y le llega solo a los cuerpos (al héroe el doble que a los demás), más a lo que mira hacia abajo y hacia uno. Sale del mismo sol, así que se apaga con la tormenta y de noche no existe. En las películas no va. `__sinRebote3d` la quita y `__rebote3d=n` cambia la fuerza (3,2).
- **El Campo de las Varas** (28 dic, última vuelta): las 44 varas van en espiral desde la primera, la más alta, cada vez más vencidas por el viento, y la última queda en el piso junto al cartógrafo muerto (`D.campo` y `D.espiral` en `mapas/a2_dunas.ts` y `guion_dunas.ts`). Un tercio ya no tiene trapo. En cuadrícula se leía como un tendedero y tapaba la pelea (`__campoViejo3d`). Los dados de la cuadrícula se tiran igual para no mover el resto del mapa.
- **Arena viva**: `arena.capas` son los huecos de pintura que son arena: ahí corre, destella y quedan huellas (del héroe, de Thor y de los enemigos). `M.desierto.marca(x, z, giro, medioAncho, medioLargo, fuerza, forma)` deja una marca a mano (0 pie, 1 redonda, 2 arrastre). `M.desierto.enArena(x, z)`.
- **Viento**: `M.rumboViento` y `M.fuerzaViento` (1 lo normal, 3 en la tormenta).
- **Tormenta**: `p.extra.tormenta = { cada, dura }`; `M.tormenta.fase` ('calma', 'aviso', 'viene', 'dentro', 'pasa'), `.k` 0 a 1, `.alPasar(f)`, `.llama()`, `.para()`, `.sola = false` si solo la llama el guion. Cerca del héroe siempre se ve.
- **Plantas**: `p.extra.palmas = [[x, y, talla, 'viva'|'muerta'|'joven'|'caida', giro?], ...]` (talla 1, unas 9 celdas) y `p.extra.matorral = [[x, y, radio, 'seco'|'espino'|'carrizo'|'papiro'], ...]`. `p.extra.pelado = (x, y) => true` donde no quieras nada. Afuera de lo que se pisa se planta solo (matas, espinos, piedras).
- **Calor**: `arena.calor` 0 a 1.
- **Clase 9** de los moldes (`d` = 9): sin pintura encima, el color tal cual.

## Cómo quedó (28 de diciembre, noche)

Lo de arriba es el contrato con que se hizo. Esto es lo que hay.

| qué | dónde | cómo volver a lo de antes |
|---|---|---|
| Quién pisa la tierra pesa: la dureza de cada zona es la de la arcanista y `CLASE` la ajusta para el monje y Lavit (vida y golpe de los comunes, vida y golpe del que manda) | `nivel3d.ts` (`DUREZA`, `CLASE`, `quienPisa`) | `__claseIgual`, `__durezaPareja` |
| Nadie mata de un solo golpe: un enemigo común no saca más de 36 % de la vida de una vez, el campeón 42, el único 46, el que manda en una tierra 50 (Khamer-Ul y la Abadesa llevan su propia cuenta) | `topeGolpe3d` en `nivel3d.ts`, `danar` en `juego/mundo.ts` | `__sinTopeGolpe` |
| El gólem y Hassur pegan con su peso (1,5 y 1,1 s, avisan más y pegan menos seguido) | `iniciarAtaque` en `juego/mundo.ts` | `__pesoViejo3d` |
| Los susurros de Sahrim: de día afuera, y otros abajo | `susurros3d.ts` | |
| Lo que murmura un vecino va en letra chica sobre su cabeza y nunca encima de un diálogo | `frasesMonstruos` en `render/escena.ts` | `__fraseGrande` |
| Al cerrar el acto 2 el héroe se queda en el Oasis: la piedra y la película solo llevan a tierras que existen en 3D (`puede3d`). Mientras cae el jefe del acto, un viaje pedido espera a que termine la película | `main.ts`, `ui/juego_ui.ts` | |
| Los mecanismos de los guiones se anotan en un solo sitio (antes los guiones se importaban en círculo y fuera del navegador el acto no cargaba) | `registro3d.ts` | |

**Medir una pelea sin navegador**: `node juego/herramientas/acto3d/sim.mjs <zonas> [héroes] [semillas] [segundos]` corre la lógica de verdad sobre los mapas dibujados con un jugador que se comporta como uno (usa todos sus poderes, se cura, no planta dos
veces lo mismo). Dice por tierra y héroe: bajas por minuto, segundos por grupo, pociones cada 100 bajas, muertes. `JEFE=1` solo el que manda, `ACTO=1` con el héroe del acto 1, `DIAG=1` en qué se le va el tiempo y qué lo mata, `DUREZA='zona:vida,golpe,jefe,pega;...'` y
`CLASE='monje:...'` para probar números sin tocar el código. No ve los guiones (la Reina con su caparazón, el gusano que se esconde): esos se miden con la prueba de cada uno.

**Jugarlo**: `misiones2.cjs pc|movil` (las diez misiones con clics de verdad, `SOLO=`, `HEROE=`), `viaje2.cjs` (del Refugio al Oasis, ida y vuelta, y recargar), `escolta2.cjs` (la escolta de Yusra con el reloj en la mano), `acto2_directo.cjs` (el botón «Acto II» de la pantalla de elegir).

## La paridad del acto 2, lo del motor (2 de enero)

Lo que vio quien no sabía nada está en `paridad_ojos.md` («Acto 2»): adentro pasa (la lámpara del astrónomo, «para la tienda»), el desierto abierto se quedó en 4 y 5 («arena repetida como papel arrugado»). Lo que se arregló una vez para todas:

| qué | dónde | para volver |
|---|---|---|
| **La arena es arena**: las ondas van cruzadas al viento (suben mansas y caen cortas, como la duna), hay paños lisos entre paño y paño, la cara de derrumbe no las lleva y se ve en sombra. La pintura de antes traía las suyas siempre en el mismo rumbo de la pantalla. Es cuenta pura, sin textura nueva | `suelo.ts` (`ARENA_GLSL`, capas 0 y 1 de las tierras con `arena`) | `__arenaPapel` |
| Alrededor de las tumbas se ve la piedra maciza, y debajo de las lámparas el piso ya no se va a blanco | `temas3d.ts` (`adentro`: `roca`), `mapas/a2_*.ts` (`topeFuego`) | `__nadaNegra`, `__velasQuemadas` |
| Cada enemigo de un grupo se para con aire, para que se le vea la silueta (todas las tierras) | `mapas/poblar3d.ts` (`aire`) | `__apretados` |
| El polvo son hilachas y no bolitas | `volumen.ts` (clase 5) | |

**Falta componer** (de las tierras, no del motor): las Dunas y el Oasis muerto (a dónde ir, una cosa grande por pantalla), la esfinge y la estatua tumbada de las Ruinas, que parecen de barro, el enjambre de los Escarabajos, que son canicas regadas, y los Nombres Borrados, donde no se distingue pared de piso.

## Cada muerto con lo de su pueblo: los prestados del mundo 1, en Sahrim (2 ene 2027)
Lo mismo que en Yhuantl (`acto3_3d.md`, «Cada muerto con lo de su pueblo», ahí está cómo entra y cómo se hace uno): mismos huesos, mismos movimientos y misma pelea, con lo de la gente del desierto. `__prestados` (antes de cargar) vuelve a los de antes.

| cuerpo | qué lleva | taller (`cuerpos/`) | pesa (antes) |
|---|---|---|---|
| `cangrejo_momia` | media caja de momia de madera pintada, con la cara dorada de la tapa, los brazos cruzados y el renglón del nombre raspado a gubia. Vendas que salen de adentro y barren el piso. Dos cajas distintas y la de la guardia, negra y oro, con tres lámparas (campeón) | `cangrejos_tierra.py momia` | 594 KB (738) |
| `esqueleto_arena` | huesos blancos de sol, lisos del lado del que soplaba el viento y con arena metida del otro, tiras de lino, hoz de bronce. Unos con turbante de añil (las caravanas), otros con aro de bronce, escudo largo de cuero y el collar ancho al que le faltan la mitad de las cuentas (la guardia). El capitán, con el sol detrás de la cabeza y su manto | `osario_tierras.py arena esqueleto` | 692 KB (759) |
| `arquero_arena` | arco corto de dos curvas y las flechas en un carcaj de junco | `osario_tierras.py arena arquero` | 644 KB (689) |
| `golem_de_piedra` | el mismo cuerpo, de la arenisca de esas ruinas | `TENIDO` en `actores.ts` | igual |

- **Al pararse se les cae la arena** (`caeArena`, `gestos_de.ts`), y la caja suena a madera hueca. A estos sí los arma la brasa fría del pecho, como a los de la cripta: la luz que daban en las tumbas no cambia.
- **Con mucho metal, en una tumba sin cielo el oro sale negro.** La cara dorada se hizo con el color y apenas un 14 % de metal. Lo mismo el bronce de la hoz.
- **El gólem de las Ruinas cambia de color con la sombra** (`guion_ruinas.ts` le escribe el teñido en cada cuadro): ahora lo multiplica por el de la tierra (`tenidoDe`). Quien tiña otro bicho, que mire primero quién más le toca `uTinte`.
