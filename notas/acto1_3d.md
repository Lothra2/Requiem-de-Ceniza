# El acto 1 en 3D con acabado de pixel (rama `acto1-3d`, diciembre 2026)

Rick (28 dic): "Quiero el acto uno completo con este enfoque, hazlo en three.js en una rama aparte para no tocar el juego, muéstrame cómo queda pero sorpréndeme". Eligió: PC y iPhone juntos, la
arcanista, **El Páramo primero** (se sigue con las demás zonas cuando le guste) y un link aparte en su misma página. Los tres momentos que le propuse: **la entrada** (a la altura de los ojos, sin corte), **tu
luz** (las sombras giran contigo y el rayo las tira por todo el campo) y **tus poderes** (queman, hielan y rompen el mundo).

Vio El Páramo y dijo: "Está arrechisimoooooo. Quiero todo el acto 1 completo, mapas mejor pensados para mejorar jugabilidad" y "Mundo más grande, que deje explorar más". **El acto 1 entero está hecho** (28 dic): las 14 tierras,
unos 1.550 enemigos, los cinco jefes, las nueve misiones y la película del final. Las dos opciones de Detalle (Pixel y Fino) se quedan: así lo quiere.

## Las 14 tierras

| Tierra | Archivo del mapa | Lo suyo |
|---|---|---|
| El Refugio | `mapas/refugio.ts`, `gente3d.ts`, `fogata3d.ts`, `fauna3d.ts` | la gente del juego, diez vecinos que se turnan los sitios, gallinas y ratas |
| El Páramo | `mapas/paramo.ts`, `paramo_obras.ts`, `guion_paramo.ts` | 251 enemigos, el triple de grande, la Feria, Maese Crispín |
| Túneles Roídos y Nido | `mapas/cuevas.ts`, `caverna3d.ts` | la sima, el pozo de luz, la Madre |
| Cueva del Pastor | `mapas/cuevas.ts` | la mesa de Edrin |
| Bosque de los Ahorcados | `mapas/bosque.ts`, `arboleda3d.ts`, `guion_bosque.ts`, `vivo_bosque.ts` | los que cuelgan se sueltan, el roble, las tres pistas de Tomás |
| Minas 1 y 2 | `mapas/minas.ts`, `guion_mina.ts` | el carro que se monta, la jaula que baja, Gorm tras la pared que se pica, el Carcelero |
| Camposanto | `mapas/camposanto.ts`, `camposanto3d.ts`, `santa_oria.ts`, `catedral3d.ts`, `guion_camposanto.ts` | la catedral, la campana muda, la puerta que se abre sola al volver con el encargo |
| Cripta | `mapas/criptas.ts`, `cripta3d.ts`, `guion_cripta.ts` | tres ramales con las velas del nombre de Ívola: solo se la toca a la luz de una vela |
| Nave y Claustro | `mapas/abadias.ts`, `guion_abadia.ts`, `guion_claustro.ts` | la bóveda de sombra, el órgano, la tinta que arde, la celda de Vesperio |
| Catacumbas | `mapas/hondo.ts`, `osario3d.ts`, `guion_hondo.ts` | el río de huesos, el coro, el Verdugo |
| Pozo de la Brasa | `mapas/hondo.ts`, `pozo3d.ts`, `guion_pozo.ts` | tres anillos que bajan al cráter, las que cantan, la Abadesa |

Cómo se dibuja un mapa y las reglas de la cámara, en `notas/acto1_3d_mapas.md`. Cómo se esculpe un cuerpo, en `notas/acto1_3d_cuerpos.md`.

## La Abadesa y el cierre del acto

- **Ella** es un cuerpo aparte (`cuerpo_fj.ts` lee `abadesa.fj`, el de `forja3d`): `abadesa3d.ts` la mueve, `suelta_abadesa.ts` lo que suelta (el chorro, el pozo que se abre, la brasa en las manos), `avisos_abadesa.ts` lo que avisa en el
  piso y `final_abadesa.ts` su muerte de 4,5 s y sus restos (la corona clavada, la máscara partida, el incensario). Deja la brasa latiendo en `restos3d.brasa`. `__abadesa3dVieja` el cuerpo de antes.
- **La película del final** (`cierre3d.ts`, `__cierre3dViejo` la de antes) se filma en las tierras de verdad: los restos y la brasa que sube por el tiro, Santa Oria que revienta por el rosetón, Vesperio que da las gracias, la brasa
  que cruza el cielo y, de vuelta en el Pozo, la Marca que late. La última toma sube hasta la vista de siempre y ya se juega. El Camposanto de la película es otra zona: la partida no se toca. Entre tierra y tierra, negro con la Marca
  latiendo. Un toque la salta. Al entregar la misión el camino a Sahrim avisa que se está levantando (`avisoDe` en `muestra.ts`).

## La vara y las luces de los demás

La luz de la vara afloja donde ya hay mucha (`sobra` en `escena3d.ts`: lo que le llega a la heroína de fuegos, velas y luces fijas, suave en medio segundo; `__varaPareja` la deja siempre igual). Con toda la fuerza al lado de la hoguera del
Refugio o de cuatro velas el piso quedaba en blanco. En la arena de la Abadesa casi no cambia. Para mirar un sitio con el HUD: `puntos.cjs <salida.png> <zona> '[[x,y],...]' pc|movil|1080 [cols]`.

**Hablando en el teléfono** (28 dic): los mensajes del registro van al lado del panel, no detrás (`mensajesTactil` en `ui/juego_ui.ts`, `__mensajesDetras`): lo que cobrabas al entregar una misión quedaba tapado por quien te lo daba. «Partida guardada» baja si le caen encima (`__guardadoEncima`), y la tarjeta de ayuda de la primera vez va debajo de los mensajes, a la izquierda del héroe (`cartel.bajo` en `ui/hud_tactil.ts`, `__consejoEncima`).

## Los espantos y los fantasmas (`espantos3d.ts`, `__espantos3dViejos`)

En el juego de siempre son dibujos planos encima de la pantalla y acá se veían como manchas grises pegadas. Ahora tienen cuerpo: los tres fantasmas del acto (bosque, camposanto y celda de Vesperio) repiten cómo se fueron (lo sube la soga,
se lo traga la tierra, se deshace), los ojos de lo oscuro son dos luces que parpadean, las manos son esqueletos que sacan medio cuerpo, y la sombra es alguien que cruza corriendo donde no llega la luz. `juego/miedo.ts` y
`juego/historia.ts` siguen mandando cuándo y dónde.

## El menú de sangre, la pausa y las opciones (`menu3d.ts`, `losa3d.ts`, `__menuSangreViejo`)

La primera pantalla de `/acto1/` es el altar partido de Santa Oria a oscuras, con la pila (que es un ojo) llena de sangre hasta el borde. Las palabras están cavadas en el canto del altar y la sangre baja por la canaleta y llena la que se
mira. Sale antes de que baje el mundo (lo del juego se trae por detrás a los 2,7 s) y lo que se elige lo espera. En la sangre se ve algo que arriba no está y que cambia con el rato: **no se explica en ninguna parte y a Rick no se le cuenta**.
La pausa, las opciones y las preguntas de sí o no van en una losa de la misma piedra, con lo que había en pantalla ahogado detrás. `__menuSangreViejo` vuelve a la portada del fuego, a la pausa de siempre y al tablero de Opciones.

| Archivo | Qué hace |
|---|---|
| `menu3d.ts` | el menú: cámara, luces, botones, lo que suena. Parado (teléfono en vertical) las palabras van de a dos por renglón |
| `sangre3d.ts` | la superficie de la sangre: ondas y nata simuladas en la tarjeta (`Lamina`), a pasos de 1/60 |
| `altar3d.ts` | la piedra, la pila, los cirios, el ábside pintado del fondo y el canto con las palabras |
| `grabado3d.ts` | las palabras cavadas: el surco, el camino que sigue la sangre (`Grabado`), y los renglones con canaleta (`Canaletas`) |
| `espejo3d.ts`, `clavado3d.ts` | lo que se ve en la sangre: la catedral al revés y el de la máscara clavada (con `__paradoViejo`, el de antes, `parado3d.ts`) |
| `losa3d.ts` | la losa de la pausa, las opciones y la pregunta: todo en un solo pase a pantalla entera |
| `pausa3d.ts`, `opciones3d.ts`, `pregunta3d.ts` | cada una graba lo suyo en la losa. Las funciones son las de siempre: `opsPausa` (juego_ui.ts) e `itemsOpciones` (menus.ts) |
| `coro3d.ts` | un coro grave al revés, muy bajo, hecho por código |

- **El de la máscara clavada** (29 dic 2026, Rick: «se ve patético, dale vida, que se vea intimidante»). `clavado3d.ts` lo esculpe **entero en cada cuadro** con distancias en la tarjeta, a los puntos gruesos del menú (157 de alto en el teléfono): por eso puede moverse de verdad sin bajar ningún archivo. Capucha de paño con
  la boca en almendra (la pila, de pie), aureola de puntas, máscara de hierro sin boca (una costura de grapas) y dos brasas. `VE` son los metros de él que entran en el alto de la pila, por etapa: de ahí sale la distancia en cualquier pantalla. Respira, sigue el dedo tarde y un poco de más (resortes), parpadea, y cada 6 a 11 s hace una de cuatro cosas
  (`hace('tuerce' | 'asoma' | 'raja' | 'mano')`), nunca la misma dos veces seguidas. Al elegir se estira hacia quien mira y la vista entra en él. Al quinto acercamiento, el susto. A la máscara le faltan más pedazos con cada acto terminado (`rota`). **Lo que hay adentro no se le cuenta a Rick.** Todo negro contra el incendio: `uAura` en `espejo3d.ts` le para el fuego detrás.
  Las ondas ya no se le comen la cara (`uFirme` en `menu3d.ts`: cuánto puede correrse lo reflejado) y el medio va sin coágulos. Lo de afuera de la pila no se pinta (`scissor`): pesa lo mismo que antes (en la nube 396 contra 373 ms por cuadro con él, y 318 contra 361 sin nadie; con la mano, 494).
  **Mirarlo**: `window.__verClavado = 1` lo pinta en arcilla y `__verEspejo = 1` le quita la sangre de encima. En el laboratorio, `M.esp.cl.hace('mano')`.
- **La entrada** (`hora` en `Menu3D`): los cirios prenden de a uno de adelante hacia atrás, el nombre agarra fuego del último y él sube de lo hondo con la cabeza gacha. A los 6 s abre los ojos. Se puede elegir desde el principio, y la segunda vez en la misma visita va corta. `__sinEntrada3d`.
- **El nombre en llamas**: es el fluido del juego de pixel (`nombreEn` y `alistaLlamas` en `ui/nombre_vivo.ts`), con su propia tarjeta chica. El dedo y el ratón le soplan, y al elegir pega un salto. Si el aparato va a menos de 24 cuadros se apaga solo (`lento`). `__nombreSinFuego3d`. En la nube no arde salvo con `__portadaGL = true`.
- **Lo hondo** (`loHondo`): entre que se elige y llega el mundo ya no hay pantalla negra, quedan dos brasas que parpadean en lo oscuro.
- **La letra**: el hueco va casi negro (sangre vieja) y lleva un labio de hueso de **un punto entero que da toda la vuelta** (`labio` en `LETRA_GLSL`): brilla abajo y a la derecha, a media luz arriba y a la izquierda. Con el labio solo de un
  lado, o con el hueco del color de la piedra, no se lee. Un punto entra entero en la letra o no entra (`tinta`): con los bordes a medias el labio sale a pedazos. Subirle el brillo no ayuda: ya está al tope, y lo que se le suma florece y pone un velo gris encima del hueco. Si una palabra se lee poco junto a los cirios, se oscurece la piedra de las puntas (`uPun` en `altar3d.ts`: cuánto se oscurece y cuánto brilla el labio, 0,28 y 0,14).
- **Los botones** se anotan en `__botonesVistos` (con `__medirBotones`): `acto_seguir`, `acto_elegir`, `acto_opciones`, `acto_idioma`, `pausa_*`, `op_*`, `pregunta_si` y `pregunta_no`.
- **Prueba**: `portada.cjs pc|movil` hace el camino entero con clics y toques de verdad, en cinco partes que se corren sueltas (`PARTE=2,4`). Las partes 2 a 5 arrancan con partidas puestas: `portada_partida.json` es la del monje tal como la crea el juego (28 dic 2026), y la prueba le pone el nivel, el tiempo y una misión hecha.
- **Mirarlo sin el juego**: `menu.cjs <salida> pc|1080|movil|vertical '[{"n":"a","js":"M.entra=9","va":2}]'` abre `menu_lab.html` (no se publica) con el reloj en la mano: `lab.pausa()`, `lab.opciones()`, `lab.pregunta()`.
- Ojo: dentro de un sombreado (un texto entre comillas invertidas) un comentario con comillas invertidas corta el archivo y le rompe la página a todos.

## La portada y las partidas (`llegada.ts`, `__portadaSinPartidas` y `__salidaVieja`)

(Con el menú de sangre esto queda detrás de `__menuSangreViejo`: ahora se entra por el menú.) Quien ya jugó despierta en la portada del fuego del Refugio con el resumen de su partida (nivel, tiempo, misiones) y dos botones: **Empezar de cero** (pregunta, pone una arcanista nueva adelante y no borra ninguna) y **Otra partida** (la de
ahora pasa al final de la lista y se juega la que sigue). «Guardar y salir» de la pausa guarda y vuelve a esa portada: antes caía en la pantalla de héroes del juego de siempre, con la arcanista vieja y clases que acá no tienen cuerpo. Las
partidas son la lista de siempre (`acto1.marca.heroes`), se juega la primera. Prueba con clics y toques: `portada.cjs pc|movil|1080`.

## El inventario (`muneco3d.ts`, `__muneco3dViejo` y `__thor3dViejo`)

La arcanista del nicho y Thor en su panel son los del mundo, horneados de cerca: `muneco.cjs` (llama a `B.muneco` del banco) y `empacar_muneco.py`, en cuatro tamaños para que entren a puntos enteros. Si cambia el cuerpo de la heroína o de
Thor hay que hornearlos otra vez:

```
node juego/herramientas/acto3d/muneco.cjs /tmp/a.png '{"K":2,"dirs":8,"n":12,"fw":70,"fh":106,"pie":11}'      # a 1.32, b 2, c 2.65 y d 3.4 (con n 8)
node juego/herramientas/acto3d/muneco.cjs /tmp/t.png '{"quien":"thor","K":2,"dirs":6,"n":12,"fw":60,"fh":52,"pie":8,"luz":[[-2.4,3.6,3.6,11,5.6,4.2,3],[2.8,3,-2.4,10,1.6,2.6,5]]}'   # a 1.3, b 2, c 2.7, d 3.6 (n 8)
python3 juego/herramientas/acto3d/empacar_muneco.py /tmp/a.png juego/acto1/muneco/arcanista_b.webp             # Thor lleva un 6 al final (las filas)
```

## La memoria

Al salir de una tierra `Mundo3D.tira()` la suelta entera. **Lo que un módulo guarda afuera de su clase** (el último mundo que armó, una referencia para las pruebas) la deja viva: se anota en `SUELTAN` (`obra3d.ts`) y se
suelta ahí. Antes de eso, tres tierras quedaban en la memoria y el peso pasaba de 348 a 769 MB. Se mide con `acto.cjs movil` (la columna `mem`: tiene que quedar pareja).

**Quién deja viva una tierra** (28 dic 2026). En el acto 2 el peso volvió a subir paseando (de 158 a 456 MB por las diez tierras en el teléfono). Tres culpables, y cómo se cazan:
- **La guía de un monstruo** (`m.guia3d`): es una función del guion y la zona se guarda con sus monstruos, así que el mundo entero quedaba agarrado, y al volver mandaba el guion viejo. `entrarZona` (juego/mundo.ts) la quita al salir. Todo lo que
  un guion cuelgue de un monstruo, un objeto o la zona tiene el mismo problema.
- **Los ganchos de las pruebas** (`window.__ruinas3 = { gira, ... }`): se anotan en la lista de `escena3d.ts` que los borra al salir (`SUELTAN`).
- **La película vieja en 2D**: al caer el jefe, main.ts la preparaba igual aunque hubiera una en 3D (26 MB de atlas comprimidos abiertos en plena pelea). Ahora no (`hayCierre3d`).
- `fuga.cjs movil <tierras>` va por la lista y dice cuáles siguen vivas (referencias débiles y basura juntada a la fuerza). Si queda alguna saca la foto del montón, y `fuga_camino.mjs <foto>` escribe el camino desde la raíz hasta ella: el último nombre propio
  antes de `Mundo3D` es el que la agarra. La foto pesa 300 MB: borrarla al terminar.

