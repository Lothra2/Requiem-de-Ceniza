# Los héroes en 3D: el contrato (28 dic 2026, rama `acto1-3d`)

Rick (el dueño): «sigo tu recomendación, 2 héroes completos y el acto 2, recuerda que completos es completos, con sus trajes y todo no?». Los dos primeros, después de la arcanista: **Rick el monje** (`monje`) y
**Lavit el alquimista** (`alquimista`, es HOMBRE aunque la hoja de diseño dibuja a una mujer: el mismo traje, en un hombre). La vara es la arcanista que ya está publicada: al lado de ella, los nuevos no pueden verse
más pobres en nada (cara, manos, tela, pelo, cómo se mueven).

Lo de siempre sigue mandando: `notas/acto1_3d_cuerpos.md` (cómo se esculpe, tamaños, reglas de la casa) y `juego/src/mundo3d/FORMATO.md`. Lo de acá es lo que un héroe tiene de más.

## Quién hace qué
| quién | archivos suyos | entrega |
|---|---|---|
| `rick` | `cuerpos/heroe_monje.py` (y `heroe_monje_clips.py`) | cuerpo, traje propio y movimientos de `monje` |
| `lavit` | `cuerpos/heroe_alquimista.py` (y `heroe_alquimista_clips.py`) | lo mismo de `alquimista` |
| `ropero` | `cuerpos/ropero.py` y lo que haga falta en `heroina*.py` | todas las prendas que caen, para los tres |
| `poder-monje` | `mundo3d/poderes_monje3d.ts` | sus poderes en 3D |
| `poder-alquimista` | `mundo3d/poderes_alquimista3d.ts` | los suyos |
| coordinador | el motor (`ropa3d.ts`, `actores.ts`, `heroes3d.ts`, `muneco`), portada, jugarlo y publicar | |

Lo común (`gente*.py`, `acero.py`, `habitos.py`, `comun_cuerpos.py`, `poderes3d.ts`, `volumen.ts`...) se usa sin cambiarle el resultado a nadie. Si algo común hace falta cambiarlo, mensaje a `main`.

## El archivo de un héroe
Sale del taller de la gente (`gente.py`: `Persona`, `mete`, `prenda`, `mano`, `cara`, `suma`, `cuaja`, `escribe`, y `gente_ropa.mueve` para la tela). Lo que tiene de nuevo:
- `p.fina = 2.4`: cada pieza sale además en un tercer nivel, el de cerca (película, inventario, elegir héroe). `mete(..., fina=1.0)` para las que no lo necesitan (todas las prendas del ropero van con `fina=1`).
- `mete(..., grupo=GR[...], zona=ZO[...])`: a qué prenda pertenece y qué tinte le toca. `prende=True`: brilla solo cuando el juego lo enciende.
- Puede pasar de 65.535 puntos (el índice sale de 32 bits solo).
- Presupuesto: cuerpo con su traje propio, 16 a 20 mil triángulos el de jugar, 5 a 6 mil el liviano, 38 a 45 mil el de cerca. Cada prenda del ropero, de 250 a 1.600 y su cuarta parte en el liviano. Archivo entero,
  por debajo de 6,5 MB. Hasta 80 huesos.
- Ficha: `heroe=True, cortes=False, talla=1.0, alto=<metros>, ropa=dict(grupos=[nombres de los grupos que ya existen]), poderes={hab: clip | [paso 1, paso 2, remate]}, luces={...}`.

### Los grupos (`parte.g`), fijos para los tres (los lee `ropa3d.ts`)
```
0 siempre (cabeza, cara, cuello, ojos)
1 pelo                2 pelo_bajo (lo que asoma con capucha o casco abierto)
3 propio_torso        4 piel_torso (lo desnudo que solo se ve con el traje propio)
5 tela (túnica larga, hábito, vestido)   6 camisa (túnica corta)   7 cuero (jubón)   8 tachas (encima de 7)   9 malla (cota)   10 placas (coraza y faldares)
11 tabardo (encima de 9 o 10)   12 hueso (costillas y hombros de hueso, encima de 7)   13 puas (sobre las hombreras)   14 pieles (sobre los hombros)   15 capa   24 hombreras (de placa)
16 propio_piernas     17 calzas (pantalón de tela o cuero)   18 quijotes (muslos y rodillas de placa)
19 propio_manos       20 piel_manos (manos y antebrazos desnudos)   21 manos_cuero (guantes)   22 manos_placas (guanteletes)   23 manos_vendas
25 propio_pies        26 pies_cuero (botas)   27 pies_placas (grebas y escarpes)
28 propio_cinto       29 cinto_cuero   30 cinto_placas   31 cinto_tela (faja)
32 capucha  33 turbante  34 gorro (y cofia)  35 nasal  36 abierto  37 celada (y bacinete)  38 gran_yelmo  39 cuernos (encima de 38)  40 mascara  41 calavera  42 ciervo (cuernos encima de 41)  43 corona (y diadema)
44 arma (la de la clase, la que ya lleva su cuerpo)   45 escudo (brazo izquierdo)   46 libro (colgado del cinto)   47 orbe (flota junto a la mano izquierda)   48 talisman (cuelga del cinto)   49 arma_2   50 arma_3
51 a 54 lo que toma y suelta con la mano (`enMano`, `masMano`)   55 correa_a  56 correa_b  57 correa_c (la correa del carcaj de la cazadora cruzada en el pecho: sobre tela o cuero, sobre placas, y sobre tabardo o pieles)
58 lobo (el lomo de la piel del berserker)   59 lobo_alto (sus hombros y su nuca, siempre)   60 lobo_correas (con que la ata sobre placas)   61 cuerno (el de su clan, en el cinto que lleve)
```
Qué va con qué: el pecho manda (3+4+16+28 el traje propio; si no, 5..10 con 17 o 18). Manos, pies, cinto y cabeza se cambian cada uno por su lado sobre cualquier pecho. **Cualquier mezcla tiene que verse bien**: nada que
atraviese, ningún hueco en la muñeca, la cintura, el cuello o el tobillo, en ningún movimiento. El cuerpo de abajo se quita donde la prenda lo tapa siempre.

### Las zonas que se tiñen (`parte.a` = casilla x 4 + cuál)
```
casillas: 1 torso (4..7) · 2 cabeza (8..11) · 3 manos (12..15) · 4 pies (16..19) · 5 cinto (20..23) · 6 arma (24..27) · 7 capa (28..31) · lo de la mano izquierda usa 1, 2 y 3
cuál: +0 la tela o el cuero principal · +1 la segunda tela (tabardo, forro, pieles) · +2 el metal · +3 el ribete        (0 = no se tiñe: lo del traje propio)
```
Lo que se tiñe se **pinta en gris** (base cerca de 0,50 en sRGB, luces hasta 0,74, hondo hasta 0,16, con todo su trabajo de pliegues, desgaste y sombra): el juego lo multiplica por el color de la pieza, x2. Lo que lleve color de
verdad (barro, sangre, un cuero viejo, una costura roja) se queda con el suyo: lo muy saturado no se tiñe. El metal se pinta igual, en gris, con su aspereza y su metal en `mat`.

### Los huesos
Los del maniquí (`pelvis, spine_01..03, neck_01, Head, clavicle_, upperarm_, lowerarm_, hand_, dedos, thigh_, calf_, foot_, ball_`), más: `tela_falda_<a..h>_<1..3>` (las ocho cadenas de TODO lo que cuelga de la cintura: túnica, cota,
faldones, tabardo; el traje propio usa las mismas), `tela_capa_<a..c>_<1..3>` (la capa), `pelo_*`, `arma` (en la mano derecha), `luz_*`. Lo que ya viene simulado en los clips lleva `"fija": true`.

### Los clips (nombres fijos)
`quieto` (2 a 4 s, en guardia tranquila y con vida), `quieto_2`, `quieto_3`, `quieto_4` (cosas suyas, con sus momentos en `ev`), `caminar` y `correr` **propios** (nadie corre como otro; los pies clavados y la zancada medida), `herido_f`,
`herido_b`, `herido_l`, `herido_r` (0,36 s), `aturdido` (bucle), `morir_1` (1,7 s, cae de verdad y queda en el piso, evento `cae`), `rodar` (0,72 s), `levantarse` (1,5 s, del piso a la guardia), `canalizar` (bucle), `lanzar` (evento `suelta`),
`atacar_1`, `atacar_2`, `atacar_3` (evento `golpe`) y uno por poder (ver abajo). Además:
- `entrada` (5 s justos): sale de un portal caminando hacia la cámara y al segundo 4 enciende lo suyo. Eventos: `pie_r` .35, `pie_l` 1.0, `pie_r_2` 1.65, `pie_l_2` 2.35, `levanta` 3.0, `enciende` 4.0. Queda en la postura de `quieto`.
- `fogata` (bucle de 4 a 6 s): lo que hace junto al fuego mientras nadie lo elige (en la pantalla de elegir héroe). `elegido` (2 a 3 s, no bucle): lo eligieron, se levanta, da un paso y muestra quién es. Queda en `quieto`.
Los tiempos que manda la lógica: un golpe dura `e.dur` (0,45 a 0,9 s) y pega en `e.golpeEn`: el motor estira el clip para que el evento caiga ahí. Entonces lo que importa es la forma: anticipo claro, golpe seco, y la vuelta con peso.
**El monje pega tres veces en cada golpe de arma** (`combo3` en `mundo.ts`): esos clips llevan `golpe`, `golpe_2` y `golpe_3`. Y sus poderes de puño van por pasos: `poderes: {puno_rayo: ['puno_a', 'puno_b', 'puno_remate']}` elige
el clip según el paso del combo (el tercero es el remate).

## Cómo se mira y se prueba
Cada quien con su servidor (`PUERTO=<suyo> VCACHE=/tmp/w/acto3d/vite_<suyo> npx vite --config juego/_lab1.config.ts`, en segundo plano). Una ficha nueva o cambiada pide reiniciarlo.
```
# vestido a mano, en el laboratorio (luz del juego):
URL=http://127.0.0.1:<suyo>/ node juego/herramientas/acto3d/foto.cjs sal.png '{"x":55,"z":44,"cuerpos":[{"id":"monje","x":55,"z":44,"giro":0.8,"clip":"quieto","f":0.3,"nivel":0,"viste":["malla","tabardo","quijotes","gran_yelmo","manos_placas","pies_placas","cinto_cuero"],"tintes":{"torso":["#4a4038","#7a1f22","#8b8f98","#a0854a"],"cabeza":["#8b8f98",null,"#8b8f98","#a0854a"]}}],"rec":[380,130,200,160],"mag":6}'
# jugando de verdad, con el reloj en la mano (la lógica entera, cada poder y cada golpe):
URL=... QS='heroe=monje&zona=a1_paramo' node juego/herramientas/acto3d/banco.cjs sal.png tomas.json      # tomas: { "antes": "js", "tomas": [{ "nombre", "js": "__banco.usar('puno_rayo', 2, 0, blanco)", "ms": [...], "rec": [x,y,w,h], "cols", "mag" }] }
```
En el banco: `__banco.j` (el juego), `__banco.usar(poder, dx, dy, enemigo)`, `__banco.viste([...grupos], {tintes})`, `__banco.MU.crearMonstruo(def, nivel, x, y)`. Con `QS=...&movil=1`, como el teléfono.

## El ropero, cómo está hecho (28 dic 2026)
`cuerpos/ropero.py`: las 38 prendas, cortadas a la medida de cada héroe. Nada se modela dos veces: cada prenda es una función que recibe la mesa de coser (`r`: el héroe `r.p`, su cuerpo medido `r.M` y `r.cose`, `r.mete`, `r.cuelga`, `r.ribete`, `r.forro`) y sale con su grupo, su zona de tinte, sus pesos y su nivel liviano.
- **Ponérselo a un héroe**: al final de `armar`, `ropero.viste(p, dict(talle=..., brazo=..., pierna=...[, cabeza=...]))` (las funciones que esculpen su cuerpo desnudo; `cabeza`, su pelo) y en la ficha `ropa=ropero.ropa_de(p, [sus grupos propios])`. `solo=['malla']` cose nada más esas. La que no entra se avisa (`NO LE ENTRA`) y no va en la ficha.
- **Se guarda por prenda** en `$TMP3D/ropero_cache`: si no cambió el cuerpo ni el código de la prenda, no se vuelve a coser (entero, unos 3 min; guardado, 10 s). Lo que es del material se templa al cargar (`templa`), sin coser.
- **Lo gordo de cada capa sobre la piel** (m), que es lo que hace que cualquier mezcla se lea bien: mangas hasta 0,017, pantalón 0,010, cinto 0,021, láminas de cuero 0,031, quijotes 0,029, hombreras 0,042, tabardo 0,047, pieles 0,050, capa 0,061. Una prenda nueva entra en esa escalera, no en el medio.
- **Lo que cuelga** no se simula prenda por prenda: hay dos moldes (la falda, ocho cadenas; la capa, tres) que se sueltan una vez por clip y le dicen a cada paño cómo moverse (`r.cuelga(..., uv)`). Los muslos y las canillas también pueden llevar tela (`Molde`), se miden cuadros con un pie más alto que el otro (`cuestas`: el juego sube el pie en las pendientes) y lo que igual se meta en la pierna sale (`afuera`).
- **El cuerpo de la falda** (`Molde.forma`, 50): cuánto tira la tela a su lugar. Con 0 las faldas cortas se daban vuelta sobre la espalda al agacharse o saltar (el segundo golpe de la arcanista, dado vuelta el 99 % del tiempo) y en las láminas de siempre no se veía, porque caminar, correr y el primer golpe salían bien. Es de la clase y no de cada molde: vale para lo que ya está armado y guardado, alcanza con correr `clips` (o `escribe`) de cada héroe.
- **La capa** se suelta sobre un cono que hace de falda ancha (`BajoCapa`). Con el cuerpo tendido se desinfla: si no, la capa del caído queda en el aire como una tabla.
- **El forro** es la misma malla ya cuajada, dada vuelta y 8 mm adentro (`r.forro`). Con su propia malla asomaba en manchas por la espalda.
- **La cabeza**: todo va en el marco de `gente_cara.marco`. Quien la tenga en otro lado lo corrige ahí (la arcanista: su marco está 5 cm más abajo).
- **`TELA_CERCA`** (`materia.ts`, solo los cuerpos con `ropa`; `window.__telaVieja` antes de armar el cuerpo vuelve a lo de antes): lo que cuelga se dibuja hasta 12 cm más cerca de la cámara, solo su profundidad. Al correr, el muslo de placas atravesaba el tabardo (del 14 al 28 % del paño en el peor cuadro según el héroe, ahora del 2 al 4) y la cola del pelo quedaba a medias dentro de la capa. No toca las mangas, el forro, lo propio de cada héroe ni la sombra. Lo que cuesta: una mano a menos de 12 cm por delante de la falda puede perder un pedazo (0,7 % de media, 17 % en el peor cuadro).

**Mirarla sin abrir el navegador**: `cuerpos/mira_ropa.py` lee el `.c3d` del juego y lo mueve con sus clips. `lamina` pinta posturas con la cámara del juego, `lupa` mide cuánto atraviesa cada paño, `vuelo` busca faldas dadas vuelta en todos los clips y `igual` comprueba que los movimientos sean los mismos. Unos segundos por postura y sin turno de navegador: es lo primero que hay que correr al cambiar una prenda o un clip (así salieron las dos cosas de arriba). También está `ropero.lamina(p, [(nombre, [grupos], {casilla: [colores]}), ...], 'x.png')`, antes de escribir el archivo.

**Las mezclas al azar** (1 ene 2027): `cuerpos/mezclas_ropa.py` lee el `.c3d`, lo mueve con sus clips y lo dibuja con triángulos de verdad, sin navegador. `mide` cuenta, en cada clip y desde los cuatro costados, los puntos donde lo de adentro asoma por delante de lo de afuera y dice quién atraviesa a quién y por dónde (50 clips y 14 mezclas, unos 4 min); `prendas`, lo mismo una por una; `lamina` y `ropero` pintan (`MARCA=1` pone en rojo lo que atraviesa). `lista` da
esas mismas mezclas en JSON para `herramientas/acto3d/ropero.cjs`, que las retrata en el motor: las 38 de frente y de atrás, o andando y tirando en la tierra que se diga. Sirven para los cuatro.

**Lo que un héroe le puede pedir al ropero**: `p.cinto_mas` y `p.cinto_abre` (cuánto más afuera va el cinto, y cuánto se abre hacia abajo en una cadera que crece rápido), `p.ceñido` (desde dónde se mete la manga debajo de su brazal y el pantalón debajo de sus botas) y `p.aprieta` (el archivo corto: lo que el nivel de cerca tiene igual al de jugar no se guarda dos veces y los triángulos van en 16 bits. La cazadora bajó de 7.311 a 6.029 KB sin perder un punto. Lo lee `cuerpo.ts`; a los otros tres
les sirve igual la próxima vez que se escriban).

**La trama** (`TRAMA` en `materia.ts`, 1 ene 2027, `window.__tramaVieja` antes de armar el cuerpo vuelve a lo de antes): lo tejido se ve hilo por hilo de cerca, en los cuatro héroes. Una sarga de dos por dos, hilada a mano (ningún hilo va derecho), con su relieve y el tono de cada hebra. Sale del lugar de cada punto **en su reposo**, así que va pegada a la tela cuando se mueve. Sabe qué es tela por su materia: áspera, sin metal y que deja pasar apenas la luz (de 0,04 a 0,10).
El cuero mate, la seda de la arcanista y las pieles no. Se apaga sola donde un hilo (4,6 mm) mide menos de un punto y medio del dibujo: jugando no cambia ni un punto (ahí un hilo mide un cuarto de punto), y se nota en el inventario grande, al elegir héroe y en las películas. Las fotos de la bolsa no la llevan (`cosas3d_luz.ts`).

**La arcanista** (`cuerpos/heroe_arcanista.py`): toma su `.c3d` de `heroina.py` y solo reparte lo suyo en grupos y le suma el ropero. Lo de ella no se vuelve a escribir: `igual(antes, ahora)` lo comprueba punto por punto, clip por clip (las posiciones van en decimales porque los cascos no caben en su caja de enteros).
- Si cambia una prenda, `python heroe_arcanista.py --ficha` le vuelve a coser la ropa encima de la publicada: del archivo ya vestido saca solo lo de ella (`propio` en su cabecera dice cuántos puntos y huesos son suyos).
- Si se vuelve a esculpir con `heroina.py`, esa salida es la base (`python heroe_arcanista.py base.c3d`) y hay que rehacer la tabla de piezas (`--piezas`, `heroe_arcanista_piezas.json`).
- Las prendas traen sus cadenas (`tela_ropa_a..h`, 110 huesos en total): atadas a las de su abrigo, que ya vienen movidas, una túnica se apartaba 13 cm de como cae. Su corsé va con el traje: el cinto que encuentre pasa por fuera (`cinto_mas`).

**Lo flojo del ropero** (28 dic 2026): en `atacar_2` de la arcanista el muslo levantado todavía atraviesa el tabardo sobre placas (hasta un 16 % en el peor cuadro) y `atacar_2_sigue` termina con media camisa a la altura de la cadera. Al correr con malla y tabardo queda una manchita en la rodilla. El acero con el metal templado (`templa`) se vio en el páramo y en las dunas, no en la abadía. Todo se miró en la nube, sin tarjeta y sin un iPhone de verdad.

## Cómo quedaron los dos (28 dic 2026, noche)
| | Rick el monje | Lavit el alquimista | la arcanista |
|---|---|---|---|
| cuerpo | `heroe_monje.py`, la cara en `heroe_monje_cara.py` | `heroe_alquimista.py` | `heroina*.py` + `heroe_arcanista.py` |
| huesos y clips | 80 y 49 | 70 y 42 | 110 y 28 |
| archivo | 6,1 MB | 6,3 MB | 5,8 MB |
| poderes | `poderes_monje3d.ts` y `_b.ts` | `poderes_alquimista3d.ts` y `_b.ts` | `poderes3d.ts` (los de siempre) |
| prendas | las 38 | las 38 | las 38 menos su abrigo y su corsé, que son suyos |

- **Rick** pelea con el cuerpo: la cadera sale primero, el brazo llega al final, el pie de atrás pivotea y la mirada no suelta al blanco. El combo pega tres veces por golpe (`golpe`, `golpe_2`, `golpe_3`). Tres mundos: los puños (rayo azul
  hondo, fuego corto y seco, piedra), el viento (dobla la hierba, arrastra hojas, deja escarcha) y el espíritu (oro apagado, bronce de campana). Junto al fuego medita y al elegirlo se para de un envión.
- **Lavit** tira de verdad: el frasco está en su mano, vuela girando con lo suyo adentro, se rompe contra algo y lo que traía corre por donde puede (el fuego por el charco, la escarcha en ramas, el rayo de charco en charco, el veneno a ras).
  El virote sale de su ballesta y se queda clavado. La torreta es una ballesta en trípode que se desarma al gastarse. Junto al fuego mezcla, y al elegirlo tapa el frasco, se para y se baja las gafas.
- **El golpe y el frasco a tiempo**: `mundo.ts` calla el arranque del sonido de siempre cuando el que lanza es Lavit (`__lavitSuena`, la maneja su clase sola) y suena cuando el frasco sale (330 ms) y cuando se rompe.
- **La luz que lleva encima** le da a su propio cuerpo un tercio en el pico, con un mínimo de 0,17 (`luz.ts`, `escena3d.ts`): antes el fuego en la mano lo dejaba blanco. `__propiaEntera3d` vuelve a lo de antes.
- **A media niebla**: el humo y la niebla que quedan delante del héroe se pintan a la mitad encima de él, para que con diez enemigos y tres poderes nunca se pierda. `__brumaEntera3d` vuelve a la niebla entera.
- **De día** el farol del héroe da la mitad, sin sombra: el sol manda (`__farolDia` lo de antes).
- **Lo sculpido alto no los tapa**: cada tierra dice sus cajas en `M.tapaMas` (muros, colosos, dunas) y la cámara abre su ventana.

**Lo que se midió** (en la nube, en modo teléfono, diez enemigos y tres poderes encima): Lavit suma 0,34 ms por cuadro de lógica y escena y la arcanista 0,46; al pintar, de media, Lavit 15 a 17 % más y la arcanista 38. Al entrar se arman 33
programas y ninguno al lanzar. Los 24 activos de Lavit y los 30 de Rick se vieron cuadro a cuadro en dos tierras o más, y 150 poderes de Rick al azar en la página sin un error.

**Que nada los tape ni los queme** (28 dic, última vuelta):
- El fuego de Lavit se abre por **su silueta** con un filo de un par de puntos, y alrededor la llama va apenas más rala (`claro` en `poderes_alquimista3d_b.ts`). Con el óvalo de antes se veía un huevo cortado en el fuego (`__huevo3d`).
- El humo, el polvo, el vapor, el frío y el veneno van **ralos delante de un cuerpo** (la mitad) y más delante del héroe (un tercio): `volumen.ts`, `__humoEntero3d`. Así también se ve al enemigo cuando Rick levanta polvo hacia la cámara.
- **Un tope de luz solo para el héroe** (`uTopeH` en `luz.ts`, 1,4): lo que pasa de ahí le llega a un quinto. Junto a su propio fuego la ropa sigue siendo ropa, y junto a fogatas, velas y braseros queda igual que antes (`__sinTopeHeroe`).
- **El humo no es rosado**: el tope de la luz que recibe una nube va parejo en los tres colores (cortando cada uno por su lado perdía el naranja), el gris es tibio y el lado que mira al fuego se enciende mientras el otro queda oscuro. El Sol Negro
  va del blanco al rojo de sangre y a lo negro, y lo arcano (Paso de la tormenta, Descarga prismática) es humo casi negro con la vena violeta encendida. `__humoRosado3d` vuelve a los cuatro. `NUBE.sombra` es el humo del Sol Negro que nace
  frío, sin fogonazo: el que se lleva a Vesperio y el que tapa los espejos del Templo del Sol.
- Un charco o una nube suena entero la primera vez y después apenas (`actualizar` en `mundo.ts`, `__areaRepite`): antes repetía el golpe a todo volumen cada medio segundo.
- **Ojo al retratar golpes de cerca con el banco**: `monstruos[0]` suele ser Thor. Hay que pasarle el enemigo (`monstruos.find((m) => m.def.id === 'zombi')`) o el golpe no sale.

**La Panacea Negra, a la altura de una definitiva** (28 dic, `panacea3d.ts` y `panacea`/`raizan` en `poderes_alquimista3d.ts`; antes eran unas venas y una brumita verde, `__panaceaVieja3d`):
- Al tragar se bebe la luz de alrededor (`noches`), y a los dos décimos le sale por los pies: una corona de espinas de vidrio negro con la vena verde (`DE.icor` en `solidos.ts`), raíces que corren por el piso a 7 celdas por segundo y una
  columna de humo de icor a su espalda (`NUBE.icor` en `volumen.ts`: del verde encendido a lo negro). La hierba y la arena se mueren por donde pasa la raíz (`marchita` en `estado.ts`: negro sin brasa, sin prender telas ni mechas).
- Las raíces no cruzan paredes ni escalones altos: preguntan a la misma casa que los charcos (`Casas`). El latido corre por adentro de ellas y por la luz que lo rodea.
- Mientras le dura: donde pisa se muere la hierba y queda la pisada encendida, y donde se para medio segundo echa raíces cortas. Al acabarse se seca todo.
- **Nada de aros**: el latido fue primero un aro en el piso y se leía como el círculo de elegir. Los aros sin motivo no le gustan a Rick.
- Los trazos del teléfono pasan de 320 a 800 por cuadro (`Trazos`): con la Panacea, la lluvia y la tormenta de virotes juntas faltaban.
- La nube de la **Lluvia ácida** es de tormenta, casi negra, con el ácido prendido en la panza y un relumbre por dentro (`__lluviaVieja3d` la verde pareja de antes).

**Lo flojo**: nadie los vio en un iPhone ni en un PC con tarjeta, y nadie los oyó. El guiño de la moneda y el de la bandolera casi no se ven a la escala del juego.

**El Ojo del tifón, rehecho (2 ene 2027).** Eran medias lunas blancas y macizas flotando arriba de él: no parecían viento. Un tifón no se ve, se ve lo que arrastra, y eso es lo que hay ahora (`mundo3d/tifon3d.ts`, `__tifonLunas` antes de cargar deja lo de antes, que sigue en `poderes_monje3d.ts`).
- **La pared**: mechones de cuatro o cinco hilos finos y rotos, cada uno a su altura y a su paso, que nacen, corren y se acaban sin volver al mismo sitio. Ninguno da más de un cuarto de vuelta ni llega a seis puntos de ancho (su brazo tiene siete), y van ladeados y en espiral: con las vueltas parejas parecían órbitas. Más abajo el polvo pegado al piso, la lluvia torcida, 44 hojas de malla y 9 astillas en el teléfono (100 y 18 en el PC). Todo el aire es una sola llamada y se mueve en la tarjeta. Sobre la arena el aire se ve por lo oscuro que lleva, no por lo claro.
- **El ojo**: adentro no le cae una gota, no se le mueve la ropa (`Actor.calma`) y le cae la claridad del cielo. Nada le pasa por delante: lo que cruza entre él y quien mira se abre alrededor de su cuerpo (`hueco`).
- **El viento es de verdad**: `comunes.uTifon` (dónde, con qué fuerza, hasta dónde) lo leen la hierba, las telas del mapa y la lluvia. El pasto se acuesta girando. Sirve para cualquier cosa que gire.
- Cada dos o tres segundos salta un relámpago chico por dentro de la pared, siempre del lado de atrás. A los que tritura les da el tajo del aire para donde gira.
- **Medido**: al acabarse se apaga en medio segundo y a los tres no queda nada (ni hojas, ni madera, ni viento). 70 poderes al azar en modo teléfono sin un error, y en un iPhone cabe todo (`limites.cjs`). Las tiras: `HEROE=monje raros.cjs <salida> tifon [zona] [movil|pc]`.
- **Lo flojo**: nadie lo vio en un iPhone. De día en las Dunas se ve menos tupido que de noche en el pasto. Los hilos no saben de paredes: en una cripta angosta las cruzan. Los sonidos son los de antes.

**Pruebas**: `banco.cjs` con `QS='heroe=monje&zona=a2_dunas'` (el reloj en la mano), `inventario.cjs` (las prendas con el ratón de verdad), `misiones.cjs` y `misiones2.cjs` con `HEROE=`, `elige_fotos.cjs` (la pantalla de elegir) y
`sim.mjs` (cuántas pociones y muertes por cada cien bajas, por clase; la tabla `CLASE` de `nivel3d.ts` es lo que le toca a cada una).

## Cómo andan y la tela viva (29 dic 2026)

Rick, jugando: «Lavit corre como raro, no tiene movimiento en ropas» y «el caminado del monje, muy chimbo». Tenía razón en los dos: Lavit corría encorvado con las dos manos en la barriga, y el monje caminaba agachado, con los puños junto a las rodillas. `cuerpos/mide_marcha.py monje alquimista` da los números de cualquiera.

| | Lavit corre | Lavit camina | el monje camina |
|---|---|---|---|
| lo que barre el pie | 42, ahora 75 cm | 72 | 79 |
| la mano libre | 31, ahora 61 | 31, ahora 60 | una pasa las cuentas, la otra 37 |
| la cadera sube | 2,9, ahora 5,0 | 2,9, ahora 3,9 | 1,9, ahora 4,3 |
| se inclina | 14° | 11° | 14°, ahora 7° |
| la cabeza de lado a lado | 24, ahora 1,6 cm | | |

- **Los pies no patinan** (medido en el juego con los huesos: el pie apoyado se mueve de 0 a 0,2 celdas por segundo y el héroe a 4 o 5,4). Lavit al caminar son tres pasos dobles desparejos en un ciclo de 2,8 s y el monje dos en 2,1: la `zancada` de la ficha es la del ciclo entero. `mide_marcha.py` la da 5 a 8 % más corta porque mira el tobillo.
- **La tela de esos clips** ya no va atada a la pierna: `cuerpos/tela_viva.py` la suelta de verdad (el ruedo llega 0,16 a 0,29 de ciclo tarde) y se pide clip por clip con `tela` en `heroe_*_clips.py`.
- **La tela viva en el juego** (`vuela` y `TELA` en `cuerpo.ts`): la falda, los faldones y la capa vienen horneados en cada clip (`fija`) y encima va lo que el clip no puede saber: se quedan atrás al arrancar, siguen de largo al frenar, se abren y se tuercen al girar y las mueve el viento. Tres resortes por cuerpo, uno por altura del paño. Hacia las piernas casi no se corre, así
  no las atraviesa. Va en los tres héroes (a la arcanista el vestido se le infla al salir corriendo). Cuesta menos de 0,02 ms por héroe en la nube. `__telaFijaVieja`.
- **Para cambiar un movimiento de Lavit**: `cambia_clips.py alquimista correr,caminar`. **No correr su `escribe` completo en su sitio**: se pierden arreglos hechos a mano en `tira_alto`, `tira_bajo`, `tira_salto`, `planta` y `fogata`.

## Las armas puestas (31 dic 2026)

Lo que equipa es lo que lleva en la mano, en 3D, y es la misma cosa que su ícono de la bolsa: la misma silueta, los mismos materiales (el fuste toma el `mango`, la piedra la `gema`) y la misma piedra. Va por código, con dado propio por el `uid` del
objeto: dos iguales en la ficha no son iguales en la mano. La tienen los tres héroes con las 30 familias del arsenal, las bases de siempre, los escudos y unas 155 con nombre propio. `__armas3dViejas` vuelve a lo cosido de antes.

| Archivo | Qué tiene |
|---|---|
| `armas3d.ts` | Los números de afuera (`FAMILIAS`, `EMPUNAN`, `SUELTO`, `MATE`, `GEMA`, `LUZ_EL`), la receta (`recetaDe`: qué se ve de un objeto), la forja (`Forja`, en decímetros, sobre `Cantero`), la malla y `ArmaPuesta` (la mano, los brazos, lo que cuelga y lo que gira, el orbe que flota) |
| `armas3d_varas.ts` | Las formas de los lanzadores: una cabeza por dibujo del ícono (0 las bases de siempre, 1 a 5 las del arsenal) y `PROPIAS`, las que tienen nombre |
| `armas3d_manos.ts` | Lo del monje y Lavit: cestos, garras, katares, dagas, frascos y ballestas. Y las piezas que usa todo lo demás (`filo`, `mangoDe`, `guarda`, `joya`, `pincho`) |
| `armas3d_filos.ts`, `armas3d_astas.ts` | Lo que corta y lo que pesa; lo largo, los arcos y los escudos |
| `armas3d_golpes.ts`, `armas3d_golpe.ts` | Los 13 golpes por familia (los escribe `cuerpos/clips_armas.py`, no tocar a mano) y cómo se ponen encima de cada héroe |
| `armas3d_glsl.ts` | La materia (veta, cuero, forja, piedra que se mira hacia adentro, vidrio, hueso) y lo que corre por ella según su elemento. `materia.ts` lo mete solo donde hay `ARMA` |
| `armas3d_viva.ts` | Lo que le hace al mundo: el color de la luz de la heroína, las llamas, lo que suelta, la estela, el estallido y que no le tape la cara |

