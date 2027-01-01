# El acto 3 en 3D (Yhuantl)

Solo se abre con `window.__acto3 = true` puesto **antes** de cargar la página (`BANDERAS=__acto3` en `banco.cjs`, `palanca.cjs` y `acto.cjs`). Sin la bandera el juego no se entera: ni la tierra está en `PLANOS` ni cambia el aviso del río. Las tierras se anotan en `mapas/acto3.ts`.

## El Muelle de Kesh (`a3_muelle`), plano en gris (31 dic 2026)

**La idea: el pueblo respira con el río.** 170 x 160 celdas. Todo se mide como se ve en pantalla, desde el centro de la plaza: `a` celdas a la derecha, `b` celdas hacia abajo (`cel(a, b)` y `pant(x, y)` en `muelle_forma.ts`). El río corre por `a`, de derecha a izquierda.

| archivo | qué tiene |
|---|---|
| `mundo3d/muelle_forma.ts` | **todas** las medidas: niveles, tablas (`TABLAS`), tierra (`suelo`), lecho, bultos, faroles, canoas. Mover algo es tocar acá |
| `mundo3d/mapas/a3_muelle.ts` | el plano: celdas, salida, lugares, gente, cofres |
| `mundo3d/guion_muelle.ts` | el agua, lo que flota, las canoas, y la obra en bultos grises (`obra`) |
| `mundo3d/nivel_agua.ts` | pieza común: `Asoma` (la del Pozo de los Nombres) y `Crecida` (sube y baja sin dejar a nadie encerrado). Sirve para las Inundadas y la Ciudad Hundida |

**El nivel.** Alto 0,45 (al llegar), medio −1,5 (`m3_ixel` entregada), bajo −3,4 (`m3_madre` entregada). Se pisa con hasta 0,5 de agua encima, al 60 % del paso. Para probar: `__rio = 'alto' | 'medio' | 'bajo'`, o `__muelle3.nivel('medio', true)` (sin el `true` corre el agua de verdad, 6 a 12 s). A quien se
queda donde ya no se puede estar el río lo levanta y lo deja en lo firme más cercano. La campana se entrega a Ixel, que está arriba de todo: el agua baja delante de ti y la vista va a mirarla.

| sitio | centro (a, b) | alto | qué hay |
|---|---|---|---|
| Barco de Oyá | −65, 4 (cubierta), −78, 4 (castillo) | 2,2 y 4,4 | entrada `barco`, marinero, palo de 22 con farol. Baja hasta 1,2 y toca fondo |
| Muelle largo | de −52, 4 a −10, 0 (46 de largo, 8 de ancho, cuatro quiebres) | 1,5, 0 y 1,6 | Oyá en −17, 1. De −21 a −41 está a la altura 0: es lo que se tapa |
| Plaza del Pulso | 0, 0 (radio 10,5) | 1,6 | tambor, baúl, Hald, Ysolde, piedra de viaje, entradas `centro` y `portal` |
| Terraza de Tlalli | 9, −19 | 2,4 | su casa y el jardín, la vieja que lee el agua en la punta izquierda |
| Ceiba | tronco −11, −39 | 3 a 10 | la subida lo rodea por delante, descanso a la izquierda (6,5), Ixel arriba en −8, −29 |
| El peñón | −51, −21 | 5,5 | entre los dos puentes de sogas (ceiba, peñón, castillo del barco) |
| Fragua flotante | 24, −7 | 0,95 | Jorun. Baja hasta 2,4 y toca fondo. Es el camino a la selva |
| Islote | 35, 8 (radio 6,5) | 1,4 | pescador, y las dos canoas |
| Orilla baja | 0, 23 | 1,2 | dos casas, la redera, la pescadora, el niño |
| Puerta de la selva | 74, −13 | 3,9 | la salida, dos raíces, los últimos faroles cada vez más separados |
| Bajos (medio) | −29, −10 | −1,2 | barro, amarras, nasas, un cofre en −41, −10, y la raíz que sube derecho al descanso |
| Rincón (bajo) | −23, 8 | −3 | cofre escondido. Hueco reservado en `p.extra.reservado` |

