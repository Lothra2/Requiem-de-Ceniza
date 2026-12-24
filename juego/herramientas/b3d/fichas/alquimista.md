# Ficha de lectura: la alquimista novata (modo B)

Hoja: `referencias/alquimista_hoja.jpg`. La hoja ya es casi la novata (decisión de Rick, 13 dic): no lleva armadura, solo la ropa del
oficio. Lo que llega con lo que cae son el yelmo o la máscara, las hombreras, el cuero tachonado y la capa.

## Silueta

Una mujer delgada y derecha con un abrigo largo de cuero pardo, abierto adelante y roto en jirones a media pantorrilla, el delantal de
cuero encima con la canana de frascos de colores cruzada en el peto, el cinto ancho con las bolsas y un frasco linterna que brilla en la
cadera, las mangas arremangadas al codo con la camisa gris enrollada, guantes largos, botas altas con hebillas, el pelo cobrizo recogido en
un moño revuelto con mechones sueltos y las gafas de latón sobre la cabeza. La ballesta cuelga de la mano derecha con el arco abajo.

## Proporciones

- Adulta delgada de unas 7,5 cabezas: cabeza 0,93, figura 1,02, torso y brazos 1,1, piernas 1,24, hombros angostos (`ancho` 0,88), pies
  0,9. Unos 86 puntos hasta la coronilla en quieto (la cazadora 87, el monje 84).
- El abrigo llega a media pantorrilla, más derecho que una falda; el delantal, un palmo bajo la rodilla.
- La canana cruza el peto del hombro izquierdo a las costillas derechas; los frascos son de un dedo de largo.
- Las botas suben hasta debajo de la rodilla, con la vuelta arriba y dos correas.
- La ballesta: la caja de unos 0,6 m, el arco de hierro de unos 0,55 m de punta a punta.

## Paleta (muestreada de la hoja con PIL, percentil 10 / 50 / 90 sobre zonas sin fondo; la rampa sube un poco para el juego)

| qué | hoja | rampa del B |
| - | - | - |
| abrigo de cuero pardo | `#110c06` / `#32261a` / `#56483f` (lo vivo `#402a1c`) | `b_aq_abrigo` (de `#0e0906` a `#8e6a4c`) |
| delantal | `#0d0e09` / `#322419` / `#57422f` | `b_aq_delantal` (un tono más hondo y frío), `b_aq_gastada` lo gastado, `b_aq_sangre` la mancha |
| camisa gris | `#292017` / `#504033` / `#74665b` | `b_aq_camisa` |
| piel tibia con pecas | `#50291a` / `#8e583e` / `#b18e72` | `b_aq_piel`, `b_aq_labio` |
| pelo cobrizo | `#2a160b` / `#694934` / `#bc9377` | `b_aq_pelo`, `b_aq_pelo2` lo hondo (más rojo que la hoja: a escala de juego el pardo se perdía en el abrigo) |
| latón de las gafas y las tapas | `#332b1e` / `#735e41` | `b_aq_laton`, el vidrio `b_aq_lente` |
| guantes | `#33302b` / `#5a4a3b` | `b_aq_guante` |
| calzón | `#130e0a` / `#30211a` | `b_aq_pantalon` (subido: en la cripta lo negro de abajo se perdía) |
| botas | `#37261c` / `#483429` | `b_aq_bota` (más claras que la hoja, por el piso oscuro), correas `b_aq_cinto` |
| cinto y bolsas | `#261b15` / `#513f33` | `b_aq_cinto`, `b_aq_bolsa` |
| madera de la ballesta | `#3a2f29` / `#5c4639` | `b_aq_madera`, el hierro `b_aq_hierro`, la cuerda `b_aq_cuerda` |
| frascos | verde `#33411e`, naranja `#c27736`, azul `#2c3b42` | `b_aq_verde`, `b_aq_naranja`, `b_aq_rojo`, `b_aq_azul`, que brillan (bandera 2) |
| la linterna | `#c27736` / `#f6dfad` | `fuego` (brilla) |

