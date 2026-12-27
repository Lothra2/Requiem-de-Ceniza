# Los jefes y las películas en 3D: el taller y el motor (27 dic 2026)

Rick: "los boss, no me convencen aún, tampoco los videos de los actos, hay cosas horribles y mal hechas. Aplica procedural geometry, PBR textures, atmospheric
scattering, volumetric light, GPU particles, motion blur donde aplique para hacerlo increíble". Y: "esto para todos los bosses". Los horneados eran maniquíes de proporción
humana con cuadritos de ruido. La vara es **el retrato pintado de cada uno** (`/tmp/requiem-pruebas/jefes_hf/jefe_<n>_0.png`: 1 Abadesa, 2 Khamer-Ul, 3 Madre Ciénaga,
4 Hjaldur, 5 Ozmaren, 6 Campana, 7 Aun-Saar): el jefe de la pelea tiene que ser ese, en movimiento.

## Cómo está armado

1. **El taller** (`juego/herramientas/forja3d/`, Python con numba y Blender): esculpe por código (campos de distancia), suelta la tela de verdad y escribe un solo archivo
   `juego/public_prueba/mov/forja/<id>.fj` (malla densa, malla liviana para la pelea, esqueleto, pesos, oclusión, curvatura, nodos de tela).
   `PY=/tmp/claude-0/-home-user/84e57615-231a-5153-a2c5-888b23959ce6/scratchpad/bl/v/bin/python` (bpy 5.3, numba, scikit-image, fast-simplification, scipy). Correr desde la carpeta `forja3d`.
2. **El motor** (`juego/src/motor/forja/`): WebGL2 propio. `materia.ts` (los materiales se calculan en la tarjeta punto por punto con un ruido 3D: ninguna imagen), `tarjeta.ts` (luz física
   GGX con sombra de verdad, luces de punto, llamas, partículas que nacen donde estaba el hueso cuando nacieron, resplandor, desenfoque por punto, tonos de cine), `modelo.ts` (baja el .fj),
   `cuerpo.ts` (huesos, brazos y piernas que llegan a donde se les pide, tela con peso), `andar.ts` (los pies clavados: nadie patina).
3. **Cada jefe** (`juego/src/render/jefes3d/<id>.ts`): exporta `MATERIA`, `FICHA` y la clase `Viva` (sus posturas, sus gestos por ataque, su física, sus luces y sus partículas). El molde es `abadesa.ts`.
4. **La pelea** (`juego/src/render/jefe3d.ts`): une el cuerpo con el monstruo. El módulo se encuentra solo por su nombre (`CUAL`: sprite → id). Sin archivo, sin tarjeta de verdad o si algo
   falla, sale el horneado de siempre. Va al mismo grano que el mundo (un punto del dibujo por punto), con 3 x 3 muestras: un cuerpo el doble de fino se ve pegado de otro juego
   (`__jefes3dFino` lo saca fino). Banderas: `__jefes3dViejos` (todos los de antes), `__jefe3dViejo = '<id>'` (uno), `__jefes3dSiempre` (en la nube, sin tarjeta), `__sinDesenfoque`.

## Hacer un jefe, paso a paso

Archivos de un jefe (nadie toca los de otro ni los comunes): `forja3d/<id>.py` (y `<id>_tela.py` si lleva tela), `mov/forja/<id>.fj`, `render/jefes3d/<id>.ts`.
Ids: abadesa, khamer, madre, hjaldur, ozmaren, campana, aunsaar.

1. **Mirar** el retrato entero y por pedazos, su sección en `notas/jefes.md`, su pelea en `juego/src/juego/jefe_<x>.ts` (los `id` de sus ataques, cuánto duran aviso, acción y recuperación, qué dispara y
   desde dónde) y lo que ya se dibuja alrededor en `render/jefe_<x>_mundo.ts` (eso sigue igual).
2. **Esculpir**. Metros, Z arriba, el cuerpo mira a -Y, su izquierda es +X. Una persona mide 1,75. Se esculpe en la postura del retrato (no en T) con el esqueleto a esa medida. Masas grandes
   primero (silueta), después forma, después piel. `python <id>.py <pieza>` saca una foto con Cycles en 10 s: comparar con el retrato al lado y corregir hasta que sea. Cabeza y manos van 1,15 a 1,25
   veces más grandes que las de verdad: la pelea se ve desde arriba y a 160 puntos de alto, y ahí se tienen que leer.
