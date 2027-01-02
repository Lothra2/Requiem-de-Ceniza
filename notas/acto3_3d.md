# El acto 3 en 3D (Yhuantl)

**Abierto para todos desde el 1 de enero de 2027: el Muelle, la Selva y las Cavernas Inundadas, y desde el 2 el Nido de la Araña** (ver «Se abre Yhuantl», al final). Las tierras se anotan en `mapas/acto3.ts`, una fila por tierra, y de esa lista sale todo: qué se pisa, a dónde se viaja y qué bocas están cerradas. La que todavía se levanta lleva `gris: true` en su fila y solo se pisa con
`window.__acto3 = true`, puesto **antes** de cargar la página (`BANDERAS=__acto3` en `banco.cjs`, `palanca.cjs` y `acto.cjs`). `window.__sinActo3 = true` quita el acto entero: la partida que ya estuvo allá abre en Sahrim y no pierde nada.

## El Muelle de Kesh (`a3_muelle`), vestido (1 ene 2027)

**La idea: el pueblo respira con el río.** 170 x 160 celdas. Todo se mide como se ve en pantalla, desde el centro de la plaza: `a` celdas a la derecha, `b` celdas hacia abajo (`cel(a, b)` y `pant(x, y)` en `muelle_forma.ts`). El río corre por `a`, de derecha a izquierda.

| archivo | qué tiene |
|---|---|
| `mundo3d/muelle_forma.ts` | **todas** las medidas: niveles, tablas (`TABLAS`), tierra (`suelo`), lecho, bultos, faroles, canoas. Mover algo es tocar acá |
| `mundo3d/mapas/a3_muelle.ts` | el plano: celdas, salida, lugares, gente, cofres |
| `mundo3d/guion_muelle.ts` | el agua, el latido del tambor (`PULSO`), lo que flota, las canoas |
| `mundo3d/muelle_obras.ts` | las manos de ellos: `Ribera` (el cantero del pueblo: `tabla`, `palo`, `trapo`, `red`, `pez`, `nasa`, `farol`...), las tablas una por una (`entabla`), la plaza, el `Tambor`, los puentes que se mecen (`Puente`, `cede`), el `casco` a tracas, el barco, la fragua y su rueda, y `Titere` (una cosa de pocas piezas que se mueve a mano en una sola malla) |
| `mundo3d/muelle_lugares.ts` | cada lugar con lo suyo, los faroles, el pueblo hundido (`bajos`), la ceiba (`ceibaKesh`), el monte que se pide (`monteDe`) y lo alto que tapa (`tapan`) |
| `mundo3d/muelle_vida.ts` | las garzas, los peces, el humo, el hierro que silba, la rueda, el perro, y el halo del farol del barco |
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

**Cómo quedó vestido.** Madera gris de vivir en el agua, tabla por tabla, ninguna derecha, y de tanto en tanto una nueva. Lo que se repite en todo el pueblo: **la raya de la última crecida** (`RAYA`, 3,05 de alto) está a la misma altura en cada poste, cada casa, cada farol y en el tambor. Cada lugar tiene una idea:

| lugar | qué se ve |
|---|---|
| El barco de Oyá | casco de tres maderas con sus remiendos clavados, el ojo de la proa abierto, la vela recogida a las apuradas, siete cabos (cuatro tirantes y tres cortados, los que cuenta el marinero), y al lado de la planchada el baúl amarrado, la estera y la jaula abierta: lista para irse, con musgo encima. Se mece (`VAIVEN`) y el que va arriba se mece con él |
| El farol del palo | cuelga a 7 celdas de la cubierta. Cuando queda fuera de la vista su halo asoma por el borde del lado donde está (`Halo`), más borroso cuanto más lejos: desde la plaza se ve río abajo entre la niebla |
| La Plaza del Pulso | aros de tablas alrededor del tambor, como las ondas de un golpe. El tambor es un tronco tallado (agua abajo, trenza arriba) con el cuero de las manos de todos y las cuatro marcas de los postes de la Selva. Late solo: largo, corto, largo, corto y una pausa (4,9 s). Con cada golpe el cuero se hunde, su marca salta, el agua se abre en un aro alrededor de la plaza y los faroles bajan un punto. Nadie lo explica |
| El Muelle Largo | la mitad hundida se ve por debajo del agua, entre dos hileras de palos con trapos y calabazas. Tres puestos: pescado, redes, y lo que trae el río (se guarda por si viene el dueño) |
| La Ceiba y la terraza de Ixel | los papeles escritos en sogas por toda la subida, los escalones de tronco, las raíces que bajan por la falda, y arriba el río entero dibujado en una hoja clavada al tronco |
| La casa de Tlalli | el alero con manojos colgados, las tinajas, y dos canteros tejidos con cinco remedios |
| La vara de la vieja | nueve rayas, la tercera en rojo: con el agua alta el río toca la tercera |
| La fragua flotante | la corriente mueve una rueda y la rueda le baja el hierro: se calienta, entra al río, silba, echa vapor y sale negro, cada 11 s |
| El Peñón | un árbol seco con un barquito por cada barco que no volvió. Uno está sin pintar |
| La Orilla Baja | las casas de los que no tienen barco: el techo es el barco que tuvieron, boca abajo, con el ojo pintado cerrado. La ropa tendida, la red que se remienda, la olla para las dos casas, la flota de corteza del niño |
| La Puerta de la Selva | dos raíces que se juntan arriba, los faroles cada vez más separados, el último apagado con la pértiga apoyada, y nueve pares de sandalias: el que entra, entra descalzo para no sonar. Tres ya crían musgo |
| Con el agua media | el muelle viejo en tocones, las amarras con sus sogas, la canoa enterrada, los techos del pueblo de antes hasta el alero, y el primer escalón de piedra |
| Con la baja | las casas enteras con la puerta en el barro, los cuatro escalones de piedra que no son de ellos y siguen bajando en la poza, y lo que la gente perdió, regado y chato para poder pasar por encima |

**La luz** (`LUZ_MUELLE` en `a3_muelle.ts`): amanecer, el sol bajo de costado y un punto de frente, sombra azul, niebla baja. `A.niebla.abre` (nuevo en `luz.ts`, sirve para cualquier tierra) abre la niebla a esas celdas del héroe. Al bajar el río la niebla se adelgaza sola.

**Lo que cuesta** (banco, ocho sitios, tarjeta de mentira, media de ocho cuadros; miles de triángulos y llamadas con sombras):

| | el Muelle | el Oasis |
|---|---|---|
| teléfono | 314 mil, 166 (el peor cuadro 439 mil, 284) | 331 mil, 143 (608 mil, 243) |
| PC | 1.156 mil, 520 (1.463 mil, 668) | |

Menos triángulos que el Oasis y un 16 % más de llamadas: son las cosas que se mueven solas (barco, balsa, puentes, rueda, garzas, peces). El guion cuesta de 0,3 a 0,8 ms por cuadro en el banco. `limites.cjs movil` con `ZONAS=a3_muelle`: todo cabe.

**Lo probado vestido** (1 ene): `muelle_plano.mjs` (3 178, 3 731 y 4 478 celdas, nadie encerrado al cambiar el agua) y `muelle_bot.cjs` en los tres niveles, sin trabas. El héroe en 34 sitios al azar: contraste medio de 48 puntos sobre 255 contra lo que tiene detrás, el menor 29 (en la cubierta, al lado del farol). Detrás de las casas, la fragua y los puestos se abre la ventana. Lo que vive, contado con `banco.cjs`: el tambor a tiempo, el perro que va y viene y se saluda con Thor, las garzas que se mudan de palo, los peces que se abren, el hierro cada 11 s.

**Lo que se aprendió.**
- `M.tapaMas(x, y, z)` no pregunta si ahí hay algo: pregunta si algo **tapa al que está parado ahí**. Hay que andar del héroe a la cámara (`tapan`).
- Lo que queda a menos de 6 celdas de la orilla de uno, con el agua baja, **no se ve nunca**: lo tapa la orilla. El pueblo hundido va del lado de allá o del lado del islote (`CASAS_HONDAS`, `ESCALONES`).
- La niebla con mucho sol adentro (`luna` 0,2 con `den` 0,05) deja el agua blanca. Con 0,026 y 0,1 el río es verde té y las tablas hundidas se leen. Lo que vive bajo el agua nace más claro (el verdín y lo mojado lo apagan).
- La pintura de paja repite: cada manojo lleva su propio `corre`, o el techo parece una canasta.
- Lo menudo no tira sombra en el teléfono (`menudo`), y `p.extra.selva.lado` pide el monte en trozos más grandes: menos llamadas.
- `muelle_mira.cjs` saca varios sitios en una lámina y dice cuánto se lee el héroe y cuánto cuesta (`AZAR=30` prueba sitios al azar, `REC` recorta a tamaño real).

**Lo que le toca al que siga.**
- No tocar `TABLAS` ni `suelo` sin volver a correr las dos pruebas. Lo que se ponga encima de las tablas toma su altura solo (`p.extra.sobre`), pero **lo que va sobre la balsa y el barco va en su molde** (`balsa`, `barco`), porque sube y baja. Los `BULTOS` y `HONDOS` son lo que no se atraviesa. Las casas de la orilla baja y los puestos están contra el agua para no tapar el camino.
- Cuerpos prestados: Oyá (yusra), Tlalli (lys), Jorun (brannoc), Ixel (odran), en `SUPLENTE` de `actores.ts`. Los nueve vecinos llevan en `de` quién es cada uno.
- Lo que dice `m3s_idolo` («el río cerrado», «el río está abierto») habla de **cruzar**, no del nivel, y desde el 1 de enero el agua obedece sin cambiar una letra: si el ojo se lo queda Oyá, la tribu cierra el río (flechas con trapo rojo en la soga, y las dos canoas no cruzan: a la Selva se va por las tablas). Si vuelve al ídolo, las canoas siguen cruzando (`cerrado` en `canoa`, `guion_muelle.ts`).
- La llegada desde el Oasis tiene que usar la entrada `barco`. El viaje, la muerte y el portal, `centro` y `portal`.
- **Falta.** Los cuerpos propios (cada vecino hace lo suyo con los gestos de su cuerpo prestado: el pescador, el marinero y el cargador solo esperan o caminan). Verla en un iPhone y en una tarjeta de verdad, y que alguien oiga el tambor, el hierro y el crujido del barco (son sonidos que ya estaban, con otro tono). La vista abierta desde lo alto de la ceiba no se retrató con el pueblo vestido: el banco no abre la vista.

## La Selva de Yhuantl (`a3_selva`), vestida (1 ene 2027)

**La idea: te cazan a ti, y se hablan con tambores.** 275 x 275 celdas giradas 45 grados: en pantalla es un rombo ancho. Se mide como el Muelle (`a` a la derecha, `b` hacia abajo, desde el medio del mapa). Se abre con `__acto3`.

**La ficha.** Qué decide: por dónde hacer ruido, y si pelea la cacería o le habla. Qué le cuesta: tocar se oye entero, lo deja quieto unos segundos y lo aparta del camino. Por qué volvería: ahora entiende lo que dicen, y el que entiende encuentra lo que los demás no ven.

| archivo | qué tiene |
|---|---|
| `mundo3d/selva_forma.ts` | **todas** las medidas: `CLAROS`, `SENDAS`, `RIO_L`, `VADOS`, `TABLAS` (las copas), `TOQUES`, `TAMBORES`, `POSTES`, `TRAMPAS`, `ARBOLES`. Mover algo es tocar acá |
| `mundo3d/mapas/a3_selva.ts` | el plano: celdas, cruces, salidas, lugares, cofres, quién caza |
| `mundo3d/guion_selva.ts` | el cruce de arriba y abajo, el agua, el ruido, las cuadrillas, los tambores, las trampas, la reja, el Grande |
| `mundo3d/selva_obras.ts` | lo tallado: `Obrero` (un cantero puesto en un sitio: `u` a la derecha, `y` arriba, `d` hacia uno), `poste`, `tronco` (el tambor) y su `Parche` (el cuero que se hunde), las pasarelas que se mecen (`Colgante`, `cede`), nidos, rampas, trampas, la reja, la `ceibaMadre`, y qué monte se pide (`selvaDe`, `ORILLAS`, `RALO`) |
| `mundo3d/selva_lugares.ts` | cada lugar con lo suyo, en el orden del mapa. Las cosas van con `orilla(claro, grados, fuera)`: el borde de ese claro en ese rumbo |
| `mundo3d/selva_vida.ts` | mariposas, hormigas, monos, ranas, luciérnagas, y los pájaros que salen de donde empezaron a cazarte |
| `herramientas/acto3d/suelos_selva.py` | barro rojo, tierra roja pisada, el cuero (abajo, con manos) y la talla (seis frisos con signos propios) |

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
- **El Gran Tambor** pide el latido de la plaza del Muelle: L C, L C. Ese latido suena ahí, fuerte y débil, y está tallado en el tambor de la plaza con las mismas marcas de los postes (`Tambor`, `PULSO` en `muelle_obras.ts`). Con cualquier otra cosa la reja de raíces se abre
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

**Cómo quedó vestida.** El monte es el del claro (`p.extra.selva`), con la misma luz (`LUZ_SELVA`, ahora en `a3_selva.ts`). Donde hay hoja caída, suena, y donde la tierra roja está pelada, no: el piso dice por dónde se anda callado. Cada lugar tiene una idea:

| lugar | qué se ve |
|---|---|
| El Claro de los Postes y los otros once postes | un tronco con la cara quemada, la figura y las cuatro marcas en hueso. Cada uno tiene su sol, y cuando suena lo suyo la marca tiembla y suelta polvo |
| los tambores | un tronco doblado como un cuerno: a la izquierda la boca ancha con una barra, a la derecha la angosta con un punto (las mismas marcas). El cuero se hunde de verdad y salta el polvo |
| El Último Farol | tres faroles apagados por el camino y el último prendido en el suelo. De ahí sale un rastro de arrastre, una bota, y dos ojos de cal en un tronco |
| Los Colgados | la viga con sus tres sogas vacías y la cuarta, las botas y la mancha debajo, y seis envueltos en hojas en la orilla |
| La Playa de la Canoa | la canoa chica con su garza de juguete, el remo mordido, y pisadas de niño que entran al monte y no vuelven |
| La Loma del que Mira | la hierba aplastada con la forma de uno, el biombo con rendijas y la silla en el árbol. Parado ahí la vista se abre |
| Las Hamacas | doce que se mecen y echan vaho, una de niño con su muñeca |
| El Camino de las Copas | tablones cosidos uno por uno. Se hunden donde pisas y siguen meciéndose (lo que se ve y lo que se pisa son la misma cuenta, `cede`) |
| La Ceiba Madre | ocho raíces como paredes, el cuarto de las ofrendas con sus máscaras, las trenzas que cuelgan, y raíces a ras que cruzan el claro y dicen hacia dónde queda |
| La Cuesta de los Troncos | la cama de donde cuelga el que rueda, los surcos, la pila que espera turno |
| El Claro que Cede | el rastrillo de ramitas y el canasto: alguien empareja las hojas |
| El Ídolo Tuerto | el ojo de jade mira al río, el otro es un hueco con una soga y un gancho de hierro. Alrededor, trece figuritas de espaldas que se tapan los ojos |
| El Campamento Vacío | tres chozas sobre zancos, y lo del Muelle ordenado: remos y faroles por tamaño, ocho pares de botas del más grande al más chico, el badajo de la campana de la entrada |
| El Gran Tambor | un cuero entre dos árboles con las manos de todos, y dos marcas gastadas de tanto golpe |
| La Flor que Espera | un capullo cerrado. A siete celdas se abre y suelta polen |
| La Piedra Mojada, El Remanso, Los Bambúes | la piedra negra con su espiral y el agua que le baja; ropa doblada y pisadas que entran al agua; cañas que se rozan y silban |
| La Hondonada de los Hilos, La Garganta, Donde Duerme el Grande | telas y un tambor de ellos envuelto en seda, con calaveras para no pasar; la peña y el salto; los huesos en fila, del más chico al más largo |

**Lo que se aprendió (sirve para otra tierra grande).**
- `p.extra.selva` en una tierra grande pide `anda` (a qué altura se anda, o NaN), `agua`, `hojas` y `ralo`. Los árboles que solo piden un tamaño (`talla`) comparten molde, y las lianas van por trozos.
- **El techo.** Lo que está más cerca de uno que el que juega no pasa de cierta altura: `abreCopas.uTecho` (los árboles que crecen) y `comunes.uCorta` (todas las piezas). 7,5 celdas en el suelo y 0,8 arriba de las copas, donde la ceiba tapaba el nido. La sombra sigue entera. Las pone el guion y las apaga al salir.
- Lo alto que no es árbol (chozas, nidos, pasarelas, el cuero grande) se le dice al motor en `tapan()`, si no la ventana no se abre y el héroe se pierde detrás.
- Las raíces que cruzan el claro de la ceiba (`RASTRERAS`) levantan la tierra con ellas (`lomo`, en `p.extra.altura`): se pisan, no se atraviesan.
- Con el sol directo en el aire se ve todo blanco: el dosel tiene que cubrir también el río. Los `soles` van uno por claro, de 3 celdas a lo sumo, y uno chico por cada cosa que hay que leer. (Así era la primera vuelta: ahora lo lleva el techo, abajo.)
- El agua con copas encima (`copas`) cuenta menos sol en el aire de arriba (`agua3d.ts`): antes las manchas de sol salían grises.
- `zona.lluvia` venía prendida del dato y relampagueaba de día: el guion la apaga.
- Lo que va en la orilla pide su sitio en `ORILLAS` o `RALO`: si no, el monte le crece encima.

**Lo que cuesta** (banco, ocho sitios, tarjeta de mentira; miles de triángulos y llamadas por cuadro con sombras):

(Esta tabla y la línea de abajo son de la primera vuelta. Con el techo, el peor de los doce lugares en PC hace 439.)

| | la Selva | el Bosque del acto 1 |
|---|---|---|
| teléfono | 353 mil, 202 (el peor 516 mil, 278) | 571 mil, 254 (712 mil, 300) |
| PC | 1.222 mil, 527 (el peor 1.386 mil, 592) | 1.387 mil, 510 (1.418 mil, 522) |

La selva entera se planta en 0,6 a 1,3 s en esta máquina. El sitio más caro de los retratados es La Flor que Espera (845 llamadas en PC): muchas copias de pocas matas por trozo.

**Lo probado vestida** (1 ene): el bot pasa entero (31 sitios, 1 939 celdas, nadie encerrado de 260, los cuatro toques, las trampas, la reja mal y bien), las mismas 21 637 y 948 celdas, el héroe se ve en 130 sitios al azar en PC y en teléfono (`arboles.cjs`, `SOLO=ve`, apuntado a `a3_selva`), y `limites.cjs movil` cabe en la Selva y en las 14 del acto 1.

### La luz de la Selva, compuesta (1 ene 2027, segunda vuelta)

Antes el sol salía de mil copas puestas al azar y manchaba todo igual, como tela de camuflaje. Ahora hay un **techo**: una lámina que no se ve nunca, quieta, que solo tira sombra. Dice dónde entra el sol y de ahí salen los haces. Un claro grande por lugar, uno chico por poste y por tambor, una mancha cada quince celdas que va diciendo por dónde sigue el camino, y todo lo demás en sombra tranquila. Lo menudo (las frondas y las rendijas) solo en el borde. `__selvaLuzVieja = true` antes de cargar deja la de antes entera.

| archivo | qué tiene |
|---|---|
| `mundo3d/selva_luz.ts` | `LUGARES` (los claros grandes: a, b, medio ancho, medio fondo, giro y a qué altura tiene que dar), `claros()` (suma los postes, los tambores, las manchas del camino y las rendijas), `Techo` (`en(x, y, z)` dice cuántas celdas faltan para el borde del sol, `toca` si la sombra de algo se va a ver, `sube` lo baja o lo sube), `CopaMadre` y `REBOTE` |
| `luz.ts` (`Ambiente`) | `rebote` (lo que rebota de donde da el sol, con una lámina de 128 que dice cuánto hay en cada sitio; lo que les llega siempre a los cuerpos, más a la ropa oscura que a la clara; y `calma`, que empareja el piso lejos de los claros), `filo` (la raya de un punto del lado del sol, en héroes y enemigos) y `brumaH` (a través de cuánta niebla se ve al héroe). Una tierra que no los pide queda igual que siempre |
| `mapas/a3_selva.ts` | `LUZ_2`: los números de la luz |
| `selva3d.ts` | con `p.extra.selva.techo`, las sombras van aparte y en trozos grandes: los árboles tiran solo la de su tronco y sus ramas, y nada que esté en la sombra tira sombra |

**Mover un claro** es cambiar su renglón en `LUGARES`. Un rayo de sol pasa por el mismo punto del techo a cualquier altura: por eso lo que está en alto (los nidos a 8 celdas) pide su claro con su altura, si no el sol le pasa por al lado. Las rendijas van largas en el plano del sol y del ojo (`RG`): así cada una se ve como una vara de luz en el aire y no como niebla.

**La Ceiba Madre, entera.** La primera vez que un héroe llega (se guarda en `d.visto3d`, opcional), la vista sube y se aleja dos segundos y medio y vuelve en uno. Con dar un paso, vuelve con él. La copa (`CopaMadre`: siete copas de las ceibas de siempre sobre sus brazos, oscuras por dentro) existe solo en ese momento, porque jugando no entra nunca en el cuadro, y el techo baja a 12 celdas para que ella quede a pleno sol sin que en el piso cambie nada. En el teléfono la vista se abre menos y sube más. `__otraVez` la repite, `__sinVistazos` la quita.

**Lo que se movía duro, corregido.** El tronco cae con su peso, rebota dos veces, salta en lo desparejo y al final la tierra lo frena. La escala y el puente se quedan meciendo un momento después del golpe, y la vista acompaña el pie de la escala (cae detrás del tronco y desde arriba no se veía). Las pasarelas se mecen solas con las ráfagas. Las ranas se agachan, saltan estiradas y salpican, y están en lo despejado de la orilla. Los pájaros son guacamayas: salen de a una de la copa, batiendo como locas, y después planean. Las hormigas son 24 y llevan pétalos de las ofrendas.

**Lo medido** (`claridad.cjs`, cuatro héroes en los doce lugares, PC). Entre paréntesis, el peor sitio. «Despega» es cuánto cambia el color de un lado al otro de la silueta.

| | claridad: Bosque | antes | ahora | contraste: Bosque | antes | ahora | despega: Bosque | antes | ahora |
|---|---|---|---|---|---|---|---|---|---|
| cazadora | 80 (66) | 92 (69) | 133 (125) | 53 (42) | 42 (35) | 46 (41) | 16 (12) | 15 (11) | 19 (14) |
| monje | 80 (64) | 90 (67) | 132 (124) | 57 (35) | 41 (34) | 46 (39) | 26 (19) | 22 (17) | 23 (15) |
| arcanista | 93 (78) | 106 (90) | 150 (141) | 54 (38) | 43 (31) | 44 (36) | 24 (18) | 24 (16) | 30 (23) |
| alquimista | 115 (105) | 126 (98) | 164 (153) | 46 (39) | 44 (39) | 45 (32) | 29 (17) | 20 (15) | 22 (17) |

La claridad de los cuatro queda por encima del promedio del Bosque en los doce lugares. El contraste todavía se queda corto en la tierra roja al sol con los de ropa clara o naranja (el alquimista en Los Postes 32 contra 39 y en el Gran Tambor 35, la arcanista en Los Postes y el Campamento, el monje en Los Postes por color): ellos brillan tanto como el piso. El cuadro entero pasó de 61 a 67 de claridad y lo negro de 3 % a 2 %. En 24 sitios al azar la cazadora da 119 (el peor 100).
**Que no titile** (`titila.cjs`, cuánto cambia la luz del piso por cuadro): en Los Postes, de 5,8 a 1,4, y los puntos que saltan de 10,6 % a 2,7 %. En Los Colgados sigue en 2,9: es el fuego del tambor.
**Lo que cuesta.** La Flor, de 834 llamadas a 362. El peor de los doce, 439 (el Bosque, 522). En el teléfono, de 125 a 222. Plantar la selva entera, 0,78 s (con el dosel de antes, 0,66). En el juego de verdad (`acto1.html`) el vistazo de la Ceiba abre la vista, sube, y con un paso vuelve en medio segundo.
**Lo pendiente que se corrió.** `arboles.cjs` con `SOLO=mapa`: el Bosque y el Páramo son el mismo mapa. `selva_cruza.cjs`, semilla 7: con idioma 111 s, 9 de pelea y ninguna poción. Sin él, 77 s, 8 de pelea y 1 poción. `selva_bot.cjs` camina todo (260 probados, nadie encerrado) y el idioma bien abre la reja.

**Pruebas.**
```
URL=... node juego/herramientas/acto3d/claridad.cjs /tmp/x pc a3_selva cazadora doce      # cuánto se lee el héroe y cuánto cuesta cada sitio. `tabla antes.json ahora.json` los compara con el Bosque
URL=... node juego/herramientas/acto3d/titila.cjs pc "-117,-3;28,2"                       # cuánto cambia la luz del piso de un cuadro al otro, parado y andando
URL=... node juego/herramientas/acto3d/selva_mueve.cjs /tmp/x.png pc pasarela,rana,pajaros,tronco,tronco_fin,hormigas    # lo que se mueve, por cuadros
URL=... node juego/herramientas/acto3d/selva_mueve.cjs ceiba /tmp/x pc "33;700;1500;3900"                               # la llegada a la Ceiba
```

**Lo que se aprendió.**
- Una copa que tira la sombra de cada hoja es ruido, no luz. La forma grande se dibuja a mano y la hoja solo asoma en el borde.
- Para que el héroe no quede oscuro al sol no alcanza con subir el sol: el piso sube con él. Sube lo que le llega a él (`REBOTE.cuerpo`, `filo`), baja lo que brilla el piso (`calma`) y se abre la bruma a su paso (`niebla.abre`). La piel y la ropa clara tienen tope: si no, la cara queda blanca.
- Las luces quietas y chicas (hongos, la flor) tiraban sombra cada una por sus cinco caras: eran 237 de las 845 llamadas de La Flor. `mansa` en la luz se la quita.
- Cada sitio que se mira sale de un número de `claros()`: después de tocar `LUGARES`, mirar que los postes y los tambores sigan con sol (`__selva3` en la consola, `techo.en`).


**Falta.** Un tambor grabado con dos voces claras (sigue siendo `jefe_tambor` a dos tonos y nadie lo ha oído), y la voz de los monos y de los bambúes (son `silbido` y `madera` con otro tono). Los cuerpos ya son los suyos (abajo, «Los cuerpos de la Selva»): falta que uno toque el tambor con las manos y que duerman en las hamacas (se acuestan donde están). Verla en un iPhone y en una tarjeta de verdad.

## Las Cavernas Inundadas (`a3_inundadas`), abierta (1 ene 2027)

**La idea: la campana mueve el agua, y se juega entera con una ley: el agua viene a lo que canta.** Cada piedra que suena es una colada que cuelga de la pared sobre un ojo de agua. Se le pega y el agua va hasta su punta y ahí se queda. La larga canta grave y su punta está en el fondo: el agua baja. La corta canta agudo y su punta
está arriba: el agua sube. La campana de Bocaferro es una piedra más, que camina: el agua la sigue a la altura a la que él la lleve. Por eso Ixel dice «sigue el sonido, pero no cantes». No se explica nunca en pantalla.

**La ficha.** Qué decide: con qué agua cruza, y por qué puerta le entra a Bocaferro. Qué le cuesta: el agua que llama es prestada, él oye la piedra y a los 78 s contesta, y la misma agua que abre un camino para a los ahogados. Por qué volvería: con cada agua vio, abajo o arriba, algo a lo que no llegaba, y muerto él la cueva
le obedece solo a uno.

| archivo | qué tiene |
|---|---|
| `mundo3d/inundadas_forma.ts` | **todas** las medidas: `AGUA` (-4, 0 y 3,6), `TRAZOS` (la cueva, trazo por trazo), `ARCOS`, `FLOTAN`, `RESBALAN`, `PIEDRAS`, `CIERRAN`, `FIRMES`, `UNEN`. Mover algo es tocar acá |
| `mundo3d/mapas/a3_inundadas.ts` | el plano: lugares, cofres, quién anda, luces |
| `mundo3d/guion_inundadas.ts` | la marea, el canto, la ronda de la campana, a quién lleva el agua, los ahogados, los atajos, la escena de la nave y la sala |
| `mundo3d/inundadas_luz.ts` | **la luz, lo primero**: `FOCOS` (un renglón por luz), `HOYO` (la única columna), el aire y las rayas de cal |
| `mundo3d/inundadas_talla.ts` | con qué se talla: la malla fina, la colada, la cortina, la poza, las losas pintadas, el canto de cal y el cordón |
| `mundo3d/inundadas_lugares.ts` | los diez lugares, lo que no se mueve |
| `mundo3d/inundadas_obras.ts` | lo que se mueve: canoas, troncos, balsas, las piedras que cantan, lo que cierra los atajos. Y el arco y las lenguas de cal |
| `mundo3d/inundadas_vida.ts`, `inundadas_suena.ts` | peces, cangrejos, murciélagos, goteras, hilos de agua y de luciérnaga, y a qué suena (`hornear/sonido/inundadas3d.py`) |
| `mundo3d/inundadas_gris.ts` | las obras en gris, con `__inundadasGris` antes de cargar |
| `mundo3d/nivel_agua.ts`, `Marea` | nueva, para cualquier tierra: pisos a muchas alturas, lo que flota, arcos por arriba y por abajo, el pie de los tajos cerrado solo, y `orilla` (por dónde lleva el agua a quien levanta, sin cruzar la roca) |

**Tres aguas.** El fondo está a -3,8, lo de en medio de -0,6 a 0,6, las cornisas de paso a 2,8 (con la alta, a la rodilla: lo que dice el texto de entrada) y lo alto de 4,4 para arriba. Se camina con 1,5 encima.

| agua | qué abre | qué hay |
|---|---|---|
| baja | la galería de la boca al puerto, el dormitorio y su zanja, el pozo | los ahogados tirados en el barro: se cuentan y se les pega sin que se paren |
| media | la balsa del canal (la despensa), la balsa del órgano, la entrada a las gradas | los ahogados de pie en el fondo, mirando para arriba |
| alta | las canoas del puerto, los troncos de la nave, de la boca y de las gradas | los ahogados nadan y llegan a las cornisas |

Ninguna alcanza sola: desde la boca, la baja llega al puerto, la media a nada y la alta a la nave. El suelo entero está a la vista debajo del agua, así que lo que ves con una te dice a dónde ir con otra.

**A Bocaferro se le entra por tres puertas, una por agua.** Con la baja, **por debajo**: el Pozo sin Subida, donde sus pisadas entran y no salen. Arriba de tu cabeza cuelga una piedra mediana y la cornisa está justo a la altura de su punta: se llama el agua encima de uno y el agua te sube (al que se queda ahí sin entender, lo sube
la campana). Con la media, **por su puerta**: la balsa y la despensa, con dos trols. Con la alta, **por arriba**: a las gradas se entra por abajo, se llama la alta desde la cima y el tronco cruza a la Ventana, que mira su sala.

**La campana.** Su nota es la de la hora del campamento del acto 1 (`campana` a 0,4). Da dos campanadas y el agua se mueve (el texto que ya estaba: «Una vez. Dos.»). Su ronda es baja, media, alta, media, cada 58 s; con la campana metida en el agua suena tapada y en lo alto le sale la octava, así que de oído se sabe qué viene. El
aro que corre por el agua se abre si sube y se cierra si baja. La primera vez en la Nave Honda se lo ve (19 s, con un paso la vista vuelve): baja de su piedra, el agua baja con él, bebe, se va por la zanja y trepa el pozo de un envión.