- **Un solo dibujo por arma.** Los huesos del arma son prestados: ocho lugares de sobra al final de la textura de huesos del cuerpo (0 el arma, 1 y 2 lo que gira, 3 a 7 lo que cuelga, con resorte). Por eso el golpe, el hielo o la niebla que le caen a ella le caen al
  arma. Medido: una llamada en la lámina y media en las sombras del teléfono (cuatro o cinco en el PC con fogatas cerca), de 502 a 1.587 triángulos en el teléfono (el tope del encargo es 2.500).
- **La punta manda.** El hueso `luz_vara` se pone donde está la cabeza del arma: la luz, la carga, los rayos y ahora también lo que vuela nacen ahí (`sale` en `poderes3d.ts`: el hechizo sale de la punta y a las cuatro celdas y media ya va por donde lo lleva la cuenta).
- **Con una mano no se lleva una vara.** El brazo derecho hace lo que hacía el izquierdo medio paso antes (la misma mocap en espejo) y encima va la postura del arma (`porte`: dónde va la muñeca, hacia dónde apunta y cuánto manda quieta, caminando y corriendo). En los golpes y
  los hechizos manda el clip. Ningún clip nuevo. El orbe tiene su propio peso: se atrasa al correr, se adelanta al conjurar, sale y vuelve al pegar y rueda por el piso cuando ella muere.
- **Nunca le tapa la cara** (`aparta`): se mide en pantalla la caja de la cabeza del arma contra la cara y, si queda delante, la muñeca la abre hasta 17 grados. La llama grande pasa por detrás de su cabeza y lo que deja el golpe no se pinta sobre la cara.
- **La estela es su materia**, no una cinta: llamas, escarcha, gotas. Una línea entera parecía un láser. Entre dos cuadros se vuelve a armar el brazo (`camino`), así el tajo es un arco también a treinta por segundo.
- **Cambiar de arma no traba**: hay un molde invisible con la materia de las armas en la escena (`moldeArma`), que se arma en la pantalla de carga y no se suelta. Sin él la tarjeta tiraba el programa y lo volvía a armar en cada cambio.

**Los golpes de cada familia** (31 dic, el monje, Lavit y la arcanista con lo que no es de lanzador):
- **Un golpe es un camino del puño** (dónde va, a dónde apunta, hacia dónde mira el filo) más lo que hacen la cadera y el pecho, en `clips_armas.py`: tajos, mazazos, punzadas, lanzas, barridos, pesados, bordón, frascos, jabalinas, zarpas, katares, arco y ballesta. Cada uno trae tres golpes seguidos: el monje los da enteros (`combo3`) y los demás, uno
  por vez. Pesan 85 KB entre todos y no engordan el archivo de ningún héroe.
- **Las piernas y la ropa son las del héroe**: el golpe manda de la cadera a la mano y las rodillas se doblan solas para que el pie quede donde su movimiento lo tenía. Cae en el mismo evento (`golpe`, `golpe_2`, `golpe_3`) que antes: ni el daño ni los tiempos cambiaron. `peso` (0 a 1) dice cuánto tarda en cargarse y en volver.
- **La muñeca no se quiebra**: en una estocada el arma va casi a lo largo del brazo, como se agarra de verdad. Cuánto va acostada en el puño viaja con el golpe (`ta`) y se busca solo, el agarre que menos fuerza hace. Pedirle a una mano que apunte sin eso la doblaba 150 grados.
- **Cómo se lleva** es una fila de `LLEVA` por clase de arma, para quieto, caminando y corriendo: lo pesado al hombro, el asta parada, el arco en la izquierda. El monje tiene las suyas (en guardia, y el palo en las dos manos).
- **Dos manos**: `par: true` hace la izquierda en espejo con su propio hueso (el 8). El tajo sale de la que va más rápido. El escudo va en el hueso 9, siempre parado aunque el brazo cuelgue.
- **La cuerda** del arco y de la ballesta es una sola pieza que se estira (`ata`, `f.cuerda`): se tensa con la mano, suelta en el golpe y tiembla. **Lo de adentro del frasco** cuelga del centro de la panza, así queda siempre abajo y se menea al andar.
- **Un poder no se da con un palo en la mano**: al monje le pasa a la espalda en un décimo de segundo y vuelve. Lavit saca su ballesta de siempre para tirar un virote si lleva otra cosa, y los frascos los tira con la izquierda.
- **Mirarlo sin navegador**: `clips_armas.py hoja x.jpg` dibuja los golpes con palitos y avisa cuánto se dobla cada muñeca.

**Para sumar una familia** (espadas, arcos, hachas): (1) una fila en `FAMILIAS` con cuántas manos usa, `hace`, desde dónde sube lo vivo (`vena`) y, si es de una mano, su `porte` y con qué clips pega. (2) Sus formas en un archivo nuevo, al estilo de `armas3d_varas.ts`: `f.de(material)`
elige de qué está hecho, después se tornea, se barre, se talla o se cuelga, y al final se dice `f.punta`, `f.cuello` y `f.ancho`. (3) Nada más: la receta sale del objeto, y la luz, la llama y la estela van solas. En el muñeco del inventario no hay mundo, así que la llama la pone la misma vara (`sola`, clase `llama` en `armas3d_glsl.ts`).
**Para sumar un héroe**: una fila en `EMPUNAN` con el centro del puño en el marco de `hand_r` (`palma`, en metros), hacia dónde sale el arma del puño cerrado (`eje`), el hueso que mueve su arma y el de su luz, y los dedos de la izquierda abiertos si va a llevar algo que flota. Lo que no tiene
fila o familia sigue con lo que trae cosido. En los nuevos hace falta además `dedos` (de qué movimiento saca el puño cerrado), `pie` (con las piernas de cuáles pega) y, si su brazo derecho está ocupado en alguno, `espejo`.

**Pruebas**: `armas.cjs movil|pc [monje|alquimista]` (equipa cuatro, pega, conjura, inventario, cambio de tierra, manos vacías y la bandera). En la consola, `__armas3d.recetaDe(objeto, 'arcanista')` dice qué va a llevar. Otras banderas: `__sinArmaViva` (sin elemento en el mundo), `__varaEnLaCara` (sin apartarla).

**Lo flojo**: nadie lo vio en un iPhone ni en un PC con tarjeta, y no tiene sonido propio al moverse. El ícono de las legendarias en la bolsa sigue siendo el de su base teñido: la mano ya tiene su silueta y el dibujo todavía no (se puede sacar de la misma forma, con el retrato de `retrato3d.ts`). Con el arma detrás de ella (mirando a la izquierda de la pantalla) la cabeza de la vara asoma por encima de la suya, como con la de antes. De lo nuevo: en guardia el monje cruza los puños delante del
pecho y las garras o el katar humildes casi no se leen hasta que pega (con los de rango sí). Al correr, la hoja del katar le roza el pecho unos 7 cm, y al terminar un golpe de dos manos el pomo toca la barriga (hasta 12 cm, medido contra cápsulas, un par de cuadros). Los libros, orbes y talismanes de la izquierda siguen siendo los cosidos. El monje pega tres veces en menos de medio segundo
también con un martillo: el peso se nota en la cadera y en la vuelta, no en el ritmo. En las pruebas, desequipar es `delete equipo.izq`: con `null` el panel del inventario no se dibuja.

## La guardia (1 ene 2027)

Rick: «los movimientos sean de cada héroe diferentes pero naturales», «no quiero que los personajes patinen». Con un enemigo que ya los vio a menos de 14 celdas los tres cambian de cuerpo, no le dan la espalda y pisan de verdad para cualquier lado. **No son clips**: cada pie tiene su sitio en el mundo y de ahí no se
mueve hasta que le toca levantarlo, y al levantarlo ya sabe dónde va a estar el héroe cuando lo apoye. De las pisadas salen la cadera, el torso que la compensa y los brazos, que llegan un pelo tarde. Por eso vale para cualquier rumbo y cualquier velocidad, frena y gira en su sitio sin patinar, y no engorda ningún `.c3d`.

| Archivo | Qué tiene |
|---|---|
| `guardia3d.ts` | Cuándo entran y salen, a quién le dan la cara, a quién miran, cuándo corren para irse, el golpe que reciben, frenar en seco, tomar del piso y abrir. Los números de arriba: `CERCA` 14, `LEJOS` 16,5, `HUYE`, `SALIDA` |
| `guardia_cuerpo.ts` | Cómo se mueve cada uno: su fila en `GUARDIAS`, sus `manos` y cómo lleva cada clase de arma (`EN_GUARDIA`, la columna que le faltaba a `LLEVA`) |
| `tela_choca3d.ts` | La falda que no atraviesa las piernas, en todos sus movimientos: el paño alrededor de dos piernas es el hilo tenso que las rodea. Y la faja del monje, que se aparta por donde le queda más cerca |
| `pies_clavados3d.ts` | El pie que apoya no resbala en ningún golpe ni poder. Si el movimiento se lo lleva lejos, da un pasito |

Ganchos de una línea: `actores.ts` (frente, movimiento, ojos), `cuerpo.ts` (`choca`), `armas3d.ts` (cómo lleva el arma), `mundo.ts` y `cofres3d.ts` (`__mano3`).

- **La arcanista es esgrima**: erguida y de perfil, casi en una línea, el talón de atrás en el aire, la vara apuntándole y la izquierda abierta entre ella y lo que viene. De costado cruza los pies.
- **Rick es la montaña**: el más bajo de los tres, el peso atrás, descalzo. Los pies rozan el piso y nunca se cruzan: sale uno y el otro llega. La cadera va pareja. Las manos amasan el aire despacio.
- **Lavit es el conejo**: encorvado y abierto de piernas, los hombros en las orejas, la ballesta arriba que tiembla y vuelve a apuntar, el peso que no se queda quieto. Pasos cortos, y de costado galopa.
- **Quieto no es una estatua**: el peso pasa de un pie al otro (7 a 10 cm), respira más rápido cuantos más tiene encima, y la mirada va del más cercano al que más se mueve. Si le dan la vuelta, gira con pasos.
- **El corte**: el que **corre** alejándose (a más de 118 grados del más cercano, más de 0,16 s) da la espalda y corre como siempre. Vuelve a dar la cara al frenar o a menos de 98. Caminando, o corriendo de lado o hacia él, no se la da nunca.
- **La salida**: medio segundo de vuelta a lo suyo y un gesto que lo termina. Los tres llenan el pecho y lo sueltan. Ella baja la vara, Rick baja el aire con la palma, Lavit sacude la mano.
- **El golpe que recibe** ya no salta a otro movimiento: el cuerpo se va con él desde donde está y vuelve solo, con los pies clavados. Ella se cubre la cara con el antebrazo, Rick se hunde y casi no se mueve, a Lavit se le va todo. Los que doblan (fuerza de más de 1,7) siguen con su clip.
- **Sin pelea también**: frenar en seco (los pies paran y el cuerpo sigue de largo), agacharse a tomar lo del piso y la mano en la tapa del cofre. Lo tomado ya es suyo y si se mueve se corta: no frena al que juega.
- No cambia la velocidad, el daño ni los tiempos del golpe (probado: misma duración y mismo momento con y sin guardia).

**Con números** (en node con el actor de verdad, a 60 cuadros. En el juego, dando la vuelta a un enemigo: 0,004 de media y 0,045 lo peor. En la página armada, PC y teléfono: 0,002 y 0,02, y cuesta 0,3 a 0,7 ms por cuadro en la nube cargada):

| | arcanista | Rick | Lavit |
|---|---|---|---|
| el pie apoyado en los ocho rumbos (celdas por segundo, peor) | 0,02 | 0,02 | 0,02 |
| pasos por segundo caminando y corriendo | 2,5 y 3 | 2,5 y 3,5 | 3,5 y 4 |
| se aparta de darle la cara, lo peor (grados) | 6 | 6 | 6 |
| llega a su guardia / vuelve a lo suyo (s, en la página) | 0,33 / 0,40 | 0,33 / 0,53 | 0,33 / 0,53 |
| frenar en seco: lo que resbalan los dos pies (cm) | 16, ahora 2 | 20, ahora 1 | 32, ahora 1 |
| recibir un golpe: lo que resbalan (cm) | 72, ahora 4 | 58, ahora 6 | 62, ahora 2 |
| todos sus golpes y poderes juntos (cm, sin `entrada`) | 724, ahora 81 | 429, ahora 184 | 442, ahora 47 |
| caminar en paz, el pie apoyado (celdas por segundo, media) | 0,31, ahora 0,01 | 0,70, ahora 0,40 | 0,31, ahora 0,01 |
| correr en paz | 0,38, ahora 0 | 0,34, ahora 0 | 0,28, ahora 0 |
| lo más justo que pasa un brazo del cuerpo (cm) | 6,7 | 8,4 | 3,2 |
| lo más bajo que va el arma (cm del piso) | 22 | 16 | 53 |

La falda metida en las piernas bajó o quedó igual en los 119 movimientos (al correr, Rick de 2,6 a 0,8 %, ella de 0,5 a 0,1). La faja: `levantarse` de 7,2 a 1,8 cm, `campana_interior` de 3,3 a nada, `elegido` sigue en 6 cm tres cuadros (sentado en el piso) y `loto_dorado` en 4 un cuadro. La túnica de Rick por
delante ya no va pegada al muslo: cuelga a plomo de la cadera (`aPlomo`) y la empuja la pierna.

**Banderas**: `__sinGuardia` (todo), `__frenaVieja`, `__heridoViejo`, `__piesSueltos`, `__faldaDura`, `__tunicaPegada`.

**Para sumar un héroe**: su fila en `GUARDIAS` (pies, peso, giros, zancada, cómo junta o cruza, cómo frena, cómo recibe y cómo se agacha), su rama en `manos` si su arma cosida pide las dos manos, y lo gordas que son sus piernas en `GORDA`. Las armas salen de `EN_GUARDIA`, que ya tiene las once maneras.

**Mirarlo sin navegador**: `node juego/herramientas/acto3d/cuerpo_lab/arma.mjs <guión>` corre el actor de verdad en node y lo pinta por código en dos segundos (rumbos, cara, pisa, andar, saltos, roces, ropa, resbala, todos, grande: su cabecera dice cada uno). Sirve para cualquier cuerpo. **En el juego**: `guardia.cjs movil|pc [héroe]`.

### La nota de los 119 movimientos
Mirados uno por uno en su hoja, con sus números al lado (`arma.mjs todos <héroe>`): **suyo**, **de cualquiera** (sirve para otro héroe) o **chimbo**.

| | suyo | de cualquiera | chimbo |
|---|---|---|---|
| arcanista (28) | `quieto`, `caminar`, `correr`, `lanzar`, `lanzar_grande`, `al_cielo`, `abanico`, `nova`, `clavar`, `canalizar`, `entrada` | `quieto_2`, `quieto_3` y `quieto_4` (no hace nada, solo está), los seis `atacar_*` (un espadazo con la vara), `aturdido`, `morir_1`, `rodar`, `levantarse` | `herido_*` (resbalaba medio metro) |
| Rick (49) | sus cuatro marchas y esperas, los tres `atacar_*`, todos los puños, patadas y poderes, `fogata`, `elegido`, `entrada`, `canalizar`, y desde el 1 de enero `aturdido`, `morir_1`, `rodar`, `levantarse`, `lanzar` | ninguno | `herido_*` (se corre y vuelve) |
| Lavit (42) | `caminar`, `correr`, los `tira_*`, los `tiro_*`, `bebe`, `bebe_fuerte`, `mezcla`, `sopla`, `planta`, `al_cielo`, `quieto_2` a `quieto_4`, `fogata`, `elegido`, `entrada`, y desde el 1 de enero `quieto`, `quieto_5`, `quieto_6`, `lanzar`, `canalizar`, `atacar_1` a `atacar_3`, `aturdido`, `morir_1`, `morir_2`, `rodar`, `levantarse` | ninguno | `herido_*` (mueve 2 cm) |

**Rehecho hoy**: frenar, darse vuelta en su sitio, recibir un golpe (en pelea), recoger y abrir, los cinco que no existían o eran chimbos, en los tres. **Después, el 1 de enero**: los de Lavit y los de Rick («Lo peor de la pelea, cada uno a su manera», abajo). **Falta, por lo que más se ve**: la arcanista entera: sus tres esperas (que hagan algo suyo), la cadena de seis golpes (que pegue como quien nunca quiso pegar), `aturdido`, `morir_1`, `rodar`, `levantarse`, y el latigazo de su brazo al
entrar a la guardia desde una carrera. Los `herido_*` de los tres solo se ven con los golpes que doblan (en pelea los hace la guardia).

**Lo flojo**: el 0,40 de Rick al caminar en paz no es el pie apoyado, es el que lleva rozando el piso (la cuenta no los distingue). Nadie lo vio en un iPhone ni en un PC con tarjeta, ni en video: se miró en láminas y se midió cuadro a cuadro. La ropa es lo que traen los héroes: falta mirar las 38 prendas en guardia. Los otros cuerpos (los mercenarios, la gente) siguen con sus clips. En la entrada a la guardia desde una carrera el brazo de la
arcanista da un latigazo (17 m/s en los dedos, un cuadro). Los libros y talismanes cosidos de la izquierda van con la mano nueva y no se miraron.

### Lo peor de la pelea, cada uno a su manera (1 ene 2027)
Lo que se ve entre medio (parado, aturdido, la muerte, levantarse) ya no es prestado en Lavit ni en Rick. Cada uno sale de una línea, escrita arriba de su archivo:
- **Lavit** quiere más a su vidrio que a sus huesos. Con miedo abraza los frascos antes que taparse la cara. Pega con los brazos estirados y mirando para otro lado, y después se asoma a ver si funcionó. Cuando se cae busca el remedio y no la ballesta. Cuando se levanta cuenta los frascos antes que los huesos.
- **Rick** nunca le quita el aire a nadie, ni a él mismo. Aturdido no da un paso: clava los pies, se le dobla una rodilla y la levanta con la mano. Cuando se muere no lo tiran: se sienta él, junta las palmas, respira una vez, y cae. Se levanta de un solo impulso, sin pedirle nada a las manos.

| | Lavit (`heroe_alquimista_vida.py`) | Rick (`heroe_monje_vida.py`) |
|---|---|---|
| parado | `quieto`: saca un frasco, lo sopesa tirándolo, lo mira contra la luz, oye algo y lo esconde contra el pecho sin respirar, nada, suelta el aire y el talón le sigue bailando | el de antes, aprobado |
| esperas | `quieto_5`: los cuenta, le falta uno, se palpa, mira debajo del pie, y lo tenía en el pelo. `quieto_6`: mezcla la receta en el aire, en la cabeza le explota, se espanta el humo y mira si alguien lo vio | las de antes |
| pega | `atacar_1` a dos brazos con la cara para otro lado, `atacar_2` desde la cadera abrazado a los frascos, `atacar_3` de perfil tapándose la oreja. La patada del arma lo descoloca distinto en cada uno, y después se asoma, la mira, o espía entre los dedos | los de antes, sin los brazos adentro del pecho (`despega`) |
| tira | `lanzar`: de abajo, y ya se está tapando. `canalizar`: el frasco que hierve, lo más lejos que puede, le escupe, se echa atrás y se vuelve a asomar | `lanzar`: junta el aire con el pie en alto, pisotón, las dos palmas, y se queda quieto |
| `aturdido` | las gafas se le fueron a los ojos: tantea el aire con los dos brazos y lo ataja un pie, después el otro | no da un paso |
| muere | `morir_1`: de rodillas busca en la bandolera y no está, se mira la mano vacía, y se hace un ovillo. `morir_2`: sentado, el remedio a la boca, los dedos no le dan, se le va rodando y queda a una mano | `morir_1`: se sienta, respira, cae |
| `levantarse` | despierta de un salto, se busca la herida, cuenta los frascos, recién ahí la ballesta, y se para como un potro | las rodillas al pecho y un latigazo de la cadera |

- **La marioneta** (`cuerpos/actua.py`): para lo que no es andar ni pegar de pie. `posa` lleva el cuerpo por claves (la cadera, cómo está girado, los pies) y no lo deja entrar en el piso, `mano_en` lleva cada mano atada a lo que toque (el mundo, la cadera, el pecho, la cabeza), `rueda` es lo que se le va de la mano. Las curvas pasan por las claves sin frenar en cada una, y con `'g'` llegan de golpe. Sirve para cualquier cuerpo.
- **En el juego**: `despierta3d.ts`. Lavit alterna sus dos caídas. Y el que cayó **despierta junto al fuego** de verdad: aparece tirado en el piso y se levanta a su manera, si nadie lo apura (los cuatro héroes, con el `levantarse` que tenga cada uno). En guardia, lo que Lavit hace después de tirar se termina antes de volver a plantarse (`TERMINA` en `guardia3d.ts`). El frasco que tiene en la mano alumbra, también cuando se le cae.
- **Con números** (con la piel de verdad, `arma.mjs piso`): lo que el cuerpo se metía en el piso al morir, Lavit de 14,3 a 4,5 cm y de 10,6 a 1,9 en la otra, Rick de 11,3 a 5,6. Levantándose, 8,7 a 6,3 (un dedo) y 7,3 a 2,9. Los pies de todo lo nuevo resbalan menos de 1,5 cm. Los brazos de Rick adentro del pecho: `codo` de 15,0 a 1,4 cm, `atacar_3`
  de 14,5 a 0,4, `atacar_1` de 14,0 a 0,2, `paso_viento` de 11,1 a 0,4, y el puño que pega no se corre nada en su golpe. Lavit pesa 113 KB más y Rick 41.
- **Suena**: las rodillas, el cuerpo, la ballesta contra el piso, el frasco que se le va rodando y el pisotón de Rick al pararse (`gestos_heroes.ts`). Nadie los oyó.
- **`__clipsViejos`** apaga lo que es del juego (despertar en el piso, las dos caídas, terminar el gesto). Los movimientos de antes no están en el archivo: habría que cargar dos cuerpos.
- **Para cambiar uno**: `ROPA=todas` al armar (`heroe_alquimista.py armar`, un minuto y medio: sin las 38 prendas le faltan los huesos de la capa) y después `cambia_clips.py <alquimista|monje> <clip,clip>`.
- **Mirarlo sin navegador**: `arma.mjs clips`, y `arma.mjs piso <héroe> <clips>` dice cuánto se mete en el piso o flota, cuadro por cuadro y con la piel de verdad.

## La cazadora (1 ene 2027): el cuerpo, la capa, el traje y el arco
La cuarta. **Está por omisión desde el 1 de enero** (ver «El estreno», al final). `window.__sinCazadora3d` (puesta **antes** de que cargue la página: la leen `heroes3d.ts`, `fichas.ts` y `mapas/fogata.ts` al abrir) la quita. Donde abajo dice «detrás de `__cazadora3d`» era la bandera de cuando se hacía: ya no existe. La segunda pasada le rehizo el cuerpo, la cara, la capa y los colores: la primera parecía un Robin Hood.

| Archivo | Qué tiene |
|---|---|
| `cuerpos/heroina_cazadora.py` | El cuerpo, el traje, el carcaj, el arco, la ficha. `armar` (40 s), `clips [clip,...]`, `escribe` (40 s, suelta la ropa en cada clip). `PRUEBA=1` lo escribe en la carpeta temporal. Las costuras (`cose`, `duro`, `cinta`) son las de `heroe_alquimista.py` |
| `cuerpos/heroina_cazadora_capa.py` | La capa: los dos mantos (`MANTOS`), las dos capas largas (`capa`), cómo se deshacen en tiras (`tiras`), el molde que se suelta en cada clip (`molde`, `AROS`) y los dos huesos que llevan a las tiras (`bate`, `ata`) |
| `cuerpos/heroina_cazadora_cara.py` | La cabeza en milímetros (como `heroina_cara.py`), los ojos, la ceja pelo por pelo, la capucha (un campo de distancia con sus pliegues, `capa_vol`, y su borde roto, `orilla`), los mechones y la trenza de tres cabos |
| `cuerpos/heroina_cazadora_clips.py` | Lo que sabe hacer (`Caza`), lo de siempre (las esperas, andar, los golpes que recibe, caer, levantarse, la llegada, el fuego, ser elegida). `TELA`: cómo se suelta la ropa al andar |
| `cuerpos/heroina_cazadora_tiros.py` | Los 13 tiros de arco y los 15 poderes que no son del arco |
| `mundo3d/cazadora3d.ts` | Qué tiro toca y desde dónde entra, lo que lleva en la mano y el arco que equipa, vivo |
| `mundo3d/gestos_cazadora.ts` | La ceniza, la tierra y el silbido de sus esperas |

**Cuánto pesa**: con lo suyo puesto, 19.670 triángulos el de jugar, 5.500 el liviano y 45.640 el de cerca. 80 huesos y 4,7 MB sin el ropero (50 movimientos, 111 segundos).

**Quién es y por qué lleva lo que lleva.** Una rastreadora de unos treinta que lleva un año sola en el bosque. La capucha puesta va en el grupo `pelo`: con un casco se va con él, y queda `pelo_bajo` (el pelo de adelante y las trenzas). El **cuerno de brasa** en la cadera derecha es como los cazadores llevaban el fuego de un campamento a otro: es su luz (`luz_cuerno`, y el asta se enciende por dentro) y ahí tiene que prender las
flechas de brasa. El **brazal izquierdo** para la cuerda y las garras del halcón (las rayas son de él: ahí se posa). Las muescas del carcaj son una por presa grande. El tizne de los pómulos corta el reflejo del agua y de la nieve. El carcaj va también en `arma_3`, más afuera, para cuando se viste de otra cosa.

**La capa**, que es lo que la hace ella de lejos. Cuatro capas de lana: dos mantos cortos que siguen a los hombros, la de afuera rota hasta la rodilla y la de abajo hasta la pantorrilla. Abierta adelante, pasa por detrás de los brazos y se abre en A: la sostienen tres huesos gordos que no se ven (`AROS`), como la sostendría su peso cortada en cono. Se mueve con tres cosas:
- el molde de siempre (`tela_capa_a..c`, tres huesos cada una), cosido a la espalda hasta donde lo aprieta la correa del carcaj;
- cada tira va un poco atada a la cadena de al lado (`corre` en `tiras`, sin gastar huesos): por eso se cruzan y se enredan;
- dos huesos más, `tela_tira_a` y `tela_tira_b`, uno por costado y de blandura distinta. Una tira sí y otra no van con ellos. `bate` les hornea el vuelo en cada clip (un peso en la punta que persigue a la capa, con tope de 52°) y `ata` les da su parte, los dos **al final de `escribe`**, porque `gente_ropa.mueve` vuelve a repartir los pesos. Van en el clip a propósito: un resorte de un solo hueso
  el juego lo cuenta de 12 cm de largo y al correr se daba vuelta entero (136°, ahora 46).
- Al andar el ruedo llega a 0,2 de ciclo del giro de la cadera (un paso es medio ciclo) y de 0,13 a 0,27 del muslo. Al correr, de 0,17 a 0,67. Antes iba casi a la par. Encima, en el juego, lo de siempre (`vuela`): se queda al arrancar y sigue de largo al frenar. La falda de tiras está abierta (`ABIERTA`): la rodilla ya no se la lleva entera.
- El ropero usa el mismo molde: la capa que se ponga saldrá larga y ancha como la suya (probado con `ROPA=capa,tela,placas,tabardo`, entran).

**El color.** Verde de bosque casi gris y cueros pardos: el juego satura, así que acá van apagados (el verde, 1,11 de verde por cada 1 de rojo, se ve 1,4). Para que no quede oscura, `LUZ` en `heroina_cazadora.py` le deja a la tela, al cuero y a la piel un resto de luz propia, y su luz (`luz` en `heroes3d.ts`, la del cuerno) es algo más fuerte que la de los otros. La oclusión no mueve la claridad: lo que la mueve es eso y el color. Medido con
`cazadora.cjs claridad` (la media de su silueta en cuatro rumbos, contra la de la arcanista): en el Páramo de noche 84,8 contra 86,7 (0,98) y en las Dunas de día 82,5 contra 90,3 (0,91). Si se le cambia un color, volver a medir.

### Lo que tiene que saber quien haga los movimientos
- **Huesos nuevos**: `arco` (en `hand_l`: Y hacia la pala de arriba, +Z hacia el blanco, el origen en el medio del puño), `arco_alto` y `arco_bajo` (las palas, pivote a 10 cm del puño), `cuerda` (su medio, a 17,8 cm detrás del puño en reposo), `flecha` (en `hand_r`, el origen en el culatín, Y hacia la punta, grupo 51), `arma` (en `hand_r`, para lo que
  empuñe con la derecha), `parpado`, `ojo_l`, `ojo_r`, `cuelga_flechas_a` y `_b` (dos resortes distintos: las flechas nunca van juntas), `cuelga_cuerno`, `pelo_cola` y `pelo_trenza` (dos cada una, atadas al pecho), `tela_tira_a` y `_b` (se mueven solos al escribir, no hay que tocarlos). Son 80 justos: para sumar uno hay que sacar otro. Lo que cuelga de la cintura y la capa, en las cadenas de siempre: el ropero sirve igual.
- **Es más alta de piernas** (muslo y canilla un 6 % más largos, el cuello un 10 %, hombros más angostos, la cabeza y las manos más chicas): los lugares salen de `p.w(...)` y `p.J(...)`, nunca de números sueltos.
- **Tensar**: con los brazos ya en su lugar, lo último antes de `listo` es `Z.tensa(m, k, segundo_en_que_suelta)`. `k` va de 0 (la cuerda sola) a 1 (en los dedos). Pone la cuerda donde está el culatín, dobla las palas lo justo para que la cuerda mida siempre lo mismo (`dobla_palas`), apunta la flecha a su descanso y la hace temblar al soltar. La
  cuerda viaja por `pistas` del clip (corrimiento en el marco de `arco`). Las palas giran sobre X: negativo la de arriba, positivo la de abajo.
- **La mano que tira**: `Z.engancha(m, N, adelante, arriba, codo, w, dedos)` pone el medio de la cuerda `N` en los tres dedos, con `dedo_r_1` a 26° y `dedo_r_2` a 66° (`GANCHO`). El ancla del tiro es la comisura: `hh((-.034, -.072, .060))` en el marco de la cabeza.
- **El agarre**: `Z.arco(m, P, arriba, blanco, codo, w)`. Bajo y de pie: `PB`, `UB`, `FB`. Andando, acostado: `PA`, `UA`, `FA`. El arco mide 1,60 m (`GRANDE`, un 11 % más que el primero): en lo que se agache, cuidar que la pala de abajo no entre en el piso.
- **De dónde sale la flecha**: de `flecha` en el evento `golpe`, hacia el +Y del hueso. Todo eso está en la ficha, en `arco` (muesca, descanso a (0,024, 0,052, 0,010) del puño, largo de la flecha 0,745 m). `enMano` dice desde cuándo hasta cuándo se ve la flecha en la mano.
- **La mirada**: `Z.ojos(m, giro, alza)` y `Z.parpadea(m, segundos...)`. 40° cierran el ojo (`CIERRA`) y el párpado baja solo al mirar abajo.
- **La tela de un clip en bucle**: sumarle su fila a `TELA`. Con `forma` de 1 o menos la capa vuela y se atrasa. El brazo que se levanta pasa por delante de la capa, los mantos suben con él.
- **Lo que solo lleva en algunos movimientos**: el grupo 51 es la flecha (`EN_MANO`: de a pares, la toma y la suelta), el 52 las dos flechas de más del abanico, el 53 el venablo y el 54 el frasco de savia (`MAS_MANO`). Van en la ficha (`enMano`, `masMano`) y los prende `enLaMano` en `cazadora3d.ts`.
- **Para el ropero**: `ROPA=todas python heroina_cazadora.py armar clips escribe` (ya está puesto: ver «Su ropero»). **Sin `ROPA=todas` el archivo sale sin las 38 prendas.** La corona y la máscara van por encima de la capucha.

### Todos sus movimientos (1 ene 2027)
Ninguno es prestado: 50. Callada, económica: los ojos llegan antes que la cabeza y la cabeza antes que el cuerpo (en las esperas los ojos salen 0,2 s antes, por cuenta: `Z.ojos` sigue a la derivada de hacia dónde va la cara).

**Un tiro es un solo movimiento largo** (`tiro` en `heroina_cazadora_tiros.py`): saca la flecha y la monta (`monta`), tensa, ancla y suelta (`golpe`), la mano sigue de largo, pasa la oreja y ya está en el carcaj por la que sigue (`lista`), y si no queda nadie la guarda y baja el arco. El juego entra por `monta` cuando ya la tenía montada (en guardia, o tirando
seguido): `tiroDe` en `cazadora3d.ts`, con `desde` en el actor. Por eso la cadena se encadena sin repetir gestos y la cuerda nunca está floja en el `golpe`, que cae donde manda la lógica. Con menos de 0,46 s por tiro no le da para volver al carcaj: lleva las flechas entre los dedos (`tiro_rapido` y `tiro_rapido_2`, alternados).
- **La cadena**: de pie y de costado, en medio de un paso con la cadera abierta y el arco acostado, y con la rodilla a tierra.
- **La línea de la flecha** sale del ancla y va derecho a donde apunta, y el arco se acomoda a ella: en los 13 la flecha sale a 0,0 grados de donde debe (21 para arriba la de metralla, 68 la que va al cielo), los dedos están en la cuerda (0,0 cm) y la cuerda mide siempre 147,4 cm.
- **La mano en el carcaj** va por encima del hombro con los dedos hacia atrás: pedirle que los metiera a lo largo de la flecha le doblaba la muñeca 169 grados (ahora 88 lo peor).

