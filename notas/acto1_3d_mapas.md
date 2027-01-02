# Los mapas dibujados a mano del acto 1 en 3D (rama `acto1-3d`)

Rick (28 dic): "Está arrechisimoooooo... Quiero todo el acto 1 completo, mapas mejor pensados para mejorar jugabilidad" y después "Mundo más grande, que deje explorar más". Las 13 zonas que no son El Páramo ya no salen del
generador: cada una es un **plano** escrito a mano. De ahí sale la misma `Zona` de siempre para la lógica (`juego/mundo.ts` no se entera) y la forma en 3D.

## Qué es un buen mapa acá

- **Grande** y con motivo para meterse en cada rincón: una ruta clara de la entrada a lo que vienes a hacer, tres o más ramales, atajos que se abren desde adentro, al menos dos secretos que se ganan mirando, y una arena de
  pelea distinta en cada sala (una con pilares para cubrirse, una con tiradores del otro lado de un vacío, una donde salen del agua, del techo o del piso).
- **Una idea que se recuerda y que se ve de lejos**: la sima en el medio de los Túneles, el pozo de luz sobre el nido, la mesa del pastor.
- **Cada lugar cuenta algo** en una línea o dos (`lugar(..., relato)`): seco, concreto, con un detalle humano. Nunca explica. Español latino neutro y su inglés. El canon está en `notas/cine_historia.md`.
- Las peleas van puestas a propósito (quién, dónde, qué hacen antes de verte, de dónde salen). Entre 45 y 110 enemigos por zona, en grupos de 3 a 7, nunca a la vista de la puerta por la que se llega.
- Nada montado, nada metido en la roca, nada que tape el paso, y los pasillos con su luz: de cualquier punto se ve el fuego que sigue.

## La cámara manda

Una celda es una unidad (una persona mide 3,8 celdas de alto). x = columna, y del plano = fila (z del mundo). En pantalla, +x va abajo a la derecha y +y abajo a la izquierda: **la pared que se ve es la del norte (y chica) y la del
oeste (x chica)**; hacia +x y +y está la cámara, ahí la roca es un borde bajo. Se ven unas 42 x 47 celdas a la vez. Por eso:

- Conviene entrar por el oeste o el sur y avanzar hacia el norte y el este.
- Lo alto y lo que hay que mirar va contra las paredes del norte y del oeste; en el borde de adelante, solo cosas bajas.
- Una escalera que baja (`'baja'`) se hunde hacia +y o +x: `rumbo` de la salida (−1,0) o (0,−1) en obra; en roca es un hoyo y el rumbo puede ser cualquiera. Una que sube va en la pared: `rumbo` (1,0) si está al oeste, (0,1) si al norte.

**Al que juega se lo ve siempre (2 ene 2027).** Detrás de una casa o de un árbol se abre una ventana de puntitos (`tapado`, en `escena3d.ts`), pero nadie contaba si quedaba algún sitio sin ella: detrás de la montaña de los Picos había 1.528 celdas donde el héroe desaparecía. Ahora se cuenta y se hornea:
- `URL=<tu servidor> node juego/herramientas/acto3d/tapados.cjs <lámina.png> <tierras>` mira desde la cámara las rodillas, el pecho y la cabeza en cada celda que se pisa, y dice cuántas quedan tapadas sin ventana y dónde.
- `HORNEA=1` guarda en `mundo3d/tapadas.ts` las que tapa algo quieto (la roca, un muro). Con eso la montaña también se abre (`VENTANA` en `suelo.ts`, solo en las tierras de esa lista: descartar puntos le quita un atajo a la tarjeta del teléfono). Después se corre otra vez sin `HORNEA`: tiene que decir `bien`.
- `ventana_mira.cjs <lámina.png> <tierras> [cuántas]` lo pone en esas celdas y lo retrata. En el terreno la ventana se abre solo de los pies para arriba: más abajo, detrás de una cuesta no hay nada, y en la Selva se abría un hueco negro. Las 33 tierras abiertas y las dos del acto 4 ya están horneadas.
- **Si se mueve una pared o la roca, se vuelve a hornear.** Lo que se mueve jugando (una puerta que sube) lo dice el guion con `M.tapaMas`, como `tapa4` en `fortin_forma.ts`. `window.__sinTapadas`, antes de cargar, lo apaga.