**Los ahogados son del agua.** Secos, se caen a los 4 a 7 s donde estén. Con medio metro encima se paran. Lo hondo lo cruzan nadando con la cabeza afuera. Si estás alto y seco, se juntan abajo y te miran. Sacarlos del agua es una manera de pelear.

**El agua levanta y lleva**, siempre por el agua y hasta la orilla más cercana. Mientras te lleva nadie te pega. Hay ocho lenguas de cal por las que se baja y no se sube: son la salida de cada sitio alto.

**La sala.** Con la alta va al 62 % y no embiste, y los ocho ahogados te rodean. Con la baja va al 112 %, embiste más, está solo, y si se estrella queda 3 s aturdido y le duele la mitad más. Cada 17 a 22 s se sacude (2,2 s de aviso) y pide la alta: aturdirlo, congelarlo o sacarle un 7 % de vida en ese rato se lo corta, y debajo del agua no suena. Hay una larga
al norte y una corta al oeste: las mueves tú, y si él embiste cerca de una, la que canta es la piedra.

**Atajos que quedan abiertos**: la puerta de tablas (del puerto a la boca, se destranca desde el puerto), la losa (de la sala a la nave, desde adentro) y el atasco: con la baja se saca la estaca y los troncos recién se van cuando sube la alta. Rincones: el hueco de la boca, el fondo del puerto, el nido del puerto, la repisa de la nave, detrás
de las filas del dormitorio, el fondo del canal, la alcoba de las gradas y la Ventana. Hay dos secretos, están en el código con su aviso.

**Probarlo.**
```
turno.sh sim node juego/herramientas/acto3d/inundadas_plano.mjs /tmp/x.json [a2_escarabajos]       # sin navegador: lo que se pisa con cada agua, quién queda encerrado, a dónde se llega desde la boca, y ocho semillas de roca
python3 juego/herramientas/acto3d/inundadas_lamina.py /tmp/x.json /tmp/plano.png [baja|media|alta]  # el plano con cada agua
URL=... node juego/herramientas/acto3d/inundadas_bot.cjs <recorre|marea|entiende|noentiende|jefe> /tmp/x.json   # SEM=7 JEFE=suya|baja|alta (en `entiende`: arriba o abajo) TOPE=700
```
A mano, con `__acto3` puesto antes de abrir: `__inundadas3.ya('baja')` cambia el agua en el momento, `.llama('alta')` la mueve, `.canta('s_larga')` toca una piedra. `__campanaCalla` apaga la ronda, `__sinVistazos` la escena.

**Lo medido.** Se pisan 13 907 celdas entre las tres aguas (los Escarabajos, 7 692): 13 675 con la baja, 8 395 con la media, 6 592 con la alta. Con 44 semillas de roca, lo que cada agua une se une siempre. El bot llega a todos los sitios y cofres, toca las piedras a golpes y abre los tres atajos en 946 s sin trabarse. Parado en 120 sitios al azar y
cambiando el agua, los 120 quedan en piso firme y con salida a pie. Con enemigos, la arcanista del acto 3 (nivel 42, una semilla por corrida): **el que entiende** llega a Bocaferro en 61 a 63 s por los que cantan y en 148 a 172 s por el puerto. **El que no** le pega a ninguna piedra, explora lo que puede y espera a la campana: 382, 390 y 631 s. Una
cuarta corrida la cortó el reloj de la prueba antes de que llegara, así que no está probado cuánto es lo más que puede tardar. En la sala, sin esquivar: buscándole la baja (6 combates) dura 41 s y cuesta 1,3 vidas de daño y 1,5 pociones, sin muertes; dejándole su agua (6), 38 s, 1,7 vidas, 2,3 pociones y una muerte; con la alta (3), 52 s y 1 vida. El guion cuesta 0,05 ms por cuadro y 1,4 en el peor, mientras el agua se mueve. En el teléfono cabe todo (16 texturas el
programa que más pide). En la página de verdad: la campana del principio, la escena de la nave con la cámara siguiéndolo, y la salida a la Garganta de la Selva, sin errores. La entrada caminando desde la Selva no se pudo probar ahí (la Selva no corría en esa prueba): es la misma boca de siempre.

### Vestida (1 ene 2027)

**La luz se compuso antes de tallar nada.** Casi toda está pintada en una lámina (`Campo`, 256 x 256 puntos): el color y cuánta hay en cada sitio, hecha al cargar con los focos de `FOCOS` y la roca que les tapa el paso. No cuesta ni una luz ni un dibujo, y es igual en el teléfono. De qué lado viene sale de hacia dónde crece, así que
las cosas tienen forma y lo mojado brilla. Cada foco tiene en su lugar la cosa que lo da: hongos, hilos de luciérnaga, un farol, velas, el fuego de la despensa, un ojo de agua. **Mover una luz es cambiar su renglón.** Lo que se pisa lleva siempre una claridad pareja por debajo: por eso el camino se lee sin nada al lado.

**La única columna** (`HOYO`) es la luz de lejos de siempre pasada por un agujero calculado en la tarjeta (`soloHoyo` en `luz.ts`, y lo mismo en el agua): no hay techo ni sombra de techo. Lejos de la nave esa sombra ni se hace, y de ahí sale que la cueva pida la mitad de dibujos que en gris.

**Lo que enseña, sin una palabra.** En la losa de la boca hay tres piedras que cuelgan, una larga, una mediana y una corta. A cada una le pegan unas manos, le salen los anillos del golpe y el agua le llega a la punta: las manos quedan a tres alturas por eso. En Los que Cantan, a cada uno el agua le llega justo a la boca, la tenga donde la tenga, y
el cuarto, con la boca tapada, está seco. Son mallas de un punto cada siete centésimas de celda, con relieve de verdad.

**El canto de cal** corre por el borde de toda cornisa (`cantos`): es la línea que dice por dónde se camina. **El cordón** (`cordon`) es el dique a ras de la alta, del lado de uno, donde la cueva no tiene pared. Los dos salen solos del plano: si cambia una altura, se acomodan. **Las rayas de cal** van en toda la roca, a las tres alturas (`uRayas`).

**La piedra que canta.** Vibra entera, sacude sus gotas, el polvo y el agua saltan en un anillo que se abre por el piso, alumbra un momento y la vista se abre nueve segundos para mirar entero lo que viene (con un enemigo encima, no). Su voz es de piedra: los parciales de una barra, que mueren enseguida, y una nota que le nace adentro
(92,5, 123,5, 185 y 277 Hz, en quintas). El agua que entra cae por las paredes, la que se va escurre de cada canto, el aire que empuja mece la red y la tela, y los murciélagos salen con él.

**La primera vez en la nave** la vista va a la columna sola y a la lluvia casi cuatro segundos, y recién después suena la campana y se lo ve a él.

**Lo que flota** llega con su peso, se pasa un poco y vuelve, y al bajar se corre a lo largo para no clavarse en su muelle (el que tiene muelle en las dos puntas no puede: ahí todavía roza).

**Lo medido.** Diez lugares por héroe, en PC, contra el Bosque (entre paréntesis el peor sitio). «Despega» es cuánto cambia el color de un lado al otro de la silueta.

| | claridad: Bosque | acá | contraste: Bosque | acá | despega: Bosque | acá |
|---|---|---|---|---|---|---|
| cazadora | 80 (66) | 104 (80) | 53 (42) | 78 (52) | 16 (12) | 21 (16) |
| monje | 80 (64) | 96 (72) | 57 (35) | 86 (52) | 26 (19) | 32 (26) |
| arcanista | 93 (78) | 120 (101) | 54 (38) | 75 (57) | 24 (18) | 29 (25) |
| alquimista | 115 (105) | 126 (112) | 46 (39) | 61 (40) | 29 (17) | 24 (16) |

Es con la media. Con la alta la arcanista da 124 (101) y la cazadora 104 (79), con la baja 116 (98) y 96 (82). Lo único flojo es el alquimista, que despega menos que en el Bosque: su ropa clara se parece a la cal.
**Lo que cuesta.** De 83 a 250 llamadas en PC (el Bosque, 600) y de 83 a 170 en el teléfono, con 0,2 a 0,6 millones de triángulos (el Bosque, 1,4). En el teléfono cabe todo: 16 texturas el programa que más pide, y no es de acá. Tallarla entera tarda de 0,8 a 1,5 s en la nube, según lo cargada que esté (plantar la Selva, 0,8).
Los bots del gris se trababan sobre la vestida: por qué, y qué se arregló, en «Se abren», abajo.

**Pruebas.**
```
URL=... node juego/herramientas/acto3d/inundadas_mira.cjs /tmp/x.png pc baja,media,alta diez        # los diez lugares con cada agua en una lámina, con llamadas, triángulos y claridad. CERCA=450x290 (de cerca) ABRE=1.5 (de lejos) ENEM=1
URL=... node juego/herramientas/acto3d/claridad.cjs - pc a3_inundadas arcanista "nave:128,113.5:__inundadas3.ya('alta')"
SAL=/tmp/wav python juego/hornear/sonido/inundadas3d.py                                                # los sonidos, y cada uno en wav para oírlo
```

**Lo que se aprendió.**
- Color liso en un molde: clase 9, no 0. La 0 lo multiplica por un punto de la lámina de piezas, y en una tierra sin piezas de pixel ese punto es pardo oscuro: pozas, hongos y velas salían negros (`claro` lo cambia solo).
- Un borde hecho celda por celda se junta por las esquinas y se suaviza como una línea. Si se saltan los lados que miran atrás antes de suavizar, en diagonal queda partido en dientes: se saltan después.
- Lo muy alto de una sala se asoma por abajo de la pantalla en otra. `uCorta` lo deshace (se pone en `aguaEn`).
- Una punta que se pierde en lo negro a la vista parece quemada: que se pierda fuera de la pantalla.

**Falta.** Oírla con oídos de verdad y verla en un iPhone. Que alguien que no leyó nada mire la boca y Los que Cantan y diga qué pasa si le pega a la piedra. Los cuerpos (Bocaferro, hoy el ogro, los trols, y al ahogado `dormir` y `dormir_sale`, que hoy se arman con `acuesta`, en el guion). (Los cuerpos ya están: «Los cuerpos de la tanda 2».)
**Flojo.** Un enemigo en lo alto y otro al pie de un tajo se pueden pegar si están a menos de dos celdas (el juego no mira alturas). La pelea está medida solo con la arcanista. El que entiende y sube por los que cantan se salta el puerto entero.

## El Nido de la Araña (`a3_nido`), abierto (2 ene 2027)

**La idea: todo está atado, y se juega entera con una ley: todo hilo tiene dos puntas, y lo que le pasa a una le pasa a la otra.** Lo que pisas se siente allá. Lo que vive allá tiembla acá. Si cortas acá, cae allá. El fuego que prendes en una punta llega a la otra. No se dice nunca en pantalla. Y la ley vale para uno: del primer
hilo que se pisa se queda uno pegado a la espalda, y en la otra punta hay alguien copiándote.

**La ficha.** Qué decide: mirar lo que tiene delante o a dónde va. Con eso elige si baja por las cornisas o colgado, si baja a la gente o la quema, y si suelta a las que lo copian. Qué le cuesta: cortar llama a las que están de ese lado y lo deja quieto, quemar cuesta gente, y los que quemó le salen al frente abajo. Por qué volvería: por los
siete de Oyá, que después viven en el Muelle, y por los hilos que de ida no supo leer.

| archivo | qué tiene |
|---|---|
| `mundo3d/nido_forma.ts` | **todas** las medidas: `NIVEL` (0, -6, -12, -18, -24), `AROS` (las cornisas), `TRAZOS`, `TENDIDOS` (la seda que se pisa), `ESCALAS`, `CAEN` (el bote y la cofa), `CORTINAS`, `HILOS`, `TELAS`, `FAROLES`, `GENTE`, `FIGURAS`, `PESOS`, `CLAVIJAS`, `UNEN`. Mover algo es tocar acá |
| `mundo3d/mapas/a3_nido.ts` | el plano: lugares, cofres, quién anda, luces, la piedra de viaje y los colores del mapa (`MAPA`) |
| `mundo3d/guion_nido.ts` | por dónde se camina, lo que avisa, cae, baja y arde, la gente, el pueblo de seda, la canción y la mirada al fondo |
| `mundo3d/nido_hilos.ts` | nuevas, para cualquier tierra: `Hilos3D` (hilos con estado, golpe que corre, corte y fuego por las dos puntas, todos en una malla), `Pano3D` (tela de cables que cede donde pisan) y `Tubos` |
| `mundo3d/nido_figura.ts` | la que te copia: `Memoria` (tus huesos, cuadro por cuadro), `Doble` (tu cuerpo con piel de seda, sin cargar otro), las tres del camino |
| `mundo3d/nido_sala.ts` | la pelea |
| `mundo3d/nido_gente.ts` | quién volvió al Muelle y qué dice (`nido3d` en la partida, opcional: `vivos` y `perdidos`) |
| `mundo3d/nido_obras.ts` | lo que se ve en gris (`__nidoGris`). Vestido, lo mismo lo hace `nido_lugares.ts` (abajo) |

**El mapa es una telaraña.** En el medio, el hoyo. Las cornisas son los anillos, por el oeste y el norte, cada una seis más abajo y más adentro: la cámara las ve todas de frente, como un teatro. Los cuartos cuelgan de las puntas, al sudoeste y al nordeste. Los radios son de seda. Al sur y al este no hay nada, y por eso desde
cualquier cornisa se ve el fondo. La primera vez en El Borde la vista baja sola hasta la luz que hay prendida abajo (7,5 s, con un paso vuelve).

**Cómo se lee un hilo** (sin que nadie lo explique): **tiembla** a sacudones secos, hay una araña en la otra punta. **Respira**, sube y baja despacio, hay alguien vivo. **Tenso y quieto**, sostiene algo. **Cuelga flojo**, nada. El movimiento es más fuerte del lado de donde viene. La boca lo enseña todo en chico: el primer hilo no se puede
no pisar, el golpe corre a la vista por la pared hasta Sade, que tararea. El segundo está atado a una estaca y del otro lado hay un puente alzado.

| qué se hace | qué pasa en la otra punta |
|---|---|
| pisarlo | bajan las que esperan. Si es una persona, tararea. Si sostiene, cruje y suelta polvo |
| cortarlo (golpe de siempre al lado de la estaca, o tocarla) | cae lo que sostiene: el puente, la cortina, la piedra sobre las que comen, el ancla sobre ella. Las arañas caen de espaldas, 3,4 s aturdidas. La gente pide tres cortes, y el primero llama |
| quemarlo (un farol volcado, o cualquier poder de fuego) | el fuego corre a 15 celdas por segundo por los dos lados y prende lo que toque. Una tela se va en tres segundos con todo lo que tenga adentro, y suelta **la mecha** (abajo, «Se abre») |

**El que entendió se cuelga.** El bote y la cofa cuelgan de un hilo que se puede cortar en la cornisa (caen solos) o parado encima (baja con uno). Corta el puente, camina al bote, corta: dos cornisas abajo. Corta al que tiembla, camina a la cofa, corta: cae en la sala por arriba, y ella se queda 3,2 s sin saber. El que no entiende da las
tres vueltas enteras. Nada lo encierra: las cinco cortinas que cosen el paso se abren con las manos en tres tirones, lo que se corta solo abre, y la seda por la que se camina no arde.

**La gente de Oyá** son siete, como los cabos del barco. Cada uno está atado a alguien de seda que hace lo que él sueña: tres reman, Sade cose, Kofi mece la cuna con el pie, Dele sirve la mesa, Ngozi lleva el timón. Si el de seda se mueve, hay alguien vivo. Cortar, y cae y se para. Quemar, y se calla. Los vivos están después en el
Muelle, cada uno con su línea, que es lo que soñaba. Los quemados vuelven a la tercera subida de ella, de seda.

**La que te está tejiendo.** Un bulto que se mece cuando te mueves. Una de tu altura que gira cuando giras. Una con tu arma y tu ropa de hoy que repite cada gesto 0,45 s después, y que si te quedas quieto delante da sola, despacio, un golpe que tú no diste (una vez). Nadie la nombra, ni el plano ni un cartel. Se le corta el hilo y cae, y lo
que esa aprendió no lo sabe la última. La última está con ella.

**La sala.** Ella sube a la cruz de su tela y la mueve con cuatro hilos, uno por clavija: el arma, las piernas, la otra mano (te jala por el hilo que los une), la cabeza. La figura corre y pega con tus huesos grabados, no con un clip. Cuando una parte tira, su hilo vibra y su clavija cruje: esa es la que hay que cortar. Lo que le haces a ella lo
sientes tú. Sin hilos cae como un trapo, y la que tiraba de la otra punta cae también y queda 3,6 s aturdida: ahí se le pega. Sube tres veces (al empezar, al 66 % y al 33 %) con dos, tres y cuatro clavijas, menos una por cada figura que soltaste. Pegarle a la figura también sirve, y tarda más y duele. Muerta ella se afloja todo el Nido, Tunde
baja y se va caminando, y a los siete segundos la canción suena una vez más, sin nadie que la cante.

**La canción** es la nana de la Madre Ciénaga (`jefe_nana`), a la altura de Tunde. Suena cada 9 a 11 s desde quince pasos más adelante por el camino bueno, más fuerte cuanto más cerca, y por el piso corre un brillo: sirve sin sonido. El camino bueno cuenta lo que cuelga: lleva al bote.

**Atajos**: tres escalas enrolladas que se cortan desde abajo (de ella a la boca, 241 celdas contra 1 088). Rincones: la alcoba del rodeo, el hueco junto a la cuna, La Piedra Sola, el bulto del Tendedero, las dos puntas ciegas de las cornisas, la cueva de la segunda y detrás de las casas de seda. Hay dos secretos, están en el código con su aviso.

**Probarlo.**
```
turno.sh sim node juego/herramientas/acto3d/nido_plano.mjs /tmp/x.json [a2_escarabajos]     # sin navegador: lo que se pisa, lo que se une con ocho semillas, cada hilo con su estaca a mano
python3 juego/herramientas/acto3d/nido_lamina.py /tmp/x.json /tmp/plano.png                 # el plano con sus hilos
URL=... SEM=7 node juego/herramientas/acto3d/nido_bot.cjs <recorre|cuelga|corta|quema|manos|explora|jefe> /tmp/x.json
URL=... node juego/herramientas/acto3d/nido_mira.cjs /tmp/x.png <pc|movil> "borde,74.5,93.5,7000"     # la página de verdad: entra caminando desde la Selva, corta, sale, vuelve (PUERTA=0 no, VISTAZO=1, VP=1920x1080, CUADRO=1)
```
A mano, con `__acto3`: `__nido3.hace('h:h_puente:0')` corta un hilo por esa punta (`f:` un farol, `g:` una figura, `k:` una clavija), `.prende(x, y, 2)` prende. `__nanaCalla`, `__sinCopia3d`, `__sinSala3d` y `__sinVistazos` apagan cada cosa.

**Lo medido.** Se pisan 13 400 celdas (las Inundadas, 13 907, los Escarabajos, 7 692) en cinco alturas, con ocho semillas de roca y nada suelto. A pie, sin nadie y abriendo las cortinas con las manos, el bot llega a los 24 sitios y a los 9 cofres en 221 s sin trabarse, y vuelve a la boca por las tres escalas en 66. Peleando, con la
arcanista del acto 3 (nivel 42):

| quién | llega a ella en | marineros | la sala | pociones en todo |
|---|---|---|---|---|
| el que se cuelga (5 corridas) | 41 a 43 s | 0 | 59 a 63 s | 2 a 4 |
| el que corta (4) | 305 a 341 s | los 7 | 58 a 60 s | 5 a 7 |
| el que quema (3) | 310 a 317 s | 1 de 7, pierde 5 | 57 a 61 s | 5 a 7 |
| el que sabe por dónde es y no toca un hilo (2) | 284 a 286 s | 0 | 72 a 77 s, pegándole a la figura | 8 |
| el que explora sin saber (5) | 431 a 474 s | 0 | 71 a 79 s | 2 a 10 |

Ninguna muerte en esas corridas. Habiendo soltado las tres figuras la sala dura 36 s en vez de 58 (tres semillas de cada una) y duele lo mismo. El monje, 56 a 59 s y 342 s el camino entero cortando, el alquimista, 66 s, la cazadora, 55 s. El guion cuesta de 0,3 a 1,3 ms por cuadro en esta máquina cargada, y 6 cuando se suelta algo que abre un
paso. En el teléfono cabe todo (16 texturas el programa que más pide), de 99 a 197 llamadas y de 215 a 424 mil triángulos. Al salir de la tierra no queda viva. En la página de verdad se entra caminando desde la Hondonada de la Selva, y lo que se cortó sigue cortado al volver.

**Flojo.** Cortar y quemar tardan casi lo mismo en el camino entero: quemar ahorra unos 20 s en Los que Reman y menos en los demás, porque lo que más tarda es caminar. El que se cuelga se salta doce lugares y los siete marineros (es su precio, pero nadie se lo dice). Al lado de la baranda de un radio alto, un enemigo de la cornisa de abajo que
quede a dos celdas puede pegar (el juego no mira alturas). Medido sin esquivar: nadie probó a esquivar los golpes de la figura, que avisan 0,6 s. El templario no se probó. Nadie la jugó con las manos ni la oyó, y no se vio en un iPhone.

### Vestido (1 ene 2027)

`__nidoGris` antes de cargar deja el gris, con su luz y sus obras.

**La luz, antes que nada. Una ley: lo frío se pisa, lo tibio cae.** La cueva es roca negra con claridad de perla, y lo único que arde está debajo de ella. Lo hacen tres pedazos de programa en `brasa_glsl.ts`, que `luz.ts` mete en el suyo, sin láminas nuevas: las paredes que dan al hoyo reciben la luz **desde abajo**, más cuanto
más hondas, y el piso, que mira para arriba, no; lo que está más abajo que uno se ve a través de más aire, primero polvo y después brasa; y en el fondo hay una cama de brasas. Alrededor de la piedra de ella la rendija arde, y por eso se recorta. Los pozos de los costados son negros: no son el hoyo. El resto está pintado en una lámina
(`Campo`, en `nido_luz.ts`, como en las Inundadas): **mover una luz es cambiar su renglón en `FOCOS`**. Cada estaca lleva su foco solo, sale de `HILOS`. En la otra punta de los que tiemblan no hay luz, a propósito. Ya no hay hongos: lo que alumbra es seda que agarró luz.

| archivo | qué tiene |
|---|---|
| `brasa_glsl.ts` | el hoyo que arde, para cualquier tierra que tenga uno (`uBrasa.w` en 0 no hace nada) |
| `seda_glsl.ts` | la clase 12 de las piezas (paño de hilos, con huecos cruzados por hebras), `tejido()` (la piel de seda de un cuerpo, con su cara lisa) y `deBarco()` (camisa de rayas, faja y pantalón corto, o la chaqueta de Tunde, encima del cuerpo que sea) |
| `nido_hebra.ts` | `Hebras`: un hilo es una cinta que le da la cara a la cámara y nunca baja de un punto y medio, con una luz que corre de la estaca a la otra punta. Y `Gotas` |
| `nido_luz.ts` | los focos, el aire, y la brasa que respira |
| `nido_talla.ts`, `nido_lugares.ts` | con qué se teje (paños, mangas, gente, capullos, cascos, ropa) y los trece lugares |
| `nido_tejedora.ts` y `cuerpos/tejedora_gente.py` | ella (rehecha: «La Tejedora y su gente, con materia y peso») |
| `nido_vida.ts` | las arañitas que andan por los hilos y remiendan lo que uno corta, las polillas, la ceniza |

**El hilo.** Las cuatro maneras siguen sin color: el que tiembla viene de allá, a dos toques secos, y a veces se queda quieto; el que respira toma aire, lo aguanta y lo suelta; el tenso es una raya y cada tanto cruje; el flojo hace panza y se hamaca. El rocío corre cuesta abajo, salta cuando pasa un golpe y en los flojos se junta en la panza y cae.
Las hebras de adorno van todas en una malla y se deshacen cuando pasan por encima de uno (`uCorta`): las que quedan a la vista son las que dicen algo.

**La que te copia.** El mismo cuerpo y la ropa de hoy, en hebras que siguen la forma (`uHebra`: cuántas por metro, hasta dónde va cerrada, cuánto le falta). La cara es un huevo con dos huecos apenas: los puntos de la cabeza se corren de verdad, no es pintura. La primera es un bulto atado. La segunda va cerrada hasta el pecho y de ahí para arriba
es armazón, y lo que uno camina a su lado la sigue cerrando. La tercera lleva el arma, y si uno se queda quieto, al rato da vuelta la cabeza, sola, y lo mira.

**La Tejedora** es hermana de la Madre del Pozo: los mismos huesos y las mismas marchas (`arana_reina.py`), otro cuerpo. Las cuatro patas de adelante terminan en cinco dedos de gente, se pone una de las caras que no le salen, y el delantal lleva lo que la gente traía: botones, llaves, anillos, una cuchara, un zapatito, las tijeras. Detrás tiene su
ventana, tejida como un rosetón. Si uno queda detrás de ella se abre el óvalo de siempre (`tapaMas`, y el mismo recorte en su cuerpo).

**La primera vez en El Borde** la vista se abre al doble (en un PC de 1080), se ven las vueltas de arriba y baja despacio hasta que entra la brasa: 9,4 s, con un paso vuelve.

**Lo medido.** Los siete bots del gris, enteros, sobre la vestida, con la arcanista: `recorre` 221 s los 24 sitios y 66 de vuelta, `cuelga` 41 s (4 pociones), `corta` 337 s y los siete marineros (6), `quema` 327 s y uno de siete (5), `manos` 267 s (4), `explora` 416 s (5), `jefe` 58 s (1). Ninguna muerte: es la misma tierra.
Trece lugares por héroe, en PC, contra el Bosque (entre paréntesis el peor sitio):

| | claridad: Bosque | acá | contraste: Bosque | acá | despega: Bosque | acá |
|---|---|---|---|---|---|---|
| cazadora | 80 (66) | 94 (85) | 53 (42) | 57 (42) | 16 (12) | 22 (16) |
| monje | 80 (64) | 101 (95) | 57 (35) | 51 (31) | 26 (19) | 33 (24) |
| arcanista | 93 (78) | 110 (103) | 54 (38) | 54 (43) | 24 (18) | 26 (22) |
| alquimista | 115 (105) | 120 (114) | 46 (39) | 52 (40) | 29 (17) | 25 (20) |

En PC va de 240 a 450 llamadas y de 0,42 a 0,86 millones de triángulos (el Bosque, 600 y 1,4). En el teléfono, de 134 a 207 llamadas y de 190 a 354 mil, y cabe todo: 16 texturas el programa que más pide, y no es de acá. Tallarla entera tarda 0,7 s en la nube. En la página de verdad el cuadro pide lo mismo que en gris: 9,1, 14,7 y 7,8 ms de procesador en El Borde, la Tela Grande y la sala, contra 18,3, 10,6 y 9,8 (máquina cargada, sirve para comparar y nada más).

**Pruebas.**
```
URL=... node juego/herramientas/acto3d/nido_viste.cjs /tmp/x.png <pc|movil> <trece | figuras | borde | "nombre@ms:x,y[,cx,cy][:js];...">     # las láminas, con llamadas, triángulos y claridad. El `js` va sin punto y coma
cd juego/herramientas/acto3d/cuerpos && $PY -O tejedora_gente.py ver | exportar                                                              # ella (-O: lleva 96 huesos por los dedos)
```

**Lo que se aprendió.**
- Un vacío se lee si cambia **de dónde le llega la luz**, no si es más oscuro. Negro sobre negro no dice nada: tibio por abajo y frío por arriba lo dice solo.
- Una red de cuadritos no es seda. La tela va entera, con hebras a lo largo, y por los huecos pasan pocas y torcidas.
- El adorno que es del mismo material que lo que se juega hay que apagarlo y deshacerlo cerca de uno, o compite.
- Lo que no se distingue de lejos en un cuerpo tejido es ruido: ocho hebras por metro, y casi del mismo tono entre ellas.
- Con otros tres en el mismo árbol, las pruebas se corren en un árbol aparte con lo guardado más lo de uno: así un archivo ajeno a medias no tumba nada, y se ve que lo que se guarda arma solo.

**Falta.** Verla en un iPhone de verdad y en un PC con tarjeta, y jugarla con las manos. Que alguien que no leyó nada mire las cuatro tomas limpias y diga qué pasa si corta un hilo. Las voces de Tunde y de los siete.
**Flojo.** El pueblo de seda son los zombis con piel tejida, cara lisa y a tirones: de cerca se les nota el cuerpo. Las flores del rosetón llaman mucho en la última vuelta. En la Tela Grande se juntan muchos hilos claros y cuesta ver cuál es cuál. El templario no se probó.

**La tela colgada y las copias, rehechas (2 ene 2027).** Lo colgado iba a rayas parejas y cortado derecho abajo: parecía cortina, no telaraña. Ahora una tela son tres cosas (`SEDA_FM` en `seda_glsl.ts`): hebras **tirantes** que caen donde les tocó, **travesaños** que cuelgan en arco de una a otra, y un **velo** de fibras a lo largo que se adelgaza hasta romperse, con los huecos estirados para donde tira.
Ninguna hebra mide menos de un punto del dibujo. El borde lo hace `colgadura` (`nido_lugares.ts`): agarrada en unos puntos arriba y en otros abajo, entre punto y punto un arco, y las tirantes salen juntas de cada punto y se abren (`uv` en `pano`). Para probar un dibujo así sin esperar turno: la misma cuenta en numpy (`juego/herramientas/acto3d/seda.py <png> [puntos por celda]`) sale en dos segundos.
Las cuatro que te copian se confundían. Ahora cada una va por un lado: el bulto, la que va por la cintura y no tiene cabeza (se sigue tejiendo mientras te mueves), la entera, blanca y sin cara, y la última, que **ya agarró tus colores** (`color`, `falta` y `hasta` en `tejido`).

### La Tejedora y su gente, con materia y peso (2 ene 2027)

Quien la miró sin saber nada dijo: «la araña es lo peor: lisa, lila, de plastilina, sin pelo ni peso, y las patas no apoyan». De su gente, «maniquíes grises» y «manchas blancas». Se rehizo el cuerpo, su materia, de qué cuelga, y el pueblo de seda. `__tejedoraLisa` antes de cargar vuelve a todo lo de antes
(su cuerpo viejo es `tejedora_lisa.c3d`). La pelea no cambió un número: lo que baja, se mece o se corre es dibujo.