| poder | movimiento | qué hace |
|---|---|---|
| `flecha_certera` | `tiro_certero` | llena el pecho, el arco a plomo, y después de soltar no se mueve: mira llegar la flecha |
| `flecha_rastro` | `tiro_rastro` | se pasa las plumas por los labios y tira agachada, desde abajo del ojo |
| `flecha_ignea` | `tiro_brasa` | la punta baja al cuerno de la cadera y prende (`prende`) |
| `flecha_helada` | `tiro_escarcha` | sopla la punta (`sopla`) |
| `andanada` | `tiro_abanico` | el arco acostado, tres flechas, tira desde el pecho y barre con la cadera |
| `flecha_racimo` | `tiro_metralla` | la punta pesa: en arco, y el golpe la corre medio paso |
| `lluvia_flechas` | `tiro_cielo` | al cielo, echada hacia atrás, y los ojos siguen a la flecha |
| `flecha_cometa` | `tiro_cometa` | se hunde en las piernas, tensa más allá de la oreja y tiembla entera (`cruje`) |
| `estocada`, `furia_lanza` | `estocada`, `cinco_estocadas` | un paso entero a fondo, y cinco alternadas. Sin lanza, con una flecha en el puño |
| `jabalina_rayo`, `furia_tormenta` | `venablo`, `venablo_cielo` | dos pasos y por encima del hombro, y levantado a la tormenta en puntas de pie (`rayo`) y bajado entero |
| `cepo_dientes`, `mina_brasa`, `trampa_chispas`, `coto_caza` | `cepo`, `entierra`, `clava_palo`, `siembra` | abre el cepo con el peso del brazo y gira el seguro. Escarba dos veces, tapa y palmea. Clava un palo y lo gira. Barre el piso como quien siembra |
| `llamar_halcon`, `picada`, `cielo_halcones` | `silba`, `baja_brazo`, `senuelo` | dos dedos a la boca y el brazal, que cede cuando se posa (`posa`). El brazo cae como el halcón. Un señuelo de cetrero girando |
| `marca_presa`, `espiritu_guardian`, `savia_bosque`, `caceria_salvaje` | `senala`, `llama_tierra`, `bebe`, `caceria` | señala y cierra el puño. La palma en la tierra y sube algo. Un trago amargo. El arco en alto, el aullido y el brazo que manda |

**Las esperas**: `quieto_2` suelta un pellizco de ceniza y mira para dónde se va, `quieto_3` le pasa el pulgar por las plumas a una flecha y la mira de punta, `quieto_4` se agacha a tocar una huella y levanta los ojos para donde se fue, `quieto_5` silba bajito, levanta el brazal, y no viene nadie.

**Su guardia** (`GUARDIAS` y `caza` en `guardia_cuerpo.ts`): de tres cuartos, las rodillas flojas, el arco acostado y bajo con la flecha montada. Al ver al primero la saca del carcaj y la monta en 0,4 s (si venía de tirar ya la tiene), y al soltar la pelea la guarda. La derecha no tiene resorte: cuelga de donde quedó el arco, así los dedos no se sueltan de la cuerda. Los pies son los
mismos con que tira: del paso al tiro no se corre nada. Con otra arma la izquierda va abierta y baja. Recoge y abre cofres con la derecha.

**El arco que equipa** (`EMPUNAN.cazadora`, `arcoVivo` en `cazadora3d.ts`): cortos, largos y los que tienen nombre van en su hueso `arco`. La cuerda va a la mano y cada pala se dobla de a poco desde el puño lo que hace falta para que la cuerda mida siempre lo mismo (los huesos prestados 8 y 9, y los pesos en `malla`). Lo vivo arde en la punta de la flecha: en el puño parecía una
antorcha. Con lanza, daga, espada o ballesta pega con la familia del arma sobre `filo_1`, `filo_2` y `estocada`, anda con la izquierda suelta (`espejoIzq`), y para tirar flechas o poner trampas se la cuelga a la espalda y saca su arco.

**Con números** (`arma.mjs`): el pie apoyado en los ocho rumbos 0,006 celdas por segundo de media y 0,01 lo peor, en paz 0,05 caminando y 0 corriendo. Todos sus golpes y poderes juntos resbalan 60 cm (venían con 350). Nunca se aparta más de 1 grado de darle la cara. Lo más que dobla una muñeca en la cadena, 88 grados, y en los de poder 110 un cuadro. El antebrazo de la cuerda roza la panza hasta 4 cm (contra cápsulas). Con cualquier arco y en cualquiera de los cuatro héroes la cuerda mide siempre lo mismo (96,0 el corto, 129,7 el de ballena). Su silueta sigue brillando lo que la de la arcanista (87,2 contra 86,7). 150 poderes al azar en modo teléfono, sin un error.

**Mirarla**: `cazadora.cjs` (de cerca, junto a los otros tres, andando y tirando, cuánto brilla, sus poderes al azar), `caza_filma.cjs` (la filma en el juego: video o tira, con el enemigo y el arma que se digan), y sin navegador `cuerpo_lab/arma.mjs clips` y `guardia` (momentos de cualquier movimiento, su guardia y sus tiros seguidos, en un segundo).

**Lo flojo de los movimientos**: la lógica le da 0,31 s desde que aprieta hasta que suelta, así que lo que hace antes de montar (la punta en el cuerno, el soplido, las plumas por los labios) pasa en un suspiro: se lee más lento el que tarda más en tirar. A la vista de siempre los tiros se parecen en el momento de soltar y se distinguen por cómo llegan y cómo siguen. `rodar`,
`levantarse` y `canalizar` casi no se usan en el juego y son los menos trabajados. Las prendas del ropero se miraron después en los cincuenta (ver «Su ropero»). Los sonidos de las esperas nadie los oyó.

**Lo flojo**: a la vista de juego, quieta y de frente, la capa se le ve menos que en la hoja, porque la cámara mira desde arriba y los brazos la tapan: se lee andando, de lado y de atrás. La lana ya no es lisa de cerca: ver «La trama», en el ropero. El cuero de la falda ya no brilla como satén (`mate` en `heroina_cazadora.py`). Lleva luz propia y una lámpara un 30 % más fuerte que la de los otros: en una tierra muy
negra puede notarse alumbrada. El paño de la capa se aparta en promedio 9,5 cm de lo que da la simulación (tres cadenas para algo tan ancho). El nivel de cerca pasa por 640 triángulos del tope. En su movimiento los pies están clavados, pero en el juego el que apoya se corre de 0,1 a 0,3 celdas por segundo cuando el cuerpo no mira justo hacia donde va. `pies_clavados3d.ts` lo arregla solo para quien
tiene su fila en `GUARDIAS` (`guardia3d.ts`): al sumarla queda en 0, como la arcanista. Nadie la vio en un iPhone ni con una tarjeta de verdad. Al sumarla a lo publicado hay
que volver a correr `compartido.mjs`.

### Su ropero (1 ene 2027)
Le quedan las 38 prendas. `ROPA=todas` las cose a su medida (40 s con lo guardado), 62.632 triángulos entre todas y 6,2 MB el archivo entero. Con cualquier mezcla, en sus 50 movimientos, lo que atraviesa es el 0,69 % de la silueta (quieta 0,45, andando 0,48, corriendo 0,71, tirando 0,54). La mayor parte que queda es el canto del cinto contra el ruedo del jubón.
- **El carcaj descansa sobre lo que lleve puesto.** Antes estaba hundido dentro de la capa (también en la suya: se le veía solo la boca) y a 5 cm de la espalda con una camisa. Ahora tiene su hueso, `carcaj`, y `descansa` en la ficha dice dónde queda sobre tela, sobre placas, sobre tabardo o pieles y sobre la capa (`apoya` lo calcula contra la ropa ya cosida, lo más pegado que se puede). `cuerpo.ts` mira qué lleva y mueve el hueso
  (`reposa`). Cualquier héroe puede tener algo así con solo ponerlo en su ficha. Y cuando la capa vuela, el fondo se recuesta en ella (`recuesta`, va en el clip, hasta 38 grados).
- **La correa le cruza el pecho** con cualquier pecho: de frente se sabe que es la arquera. Son tres, cortadas sobre tela, sobre placas y sobre tabardo o pieles (`correa_a`, `_b`, `_c`): `ropa3d.ts` prende la que toca.
- **El codo ya no sale por la capa al correr.** Tres cadenas no alcanzan para el bulto de un brazo: `bulto_l` y `bulto_r` sacan el paño justo ahí, cuadro por cuadro, lo que el brazo pide (`abulta`, en `pistas` del clip). Sirve para la suya y para la que se ponga.
- **Lo suyo va por fuera**: la manga se mete debajo del brazal y de las vendas, y el pantalón debajo de sus botas (`p.ceñido`).
- **La nuca**: con un casco abierto, el turbante o el gorro se le veía el cráneo pelado y la trenza colgaba en el aire. Ahora el pelo se junta atrás y la trenza nace de ahí (`pon_nuca`), y el cuello ya no va pintado como si siguiera en la sombra de la capucha.
- Con capa no van las púas de las hombreras (le salían a través del paño), y el libro y el talismán quedan debajo de ella (en los cuatro: se dibujaban encima).
- **Dónde se mira**: `mezclas_ropa.py` y `ropero.cjs` (arriba, en el ropero). `armas.cjs pc cazadora` prueba tres arcos y una lanza en el juego entero: todo bien.

**Lo flojo de su ropero**: `levantarse` y `canalizar` son los peores (1,4 y 1,2 %), casi no se usan. En su propia capa queda a veces una manchita del codo (4 cm) al correr. La falda de cuero sale un poco por la capa en los tiros de lanza y de venablo. La forma del libro puede marcarse contra la capa. La correa pasa por encima de la camisa a 1 cm, porque es la misma que para el jubón. Nadie la vio en un iPhone ni con una tarjeta de verdad.

## Los poderes de la cazadora (1 ene 2027): el arco
(La cometa y el Cielo de astas cambiaron en la lógica el mismo día: ver «La lógica que se corrigió», al final de la sección que sigue.)
Los ocho de arco y sus dos pasivas, detrás de `window.__cazadora3d` (con `window.__cazadoraPoderesViejos`, también antes de cargar, vuelven los comunes). El daño, los tiempos y a quién le toca son de `mundo.ts`: acá solo se ve y se oye.

| Archivo | Qué tiene |
|---|---|
| `mundo3d/flecha3d.ts` | La flecha: cómo está hecha, cómo se clava, se parte, flota y cae, la `Sonda` y el muerto que se lleva. **Es la que usan también la lanza, las trampas y el halcón** |
| `mundo3d/poderes_cazadora3d.ts` | Lo que tiene en los dedos mientras tensa, los ocho poderes, las pasivas, la llama que se estira detrás de lo que vuela (`Colas`) |
| `hornear/sonido/caza3d.py` | Los 20 sonidos (`caza.bin`, `caza_banco.json`), hechos por código, todos con su cola |
| `herramientas/acto3d/caza.cjs` | La prueba: `laminas`, `numeros` (dónde queda cada flecha), `azar`, `coste`, `blanco` |

**La flecha.** Mide lo que la de su mano (1,76 celdas). Las siete puntas van en una sola malla y cada una muestra la suya: todas las del cuadro son una llamada (y otra, liviana, para las cien del cielo). Sale de donde estaba en sus dedos el cuadro de antes (`dedos`, el hueso `flecha`), va derecha del arco al pecho del blanco con un arco chico, girando y con el asta que se endereza. La que no le da a nadie baja al final y queda inclinada (36 a 38°). Donde pega:
- **madera**: entera y temblando. **Piedra**: chispea, la punta queda en el muro y el resto salta partido. Con Pulso firme o muy crecida entra entera. De refilón, rebota. **Barro cocido**: la traga. **Losa**: la mitad rasca y queda tirada, la otra mitad encuentra una junta.
- **agua**: flota y se la lleva la corriente (`honda`: un charco de lluvia no cuenta, ni apaga una brea). **Cuerpo**: queda en su hueso y se va con él, o en el escudo del que se cubrió.
- Duran de 70 a 110 segundos, 26 en el teléfono y 70 en el PC. Las del cielo, de 9 a 16.
- **El que muere de un tiro fuerte** (crítico, más del 42 % de su vida, Pulso firme) no cae solo: la flecha se lo lleva hasta tres celdas y lo deja colgado del muro o del árbol, o clavado al piso. Solo los que caen sueltos (`muneco`): el esqueleto, que se desarma, no.
- **La `Sonda`**: dónde está de verdad la cara del muro no lo sabe la lógica (sabe de celdas). Con uno a menos de seis celdas se pinta la hondura de lo quieto en un cuadrito de 48 x 6 desde la punta, y la respuesta llega unos cuadros después sin esperarla. Son de 5 a 9 llamadas. Por eso la flecha toca la pared, sea la que sea.

**Para usarla desde otro poder**: `new Flechas(P)`, sus `haces` a la escena y a `p.lanzan`, y en cada cuadro `empieza`, lo que se dibuje con `pon`, `paso` y `termina`. `llega(estilo, x, y, z, dx, dy, dz, q, { f })` cuando se acaba el viaje, `enCuerpo` cuando entra en alguien, `enPiso`, `suelta` (una pieza que cae dando vueltas), `clavaMuerto`. Para la jabalina alcanza con sumar su punta a `talla` y a `PUNTA`. **Las otras dos ramas de ella** no arman otro taller: su archivo hace `RAMAS.push((a) => ({ nace, vuela, termina, efecto, heroe... }))` y recibe el de acá (`a.F` la flecha, `a.trazos`, `a.lenguas`, `a.colas`, `a.brasero`, `a.lumbre`, `a.congela`). Lo que pinten en su `heroe` entra en el mismo cuadro.

**Los ocho**: la **certera** parte el aire (y con el nivel acuesta el pasto). La **del rastro** lleva plumas de halcón, y de la presa marcada sube un hilo de brasa más alto que el pasto mientras dura la marca. La **de brasa** toma el fuego del cuerno de la cadera (en el momento `prende` de su movimiento, como el soplido de la de escarcha, `sopla`, y los dedos por las plumas del halcón, `roza`), estalla (`Llamaradas`) y suelta llamas que caminan por el pasto con el viento: mueren en el agua con su vapor, en el muro, o antes si
llueve. La **de escarcha** le saca el hielo por la espalda y baja al piso en ramas. El **abanico**, cada una con su blanco. La **metralla** echa esquirlas que rebotan en las paredes (una vez, y tres con el nivel). El **Cielo de astas** sube, el ambiente se calla, el piso se llena de sombras, caen siete con el primer golpe de la lógica (al 1,1 s, con un segundo entero de silencio y sombras antes) y el resto desde los 1,4, hasta cien, cada una en su sitio. La
**cometa** cruje, oscurece un punto el mundo, junta las brasas en la punta y deja ardiendo por donde pasa. Con Aljaba viva, después de cada tiro una flecha le crece en el carcaj.

**Crecen** con `crece(hab)`, de 0 a 1 entre el nivel 1 y el 20 (`window.__cazaNivel` lo fuerza): tamaño, largo de la estela, llamas que caminan (2 a 6), ramas de hielo, esquirlas (15 a 32), flechas en la mano, y hacia el 10 algo nuevo.

**Medido** (en la nube, con la tarjeta de mentira): 150 poderes al azar en modo teléfono sin un error, y 8 más en la página armada. Con diez enemigos y todo al máximo, en modo teléfono, de 2,6 a 7,2 ms por cuadro de lógica y escena, y al pintar entre nada y un 21 % más (la cometa, el peor). Ninguno arma programas de la tarjeta al tirarlo. Blanco en pantalla, el peor cuadro: 0,6 % de noche en el Páramo, 3,8 %
de día en las Dunas (la arena sola ya da 1) y 2,8 % en la cripta con sus velas. La flecha perdida cae a 28 celdas. `caza.cjs numeros` lo vuelve a medir.

**Lo flojo**: nadie los vio en un iPhone ni con una tarjeta de verdad, y los sonidos no los oyó nadie (medidos: nivel, duración y que ninguno termine cortado). Con velocidad de ataque alta el gesto entero dura dos décimas y el fuego que pasa del cuerno a la punta casi no se ve. La flecha que crece en el carcaj es chica a la vista del juego.

## Los poderes de la cazadora (1 ene 2027): la lanza y las trampas
Los ocho de su segunda rama, detrás de `window.__cazadora3d`. Con `window.__lanzaVieja` (antes de cargar) estos ocho vuelven a los comunes. Se anotan en `RAMAS` y usan el taller del arco. El daño y los tiempos son de `mundo.ts`.

| Archivo | Qué tiene |
|---|---|
| `mundo3d/poderes_cazadora3d_b.ts` | Los ocho: la lanza, los dos venablos, las trampas que nacen, viven y revientan (`Trampera`, `window.__cazaB`) |
| `mundo3d/trampas3d.ts` | De qué están hechas: ocho formas con un solo material (`Hierros`), la tierra removida y la que arde (`Suelos`), el tajo de aire (`Agujas`) |
| `hornear/sonido/caza3d_b.py` | 17 sonidos (`caza_b.bin`, `caza_b_banco.json`), por código, todos con su cola |
| `herramientas/acto3d/caza.cjs` | La misma prueba con `RAMA=b`, y dos modos nuevos: `trampas` (lo que no se ve en una foto) y `logica` (las dos correcciones, antes y ahora) |

**El venablo es una flecha más** (`PUNTA.venablo` en `flecha3d.ts`, con `e` de 1,85): se clava, cuelga del muro y tiembla con las mismas funciones. Su `ardor` es trueno, no fuego. Cada uno lleva su propio objeto `Estilo`: así se lo encuentra clavado para que siga chispeando.

- **Estocada**: la punta abre el aire, y los hilos del tajo se juntan del otro lado del cuerpo. El aire se ve por lo que arrastra: vaho, polvo, pasto acostado y las gotas si llueve. La sangre queda en raya en el piso, detrás de él. Con un muro cerca, lo marca.
- **Furia de lanza**: cada punta sale en su momento del movimiento (`punza_1` a `punza_5`), cada una hacia otro lado, y las cinco se apagan a la vez: la primera espera a la última.
- **Venablo de trueno**: dos hilos de rayo enroscados que se quiebran treinta veces por segundo (tres al crecer). Atraviesa, a cada uno se le queda el trueno en el cuerpo, y se clava a unas 11 celdas para que se vea (9 en el teléfono), o apenas detrás del que seguía si está más lejos. La lógica lo lleva hasta las 24: lo que sigue es el trueno solo, pegado al piso.
- **Ira del cielo**: lo levanta, el rayo le baja a la punta en el momento `rayo`, y el venablo sale arrastrando la nube. Cada salto de la cadena es un rayo que baja de esa nube, con su luz y su sombra. Bajo techo se lo dan las piedras de alrededor. De día no hay fogonazo: la tormenta tapa el sol (con el fogonazo la arena quemaba un 25 % de la pantalla).
- **Las trampas las lleva la tierra.** La lógica las pone donde se apuntó y ella está agachada en otro lado: un surco corre de su mano hasta allá en un tercio de segundo, con terrones, con la brasa asomando o con chispas, y ahí asoman. El cepo se abre cuando ella gira el seguro, y la mina prende cuando da la palmada.
- **Cepo de dientes**: salta al hueso de abajo que tenga más cerca y se cierra ahí. Al resto de los que agarra la lógica les tira una cadena con su garra chica. Ninguno se hace estatua de hielo (`cepo3d` en el enemigo: `poderes3d.ts` y `actores.ts` lo miran): forcejea, la cadena suena, sangra. Si se muere ahí, la pierna se queda en el cepo.
- **Trampa de chispas**: roble, seis vueltas de cobre y una bola con púas. Zumba, las chispas le suben por la espira, y el arco se estira hasta tocar al que se acerca. El cobre se calienta cuanto más tira.
- **Mina de brasas**: el cuello de un cántaro y la tierra rajada que respira. Revienta para arriba, deja un pozo y las brasas que llueven prenden donde caen.
- **Coto de caza**: el brazo barre y cada semilla sale cuando le toca. Donde cae, la tierra se levanta. Ningún aro.
- **La seña**: al lado de cada una hay una pluma de halcón parada con un hilo rojo. Así marca un cazador lo suyo para no pisarlo, y así se distinguen de las del enemigo.
- **Agua, lluvia y frío**: `corre` sigue el charco mientras haya agua y se muere en la orilla. La mina chilla con la lluvia, bajo el agua respira burbujas y revienta en vapor. En lo helado saltan astillas de hielo.

**Medido** (en la nube, con la tarjeta de mentira): 150 poderes al azar en modo teléfono en el Páramo y 60 en las Dunas, sin un error, y 24 más en la página armada, en un navegador que se hace pasar por iPhone. Ninguno arma programas de la tarjeta al tirarlo. Con diez enemigos y todo al máximo, en modo teléfono, de 2,2 a 6,8 ms por cuadro de lógica y escena, y al pintar entre nada y un 9 % más (el coto, cuando
revientan varias a la vez). Blanco en pantalla, el peor cuadro: 1,3 % de noche en el Páramo, 3,0 % de día en las Dunas (la arena sola ya da 1,5) y 1,2 % en la cripta. Las cinco puntas de la Furia están a la vez, el venablo queda clavado a 12 celdas, el cepo nunca se separa más de 0,09 celdas de la pierna y suelta cuando la lógica suelta (1,9 s), y al irse no queda ni
una luz ni un parche. Ningún sonido termina cortado (el que peor, a 47 decibelios por debajo de su golpe). `caza.cjs trampas` lo vuelve a medir.

**La lógica que se corrigió** (`mundo.ts`, con permiso, y nada más que eso):
- **Flecha cometa**: atraviesa de verdad, le pega a cada uno y revienta al final de su alcance o contra un muro (`window.__cometaVieja` la de antes, que reventaba contra el primero). Con tres enemigos en fila a 4, 6 y 8 celdas, ahora les pega a los tres (a los 0,12, 0,24 y 0,36 s). Antes al tercero no lo tocaba.
- **Cielo de astas**: `retraso` de 0,2 a 0,9 s (`window.__lluviaVieja` lo de antes). El primer golpe llega al 1,1 s, y antes llegaba a los 0,4.

**Lo flojo**: nadie los vio en un iPhone ni con una tarjeta de verdad, y los sonidos no los oyó nadie. La cometa reventaba a 29 celdas, fuera de la pantalla, y contra uno solo pegaba un 40 % menos: arreglado el mismo día por el coordinador. Ahora llega a 17 celdas y, si adelante no queda nadie a quien pegarle, revienta encima del último (a tres en fila les pega a 0,12, 0,23 y 0,32 s y revienta a 7,7 celdas. Contra uno solo, 181 contra 184 de antes). Las trampas están donde se apuntó aunque
ella las entierre a sus pies: el surco lo cuenta, pero a más de 10 celdas pasa muy rápido. La base de la lógica sigue poniendo sus sonidos de siempre (`trampa`, `trueno`, `golpe_metal`) debajo de los nuevos. El cepo abierto mide 33 puntos del dibujo: en el pixel de siempre se leen la boca y los dientes, el detalle del hierro solo en Fino.

### El halcón y la cacería (1 ene 2027)
La tercera rama, detrás de la misma `window.__cazadora3d`. El daño, los tiempos y a quién le toca siguen siendo de `mundo.ts`. `__cazadoraPoderesViejos` (antes de cargar) deja los comunes y `__sinHalcon3d` deja solo el halcón como lo dibujaba el motor.

| Archivo | Qué tiene |
|---|---|
| `cuerpos/halcon.py` | El cuerpo (5.146 triángulos, 44 huesos, 12 movimientos, 392 KB): un azor de 0,70 m y 1,75 de punta a punta, armado con los huesos y las poses del cuervo, con dedos que agarran, cresta, pihuelas de cuero y un cascabel |
| `cuerpos/espiritu.py` | El ciervo viejo (36 huesos, 10 movimientos, 488 KB): el de ahora entero en el grupo 2 (raíces, costillas, cara, astas), una piel que no se dibuja (grupo 1) donde van las hojas, y lo del de antes (grupo 0) |
| `mundo3d/halcon_vivo.ts` | Cómo vive: volar, posarse, pelear, morir. Y `Brazal`, el brazo de ella que sube a recibirlo |
| `mundo3d/poderes_cazadora3d_c.ts` | Las marcas, la Picada, la Savia, la Cacería, las pasivas y los ganchos |
| `mundo3d/caza_glsl.ts` | Las plumas (cañón, barbas, rayas, la punta que arde) y la herida de la marca, dentro del sombreador de los cuerpos |
| `mundo3d/bandada3d.ts`, `ciervo_monte3d.ts`, `hojas3d.ts` | La bandada, el ciervo (el de antes, en `ciervo3d.ts`) y las hojas sueltas |
| `hornear/sonido/caza3d_c.py` | Los 19 sonidos (`caza_c.bin`, `caza_c_banco.json`), hechos por código |
| `herramientas/acto3d/caza_c.cjs` | La prueba: `escena`, `numeros`, `azar`, `coste`, `blanco` |

**El halcón es un compañero, no un efecto.** La lógica solo sabe que un invocado camina hasta el enemigo y le pega. Él lleva `suyo3d` (el motor no le pone cuerpo) y `halcon_vivo.ts` vuela: da vueltas a 5 celdas de alto, y cuando la lógica va a pegar baja en picada y cierra las garras en ese mismo cuadro. En paz va y viene solo:
- **Se posa en el brazal**, y ella levanta el brazo para recibirlo (`Brazal`, encima de cualquier movimiento suyo, con `Cuerpo.toca`). El brazo cede con el golpe de las garras y él abre las alas si ella se mueve brusco. Con él encima ella no se pone a contar flechas. El silbido de `quieto_5`, el que no contestaba nadie, ahora lo trae.
- **Se posa en lo alto que haya**: las mismas perchas de los cuervos (se las reserva) y la punta de las piezas puestas, medida al llegar a la tierra. Entre 1,3 y 8,5 celdas de alto.
- Mira a saltos, mide la distancia subiendo y bajando la cabeza, parpadea, se acomoda las plumas y se sacude la ceniza. A Thor lo mira para abajo, entrecierra el ojo y le voltea la cara (`desprecio`). Cuando grita, Thor mueve las orejas.
- Al morir se apaga en el aire y lo que cae es ceniza.
- **Para otro pájaro**: `halcon.py` se hace como `buitre.py`, cambiando las medidas al cuervo. Las plumas finas salen de poner en cada punto cuánto va de la raíz a la punta (`parte.z`), de un borde al otro (`parte.w`) y la clase de pluma (`parte.x`, de 12 a 17).

**La marca es una herida.** Cualquier enemigo con `marca` (la ponga la Marca de presa, el halcón, la Picada o la Flecha del rastro) lleva tres zarpazos encendidos en el hombro, o en la cruz si anda en cuatro patas: lo que la cámara ve desde cualquier rumbo. Van en el sombreador, calculados en el reposo, así que se mueven con la piel. El sitio lo busca `sitioDe` en la malla de cada cuerpo, una vez, sin tocar ninguna ficha. De ahí gotea luz: la gota cae, y corre por el piso hasta ella. Mirando de dónde vienen los hilos se sabe dónde están los marcados, sin un ícono.

**Los demás**: la **Marca de presa** es una sombra de halcón que le sale de la mano y corre por el piso, y la herida se abre cuando les pasa por encima. Para **llamarlo** ella silba, la sombra da una vuelta a sus pies y él cae del cielo al brazal (0,99 s, el momento `posa` de su movimiento). En la **Picada** sale para arriba en un décimo de segundo y cae a plomo: tres rayas cortan el cielo y quedan tres surcos encendidos en la tierra. En el **Cielo de halcones** vuelan con las tres reglas de siempre (cerca de 50 en el PC y 20 en el teléfono): los de la lógica se quedan y pegan cuando ella dice, los demás pasan. El **Espíritu guardián** es un tirador para la lógica, así que acá el tiro es él: baja las astas, galopa por donde va la cuenta, embiste en el cuadro del golpe, se deshace en hojas y se vuelve a juntar en su sitio. La **Savia** le saca hojas de la ropa que lleva puesta, que se secan con lo que le queda al poder y caen una por una. En la **Cacería** todo se calla, suena el cuerno, y cada marca late con el mismo corazón.

**Las pasivas**: con el Ojo de halcón le brillan los ojos y una raya va de su mirada al punto justo en cada crítico. Con el Lazo salvaje el halcón, las marcas y el ciervo son más grandes, y un hilo de brasa lo une al brazal al salir y al volver. Con el Paso de ciervo, en cada golpe que esquiva se quiebra de la cintura para el lado de afuera y el cuerpo entero se corre medio paso y vuelve.

**Medido** (en la nube, con la tarjeta de mentira): en el cuadro de cada golpe las garras quedan a 0,74 a 0,85 celdas del hueso del pecho, que es la piel del hombro, nueve de nueve. En paz, en un minuto, pasa el 71 % posado (el 50 % en su brazo) y el resto volando, y vino solo cuando ella silbó en su espera. Las gotas de la marca llegan hasta ella, 16 a la vez a lo sumo con dos marcados. 140 cosas al azar en modo teléfono sin un error, con él muriendo ocho veces en el medio, y las siete dos veces cada una en la página armada, en modo iPhone, sin un error y sin que la tarjeta arme un programa suyo al lanzarlas. Con seis enemigos, de 1,4 a 7,2 ms por cuadro de lógica y escena (la escena sola, 2,8). Blanco en pantalla, el peor cuadro: 0,04 % de noche en el Páramo. En un iPhone todo cabe: el cuerpo con la herida no suma ninguna textura y la piel de hojas pide una (`limites.cjs`).

**Lo flojo**: nadie lo vio en un iPhone ni con una tarjeta de verdad, y los sonidos no los oyó nadie. Mientras da vueltas no sabe de paredes ni de copas: en una tierra con muros de más de 5 celdas los cruza. Los enemigos le pegan al sitio donde la lógica lo tiene, que es el piso debajo de él. Con velocidad de lanzamiento alta la Picada dura dos décimas y de la subida casi no se ve nada. (El ciervo que parecía un arbusto se rehízo el 2 de enero, abajo.) El Ojo de halcón solo se ve si ella no está de espaldas. La curva de su sombra al llamarlo es de mentira (rayas oscuras en el piso) y la suya de verdad la pone la luna o el sol, así que de día se ven las dos un momento.

**El Espíritu guardián, segunda mano (2 ene 2027).** En el teléfono parecía un arbusto parado encima de ella. La idea no cambió (un ciervo viejo sin carne, hecho del monte), cambió el orden: primero la rama y después la hoja. Está en `mundo3d/ciervo_monte3d.ts`, y `__ciervoMata` antes de cargar deja el de antes.
- **El cuerpo** (`monte()` en `espiritu.py`): patas de raíz con nudos, un tronco por lomo y por cuello, costillas de vara, la quijada de una rama partida y la cara de madera lavada con la cuenca honda. Lo que mira para adentro del pecho lleva la luz pintada, y con las luciérnagas que dan vueltas ahí se ve encendido por dentro.
- **Las hojas** van solo donde la rama las aguanta (`sitio()`: cuántas, de qué largo, qué tan claras y para dónde va el pelo, según el hueso y hacia dónde mira la piel). Tupidas en la melena y el lomo, ralas en el anca, ninguna entre las costillas. La raíz de cada una va en la sombra de la de arriba: a seis puntos de largo, eso es lo que las separa. Son 620 en el teléfono y 1.100 en el PC (antes 1.700 y 4.200).
- **El color** sale de la tierra que pisa (`TIERRAS`, ocho paletas): paja y ocre en el Páramo, pardo oscuro en la arena, verde tierno en la Selva. El canto del cuerpo va claro contra el pasto y oscuro contra la arena. Una tierra nueva es un renglón en `tierraDe`.
- **Dónde se para** (`puesto`): entre 2,7 y 4 celdas a un costado de ella en la pantalla (más cuando mira para su lado, que las astas son anchas) y una más atrás. Si ella camina más de medio segundo para su lado, él cruza por detrás. Peleando va donde lo tiene la lógica, corrido si ahí la tapa, y embiste en curva para no quedarle delante (`rodea`). La lógica no se tocó: mismo daño, mismo tiempo, mismo blanco.
- **Está vivo**: mira lo que ella mira y a veces a ella, cada oreja va por su lado, antes de embestir levanta la mano y la clava (`pisa`), al andar suelta una hoja cada tanto, y al irse se deshace desde el anca y se lo lleva el viento que haya.
- **Medido**: andando con ella en los cuatro rumbos de la pantalla, 440 cuadros y en ninguno la tapa. 70 poderes al azar en modo teléfono sin un error. Las tiras: `raros.cjs <salida> ciervo|rumbos|anda|azar [zona] [movil|pc]`.
- **Lo flojo**: nadie lo vio en un iPhone. Los enemigos le pegan al sitio donde lo tiene la lógica, que puede quedar a tres celdas de donde se ve. En el pasto alto se le ve de la panza para arriba. Si el enemigo está pegado a ella, en la embestida le pasa medio segundo por delante de los pies. Los sonidos son los de antes.