**Los moldes ya pegados se sueltan** (28 dic 2026, noche). Cada lista de piezas (`Sitio[]`) seguía guardando su molde entero, con los puntos en listas de JS, después de sumarlo en la tarjeta: 109 MB en las Catacumbas, 41 en el Bosque, 25 en la
catedral. `alivia` (`taller.ts`) deja de cada uno solo su alto y de dónde cuelga algo (`__moldesEnteros` lo de antes): quien necesite los puntos de un molde los usa **antes** de `sumarMoldes`. En el teléfono, Catacumbas de 296 a 191 MB, el Bosque de
273 a 222, la Nave de 265 a 228, el Páramo de 212 a 186.
- `piezas_iguales.cjs movil 1|2 sale.json` anota las mallas, piezas, triángulos y puntos de todas las tierras de un acto (y vuelve a cinco). Con `BANDERAS=` una vuelta con el cambio y otra sin él, y `piezas_iguales.cjs compara a.json b.json` dice si
  a alguna le falta algo. Sirve para todo cambio que no debería notarse. (Las columnas `otras` y `tro` cuentan lo que se mueve, y la huella de la cripta y la abadía baila en centésimas de una corrida a otra: hay piezas talladas con `Math.random`.)
- `limites.cjs pc|movil 1|2` mira lo que cada programa y cada textura le piden a la tarjeta contra lo que da un iPhone (16 texturas por programa, 16 atributos, nada de filtrar decimales enteros). La tarjeta de mentira de la nube da más y no se queja.
  El 28 de diciembre lo que más pide son 7 texturas y 8 atributos.

## Qué es

El mundo es 3D de verdad por debajo (three.js 0.188) y sale en puntos del dibujo: la misma cámara isométrica, la misma lógica (`actualizar`), los mismos mapas, misiones y HUD. Solo cambia el dibujo del mundo.
Se prende con `window.__acto3d = true` antes de `prueba.ts` (lo hace `juego/acto1.html`) y solo en las zonas de `ZONAS3D` (`mundo3d/escena3d.ts`). `__sin3d` vuelve al 2D. En la página aparte la partida vive en
`acto1.*` y su IndexedDB en `acto1_*`: **los héroes de Rick no se tocan**.

- **Cuadro** (`luz.ts`): 1) geometría en tres láminas (color, normal, respuesta) a un punto por punto del dibujo, 2) luz por punto (luna y relámpago con sombra, hasta 20 luces con sombra por turnos, oclusión, aire que se
  recorre por pasos), 3) agua y contorno, 4) lo que brilla (`humo`: llamas, nubes, rayos, lluvia), 5) resplandor, 6) pocos colores con Bayer 4 x 4. La cámara va pegada a la grilla (`camara.ts`): nada hierve al caminar.
- **Medidas** (`medidas.ts`): Y arriba, x = columna, z = fila, 1 unidad = 1 celda = 16 unidades del motor, 1 metro = 2,19 celdas. Hacia la cámara es (+x, +z), a la derecha de la pantalla (1, 0, -1).
- **Módulos**: cada archivo de `juego/src/mundo3d/` dice en su primera línea qué hace. El terreno sale de la zona (`terreno.ts`), el piso de ocho capas pintadas (`suelo.ts`), la hierba hoja por hoja (`hierba.ts`), árboles y
  rocas por código (`taller.ts`), las piezas del catálogo ya en malla (`piezas.ts`), los cuerpos (`cuerpo.ts` los anima, `actores.ts` traduce la lógica), los poderes (`poderes3d.ts`, `volumen.ts`, `rayo3d.ts`, `solidos.ts`), lo que
  queda marcado en el campo (`estado.ts`), la llegada (`entrada3d.ts` la toma, `llegada.ts` el cartel y el paso al juego) y la vida suelta (`vigias3d.ts` espantapájaros, `cuervos3d.ts`, `muertos3d.ts`).
- **Cuerpos** (`.c3d`, formato en `juego/src/mundo3d/FORMATO.md`): se esculpen por código en Python (`juego/herramientas/acto3d/cuerpos/*.py`, la arcanista en `heroina*.py`) y cada uno trae su **ficha**
  `juego/src/mundo3d/cuerpos/<id>.json` (variantes, luces, clips por acción, eventos, cadenas de tela). **Una ficha nueva o cambiada pide reiniciar el servidor de desarrollo.**
- **Esculturas quietas**: un `.c3d` sin animar entra al libro de piezas en lugar de una vieja con `injerta` (`piezas.ts`), tabla `ESCULTURA` en `escena3d.ts`. La ficha puede traer `fuegos` (las mechas de sus velas) y
  `posaderos` (dónde se para un cuervo), en metros. Lo que en el mapa no estaba y el cuadro pide (las dos estatuas de la llegada) va en `vestir3d.ts`.
- **La pelea de la muestra**: el Páramo es de nivel 2 y la arcanista de la muestra es de 30, así que ahí los muertos van a su nivel (`nivel3d.ts`, `__nivelZonaViejo` lo de antes). Medido con
  `npx tsx juego/herramientas/acto3d/pelea_muestra.mts --niveles 22,30,36 --semillas 5`: a nivel 30, unos 6 s por grupo, 36 bajas por minuto, ninguna muerte y sustos de hasta un tercio de la vida. Lleva seis llaves
  (`demo.ts`): sin la curandera nadie las vende. Al empezar, los grupos en guardia se abren (`separa3d.ts`): los cuerpos son más anchos que los dibujos.
- **Caer** (`caida3d.ts`, `__caida3dVieja` el cartel de antes): el color se va del mundo y queda la brasa del pecho, los que comen se arrodillan y los demás se apartan para que se vea, y el título arde.
- **Lo que se toca**: todo lo que trae `tag` tiene su blanco, también lo que no es pieza (`sueltos` en `escena3d.ts`: el espantapájaros con restos no respondía al clic).
- **Delante de un hito** no va un árbol alto (`vestirMonte`), y en el teléfono la vista se abre (`ajustar` en `nucleo/lienzo.ts`).
- **El cuadro del golpe** de la arcanista es la cabeza de su vara (`acto1/iconos/golpe_arcanista.webp`, `icono_vara.py`, `iconos_oleo.ts`).

## Trabajar

```
npx vite --config juego/_lab1.config.ts                      # puerto 5300 (no se sube): /acto1.html el juego, /acto1_banco.html el banco
node juego/herramientas/acto3d/banco.cjs sal.png <json>      # la lógica de verdad con el mundo 3D y el reloj en la mano: fotos en segundos
node juego/herramientas/acto3d/peli.cjs sal.png 1.2,2.7 640 360 3 1   # la llegada en los segundos que se pidan
npm run build:acto1                                          # arma la página aparte en juego/dist-acto1 (unos 36 MB)
```

**El acto entero de punta a punta** (28 dic, contra lo armado: `sitio.cjs` lo sirve como queda publicado, o `URL=`):

- `misiones.cjs pc|movil [carpeta]`: juega las nueve misiones con clics de verdad (hablar, aceptar, ir, encontrar, matar, volver, elegir, cobrar), recarga la página y mira que todo siga. Unos 10 minutos. `SOLO=id,id` esas.
- `acto.cjs pc|movil`: entra a las 14 tierras con todas las misiones puestas y dice qué objetivo o salida no se alcanza, errores y memoria.
- `final.cjs pc|movil`: la Abadesa cae, su muerte, la película toma por toma y la vuelta al juego. `SALTA=1` la salta. `cierre.cjs sal.png <0..3|marca> <segundos>` filma una toma sola con el banco, `encuadres.cjs` busca cámaras.
- `cuellos.mjs [zonas]`: pasos de una celda en la ruta (donde uno se traba). `pedazo.mjs <zona> x0,y0,x1,y1`: un pedazo de mapa en letras. `bot.cjs`: recorre y pelea solo.
- **No tocar código mientras corre una prueba larga contra el servidor de desarrollo**: Vite recarga la página. Para eso, lo armado en una copia aparte.

Pruebas en el juego de verdad (fotos en `/tmp/requiem-pruebas/acto3d`; las tres primeras contra lo armado, servido en el puerto 4190 junto con el sitio): `juega.cjs pc|movil` (llegar, pelear con seis poderes, el camino cerrado,
volver), `camina.cjs pc|movil` (caminar con clics), `pierde.cjs pc` (la tarjeta se reinicia, `PELI=1` en plena llegada), `toca.cjs pc|movil [filtro]` (toca con clics de verdad cada cofre, altar, urna, barril, piedra y resto y dice
cuál no responde, contra el servidor de desarrollo), `muere.cjs pc|movil` (caer y levantarse) `hito.cjs pc|movil "x,y;x,y"` (el juego con el héroe parado ahí) y `paseo.cjs 20 <semilla>` (veinte puntos repartidos por el mapa en una sola lámina: así salió que el techo de la posada no se abría). En la nube el juego va en cámara lenta: el clic para levantarse se repite.

- Hornear las piezas del catálogo: `juego/herramientas/acto3d/mallas.mts` con las claves de `piezas_paramo.txt` (una por línea) y `empacar_atlas.py`. Los suelos: `suelos.py` y `empacar_suelos.py`.
- Banderas: `__fluidezFija = 0..3` fija la calidad, `__sinLlegada3d` salta la llegada, `__mapa3dViejo` el mapa de líneas, `__ciegos` nadie te ve, `__destellosK` la fuerza del relámpago.
- **Fluidez** (`fluidez3d.ts`): cuatro escalones, baja uno si el percentil 60 pasa de 19,6 ms en 100 cuadros. Medido en la nube: PC 960 x 540 unos 600 dibujos, 2,5 millones de triángulos y 6 ms de procesador. Teléfono
  838 x 392: 271 dibujos, 0,95 millones y 4 ms.
- **Si la tarjeta se reinicia** (el iPhone vuelve de otra aplicación) `vuelveASubir` arma el mundo en un lienzo nuevo con lo quemado y lo roto como estaba. El juego espera mientras tanto (`m3.rehace`).

## Publicar

La página vive en `/acto1/` de las dos direcciones. La arma `juego/herramientas/acto1_sitio.sh` de `main` y `movimiento` desde el commit que dice `juego/herramientas/acto1_commit.txt`: **para publicar una versión nueva se
empuja `acto1-3d`, se pone su commit ahí y se empujan `main` y `movimiento`**. Si falla, el sitio sale igual, sin ella. Usa las letras, el HUD y los sonidos de `/prueba/` por `<base>` y lo suyo de `/acto1/datos/`.

## Lo que falta

- Verlo en un iPhone y en un PC con tarjeta de verdad, y que alguien oiga los sonidos: nadie lo hizo todavía.
- Los textos nuevos (lugares, objetos que se miran, vecinos, enemigos con nombre) esperan que Rick los lea.
- Flojo conocido: al volver al Pozo con ella muerta el foso tarda 2 o 3 s en calmarse. Hacia la cámara, el borde de la Terraza del Pozo es negro. El equipo ya cambia el cuerpo de los tres héroes, en el mundo y en el nicho (`acto1_3d_heroes.md`).
- **Un error del juego publicado que apareció acá**: en `juego/mov_vivo.ts`, `cobardeHuye` toma como reloj el `huye: true` de Vesperio y él no huye bien. Acá se arregló con `if ((m as any).heraldo) return false;`. En el de siempre falta.
- El acto 2 ya está entero (`acto2_3d.md`). Del 3 en adelante, los caminos avisan que se están levantando.

## Con el dedo: el iPad y las dos manos (29 de diciembre de 2026)
Rick: «en el iPad no tengo control de movimiento con la mano izquierda, está complejo solo señalando cada vez como en el PC».
- **La causa**: un iPad con teclado, trackpad o lápiz dice que su puntero es fino, y `aparatoTactil` lo tomaba por un computador: panel de PC, sin palanca ni botones. Ahora en los aparatos de Apple que se tocan manda con qué lo tocas (`dedo()` en `nucleo/lienzo.ts`): siempre el dedo, salvo que haga clic un trackpad, y al volver a tocar vuelve. Todo lo que
  preguntaba `(pointer: coarse)` para la vista, el HUD y los menús pasa por ahí. La calidad del dibujo no cambió. `__ipadViejo` lo de antes.
- **Caminar y pegar a la vez** (también en el iPhone): el segundo dedo era siempre el clic derecho y soltaba la palanca. Ahora la palanca tiene su propio dedo (`E.palanca`) y el puntero (`E.x`, `E.y`, `E.izq`) queda libre para la otra mano. Lo reparte `instalarEntrada`, y la zona la dice el HUD en cada cuadro (`E.zonaPalanca`). Con la palanca puesta: un toque al
  suelo de la otra mano no desvía al héroe, Golpe es para el que esté a 4 casillas o menos (no se va a perseguir lejos) y enseguida vuelve a llevarlo el pulgar. Si se abre un panel, el dedo que quedó apoyado no cuenta (`soltarPalanca`). `touchcancel` también suelta: si el sistema se lleva el dedo el héroe no sigue solo. `__unDedoViejo` lo de antes.
- **Al apoyar el pulgar el héroe ya no arranca hacia el dedo**: el toque se guarda 0,26 s hasta saber si es palanca o suelo. Un toque corto o quieto en ese lado sigue siendo caminar hasta ahí.
- En el iPad la palanca se asoma en reposo donde la usaste la última vez (`__palancaEscondida` la quita) y la vista de arranque deja al héroe del tamaño del PC (en «Lejos» medía un onceavo del alto).
- **Prueba**: `dos_dedos.cjs ipad_teclado|ipad|movil`, con dos dedos de verdad. Con `BANDERAS=__ipadViejo,__unDedoViejo` tiene que fallar. Ojo: para levantar un solo dedo por el protocolo de Chromium se manda el siguiente mensaje sin él. `touchEnd` los levanta todos.

## El oro y los cofres (29 de diciembre de 2026)

Rick: «arregla de una el oro, su animación, cofres y su sonido» y «cofres AAA». Antes eran las calcomanías y la pieza por cuadros del juego de pixel.

- **El oro** (`oro3d.ts`, `__oroViejo`): monedas acuñadas en una malla por instancias. El camino de cada una es una cuenta sobre la edad del botín (`pose`): sale del muerto o de la boca del cofre, pega, rebota, alguna rueda de canto y
  tiembla hasta acostarse. De 3 a 46 según cuánto sea (la mitad en el teléfono), con copa desde 450. Al recogerlas (`__oro3` desde `recogerSuelo`) vuelan al héroe y la cifra sube junta. Los letreros del botín van más arriba en el 3D.
- **Los cofres** (`cofres3d.ts`, `__cofresViejos`): cuerpo y tapa por separado (`Movil`), con veta a lo largo, hierro con óxido, sogas torcidas o filigrana de oro. Cuatro: madera, herrado (el candado salta), noble y maldito, y el baúl
  del pueblo, que se abre con su panel. Se quedan con la pieza de siempre: la esconden y escuchan `pz.pon(n, 3, v)`, así los mecanismos que esconden un cofre siguen igual. `TAPA` son los tiempos y tienen que ser los del sonido. Rayos de
  luz en la boca, y con el noble y el maldito, sin enemigos cerca, la cámara se arrima (`gracia.mira`, `__sinArrimo`). Ojo: los tintes de los moldes no pueden pasar de 255 (dan la vuelta).
- **El color del cofre depende de la tierra** (2 ene 2027, `__cofresSinNieve` lo apaga). La clase 0 de un molde es un punto de la lámina de piezas de pixel, y del acto 3 en adelante no hay piezas: ese punto es
  pardo oscuro, así que el hierro, el oro y la laca salían color barro (el cofre noble era una caja negra). `deLaTierra` los pasa a la 9, que es su color tal cual. En el norte, además, la clase 4 son las tablas
  quemadas: pasa a la 8 donde está la parda (el Fortín) y se aclara (`ACLARA`), porque con tanta nieve el ojo se cierra. **Todo molde compartido que se use del acto 3 en adelante tiene esta misma trampa.**
- **En la nieve lleva la suya**: un gorro en el lomo de la tapa que se resbala por detrás al abrirlo y revienta contra el piso, y lo arrimado al pie. Se talla (`gorro`, `arrimada`, `nevazon`) y la tarjeta no le
  pone más (marca de brillo en 2, `nieve_glsl.ts`), que es lo que lo llenaba de puntitos blancos. Y la rendija de la bisagra lleva una tira que solo hace sombra: por ahí se escapaba una raya de luz de un punto.
  Láminas: `cofres_mira.cjs <salida.png> <zona> [cuántos]`.
- **El sonido**: `python3 juego/hornear/sonido/oro3d.py` (20 s, grabaciones CC0 de `/tmp/cc0`) escribe `acto1/sonido/oro.bin` y `mundo3d/oro_banco.json`. Entra al banco con `sumaGrupo`.
- Prueba: `oro.cjs movil|pc`.

## El golpe de gracia (29 de diciembre de 2026)

`gracia3d.ts`, `__sinGracia`. Cae un jefe o un élite (cada 5 u 11 s como mucho), o un crítico remata al último de la pelea: el mundo se frena (`ritmo`, multiplica `dtMundo` en main.ts), y la cámara baja y se mete (`M.lente`: el lente
largo de la llegada, que se acerca y se abre sin corte). `libre` mira que nada la tape. Si hay un muro solo se acerca. Con Temblor en 0 la cámara no se mueve. Los jefes con muerte propia (`durCaida`) no pasan. Mientras dura no se pinta
nada de lo que va encima del mundo. El sonido es `Sonido.gracia`. Prueba: `gracia.cjs movil|pc [zona]`.