## Los 3 rasgos que se tienen que leer a escala de juego (unos 86 puntos)

1. **La canana de frascos de colores y el frasco linterna**: una fila de puntos verde, naranja, rojo y azul en diagonal sobre el pecho
   pardo, y la brasa amarilla en la cadera. Es lo único de color vivo de la figura.
2. **El pelo cobrizo con las gafas de latón arriba**: la cabeza roja con dos puntos de latón encima (no sobre los ojos: ahí se leían como
   anteojos) y el moño atrás.
3. **El abrigo largo roto y el delantal**: la silueta se abre en jirones a media pantorrilla, con las botas claras abajo; las mangas
   arremangadas dejan dos aros grises en los codos.

## La ballesta (el arma de salida: `arma.tipo: 'ballesta'`, la base de `nuevoHeroe` es la de escalón 0 de su familia)

- **Quieto**: de pie, derecha (`Idle_Loop`, antes `Idle_Lantern_Loop` con la mano en alto), la ballesta colgando de la mano derecha por la
  caja, el arco abajo junto a la rodilla, como en la hoja. La otra mano suelta.
- **Caminar** (`Walk_Loop`, antes `Walk_Carry_Loop`) **y correr**: la ballesta colgando, se mece con el brazo.
- **Atacar**: la alza y apunta con el brazo tendido (`Pistol_Aim_Neutral`, sin tocar), con el retroceso.
- **Lanzar**: la ballesta queda en la derecha; la izquierda saca el frasco verde que brilla y lo tira (sin tocar).
- **Morir**: se suelta como cualquier arma.
- Una ballesta que cae se arma con la ballesta de siempre; la de la hoja (`arma.aq`) es solo la del diseño.

## Lo que no va en la novata

La segunda canana del cinto, las cadenas del cinto y el tubo de vidrio grande: queda uno chico. Lo demás de la hoja va.

## Cómo quedó (17 dic)

- **Diseño** en `disenos_b.json` (`alquimista`), lo de antes en `antesAq`: `__alquimistaVieja` en la página vuelve al diseño de antes. Para
  hornear el antes: `BANDERAS=__alquimistaVieja node hornear_b.cjs alquimista` (también vuelve el reposo con la mano en alto y el andar con
  carga; `ALQUIMISTA_VIEJA=1` hace lo mismo).
- **Abrigo**: `torso` camisa gris con `abrigo` (abierto adelante, `mangas: false`) y un `jirones` corto a la cadera. `ensancha` y
  `rodillaK` (nuevos en `faldaJirones`, por omisión lo de siempre) lo dejan caer más derecho. Ojo: un `borde` o un `musgo` de otro material
  en `faldaJirones` interpola el índice del material entre vértices y salen puntos rojos: van sin ellos.
- **Todo lo propio** (`aq` en el diseño, `alquimistaB` en pintar_b.html): `gafasAq`, el cuello alto con las solapas, la manga arremangada
  (`aq.brazo` en `matDe` y los aros de la camisa enrollada), la caña de los guantes, las correas y la vuelta de las botas, `delantalAq`
  (piel por cara, el ruedo roto, las tiras al cuello), la canana, la linterna con su jaula y el tubo de vidrio. Lo del abrigo y la camisa
  se va con un pecho que cae; la caña de los guantes y las correas, con otros guantes u otras botas. El delantal, la canana y la linterna se
  quedan (son de la clase, como la calavera del nigromante).
- **Pelo** (`peinado: 'alquimista'`, `peloAlquimista`): la masa honda, mechones peinados atrás, el moño revuelto con puntas, mechones sueltos a
  los lados de la cara y el flequillo corto. **Cara**: la de la cazadora (`caraCazadoraB`) sin la cicatriz y con su labio.
- **Ballesta** (`arma.aq`): caja con culata, riel, gatillo, arco de hierro con las puntas, la cuerda clara, el estribo y la nuez.
- Rampas nuevas `b_aq_*` en `datos_b.mts`, metidas en `materiales.json` sin regenerar `datos_b.json`.
