# Luz avanzada, imagen de cine, memoria y fluidez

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

## El PC con tarjeta: nadie lee esperando (25 dic 2026)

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
- **Segunda pasada, poder por poder y jefe por jefe** (misma noche): se contaron las lecturas de los 240 poderes y de los 7 jefes en sus tres fases. Salieron tres más, todas de pelea:
  - `silueta` (fuego_especial.ts): cada cuerpo en llamas leía su cuadro cada cuatro cuadros de animación (hasta doce a la vez: la bomba de la alquimista). Ahora sale de lo ya leído (`lecturaDe`; la sombra del
    piso, negra pura, no arde).
  - `dobleDeLuz` (forma_luz.ts): el cuerpo hecho de luz de cada mejora y aura, del cambio a bestia, del rastro de la Embestida y de los muertos, de 16 a 18 lecturas por segundo. Devuelve el lienzo vacío y lo
    pinta cuando llegan los puntos (`puntosLuego`, `listo`); `cuerpoEnLuz` sigue mostrando el de antes mientras tanto.
  - `capaAvisos` (jefes_mundo.ts): los dos cantos de los avisos del piso leían la capa entera en cada cuadro, justo al esquivar. En un PC con tarjeta los hace un programa de la tarjeta (`render/filo_gl.ts`,
    dos pasadas); da los mismos puntos (`__filoCompara = []` con `__filoCPU = 1`: 0 a 0,05 % distintos por el redondeo del umbral). `__filoCPU` la cuenta de siempre, que sigue siendo la del teléfono.
  - De una sola vez: el color medio de cada enemigo nuevo (`colorMedio`) y el canto encendido de los arcos (`cantoArco`).
- **Prueba**: `t5450_lectura.cjs [zonas] [clase]` cuenta las lecturas que paran (peleando, matando y con todos ardiendo: antes 5 por cuadro, ahora 0; `VIEJA=1` lo de antes) y compara punto por punto lo que contesta el hilo, el contorno y la tabla del héroe (0
  distintos). Correrla al tocar cualquier cosa que lea dibujos.

## Blindaje: el sitio contesta «ocupado» recién publicada una versión (25 dic 2026)

Los primeros minutos después de publicar, GitHub Pages contesta 503 a ratos (visto en la dirección real: piezas del mapa, `mov/extra/audio/cosas.bin`, `orquesta/glock.bin`). Lo que se pide una sola
vez quedaba sin cargar toda la sesión: el juego caía a lo viejo y parecía roto, o ni entraba.

- **`juego/src/nucleo/red_firme.ts`** (el primer import de `main.ts`): `window.fetch` propio del sitio insiste hasta cuatro veces con 5xx, 429 o sin respuesta (450, 1200, 2800 y 6000 ms, más o menos un
  cuarto; un 404 de verdad no se repite y `version.json` tampoco). `new Image()` guarda su aviso de error hasta agotar tres intentos y `decode()` espera al bueno. `new Worker()` se abre recién cuando
  su programa bajó, y lo que se le manda mientras tanto espera en fila. `__redVieja` lo apaga y `__red` cuenta (`pedidas`, `salvadas`, `perdidas`).
- **`index.html`**: si lo que no bajó es el programa principal, la página se vuelve a abrir sola (hasta 4 veces, con pausa) y, si ni así, lo dice en la pantalla de carga («Tu partida está a salvo. Toca para probar otra vez»). Las láminas de la pantalla de carga también insisten.
- **El 3D del héroe** (`motorB` en `motor/pintor_b.ts`): la página escondida del pintor se vuelve a abrir hasta tres veces si no bajó ella misma o alguno de sus módulos, y sus propios `fetch` usan el de arriba.
- **Las letras** (`ui/letra_libro.ts`): se bajan con `fetch` y son todas nuestras. Cinzel (OFL, `mov/extra/letra/OFL_cinzel.txt`) venía de Google por una hoja de estilos y el juego no arrancaba hasta que ese
  otro sitio contestara: ya no se pide nada afuera.
- **El service worker** (`public_prueba/sw.js` y `public/sw.js`, `insistir`): al que ya jugó le pide todo él, también el programa principal, sus partes y los módulos del 3D, así que ahí se insiste
  primero (400, 1100 y 2600 ms). Si la página misma contesta «ocupado» sale la guardada, con su versión entera.
- **Prueba**: `t5460_red_firme.cjs [pc|movil]` contesta 503 a la primera petición de dos de cada tres archivos (y a la segunda de uno de cada seis) y una vez al programa principal: tiene que quedar todo
  cargado (unos 300 archivos contestados «ocupado», 0 perdidos, el héroe al vuelo, las 5 letras y los hilos abiertos). `VIEJA=1` sin el blindaje: ni entra al juego.
- **La versión armada, en la nube**: `bash juego/herramientas/armar_prueba.sh` (4 s, sale en `/tmp/armado/prueba` sin copiar 1 GB de lo público), `node juego/herramientas/servidor_armado.mjs &` (puerto 5199, sirve igual
  que GitHub Pages, con `/__malo?on=1` contesta «ocupado») y `t5461_armado_ocupado.cjs [pc|movil]`: primera visita, al volver con el service worker y la página que nunca baja. Unos 270 «ocupado» de 315 archivos y
  0 sin bajar. Sirve para probar cualquier cosa que solo pase en lo publicado (los hilos empaquetados, el service worker).