| archivo | qué tiene |
|---|---|
| `cuerpos/tejedora_gente.py` | el cuerpo nuevo: el vientre que cuelga, las placas quebradas del lomo y del pecho, la costura de seda de dos tajos, la primera cara que intentó cosida en la grupa, las cuatro manos esculpidas (palma, tendones, nudillos, uñas, dos huesos por dedo) y la cara a medio tejer, que va en su propio hueso (`cara`). Tira al guardar los huesos del brocal que los clips de la hermana piden (`poda`) y escribe de qué es cada punto (`zonas`, en `parte.w`) |
| `tejedora_glsl.ts` | su materia, sin láminas: diez clases según `parte.w` (pellejo, placa, pata, mano, cara, cerda, paño, jirón, pelo). El pelo corto de las patas va peinado a lo largo: el rumbo sale de `parte.z`, que dice cuánto va de la pata |
| `nido_agarre.ts` | de qué cuelga: un aro de hilo hecho como cuerda de verdad (72 nudos, 48 en el teléfono), diez tirantes, y seis patas que llegan a su hilo con cuentas (rodilla arriba, el resto en arco). Cambia de agarre de a una |
| `nido_tejedora.ts` | `Viva` (la de ahora: dedos, el vientre que llega tarde, la cara que se le corre cuando le pegan, los hilos de la figura en sus dedos) y `Lisa` (la de antes). `Apoyo` oscurece el piso donde pesa |
| `nido_seda_gente.ts` | el pueblo de seda: los cuerpos de `SALE` puestos en su postura por dónde va cada mano y cada pie (`Pose`), y qué hace cada uno. Clase 17 (`GENTE_SEDA`, en `seda_glsl.ts`) |

**Lo que lleva adentro.** En el pellejo del vientre se ve, a contraluz de la brasa, la sombra de alguien que empuja: la cabeza, los hombros y las dos manos, que se turnan. Más al fondo hay otro encogido. Cuando a ella le pegan se agitan (`uTeje.z`).

**La cara.** Su izquierda está hecha: el ojo cerrado, la ceja que pide, por dónde lloró. Su derecha son hebras sueltas, y por el hueco mira ella, con un ojo chico y negro. La sostiene y la cose con sus dos manos de siempre: la aguja va en la derecha y dos hebras van de la aguja al borde.

**Títeres, de a posturas.** El que se mueve tiene dos o tres posturas talladas aparte y se cambian a tirones: el remo va y viene de verdad y la aguja sube y se clava, sin huesos. Se tallan de a una por vuelta cuando llega el cuerpo (`tejeCuando`), así que no traban.

**La mesa.** Las velas ya no queman: el foco va más alto, partido en dos y a la cuarta parte, y el mantel y la loza son más oscuros.

**Medido.** Ella, 21 318 triángulos (6 537 en el teléfono) y 95 huesos. Contra la de antes, la sala pide unos 20 dibujos y 40 mil triángulos más en PC (371 y 757 mil), y 9 y 25 mil en el teléfono (171 y 315 mil); la barca, la mesa, la cuna y el timón quedan iguales o más baratos. En la mesa lo quemado baja de 0,7 a 0,1 % en PC y de 1 % en el
teléfono. El bot la mata en 58 a 60 s con 2 pociones y ninguna muerte, como antes. `limites.cjs movil`: todo cabe, y su programa no suma ni una lámina. Para mirarla: `nido_viste.cjs` con `"ella@3900:137,128,48,-165:(window.__ciegos=false,window.q9=__nido3.sala.jefe,q9&&(q9.estado='perseguir',q9.objetivo=__banco.j.heroe))"` (y `BAN=__tejedoraLisa`).
**Flojo.** No se vio en un iPhone ni en un PC con tarjeta, y nadie la jugó con las manos. La cara cosida en la grupa se lee solo cuando da la espalda de cerca. De los que cenan, los tres del fondo se leen por lo que hacen y no por la cara, que queda en sombra. La mano que está dando el paso a veces cruza por delante de la cara.

**Lo que se aprendió.**
- Lo que hacía el plástico no era la falta de dibujo: era un solo tono con un solo brillo. Primero tres valores que se separan solos (cara y manos claras, patas oscuras, vientre tibio), después el detalle.
- El ruido que no sigue nada es granito. El mismo ruido arrastrado a lo largo de la pata (siete toques) es pelo.
- Una sombra adentro se lee si es una cabeza y dos manos abiertas. Alguien encogido, a ese tamaño, es una mancha.
- Una pata que no llega a nada flota aunque esté bien hecha. Con el hilo que cede debajo, la misma pata pesa.
- Con otros tres en el árbol, un archivo ajeno a medias tumba el servidor de todos: `git archive HEAD | tar x` en una carpeta propia, los archivos de uno encima, y el servidor ahí.

### Se abre (2 ene 2027)

Fuera `gris`. La Hondonada, que estaba cosida, **se descosió desde adentro**: los dos paños quedaron recogidos a los lados con las puntadas sueltas en la orilla, el hilo sacado está en el piso con sus ondas, y la aguja de hueso está clavada en la tierra, enhebrada, con el hilo que se mete en lo oscuro y da dos toques secos cada tanto: el primer hilo del Nido
se ve antes de entrar. Lo dice el héroe una vez. Es `descosida` en `bocas_selva.ts`, sale sola cuando la tierra está en la lista y `__sinDescosida` la quita.

| qué | dónde |
|---|---|
| **la mecha**: una tela que arde prende la seda vieja del piso, y el fuego se va solo por el camino a 26 celdas por segundo: abre las **dos** cortinas que siguen, quema a las que esperaban arriba y a lo que ande por la cornisa (sin botín ni experiencia), y las telas que cruza **con quien tenga adentro**. Ahí se ahoga | `corre` y `mecha` en `guion_nido.ts`, `__sinMecha3d` |
| lo que se paga: con tres o más quemados ella tiene una clavija más desde el principio, y cada quemado vuelve tejido las dos veces que sube, no solo la última | `cuantas` y `nueva` en `nido_sala.ts`, `__fuegoBarato` |
| la piedra de viaje, en la boca, envuelta en hilo como todo lo que llega. Encendida, los signos salen por entre el hilo. (Es de acá: la de siempre no está en el libro `cueva`.) La fila de los viajes se suma solo en 3D | `mapas/a3_nido.ts`, `nido_lugares.ts` |
| el mapa: cada vuelta con su color, la misma ley que la luz (arriba frío y claro, abajo tibio, donde está ella, brasa) y el canto de cada cornisa a tinta. Sirve para cualquier tierra con alturas: `p.extra.mapaTinte = (x, y) => [r, g, b]` | `mapa3d.ts` |
| Tunde y los siete en el Muelle, con su camisa de rayas: recién traído, Tunde está con Tlalli; si lo perdonas, al timón; si no, no está. Cambia ahí mismo, al decidir | `vuelven` en `nido_gente.ts` |
| la cuenta: Oyá y Tlalli dicen con una frase cuántos volvieron, cuántos ardieron y cuántos cuelgan todavía, una vez cada una (otra si cambia). Jorun tiene su línea para cada final | `cuenta` y `__colaDicho3d` (`historia.ts`, `saludoDe`), `npcs.ts` |

Lo que iba diciendo un vecino se quedaba escrito en la tierra siguiente (se ve en cualquier pueblo): `gente3d.ts` ahora los suelta al salir.

**Lo medido.** Con los cuatro de la gente y `&acto=3` (sin eso el banco pone la gente del acto 1: los números de más arriba, de 2 a 10 pociones, son de esos y no sirven). Las pociones son en todo el recorrido, sala incluida, sin esquivar nada:

| | llega a ella en (s) | la sala (s) | pociones | marineros |
|---|---|---|---|---|
| **corta**: arcanista, monje, Lavit, cazadora | 383, 324, 422, 353 | 73, 72, 90, 70 | 16, 15, 14, 9 | 7, 5, 7, 7 |
| **quema** | 281, 274, 302, 256 | 79, 73, 98, 78 | 14, 20, 14, 10 (y la cazadora muere una vez) | 0, y seis quemados |
| **se cuelga** (monje, Lavit, cazadora) | 42, 51, 48 | 76, 100, 64 | 5, 8, 5 | 0 |

Antes de la mecha, quemar ahorraba 20 s; ahora ahorra entre 50 y 120, y se hace con dos o tres faroles. El primero (en Los que Reman) abre dos cortinas y deja 37 menos de los 123 en 24 s, con cuatro de los siete adentro. En la sala, con seis quemados y la misma semilla: 88 y 84 s contra 73 y 74, y un cuarto a la mitad más de daño recibido.
Con `sim.mjs` (pociones cada cien bajas, cuatro semillas, el ruido llega a un tercio): el Nido, 4,2 la arcanista, 3,3 el monje, 6,0 Lavit y 3,8 la cazadora, contra 4,2, 4,5, 6,9 y 3,7 en la Selva y 7,2, 3,1, 14,2 y 11,8 en las Inundadas. El simulador no conoce las emboscadas: jugado con su guion el Nido aprieta más que eso.
En la página armada, con `yhuantl.cjs`: el caso `nido` entero en PC (cazadora) y en modo teléfono (Lavit), con sus dos finales; entrar a pie con los cuatro (2,1 a 2,6 s desde el camino); 100 pasos al azar por héroe en modo teléfono, sin un error; y `limites.cjs movil`, que cabe (16 texturas el programa que más pide, 94 uniformes). **Sin internet**: todo lo que se pidió jugando está en la lista, `acto1_compartido.json` no cambia, y del Nido solo es suyo el cuerpo de la Tejedora (1,2 MB).

**Flojo.** La mecha quema también a quien no venía por fuego: con un poder de fuego cerca de una tela, un descuido cuesta gente (al monje le pasó: cinco de siete). Nadie lo jugó con las manos, ni en un iPhone, ni lo oyó: la música, los sonidos y la canción son los que ya tenía, y Tunde y los siete no tienen voz grabada. El azar del teléfono sale de la tierra a veces y sigue en la Selva. Las Inundadas le cuestan a Lavit el doble que a los otros (no se tocó). Los textos nuevos (la boca, la cuenta de Oyá y Tlalli, Tunde, Jorun) esperan que Rick los lea.

**Para abrir otra** (el Manglar es la que sigue): su fila sin `gris`, copiar `yhuantl_nido.cjs` (cuarenta líneas: qué tiene de suyo, cómo se le gana, qué tiene que verse después de cada final) y sumarla a `TIERRAS` en `yhuantl.cjs`. Lo demás lo prueba `yhuantl_tierra.cjs`, igual para todas: la partida de antes, entrar a pie, la piedra, guardar
adentro, la sala, volver y los dos finales. Con la máquina cargada, sobre la página armada y no sobre la del laboratorio: si alguien toca un archivo, esa se recarga a mitad de la prueba.

## El Manglar Negro (`a3_pantano`), abierto (2 ene 2027)

**La idea: te llaman por tu nombre, y se juega entera con una ley: todo silencio tiene dueño.** La voz la pone donde quiere, el silencio lo lleva puesto. Donde las ranas cantan y hay luciérnagas no hay nadie, y lo que se pisa sostiene. Donde se callan, hay alguien. No se explica nunca en pantalla. Se aprende con el propio cuerpo:
en el Claro de las Ranas se callan a tu paso y vuelven si te quedas quieto, y entonces se ve otro hueco, que no es el tuyo y camina.

| lo que se calla | quién es |
|---|---|
| un hueco que va contigo: 10 celdas corriendo, 3 andando, nada si te quedas quieto | tú. Por ese hueco te encuentra ella |
| uno que cruza solo, por encima del agua | ella. El relámpago a veces la deja ver, parada en una pata |
| uno quieto en medio de un camino lindo | los suyos, debajo del barro |
| uno quieto con alguien que habla y **no sabe tu nombre** | un marinero de Oyá que todavía está |
| ninguno, y tu nombre escrito en el aire | nadie. Es la voz, sola |

En la Selva te delata tu ruido. Acá, el silencio que dejas.

**La ficha.** Qué decide: si corre o anda, y si cree o escucha. Qué le cuesta: andando es lento y la niebla cierra detrás, corriendo lo oyen, y quedarse quieto para oír el manglar entero es quedarse quieto. Por qué volvería: ahora la voz le sirve al revés, el silencio se puede seguir hasta agarrarla, y a los marineros se les puede
devolver la boca.

**La voz es una flecha al revés.** Llama siempre desde encima del agua, del otro lado de un camino ancho y claro. Ese camino **no lleva a ninguna parte**: termina en barro que traga. El que sigue es la raíz fea, del lado contrario. Son siete, y usa voces que ya se oyeron (`LLAMADOS`, `manglar_voz.ts`). Cada una se equivoca en algo que está en
las líneas de verdad de esa persona: Ysolde nunca te dice por tu nombre (te dice «tu carta»), Tomás es mudo, Oyá te mandó a taparte los oídos y seguir caminando y aquí te pide que no te muevas, y las ovejas de Edrin volvieron solas (el que no volvió fue él). La última es la tuya. Auren no está: en el acto 3 todavía no se lo conoce.

| archivo | qué tiene |
|---|---|
| `mundo3d/manglar_forma.ts` | **todas** las medidas: `ISLAS`, `SENDAS`, `TRAGAN`, `TRONCOS`, `BARCO`, `CHOZAS`, `MANGLES`, `SENTADOS`, `MARINEROS`, `PUESTOS`, `RONDA`, y dónde se sienta cada rana (`ranas`). Mover algo es tocar acá |
| `mundo3d/mapas/a3_pantano.ts` | el plano: lugares, cofres, quién anda, luz, y los colores del mapa (`TINTA`) |
| `mundo3d/guion_manglar.ts` | quién calla a las ranas, por dónde anda ella, la voz, el barro, la marea, los marineros, la campana y la sala |
| `mundo3d/manglar_voz.ts` | lo que dice y con la voz de quién, el nombre en el aire (`Letras`) y el susurro |
| `mundo3d/manglar_coro.ts` | `Concierto`: las ranas, las luciérnagas que se apagan, la sombra de cada hueco y la niebla de atrás |
| `mundo3d/manglar_gris.ts` | las obras en gris. Quien lo vista cambia esto |

**El nombre se dice de verdad.** `susurroDe` hace el susurro letra por letra: susurrar es soplar con la boca en forma de vocal, así que cualquier nombre que le pongan al héroe sale sin grabarlo (español y las reglas de siempre para `ch`, `ll`, `gue`, `x`). Se hace una vez, en menos de una décima de segundo, y sale de ese lado. Las letras
son las góticas de la casa, están en el mundo (las tapa lo que tengan delante) y se juntan de la niebla. Si la boca queda fuera de la pantalla, se escribe en el borde, hacia allá.

**Ella** (`S.e`). Anda por `RONDA` sin que se la vea. Si corres unos 3 s seguidos te oye, viene a unas 15 celdas y llama desde el lado contrario al suyo. Si te callas, va a donde te oyó por última vez y llama ahí: se oye tu nombre en otra parte. **Se la puede agarrar**: el que llega andando hasta el hueco la encuentra parada. Un golpe y se le
rompe una boca del collar: 75 s sin voz, y al Espejo llega con un 7 % menos de vida por cada una (hasta tres). Es de la familia de `mente3d.ts`: cada llamada suena en su boca (`menteRuido`), y los hombres de la ciénaga van a donde suena, como fueron aquella vez.

**El barro** traga a la rodilla en 3 s, frena a 0,38 y ahí ellos nadan (1,8 veces su paso). Se sale siempre caminando. **Los tres marineros** están en La Nasa Rota, entre Los que Contestaron (es el único sin rana) y en La Silla de Pescar. Se les saca el barro tocándolos, dicen lo suyo, y al rato las ranas vuelven a cantar
encima: ya no hay nadie. **La campana del barco** hace callar a la voz 26 s, y contestan «¿Capitana?» los que todavía son alguien, cada uno desde donde está. También la oyen los de abajo.

**El Espejo.** Apenas despierta se hunde y llama desde cuatro sitios, y después otra vez cada tanto (12 s, o un quinto de su vida). Entre medio la pelea es la de siempre. Tres son marineros con su cara y una es ella: la que no tiene ranas ni luciérnagas cerca. Pegarle a ella la aturde 3,4 s y la deja muda 11: no llama a nadie, se hunden los que había, y le duele un tercio más. Pegarle
a otra levanta dos del agua. A los 9 s, si no se eligió, salen todos. **Cada marinero al que se le sacó el barro es una boca menos.** El agua de esa sala no se mueve mientras ella está.

**El mapa.** Dos redes que se cruzan: el barro liso (siete ramales que mueren) y las raíces, a 2 de alto. La Raíz Madre pasa por encima del barro de Oyá: desde arriba se ve quién espera abajo. La marea sube 0,85 con los tambores del Muelle (46 s baja, 30 s alta, 7 s de aviso): con la baja se pisan cuatro raíces hundidas y con la alta
flotan tres troncos. Son atajos, ninguno hace falta. De un solo lado se abren la escala del barco (a Los que Contestaron) y la estacada (del Nido de las Garzas a la calzada). Las dos bocas del fondo se reconocen de lejos: el Templo es piedra que sube, con fuego; la Ciudad, una punta torcida con luz fría debajo del agua. Las tres hojas
de la bitácora de Ama están en el barco (cabina, mástil y proa) y salen en orden con `leerLibro`. Desde el castillo de popa la vista se abre. Hay dos secretos, están en el código con su aviso.

**El que te estudia** acá aprende de ella: si ya te seguía (`estudia`), a veces repite tu nombre un segundo después, desde otro lado. Ese sí está donde suena, y a su alrededor no canta ninguna. Ya se lo ve (abajo, «Vestida»).

**Probarlo.**
```
turno.sh sim node juego/herramientas/acto3d/manglar_plano.mjs /tmp/x.json [a3_selva]        # sin navegador: lo que se pisa con cada marea, a qué no se llega, cuánto mide creerle y cuánto no
python3 juego/herramientas/acto3d/manglar_lamina.py /tmp/x.json /tmp/plano.png
URL=... node juego/herramientas/acto3d/manglar_bot.cjs <recorre|cree|oye|jefe|agarra> /tmp/x.json   # SEM=7 JEFE=mira|adivina SACADOS=s1,s2 CUANTAS=80 HONDO=1
```
A mano, con `__acto3` puesto antes de abrir: `__manglar3.ya('alta')`, `.tañe()`, `.saca('s1')`, `.E` (ella), `.coro.H` (los huecos), `.F` (la sala). `__mareaQuieta`, `__sinVoz`, `__sinElla`, `__sinSusurro`, `__sinNieblaManglar`.

**Lo medido** (1 ene). Se pisan 26 335 celdas entre las dos mareas (la Selva, contada igual, 22 206): 26 127 con la baja y 25 173 con la alta, en un solo pedazo. 141 enemigos, 30 de ellos debajo del barro. El bot llega a los 33 sitios, abre los dos atajos y cruza por arriba y por abajo del arco. Parado en 100 sitios al azar y cambiando el agua,
los 100 quedan en piso firme y con salida a pie. Creerle a la voz mide 551 celdas y seguir a las ranas 328. Con enemigos, la arcanista del acto 3 (nivel 42), hasta dar con ella: **el que le cree** 236 y 238 s (y 231 y 234 en la vuelta anterior), cinco veces en el barro, 62 s peleando y entre media y tres cuartos de vida. **El que
escucha** 132 a 139 s en cinco corridas, ni una vez en el barro, 24 s peleando y sin sangrar. Llega igual el que no entiende, y a nadie se lo encierra. Callado y siguiendo el hueco, agarrarla tomó 14 s. En la sala, sin esquivar: **el que mira** a cuál
no le cantan las ranas tarda 37 s y le cuesta 1,4 vidas y 2 pociones; **el que adivina**, 45 y 102 s, 2 y 2,9 vidas, 3 y 4 pociones (dos
semillas). Ninguno muere. El guion cuesta 0,09 ms por cuadro. En el teléfono, 9 texturas el programa que más pide (los de esta tierra, 1 o ninguna), 460 mil triángulos y 303 llamadas en el claro de las ranas, que es el sitio más caro.

**Lo que no se probó.** Nadie lo oyó: el susurro se miró por números (las formas de la boca caen donde tienen que caer) y quedaron ocho nombres en WAV en `/tmp/w/acto3d/manglar/`. No se vio en un iPhone. En la página de verdad se entra, corre la lección y se sale a la Selva sin errores (con `__ir`: caminando por la calzada no se probó). Solo se jugó con la arcanista: a los que pelean de cerca el barro les va a doler más.

### Vestida (1 ene 2027)

`__manglarGris = true` antes de cargar deja el gris entero: la luz, las obras, las ranas quietas y las letras de antes. Nada de las medidas, las mareas, las voces ni los secretos se movió: lo único nuevo en el plano son doce cosas chicas que no se atraviesan (`SOLIDOS`) y que en el barro liso no hay ni una rana.

**La luz son ellas.** Hay dos y no se confunden: la amarilla verdosa, que late en oleadas, está donde canta alguien, encima de lo feo que sostiene. La de nácar, pareja y quieta, está en el barro liso, que es lo más lindo del mapa y donde no canta nadie. Cada hueco apaga las dos cosas a la vez: las luciérnagas, una por una hacia donde camina (tiemblan antes de irse), y el piso debajo.

| archivo | qué tiene |
|---|---|
| `mundo3d/manglar_luz.ts` | `Lamina`: una lámina de 96 x 96 celdas que anda con el héroe y se rehace en cada cuadro (lo fijo de `FOCOS` y del barro, más lo de ellas por lo que dejan los huecos). Usa el rebote en color de las Inundadas (`uRebM.w` en 2): ni una luz ni una textura más. **Mover una luz es su renglón en `FOCOS`** |
| `mundo3d/manglar_coro.ts` | `VLv`: cada luciérnaga se apaga a su hora y se refleja en el agua (la misma lista dibujada otra vez, pegada a la cara del agua). Los mangles grandes prenden y apagan enteros, todos juntos |
| `mundo3d/manglar_ranas.ts` | `Ranas`: las que entran en la pantalla, vivas, en tres dibujos. Se les infla la garganta cuando cantan, se achatan cuando se callan. A uno que corre le saltan, a ella no |
| `mundo3d/manglar_letras.ts` | `LetrasVivas`: el nombre hecho de agua, letra por letra, con gotas que suben y otras que cuelgan. Un texto largo va en dos renglones. Si está sobre el agua, el agua lo repite |
| `mundo3d/manglar_talla.ts` | la raíz (`raizV`), el mangle que busca el agua con las patas (`mangle`: ninguna cae donde se pisa), lo que se camina (`caminos`), el barro liso con sus flores (`barro`), la ropa que mueve el viento (`ropa`), juncos y raíces que respiran (`orillas`), tabla y paja |
| `mundo3d/manglar_lugares.ts` | los dieciocho lugares y el barco, en el orden del mapa (`vistela`), y lo que se mueve |
| `mundo3d/manglar_gente.ts` | Los que Contestaron: el cuerpo de verdad del hombre de la ciénaga, sentado a la fuerza (`SIENTA`) y pasado a piedra al cargar (`enPiedra`). Los tres que todavía están tienen ojos, respiran y te siguen |
| `mundo3d/manglar_vida.ts` | garzas que duermen y levantan vuelo, el pez, el barro que respira, el que te estudia, y los que solo se ven lo que dura un relámpago |
| `mundo3d/manglar_suena.ts` | la cama del coro (se corta de golpe, vuelve de a poco) y la lluvia según en qué pega: agua, hoja, tabla, barro. Se hace al entrar, de a tres milésimas por cuadro. `__sinCamaManglar` |
| `agua3d.ts` | `uQuieta` (dónde el agua no se mueve y devuelve lo que mira) y `uSinR` (quién no se refleja). Apagadas en todas las demás tierras |

**El Espejo.** El agua de esa sala está quieta del todo mientras ella vive, y devuelve a los que están parados en ella. A ella no, ni ahí ni cuando la deja ver un relámpago en el resto del mapa. Ahora son tres señales para elegir y cualquiera alcanza: la que no se refleja, la que no tiene luciérnagas, la que no tiene quien cante.

**Lo que la ley dice sin una palabra** (y el que juega sin sonido lo ve igual): a uno que corre las ranas le saltan de los pies, a ella se le congelan. Las garzas que duermen paradas en una pata son blancas y quietas, se parecen demasiado, y a su alrededor canta todo el mundo. De los dieciséis que se sientan, tres dan vuelta la cabeza para mirarte, más de lo que da un cuello. En el Caserío de los Sordos ella aprendió a escribir: en las paredes hay cuatro nombres, y uno es el del héroe. Las Casas de Espaldas tienen las ventanas clavadas y manos de barro del lado de afuera. El relámpago, uno de cada dos, deja ver parados en lo hondo a los que siempre están.
**El que te estudia** aprendió de ella: una sola vez en la vida de un héroe (`manglar_eco` en `visto3d`), y solo si ya lo seguía de antes, es él quien dice el nombre, un segundo después y de otro lado. Se lo ve parado ahí, y cuando uno va ya no está.
**Las dos bocas del fondo** hablan de lo suyo (`muestra.ts`): la escalera de la torre tiene el agua adentro, las raíces no sueltan la puerta del Templo. Con el Manglar abierto, el rastreador lleva hasta cada una y recién después dice lo suyo.

**Lo medido, vestida** (`claridad.cjs`, diez sitios, PC; entre paréntesis el peor). Arriba, parado. Abajo, adentro del hueco que uno deja corriendo, que es lo más negro que se puede estar:

| | claridad | contraste | despega |
|---|---|---|---|
| cazadora | 88 (81) | 55 (42) | 19 (14) |
| monje | 88 (75) | 56 (41) | 27 (19) |
| arcanista | 106 (87) | 58 (46) | 25 (21) |
| alquimista | 113 (105) | 51 (40) | 27 (20) |
| cazadora, teléfono | 93 (83) | 51 (41) | 21 (15) |
| en el hueco: cazadora | 85 (81) | 47 (44) | 21 (18) |
| en el hueco: monje | 84 (78) | 49 (45) | 29 (24) |
| en el hueco: arcanista | 101 (98) | 49 (46) | 25 (21) |
| en el hueco: alquimista | 110 (106) | 53 (44) | 28 (22) |

El peor sitio de los cuatro queda igual o por encima del peor del Bosque en las tres columnas. En el teléfono, de 77 a 134 llamadas y de 163 a 240 mil triángulos en los cuatro sitios de la lámina (el gris pedía 303 y 460 mil). En PC, los dieciocho, de 153 a 427 llamadas y de 354 a 550 mil triángulos. Las obras enteras son 390 mil triángulos quietos en PC y 214 mil en el teléfono, y se tallan en cerca de un segundo al cargar. Por cuadro, la lámina, las ranas, las luciérnagas y lo que vive cuestan medio milisegundo entre todos, en esta máquina cargada. `limites.cjs movil`: todo cabe (16 texturas el programa de luz de siempre, los de esta tierra 1).

**Los bots del gris, vestida**: recorre todo sin encerrarse (37 tramos, ningún error). El que escucha llega hasta ella en 140 s sin pisar el barro (en gris, 134), el que le cree en 228 s y cinco veces en el barro (236). En la sala, el que mira a quién no le cantan: 37 s, 0,9 vidas y 1 poción (39, 1,4 y 2). El que adivina: 87 s, 1,6 vidas y 2 pociones (104, 2,9 y 4). Agarrarla callado, 14 s (14). Se pisan las mismas celdas (26 222 con la baja, 25 260 con la alta) y se llega a los mismos sitios.

**Pruebas.**
```
URL=... node juego/herramientas/acto3d/manglar_mira.cjs /tmp/x.png pc|movil dieciocho|leccion|espejo|"nombre:a,b:ms:js;..."     # NOMBRE=Ana  CERCA=450x250  LIMPIA=1  SUELTAS=1  ENEM=1
URL=... JS="__banco.cada=()=>{__manglar3.S.v=7;__manglar3.S.tuyo=10}" node juego/herramientas/acto3d/claridad.cjs - pc a3_pantano monje "claro:139.8,221.3"     # adentro del hueco
```

**Lo que se aprendió.**
- La luz primero, y antes que la luz la idea: con dos luces que no se mezclan (`D` se apaga en el barro liso) el camino bueno y la trampa se leen sin un cartel. Cuando la de ellas se derramaba en el barro, el barro parecía pasto.
- Un cuerpo del juego, sentado con doce giros y pasado a piedra, vale más que cualquier bulto tallado, y quieto no cuesta nada.
- Lo que cuelga de una letra se saca de su base, no de copias corridas de la letra: corridas parecían un reflejo mal puesto.
- El nombre se pone por delante de los troncos sin moverse en la pantalla (`uDel`), así se lee entero. Lo demás lo sigue tapando.
- Todo lo alto que se agregue va en `TAPAN` o en `MANGLES`: si no, la ventana no se abre y el héroe se pierde atrás.
- `arma.mjs` y `ve.py` (en el taller, no en el repositorio) miran las piezas sin navegador. Con la fila llena ahorran una hora.

**Falta.** Nadie lo vio en un iPhone ni en una tarjeta de verdad, y nadie lo oyó: la cama del coro, las cuatro lluvias y el susurro están medidos (volumen y bandas) y en WAV en el taller. Su gesto para cuando la agarran y cuando se hunde en la sala. Que la mano de los que se sientan agarre algo suyo. El vuelo de las garzas de cerca es simple. Las hojas de los mangles son pocas y planas: casi siempre las corta el techo, pero en los bordes se nota. La campana, la escala y la estacada se mueven, y el farol de la calzada no se hamaca.

**Lo que marcó quien lo miró sin saber nada (2 ene 2027).** Entendió la trampa (una voz que llama para que pises y te hundas) y le dio ganas de seguir, pero las ranas le parecieron matas, las luces Navidad, el barro una calcomanía, y un tronco tapaba al héroe. Quedó así:
- **Las ranas** (`manglar_ranas.ts`): lomo casi negro, ojos grandes que agarran la luz y tamaños muy distintos (grandes con grandes, chicas con chicas). Van a montones (cada una se corre hacia las suyas), y siguen en todas partes a propósito: un piso sin ranas es alguien, así que no puede haber claros por azar.
- **Las luciérnagas** son puntos y solo unas pocas son grandes. Donde alguien calla se va también la luz que no era de ellas (`manglar_luz.ts`).
- **El barro** tiene su clase propia, la 13 (`fango_glsl.ts`): barro fino y parejo, charcos oscuros y espejados, vetas de nácar apenas, burbujas que se inflan y revientan, el anillo de cada gota y la raya de espuma en el borde. (La primera versión iba marmolada y pareció aceite.)
- **Las letras se abren alrededor de uno** (`LetrasVivas.yo`), y la ventana de los troncos es más ancha.
- **Lo alto que se corta**, en una tierra a oscuras, se apaga y se va a jirones (`uCorta.z` en 2): no se ve la trama de puntos, parece un tronco roto.
- Los que Contestaron llevan cada uno su ropa y su tamaño.
- **La turba viva** (`__turbaSeca` la quita): el claro era un campo liso con un ruido encima. Ahora hay agua entre la turba, charcas y los hilos que las juntan. Una sola cuenta (`charcoEn`, `manglar_ruido.ts`) la usan el piso (`plano.extra.charco`, que cualquier tierra puede dar), lo que crece (`turba`, `manglar_talla.ts`: raíces que salen a
  respirar como dedos, junco en cada orilla, retoños de mangle y la hojarasca que flota) y el reflejo de las luciérnagas, que se dibujan otra vez pegadas a cada charca a la altura de su piso (`uEsp` en 2, `manglar_coro.ts`). El agua va negra y espejada (`cueva.w` en `luz.ts`): con la luz del sitio devuelta pareja parecía pintura verde.

### Se abre (2 ene 2027)

Fuera `gris`. **El río negro se fue para adentro**, de golpe, como quien toma aire antes de llamar: por eso se puede pasar. En la calzada de la Selva quedó lo que había debajo: los mojones negros y con hierba hasta donde llegaba, la hierba del fondo acostada toda para el mismo lado, cuatro peces que no alcanzaron a irse, dos hilos de agua que todavía se van, y el surco ancho de lo que nadaba, que
se fue con él. Adentro cantan las ranas, y cada tanto se callan todas a la vez. El héroe lo dice una vez. Es `bajante` en `bocas_selva.ts`, sale sola cuando la tierra está en la lista y `__sinBajante` (antes de cargar) la quita: queda la calzada seca y con sol.