### El estreno (1 ene 2027)
Se elige junto al fuego y se juegan los dos actos con ella. `window.__sinCazadora3d` (antes de cargar) vuelve a los tres de antes. Una partida suya queda guardada tal cual: no se abre con el cuerpo de otra, la pantalla de elegir lo dice y ofrece a los demás (`sinCuerpo3d` en `heroes3d.ts`).

| Archivo | Qué tiene |
|---|---|
| `mapas/fogata.ts` | Los cuatro sitios: la arcanista se corrió hacia sus velas (d -6,35) y ella se agacha entre la arcanista y Rick (d -3,05). `RAMA`: dónde clavó la rama |
| `enseres3d.ts`, `alcandara` | La rama: la horqueta de un árbol muerto con un travesaño atado, dos astas sin emplumar, la cuerda enrollada y su seña (el hilo rojo con las plumas). El travesaño queda a 3,62 celdas: ahí se para él |
| `mundo3d/halcon_hogar.ts` | El halcón del fuego: el mismo cuerpo, sin lógica. Mira a quien estás mirando, se acomoda las plumas, a Thor lo mira para abajo. Cuando la eligen a ella sale primero, hacia Santa Oria (`__sinHalconHogar` lo quita) |
| `ui/iconos_oleo.ts` | El golpe de ella es su arco (`herramientas/acto3d/icono_arco.py`, la misma luz y el mismo pincel que `icono_vara.py`). Rick y Lavit siguen con la vara de la arcanista en ese botón: les falta el suyo |
| `herramientas/acto3d/estreno.cjs` | La prueba: elegirla con toques de verdad, seguir, sin ella, una partida vieja, subir de nivel, los paneles y la caída |

- Dice «Seguí mi propio rastro» al ser elegida: cierra lo que cuenta su cartel (las huellas eran las suyas).
- **Las flechas del teclado** en la pantalla de elegir van por dónde está parado cada uno (antes, por el orden de la lista).
- **Su partida nueva**: el halcón, la flecha de brasa y el Cielo de astas son los tres del teléfono, con la certera en el botón de poder. Su arco sale siempre de nivel 20 para arriba (`desde` en `demo.ts`): al azar le podía tocar el arco corto del nivel 1, con la décima parte del golpe. A los otros tres les pasa lo mismo con su arma (uno de cada ocho, más o menos) y no se tocó.
- **Cuánto pegan y aguantan con ella** (`CLASE` en `nivel3d.ts`): `[0.74, 0.77, 0.68, 0.56]`. Sin eso mataba a la mitad de lo que los otros en cuatro de seis tierras. Con eso, bajas por minuto: Páramo 25 (los otros, 25 a 34), Cementerio 17 (20 a 22), Catacumbas 19 (20 a 25), Dunas 15 (18 a 23), Ruinas 16 (14 a 22), Galerías 15 (17 a 21), y las pociones dentro de lo de ellos (las Dunas es donde más gasta, 22 cada cien bajas, igual que la arcanista). La Abadesa le dura 89 s (74 a la arcanista) y Khamer-Ul 68 (68 a Lavit).
- **El halcón ya no cruza muros ni copas**: tres veces por segundo mide el aire en 16 rumbos alrededor de ella (`mideAire` en `halcon_vivo.ts`). Con una pared o un árbol cerca achica la vuelta de ese lado, en un pasillo la hace corta y se posa antes. En la Cripta pasaba el 9,7 % del tiempo detrás de un muro y ahora el 0,3 (`caza_c.cjs muros`). `__halconCruza` lo de antes.
- **La Marca en su pecho** en el final del acto 2: su fila en `MARCA` y `PELO` (`cierre_acto2.ts`).
- **Al salir por el arco** (la llegada) ya trae luz, la brasa del cuerno: los otros la prenden 4 segundos después (`entrada3d.ts`).
- Los enemigos hablan de ella en femenino (`MUJER` en `mente3d.ts`).
- **Sin internet** suma 9,7 MB: el cuerpo 6,1, el halcón y el ciervo 0,6, sus sonidos 1,5, su voz 1,2 y el código.
- **Probado** en la página armada, en modo teléfono y PC: elegirla, la llegada, seguir, sin ella, una partida vieja de nivel 14, subir de nivel, los paneles, la caída, los finales de los dos actos enteros, y 196 poderes al azar sin un error. Los programas de la tarjeta: lo que más, 16 texturas (todas sus cosas puestas) y 8 junto al fuego. En el teléfono la memoria va 11 MB por encima de la de Lavit (244 contra 233 en el Páramo, 325 contra 314 en la Cripta).
- **Lo flojo**: nadie la vio en un iPhone ni con una tarjeta de verdad. Contra la Abadesa gasta el doble de pociones que la arcanista (9 contra 4) con el jugador automático. En las seis tierras queda del lado lento de los cuatro. Junto al fuego, en el iPad, su nombre y el de la arcanista quedan casi pegados cuando se mira a otro.

## El templario (1 ene 2027): el cuerpo, el traje, la espada y el escudo
El quinto. Está por omisión desde su estreno (ver abajo). `window.__sinTemplario3d`, **antes** de que cargue la página, lo quita (la leen `heroes3d.ts`, `fichas.ts`, `poderes_clase.ts` y `mapas/fogata.ts` al abrir). Donde estas notas dicen «detrás de `__templario3d`», hoy es «sin `__sinTemplario3d`». La primera parte fue su cuerpo, su traje y `quieto`,
`caminar` y `correr`. La segunda, todos sus movimientos: ya no queda ninguno prestado (ver «Todos los movimientos del templario»).

| Archivo | Qué tiene |
|---|---|
| `cuerpos/heroe_templario.py` | El cuerpo desnudo, armarlo todo (`armar`, 30 s), la ficha, `escribe` (10 s). `PRUEBA=1` lo escribe en la carpeta temporal |
| `cuerpos/heroe_templario_cara.py` | La cabeza en milímetros: la cara, los ojos, la ceja, la barba y el bigote pelo por pelo, el pelo corto de debajo del yelmo. La boca abre (`quijada`) |
| `cuerpos/heroe_templario_acero.py` | La mesa del herrero (`lamina`, `copa`, `tejas`, `ribete`, `clavos`, `acera`) y todo lo que es lámina: yelmo, hombreras, codales, brazales, guanteletes, rodilleras, grebas, escarpes. Y la espada y el escudo |
| `cuerpos/heroe_templario_tela.py` | La cota, la sobreveste con su cruz, las faldas, los cintos, la lámpara, la capa |
| `cuerpos/heroe_templario_clips.py` | `Temple` (lo que sabe hacer con la espada y el escudo), y estar, andar y correr |
| `cuerpos/heroe_templario_espada.py` | `Filo` (un golpe parte por parte), la cadena de tres y la pareja rápida |
| `cuerpos/heroe_templario_vida.py` | Las esperas, lo que recibe, caer y levantarse, cubrirse, el portal, la fogata y cuando lo eligen |
| `cuerpos/heroe_templario_poderes.py` | Uno por poder (`PODERES` va a la ficha) |
| `mundo3d/templario3d.ts`, `gestos_templario.ts` | Lo que un clip no puede saber: en qué tajo va, el escudo que busca el golpe, de qué lado recibe el que recibe, el gesto del aura y sus placas |
| `cuerpos/mira_hoja.py` | El cuerpo al lado de su hoja, de frente, de lado y de atrás, a la misma altura, en tres segundos y sin navegador. **Mirarlo antes de pulir nada.** Para otro héroe es un renglón en `HOJAS` |
| `mundo3d/cota_glsl.ts` | La cota anilla por anilla y el acero golpeado, dibujados por la tarjeta |
| `templario.cjs` | `cinco` (los cinco y su contraluz), `cabezas`, `rumbos`, `poderes` (los treinta suyos y treinta al azar: errores y huesos locos), `limites movil 1` y `limites movil menus` (lo que le pide a la tarjeta de un iPhone: cabe) y los de `cazadora.cjs` con él (`cara`, `junto`, `pies`, `claridad`) |

**Quién es y por qué lleva lo que lleva.** Un hombre de cincuenta y tantos que ya enterró a toda su orden y sigue de guardia. El traje es el de su hoja. Lo único que se le sumó es la **lámpara de la vigilia**, que cuelga del cinto cruzado a su derecha: es la que no se apagaba nunca en la capilla de la orden. La lleva él porque ya no queda nadie que le ponga aceite. Es su luz
(`luz_lampara`), y de noche es lo que lo delata. Parado, apoya la punta de la espada en el piso al lado del pie, como en la hoja: es un centinela.

**El acero no es una masa pintada de gris.** Cada lámina es una grilla que se curva, con su grueso, su canto vuelto y su ribete, montada sobre la que sigue (`tejas`). La forma de `hace(0)` y `hace(1)` es la misma, de cerca con más puntos. Lo fino lo pone la tarjeta (`cota_glsl.ts`), sin ninguna textura, desde el lugar de cada punto en su reposo:
- **La marca va en la materia**: un metal (`mat.y`) con `mat.z` de 0,17 (`MALLA`) es cota, y con 0,40 (`PUESTO`) es acero puesto. Un metal de verdad nunca deja pasar la luz, así que ninguna otra cosa cae ahí. Sirve para cualquier cuerpo: basta con poner ese número.
- **Dos piezas con huesos distintos se asoman una a la otra al moverse**, y no se ve en reposo: el cuello de malla le salía en astillas por el hombro al paño. Lo que va debajo se mete a la fuerza con `por_debajo(p, abajo, arriba)`, y una correa sobre tela con dobleces se apoya mirando todos los dobleces (`sobre_falda(..., denso=8)`) o la tela se la come.
- La cota son anillas de 12,5 mm, cuatro en una. Se apagan donde una anilla mide menos de dos puntos del dibujo: jugando no hacen ruido, y ahí la cota son las filas claras y oscuras de la malla.
- El acero lleva cuencos de martillo con su lomo vivo, rayones, picaduras y óxido en las juntas, cada tamaño con su propio apagado. Y un **espejo** que no es un espejo (`espejo`): el cielo claro, la línea oscura del horizonte y el piso. El juego no tiene reflejos, y sin eso el acero era yeso (con poco metal) o un hueco negro (con mucho).
- **Todo esto vive solo donde está la trama** (`#if COTA && TRAMA`): la materia de las cosas del inventario (`cosas3d_luz.ts`) se arma sin ella, y la primera versión no enlazaba ahí: las prendas de los cinco salían sin dibujarse. Donde no hay trama se borra la marca y queda el metal. Lo cazó abrir la página entera en modo teléfono, no el banco: al tocar `materia.ts` pasar siempre `limites.cjs movil` con `URL=…/acto1.html`.
- `window.__cotaVieja` (antes de armar el cuerpo) lo quita.

**Cuánto pesa**: con lo suyo puesto, 20.000 triángulos el de jugar, 5.900 el liviano y 44.900 el de cerca. 71 huesos. 2,9 MB con los dieciséis movimientos. Las láminas grandes de cerca pasan por `_afina` (`DE_CERCA`): lo liso sobra, porque el martillado lo pone la tarjeta. Una chapa tiene dos caras a cuatro milímetros, así que cada una se aligera solo hasta donde la de adentro no se le sale, y las hombreras van enteras.

**La claridad**, medida con `templario.cjs claridad` contra la arcanista: en el Páramo de noche 123,5 contra 86,3 (1,43) y en las Dunas de día 132,8 contra 94,5 (1,41). Es el más claro de los cinco y no se quema. No lleva luz propia en la tela (`LUZ = 0`): no le hizo falta.

### Lo que tiene que saber quien haga los movimientos
- **Huesos suyos**: `arma` (en `hand_r`, el origen en el medio del puño, Y hacia la punta, Z hacia el filo), `escudo` (en `lowerarm_l`, Z es la cara y Y es el pico de arriba), `quijada` (en la cabeza: 0 es la boca cerrada, 18 grados sobre X es un grito, y la barba va con ella), `parpado`, `ojo_l`, `ojo_r`, `cuelga_lampara` (un resorte) con su `luz_lampara`, `tela_tira_a` y `_b` (estos dos se mueven solos al escribir). Son 71: quedan nueve. No tiene los `bulto_` de la cazadora: su capa va por adentro de los brazos y el codo no la toca.
- **La espada**: la punta está a 1,049 m del medio del puño, la guarda a 0,088 y el pomo a -0,235. `Z.espada(m, lugar, punta, filo, codo)`: la muñeca no se quiebra, la hoja se acuesta en la mano hasta 66 grados. Para apoyar la punta en el piso se parte de la punta y se va hacia atrás: `tip - d * L` (ver `quieto`). El grupo es `arma`.
- **El escudo**: mide 0,79 de alto (0,234 para arriba del antebrazo y 0,560 para abajo) y 0,45 de ancho. **No se acuesta con el brazo**: se le dice hacia dónde mira en cada cuadro, lo último, con el brazo ya puesto: `Z.escudo(m, cara, arriba)`. Se apoya a lo largo del antebrazo, así que si se le pide mirar justo para donde va el brazo, mira lo más cerca que puede: para que quede de frente el
  antebrazo tiene que cruzar por delante del pecho (ver `correr`). Va por `pistas` (`m.pon`), pegado a 10 cm del hueso: con menos el brazal sale por la cara. El grupo es `escudo` y en `ropa3d.ts` va siempre junto con `arma`. Para llevarlo a la espalda alcanza con `m.pon('escudo', ...)` en el marco del pecho.
- **El cuerpo**: hombros un 17 % más anchos que los del maniquí, cabeza chica (como en la hoja), 1,86 m y 1,93 con el yelmo. Los lugares salen de `p.w(...)` y `p.J(...)`, nunca de números sueltos. Con el brazo levantado la copa de la hombrera va a medias con la clavícula y las láminas siguen al brazo.
- **Los pasos, para el sonido de las placas** (segundos): `caminar` (2,32 s, dos pasos dobles) pisa en `pie_r` 0,01, `pie_l` 0,58, `pie_dr` 1,16 y `pie_dl` 1,745. El peso termina de caer 0,08 s después de cada uno, y los hombros contestan (ahí suenan las hombreras) a los 0,15. `correr` (0,78 s): `pie_r` 0,01 y `pie_l` 0,39.
- **La tela de un clip en bucle**: su fila en `TELA`. La capa está cosida a la espalda hasta la cintura, donde la aprieta el cinto de atrás (`ATADA`), y de ahí para abajo vuela. Es la más pesada de las capas: con `aire` de 0,75 al andar y 1,45 al correr ya se mueve.
- **La mirada y la boca**: `Z.ojos`, `Z.parpadea` y `Z.boca(m, grados)`.
- **Para el ropero**: el yelmo va en el grupo `pelo` (con cualquier casco se va) y debajo queda `pelo_bajo`, la cabeza con el pelo corto. La corona y la máscara piden `pelo`: con él tienen que pedir `pelo_bajo`, o salen encima del yelmo. Sin `ROPA=todas` el archivo sale sin las 38 prendas.
- **Las tablas por clase, todas** (lo que hay que llenar para el que sigue; sin su renglón no se cae nada, sale con lo de otro, salvo `DICE` en `elige3d.ts`, que tumba la pantalla): `MODO` en `inv_gestos.ts`, `DIBUJOS` en `hab_dibujos.ts` (el fondo de sus habilidades), `CLASE` en `nivel3d.ts`, `PELO` y `MARCA` en `cierre_acto2.ts`, `SALIDA`, `P` y `ROPA` en `demo.ts`, `SITIOS` en `mapas/fogata.ts`, `PROPIOS` en `ui/iconos_oleo.ts`, `EMPUNAN`, `GUARDIAS`, `GORDA`, sus gestos, `PO` y `SALVA` en `sim.mjs` y su voz en `compartido.mjs`.

### Todos los movimientos del templario (1 ene 2027)
Ninguno es prestado: 52, 95 segundos, 4,5 MB el archivo (hoy son 53, con el rezo junto al fuego). Pesa: la cadera manda, los hombros contestan, el escudo es lo primero que llega y la espada lo último que se va.

**Un golpe nace en el pie** (`Filo` en `heroe_templario_espada.py`). Se escribe parte por parte, cada una con sus claves: los pies, la cadera (giro y lugar), el tronco, la cabeza, el puño, la hoja y el escudo. Las curvas siguen de largo en las claves del medio (`cur`) y solo frenan donde dan la vuelta: por eso nada se ve armado de poses.
- **El filo siempre va por delante, por construcción**: cada tajo vive en un plano (`filo(plano, grados)`: 0 al frente, 90 hacia el plano, 180 atrás) y mientras la hoja va rápido los nudillos se acomodan solos a su camino. Medido: 0 a 4 grados en todos los que cortan.
- **La cadena**: `atacar_1` de hombro derecho a cadera izquierda, `atacar_2` el revés que sube por donde bajó, `atacar_3` el que cae de arriba con las dos manos. Cada uno **termina donde empieza el que sigue** (`H1`, `H2_`, `H3`), y los `_sigue` salen de ahí: no vuelve al reposo. El pie del escudo avanza una vez y queda (`LA`), el otro empuja, sale al costado y vuelve. `cadenaDe` (`templario3d.ts`) arranca siempre por el primero.
- **El rápido**: con menos de 0,5 s por golpe (`RAPIDO`) pasa a `rapido_1` y `rapido_2`, de muñeca y cadera, uno termina donde empieza el otro.
- **Girar un pie es girarlo sobre la bola** (`bola`): el talón sale para afuera y la punta no se mueve. **Bajar la hoja desde la guardia se hace por fuera** (`baja_`, `sube_`, `por_la_izquierda`): de una postura a la otra por el camino corto le pasaba por la cabeza.
- **La punta clavada** es `clava=[(desde, hasta, lugar)]`, y soltar la espada es ponerle `m.pon('arma', ...)` en todos los cuadros y mezclar solo el brazo.

| movimiento | qué hace |
|---|---|
| `quieto_2` a `quieto_5` | clava la espada y le da dos tirones a la correa del escudo. Saca la hoja de un tirón por el puño izquierdo, dos veces, y la mira contra la luz. Algo sonó en la puerta: ojos, cabeza, hombros, y no viene nadie. Se apoya con las dos manos en el pomo y por un segundo se le caen los hombros |
| `herido_*`, `aturdido` | el escudo ya está ahí, el hombro lo aguanta y vuelve. Se agarra de la espada clavada para no irse al piso |
| `morir_1`, `levantarse` | una rodilla, la espada clavada, la otra rodilla, sostiene, y recién ahí se va de costado: **la espada queda de pie**. Al levantarse la busca y se sube por ella |
| `rodar` | no rueda: se mete entero detrás del escudo y embiste medio paso |
| `entrada`, `fogata`, `elegido` | cinco pasos, saluda con la hoja delante de la cara y la clava (`enciende`). Vela sus armas de rodillas, el escudo al lado. Se sube por la espada, toma el escudo y da el paso |
| `golpe_sagrado`, `celo`, `filo_alba` | besa la guarda y la baja casi a plomo. Tres sin tomar aire (`golpe`, `golpe_2`, `golpe_3`). Dos dedos recorren la hoja (`dedos`, `enciende`) y sale de revés, abriéndose |
| `carga`, `golpe_escudo` | la embestida, pie por pie (ver «Cómo avanza el templario»). Con todo el cuerpo detrás |
| `corte_sello`, `juicio`, `sentencia_final` | el palo de la cruz (`traza`) y el travesaño (`golpe`), y queda con los brazos en cruz. Al cielo con un brazo y cae con una rodilla, la hoja clavada. Se cuelga, la sube en puntas de pie y se deja caer con ella |
| `espadas_votivas`, `juramento`, `coro` | la clava, la suelta y abre los brazos. La espada al revés hecha cruz. Los brazos abiertos, la cabeza atrás, canta, y baja todo junto |
| `rezo`, `saeta`, `martillo`, `egida`, `campana`, `cielo` | el pomo en la frente. El puño en la mejilla y la empuja. Una vuelta entera por encima del yelmo. El escudo al cielo y de punta al piso. Le pega a su propio escudo, que tiembla. Un tajo lento en el cielo |
| `aura_*` (siete) | el puño de la espada en el pecho y la otra mano que se abre, cada una para donde va lo suyo |

**Su guardia** (`GUARDIAS`, `hierro`): los dos brazos salen de la postura con que arranca `atacar_1`, así del paso al tajo no salta nada. De tres cuartos, el escudo hasta el mentón, la hoja por encima del hombro, pasos cortos que no cruzan los pies. Si el tajo terminó con la hoja a su izquierda, la sube por delante (`f` en `hierro`): por el camino corto le pasaba por la cabeza. **El escudo va hacia el que está por pegarle antes de que llegue** (`amaga`: lee cuánto le falta al golpe de cada enemigo), lo recibe con el hombro, resbala y vuelve con resorte. Lo que para con el escudo también lo siente, con chispas (`bloquea`).
**Al que recibe se le nota de qué lado vino** (`sesga`): el empujón se tuerce 65 grados para donde iba la hoja y el pecho se le va con ella, de 11 a 18 grados. Solo se ve, la lógica no se entera.
**Las auras**: la lógica las prende sin pedirle nada al cuerpo. `prendeAura` ve que cambió y hace el gesto, si está parado. Si se mueve o pega se corta.
**Su armadura suena** en cada pisada: ver «Cómo avanza el templario», abajo (el golpe de lata de la primera versión, con `__placasViejas`).
**Lo que equipa** (`EMPUNAN.templario`): con una mano (`DE_UNA`) pega con su propia cadena, con lo demás con los golpes de la familia sobre sus piernas. El escudo que lleve va en su hueso `escudo`, y con un arma de dos manos el suyo pasa a la espalda, por afuera de la capa (`escudoAtras`).
**Banderas**: `__cadenaVieja`, `__escudoQuieto`, `__sinLado`, `__auraMuda`, `__placasMudas`.

**Con números**: el pie apoyado en los ocho rumbos 0,006 celdas por segundo de media y 0,02 lo peor. Nunca se aparta más de 1 grado de darle la cara. Cada golpe y cada poder resbala de 1 a 5 cm en total. La hoja no toca ni la cabeza, ni el tronco, ni las piernas en ningún golpe, tampoco mientras la guardia lo recoge (`arma.mjs hoja`), y la punta nunca entra en el piso. El escudo roza el yelmo de 1 a 3 cm con las dos manos en alto y el muslo hasta 2 al arrodillarse. La falda metida en las piernas: 0,2 % andando en guardia, 1,2 % corriendo. 150 poderes al azar en modo teléfono, sin un error.
**Mirarlo**: `arma.mjs clips` y `guardia` ya saben de él (`templario` o `templario:mandoble_verdugo`). En el juego, `caza_filma.cjs` con `"heroe": "templario"` y `"antes": "window.__templario3d = true;"`.

**Lo flojo**: `quieto_3` limpia la hoja con el puño cerrado, no con un pliegue de verdad: la capa no llega a la mano. En `espadas_votivas` el escudo roza el pecho 1 cm un cuadro. `lanzar`, `canalizar` y `rodar` casi no se usan. Los efectos de los de la espada están en «Los poderes del templario», abajo; las auras y la fe son otros dos encargos. Los sonidos nadie los oyó, y nadie lo vio en un iPhone ni con una tarjeta de verdad.

### Cómo avanza el templario (2 ene 2027): la embestida, la carrera y el sonido de sus pasos
Rick, jugando en su iPhone: «en uno de sus ataques parece deslizarse sin sentido», «cuando corre la espada se le va como hacia atrás moviéndose raro», «camina y suena como raro». Las tres eran verdad.

| Archivo | Qué tiene |
|---|---|
| `juego/embestida.ts` | Las cuentas: cuánto avanza, a cuánto corre, cuándo entra el escudo y cuánto patina. Sin dibujo. `mundo.ts` la llama en `case 'carga'` y en `h.salto` |
| `mundo3d/embestida3d.ts` | El cuerpo: reparte las pisadas, clava cada pie en el piso y arma las piernas encima de los hombros que vienen del clip. También le pone a su cuerpo los movimientos nuevos (`alDia`) |
| `mundo3d/embestida_suelo.ts` | La tierra, el agua, el surco, el pasto, los de los costados, el golpe y el que vuela |
| `mundo3d/marcha_templario.ts` | `carga`, `carga_corre`, `correr` y `caminar`, sueltos (132 KB) para no volver a bajar los 5,9 MB del cuerpo. Los escribe `cuerpos/suelta_marcha.py` desde `cuerpos/heroe_templario_marcha.py` (`TMP3D=<taller> python suelta_marcha.py <sale.ts>`, 30 s). Los viejos quedan como `<nombre>_viejo` |
| `hornear/sonido/cota3d.py`, `mundo3d/cota_suena.ts` | Las 96 tomas (`cota.bin`, 204 KB) y quién las hace sonar |

**La embestida.** La lógica lo pasaba de un punto al otro en 0,3 s, fuera cual fuera la distancia, y ahí adentro no cabe un paso. Ahora se agacha 0,12 s (`h.golpeEn`), corre a 9,4 celdas por segundo (hasta 12 si es lejos: nunca más de 1,1 s en total) **detrás del que eligió, aunque camine**, entra con el escudo cuando las tablas lo tocan, los dos se quedan quietos 0,045 s, y patina hasta quedar donde quedaba antes. Sin nadie adelante avanza cinco celdas, o hasta la pared. El daño se cuenta desde donde va a quedar parado: mismo alcance y a los mismos.
- **La fase la manda lo que avanzó, no el reloj.** La última pisada es la del pie del escudo y cae justo cuando entran las tablas. De ahí para atrás se reparten las demás, con la zancada que más se acerque a 1,72 celdas: en cinco celdas son tres, en diez son seis. Cada pie tiene su sitio en el mundo y de ahí no se mueve hasta que el cuerpo lo deja atrás. En el aire sale y llega con la velocidad del piso (`AIRE`, `curva`): por eso no raspa.
- Lo que arma lo deja en un movimiento de dos cuadros (`embestida`), como la guardia. Entra **sin mezcla**: mezclarlo con el agacharse arrastraba los pies.
- El que recibe se dobla (`fe3` `dobla`) y despega: `sube3` en su actor es lo que está en el aire, y `desE` cuánto se queda contra el escudo antes de irse.

**La carrera.** Los pies, la cadera y el escudo son los de antes. La espada va recogida: el puño en la cintura, la hoja a 70 o 75 grados sobre el horizonte y 15 hacia adelante (antes iba 30 por debajo del horizonte, hacia atrás), y se mueve dos centímetros, tarde. Con un arma de dos manos, lo mismo con las dos (`recogida` en `LLEVA`, solo él). Caminando, la mano hace la mitad del vaivén.

**Cómo suena una armadura que camina.** Cuatro cosas a la vez y ninguna con nota: el pie en ese piso, la cota que raspa y **empieza antes de que el pie toque** (70 milésimas andando, 50 corriendo: el cuerpo ya se movió), el cuero uno de cada dos y una lámina uno de cada tres. Al parar, un último asentarse, y quieto, un roce con la respiración. Lo que lleva puesto manda (`lleva`): con tela o cuero, ni malla ni lámina.
- **Un teléfono no da nada por debajo de 250 Hz**: el pie lleva su cuerpo entre 200 y 800, no en el bombo.
- **Lo que se repite dos veces por segundo toda la partida va bajo**: cada paso queda 12 dB por debajo de un espadazo suyo andando y 9 corriendo, medido por la misma cadena (toma por volumen), y son los primeros que se callan si hay muchas voces (`^ct_` en `importancia`).
- Cada toma tiene su propio nombre en el banco: así la bolsa de `cota_suena.ts` no repite una hasta gastar las demás. El banco solo, en el teléfono, usa cinco por efecto.

**Con números.** El pie apoyado resbala en toda la embestida entre 0,002 y 0,006 celdas. En la carrera se corre a 0,12 celdas por segundo con el cuerpo a 4,6, y andando a 0,03. La hoja no pasa a menos de 16 cm de la cabeza, tampoco al ir de caminar a correr ni de correr a pegar. Del sonido: antes, cinco notas de unas 33 milésimas en fila por pisada y el 84 % de la fuerza por debajo de 200 Hz. Ahora la cota tiene unos 90 chasquidos por décima y media, el 84 % de su fuerza entre 2,5 y 11 kHz y nada tonal, y la lámina, lo único que tiene algo de nota, la pierde en 15 milésimas.
**Banderas** (las dos primeras, antes de cargar la página): `__cargaVieja`, `__carreraVieja`, `__placasViejas`, `__placasMudas`.
**Lo flojo**: si tiene que darse vuelta más de 55 grados para embestir, los pies giran con el cuerpo en la décima que se agacha. En línea recta puede atravesar algo bajo que no deja caminar, como siempre, pero ahora se ve. Nadie lo oyó con oídos humanos ni lo vio en un iPhone.

### Su ropero (1 ene 2027)
Le quedan las 38 prendas (37 cosidas a su medida y su propio escudo). `ROPA=todas python heroe_templario.py armar clips escribe`. **Con cualquier cosa puesta sigue siendo él**: su capa no se la saca nunca (`ropa3d.ts`, roja y vieja si lo que lleva no trae una), el escudo va siempre, y debajo están sus hombros. El yelmo es parte de su traje: con otro pecho y sin casco se le ve la cara. En la foto de una pieza la capa no sale (`capaSuya`): es de él y no de la pieza. El taller que lo armó quedó en `/tmp/w/acto3d/templario_ropa/taller` (`TMP3D=`).
- **Su capa es la suya también en el ropero.** `RO.ROTA` y `RO.CUELLO` (`ropero.py`) dejan que un héroe cambie cómo termina la capa que se ponga y cómo se junta en el cuello. La de él tiene los pliegues hondos, el ruedo en tiras y un rollo de paño bajo y ancho, encima de lo más gordo que lleve (el de los demás le quedaba parado como una manguera). Si cambia una de las dos, borrar `ropero_cache/templario_capa.pkl`: no entran en la firma.
- **El escudo descansa sobre lo que lleve** (`aparta`, en `heroe_templario.py`, va en el clip después de soltar la tela). Cuadro por cuadro mira cuánto le saldría por la cara la manga, la falda, el muslo o el yelmo, y se despega del brazo (hasta 5 cm), abre la punta o gira lo justo. Cuánto corta cada prenda la cara del escudo, de media en los 52 movimientos (cm de corte): la túnica larga de 64 a 2, su propio traje de 13 a 2, la cota de 10 a 1, la coraza de 10 a 2, el cuero de 6 a 1. Lo que queda es en `morir_1` y `levantarse`, donde está acostado encima.
- **La manga del escudo va recogida** (`p.boca_manga`): la boca ancha de la túnica le salía entera por la tabla. La otra también es más corta: es un hombre que pelea.
- **Con un arma de dos manos el escudo aprieta la capa contra la espalda** (`escudo_atras.ts`): cada tramo de la capa que cae debajo de las tablas se acuesta hasta quedar por adentro, y de la punta para abajo vuela. Sirve para la suya y para la que se ponga. `__capaSuelta`, la de antes.
- **La sobreveste ya no es rosada.** La sangre estaba pintada de punto en punto sobre una malla de jugar (un punto cada 2,5 cm) y se corría. Ahora los golpes que se ven jugando son pedazos recortados con su orilla (`AC.golpes_en`): donde pegó, los chorros que bajaron hasta secarse y lo que salpicó, pardos y más oscuros en el borde. El lino es crudo y el barro del ruedo, gris.
- **La vigilia la lava.** Esa sangre lleva una marca en su materia (`SECA`: aspereza 170, pasa 7) y por ella `uLimpia` sabe qué blanquear. Con cualquier otra prenda se va la sangre de la pelea y el paño queda como recién lavado. Probado con su traje, túnica, tabardo sobre cota y cuero.
- **El cuello de su capa va en `piel_torso`** (él no tiene nada desnudo que mostrar ahí): con una capucha se guarda debajo.
- **A pleno sol** el canto de cada chapa se hunde (`orilla` en `cota_glsl.ts`, con `comunes.uClaro`, que es cuánto es de día. `__cantoViejo`) y su orilla sin aura es oscura en vez de clara (`aSol` en `auras3d.ts`, `__filoClaro`): la línea clara era del color de la arena. Además el lino, las tablas del escudo y el barro bajaron un punto, que es como están en su hoja. Medido con `claridad.cjs` en tres sitios de las Dunas: se despega 35,0 (antes 23,3; la arcanista, 40,3) y el contraste pasó de 74 a 99. De día su claridad es 98 contra 77 de ella, y de noche en el Páramo 134 contra 91: sigue siendo el más claro.