## El plano (`juego/src/mundo3d/mapas/plano.ts`)

`new Plano(def, tema, mapa, semilla, { W, H })`: con `mapa` en letras (una letra son 2 celdas) o vacío y con tamaño (múltiplos de 5) para dibujar a mano alzada, que es lo que se usa en lo grande. Ejemplos completos y buenos:
`mapas/cuevas.ts` (roca) y `mapas/criptas.ts` (obra). Todo encadena.

- **Forma de roca**: `camara('A', x, y, r, piso, { an, al })`, `tunel([punto | 'A', ...], ancho, piso)`, `hueco(x, y, rx, ry, VANO | AGUA | VACIO)` (se come el piso: sima, lago hondo, pilar), y al final `roer(1.4)` (muerde los bordes).
  Lo que se dibuje después de `hueco` lo tapa (puentes de roca, islas).
- **Forma de obra**: `sala('A', x, y, w, h, piso)`, `pasillo([x, y], [x, y], ancho, piso)`, `grada(x, y, w, h)` (escalones entre dos niveles), `cols('A', nx, ny, dx, dy)` columnas, `disco('A', r)` rotonda, `somera(...)` agua a los tobillos.
- `punto('A', x, y)` nombra un sitio. `piso` es 0 a 4: el principal del tema y sus otros cuatro (`temas3d.ts`, `pisos`).
- **Alturas**: en roca `cuestas({ A: 0.8, B: -2 })` (entre letras el piso sube y baja solo; no más de 1 celda de altura cada 6 de largo). En obra `nivel('A', 1.6)` más `grada` entre niveles.
- **Salidas**: `salida('a1_paramo', 'S', 'cueva', [rumbo], 7)`. El destino tiene que estar en `def.salidas` (`mundo/actos.ts`): **nunca se cambian ids de zona ni nombres de entrada**. Bocas: `cueva` (se ve la noche afuera), `baja`, `sube`,
  `arco`, `puerta`, `catedral`, `cuerda`. La primera salida que se pone es por donde entra la revisión.
- **Lugares**: `lugar('A', radio, [es, en], [relato es, en], 'claro' | 'hito' | 'desvio')`. `cofre('A', 'cerrado', { id: 'com_cofre' | 'com_cofre_herrado' | 'cofre_noble', escondido, dx, dy })` (los nobles piden llave). `viaje('A')` piedra de viaje.
- **Piezas del catálogo**: `pon('id', 'variante', 'A' | [x, y], { dx, dy, tag })`. Los ids y variantes que hay están en `/tmp/w/acto3d/cat_a.txt` y `cat_b.txt` o en `src/engine/gotico/catalogo/`. `riega([[id, [variantes]], ...], cuántas, (x, y, aMuro) => cond, { cada })`
  para lo chico al pie de las paredes. Lo que por la semilla caiga en la roca se corre solo o se quita. Los fuegos van en piezas con llama (`cue_antorcha`, `min_...` con farol): cada uno es una luz de verdad con sombra, así que
  uno cada 12 a 18 celdas a lo largo de la ruta y dos por sala.
- **Peleas**: `pelea('A' | [x, y], [['arana_cueva', 5], ...], { r, calidad: 1 campeones | 2 único con séquito, surge: 'techo' | 'huesos' | 'agua' | 'tumba' | 'piso', vista, hace: 'come' | 'reza' | 'fuego' | 'charla' | 'duerme' | 'huesos' | 'quieto', ronda: [[x, y], ...],
  espera: 'nombre' (salen cuando algo los llama), forma: 'linea' | 'puntos', mira: [dx, dy] })`. A los que comen se les pone solo su muerto y a los que rezan sus velas.