3. **Tela** (`tela.simular`): cada prenda es una grilla (u a lo ancho, v a lo largo) cortada con la forma casi final y se suelta 35 a 60 cuadros. Primero lo de abajo, cada prenda ya caída es sólido para la
   que va encima. La tela arranca por fuera (`apartar` en abadesa_tela.py).
4. **Piezas** (`Pieza`): material (`mat`), `calor` (0 a 1: donde arde o brilla), `var` (0 a 1: donde se rompe o cambia), `uv` en metros. `recortar` saca lo que siempre queda tapado.
5. **Huesos y pesos**: `ex.pesos_tramos` (por cercanía a los tramos), `ex.rejilla` (los nodos de una tela), `fijo` (una pieza dura a un hueso). Hasta 384 huesos contando los nodos. `ex.escribir(...)`.
   Metas: 120 a 200 mil puntos, la liviana 60 a 100 mil triángulos, el archivo por debajo de 5 MB. `p.poca = 0.5` deja más densa una pieza en la liviana (la cara).
6. **Materia** (GLSL en su archivo): `BIBLIOTECA` ya trae tela quemada, lino, hueso, hierro, plata y carbón. Lo propio va en `mas` con su prefijo. `ru(p)` es el ruido (r y g manchas, b celdas, a el filo entre
   celdas; 8 celdas por unidad). También se puede leer el lugar en el mundo (`vW`), la normal (`vN`), `haciaOjo()` y las luces (`uLd`, `uLc`, `uRd`, `uRc`): con eso se ve adentro de un cristal o se deja pasar la luz. `brasa(h)` el color del fuego. `s.h` es el relieve fino en metros. Los colores van en lineal: el negro de una tela 0,03, el hueso 0,5, nada pasa de 0,9.
7. **Vida** (`Viva`): `paso(e)` recibe la `Entrada` (qué hace en la pelea) y devuelve la `Salida`. Todo con peso: arranque que se carga, golpe rápido, se pasa y se asienta. Lo que cuelga va por
   resorte, péndulo o tela. Respira siempre. La cabeza busca al héroe. Un gesto distinto para cada ataque (aviso, acción, recuperación), el golpe común, el conjuro, andar y correr, el cambio de fase
   (`trans`), la caída vulnerable (`vul`, `rodillas`), el golpe recibido (`golpe`) y la muerte (`muerto`, `tm` en segundos, 3 a 4 s, con `deshace` u otra cosa propia de él). Los que pisan van con
   `Andar` y `miembro`. La acción del kit manda el tiempo: la mano llega al sitio justo cuando el ataque sale.
   La `Salida` lleva además `familias` (hasta 5 de partículas: `color` propio en lineal, `sube` negativo cae), `llamas` (con `color`), `halos` (luz que se ve en el aire: un resplandor alrededor de un punto,
   tapado de verdad por el cuerpo, o un haz con dirección, ángulo y largo), `luces` (lo que alumbra la sala) y `piso: false` (no tiende sombra).
8. **Mirar** en el laboratorio (3 s cada una, `NODE_PATH=$(npm root -g)`): `node juego/herramientas/forja3d/lab.cjs a.png '{"id":"<id>"}'` (grande, contra el retrato), `'{"id":"<id>","modo":"rumbos","cotas":1}'` (los 8 lados
   como en la pelea, con su cuadro: nada se puede cortar), `'{"id":"<id>","modo":"ataque","at":"<ataque>","av":0.9,"ac":0.5,"re":0.8}'` y `anda`, `corre`, `pega`, `lanza`, `trans`, `cae`, `muere`.
9. **En la pelea**: `node juego/herramientas/t5700_jefe3d.cjs <sprite> <etiqueta> [quieto,anda,<ataque>...|todos] [pc|movil]` (hojas en `/tmp/requiem-pruebas/jefes3d/<etiqueta>`).

10. **Medir la tela**: `npx tsx juego/herramientas/forja3d/estira.mts <id> "" 14` corre todos sus gestos sin navegador y dice qué pedazo se estira o se da vuelta, en qué segundo y en qué lugar de la tela.
    (`gestos` separados por coma en vez de `""`). Tiene que dar casi nada en lo que se ve.