**Con números** (`mezclas_ropa.py`): con 14 mezclas al azar en sus 52 movimientos, desde los cuatro costados, atraviesa el 0,68 % de la silueta (quieto 0,46, andando 0,47, corriendo 0,57, los tres tajos 0,81, 0,76 y 0,86; los peores, `fogata` 1,24 y `morir_1` 1,08). Antes de ajustarlo a su cuerpo, prenda por prenda, 0,85; ahora 0,70. Lo que más queda es el ruedo del jubón contra el canto del cinto. El archivo entero pesa 5,8 MB (61.679 triángulos entre todas, 72 huesos).
**Lo nuevo de la prueba**: `mezclas_ropa.py escudo|atras <c3d> [clips]` (cuántos cm le salen por la cara al escudo, en el brazo o en la espalda) y `sueltas` (un casco, unos guantes o un cinto encima de su propio traje, que es lo que más se ve en las primeras horas). `armas.cjs pc templario`: una espada corta, una maza rara, una espada legendaria y un mandoble, con su poder, su escudo, el inventario y otra tierra, todo bien y sin armar un programa nuevo en la tarjeta.

**Lo flojo de su ropero**: el lugar del escudo es uno por movimiento, calculado para lo más gordo que pueda llevar, así que con poca ropa en algunos golpes queda a 4 o 5 cm del brazo (se ve solo desde atrás). En `morir_1`, `levantarse` y `canalizar` la ropa todavía le corta la cara, y en `elegido` un instante, cuando lo levanta. Con pieles y capa, tres o cuatro mechones salen por el paño en la espalda (es la peor mezcla, 1,9 %), y al correr asoma una puntita del ribete del tabardo al lado del cuello. Con capa no van las púas de las hombreras, como en la cazadora. El canto oscuro de día es solo de él. Nadie lo vio en un iPhone ni con una tarjeta de verdad.

### El estreno del templario (1 ene 2027)
Se elige junto al fuego y se juegan los tres actos con él. `window.__sinTemplario3d` (antes de cargar) lo quita: quedan los otros cuatro con cada cosa en su sitio de antes, y una partida suya se guarda tal cual, la pantalla lo dice y ofrece a los demás.

| Archivo | Qué tiene |
|---|---|
| `mapas/fogata.ts` | Su sitio (`f` 1,5, `d` 8,15): un paso más atrás que los otros, el que cierra la ronda. La arcanista y Lavit ceden medio paso, la mesa se arrima a Lavit y el carromato se va (su lona clara quedaba justo detrás de él) |
| `enseres3d.ts`, `hermano` | Detrás de él, hacia lo oscuro, las espadas de los que enterró: la tierra removida y la espada en la cabecera, que es la cruz que le tocó a cada uno. Una con un jirón de su sobreveste y la vela que él le prendió, otra con el yelmo en el pomo, otra con su rosario, la última ladeada y comida de óxido |
| `elige3d.ts` | Con cinco la vista se corre a la derecha y en una pantalla cuadrada se aleja más (`aire5`). Los nombres se acomodan solos: dos nunca se tocan ni se salen, en ningún aparato. Quien tenga `fogata_2` la hace cada dos vueltas de `fogata` |
| `heroe_templario_vida.py`, `fogata_2` | Su movimiento 53 (8,6 s): deja de limpiar la hoja, la clava delante y le apoya la frente en el pomo. Reza por los que enterró, la boca apenas se mueve, y la vuelve a acostar. El lugar de la espada se calcula de dónde le queda la frente |
| `hab_dibujos.ts`, `grulla` | El dibujo de sus habilidades: la grulla de la vigilia, la que monta guardia en una pata con una piedra en la otra, que si se duerme se le cae y la despierta. La piedra es la brasa de donde sale todo, las plumas son espadas y los canales suben por las alas y por el cuello. `__grullaVieja`, la tracería |
| `icono_espada.py` | El cuadro del botón del golpe (`golpe_templario.webp`) mientras llega la foto de lo que lleva en la mano |
| `demo.ts` | Su partida nueva |

- **Su partida nueva**: nivel 30, su espada de nivel 18 para arriba y siempre el escudo del templo (`izqBase`: al azar le tocaba una rodela dorada del tamaño de un plato), con **el brío prendido desde el primer cuadro** (`aura`). En el teléfono, los tres botones son la embestida, la campana y el cielo abierto, con el golpe sagrado en el de poder: entra, los pone de rodillas y les abre el cielo encima. Reparte como los otros (150 puntos): 20 a la energía, porque con 59 de maná se le iba en cinco golpes.
- **Al salir por el arco ya trae luz**: la lámpara de la vigilia no se le apaga nunca (como la brasa de la cazadora, `entrada3d.ts`).
- **La Marca le arde debajo de la cruz** en el final de los dos actos (`MARCA` y `PELO` en `cierre_acto2.ts`), y el yelmo entra entero en el cuadro también en el acto 1 (`Marca3D.encuadra`). Sobre la cruz roja se nota menos que en los otros.
- **De paso**: en esa pantalla la tecla Enter y el espacio no elegían desde el estreno de la cazadora (habían quedado detrás de un comentario).

**El balance** (`sim.mjs`, tres semillas de 200 s por héroe y tierra; bajas por minuto y pociones cada cien bajas):

| | arcanista | Rick | Lavit | cazadora | templario |
|---|---|---|---|---|---|
| Páramo | 33 · 2,7 | 29 · 4,8 | 27 · 2,6 | 26 · 4,5 | 25 · 3,3 |
| Cementerio | 19 · 0 | 23 · 13 | 22 · 3,2 | 22 · 2,3 | 21 · 4,3 |
| Catacumbas | 24 · 0,4 | 22 · 0,5 | 21 · 1,9 | 21 · 0 | 17 · 1,7 |
| Dunas | 24 · 7,9 (dos muertes) | 18 · 3,3 | 19 · 12 | 15 · 17 | 15 · 14 |
| Ruinas | 22 · 3,7 | 18 · 5,6 | 15 · 5,4 | 15 · 2 | 16 · 1,8 |
| Galerías | 21 · 7,9 | 18 · 4,5 | 16 · 5,5 | 16 · 0 | 17 · 0 |
| Selva | 12 · 3,3 | 12 · 7,3 | 12 · 6 | 12 · 3,5 | 11 · 2,8 |
| Inundadas (sin su agua) | 18 · 23 | 22 · 5,9 | 15 · 15 (una muerte) | 14 · 14 | 17 · 2,4 |

Entre una corrida y otra igual hay hasta un tercio de diferencia. Él baja a los suyos un sexto más despacio que el promedio de los otros y gasta la mitad: es lo que se buscaba. **Los jefes** (`JEFE=1`): de 16 a 47 s contra 15 a 66 los demás. La Abadesa le dura 108 s (74 a la arcanista, 89 a la cazadora) con 7 pociones, y Khamer-Ul 81 (68 a Lavit), sin una muerte.
- **`MEDIDA` en `nivel3d.ts`**: lo que le toca a cada uno donde su medida de siempre no alcanza, por tierra o por acto entero (`a1`). `PEGAN=.6,1,1.5` en `sim.mjs` prueba la misma tierra con varias medidas de una vez, así se buscan.
- **Lavit**: gastaba de dos a cinco veces las pociones de los otros en diez tierras (las Ruinas 14 cada cien bajas contra 3, los Nombres Borrados 20 contra 9, el segundo piso 19 contra 11, las Galerías hondas 20 contra 8, el templo del Sol 19 contra 10, los Escarabajos 15 contra 7). Solo se le bajó lo que le pegan, tierra por tierra: hoy 5, 9, 10, 13, 10 y 3. Lo demás de él no se tocó.
- Los bots (`bot.cjs`, `abadesa_bot.cjs`, `khamer_bot.cjs`) y el simulador ya saben pelear como él: embisten si están lejos y caminan hasta el que tienen delante.

- **Sin internet** suma 10,2 MB: el cuerpo 5,9, sus sonidos 2,7, su voz 1,4 (las dos) y el código. La bajada entera son 269,5 MB en 1.912 archivos. Bajada de punta a punta en modo teléfono y abierta con el servidor apagado.
- **Probado en la página armada** (`estreno.cjs` con `HEROE=templario`): elegirlo con toques de verdad en modo teléfono, iPad y PC, la llegada, seguir, sin él (quedan cuatro, lo dice y su partida sigue igual), una partida vieja de nivel 14, subir de nivel, los paneles y la caída, y solo suena su voz. 200 acciones al azar en modo teléfono entre la Selva y las Inundadas sin un error. Los bots, sin una muerte y sin trabarse: el Páramo (40 bajas en 134 s), la Cripta (38, cuatro pociones), las Dunas (33), la Selva de punta a punta (`MAS='&heroe=templario&acto=3' selva_bot.cjs`), la Abadesa y Khamer-Ul dos de dos cada uno.
- **La tarjeta de un iPhone**: las 27 tierras abiertas de los tres actos y los menús con él, lo que más 16 texturas (`limites.cjs`, en tandas de tres tierras con `ZONAS=`, que una tanda larga no termina). **La memoria** en modo teléfono: 240 MB en el Páramo (239 con Lavit) y 320 en la Cripta (299).
- **Las películas con él** (los dos finales y la llegada en barco, cuadro por cuadro): el escudo y la capa no atraviesan nada, y el brío le deja la hoja al rojo también ahí.

**Lo flojo**: nadie lo vio en un iPhone ni con una tarjeta de verdad, y nadie oyó nada. En la Cripta pesa 21 MB más que Lavit. Es el más lento de los cinco limpiando una tierra, sobre todo las Catacumbas y las Dunas. El bot gasta una poción de maná cada cuatro o cinco segundos si no para de usar poderes: con los golpes de siempre en el medio le alcanza, pero eso lo dice una cuenta y no una persona. Las medidas de Lavit y las suyas salen del simulador, que no esquiva. En las Inundadas el simulador no mueve el agua, así que ahí la medida vale menos. El cartel de la pantalla de elegir le tapa las piernas al que se elige, como a los otros. La última fogata no se la mostré a alguien que no supiera nada.

## Los poderes del templario (1 ene 2027): la espada
Los ocho de la espada, sus dos pasivas y el tajo de siempre, detrás de `window.__templario3d` (con `window.__templarioPoderesViejos`, también antes de cargar, vuelven los comunes). El daño, los tiempos y a quién le toca son de `mundo.ts`: acá solo se ve y se oye.

| Archivo | Qué tiene |
|---|---|
| `mundo3d/vitral3d.ts` | La materia: el filo que pasó (`Tajos`), lo que queda grabado (`Grabados`), la luz por la ventana de la orden (`Vitrales`), esa ventana rota (`Vidrios`) y lo que está hecho de luz (`Luces`: la hoja encendida, las espadas votivas, la campana). Cinco programas, ninguno con más de seis texturas |
| `mundo3d/poderes_templario3d.ts` | El taller (`Temple`) y el guion de cada uno |
| `hornear/sonido/temple3d.py` | Los 27 sonidos (`temple.bin`, `temple_banco.json`), hechos por código, todos con su cola |
| `herramientas/acto3d/temple.cjs` | La prueba: `laminas` (`SEIS=1`, `MURO=2`, `CLARO=1`), `numeros`, `azar`, `coste`, `blanco` |

**Su luz no es la de la arcanista**: la trae el hierro. Es oro y miel, con vidrio de color, nunca blanca y nunca un aro. De noche se lee por brillo. **De día no alcanza con brillar** (sobre la arena al sol todo sale crema): con `uDia` pesan por lo que tapan. El plomo es negro (la lámina de la ventana lo guarda en su alfa: 0 afuera, 90 plomo, de ahí a 255 vidrio; `vid` y `plo` lo leen), el vidrio cambia el color de lo que tiene detrás, el tajo es un paño curvo con su canto negro, las votivas son de vidrio emplomado, la campana es bronce en el borde y en las fajas (por el medio se ve al que está debajo) y la ventana que se rompe tira su sombra de colores del lado contrario al sol (`t.tinte`).

**El tajo.** El filo se lee de los huesos de la espada (la suya o la que lleve puesta) y lo que gira de un cuadro al otro se cuenta con tres cuadros: el arco sale redondo también a treinta por segundo. Solo corta cerca de sus golpes (`golpe`, `golpe_2`, `golpe_3`, `traza`), nunca mientras la sube. Cada mella deja su raya, lo de adentro se va primero y la línea de la punta es la última. Lo que salta (sangre, astilla, hueso, chispa) sale hacia donde iba la hoja.
- **El corte queda**: en el cuerpo, pegado a su hueso, del largo y la hondura de ese golpe. En el muro, del largo de lo que rozó, con chispas si es piedra y astillas si es madera.
- **El enemigo nunca se tapa**: el tajo va a dos tercios delante de un cuerpo, los haces a dos tercios, y la luz del golpe nace **detrás** del que recibe (lo recorta en vez de quemarlo).

**Las piezas, para las auras y la fe.** `RAMAS.push((t) => ({ heroe, golpe, nace... }))` y reciben el taller. No hace falta armar otro:
| se llama | qué hace |
|---|---|
| `t.tajo({ dur, antes, luego, cuelga })` | qué deja el filo en el gesto que está haciendo: si arde antes y después de tocar (0 a 1) y qué momentos quedan colgados en el aire. Para un poder fijo, su renglón en `ESTILO` |
| `t.vitral(x, z, r, { cl, al, dur, k, toca, giro })` | el haz que cae por la ventana, con su polvo. `cl` 0 la ojiva con la cruz, 1 la misma rota. `k` el aire, `toca` lo que alumbra. Con `mano` lo maneja quien lo pide |
| `t.graba('cruz', x, z, { r, an, calor, frio, dur })` | la marca: en el piso con su rumbo, en un muro (`cara`), en un cuerpo (`en`). También `'corte'`, `'claro'`, `'sombra'` y `'grieta'`. Con lluvia se enfría en la mitad y echa vapor, y en el agua no se graba. `t.siega` la deja con su forma en el pasto |
| `t.aclara(x, z, r)` | la hierba se aclara, la sangre se seca y la escarcha se derrite |
| `t.rompeVitral(x, y, z, ux, uz, e, f)` | la ventana entera, un instante, y se rompe en sus vidrios |
| `t.enciende(s, { sube, desde, tono })` | la hoja encendida, de la guarda a la punta. El arma que lleve puesta se enciende con su propia forma |
| `t.lumbre`, `t.polvo`, `t.nota`, `t.son`, `t.luego`, `t.cuerpo(e)`, `t.crece(hab)` | la luz tibia, el polvo, la nota de campana, un sonido, algo para dentro de un rato, el medio de un cuerpo y cuánto creció un poder |

**Los ocho**: el **golpe sagrado** besa la guarda (ahí se prende y espera), entra frío y sale encendido. La **racha devota** son tres, cada uno más hondo, y es acero: no hay luz hasta que el tercero abre del todo. En el **filo del alba** la hoja amanece debajo de sus dos dedos y queda así de 4 a 8 segundos: mientras dura, también sus golpes de siempre arden, y lo que le saca al otro vuelve a él en brasas. En la **embestida** lo que atraviesa se rompe
(`P.rompe` en cada paso), deja las pisadas hundidas, y el que recibe se va contra la pared: si la toca en los siete décimos que siguen, la pared se agrieta. El **corte del sello** deja el palo y el travesaño en el aire, la cruz se le mete adentro y la misma queda en el piso detrás, ardiendo. El **veredicto** entra por la ventana de la orden, que aparece entera y se rompe (se gira sola hacia la cámara, de canto no se leía). Las **espadas votivas** son sus hermanos: por un instante están de pie a su alrededor, cada una con su nombre, y salen, atraviesan
y se clavan. La **sentencia final** calla el mundo, pone la sombra en el piso, del lado contrario a la luz, y cae.

**Crecen** con `crece(hab)`, de 0 a 1 entre el nivel 1 y el 20 (`window.__templeNivel` lo fuerza): tamaño, cuánto tarda en enfriarse, polvo, vidrios, espadas (6 a 10), y hacia el 10 algo nuevo (un haz que cae donde pegó el golpe sagrado y sobre la cruz, la grieta al llegar de la embestida, el tercer tajo que sale tibio). **Voto de acero** hace el rastro más limpio y más largo, **disciplina** la raya del crítico.

**Suena** según en qué pega (carne, hueso, hierro, madera, piedra), y debajo de cada uno de luz va una sola nota de campana, la suya: re, la, fa, la grave, do, y la grande, el re de abajo. Entre todas hacen el acorde de la orden. `mundo.ts` calla lo suyo cuando `__templeSuena` tiene ese poder (tres renglones), y el arma viva de luz no pone su estrella encima (`armas3d_viva.ts`): dos destellos por golpe tapaban al que tiene delante.

**Medido** (en la nube, con la tarjeta de mentira): 150 poderes al azar en modo teléfono sin un error, dos veces (recién aprendidos y a nivel 20). Con diez enemigos, en modo teléfono, la lógica y la escena cuestan de media lo mismo que sin pelear (1,1 a 3,3 ms por cuadro contra 3,0) y al pintar entre nada y un 13 % más. Ninguno arma programas suyos al usarlo (`calienta` pone una cosa de cada una bajo el piso en la carga) y todo cabe en un iPhone (`templario.cjs limites movil 1`). Blanco en pantalla, el peor cuadro: 0,7 % de noche en el Páramo, 1,5 % de día
en las Dunas (la arena sola ya da 0,7) y 3 % en la cripta con sus velas (sola, 1,8). Las marcas, los vidrios y las luces se van solos: a los 50 segundos no queda nada guardado. Ningún sonido termina cortado. `temple.cjs numeros` lo vuelve a medir.

**Lo flojo**: nadie los vio en un iPhone ni con una tarjeta de verdad, y los sonidos no los oyó nadie. **Arreglado el mismo día**: la sentencia pega a los 0,9 s (un renglón en `usarHabilidad`, solo en 3D y solo ella, `__sentenciaVieja` lo de antes): el mundo se calla, la sombra crece en el piso y el que la recibe mira para arriba y se cubre (`ve_venir`). El mismo daño al mismo; si en ese rato se lo llevó otro, cae sobre el que quedó más cerca. Y el corte en el muro es más largo, más hondo, con los labios de piedra fresca, se queda dos minutos y lo que se desprende cae al pie. A campo abierto las votivas se clavan a dieciséis celdas, fuera de la pantalla (en una sala sí se ven). Sus nombres se leen en Fino, en Pixel se adivinan. De día el rastro de oro se
nota menos que de noche. Ningún enemigo lleva un escudo aparte: el corte en hierro va por lo que suena su cuerpo.

## Las auras del templario (1 ene 2027)
Las siete, el juramento y el coro, detrás de `window.__templario3d` (con `window.__aurasViejas`, antes de cargar, no se ven: como hasta ese día). La regla: **un aura no se dibuja, se nota**. Se lee en lo que le hace a lo que ya está, y hasta dónde llega se ve porque ahí deja de pasar. Nada de aros. El daño, el alcance y a quién le toca son de `mundo.ts`.

| Archivo | Qué tiene |
|---|---|
| `mundo3d/auras3d.ts` | La materia. `Campo`: un solo programa (seis texturas) que mira lo que hay en cada punto del cuadro (piso, muro, hierba, cuerpo, metal) y le hace lo suyo. `Zarzas`: la zarza, por tramos que se apoyan en la hondura del cuadro |
| `mundo3d/poderes_templario3d_b.ts` | El guion (`Auras`, una rama de `Temple`): el corazón, a quién toca, qué se oye |
| `hornear/sonido/auras3d.py` | Los 17 sonidos, en 38 tomas (`auras.bin`, `auras_banco.json`) |
| `herramientas/acto3d/auras.cjs` | La prueba: `laminas` (`TOMAS=sola,seis,tarde,mejor`, `SIN=1`, `CLARO=`), `coste`, `azar`, `sonda` (un `JS=` cualquiera) |
| Ganchos | `materia.ts` (`uAura`, `uAuraV` en `vientoEn`: la hierba y las telas del mapa), `fuego.ts` (la lluvia que resbala), `poderes_clase.ts` (se carga con la espada) |

| Aura | Qué le hace al mundo | Cómo |
|---|---|---|
| **Brío** | La hoja está al rojo, del puño a la punta, hondo por el medio y claro en el filo; con cada latido el calor le baja del hombro al puño y de ahí al hierro. Donde pega saltan limaduras encendidas. A los suyos se les enciende el hierro por donde pegan. Los brazos, apenas: con todo el cuerpo encendido se leía «aguanta más» | La hoja la dibuja `Campo`, de la guarda a la punta que se leen de sus huesos, mida lo que mida la que lleve (una espada tiene uno o dos puntos de ancho: lo que se le pinte encima a su malla se pierde). `enciende({ rojo: 1 })` pone su luz, y de día, que la del motor no se nota en la arena, la suma el mismo campo |
| **Vigilia** | Es el único limpio en medio de la mugre: la sangre de la ropa se le borra desde el pecho hacia afuera, el lino queda blanco, un hilo de luz fino le cierra los tajos y un polvo claro le cae encima y se le queda. Si le pegan se ensucia y vuelve a empezar. En el piso, la luz muy baja de una ventana | `uLimpia` en la materia (solo para él), `tajos(falta)`: cada tajo vale un quinto de la vida. **Nada de rojo**: la primera versión traía la sangre de vuelta en hilos y quien la miró creyó que se desangraba |
| **Zarzal** | La zarza de luz vieja camina con él, por el piso y por el muro. Al que le pega se le enreda en el brazo | Cada vara crece por la punta y se seca por la cola. A solas se recoge a la mitad |
| **Firmeza** | Lo que trae el viento (arena, polvo, agua) se abre al llegar a él como el río en una piedra. La lluvia resbala a un paso y hasta donde llega no salpica, la hierba se aquieta. Los golpes frenan antes de llegar y llegan a tiempo | Las hebras siguen la corriente alrededor de un cilindro; el freno solo corre el clip del que pega (`atras`), la lógica no se entera |
| **Brasa santa** | La tierra se tuesta y se raja, la hierba se seca (y queda seca), lo mojado echa vapor y el que se acerca humea antes de arder | `estado.marchita` con fuerza 0,33 |
| **Presteza** | Todo lo que cuelga y el polvo del piso se acuestan hacia donde él va, y pisa hierro | El viento local (`uAuraV`) y las pisadas de `suceso` |
| **Sentencia** | Los enemigos se quedan sin color, como ceniza, y encorvados. Su sombra se estira hacia él y se arrodilla antes que ellos, y el hierro se les raja en una línea fina de luz que cada golpe suyo abre más. Cada uno conserva su contorno, y **el que va a pegar recupera su color, se endereza y lleva el contorno encendido**: que siempre se vea de quién viene | `uBano` (el color que baña un cuerpo; el destello de un golpe y el veneno van antes), `pega`, `encorva` (se suma a su postura) y una figura de perfil entre dos posturas, del tono del piso y no negra |

**Siempre hay una prendida, así que no cansa**: late con su corazón (46 a 96 por minuto), a solas se nota menos de la mitad y no suena, y crece en la pelea (`cuanto`). `fervor_sello` y el corte del sello la avivan, `juramento_renovado` la hace arder un rato: lo dice con su voz («La orden vive en mí», la que ya estaba grabada) y le contesta un acorde bajo. **El coro** (`coro_sellos`) es el rosetón entero, con los doce hermanos de pie en los doce pétalos, que gira por el piso y las paredes. Se abre desde el medio: la luz corre por los plomos que van para afuera, más lejos por un lado que por otro, y detrás de ella se van encendiendo los vidrios (1,25 s; antes se abría con un aro claro y gordo, y Rick no quiere aros). Las voces son voces: a las grabaciones de los ocho hombres del juego se les buscan las vocales que sostienen parejas y se cantan período por período a la nota que les toca (`canta` en `auras3d.py`), re menor, si bemol, do y re.

**El héroe se encuentra siempre**: mientras hay una prendida, su silueta lleva un canto de luz de un punto (`filo` en `Campo`) y de noche un poco de sombra detrás. A pleno sol el canto va también sin aura, porque en la arena se perdía entre los demás. Con la zarza, en el teléfono no, para que siga siendo un solo dibujo.

**Mirado por otros**: tres rondas a ciegas con gente que no sabía nada. En la primera acertó las siete, con dudas en el brío, la vigilia y la sentencia, que se rehicieron. En la última acertó las tres y con más seguridad. Lo que enseñó: el rojo encima de él se lee como que se muere aunque lo esté curando, el cuerpo encendido se lee como armadura y no como fuerza, y una sombra negra con borde claro parece un error.

**Medido** (en la nube, con la tarjeta de mentira): 90 cambios de aura al azar en modo teléfono sin un error, sin dejar nada colgado y sin armar un programa nuevo. Todo cabe en un iPhone (`templario.cjs limites movil 1`, Páramo y Dunas). En modo teléfono y con diez enemigos, pintar el cuadro cuesta lo mismo que sin aura (entre −4 y +4 %), salvo la brasa (+17 %) y el coro (+10 %); la lógica y la escena, de 1,4 a 2,3 ms. En PC el cuadro cuesta entre nada y un 16 % más: la vigilia nada, el coro y la presteza 4, la firmeza 6, la zarza 9, el brío 11, la sentencia 13 y la brasa 16. Blanco en pantalla, el peor cuadro: 1,2 % en las Dunas (la arena sola da 0,7 a 0,8), 0,6 % en la cripta y 0,3 % en el Páramo. Cuánto se despega el héroe con seis enemigos encima (`claridad.cjs`, medido antes de los últimos retoques): de noche en el Páramo, 38,7 sin aura y con cada una brio +4,1, vigilia +5,6, zarzal -2,1, firmeza -3,3, brasa -9,0, presteza -1,9, sentencia +0,0; de día en las Dunas, 24,4 sin aura y con cada una brio +0,2, vigilia +1,2, zarzal -2,1, firmeza -1,8, brasa +0,2, presteza -0,7, sentencia -1,7.

**Lo flojo**: nadie las vio moverse en un iPhone ni con una tarjeta de verdad, y nadie oyó los sonidos ni el coro. En las Dunas el templario se sigue despegando menos que la arcanista (22,8 contra 42 en `claridad.cjs`): es tan claro como la arena. El filo claro con la línea oscura por fuera ayuda al ojo pero no mueve ese número. De noche la brasa es la que menos lo despega (9 puntos menos que sin aura en el Páramo): le aclara el fondo con las grietas. La trama de puntitos en el borde de las sombras sobre la arena no es de las auras: es el acabado de píxel (`luz.ts`, `uTramaK`, 26 escalones de luz). Nadie más en el juego lleva un aura todavía, así que lo de los aliados y los enemigos con una no está hecho.

## La fe del templario (2 ene 2027, tercera pasada: que el vidrio sea un cuerpo)
Quien miró las láminas sin saber nada dijo que el vitral era lo mejor del conjunto y que el vidrio «es una calcomanía que mira a la cámara». La identidad quedó igual. Cambió cómo está hecho. `window.__feCalcomania` antes de cargar vuelve a la segunda pasada (vive entera en `poderes_templario3d_c_calcomania.ts` y `fe3d_calcomania.ts` y solo se baja si se pide), y `__fePalida` a la primera, como antes. El daño, el alcance y a quién le toca siguen siendo de `mundo.ts`.

**Lo que se aprendió, para cualquier poder:**
1. **El vidrio es una losa.** Cada vidrio del dibujo tiene frente, espalda y canto (`geoVidriera`), se pone en el mundo y se gira lo justo para que se lea. Al romperse, cada uno sale, da vueltas, cae, rebota y se acuesta, todo en la tarjeta (`CAE`): cero cuentas por cuadro en el procesador.
2. **Lo mágico es la luz que tira.** `Vitrazos`: de cada punto del cuadro se vuelve por la luz hasta la ventana y se mira qué vidrio atravesó. Pinta el piso con su relieve y a los cuerpos, y lo que está en el medio hace sombra (un paseo corto por la hondura del cuadro).
3. **El blanco es calor.** `Rayos.nucleo`: brilla y se va en una décima, sin borde. Con el plomo al lado parecía papel.
4. **De día el plomo salía mordido por el aire que tiembla** (`amb.calor`, las Dunas), no por ser fino. Mientras haya vidrio a la vista el aire se queda quieto (`calma`), y el plomo mide dos puntos o más por cuenta (`fwidth`).
5. **Un haz se pinta por celdas, no por uv**: en un trapecio angosto arriba y ancho abajo las rayas se quebraban en la diagonal.
6. **Lo que se ve de canto no se ve**: la hoja que da al enemigo queda de perfil cuando él está al costado. Cada hoja se gira hacia la pantalla, una más y la otra menos, como un biombo.

| Archivo | Qué tiene |
|---|---|
| `mundo3d/vidriera3d.ts` | **Nuevo, sirve para cualquier clase.** `Hojas` (vidrieras con cuerpo: la hoja de la égida, los tres vidrios de la saeta y la ventana de la orden), `Vitrazos` (lo que tiran) y `Rayos` (la columna del cielo, el haz parejo, la hoja que se afina, lo oscuro de arriba y el núcleo) |
| `mundo3d/fe3d.ts` | `Cosas` (el mazo de cabeza cuadrada con su contorno, las velas, la campana cortada en 23 pedazos, el badajo y las cadenas), `Golpes` (la estrella, que ahora es solo de la saeta, y la luz de cada vidrio clavado), `Estelas` (el fuego que dejan su arma y el mazo), `Lunas` (el tajo y el escudo que se cuajan en vidrio, y la ventana puesta en el escudo), `Cielo` (la luz de las siete ventanas en el piso) y `Claridad` |
| `mundo3d/poderes_templario3d_c.ts` | El guion de los siete |
| `mundo3d/vuelco3d.ts` | `espera` (el cuadro quieto antes de salir volando) y cuánto tarda el que arrastra los pies |
| `mundo3d/mente_ve3d.ts` | El gesto `atras`: se tapa con el antebrazo y da un paso atrás, un pie y después el otro |
| `hornear/sonido/fe3d.py` | Tres nuevos: `fe_yunque`, `fe_bronce_cae` y `fe_vela` |