| qué | dónde |
|---|---|
| el mapa dice lo mismo que el piso: raíces y tablas en madera clara, el barro liso pálido y frío, el Espejo un pozo de tinta | `TINTA` en `mapas/a3_pantano.ts` |
| las dos puertas del fondo no llaman mientras no estén sus tierras (ni arco ni luz): una la cierra el agua y la otra las raíces | `s.cerrada` en `mapas/a3_pantano.ts` |
| Oyá cuenta a sus tres: a cuántos les sacaste el barro de la boca. Una vez por cada cuenta, y se puede volver por los que faltan | `SUYOS` en `manglar_voz.ts`, colgado de `__colaDicho3d` (`nido_gente.ts`) |
| la medida de cada héroe | `CLASE_EN.a3_pantano` en `nivel3d.ts` |
| los bots pelean con los cinco (`CLASE=`), siempre con la gente del acto 3, y uno juega **sin sonido**: mira el cuadro como sale en la pantalla y elige a la que no tiene luciérnagas (`JEFE=luces`) | `manglar_bot.js` |

**La misión.** `m3_bruja` la da Oyá, se entrega hablándole, y ahí mismo da `m3_escalones`; Jorun da `m3_idolo`. Las dos mandan al fondo del Manglar: el rastreador lleva hasta la boca que toca y, después de verla, dice «Las raíces no sueltan la puerta del Templo» y «La escalera de la torre está llena de agua hasta arriba». Una partida con el encargo a medias lo sigue donde iba.

**Lo medido**, con `&acto=3` (sin eso el banco pone la gente del acto 1: los números de arriba son de esos y no sirven). Pociones en todo el recorrido, sala incluida, sin esquivar nada, una semilla. Nadie muere:

| | llega a ella en (s) | la sala (s) | pociones |
|---|---|---|---|
| **escucha** (arcanista, monje, Lavit, cazadora, templario) | 168, 163, 178, 138, 238 | 69, 20, 84, 39, 38 | 7, 11, 6, 6, 9 |
| **le cree**, y en la sala adivina | 280, 214, 326, 246, 316 | 56, 75, 101, 61, 47 | 12, 10, 11, 4, 11 |
| **sin sonido**, solo la sala, sin haber sacado a nadie (con un 14 % menos de golpe) | | 54, 19, 84, 78, 41 | 7, 0, 2, 5, 8 |

El que escucha no pisa el barro ni una vez; el que le cree, cinco. Antes de la medida Lavit gastaba 21 y la cazadora 2. El que mira solo la pantalla ve de 0 a 42 puntos de luz alrededor de ella y de 77 a varios miles alrededor de las otras: no hay que oír nada para acertar.
Con `sim.mjs` (pociones cada cien bajas, cuatro semillas, en ese orden; el ruido llega a la mitad): 8,0, 10,1, 13,1, 6,4 y 5,0. La Selva da 4,2, 6,9, 6,0, 7,4 y 0,6, el Nido 4,2, 3,3, 6,0, 3,8 y 0,3, y las Inundadas, con su medida nueva, 11,5, 4,1, 12,0, 13,1 y 6,2: aprieta más que las dos primeras y queda pareja con las Inundadas (el promedio, 8,5 contra 9,4). El simulador no conoce ni el barro que agarra ni la sala.
El nombre se probó con «Jo», «Maximilianobravo» (dieciséis, lo más que se puede escribir), «Íñigo Ñúñez» y «Ana de la Peña X», en los dos idiomas y en modo teléfono: se lee entero y se susurra (de 0,8 a 2,7 s). Uno sin ninguna letra no suena, y no falla.
Ahí aparecieron dos cosas que ya están arregladas. En el teléfono, lo que llamaba desde la derecha se escribía debajo de los botones: ahora sale de ese lado, por encima de la cabeza (`alBorde`). Y uno de cada tantos llamados no se veía: la letra de ancho impar la rechazaba la tarjeta (`manglar_letras.ts`).
En la página armada, con `yhuantl.cjs`: el caso `manglar` entero en PC (cazadora) y en modo teléfono (templario); entrar a pie con los cinco (4 a 5 s desde el último mojón); 100 pasos al azar por héroe adentro, en modo teléfono, sin un error; y `limites.cjs movil`, que cabe (15 texturas el programa que más pide). **No se refleja**: 141 miradas en la primera lección (5 dentro del relámpago) y en la sala, ni una falla, y al salir de la tierra se apaga. **Sin internet**: todo lo que se pidió jugando está en la lista,
`acto1_compartido.json` no cambia y la descarga no crece: los dos cuerpos suyos (La que Llama y el hombre de la ciénaga, 1,4 MB) ya viajaban.

**Lo que se lee cada uno**, con las charcas negras (diez sitios, PC, con la ropa del acto 3; entre paréntesis el peor):

| | claridad | contraste | despega |
|---|---|---|---|
| arcanista | 99 (93) | 48 (37) | 25 (19) |
| monje | 91 (84) | 42 (32) | 31 (27) |
| alquimista | 114 (107) | 55 (42) | 27 (20) |
| cazadora | 86 (80) | 48 (35) | 19 (13) |
| templario | 126 (120) | 72 (60) | 35 (31) |
| teléfono: arcanista | 98 (89) | 47 (42) | 25 (20) |
| teléfono: cazadora | 92 (89) | 49 (43) | 19 (15) |
| teléfono: templario | 129 (127) | 74 (59) | 35 (32) |
| en el hueco: cazadora | 83 (80) | 46 (40) | 21 (19) |
| en el hueco: monje | 87 (84) | 42 (32) | 33 (32) |

El peor sitio de todos queda por encima del peor del Bosque en claridad y en despega. En contraste, no: en el Espejo la arcanista da 37 (el Bosque, 38), el monje 32 (35) y la cazadora 35 (42). El agua quieta devuelve al héroe justo debajo de él.

**Flojo.** En el simulador no llega a ser la que más aprieta. Nadie lo jugó con las manos, ni en un iPhone, ni lo oyó. El contraste en el Espejo, arriba. En el simulador, al templario el Manglar casi no lo despeina: jugado con el guion gasta lo mismo que los otros. De la calzada, lo que más se ve es el agua negra y el surco: la hierba y los peces son chicos a la distancia del juego. Los textos nuevos (la calzada y las cuatro cuentas de Oyá) esperan que Rick los lea.

## Las Calles de la Ciudad Hundida (`a3_hundida1`), vestida y todavía cerrada (1 ene 2027)

**La idea: la noche en que la ciudad se hundió se repite, y se juega entera con una ley: a cada uno lo paró una cosa, y la cosa sigue ahí.** Una cuerda, una tranca, una llave que se cae, un hueco. El que sigue a uno hasta el final ve qué lo paró. Lo que se quita de en medio queda quitado, y la próxima noche ese sigue de largo.
Y el que sigue le abre el paso a otro. No se explica nunca en pantalla.

**La ficha.** Qué decide: a quién sigue esta noche (son doce, y pasan todos a la vez), dónde lo agarra la crecida, y qué le quita a quién. Qué le cuesta: una noche siguiendo a uno es una noche sin ver a los otros, y cada cosa está del otro lado de donde se la ve. Por qué volvería: queda gente parada en una puerta, y desde los
techos vio la calle que le falta, y desde la calle el techo.

| quién | dónde se queda, todas las noches | qué lo paró | cómo se quita | después |
|---|---|---|---|---|
| el perro | tira de la cuerda en el malecón, a la vista de la entrada | la cuerda | se la toca | sube por el techo caído: enseña la primera subida. Si el niño ya pasa, corre detrás de él |
| la mujer y el niño | golpea la puerta que hay al lado del horno | una tranca, del lado de la plaza | por la plaza, desde el zaguán | suben a la azotea de la plaza. La puerta queda abierta: los Telares y la plaza se unen |
| el sacerdote | en el séptimo golpe baja la compuerta, y la aguanta con la espalda | le falta la viga | es **la tranca de la otra puerta**: tiene las dos puntas gastadas | la compuerta aguanta 22 s más, para todos y para siempre. Él se va a la azotea de la plaza |
| la farolera | prende cinco faroles de siete | el tiempo | lo da la viga | prende los dos que nunca se usaron, y el último alumbra un nicho |
| el guardia y el preso | uno de cada lado de las rejas | la llave se le cae al guardia en el tercer golpe, en el desagüe del puente | se la levanta y se abre | el guardia se salva. El preso corre al torno y suelta la cadena del canal |
| el barquero | sale de la única casa con luz de su barrio y sube por el canal, al revés de todos. Empuja la cadena con la canoa | la cadena | la suelta el preso | llega al muelle, sube a la niña, y su canoa queda cruzada: une los Tamborileros con los del río |
| la niña del tambor | espera en el muelle, mirando a la plaza | nadie llega | el barquero o su padre, el que llegue primero | |
| el que toca | no suelta los palos | alguien tiene que tocar | tocar del otro lado del cuero, cuatro latidos seguidos junto con él, de noche | se va a buscar a la niña. El tambor sigue solo |
| el ladrón | en el séptimo golpe salta con el saco y no llega | el hueco entre el techo y la Torre | la palma seca que hay al borde: con las dos manos, cae | la palma queda de puente a lo más alto de la ciudad |
| ella | sale del Palacio y baja por la calzada hasta el agua, sola | nada | no se puede | cuando toca el río, el río entra. La puerta del Palacio la abre ella |

Con las seis cosas quitadas ya no baja nadie a la calle: la noche siguiente están todos en los dos techos que dan a las gradas, callados, y la miran pasar. Ella se da vuelta una vez. La puerta del Palacio no se vuelve a cerrar. Nunca lo miran a uno; el que se salvó, sí.

**La vuelta** (`Noche`, hundida_noche.ts): calma 74 s, noche 62 (siete golpes, uno cada nueve), sube 16, alta 58, baja 14: 3:44 en total. Cada cosa pasa en un golpe, así que se aprende de oído. Quitar algo a mitad de noche vale en el acto: el que le abre la puerta a la que está golpeando la ve pasar. Con un tambor la ciudad se acuerda: el de la plaza y los tres
chicos de las azoteas empiezan la noche, y con el agua arriba la hacen bajar antes. Así nadie espera.

**Dos ciudades en las mismas celdas.** Abajo, la calle (0) y el canal (-3,6). Arriba, las azoteas (4,6 a 5,2), que nunca se mojan: el agua sube a 4,2 y las canoas quedan en fila de techo a techo. Zaguanes y arcos se pasan por arriba y por abajo. Desde la calle las casas son pared (ni se ve ni se tira a través). El agua no apura ni pega: lo levanta a uno despacio
entre las ventanas prendidas, mientras flota nadie lo toca, puede nadar hacia el techo que quiera, y si no elige lo deja en el más cercano. De cada azotea se baja por una escalera o por un toldo.

**Los que pelean.** Los ahogados son los de esa noche que no tienen nombre. Con el agua abajo andan por su calle; mientras suenan los tambores no le pegan a nadie, se paran y miran pasar (si se le pega a uno, despiertan los que tiene cerca); con el agua arriba están en el fondo, de pie, mirando para arriba, y los seis más cercanos se le van juntando debajo: donde uno espera arriba, lo esperan abajo. Las azoteas son de los diablillos. En el atrio, las damas de la Novia.

**El mapa.** La calzada va derecho del río al Palacio, con el canal al lado. Al oeste los Telares, la plaza y el mercado; al este los Tamborileros; abajo los que vivían del río. Trece lugares con nombre, cinco de ellos rincones. A la entrada la vista recorre la calzada y vuelve. El barco de Ama pasa por el río del este entre el cuarto y el séptimo golpe: se lo ve desde lo más alto
de la Torre. Hay dos secretos, están en el código con su aviso. **La cara sur de la casa del tambor va vacía, y el agua de enfrente también**: el porqué está en `RESERVADO` (hundida_forma.ts), y es lo primero que tiene que leer quien la vista.

| archivo | qué tiene |
|---|---|
| `mundo3d/hundida_forma.ts` | **todas** las medidas: `SUELOS`, `CASAS`, `DOBLES`, `ESCALERAS`, `TAPIAS`, `FLOTAN`, `TOLDOS`, `CIERRAN`, `COSAS`, `FAROLES`, `SITIOS`, `RESERVADO`. Mover algo es tocar acá |
| `mundo3d/hundida_noche.ts` | la noche, sin nada de dibujo: el reloj, los siete golpes y el camino de cada uno (`plan`). Un camino se escribe una vez y dice dónde se para hasta que le quiten lo suyo (`para`) |
| `mundo3d/hundida_puesto.ts` | quién anda, los cofres y los nombres de los lugares |
| `mundo3d/mapas/a3_hundida1.ts` | el plano y los suelos. Lleva `gris = true` (cerrada: solo con `__acto3`) |
| `mundo3d/guion_hundida.ts` | la marea, el agua que levanta, arriba y abajo, los de esa noche en pantalla, la tregua, lo que se toca y lo que se guarda (`hundida3d`, opcional) |
| `mundo3d/hundida_gris.ts` | las obras en gris (con `__hundidaGris`). Las de verdad, abajo |

**Probarlo.** Casi todo corre sin navegador:
```
npx tsx juego/herramientas/acto3d/hundida_plano.mts /tmp/x.json                       # diez segundos: lo que se pisa, a qué se llega, que nadie atraviese una pared, y dónde termina cada uno según qué se quite
python3 juego/herramientas/acto3d/hundida_lamina.py /tmp/x.json /tmp/plano.png [baja|alta|noche|doble]
turno.sh sim node juego/herramientas/acto3d/hundida_bot.mjs <recorre|parado|sigue|noentiende|entiende> [semillas]     # el juego y el guion de verdad, en node. HEROE=monje TOPE=900
URL=... node juego/herramientas/acto3d/hundida_mira.cjs /tmp/x.png [pc|movil] ["nombre:x,y:fase,segundo:arriba:todo;..."]   # momentos en una lámina, con llamadas y triángulos
URL=... node juego/herramientas/acto3d/hundida_pagina.cjs /tmp/carpeta [pc|movil]                                     # en la página de verdad: la llegada, la crecida, salir y volver
```
A mano, con `__acto3` puesto antes de abrir: `__hundida3.ya('noche', 30)` lleva el reloj a ese segundo, `.quita('puerta')`, `.N` (la noche), `.guardada()`. `__nocheQuieta` para el reloj, `__sinVistazos` la mirada del principio, `__sinGente3` esconde a los de esa noche.

**Lo medido** (1 ene). Se pisan 28 016 celdas entre las dos aguas (el Manglar, 26 335; las Inundadas, 13 907): 24 904 con el agua abajo y 10 716 con el agua arriba, que son una sola red de techos y canoas. 211 enemigos, 120 en la calle y 91 en las azoteas. Parado en 120 sitios de la calle al azar con la crecida encima, los 120 quedan en un techo con salida por las dos aguas, a
7 celdas de donde estaban (la mitad de las veces) y a 30 a lo sumo. El bot que la recorre llega a los 45 sitios, a los 17 cofres, toca las seis cosas y sale por las dos puntas, sin trabarse.
- **El que sigue a cada uno** va a 2 o 3 celdas del que camina y a 5 del que corre. Hasta dónde llegan (segundos desde el primer golpe; el río entra a los 62, o a los 84 con la viga):

| | el perro | la mujer y el niño | el guardia | el preso | el barquero | la niña y su padre | el ladrón | el sacerdote | la farolera |
|---|---|---|---|---|---|---|---|---|---|
| lo para lo suyo a los | 0 | 23 | 25 | 0 | 25 | 0 | 29 (salta a los 55) | 54 | 62 |
| si se lo quitan, llega a los | 7 | 35 | 39 | 27 | 31 | 35 | 40 | 87 | 89 |

- **El que no entiende nada** (no toca nada, camina hacia lo que ve) entra al Palacio siempre: en seis corridas, a los 83, 152, 278, 295, 394 y 491 s. Cuatro veces por la puerta cuando ella sale, dos por las canoas. Sin muertes, de 0,1 a 6,5 vidas de daño.
- **El que entiende** quita las seis cosas en 278 a 290 s, sin llamar a la noche ni una vez, y ve la última a los 503: tres vueltas. 4 vidas de daño y 4 a 6 pociones en los 11 minutos, sin muertes, sin esquivar (la arcanista del acto 3, nivel 42). Con las cuatro clases en `sim.mjs` (sin el guion): de 6 a 10 s por grupo y de 3 a 14 pociones cada 100 bajas, sin muertes.
- **Lo que cuesta.** De 220 a 480 llamadas en PC con 0,5 a 1,1 millones de triángulos (el Bosque, 600 y 1,4), y de 190 a 280 en el teléfono con 0,4 a 0,7. Ningún programa nuevo de la tarjeta. El guion, 0,1 a 0,2 ms por cuadro; mientras el agua se mueve, 4 ms cada medio segundo (en la nube, cargada).
- **En la página de verdad** (PC): la mirada de la llegada, los golpes, la crecida que lo levanta a uno y lo deja en el techo, el barco desde la Torre, salir al Manglar y volver por el Palacio con lo quitado guardado, sin un error. En modo teléfono, lo mismo hasta salir al Manglar; la vuelta no se pudo ver (la nube se quedó sin memoria y cerró el navegador).

**Flojo del gris, que sigue.** El hilo del tambor (tocar junto con él) no lo probó nadie con las manos. El que entiende y el que no, medidos solo con la arcanista. Nadie que no leyó esto miró una noche entera y dijo qué entendió.

### Vestida (1 ene 2027)

**La imagen que manda: la ciudad se acuerda.** Hay dos ciudades en las mismas paredes. La que quedó (piedra comida hasta la marca del agua, algas, conchitas, ventanas ciegas, la calle con barro y ramas) y la de esa noche (cal nueva, pintada, prendida, barrida). Con cada golpe sale del tambor un frente de tinta que corre por fachadas, calles y azoteas, y entre golpe y
golpe las ventanas se van prendiendo de a una. Con el séptimo está entera y les tiran flores desde los techos. Ahí entra el río, le lava la pintura de abajo hacia arriba, y con la baja lo que quedaba en los techos vuelve al tambor como tinta al frasco. `__hundidaGris = true` antes de cargar deja el gris entero.

**El recuerdo, para cualquier tierra** (`recuerdo_glsl.ts`). Es una cuenta sobre el sitio del mundo, sin una sola textura: la pared, el piso, lo que cuelga y la luz preguntan `recuerdo(p)` y les contesta el mismo borde en el mismo sitio. Para usarlo:
1. `RECUERDO.uMemo.value.set(x, z, hasta dónde llegó, 1)` en cada cuadro y `olvida()` al irse. **Ponerlo antes de armar la lámina de luz**: cuándo le toca a cada sitio se cuenta desde ahí.
2. Las piezas de siempre se destiñen solas donde no llegó. El suelo también.
3. Lo que tenga un antes y un después de verdad usa estas clases de pieza: `CAL` (muro o azotea: dos pinturas enteras), `PAÑO` (trapo roto o tela con su dibujo, y con 4 es red), `SOLO` (está nada más cuando se acuerda), `RESTO` (nada más cuando no), `VIDRIO` (ventana ciega o prendida, con gente que pasa o con peces si tiene el agua encima), `CUERO` (tiembla con el golpe), `FIJO` (no cambia nunca).
4. `uMemoA.x` es hasta qué altura lo lavó el agua, `.y` el golpe (1 y baja), `.z` en cuántas celdas pasa de pálido a lleno, `.w` a qué altura está el agua ahora. `uMemoB`: la ola, cuánto treparon los cangrejos, el golpe en lo prendido, y a qué altura está la marca.

**El encaje es uno solo** (`encaje_glsl.ts`, `encaje(q, roto)`): `q.x` a lo largo del borde, `q.y` de la punta hacia adentro. Lo usan la ola y el piso. El vestido de la Novia tiene que salir de ahí.

| archivo | qué tiene |
|---|---|
| `recuerdo_glsl.ts`, `encaje_glsl.ts` | la técnica, las clases y los dibujos de cada barrio (`motivo`, seis, hechos para acá) |
| `hundida_luz.ts` | el aire, las nubes que le corren a la luna, y la lámina que anda con el héroe: luna, ámbar de las ventanas, oro del Palacio y la claridad del recuerdo, cada cosa con su hora. Mover el oro es `ORO` |
| `hundida_talla.ts` | el muro que se engorda y dobla la esquina, el pretil que se abre donde se pasa (`bordes`), los remates, ventanas, puertas, escaleras, tinajas, tambores, paños. Solo se hacen las caras que la cámara ve |
| `hundida_azoteas.ts` | las dieciséis vidas. Dónde va cada una lo reparte `rincones()` en `hundida_forma.ts`: contra el pretil de atrás, lejos de los caminos de la noche, los cofres, las canoas y los toldos. Lo alto cierra su celda |
| `hundida_cuelga.ts` | lo que cuelga en cada barrio, los `ENSERES` de la calle, el mercado, la plaza, el atrio, el jardín de flores de tela y lo que el agua dejó tirado |
| `hundida_obras.ts` | pone todo, mueve lo que se mueve, y `memoria(n, y)`: dónde va la tinta en cualquier segundo de la vuelta. `LLEGA` son los siete radios |
| `hundida_vida.ts`, `hundida_suena.ts` | cangrejos, peces, garzas, gatos, lo que trae el río, el farol que se va. Y a qué suena (`hornear/sonido/hundida3d.py`, banco `hu3`) |

**Lo que se entiende sin leer.** La marca del agua está a 4,2 en toda la ciudad: abajo piedra, arriba cal. Los cangrejos trepan desde que ella sale y se juntan en los pretiles, que es donde no moja. La ola entra por la calzada con la punta en encaje y trae siempre las mismas nueve cosas al mismo sitio. Los faroles cuelgan cada uno más alto que el anterior: por eso el agua los apaga de a uno, con su humo.
Las canoas tiran de la soga mientras suben. Arriba el agua es clara, las ventanas siguen prendidas y los ahogados tienen luz en la cara.

**A qué suena.** El mismo golpe lo contesta cada barrio: los palos de los telares, los tambores de las casas, las conchas del mercado, el jade del atrio. Donde vivían los del río no contesta nadie.

**Lo medido.** PC, los trece lugares con las tres aguas: de 321 a 541 llamadas y de 1,0 a 1,8 millones de triángulos. En el mismo sitio y con la misma gente, el gris da 417 y 1,11 y vestida 421 y 1,34: casi todo lo que se ve ahí son los cuerpos. Teléfono: de 203 a 299 llamadas con 0,5 a 0,7 millones en la misma cuenta, y por cuadro corriente 137 llamadas y 320 mil (`claridad.cjs movil`).
Todo lo quieto de la ciudad entera pesa unos 420 mil triángulos con los cangrejos. En el procesador, de 0,2 a 0,35 ms por cuadro. Ningún programa pasa de 16 texturas ni de 8 varyings (`limites.cjs movil`). En la página de verdad, la vuelta entera, salir al Manglar y volver con lo quitado guardado, sin un error.
Los cinco bots del gris, enteros, con los muebles puestos: BIEN en los cinco, los mismos 45 sitios y los mismos tiempos. La prueba sin navegador, TODO BIEN.

| teléfono, seis lugares | claridad | contraste | despega |
|---|---|---|---|
| arcanista | 107 · 109 · 106 | 43 · 56 · 65 | 30 · 24 · 36 |
| monje | 83 · 88 · 90 | 46 · 62 · 67 | 31 · 26 · 37 |
| cazadora | 100 · 100 · 101 | 48 · 60 · 64 | 24 · 20 · 25 |
| templario | 150 · 153 · 154 | 92 · 71 · 83 | 40 · 32 · 31 |

**Lo que se aprendió.** Un aro pintado en el piso se lee como aviso de un golpe: en las azoteas no hay ninguno (los tres del suelo de la plaza son piedra, rotos, y con motivo). Una luz que solo se ve cuando algo pasa hay que calcularla del reloj y no de un aviso, porque las pruebas saltan de un segundo a otro. Lo que cruza de techo a techo mide medio paso: más ancho tapa. Lo rojo sobre cal se
reconoce a la primera (los cangrejos eran pardos y no se veían).

(Cada número, tres veces: la calma, la noche entera, el agua arriba.)

**Flojo.** Nadie la vio en un iPhone ni con una tarjeta de verdad, y los sonidos no los oyó nadie. Los de esa noche ya tienen cuerpo («Los de esa noche», abajo), menos la Novia. El que nada no tiene un movimiento suyo. Las garzas duermen y no se despiertan. En PC los lugares con más gente pasan del gasto del Bosque: si hace falta bajarlo, lo primero es
quitarle la sombra a las vidas de las azoteas (`Obrador.cierra`). El medio de las azoteas grandes va casi vacío a propósito, porque ahí se pelea. Falta la prueba con alguien que no sepa nada: las cuatro tomas limpias son `limpia_1` a `limpia_4` en `/tmp/w/acto3d/hundida1b/`.

## El Palacio Ahogado (`a3_hundida2`), vestido y todavía cerrado (2 ene 2027)

**La idea: una boda que no termina, y se juega entera con una ley: lo que falta en el cuarto está en el reflejo, y está de verdad para el que no rompe el agua.** En el piso hay un dedo de agua quieta. Arriba está todo roto. Abajo, la noche de la boda sigue, entera, con techo, con gente y con luz. Una pared lisa que en el agua tiene puerta se
abre si uno se para donde estaría. Una mesa vacía tiene una copa. Un puente que se cayó aguanta al que lo camina. Correr y pegar rompe el agua, y mientras se calma (un segundo largo) no se ve nada. No se explica nunca en pantalla.

**La ficha.** Qué decide: cuándo quedarse quieto, que es ver todo, y cuándo romper el agua, que es pelear a ciegas. Qué le cuesta: quieto lo alcanzan, y a las patadas despierta la mesa entera. Por qué volvería: **en todo el palacio no hay una sola llave.** Con lo que se aprende al final, desde la primera escalera se llega a ella en medio minuto, y por tres
puertas que no son lo mismo: la de los invitados, la de la novia (sus damas lo toman a uno por ella y van detrás, como si llevaran la cola, hasta que pega) y la del rey (ella cree que llegó, y se olvida de la pelea en el acto).

| sala | arriba | abajo, en el agua | qué enseña |
|---|---|---|---|
| la Escalinata | cuarenta escalones y una pared tapada | llegan todos vestidos de fiesta. Uno solo se va, por la puerta chica, y mira atrás una vez | la primera puerta, con los dos fustes todavía a la vista |
| el Jardín de Adentro | un estanque, una isla, un puente caído | el puente no se cayó | caminar sobre lo que solo está en el reflejo. Corriendo deja de estar (al que se cae se le dice, una vez, cómo se camina) |
| el Salón de los Invitados | la mesa puesta, las sillas corridas | comen y bailan. Al que se queda quieto lo miran de a uno. En la mesa alta hay dos sillas vacías, arriba y abajo | los que pelean solo se ven abajo |
| la Cocina | ganchos sin nada | el copero espera a que lo llamen, y dos sacan comida por otra puerta | una cosa, y no una puerta: la copa |
| la Galería de los Ídolos | diez ídolos con los ojos cerrados y un nicho vacío, el que tiene Jorun | once, con los ojos abiertos. Diez miran todos a la misma pared. El que falta te mira a ti | la mirada dice dónde está la puerta |
| el Cuarto donde la Vistieron | once peines | la visten, y ninguna le pregunta | lo que ella va a pedir |
| los Cuartos del Rey | la cama hecha y los baúles vacíos | el rey la espera en la ventana, con los brazos abiertos, al lado de una puerta con luz | **la mentira**: el agua no es agua, es un piso pintado |
| el Salón del Trono | un vestido sentado | ella baila con alguien que no se ve ni en el agua, porque es el agua | todo junto |

Los rincones, cinco: la Despensa, la Glorieta (la isla), Detrás del que Falta, el Agua de Antes y el Aljibe. Hay dos secretos, están en el código con su aviso.

**La mentira, una sola.** Lo que mostró el agua en todas las salas pasó de verdad. Ahí no: el rey mandó pintar el piso para que ella, desde la puerta, lo viera esperándola. Se descubre por lo que uno ya sabe: en ese cuarto el agua **no se rompe** aunque se la pise corriendo, uno **no se refleja**, a la silla del rey nadie se sentó nunca, y al rey ya se lo vio
irse por la escalera. El que va a la puerta con luz cae al Aljibe, y de ahí sale, con el golpe, a la escalinata: es el atajo. La puerta de verdad es la única que arriba se ve y en el reflejo no está.

**El palacio respira** (lo que decía el texto de entrada): cada 72 s una ola sale del trono y cruza todas las salas. Las paredes sudan, y el sudor dibuja la puerta que tapan. Así el que nunca mira el agua también pasa, más tarde. La puerta chica no suda: el que se fue por ahí no quería que se supiera.

**Nahue.** El vestido pelea con la lógica de siempre (`hechicera_sangre`) y los golpes le pasan: no hay nadie adentro. Con el agua quieta donde uno está y donde ella baila, a los 2,4 s se olvida, el vestido camina hasta su reflejo y **ahí está entera y le duele**, hasta 8 s si no se le rompe el agua. Cuando se acuerda levanta una ola: al que se mueve lo tumba, al que
está quieto le pasa por los tobillos. Con el estribillo (cada 16 s) se olvida igual, a medias: le duele la mitad, un momento, y así la gana también el que no entendió. A un quinto de la vida deja de pelear, se arrodilla y dice «Nadie me preguntó». No pide piedad: pide que le pregunten. Abajo hay uno que oficia con las manos vacías. El que se para en su lugar, quieto y con la copa que nunca
salió de la cocina, escucha lo que contesta: «No.». Se acaba la fiesta, el agua deja de recordar y todas las puertas se descubren. El que no, la puede matar arrodillada, y abajo la boda sigue sin ella. Ese, si vuelve otro día, la encuentra de nuevo en su silla: no termina si nadie la termina.

| archivo | qué tiene |
|---|---|
| `mundo3d/palacio_forma.ts` | **todas** las medidas: `SALAS`, `PASOS` (las puertas: en qué pared se ven, arriba o abajo), `BULTOS`, `PUENTES`, `MENTIRA`, `COPA`, el baile, `LUGARES`. Mover algo es tocar acá |
| `mundo3d/palacio_fiesta.ts` | quién está abajo: `SOMBRAS` (los que se acuerdan, no pelean y enseñan las puertas al cruzarlas) y `GRUPOS` (los que pelean). Los cuerpos prestados se cambian acá |
| `mundo3d/guion_palacio.ts`, `palacio_novia.ts` | lo que pasa, y ella. `NOVIA` son los números de la pelea |
| `mundo3d/espejismo3d.ts` | **el espejismo**, para cualquier tierra |
| `mundo3d/palacio_gris.ts` | las obras en gris, cada sala dos veces |
| `mundo3d/mapas/a3_hundida2.ts` | el plano y la luz. Lleva `gris = true` |

**El rincón del fondo en diagonal** (`ochava`). En esta cámara las dos paredes que se ven están de costado. En cinco salas el rincón se corta y queda una pared que da de frente: ahí van los tronos, la mesa alta, el espejo, el rey y las rayas del aljibe, y su reflejo cae derecho hacia uno. `fondo(sala, u, v)` da los puntos en esas medidas.

### El espejismo (`espejismo3d.ts`)