## Fluidez en el PC con Cine: un tercio menos por cuadro (27 dic 2026)

Rick: «revisa el rendimiento porque no es fluido ni en el PC, quiero que manteniendo la calidad resuelvas». Todo lo de abajo da los mismos puntos (se comprobó cuadro contra cuadro) y cada cosa lleva su bandera
para volver a lo de antes.

- **Dónde se iba el tiempo**: con una tarjeta de verdad no frena la tarjeta, frena el procesador, y en dos hilos: el del juego (JavaScript y las órdenes de dibujo) y el que le pasa esas órdenes a la tarjeta
  (`CrGpuMain`). Pesan la cantidad de lienzos distintos que se tocan en un cuadro (cada uno se cierra aparte), las mezclas que no son una suma simple (`darken`, `multiply`: la tarjeta copia lo de abajo primero) y
  crear o cambiar de tamaño un lienzo. Las llamadas sueltas de `drawImage` pesan mucho menos que eso.
- **Cómo se mide sin tarjeta** (`juego/herramientas/rend/`): Chromium con Mesa por EGL y `GALLIUM_NOOP=true`. La tarjeta no pinta nada, así que lo que queda es exactamente lo que cuestan los dos hilos, como en un PC
  con una RTX. `NOOP=1 node juego/herramientas/rend/rend.cjs <zona> <quieto|camina|pelea|aldea> [clase]` (`SEG=`, `PERFIL=archivo.json`, `GUARDA=traza.json`, `BANDERAS=`). La que manda es la que alterna:
  `node juego/herramientas/rend/hacer_alterna.cjs` escribe `_alterna.cjs`, y ese corre **la misma partida** turnando lo de antes y lo de ahora cada 0,6 s (`FLAGS=`): la nube cargada pesa igual en los dos. Con dos
  corridas separadas el ruido tapa cualquier mejora. Los perfiles se leen con `porarchivo.py` (por archivo), `arbol.py` (quién llama), `quien.py` (quién usa una función del navegador), `tirones.py` (qué
  tienen de más los cuadros largos) y `gpu.py` (el hilo de la tarjeta). Ojo: ahí corren dos `requestAnimationFrame` por cuadro (el del juego y el del informe): los cuadros por segundo que imprime son el doble.
- **Lo que cambió** (la bandera vuelve a lo de antes):

| Qué | Dónde | Bandera |
| --- | --- | --- |
| El relieve y el alto de cada dibujo ya no se pegan en dos lienzos más: se anotan y la tarjeta los pinta de un solo viaje | `render/relieve_lote.ts`, `loteCine` en `cine_gl.ts` | `__relieveLienzo` |
| La capa de sombras de los cuerpos, en ese mismo viaje (`MIN` de la tarjeta en vez de `darken`) | `render/sombras_lote.ts` | `__sombrasLienzo` |
| Las franjas de una pieza alta que van seguidas se pegan juntas | `render/juntar_tiras.ts` | `__tirasSueltas` |
| La luz sobre cada cuerpo (el baño y el filo) se arma una vez y se guarda en lienzos que se reusan, los dos en uno solo | `render/guardado_luz.ts`, `filoDeLuz` en `luces.ts` | `__luzSinGuardar`, `__luzDeADos` |
| Los cuerpos teñidos (frío, veneno, golpe) también se guardan | `dibujarTenido` en `motor/assets.ts` | `__luzSinGuardar` |
| La lluvia, en un dibujo por capa | `render/lluvia.ts` | `__gotasSueltas` |
| Ordenar lo que se pinta y las distancias del bucle | `render/ordenar.ts`, `hip` | `__hypotLento` |
| Las láminas se descomprimen fuera del hilo del juego y entran a la tarjeta en franjas de 256 filas, unas pocas por cuadro (enteras son 16 MB de un golpe) | `bajarDirecto` y `enLienzo` en `motor/assets.ts`, `adelanta` en `relieve_lote.ts` | `__bajarEnElHilo`, `__laminaEntera`, `__subidaEntera` |
| Las letras de los números de daño y los nombres se forjan una vez por color y se achican, y las que van a hacer falta se forjan en los ratos libres | `ui/letra_forjada.ts`, `ui/letras_previas.ts` | `__letraLenta`, `__letrasSinPrever` |
| El héroe al vuelo: las matrices de sus huesos y piezas solo se rehacen si cambiaron | `pintar_b.html` (las dos copias) | `__matricesTodas` (antes de abrir la página) |