- **Jefe**: `p.jefe = { cx, cy, r }` y en `p.extra`: `despierta` (a cuántas celdas), `radioJefe` (lo que ocupa), `oleada: [ids]` (a quién llama). Su ruedo, 20 o más de radio, con dos o tres pilares y sin nada que estorbe.
- **Lo que hace algo** (`mec`, en `guion3d.ts`): `tela` (arde o cuesta tres tirones), `reja` (se hunde cuando se cumple todo lo de `con: [ids]`), `vela` (una pieza con `dato: { m: id }` que hay que prender), `palanca`, `derrumbe` (lo abre una explosión: un
  `com_barril_explosivo` cerca). `dato.jefe: true`: se abre cuando cae el jefe. `dato.llama: 'nombre'`: levanta a los que esperaban. Uno nuevo se suma al mapa `HACE` desde su propio archivo.
- **Luz de arriba**: `haz('A', { r, h, c, luz, gotea })`.
- `p.libres.add('id')` deja que una pieza vaya metida en la pared a propósito.

El plano se anota en `mapas/index.ts` (`PLANOS`).

## Hacerlo y mirarlo

```
node juego/herramientas/acto3d/plano.mjs <zona|libro> [lista.txt]     # revisa con cinco semillas, pinta /tmp/w/acto3d/planos/<zona>.ppm (6 puntos por celda) y escribe las piezas que pide
bash /tmp/w/acto3d/hornea.sh <libro> <lista.txt>                      # pasa esas piezas a malla: juego/acto1/piezas/<libro>.{bin,json,webp} (40 a 60 s)
QS='zona=a1_guarida&entrada=arriba' node juego/herramientas/acto3d/banco.cjs /tmp/x.png <tomas.json>    # la lógica de verdad con el mundo 3D: fotos en 15 a 20 s (&movil=1 como el teléfono)
```

En el banco: `__banco.j` el juego, `__banco.M` el mundo, `__banco.paso(ms, n, pinta)`, `window.__ciegos = true` nadie te ve, `j.heroe.intocable = 1e9`. Un archivo nuevo en `cuerpos/*.json` o en el catálogo pide reiniciar el servidor.
Cada mapa se mira en el plano pintado **y** en fotos de cada lugar, la entrada, cada salida, dos pasillos y la arena del jefe, en PC y en teléfono, antes de darlo por bueno.

## Jugarlo: el que recorre y pelea solo

```
SEMILLA=5 FOTOS=12 SEG=110 URL=http://127.0.0.1:<tu puerto>/ timeout 80 node juego/herramientas/acto3d/bot.cjs a1_guarida arriba /tmp/x 'A R T'
```

`bot.cjs <zona> <entrada> <prefijo> '<letras de los sitios, en orden>'` lleva a la arcanista de nivel 30 por esos `punto`/`sala`/`camara`, pelea con sus poderes, toma pociones y al final dice cuánto tardó, cuánta vida perdió, cuántas pociones, qué sitios
no pudo pisar y dónde se trabó. Es la prueba de que el mapa **se puede jugar**: la ruta entera, cada ramal y el jefe. Las puertas que piden algo (fuego, una palanca) las abre a la fuerza y lo avisa.

- **La dureza** de cada tierra vive en `DUREZA` de `nivel3d.ts`: `[vida, daño, vida del jefe, golpe del jefe]`. Toca solo la fila de tu zona. Lo que se busca: un grupo dura de 4 a 10 s, un campeón o un único de 8 a 15, una poción cada dos o tres
  peleas, el jefe de 35 a 60 s y sin muertes jugándolo sin esquivar (con 5 a 9 pociones).
- **Al llegar por una salida** hay 1,5 s en que no se puede volver a cruzar (`umbralQuieto`).
- **Los cuerpos** se bajan aparte: `mapas/reparto3d.ts` los saca del plano (peleas, jefe, oleada) y de la gente. Lo que un mecanismo tuyo haga aparecer y no esté en una pelea hay que sumarlo en `p.extra.cuerpos`.
- **Lo que suena y salpica con cada gesto** está en `gestos_de.ts` (tabla «cuerpo momento»), y los clips propios de cada cuerpo en su ficha (`cuerpos/<id>.json`).
- **Una casa o una torre alta tapa lo de atrás**: de alto H esconde hasta 1,2 H celdas hacia el noroeste. Ahí va vacío, o nada que haga falta ver. Lo que tiene techo no se ve por dentro.
- **Memoria**: el libro de piezas de una zona, menos de 3 MB en total y menos de 90 piezas distintas. El teléfono suelta lo de la zona anterior al cruzar.