Otra escena dibujada al revés, no un filtro. La cámara del cuadro se da vuelta por el agua y dibuja lo que está en la capa 1 de three, a media talla, en las mismas tres láminas de siempre y con los mismos programas (ni los cuerpos ni las piezas necesitan uno nuevo). Una pasada de luz propia, la de la fiesta, con 4 texturas. Y la superficie, con 3.

```
const e = new Espejismo(M, { W, H, nivel: 0.07, pisos: [{ r: [x0, z0, x1, z1], sala: 1 }], sala: (x, z) => número, pintada: 3 }); M.extra.push(e);
e.abajo(malla, sala)   // solo está en el agua, y se dibuja solo con su sala      e.ambos(o)  en los dos lados      e.sinReflejo(o)  arriba sí y abajo no
e.focos.push({ x, y, z, r, c: [5, 3, 1], sala })                                  // las luces de allá (ocho a la vez, las más cercanas)
e.q.agita(x, z, radio, 1)   e.q.ola(x, z, velocidad, hasta)   e.q.quieta(x, z)    // 1 un espejo, 0 rota. Es pura cuenta: corre en node, la usan la lógica y los bots
e.llega, e.fiesta                                                                 // cuánto se ve lo de abajo, y cuánto le queda de fiesta
```
- En esta cámara el reflejo muestra **solo las paredes del norte y del oeste, el techo y lo que está parado**. Una puerta al sur o al este no se ve nunca en el agua.
- Lo de abajo se ve desde abajo: una alfombra al ras del piso tapa la sala entera, y a las cajas hay que ponerles la cara de abajo (`ab: true`). Las paredes llegan hasta el techo o se cuela el cielo.
- Se pinta desde `escena.onBeforeRender`, con la cámara de ese mismo cuadro: un cuadro tarde, temblaba. Así no hizo falta tocar `luz.ts`. En un teléfono eso corta una pasada ya empezada. Si pesara, el sitio es una línea antes de «las láminas», en `Pintor.pinta`.
- El piso de losa no ondula (`p.extra.parejo`, en `terreno_plano.ts`): con la ondulación de siempre, media sala quedaba fuera del agua.

**Lo que cuesta, medido** en la tarjeta de mentira, el mismo cuadro con el espejo y sin él (`MIDE=1`), y con `limites.cjs movil`:

| en el teléfono (722 x 342) | sin el espejo | con el espejo | lo que dibuja el espejo |
|---|---|---|---|
| la puerta, con la ola pasando | 271 ms | 293 ms | 8 llamadas, 26 mil triángulos |
| el Salón, con 34 personas | 319 | 371 | 35 y 98 mil |
| el Jardín, desde el puente | 233 | 273 | 11 y 37 mil |
| el Trono | 268 | 301 | 15 y 45 mil |

Entre un 8 y un 17 % más por cuadro (en la primera medida, sin gente, entre 1 y 13). El cuadro entero, con el espejo, pide de 112 a 164 llamadas en el teléfono y de 259 a 330 en PC, con 0,2 a 0,6 millones de triángulos (el Bosque, 600 y 1,4). Cabe todo: el programa que más texturas pide en la tierra es uno de siempre, con 16. **Falta un aparato de verdad.**

**Probarlo.**
```
npx tsx juego/herramientas/acto3d/palacio_plano.mts /tmp/x.json                       # segundos: lo que se pisa, las tres maneras de llegar, que nadie de abajo atraviese una pared
python3 juego/herramientas/acto3d/palacio_lamina.py /tmp/x.json /tmp/plano.png
turno.sh sim node juego/herramientas/acto3d/palacio_bot.mjs <recorre|suelto|vuelve|quieto|patadas|rapido|rey> [semillas]     # el juego y el guion de verdad, en node
URL=... node juego/herramientas/acto3d/palacio_mira.cjs /tmp/x.png [pc|movil] ["puerta;rota;salon;puente;rey;junta"]   # momentos en una lámina. MIDE=1 los milisegundos, SIN=1 sin reflejo
URL=... node juego/herramientas/acto3d/palacio_pagina.cjs /tmp/carpeta [pc|movil]                                     # en la página de verdad, caminando: la llegada, la puerta, la copa, la mentira, salir y volver
```
A mano, con `__acto3` puesto antes de abrir: `__palacio3.ya(x, y)` lleva a un sitio con el agua quieta, `.abre('servicio')`, `.S` (el reloj y lo que se oye), `.nov` (ella), `.guardada()`. `__sinOlas3` el palacio no respira, `__sinVistazos` la mirada del principio, `__sinEspejismo` apaga el reflejo. Lo guardado va en `palacio3d`, opcional.

**Lo medido.** Se pisan 9 611 celdas (los Escarabajos, 7 692). 72 enemigos: 40 invitados que solo se ven abajo y 32 de los de siempre. El que recorre llega a todos los sitios, los cofres y las puertas, toma la copa, cae en la mentira y sale por el atajo sin trabarse. Puesto en 70 sitios al azar con puertas al azar, los 70 vuelven a la escalinata, 32 s
el más lejos. Con enemigos, la arcanista del acto 3, tres corridas quieto, cinco a las patadas y cuatro del que ya sabe, sin esquivar y sin muertes:

| | quieto (mira, camina y pega cuando ve) | a las patadas (corre, pega y no mira nunca) | el que ya sabe |
|---|---|---|---|
| llega al trono en | 130 a 135 s | 450 a 581 s | 31 s por el puente, 24 por la puerta chica |
| en total | 174 a 176 s | 547 a 692 s | 64 a 75 s |
| sangra | 0,9 a 1,9 vidas | 6,6 a 8,7 vidas | 0,4 a 1 vida |
| pociones | 1 a 2 | 10 a 12 | 0 a 1 |
| ella dura | 39 a 46 s, 3 encuentros | 97 a 111 s, 6 encuentros | 33 a 43 s |
| pelea a ciegas | 13 a 17 % | 37 a 54 % | |
| mata | 22 | 51 a 61 | 1 |

El guion cuesta de 0,1 a 0,2 ms por cuadro. En la página de verdad, caminando, en PC y en modo teléfono: la mirada de la llegada, la puerta que se abre al llegar, la copa, la caída, salir a las Calles y volver con lo abierto guardado, sin un error. Y en PC, lo que ella pide al final, con la misión cumplida (la pelea entera, en la página, no la jugó nadie: solo los bots).

**En lo compartido**, una línea en cada uno: `p.extra.parejo` (el piso que no ondula, `terreno_plano.ts`), `ciego3d` (a quien no se ve no se lo marca con el puntero, `puntero3d.ts`) y `enPaz3d` (a quien no le hace nada a nadie, Thor y los demás no le saltan encima, `juego/mundo.ts`).

**Lo que le toca a quien lo vista.**
- **Regla de oro**: lo que está en un lado y no en el otro tiene que estar en el mismo sitio y a la misma altura, o el reflejo no dice nada.
- Arriba, frío y pocas cosas. Lo cálido es solo lo de abajo: es la única luz que llama.
- La gente de abajo, con cuerpo propio y sentada (hoy están parados delante de su silla). El brazo de ella en un hombro de aire. El rey, el mismo cuerpo en la escalera, en el aljibe y en su ventana, para que se lo reconozca.
- Las puertas que se abren: hoy el revoque baja como una hoja. Tiene que caerse el limo. Y el sudor que la dibuja.
- El agua que se rompe al correr, la ola que cruza, el puente que asoma cuando ya se lo cruzó.
- A qué suena: la música está hecha con una campanilla prestada que se acerca cuando uno se queda quieto.

**Flojo.** La pelea está medida solo con la arcanista. Los dos escondidos los jugó un bot, y nadie con las manos. El cortejo de las damas tampoco se miró en movimiento. Lo que se ve al pegarle a un invitado a ciegas (un destello de agua) no se miró en movimiento. Las salas están de a una por espacio: desde una no se ve la otra. En el teléfono se camina con la palanca a medias, y nadie probó
si cruzar el puente así se siente bien en un iPhone. Y nadie que no leyó esto se paró delante de la primera pared y dijo qué entendió.

## Nahue, la Novia Ahogada, y sus damas (2 ene 2027)

**La idea: para ella el aire es agua, y el agua es su vestido.** Arriba es una reina de la ciudad: algodón blanco con greca de jade, pectoral de oro viejo, un abanico de plumas de garza más ancho que los hombros y tres nenúfares. De la cintura para abajo el algodón se va en hilos y es un río, que la sigue por el piso con la misma orilla de encaje que trae la crecida. Las manos van apoyadas en una superficie que
nadie más ve. En cada cachete, las dos rayas de jade de la que se casa, que son también por dónde lloró. `__noviaPrestada` (antes de cargar) vuelve a los cuerpos prestados.

**Un cuerpo, tres sitios, dos números**: cuánto hay alguien adentro y cuánto es tela seca. En las Calles, entera y de agua. Arriba en su Palacio, el vestido vacío (la banda, las plumas, el pectoral y la ropa se quedan en su lugar, y por el cuello y las mangas se ve que no hay nadie). Cuando se olvida se junta con su reflejo y aparece. Abajo, en el agua, la misma, seca: la falda es algodón hasta el piso con su greca y el velo blanco
para atrás. El velo de la cara solo está arriba, y se lo quita una vez: al final, parada, de espaldas al altar y de frente a uno.

| archivo | qué tiene |
|---|---|
| `herramientas/acto3d/cuerpos/nahue.py`, `nahue_clips.py` | la mujer y lo que lleva cosido. Treinta movimientos: la procesión, la vuelta, sentada, el baile (4 s, dos compases), la ola (`golpe` a 1,05), el grito, quebrarse, arrodillarse, mirar arriba, y `morir_1` (se quita el velo, se para, se deshace de arriba abajo, el vestido queda de pie y cae) |
| `herramientas/acto3d/cuerpos/dama.py` | las damas: el velo mojado esculpido de una pieza sobre la cara, las manos con la cola que no está. Variantes `peineta`, `marchita` (la corona seca) y `larga` |
| `mundo3d/novia_tela.ts` | **la falda, el pelo, el velo y las mangas se sueltan jugando**, no vienen en los clips. De dónde cuelgan lo dice `ancla` en la ficha (metros, en el reposo) |
| `mundo3d/novia_cola.ts` | la cola (una soga que dobla por donde ella dobló), lo que deja mojado, y las olas |
| `mundo3d/novia_glsl.ts` | la materia: `pielNovia(o)` para cualquier cuerpo suyo, el velo y el agua. Sin una lámina nueva |
| `mundo3d/novia3d.ts` | la vida: qué hace en cada sitio. La corre `vidaTanda2` |

**La red** (`Red`, sirve para cualquier tela). Cada punto quiere ir a su lugar con pereza, y la pereza crece hacia la punta: por eso todo lo suyo llega un segundo tarde. Encima, el largo de cada hilo, los muslos, la silla y el piso. Ningún hilo pasa de su largo (`topa`). Como no está horneada, sentarse, arrodillarse o darse vuelta de golpe salen solos, y el cuerpo pesa la mitad.
Para vestir a otro: una ficha con `ancla.cintura` alcanza (las damas son eso).

**Los ataques**, cosas de agua. Lo que tira no es fuego: es una ola chica que corre por el piso con su encaje, y revienta en gotas (`olasDe` se pone delante de quien pinta los proyectiles, sin tocarlo). Cuando se acuerda, la boca se abre y salen burbujas, sin voz, y el anillo de agua corre con la punta rizada. De ellas no sale sangre ni hay rojo en ningún lado: salpican agua.

**Probarlo.**
```
PY nahue.py armar clips          PY dama.py armar clips          (un minuto cada uno)
URL=... node juego/herramientas/acto3d/novia_mira.cjs /tmp/x.jpg "junta#ola#rinde#muere" [pc|movil]     # momentos en una lámina. En vez de milisegundos, cámaras de cerca: su cabecera dice cómo
URL=... node juego/herramientas/acto3d/novia_mide.cjs [pc|movil]                                       # diez segundos caminando y quince en su sala, cuadro por cuadro
```
`__noviaQuieta` deja la tela como la dibuja el molde.

**Lo medido** (2 ene, la tarjeta de mentira de la nube, con la máquina cargada). Ella, 12,7 mil triángulos y 9,3 mil más de lo que se le suelta; en el teléfono, 3,0 y 4,3. Nahue pesa 1,05 MB (28 movimientos, 31 huesos) y la dama 497 KB (12,1 y 2,7 mil). Diez segundos bajando por la calzada y quince en su sala, cuadro por cuadro: nada se sale de su lugar, el ruedo no pasa nunca bajo el piso y la cola no se corta
(lo más que se separan dos de sus puntos son 0,36 celdas, y 0,62 en el teléfono). La tela y la cola cuestan de 1,3 a 1,5 ms por cuadro en PC y 1,2 en modo teléfono. El bot del Palacio que mira y pega llega y gana igual que antes (168 s, 1 poción, ella 37 s). En la página de verdad (PC), la vuelta entera hasta el final de ella: dice que no, se deshace, se abren todas las puertas y la misión queda cumplida, sin un error. Sus programas piden una textura a lo sumo y siete atributos.

**En lo compartido**, una línea en cada uno: `DE_TANDA2` y `vidaTanda2` (cuerpos_tanda2.ts) corren `vidaNovia`; `visten` en un grupo viste a todos y no solo al que manda (plano.ts, poblar3d.ts); `...DAMA` en los dos grupos del atrio (hundida_puesto.ts); su renglón en `charla_gente.ts`. La que baja por la calzada se cambia desde palacio_novia.ts (`CUERPO.novia`), porque guion_hundida.ts lo estaba tocando otro: cuando se pueda, va ahí.
El final cambió de orden: dice «No.», se deshace (`deshace`, 8,9 s) y recién cuando cae el vestido se acaba la pelea, así el oro no aparece mientras se quita el velo.

**Lo que se aprendió.** El derecho de una malla que se arma jugando tiene que mirar para afuera: al revés, la luz la deja negra y parece que está mal pintada. La ropa se corta a la talla del cuerpo que la lleva, y una mecha tirante se pone como una espina: que le sobre un poco. Un encaje que cruza la cara se lee como una venda, y un velo blanco liso y alto como una capucha: la cara tiene que estar debajo. Una pluma
ancha es un disfraz; fina y vencida, una garza.

**Flojo de la primera mano** (la canoa, el agua alta, los tubos del pelo, el brazo del baile y la charla los cerró la segunda, abajo). Nadie la vio en un iPhone ni con una tarjeta de verdad. En las Calles, hacia el segundo 32 de la noche, su camino pasa por encima de una canoa varada y la cola la cruza (es el plano, no ella). Sobre el agua alta la cola todavía se lee como algo apoyado arriba. De muy cerca las mechas sueltas son tubos de tres lados. Los sonidos son los que ya estaban. El brazo de ella en el hombro de aire se mueve poco en los 4 s del baile.
La Novia no tiene charla escrita: el retrato se miró prestándole el nombre a Oyá (`DE=` en `caras.cjs`). Las láminas, en `/tmp/w/acto3d/novia/`.

### Nahue, segunda mano: la materia (2 ene 2027)

Quien la miró sin saber nada puso la idea en 8 y la materia entre 5 y 7: plumas de plástico lila, una cola que era una lámina celeste, garabatos blancos de lejos, tajos negros en la falda, mangas de tubo, pelo de goma, cara de maniquí. La idea, los clips, la pelea y los números no se tocaron. `__noviaPrimera` antes de cargar la devuelve entera (cuerpo `nahue_primera.c3d`
y código `novia_primera*.ts`, que no bajan si no se piden).

**La causa de casi todo era una sola: lo fino se decidía con un número fijo.** La trama, las barbas y el encaje preguntaban cuánto mide un punto y la respuesta era siempre la del juego (2,3 cm), también en los retratos y en las películas: de cerca no aparecían nunca y de lejos se volvían garabatos. Ahora `PX` es lo que mide un punto en su cuerpo **de verdad**, con la cámara que sea (`dFdx` de su lugar), y cada
cosa se vuelve su promedio antes de no caber. De lejos el encaje es una orilla de espuma.

| archivo | qué tiene |
|---|---|
| `novia_red.ts` | la red suelta (`Red`, `Tejido`, `Cosido`), aparte para que la use cualquiera |
| `novia_prendas.ts` | las plumas (cada una con su resorte flojo: al parar siguen temblando), el pelo (dos cintas por mecha que dan la cara al que mira, y las hebras las corta la tarjeta, cada una de su largo) y las mangas (un paño que cuelga del brazo, se junta en la sisa y se abre en la boca) |
| `novia_glsl.ts` | algodón de telar con sus hilos gordos y la raya que deja el agua, bordado con puntada y gastado, pluma de garza, piel con poro y gotas, el ojo entero (clase 13), la falda que se abre en hebras, y `fantasma` |
| `novia_cola.ts` | la cola con lomo de ocho centímetros y canto parado, lo que moja y las olas. La corriente va hacia ella (también las flores que se le caen), se mete por las juntas del piso (lee la oclusión del suelo), dobla y hace la red de luz en lo de abajo, y en la orilla lleva burbujas con relieve |
| `novia3d.ts` | a dónde mira, los párpados y los dedos (`ojos`, por el gancho `toca` del cuerpo), lo que queda de ella en el vestido vacío, y la borda de las canoas |

**El vestido vacío.** Le queda agua con su forma: por los filos siempre asoma algo, y cada seis u ocho segundos sube desde la cintura, se le ve la cara un momento y se va por los puños. Cuanto más se olvida, más se llena (se lee antes de que se junte). Al deshacerse queda un segundo entera de agua, adentro del vestido. Es su misma malla con sus huesos, pintada después de la luz.

**Mira.** En la procesión la cabeza no se mueve y los ojos sí: pasa de largo y te mira. De rodillas, al levantar la ola y al final, la cabeza va detrás de los ojos. `__noviaMira = [x, y, z]` le dice a dónde (para las láminas).

**El baile.** La mano viaja con él y no con el pecho de ella (`con=None`): cuando ella se arquea el brazo se estira, cuando se acerca se dobla y la mano se corre del hombro a la nuca. Por eso pesa.

**La canoa.** `conBorda` levanta el piso en la borda de lo que quedó varado (`FLOTAN`) y la cola le pasa por encima como un paño. Sirve igual para el ruedo de la falda.

**La charla.** Tres saludos y un relato en `datos/npcs.ts`, en los dos idiomas. El retrato la viste con `retrataNovia` (una línea en charla3d.ts). No está puesta en ningún sitio del juego todavía: se abre con `hablarCon(j, 'nahue')`. Falta que Rick los lea.

**La vuelta a la cola** (2 ene, más tarde). Quien la miró con la materia nueva entendió quién es y le dio pena, pero la cola sacó 5: «le faltan goteo, charco y piso mojado», «cae sobre la canoa como un plástico doblado», «la falda se corta en línea recta contra la cola», «los óvalos blancos parecen errores», «no parece jefa».
- **Nace de la falda.** Las primeras siete filas de la cola van sobre la espalda de la falda, de la rodilla al ruedo (`espalda` en novia_tela.ts), y los pliegues son los mismos y siguen de largo (`pliegue` en la tarjeta es la cuenta de `escribe`, con el mismo reloj). El ruedo de atrás ya no tiene orilla.
- **Moja.** Por debajo va una franja más ancha que ella, de sus pies a lo que dejó atrás hace quince segundos. Hasta dónde llega en cada sitio lo dice el piso: se va por las juntas en hilos y se junta en charcos que no siguen su forma. El charco es **oscuro**, con unos puntos de luz: la primera vez reflejaba el cielo y era una calcomanía celeste. En su Palacio no moja, porque ese piso ya es agua (`moja`). De sus pies salen ondas, y gotea de las mangas y de lo que trepó.
- **La canoa.** Donde el piso sube de golpe el agua no se dobla: se vuelve madera mojada con hilos que corren por arriba y chorros sueltos por el costado (`ele`, lo que trepó contra lo más bajo de cerca).
- **Las flores.** Los pétalos sueltos eran óvalos. Ahora son nenúfares de su tocado, pocos y enteros, que vuelven a ella.
- **El encaje** solo se dibuja cuando cada hilo tiene sus dos puntos. Antes de eso, espuma a grumos grandes.
- **Jefa.** En su sala mide una cuarta parte más (1,40 contra 1,12, y la del reflejo lo mismo; en el trono se hunde lo que creció). Antes de cada golpe la cola se para detrás de ella como una ola y cae con él (`alza`). Los números no cambiaron.
- La quijada se redondeó y el cuello es un décimo más corto.

**Medido.** Ella entera, 21 928 triángulos en PC (10 936 el cuerpo y 10 992 lo que se le suelta, la cola con lo que moja y sus olas incluidas) y 7,6 mil en el teléfono. El archivo pesa 868 KB (antes 1 052): las plumas, las mangas y los mechones salieron de él y los movimientos lentos van a siete cuadros. Diez segundos por la calzada y quince en su sala, cuadro por cuadro (`novia_mide.cjs`): nada se sale de su lugar, el ruedo
no baja del piso, el hilo que más se estira 1,8 veces (antes 2,4), y la tela con la cola cuestan de 2,1 a 2,6 ms por cuadro con la máquina cargada, y 1,3 a 1,5 en modo teléfono (antes, en la misma prueba, de 2,3 a 3,1 y 1,1 a 1,3). La cola ya no se despega del ruedo (6 a 11 centésimas de celda, antes 79). Antes de la vuelta a la cola, el cuadro entero en su sala (`ms.cjs`, la tarjeta de mentira) costaba lo mismo que con `__noviaPrimera`: 398 contra 448 ms en PC y 280 contra 384 en modo teléfono al lado del trono, 400 contra 385 y 302 contra 289 a diez pasos. Sus programas piden 3 texturas y
7 atributos a lo sumo. `limites.cjs movil` con ella en pantalla en las dos tierras: todo cabe (`ANTES='js'` es nuevo y sirve para poner a alguien delante). En la película del cierre se la miró de día y aguanta igual. Las láminas, en `/tmp/w/acto3d/novia2/` (`antes_y_ahora.jpg`, `levanta.jpg` la ola de atrás, `anda2.mp4` los diez segundos, de antes de la vuelta a la cola).

**Lo que se aprendió.**
- Los tajos negros no eran color: en el fondo de cada pliegue la tela se da vuelta y se veía el revés, con el derecho para adentro. En un paño que se arma jugando, el derecho es el que mira (`if (dot(n, VE) < 0.) n = -n`).
- Un dibujo pegado a algo que se afina (hebras, barbas) tiene que apagarse por cuántos puntos le quedan **a esa hebra ahí**, no por lo lejos que esté: si no, se quiebra en rayitas.
- Un motivo de encaje de 28 cm es un garabato aunque esté bien dibujado. De siete para abajo es encaje.
- Dos tiras que se cosen tienen que crecer para el mismo lado. La espalda de la falda y la cola crecían al revés y se retorcían en el ruedo como un moño, que de lejos parecía una caja de vidrio.
- Lo mojado no es celeste. El agua quieta en el piso, de noche, es la piedra más oscura y unas rayas de luna.
- Un paño con el brazo adentro se escapa por los costados: se lo ata a su sitio (nunca a más de cuatro centímetros) y se lo saca solo del tramo en que está más metido. Empujado por los dos a la vez, el codo lo cruza.
- El brillo que sale del relieve, de a un punto, se vuelve una rejilla. En el pelo el brillo va pintado a lo largo.
- El clip lento guardado a siete cuadros por segundo es el mismo: el juego une uno con otro. Lo rápido que tenía adentro (parpadear) se hace jugando.

**Flojo.** Nadie la vio en un iPhone ni con una tarjeta de verdad, y nadie que no supiera nada la miró todavía con esta materia. De media distancia el borde de las plumas grandes y las puntas del pelo de los costados todavía se leen como un peine. Los pétalos siguen siendo de papel. La luna los tiñe a los dos de lila. Con el agua alta la cola
es unos hilos de espuma y un verde más claro: ya no parece apoyada, pero casi no se ve. La charla no se abre en ningún momento del juego.

### Vestido (2 ene 2027)

**La imagen que manda: la puerta está en el agua.** Arriba hay un palacio de jade y madera negra que pasó años abajo del río: raíces de manglar por encima de los muros, la guirnalda podrida todavía colgada, una raya de sal a la altura del pecho. En el piso, un dedo de agua negra, y adentro la noche de la boda: laca roja, oro, faroles de papel, la mesa servida. Son el mismo palacio,
y se emparejan porque **el dibujo es uno solo**: la garza que abajo está entera y dorada, arriba conserva la cabeza y el pecho, que es hasta donde no llegó el agua. Cada cosa se talla una vez (`es: 'arriba' | 'abajo'`) con las medidas del gris, que no se movieron. `__palacioGris = true` antes de cargar deja el gris entero, con su agua y su gente prestada.

| sala | lo que se recuerda |
|---|---|
| la Escalinata | la pared lisa entre dos columnas, y debajo, en el agua, la misma puerta abierta, con dos invitados en el umbral y el salón prendido atrás |
| el Jardín | la glorieta con su techo y el puente rojo con faroles, que arriba son un aro de piedra y unos postes |
| el Salón | la mesa de cuarenta puestos. Arriba están tiradas las sillas de quien abajo está sentado. Una sola sigue en su sitio |
| la Cocina | los fogones prendidos contra el hollín, y los ganchos con su carga |
| la Galería | once cabezas de piedra con los párpados cerrados. Abajo los tienen abiertos |
| el Vestidor | el espejo de tres metros y los once peines en su tabla, de nácar y de oro. El sexto todavía tiene pelo |
| los Cuartos del Rey | todo azul: la cama, los baúles vacíos y la ventana con luna, que arriba es un nicho ciego |
| el Trono | el vestido sentado, y abajo, entre los dos sitiales, el ventanal con la noche |

**El agua** (`espejismo_agua.ts`, se pide con `vestida: true` en `Espejismo`, para cualquier tierra). Cada pisada, cada gota del techo y cada pedazo de pared que cae hace su anillo (`esp.golpe(x, z, fuerza)`, diez a la vez). Rota, lo que mira para uno todavía trae un pedazo de la fiesta y lo demás es negro. Donde el reflejo es oscuro se adivina el piso. Trepa un pelo por los muros y lleva polvo encima. La luz de allá
tiene halo en cada farol, brillo en el oro y papel que deja pasar la luz, y donde no hay techo, una noche que no anda con el piso y faroles que suben.

**La luz que sube.** Cada farol de abajo se prende también arriba, dado vuelta por el agua (`luces`, en `palacio_obras.ts`): como viene de abajo del piso, al piso no le llega nada y a las caras y a las paredes sí. En los muros camina como el reflejo de una pileta. Cuando uno rompe el agua tiembla y se apaga, y vuelve de a poco (`PAL.uPal`).

**Las puertas que ceden** (`TAPA`, en `palacio_glsl.ts`). La pared suda y el sudor dibuja el hueco. Al abrirse, el revoque se ablanda desde ese dibujo, se vuelve barro y cae en pedazos, cada uno con su anillo y su hora. Al pie de las que se pueden descubrir hay pétalos frescos flotando. En la puerta chica, no: el que se fue por ahí no dejó ninguno, y la garza sigue pintada encima.

**La ola.** Antes de llegar, el agua tiembla y se encoge. En la punta trae encaje, el mismo de su vestido (`encaje_glsl.ts`). Y por donde pasa, **los de la fiesta están un momento arriba**, hechos de agua y con su llama, sentados en las sillas de verdad: es la única vez que se los ve sin mirar abajo.

**La gente** (`palacio_gente.ts`). Los vecinos de las Calles con ropa de fiesta: `TRAJES` dice qué cuerpo, de qué colores se lo tiñe, qué se le quita y qué se le cose (abanico de plumas, manto, collar, flores, bandeja), y se arma al llegar, sin bajar nada nuevo. `POSE` son diecinueve cosas que hacer, calculadas: comer, brindar con nadie, dos que hablan bajo, el que se guarda comida y mira si lo vieron, la que
no le quita los ojos a la puerta. Al que se queda quieto dejan de masticar y lo miran, de a uno. El rey es siempre el mismo cuerpo, con el único penacho grande. Cuando uno de ellos se levanta a pelear se le ve lo que es: un ahogado. A ella y a sus damas las hizo otro.

**A qué suena** (`palacio_suena.ts`, `hornear/sonido/palacio3d.py`, banco `pa3`). Una canción de 32 segundos, lo que dura el baile, con su estribillo cada 16, que es cuando ella se olvida. Andando llega tapada, al romper el agua se corta de golpe y queda la gotera, quieto se destapa en un segundo y medio. En la sala de ella va con sus pasos.

| archivo | qué tiene |
|---|---|
| `palacio_glsl.ts` | la pintura de los dos palacios: veinte clases de pieza (30 a 49). Le agrega lo suyo al programa de `materia.ts` sin tocarlo: si ese archivo cambia los dos renglones de los que se agarra, avisa en la consola |
| `palacio_talla.ts` | el taller: muros enteros y rotos, portadas, columnas, faroles, plumas, guirnaldas, telas, raíces, muebles, comida, ídolos, sitiales |
| `palacio_obras.ts` | las doce salas, las luces de los dos lados, las puertas que ceden. Un color o un dibujo de sala es `ESTILO` |
| `palacio_gente.ts`, `palacio_suena.ts`, `espejismo_agua.ts` | la gente, el sonido, el agua y la luz de allá |

**Probarlo.** Lo del gris, igual. Y `palacio_mira.cjs /tmp/x.png pc diez` saca las diez tomas limpias: una por sala con el agua quieta, y el mismo sitio antes y después de romperla (`GUARDA=1` las deja sueltas).

**Lo que se aprendió.**
- Un reflejo se entiende por lo que le falta arriba. La pared tapada tiene que tener la misma forma que la puerta de abajo: dos columnas y un dintel. Con la pared lisa sola se leía «una mancha de luz».
- Una puerta necesita techito. Desde el agua se la mira desde abajo, y sin él terminaba en un hueco negro que se comía media puerta.
- Lo que se ve por una puerta abierta no es luz: son columnas que se alejan, faroles y gente a contraluz. El rectángulo amarillo parecía una pantalla.
- Un brillo fino sobre la piedra se lee como oro metido en las grietas. La luz que camina va ancha y blanda.
- Lo rojo y lo dorado de abajo solo funcionan con lo de arriba apagado: cada vez que arriba hubo verde de más, el reflejo perdió.
- El cielo del reflejo no puede andar con el piso. Si se corre lo mismo que las baldosas parece un tapiz; con un quinto, es hondo.

**Lo medido** (2 ene, en la nube cargada). Teléfono, el mismo cuadro en el gris y vestido: la puerta 165 llamadas y 133, el Salón 119 y 100, el Jardín 166 y 141, el Trono 122 y 97, con 0,39 a 0,46 millones de triángulos. El reflejo pone de 10 a 31 de esas llamadas y de 37 a 86 mil triángulos. PC: de 236 a 348 llamadas y de 0,5 a 0,96 millones. `limites.cjs movil` dice que todo cabe: el programa que más
pide sigue siendo el de siempre, con 16 texturas, y ninguno pasa de 8 varyings. En milisegundos de la tarjeta de mentira, con el reflejo y sin él: la puerta 364 y 298, el Salón 381 y 295, el Jardín 269 y 276, el Trono 326 y 319 (el gris, el mismo día: 260 y 236, 315 y 264, 269 y 293, 299 y 260). O sea, entre nada y un 29 % más por cuadro: la medida baila con la máquina, pero el agua nueva cuesta más que la del gris. Los sonidos pesan 460 KB y la música queda a -16 dB, con la costura en 0,0005.
Los bots: el que recorre llega a los mismos sitios, abre las nueve puertas, toma la copa y no se traba. Quieto 168 s con una poción (174 a 176 en el gris), el que ya sabe 64 y 73 s. A las patadas, tres semillas: 433, 485 y 610 s con 9 a 11 pociones (de 547 a 692 en el gris, o sea un poco más corta. La lógica de la tierra no cambió, pero la pelea de ella la estaba tocando otro el mismo día).