## Cerrado, callado (29 de diciembre de 2026)

Rick en su iPhone: cerraba el app y el juego seguía sonando. El contexto de audio no se pausaba nunca, el teléfono no duerme a una página que suena y el
planificador (`setInterval`) le seguía echando música. En `audio/sonido.ts`: `callar` con `visibilitychange`, `pagehide` y `freeze`, y si nadie avisa, a los 4 s de
reloj sin pintar un cuadro (`vigilaCuadros`). `vuelveASonar` insiste a los 0,3, 1 y 2,5 s, y si iOS no deja, al próximo toque. En PC también se calla al cambiar de
pestaña. `__suenaEscondido` vuelve a lo de antes. Prueba: `cierra_calla.cjs [movil|ipad|cruda]` (`cruda`: pestañas de verdad con un Chromium sin Playwright, que
nunca deja esconder su página). El juego de pixel (`requiem-mov`) tiene el mismo bloque de antes: sin tocar hasta que Rick diga.

## Jugar sin internet (29 de diciembre de 2026)
Rick: «puedo jugarlo sin conexión a internet?» y después «dale ya a lo offline, para el 3D solamente». Opciones, Juego, **«Sin internet»**: se toca una vez, el canal se llena de sangre con lo que va bajando (227 MB, 1.650 archivos) y al decir «Listo» el
juego abre y se juega sin red, en el mismo navegador donde está la partida. Tocar «Listo» dos veces lo quita (la partida no se borra). Quien no lo pide no tiene guardián ni cajas: para esa persona la página es la de siempre.

- **`juego/src/nucleo/sin_red.ts`** (qué falta, el estado, los textos) y **`sin_red.worker.ts`** (la bajada, en su hilo: en la página eran más de 100 s por archivos de pocos KB que esperaban turno detrás del dibujo, en el hilo son 8). Cada archivo se
  comprueba contra su huella antes de guardarse y se guarda como `<ruta>?h=<huella>`: si se corta sigue donde quedó, y una versión nueva solo baja lo que cambió (19 archivos en la prueba).
- **`juego/acto1_sw.js`**, el guardián (`/acto1/sw.js`, alcance `/acto1/`, le gana al de la raíz). La página va primero a la red (7 s como mucho) y sin red sale la última versión **entera**: mientras una nueva baja, vale la de antes. Con red y sin nada guardado no
  cambia nada. Sus cajas son `acto1-juego` y `acto1-meta`, y el juego de pixel no las toca ni ellas a las de él.
- **`lista.json`** la escribe `acto1.config.ts`: lo de la página más lo que comparte con el juego de pixel (letras, barra, íconos, sonidos, voces, Thor en su ficha, el botín del piso), que sale de `juego/acto1_compartido.json`. Ese lo escribe
  `node juego/herramientas/acto3d/compartido.mjs <juego publicado> [pedidos.txt]`. **Hay que volver a correrlo** al sumar un héroe (su voz), un acto (la carta del viaje) o cualquier cosa nueva que se lea de `/prueba/` o `/assets/`. Con `pedidos.txt` (lo que
  anotó un servidor de pruebas mientras se jugaba) dice qué falta.
- De paso salieron dos cosas que la página bajaba y nadie miraba: el héroe horneado de la partida (1 MB y 32 de memoria, y se esperaba antes de seguir) y, en PC, los jefes horneados de las tierras vecinas (hasta 3 MB por tierra).
- En el teléfono seis filas no caben a 44 puntos: en Opciones el idioma sale (está a la vista en el menú de la página) y deja su lugar.
- La primera vez, mientras baja de verdad, la pantalla no se apaga sola (`prendida`, el `wakeLock` del navegador): apagada, el teléfono duerme la página y la bajada con ella. Sin red se suelta, para no gastar batería esperando.
- **Safari borra lo guardado de un sitio si pasan siete días de uso sin tocarlo** (también la partida, eso ya era así): antes de un viaje se abre una vez con internet y se mira que diga «Listo».
- **En iPhone**: se guarda en el mismo Safari donde está la partida. Agregar la página a la pantalla de inicio abre otra partida, vacía: no recomendarlo sin llevar antes la partida.
- **Pruebas**: `sin_red.cjs baja|pone|abre <perfil> <pc|movil>` (bajar con toques de verdad, ponerse al día sola, y con el servidor APAGADO abrir, jugar, cruzar y seguir la misma partida) y `perfil.cjs`, que hace correr cualquiera de las pruebas de siempre
  desde lo guardado, con el servidor apagado, y dice qué se pidió y no estaba. Con el servidor apagado pasaron los dos actos enteros, las dos películas, el menú, la pausa y las opciones, todos los paneles y los poderes, en modo PC y teléfono (Chromium: en un iPhone de verdad falta), y un corte a mitad de la bajada sigue donde quedó. `__sinSinRed` (antes de cargar) quita la fila. `__sinRed` es el estado.

## La Noche de Sangre (29 de diciembre de 2026)

Rick pidió algo épico y barato que pudiera probar ya («haz los dos»: el golpe de gracia y esto). `src/mundo3d/guion_noche.ts`, `__sinNoche` lo quita (y devuelve los espantapájaros de la granja a su sitio).

- **Dónde**: el sembrado de los Orrego, en el Páramo ([59, 90], unas 40 celdas al norte de la llegada). Los siete espantapájaros están en ronda y miran hacia adentro (`dato.mira` en `campo_espantapajaros`, lo lee `vigias3d.ts`). El altar: dos
  gradas, la pila con sangre, la luna menguante de basalto con el filo que arde y cinco piedras cuyas señales se encienden de a una.
- **Cómo**: el primer toque avisa (y baja los cuerpos que hacen falta), el segundo empieza. Oleadas sin fin (`OLAS`): de la 11 en adelante se repiten de la 6 a la 10 con más gente. La 5 trae a El que Abre la Noche y la 10 a El Caballero de la
  Luna (vida del jefe: 11 zombis de su nivel más 0,7 por oleada). Nivel: el de la tierra o el del héroe, el mayor, y medio más por oleada. Vivos a la vez: 11 en el teléfono, 18 en PC. Entre oleadas 5 s con 30 % de vida, 40 % de maná y lo que
  paga la pila (oro siempre; en las de jefe algo bueno, un único la primera vez que llegas a la 5 y un legendario la primera vez que llegas a la 10).
- **El jefe nace del lado de arriba de la pantalla**, detrás de la piedra: se le ve entero y no tapa al héroe. El que queda lejos (más de 10 celdas, 5 s) se hunde y vuelve a salir cerca: la oleada nunca espera a uno perdido. Con mala señal, el cuerpo que no baja lo reemplaza un muerto.
- **El cielo**: mueve `lunaC`, `cielo`, `suelo`, `relleno`, la niebla, el color del rayo y el de la lluvia hacia el rojo en 2,8 s y los devuelve en 3,4. La lámpara del héroe no se toca y además lleva una luz clara y corta por delante (`id: 88002`): el monje va de rojo y se perdía en lo rojo.
- **Se acaba** al caer o al alejarse más de 36 celdas. Caer ahí no cuesta oro, ni experiencia, ni el cuerpo (`j.sinCosto`, lo lee `revivir` en main.ts). A los de una sola vida la piedra no les responde. En la partida solo entra un campo opcional
  del héroe: `noche: { mejor, veces }`.
- El letrero de la oleada y el título los pinta `__noche3` (lo llama main.ts después de los letreros). `__noche.ver()` y `__noche.va(n)` son para las pruebas.
- Prueba: `NODE_PATH=... node juego/herramientas/acto3d/noche.cjs <movil|pc> [heroe]` (dos toques de verdad, primera oleada, respiro y premio, el jefe de la quinta, récord guardado, caer sin perder nada, volver y que el cielo sea el de siempre, irse a mitad).

## Thor busca tesoros (29 de diciembre de 2026)

`src/mundo3d/tesoro_thor.ts` (la búsqueda), `thor_poses.ts` (las posturas), `__sinOlfato` lo quita. Lo llama mundo.ts cuando Thor no tiene con quién pelear (`__thor3`).

- Paseando sin pelear, a los 26 s de andar la primera vez y cada 170 a 290 s las demás (parado no cuenta), Thor baja la nariz, levanta la cabeza, ladra y corre por una ruta de verdad a un sitio a 10 a 18 celdas, a la vista de la cámara, sin nadie durmiendo a 7. Si el héroe queda a más de 8,4
  se para, lo mira y ladra cada 3 s. A los siete ladridos se devuelve. Con pelea lo deja y lo retoma a los 3 s. Al final anda con la nariz al piso, escarba 3,1 s (la tierra sale por detrás, el pasto vuela, el hoyo crece, la cámara se arrima) y salta lo que había.
- Lo que sale: tres montones de oro y un objeto que le sirve a la clase (el primero de cada héroe, raro; después 3 % único, 21 % raro, 38 % mágico, 38 % nada). Uno de cada seis es un hueso, y es suyo. Se guarda `thor.tesoros`.
- Solo donde el piso se deja (`BLANDO`): campos, bosque, camposanto, cuevas, minas y arena. En losas no.
- Las posturas se suman hueso por hueso al reposo (`Cuerpo.mas`: [giro, alza], alza positiva sube lo de adelante o lleva una pata adelante). Sonidos: `hornear/sonido/thor3d.py` (el ladrido sale de la grabación CC0 de los perros de las aldeas).
- Prueba: `thor.cjs <movil|pc> [heroe]`.

## El juego sabe la hora (29 de diciembre de 2026)

`src/mundo3d/guion_hora.ts` (`HACE.hora`), `__sinHora` lo quita, `__horaFija = '2026-12-30T03:12'` la fija para las pruebas. En el Refugio ([61, 72]) y en el Oasis ([80, 64]) hay un reloj rescatado de Santa Oria con la hora del aparato. Da la hora en punto con campanadas y al tocarlo la dice.

- **De 0:00 a 4:59**: suena la campana (tantas como la hora), la luz del pueblo se encoge, todos se quedan de pie mirando el portón (`__quietos3`, lo lee gente3d.ts) y hay uno de más: un vecino repetido en otro sitio (`SITIOS`: quién y dónde, cambia con la fecha), el único que mira al héroe. Al
  tocarlo habla, se deshace en ceniza y deja oro y un objeto de su clase (el primero, único). Una vez por fecha: `hora: { dia, n }`. Con quien se habla, atiende normal.
- A las demás horas, una línea de lo que pasa allá afuera, una vez por sesión y franja (`AFUERA`). El 31 de diciembre desde las 18:00 y todo el 1 de enero, fuegos artificiales.
- Un objeto que se toca y nace después de armar la tierra va en `M.z.objetos` y también en `M.sueltos` (de ahí sale lo que se puede tocar).
- Prueba: `hora.cjs <movil|pc> [heroe]`.

## El que te mata te recuerda (29 de diciembre de 2026)

`src/mundo3d/rival3d.ts`, `__sinRival` lo quita. mundo.ts avisa quién mató al héroe (`__rival3.muere`).

- El que mata al héroe queda en `rival: { d, n, z, v, o, h }` (cuerpo, nombre, dónde, cuántas veces, el oro que le quitó, si ya se escapó). Sale siempre en la tierra donde lo mató y el 42 % de las veces en otra del mismo acto, a 19 a 36 celdas de la llegada, como único: nivel del héroe más las veces
  (tope 4), más vida y más grande cada vez, con una chispa en el pecho. Al ver al héroe la cámara se arrima y le habla por su nombre. Si ya ganó dos veces, a veces se escapa con poca vida (una sola vez).
- Al vencerlo: el doble del oro perdido, un raro (o un único: siempre si ya ganó dos veces), y se olvida (`vengados` cuenta cuántos). No cuentan los jefes, ni la Noche de Sangre, ni los héroes de una sola vida.
- Prueba: `rival.cjs <movil|pc> [heroe]`.

## La luz va delante (29 de diciembre de 2026)

Rick: «cuando caminan solo alumbran por detrás». El sitio de la luz del héroe se suavizaba en el mundo (`luzMano.lerp`), así que andando se quedaba atrás del paso: quieto iba a 0,8 celdas delante del pecho y corriendo a 0,33, metida en el cuerpo inclinado, con la sombra del propio héroe
tapando el frente. Ahora se suaviza respecto del héroe (`luzRel`) y mientras más rápido va, más adelante la lleva: 0,9 celdas quieto y hasta 1,6 corriendo, en cualquier dirección. A la arcanista, que alumbra con la punta de la vara, andando no se le va atrás. `__luzAtras` vuelve a lo de antes.

## La palanca manda el rumbo del dedo (29 de diciembre de 2026)

Rick en el Pozo de los Nombres: «no me dejaba mover sino en una dirección». La palanca pasaba el pulgar a un punto del terreno 140 puntos más allá en la pantalla (`aMundo`), y en un pozo con terrazas ese punto cae en otra terraza: hacia donde
empujaras, el héroe agarraba camino a la misma escalera. Medido en el banco: en a2_nombres1 había sitios con 7 de 8 lados mandando a lo mismo, en el Pozo de la Brasa 8 sitios así y en el Páramo 1.

- Ahora `rumboPalanca` (juego/mundo.ts) lleva el pulgar a un rumbo plano del mundo: va derecho, rodea lo chico si el rodeo es corto y sale hacia adelante, contra un muro resbala por el lado que ya traía y empujando de frente contra la
  pared se queda. `__palancaPisa` vuelve a lo de antes. El clic y el toque en el piso siguen igual (ahí sí se quiere ese punto).
- Caminando de verdad 20 pasos en 46 a 50 sitios por 8 lados: direcciones torcidas 37 a 3 (Nombres), 56 a 1 (Brasa), 17 a 1 (Páramo). Sitios donde casi todo lleva al mismo lado: 1, 6 y 0 antes, ninguno ahora.
- Prueba: `palanca.cjs <movil|ipad> [zona] ["x,y;x,y"]` con toques de verdad. Con `BANDERAS=__palancaPisa` tiene que fallar. La de siempre (`dos_dedos.cjs`) sigue pasando.

## Los enemigos que piensan (31 de diciembre de 2026)
Pedido repetido de Rick: «mobs inteligentes». La cabeza vive en `juego/mente3d.ts` (una tabla, `CABEZAS`, con un renglón por cuerpo: cómo busca, su oficio, qué hace con el mapa, qué aprende, si huye o se enfurece, si le teme al fuego, si habla) y lo que se ve en
`mundo3d/mente_ve3d.ts` (los gestos por hueso encima del clip que ya tienen, la brasa de tus huellas, el brasero que cae). Solo corre en las tierras dibujadas. Sin más vida ni más daño. `__sinMente` lo apaga entero.

| maña | qué hacen y quiénes | cómo se avisa | cómo se contesta | bandera |
|---|---|---|---|---|
| te buscan | si te pierden 1,5 s corren a donde te vieron, uno lee la huella (soldados), la huele (bestias, necrófago) o escucha (sin rostro, huesos), señala y los lleva por tu rastro de 6 a 17 s. Si no te hallan, vuelven a su sitio | se agacha, tus huellas sueltan brasa, «La sangre está tibia» | esconderse, o caerles por la espalda (de lejos ven solo de frente) | `__sinBusca` |
| avisan | bandido, saqueador, guardia y chacal: uno te señala y corre al grupo de al lado, a menos de 46 pasos. Uno cada 50 s como mucho | el brazo, el grito, la carrera del que huye | alcanzarlo (corre menos que tú y un golpe lo hace tropezar): no viene nadie | `__sinAviso` |
| oficio | el del escudo tapa al que tira, el que tira busca lo alto o el otro lado del agua, el rápido te cierra por donde entraste, la momia y el gólem te tapan el vano, el que reza se esconde detrás | escudo adelante y el otro agachado, brazos abiertos en el paso | rodearlo, ir por el que quedó solo atrás | `__sinOficio` |
| el mapa | esperan agachados en la esquina, uno da la vuelta por el otro pasillo, patean el brasero, no pisan tu fuego donde ya cayó otro | respiran en la esquina, la patada tarda medio segundo y el hierro cruje | pegarle antes de doblar, un paso al costado | `__sinMapa` |
| te aprenden | si un poder es cuatro de tus últimos siete, la manada siguiente se abre, espera a que lo gastes (los de recarga larga) o se aparta (los que vuelan). Dos mañas por tierra, una cada minuto | uno abre los brazos o levanta la mano y lo dice | cambiar de poder, ir de a uno, gastar otro para que entren | `__sinAprende` |
| ánimo | cae el que manda y unos corren (a lo sumo la mitad) y otros se enfurecen. Con tu vida bajo 32 % uno se luce. Los muertos y las bestias se tapan la cara ante el fuego | el pecho abierto casi un segundo, el brazo en la cara | pegarle mientras se luce: aturdido 1,25 s. Poner fuego en medio | `__sinAnimo` |

