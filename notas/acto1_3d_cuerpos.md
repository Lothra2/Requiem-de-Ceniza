# Los cuerpos del acto 1 en 3D: guía de quien esculpe (28 dic 2026, rama `acto1-3d`)

Rick jugó El Páramo en 3D y dijo: «Está arrechísimo, esto es lo que quería. Quiero todo el acto 1 completo». **La vara son los cuerpos que ya están**: zombi, bandido, penitente, lobo, necrófago, Thor,
espantapájaros y la arcanista. Nada de lo nuevo puede verse más pobre que ellos al lado.

## Antes de escribir una línea
1. `juego/src/mundo3d/FORMATO.md`: medidas y el `.c3d`. Es el contrato.
2. Un cuerpo entero ya hecho, de punta a punta: `juego/herramientas/acto3d/cuerpos/zombi.py` (humanoide desnudo con tela), `penitente.py` (ropa, cadenas, velas), `bandido.py` (ropa y armas) o `necrofago.py` y
   `thor.py` (bestias). Se copia su orden: esqueleto, masas, tela, pintura, pesos, clips, `armar`, `exportar`, ficha.
3. `comun_cuerpos.py` y `comun_bestias.py` (`grep -n "^def "`): masas por distancia (`Carne`), telas simuladas (`lamina`, `suelta`, `funda`), pelo, correas (`correa`, `banda`), cadenas, tubos, cortes con tapa (`tapa`),
   reducción (`reduce`), nivel liviano (`liviana_de`), oclusión, pesos, `escribe_c3d`, `ficha`, `retrato`, `mirar`. `clips_ual.py` (la biblioteca de movimientos UAL, CC0) y `marchas.py` (paso, trote, galope). **Se usan, no se
   reescriben**: si algo común falta, va en tu propio archivo de familia. Los comunes los comparten varios: nada de cambiarles una firma ni el resultado.
4. El diseño de cada enemigo en el juego de siempre: `notas/enemigos.md` («primera tanda» y «segunda tanda» del acto 1, «Familias con firma» y «Monstruos con firma»), con sus láminas en `/tmp/requiem-pruebas/b3d/monstruos1/` y
   `monstruos2/`. Se conserva la idea y se lleva a otro nivel.

`PY=/tmp/w/acto3d/py/bin/python` (python 3.13, el único con rueda de bpy 5.3.1) (bpy 5.3, numba, scikit-image, fast-simplification, scipy). Movimientos: `/home/user/b3d_base/UAL1_Standard_RM.glb` y `UAL2_Standard_RM.glb`.

## Qué se entrega por cuerpo
- `juego/acto1/cuerpos/<id>.c3d`, `juego/src/mundo3d/cuerpos/<id>.json` (la ficha) y `juego/herramientas/acto3d/cuerpos/<id>.py`.
- Que pase `leer_c3d.py <id>` (o `leer_c3d_bestias.py`) y que se haya mirado **dentro del motor**.
- Tamaño: común de 8 a 11 mil triángulos y 2,5 a 3,5 mil el liviano, menos de 900 KB. Jefe hasta 22 mil y 6 mil, menos de 2 MB. Gente del pueblo de 7 a 9 mil y 2,5 mil, menos de 700 KB.
- **Una familia, un taller**: los que comparten cuerpo o ropa (el esqueleto y su arquero, los de armadura, los de hábito, la gente) salen de un módulo de familia con piezas de guardarropa, no de cinco archivos copiados.

## Clips (nombres fijos: el motor los busca por nombre)
Todos: `quieto`, `quieto_2`, `alerta`, `caminar`, `correr`, `atacar_1`, `atacar_2` (evento `golpe` o `suelta` en el segundo exacto), `herido_f`, `herido_b`, `aturdido`, `morir_1`, `morir_2`. Los que tiran o conjuran, además `lanzar` (evento
`suelta`). Otros que el motor ya entiende si están: `rodear_l`, `rodear_r` (de costado en guardia, con su `zancada`), `finta`, `huir`, `salto`, `lanzarse`, `surgir` (sale de donde estaba; el motor lo recorre entero con el tiempo de la lógica),
`dormir`, `cuclillas`, `rezar`, `comer`, `charlar`, `agarrar`. Los de cada uno van en el encargo. Lo que se separa del cuerpo (huesos que vuelan a armarse) usa `pistas` del clip (corrimiento por hueso), ver `clips` en `cuerpo.ts`.
La muerte: por omisión el motor suelta el cuerpo como muñeco de física y le corta partes. Con `"cortes": false` en la ficha corre `morir_1` entero y se queda en el último cuadro: para el que se desarma, se deshace o flota.