**Flojo.** Nadie lo vio en un iPhone ni con una tarjeta de verdad, y la música no la oyó nadie. Los sentados quedan medio tapados por su propia mesa: en esta cámara el reflejo de lo que está cerca del piso cae detrás del mantel. De los diez ídolos de abajo se ve un solo ojo, porque miran de costado, y es el precio de que miren la puerta. Los pedazos de revoque caen como losas chicas más que como barro. El que
se levanta a pelear cambia de cuerpo de golpe (el agua está rota en ese momento y no se nota, pero es un cambio). La espuma de la ola no se miró de cerca en el teléfono. Las dos manos que llevan la bandeja no la tocan de verdad: está cosida al pecho. Y falta la prueba de fuego con alguien que no sepa nada: las diez tomas limpias están en `/tmp/w/miradas/h2/`.

#### El Palacio, segunda mano (2 ene 2027, a la tarde)

Alguien que no sabía nada miró las diez tomas y dijo qué lo abarataba. Esto es lo que se cambió, por renglón. `__palacioPrimero = true` antes de cargar deja el de la primera mano.

- **El grano del reflejo.** En PC la lámina de allá va a la talla del cuadro; en el teléfono, a dos tercios (`__tallaEspejo` para probar otra). La superficie lee siempre en un punto entero del cuadro, y si la lámina viene más chica, afilada entre punto y punto (`lee`, en `F_AGUA3`): el reflejo tiene el mismo pixel que el muro. Se pinta nada más el
  pedazo de pantalla donde hay agua de la sala (`recorta`), que es lo que paga la talla.
- **La onda.** Cada pie abre su anillo (el izquierdo y el derecho, a los costados del cuerpo), con una ladera que agarra la luna y otra que se apaga. El reflejo se corre de costado por franjas y se estira hacia abajo: una franja que se corre de costado no se puede partir, y por eso ya no hay pedazos negros. Donde más se movió, el agua se aclara y se ve la losa, con
  la red de luz que camina. Como lo más movido está en el medio, la fiesta se junta sola de afuera hacia adentro.
- **La gente.** En el agua, el que está del otro lado de una mesa queda siempre tapado por su mantel (es la cuenta de esta cámara: con la tapa a la altura del pecho, de él se ven los pies), así que a esos ya no se los dibuja. Los que se leen son los de este lado, y los que están de pie contra algo liso. En cada sala hay tres o cuatro con un gesto grande y **luz en la cara**
  (`VUELTOS`, `PROTA` y `PUBLICO2` en `palacio_gente.ts`; `esp.caras` en el reflejo, hasta cinco): la que invita a pasar, el que alza la copa, el que brinda de espaldas a la mesa, la que suelta un farol desde el puente, la que revuelve la olla, la que reza a los once. Detrás de cada uno el fondo se apaga, y los demás quedan en penumbra. Las sillas llevan el respaldo bajo y el mantel es liso, para lo mismo.
- **Cada sala con lo suyo en la pared** (`palacio_murales.ts`): un rollo de 24 celdas por sala, dibujado al llegar en una sola lámina: la ciudad vista del río con los que llegan en canoa (la escalinata), garzas (el jardín), el baile (el salón), la caza (la cocina, la única de cal clara), la milpa (la despensa), los once con un lugar vacío (la galería), lotos y colibríes
  (donde la visten), el rey siempre solo (sus cuartos), la crecida (el aljibe), la boda (el trono, de laca negra). Lo que dice quién es cada uno va en la mitad de arriba, porque es lo que arriba conserva la cal. Las raíces quedaron en tres salas: el jardín, el salón y el aljibe.
- **Los once** son once (`dios`, en `palacio_talla.ts`): el jaguar, el pájaro, la muerte, la lluvia, el fuego viejo, el que falta, la luna, la serpiente, el sol, el murciélago y el maíz. Los mismos de la pared de enfrente. Abajo miran a la puerta con los ojos y no con la cabeza, así se les ve la cara.
- **Los muebles.** Madera mojada con veta, tapa hinchada tabla por tabla y el canto matado, que es donde agarra la luz. A una mesa se le venció una pata y la tapa baja hasta el piso; a la otra le faltan tablas. Los baúles son baúles, el cajón del espejo es un banquito tumbado, y las canastas que arriba parecían aros son tres tinajas: una entera, una partida y una que rodó.
- **Lo de afuera** ya no es negro: es el río que se quedó encima del resto del palacio. Al pie de los muros se ve el fondo, asoman fustes y sillares, hay hojas de loto, y más allá es hondo. Es una malla sola con su pintura (`HONDA`), no el `macizo` de las criptas, que es piedra seca.
- **El espejo** está reventado de un golpe, y con el agua quieta, en lo que queda se la ve de espaldas mientras le sueltan el pelo.
- **El que se levanta a pelear** se para de la mesa: la ropa de fiesta se le escurre de la cabeza a los pies, debajo queda el ahogado, y arriba, en el cuarto vacío, el agua se levanta un momento con su forma.
- **El revoque** se hincha, se estira y se escurre: es barro. Queda un montón al pie, que se asienta en veinte segundos.

**Al que no mira, el palacio se lo vuelve a decir** (`llamada`, en `guion_palacio.ts`, `__sinLlamada3`). A los tres minutos sin nada nuevo (una puerta, una sala, la copa, el puente) una de la fiesta sale con un farol desde donde uno está hacia la puerta que sigue: va unas ocho celdas adelante, si no la siguen se da vuelta y llama con la mano, y al llegar cruza la pared, que queda sudando. Su farol
alumbra también arriba, así que la ve hasta el que nunca mira el agua, y la música se corre para ese lado. En otros dos minutos es imposible de no ver. La puerta sale de la cuenta (`rumboA`: el camino al trono con menos paredes cerradas de por medio, sin contar el puente ni la puerta chica, que nadie cuenta).

**Medido** (2 ene, el mismo sitio y la misma tarde, en la tarjeta de mentira, teléfono de 722 x 342, milisegundos por cuadro con el reflejo):

| | la puerta | el agua rota | el Salón | el Jardín | el Trono |
|---|---|---|---|---|---|
| la primera mano (media talla) | 261 | 248 | 262 | 229 | 253 |
| ahora, a dos tercios | 270 | 254 | 283 | 269 | 279 |
| ahora, a talla entera (se descartó) | 289 | 305 | 321 | 290 | 294 |

De 90 a 161 llamadas en el teléfono (165 en la pelea de ella) y de 222 a 358 en PC. `limites.cjs movil 3`: todo cabe, 16 texturas el que más pide (uno de siempre), 8 varyings. La página en modo teléfono corrió entera, hasta que ella dice que no, sin un error.

Los bots que no miran el agua, con la que llama y sin ella: las dos partidas que no llegaban al trono en quince minutos (la cazadora y el monje, semilla 1) llegan a los 9 y a los 8. La ven por primera vez a los 171 y a los 194 s sin avanzar. Diez partidas a las patadas, dos por héroe (hay que enseñarle al bot a verla: la luz de su farol le llama la atención a menos de 16 celdas, más cuanto más clara): llegan y terminan las diez, entre 332 y 836 s con la pelea de ella. A cinco las llamaron, todas entre los 171 y los 197 s sin avanzar, y la que más tardó en hacerle
caso fue el templario de la semilla 2, que se distrae: 290 s. Los demás (`recorre`, `suelto`, `vuelve`, `quieto`, `rapido`, `rey`) dan lo mismo que antes.

**Probarlo.** Lo de siempre, y en `palacio_mira.cjs` lo que pasa en un instante se deja en `window.__fin3` (su cabecera dice cómo): una puerta que cede, uno que se para de la mesa (con `VEN=1`), la que llama (`X.S.llama.t=300`). `LUEGO=20` en las de `rota`, tantos cuadros después de frenar.

**Lo que se aprendió.**
- En esta cámara una persona delante de una mesa (del lado de uno) se ve entera en el agua y una detrás no se ve nunca. Lo mismo el que está parado en un puente: lo tapan las tablas, salvo que el borde le quede cerca.
- Un reflejo se corta cuando se lo corre de golpe entre un punto y el de al lado. De costado y por franjas puede correrse lo que uno quiera.
- Ponerle a un farol el sitio **donde se lo ve** y no donde cuelga (`cuelga`, en `palacio_obras.ts`) es lo que evita que un mueble lo muerda.
- Lo redondo con rayas de oro parece una colmena: un vestido colgado tiene que tener mangas.

**Flojo.** Nadie lo vio en un iPhone ni con una tarjeta de verdad, y las diez tomas limpias (`/tmp/w/miradas/h3/`) todavía no las miró nadie que no sepa. La gente del reflejo está cabeza abajo y a este tamaño se lee el gesto y el traje, no la cara. La cocina es la sala que menos dice. A la que llama la siguió un bot, no una persona: cuánto tarda alguien en notarla no lo sabe nadie. El corrimiento de la música hacia su lado no lo oyó nadie. Los once de abajo se ven a medias desde el medio de la sala, porque el héroe y los enemigos pasan por delante.

## Los Escalones Hundidos (`a3_templo1`), en gris y cerrados (2 ene 2027)

**La idea: el templo cuenta contigo.** De cada rellano bajan varias escaleras y una sola baja de verdad: la que tiene un escalón más que la última. Seis, siete, ocho, nueve y diez. Son cuarenta: los años que la Marca lleva esperando, los mismos que hace que siete marcados subieron. Nadie lo explica en pantalla, y se puede saber de tres maneras:

| con qué | qué dice |
|---|---|
| los ojos | los escalones son claros, con su canto, y bajan siempre hacia la cámara: se cuentan de un vistazo |
| el oído | el tambor da en cada rellano tantos golpes como escalones tiene la que baja, se calla cuatro y vuelve a empezar. Con la cuenta las raíces abren, y cuando se calla aprietan: al que espera para pasar, el templo le dice el número |
| las dos cosas | por cada golpe una raya de luz baja un escalón en **todas** las escaleras del rellano a la vez. Donde el último golpe cae en el último escalón, es por ahí. En una más corta la raya se acaba antes, en una más larga se queda a mitad |

**La ficha.** Qué decide: por cuál baja, y de qué lado de las raíces pelea (lo que queda del otro lado se queda, y a lo que agarran en el medio lo aprietan: un tercio de la vida a uno común). Qué le cuesta: equivocarse es una vuelta entera por debajo, con los que contaron mal antes, y suben con él al mismo rellano, de a más cada vez. Nunca
queda encerrado: bajó por una de las falsas y sube por la otra. Por qué volvería: los cuatro rincones buenos están en las vueltas. El que cuenta llega antes, el que se equivoca llega sabiendo más.

| archivo | qué tiene |
|---|---|
| `mundo3d/escalones_forma.ts` | **todas** las medidas: `RELLANOS`, `TRAMOS` (cada escalera con su número), `VUELTAS`, `PASOS` (las raíces), `HOYOS`. Mover algo es tocar acá |
| `mundo3d/mapas/a3_templo1.ts` | el plano: lugares, cofres, quién anda |
| `mundo3d/guion_escalones.ts` | la respiración, las raíces, las vueltas, el que cuenta, el cuarenta |
| `mundo3d/escalones_gris.ts` | lo que se ve, en gris |

- **El golpe** es el del Gran Tambor de las Calles (`LATIDO`, `hundida_noche.ts`), al doble (0,75 s). No hay otro reloj. En las vueltas suena más lejos y más grave: el que escucha sabe que no es por ahí.
- **Los escalones no siempre son los mismos.** Al que ya contó cuarenta, la próxima vez el templo lo espera dado vuelta por la diagonal (`voltea`: lo que bajaba al este baja al sur, con todo adentro). Acordarse de dónde estaba la buena no sirve, contar sí. Y los errores se cuentan de nuevo: se puede intentar bajar sin ninguno. `__temploReves` (antes de
  abrir) lo fuerza.
- **El mapa es un cuerpo acostado.** Los rellanos y las que bajan son el espinazo, en diagonal, y las vueltas, una costilla a cada lado. Solo se ve en el mapa grande, que se abre entero al pisar el escalón cuarenta (la Marca dice «Cuarenta», y el tambor se calla cuatro segundos). Antes hay señas: el aire tibio que sale y entra, las llamas
  que se inclinan todas juntas, los pilares del umbral como dientes, las varas curvas de pared a pared, y en el último rellano una pared que no es pared.
- **Lo de abajo de todo** se ve primero: al llegar, la mirada sale de la luz roja y sube hasta la puerta (7 s, con un paso vuelve). Y al lado de cada rellano hay un hoyo por donde se la ve, más fuerte cuanto más se baja.
- **Vesperio** está arriba de una escalera que no baja, mirándola, y cuenta con el tambor: dice ocho, y después diez. En ese rellano la que baja tiene nueve. Al que se acerca después de oírlo una vez entera le dice «Siempre me falta uno», y de ahí en adelante es lo de siempre (lo que tiene para decir, la pelea y que se va a la mitad). Dos textos
  nuevos: ese y «Es el mismo rellano. Y ya no subes solo».
- **El último rellano**: al que no se equivocó ni una vez los que duermen no lo atacan si no los toca. Es la primera seña de la ley del Vientre.

**Rincones**: el cuarto del huésped y uno en cada vuelta (el que contó de memoria, la fila, la guía, la cama de raíces). Hay dos secretos, están en el código con su aviso.

**Probarlo** (sin navegador, tarda segundos):
```
turno.sh sim node juego/herramientas/acto3d/templo_bot.mjs escalones <plano|recorre|cuenta|nocuenta> [semillas]
URL=... turno.sh nav node juego/herramientas/acto3d/templo_mira.cjs /tmp/x.png [pc|movil] escalones 'umbral;tres;fuelle;cuenta;vuelta;ultimo'
```
`templo_pagina.cjs <carpeta> [pc|movil]` lo camina en la página de verdad (`SOLO=mirada`: la del principio). A mano, con `__acto3` puesto antes de abrir: `__escalones3.ya(x, y)` va, `.enGolpe(k)` pone la cuenta, `.guardada()` lo que queda en la partida (`escalones3d`: hasta dónde bajó, los errores de cada rellano y el cuarenta). `__sinVuelven3` los que suben con uno. `REVES=1` en el bot y en la lámina: dado vuelta.

**Lo medido.** 10 240 celdas, 88 enemigos puestos, 7 cofres. El bot llega a todos los sitios, rincones y cofres en 267 s. Metido adrede en cada raíz al cerrarse, sale siempre, y desde 150 puntos al azar hay camino a la entrada y a la salida, derecho y dado vuelta. Con enemigos, la arcanista del acto 3 (nivel 42), sin esquivar:

| | tarda | se equivoca | mata | pierde | pociones |
|---|---|---|---|---|---|
| el que cuenta (5) | 107 a 154 s | 0 | 17 a 37 | 0,3 a 5 vidas | 0 a 7 |
| el que no (6) | 195 a 285 s | 3 o 4 veces | 58 a 76 | 1,4 a 8,4 vidas | 2 a 13 |
| el que prueba al azar y no se acuerda de ninguna (4, `TONTO=1`) | 281 a 399 s | 3 a 9 | 65 a 99 | 5 a 13 vidas | 6 a 20 |

Sin muertes. Vesperio se va a los 18 a 24 s. En la página de verdad: se llega, se baja la primera caminando, se sale al Vientre y se vuelve por las dos puertas hasta el Manglar, sin errores, con 364 llamadas y 498 mil triángulos.

**Flojo, dicho.** Vesperio está de pie: su cuerpo no tiene un clip de sentado. El habla es un letrero sobre la cabeza, sin voz. Los enemigos son prestados. Nadie lo jugó con las manos: el bot no dice si se entiende. La raya que baja por los escalones puede ser demasiada ayuda, hay que verlo con alguien que no sepa nada.

## El Vientre de la Madre (`a3_templo2`), en gris y cerrado (2 ene 2027)

**La idea: acá adentro nada se muere, vuelve a nacer, y nace de ti.** El que cae se hunde, algo corre por debajo del piso hasta la pared, la pared se hincha, y a los 4,4 s sale otro igual y más grande. La primera vez pasa delante de uno, en el primer cuarto, con el único que hay despierto.

**Lo que lo hace jugable: el cordón.** Todos están atados a la pared. Los que duermen (quince) no se paran si no los tocan. Los que tienen hambre (nueve) llegan hasta donde les da el cordón y ni un paso más, y siempre hay por dónde pasar sin que alcancen (lo revisa el bot). El que vuelve a nacer sale **sin cordón**: más grande, más rápido, pega más, lo sigue a
uno por todas partes y no da ni experiencia ni botín. La segunda vez que cae no sale: se queda adentro.

**La ficha.** Qué decide: si saca el arma. Qué le cuesta: cada uno que mata son dos peleas, y una tercera abajo. Por qué volvería: la pelea de ella es otra según lo que uno hizo, y los dos rincones están detrás de uno con hambre.

| archivo | qué tiene |
|---|---|
| `mundo3d/vientre_forma.ts` | **todas** las medidas: `CUARTOS`, `CAMINOS` (no hay una sola recta), `HIJOS` (cada uno con su cordón), y cuánto tiene de carne cada celda |
| `mundo3d/mapas/a3_templo2.ts` | el plano |
| `mundo3d/guion_vientre.ts` | los cordones, lo que vuelve a nacer, el canal que aprieta, lo que ella pare en su sala, los que se sientan y el río |
| `mundo3d/vientre_gris.ts` | lo que se ve, en gris, con sus avisos |

- **Su sala.** La pelea es la de siempre (`juego/jefe_madre.ts`, sin tocar). El guion la deja clavada en su sitio y le suma lo suyo. Al que mató, ella le pare en la sala a los que él hizo nacer, hasta doce y de a tres a la vez, y le dice la frase entera. Al que no mató a nadie lo recibe sola, le dice nada más «Otro hijo», y los que dejó vivos entran
  detrás de él, se sientan contra la pared, uno más por cada pedazo de vida que ella pierde, y miran. No se los puede tocar.
- **La muerte** abre el techo: entra el río limpio, sube hasta la rodilla y se lleva lo que quede.
- **El Paso Angosto** aprieta con el golpe fuerte (cada cuatro) y empuja hacia ella. Volver se puede, cuesta un poco más.
- **La piedra se vuelve carne** por suerte de cada celda, no por zonas: el piso y los pliegues de la pared salen de la misma cuenta (`carne`), y por eso no hay una línea.

**Rincones**: la cuna de barro y el panal. Hay dos secretos, están en el código con su aviso.

**Probarlo**: lo mismo, con `vientre <plano|recorre|nadie|mata|jefe>` (`LISTA=12` en `jefe`: a cuántos hizo nacer), y `__vientre3` a mano (`.mato(12)`, `.ya(x, y)`). `__sinPartos3`: lo que muere se queda muerto.

**Lo medido.** 6 228 celdas, 24 hijos, 4 cofres. Hay un camino entero de la puerta a ella (167 celdas) por donde ninguno alcanza. Desde 200 puntos al azar se puede ir a los dos lados. La misma arcanista, sin esquivar, tres partidas de cada uno:

| | llega a ella | en el camino | la pelea | pierde en la pelea | pociones |
|---|---|---|---|---|---|
| no mató a nadie | 39 s | 0 golpes | 73 a 76 s | 1,4 a 1,7 vidas | 2 |
| mató todo | 190 a 198 s | 41 muertos, 0,7 a 2,3 vidas | 84 a 102 s | 2,8 a 8,5 vidas | 4 a 14 |

Después del río no queda nadie. La pelea no baja de unos 73 s porque ella tiene su tope de daño por segundo (`TOPE_JEFE`), que es de la lógica y no se tocó.

**Flojo, dicho.** (Ella ya tiene su cuerpo y sus avisos: «La Madre Ciénaga», abajo.) En el camino, matar cuesta tiempo más que sangre. Los cordones se ven en tramos. El río
es un disco. No se jugó con las manos ni se oyó.

### Vestido, las dos tierras (2 ene 2027)

Una sola bajada: **se entra por una pirámide y se termina adentro de alguien**. Lo que la cose son las manos. Arriba son de piedra y cuentan con los dedos, más abajo son de raíz y se agarran entre ellas para no dejar pasar, y al fondo hay unas que empujan del
otro lado de una pared tibia. El Vientre tiene la suya: **no guarda monstruos, guarda hijos**. Ninguna medida, ningún escalón y ningún número se movió. `__temploGris` (puesta antes de entrar) vuelve a lo gris, con el mismo guion y los mismos enemigos.

| sitio | qué se ve |
|---|---|
| el umbral | la luz de afuera entra por la puerta y los dientes de piedra la rodean. En la pared, seis manos que cuentan hasta seis. La escalera tiene seis escalones con sus puntos pintados, uno, dos, tres. Nadie explica nada |
| el segundo | una cara de piedra, sola, que levanta un dedo con cada golpe del tambor y cierra el puño al llegar al número. La piedra empieza a tener barro en las juntas |
| el tercero | dos pulmones de raíz contra la pared. Con el golpe las llamas de las velas se acuestan todas para el mismo lado |
| el cuarto | la pared entera rayada de a cinco, de tanto contar, y Vesperio sentado arriba de la que no baja |
| el quinto | costillas de pared a pared. Ya no queda una losa entera |
| el último | la pared tibia. Con cada golpe alguna mano empuja desde adentro, y las dos del medio están juntas, como quien se apoya en un vidrio |
| lo que parte cada rellano | dos brazos de raíz que se dan la mano en el medio. Al cerrarse se agarran y al abrirse se sueltan, así que se sabe de lejos si se pasa |
| el escalón cuarenta | se calla el tambor, la vista se aleja 10 segundos y se ve qué era el mapa (la luz le corre por el espinazo y después por las costillas). Mientras dura no le pegan a uno |
| el cuarto de las cunas | cada uno duerme tapado, con la cabeza afuera y algo colgado arriba que se mueve. El cordón se ve entero, de la cuna a la pared |
| las bolsas de las paredes | luz de noche, y adentro uno acurrucado. Está dibujado como se ve desde la cámara, no pegado a la cáscara |
| el que cae | se hunde, el piso se levanta y el bulto corre por debajo con la luz encima hasta su pared, la pared se hincha, y sale |
| los de la pared | media cara clara, con su ojo y su ceja, y la mano con los dedos separados. La otra mitad es barro rajado, y en la cuenca vacía algo chiquito late con el tambor. Casi todos llevan atada a la cintura la manta de su cuna: la misma, del mismo color, que quedó en la cama |
| cada cuarto | el de las cunas es pardo, el de los cordones verde agua, el paso angosto una senda de nácar entre roca oscura, y hay charcos de agua tibia donde el piso se hunde |
| la sala | el agua tibia le corre por once canales, de afuera hacia adentro. Entre uno y otro hay barro quieto y hoyos de agua que no se mueve |
| cuando ella muere | el techo cede, entra el día y detrás el río, por el norte, así que a ella la recorta la luz y su niebla no le tapa la cara a nadie. El agua se adelanta por los canales, después llega el frente con su espuma, y recién cuando tapó el piso sube pareja |

| archivo | qué tiene |
|---|---|
| `templo_glsl.ts` | las pinturas (clases 50 a 59: muro, talla, peldaño, raíz, nácar, cuero, cordón, agua que cae, pared rayada), el piso y la roca de las dos (`visteSuelo`) y `TEM`, lo que cambia en cada cuadro: el tambor, las manos, los bultos |
| `templo_talla.ts` | el taller: `Cantera` (una tela de puntos y un caño que sigue una línea, los dos con «otra postura»), caras, manos, escaleras, muros, costillas, raíces, bolsas, cunas y `Cuerdas` (todos los cordones en una sola malla) |
| `templo_luz.ts` | de qué se alumbra: una lámina de 256 pintada una vez con lo que rebota (`CampoT`), la única entrada de luz de afuera (`HOYO`) y el aire |
| `hijo_glsl.ts` | la piel de los de la pared, sobre el cuerpo `hombre_cienaga` de siempre y solo en estas dos tierras |
| `templo_pose.ts` | ponerle una postura a un cuerpo que no la trae (sentado, hecho un ovillo, tapado en la cama) encima del movimiento que esté haciendo |
| `templo_suena.ts`, `te_banco.json`, `juego/hornear/sonido/templo3d.py` | los sonidos: el tambor desde adentro, la nana, el que corre por debajo, la pared que se hincha, el río. Sintetizados (622 KB los dos archivos) |
| `escalones_obras.ts`, `vientre_obras.ts` | dónde va cada cosa |

**Las escaleras se cuentan.** Todas tienen la misma luz (`ESCALERAS_K`, una sola para todas), el canto claro, la sombra debajo y el medio gastado. La buena no se distingue por nada que no sea cuántos tiene, y eso está mirado: el guion no le dice a la pintura cuál es. Lo único que avisa al que va mal es un poco de polvo en el golpe.

**Lo que se aprendió**
- **Un cuerpo no se corre moviendo su malla.** Los huesos ya están puestos en el mundo y `o.matrixAutoUpdate` es falso: cambiar `o.position` no hace nada y no avisa. Se corre con `c.hunde` (para abajo) y `e.posada3d` (en el piso). Por creer lo otro, los que dormían flotaban arriba de sus cunas y Vesperio estaba parado.
- **Lo que está adentro de una bolsa se dibuja en el marco de la cámara.** Con la pintura pegada a la cáscara, desde 52 grados el que duerme se veía finito y de costado, y parecía una mancha.
- **Un río que sube de golpe en un piso casi plano sale a manchones**: el nivel cruza cada lomita a la vez. La lámina de agua es ahora una cuesta (una grilla de 42 x 38 con su altura en cada punto): alta donde cae y más baja que el piso donde todavía no llegó. La orilla es donde las dos se cruzan, y camina sola. Lo que se adelanta por los canales lo pinta el piso (`uRio`).
- **Lo negro de afuera no es oscuridad, es que no hay nada.** `Ambiente.macizo` lo llena de roca. Y lo alto de las rocas va más oscuro que el camino, para que la luz diga por dónde se anda.
- **La corteza necesita un tamaño, no una cuenta.** `cano` le dice a la pintura cuántas placas entran en la vuelta según lo gorda que es. A las finas (menos de 0,27) no les pone: parecían cañas de bambú.
- **Una luz igual en todas es una raya.** Las raíces llevan la misma luz que corre, pero cada una arranca en otro momento y unas casi no llevan. Solo las que van hacia ella laten juntas.
- **La mitad de las llamadas del teléfono eran sombras** de cosas que no se despegan de la pared. Paredes, bordes, bolsas y cunas ya no tiran.
- Los charcos del terreno se metían en las juntas de las losas y parecían tiza. Estas dos tierras escriben su propia lámina (`A.a`) y no llevan charcos.
- Adentro de un texto `/* glsl */` no puede haber una comilla invertida: corta el archivo en dos.

**Banderas**: `__temploGris`, `__hijosLisos` (los de la pared como en el resto del acto), `__sinVistazos` (sin la mirada del cuarenta), `__ojo3d` (una cámara propia para el cuadro: el cuarenta la pone y la saca).

**Probarlo**: `templo_mira.cjs` como antes (`HERALDO=1` trae a Vesperio, `REVES=1` los da vuelta). Los sonidos en WAV, `python3 juego/hornear/sonido/templo3d.py`. Si otro tiene un archivo a medias y el servidor contesta 500, sirve una copia aparte del código (`git archive HEAD juego/src`, con `acto1` y `node_modules` enlazados).

**El que lo miró sin saber nada** (2 ene, antes de la última vuelta): abrió tres tomas de los Escalones y lo primero que dijo fue «Me dice que cuente». Ganas 7,5. Lo que marcó flojo (el río a manchones, los de la pared lisos, los troncos borrosos, el muro plano, el vacío negro, todo del mismo marrón) es lo de esa vuelta.

**Lo medido.** Los bots, vestido: los Escalones se caminan enteros en 268,8 s (gris 267), el que cuenta tarda 117 a 120 s con 0 errores, el que no cuenta 219,6 s con 3 (6,2 vidas, 9 pociones). El Vientre se camina en 128,1 s, al que no toca a nadie ella le dura 74,9 s (3 vidas, 5
pociones) y al que los mata 106,7 s (5,2 vidas, 8 pociones). Sin muertes. Todo cae donde caía en gris. Dado vuelta se ve entero igual.

| en el teléfono | llamadas | miles de triángulos |
|---|---|---|
| los Escalones, en los ocho sitios de siempre | 137 a 177 | 334 a 493 |
| los Escalones, mientras dura la mirada del cuarenta (10 s) | 434 | 985 |
| el Vientre: las cunas, los cordones, el paso y su sala | 80 a 166 | 181 a 298 |
| cuando entra el río | 129 | 241 |

Texturas por programa: 16 los Escalones, 15 el Vientre (`limites.cjs movil 3`: todo cabe). En el PC, 221 a 352 y 129 a 215 llamadas. Tallar al entrar: 0,7 a 0,8 s los Escalones y 1 s el Vientre, una vez, atrás de la pantalla de carga.
Milisegundos por cuadro en la tarjeta de mentira, a la medida del teléfono (la mitad de los cuadros tarda menos que esto), en la misma tanda que lo gris: los Escalones 334 a 381 (gris 224 a 287), la sala 359 y 360 (gris 383 y 315), el cuarto de las cunas 325 a 471 (gris 249 a 325). Con otros
trabajando en la máquina, así que valen para comparar y nada más. Es lo que piden otras tierras ya vestidas (Bosque 370, Páramo 392). En la página de verdad, de la llegada al Vientre y de vuelta hasta el Manglar: sin errores, 172 llamadas y 305 mil triángulos.

- **Las cuentas caras, solo donde se ven.** El barro vivo de su sala quedaba tapado entero por el de los canales y se calculaba igual. Saltearlo bajó la sala de 506 a 360 ms.

**Lo flojo**
- La mirada del cuarenta pide 437 llamadas en el teléfono, más del doble que el tope de la pelea. Son diez segundos sin enemigos encima, pero hay que verla en un aparato.
- En el teléfono la cascada entra al cuadro solo si uno está al norte de ella. En la película se ve siempre.
- El cuarto de las cunas es lo más caro de las dos tierras en el teléfono.
- Los charcos del piso están pintados: no hacen ondas cuando uno los pisa (los del río sí).
- Nadie oyó los sonidos.

### La Madre Ciénaga (2 ene 2027)

**La idea: una mujer que se sentó a esperar a sus hijos y el templo le creció encima.** Lo de mujer es la cara, y nada más que la cara: hermosa, cansada, de las que piden. Lo demás es la sala. El vientre es un tambor de verdad (aro de raíces trenzadas, cordaje, un parche de barro tirante con una mano grande y dos chicas pintadas al lado, y una costura), los brazos son raíces que se tuercen juntas, el pelo son lianas con dos nidos, del techo le bajan ocho raíces gordas que le entran por la espalda, y por la falda le salen otras que se van por el piso entrando y saliendo del barro. No hay un aro en ningún aviso.