11. **La muerte en la película** (`e.entera`): se cae igual pero no se deshace, porque la toma que sigue lo mira de cerca. Al deshacerse en la pelea, apagar las partículas (`k * (1 - sua(2.6, 4.2, e.tm))`).
    `Materia.polvo` cambia la luz del borde al deshacerse (sin él, brasa) y `uDes` (0 a 1) se lee en `falta`.

El servidor de las pruebas va **sin recargas** (`npx vite --config juego/_vite_quieto.config.ts --port 5190`, no se sube): con el de siempre, guardar un archivo corta la prueba de otro.

## Las tomas de las películas (`juego/src/ui/escenas3d/`)

Las películas de cierre de cada acto (`ui/peli_acto<N>.ts`) son pinturas vivas con tomas intercaladas. Las tomas que eran escenas de pixel ampliadas se rehacen en 3D con los mismos cuerpos de la pelea. El modelo es
`a1_pozo.ts` (interior, un jefe que cae) y `a2_muelle.ts` (exterior, agua, niebla, gente montada en una barca).
- **Una toma** es un `Toma3`: `id`, `dur`, `antes` (segundos que corre sin verse, para que la tela y el fuego ya estén vivos), `trae` (cada cosa con su `.fj`, su `MATERIA` y su `Viva` si se mueve) y `arma(K)`, que
  prepara y devuelve la función del cuadro `(t, dt) => Cuadro3`. `K.vivo(nombre, {x, y, g})` da un cuerpo que se mueve con `K.mueve(cuerpo, t, dt, {...Entrada})`, `K.pieza(nombre)` una pieza quieta que se puede poner
  muchas veces con `lugar(x, y, z, giro, tamaño, ladeoX, ladeoY)` (`pieza.poca = true` usa su malla liviana). El héroe es `Encapuchado` (`figura.fj`): de espaldas, sin cara, porque cada jugador tiene el suyo.
- **El cuadro** (`motor/forja/escena.ts`, `Cuadro3`): `cam` (con `camara([claves])`: `corte: true` es un corte seco), `antes` (la cámara anterior, para el desenfoque), `piezas` (`sinSombra`, `soloSombra`: no se ve pero la tira),
  `ab` (luz principal `ld`/`lc`, recorte `rd`/`rc`, cielo, piso, hasta 8 `puntos`, `expo`), `centro` y `radio` (lo que entra en el mapa de sombra), `cielo` (atmósfera de verdad, nubes, estrellas, la Herida), `niebla`
  (30 pasos por rayo con las sombras que la cortan), `agua` (refleja lo que hay en pantalla), `halos`, `llamas`, y el revelado (`brillo`, `vineta`, `satura`, `contraste`, `tinte`, `sombraTinte`, `obturador`, `aberra`).
- **Los cuadros seguidos se juntan** (`F_ASIENTA`): cada cuadro se pinta con un vaivén de medio punto y otro ruido, y se suma a los de antes corridos a su lugar. Quita el grano de sombras y niebla y afina los bordes. Por eso
  una foto suelta necesita unos cuadros de calentamiento (`cal`). Un salto de la cámara se reconoce solo como corte.
- **Mirar**: `node juego/herramientas/forja3d/escena.cjs a.jpg '{"id":"a1_pozo","t":[0.5,3.4],"w":900,"h":506,"col":1,"cal":4}'` (`js`: cambia el cuadro `c` antes de pintarlo, por ejemplo la cámara). Dentro de la película de
  verdad: `URL='http://127.0.0.1:5190/?modo=b' GPU=1 S=2 BANDERAS=__tomas3dSiempre,__tomas3dAlto=405 node juego/herramientas/t4900_pelis.cjs <etiqueta> <acto> 'a1_pozo:0.7,3.4' pc`.
- **Enganchar** (`tomaForja` en `escenas3d/toma.ts`): `...tomaForja(POZO, { entra, sale, textos, sonidos }, la_toma_de_antes)`. Si la tarjeta no puede o no bajó a tiempo (16 s), sale la de antes. `__tomas3dViejas` las apaga todas,
  `__toma3dVieja = '<id>'` una.