**Distancias** (celdas): del centro a la salida 71, de la plaza a los vecinos con encargo 5 a 21 menos Ixel (66), del barco a la plaza 68. De Oyá a Ixel 82 con el agua alta y 57 con la media: ese es el atajo.

**Probarlo.**
```
node juego/herramientas/acto3d/muelle_plano.mjs /tmp/x.json                    # sin navegador: qué se pisa en cada nivel, distancias, y que nadie quede encerrado (todas las celdas)
URL=http://127.0.0.1:<puerto>/ node juego/herramientas/acto3d/muelle_bot.cjs <alto|medio|bajo> /tmp/x.json     # camina de verdad: ida y vuelta a cada quien, las dos vueltas, las canoas, el agua que cambia con él encima
```

**Lo que le toca al que lo decore.**
- No tocar `TABLAS` ni `suelo` sin volver a correr las dos pruebas. Lo que se ponga encima de las tablas toma su altura solo (`p.extra.sobre`), pero **lo que va sobre la balsa y el barco se cuelga de su `Movil`** (en `obra`), porque sube y baja.
- `obra` se cambia entera, pieza por pieza, por lo tallado. Los `BULTOS` son lo que no se atraviesa. Al quitar los grises, bajar `A.sat` y `p.extra.gris` de `a3_muelle.ts` (sin `gris` planta el monte de siempre: antes hay que hacer la vegetación de la Selva).
- El agua ya es la viva (abajo, «El agua viva»). Sus colores están en `RIO` (`guion_muelle.ts`): hoy se ven apagados porque el tema en gris baja el color a un tercio (`A.sat`). Las casas de la orilla baja y los puestos están contra el agua para no tapar el camino: no moverlos al frente.
- Luz de amanecer con niebla, y que el farol del barco se lea desde la plaza (hoy no se ve: queda a 65 celdas).
- Cuerpos prestados: Oyá (yusra), Tlalli (lys), Jorun (brannoc), Ixel (odran), en `SUPLENTE` de `actores.ts`. Los nueve vecinos llevan en `de` quién es cada uno.
- Lo que dice `m3s_idolo` («el río cerrado», «el río está abierto») habla de cruzar el río: hoy no mueve el nivel. Decidirlo antes de escribir más.
- La llegada desde el Oasis tiene que usar la entrada `barco`. El viaje, la muerte y el portal, `centro` y `portal`.

## La Selva de Yhuantl (`a3_selva`), plano en gris (1 ene 2027)

**La idea: te cazan a ti, y se hablan con tambores.** 275 x 275 celdas giradas 45 grados: en pantalla es un rombo ancho. Se mide como el Muelle (`a` a la derecha, `b` hacia abajo, desde el medio del mapa). Se abre con `__acto3`.

**La ficha.** Qué decide: por dónde hacer ruido, y si pelea la cacería o le habla. Qué le cuesta: tocar se oye entero, lo deja quieto unos segundos y lo aparta del camino. Por qué volvería: ahora entiende lo que dicen, y el que entiende encuentra lo que los demás no ven.

| archivo | qué tiene |
|---|---|
| `mundo3d/selva_forma.ts` | **todas** las medidas: `CLAROS`, `SENDAS`, `RIO_L`, `VADOS`, `TABLAS` (las copas), `TOQUES`, `TAMBORES`, `POSTES`, `TRAMPAS`, `ARBOLES`. Mover algo es tocar acá |
| `mundo3d/mapas/a3_selva.ts` | el plano: celdas, cruces, salidas, lugares, cofres, quién caza |
| `mundo3d/guion_selva.ts` | el cruce de arriba y abajo, el agua, el ruido, las cuadrillas, los tambores, las trampas, la reja, el Grande y la obra en bultos (`obra`) |