| archivo | qué tiene |
|---|---|
| `cuerpos/madre_cienaga.py` (taller) | el cuerpo entero. La cara sale de `gente_rostro.py` cinco veces más grande. Cada punto dice de qué es (`parte.w`, once clases, en su cabecera). `$PY madre_cienaga.py ver`, `clips nana tambor_3`, `exportar`; `misma` no la vuelve a esculpir (30 s entera) |
| `cuerpos/madre_clips.py` | los diecisiete movimientos, dichos por dónde va cada mano (muñeca, dedos, palma). Los segundos son los de la pelea |
| `madre_viva.ts` | la que la mueve: mira en qué anda `jefe_madre.ts` y recorre el clip **con el reloj del ataque**, así el aviso termina justo cuando pega. Encima va lo que un clip no trae: la cintura que gira despacio hacia uno con la falda clavada, los ojos que llegan antes que la cabeza, las manos plantadas que dan un paso cuando ya no llegan (y se corren si uno se les mete debajo), el pulso de la casa, lo que le duele y la luz que le busca la cara |
| `madre_glsl.ts` | su materia (sin láminas hasta la segunda mano, que trae una). También el parche que tiembla, lo que empuja desde adentro, la costura que se abre y la costra que cae de a pedazos |
| `madre_poza.ts` | el charco donde se sienta, con el barro que su peso corrió, y todos sus avisos en ese mismo barro. Lo que anda suelto (gotas, terrones, huevos, charcos, lo que escupe, las raíces que se cierran) es un solo dibujo |
| `barro_vivo_glsl.ts` | **el barro para vestir la sala**, abajo |

**Las tres fases se ven de un vistazo.** En la primera el tambor está tapado por barro seco y solo se le ve una mano pintada por donde faltan dos pedazos. Al pasar a la segunda lo golpea ella misma y la costra se cae. Al pasar a la tercera mete los dedos en la costura y la abre: adentro está la brasa, detrás de las raíces, y se le raja la sien. Al morir se abraza, el vientre se le cierra, y el barro se aclara de abajo para arriba hasta quedar del color del río.

**Sus avisos.** El tambor: suben los dos hombros y las dos manos, se quedan arriba lo que dura el aire que toma, y el barro del anillo que viene tiembla y se le prenden las venas (el que sigue, apenas). El de la sala, que en la tercera suena solo, es su vientre golpeado desde adentro. Lo que escupe moja el piso antes de caer, y la mancha llega a su tamaño justo cuando cae. Lo que pone corre por debajo desde ella y empuja el barro donde va a salir. La nana: abre los brazos, cierra los ojos y se mece, el barro corre hacia ella, alrededor salen dieciocho raíces echadas para afuera, y al final los abre y abraza.

**Lo que empuja adentro son los que uno mató.** Las manos contra el parche son tantas como le queden por parir (`S.van`). Al que no mató a nadie el vientre solo le late.

**Para vestir la sala con su misma materia.** En un `Cantero`, `k.usa(BARRO_VIVO, color)` (clase 18), como cualquier otra. El color es el tinte (sobre `[150, 130, 110]` no cambia nada), `k.asp` cuánto de seco (255 cuarteado, 40 empapado, en el medio a manchas) y `k.brilla` cuánta brasa le entra por las rajas (0 nada, 120 mucha), que late con ella y corre en una onda desde donde está. Los pliegues de su sala ya van así, de muestra. En un programa propio: `RUIDO_GLSL + BARRO_VIVO_GLSL` y `barroVivo(p, n, mojado, reloj, punto)`, que da color, aspereza, relieve, sombra y raja (así lo usan ella y su charco). `vena(p, t)` es por dónde sube la brasa, y `bicho(q, t)` los que caminan. No pide ni una lámina. El charco termina en lenguas y en islas a unas diez celdas: el piso que venga puede entrarle por debajo sin que se vea la costura.

**Lo que cambió de la pelea, y hay que decidirlo.** Con el radio de la sala en gris (3,2) la nana no podía morder a nadie: el que se dejaba arrastrar quedaba a 3,75 celdas y la mordida llega a 3,2. Ahora mientras canta su falda se abre (`q.radio`, en `guion_vientre.ts`) y el que se queda quieto termina en el regazo, a 3,0, y lo muerde. Medido parado a 6,3 celdas, las dos veces. Desde más de 8 no le da el tiempo de traerlo y muerde el aire, igual que antes. Eso hace la pelea más dura para el que no se mueve (la tabla de abajo). `jefe_madre.ts` no se tocó, y `__nanaLejos` vuelve al radio de antes.

**Para otra como ella.** Un cuerpo que no camina no necesita el reloj de sus clips: `c.toca` deja escribir todos los giros justo antes de armar los huesos, y ahí se muestrea el clip que uno quiera en el segundo que uno quiera (`MadreViva.mueve`). Para que unas manos plantadas no patinen alcanza con guardar dónde se apoyaron y volver a doblar el brazo (quince renglones, al final de esa función).

**Probarla**
```
URL=... REC=230,0,440,390 MAG=2 node juego/herramientas/acto3d/madre_mira.cjs /tmp/x.png pc '149,129|tambor|0.3,1.1|0.9;149,129|nana|2|0.6;149,129|f3|1.5'     # con turno.sh nav. Un sexto campo la mira con cámara de cine
URL=... node juego/herramientas/acto3d/madre_pagina.cjs /tmp/x [pc|movil]     # la página de verdad, con su HUD
URL=... node juego/herramientas/acto3d/madre_filma.cjs /tmp/x.mp4             # la pelea entera
```
`__madrePrestada` antes de cargar: el trol prestado, el montón rosado y los aros.

**Medido.** 21 898 triángulos y 6 674 en el teléfono, 74 huesos, 17 movimientos, 1,33 MB. Su charco y lo suelto suman dos dibujos. En la página de verdad, con ella despierta: 155 llamadas y 489 mil triángulos en PC, 108 a 149 y 245 a 262 mil en modo teléfono, sin errores. El bot, tres partidas de cada uno (arcanista, sin esquivar):

| | la pelea | pierde en la pelea | pociones |
|---|---|---|---|
| no mató a nadie | 71 a 77 s | 2,5 a 3 vidas (antes 1,4 a 1,7) | 4 a 5 (antes 2) |
| mató a doce | 83 a 88 s | 3,3 a 4,8 vidas | 5 a 8 |

Lo que subió es la nana, que ahora muerde. Ninguno de sus programas suma láminas (contadas con `LIMITES=1` en `madre_mira.cjs`, en modo teléfono): ella pide una, la de sus huesos, con siete atributos, su charco y lo suelto ninguna, y las piezas siguen en cuatro.

**Lo que se aprendió.**
- **La cara manda en todos los niveles.** La pintada para gente de lejos, con los ojos más grandes y oscuros, a 50 puntos de alto es una calavera: en el teléfono lleva la misma cara de cerca con menos puntos.
- **Un aviso sin aro se lee si el piso hace algo**: tiembla, se levanta y se le prenden venas que buscan camino. Las mismas rajas en celdas (voronoi) eran baldosas de lava.
- **Barro que se cae a pedazos**: los pedazos llevan la normal del bulto entero, no la suya. Con la suya eran piedras pegadas.
- **El peso se dibuja afuera del cuerpo**: dos pliegues gordos de barro corrido alrededor y la sombra apretada donde apoya pesan más que cualquier detalle de ella.
- **Lo que parecía sangre**: el motor mancha a los heridos de rojo. En un cuerpo de barro hay que apagarlo (`uEstados.w`).

**Flojo, dicho.** No se vio en un iPhone ni en un PC con tarjeta, y nadie la jugó con las manos ni la oyó (los sonidos son los de siempre). La sala de alrededor sigue en gris, salvo los pliegues de su pared. La palma no apoya exacto sobre el parche cuando gira la cintura: queda a un dedo. (El pelo que atravesaba los hombros y el aguante sin gesto, arreglados en la segunda mano.)

#### La Madre, segunda mano: la cara, el pelo, las manos y su muerte (2 ene 2027)

Alguien que no sabía nada la miró: de lejos 6,5 y 7,5, de cerca 4,5 y al morir 4. «Una máscara lisa de foto, el pelo un casco, los brazos mangueras, la muerte un modelo sin terminar». El vientre abierto, los avisos, la pelea y los números no se tocaron. `__madrePrimera` (antes de cargar) vuelve a la de la mañana, entera: su cuerpo, su materia y su manera de moverse, y no baja si no se pide.

| archivo | qué tiene |
|---|---|
| `cuerpos/madre_piel.py` (taller) | **lo que es demasiado chico para la malla, esculpido aparte** y guardado en una sola lámina gris, `ui/madre_barro.webp` (y a la mitad para el teléfono, `_m`). Ocho casillas de 512: para dónde mira cada punto de la cara (dos), lo hondo, lo seco, la corteza (se repite), ocho hojas y brotes, y seis mechones acostados. `ver` la retrata con luz de costado, en dos minutos y sin navegador |
| `cuerpos/madre_mano2.py` (taller) | la boca por dentro, el pelo, los brazos con hueso, las manos, la costra y los brotes. Lo llama `madre_cienaga.py` |
| `madre_glsl.ts` | la materia, que ahora lee esa lámina. Lo que no cambió quedó letra por letra |
| `madre_viva.ts` | el reloj de su muerte (`CAE`, `LATE`), el gesto del aguante (`manto`), y el pelo que esquiva los brazos (`peina`) |

**La cara** sale de la misma función que la malla, evaluada punto por punto, así que los párpados, los labios y la nariz tienen el relieve de la cabeza de verdad y no el de sus triángulos. Encima van las rajas: pedazos grandes en la frente, chicos donde la piel se mueve, casi ninguna en los labios y las mejillas, unos que llegaron y otros que no, y algún pedazo que ya se le cayó. Por donde lloró no hay rajas ni polvo: es lo único limpio, brilla, y cada tanto baja una gota. Sus tonos son los del barro del cuerpo. En la tercera fase la brasa le sale por esas mismas rajas y por otras que se le abren de la sien al pómulo.

**El pelo** son tiras con aire: cada una lleva de tres a quince raicitas con su grueso, su largo y su punta. Las de abajo tupidas, las de encima ralas, unas que se escapan, una que le cruza la sien y diez raíces redondas que terminan en gota. Nacen de la raya del medio y las más largas se meten en el barro. Algo le anda adentro, y uno de los huevos del nido se mueve solo.

**El vientre cerrado** es la piel del pecho: veinticuatro pedazos que encajan sin escalón, del mismo barro, con raíces que bajan de arriba y lo abrazan, como las que se tragan un templo. La luz sale por donde encajan, y se aviva con cada latido. Los pedazos y las raíces caen al pasar a la segunda, igual que antes. Adentro se apoya una sola mano, chica, dos segundos y medio cada ocho.

**La muerte**, con su reloj (`tm`, en segundos): 0,3 grita, 1,1 se mira, 2,7 una mano lo sostiene de abajo y la otra lo tapa, de 3 a 8 lo acuna cada vez más despacio con la cara ladeada y a la vista, 2,6 a 6,9 el barro se aclara desde el piso, desde 2,4 le corre agua, desde 3,3 le brota, y los ojos se le cierran en 6,8. La cámara se queda con ella 7 segundos (`durCaida`, antes 2,8) y ahí la agarra la película. **Los cuatro latidos que le quedan al vientre son los cuatro tambores lejanos de la toma `ultimo`**, y con el último se apaga: si alguien corre esos tiempos en `cierre_acto3.ts`, `LATE` va con ellos.

**Lo que se aprendió.**
- **La cabeza de la persona del molde no mide lo que el molde** (`KC`, 1,157 en la de Oyá). Todo lo que se dijo en milímetros de cara (pelo, párpados, cejas) estaba corrido un 16 % y se metía adentro del cráneo. Cualquiera que le ponga algo a una cara de `gente_rostro.py` tiene que dividir por ahí.
- **Una lámina sin coordenadas**: la cara se lee de frente por su sitio en el reposo, y las raíces, el pelo y las hojas por dos números que ya viajaban en cada punto (`mat.y` y `parte.z`). No suma un atributo.
- **Para dónde mira cada punto se guarda en los ejes de la cabeza** y se endereza con dos flechas que pasan por los mismos huesos (`vEx`, `vEy`): sirve con la quijada abierta.
- **Lágrimas oscuras en barro tibio son sangre.** Más claras que la cara, lisas y con brillo, son lágrimas.
- **Los dientes sobran**: a este tamaño de punto eran púas. Una boca es un borde y lo oscuro.
- **Anillos parejos a lo largo de un mechón cortan la cabeza por adentro**: la mitad de los anillos va en la cabeza, que es donde dobla.


**El aguante** («¡La carne se cierra!») ya tiene gesto: se encoge y se tapa el vientre con las dos manos (clip `cierra`), y en el parche el barro entra desde el aro. Si la agarra en medio de un ataque se encoge igual y lo termina. **El pelo contra los brazos**: antes de que el resorte persiga su sitio, cada tramo que queda más cerca de un brazo de lo que mide el brazo se corre para afuera (`peina`, colgado de `Cuerpo.choca`). **El golpe en el tambor** ya no enciende la sala entera: la luz del vientre tiene tope.

**Mientras cae un jefe el mundo va al 22 %** (`main.ts`). Su muerte y el río que entra detrás de ella van a su paso y no al del mundo (`ritmo`, en `madre_viva.ts`), los demás siguen lentos, así que nadie le pega al que mira. Adelanta `S.rio` sin saltearse las marcas del guion (1,4, 2,4 y 3,4): si esas marcas cambian en `guion_vientre.ts`, cambian también ahí.

**Para retratarla o probarla**: `mira` con el sexto campo de siempre. `__madreViva` es ella en la consola (`tm`, `fase`, `cal`, `manto`). En la muerte, `'151,131|muere|0.28,1.1,2.3,3.7,5.2,6.9,9.75,15.6|0.3||152,13,140,146.2,5.0,120.6,40'` da los ocho cuadros. La lámina llega un instante después que ella: en el banco, el primer momento de una tanda la agarra sin el relieve, así que conviene poner uno de más adelante.

**Medido.** 21 983 triángulos y 6 629 en el teléfono (antes 21 898 y 6 674), 74 huesos, 18 movimientos. Pesa 1,44 MB y la lámina 263 KB (95 KB en el teléfono). Su programa pide dos láminas, la de sus huesos y esa, con siete atributos y doce varyings, en modo teléfono. En la página de verdad, despierta: 129 llamadas y 467 mil triángulos en PC. Muerta de un golpe de verdad: la cámara la suelta en 7,1 de su reloj con el río en 7,1, la película arranca sin salto con ella ya abrazada, y el último latido cae en 14,7. Sin errores. En los golpes del tambor queda de un 5 a un 7 % más oscura que la de antes.

**Probado**: las tres fases, el tambor, la puesta, la nana, el aguante, la muerte entera y la primera toma de la película, en el banco, las fases y la muerte también en modo teléfono, y la caída en la página de verdad en PC. `__madrePrimera`, en el banco. Nadie la jugó de punta a punta con el cuerpo nuevo, ni se vio en un iPhone ni con una tarjeta de verdad.

**Flojo, dicho.** El pelo de la coronilla, muy de cerca, se ve en planchas anchas. Con la boca entreabierta, muy de cerca, al borde del labio le queda algún pico. El parche cerrado sigue siendo lo más redondo de ella: desde lejos las raíces lo sujetan, y de costado es una bola. Las raíces del techo doblan mejor, pero siguen siendo rectas entre codo y codo. Si la matan sin pasar de fase, se abraza con la costra puesta. Los sonidos son los de siempre.

### Los de esa noche (2 ene 2027)

**La idea: agua con forma de persona y una llama chica en el pecho.** De lejos se ve la llama, de cerca lo que lleva cada uno. Lo de hierro y lo de oro no se hizo agua: los grilletes del preso y las llaves del guardia son de verdad. Al que le quitan lo suyo le vuelve el color de los pies a la cabeza mientras ya va corriendo, y es el único que te mira: gira los hombros, levanta la cara y una sola vez se lleva la mano al pecho (los chicos saludan). El guion no se tocó: `hundida_noche.ts` sigue mandando dónde, cuándo y a qué velocidad. `__nochePrestada = true` antes de entrar vuelve a los prestados a puntos.

| quién | se reconoce por | qué hace |
|---|---|---|
| el perro | orejas más grandes que la cabeza, rabo largo, flaco: del color del juguete de barro del niño | se levanta contra el collar, escarba el aire, la cuerda lo devuelve, ladra (`tira`) |
| la mujer | el atado de la cama en la cabeza, con el petate y la olla asomados | la palma nueve segundos, el hombro doce, y después la frente apoyada y el puño que casi no pega. Cuando el agua le llega a las rodillas suelta la puerta y se agacha sobre el niño |
| el niño | chico, de la mano, con su perro de barro con ruedas | agarrado de la falda: la mira a ella, mira para atrás, esconde la cara |
| el guardia | lanza, cresta, escudo redondo a la espalda y el aro de llaves, que desaparece de su mano en el tercer golpe | de rodillas, palpa el agua, levanta lo que encontró, no era |
| el preso | melena, torso al aire, la cadena entre los tobillos que arrastra | sacude los barrotes, y cada tres sacudidas saca el brazo y señala para donde cayó la llave. El torno |
| el barquero | sombrero de cono, capisayo de palma, pértiga de tres metros y medio | rema parado (la pértiga se clava y no se corre), empuja la cadena hasta temblar |
| la niña | el tambor en el pecho: su llama arde adentro | en puntas de pie, buscándolo, y le contesta cada latido con los dedos |
| el que toca | panza, brazos con pluma, los dos mazos | el golpe le nace en los talones. Uno fuerte por latido, uno flojo entre medio, y los dos juntos en el golpe grande |
| el sacerdote | el tocado de garza, con las dos plumas largas de la nuca | las manos en la compuerta, contando. Después la espalda contra el pilar y las tablas, de cara al río: aguanta, tiembla, se le van las rodillas |
| la farolera | la pértiga de casi tres metros con su llamita arriba | de puntillas, acuesta la pértiga y busca la mecha |
| el ladrón | un saco más grande que él, con el oro asomado | mide el hueco, pisa el borde, mira el agua. Salta y a mitad del aire ya sabe. Con la palma, la cruza con un brazo buscando el aire |

**El abrazo.** El que toca suelta los palos (quedan en el piso donde cayeron), corre, se deja caer de rodillas y la niña le entra al pecho. Él ya trae su color y a ella le nace donde la toca. Vuelve con ella en brazos, la cara por encima del hombro: la que te mira es ella.

**En la calma** están tendidos donde el agua los agarró, con su propio cuerpo y lo suyo al lado. El sacerdote sigue sentado contra la compuerta. De los dos chicos y del perro no hay cuerpo (`yace` en `noche_gente.ts`): a propósito.

| archivo | qué tiene |
|---|---|
| `cuerpo_agua.ts` | las dos pinturas con los mismos huesos: `agua` (se dibuja después de la luz y tuerce el cuadro de atrás) y `pintada` (la de `materia.ts` con un corte). Las separa el mismo borde de tinta (`uTinta`: por altura, o desde un punto). Y `Rastro`: pisadas que se secan, el charco, las gotas |
| `noche_rig.ts` | un esqueleto al que se le dice dónde va cada mano, cada pie, la cadera y la cabeza, y dobla lo demás. Sirve para cualquier cuerpo de la gente |
| `noche_gestos.ts` | la marcha (cada pie se planta en el mundo y no se mueve hasta que se levanta) y cada gesto. `pego` dice a qué hora pega cada uno y el sonido sale en ese cuadro |
| `noche_gente.ts` | quién junta todo: cuándo le vuelve el color (`vuelve`), la llama, el río que los apaga, la cuerda del perro |
| `noche_ropa.ts` | qué se pone cada ahogado (según el barrio) y cada diablillo |
| `cuerpos/noche_gente.py`, `noche_ahogados.py` (taller) | los once cuerpos, hechos con pedazos de los que ya estaban y lo suyo encima, y la ropa que se le suma a `ahogado.c3d` y `diablillo.c3d` sin volver a esculpirlos (`suma`) |

**Los que pelean.** El ahogado tiene tres ropas de la ciudad: la de los telares (envuelta en la tela que tejía, con el palo del telar a la espalda), el que tocaba (su cuero roto de caparazón) y el del río (la red, la nasa y el sombrero roto). Cada uno en su barrio, y tres de cada diez siguen como siempre. Ixmal lleva el tocado, la capa y un bastón que remata en la compuerta que mandó cerrar. Los diablillos, la olla de yelmo, una cortina de capa con palo y argollas, y Zipa los diez collares y el plato. Son variantes `donde: 'por nombre'`: en otra tierra no salen.

**Cómo se hace otro así.** No hay movimientos guardados: todo es una cuenta del tiempo, y por eso el mismo segundo de la noche da siempre la misma postura y las pruebas pueden saltar. Un gesto nuevo es una función de diez renglones en `noche_gestos.ts`. Cuida esto: los dedos y la palma se dicen por separado (`mano`), un palo se agarra con `agarra` (hacia dónde queda el pulgar y de qué lado viene el brazo), y para apoyar algo en una pared se usa `hasta`, que corre la cadera hasta que el hueso llegue.

**Probarlo.** `noche_mira.cjs` saca a quien se pida en el segundo que se pida, centrado y recortado (con `FILA=auto`, los once en fila al tamaño del juego). `noche_prueba.cjs` corre dos noches y una vuelta entera cuadro por cuadro y mide sobre el esqueleto. Los cuerpos: `PY noche_gente.py [quién,quién]` (un minuto los once) y `PY noche_ahogados.py`.

**Lo medido.** Los once pesan 1,97 MB contra 6,3 MB de los diez prestados (sin Thor, que ya estaba). `ahogado.c3d` pasa de 885 a 1066 KB y `diablillo.c3d` de 779 a 894. Entre 4 000 y 9 000 triángulos de cerca y de 1 700 a 4 100 en el teléfono. Once esqueletos, 0,4 a 0,55 ms por cuadro en la nube cargada. Con los once a la vez en modo teléfono, 299 llamadas. El agua usa 2 texturas, la pintada 1, y `limites.cjs movil` dice que todo cabe (con `URL=…/acto1.html`, no la raíz).

| lo que toca | a cuánto llega | cuánto lo pasa |
|---|---|---|
| el mazo, el cuero | 0 cm | 1 cm |
| la frente, la puerta | 1 cm | nada |
| la palma, la puerta | 3 cm (es lo que mide la mano) | nada |
| la llamita, la mecha del farol | 1 cm | |
| la espalda, el pilar y las tablas | 2 cm | nada |
| la mano del padre, la espalda de la niña | 5 cm (la muñeca) | |
| la mano del niño, la de su madre, corriendo | 13 cm de muñeca a muñeca | |
| el pie plantado, corriendo a 2 o 3 m/s | se corre 3 a 4 cm por segundo de media, 18 a 21 en el peor cinco por ciento | |

**Lo que se aprendió.**
- Algo transparente contra una pared blanca se vuelve una calcomanía celeste. Lo que le da forma ahí es el canto **oscuro** (no deja pasar la luz) y las hebras que juntan la luz adentro. Contra lo negro manda el canto claro. Lleva los dos.
- Lo de metal tiene que quedar fuera del agua: la cadena de agua no se veía, y sin cadena no hay preso.
- De lejos un palo de 3 cm no existe: la lanza, la pértiga y los mazos van al doble de gruesos que en la vida.
- Un corte por altura para «armarse del piso» se comía las puntas de todo lo que mide más que la persona (la lanza, la pértiga, las plumas).
- Dos que se dan la mano con caminos propios no se la dan: el niño va por donde pasó ella un tercio de segundo antes.
- Que una malla exista no es que se vea: el charco cabía entero debajo de la falda y solo se supo restando dos cuadros, uno con él y otro sin él.
- Lo que se arma en la tarjeta la primera vez se arma al llegar a la tierra, abajo del piso, no en el primer golpe del tambor.

**Flojo.** Nadie lo vio en un iPhone ni con una tarjeta de verdad. El charco y las pisadas se ven en la calle como un brillo, y en los techos claros casi nada. El barquero rema casi siempre tapado por los muros del canal: se le ve el sombrero y la pértiga. Los remates de la tela del capisayo y del pelo son tiras, y muy de cerca se nota. Los pies arrastran un poco cuando la zancada se estira en una esquina. El torno, el salto del ladrón y el que llega tarde al muelle se miraron poco. Falta la Novia.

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

## Los cuerpos de la Selva (1 ene 2027)

Cuatro cuerpos propios en lugar del bandido, el lobo y el sátiro. `__selvaPrestada` vuelve a los de antes. La lógica y sus tiempos no cambian: los movimientos se estiran a lo que ella diga.

| cuerpo | la idea, en una línea | taller (`herramientas/acto3d/cuerpos/`) | variantes |
|---|---|---|---|
| `cazacabezas` | un cazador: barro claro para que no lo huelan, una máscara con un solo ojo (la mitad que ve, blanca; la ciega, quemada y cosida) y el otro ojo pintado en la espalda, para que nada se le acerque por detrás | `cazacabezas.py`, `cazacabezas_clips.py` | `lanza`, `cerbatana` (sopla por la boca de la máscara), `lanza_b`, `ojo` (el que manda) |
| `jabali_demonio` | todo el peso en los hombros, cuatro colmillos y una crin de punta clara. El `grande` (con `variante3d`) lleva musgo, un helecho, hongos, un ojo ciego, un colmillo partido y una lanza vieja con las mismas vueltas de cal que las de los cazadores | `jabali_demonio.py`, `jabali_clips.py` | `pardo`, `gris`, `colmillon` (campeón), `grande` |
| `diablillo` | chico, pálido, la cara pelada y colorada, las manos de hollín. Todo lo que lleva es robado: la olla de sombrero, el saco, el farol del Muelle agarrado con la cola (de ahí su fuego) | `diablillos.py`, `diablillos_clips.py` | `olla`, `saco`, `farol`, `cacique` |
| `brujo_diablillo` | el mismo bicho metido en la calavera de un pájaro, con capa de plumas y un sonajero con brasas (`luz_sonajero`) | los mismos, `brujo_diablillo` | `brujo`, `viejo` |

**Cómo se mueve cada uno.** El cazacabezas acecha con la punta del pie primero, sale de la hojarasca subiendo solo la máscara, se golpea el pecho corto, corto, corto, largo (el toque de «un hombre», con las voces de los tambores), tira y se saca otra lanza de la espalda, descansa en una pierna y habla con la mano.
El jabalí hoza, escarba dos veces antes de embestir, se para de manos para el pisotón, se sienta cuando se estrella y muere de trompa, siguiendo de largo por el peso. El diablillo corre en tres patas con lo robado en alto, araña de un brinco, pega girando entero, te da la espalda y se da nalgadas, y baja de los
árboles por una liana. El brujo anda a saltitos, baila tres pisotones para llamar a los suyos y huye agarrándose la calavera.

**Lo que pesa** (triángulos por variante; los del 1 y el 2 se cuentan con todas sus variantes juntas, como los trae el archivo):

| | de jugar | teléfono | de cerca | archivo | movimientos |
|---|---|---|---|---|---|
| cazacabezas | 11,0 a 11,6 mil | 3,6 a 3,9 mil | máscaras, 1,6 veces | 890 KB | 26 |
| jabalí, el Grande | 7,7 y 10,4 mil | 1,9 y 2,6 mil | (las bestias llevan dos) | 759 KB | 19 |
| diablillo | 7,2 a 8,7 mil | 2,3 a 3,1 mil | 1,9 veces | 780 KB | 24 |
| brujo | 10,0 a 10,3 mil | 3,4 a 3,6 mil | 1,5 veces | 887 KB | 26 |
| bandido, lobo, sátiro | 18,2, 20,8 y 13,5 mil (todo) | 6,7, 5,3 y 5,5 mil | no | 890, 887 y 645 KB | 23, 21 y 27 |

**Los enganches nuevos sirven para cualquier cuerpo** (`actores.ts`, `mente_ve3d.ts`):
- `clips` en una variante de la ficha cambia unos movimientos por otros: `{ "atacar_1": "soplar_1" }`.
- `man_<maniobra>` (`man_embestida`, `man_pisoton`, ...): lo que hace mientras la lógica avisa va hasta su evento `golpe`, y lo que sigue es cómo se recoge.
- `agacha` en la ficha (0 a 1): cuánto se agacha con los gestos de la mente el que ya anda agachado. Sin eso se le doblaba la rodilla al revés.
- `e.cuelga3d` (el lazo) usa el clip `colgado`, y `e.echado3d` (el toque de la luna) el clip `dormir`.
- `bajar` y `caer` con `surge: 'techo'` en el plano. Lo que va en `enMano` (grupos 51 a 54) solo se ve en esos clips: la liana.
- Los sonidos y lo que salta, en `cuerpos_selva.ts` (`GESTOS_SELVA`), y ahí `grandeAnda`: el Grande cerca hace temblar el piso y soltar hojas de arriba (`__sinTemblorGrande`).
- Los proyectiles del cazacabezas son su lanza o su dardo (`poderes3d.ts`).

- El Grande duerme de panza (`echado`): con el musgo arriba parece una loma entre los huesos. Al despertar se levanta en 1,25 s y mientras no anda ni pega (`levantaGrande`).

**Lo probado** (1 ene): los dos bots de la Selva pasan igual que antes (31 sitios, 1 940 celdas, nadie encerrado de 260, los cuatro toques, las trampas, la reja mal), cruzarla peleando sin idioma da 76 s con 5 de pelea, y el registro de la pelea de verdad usa todos sus movimientos (surgir, soplar, tirar, rodear, retroceder, escarbar,
galopar, el pisotón, la liana, la caída). Andando, los pies no patinan nada (0 cm/s contra el piso), y corriendo se corren de 2 a 30 cm/s solo en el cuadro en que despegan.

**Flojo.** El color de las pieles es uno solo por cuerpo (lo que cambia entre dos cazacabezas es la máscara, las plumas y el arma). Las uñas y los dedos del que cuelga de la liana no cierran sobre ella (la mano es la misma del reposo). El brujo apoya los sonidos que ya había (`rio_huesos`, `llamada`): nadie los ha oído. Nada de esto se vio en un iPhone.

**Mirarlos sin abrir el juego.** `cuerpos_hoja.cjs salida.jpg hoja.json` posa los cuerpos que se le pidan dentro de la tierra de verdad, de cerca y al tamaño del juego, en una sola lámina (también caídos como muñeco y con el nivel del teléfono). Láminas en `/tmp/w/acto3d/cuerpos3/`.

## Los cuerpos de la tanda 2 (1 ene 2027)

Los de las Cavernas Inundadas y el Manglar Negro. `__tanda2Prestada` vuelve a los de antes (el ogro, el zombi, el cultista). La lógica no cambia: los movimientos se estiran a lo que ella diga.