Más enganches, desde la Selva (1 ene 2027, el detalle en `acto3_3d.md`, «Los cuerpos de la Selva»): `clips` en una variante cambia unos movimientos por otros, `man_embestida` y `man_pisoton` llenan el aviso de la maniobra hasta su evento `golpe`, `agacha` mide cuánto baja con los gestos de la
mente el que ya anda agachado, `colgado` y `bajar`/`caer` (con `surge: 'techo'`), y el tercer nivel de un enemigo sale de `de_cerca` en `cazacabezas.py`. `cuerpos_hoja.cjs` arma la lámina de aprobar dentro de la tierra de verdad.

## Lo que costó en el Páramo y no se repite
- **Primero la silueta.** Se reconoce en negro, a 75 puntos de alto, en medio segundo y en los 8 rumbos. Una idea fuerte por cuerpo, asimetría, cabeza y manos 1,15 a 1,25 veces. Los adornos chicos no se ven: se gastan los
  triángulos en el contorno.
- **Después el valor.** Tres zonas claras y oscuras que se separan solas. La cara y las manos son lo más claro. El cuello y el escote van al 40 % de la luz de la cara, o en el teléfono se lee como barba.
- **El nivel liviano se ve**: es el del teléfono y el de lejos. Lleva su propia pintura de cara (ojos y boca más grandes y oscuros), no el promedio de la densa.
- **Tela que ya viene simulada en el clip lleva `"fija": true`** en su cadena. Sin eso el resorte la atrasa y la rodilla sale por delante. Lo que cuelga suelto (cordones, puntas, cadenas, pelo) va con resorte y sin `fija`.
- Una prenda larga se suelta en la postura de caminar, no solo en el reposo: de pie se infla como pantalla de lámpara.
- Nada de primitivas a la vista ni de ruido parejo: pliegues con dirección, bordes rotos, barro y agua abajo, desgaste en los cantos.
- Pies plantados clavados (cinemática inversa), cuello que no gira más de 70°, armas agarradas de verdad (los dedos cierran sobre el mango), dos manos que no se sueltan del asta.
- Bestias: `root, pelvis, lomo_2..5, cuello_1..2, cabeza...` (con `raiz` y `lomo_1` el corrimiento se sumaba dos veces).
- Lo que da luz (vela, brasa, farol) va en un hueso `luz_<x>` con su color y alcance en la ficha, y lo que brilla en la malla con `mat.a`. Se apaga al morir con `apagaAlMorir`.
- Variantes por grupos de malla: de un grupo de seis no hay dos iguales. La variante con `peso: 0` es la del campeón (la usa sola el motor).

## Mirarlo en el motor
Cada quien con su servidor (el 5300 es del coordinador). Una ficha nueva o cambiada pide reiniciarlo:
```
cd /home/user/requiem-3d && PUERTO=<tuyo> VCACHE=/tmp/w/acto3d/vite_<tuyo> npx vite --config juego/_lab1.config.ts     # en segundo plano, con su log
URL=http://127.0.0.1:<tuyo>/ node juego/herramientas/acto3d/foto.cjs sal.png '{"x":60,"z":38,"cuerpos":[{"id":"zombi","x":60,"z":38,"giro":0.8,"clip":"caminar","f":0.3,"variante":1}],"rec":[380,180,200,170],"mag":3}'
```
`/tmp/w/enemigos/fila.py` arma filas de rumbos, clips y variantes en una sola lámina (copiarlo y cambiarle la URL). Con la lógica de verdad: `banco.cjs` (`__banco.MU.crearMonstruo(def, nivel, x, y)` y `j.monstruos.push`). El motor toma el
cuerpo nuevo apenas existe su ficha (`CUERPO` en `actores.ts`): no hay que tocar código.

## Reglas de la casa
- 4 núcleos y 16 GB para cinco: `NUMBA_NUM_THREADS=2`, un solo Blender y un solo navegador a la vez por persona, lo que pase de 90 s va en segundo plano con su log. Quedan unos 3 GB de disco para todos: temporales en
  `/tmp/w/acto3d/<tu nombre>/`, menos de 500 MB, y se borra lo que no se usa (solo lo propio, con rutas literales).
- **Gastar bien**: láminas armadas (muchas vistas en una imagen) en vez de fotos sueltas, no más de unas 25 imágenes por cuerpo, leer del código solo lo que hace falta, y reusar lo ya hecho de la familia.
- Solo los archivos propios. Nada de commits, ramas ni `git stash`: de eso se encarga el coordinador. No tocar `/home/user/requiem-mov` (es el juego publicado). Nada pagado, nada de servicios de afuera, nada privado en el código (el
  repositorio es público). Es gráfico de videojuego: no se exporta nada para imprimir ni fabricar.
- Al terminar **cada** cuerpo, un mensaje corto a `main` (id, su mejor lámina, qué está flojo) y se sigue con el próximo sin esperar respuesta. Al final, un informe honesto y corto.