**Tres alturas.** El suelo (0 a 1), las raíces y lomas (2 a 5) y las copas (7,4 a 9). A las copas se sube en tres sitios: la Loma del que Mira, la raíz de la Ceiba Madre y el Campamento. **Se pasa por arriba y por abajo del mismo sitio**: las celdas de un cruce son de los dos pisos y `cruce` abre y cierra
sus bordes según por dónde va el héroe. Lo usan él y los cazadores que salen arriba. Sirve para cualquier tierra con puentes sobre caminos (`p.extra.cruce`, `p.extra.tablas`).

**El ruido.** Correr, las hojas, el agua y los golpes suenan. La tierra pisada, las tablas y andar despacio, casi nada. `S.ruido` de 0 a 1, y se oye a 6 celdas más 44 por ruido. La cuadrilla de por ahí te va a la par entre las hojas (se ve la mata que se mueve), te sale adelante y, cuando está segura, suena el tambor más cercano.

**El idioma** (no se explica nunca en pantalla). L es largo y C corto.

| toque | golpes | cuándo lo tocan ellos | qué hacen todos |
|---|---|---|---|
| un hombre | C C C L | cuando te ven | corren a donde suena |
| agua | C L L C | cuando te ven en el río | corren al vado más cercano y esperan |
| una fiera | L L C C | cuando el Grande da su vuelta | se meten arriba. Si subes a las copas, ahí están |
| una luna | L C C L | cuando hace 32 s que nadie te oye, y la primera vez que llegas a los postes | se acuestan |

- Cada tambor es un tronco con dos bocas: por la ancha canta largo, por la angosta corto. Se le pega con el golpe de siempre parado de ese lado, o se toca la boca (sirve igual con el dedo). Cuatro golpes seguidos son un toque. Con uno tuyo corren **sin mirar dónde pisan**.
- Aprenderlo no pide oído: cuando suena un toque, en los postes de esa figura las cuatro marcas tiemblan una por una, y la llama del tambor se estira largo o corto.
- El mismo toque dos veces antes de 45 s no se lo creen: vienen a ver quién es. «Viene el grande» lo trae de verdad. Cuatro golpes sin sentido traen a una cuadrilla.
- **El Gran Tambor** pide el latido de la plaza del Muelle: L C, L C. **Al que decore el Muelle**: ese latido ya suena ahí (dos golpes y una pausa, `guion_muelle.ts`), tiene que oírse fuerte y débil, y conviene tallarlo en el tambor de la plaza con las mismas marcas de los postes. Con cualquier otra cosa la reja de raíces se abre
  igual, pero para que salgan los cinco guardias. Viniendo del Manglar cede sola.

**Las trampas** (cinco lazos, cinco fosos, dos troncos) agarran al héroe, a las bestias, al que te persigue y al que corre por un toque tuyo. Ellos, si están tranquilos, las esquivan. El lazo te cuelga 3 s y se corta pegando.

**Atajos de un lado**: el tronco seco de la ribera (se empuja desde el lado de la Ceiba: de Los Colgados al Claro que Cede, de 206 a 128 celdas), la escala enrollada de lo alto, y la reja. Los rincones son El Último Farol, Las Hamacas, La Flor que Espera, La Piedra Mojada, El Remanso y lo alto de las copas.

**Probarlo.**
```
node juego/herramientas/acto3d/selva_plano.mjs /tmp/x.json [a2_dunas]          # sin navegador: revisa, celdas que se pisan, distancias, nadie encerrado
python3 juego/herramientas/acto3d/selva_lamina.py /tmp/x.json /tmp/plano.png   # el plano visto de arriba con sus nombres
URL=... node juego/herramientas/acto3d/selva_bot.cjs <camina|idioma|idioma_bien> /tmp/x.json    # camina todo por arriba y por abajo; toca los tambores a golpes, cae en las trampas, abre la reja mal y bien
URL=... SEMILLA=7 node juego/herramientas/acto3d/selva_cruza.cjs <con|sin> /tmp/x.json          # cruzarla peleando, con idioma y sin él
```
A mano: `__selva3.cuad()` dice qué hace cada cuadrilla, `__selva3.toque('agua')` la manda sin tambor. `__selvaSorda` nadie te oye, `__sinTrampas`, `__sinVistazos`.

