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