## Thor, el de verdad (31 dic 2026): lo que enseñó un retrato
Taller `thor.py` (`ver cabeza`, `medidas`, `clips <n>`, `exportar`), sombreador `pelaje_glsl.ts`, vida `thor_vivo.ts`. Banderas: `__thorViejo` (el cuerpo de antes, `thor_viejo.c3d`, que no se baja para jugar sin internet) y `__thorSinVida`.
- **Un retrato se mide, no se copia a ojo.** Los mismos puntos de la cara marcados en siete vistas, resueltos en 3D a la vez (una cámara con perspectiva por vista y la cabeza simétrica), dan las proporciones sin que el ángulo engañe. Después se
  retrata el modelo desde esos mismos ángulos, se ponen al lado y se corrige lo que más grita. El orden fue: forma de la oreja, hacia dónde suben las cejas (hacia afuera es rabia, hacia adentro es mansedumbre), cuánto tapa el párpado, cómo se funde el
  hocico con el cachete (con un surco hondo parece una caja pegada) y el cuello, que se afina detrás de la cabeza.
- **Su cara en números** (`medidas`, en distancias entre ojos): ojo a trufa 1,08, la mitad de ojo a nuca. El hocico, 0,83 del ancho del cráneo (0,86 en la foto de frente, que lo agranda por cercanía). Orejas de punta a punta 2,9. De la cumbre a la punta de la oreja, 0,085 m.
- **El pelo corto** (`pelaje: true` en `materia()`): hebras peinadas en el reposo que se apagan solas cuando no caben en un punto. Sirve para cualquier bestia: alcanza con escribir su `parte.w` (0 a 190) como hace `pelaje()` en `thor.py`. `parte.z` en el cuerpo es
  el pelo que se para (`uCrin`, en metros).
- **`Cuerpo.toca`**: un retoque de los giros locales antes de armar los huesos, encima de cualquier clip. Con eso parpadea, mira con los ojos, sube las cejas, gira cada oreja, mueve la cola y jadea (el clip `jadea` puesto solo en la boca y las costillas)
  parado, sentado o echado, sin un clip por combinación. Los sonidos del mundo le llegan por `__oyeThor` y la voz del héroe por `__heroeHablo`.
- **El resorte corre la punta lo mismo sea corto o largo el hueso**: en una oreja chica ese mismo corrimiento es el triple de ángulo. Orejas 330, belfos 240 (con 62 el viento del Páramo se las aplastaba).
- **La boca cerrada no enseña nada**: dientes y lengua van más adentro de lo que parece, y se mira de frente y muy de cerca.
- **La armadura se corta sobre el cuerpo con hombros y muslos** (`molde()`), y lo que se despega va por la normal, no por el rayo: si no, el músculo le sale por el canto.
- Lo que son aros chicos (la cadena) no se aliviana: de lejos va otra pieza, una tira, con `T` vacía en la malla de cerca.
- Si otros están escribiendo en el mismo árbol, el laboratorio se corre sobre una copia (`git archive` más lo propio, con `node_modules`, `acto1` y `public` enlazados): lo que otro deja a medias no tumba la prueba.

## Las caras de cerca (1 ene 2027): quince personas, no quince máscaras
Desde que la charla y la tienda acercan la cara (un tercio de la pantalla), las de antes no aguantaban: barbas de una sola masa, labios de hocico, ojos hundidos en dos manchas. Las quince que hablan o venden en los actos 1 a 3 (Odrán, Lys, Brannoc, Ysolde, Tomás, Ciro, Hald, Qadir, Barzin, Nahla, el cartógrafo, Oyá, Tlalli, Jorun e Ixel) se esculpieron de nuevo, del cuello para arriba. El cuerpo, los clips y los huesos son los de siempre.

| Archivo (`juego/herramientas/acto3d/cuerpos/`) | Qué tiene |
|---|---|
| `gente_rostro.py` | La cabeza en milímetros sobre las dos máscaras de hueso de los héroes (la del monje para los hombres, la de la cazadora para las mujeres), con rasgos: los mojones de cada tercio (`yn`, `yb`, `yc`), pómulo, quijada, `hueco`, `cachete`, `ceno`, el ojo por sus cuatro cantos (`OJOS`), la nariz (`NARIZ`), la boca (`BOCA`), `asim`, y cada arruga tallada con su surco y pintada con la misma raya (`arrugas`, `trazos`). `RS.cara(p, piel, ...)` da los rasgos completos: se los pide el pelo |
| `gente_pelo.py` | Barba, pelo, cejas, pestañas y trenzas **mechón por mechón**: cada uno nace en la piel (`siembra`), cae con su peso sin meterse en la cara ni en la ropa (`crece`), se junta con sus vecinos en la punta (`peina`) y lleva su tono, su raíz en sombra y sus canas. `alma` es el bulto oscuro de adentro. Un tercio de los mechones es del nivel de jugar y los demás se suman de cerca |
| `gente_cabezas.py` | **Quién es cada uno**: una función por persona, con su edad y su oficio. Para cambiar una cara se toca acá y nada más |
| `mira_cabezas.py` | Todas juntas con la luz de la charla **sin navegador ni cuerpo** (10 s cada una): `PY mira_cabezas.py sal.png brannoc,ysolde vistas=0,35 K=540 mag=1`. `K=356` es lo que ve un PC a 1920, `viejo=1` o un `.c3d` muestra el ya escrito, `abre=` y `cierra=` mueven la quijada y los párpados |
| `../caras.cjs` | La lámina de verdad, recortada de la charla o de la tienda: `caras.cjs sal.png charla full odran,lys`. `ANTES=<carpeta con .c3d>` pone al lado el de antes, `DE=` prueba uno sin publicarlo |