| cuerpo | la idea, en una línea | taller (`herramientas/acto3d/cuerpos/`) | variantes |
|---|---|---|---|
| `trol_pantano` | barro rojo cuarteado y musgo encima de unos huesos enormes, que se le ven donde el barro se cayó (las costillas, el cúbito, las espinas del lomo). Encorvado como un bisonte, los brazos hasta el piso | `trol.py`, `trol_clips.py` | `rio`, `manglar`, `mangle` (durmió tanto que le nació uno), `nasa` (con el remo atravesado), `colmillon` (campeón) |
| `bocaferro` | él mismo con cien años más en la cueva: le goteó cal hasta criarle piedras como las que cantan (es una más, que camina), una quijada de hierro remachada y la campana de vísperas en una cadena que le creció adentro | los mismos, con `bocaferro` | uno solo |
| `ahogado` | lo que le faltaba: `dormir_entra` (se le va el agua, tiembla, las rodillas, de cara), `dormir`, `dormir_sale` (primero la cabeza, después el lomo, al final los pies) y `mirar_arriba` | `ahogado.py` | las de siempre |
| `hombre_cienaga` | gente que contestó cuando la llamaron: la mano derecha y media cara enteras, del color del barro cocido, y lo demás se le está yendo. La boca llena | `hombre_cienaga.py`, `hombre_clips.py` | `pescador`, `mujer` (el rebozo vacío), `viejo` (el bastón adentro), `mujer_parda`, `lirios` (campeón) |
| `bruja` | de lejos una mujer: la cabeza inclinada, el pelo negro mojado hasta la cintura que le tapa media cara, los brazos caídos y un vestido de lino que se junta en las rodillas y se abre sobre el agua como una flor. De cerca una garza: el cuello que no termina (lo tapa el pelo hasta que se mueve), las mangas que al abrirse son alas, y debajo de la cara serena una boca de otro, cosida torcida, de donde sale la lengua | `bruja.py`, `bruja_tela.py`, `bruja_clips.py` | `ceniza`, `parda` (las que aprendieron de ella: más bajas, el vestido podrido, las patas a la vista), `llama` (La que Llama: blanca, con un collar de bocas de barro; la escoge el motor para la que tiene nombre) |

**La campana pesa de verdad** (`campana3d.ts`). La cadena, la campana y el badajo son tres péndulos corridos en el juego encima del movimiento que traiga el cuerpo: llega tarde, da contra su pecho, se arrastra por el piso cuando él cae sentado, y suena cuando el badajo toca el bronce. La corona va a 5,2 celdas del piso. Cada pisada
le da un empujón al badajo, así que suena bajito a cada paso con su nota (0,4), tapada si está bajo el agua. Las campanadas que mueven el agua las sigue dando el guion. Medido con su andar: hasta 26° de vaivén a su paso de siempre. Con el cuello bailando entraba en compás con el paso y volaba a 57°, por eso
Bocaferro endereza el cuello al andar. `__campanaQuieta` la deja como la trae el clip.

**El sacudón** (`sacudon`, 2,2 s de aviso): se agacha, se para entero (es la única vez que se endereza: pasa de 8,5 a unas 11 celdas de alto), tira el cuerpo a un lado y la campana vuela y suena (0,44 s), del otro lado la segunda (1,22 s), se queda con los brazos abiertos y la boca al techo, y cae con los dos puños cuando el agua
ya viene. El guion toca las campanadas en esos dos momentos, y cada una se ve: un destello del bronce, la onda que sale de la campana y gotas que caen del techo.

**Lo demás de Bocaferro.** Escucha ladeando la cabeza y sin respirar, se rasca donde la cadena le creció, embiste con la cabeza escarbando antes con el puño, se estrella (`chocar`: la cabeza frena y el cuerpo sigue, cae sentado) y antes de seguir se para (`pararse`). Bebe metiendo la batea y se le va la mitad por las junturas. Trepa el
pozo poniendo los puños en el canto. Al morir agarra la cadena, se le parte, la campana cae, rueda (caída calculada, horneada en el clip) y suena por última vez mientras él estira la mano. Lo que queda parece una piedra más de la cueva.

**Cómo se mueven los otros.** El hombre de la ciénaga sale del agua sin una onda (primero los ojos, que se quedan mirando), camina cuidándose la mano buena contra el pecho, se acomoda la cara que se le cae, saluda al que lo llamó, abraza, se derrite y revienta. Al morir se le cierra la boca por fin y lo último afuera es la mano. La bruja se
para en una pata y solo mueve la cabeza, de un tirón, camina dejando la cabeza quieta mientras el cuerpo la alcanza, recoge el cuello y pica, suelta la lengua como un látigo, llama con las alas abiertas, duerme con la cabeza en el manto y cae como una garza herida, el cuello de último.

**La bruja, segunda vuelta** (1 ene 2027). La primera era un cono de flecos y quien la miró sin saber nada dijo «escobas, plumeros, medusas». Se rehizo la piel entera sobre el mismo esqueleto y los mismos movimientos. `__brujaFlecos` vuelve a la de antes (`bruja_viejo.c3d`, que no se baja para jugar sin internet).
- **La tela se acomoda en cada clip** (`bruja_tela.py`) y el resorte de siempre la persigue: las ocho cadenas del vestido las empujan la rodilla y el tobillo que van más afuera (por eso parada en una pata se le marca la rodilla y nada lo atraviesa), el ruedo apoya en el agua y se abre más cuando ella baja, el pelo cae a plomo de la cabeza y no del lomo. Por eso el cuello aparece solo en el picotazo.
- **La manga y el ala son la misma malla.** Un hilo que nace a `x` del codo y cuelga `c` se guarda estirado a lo largo del brazo, a `x + c`, con peso `c / (x + c)` en la cadena que cae derecha. Con el brazo caído es una manga en punta. Con el brazo en cruz se abre sola y de abajo salen las plumas. Sirve para cualquier capa, red o membrana que tenga que desplegarse.
- **La cara** sale de `gente_rostro.py`, en milímetros, y la boca de otro va **sobre** la piel (el parche pintado y los labios en tiras que siguen la superficie): como bulto aparte parecía un pico de pato. Los párpados son dos huesos: cerrados más de la mitad del tiempo, los abre de golpe con el tirón de la cabeza.
- **Blanca entre luciérnagas**: `tipo: 172` en la ficha es lo pálido, un renglón en `luz.ts` que le quita el color a esa luz. Medido en el Espejo: la falsa que tiene las luciérnagas al lado amarillea 0,13 (antes 0,40), igual que la de verdad, que no las tiene (0,13). `unica: true` en una variante la saca sin el tinte ni la talla al azar: las cuatro del Espejo son la misma.
- **En el Espejo llaman las cuatro a la vez.** El guion pedía el clip `llama`, que no existía, y solo la de verdad abría los brazos. Ahora es otro nombre de `llamar` (`alias`).

**Enganches nuevos para cualquier cuerpo** (`actores.ts`):
- `e.hace3d = { c, t0 }`: el guion pide un movimiento por su nombre desde el segundo `t0`. Corre mientras esté quieto y se borra solo. Si es un bucle, sigue hasta que se lo quiten (`mirar_arriba`).
- `chocar` y `pararse`: si el cuerpo los trae, el que se estrella cae sentado y antes de seguir se levanta.
- `dormir_entra`: cómo se acuesta el que se echa con `echado3d`.
- `cuerpos_tanda2.ts` (`vidaTanda2`): las pisadas de los grandes laten y salpican. En `cuerpos_hoja.cjs`, `antes` corre una línea antes de posar.

**Lo que pesa** (triángulos por variante): trol 10,7 a 11,1 mil y 3,0 mil en el teléfono, 793 KB. Bocaferro 21,3 y 5,4 mil, 929 KB. Hombre 8,1 y 2,5 mil, 690 KB. Bruja 6,8 a 9,0 y 1,7 a 2,0 mil, 899 KB. Ahogado 907 KB.

**Lo probado** (1 ene). En el banco, con la lógica de verdad: 40 s de pelea contra tres de cada uno sin errores (también con `movil=1`), el sacudón, el choque y el pararse, la muerte, la escena de la nave entera (bebe, corre, trepa de -3,8 a 0,4 sin saltos) y los ahogados al bajar y subir el agua. Andando y corriendo los pies no patinan (0 mm).

**Flojo.** Nadie los oyó ni los vio en un iPhone. El hombre de la ciénaga se miró en las Inundadas, porque el Manglar todavía no existía. Con la luz verde de la cueva el musgo y el barro gris se acercan. El hombre no tiene carga propia (en la embestida corre). De la bruja: muy de cerca las mechas del pelo se ven como láminas, y el resorte del pelo nadie lo miró en un iPhone. De
los bots de las Inundadas se corrió uno solo con los cuerpos nuevos (la sala con su agua: 50 s, 1,5 vidas, 2 pociones, sin muertes, como antes). Láminas en `/tmp/w/acto3d/cuerpos2/`.

## La gente del Muelle (1 ene 2027)

Oyá, Tlalli, Jorun e Ixel tienen cuerpo propio (los cuatro llevaban uno prestado, `__muellePrestado` vuelve a eso). Salen del taller de la gente (`gente*.py`, `al2_cara.py`, `al2_ropa.py`, `vecinos.py`), sin tocar nada común.

| quién | la idea | su oficio (clip) | al hablar |
|---|---|---|---|
| `oya.py` | el abrigo de su madre le queda grande: los puños dados vuelta, la raya de sal hasta donde lo mojó el río, y en la espalda el ojo cerrado, bordado, como en las casas de los barcos que no volvieron. Al cuello, el ojo abierto de su proa | `sondear` (13 s): balancea el plomo, lo tira, tantea el fondo, mira río arriba, lo sube en cuatro brazadas, le mira el barro, y que no | la soga sigue en la izquierda; se sube la manga, que siempre se le baja (`quieto_2`) |
| `tlalli.py` | el canasto colgado de la frente (mecapal) con el monte asomando: en negro es una mata con pies. Manos verdes, un ojo de nube cruzado por una raya de savia | `cortar` (11,6 s): corta una hoja, la huele, la echa por encima del hombro; a la segunda le dice que no y la deja | `escuchar` es la oreja contra tu pecho: se golpea el ritmo del corazón en el suyo |
| `jorun.py` | el delantal mojado hecho de remiendos de todo lo que arregló, el gorro de lana de allá, la barba del rojo al blanco, los brazos quemados, y de la cadera lo que no pudo arreglar | `martillar` (4,9 s): el pulso del tambor del pueblo, largo, corto, largo, corto, y la pausa en que le da la vuelta al hierro | `saludar` es la carcajada; `quieto_2`, el que se da vuelta porque todavía siente al ídolo mirándolo |
| `ixel.py` | los anteojos, la coronilla quemada, las hojas secándose en un cordel que le cruza el cuerpo, los dedos negros, la mancha en la cara que nadie le dice, y la campana envuelta en trapo para que no suene | `escribir` (12 s): tres renglones, moja, mira el río, escribe, sopla | se tapa la boca de costado y mira a los lados; si se asusta, tapa la hoja y no a él |

**Dónde están** (`pon` en `a3_muelle.ts`): Oyá a un paso del borde, de cara al agua (el plomo entra por ahí en los tres niveles del río); Jorun detrás del yunque de la balsa, con `v: 1` (las tenazas con el hierro, que se quedan en el yunque; la variante 0 no las lleva, para verlo en otro
lado); Tlalli pegada a su cantero; Ixel donde estaba. Lo que suena y salta con cada momento del clip: `gestos_muelle.ts`. En el final del acto 2, Oyá es ella: `farol` (clip) y el grupo 1 (el farol en la mano), y la luz de la toma sale de ahí.

**Lo que costó y no se repite:**
- **Una soga que mide lo que tenga que medir**: una malla de dos anillos, cada uno atado entero a un hueso (el puño y el plomo). Se estira sola y sin chicle porque nada en ella tiene dibujo a lo largo.
- **Los puños de una manga van con `tag=1`** (la manga) y el color se decide por dónde están. Con otra marca, `pesos='mangas'` los toma por tronco y al doblar el codo se abren en embudo.
- Lo que se borda en una espalda se proyecta derecho (`atras` en `oya.py`): con `pega` cada punto sigue al campo y un ojo sale en V.
- Rayas que se lean de cerca: la tela entera abajo y las rayas como otra pieza encima, cortadas con `corta` y corridas 2 mm (`camisa_rayas`). Pintadas por punto quedan borrosas.
- `menton_sale` va en metros (0,0035), no de 0 a 1. Alguien muy encorvado reparte lo que levanta la cabeza entre `neck_01` y `Head`.
- `cuerpos_hoja.cjs` tiene `"solo": 1`: saca a la gente de la tierra para que no se meta en la foto.

## Se abre Yhuantl (1 ene 2027)

Lo que se juega hoy: cerrar el acto 2, llegar en el barco de Oyá, hablar con los cuatro del Muelle, cruzar la Selva, y encontrar las tres bocas cerradas por la historia.

| archivo | qué tiene |
|---|---|
| `mundo3d/llegada_barco.ts` | la llegada: `VISTAS` (los encuadres, contados como si el barco ya estuviera amarrado: la cámara navega con él), `va(t)` (cuánto río le falta), `DICE` (lo que dice ella), el amanecer (`aire`), las luces del pueblo de lejos (`Luces`, un solo dibujo) y `seVa` (ella baja y camina hasta su sitio) |
| `mundo3d/llegada.ts` | quién llega así (`vieneEnBarco`), el viaje a oscuras (`oscuroBarco`) y lo que se lee (`dice`) |
| `mundo3d/bocas_selva.ts` | las tres bocas: `cierraBocas` (el plano) y `garganta`, `cosida`, `calzada` (lo que se mueve) |
| `mundo3d/muestra.ts` | dónde abre cada partida (`empiezaEn`, `enActo3`, `abreActo3`), lo que dicen las bocas (`DICE_BOCA`), por qué no se pasa (`POR_QUE`) y el cierre de siempre (`CIERRE`) |
| `mundo3d/muelle_obras.ts` | `VAIVEN.barco.va` (corrido río abajo), `amarra` (0 suelto: la planchada en alto, el puente de sogas colgando, sin cabos), los cabos aparte (`cabos`) y el timón de caña |

**La llegada.** Trece segundos sin un corte: la proa, el farol del palo, ella en el timón, la vista que sube con un golpe largo del tambor mientras la niebla se abre y el pueblo queda entero abajo, y de ahí baja hasta el héroe y Thor en la cubierta. El barco de la toma es el del juego, corrido 37 celdas río abajo por `a`, con todo lo que lleva (`M.tablas`
dice a qué altura se pisa mientras está corrido). El latido arranca en `FASE` para que el golpe largo caiga en la apertura: con cada golpe el barco se levanta, los faroles del pueblo bajan y la niebla se adelgaza. El sol sale detrás del pueblo a 9 grados y sube a los 34 del juego mientras baja la vista. Se ve una vez por héroe (`llegoYhuantl3d`, campo opcional), por la
entrada `barco`, y un toque la acorta. Con el río ya medio o bajo (una partida que viene de más lejos) no hay barco que entre: se llega como siempre. `__sinBarco3d` la quita.
- **La costura con la película del acto 2**: la película termina con la Marca latiendo y unos tambores que nadie toca. El viaje es lo mismo: lo negro, la Marca a ese compás y los tambores, con el río debajo (`oscuroBarco` en lugar de la pantalla de carga), y de ahí abre la proa.
- Al terminar, ella suelta el timón y se va caminando por el muelle hasta su sitio (`seVa`, por `__quietos3`): si le hablas en el camino, se queda a contestar y después sigue.

**Quién la ve.** `empiezaEn` abre en el Muelle a quien ya entregó `m2_rey`, hoy o hace un mes, o ya estuvo en el acto 3, y `abreActo3` le pone el Muelle en los viajes. El que va por el 1 o por el 2 no cambia en nada. En la pantalla de elegir, «Otro acto» ofrece el II y el III (`heroeActo3`: nivel 42, los dos actos hechos y ropa de esa altura). En la dirección, `?heroe=monje&acto=3`.

**Las tres bocas.** Cada una se entiende sin leer: en la Garganta el agua llega al dintel, la soga de la bajada sigue para adentro, y cada diez segundos suena una campana y los aros salen de ahí; la Hondonada está cerrada a puntadas nuevas y una aguja de hueso asoma, da otra y se vuelve a meter (si te acercas, todo tiembla); y la calzada del Manglar se hunde en un río negro
con los mojones cada vez más abajo y algo que le nada en contra. El héroe dice una cosa la primera vez (`DICE_BOCA`) y el cierre de siempre va una sola vez por partida. `bocas3d` (campo opcional) recuerda cuáles vio: el rastreador lleva hasta la boca que toca y recién después dice por qué no se pasa.
Sobre el río negro no da el sol (`claros` en `selva_luz.ts` quita ese claro mientras la boca está cerrada): la bruma con luz encima lo dejaba color arena, y no era el agua.
**El que construya esas tres tierras no toca nada de esto**: al poner su fila en `mapas/acto3.ts` sin `gris`, `sinPaso` deja de cerrar esa boca, el suelo vuelve a estar como lo hizo la Selva y el umbral se prende. Para probar las bocas cerradas con las tierras ya puestas, `__bocasCerradas`.

**La dificultad** (`sim.mjs`, los héroes tal como los arma `heroeActo2` en las Ruinas y `heroeActo3` en la Selva, pociones cada cien bajas; el ruido es grande, hasta un tercio entre corridas iguales):

| | la arcanista | el monje | Lavit | la cazadora |
|---|---|---|---|---|
| las Ruinas (acto 2) | 3,7 | 3 a 5 | 8 a 10 | 4 a 6 |
| la Selva | 5,0 | 4,3 | 11,4 | 6,6 |
| la Selva, acostándolos con el tambor | 4,5 | 4,5 | 7,8 | 8,5 |

Nadie muere y la peor pelea los deja entre el 35 y el 45 % de la vida. Los cazadores salen todos a la redonda y eso le duele mucho más al que tira de lejos: por eso la Selva tiene su propia medida por héroe (`CLASE_EN` en `nivel3d.ts`). `IDIOMA=1` es el que les toca «una luna» y los pelea acostados: en 48 corridas, un 13 % menos de pociones. El que
pasa de largo no pelea con ninguna de las seis cuadrillas.

**Sin internet**: lo del acto 3 son 37 archivos y 10,9 MB de los 252 que baja todo (1.796 archivos). En `acto1_compartido.json` entró la carta del acto 4 (la que sigue): con el acto 4 en 3D, sumar la 5.

**Probado**: `yhuantl.cjs pc|movil` (en la página armada, con toques de verdad; `CASOS=khamer,vieja,uno,sin,azar`), `limites.cjs movil` con `ZONAS=a3_muelle,a3_selva` (16 texturas el programa que más pide, que es el tope del iPhone), `selva_plano.mjs` con las bocas cerradas (nadie encerrado: todo lo demás se alcanza). `llegada_barco.cjs` saca la toma cuadro por cuadro con el reloj en la mano, y con `"alba": 1` la vuelta corta de las demás veces (`Alba3D`: de
espaldas al tambor de la plaza, con el cielo del alba).

**Flojo.** Nadie lo vio en un iPhone ni en una tarjeta de verdad, y nadie oyó la llegada (son sonidos que ya estaban: el tambor, el río, la madera, la campana). La espuma de la proa es la del agua de siempre más salpicadura: de muy cerca se queda corta. El pasado del idioma no cambia tanto las pociones si igual decides pelearlos a todos. Los textos nuevos (`DICE_BOCA`, `POR_QUE`, lo de la canoa, y lo que dicen Tlalli y Jorun en su tienda, `trato_gente.ts`) esperan que Rick los lea.

## Se abre la Ciudad y el Templo (2 ene 2027)

Las cuatro del fondo están conectadas y probadas con `__acto3`. Quitar los cuatro `gris` va en un commit aparte, solo de eso. Se pueden abrir de a dos: las Calles y el Palacio no necesitan al Templo para nada, y mientras tanto la boca del Templo dice lo de siempre («Las raíces tienen la puerta agarrada. Cuanto más empujo, más aprietan.») y el rastreador, con `m3_escalones` puesta, «Las raíces no sueltan la puerta del Templo».

| qué | dónde |
|---|---|
| lo que dice cada una de las dos bocas al abrirse: qué fue del agua y de las raíces que las cerraban. Una vez por partida (`visto3d`, `abre_…`) | `ABRE_BOCA` en `muestra.ts`, `bocas` en `guion_manglar.ts` |
| **el Muelle después de la Madre**: los nueve del pueblo dicen otra cosa, según lo que uno hizo en las Calles, el Palacio, el Vientre y el Nido. Oyá, Tlalli, Jorun e Ixel también. No guarda nada: lo lee de la partida. `__sinDespues3` | `muelle_despues.ts` (`PUEBLO`, `dicho`), colgado de `saludoDe` y `textoHecho` (historia.ts) |
| **por qué no se sale al norte**: la película termina con algo blanco que cae; a la mañana siguiente eso baja por el río hecho hielo, y el barco es de madera. No sale ningún cartel. El día que `a4_fortin` se pueda pisar, Oyá vuelve sola a decir lo de siempre | `sinNorte` en `muelle_despues.ts` |
| Jorun cuenta el ídolo de otra manera si a ella le preguntaste. Al que la mató, de noche lo despierta una música | `__hecho3d`, `MUERTA` |
| **hablarle a Nahue**: arrodillada, el primer toque le habla; después ya es un golpe. Los poderes le pegan desde el principio. El que la mata sin hablarle se pierde eso y nada más. `__sinHablarNahue` | `habla` en `guion_palacio.ts`, `leHablan` en `palacio_novia.ts`, `sinPick3d` en `escena.ts` |
| la Madre dura más de dos minutos para todos | `AGUANTE3D` en `nivel3d.ts` (cuánto deja que le saquen por segundo, cuánto cuenta lo que pasa de ahí y cada cuánto lo dice) |
| la medida de cada héroe en las cuatro | `CLASE_EN` en `nivel3d.ts` |

**Lo que apareció jugando con los cinco** (hasta acá solo había jugado la arcanista), y ya está arreglado:
- **Un golpe grande mataba a la Novia de entera**, sin ola y sin que llegara a arrodillarse: al monje le tomaba un solo encuentro, y se quedaba sin el final bueno. Ahora en un encuentro no se le saca más que lo suyo (`piso3d`, el piso de vida de un monstruo, en `mundo.ts` y `jefes.ts`).
- **Arrodillada, la mataban la torreta y la nube de Lavit**, que ya estaban puestas. Ahora solo la mata quien le pega a propósito.
- **La piedra de viaje de los Escalones no se veía** (la tierra leía un libro de piezas que no la tiene), ni un detalle de la historia en las Calles.

**La dureza.** Con el guion puesto y sin esquivar nada, una partida de cada uno. Los bots ya pelean con los cinco (`HEROE=`, `pelea_cinco.mjs`). Pociones, y entre paréntesis las vidas que se pierden:

| | arcanista | monje | Lavit | cazadora | templario |
|---|---|---|---|---|---|
| las Calles, el que no entiende | 7 (4,5) | 4 (3,1) | 4 (3,8) | 4 (3,7) | 1 (5,3) |
| el Palacio, el que se para a mirar | 1 (1,4) | 1 (1,7) | 6 (4,1) | 0 (0) | 5 (6,7) |
| el Palacio, a las patadas | 15 (10,5) | 18 (11,3) | 15 (11,2) | 16 (11,4) | 4 (6,2) |
| los Escalones, el que cuenta | 0 (0,1) | 0 (0,6) | 0 (0,6) | 0 (0,3) | 2 (2,4) |
| los Escalones, el que no | 9 (6,7) | 7 (5,0) | 11 (6,8) | 9 (5,9) | 4 (3,7) |
| el Vientre, matando todo | 1 (0,8) | 1 (0,7) | 1 (1,0) | 1 (1,0) | 0 (0,4) |
| **Nahue** sola, al que mira y al que no | 1 y 9 | 1 y 12 | 2 y 9 | 0 y 14 | 3 y 4 |
| **la Madre**, sin haber matado a nadie | 4 (2,8), 143 s | 5 (3,3), 138 s | 5 (3,1), 136 s | 5 (3,2), 124 s | 6 (4,3), 149 s |
| **la Madre**, con doce que él hizo nacer | 8 (5,0), 155 s | 10 (5,9), 154 s | 8 (4,4), 140 s | 11 (6,4), 126 s | 11 (7,1), 158 s |

Sin muertes con estos números. En pociones el templario queda en la mitad o menos que los otros donde se pelea contra muchos (se cura solo): en vidas perdidas la diferencia es menor. Es una partida por casilla y el ruido es grande: Nahue contra el mismo héroe va de 50 a 180 s. De la primera vuelta quedan, sin volver a medir con la última medida, la cazadora en el Palacio, el que cuenta en los Escalones y Lavit en el que no cuenta (le pegan un 18 % menos que en esa casilla).

El simulador (`sim.mjs`) ve flojas a las cuatro (de 0 a 9 pociones cada cien bajas contra 4 a 14 del Manglar) y no sirve para medirlas: no conoce la noche, ni el agua, ni las vueltas, ni lo que vuelve a nacer, y multiplicarles el golpe casi no le cambia la cuenta. Manda el guion.

**Cuánto dura cada tierra**, en segundos de bot, que no se para a mirar: las Calles de 83 a 491 para el que no entiende y unos 290 para quitar las seis cosas; el Palacio de 175 a 330 mirando y de 330 a 695 a las patadas; los Escalones de 102 a 156 contando y de 168 a 299 sin contar; el Vientre de 31 a 41 sin tocar a nadie y de 134 a 241 matando todo; la Madre de 124 a 158.

**Probarlo**
```
CASOS=hilo ACTO3=1 URL=… yhuantl.cjs pc|movil <carpeta> <héroe>     # el acto entero de una sentada: los encargos, las dos bocas a pie, las cuatro tierras, las dos jefas, la película, las entregas, el Libro, guardar y abrir. CHICO=1 en PC, más rápido. PELI=1 no salta la película
CASOS=calles|palacio|templo|madre (o con _pie, _jefe, _fin)          # cada una por su lado, desde una partida con el encargo a medias (yhuantl_fondo.cjs). ABIERTAS=1 cuando ya no lleven gris
ACTO3=1 CASOS=azar AZAR_EN=a3_templo2 PASOS=100
```
**Medido en la página armada.** El acto entero de una sentada (`hilo`), de Oyá al Libro: en modo teléfono con el templario y, **sin la bandera, con los cuatro `gris` quitados**, con Lavit; en PC con el monje. La arcanista llegó en PC hasta el Palacio (ahí la nube se quedó sin memoria). Nahue, hablarle, y los dos finales entregados: en modo teléfono, la cazadora. De la caída de la Madre a la película y de vuelta (`empalme`), en modo teléfono: los cinco muriendo ella en la primera fase, la arcanista y la cazadora en la segunda y el monje en la tercera. Cae entera los siete segundos (el mundo va lento: son 1,4 del juego), la película arranca sola con ella abrazada, y se vuelve a jugar. La película se saltó siempre: entera la corrió quien la hizo. 100 pasos al azar por héroe en modo teléfono, sin un error que no estuviera ya arreglado. `limites.cjs movil`: todo cabe (16, 15, 12 y 9 texturas el programa que más pide). La memoria de la página no crece con las vueltas: al volver al Muelle por segunda y tercera vez, 850 MB en PC y de 350 a 640 en modo teléfono.

| claridad en modo teléfono (el peor sitio) | arcanista | monje | Lavit | cazadora | templario |
|---|---|---|---|---|---|
| las Calles | 108 (102) | 91 (88) | 129 (125) | 102 (99) | 157 (153) |
| el Palacio | 98 (80) | 80 (70) | 117 (97) | 93 (77) | 159 (153) |
| los Escalones | 107 (101) | 95 (91) | 126 (117) | 105 (101) | sin medir |

**Sin internet**: todo lo que se pidió jugando está en la lista y `acto1_compartido.json` no cambia. Lo de las cuatro son 5,9 MB de cuerpos de los 288 que baja todo; 1,1 son `nahue_primera.c3d`, la de antes, que solo sirve para comparar.

**Flojo.** Nadie lo jugó con las manos, ni en un iPhone, ni lo oyó. En el Palacio, el que entra a las patadas y no mira el agua nunca puede dar vueltas: dos de ocho partidas de bot pasaron quince minutos sin ver sudar la tercera pared. No está encerrado (todo lo abierto sigue abierto), pero no avanza. En el Palacio el monje queda oscuro en el peor sitio (70). Con las puertas abiertas se puede matar a la Madre antes que a la bruja: se entrega, Oyá dice lo del hielo y enseguida da el encargo de la bruja. Tlalli e Ixel dicen lo suyo de después solo si no tienen otro encargo para dar. Una partida de antes, con el encargo a medias, se probó en las Calles y el Palacio; en el Templo, no. Todos los textos de `muelle_despues.ts` y `ABRE_BOCA` esperan que Rick los lea.

**Para quien abra el acto 4**: al poder pisarse `a4_fortin`, Oyá vuelve sola a «Sube a bordo». Falta sumarle el Fortín a los viajes de quien ya entregó `m3_madre` (como `abreActo3` hace con el Muelle).

## Cada muerto con lo de su pueblo: los prestados del mundo 1, en Yhuantl (2 ene 2027)
El cangrejo, el esqueleto, su arquero y el zombi salían en Yhuantl con el ataúd de la cruz, el hierro y la mortaja de Santa Oria. El bicho es el mismo (mismos huesos, mismos movimientos, misma pelea): cambió cómo entierra a los suyos cada pueblo y qué estaba haciendo cada uno cuando se murió. Los de Sahrim, en `acto2_3d.md`.

| cuerpo | qué lleva | taller (`cuerpos/`) | pesa (antes) |
|---|---|---|---|
| `cangrejo_tinaja` | una tinaja funeraria con la cara del que va adentro, los ojos casi cerrados y los bracitos cruzados. Le rompió el asiento y sale por ahí. Tres pinturas, la de laca con hilo de oro en las rajas (`donde: 'a3_hundida2'`) y la señora del penacho con sus velas (campeón). Él es el cangrejo azul del manglar | `cangrejos_tierra.py tinaja` | 733 KB (738) |
| `esqueleto_templo` | raíces por las costillas y en las rodillas (a uno le hicieron la pierna), sin brasa. Chaleco acolchado, vincha con los cañones pelados, cuentas verdes, garrote con dientes de piedra negra, y la cuerda de nudos con que llevaban la cuenta. El barro le llega hasta la raya del agua en el cráneo | `osario_tierras.py templo esqueleto` | 737 KB (759) |
| `arquero_templo` | arco largo de palma negra y las flechas de caña en una calabaza | `osario_tierras.py templo arquero` | 684 KB (689) |
| `zombi_seda` | gente del río a medio hilar: media cara envuelta, el cabo del que colgaban, y la cola de hebras que barre el piso | `zombi_seda.py` | 772 KB (808) |

- **Escondido es una tinaja más**: con `dormida` se para en el piso, y cada cuatro segundos se le asoman dos ojos por la boca. Los clips del cangrejo se escribieron para un sepulcro que se acuesta: `viste_tinaja` los traduce (52 grados a la espalda y 0 en el piso pasan a ser 17 y parada), no se escribió ninguno de nuevo salvo `escondido`.
- **Los clips se copian, no se hornean.** El taller lee huesos y movimientos del `.c3d` del mundo 1 y solo hace la malla: un cuerpo entero sale en diez segundos. Sirve para vestir a cualquiera que ya exista.
- **Lo pintado va por fajas**: cada color es su propia cinta de malla con el borde limpio, y la mugre va encima por punto. Con la pintura mezclada en los puntos, la tinaja parecía acuarela.
- **Cómo entra**: `DE_LA_TIERRA` en `actores.ts`, una tabla por acto (`a3: { cangrejo_cripta: 'cangrejo_tinaja', ... }`). La usan el que pinta y las precargas (`cuerposDelPlano`), así que en Yhuantl los de Santa Oria ni se bajan. Lo que levanta un héroe es suyo y no cambia. `__prestados` (antes de cargar) vuelve a los de antes. Una variante con `donde` acepta ahora también el nombre de la tierra.
- **Suenan a lo que son** (`gestos_de.ts`): barro hueco y tiestos la tinaja, madera que cruje los del Templo. Vida, daño, tamaño y a quién ven, los de siempre.
- **Para mirarlos**: `cuerpos_hoja.cjs` en su tierra, y `osario_tierras.py <tierra> <esqueleto|arquero> hoja` sin navegador.