**Lo medido.** Se pisan 21 637 celdas abajo y 948 en las copas (las Dunas, 20 576), con tres semillas y nada suelto. El bot llega a los 31 sitios en 404 s (1 939 celdas) sin trabarse, del Muelle a la reja corriendo sin nadie son 64 s (310 celdas), y de 260 celdas al azar se sale siempre.
Cruzarla peleando, con dos semillas: **sin idioma** 82 y 116 s, con 9 y 49 s de pelea y 0 y 10 pociones. **Con idioma** 106 y 128 s, con 7 y 27 s de pelea y 0 y 1 pociones: se tarda más (hay que ir a los tambores) y se sangra mucho menos. La arcanista del laboratorio es de nivel 30 y la tierra de 23.
«Al río» vacía la selva en unos 28 s (las seis cuadrillas). Llamarlos al tambor del Claro que Cede tumba entre 5 y 13 en los fosos y mata entre 3 y 8. En Los Colgados y en la Cuesta caen 1 o 2: los lazos y el tronco pesan menos que los fosos, falta ponerlos mejor. El guion cuesta de 0,15 a 0,5 ms por cuadro en el banco.

**Lo que le toca al que la decore.**
- No tocar `CLAROS`, `SENDAS`, `TABLAS` ni `RIO_L` sin volver a correr las pruebas.
- **Los árboles**: `ARBOLES` ya trae sitio, especie (los nombres de `crece_selva.ts`), alto y radio del tronco. **Los tres que mandan** son la Ceiba Madre (20, -9, tronco de 6,6 de radio y 46 de alto), el matapalo de la Loma (-83, -66, 34 de alto) y el matapalo del Gran Tambor (139, -44, 36 de alto). En el guion son
  troncos cortados (`obra`, «los árboles que irían»). `p.extra.selva` todavía no se pide: al pedirlo se quitan `gris` y las matas de bulto, y las copas tienen que abrirse donde tapan (el nido de la ceiba queda detrás del tronco, y las pasarelas a 9 de alto).
- Las matas grises de la orilla van puestas bajas del lado de la cámara y altas atrás. Lo que se mueve cuando anda un cazador son doce matas sueltas (`MATAS`): tienen que ser iguales a las quietas.
- Los postes se leen de frente: nada delante. La figura y las marcas van talladas, y que tiemblen soltando polvo. El mismo par de marcas está en las bocas de cada tambor.
- Que se vea lo que se llevaron en el Campamento (`RESTOS`): remos, un farol, la cuerda de una campana. En la Playa, la canoa del Muelle.
- **El sonido**: hoy el golpe es `jefe_tambor` a dos tonos y `madera`. Hace falta un tambor grabado con dos voces claras. Nadie lo ha oído.
- Cuerpos prestados (`SUPLENTE` en `actores.ts`): cazacabezas de bandido, jabalí de lobo (el Grande, al doble), diablillo de sátiro. Los cazacabezas necesitan colgar de un pie, dormir en hamaca, correr agachados y tocar.
- Haces de luz en los claros, el resto en sombra verde. El agua tiene `copas: 0.4`. La Garganta pide el salto de verdad (hoy es una sábana gris) y `uRemo` donde cae.
- La dureza (`nivel3d.ts`) está puesta a ojo: medirla con `sim.mjs`.

## El agua viva (1 ene 2027)