**Lo que se aprendió**
- **Se ve a unos 3 mm por punto.** La cabeza mide unos 100 puntos de alto en un PC a 1920 y unos 70 a 1280. Un poro no existe: mandan el hueso, el valor y el canto de cada cosa. Un mechón de 6 mm son dos puntos, y eso es justo un pelo bien dibujado. Más fino, titila.
- **Un mechón se alumbra como el bulto, no como un cilindro.** Con la normal redonda cada uno agarra el filo frío de atrás y la barba parece de escamas. La de acá es casi la de la piel de abajo, girada un poco hacia adelante (`cinta`).
- **Lo hondo se tapa a mano** (`tapa_de`, y `luego` en `gente.py`): el filo frío de la charla no mira la oclusión fina, y el tajo de la boca, los hoyos de la nariz y el canto del párpado salían celestes.
- **La piel, menos roja de lo que parece**: la vela la enciende. Una piel de mucho color sale naranja.
- **Una cara es alguien por el hueso**: se distinguen con la ropa tapada por los tercios, el pómulo, la quijada, la nariz y cómo cae el párpado. El color y las arrugas vienen después.
- **Una cinta de canto desaparece.** Las mechas de los lados de la cara, acostadas sobre la piel, se ven de filo desde adelante y salían como rayitas sueltas: `cinta` las gira a medias hacia quien mira.
- **El pelo largo no vuela con la cabeza**: de la quijada para abajo va con el pecho (`cae_al_pecho`) o cuelga de sus dos huesos (`con_cadena`, `cuelga_trenza`).
- **Los dientes solo se ven con la boca abierta** (`muelas`, nivel de cerca): van metidos en el labio de abajo, que se baja. Cerrada, cero puntos a la vista desde nueve rumbos. Abierta 12 grados, de 2 a 16.
- La boca quedó más abajo (como en una persona): su `largo` en `charla_gente.ts` es `-yb / 61,5`. El ojo ahora se reconoce por lo mojado (`charla_rostro.ts`): con párpados de verdad, pegados al globo, la distancia sola se llevaba también el de abajo.
- **En el teléfono** la tienda usa ahora el nivel de cerca (`trato3d.ts`), igual que ya hacía la charla: es un busto y la malla ya está en la tarjeta. El de jugar lleva la misma cara con 1.300 triángulos.
- **No hay bandera para volver a las de antes**: habría que guardar dos cuerpos de cada uno (12 MB más). Están en el historial (`git show <commit anterior>:juego/acto1/cuerpos/odran.c3d`).

**Cuánto cuestan**: entre 6 y 156 KB más por cuerpo (Odrán, Brannoc y Tomás son los que más, por el pelo). El nivel de jugar queda en los 9.600 triángulos de siempre, salvo Qadir (10.484) y Barzin (11.519), que ya pasaban. Huesos, clips y grupos, los mismos. El parpadeo tapa de 70 puntos de ojo a menos de 10 en la mayoría (a Tomás, Oyá y Tlalli les queda una rendija de un cuarto a un tercio). Rehacer uno entero son 80 segundos: `SALE=<donde>.c3d PY odran.py armar clips` (sin `SALE`, al juego).

**De lejos**, medido en la ventana de la cabeza a la medida del juego (misma pose y luz): entre 8 % menos y 9 % más de claridad que antes, el liviano entre 12 % menos (Jorun, que tenía una nube blanca por barba) y 13 % más. El pelo blanco y el rubio hay que pintarlos más claros de lo que se ve de cerca: la sombra propia de las mechas los come.

**Lo flojo**: las mechas sueltas de los bordes titilan un poco al girar la cabeza (sin suavizado, una punta de un punto aparece y se va). El peinado de Oyá, el de Tlalli y el de Nahla son los de antes: solo cambió la cara. Nadie las vio en un iPhone de verdad.