- **Quedan afuera**: jefes, los que tienen nombre, blancos de misión, los que lleva un guion y la bienvenida. Con héroe de nivel 1 o 2 en las primeras tierras solo te buscan y dudan.
- **Hablan** bandidos, saqueadores, guardias y cultistas: una frase cada nueve segundos en toda la tierra, propia de cada una (`F` en `mente3d.ts`, español e inglés, con la forma en femenino para ella).
- **Por turnos**: cada uno piensa unas diez veces por segundo y nunca todos en el mismo cuadro. El camino se busca a lo ancho en una ventana de 97 casillas, sin pedir memoria. Todo plan tiene su tope de tiempo y, si no avanza en segundo y medio, se suelta.
- **Un cuerpo nuevo** es un renglón en `CABEZAS`. Un gesto nuevo, una función en `HUMANO` o `BESTIA` de `mente_ve3d.ts` (`g` gira un hueso, `a` lleva un brazo a un rumbo, `baja` lo agacha con los pies en su sitio).
- **Medido** (`sim.mjs`, los tres héroes, seis semillas, diez tierras, 11,9 horas por lado): muertes por hora de 1,3 a 0,8, pociones por hora de 78 a 82, daño recibido igual (la que más sube, los Escarabajos: 13 % y ninguna muerte). La lógica con 40 despiertos, de 0,31 a 0,34 ms por cuadro. Trabados por minuto, los mismos o menos. El bot en tres minutos ve entre 8 y 14.
- **Probar**: `mente.cjs movil|pc [tierra]` sobre la página armada (provoca cada una, la contesta, mira el gesto en el cuerpo y mide la lógica con 40 despiertos). `mente_escenas.js` arma las situaciones, también en el banco. `__mente3.cuenta` dice cuántas veces salió cada una y `bot.cjs` lo imprime.

## El que te estudia (31 de diciembre de 2026)

Rick, por la silueta negra que cruzaba la pantalla: «o la eliminas o haz algo mejor con ella que sí sea AAA». Ya no sale en ninguno de los dos actos (`__sombraCruzaVieja` la devuelve). En su lugar hay uno por mazmorra que te está aprendiendo.
`src/mundo3d/estudia3d.ts`, `__sinEstudia` lo apaga. En pueblos y a cielo abierto no existe, y con un jefe despierto o alguien hablando se saca de en medio.

- **Qué hace**, de menos a más: se asoma por el borde de un pilar o una columna, a 9 a 16 celdas, y si lo encaras, le caminas encima, le tiras o te acercas, se mete detrás y se va caminando (si lo corres lo alcanzas). Te sigue por donde ya pasaste, deja sus pies descalzos al lado de tus botas,
  da un paso de más cuando te paras y apaga las velas que dejas atrás. Si llevas 11 s quieto entra desde lo oscuro, copia tu postura con un segundo de atraso y se sienta. Si abriste un cofre, está mirando adentro cuando vuelves. Con enemigos encima y menos de 38 % de vida entra por la espalda: su
  respiración y los pasos que se apuran avisan más de un segundo, pega fuerte y nunca es él quien remata. Si te das vuelta a tiempo se queda a mitad de camino con el brazo arriba, el mundo calla y se frena, y los demás también lo miran a él.
- **Si lo arrinconas pelea.** Aguanta poco y se corre del poder que más te vio usar (con los demás casi nunca acierta). A menos de 42 % de vida intenta irse una vez, y vuelve con la herida y goteando. Al caer no revienta: se arrodilla y se acuesta. Deja un objeto raro para tu clase y algo suyo, que se
  lee en el registro y después tocando su cuerpo.
- **El que dejas vivo tres tierras vuelve con nombre** (Ansel): la tira que le amarraba la quijada le cuelga del cuello, habla, te dice en qué tierras te vio y pelea de frente, con barra de jefe. Deja un único, un raro y el clavo. Una sola vez por héroe.
- **Cuánto se lo ve**: a lo sumo cinco salidas por mazmorra, la primera entre los 26 y los 44 s y después cada 42 a 72 s (peleando el reloj va más lento, y ahí solo se asoma a mirar). Nunca aparece ni se va a la vista: nace detrás de algo que lo tapa entero o fuera de la pantalla, y se quita recién cuando ya no se lo ve.
- **Medido**: el bot jugando solo lo vio 3 veces en 390 s en las Catacumbas y 3 en 419 s en la Abadía. En la Cripta, con un reparto anterior, una en 466 s (se quedó peleando), y en las Tumbas una en 146 s. Con la ventana de un PC de 1920 encuentra dónde asomarse en 3 a 11 de
  cada 30 puntos del suelo, según la tierra, y prueba cada 0,35 s mientras caminas. **Lo que cuesta** con él asomado a la vista (mediana, tarjeta de mentira, y dos medidas iguales ya se llevan 1 ms): en modo teléfono de 0,1 a 0,7 ms más por cuadro, 3 llamadas y unos 17.000 triángulos. En PC, de 0,5 a 1,4 ms,
  2 llamadas y 13.000. Su cabeza son 0,1 a 0,2 ms. Elegir por dónde salir cuesta 1 ms, solo cuando sale.
- **En la partida** solo entra `estudia: { s, t, p, h, n }` en el héroe (cuál es, las tierras donde quedó vivo, cuántas veces te vio cada poder, las heridas que le hiciste y si Ansel ya se acostó).

**Lo que sirve para todos** (la paridad):
- `tapa3d.ts`, qué tapa a quién en lo que se ve: achica la hondura del último cuadro, la pide sin esperar a la tarjeta y se le pregunta por puntos del mundo. Con eso cualquiera se puede esconder de verdad detrás de cualquier cosa.
- `escondites3d.ts`, los pilares: los mapas dibujados nunca tapan lo que se pisa, y medido así no quedaba dónde asomarse (0 a 3 celdas tapadas de cada 200). Trece de las dieciséis mazmorras suman de 5 a 20 pilares con su propia piedra donde sobra lugar (seis celdas libres por lado, lejos de salidas, mecanismos y jefes, nunca sobre rieles, puentes ni canales). En el Templo del Sol, los Nombres Borrados y la Cámara del Rey no va ninguno: ahí se asoma por las columnas que ya había.
  Tapan también los tiros. Algunos tienen rayas de a cinco: alguien cuenta las noches. `__sinPilares3d` los quita.
- `pisadas3d.ts`, las huellas en piso de piedra: el pie descalzo con sus dedos y la bota, que se secan de los dedos al talón. En la arena siguen siendo las del desierto.
- **Copiar una postura**: todos los cuerpos de gente llevan los huesos del mismo maniquí con los mismos ejes, así que un giro local vale en cualquiera. Por eso él se pone tu postura hueso por hueso (`Eco`) y por eso su cuerpo se armó sin Blender, con la carne del desollado y movimientos de otros ocho
  (`herramientas/acto3d/cuerpos/estudia.mjs`, medio segundo). `gracia.frena` es el freno del tiempo sin golpe ni sangre.

**Pruebas**: `estudia.cjs movil|pc [partes]` sobre la página armada (provoca cada conducta y vigila en cada cuadro que pise donde se pisa, que no salte y que no nazca ni se esfume a la vista). `estudia_lab.cjs` es el banco para él: el reloj en la mano, pero dejando respirar al navegador, porque la tarjeta
contesta unos cuadros después. `__estudia3.fuerza('asoma' | 'sigue' | 'sienta' | 'cofre' | 'entra' | 'vuelve')` lo provoca a mano.

**Textos nuevos, para que Rick los lea** (todos en `estudia_textos.ts`):

| Dónde cae | Lo que llevaba encima | En inglés |
|---|---|---|
| La Guarida del Hambre: los Túneles Roídos | Una cuchara de palo. Gastada hasta el mango. Cavó con ella. Cavó hacia arriba. | A Wooden Spoon. Worn down to the handle. He dug with it. He dug upward. |
| La Guarida del Hambre: el Nido de la Madre | Un rosario de semillas. Tiene un nudo por cada noche que llevaba despierto. Se le acabó el hilo. | A Rosary of Seeds. One knot for every night he had been awake. He ran out of thread. |
| Cueva del Pastor | Un cencerro relleno de lana. Fue pastor. No quería que lo oyeras venir, y tampoco quiso soltarlo. | A Sheep Bell Stuffed with Wool. He was a shepherd. He did not want you to hear him coming, and he would not let it go either. |
| Mina de Velmora: las Galerías | Una lámpara de minero. Tiene aceite y mecha nueva. La llevó apagada todo el camino. | A Miner's Lamp. It has oil and a fresh wick. He carried it dark the whole way. |
| Mina de Velmora: el Pozo Profundo | Un jornal sin cobrar. La fecha es de hace tres inviernos. Nadie le avisó que ya podía dejar de bajar. | An Unclaimed Wage. It is dated three winters ago. No one told him he could stop going down. |
| La Cripta de los Olvidados | Dos monedas de Santa Oria. Se las habían puesto en los ojos. Se las quitó para mirarte. | Two Coins from Santa Oria. They had been laid on his eyes. He took them off to look at you. |
| Abadía: la Nave del Silencio | Un voto de silencio. Firmado y con lacre. La tira en la quijada no era para callarlo. Se la dejó puesta él. | A Vow of Silence. Signed and sealed. The strip around his jaw was not there to hush him. He chose to keep it on. |
| Abadía: el Claustro Profanado | Una hoja de canto. Tiene una sola palabra, muchas veces, tachada todas las veces. Abajo dice: «Yo también la oí». | A Leaf of Song. It holds a single word, many times over, struck out every time. At the bottom: "I heard it too." |
| Catacumbas: los Osarios | Un hueso con su nombre. Lo dejaba en su nicho cuando salía a buscarte, para saber a dónde volver. | A Bone with His Name. He left it in his niche whenever he went out to find you, so he would know where to come back to. |
| El Pozo de la Brasa | Sus manos. Quemadas hasta la muñeca. Las metió en la brasa, a ver si a él también le prendía. | His Hands. Burned to the wrist. He put them into the ember, to see if it would light in him too. |
| La Cueva de los Escarabajos | Una sandalia de niño. Llena de arena de hace cien años. Nadie le dijo que ya podía soltarla. | A Child's Sandal. Full of sand a hundred years old. No one told him he could let it go. |
| El Pozo de los Nombres | Una esquirla de la pared. Tiene tu nombre. Lo leyó antes de verte la cara. Te estaba esperando. | A Sliver of the Wall. It bears your name. He read it before he ever saw your face. He was waiting for you. |
| El Pozo: los Nombres Borrados | Una tablilla lisa. Tuvo un nombre. Por eso estaba aprendiendo el tuyo. | A Blank Tablet. It held a name once. That is why he was learning yours. |
| El Templo del Sol Caído | Un espejo de bronce. Ensayaba frente a él tu manera de pararte. Le había tapado la parte de la cara. | A Bronze Mirror. He practiced the way you stand in front of it. He had covered the part where his face would be. |
| Tumbas: la Galería de los Dormidos | Canela en un pañuelo. A los demás los hace dormir. A él ya no. | Cinnamon in a Cloth. It puts the others to sleep. It no longer worked on him. |
| La Cámara del Rey sin Sombra | Un retazo de tu sombra. Doblado con cuidado, como ropa ajena. No le quedaba. | A Scrap of Your Shadow. Folded with care, like someone else's clothes. It did not fit him. |

El que vuelve se llama **Ansel, el que Dormía a tu Lado** (Ansel, Who Slept Beside You):
- Al volver: «Ya camino como tú. Ya me siento como tú. ¿Qué me falta?» (I walk like you now. I sit like you now. What am I missing?)
- Después: «Te vi en una tierra. Te vi en otra. En la tercera casi te toco.» (I saw you in one land. I saw you in another. In the third I almost touched you.)
- A mitad de la pelea: «Ese también me lo sé.» (I know that one too.). Si te gana: «Acuéstate. Yo sigo.» (Lie down. I will go on from here.). Al caer: «Ah. Era eso. A ti te esperan.» (Ah. So that was it. Someone is waiting for you.)
- Lo que deja: Un clavo largo, doblado. Doblado desde adentro. Lo llevaba colgado del cuello, como quien guarda una llave. (A Long Nail, Bent. Bent from the inside. He wore it around his neck, the way one keeps a key.)

Los avisos: «El que te estudia» es su nombre mientras no tiene uno. «Ese poder ya te lo vio. Lo está esperando. Prueba con otro.» «Se fue herido. Se va a acordar.» «El que te estudiaba se acostó. Llevaba algo encima.»

## El puntero (1 de enero)

Una garra de hierro quemado con la brasa de la Marca en la punta, y la punta es el punto exacto del clic. Es el puntero **del sistema** con nuestras imágenes: lo mueve la tarjeta y no el juego, así que no se atrasa ni con el juego trabado. `__punteroViejo` vuelve
al guantelete de siempre, `__punteroLienzo` lo pinta en el lienzo (lo que pasa solo en el iPad con trackpad, donde Safari no deja cambiar el del sistema).

| Qué dice | Cómo se ve |
|---|---|
| El suelo | señala, y la brasa respira. Con un poder elegido en el botón derecho la punta es de su elemento: fuego, escarcha, rayo, veneno, luz, sombra o sangre (en los pueblos no, porque ahí no se pelea). Sin maná o recargando, baja |
| Un enemigo | se abre en hoja y arde en rojo, y al enemigo se le quema el canto (`uFilo` en `luz.ts`, con el cuerpo marcado por su tipo) |
| Alguien que habla | la mano baja y la punta es una vela, con su cera |
| Algo que se toma | la mano se abre, y al hacer clic se cierra |
| Una puerta o un portal | gira hacia donde lleva (ocho rumbos) y empuja |
| Donde no se puede | la brasa se apaga y humea: una puerta sellada, o un sitio a más de dos celdas de lo que se pisa |
| Los menús y el panel | lleva una gota de sangre que cae al hacer clic y vuelve a juntarse |

- **Cómo está hecho.** `herramientas/acto3d/puntero_garra.py` la esculpe y la alumbra en Blender: 23 poses, y de cada una el hierro, cuánto arde cada punto y lo que la brasa le alumbra, por separado. `puntero_empaca.py` simula la llama, la vela y el humo y junta
  todo en `acto1/ui/puntero.webp` (61 KB) con su índice `puntero_datos.json`. En el juego `puntero_arma.ts` las junta en luz lineal: la temperatura pone el color (`puntero_colores.ts`), y sale al tamaño justo de cada pantalla con su canto oscuro. Cada cuadro se
  arma una vez (2 a 4 ms en esta máquina cargada) y los demás se van armando con el navegador libre. `puntero3d.ts` decide qué dice, las transiciones y las chispas. El gancho es la primera línea de `dibujarCursor`.
- **Al hacer clic** baja dos puntos y vuelve, con chispas. Donde vas a llegar queda un segundo la suela de tu bota en brasa, pegada al piso (`puntero_huella3d.ts`).
- **Con el dedo** la brasa salta donde tocas, y al que se va a llevar tu próximo golpe se le quema el canto y suelta brasitas. La cuenta del blanco es una sola para el botón y para la marca (`puntero_blanco.ts`, que llama `tactil` en `main.ts`).
- **Tamaños**: Opciones, Imagen, Puntero (`opciones.puntero`, opcional). Crece con el alto de la ventana: la misma parte de la pantalla a 1080 que a 1440.
- **La trampa de Chrome**: quita los punteros de más de 32 puntos cuando se asoman al borde de la ventana y pasa al siguiente de la lista. Ahí va el mismo dibujo recortado donde termina la ventana, a la misma escala. Las imágenes van como `data:` y colgadas en un
  rincón invisible (`#percha-puntero`): así nunca asoma la flecha mientras cambia.
- **Prueba**: `puntero.cjs pc|movil` sobre la página armada. En `pc` abre el navegador con ventana en un Xvfb y mueve el ratón desde afuera (`puntero_x.py`): lee la imagen que de verdad lleva el puntero del sistema, porque las fotos de Playwright no lo ven.
- **Medido** (1 ene, página armada, en esta máquina sin tarjeta): veinte clics de veinte con cada tamaño, a dos puntos de la esquina de un letrero, con desvío cero. Con el juego trabado a 3 cuadros por segundo la garra no se separa de la mano ni un punto en 416
  lecturas (el de antes, 186 puntos de media y 431 el peor). Diez cambios de estado sin que asome la flecha. En el teléfono, 30 golpes de 30 al marcado. Falta verlo con una tarjeta de verdad y en Windows.
- **Trampa de las pruebas**: `turno.sh` pisa la variable `D`, por eso la carpeta de las fotos es `FOTOS`.

## Las cosas son cosas (1 ene 2027)
Rick miraba el dibujo de la bolsa, miraba la mano, y no era la misma cosa. Ahora cada objeto del juego es un cuerpo en 3D también en los menús, pintado por el motor una sola vez y guardado. En la bolsa, el baúl, la tienda, lo que se arrastra y el cinturón de
abajo. Solo en la página en 3D. `__cosasViejas` vuelve a los dibujos de siempre y `__cosasNuevas1` a la primera pasada (lisa, con halo). Lo de la segunda está abajo, en «Que pesen y que tengan años».
- **La misma cosa, no una parecida**: el arma y el escudo salen de la misma receta y la misma forja que la mano (`recetaDe`, `Forja`), y la ropa sale del cuerpo del héroe (`.c3d`) con los grupos y los tintes de `vestirHeroe`. No hay un segundo dibujo que mantener: si
  cambia el arma en la mano, cambia en la bolsa.