Una sola agua para todo el juego: `mundo3d/agua3d.ts`. Río, ojo, pozo, laguna o arroyo son `AguaViva` con otros números, y los charcos del suelo leen las mismas ondas. `__aguaVieja = true` antes de cargar deja la de antes en todas partes.

| pieza | qué hace |
|---|---|
| `Corriente` | Por dónde corre, sacado del plano: se resuelve una presión de una punta a la otra (por lo hondo pasa más), cada palo la parte, la arremolina y deja estela, cada casco hace espuma adelante y atrás. Queda en una lámina: rumbo, espuma y lecho. Al cambiar el nivel se rehace sola, de a pedazos |
| `Ondas` | La grilla que anda con el héroe (256 puntos en 40 celdas, 128 en 30 en el teléfono). Dos pasadas: lo que se lleva la corriente y la ola. Rebota en orillas y pilotes. En la misma lámina viajan la sangre y la espuma. **No juntar las dos pasadas**: mezcladas, la ola crece sola hasta llenar la pantalla |
| `AguaViva` | La superficie: dobla y tiñe lo de abajo por metros de agua, redes de sol, reflejo en pantalla más cada fuego uno por uno, espuma, bruma, costra de hielo, rayo, lluvia, y el mismo contorno de todo. También: a quién moja, a quién frena y empuja, y su voz (la grabación `rio` de siempre, más aguda y fuerte donde corre) |
| `Charcos3D` | En cada tierra: cambia la laguna dibujada con celdas de agua por agua viva (si baja de un lado a otro, corre: el arroyo del Páramo) y hace ondas en los charcos que se pisan |
| `materia.ts`, `suelo.ts` | `mojaDe`: lo mojado que se seca de arriba abajo, el verdín hasta donde llega el agua alta, la raya clara, los charcos que quedan al bajar y los hilos que llegan antes al subir. `uMojaY` en los cuerpos: hasta dónde le llegó |

**Ponerle agua a una tierra nueva:**
1. En el guion: `const ag = new AguaViva(M, { x0, z0, x1, z1, nivel, ola, bebe, turbia, espeso })`. El terreno que sube la corta solo. `bebe` es lo que cada celda de agua se come del rojo, verde y azul, `turbia` el color que pone, `espeso` cuánto barro lleva (0,14 clara, 0,62 río).
2. Si corre: `marco` (un rectángulo girado a lo largo del río), `rio: { v, sentido }` y `solidos: () => [...]` con cada palo (`r`) y cada casco (`l`, `r`, `c`, `s`).
3. Para subirla o bajarla: `ag.nivel = y` en cada cuadro. Quien tenga que enterarse, `ag.escucha((y, velocidad) => ...)`. Lo que se pisa lo decide `Crecida` (`nivel_agua.ts`), no el agua.
4. Para preguntarle o tocarla: `ag.hondo(x, z)`, `ag.corre(x, z)`, `ag.anillo(x, z, fuerza)`, `ag.vapor`, `ag.rayo`, y `ag.ondas.tinta(x, z, r, f)` (sangre si `f` es más que 0, espuma si es menos). Los poderes, la sangre y el hielo ya se enteran solos.
5. Un techo de hojas encima: `copas` de 0 a 1 (el cielo se ve por los huecos). Niebla a ras: `bruma`. Un desagüe: `ag.u.uRemo.value.set(x, z, radio, fuerza)`. Y correr `agua.cjs movil` y `agua.cjs pc`.

**Lo que cuesta.** Un iPhone 14 Pro acostado pinta 838 x 392 puntos y una pantalla de 1920, 962 x 502. Por punto de agua, en el teléfono son unas 33 lecturas y 800 cuentas (la de antes, 13 lecturas y 1200 cuentas, casi todo ruido calculado): con la pantalla entera de agua, cerca de 1 ms en un A15, **calculado y no medido en un aparato**. En la tarjeta de mentira da lo mismo que la de antes. La grilla de ondas es nada al lado de eso, y duerme si nadie toca el agua. En PC, tres niveles: el rayo del reflejo da 16 pasos, o 30 con potencia.