| Poder | Qué se ve ahora |
|---|---|
| **Su ataque de siempre** | El tajo que se ve (`corta` y `taja`, en `poderes_templario3d_c.ts`; la materia es `Estelas` y `Lunas`, en `fe3d.ts`). La estela es el fuego de su arma por donde pasó de verdad, cuadro por cuadro: alma clara, canto de brasa, todo en hebras, 0,20 s (0,13 en los rápidos). Con un arma común es oro sucio; con una viva, el color de su elemento (`TONOS`), y entonces el arma viva no deja la suya (`suTajo`, que se lo pregunta `armas3d_viva.ts`). Con maza o hacha la deja la cabeza. De día la brasa va oscura: el dorado sobre la arena no se leía. El que remata (crítico o muerte, a lo sumo uno cada 1,2 s) pega con más luz: un cuadro de blanco, la misma cinta más ancha, y esa luz queda atrás de una media luna de vitral, miel y rubí con el cobalto en uno de cada cinco y nunca en la punta, siempre por detrás de los dos (todo cuerpo la tapa, por el tipo de su punto en el cuadro); a la décima se quiebra, cada pedazo con su luz adentro. Al segundo tajo la cuenta le cae cinco centésimas después (`atacar_2 tarde`, en `templario3d.ts`): así en el golpe ya se le ve el arco. `__cadenaFija` en 0, 1 o 2 deja uno solo. Al que recibe se le prende solo el filo del lado del golpe (`filan`): el baño de blanco de cuerpo entero que pone el juego en cada golpe (`uBano`, en `actores.ts`) en los suyos casi no va, que cada vez cansaba |
| **Embate de escudo** | **Cuarta mano** (`__feTercera` antes de cargar vuelve a la tercera, en sus tres archivos `_tercera.ts`, que solo se bajan si se piden). Pega el escudo, y el golpe se ve antes que el efecto: el hombro se carga para atrás, el escudo sale de canto y le entra con el centro. Es un gesto nuevo (`embate`, escrito en `heroe_templario_poderes.py` y horneado suelto con `suelta_clip.py` en `embate_gesto.ts`, 33 KB: por un movimiento no se vuelve a bajar el cuerpo, que pesa 5,9 MB). Al tocar, un cuadro quieto, el canto del hierro al rojo blanco y chispas para adelante. El otro se dobla sobre las tablas y se va para atrás arrastrando los pies (`desE`, en `desliza`), con sus dos surcos, el polvo en abanico a ras de piso y la cruz de la orden encendida en el pecho un tercio de segundo. El que remata hace del escudo entero una ventana (`Lunas.escudo`), los campos en rubí, la cruz clara y la luz atrás, que se quiebra encima del que vuela |
| **Mazo** | **Cuarta mano**, en `mazo3d.ts`: bronce oscuro con el filo de luz en los cantos y una sola ventana, en la cara que pega, con luz, sombra y lluvia de verdad. Se arma detrás de él, con la cabeza apoyada en el piso, y lo revolea: el mango apunta siempre a su mano y, cuando se aleja, lo ata un hilo de luz. La ventana deja el mismo fuego en hebras que su espada. Sube despacio y cae acelerando, de canto, inclinado, con el mango a la vista, y se hunde un palmo (de cabeza parecía un barril). Cada mazazo es primero la raja, que sale de él para donde iba el golpe, encendida un instante y después negra (`mazazo`, en `vidriera3d.ts`), y recién después el polvo, a ras de piso. Al que encuentra lo lleva doblado en la cara una décima y lo suelta (`lleva` y `dobla` en `vuelco3d.ts`, sirven para cualquier golpe de cualquier clase). Al final se clava de cabeza y se desarma por piezas |
| **Saeta** | Una ventana de tres vidrios, recostada, entre él y el otro. La luz entra blanca, la ventana se rompe y del otro lado salen **cuatro hilos finos, uno de cada color, que se trenzan detrás de la punta** y se mueren desde atrás en un cuarto de segundo (`RAYO.trenza`, en `vidriera3d.ts`: cada trecho cuenta su edad desde que la punta pasó por ahí, a 13 celdas por segundo, así que no hace falta guardar por dónde fue). Antes eran tres franjas gordas desde sus pies hasta la punta durante más de un segundo, y parecían un arcoíris pintado. Por la espalda del que recibe salen los tres colores en hilos sueltos (`hebra`), y la luz de la ventana en el piso es un fogonazo de un cuarto de segundo. La única estrella |
| **Campana** | Cinco ventanas limpias, cuatro cadenas que se pierden arriba en lo oscuro. Al cuarto de segundo se raja con la luz saliéndole por las rajas, y a los 0,44 se quiebra en 23 pedazos de bronce que caen, suenan y se quedan en el piso. El badajo cae a plomo |
| **Rezo** | Detrás de él se para la ventana de la orden sobre la línea del piso. La luz baja hasta él: la sangre se le borra del yelmo a los pies. Los de cerca se tapan y dan un paso atrás. Quedan velas, que se apagan de a una |
| **Égida** | **Cuarta mano** (2 ene 2027, Rick con una foto: «queda cómo un escudo en el suelo, ¿es así?». Las puntas de las hojas quedaban clavadas en el piso todo lo que dura, medio minuto o más). El cerco de cinco ventanas se levanta como antes, dura un segundo y **se cierra sobre él: las cinco suben, se achican y se meten en su escudo** (`escuda`, en `poderes_templario3d_c.ts`). El escudo queda hecho ventana, con la cruz de miel, el cobalto arriba y el rubí abajo, encendido por dentro y latiendo apenas, y **la ventana tira su luz en el piso** (`alumbraPiso`, clase 5 de `Vitrazos`): una mancha chica y sin borde, seis paños salteados de rubí, miel y cobalto con la sombra de sus plomos, del lado en que lleva el escudo. Va con él, tiembla apenas, se aviva cuando le pegan y tiñe el pasto, la piedra y al que la pise. Si le fuera a caer detrás del cuerpo se corre para el costado del escudo, o para adelante: de espaldas también se sabe que está protegido. Esos son los dos signos mientras dura, y se van con él: en el piso no queda nada suyo. La ventana se corta a la medida del escudo que lleve: `formaEsc` mide su malla una vez (el contorno y cuánto sale la panza) y `Lunas.enEscudo`, en `fe3d.ts`, la arma por encima de las tablas, así que sirve para el cometa, la torre, la rodela o el que venga. Cuando le pegan, **del lado del que pega se levanta un paño de esa ventana** (`para3`, a lo sumo tres a la vez), recibe con un destello, se quiebra, y las astillas le van al que pegó, que se encoge con dos cortes en el cuerpo (`escupe`): son las espinas del poder. Al que tira de lejos no le llegan. Al final una raja de luz cruza el escudo de arriba abajo, el vidrio se apaga y vuelve a ser de hierro (`apagaEscudo`). Con la égida puesta no sale la muralla de fe: el que para es el vidrio |
| **Cielo** | **Cuarta mano** (2 ene 2027, Rick jugando en su teléfono: «el plato de arriba se ve no bien diseñado en la perspectiva del juego». La rosa miraba a la cámara, redonda, pegada como una calcomanía). Arriba ya no hay nada: **la ventana no se ve, se ve la luz que tira**. Cada columna baja de más allá del borde de la pantalla, todas con la misma inclinación (`BAJA`), con cuerpo y polvo adentro y un color cada una (`RAYO.columna`, en `vidriera3d.ts`), y enciende en el piso la ojiva alargada de su ventana, acostada en la perspectiva del mundo, con la punta para afuera, el parteluz y los plomos en sombra y el borde blando (`F_CIELO`, en `fe3d.ts`). Son siete (`VENTANAS`) alrededor de él; a cada columna le toca la más cercana de las que faltan, y las de más caen sobre la que tengan cerca (`reparte`). Con la última arden las siete juntas un instante y a los tres segundos no queda nada. Es luz, no un vidrio: en el pasto la mancha se dibuja como si cayera en el piso de abajo y tiñe las hojas que tiene encima (contando la altura de cada hoja, la forma se deshacía); los cuerpos toman el color de la ventana que pisan (`filan` les saca el baño blanco del juego); y de día primero oscurece la arena y después la pinta, que si no el rojo salía salmón. Al que le cae no lo tira por el aire: se arrodilla tapándose y echa humo, y el jefe da vuelta la cara. Su espada ya no deja estela ahí: sobre la cabeza también parecía un plato |

**Medido** (en la nube, con la tarjeta de mentira): 270 poderes de la fe al azar en modo teléfono sin un error (140 en el Páramo, 100 en las Dunas y 30 en la cripta), y 14 con `__fePalida`. `templario.cjs limites movil 1`: todo cabe, lo suyo no pasa de seis texturas ni de diez atributos. Pintar el cuadro en modo teléfono, con diez enemigos y la de ayer corriendo al lado para que la máquina llena le pese igual a las dos: 622 milésimas de media contra 636 (cuatro vueltas, y entre una y otra hay un 10 % de ruido). La lógica y la escena, 4,6 por cuadro contra 5,1. Ninguno arma programas al usarlo. `temple.cjs vuelos`: el del escudo sale 4,6 celdas y el pecho le llega a 3,4 (antes 3,7 y 3,2); el del mazo 3,2 (antes 1,8) y queda en el piso hasta los 2,3 segundos (antes 1,4), así que se lo ve caído mientras el martillo sigue su vuelta.

**Medido otra vez** (2 ene, con el cielo, el Coro, la égida y la saeta como quedaron, en modo teléfono): 140 poderes al azar sin un error, 90 en el Páramo y 50 en las Dunas. Todo cabe en un iPhone. Pintar el cuadro con diez enemigos, dos vueltas contra `__feTercera`: el cielo 434 milésimas contra 464, la égida 446 contra 442 y la saeta 463 contra 445, con un 7 % de ruido entre vueltas. La lógica y la escena: el cielo 3,5 contra 5,9 y la égida 1,8 contra 2,2. Tener la égida puesta cuesta 0,1 por cuadro o menos, y con diez enemigos encima hasta 0,9 más que la de antes, por los paños. Ninguno arma programas al usarlo.

**Cómo se sacan las láminas** para comparar con las de ayer: los mismos momentos y los mismos enemigos, `temple.cjs laminas` con `SEIS=1 COLS=3 CLARO=1 FINO=2 NIVEL=0.6 REC='[95,25,450,290]'`, de noche en el Páramo y de día en las Dunas. El embate puede fallar (es un golpe, tiene su azar): si en la lista de sonidos no está `fe_escudazo`, no pegó y hay que repetirla.

**Lo flojo**: nadie los vio moverse en un iPhone ni con una tarjeta de verdad, y nadie oyó los tres sonidos nuevos. La luz que tira el escudo de la égida es chica a propósito: con cuatro enemigos parados encima casi no se ve. Los pedazos de la campana caen sobre un piso parejo, a la altura de sus pies: en una escalera o una ladera alguno puede quedar en el aire. Que se enderece al final del rezo es el gesto de siempre. Bajo techo y en el agua se probó que no falle, no se miró.

## La fe del templario (1 ene 2027, segunda pasada: que dé gusto usarla). Es la que vuelve con `__feCalcomania`
La tercera rama del templario en 3D (con `window.__feVieja`, antes de cargar, no se ve; con `window.__fePalida`, también antes, vuelve la primera pasada, la de la mañana, que vive entera en `poderes_templario3d_c_palida.ts` y `fe3d_palida.ts` y solo se baja si se pide). Las ideas son las mismas. Lo que cambió es que pega. El daño, el alcance y a quién le toca son de `mundo.ts`.

**Cuatro reglas para los siete** (sirven para cualquier poder):
1. **El cuadro en que pega manda**: blanco corto adentro, plomo alrededor, color afuera. Un cuadro o dos, y se va.
2. **Su color es el vitral**: cobalto, rubí y ámbar. Por qué salía dorado pálido: la curva de la imagen levanta lo bajo, y un rojo con un décimo de verde ya es salmón. Los colores van casi puros (`COBALTO` es 0,010 0,048 1,05) y el blanco no pasa de 1,1, que más arriba lo come el resplandor.
3. **El que lo recibe se entera**, según lo que pese (`Vuelcos.peso`): el liviano vuela dando la vuelta, el grande se dobla y arrastra los pies, el jefe lo acusa sin moverse del sitio.
4. **Deja huella**: surco, redondel quemado con la brasa en las rajas, vidrios clavados con su luz de color en el piso.
Y a él nunca lo tapan: donde está él, las estrellas, las columnas y la égida se ven a través (`ver` en `F_GOLPE`).

| Archivo | Qué tiene |
|---|---|
| `mundo3d/fe3d.ts` | La materia. `Cosas` (mazo, campana con su badajo, flores, sillares, vidrios sueltos), `Golpes` (la estrella de vidrio, con la cruz o en el piso, la ventana de la orden, las columnas y la égida: se piden por su `GOLPE`), `Estelas`, `Rayos`, `Cielo` (aparta el mundo y abre el hueco, con la ventana caída en el piso), `Claridad` (lo que le sube por el cuerpo) y `Esquirlas` (los vidrios que saltan y se clavan) |
| `mundo3d/vuelco3d.ts` | **Nuevo, para cualquier clase.** El muñeco de los que mueren puesto en un vivo: `lanza` (vuela, gira, cae, espera a que se le pase el aturdido y se para hasta calzar con lo que hace), `clava` (el pecho de un tirón contra algo) y `arrastra` (los grandes). Si el otro ya está por pegar, se para antes. La lógica no se entera |
| `mundo3d/poderes_templario3d_c.ts` | El guion. Lo que comparten: `bate` (al que recibe), `vidrios`, `chispa`, `polvareda`, `terrones`, `contraMuro`, `aparta` |
| `mundo3d/vitral3d.ts` | Se le sumó la marca `quemado` |
| `mundo3d/mente_ve3d.ts`, `materia.ts` (`uOlaV`) | Los gestos y la ráfaga, como estaban |
| `hornear/sonido/fe3d.py` | Los sonidos. Los que pegan llevan ahora un golpe de 25 a 35 Hz debajo. Nuevos: `fe_estalla`, `fe_clava` y `fe_cae` |
| `herramientas/acto3d/temple.cjs` | La misma prueba. Nuevo: `QUIEN` (qué enemigos, aunque sean de otra tierra), `FINO=2` (como en un PC) y `EV` (que le peguen o se le acabe la égida en medio de una lámina) |

| Poder | Qué se ve |
|---|---|
| **Embate de escudo** | La cruz del escudo revienta en vidriera en el choque, blanca y después rubí. El otro sale dando la vuelta entre vidrios y polvo, y queda el surco. Contra una pared la raja y suelta piedra (`contraMuro`). La abolladura y la cruz en el pecho, como estaban |
| **Saeta de fe** | La rendija es una raya parada. El rayo va entero, blanco adentro y emplomado, con cobalto de un lado y ámbar del otro, y se rompe cuando ya pegó. Del que lo recibe sale partido en los tres colores, y una lanza de vidrio lo clava contra la pared o contra el piso. Los de atrás se tapan los ojos |
| **Mazo de la vigilia** | El doble de grande, gira entero alrededor de su medio y lo que barre la cabeza queda colgado media vuelta hecho vidriera. Saca de lado al que toca. Desde el nivel 9 lo acompañan dos chicos (se ven, no pegan). Al acabar se va a un costado, se clava de cabeza y quema la tierra |
| **Campana de penitencia** | La campana entera sobre él, con sus ventanas: se arma mientras sube el arma, colgada de su yugo y su cadena, el badajo le pega en el labio, el mundo se aparta un cuarto de segundo, queda medio segundo de bronce y se deshace de abajo para arriba en la ola de antes. Los livianos vuelan de espaldas, los grandes caen de rodillas |
| **Rezo de alivio** | Se lo ve ensangrentado. Una raya blanca le sube de la rodilla al yelmo: arriba sigue la sangre, abajo ya está sano. Detrás, de pie, la ventana de la orden se prende a la misma altura. Las flores salen de colores |
| **Égida del alba** | Un solo escudo de vidriera, cobalto con la cruz clara, que se monta vidrio por vidrio. Cada golpe enciende donde pega y lo raja, el que pegó rebota, al segundo se le caen vidrios y a los 2,6 s vuelven. Cuando se acaba (o él cae) estalla y los vidrios se clavan en el piso |
| **Cielo abierto** | Se oscurece de golpe (de día también), se abre, y la ventana entera de la orden cae en el piso. Las columnas bajan de canto duro, una tras otra, cada una con su golpe, su redondel quemado y la tierra que salta. A los que agarran los levanta |
| **Bendición, muralla de fe, gracia del mártir** | Como estaban: la cruz del escudo arde al parar, tres hiladas de piedra cuando aguanta, y la lámpara y la espada de un hermano cuando debería caerse |

**Suena** con su golpe: los que pegan llevan debajo uno de 25 a 35 Hz (escudo, saeta, mazo, campana y columnas), y los vidrios encima. Las notas son las que le faltaban al acorde de la orden: el escudo un sol, la saeta un mi, el mazo un re de bronce que sube cuando viene hacia la pantalla y baja cuando se va, la campana un sol hondo, el rezo tres notas que suben, la égida un si bemol, y cada columna del cielo una de la escala.

**Crecen** con `crece(hab)` como los de la espada, y responden al agua y a la lluvia: el escudo la tira en abanico, la égida la hace saltar, el mazo echa vapor, la campana la aparta y en el hueco del cielo no llueve. En el teléfono van la mitad de vidrios y chispas y el mismo golpe.

**Cuánto se mueven** (`temple.cjs vuelos`, a nivel 12): el del escudo sale 3,7 celdas y el pecho le llega a 3,2; la campana los tira 1,8 y a 3,3; el mazo los saca 1,8 de costado; la saeta los clava a 2,5; las columnas los suben a 4,3. El grande (un carcelero) se corre entre 0,7 y 1,1 arrastrando los pies. Están de pie otra vez entre 1,4 y 2 segundos. Un humano parado tiene el pecho a 2,4 celdas. Salen rápido y el aire los frena (`lejos`), porque después tienen que volver a donde los tiene la lógica: sin eso el del escudo se iba a ocho celdas y volvía patinando. Los que agarra una columna tras otra no pasan de 4,6.

**Medido** (en la nube, con la tarjeta de mentira): 200 poderes de la fe al azar en modo teléfono sin un error (160 en el Páramo y 40 en las Dunas; 40 de ellos recién aprendidos), y 30 con `__fePalida`. Todo cabe en un iPhone (`templario.cjs limites movil 1`: lo suyo no pasa de seis texturas). Blanco en pantalla, el peor cuadro de cada uno, a nivel 20: de noche 5,0 % el cielo y 2,0 % la égida, los demás menos de 1,7. De día 3,6 % el cielo y los demás menos de 1,8 (la arena sola da 1,4). En la cripta, 5,7 el cielo y menos de 3,8 los demás (sola da 1,8). Pintar el cuadro cuesta, en modo teléfono y con diez enemigos, un 26 % más de media que sin poder, contra un 23 % de la primera pasada medida en la misma tanda: lo mismo, con la máquina llena. La lógica y la escena suben de 2 a 5 ms por cuadro en el cielo y a 7 en la campana, con los diez por el aire a la vez. Ninguno arma programas al usarlo.

**Lo que corrigieron las láminas**: la estrella de pétalos parecía una hoja de planta (ahora son pedazos de vidrio con el borde cortado derecho). El blanco a 1,7 lo comía el resplandor. Los colores parejos parecían plástico: el vidrio lleva vetas, burbujas y mugre contra el plomo (`VIDR`), y el bronce tres tonos, verdín y cantos gastados. La cruz lisa parecía una calcomanía: tiene canto, perspectiva y se rompe por vidrios. La campana flotaba: cuelga de su yugo y su cadena, que se pierden en lo alto. El mazo terminaba la vuelta encima de él y no se veía caer: se va a donde no haya nadie. Y en las Dunas el aire que tiembla por el calor partía en dientes el canto de las columnas: mientras el cielo está abierto, se queda quieto.

**Lo flojo**: nadie los vio moverse en un iPhone ni con una tarjeta de verdad, y nadie oyó los sonidos. En el pasto alto las marcas del piso se ven poco (la hierba se muere alrededor, pero tapa): los quemados y los surcos se leen en piedra, tierra y arena. Al que no quedó aturdido la lógica lo puede mover mientras su cuerpo está en el aire, así que al pararse se corre hasta una celda. Los gestos del templario son los de antes: esto es lo que sale de ellos.

## El berserker (2 ene 2027): el cuerpo, el traje y el hacha
El sexto. Desde su estreno está por omisión y `window.__sinBerserker3d`, **antes** de que cargue la página, lo quita (la leen `heroes3d.ts`, `fichas.ts`, `poderes_clase.ts`, `elige3d.ts` y `mapas/fogata.ts` al abrir). La primera parte fue el cuerpo, el traje, `quieto`, `caminar` y `correr`. La segunda, todos los demás movimientos (ver «Todos los movimientos del berserker», abajo): ninguno es prestado.

| Archivo | Qué tiene |
|---|---|
| `cuerpos/heroe_berserker.py` | El cuerpo en masas, armarlo todo (`armar`, 35 s), la ficha, `escribe`. `PRUEBA=1` lo escribe en la carpeta temporal |
| `cuerpos/heroe_berserker_cara.py` | La cabeza en milímetros: la cara, los ojos, la ceja, la barba, el bigote, la melena, las trenzas con sus anillas de plomo y los tres dedos de ceniza de la frente |
| `cuerpos/heroe_berserker_piel.py` | Todo lo que es pelo: `mechones`, `peina`, `pelusa` (los tres niveles), `borde` (un ribete de piel por una línea) y la piel de lobo |
| `cuerpos/heroe_berserker_traje.py` | El casco, el peto con sus cordones, las correas y los colmillos, la falda de tiras, el cinto y lo que cuelga, los brazos, los nudos, las muñequeras, las botas y el hacha |
| `cuerpos/heroe_berserker_clips.py` | `Oso` (lo que sabe hacer con el hacha), estar, andar y correr. Lo demás, en `_hacha.py`, `_furia.py`, `_vida.py` y `_voz.py` |
| `mundo3d/pelaje_glsl.ts` (`PELAJE == 3`) | El pelo largo hebra por hebra, y de cerca el cuero cuarteado, la lana y los poros de la piel. Solo lo lleva él |
| `berserker.cjs` | `cuerpo`, `cara`, `seis`, `rumbos`, `manos`, `parado`, `hierve`, `huesos`, `limites`, y `claridad`, `pies` y `junto` de `cazadora.cjs` con él. Varias separadas por comas salen de una sola página: con la máquina cargada, abrirla es lo que más tarda |

**Quién es y por qué lleva lo que lleva.** Salió del norte con siete barcos y llegó uno. No está enojado: está de luto. El traje es el de su hoja. Lo que se le sumó cuenta eso mismo:
- **Los nudos azules de los brazos son cabos de barco tejidos** (uno pasa por arriba y el otro por abajo, de verdad). En el brazo derecho la trenza da toda la vuelta. En el izquierdo le falta cerrar: es la suya. En el hombro, la proa enroscada. Encima, las cicatrices: un tajo largo, los dientes de algo que no lo soltaba y las quemaduras de soga.
- **Tres dedos de ceniza en la frente**, del lado de adentro del casco. Se ven solo cuando se lo quita.
- **El cuerno de su clan**, colgado del cinto atrás a su izquierda (`cuelga_cuerno`): es lo que sopla cuando grita. Los gritos tienen de dónde salir.
- El paño rojo de adelante fue una vela. Las anillas de plomo de las trenzas, una por cada hijo.

**El pelo no es una masa pintada.** Son mechones: hojas de dos o tres tramos que nacen oscuras y terminan claras, regadas con distancia pareja (`siembra`) y **peinadas sobre lo que tienen debajo** (`peina`: cada una sigue la superficie paso a paso. Derechas, en lo hundido se metían adentro y quedaban calvas). Jugando son pocas y anchas, de cerca muchas y finas. La tarjeta las parte en hebras:
- Cada punto lleva a qué lado de su mechón está (`mat.y`, hasta 0,20), a qué altura (`mat.w`, hasta 0,05) y el número de su mechón (la zona, 32 a 190). La parte 12 (`PELO`) es la marca. Con eso cada hebra termina donde quiere y no se ve que es una hoja. Sin texturas. Lo que no cabe en un punto del dibujo se apaga.
- **Sirve para cualquier cuerpo**: `pelusa` o `borde` en el taller y `pelaje: 3` en `cuerpo.ts`. Donde no está el programa (la losa del inventario) el mechón se ve entero.
- Lo mojado le cae como a todos. La nieve no: la de siempre mira si el punto da para arriba, y una hebra nunca da. Acá se junta en la punta de los mechones de los hombros y el lomo, y si se queda quieto, en la barba.
- Lo que salió mal antes de salir bien: con la punta muy clara y la raíz negra son plumas, anchos son hojas de laurel, parados son púas. Lo que los volvió pelo fue: angostos, acostados, encimados, y el claro solo en el último tercio.

**Cuánto pesa**: con lo suyo puesto, 20.200 triángulos el de jugar, 5.500 el liviano y 47.200 el de cerca (dos mil por encima del contrato: es la piel). 77 huesos. 3,3 MB con sus dieciséis movimientos.

**De cerca, lo que no es pelo también tiene materia** (el mismo programa, sin texturas): el cuero se cuartea y se pela, la lana se ve hilada y sucia a lo largo, la piel tiene poros. Cada cosa se reconoce por su `mat` y se apaga sola cuando no cabe.

**La claridad**, medida con `berserker.cjs claridad` contra la arcanista: en el Páramo de noche 97,4 contra 87,5 (1,11), en la nieve 59,4 contra 50,6 (1,17) y en las Dunas 93,1 contra 92,9 (1,00). Lo sacan del fondo la piel y los brazos: el cuero y la lana son medios a propósito. En la nieve se recorta por lo oscuro de la falda y las botas.

**Lo medido jugando**: el pie que pisa se corre 0,04 celdas por segundo al andar (va a 3,7) y 0,14 al correr (va a 5,9). Dos minutos de andar, correr, girar y pegar al azar: cero errores, cero huesos locos, y la barba se aparta a lo sumo 55 grados de la vertical (quieta está a 28: le cae hacia adelante). El pelo no hierve: de un cuadro al otro el dibujo cambia 1,7 parado y 10,3 andando (la cazadora 2,1 y 10,7, la arcanista 2,9 y 8,7).

**Lo flojo** del cuerpo (dicho por quien lo hizo): de cerca, a un metro, en el hombro todavía se adivina que un mechón es una hoja. (El paño rojo que se inflaba sobre la rodilla quedó arreglado con el ropero.) Parado en la nevada la nieve se le junta entera en la punta de las botas y parecen zapatos blancos (es la regla de todos los cuerpos). Nadie lo vio en un iPhone ni con tarjeta.

### Lo que tiene que saber quien haga los movimientos
- **Huesos suyos**: `arma` (en `hand_r`, el origen en el medio del puño, Y hacia el hierro, Z hacia el filo), `quijada`, `parpado`, `ojo_l`, `ojo_r`, `cuelga_barba_1..3` (de la quijada: la barba va con la boca), `pelo_trenza_l_1..2` y `_r_`, `cuelga_panza_1` (en `spine_01`: la panza, la hebilla y las correas bajan un tiempo después que él), `cuelga_huesos_1`, `cuelga_cuchillo_1`, `cuelga_cuerno_1`, la falda (`tela_falda_a..h`) y la piel (`tela_capa_a..c`). Todos los `cuelga_` y `pelo_` son resortes: se mueven solos en el juego, no hay que animarlos. Quedan tres huesos libres.
- **El hacha**: el pomo a -0,215 m del medio del puño, el hierro a 0,795, el filo de 0,455 a 0,900 a lo largo del mango y 0,24 m hacia afuera. `Z.hacha(m, lugar, hierro, filo, codo, aprieta)` en una mano, `Z.dos(m, lugar, hierro, filo, sep)` en las dos (`sep`: a cuánto va la izquierda por el mango, positivo hacia el hierro). La muñeca no se quiebra: el mango se acuesta en la mano.
- **Al correr va firme** (Rick, 2 de enero, por el templario): `Z.cruza(m)` la pega al pecho con las dos manos y el hierro arriba (`CRUZADA`, en el marco de `spine_03`). Se mueve lo que se mueva el pecho y nada más. Medido: cero respecto del hueso. Para arrancar y frenar hay que pasar por ahí.
- **Parado apoya el hierro en el piso** al lado del pie derecho: se parte de la punta y se va hacia atrás (ver `quieto`), así lo que se mueve es él y no el hacha. Andando lo arrastra: el hierro va de 7 a 13 cm del piso.
- **El cuerpo**: los brazos no llegan a cerrarse (la mano cuelga a 0,49 m del medio, no a 0,30). Los lugares salen de `p.w(...)` y `p.J(...)`, nunca de números sueltos. 1,88 m y 1,95 con el casco, piernas un 5 % más cortas que las del maniquí.
- **En qué cuadro cae cada pie** (segundos). `caminar` (2,51 s, 30 por segundo, dos pasos dobles que no son iguales): `pie_r` 0,01 (cuadro 0), `pie_l` 0,625 (19), `pie_dr` 1,25 (37), `pie_dl` 1,885 (57). El peso termina de pasar 0,36 s después de cada uno y los hombros contestan a los 0,16. `correr` (0,70 s, 40 por segundo): `pie_r` 0,01 (0) y `pie_l` 0,35 (14).
- **La tela de un clip en bucle**: su fila en `TELA`. En la piel (`capa`) manda `forma` (24 al andar, 30 al correr): con menos volaba como una bandera, y una piel de lobo mojada pesa ocho kilos. La falda son tiras: `SUELTAS` dice por dónde se abre, y adelante se abre a los dos lados del paño rojo y no por el medio, o las dos rodillas lo inflan.
- **Qué lleva encima que suene** (para quien haga sus pasos, en el sitio de `cota_suena.ts`): nada de metal salvo la hebilla y los remaches. Cuero grueso que cruje en la cintura cuando pasa el peso, piel mojada que golpea contra la espalda (blando, medio tiempo tarde), dos huesos y un diente que se golpean en la cadera derecha (seco, chico), el cuerno que pega hueco contra la falda, la suela de piel que aplasta en vez de taconear, y el hierro del hacha que de a ratos raspa una piedra. Y él: resopla por la nariz.
- **Para el ropero**: el casco va en el grupo `pelo` (con cualquier otro se va) y debajo queda `pelo_bajo`, el pelo echado para atrás con la ceniza. La melena, la barba y las trenzas están siempre (grupo 0). Un yelmo cerrado va a tener que tapar la barba o dejarla salir por abajo. La corona y la máscara piden `pelo_bajo` (`ropa3d.ts` ya lo sabe). La capa del ropero tiene su propio molde (ver «Su ropero»).
- **Le falta** (las tablas por clase, igual que dice la sección del templario): `MODO`, `DIBUJOS`, `CLASE`, `SALIDA`, `P`, `ROPA`, los efectos de sus poderes y su voz (`EMPUNAN` ya está). Su sitio en la fogata, en «Su ropero».

### Todos los movimientos del berserker (2 ene 2027)
Ninguno es prestado: 53, 118 segundos, 5,4 MB el archivo. Un oso de luto: primero la cadera, después los hombros, al final lo que cuelga. Él no levanta el hacha: la deja caer y la aprovecha.

| Archivo | Qué tiene |
|---|---|
| `cuerpos/heroe_berserker_hacha.py` | `Hachazo` (un movimiento, parte por parte), la cadena y la pareja rápida. `capsulas` y `saca`: el cuerpo en cápsulas, y el hacha entera que se corre sola lo justo para no atravesarlo y para que las dos manos lleguen |
| `cuerpos/heroe_berserker_furia.py` | `hace` (un movimiento de la guardia a la guardia) y los poderes que salen del hacha: furia y sangre |
| `cuerpos/heroe_berserker_vida.py`, `_voz.py` | Esperar, recibir, caer. Los gritos, el portal, la fogata, cuando lo eligen, y `torbellino` y `torrente_corre`, que llevan los pies en el juego |
| `cuerpos/heroe_berserker_mide.py` | Los números de cada movimiento sin dibujar nada: lo que resbalan los pies, el filo contra su camino, la muñeca, lo más bajo del hierro y a cuánto pasa el hacha de cada parte |
| `mundo3d/berserker_mango.ts` | Su guardia con las dos manos, `LADO_OSO` (para dónde manda al que recibe cada golpe) y `DE_MANGO`. **No importa nada del mundo a propósito**: lo leen `guardia_cuerpo.ts`, `templario3d.ts` y `armas3d.ts`, y cuando estaba junto con lo otro cerraba un círculo y no abría el banco de nadie (`circulos.py` no lo marcaba) |
| `mundo3d/berserker3d.ts` | El remolino y la carga, pie por pie, y el cuerno que deja de colgar cuando lo sopla |
| `mundo3d/gestos_berserker.ts` | Lo que suena y salta en cada momento |

- **La cadena.** `atacar_1` sale del piso con una mano, de la pierna derecha al hombro izquierdo, y la izquierda lo recibe arriba (`recibe`). `atacar_2` cae de ahí con las dos y la hoja se clava (`clava`). `atacar_3` la arranca de un tirón (`arranca`) y es el revés ancho, que lo deja de espaldas con el hierro en el piso. De ahí, desenrollándose, sale otra vez el primero (`atacar_1_sigue`). Cada uno se queda quieto un suspiro donde empieza el que sigue, y si no sigue nadie, el final del mismo movimiento lo trae a la guardia (`TERMINA` en `guardia3d.ts`).
- **El rápido**: con menos de 0,5 s por golpe, `rapido_1` y `_2`, con la derecha subida casi hasta el hierro.
- **El hacha corrida en la mano** es la curva `corre` (m): el hueso `arma` lleva su corrimiento en el movimiento. Por eso lo que equipe de mango largo sube y baja igual.
- **El remolino** (`torbellino_entra` y `torbellino`): dos vueltas y media en lo que dura. Un pie queda clavado y gira sobre la bola mientras el otro le pasa por detrás, y el cuerpo se echa contra el hacha. Si al terminar está quieto, cierra la vuelta mirando a donde iba. `__trompo3d` lo deja sin girar.
- **La carga** (`torrente_sangre`, `torrente_corre`) va por el camino de la embestida del templario (`embestida.ts`, `embestida3d.ts`, que ahora preguntan de quién es): corre a 9,4 celdas por segundo con sus pisadas y no de un punto al otro en 0,3 s. Mismo daño y mismo alcance. `__cargaVieja`, la de antes.
- **Su guardia**: fila en `GUARDIAS`. Agachado, pasos cortos que no cruzan, la mano derecha al lado del hierro y la izquierda en el pomo. No se cubre. Lo que para sin que lo empujen es `bloqueo`.
- **Lo que equipa**: gran hacha y martillo van con su cadena (`DE_MANGO`). Hacha, maza, espada, mandoble y lo demás, los golpes de su familia sobre sus piernas (`rapido_1`, `rapido_2`, `tajo_salvaje`).

| poder | qué hace | poder | qué hace |
|---|---|---|---|
| `tajo_salvaje` | de hombro a cadera, la hoja se queda adentro y la arranca con la cadera | `rugido` | hacia adelante, el cuello estirado y los brazos atrás |
| `doble_golpe` | de derecha a izquierda y vuelve por donde vino, más rápido | `bramido` | dos golpes del mango en el pecho y le apunta con el hierro |
| `hachazo_ancho` | la siega, con una mano en la punta del mango y el paso largo al costado | `grito_guerra` | al cielo, el hacha arriba con un brazo |
| `salto_lobo` | carrera con los brazos, cae con el filo y una rodilla | `canto_remero` | boga dos veces de pie, como en una canoa |
| `desatar` | se dobla sobre sí mismo y se abre de golpe | `piel_hierro` | se golpea un brazo, el otro, y los dos juntos |
| `ejecucion` | el pie encima del blanco, la sube sin apuro y la deja caer | `cuerno_ancestros` | descuelga el cuerno del cinto y sopla |
| `ira_jarl` | la rodilla arriba y el pisotón | `alarido` | clava el hacha y se agarra la cabeza |
| `desgarro` | engancha con la barba del hierro y tira | `canto_invierno` | de rodillas, bajito, y la voz lo va levantando |
| `sangria` | cae del otro hombro y se pasa el filo por la frente | `pacto_herida` | la palma por el filo y el puño que aprieta |
| `marea_roja` | un latigazo arriba y abajo, como quien sacude una red | `rio_carmesi` | hala como se hala un ancla, tres veces |