- **Lo que se ponía peor con las horas** (medido con `rend/viajes.cjs`: doce zonas seguidas y de vuelta a la primera):
  - Los relieves de la luz no se soltaban **nunca** en el PC: cada sitio nuevo sumaba unos 100 a 200 MB. A la zona doce iban 2,2 GB de relieves y la página pesaba 3,8 GB. Ahora se sueltan los de los sitios de antes
    (`podarRelieves` en `assets.ts`, al viajar y cada segundo y medio): quedan entre 350 y 650 MB y la página en unos 2,3 GB. `__relSinPoda`.
  - Los cajones de la luz guardada llegaban al tope con medidas de otros sitios y desde ahí la luz volvía a armarse en cada cuadro. Ahora el que nadie miró en cuatro segundos deja su lugar (`hacerSitio` en `guardado_luz.ts`).
  - Lo demás no crece: lienzos vivos, sonidos abiertos (unos 130 MB) y lo leído de los cuerpos siguen a las láminas que hay.
- **El primer segundo de cada zona** (27 dic, segunda vuelta). Con la pantalla del viaje ya quitada quedaban de uno a cinco cuadros de 60 a 165 ms por llegada. Todo eso ahora pasa con la pantalla puesta (`irAZona` en
  `main.ts`, `__llegadaDeUna` lo de antes): se sigue pintando el mundo escondido hasta que lo que se ve tiene su relieve arriba (a lo sumo 1,5 s en el PC y 0,7 en el teléfono, `window.__llegada` dice cuánto fue), se pinta
  el HUD una vez debajo (`hudEscondido`: hornea sus piezas y forja el nombre de la zona y la misión, sin ratón ni teclas) y se arma el eco del lugar (`preparaLugar` en `mezcla.ts`, 40 a 60 ms, `__ecoAlLlegar`).
  - Ya jugando entra **una** franja de relieve por cuadro y no tres (`__subidaDeATres`): la fila de la tarjeta tiene sitio para una o dos, y la tercera esperaba 40 ms a que terminara de pintar.
  - A los 2,5 s de entrar a la partida el héroe se armaba dos veces seguidas (el calentamiento de `heroe_veraz.ts` le quitaba el cuerpo al que ya estaba en vuelo): un cuarto de segundo parado. `__calentarDoble`.
  - Medida: `LLEGADA=<prefijo> SOLO_LLEGADA=1 MIRA=juego/herramientas/rend/llegada_marca.js node juego/herramientas/rend/viajes.cjs <zonas> 4 <clase>` guarda el perfil de cada viaje y de su primer segundo y medio, y
    `llegada.py <perfil>` dice qué gasta cada cuadro largo. Cinco zonas, antes y ahora: cuadros de más de 100 ms 5 y 6 a 0, de más de 60 ms 17 y 13 a 7, el peor 165 a 95. El viaje dura 0,1 a 1,2 s más en la nube.
  - `exceso.py <perfil>` junta el 10 % de cuadros más largos de una pelea y dice qué funciones gastan de más en ellos.
- **En el teléfono** (`MOVIL=1` en `rend.cjs`: iPhone acostado; ahí no hay lote ni lienzos de la tarjeta para las láminas), la misma pelea de 53,8 a 32,3 ms por cuadro en la nube:
  - Con el tope de memoria lleno, `relDe` sumaba toda la memoria de láminas y relieves **por cada pieza dibujada**: un quinto del tiempo del juego. Se saca una vez por cuadro.
  - La luz de cada cuerpo (`medirLuz` en `escena.ts`) se lee directo y cada lectura cuesta unos 3 ms: había hasta catorce por cuadro. Van dos por cuadro como mucho, una cada seis cuadros si ese cuerpo ya tiene la suya, y se
    guarda por su lugar en la lámina (`lumPorLugar`).
  - Los dos lienzos del relieve no cambian de transformación si no cambió la del juego (`ponTransf` en `luz_gpu.ts`, `__relTransfVieja`).
- **Medidas** (alternando, pelea con 14 enemigos en la Grieta con el héroe al vuelo, 1920 x 1080, procesador de la nube): el hilo del juego de 27,3 a 16,3 ms por cuadro y el de la tarjeta de 18,7 a 10,9. Con la máquina
  sola: 11,3 y 6,3. En el pueblo 9,1 y 5,1. El pintor del héroe de 18,6 a 12 ms por pose. Una letra forjada nueva de 2 a 1 ms, y las cuatro medidas de un color de 118 a 22.
- **Que se vea igual**: `GPU=2 CONTRA=<bandera> t5720_relieve_lote.cjs <zonas>` (el mismo cuadro quieto con lo de antes y lo de ahora, punto por punto, con el relieve y el alto aparte), `t5730_matrices.cjs [clases]` (el
  héroe en 59 poses, 0 puntos distintos) y `t5731_letra.cjs` (960 letras, 0 distintas).
- **Trampas**: `bufferSubData` tumbaba el proceso de la tarjeta con el Mesa del laboratorio (va `bufferData` entero). Guardar la luz creando lienzos nuevos costaba más que no guardarla: van en cajones por medida que se
  reusan. Un lienzo que entra al lote y puede cambiar en el mismo cuadro se sube en el acto: el que no cambia más se marca con `__fijo` o `__rv`.
- **Flojo**: nadie lo midió en el PC de Rick ni en un iPhone (el laboratorio es Chromium: en Safari las proporciones cambian). El medidor F3 en una pelea con Cine dice dónde queda lo que falte.