**Trampas.** La altura del agua y la del terreno no alcanzan para saber si alguien está mojado: se mira dónde está su cuerpo (el que vuela o va en canoa no la toca). El aire de la tierra hay que quitárselo al fondo y ponérselo al final, si no el agua queda recortada entre la niebla. En tierras cerradas el cielo casi no se ve (`A.espejo`). Lo que se pierde en lo negro se dice con `negro`. Las pruebas que corren sin pintar no mueven las ondas: `__ondas3d = true` si hacen falta.

**Falta.** Verla en un iPhone y en una tarjeta de verdad, y que alguien la oiga. Los objetos que caen del botín todavía no salpican (los cuerpos y los pedazos sí). El techo de hojas (`copas`) está hecho y nadie lo usa aún: es para la Selva. La acequia del Oasis y el agua de las películas (`cine_rio.ts`) siguen con lo suyo.

## Los árboles que crecen (1 ene 2027)

Un árbol ya no se copia ni se tuerce al azar: se siembra y crece. Sirve para la Selva y cambió de dibujo (no de mapa) el Bosque, el Páramo, el Refugio y el Camposanto. `__arbolesViejos = true` antes de cargar deja los de antes.

| archivo | qué tiene |
|---|---|
| `crece3d.ts` | `Planta`: cada año cada yema mira cuánta luz le llega (cada nudo da sombra a lo de abajo), el tronco reparte la savia, la rama dobla hacia el claro, rodea lo que estorba (`estorbo`), cede con lo que carga (`cede`) y la ramita que no rinde se cae y deja su muñón (`cansa`). Después `vara` (corteza), `ramita` (una línea que la tarjeta pone de cara), `hoja`, `raiz` (se sube a lo que encuentra: `agarra`), `nudo`, `astillas` |
| `crece_secos.ts` | los muertos del acto 1: `seco`, `pinoSeco`, `abedulSeco`, `rotoSeco`, `raigonSeco`, `robleSogas`. `arbol()`, `pino()`... de siempre los llaman solos |
| `crece_selva.ts` | `ceiba`, `matapalo`, `caido` (el que rebrotó), `yarumo`, `helechon`, `arbolon` (el muro), `arbusto`, y a los pies `helechoSelva`, `hojaGrande`, `hongos`, `orquidea`, `hojarasca` |
| `selva3d.ts` | `plantaSelva`: lo que pide `p.extra.selva` en el plano (`ObraSelva`), con distancia natural (`riega`, Poisson), el dosel, el polen y el vapor |
| `lianas3d.ts`, `copas3d.ts` | las sogas con resortes (se apartan, bailan con un golpe, el fuego las corta) y lo que los árboles sienten: golpes, hojas que caen, la cicatriz del rayo |
| `crece_glsl.ts` | en la tarjeta: las ráfagas (la punta llega tarde y las hojas tiemblan cuando ya pasó), la copa que se abre, la hoja quemada que se encoge |

**Pedir un árbol nuevo, en cinco renglones:**
1. En el plano: `p.extra.selva = { arboles: [{ que: 'ceiba', x, y, alto, giro, sem }], piedras: [[x, y, talla]], bloques: [[x, y, medioAncho, medioFondo, alto, giro]], soles: [[x, y, radio]], orquideas: [[x, y, alto]] }`. Las celdas del tronco van en `BORDE`: el árbol no cierra el paso solo.
2. Una especie nueva: el tronco con `P.eje(línea, -1, [alturas donde echa ramas])`, `P.corona(nudo, cuántos brazos, ángulo, rumbo)` y `P.crece()`. La forma de la copa es la función `luz(x, y, z)`: crece donde da más de 0.
3. `P.grueso(pie, punta); P.cede(k); viste(m, P, {...}); follaje(m, P, R, { n, l, w, C, centro })` y las raíces con `raiz`. `m.fuste` si el rayo lo puede marcar, `m.ramas` si de él cuelga algo.
4. Ponerla en `MUESTRAS` y mirarla en letras, sin navegador: `VE=ceiba node juego/herramientas/acto3d/arboles.mjs pc` (también dice triángulos, ancho y si cuelga algo).
5. Verla en su sitio: `zona=a3_claro` en el banco (`mapas/a3_claro.ts`, solo del taller, con la luz de la Selva en `LUZ_SELVA`), y `arboles.cjs pc` y `movil` (que el mapa del acto 1 sea el mismo, que el héroe se vea en todas partes, que el fuego, el hielo, el rayo, los golpes y el paso les hagan algo, y cuánto cuesta).