Las esperas: la mella del filo (`quieto_2`), la trenza con la anilla (`_3`), resopla y se sacude la piel (`_4`), tararea un remo y se calla (`_5`). `morir_1` se sienta, deja el hacha en las piernas como un remo y se apaga para su izquierda. En la `fogata` asa una pierna en la punta del hacha y le aparta su parte a uno que no está (grupos 51 y 52, hueso `trozo`).

**Qué suena y cuándo** (segundos de cada movimiento. Los que dicen `ev` ya suenan, bajito, con tomas que había):

| momento | qué tiene que sonar |
|---|---|
| `raspa` (`atacar_1` 0,10, `atacar_3` 0,62) | hierro contra piedra, corto, **antes** de subir. Es el aviso del golpe |
| `recibe` (`atacar_1` 0,52) | la madera que llega a la otra palma |
| `clava` (`atacar_2` 0,52, `salto_lobo` en `cae`, `ejecucion` 0,70) | tierra sorda primero, el hierro después y más bajo |
| `arranca` (`atacar_3_sigue` 0,07, `tajo_salvaje` 0,55) | tierra que se abre y él que echa aire |
| cada pisada en guardia, el remolino y la carga (`pisa`) | suela de piel que aplasta, y medio tiempo después la piel mojada contra la espalda |
| `golpea`, `golpea_2` (`bramido` 0,17 y 0,33, `piel_hierro` 0,15 y 0,32) | madera en cuero con pecho detrás, hueco. Sin metal |
| `sopla` (`cuerno_ancestros` 0,46 a 1,72) | el cuerno: todavía no tiene toma, suena el grito de la lógica |
| `suelta` de cada grito (0,38 a 0,50) | su voz. En `canto_invierno` crece de 1,70 a 2,45 y se corta en 3,10 |
| `canta` y `calla` (`quieto_5` 1,45 y 5,62) | un tarareo de remo cada 2,55 s que se corta a mitad. Falta grabarlo |

**Para quien haga sus poderes**: el hierro está en el hueso `arma`, a 0,68 m del puño y 0,12 hacia +Z. La estela va entre 0,455 y 0,900. `golpe` es siempre el contacto. En `salto_lobo` y `torrente_sangre` el contacto es `cae`. Lo que crece en la voz pasa después de `suelta`, en el final del movimiento, y se corta si camina. `desgarro` hiere en `desgarra`, no en `golpe`.
**Para quien haga su ropa**: `quieto_3` y `alarido` le ponen las manos en la trenza y el casco, `sangria` le pasa el filo a un dedo de la frente y `bramido` y `piel_hierro` apoyan el mango en el pecho: una coraza que salga más de 2 cm la van a atravesar. Los peores para una falda son `morir_1`, `fogata` y `canto_invierno`.

**Con números**: el pie apoyado en guardia, en los ocho rumbos, 0,006 celdas por segundo de media y 0,02 lo peor. Los pies de todos los golpes y poderes juntos resbalan 73 cm en el taller. El filo va por delante: de 1 a 4 grados de media en los de la cadena y los poderes que cortan. Los que quedan flojos son los cortos: `rapido_1` 5 de media y 11 lo peor, `rapido_2` 18 y 28. Contra las cápsulas del cuerpo el hacha pasa por afuera en la cadena y en casi todos los poderes. Donde se mete: un cuadro de `ejecucion` (9 cm de mango en la panza), `rapido_2` (3 en la cadera) y el mango contra muslos y canillas al sentarse y al pararse (`morir_1`, `levantarse`, `elegido`, hasta 8). En el juego, con los huesos: el pie clavado del remolino se corre 0,21 celdas por segundo de media (el cuerpo va a 4,5) y el de la carga 0,11 (va a 9,4), con algún cuadro suelto de 5,3 y 2,5 cuando la pierna no llega. 150 acciones al azar en modo teléfono, sin un error ni un hueso loco.
**Banderas**: `__trompo3d`, `__cargaVieja`, y las del templario que valen para él (`__cadenaVieja`, `__sinLado`, `__sinGuardia`).
**Mirarlo**: `RAIZ3D=<carpeta> arma.mjs clips sal.png ... berserker atacar_1@golpe@35@18` sin navegador, y `caza_filma.cjs` con `"heroe": "berserker"` en el juego.

**Lo flojo**: la lógica le da unas cuatro décimas antes de soltar la voz, así que lo que hace antes (los golpes en el pecho, descolgar el cuerno) pasa apurado. Las puntas de las botas siguen blancas quieto en la nieve: no se tocaron. El pedazo se hunde en el piso al cerrar la vuelta. El remolino cortado por un golpe o una caminata salta a lo que siga en una décima. Nadie lo oyó, ni lo vio en un iPhone ni con una tarjeta de verdad.

### Su ropero (2 ene 2027)
Le quedan las 38 prendas. `ROPA=todas python heroe_berserker.py armar clips escribe` y después `python c3d_corto.py <archivo>` (con `PRUEBA=1` queda en la carpeta temporal). Taller: `/tmp/w/acto3d/berserker_ropa/taller` (`TMP3D=`). Casi todo sale de `ropero.py` tal cual. Lo que se cose a su manera está en `heroe_berserker_ropa.py` (`RO.SUYAS[héroe]`: sirve para cualquiera, y `con_otras(mangas=nada)` le presta otras ayudas a una prenda del ropero mientras se cose). **Con cualquier cosa puesta sigue siendo él:**
- **Los brazos no los tapa nada.** La piel del hombro a la muñeca y los nudos van en el grupo 0. Lo del pecho se corta por la misma sisa que su peto (`sin_mangas`): a la túnica y a la camisa les arrancó las mangas y quedan las hilachas, al jubón no le entran, la cota le llega a media bola del hombro y la coraza no lleva nada debajo.
- **Lo de tela no le cierra.** `ABRE` dice cuánto le falta a cada altura, más donde más panza hay, y lo ata con soga de barco. La panza que se ve va en el grupo 0 (`panza`) y no en la prenda: así la foto de la bolsa es una túnica y no un pedazo de él. Su lana va un 18 % más clara que la de los demás y el galón es de hilo que agarra la luz: de noche la parda se perdía contra el piso.
- **La piel de lobo no se guarda nunca**: `lobo` (58, el lomo) y `lobo_alto` (59, los hombros y la nuca). Con una capa de verdad el lomo queda guardado y lo de arriba va por encima de ella. Sobre placas la ata con dos correas (`lobo_correas`, 60). El cuerno de su clan (`cuerno`, 61) cuelga de cualquier cinto.
- **Hay una sola piel para todo y la acomoda la tarjeta.** `PELO_VM` (`pelaje_glsl.ts`) mira los bits de `uGrupos` y la saca del cuerpo de 8 a 50 mm según lo que lleve, antes de mover los huesos, con la barba y la melena que le caen encima. Debajo de un yelmo aplasta el pelo de los lados. No hay uniformes nuevos ni más puntos en el archivo. **`empuje` (`mezclas_ropa.py`) repite la misma cuenta: si se toca una, se toca la otra.**
- **La capa del ropero tiene su molde** (`molde_capa`, huesos `tela_capa_*`) y el de la piel ahora se llama `lobo` (`tela_lobo_*`, y así se llama su fila en `TELA`). El molde de todos le agarraba los hombros, que son el doble de anchos, y se le paraba como dos alas.
- **El paño rojo tiene el suyo** (`vela`, `tela_vela_*`, en `heroe_berserker_traje.py`): una tira cosida al cinto con una cadena en cada canto, y las tiras de lana de atrás van con ella. Colgado de la falda lo estiraban los dos muslos a la vez y se inflaba como un globo. Ahora se dobla sobre el muslo que sube y cae.
- **La corona** se la encajó de un manotazo: hasta la frente, torcida.
- **Con un arma de una mano** la izquierda descansa en el cinto con los dedos cerrados (`izqSuelta`, `izqCierra`) y al correr bracea (`braceo`, en `armas3d.ts`: las dos sirven para cualquier fila de `EMPUNAN`).
- **En la fogata** (`SEIS` en `mapas/fogata.ts`) está sentado a metro y medio del fuego y asa una pierna en la punta de su hacha. Rick se sienta a su lado, mirando la carne, y Thor se echa a los pies de los dos. Su luz no le cae de arriba como a los demás: sale de la brasa, baja y adelante, y está siempre. La arcanista y la cazadora ceden hacia su orilla con sus velas y su rama. Con `__sinBerserker3d`, los cinco de siempre, cada cosa en su sitio.

**Las trampas que costaron**: (1) la manga de cota se medía contra el brazo y el tronco juntos, y en un hombro tan ancho el arranque se abría por detrás y salía por la capa como dos pedazos de chapa. Con `que='b'` y empezando ya en el brazo, no. (2) Un hueso nuevo en el medio corre a los demás: después de agregar un molde hay que rehacer los clips (`clips escribe`), no solo `escribe`. (3) Lo que atraviesa la capa no se ve en el promedio. `mezclas_ropa.py hoyos` cuenta lo que asoma con capa a los cuatro lados y dice en qué lugar del cuerpo.

**El archivo corto** (`cuerpos/c3d_corto.py`, sirve para todos): cada cuadro guardaba el giro de todos los huesos, también los que no se mueven en todo el clip (los resortes, casi todos los dedos), y cada punto llevaba una cuarta medida vacía. Ahora lo quieto va una vez (`mv`, `fijo`) y el punto trae tres (`n`). De 7.038 a 6.262 KB sin cambiar un número. Lo abre `cuerpo.ts` al cargar, y las herramientas de Python pasan por `c3d_corto.lee`.

**Con números**: 14 mezclas al azar en sus 53 movimientos, desde los cuatro costados, atraviesa el 1,00 % de la silueta (quieto 0,90, andando 0,87, corriendo 0,83, los tres hachazos 0,92, 1,01 y 1,03. Los peores, sentado o en el piso: `fogata` 1,69, `elegido` 1,65, `levantarse` 1,61 y `morir_1` 1,55). Cerca de un tercio es la panza que se apoya en el canto del cinto, que es lo que tiene que hacer. La peor mezcla es tabardo sobre placas con hombreras (1,94). Jugando lleva de 20.100 a 23.400 triángulos según lo que se ponga (21.300 con lo suyo), 5.200 a 6.600 el liviano. 94 huesos: quince más que antes, nueve de la capa y seis del paño rojo.
**Mirarlo**: `HEROE=berserker python mezclas_ropa.py ...` (ya sabe lo suyo: la piel, la barba y el cuerno van por encima), `HEROE=berserker node ropero.cjs ropero|mezclas|cerca ...` y `armas.cjs pc berserker` (hacha de mano, maza rara, gran hacha legendaria y martillo).

**Lo flojo de su ropero**: la falda de las prendas (el faldón, la túnica, el tabardo) sigue el molde de siempre, así que con la rodilla muy arriba todavía abulta un poco, como en los otros cinco: el que se dobla de verdad es el paño rojo. Sentado, al levantarse y al caer la ropa se mete en las piernas más que de pie. Por detrás la piel tapa la espalda: de atrás, una coraza y un jubón se distinguen por el faldón, las piernas y el casco. Las púas de las hombreras salen a través de la piel (se dejó a propósito, pero es lo que es). El cuerno debajo de una capa le hace un bulto y en algunos golpes se le ve la punta. El braceo con un arma de una mano es una cuenta y no un movimiento hecho. En la fogata, sin partida guardada, lleva su hacha y no la que le va a tocar. Con seis, en el iPad cada uno sale un poco más chico. La marca de los nudos encendidos y los poderes no se miraron con cada prenda. Nadie lo vio en un iPhone ni con una tarjeta de verdad.

### El estreno del berserker (2 ene 2027)
Se elige junto al fuego y se juegan los tres actos con él: son seis. `window.__sinBerserker3d` (antes de cargar) lo quita: quedan los otros cinco con cada cosa en su sitio de antes, y una partida suya se guarda tal cual, la pantalla lo dice y ofrece a los demás.

| Archivo | Qué tiene |
|---|---|
| `mapas/fogata.ts` (`SEIS`), `elige3d.ts` | Su sitio (ver «Su ropero») y su frase. Con seis la vista se corre la mitad hacia quien se mira: al mirar al templario, la arcanista se salía por la izquierda |
| `hab_dibujos.ts`, `barco` | El dibujo de sus habilidades: **el último barco** (abajo). `__barcoViejo`, la tracería |
| `hab_plano.ts` | En PC cada nombre va debajo de su rama, mirando dónde quedó su cima: en el barco la furia, que es la primera, va en el medio |
| `previa_hab.mjs` | El tallado de cualquier clase en cuatro segundos, sin navegador ni turno: el cincel de verdad con una luz rasante. `SIN=1` el dibujo solo. Dice los dos sellos más juntos (44 o más en el teléfono). Así se dibujó el barco: diez vueltas en lo que tarda una lámina |
| `marca_donde.ts` | Dónde le late la Marca a cada uno (`MARCA`) y lo alto que es su cabeza (`PELO`), para los finales de los tres actos. Antes el del acto 1 usaba el mismo sitio para todos y en los de pecho ancho quedaba debajo de la ropa |
| `demo.ts` | Su partida nueva |
| `inv_plano.ts` (`MEDIO`), `inventario3d.ts` (`abreDe`) | En la bolsa del teléfono y del iPad entra entero. Con la piel en los hombros mide un cuarto más que los demás: la orilla de la pantalla lo cortaba y su cuerpo tapaba el hueco del hacha. Ahora se para según lo ancho que es, y en su hueco de la piedra deja caer los brazos. `__anchoViejo`, lo de antes. Para otro héroe ancho es un número |
| `armas3d_glsl.ts`, `llamaDe` | La llama de un arma de sombra en el panel de habilidades y en la bolsa (de cualquier héroe). Los cirios la alumbraban entera y era un triángulo rosado y liso. Ahora tiene el corazón negro y la orilla violeta, como en el mundo. `__llamaRosada`, lo de antes |
| `iconos/golpe_berserker.webp` | El botón del golpe mientras llega la foto de lo que lleva: la gran hacha con que empieza, que es su misma foto de la bolsa |

**El último barco.** Salió con siete y llegó uno. Está visto de costado, como los tallan en las piedras de su tierra (las de Gotland: el casco curvo, la vela cuadrada, el agua en volutas). El brasero del medio es la brasa de donde sale todo. La furia sube por el palo, que está hecho carbón hasta la mitad y con las rajas todavía prendidas. Los gritos van por la borda hasta la boca abierta de la proa. La sangre, hacia la popa, que se enrosca. La vela tiene siete paños y un tajo cosido con seis puntadas. Siete bocas de remo: seis con la pala recogida contra las tablas y una con el remo en el agua.
- **Lo que costó.** El medio de cada rama es una pieza (el palo, el cuello, la cola) y los sellos van a los dos lados: así se ve el barco y no una fila de botones. Un agua hecha con la misma voluta repetida parece un sello de goma: cada ola va puesta a mano, con su tamaño, unas enteras, otras que no llegaron a romper y otras rotas en gotas, y el casco se pierde debajo de la línea. En el teléfono el sello mide la mitad de la cabeza: el de la boca va medio paso hacia la garganta, para que los dientes se vean siempre.

- **Su partida nueva**: nivel 30, su gran hacha (`base`), 70 a la fuerza, 45 a la vida, 15 a la destreza y 20 a la energía (el balance, en `nivel3d.ts` y `sim.mjs`). En el teléfono, los tres botones son **el salto, el bramido y el remolino**, con el tajo salvaje en el de poder: les cae encima, les brama y abre el hacha girando en lo que quedó junto. Se midió con 14 grupos del Páramo, 14 de las Dunas y 14 de la Selva, doce segundos cada uno:

| los tres botones | Páramo: caen · quedan a mano para el remolino | Dunas |
|---|---|---|
| salto, **bramido**, remolino | 4,6 · 2,6 | 3,4 · 2,3 |
| salto, rugido, remolino | 3,1 · 1,3 | 1,8 · 1,2 |
| salto, alarido, remolino | 4,6 · 2,2 (se queda sin maná) | 2,7 · 2,0 |
| salto, bramido, barrido | 3,6 · 2,5 | 2,0 · 2,0 |

  Con el rugido en el medio salen corriendo y el remolino gira solo. Con el bramido se quedan donde están y pegan flojo. En la Selva los grupos son flojos para él y da lo mismo.
- **Las películas con él** (los finales de los tres actos, la llegada al Páramo y la llegada en barco, cuadro por cuadro): el hacha, la piel de lobo y la barba no atraviesan nada, la Marca le arde debajo de la barba y las puntas del casco entran enteras.
- **Los bots** pelean como él: `bot.cjs`, `abadesa_bot.cjs`, `khamer_bot.cjs` y, sin navegador, `pelea_cinco.mjs`.
- **Un fallo de las Dunas que encontró él** (le pasaba a cualquiera): cuando una duna se muda y le queda encima al que juega, lo corre hasta la arena libre más cercana, pero no lo soltaba. Si mientras tanto había saltado para otro lado lo traía de vuelta arrastrado, y a 30 cuadros por segundo quedaba corriendo en el lugar. Él, que vive saltando, se trababa diez veces en tres minutos. Ahora apenas pisa arena libre se lo suelta (`guion_dunas.ts`, `__dunaTira` lo de antes).
- **Las figuras del Nido** lo copian a él también. Tiene la cabeza hundida en la piel de los hombros, y con la medida de todos la figura parecía decapitada: la suya va más arriba y más grande (`CABEZON`, `nido_figura.ts`).
- **Probado en la página armada** (`estreno.cjs` con `HEROE=berserker`): elegirlo con toques de verdad en modo teléfono y iPad y con clics en PC, la llegada, seguir, sin él (quedan cinco, lo dice y su partida sigue igual), una partida vieja de nivel 14, subir de nivel, los paneles, la caída y el que lo mató que se acuerda de su cara, y solo suena su voz. Doscientos pasos al azar en modo teléfono, entre el Muelle, la Selva, el Manglar y las Inundadas, sin un error. La tarjeta de un iPhone: las 33 tierras de los tres actos y los menús con él, lo que más 16 texturas (`limites.cjs`, once tandas de tres).
- **Su bolsa y sus habilidades**, con toques y clics de verdad (`inventario.cjs`, `habilidades.cjs` con `CLASE=berserker`): ponerse, sacarse, arrastrar, el dedo del anillo, lo que no va, Thor, el Ceniciento, la tienda y el baúl en modo teléfono y iPad, lo básico en PC, y sesenta gestos al azar en el teléfono y sesenta en PC sin perder ni repetir nada. Aprender, no poder, las pasivas y llevar cada poder a cada botón, en PC (17 de 17) y en el teléfono. Las cien acciones contra el tablero de hierro de antes no llegaron a terminar (se acabó el tiempo de la prueba).
- **Jugando solo, en el navegador** (sin una muerte y sin trabarse): el Páramo (98 bajas en 201 s, 2 pociones), las Dunas (34 en 101 s, 1), la Cripta (45 en 208 s, 19: ahí le llegan muchos juntos), la Selva de punta a punta (31 sitios en 373 s), Khamer-Ul dos de dos (76 s, 1 poción) y la Abadesa dos de dos (131 s, 7,5 pociones). Contra la Abadesa importa gritar: sin cantar, sin el cuerno y sin endurecer la piel gasta 14,5 y se muere una vez. La Madre Ciénaga, sin navegador, 44 s. Son de antes de los últimos retoques de su medida.
- **La memoria** en modo teléfono, junto todo: 1.006 MB en el Páramo (995 con el templario) y 1.032 en la Cripta (1.041).
- **Sin internet**: suma 10,5 MB: el cuerpo 6,4, sus gritos 1,1, los golpes 0,7, la sangre 0,5, los seis que reman 0,2, el código 0,2 y su voz 1,3. La bajada entera son 323,7 MB en 2.101 archivos. Bajada de punta a punta en modo teléfono y abierta con el servidor apagado, eligiéndolo a él: nada se pidió que no estuviera.

**Lo flojo**: nadie lo vio en un iPhone ni con una tarjeta de verdad, y nadie oyó nada. En la Cripta el bot toma cuatro veces las pociones del templario. Con una gran hacha de fuego, las llamas le tapan el hierro de noche (es así con cualquier arma de fuego), y al correr, que la lleva contra el pecho, le quedan delante de la barriga. En el teléfono, el hueco del arma en la bolsa se ve a medias al lado de él, como a los otros. Con nada en la mano, ese hueco dibuja una espada y no un hacha. El tallado del barco tarda unos segundos en salir en PC la primera vez, como los demás: mientras tanto se ven los sellos sobre la piedra lisa. Su seguidilla de tres botones se midió con cuentas, no con dedos.

## Los poderes del berserker (2 ene 2027): la furia
El hachazo de siempre, los ocho de la furia y sus dos pasivas (con `window.__berserkerPoderesViejos`, también antes de cargar, vuelven los comunes). El daño, los tiempos y a quién le toca son de `mundo.ts`.

| Archivo | Qué tiene |
|---|---|
| `mundo3d/hachazo3d.ts` | La materia, y no sabe quién pega: lo que el hierro se lleva por delante (`Arrastre`), la tierra que se abre (`Tierra`), el borrón de la hoja (`Estela`), el vapor y el polvo lisos (`Vaho`), el filo caliente (`Mella`). Seis programas con el de las marcas, ninguno con más de seis texturas |
| `mundo3d/poderes_berserker3d.ts` | El taller (`Oso`) y el guion de cada uno |
| `hornear/sonido/oso3d.py` | Los 26 sonidos (`oso.bin`, `oso_banco.json`), hechos por código: madera, cuero y un solo hierro |
| `herramientas/acto3d/oso.cjs` | La prueba: `laminas` (`SEIS=1`, `COLS`, `MAG`, `REC`, `NIVEL`, `FURIA`, `ENE`, `VIDA=1`), `momentos`, `azar`, `coste`, `blanco`, `numeros`, `js` |

**Su idioma: el hacha se lleva por delante lo que hay en el aire.** No hay estela. La primera mano tenía una cinta plateada que seguía al filo, y se rechazó el mismo día: es la de cualquier juego y era lo más claro de la pantalla. Lo que quedó y se aprobó:
- **En la lluvia** el filo corta las gotas y sale un arco de agua que sigue de largo por donde iba, cae medio segundo después y salpica para ese lado. En la nieve, polvo fino que se abre y se deshace, con tres o cuatro terrones de tamaños bien distintos que se quedan en el piso. En la arena, arena. En el pasto, briznas cortadas. Bajo techo, polvo y alguna chispa de la mella. Lo decide `aire()`, y `lleva()` lo suelta a lo largo de los dos cuernos del filo con un tercio a la mitad de lo que corría el hierro.
- **Del hierro solo se ve el hierro**: un borrón de 75 ms entre los dos cuernos, del color del acero y que se angosta hacia atrás. Con la furia llena le queda además un hilo al rojo dos décimas.
- **El agua se lee por la forma, no por blanca.** El color de la nieve en el aire sale de la luz de ahí (`uSombra` y `uLuz`: azul en la sombra, rosado donde le da). La arena a pleno sol se ve por lo oscuro que lleva.

**El que recibe** se va media celda para donde iba el hacha (0,9 el que muere) con los pies arrastrando, y vuelve solo. Es `corre3` en el enemigo: lo pone `empuja`, lo lee `corrido` (`berserker_mango.ts`) desde `actores.ts`. Solo se ve, la lógica no se entera. La sangre sale en abanico para ese mismo lado, en gotas que caen y manchan. El mundo se clava 70 a 90 ms (`gracia3d.ts`, `clavo`. `window.__sinClavo` lo apaga) y la cámara se va 7 puntos hacia allá (`j.empujon3`, con Temblor en 0 no se mueve). Al que muere se le puede ir la parte por donde pasó el filo.

**La tierra se abre de verdad** (`Tierra`): cada terrón es una cuña que gira sobre su borde de afuera y muestra adentro la tierra rota, con sombra propia. La cámara mira a treinta grados: se ven los labios levantados, no el fondo. Por eso todo va por lo alto del labio. Se mueve sola en la tarjeta y el procesador no hace nada después de que nace.
| piso | qué hace |
|---|---|
| pasto | el labio que mira a la luz queda claro y mojado, y el pasto cortado se acuesta a los dos lados |
| nieve | el labio blanco y abajo la tierra, y `nieve3d.ts` guarda cada tajo como guarda cada pisada |
| arena | se abre y se cierra sola en tres o cuatro segundos |
| piedra, hielo | un tajo fino, chispas y una esquirla. En el hielo, la raja en ramas |
| madera | astillas paradas, y queda rajada |
| agua | dos hojas altas a los lados del hierro, y nada más |

**Lo que arde es él.** Los nudos de los brazos son su medidor de furia: azules, rojo oscuro a la mitad, hierro de fragua con la furia llena (`uFuria` en `pelaje_glsl.ts`). El vapor de los hombros sale más seguido cuanta más lleva, resopla antes de cada golpe, y la mella del hacha se enciende apenas. **Hambre de batalla** hace que con la furia llena el vapor no pare, e **ira contenida** que el filo deje su hilo de calor.

| poder | qué se ve |
|---|---|
| la cadena | el primero sube del piso, el segundo cae y deja el tajo abierto al lado del que lo recibió, el tercero se lleva lo que haya |
| `tajo_salvaje` | el hierro entra y se queda: lo tiene agarrado hasta que lo arranca, y ahí sale todo |
| `doble_golpe` | uno va y el otro vuelve. Las dos rajas se cruzan en el cuerpo, y desde la mitad también en el piso |
| `hachazo_ancho` | el mismo filo los alcanza uno después del otro, a once radianes por segundo |
| `salto_lobo` | la sombra lo espera abajo, el piso se hunde y escupe para donde venía, los de alrededor pierden el pie |
| `desatar` | se calla todo, el vapor se le mete adentro, y sale: lo suelto se levanta y cae, y el piso mismo da un salto. El radio es la furia que tenía |
| `ejecucion` | se aquieta todo, un solo tajo de arriba a abajo y el piso se parte detrás. El que muere queda de pie seis décimas (`enPie3`) |
| `torbellino` | se ve por lo que levanta y arrastra. Donde no hay nada suelto casi no se ve |
| `ira_jarl` | el pie entra en la tierra y sale una grieta hacia cada uno, que les pasa por debajo y sigue. Por lo menos tres |

Crecen con `crece(hab)`, de 0 a 1 entre el nivel 1 y el 20 (`window.__osoNivel` lo fuerza, `window.__osoFuria` fuerza la furia que se ve).

**Para los gritos y la sangre**: `RAMAS_OSO.push((o) => ({ heroe, golpe, suceso, efecto }))` y reciben el taller. Está listado al principio de `poderes_berserker3d.ts`. Lo que más les va a servir: `o.nudos(k, s)` (los brazos al rojo), `o.vapor`, `o.aliento`, `o.hiere(e, {...})`, `o.empuja(e, ux, uz, celdas)`, `o.brinca(e, alto, s)`, `o.tajoPiso`, `o.abre(puntos, {...})`, `o.hunde`, `o.levanta`, `o.granos` (puñados de lo que sea el piso ahí) y `o.arrastre.echa`. `o.ge.furia` es la furia que tenía al empezar el gesto: la lógica ya la gastó cuando pega.

**Suena** según en qué pega y en qué piso, y lo que cae suena después de caer. `mundo.ts` calla lo suyo cuando `__templeSuena` tiene ese poder y el que pega es él.

**Medido** (en la nube, con la tarjeta de mentira). 150 poderes al azar en modo teléfono sin un error ni un cuerpo loco: 75 recién aprendidos en el Páramo y 75 a nivel 20 en las Dunas. Con diez enemigos, en modo teléfono, la lógica y la escena cuestan de 1,2 a 2,5 ms por cuadro de media (3,7 sin pelear) y 11 el peor, y pintar cuesta lo mismo que sin pelear. Ninguno arma programas al usarlo: `calienta` deja uno de cada uno armado en los primeros seis segundos, al lado de él y no bajo el piso, porque si no ninguna luz los mira y el de su sombra se armaba con el primer golpe. En un iPhone cabe todo (`berserker.cjs limites movil 1`, con `URL=http://127.0.0.1:<puerto>/acto1.html`). Blanco en pantalla, el peor cuadro: 0,9 % de noche en el Páramo (0,3 sin pelear) y 2,9 % de día en las Dunas (2,5). A los 42 segundos no queda nada guardado.

**Lo que costó, para el que siga**:
- Un cuerpo mide cuatro celdas y la cámara mira a treinta grados: una grieta de cuatro celdas queda entera detrás de un enemigo. Lo del piso se ve si pasa por debajo de ellos y sigue.
- Los pedazos sólidos (`solidos.ts`) llevan contorno: muchos del mismo tamaño parecen palomitas. Lo fino va en `Arrastre`, y sólidos, tres o cuatro de tamaños bien distintos.
- Lo que viaja en el aire tiene que ser más oscuro que el fondo claro y más claro que el oscuro. Con el color del piso no se ve.
- Los momentos de un movimiento que caen después de que la lógica lo soltó (`clava` en el segundo) no llegan por `suceso`: el taller mira el reloj del movimiento (`relojea`).
- Con el mundo clavado, el baño claro del golpe quedaba congelado y salía la foto blanca: se acorta (`blanqueo`).

**Lo flojo**: nadie los vio en un iPhone ni con una tarjeta de verdad, y los sonidos no los oyó nadie. Ningún enemigo lleva un escudo aparte, así que no se parte ninguno: el hierro salta en esquirlas. La ejecución tiene tres décimas antes de pegar (es de la lógica): el silencio es corto. En la arena a pleno sol el arco se nota menos que en la lluvia o en la nieve. El hielo no se había probado: se vio el mismo día, con los gritos (`a4_prueba`, `HX=30.5 HY=68.5`). La raja del segundo de la cadena no se notaba (ahora es la mitad más larga), y la ira del jarl y desatar levantaban una nube blanca: en el hielo lo que salta son astillas y el polvo tapa la mitad.

### Los gritos (2 ene 2027), la segunda rama
Los ocho de la voz y sus dos pasivas. El daño, los tiempos y a quién le toca siguen siendo de `mundo.ts`.

| Archivo | Qué tiene |
|---|---|
| `mundo3d/poderes_berserker3d_b.ts` | El guion de cada grito (`Voz`, en `RAMAS_OSO`) y la voz que viaja (`abre`, `viaja`, `levanta`, `eco`) |
| `mundo3d/grito3d.ts` | La materia: `Sabanas` (lo suelto que se levanta de un tirón, el polvo que cae de un techo, el agua que corta un casco) y `Clan` (los seis que remaban con él). Dos programas, con 7 y 6 texturas |
| `mundo3d/voz_aire.ts` | El aire que empuja la voz en la ropa y el pelo de todos. Suelto, no trae nada del mundo. En la tarjeta la misma cuenta es `olaV` (`materia.ts`): la leen el pasto, las telas, la lluvia y los copos |
| `cuerpos/remeros.py` | Los seis, esculpidos con la ropa del norte en versión liviana: `remeros.bin`, 234 KB, catorce mil triángulos entre todos |
| `hornear/sonido/voz_cuerpo.py`, `gritos3d.py` | La voz: saca la garganta de las frases que el juego ya trae y la hace gritar a otro tono. 58 tomas, `gritos.bin`, 1 MB |

**Su idioma: la voz no se dibuja, se ve por lo que mueve.** Sale de él, viaja a unas quince celdas por segundo y a cada cosa le pasa lo suyo cuando le llega: el pasto se acuesta y vuelve, la lluvia se va con ella, la nieve se levanta como una sábana con su sombra, del techo de una cripta cae polvo, las velas se ahogan y vuelven solas de la brasa (las de lejos tardan), a cada uno se le va la ropa para atrás, los cuervos salen. Nunca es un círculo: hacia adelante es un abanico, y para todos lados sale a lenguas (`lobulo`). Bajo techo vuelve de las paredes, más baja, y suena desde la pared más cercana.

| poder | qué se ve | con los ojos cerrados |
|---|---|---|
| `rugido` | un abanico hacia adelante. Los que huyen van doblados, con la ropa pegada a la espalda | sube y cae, con el aire que va detrás |
| `bramido` | el piso hierve: gotas, piedritas, huesos y monedas saltan al compás. Se les caen los hombros mientras dura | por abajo, la boca cerrada, y lo chico que tiembla |
| `grito_guerra` | hacia arriba: el vapor derecho, la lluvia sube y cae toda junta, y la brasa se queda en la mella | dos sílabas, la corta y la que sube. El único limpio |
| `canto_remero` | por dos remadas, el barco y los seis | se canta. Él, los cinco, el tolete |
| `piel_hierro` | la piel se vuelve hierro desde las manos, golpeado, con escarcha arriba | dientes apretados. El primer golpe que recibe suena a yunque |
| `cuerno_ancestros` | sopla, y a los dos segundos llega una racha del norte por cada uno que contesta | el cuerno, y los de lejos |
| `alarido` | la lluvia se hace humo de agua, se rompe lo que se puede romper, el hielo se raja, y los aturdidos se agarran la cabeza | la voz se parte en dos |
| `canto_invierno` | el frío le sale por el piso a lenguas, nieva donde nunca nevó, y en lo más blanco hay seis de pie. Cuando calla se derrite y queda mojado | bajito, con un silbido que sale del mismo pecho. Crece y se corta |