- **Cómo se llama**: `fotoCosa(o, ancho, alto)` da el lienzo a punto entero con fondo transparente, y en el mismo lienzo `pad`, `sombra` (a la mitad del tamaño, va debajo desde `-pad` y se estira a `ancho + 2·pad`), `luz` (la de su rareza, en el mismo lugar, **para sumarla** con `lighter` sobre el cuero, null si no derrama) y `som` (las dos juntas, para quien no las quiere por separado). Da null mientras no está. `pintaCosa` lo deja dibujado en los
  paneles de siempre (`window.__cosa3d`, un renglón en `icono()` de `ui/comun.ts` y otro en la bolsa de `ui/juego_ui.ts`). `giraCosa(o, ancho, alto)` es la misma cosa grande y viva: `agarra`, `mueve`, `suelta` y `paso(dt)`, con su peso, el fuego prendido y lo de adentro
  del frasco buscando el piso. La usa la ficha de la mesa (hoy ningún panel de los de siempre la llama).
- **La rareza** no es un cuadro de color ni un halo: es la luz que la cosa derrama sobre lo de abajo. Azul, amarillo, verde, oro y naranja, los de siempre (`RAREZA2` en `cosas3d.ts`, la primera pasada tenía `RAREZA` y la ponía también en el filo). Lo común no derrama nada.
- **Archivos** (`juego/src/mundo3d/`): `cosas3d.ts` (qué forma le toca a cada objeto, el encuadre, el taller de fotos, lo guardado, girarla), `cosas3d_luz.ts` (vela de la izquierda, filo frío, el cuarto que refleja el metal, la mesa, la piedra tallada y el líquido), `cosas3d_anos.ts` (de qué es cada pedazo y qué le hizo el tiempo),
  `cosas3d_formas.ts` (todo lo que no se empuña ni se viste), `cosas3d_ropa.ts` (la prenda sacada del cuerpo y acomodada). Sumar una forma es una función en `cosas3d_formas.ts` y su renglón en `arma()` de `cosas3d.ts`.

| tipo y base | de dónde sale | cómo está puesta | en qué se le ve el nivel |
|---|---|---|---|
| arma (30 familias, 515 bases y las 240 con nombre) | `recetaDe` y la forja de la mano | en diagonal en su cuadro, el par cruzado, el asta acortada para que la cabeza se lea | la de siempre: madera y hierro, hilo con su cuenta, tira de seda, fuego |
| izq: rodela, redondo, cometa, torre, calavera | `escudoDe` | de tres cuartos | materia, clavos, filos, calavera encendida |
| izq: cuaderno, grimorio, códices (5) y con nombre | `libro` | tomo cerrado, con el lomo a la vista | cuero con correa, bronce con alambique, oro con rueda, escama con conchas, mármol con cara |
| izq: orbes de cuarzo, tormenta, ascua, perla y sed | `orbe` | en su garra | hierro con soga, plata con rayos, hierro con ascua, concha, oro con aro |
| torso, cabeza, manos, pies, cinturón (95 bases y las con nombre) | el cuerpo del héroe que juega, sus grupos y sus tintes | el peto derecho, el yelmo de tres cuartos, los guantes uno sobre otro, las botas en par, el cinto enrollado con la hebilla adelante | tela, cuero, tachas, malla, placas, líneas épicas, y la capa de lo único |
| anillo (5 niveles y 4 con nombre) | `anillo` | parado de costado | aro de hierro, trenzado, garras con piedra, dos piedras más, hojas de corona. La piedra dice qué da |
| amuleto (5 y 3) | `amuleto` | con su cadena tirada | disco de hueso con soga, moneda, engaste, sol de ocho y de dieciséis puntas |
| talismán: hueso, cera, ceniza, campana, brasa (y los 5 de los jefes) | `talisman` | colgando de su lazo | un hueso o un manojo, el metal del sello y de la cajita |
| poción de vida y de maná (5), rejuvenecer (2) | `pocion` | el frasco, apenas volcado | cada familia con su silueta (panza, gota, tallado). De corcho y soga a garras de oro con piedra por tapón, y más grande |
| antídoto, deshielo, aguante, de fuego, de veneno (3) | `pocion` | el de boticario con su cardo, el redondo con faja de piel, el odre y el cuerno, el que lleva mecha prendida, el de mimbre y el de la calavera | papel, cera, bronce, jaula de hierro |
| gema: rubí, zafiro, topacio, esmeralda, amatista, diamante, calavera (5) | `gema` | desde arriba, el diamante de perfil | cada una con su corte. Astillada es un pedazo con su roca, agrietada se ve rota, perfecta tiene todas sus caras y prende |
| runa (20) | `runa` | tablilla con su signo | piedra de río (1 a 7), pizarra con bronce (8 a 14), obsidiana con oro (15 a 20) |
| pergamino de regreso y de identificar, Lágrima del Olvido, tomo de identificar | `pergamino`, `libro` | rollo atado con su sello, lágrima en plata, tomo con un ojo | |
| llave de hierro | `llave` | acostada | |
| trofeos (ceniza, sombra, diente), Cirio del Abad, Relicario de Santa Oria | `unica` | de frente | |
| Thor: collar (4) y bardas (5) | `collar`, y las bardas de `thor.c3d` | el collar parado, la barda como si él estuviera adentro | cuero, tachas, plata, púas de oro |

- **Lo que cuesta**: a lo sumo dos fotos por cuadro en el teléfono y cuatro en el PC, y se corta a los 5 o 7 ms. La cola atiende a lo que se está mirando. Cada foto, unos 5 ms de forja y 5 de tarjeta en la máquina de la nube (sin tarjeta). Las 41 de la prueba pesan 6,4 MB en el
  iPhone a 135 puntos por casilla y 0,7 en el PC. Tope 22 MB en el teléfono y 64 en el PC, y se sueltan las que hace más que no se ven. Las láminas de trabajo (unos 10 MB) se sueltan a los 10 s sin fotos. Son lienzos sueltos: cambiar de tierra no las toca.
- **Lo que arde se mueve** también en la bolsa, solo en el PC: una cosa por vez y a lo sumo treinta por segundo entre todas, sobre el mismo lienzo (`aviva`, `arde` en la forma). `__cosasQuietas` las deja quietas. En el teléfono lo legendario solo late.
- **Mientras llega**, la casilla espera vacía (a lo sumo 7 s, lo normal son décimas) y entra con un fundido. No muestra el dibujo viejo para después cambiarlo. Si una no se pudo, ahí sí va el dibujo de siempre.
- **Lo que engorda**: un filo o una cuerda de medio punto no se lee en 29 puntos. `gordo()` corre cada punto por su normal (medio punto en el PC, punto y medio en el iPhone) y las hojas van un 22 % más anchas. La forma es la misma.
- **Trampas**: la materia de las armas se toma de `materia.ts` y se le cambian tres renglones por texto (`materiaCosa`). Si alguien los toca sale un aviso en la consola y las piedras quedan lisas. Las clases 12 y 13 (piedra tallada, líquido) existen solo acá. El escudo de
  caparazón llevaba la materia del borde en la cara y parecía una sandía, en la mano también: arreglado en `armas3d_astas.ts`.
- **`window.__banco` es solo del taller de pruebas** (`mundo3d/banco.ts`). Del 24 de diciembre al 1 de enero lo ponía también el banco de sonidos y en el juego de verdad nunca corrieron la precarga del muñeco, la de las tierras vecinas ni el que cuida la fluidez. Ahora el de sonidos es `__sonBanco`. `fluidez.cjs movil|pc` lo vigila.
- **Laboratorio y prueba**: `cosas_lab.html` con `cosas_lab.cjs <carpeta> '<json>'` (`hoja`, `puestas`, `gira`). `cosas.cjs movil|pc` sobre la página armada: 40 cosas distintas en las tres bolsas, ninguna vacía, agarrar y soltar, la tienda, otra tierra, la bandera. `revisa` del laboratorio pasa las 745 de muestra y
  cuenta cortadas, vacías y oscuras: ninguna vacía ni oscura, y 29 llamas que rozan el canto con 2 a 6 puntos.
- **Flojo**: la ropa con nombre propio se distingue por sus tintes, su capa y su luz, no por una forma suya (en el héroe es igual). `giraCosa` está probada en el laboratorio y falta la ficha que la llame. Nadie lo vio en un iPhone de verdad ni con una tarjeta: los milisegundos
  son de la nube.

### Que pesen y que tengan años (segunda pasada, 1 ene 2027)
Al lado del dibujo de antes, la primera parecía de juguete: todo liso, colores de pote, la luz pareja y un halo de neón. El juego es gótico y cada cosa la usó alguien que se murió. Bandera `__cosasNuevas1` (se puede prender y apagar jugando: el taller se arma de nuevo y las fotos de una y otra no se mezclan).
- **De qué es cada pedazo** (`cosas3d_anos.ts`, dieciséis materias en `CLM`). En las armas lo dice la forja (`CLA`), en la ropa el grupo de la malla y el nombre del material (`clases` en `Vestido`, que arma `vestirHeroe`). Todo se calcula por punto en el espacio de la cosa, con ruido en volumen, así que al girarla no resbala.

| materia | lo que le hizo el tiempo |
|---|---|
| acero, hierro | pulido y opaco a manchas, golpes anchos que tuercen la luz, rayas con su labio, óxido en lo hondo. El hierro más negro y picado |
| oro, bronce | pardo en lo hondo, vivo en el filo. El ribete de oro va cincelado, de cerca |
| cardenillo | chorrea para abajo y se junta en lo hondo, y donde se roza asoma el bronce |
| escudo pintado | la pintura salta y aparece la tabla |
| cuero | manchado, arrugado donde se dobla (tobillo, codo, guante), pelado donde roza, con puntadas a la orilla |
| tela, terciopelo | pliegues que caen, trama de cerca, el ruedo con barro. El terciopelo se aclara al sesgo |
| malla, escama | aros y escamas de verdad en filas corridas (antes eran cuadros pintados) |
| hueso, madera, pieles, piedra, galón | rajas y mugre en los poros, veta a lo largo, mechones, picado, hilo trenzado |

- **Que se lea en 29 puntos**: `lam(metros, puntos)` da el tamaño de un detalle, pero nunca menos de esos puntos de la foto. Lo grueso se agranda hasta que se ve y lo fino entra con `cabe()` cuando hay lugar: en la ficha.
- **Lo que sobresale y lo hondo** lo sabe la luz, no la materia: mira las normales y la hondura de los ocho puntos de alrededor (`fil` y `hon` en `LUZ2`) y la tabla `DESGASTE` dice qué le pasa a cada materia. Un borde gastado mide dos milímetros y medio y nunca menos de un punto.
- **Los colores** (`envejece`, dentro de `colorDe` en `ropa3d.ts`): turquesa a cardenillo, amarillo a oro viejo, verde a bronce oxidado, rojo a sangre seca, blanco a hueso. Una sola cuenta para la foto y para lo que lleva puesto. **Cambia el tono y lo vivo, nunca la claridad**: los seis vestidos medidos en el Páramo de noche y
  en las Dunas subieron todos entre 0,4 y 6 %.
- **La luz**: la vela está a dos medidas y media de la cosa y se cae con la distancia (lo cercano recibe unas cinco veces lo lejano), el relleno de frente bajó a un tercio, y el metal refleja un cuarto casi negro con la mesa tibia debajo. Lo más hondo es humo, no negro.
- **La rareza sin halo**: afuera de la silueta la foto no tiene nada. La luz es una mancha ancha que sale de la misma foto en una rejilla de doce casillas por lado (`manchaDe`, en el procesador, menos de un milisegundo), corrida hacia el lado de la sombra y más floja en lo grande que en la casilla.
- **Lo legendario arde por dentro** (`uLeg`): vetas finas de brasa con lo quemado alrededor, el filo, las piedras con más luz, y la tela con el ruedo quemado y su raya de brasa.
- **Lo que cuesta**: menos que la primera (sin 40 preguntas por punto para el halo ni una matriz por punto para la hondura). Diez cosas, en la nube sin tarjeta, esperando a que termine cada una: en la casilla del PC de 28 a 24 ms por foto, y en la del iPhone de 107 a 83.
- **Trampas**: la materia de las armas se cambia por texto (`conAnos`), si alguien toca esos renglones de `armas3d_glsl.ts` o `materia.ts` sale un aviso. La pintura por punto del cuerpo está hecha para verse de lejos: en los metales se calma y en la malla no se usa. El ruido va torcido (`TU`): derecho se le veía la cuadrícula.
- **Laboratorio**: `tres` (el dibujo, la primera y esta, en la misma hoja), `cuesta`, `estrena`, `dice`. `revisa` sobre 621 cosas: ninguna vacía ni oscura, 24 llamas que rozan el canto.
- **Flojo**: nadie lo vio en un iPhone de verdad ni con una tarjeta. Las rayas y el óxido no están en el cuerpo del mundo ni en el muñeco, solo los colores. `roca_roja`, `marmol` y `cu_placa_demonio` no tienen color propio en la ropa (salen pardos, como antes).

## El inventario (1 de enero)
«El hueco»: en el altar partido de Santa Oria está cavado el cuerpo de quien lo abre. Él es la llave. Cada prenda va donde va en él, en el pecho arde la brasa y abajo están los cinco sellos, prendidos los de los actos que cerró. Es la
composición C de las tres láminas de la mesa (`/tmp/w/acto3d/mesa/`), puesta en el juego. `__inventarioViejo` vuelve al panel de hierro. La tienda y el baúl siguen siendo los de siempre, al lado.

| qué | dónde |
|---|---|
| qué hace cada clic, la mano, las cosas que viajan, los números, cuándo se arma | `mundo3d/inventario3d.ts` (`window.__inv3d`) |
| dónde va cada cosa en PC, teléfono y iPad, a cualquier tamaño | `inv_plano.ts` |
| la ficha (la lasca) | `inv_lasca.ts` |
| el hueco con la forma de cada héroe | `mesa_molde.ts` |
| la piedra, las cosas vivas, el héroe a la luz de los cirios | `mesa3d.ts` y `mesa_piedra.ts` |
| la lógica, la de siempre | `logicaInv`, al final de `ui/juego_ui.ts` |

- **El molde**: se para el cuerpo del mundo con los brazos abiertos y las manos vacías, se lo mira de frente una vez (176 × 208 puntos) y de ahí salen la distancia al borde y el bulto, que la piedra cava al revés. Los nichos salen de sus
  huesos. Un héroe nuevo no pide nada: su hueco sale solo.
- **Nada se vuelve a hornear al mover una cosa.** La piedra con su luz se pinta una vez, en los ratos libres (`alista`, cada 1,3 s mira si cambió la pantalla, el héroe o el acto). Las cosas son cuadros sueltos en la tarjeta (`Mesa.cosas`):
  cada cuadro la piedra mira hacia la llama a ver si algo la tapa, y por eso la sombra se separa sola cuando la cosa se alza y tiembla con la vela.
- **El héroe** ya no es un dibujo pegado: sus planos (`Retrato3D.planos`) se alumbran en el mismo pase de luz que la piedra, con las mismas llamas, la brasa, su sombra encima y en la pared. La llama que lo alumbra va 5 unidades
  adelante de la pared (`salen`): pegada a ella, su sombra tapaba la losa entera y no se leía.
- **Las letras** van en `Grabado`. Ids 1 a 9, palabras que se llenan. 10, rótulos. 60 a 75, incrustadas (números y dibujitos, con su color en `F_JUNTA`). Los números cuentan: `numeros()` vuelve a escribir solo su faja.
- **PC**: el panel usa el punto del mundo si con él entran entre 340 y 580 filas, y si no el entero más cercano. La cámara se corre para que el héroe quede en lo que se ve (`corre`) y el HUD se acomoda a la izquierda (`ancho`, en `hud_pintado.ts`).
- **Táctil**: tocar mira, arrastrar o sostener 0,34 s levanta. La cosa va arriba del dedo, menos cerca del borde de abajo (`alza`), o no se llegaba a las botas. En los nichos manda el medio de la cosa. Soltarla sobre él se la pone, y a sus pies va al
  piso. Mientras tapa la pantalla el mundo no se dibuja (`tapa`, en `escena.ts`).
- **Nada se pierde**: si no cabe vuelve sola y dice por qué. Cerrar, cambiar de tierra o guardar con algo en la mano la devuelve a la bolsa (antes, cambiar de tierra la borraba).
- **Trampas**: la pestaña de otra bolsa se abre si uno se queda 0,23 s con algo en la mano (al pasar de largo la cambiaba sin querer). Delante de un monumento la vista del mundo se abre y el punto cambia: el panel se queda como estaba. Las
  pruebas se corren en PC sin dibujar el mundo (`rapido`), si no cada gesto tarda segundos.

**Segunda parte: que viva (1 de enero)**