- **Cuándo se decide y cuándo se arma**: cada toma decide si entra cuando la película llega a ella (`lista(de)` pregunta solo por los pinceles de esa toma), así la última puede seguir bajando mientras corren las primeras
  (`__tomas3dDecideAntes`: todas al arrancar). Su primer cuadro (mapas de sombra, tela, texturas a la tarjeta) se arma de a poco durante la toma de antes y las pinturas también (`adelantarCuadro` en `ui/cuadro_vivo.ts`). De un
  segundo o más pasó a 10 o 30 ms. `__sinAdelanto3`. A cambio el negro del arranque es más largo en la nube, que compila los pinceles sin tarjeta: si algún día molesta en un aparato de verdad, lo primero a sacar es
  pintar la primera pintura en `calentar` (`director.ts`).
- **Lo que se ve en el aire** (`Cuadro3`): `aire` (nieve, ceniza, polvo, motas de oro: `{n, caja, tam, v, revuelve, c, k, puntos, centella, piso}`, una caja que se envuelve alrededor de la cámara y toma la luz de los puntos),
  `estelas` (una cinta encendida que vuela: `{pts de la cabeza a la cola, r, k, c?, s?}`; los puntos sueltos se leían como velitas en fila), `tapan` (hasta 22 cápsulas que le tapan la luz al primer punto y al primer halo).
  Los `halos` se iluminan con la niebla que haya en ese lugar: arriba de donde se acaba la niebla (`alto`, `base`) no se ven. Una gloria detrás de alguien va en `cielo.sol` apuntando desde la cámara hacia su cabeza.
- **Nieve que se derrite, tierra que se abre** (`Materia.derrite`): la pieza usa `deshace` a su manera en `falta`, sin disolverse entera (`MAT_TUMULO`, `derrite()` en `materias.ts`).
- **El cielo que se rompe** (`ui/vidrio3.ts`, acto 6 y El Cielo Abierto): sobre una pintura, pero de verdad en 3D: la grieta nace del golpe, los pedazos salen con grosor, refractan lo que tienen detrás y sueltan polvo de vidrio,
  con el movimiento juntado en 10 muestras. `__vidrioViejo`. **La boca del cielo** (acto 4) es una toma 3D: `a4_boca.ts` con el volcán de `boca4.py`
  (`set_t4_volcan.fj`). La boca es un pincel aparte encima del cielo (labios de nube, garganta encendida) y con `abre: 0` se apaga también su luz. La de antes, `garganta2` en `ui/cuadro_mas.ts`, sigue para cuando no hay tarjeta. `__bocaVieja`.
- **La loma de las antorchas** (El Rey de Ceniza, `reciben` en `ui/peli_finales.ts`): no es 3D en vivo, son cuadros vivos horneados con `juego/hornear/loma_antorchas.py` (`gt*.webp`: el terreno, cada encapuchado en su
  sitio con su sombra, el rey que baja). Los fuegos de `ANTORCHAS` son los de verdad del juego.
- **Piezas de cada película**: `escenarios.py` (acto 1 y 2), `escenarios_a2.py` y `escenarios_a3.py` (cámara del rey y el vientre), `casa_vigdis.py` (acto 4: casa, puerta, patio, pino, túmulo, poste), `mano.py` (acto 5, `BEBE3` y
  `PUNO3` en `mano3.ts`), `escalera7.py` y `auren.py` (La Vigilia: la escalera partida y Auren con el hábito cerrado y la Corona tapada con una tela). Las tomas: `ui/escenas3d/<acto o fin>_<nombre>.ts`.
- **Gente con otra ropa**: `auren.py` muestra cómo reusar `figura.py` (brazos en otra pose, una prenda más soltada encima, una pieza en las manos) sin copiarlo.
- **Los escenarios** (`forja3d/escenarios.py <nombre> [foto]`): cada pieza a `mov/forja/set_<nombre>.fj` con un hueso. Materias en `escenas3d/materias.ts` (`MAT_SET`). `tubo` y `junta` hacen sogas, ramas y juncos.
- **Paleta**: la de las pinturas vecinas (`mov/extra/portada/pelis/<id>.webp`): negros hondos y un solo color vivo. Mirar siempre la pintura que sigue y la de antes: la toma tiene que empalmar.

## Aun-Saar, que va por su lado (27 dic 2026)