`pulmones_fiordo` suelta un segundo soplo a las tres décimas. `eco_feroz` hace volver la voz también en lo abierto, y con fuerza.

**Los seis.** El grande del capote de foca, el viejo encorvado debajo de su manta, la de la trenza, el de la capucha puesta, el del gorro caído y el cuello alto, y el chico, abrigado con ropa que le queda grande. No tienen cara: adelante hay sombra. Están hechos de niebla y de lluvia: el borde se deshace y se rehace, la gota les rebota en los hombros y les corre por la espalda, se ven un poco más cuando él toma aire, y nunca son más claros que él. Al cantar él mira al norte: el que rema va de espaldas a donde va, y lo que ve alejarse es su casa.

**Un detalle de la historia (no contárselo a Rick).** Los barcos eran siete. Seis cuernos contestan la primera vez, y cada vez uno menos, hasta que no contesta nadie (se cuenta por sesión, `__cuernos3`). El último que contesta es un cuerno chico que se quiebra, y es el que en el canto tarda un poco más y se queda mirándole la espalda. En el canto del invierno los que ya no contestan están de pie más cerca. Las anillas de las trenzas son una por cada hijo. Nadie lo dice. Y en el invierno a los vivos se les ve el aliento y a él no: se le quitó también en la nieve a los golpes de la furia, que lo echaban («El aliento», `acto4_3d.md`).

**Para la rama de la sangre**: `__vozOso` es la voz. `abre({ x, z, R, f, an, ab, suelta, toca })` manda una por el aire, `AIRE.suyo` le deja a uno su propia ráfaga, y hay dos posturas nuevas para cualquier enemigo con cuerpo de gente (`fe3`): `vencido` y `agarra`. `Oso.techo` dice si estamos bajo techo (antes se preguntaba mal y nunca lo estábamos).

**Medido** (en la nube, con la tarjeta de mentira). 150 al azar en modo teléfono, sin un error ni un cuerpo loco y sin que quede nada guardado: 25 recién aprendidos y 25 a nivel 20 en el Páramo, en la Cripta y en la nieve. En modo teléfono con diez enemigos, a nivel 20, la lógica y la escena cuestan de 1,6 a 2,9 ms por cuadro de media (2,2 sin gritar) y 11 el peor (6,6). Ninguno arma programas al usarlo. Blanco en pantalla, el peor cuadro: 0,4 % en el Páramo, 1,3 % en la Cripta y 3,8 % en la nieve (3,5 sin gritar). Cabe en un iPhone (`limites`) y queda una sola tierra viva (`vivos`). Los sonidos se oyeron solo con números: todos terminan 55 dB por debajo de su pico o más, ninguno se corta, y cada uno tiene su dibujo en el espectrograma (el más parecido a otro es el clamor con el alarido).

**La sombra que nacía en mitad de una tanda** era la del oro (`oro3d.ts`): la primera vez que un muerto suelta monedas se armaba el programa de su sombra. No pasa en el juego, porque al llegar a una tierra `alista` (`luz.ts`) arma todos con la pantalla de carga puesta. Pasaba en el banco, que no la llamaba. Ahora `oso.cjs` sí, y después de eso no nace ninguno. Para saber de quién es uno que aparezca: buscar en `__pintor3d.gem` el gemelo que lo usa.

**Lo que costó, para el que siga**:
- Un cuerpo de niebla con la luz pareja es un vidrio, y negro es una sombra sin nadie adentro. Es alguien cuando la luna le da de un lado, la ropa va en tres tonos y el borde se le deshace. En el canto del invierno, de lejos y contra lo blanco, sí van casi negros.
- La niebla redonda es un plato de luz. Lo que va en el piso sigue la forma de lo que lo mueve: el casco, su línea y su estela.
- Nieve blanca sobre nieve no se ve: se ve la sombra de la sábana, que va aparte y pegada al piso.
- Con el lienzo chico, lo que salta tiene que medir por lo menos tres puntos y pasar por encima del pasto (una celda), o no está.
- `aporte`: pintar el mismo cuadro con y sin una materia y contar los puntos que cambian dice más que mirar diez láminas.

**Lo flojo**: nadie oyó los gritos con oídos de verdad, ni los vio en un iPhone ni con una tarjeta. La voz sale de frases habladas, no de alguien gritando: la garganta es la de él, la rabia es cuenta. Para que no se pierda el canto hay que quedarse quieto: si camina, la barca se queda donde estaba y se va sola. El rugido en la nieve se nota menos que en la lluvia. Las plantas de la Selva y del Manglar no se acuestan con la voz (leen otro viento, `crece_glsl.ts`), las telas y el pasto sí. El que se agarra la cabeza es la gente: las bestias sacuden la suya.

### La sangre (2 ene 2027), la tercera rama
Los seis de la sangre y sus cuatro pasivas. `window.__sangreVieja`, antes de cargar, vuelve a lo común. El daño, los tiempos y a quién le toca siguen siendo de `mundo.ts`.

| Archivo | Qué tiene |
|---|---|
| `mundo3d/poderes_berserker3d_c.ts` | El guion de cada uno (`Sangre`, en `RAMAS_OSO`) y lo que lleva siempre (`siempre`) |
| `mundo3d/sangre_viva3d.ts` | La materia: `Hilos` (tubos y gotas), `Sogas` (un hilo entre dos cosas que se mueven), `Chorros` (lo que salta), `Olas` (lomo, labio y cara) y `Charca` (la lámina del piso que corre). Tres programas y los de sus sombras, ninguno con texturas |
| `mundo3d/mente_ve3d.ts` | La postura `jala` (`fe3`): el pecho que se va para donde lo jalan, y después se dobla |
| `mundo3d/hierba.ts` | El pasto empapado de sangre se acuesta para afuera (tercera lámina de `estado.ts`). Vale para toda la que haya en el piso, no solo la de él |
| `mundo3d/pelaje_glsl.ts` (`uSangreM`) | La que lleva encima: las dos manos, las botas y la falda, y el color que le vuelve a la cara |
| `hornear/sonido/sangre3d.py` | Los 16 sonidos (`sangre.bin`, 512 KB), hechos por código: burbujas que se cierran, lo que se despega, y abajo el peso |
| `herramientas/acto3d/oso.cjs` | La misma prueba: `HABS=sangre` |

**Su idioma: la sangre es una cosa, no una luz.** Va a las láminas de la luz de siempre, con las mismas lámparas y las mismas sombras, y lo que brilla en ella es lo que refleja: una raya angosta que corre por los hilos, el canto de la ola, la cresta de los ríos. De noche el color es vino. Y **le obedece**: pesa como todo hasta que él la llama. La que ya está en el piso sirve (`busca` dice cuánta hay y dónde, `chupa` se la lleva): peleando mucho en un sitio, ahí los poderes son más grandes.

| poder | qué se ve |
|---|---|
| `desgarro` | el hierro engancha y casi no pasa nada. Una décima después tira, y ahí se abre. Le corre por el cuerpo abajo, y va dejando gotas enteras y pasto acostado por donde se va |
| `sangria` | lo que salta con el tajo se para en el aire, se da vuelta y vuelve al hacha. De la herida cruzan dos o tres hilos, gordos donde nacen y finos donde llegan, con una gota que corre por ellos. Baja por el mango, la mano se le pone roja y le vuelve el color a la cara |
| `marea_roja` | un solo frente en media luna para donde sacudió: a media pierna recién aprendida, a la cintura en nivel 20. Rompe contra las piernas y lo que deja corre cuesta abajo |
| `pacto_herida` | tres gotas que se paran las tres a la misma altura, esperan y le vuelven al puño. La del piso también espera. Mientras dura, le corre por el antebrazo para arriba |
| `torrente_sangre` | el río sale detrás de él y le llega cuando él ya pegó. Cada pisada abre lo mojado a los dos lados. Al que esperaba lo abre al medio y lo que salta va para donde iba él |
| `rio_carmesi` | tres tiempos. Un latido que no es el suyo: se para todo, la lluvia tiembla y el pasto se le va encima. El jalón: de cada uno sale un río que busca su camino, tres tirones, y el pecho se les va hacia él. Cuando llega el último abre los brazos y toma aire, y el segundo latido sí es suyo. En el piso queda el borde de cada mancha, vacía |

`sed_sangre`: con cada golpe vuelven al hacha unas gotas, y el vapor sale más claro. `maestria_hachas`: el crítico deja la raja larga y limpia, y la sangre en una línea en el piso. `piel_curtida`: lo de él se seca antes de caer. `frenesi`: un golpe empieza antes de que termine el otro, y el aire no le alcanza. Con el pacto puesto, lo que sale va a la mano izquierda.

**Crecen** con `crece(hab)` y con la sangre que haya en el piso. Mientras dura un poder suyo él lleva una luz de frente, sin sombra y sin color (`aclara`): con un enemigo parado entre él y la cámara, la que lleva queda tapada y en la nieve salía casi negro.

**Para usar la materia en otro lado**: `Hilos.pon(puntos, n, {...})` se llama de nuevo en cada cuadro (`seco: -1` es una gota con su brillo, `-2` un río con la luna en la cresta). `Chorros.echa(...)` con `meta` obedece en vez de caer. `Olas.echa({ arco })` es una media luna, sin `arco` es una lengua. `Charca.arma(x, z, medio, pared)` dice dónde va a correr, `echa` pone, y `mancha` deja en el piso lo que mojó.

**Medido** (en la nube, con la tarjeta de mentira). 150 al azar en modo teléfono, 50 en el Páramo recién aprendidos, 50 en la nieve y 50 en las Dunas a nivel 20: ni un error ni un cuerpo loco, nada queda guardado y ninguno arma programas al usarlo. Con diez enemigos, en modo teléfono y a nivel 20, lo de esta rama cuesta por cuadro 0,4 ms de media y 0,8 el peor en la marea, 0,4 y 0,6 en el torrente, 0,3 y 0,6 en el río, y los otros tres no llegan a 0,1 (el menor de cinco corridas cuadro por cuadro: la máquina estaba cargada y una sola corrida mentía hasta treinta veces). En un iPhone cabe todo (`limites`, una tierra de cada acto) y queda una sola tierra viva (`vivos`).

**Lo que costó, para el que siga**:
- Un charco con ola encima es una salchicha. La ola se lee cuando el labio es fino, la cara va hueca y oscura y el borde termina en garras. Y sola: con cinco lenguas a la vez eran salpicones.
- Lo líquido de noche no se pinta de rojo vivo: parece cinta o tubo. Vino, ancho y bajo, y un reflejo angosto a pedazos que se mueve.
- Un tirón hacia él en la charca (`llama`) junta todo en un cerro, y al soltarlo sale un aro. Los ríos van por su camino dibujado y no por la charca.
- Las láminas de lo que va por el piso se encuadran con los pies arriba: cuatro veces salió la ola fuera de cuadro.

**Lo flojo**: nadie los vio en un iPhone ni con una tarjeta de verdad, y los sonidos no los oyó nadie. El juego no tiene una opción de sangre, así que no hay nada que respetar: si algún día la tiene, va en `KM` y en `moja`. De noche y en pasto alto el rastro del desgarro se sigue peor que en la nieve. Las cuatro pasivas son chicas a propósito: el arrebato solo alarga la mezcla de un golpe con el otro. `piel_curtida` y `maestria_hachas` corren sin errores pero no se miraron con lupa. El que abre los brazos al final del río usa el movimiento de `desatar`: si se mueve antes, no los abre. A los de hueso, de piedra y de madera la sangría y el desgarro no les sacan nada, porque no tienen: se ve el golpe y nada más.

### Los golpes de verdad (2 ene 2027, por la tarde)
Alguien que no sabe nada del juego miró doce cuadros y dijo que lo jugaría por el mundo, todavía no por los poderes: «sangre en astillas, charcos planos, tentáculos brillantes, piezas pegadas encima». Esta es la segunda mano de la sangre de **todos** los héroes y de los poderes del berserker.

| Archivo | Qué tiene |
|---|---|
| `mundo3d/sangre_golpe3d.ts` | La sangre de cualquier golpe de cualquier héroe (`Sangre3D`, en `M.poder.sangre`): `Hojas` (la lámina que despega el filo y se rompe en hilos y cuentas), `Gotas`, y quién, cuánto y para dónde |
| `mundo3d/sangre_piso3d.ts` | La que queda en el piso (`LaminaSangre`): una lámina de 64 celdas que sigue al que juega, como las huellas de la nieve. También lleva el hielo quebrado |
| `mundo3d/sangre_glsl.ts` | Cómo se ve: en el piso (`suelo.ts`), en los cuerpos (`materia.ts`) y en el pasto (`hierba.ts`). No trae nada: lo leen los primeros en armarse |
| `mundo3d/sangre_viva3d.ts` (`Rios`) | El río: cintas bajas pegadas al piso, no tubos |
| `mundo3d/mente_ve3d.ts` (`recibe`, `entume`) | El que recibe un golpe y el que se entume |
| `mundo3d/berserker_mango.ts` (`pesa`, `exagera`) | El peso de sus golpes sobre el reloj del movimiento, y lo que el torso se tuerce de más |
| `herramientas/acto3d/sangre.cjs` | La prueba: golpe por golpe, antes y después (`ANTES=1`), de cerca (`MAG`), con el que muere (`MUERE=1`), lo que pone el piso en puntos, y lo que cuesta (`COSTE=1`) |

**Cómo se lanza**: `M.poder.sangre.salta(x, y, z, u, f, { e, hoja, n })`. `u` es para dónde iba la hoja, `f` de 0,1 (un roce) a 2,2 (lo que mata), `e` a quién (le queda encima y reacciona), `hoja` cómo venía de atravesada. Los que ya llamaban a `P.gotas` o a `M.estado.sangra` no tienen que cambiar nada. `estado.sangra(..., true)` solo anota (el pasto, el agua y los poderes que la buscan) y no pinta.

**En el aire** todo lo hace la tarjeta: cada golpe son 16 números por lámina y 11 por gota, y después el procesador no la toca más. La lámina es una sola superficie que pasa por las tres cosas: nace como una raya en el corte, se agujerea (ruido que gana con el tiempo), quedan hilos, y cada hilo se corta en cuentas cuando se adelgaza. Dónde caen las gotas se sabe al nacer (es una parábola), así la mancha cae cuando cae la gota.
**En el piso** cada punto guarda qué tan adentro de la mancha está. Por eso dos manchas que se tocan se juntan en una con una sola orilla (`MaxEquation`), y de ahí salen el labio, lo hondo y lo que se seca primero.
**En los cuerpos** van hasta cinco golpes, cada uno en su sitio del reposo (no le nadan por encima al moverse), y chorrean.

| piso | qué hace |
|---|---|
| pasto de noche | vino casi negro, hoja por hoja de abajo para arriba, con un filo frío que se mueve con la hoja |
| piedra, tierra | se mete por lo hondo y por las juntas, con labio y brillo, y baja por la cuesta |
| nieve | se hunde y tiñe rosado alrededor |
| arena | se la bebe: queda parda, y se lee el rastro en fila para donde iba la hoja |

**De noche la sangre se ve por el brillo y no por el color**: roja viva parecía pintura encendida. `CLARA` dice qué tan claro es el sitio para la que va por el aire.

**El berserker.** El río es agua baja que se parte y se junta, y al terminar deja el piso vacío, a los demás blancos y vencidos, y el primer golpe que dé en siete segundos pega distinto (`descarga`). En el torrente no aparece nada rojo antes de tocar a nadie: sale del que lo recibió (`lengua`). La lluvia que empuja la voz formaba una cuadrícula porque su siembra salía de un seno: ahora sale de un azar de verdad. El hielo del alarido es un mosaico de pedazos con su número en la cuarta cuenta de la lámina: donde el número cambia hay una raja. Los seis del invierno llevan la luz fría de un lado (`uFrio`). La escarcha es blanca, con agujas.

**La tercera mano** (misma tarde, después de que otra persona mirara los doce: efecto 5,7 de media, venía de 4):
- Ningún hilo es negro ni largo: lo que se estira se corta en gotas en menos de una décima (`Chorros` y `Sogas`), rojo hondo con canto claro y sin el contorno de las cosas. La ola (`F_OLA`) tenía la espalda negra y parecía una capa tirada en el piso: ahora tiene un piso de rojo, la luz la pasa y la cresta va despareja. Y las piedritas negras que volaban con el que muere eran pedazos de carne (`solidos.ts`, `DE.carne`): también rojos y sin contorno.
- Lo que corre por el piso es una fila de charquitos que nacen chicos y crecen hasta juntarse, en medio segundo o más (`lame`, `riega`). La lámina de `Charca` sigue haciendo la cuenta (cuestas, piernas, paredes) y ya no se dibuja: tenía el borde recortado. En la nieve lo rosado sigue calando unos segundos después.
- Los cauces del río salen de distinto largo, ancho y a distinta hora. En un piso claro que no es nieve (la pisada, el mármol) lo fino queda rojo y no pardo.
- Al que lo recibe se le nota (`llena`): el pecho, el cuello y los brazos se le hinchan con cada latido (`c.forma`), las venas de los brazos se le encienden del hombro a la mano (`uFuria.z`, `pelaje_glsl.ts`), el canto del hacha no se apaga, y todo el vapor que le sale es rojo (`rojoV`), los siete segundos que le dura.
- Los del último invierno están a cuatro celdas y no a siete, y son dos cosas y no una sola del mismo gris: la ropa oscura con sus pliegues y la nieve que el viento les pegó en los hombros, la cabeza y el pecho. Cada uno lleva lo suyo (`Rasgos`, `LLEVA`): el remo plantado, el hacha al hombro, los cuernos, la barba de hielo.
- El hielo tiene tres rajas que mandan, abiertas, con la pared de allá y el fondo, y las demás finas. En la iglesia el alarido es un anillo de polvo que sale de los pies pegado al piso.
- Las chispas del hierro son rayitas cortas y tibias, y en la carne no salta ninguna (`__chispasCuadro`).

**Para volver**: antes de cargar, `__sangreAstilla` (toda la de antes), `__rioTubos`, `__escarchaPintada`. En cualquier momento, `__recortes3d`, `__sinRecibe`, `__sinPeso3d`, `__sombraConos`, `__chispasCuadro`.

**Para quien siga con el golpe de los seis héroes**
- **El arco de cada arma.** Berserker: `hachazo3d.ts`, `Estela` (el borrón del hierro, 75 ms) y `Arrastre` (lo que se lleva del aire: es el arco que parece agua), y los suelta `lleva()` en `poderes_berserker3d.ts`. Templario: `fe3d.ts`, `Estelas`. Monje: `poderes_monje3d_b.ts`, `Estelas`, y las láminas `luna` y `raya` de `poderes_monje3d.ts`. Cualquier arma con fuego, hielo, rayo, veneno, sombra o sangre suma la suya: `armas3d_viva.ts`, `estela()`. La cazadora (lanza) y el alquimista los dibujan en su archivo de poderes (`raya`).
- **El instante del contacto.** Lo decide la lógica: `h.t >= h.golpeEn` en `mundo.ts` (ahí resuelve el golpe y deja `j.golpesPoder` y `j.numeros`). En el mismo cuadro lo leen `Poderes3D.golpes` (`poderes3d.ts`) y el `golpe()` de la clase. El movimiento llega a su `ev.golpe` justo ahí: `actores.ts`, donde dice `golpeEn` (`u0`, y para el berserker `pesa`). El mundo clavado es `clavo` en `gracia3d.ts`.
- **La reacción.** `M.poder.sangre.duele(e, dx, dz, f)`: pone `e.fe3 = { n: 'recibe', t0, dur, x, y, f, v }` (`x, y` es un punto hacia donde lo mandan, `v` de 0 a 3 la manera) y la hace `recibe` en `mente_ve3d.ts`. Más fuerte es subir `f` (tope 1,5) o lo que mueve ahí. Lo que se corre en el piso es `corre3` (`empuja` en `poderes_berserker3d.ts`, `corrido` en `berserker_mango.ts`) y el pecho que se tuerce es `sesga` (`templario3d.ts`).
- **El que muere.** Está, se ve y no se esconde: **sale volando y queda fuera de la foto**. Con un golpe común en las Dunas (`CADAVER=3` en `sangre.cjs`: cuánto se corrió a cada rato) el berserker lo manda a 9 celdas, el monje a 6,7, el templario a 5,9 y la cazadora a 5,5. Al segundo y medio ya está quieto en el piso y se queda unos diez minutos. Donde murió solo queda la mancha. La fuerza sale de `muere()` en `actores.ts` (`c.suelta(dx * (2.6 + f * 2.6), 1.1 + f * 1.5, ..., { f: 4 + f * 3.2 })`, con un `f` que con un héroe pesado casi siempre llega a su tope de 2,4), y el berserker le suma el envión de `avienta` (lo llama `empuja`, `poderes_berserker3d.ts`). Para que caiga a dos o tres celdas, al lado de su sangre, alcanza con bajar esos números.

**Lo que cuesta** (modo teléfono, en la nube y sin tarjeta, con la máquina cargada: sirve para comparar y no para saber cuánto da un iPhone):
- El procesador: 0,03 ms por golpe contra 0,01 de antes, y 0,03 ms por cuadro con diez golpes encima contra 0,01 (`MICRO=1`).
- El cuadro entero, el mismo con esta sangre y con la de antes, uno y uno, ocho heridos y cuarenta golpes en el piso (`PAR=1`): Dunas 330 ms contra 315, Páramo 589 contra 631 y 538 contra 614. Da lo mismo, más o menos un 5 %.
- Donde no hay sangre cerca no se lee su lámina (`uHaySangre`, y en el pasto solo la hoja que la toca).
- `limites.cjs movil` en el Páramo, las Dunas y la Selva: todo cabe (16 texturas el que más, el tope de un iPhone). El menú de la mesa también.
- Al azar en modo teléfono: 150 del berserker con sus tres ramas (Páramo, Dunas, Cripta y nieve) y 50 con cada uno de los otros cinco, sin un error. Ninguno arma un programa en mitad de la pelea, salvo el de la huella en la arena, que se arma con el primer paso y ya era así (`desierto3d.ts`).
- `vivos.cjs`: del Páramo al Refugio queda viva una sola tierra.

**Lo que costó, para el que siga**
- Las manchas se vuelven óvalos si salen de la lámina de 4 puntos por celda (`estado.ts`). La forma necesita 16.
- Un hilo de un punto con contorno es un alambre negro: el tipo 90 no lleva contorno (`luz.ts`).
- Lo que va en la luz de siempre, de noche, no se ve por más rojo que sea. El filo tiene su brillo propio, apenas.
- `uniform float uClaro` no está en todos los cuerpos. Antes de usar uno de `comunes` en `materia.ts`, mirar que esté declarado, o cada cuerpo sale sin programa.

## Sentarse (2 ene 2027)

El verbo del acto 4 es quedarse. El que se queda quieto a menos de un paso mirando un banco se sienta solo (a los 0,75 s), y el que toca un banco va y se sienta. No sale ningún letrero. Con un enemigo que ya lo vio a menos de 15 celdas, no, y si aparece se para. `__deSiempreDePie` lo apaga todo.

**Un toque a otra cosa nunca es para sentarse**: al que toca a alguien, un cofre, algo del piso, una salida o el portal no se lo sienta ni al tocar, ni al llegar, ni cuando termina, aunque quede pegado a un banco y mirándolo. Recién cuando vuelve a andar por andar. `main.ts` deja dicho qué se tocó (`h.toco3`) y `Asientos3D.paso` lo respeta. Con la palanca, o sosteniendo el dedo para andar, nadie tocó un banco. Sentado, a la gente que tiene a mano le habla sin pararse, y todo lo demás lo toma de pie. El que toca el banco camina hasta el frente (antes se quedaba del lado que le tocara, hasta atrás).

**Cada uno a su manera** (`sentarse`, `sentado`, `pararse`, en `cuerpos/sentarse_como.py`):

| Héroe | Cómo | Se sienta, el bucle y se para (s) | KB |
|---|---|---|---|
| Arcanista | Se recoge la falda, la espalda derecha, la vara atravesada en las rodillas. Abre la mano y se mira los dedos | 1,35 · 8,0 · 0,5 | 129 |
| Monje | En el borde, las manos abiertas en los muslos, los ojos cerrados. Respira en cuatro | 1,2 · 8,0 · 0,5 | 95 |
| Alquimista | Se deja caer, resopla, saca un frasco y lo calienta con las dos manos. Lo agita y lo mira | 1,5 · 7,6 · 0,5 | 86 |
| Cazadora | Un pie en el banco, el mentón en esa rodilla, el arco a mano. No deja de mirar alrededor | 1,3 · 8,4 · 0,5 | 89 |
| Templario | La armadura no lo deja: planta la espada y baja agarrado de ella. Las dos manos en el pomo, la cabeza abajo | 1,6 · 8,6 · 0,5 | 105 |
| Berserker | Hace crujir la tabla. Los codos en las rodillas, el hacha recostada. Mira un fuego aunque no haya | 1,45 · 9,0 · 0,5 | 124 |

**Dónde vive**
- Los movimientos van sueltos en `juego/acto1/cuerpos/sentarse/<heroe>.bin`. Los `.c3d` publicados no se abren: los clips que ya tenían quedaron byte por byte. Se bajan solo cuando hay un asiento a menos de 24 celdas, y se le suman al cuerpo (`trae` y `suma` en `sentarse3d.ts`). Entran solos en lo de jugar sin internet (1,2 MB los doce archivos). Hay otro juego por héroe para un asiento alto, de alguien mucho más grande (ver `acto4_3d.md`).
- `sentarse3d.ts` manda: arrimarse (`Pasos`: da los que hagan falta y cada pie queda clavado hasta que le toca), bajar, estar y pararse. `sentarse_que.ts` tiene lo poco que necesitan las armas. `thor_rodilla.ts` trae a Thor, y `sentarse_oye.ts` lo que se oye.
- **El alto del asiento es un número** en metros: la cadera baja o sube lo que falte y las rodillas se acomodan. Medido de 0,42 a 0,62: la cadera queda a la misma distancia de la tabla en los cuatro altos. Lo que se apoya en el piso (la espada del templario) gira sobre la mano hasta que la punta toca, mida lo que mida.
- **Salir andando** (`Salida`): la lógica no se entera de nada, el héroe ya va andando. El cuerpo sale detrás y la alcanza, un pie va a donde cae el paso que viene, el otro empuja con la punta clavada y el talón que sube, y a los 0,25 s la marcha de siempre sigue con ese pie recién apoyado.
- Sentado, lo que arde baja a brasa (`brasa3` en el cuerpo y `brio` en el arma: el brío del templario, la llama, la luz) y vuelve al pararse. La vida vuelve un 1,2 % por segundo si no hay otro calor cerca. La cámara baja en cuatro segundos y se queda (`gracia3d.posa`, 1,68 veces, 1,95 en el teléfono). Si el guion pasea la vista, le cede el lugar y después vuelve a bajar. `__sinArrimo` la deja quieta.

**Poner un asiento nuevo**: `M.asientos.pon({ id, x, z, giro, alto, fondo })` desde el guion de la tierra, o `(M.sientan ??= []).push({...})` si el guion se arma antes que el mundo (así lo hace el Muelle). `x`, `z` es el medio del asiento en celdas, `giro` hacia dónde mira, `alto` en metros, `fondo` del medio al borde de adelante en celdas. `si(j)` dice si se puede ahora y `al(sentado, j)` avisa. Los enseres `banco` que miran a un fuego y los `sah_poyo` se hallan solos (`BUSCA`). Hay en los nueve bancos del Fortín (en el que llena la familia no cabe nadie, y el del perro es paja) y en el décimo, en los cuatro del Refugio que miran a un fuego, en los dos poyos del Oasis entre cojín y cojín, y en uno nuevo del Muelle al lado de la olla (ahí la vista no baja, `cerca: 0`: abajo lo tapaban las matas). En el de Ulfar se sienta al lado de Ulfar, y la Vieja tiene el suyo. Los recuerdos que había en el banco de dos casas pasaron al otro lado del plato.

**Thor** viene al segundo, se sienta al lado, lo mira tres segundos y le apoya la cabeza en la rodilla (la que tenga libre). Suspira. La rodilla se busca en el cuerpo de verdad, así que da lo mismo quién sea y qué tan alto esté. `__sinThorRodilla`.

**Lo que de pie no se oye** (a los catorce segundos, muy bajito, nadie lo explica y no da nada. `__sinOyeSentado`):
- Refugio: Lys cuenta nueve en voz alta y los catres son once. Se oyen dos respiraciones de más, cada una a su paso, y al rato una sola.
- Oasis: alguien saca agua del pozo, la cadena, el balde que llega abajo, las gotas. No hay nadie.
- Muelle: debajo de las tablas contestan el tambor. Dos golpes, y esperan.
- Fortín: el banco cruje al lado de uno, como cuando alguien más se sienta. Un aire que se suelta, y de la montaña, lejos, la nana.

**Medido**
- `arma.mjs silla` (sin navegador, el actor de verdad, 16 corridas por alto: ocho rumbos corriendo y ocho caminando): un pie apoyado se corre 1,2 cm o menos al arrimarse, 0,7 al bajar, 0,3 sentado y 1,4 al irse. Andando a los 0,25 s, sin que la lógica espere. Para comparar: echar a andar de pie, en todo el juego, arrastra de 67 a 85 cm en el primer medio segundo.
- `sentarse.py mide`: con la piel de verdad, los pies se corren 1,6 cm o menos en cada movimiento. El cuerpo entra 2 a 6 cm en la tabla (la carne que apoya).
- `sentarse_azar.cjs`: 200 acciones al azar en cada pueblo (sentarse, tocar, irse, zigzag, pegar, que le peguen, un enemigo encima, la bandera). Nadie trabado. De las 38 veces que le salió un enemigo, las 38 quedó de pie. El que quiso andar anduvo a 3,5 celdas por segundo o más contando el arranque. Y 190 veces tocó a alguien, un cofre, algo del piso o una salida pegados a un banco (de lejos, al lado o ya sentado): ninguna se confundió.
- `sentarse_toca.cjs`: lo mismo en el juego entero, con clics de PC y toques de teléfono de verdad, parado a medio paso del banco y mirándolo. Ninguna cosa se confundió, y se sentó en los doce bancos que tocó (siete en PC y cinco en el teléfono).
- En un iPhone cabe (`limites.cjs movil` en el Fortín, el Refugio y el Muelle) y queda una sola tierra viva (`vivos.cjs`). Los cuatro que juegan el Fortín solos (`fortin_bot.mjs`) pasan.

**Herramientas**: `sentarse.py` (`escribe`, `tira`, `mide`), `arma.mjs silla`, `sentarse.cjs` (cualquier héroe en cualquier banco, con su reloj), `sentarse_azar.cjs` y `sentarse_toca.cjs`.

**Lo que costó, para el que siga**
- La capa no se mete debajo de la tabla si el banco «sube» desde el piso mientras se simula, y la falda si el banco llega desde atrás.
- Con los codos atrás, las hombreras del templario rompían la capa. La espada va plantada adelante y se inclina hacia él.
- Un movimiento de un solo cuadro no puede ser bucle: da números que no son y la pantalla se pone negra.
- El nombre de un sonido que no existe no avisa, se queda mudo (`s_piedra`, `espada_suelo`, `placas`).
- La lógica no deja a nadie a menos de 0,3 de una celda cerrada: Thor se quedaba caminando en el sitio sin llegar, y el héroe que tocaba un banco, corriendo contra él. Los últimos pasos los da al arrimarse. (Pasa igual, desde antes, con un toque a cualquier cosa cerrada que no sea un banco.)
- Al que está sentado y toca otro banco hay que esperarlo: el camino de siempre lo llevaba a la espalda del banco y ahí se quedaba.
- En `sentarse.cjs` los archivos no llegan mientras corre el reloj de mentira: hay que esperar `S.alista()` antes.

**Lo flojo**: nadie lo vio en un iPhone ni con una tarjeta de verdad, y nadie oyó los sonidos. La ropa larga se esconde hasta 19 cm dentro del asiento, debajo del cuerpo: no se ve, pero está. Al irse corriendo las manos pasan de las rodillas a la carrera en 0,15 s y en el berserker es un latigazo. De espaldas a la cámara el gesto de las manos no se lee, se lee la espalda. Con un arma de dos manos prestada se ve la pose de la suya. `Salida` arreglaría también el que echa a andar de pie, que hoy arrastra un pie: no se tocó porque es de todos.