| qué | dónde | bandera |
|---|---|---|
| las tres páginas (la tuya, la de Thor, la del Ceniciento), cuándo se arma cada una, qué cambió de sitio (`sucesos`) | `inventario3d.ts` (`paginas`, `esboza`, `completa`, `pasa`) | `__inventarioViejo` |
| la losa a oscuras: lo que sale si se abre antes de que esté armada. Ya contesta todo | `inv_oscuro.ts` | |
| lo de Thor y lo del Ceniciento: sus casillas, qué les sirve, sus números, Thor vivo al lado de su hueco | `inv_amigos.ts` | |
| a qué suena cada cosa | `inv_suena.ts`, `hornear/sonido/inv3d.py` (escribe `acto1/sonido/inv.bin` e `inv_banco.json`) | `__invSonidoViejo` |
| lo que hace él cuando le pones algo, y la mirada que sigue lo que llevas | `inv_gestos.ts` | `__gestosInvViejos` |
| la línea de historia de lo que tiene nombre propio, una vez por héroe (`contado3d`, opcional en la partida) | `inv_cuento.ts` | |
| la tienda y el baúl de siempre a la izquierda de la bolsa nueva, en teléfono y iPad | `alLadoMovil` en `ui/juego_ui.ts`, `lado` y `frente` en `inventario3d.ts` | |

- **Nunca sale el panel de hierro.** `esboza` hace la página sin tarjeta (plano, palabras, números y losa a oscuras) en el mismo cuadro, y `completa` pone lo demás de a pedazos. Al estar, los cirios se prenden de a uno (`Mesa.prende`). La mesa se arma con la pantalla de
  carga puesta (`adelanta`, desde `alista3d`), a la vez que los programas del mundo. Si la tarjeta falla tres veces se queda a oscuras, pero se usa.
- **Las palabras**: el trazo es una cara encendida (abajo y a la derecha) y otra hundida, con sangre quieta en el fondo. La faja de atrás es piedra oscura y pulida. Una letra de un punto de ancho es toda cara, si no se lee doble. `lab.contraste()` lo mide contra su fondo.
- **El hueco de cualquiera**: `hazMolde` con `thor` lo mira de perfil y con `merc_*` de frente. La caja y el alcance van en el molde. Para otro acompañante: su plano en `para` y `deThor`, sus casillas en `inv_amigos.ts` y su marca de hueso en `graba`.
- **Un cambio, un solo sitio donde se entera todo**: `sucesos` compara dónde está cada cosa con el cuadro anterior. De ahí salen el sonido, el gesto y la historia, lo haga el dedo, un botón o un doble clic. La lógica de siempre corre con sus sonidos callados (`callado`, `__invCalla`).
- **La rareza es luz sobre el cuero** (`luz` de `fotoCosa`): se suma en una lámina a la mitad (`Mesa.derrama`) y el cuero la recibe con su grano. El azul necesita que el marrón se apague debajo, o se ve violeta. `lab.rarezas()` mide cuánto se aparta cada una del cuero (ΔE).
- **La vela de la bolsa va a la izquierda**, como la de las fotos. Lo que llega de la derecha solo aclara.
- **Trampas**: lo que se cava con borde mordido (`lasca`) mide el mordisco en unidades de la piedra: en una pieza chica hay que bajar `A` o se come las letras. `viva()` es la que se entera de que se cerró: la pregunta el juego en cada cuadro. Thor se maneja por `clip3`, igual que en
  el mundo: si se le cambia el clip por otro lado, `thor_vivo.ts` cree que sigue dormido.

**Cómo se hace otro panel con las mismas piezas**
1. Un plano: copia `pc()` o `ipad()` de `inv_plano.ts`. `base(2, w, h, A)` da la piedra; pon nichos con `pon`, cirios con `cirio`, su cera con `chorrea`, y las fajas pulidas de las palabras en `bandas`.
2. Las fuerzas: una sola cosa manda. `luces` dice qué cirios alumbran (hasta cuatro), `fuerza` cuánto y `brasas` lo que arde sin llama.
3. `const M = new Mesa(r, plano, molde | null); await M.calienta(); M.pone([]);` en un rato libre. En PC, `await M.recorta()` para el borde mordido.
4. Las palabras con `M.gra`: `empieza`, `palabra`, `corrido`, `termina(0, 0)`, una `Vena` por palabra, y `M.zonas` con dónde hay letras.
5. Los objetos: `M.cosas([{ c: fotoCosa(o, w, h), x, y, alza, ... }])`. Solo se repinta si algo cambió.
6. Lo que contesta: `M.contesta(cuadros, celdas, nichos, polvo)` y `M.luces(...)`.
7. Cada cuadro: `M.paso(dt); M.cuadro(dt, false); M.copia(ctx, X, Y, e)`. Con un héroe, `M.ponHeroe(retrato)`.
8. El dedo: `M.punto` lleva de la losa a la pantalla y `M.losa` al revés. La lógica, la del panel viejo por `logicaInv.conOrigen`, con el dibujo apagado (un recorte vacío).
9. La ficha: `Lascas` (`hace` una vez por tamaño, `pinta` y `botones` en cada cuadro).
10. Un gancho de una línea en `ui/juego_ui.ts` que pregunta por `window.__algo3d` y, si no está listo, deja el de siempre.

**Medido** (1 de enero, en la máquina sin tarjeta: las milésimas de dibujo son de un procesador haciendo de tarjeta). De la tecla al primer cuadro pasan dos cuadros del juego, y lo que pone el panel son 50 a 65 ms con la máquina libre. El código
cuesta 0,2 a 0,7 ms por cuadro. En el teléfono, abierto cuesta el 40 % de un cuadro jugando (133 contra 332 ms) porque el mundo no se dibuja, y en el iPad el 42 %. En PC, con el mundo al lado, un 22 % más. Ocupa 12 MB en PC y unos 30 en el teléfono y el
iPad. Falta verlo en un aparato de verdad.

**Pruebas**: `inventario.cjs pc|movil|chico|ipad|grande [basico,usar,oscuro,thor,merc,siente,lado,azar,costo,feo]` sobre la página armada, con clics y toques de verdad, mirando la partida. `inv_lab.cjs` y `inv_lab.html` son el laboratorio (el panel de verdad sin el mundo detrás).

## Las habilidades (1 de enero)
«El otro lado de la losa»: en el mismo altar está tallado lo que cada uno puede llegar a ser. De la Marca sale un hilo de sangre que llena lo que ya sabes y se queda temblando en la puerta de lo que sigue. Al aprender, entra, el sello se
enciende desde adentro, suelta chispas y los cirios se avivan. `__habilidadesViejas` vuelve al tablero de hierro (y al panel de elegir de antes).

| qué | dónde |
|---|---|
| qué hace cada clic y cada toque, cómo está cada sello y cada canal, el sello en la mano, cuándo se arma | `mundo3d/habilidades3d.ts` (`window.__hab3d`) |
| el dibujo de cada clase: dónde va cada poder, por dónde pasa cada canal y qué se talla | `hab_dibujos.ts` (`DIBUJOS`) |
| el cincel: bultos, miembros, cordones, rayas, canales, tubos y sellos, sin tarjeta | `hab_talla.ts` |
| el sello: el ícono del poder vuelto relieve, sus cuatro formas, y su foto suelta | `hab_sello.ts` |
| dónde va cada cosa en PC, teléfono y iPad | `hab_plano.ts` |
| la sangre que corre, el líquido de los tubos, los sellos que arden y su luz en la piedra | `hab_glsl.ts`, sumado a `F_JUNTA` de `mesa_piedra.ts` |
| qué dice la ficha (sale en las lascas del inventario, con la foto del sello) | `hab_dice.ts` |
| elegir qué va en un botón: una esquirla chica al lado del botón del HUD | `hab_elige.ts` |
| la lógica, la de siempre | `logicaHab`, al final de `ui/juego_ui.ts` |

- **Los dibujos**: la arcanista, un rayo que partió la losa en tres (entre las dos grietas de cada lado la piedra se cayó). Rick, un hombre sentado con un puño cerrado, la palma abierta y la corona. Lavit, un alambique de vidrio y cobre, y por sus
  tubos corre licor de color en vez de sangre. La cazadora, un ciervo que tiene la Marca en la frente y una lanza entre las astas. Los otros cuatro, la tracería de tres ventanas del retablo. Cada uno está en dos tamaños: el alto (PC y iPad, sobre
  306 × 368) y el bajo (teléfono, sobre 390 × 365, con sellos de 44).
- **Un dibujo nuevo** es una función que devuelve `marca` (de dónde sale todo), `pos(rama, fila, carril)`, `via(de, a)` (los puntos del canal) y `talla(G)`, y su renglón en `DIBUJOS`. Con `G` se talla en las medidas del dibujo y con el cero al medio.
  Entre dos sellos hacen falta 30 puntos en el alto y 46 en el bajo, y el canal que pasa entre dos pide 7. Lo demás (canales, sellos, luz, ficha, dedo) sale solo.
- **La piedra** es la de la mesa con `que` 4: `Mesa.talla(tal, tid)` recibe lo tallado (cuánto sube, de qué es, cuánta piedra áspera le queda, por dónde late la brasa) y por dónde corre (de quién es cada punto, cuándo le llega, qué tan al medio está,
  qué es). `Mesa.est4` tiene dos filas de estados por dueño y `sube4` las manda, con la lámina de luz de los sellos (una cuarta parte del tamaño, hecha en código). Nada se vuelve a hornear: aprender solo cambia esos números.
- **Las formas**: activa redonda, pasiva en rombo, aura con el canto en ondas, definitiva con ocho lóbulos. Apagado es piedra gastada, aprendible respira y tiene sangre en el foso, aprendido arde con el color de su elemento y más con cada nivel.
- **Apretar hunde y soltar gasta**: si se corre el dedo antes de soltar, no se gastó nada. Un sello aprendido que se corre se levanta, y se suelta en un botón del HUD (PC) o en los cinco de la losa (táctil, que suben solos). En el táctil el
  primer toque mira y el segundo actúa, como antes, y la ficha tiene además «Aprender» o «Subir» y «Ponerlo».
- **El HUD**: `boca` (un gancho de una línea en `casillaPoder` y `casillaAtajo`) le dice al panel dónde está cada botón. El que recibe un poder brilla, suelta chispas y suena a hierro.
- **Él** hace el gesto del poder que se mira (`poderes` de su ficha). Las pasivas, que no tienen clip, se las lleva al pecho.
- **Trampas**: en `G.cada` la x va con el cero al medio, y los puntos de `pos` y `via` no. La foto del sello cuesta la primera vez (el ícono se pinta tres veces más grande): `alista` las deja hechas. Dos paneles con la cámara corrida se suman, cada uno con su
  resorte (`escena.ts`), así pasar del inventario a las habilidades no pega un salto.

**Pruebas**: `habilidades.cjs pc|movil|ipad [basico,pone,elige,igual,lee,costo]` sobre la página armada, con clics y toques de verdad. `igual` repite cien acciones al azar en el panel de antes y en el nuevo y compara la partida en cada paso. El laboratorio es
`hab_lab.html` con `PAG=hab_lab inv_lab.cjs` (`lab.reloj()` para el tiempo de mentira).

## El personaje (1 de enero)
«El santo que no es»: él, de pie en la hornacina del altar, y delante sus cuatro cirios, fuerza, destreza, vitalidad y energía. **Su altura es tu número** y son la única luz del cuarto, así que uno de mucha fuerza está alumbrado distinto que uno de
mucha energía. Con puntos por gastar, la sangre baja de la Marca (arde en la clave del arco) hasta el pie de cada cirio y las llamas se inclinan hacia ti. Al sumar late ese lado, el cirio crece ese tanto, la cera chorrea y prende más.
`__personajeViejo` vuelve a los paneles de hierro (y a la subida de nivel y la caída de antes), `__nivel3dViejo` solo al cartel de nivel y `__velaCaidaVieja` a las palabras sin vela.

| qué | dónde |
|---|---|
| qué hace cada clic y cada toque, las llamas, la sangre, dar vuelta la losa, cuándo se arma | `mundo3d/personaje3d.ts` (`window.__per3d`) |
| la cera de los cirios, cuánto alto le toca a cada número, cuánto alumbra y de qué color | `per_cirios.ts` (`alto01`, `fuerzas`, `TINTE`) |
| dónde va cada cosa en PC, teléfono y iPad, y el revés | `per_plano.ts` |
| los dieciséis renglones, y qué te da un punto más | `per_dice.ts` (`FILAS`, `cambios`) |
| la hoja de vida, con la línea del cantero | `per_hoja.ts` |
| subir de nivel, la vela de la caída y la que vuelve a prender | `momentos3d.ts` (`window.__momentos3d`) |
| la llama y el humo en dos dimensiones | `llama2d.ts` |
| los ocho sonidos | `per_suena.ts`, `hornear/sonido/per3d.py` (escribe `acto1/sonido/per.bin` y `per_banco.json`), `__perSonidoViejo` |

- **El alto** va derecho al principio y cada vez más apretado (`1,25 n / (n + 140)`): 20 puntos son un sexto, 100 la mitad, 300 cuatro quintos. Lo del equipo es cera azul encima de la tuya, y sus cifras van del mismo azul.
- **Los cirios crecen sin volver a hornear la losa**: `Mesa.crece(caja)` hace de nuevo la cera y rehace lo quieto solo en ese recorte mientras se mueve (un 5 % del panel), y entero una vez al asentarse. El color de cada llama es `Mesa.tin`, lo que arde
  `cada`, lo que la empuja `sopla`, lo que mide `mide` y cuánto se inclina hacia el que mira `hacia`. Las dos primeras de `luces` son las que tiran la sombra de él: van las dos más fuertes.
- **Qué te da un punto más** se calcula con `calcular` y un punto más, y se compara: nunca miente. Si con uno no cambia nada, dice con cuántos. Los renglones que se mueven van en verde en la losa misma, con cómo quedarían.
- **Tocar**: en PC el clic suma al soltar, sostenerlo sigue sumando y correrse antes de soltar no gasta. En el táctil el primer toque mira y el segundo suma, y el signo de más suma al primero.
- **A la izquierda**: un panel de ese lado necesita el borde mordido por la derecha (`borde` con la cifra al revés), la cámara corrida para el otro lado (`corre` negativo) y el HUD corrido (`corrido` en `hud_pintado.ts`, `izq()` dice cuántos puntos). Con el
  inventario abierto al otro lado las dos cosas se compensan, y si no queda ancho el HUD no se dibuja.
- **El revés** es otra `Mesa` con la misma piedra sin hornacina. Se arma después de la cara (en el teléfono, solo con el panel abierto, y se suelta al cerrar). Gira por su eje acostado, así el borde mordido queda del mismo lado.
- **Las letras que se leen** son las incrustadas (`id` 60 a 95). El 94 es el hueso apagado de los rótulos y 84 a 87 el azul prestado. Los canales de la sangre son los 20 a 25 (oscuros, y no pasan por encima de la cera).
- **Las texturas**: un iPhone da 16 por programa. La losa con cosas apoyadas (el inventario) pide 16 justas; donde no se apoya nada va `SOLA` y pide 12 (15 en las habilidades, que pedían 19 y en el teléfono habrían salido negras). `limites.cjs movil menus`
  abre todos los menús y lo revisa: un menú nuevo es un renglón en `MENUS`.
- **Subir de nivel**: 1,5 s, abajo, encima del HUD. `aviva` multiplica las luces tibias y las llamas que estén a menos de 17 celdas, `avivado` la vela del HUD, y la placa del personaje lleva una llamita mientras queden puntos.
- **La caída**: la I de «CAÍDO» (la L de «FALLEN») es una vela y su tilde la llama. Se apaga a los 3 s con su humo. Al levantarse, del fuego de la Marca en el HUD (`__marcaHud`) sube una brasa que la prende otra vez. Cuenta los cuadros que se ven y no el
  reloj, porque cambiar de tierra traba uno largo y no se veía nada.

**Pruebas**: `personaje.cjs pc|movil|ipad [basico,hoja,igual,nivel,muerte,costo]` sobre la página armada. `igual` repite cien puntos al azar en el panel de antes y en el nuevo y compara la partida entera. Las tiras (`lamina`, `crece`, `sube`, `cae`) salen de
`personaje_laminas.cjs`, con un reloj de mentira. El laboratorio es `per_lab.html` con `PAG=per_lab inv_lab.cjs`.

## Hablar, viajar y las misiones (1 de enero)
**La charla.** Con quien hablas está delante, del pecho para arriba y vivo, detrás de un pedazo del altar. Entre los dos hay una vela y es lo que lo alumbra. Lo que dice se cava en la piedra a su ritmo (sale al rojo y se enfría) y un toque lo apura. Tus
respuestas son tiras de pergamino: la de un encargo lleva el lacre de Odrán, la del oficio su dibujo a tinta y la de irse está quemada. El mundo sigue detrás, desenfocado menos alrededor de ustedes dos, y el HUD se va. **El viaje** es un candelabro de
hierro de siete brazos: se toca la vela de un acto, abajo quedan sus sitios en placas de bronce, y al tocar uno la llama se va por el brazo y prende ahí. **Los encargos** son pergaminos clavados en una tabla: el que sigues tiene el clavo al rojo, el cumplido
el lacre partido, y los de los otros actos asoman por detrás. `__charlaVieja`, `__viajeViejo` y `__misionesViejas` vuelven a los paneles de hierro.