- **El cuerpo** sale de `forja3d/aunsaar.py` (torso, brazos, cabeza y boca por SDF, el sudario con tela de Blender: falda y ocho vendas en espiral simuladas en grueso y afinadas después con `afina`: más fina la
  simulación se lee como papel crepé), más `aun_corona`, `aun_mano` y `aun_losa` (lo que tira en la pelea). `aunsaar.py exportar` tarda unos 90 s. `SOLO=<parte>,p_<parte>` rehornea solo eso (30 a 85 s) y `PRE=` le
  cambia el nombre al archivo.
- **Dos esculturas del mismo cuerpo**: `aunsaar.fj` es la de la película, con sus placas y quiebres en la malla, y `aun_pelea.fj` la de la pelea, lisa (a 160 puntos las placas eran ruido). `LEJOS` es la rama de la pelea
  dentro de la materia. Se miran las dos con `forja3d/aun_lab.cjs`.
- **Se esculpe con los brazos abajo y se guarda en cruz** (`p.bind`, `p.Nb`): los hombros y las axilas salen de verdad y la malla se dobla como siempre. El ruido de la tarjeta está copiado en Python (`ru`, `corre`,
  `placa`) para que la placa esculpida caiga justo donde la materia la pinta.
- **Todas las piezas en un solo campo compilado**, con el número de la pieza en x (10 m cada una): numba compila una vez y cada pieza se hornea en medio segundo (antes 7).
- **La medida es la cabeza**: la figura se arma contando anchos de cabeza (las primeras salían de muñeco). `ALZA` es cuánto subió la cabeza. `corte_cuello` va antes de ahuecar, y `huesosNucleo` frena la cáscara del
  cuello para que no se abra al mirar. Nada que salga de la cabeza hacia adelante puede ser ancho: de frente se lee como un pico.
- **Se mueve con el esqueleto de siempre** (`render/aun_vivo.ts`, el del 24 dic): `aHuesos` en `render/jefes3d/aunsaar.ts` pasa sus matrices a las de la tarjeta. Por eso no está en `CUAL` de `jefe3d.ts`: en la
  pelea lo pinta `render/aun_pintor3.ts` desde `render/aun_escena.ts` (cuerpo, luz y sombra en tres lienzos) y en la película la clase `Viva`. `__aunViejo` es el cuerpo del 24 dic, `__aunHorneado` el horneado.
- **En su sala se perdía** (oro sobre un piso de oro): detrás lleva un aura que se bebe la luz (`AURA` en aun_escena.ts, `__aunSinAura`), la corona arde por el canto de adentro y las junturas (`var` 1 en la malla), y
  usa `canto`.
- **`canto`** (`Pedido.canto` y `Salida.canto`, `[r, g, b, fuerza]`): el último paso de la tarjeta le pone por fuera un punto oscuro y por dentro un filo del color a lo que mira arriba y a la izquierda. Para
  cualquier jefe que se confunda con su piso. Ozmaren y Aun-Saar lo usan.
- **`gr(p)`** (materia.ts): la red de quiebres de un cristal o un mármol. `.r` es la distancia exacta al borde de la celda (metros = `gr(q * k).r * 0.125 / k`) y `.g` un azar por celda. Sirve para vetas, grietas y
  filigranas de ancho parejo. Solo se arma si alguna materia la nombra.
- **La medida del punto** (`uHuella`) va en metros del mundo: un cuerpo agrandado (Aun-Saar va a 2,357) tiene que dividirla en la película, o las vetas finas se apagan solas (`HU` en su materia).
- **Ojo con los comentarios `//` dentro del GLSL**: si el resto de la función sigue en el mismo renglón, se lo tragan sin error (pasó con el violeta: caía en el último `else`). Usar `/* */`.
- Prueba rápida en la pelea: `t4700_aun_vivo.cjs` (con `BANDERAS=__jefes3dSiempre`).

## Los avisos, el mar y los bultos (27 dic 2026)

- **`render/marcas3.ts`**: `conMarcas(c, aP, idJefe, t, dibuja)` corre `dibuja` grabando; mientras `grabando(c)`, las funciones de siempre (`aro`, `rellena`, `trazo`, `cheuron`) dejan pedidos (`disco`, `region`, `curva`, `recta`,
  `franja`, `flecha`, `materia`) y al final salen todos juntos en una sola pasada de la tarjeta, en dos hojas: lo que tapa y lo que suma luz. `itemsJefes` ya envuelve cada cosa; el estilo por jefe está en `ESTILO`.
  - Lo que se pinta directo en `c` mientras se graba queda DEBAJO de las marcas. Si algo va parado en el piso, va aparte: `out.push({ prof: x + y + 0.x, solo: true, draw })` (`solo`: no se envuelve).
  - Lo horneado en su propio lienzo (`hornear`) no graba: un aviso que se quiera con materia no se hornea.
  - `recta(..., aura)` es para el canto de un aviso (lleva por fuera el color que no hay en la sala). En grietas y rayos, sin aura: los teñía de rosado.