**La copa que se abre.** Las hojas que cuelgan sobre un suelo más cerca de uno que el héroe, dentro de un óvalo (`abre`, en puntos), se corren y se pliegan a su ramita, y la ramita se afina hasta desaparecer. Lo mismo, más chico, alrededor de cada enemigo. **La sombra no se entera**: el piso sigue con su luz de hojas y los haces siguen en su lugar, por eso no se nota. El tronco no se pliega: para él sigue la ventana de siempre.

**El dosel.** La cámara va por debajo de las copas más altas. Esas no se dibujan nunca (`layers 3`), pero tiran su sombra de ramas y hojas de verdad, y de ahí salen los haces. Se abre donde el plano pone `soles`. Cuidado con `niebla.luna`: con mucho aire al sol no se ven haces, se ve todo blanco. Lo que da los haces es que haya poca luz y en pocos sitios. `A.largoAire` (luz.ts) dice cuántas celdas de aire se miran: con 16 en vez de 26 los haces salen más finos.

**Lo que cuesta** (banco, cuatro sitios por tierra, tarjeta de mentira; miles de triángulos y llamadas por cuadro con sombras):

| | antes | ahora |
|---|---|---|
| Bosque, teléfono | 951 mil, 314 (el peor sitio 1.127 mil) | 613 mil, 273 (764 mil) |
| Páramo, teléfono | 743 mil, 323 | 719 mil, 320 |
| El claro de la Selva, teléfono | | 420 mil, 183 |
| Bosque, PC | 2.746 mil, 747 | 1.575 mil, 624 |
| Páramo, PC | 1.920 mil, 796 | 1.832 mil, 791 |
| El claro de la Selva, PC | | 1.621 mil, 644 |

Los milisegundos del cuadro, esperando a la tarjeta de mentira, quedan iguales o menores (teléfono: Bosque de 418 a 370, Páramo de 370 a 392, el claro 329). `limites.cjs movil 1`: todo cabe (9 atributos de 16, 4 texturas por programa).
Crecer todo lo de una tierra: unos 0,3 s en esta máquina (17 moldes del acto 1, o la Selva entera con sus 300 plantados). En `vestirBosque` y `vestirMonte`, los árboles a más de 7 celdas de lo que se pisa ya no entran en la sombra de los faroles (solo en la de la luna): de ahí sale casi todo lo que se ganó.

**Trampas.** `ramita` y `hoja` solo se ven con el material de `Repite` (arboleda3d.ts): un molde con ellas no va por `sumarMoldes`, va por `plantaUno`. `cansa` alto mata brazos enteros y la copa se queda en un mechón: 0,03 a 0,05. `cede` se calcula con lo grueso que es el pie (`P.base`). Lo que cuelga de un árbol sale de `arbolDeAntes(..., true)`, que solo mide: no cambiarle el azar. El alto de cada molde es el de antes porque de él dependen los que se plantan alrededor.

**Falta.** Verlo en un iPhone y en una tarjeta de verdad. El crujido de la rama y el roce de las hojas (nadie les puso sonido). Las cuevas y el Nido pueden usar `raiz` y las lianas tal cual.