| qué | dónde |
|---|---|
| la charla: qué hace cada toque, lo que se cava, las tiras, lo que se firma y se cumple, el mundo desenfocado | `mundo3d/charla3d.ts` (`window.__charla3d`) |
| la cara viva: ojos, párpados, quijada, cejas y comisuras encima de su clip | `charla_rostro.ts` (`Rostro`) |
| cómo habla cada uno, qué le cuesta y qué siente con lo que dice | `charla_gente.ts` (`PERSONA`, `siente`) |
| dónde va cada cosa en PC, teléfono y iPad, y el pedazo de altar | `charla_plano.ts` |
| el pergamino: color, bulto, tinta, lacre entero y partido, clavo, rollo y tu firma | `pergamino.ts` (`Hoja`) |
| el candelabro, la llama que corre, los sitios | `viaje3d.ts` (`window.__viaje3d`) |
| el grabado de cada sitio | `viaje_placas.ts` (`GRABADO`) |
| los encargos clavados | `misiones3d.ts` (`window.__misiones3d`) |
| lo común de una losa a la izquierda (armar, abrir, la X, pintar) y la puerta por la que el HUD y la cámara se enteran | `losa_lado.ts`, `panel_izq.ts` |
| lo que da un encargo, en palabras | `premio3d.ts` |
| los diez sonidos | `charla_suena.ts`, `hornear/sonido/charla3d.py` (escribe `acto1/sonido/cha.bin` y `cha_banco.json`), `__charlaSonidoViejo` |
| la lógica, la de siempre | `logicaCharla`, al final de `ui/juego_ui.ts` |

- **Las respuestas son las de siempre**: `respuestas` corre `opcionesDialogo` con una lista en vez de botones y dice de qué es cada una (encargo, oficio, volver, irse). Una opción nueva en el panel viejo sale sola en el nuevo.
- **La gente del Refugio tiene la cara de la de Sahrim** (`al2_cara.py`): párpados y quijada que se mueven, ojos redondos y un nivel de cerca. `cara_vida.py` les puso el parpadeo y la boca a todos sus clips, así que también se ve en el mundo. Son unos 110 KB más por
  cuerpo. Quien se esculpa con `A2.cara` sale en la charla sin tocar nada.
- **La cara no pide nada a la tarjeta.** El busto no muestra los pies, y sus huesos se prestan para los ojos, las cejas y las comisuras (`PRESTA`): se cambian los pesos de esos puntos una vez, al traerlo, y cada cuadro solo se escriben diez matrices. Los ojos van primero y
  quedan clavados en lo que miran aunque el clip mueva la cabeza; la cabeza los sigue más despacio y nunca del todo; un cambio grande de mirada trae un parpadeo; y los párpados bajan con los ojos.
- **Qué siente** sale de lo que dice, frase por frase (`siente`): lo que duele le baja la vista y le alza las cejas por dentro, lo que se calla le hace mirar la vela (y la llama se achica), lo que arde le junta las cejas. Lo escrito entre comillas se habla y lo de afuera no mueve
  la boca. Tomás no habla: lo dice con las manos.
- **Dos pasadas para ver el mundo por detrás**: el lienzo de la tarjeta no tiene transparencia. La primera dice cuánto mundo queda (y le pone la sombra de la losa) y se pega multiplicando; la segunda se suma. Sin leer nada de vuelta.
- **Lo que cuesta en el teléfono**: mientras hablan, el mundo se dibuja un cuadro sí y uno no (`aLaMitad`, `__charlaEntera` lo deja entero), y con eso paga la cara. Las losas del viaje y de los encargos no se arman hasta abrirlas y se sueltan a los 25 s de cerradas
  (unos 27 MB cada una), y la de la charla solo está donde hay con quién hablar.
- **Las palabras de a una**: `sube` manda a la tarjeta solo la faja que cambió, no la lámina entera.
- **Abrir sin que se note.** Medir un renglón cavándolo (`mideLetra`) en cada tamaño que se prueba se llevaba medio segundo la primera vez que hablaba cada uno: `anchoT` y `espacio` suman las letras y no cavan nada (al punto: la diferencia es de uno, a lo
  sumo). Las tiras y los encargos se pintan de a uno por cuadro, cuando les toca entrar. Aquel a quien vas (o el que tienes más cerca) ya está del otro lado de la vela antes de hablarle (`acerca`), con un cuadro de ensayo, y las losas ensayan con un papelito encima
  (`mota`): así la tarjeta termina sus programas con la pantalla de carga puesta y no al abrir. El de antes se suelta recién después de dibujar al nuevo (`idos`): si los programas se quedan un momento sin dueño, se arman otra vez.
- **Lo que pasa antes de abrir**: `hablarCon` acepta y entrega antes de que el panel exista, así que la charla guarda cada cuarto de segundo una foto de las misiones y compara. De ahí salen la firma, el lacre que se parte y lo que te dieron.
- **Seguir un encargo** escribe `sigue` en la partida (campo opcional). Lo lee `misionSeguida` y es lo que muestra el HUD. Al cumplirlo vuelve solo a la principal del acto.
- **Un sitio nuevo** es un renglón en `GRABADO` (unos trazos en un cuadro de 48 x 34). Sin renglón sale con el de su acto.
- **Trampas**: la postura en que escuchan no es la de reposo (Ysolde está sentada): el encuadre se mide en la postura. Lo que se apoya donde no hay piedra no se dibuja: las tiras van siempre sobre la losa.

**Pruebas**: `charla.cjs pc|movil|ipad [gente,mision,viaje,sigue,igual,lee,costo]` sobre la página armada, con clics y toques de verdad. `costo` abre tres veces cada uno, con la tarjeta quieta, y escribe todas. `lamina` saca la foto con el mundo detrás (`QUE=charla|viaje|misiones QUIEN=odran ZONA=a2_oasis`). El laboratorio es `charla_lab.html` con
`PAG=charla_lab inv_lab.cjs` (`?que=viaje`, `lab.habla('odran')`, `lab.reloj()`).

## La tienda y el baúl (1 de enero)
«El trato»: la tienda es el paño del que vende, y él está del otro lado, vivo, a la luz de una vela entre los dos. Cada uno extiende el suyo: Brannoc, un cuero de fragua con quemaduras y su marca a fuego (detrás, la boca de su fragua, que arde azul
porque arde fría). Lys, una sábana limpia doblada mil veces, con romero y una mancha que no salió. Ysolde, terciopelo negro con un ojo bordado, y lo que apuesta son cartas dibujadas a tinta. Barzin y Nahla, lana de Sahrim, cada uno con su telar.
El baúl es el cofre de hierro por dentro: la tapa se levanta hacia ti, y del otro lado estás tú, asomado, con la luz de adentro en la cara. En su faja de hierro están rayados los nombres de todos tus héroes, porque es uno solo para todos los que
llevan la Marca. `__tiendaVieja` vuelve a la tienda y al baúl de antes.

| qué | dónde |
|---|---|
| qué hace cada clic y cada toque, comprar, vender, reparar, apostar, guardar, cuándo se arma | `mundo3d/trato3d.ts` (`window.__trato3d`) |
| dónde va cada cosa en PC, teléfono y iPad | `trato_plano.ts` |
| los paños, lo que hay detrás de cada uno, y el cofre por dentro | `trato_panos.ts` (`PANOS`, `BAUL`) |
| cómo se pinta un paño: una lámina en el procesador con cuánto sube, de qué es y de qué color | `trato_lamina.ts`, y su materia en `trato_glsl.ts` (`que` 5 de `mesa_piedra.ts`) |
| los que venden: qué luz trae su lugar, lo que dicen, y cómo regatean con la cara | `trato_gente.ts` (`MERCADERES`, `Tendero`) |
| cómo se acomoda lo que traen, las tablillas del precio, las cartas | `trato_bienes.ts` |
| las monedas que caen y la tapa del cofre | `trato_monedas.ts` (`Mesa.encima`) |
| la lógica y los precios, los de siempre | `logicaInv` en `ui/juego_ui.ts` (ahora también `comprar`, `venderMano`, `costoReparar` y `repararTodo`) |

- **Comprar es a propósito**: el primer clic abre la ficha al lado, y el segundo encima (o el botón) compra. También arrastrando la cosa hasta la bolsa: cae en la casilla donde se suelta. El clic derecho compra y vende de una, como siempre. En el táctil,
  tocar abre la ficha con «Comprar», y arrastrar se lo lleva. Lo legendario, lo único y lo de conjunto piden un segundo toque para venderse (`frena`), se vendan como se vendan.
- **El baúl**: clic derecho, arrastrar, el botón de la ficha o un golpe corto del dedo para el otro lado (`antes`). Las reglas son las de la misma rejilla de siempre (`rejillaObjetos`), sin dibujarla.
- **Él**: sigue con los ojos lo que miras, escucha cuando le ofreces algo, levanta una ceja si es caro (más de la mitad de tu oro), niega si es basura o no te alcanza, se inclina cuando es bueno y asiente cuando compras. La ceja son los puntos de su cara que
  están en esa franja (`cejas`, en metros): suben con ella, sin tocar el cuerpo del mundo. No tiene voz grabada: lo que dice se lee al pie de él.
- **Otro mercader** (los del acto 3): su renglón en `MERCADERES` (cuánto mide hasta la coronilla, su luz, sus seis líneas), su paño en `PANOS` (una lista de pedazos: la pared, la mesa, la tela, el mostrador) y nada más. Mientras no lo tenga sale con su cuerpo y una lona remendada.
- **El paño del teléfono es más alto que la pantalla**: la losa se pinta entera una vez (`extra`) y se saca de a franjas (`Mesa.franja`), así el dibujo del paño se corre junto con las cosas. En la losa las cosas van donde están. Lo que se corre es la ventana.
- **Las monedas y la tapa** van en `Mesa.encima`, con las mismas luces que la piedra, después del cuerpo y antes de las llamas. No tocan las 16 texturas de la losa. El programa de la losa es el del inventario, y pide las mismas 16 justas.
- **Nada usa el azar del juego** (`azar` en `trato_lamina.ts`): con la misma semilla, el panel de antes y este dejan la misma partida.
- **Trampas**: el cuerpo entero del que vende está ahí aunque se le vea medio, y su sombra caía sobre el paño: `uZs` la corta en el mostrador. El frente del cofre tiene que quedar delante de él (`heroeH`). Lo que va en la mano desde el paño no es `ui.mano` (la bolsa se lo quedaría
  gratis): es `of`, y recién se vuelve tuyo en `comprar`.
- **En el teléfono la pared de atrás va en penumbra** (`Lamina.penumbra`, con cuánto en `PENUMBRA` de `trato3d.ts`): la vela queda pegada a la pared y la cabeza de Brannoc se perdía contra ella (la pared a 85 de claridad contra 110 de su cara, y en PC a 40).
- **Medido** (en la nube, sin tarjeta): abrir la tienda, de 49 a 102 ms en PC, 135 en el teléfono a 3x y 182 en el iPad. El baúl, de 88 a 125 ms (la primera vez de la sesión, 375). El código de un cuadro, 0,73 ms. La losa pesa 11,7 MB a 720, 20 a 1080, 21 en
  el teléfono y 20 en el iPad, y se suelta a los 20 s de irse. Los programas piden 16 texturas como mucho.
- **Pruebas**: `trato.cjs pc|movil|ipad [compra,costo,vende,repara,apuesta,baul,golpe,feo|azar|lamina]` contra la página armada (`URL`), con ratón o dedo de verdad: comprar, vender, lo legendario que pide dos toques, reparar, apostar, guardar y sacar, el golpe corto, el
  baúl y la bolsa llenos, sin oro y el paño vacío. `azar` hace los mismos gestos al azar en el panel de antes y en este (`AZAR=200 SEM=7`) y compara el oro, la bolsa, el baúl, el paño y el cinturón después de cada uno (con las semillas 7 y 21, iguales los 200). `lamina` con `QUIEN=brannoc|lys|ysolde|barzin|nahla|baul`.
  El laboratorio es `trato_lab.html` (`PAG=trato_lab inv_lab.cjs`, con `lab.gestos` y `lab.tira` para las monedas y la tapa cuadro a cuadro). `limites.cjs movil menus` cuenta las texturas de la tienda y del baúl. `inventario.cjs` corre con `__tiendaVieja`, porque prueba los de antes.
- **Flojo**: nadie lo vio en un iPhone ni en un PC con tarjeta. Los que venden no tienen voz grabada. Las fotos de lo que traen entran en el primer segundo, la primera vez que se ven. En el teléfono el baúl se abre pero no hay lugar para tu cara. La ceja se mueve unos dos
  puntos: se nota más el cabeceo. Las líneas de los cinco, en español y en inglés, esperan que Rick las lea.

## El Libro y el relicario (1 de enero)
**El Libro de Odrán** es un libro de verdad sobre la losa, abierto al medio en PC y iPad y de a una página en el teléfono, con una vela que se gasta mientras lees. Las hojas son de pergamino: se dan vuelta con el dedo, se doblan, pesan, dejan pasar la luz con lo escrito del otro
lado, le hacen sombra a la de abajo, y se puede volver a mitad de camino. Lo nuevo lo escribe la pluma delante de ti, negro y mojado, y se seca. Lo que no sabes es un pedazo arrancado con lo que se calcó de lo que decía. Cada hilo tiene su cinta abajo, y el Códice las suyas en el
canto. **El Códice** es el final de ese mismo libro: el bicho está parado en la hoja, dibujado a pluma, y respira; al tocarlo toma color y gira con el dedo. **El relicario** es la cajita de plata, abierta y vista desde arriba: en la tapa bruñida se ve lo que va a salir antes de
gastar, y lo de adentro se funde a la vista. `__libroViejo` y `__relicarioViejo` vuelven a los de antes.

| qué | dónde |
|---|---|
| el libro: qué hace cada toque, abrir y cerrar, las hojas pintadas, la búsqueda, lo que se escribe solo | `mundo3d/libro3d.ts` (`window.__libro3d`) |
| la hoja en el aire: la física (dos cantos de 16 tramos que no se estiran, peso, aire, el dedo) | `libro_pliego.ts` |
| el libro en la tarjeta: tapas, cantos, páginas, hojas, cintas y pluma, la sombra mirada desde la llama | `libro_tomo.ts` (`Mesa.encima`) |
| qué va en cada hoja y la tinta que la pinta | `libro_hoja.ts` |
| cintas, pluma, guarda y tapa | `libro_cosas.ts` |
| dónde va cada cosa en PC, teléfono y iPad | `libro_plano.ts` |
| el Códice: qué se sabe de cada bicho, cosa y tierra, y el mapa a pluma | `libro_codice.ts`, con `lib_tierras.json` |
| el bicho en tinta que toma color, la cosa que gira | `libro_lamina.ts` |
| el relicario: qué va a salir, meter, sacar, fundir | `relicario3d.ts` (`window.__rel3d`), su caja y el metal en `relicario_plano.ts` |
| los sonidos (broche, lomo, hoja, roce, caída, taco, cinta, pluma; tapa de plata, metal, lo que sale) | `libro_suena.ts`, `hornear/sonido/libro3d.py` (escribe `acto1/sonido/lib.bin` y `lib_banco.json`), `__libroSonidoViejo` |

- **Los textos y la cuenta son los de siempre** (`juego/libro.ts`, `mundo/libro_hilos.ts`, `libro_cierres.ts`, `juego/objetos_d2.ts`): acá solo cambia cómo se ven. Una pieza, un hilo o una receta nueva sale sola.
- **La letra cae justa en sus puntos**: el ojo ve el plano de la hoja quieta uno a uno, así que una página quieta lee su tinta punto por punto (`texelFetch`) y una en el aire la estira. Lo que ya no está en ese plano (la tapa, lo alzado) tiene su perspectiva, con el ojo debajo del
  libro (`ojo` en `GeoTomo`), y por eso la hoja se abre hacia arriba al pasar.
- **La hoja**: el dedo agarra el tramo que tocó y los demás lo siguen. Sola, una mano que no se ve la lleva hasta pasar lo más alto y la suelta. Siempre en pasitos de 1/240, así a 20 o a 120 cuadros cae lo mismo (0,74 s). Puede haber siete en el aire (cuatro en el teléfono). Si hay
  una yendo para un lado y pides el otro, vuelve esa. Saltar a un hilo son hasta seis hojas seguidas (`tanda`).