- **`render/mar3.ts`**: un mapa de la sala (a cuánto queda el muro) más una tabla de ruido que se repite. `pintarMar` es el piso; `pedazosOla` da la ola en rebanadas de una casilla, cada una con su `prof`. La loma se busca
  bajando por la altura en cada punto de pantalla (punto (x, y) a altura h cae donde el piso de (x + h/16, y + h/16)). Para otro mar basta `PideMar`: centro, radio, nivel, huecos de aire, cuerpos y olas.
- **`render/bulto.ts`**: `bulto(clave, w, h, ox, oy, f)` esculpe una vez: `f(x, y)` da alto, color, brillo y luz propia de cada punto y sale alumbrado con la luz del juego. Lámina de todos: importar el módulo en la página y dibujarlos en un lienzo.
- **`render/tiros_jefe.ts`**: el tiro suelto de cada jefe. Una figura por rumbo (32) y por cuadro, hecha con `bulto` la primera vez que hace falta y de a una por cuadro del juego (`alguna`). `MANO` es la altura de la
  que sale y `BRAZO` cuántas casillas adelante: solo se ve, dónde pega no cambia. `window.__tirosHechos` da cuántas se hicieron, los ms en total y la peor.
- Nada de acentos graves adentro de los pinceles GLSL (cortan la plantilla) ni `//` en los de un renglón.

## El fuego y el hielo con volumen (27 dic 2026)

Las explosiones de `fluido.cpp` son un corte plano: de cerca, burbujas claras con pliegues oscuros. Las de ahora se esculpen y se miran por rayo, cuadro a cuadro, y quedan en hojas de tres planos.

- **El horno**: `juego/hornear/fuego3d/volumen.py` (numba, con el Python del laboratorio: el del sistema no lo trae). Una escena es una función que da densidad y calor en cada punto: `estallido`, `bola`, `columna`,
  `onda`, `hoguera`. El rayo junta calor y humo con luz propia (el humo recibe la luz del fuego y se tapa a sí mismo). Mirar: `volumen.py ver <escena> <semilla> <z> <den> <foto.jpg> <zoom> <cada>`. Hornear todo o lo
  que se nombre: `volumen.py [solo,estas] [carpeta]`. **`TEL=1`** hornea el juego del teléfono (`v1_*`, `volumen1.json`): su lienzo va a un punto por punto del juego y las otras hojas le pesaban el doble.
- **La hoja**: gris, tres planos apilados (calor, luz del humo, alfa). El color lo pone `lut2(el)` de `llamas.ts` (64 de calor por 32 de humo), así una sola hoja sirve para fuego, frío, veneno, luz o sangre. `den` son
  los puntos de hoja por punto del juego. `F_VOL` es el fuego un paso más hondo que la rampa de siempre: con la luz encima, el ámbar se corría a limón.
- **La bola lleva 17 rumbos**: 16 alrededor y uno cayendo derecho (la brasa del cielo).
- **Las llamas quietas** (antorchas, copas, la Brasa en la mano) son lenguas de verdad: cada una nace, se estira, se parte y se suelta. `__brasaBulto` vuelve al bulto de antes. En la tarjeta (`V_LLAMA` de
  `motor/forja/tarjeta.ts`) la llama se acerca un pelo a la cámara: pegada a su copa parpadeaba con ella.
- **En el teléfono**, las hojas gigantes se piden cuando hacen falta (mientras, `talla` usa la más parecida que ya bajó) y lo que nadie usó en 15 s se suelta.
- **El hielo**: `escarcha.py` hace crecer helechos (ramas de verdad con su relieve) y `puas.py` traza racimos de cristal con la luz que entra y se dobla. `render/hielo.ts` los pinta por color y los guarda.
- **Trampa**: un comentario `//` metido en medio de un renglón largo se come lo que sigue. Una vez dejó sin bajar las hojas y nada avisó, salvo el tipo «se declara y no se lee»: ese aviso se mira siempre.