- **Cada hoja son dos láminas**: la tinta (con cuánto tapa) y su bulto, que además dice qué brilla (170 oro, 255 mojado o cera). Con eso el filete de oro y el sello de lacre agarran la vela. El pergamino lo hace la tarjeta, distinto en cada hoja.
- **La llama que manda se alza para leer** (`uEl`): a su altura de verdad, la sombra de una hoja tapaba la página entera y no se veía su borde.
- **El Códice nuevo se anota en `codice3d`** (campo opcional): los bichos que tuviste cerca y cuántos cayeron (`juego/hoja.ts` avisa), y las cosas con nombre propio que pasaron por tus manos (sesenta a lo sumo). Una partida de antes
  arranca con los bichos de las tierras que ya pisó. El mapa a pluma solo muestra lo que anduviste (sale de `mapas`, que la partida ya guardaba). Al dibujar una tierra nueva se vuelve a correr `tierras_codice.mjs`.
- **Un bicho nuevo no pide nada**: su lámina sale de su cuerpo (`Retrato3D`), en el nivel de jugar. La tinta sale de su hondura y de hacia dónde mira cada punto.
- **Qué va a salir** (`previo`) mira las mismas reglas que `transmutar` sin tirar un dado: de lo que es al azar dice entre qué, de lo forjado dice entre cuánto y cuánto, y de lo que falta dice qué falta. Una receta nueva pide su renglón ahí (si no, no se anuncia, pero se funde igual).
- **Trampas**: la bandera `__relicarioViejo` ya existía y quitaba el relicario del juego. En la página en 3D ahora solo cambia el panel. `azar.ts` se queda con el `Math.random` del arranque: cambiarlo después no sirve. La cinta pasa por debajo de la hoja, y en la costura la hoja
  está más honda: ninguna cinta cuelga de ahí.
- **Medido** (en la nube, sin tarjeta): acomodar lo escrito al abrir, 10 ms, y dos cuadros del juego hasta verlo (150 a 260 ms en el laboratorio, sin el mundo). La física de una hoja, 0,08 ms por cuadro, y su malla 0,18. Pesa 29 MB en PC y 18 a 22 en el teléfono, donde no se
  arma hasta abrirlo y se suelta a los 25 s. Los programas piden siete texturas como mucho, y `limites.cjs movil menus` dice que todo cabe.
- **Pruebas**: `libro.cjs pc|movil|ipad [hilos,hojas,dedo,busca,codice,funde,costo | lamina]` sobre la página armada (`URL`), con ratón, teclas y dedo de verdad: cada cinta y cada renglón del índice, las setenta hojas de ida y de vuelta, llevar una a la mitad y devolverla, buscar,
  girar un bicho, y las doce recetas contra las reglas con la misma semilla. La partida queda igual salvo `libro` y `codice3d`. La página armada pide `/prueba` y `/assets` del juego de pixel: hay que servirla con ellos al lado. El laboratorio es `libro_lab.html` (`PAG=libro_lab
  inv_lab.cjs`, con `lab.dedo`, `lab.tira` y `lab.relicario`).
- **Flojo**: nadie lo vio en un iPhone ni en un PC con tarjeta, y nadie oyó los sonidos. Las cosas con nombre giran con su foto, no en tinta. Los lugares son un mapa, no un relieve que gire. Los renglones nuevos del Códice y del relicario, en español y en inglés, esperan que
  Rick los lea.

## La paridad, lo del motor (2 de enero)

Lo que vieron los ojos de afuera y se arregla una vez para todas las tierras (la lista entera, en `paridad_ojos.md`). Todo vale para los actos 1, 2 y 3 salvo que se diga.

| qué | dónde | para volver |
|---|---|---|
| Bajo tierra, donde había nada negra hay roca con sus vetas, y se ve apenas. En lo abierto el borde cae al valle con niebla | `luz.ts` (`Ambiente.macizo`, `barranco`), `temas3d.ts` | `__nadaNegra` |
| Los enemigos llevan un filo frío y suave que los despega del piso, y el contorno de los cuerpos es la mitad de duro | `luz.ts` (`canto`, `uBorde`) | `__sinCanto`, `__bordeDuro` |
| La luz del héroe le da un tercio menos al sitio y lo mismo a él: mandan las velas y los faroles | `escena3d.ts` (la luz `id: 1`), `luz.ts` (`Luz.mia`) | `__miLuzManda` |
| Los rayos de luna van en hebras con polvo y dejan su mancha, y el vitral se pinta en el piso | `luz.ts` (`hazLuna`) | `__hacesTubo` |
| Un fuego ya no quema lo que tiene al lado: la cera, el mantel y las losas conservan su dibujo | `luz.ts` (`topeFuego`) | `__velasQuemadas` |
| Las velas: la llama es una gota y la cera se enciende por dentro arriba y se apaga en ámbar | `velas3d.ts`, `fuego.ts` (clase 3) | `__velaPlana` |
| Las charcas de cueva tienen orilla, hondo y el techo reflejado. Las grietas de lava, el borde quemado y siguen de largo | `suelo.ts`, `guion_mina.ts` | `__vetaPartida` |
| El vapor son hilachas y el humo de las chimeneas es humo | `volumen.ts` (clase 6), `guion_mina.ts`, `guion_bosque.ts` | `__vaporBola` |
| Ninguna copia igual a la otra: giro, tamaño e inclinación salen del sitio donde está | `piezas.ts` (`VARIA`, `comoCayo`) | `__copiasIguales` |
| Cinco enemigos iguales ya no están en la misma pose: cada uno arranca en otro punto de su respiro y de su paso, y lleva la espalda y la cabeza a su manera (los jefes, las bestias y las cuatro del Espejo no) | `actores.ts` (`aSuManera`), `cuerpo.ts` (`porte`) | `__mismaPose` |
| El pasto son campos (altos y secos, bajos y verdes), con la mitad de contraste y la racha que los peina | `hierba.ts` | `__pastoRuido` |
| El agua del Páramo tiene orilla de barro y el pasto no llega al borde | `terreno_plano.ts` (`barro`) | `__orillaSeca` |

La Zanja de la cripta tiene fondo y tiene gente: los amortajados que no podían pagar un nicho, contra la pared que se ve (`guion_cripta.ts` `HACE.pobres`, `__zanjaVacia`).

En el Pozo el aire rojo va a la mitad: lo que baja hacia la brasa quedaba detrás de un velo de borde duro (`temas3d.ts`, `__pozoVelado`).

Piezas rehechas: la calavera de las Catacumbas (`calavera_boca.ts`, `__bocaPapa`), los nombres de la cripta a cincel (`cripta3d.ts`, `__letrasRectas`), la mesa del convento (`guion_claustro.ts`, `__mesaLisa`), los machones de las bóvedas (`escondites3d.ts`, `__pilaresLisos`), el molino (`paramo_obras.ts`, `__molinoBlanco`) y la textura del revoque (`suelos3.py revoque`: la de antes eran rayitas de costado y de lejos parecía corteza de abedul).

Medido: claridad del héroe en el Convento con la luz nueva contra la de antes, arcanista 75 y 76, monje 61 y 60, cazadora 71 y 71, templario 131 y 131 (`claridad.cjs`). Para saber quién dibuja lo que se ve, `que_hay.cjs <zona> x,y,r`. Para mirar una tierra por sus lugares, `lugares.cjs <carpeta> <zona> 5`.

## La hoja de todos los poderes, y lo que encontró (2 de enero)

Rick probó al templario en su iPhone y encontró cinco cosas raras de un tirón. Para no volver a esperar a que las encuentre él, hay una herramienta que lanza **todos los poderes de un héroe en modo teléfono** y arma una hoja de contacto: una fila por poder, a los 0,1 0,25 0,45 0,8 1,4 2,5 y 6 segundos (la última es para ver lo que queda tirado).

```
URL=http://127.0.0.1:<puerto>/ turno.sh nav node juego/herramientas/acto3d/todos_poderes.cjs <carpeta> <héroe> [todas|hab1,hab2] [zona] [x,y]   # cuatro minutos por héroe
URL=... node juego/herramientas/acto3d/poder.cjs <salida.jpg> <habilidad> <segundos> <cuadros> movil <héroe> [zona]   # uno solo, a tamaño real. CON=3 pone tres enemigos
```

**Se corre cada vez que se cierra un héroe**, y se mira buscando cinco cosas: lo que patina, lo que mira a la cámara en vez de estar en el mundo, lo que queda tirado en el piso, lo que no se ve, y lo que le tapa el cuerpo. Con los 118 poderes de los cinco salió esto:

| Qué | Por qué pasaba | Dónde | Lo de antes |
|---|---|---|---|
| **La Tormenta blanca y el Latido de la arcanista salían vacíos**, y los fuegos chicos no reventaban | El juego les cambia el nombre al efecto por el de la Forja del pixel (`pfx:fx_...`) y el 3D busca el de siempre. En el banco y en la página | `sinForja` en `mundo.ts` (`efectoDe`, `impactoDe`): para la arcanista y para los tiros de los enemigos el nombre queda como estaba | `__forja3dVieja` |
| **Lo quemado era un agujero negro** | Tapaba la pintura con un negro parejo, y el pasto hecho carbón, tan tupido, tapaba el resto | `suelo.ts` (`QUEMADO_GLSL`), `hierba.ts`, `materia.ts` (las piezas) y la marca del templario en `vitral3d.ts`: se ven las piedras, hay ceniza y el borde va tostado | `__quemadoNegro` |
| **La escarcha y lo quemado eran óvalos perfectos** | Un disco | `mordida` en `estado.ts`: el borde entra y sale según el sitio, siempre igual en el mismo lugar | `__manchasRedondas` |
| El Latido era un aro de rayos y le prendía fuego a los pies de ella | | `poderes3d.ts` | `__latidoAro` |
| El veneno y la peste de Lavit, gelatina | El umbral del ruido dejaba pasar todo | `F_GAS` en `poderes_alquimista3d_b.ts` | `__gasGelatina` |
| El ciervo de la cazadora parece un arbusto y el tifón del monje, medias lunas | | encargo `raros_1` | |

**Ojo con los nombres**: un efecto nuevo de un héroe que no tenga su propio módulo llega a `leeEfectos` con el nombre que da `efectoDe`. Si el 3D lo busca por nombre, hay que probarlo en el banco, que es donde se carga la tabla de la Forja igual que en la página.

## El aire de la pelea (3 de enero de 2027)
Alguien que no sabe nada del juego miró doce cuadros y dijo que «los personajes se enciman y se vuelven una mancha». Medido con `sim.mjs AIRE=1`: en uno de cada cinco golpes el enemigo más cercano estaba a menos de un paso, y en el peor caso **adentro** del héroe, a 12 cm. La lógica separaba a los enemigos entre ellos y a nadie del héroe. En pixel no se notaba, porque cada uno es un recorte.

Vive en `juego/aire3d.ts`, lo llama `mundo.ts` después del turno de todos, y solo corre en 3D. `__sinAire3d`, lo de antes.

| regla | qué hace |
|---|---|
| un paso atrás | el que quedó encima del héroe se aparta caminando, con la cara hacia él, y el que está metido adentro se aparta antes de pegar. Al que le están pegando lo lleva el golpe |
| el salto cae al lado | `quedaAlSaltar` y `caeAlLado`: nunca encima de alguien |
| se abren | dos hombro con hombro: el que espera da un par de pasos alrededor del héroe, para el lado que se aleja |
| **el puesto de la cámara** | nadie que esté esperando se queda entre el héroe y la cámara, que es lo que más lo tapaba. Se corre a un lado hasta dejarlo ver |
| un cuarto de paso más | `masLejos`: en 3D el héroe y los enemigos pegan 0,27 celdas más lejos, por igual. Un cuerpo con su arma mide más que un recorte |

Jefes, los que embisten, los helados, los aturdidos y los de otra pelea quedan afuera. Distancia media al pegar, de 1,50 a 1,78. Los golpes con alguien a menos de un paso, de 22 a 6 de cada cien. Las pociones quedan como estaban en las Dunas, el Páramo y la Selva con cuatro héroes y tres semillas. Para verlo: `pelea_foto.cjs <salida.png> <tierra> <heroe> 5` (en `maquina/`), con `BANDERAS=__sinAire3d` al lado.

## La fuga que no era (3 de enero de 2027)
Con `memoria.cjs` la página subía 45 MB por vuelta al cruzar tierras, parejo, también en la Selva. **No es del juego.** `fuga.cjs` le pide al navegador su propio desglose, y lo que crece es la partición de textos del navegador: `NetworkResourcesData`, la copia de todo lo que se baja que guarda mientras hay una herramienta mirando la red. Playwright la mira siempre. En un teléfono no hay nadie mirando.
`memoria_sola.cjs` abre un navegador al que no se le pide nada más y da la cuenta de verdad: seis vueltas entre la Selva y el Muelle, 622, 640, 652, 656, 598 y 684 MB. Para saber si algo se queda de verdad en la página, medir con esa. `memoria.cjs` sigue sirviendo para lo que el juego y three tienen vivo.

## La memoria, al cruzar tierras (2 de enero)

Cada tierra pesa entre 100 y 250 MB, y al salir se tiene que ir entera. En el acto 3 no se iba ninguna: al llegar al Templo había nueve vivas a la vez (932 MB solo de juego, y en la nube la página se caía después del Palacio). En un iPhone eso la cierra. Tres causas, y las tres se repiten solas si uno no las conoce:
- **Un gancho de prueba en `window`** (`__selva3 = { obra, M, ... }`) abraza el mundo entero. El gancho de una tierra se llama `__algo<número de su acto>` y se suelta solo al final de `tira()` (`sinGanchos`, en `escena3d.ts`). Lo que no termine en número va a la lista `DE_LA_TIERRA`.
- **Lo que un guion guarda fuera de sus funciones** (`let S`, `let LU`...). Se vacía en el `tira()` que mete en `M.extra`. Ojo: una función vacía escrita ahí adentro (`X.pregunta = () => 0`) abraza lo mismo que la que reemplaza. Tiene que ser una del archivo (`SECO`, en `manglar_letras.ts`).
- **Soltar un gancho antes de que su dueño se despida.** El que pregunta «¿el gancho es mío?» ya no lo encuentra y deja el otro puesto. Por eso van al final.

Y cuando la tarjeta se reinicia (el teléfono vuelve de otra aplicación), lo suelto de la tierra vieja se va **antes** de armar la nueva: es de módulo, hay uno solo, y después le apagaba la luz, las escalas y las tablas a la recién hecha.

```
turno.sh nav node juego/herramientas/acto3d/vivos.cjs a3_selva,a3_pantano,a1_refugio      # qué tierras siguen vivas: tiene que quedar una. FOTO=<x.heapsnapshot> guarda la memoria
python retiene.py x.heapsnapshot Mundo3D a1_refugio                                       # por dónde sigue viva cada una, variable por variable
turno.sh nav node juego/herramientas/acto3d/memoria.cjs movil [tierras]                   # cuánto pesa cada una, dos vueltas: la segunda no puede pesar más
ZONA=a3_inundadas BANDERAS=__acto3 node juego/herramientas/acto3d/pierde.cjs pc           # la tarjeta que se reinicia en esa tierra
```

## El Páramo y el Camposanto, compuestos (2 de enero de 2027)
Los dos exteriores que alguien de afuera puso en 6 y 5 se volvieron a dibujar con las mismas entradas, misiones, jefes y cantidad de enemigos (251 y 183). `__campoViejo`, antes de cargar, trae los de antes (`mapas/paramo_viejo.ts` y `camposanto_viejo.ts`).
- **Con qué se compone a cielo abierto** (`mapas/campo.ts`, sirve para cualquier tierra): `new Caminos(p)`; `traza(puntos, { an, hondo, rueda, empiedra, si })` hunde el camino, le pone huellas, charcos y restos de empedrado; `claro(x, y, r, k)` calma el pasto alrededor de
  algo que hay que mirar; `orilla(...)` da los sitios de un muro o de una cerca que lo acompaña; `prados`, `aguas` y `cavas` suman juncos, agua y zanjas; `arboledas(...)` pone el monte en manchas sin tapar nada; y `cierra()` al final. El terreno lee `extra.cava` y `extra.pasto`
  (`terreno_plano.ts`). Lo que se talla y lo lejano se anota en `extra.campo` y lo arma `guion_campo.ts` (`tallas`, `luces`, `lejos`, `valles`). Las piezas, en `campo_obras.ts`.
- **Lo que se ve lejos** (`lejos`): una pieza chica parada en la niebla del valle que sigue a la vista un 30 %, así parece lejana. Para abrir el valle, `extra.sube` en negativo de ese lado. `valles` dice dónde se aclara la niebla.
- **La ley del Páramo**: en siete casas hay un puesto servido de más (`mec('puesto')`). Se cuentan solos al mirarlos, y cada uno prende un brazo del candelabro de la Mesa (`octavo`). Comer cura del todo y deja sin nada al octavo. Los que comieron cuelgan en la llegada.
- **La ley del Camposanto**: las cuerdas de los enterrados corren por estacas hasta el mausoleo, donde alguien se sentaba a oírlas. Con viento suenan todas y no quiere decir nada. En calma suena una: a los tirones, cada vez con menos fuerza, el que se arrepintió; tres veces parejo
  y con paciencia, el que quiere que vayas (`modo` en `campanilla`). La puerta del mausoleo se abre un poco más con cada una que se atiende.
- **Para mirarlo**: `lugares.cjs <carpeta> a1_paramo 5` (los cinco que toma son los que se cruzan jugando).