## Trampas que ya costaron

- **Los pesos del esqueleto van en bytes**: 1/255 vale 0,0039 y el corte iba en 0,004, así que se saltaba, los pesos no sumaban 1 y el punto se corría hacia el origen del mundo (dientes y flecos en mandíbulas y
  hombros, peor cuanto más lejos del origen). `huesos` en `materia.ts` corta en 0,002 y divide por la suma.
- **`capa_extra.py` compara contra `6881650`** (la publicación completa de los atlas de siempre), nunca contra origin/main: desde el 26 dic main es igual a esta rama y borraba la capa entera. Ahora se niega si perdería
  más de una de cada diez láminas. Para una pieza sola, `una_pieza.py`.
- Las recetas de polvo de `llamas.ts` (tierra, arena, nieve, agua...) tienen también nueve tonos de llama: si algo que vuela usa una, los pinta. Los de `nieve` y `agua` eran los del fuego.
- **La tela se mete por dentro** si los triángulos del sólido miran hacia adentro: el simulador empuja hacia donde miran (`tela.afuera` ya los da vuelta) y si arranca metida (`apartar`).
- Una tela que arranca plana sobre una cabeza le hace cuernos: cortarla a la medida (`_red_velo`: una red de puntos a mano, con spline) y clavar lo que tiene que quedar liso.
- Las cuencas, la nariz y las grietas hondas se comen la cara en la malla: la forma va suave y el negro de un ojo lo pinta la materia con las coordenadas locales (`a_porcelana`).
- El cráneo que se usa de sólido no se dibuja: la parte visible es otra malla.
- `malla_sdf` guarda lo ya hecho en `/tmp/w/forja/cache` con la huella del código (de la función y de todo lo que usa): lo que no cambió sale al instante. Un campo dentro de otra función no puede llevar `cache=True`.
- Nada de luces blancas fuertes: la principal de `ab.lc` entre 1,6 y 2,2. A 160 puntos lo que separa del fondo es el recorte de atrás (`rd`, `recorte`) y lo que arde. Partículas chicas: `tam` 0,5 a 0,7.
- El mundo del juego es espejo en x del modelo: `escribir({ espejo: true })` lo da vuelta, y la raíz va en `[-e.x / k, e.y / k, alto]`.
- Mirar siempre la versión de la pelea (modo `rumbos`): lo que se ve increíble grande se puede volver un manchón a 160 puntos. La silueta manda.
- **Una prenda que va amarrada a la malla de otra** (la sobrefalda a los nodos de la falda) no puede tomar el punto más cercano: con pliegues hondos cae en otro pliegue y sale un pedazo parado como una tabla. Va por su propio
  lugar en la tela, con un solo corrimiento parejo para todas.
- El cuerpo que baja (rodillas, muerte) amontona la tela: `Cuerpo.mover` la riega por el piso hacia afuera (`c.suelo`) y ningún nodo se da vuelta.
- **Lo que cuelga de una mano** (incensario, lámpara) tiene un piso propio: si el cuerpo cae y la mano queda más abajo que ese piso, la cosa queda parada en el aire. Muerto en el piso se tumba (`tumba`), y al borde de
  un hoyo cuelga hacia adentro (`Entrada.hondo`).
- Una escalera vista desde arriba no muestra sus escalones: solo se ven las huellas y parece una plaza. Se mira desde abajo, con la luz de atrás.
- **Una pieza que termina en el aire** (la manga de la mano con la Brasa, un brazo suelto) no puede quedar con su punta a la vista: la cámara acompaña lo que pasa y la punta queda siempre fuera del cuadro. Mirando brazo
  arriba se veía la manga cortada (`BEBE3` en `a5_mano.ts`).
- **Las películas hay que verlas matando al jefe**, no solo con el lanzador de pruebas: la vista del jefe se empieza a cerrar en el último cuadro de su caída y se quedaba a medio camino toda la película (las tomas del motor
  salían encogidas en el medio). `enMundoA` en `nucleo/lienzo.ts` pinta la toma sin esa transición.
- Un vidrio o una loza que se ve de cerca va **lisa en la malla**: las grietas finas, el hollín y las ramas encendidas van en la materia (`a_porcelana`, `a_rama`).
