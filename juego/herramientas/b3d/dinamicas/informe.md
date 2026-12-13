# Auditoría de las dinámicas de juego (13 dic 2026, rama `auditoria-dinamicas` sobre `movimiento`)

Pedido de Rick: "Quiero que seas crítico y que el juego suba de nivel. Incluidos los jefes y monstruos. Las dinámicas de juego."
Esto es solo auditoría: no se tocó código del juego. El arte ya lo cubre `PLAN_PULIDO_3D.md`.

## Cómo se midió

- **Código**: `juego/src/juego/mundo.ts` (maniobras 928 a 1075, IA del monstruo 2560 a 2650, golpe 3147 a 3190, `crearMonstruo`
  452, `poblar` 483 a 560, `danar` 763 a 925, `morirMonstruo` 1145), `familias.ts`, `mov_vivo.ts`, `datos/monstruos.ts`,
  `datos/clases.ts`, `render/escena.ts` (los avisos en el piso, 472 a 500).
- **Simulador de jefes nuevo**, `juego/herramientas/t3500_jefes_sim.mts` (sale de t1010: el mismo héroe típico, la misma zona real,
  sin pantalla). El héroe del nivel de la zona aparece a 8 casillas del jefe, le pega con su poder principal (o al esbirro que tenga
  pegado), toma poción al 45 % de vida (instantánea, 45 %, cada 2,5 s: es más generoso que el juego, donde cura en 4 s). Reparte el
  daño recibido por quién y cómo: golpe del jefe sin aviso, maniobra con aviso, tiro, esbirros, área. Con `ESQUIVA=1` el jugador sale
  de toda marca de maniobra o aliento mientras está en aviso. **8 jefes de acto x 8 clases x 2 semillas, quieto y esquivando (256
  peleas)** y **8 jefes de zona x 8 clases (64 peleas)**. Resultados en `/tmp/requiem-pruebas/dinamicas/jefes_quieto.json`,
  `jefes_esquiva.json` y `zona.json`.
- **t1010 con `--diag`**, niveles 5, 13 y 35, 2 semillas, las 8 clases (`t1010.md`, `t1010.log`).
- **Videos de jefes** con `t770_video.cjs jefes`: la Abadesa, Ozmaren y Hjaldur (260 cuadros cada uno, el héroe quieto e
  invulnerable). Tiras en `juego/herramientas/b3d/dinamicas/tira_<jefe>.jpg`, los mp4 en `/tmp/requiem-pruebas/dinamicas/vid`.
- **t3301 (los primeros 10 minutos)** en PC, berserker, una corrida con la nube cargada por otras sesiones (carga 15 a 47 en 4
  núcleos: los tiempos de reloj real de esta corrida valen poco).

---

## Diagnóstico

### Lo que está bien (y es base sólida)

- **El lenguaje de la maniobra existe**: aviso de 0,6 a 0,9 s con marca roja en el piso que se llena (disco, carril, abanico,
  charcos), ventana de castigo después (`recupera`, 0,5 a 1,1 s), la embestida que choca con un muro deja aturdido al bruto. Es más
  de lo que tiene Diablo 2.
- **La sensación del golpe**: congelado de impacto por clase, patada de cámara, el común que trastabilla con más del 12 % de su vida
  o con un crítico, el que muere sale despedido, el que revienta. Bien hecho.
- **El frente** (2 a 4 pegando a la vez, turnos, la escolta como segunda oleada) y las **siete firmas de familia** (agarre, rearme,
  llamada, manada, embestida que rompe, emboscada, aparecida que te atraviesa). Son lo mejor de las dinámicas.
- **Ozmaren** es el único jefe con pelea propia: el aliento en cono con aviso y el pecho que se abre (núcleo expuesto 4,5 s con
  daño x2). Es la plantilla de lo que tendrían que ser los otros seis.
- Reglas de Diablo 2 bien puestas: inmunidades con quiebre, maldiciones con sello esquivable, aguante, cadáver.

### Lo que está flojo

**1. Los siete jefes de acto son el mismo jefe con otro dibujo.** `maniobrasDe` (mundo.ts:950): todo `ia: 'jefe'` con proyectil
(los siete lo tienen) recibe pisotón, abanico y charcos. Más: invocar a su bicho cada 12 s (hasta 4), la escolta por oleadas y la
nova de 12 proyectiles. Lo único propio es el elemento, el sprite, la frase y, en Ozmaren, el aliento y el núcleo. Aun-Saar, el dios
del final, pelea exactamente como la Abadesa del acto 1.

**2. Las "fases" no son fases.** mundo.ts:2638: al 66 % y al 33 % el jefe gana 15 % de velocidad, suelta una nova de 12 proyectiles,
grita "¡Se enfurece!" y sus maniobras salen un 30 % más seguido. No cambia el patrón, ni la arena, ni lo que pide al jugador.

**3. Esquivar casi no importa: el jefe se gana tomando pociones.** Daño recibido por fuente (en % del total, 128 peleas):

| jefe | golpe del jefe sin aviso | maniobra con aviso | charcos y explosiones (área) | esbirros |
|---|---|---|---|---|
| Madre del Pozo (a1_guarida) | 69 % | 19 % | 5 % | 6 % |
| Abadesa (a1_pozo) | 33 % | 14 % | 15 % | 35 % |
| Khamer-Ul | 39 % | 16 % | 7 % | 35 % |
| Madre Ciénaga | 38 % | 15 % | 7 % | 39 % |
| Hjaldur | 39 % | 19 % | 17 % | 22 % |
| Ozmaren | 34 % | 16 % (aliento 1 %) | 19 % | 28 % |
| La Campana | 39 % | 20 % | 26 % | 10 % |
| Aun-Saar | 46 % | 20 % | 25 % | 8 % |

  - Lo que avisa es un 15 a 20 % del daño (35 a 45 % si se suman los charcos). El resto es el golpe básico, que sale cada 0,5 a
    1,1 s (`iniciarAtaque`, mundo.ts:3154), sin marca, y los esbirros.
  - **El aliento de Ozmaren, su ataque de firma, es el 1 % del daño.**
  - El jugador que **esquiva toda marca a tiempo** recibe solo un 16 % menos de daño (558 a 471 vidas enteras en 128 peleas) y gasta
    un 17 % menos de pociones (1176 a 973). Además tarda un 14 % más (mediana 51 a 58 s).
  - Causa en números: una maniobra pega 1,15 a 1,35 veces un golpe básico (`golpeManiobra`, mundo.ts:983) y sale cada 3,6 a 5,6 s.
    El golpe básico pega 1 vez y sale 5 veces más seguido. Avisar no vale la pena si lo que avisa no duele más.
  - **Casi no se muere**: 2 muertes en 128 peleas del héroe que no esquiva (la cazadora contra Hjaldur y la nigromante contra
    Aun-Saar). El que esquiva muere 5 veces, 4 de ellas la nigromante (el bot esquiva sin mirar dónde quedan sus invocados: es del bot, no del juego). La vida mínima de casi todas es 0,45: el umbral de la poción. Es un chequeo de pociones, no de juego.

**4. La duración depende de la clase, no del jefe.** Segundos de media por clase (de la más rápida a la más lenta):

| jefe | vida | más rápida | más lenta | razón |
|---|---|---|---|---|
| Madre del Pozo | 770 | 19 (monje) | 50 (alquimista) | 2,7 |
| Abadesa | 4.598 | 35 (monje) | 105 (alquimista) | 3,0 |
| Khamer-Ul | 15.613 | 37 (arcanista) | 127 (monje) | 3,5 |
| Madre Ciénaga | 29.167 | 37 (arcanista) | 120 (berserker) | 3,2 |
| Hjaldur | 38.290 | 27 (templario) | 143 (cazadora) | 5,2 |
| Ozmaren | 44.369 | 31 (berserker) | 226 (cazadora) | 7,2 |
| La Campana | 115.865 | **12 (cazadora)** | 255 (druida) | 21,9 |
| Aun-Saar | 173.895 | 39 (berserker) | 79 (druida) | 2,0 |

  - Mediana 43 a 64 s, que está bien. Pero 20 de 128 peleas duran menos de 30 s, y en las que más duran, 17 piden más de 16
    pociones: el cinturón entero (Ozmaren 117 pociones y 424 s con una cazadora).
  - La Campana que Ahoga, penúltimo jefe del juego, muere en 12 s con la cazadora.

**5. Los jefes de zona son un común inflado.** `poblar` (mundo.ts:503): calidad 2, dos mods al azar y escala 1,15. Les toca el
mismo kit genérico de maniobras. Con eso salen dos extremos:

| jefe de zona | vida | mediana | mín a máx | muertes en 8 peleas |
|---|---|---|---|---|
| Hermana Ívola (a1_cripta, encargo de Tomás) | 260 | **6 s** | 3 a 13 | 0 |
| el Sacerdote Caído del Templo del Sol (a2_sol) | 976 | **5 s** | 3 a 7 | 0 |
| Caballero Muerto (a4_barbaro) | 5.540 | **8 s** | 4 a 24 | 0 |
| Edrin, el que Comió (a1_pastor) | 1.128 | 37 s | 22 a 81 | 6 |
| Carcelero (a1_mina2) | 1.260 | 22 s | 13 a 85 | 9 |
| Verdugo (a1_cata1) | 2.098 | 25 s | 18 a 143 | 0 |
| Varnhul, Dragón de Huesos (a5_santuario1) | **84.694** | 79 s | 32 a 144 | **19, dos peleas perdidas** |

  - Varnhul tiene casi el doble de vida que Ozmaren, el jefe de su propio acto: los `ia: 'jefe'` que no son de acto multiplican
    4 x 0,6 sobre una base enorme (`crearMonstruo`, mundo.ts:456).
  - La Hermana Ívola y el Sacerdote del Sol cierran un encargo con historia y mueren antes de que termine su frase.

**6. Las familias sin firma.** De los 62 monstruos, 19 son `ia: 'normal'`: caminan, pegan y una vez cada 6 a 10 s hacen el golpazo.
Del acto 1 entran ahí el penitente, el necrófago, el bandido, el sin rostro, la gárgola, el guardia corrupto y el desollado.
`abadia1` (la primera mazmorra con historia) tiene 6 tipos y solo dos hacen algo propio: el cultista llama y la monja tira. De los 18
brutos, la mayoría solo tiene embestida, pisotón y golpazo, igual para el ogro, el cangrejo, el gigante y la momia. **Nadie huye
cuando cae su líder, nadie revive a los suyos (salvo el esqueleto que se rearma solo) y nadie explota al llegar.** Esas son tres de
las dinámicas que más recuerda un jugador de Diablo 2 (el caído que huye, el chamán que resucita, el que revienta).

**7. Los mods de élite son números en su mayoría.**

- De 10 mods, 6 solo cambian números: rápido (x1,5 de paso), piel de piedra (x3 de defensa), bruto (x1,5 de daño), espectral
  (35 % de resistencia física), eléctrico (daño de rayo de más y 75 % de resistencia), vampiro (se cura al pegar).
- Ardiente y helado sueltan algo al morir, pero el fuego de ardiente cae a los 0,3 s (`morirMonstruo`, mundo.ts:1211): no se ve
  venir.
- Solo el agorero (maldice con su sello) y el maldito (roba maná y frena) cambian lo que el jugador hace.
- Con el diag de t1010 las élites son la pelea:
  - están en el 23 % de los tramos (352 de 1.558);
  - se llevan el 82 % de las muertes (9 de 11) y el 66 % de las pociones;
  - matan con "bruto + helado", "maldito + agorero", "fuerte + fuerte": son números que se apilan, no mecánicas que se leen.

**8. Contra los comunes no hay pelea.** El diag de t1010 (niveles 5, 13 y 35, 1.558 tramos de pelea) da que el 82 % del tiempo de pelea
**no hay ni un común pegando cuerpo a cuerpo**, el 17 % hay uno y el 1 % dos (media 0,19). En el nivel 5 la vida mínima mediana
por pelea es el 88 %, 2,2 pociones cada 100 bajas, 0 muertes por hora. El frente ordena tanto que el montón no aprieta nunca: en
el acto 1 se gana apretando un botón.

**9. Los avisos no tienen jerarquía.** El zombi y Aun-Saar avisan con el mismo disco rojo que se llena (`render/escena.ts`:472 a
500), el mismo `fx_aviso` en el cuerpo y el mismo gruñido. No hay forma de saber de un vistazo si lo que viene es un rasguño o la
mitad de la vida. Diablo 2 no tenía avisos; superarlo es tener avisos que se lean como amenazas distintas.

**10. Lo que se ve en los videos** (tiras en `juego/herramientas/b3d/dinamicas/`):

- Los tres jefes se plantan encima del héroe y no se mueven más:
  - la Abadesa queda 6,4 s en el mismo punto;
  - entre golpe y golpe se queda quieta: el 23 % de los cuadros de la Abadesa y el 22 a 28 % de los de Ozmaren y Hjaldur;
  - el cuerpo del jefe tapa al héroe (Hjaldur lo cubre con la capa).
- Ozmaren sí corre (27 cuadros de correr: la embestida).
- La pelea es un intercambio estático cuerpo contra cuerpo con un disco rojo cada 4 s.

**11. El ritmo de la primera hora.**

- Los primeros minutos los arregló "Los primeros 10 minutos" (11 dic) y siguen bien. t3301 hoy, en PC y con la nube cargada:
  - control a los 14,9 s;
  - primera pelea a 14,7 s del control;
  - primer raro a 22,4 s del control («Mordisco Lunar»).
- La subida al nivel 2 no llegó en 185 s de juego (el 11 dic llegaba a los 75 a 87 s). Con carga 15 a 47 no se puede afirmar que
  sea un retroceso: hay que volver a medirlo con la nube libre.
- Del nivel 5 al 13 el sim da unas 410 bajas (curva `xpPara`, 220 x (n − 1)^2,5, y 90 a 540 de experiencia por baja). A 15 bajas
  por minuto son unos 30 minutos solo de pelea, sin peligro (lo del punto 8).
- La primera decisión interesante es la elección del pastor (Edrin, `m1_pastor`) o la del relicario (`m1_reliquia`), y las dos son
  laterales.
- Antes de eso solo hay élites y botín. Los momentos muertos están entre el primer raro (minuto 1) y la Madre del Pozo (el primer
  jefe):
  - todo cae solo;
  - la Madre del Pozo muere en 19 a 50 s sin poner en riesgo a nadie (0 muertes, 2 a 14 pociones).

**12. Progresión.**

- Las habilidades sí cambian el juego en la forma: trampas, auras, maldiciones, invocaciones, formas, cargas, combos y furia (240
  habilidades, solo 51 pasivas).
- Pero en Normal nada obliga a usar más de un botón:
  - ningún jefe pide área contra esbirros;
  - ninguno castiga quedarse quieto;
  - ninguno exige cortar un canto ni tiene escudo que romper.
- En Pesadilla e Infierno las inmunidades obligan a cambiar de poder (bien). La curva por dificultad es +35 y +70 % de vida, +15 y
  +30 % de daño y −30 y −60 de resistencias (Diablo 2: −40 y −100).
- Muertes por hora en t1010: 0 en el nivel 5, 1,4 en el 13 y 6,5 en el 35 (la cazadora 10,6 y la nigromante 14,2).
- La dificultad llega tarde y por las élites, no por los jefes.

---

## Mejoras priorizadas

Costo en horas de agente (opus o sonnet con revisión). "Hornea" si hace falta pasar algo por `hornear.mts`. El riesgo para la partida
es para todas **ninguno**: nada de esto se guarda. Son reglas de pelea en memoria, con su bandera `__...Viejo`. Lo único que podría
tocar el guardado es una mejora de botín por fases, y no está en la lista.

### Sin arte nuevo

| # | Mejora | Qué cambia para el jugador | Archivos | Costo | Cómo se mide |
|---|---|---|---|---|---|
| 1 | **Kit propio por jefe de acto, con fases de verdad** (empezando por la Abadesa; ver diseño abajo) | Cada jefe es una pelea que se aprende: patrones que piden moverse, ventanas de castigo, cambio de arena en cada fase | nuevo `juego/jefes.ts` (datos y lógica de cada jefe, como `familias.ts`), un gancho en `actualizarMonstruo` antes de las maniobras, `render/jefes_mundo.ts` para los avisos propios | 6 a 8 h la Abadesa con la infraestructura; 3 a 4 h cada uno de los otros seis | t3500: lo que tiene aviso ≥ 50 % del daño; el que esquiva gasta ≥ 50 % menos pociones que el que no; la mediana de 60 a 120 s y la razón entre clases ≤ 3 |
| 2 | **Avisar es más caro que no avisar**: lo que tiene aviso pega 2,5 a 4 veces un golpe básico y el golpe básico del jefe baja un 30 % | Esquivar importa en todo jefe y élite, no solo en los rehechos | `golpeManiobra` y el `k` de cada maniobra, el daño base del jefe en `crearMonstruo` | 2 h y balance con t1010 y t3500 | el reparto de daño de t3500 y las muertes por hora de t1010 sin esquivar ±20 % |
| 3 | **Avisos con jerarquía**: común (aro fino y tenue), élite (aro doble del color de su mod), jefe (sello propio, sonido propio, 0,9 a 1,2 s) | Se lee de un vistazo qué duele | `render/escena.ts` (472 a 500) pasa a `render/avisos.ts`, `audio/sonido.ts` (3 sonidos) | 4 h | revisión ciega de capturas a 720 y en el teléfono: identificar el tipo de aviso en 1 s |
| 4 | **Vida de los jefes de zona por objetivo de tiempo**: cada jefe de zona apunta a 25 a 45 s con el héroe típico (y Varnhul ≤ la mitad de Ozmaren) | La Hermana Ívola y el Sacerdote del Sol se pelean; Varnhul deja de ser un muro | `crearMonstruo` (el multiplicador 4 x 0,6) o una tabla `VIDA_JEFE_ZONA` | 2 h | t3500 con `JEFES=` de zona: mediana 25 a 45 s y ninguno < 12 s |
| 5 | **Una firma por jefe de zona** sacada de un menú: el Verdugo marca y decapita, el Carcelero tira de la cadena, Edrin carga con el cayado, Ívola se parte en tres aparecidas, Varnhul vuela y escupe en línea | El jefe de zona se recuerda | `juego/jefes.ts` (la misma tabla del 1) | 2 h cada uno, 29 jefes de zona (empezar por los 6 del acto 1) | t3500 por zona: la firma hace ≥ 25 % del daño |
| 6 | **Mods que cambian la pelea**, con las mismas reglas de lectura que las firmas | Cada élite pide otra respuesta | `aplicarMods`, `golpeMonstruo` y `morirMonstruo` en mundo.ts, `datos/monstruos.ts` (MODS) | 6 h | t1010 `--diag`: las muertes por élite reparten entre mods (ninguno > 30 %) |
| | - **eléctrico**: suelta chispas que corren por el piso al recibir golpes | | | | |
| | - **ardiente**: la muerte avisa 0,9 s con el cuerpo que brilla | | | | |
| | - **piel de piedra**: un caparazón que se rompe a golpes y después queda la mitad de la defensa | | | | |
| | - nuevos: **teletransporta** (salta junto al héroe cada 6 s con aviso), **multidisparo**, **escudo de la escolta** (un aura que protege a los suyos hasta que se mata al élite), **vengativo** (al morir uno de los tres, los otros se enfurecen) | | | | |
| 7 | **Firmas para los 'normal' del acto 1**: | El acto 1 deja de ser apretar | `familias.ts` (siete firmas nuevas), su dibujo en `render/familias_mundo.ts` | 8 a 10 h | t3200 por escena, t1010 nivel 5: vida mínima mediana de 88 % a 70 a 80 % |
| | - el **necrófago** come cadáveres y se cura (se le corta pegándole) | | | | |
| | - el **penitente** se flagela y entra en frenesí | | | | |
| | - la **gárgola** es una estatua del mapa que despierta | | | | |
| | - el **sin rostro** grita y apaga los poderes 1,5 s (con aviso) | | | | |
| | - el **desollado** huye a lamerse y vuelve | | | | |
| | - el **guardia corrupto** levanta el escudo y bloquea de frente | | | | |
| | - el **bandido** huye cuando cae su jefe | | | | |
| 8 | **Que el montón apriete**: el frente deja entrar 1 más a la vez en el acto 1 y deja de esperar turno cuando el héroe lleva 3 s sin pegarles | El acto 1 pide algo; el corro sigue legible | `enFrente`, `topeFrente`, `ritmoFrente` (mundo.ts) | 2 h y balance | t1010 diag: comunes pegando media de 0,19 a 0,5 a 0,8; muertes por hora en nivel 5 sigue 0 y pociones por 100 bajas de 2 a 5 a 8 |
| 9 | **Ventanas de castigo que se ven**: después de cada maniobra de jefe, 1,2 a 2 s de vulnerable (daño x1,5) con el cuerpo que jadea y una marca | Vale la pena esquivar y contraatacar | `avanzarManiobra` (la fase `recupera`), `danar` (como `nucleoT`) | 2 h | t3500: el que esquiva termina 15 % más rápido que el que no (hoy 14 % más lento) |
| 10 | **Fin de la pelea a la altura**: el jefe de acto cae en tres tiempos (se arrodilla, el golpe final de cámara lenta si lo das tú, la brasa que sale) y suelta el botín en columna | La victoria se siente ganada | `morirMonstruo`, `main.ts` (la película ya existe) | 3 h | revisión del video |
| 11 | **Primera hora**: la Madre del Pozo con dos fases propias (el capullo y las crías, ver el kit), una elección temprana en la misión principal (`m1_hambre`) y un élite con nombre a la vista en el Páramo | Algo que decidir antes del minuto 15 | `mundo/actos.ts` (texto nuevo, Rick lo lee), `juego/jefes.ts` | 4 h | t3301 + un bot de una hora (a escribir) |

### Con arte nuevo (hornea)

| # | Mejora | Qué pide | Costo |
|---|---|---|---|
| A | Acciones propias de los jefes para cada ataque de firma (la Abadesa que alza el incensario, que se arrodilla, que se hunde en el pozo) | 2 a 4 acciones de jefe nuevas en el motor, hornear `j` y `f` (unos 45 min por tanda) | 3 a 5 h por jefe más el horneado |
| B | Piezas de arena que cambian con la fase (la reja del pozo que se abre, el piso que se quiebra, las campanas que caen) | piezas nuevas en el catálogo con `SOLO=` | 2 h por pieza |
| C | Cuadro de aullar de la manada, de flagelarse del penitente, de comer del necrófago | acciones `especial` de esos cuerpos | 2 h por cuerpo |
| D | Sellos de aviso horneados por jefe (en vez de discos de canvas) | pfx propios | 1 h cada uno |

Todo lo de la tabla "sin arte" funciona primero con las acciones que ya existen (`especial`, `lanzar`, `atacar`, `quieto`, `alto` para
elevar) y los pfx que ya hay. El arte viene después a reemplazar, como en Ozmaren.

---

## Las 5 que haría ya

### 1. La Abadesa Ilvara con kit propio y tres fases (el modelo para los otros seis)

**Por qué ella primero**: es el cierre del acto 1, el primer jefe de acto que ve todo el que juega. Ahora muere en 35 a 105 s parada
encima del héroe.

Reglas para todos los ataques:

- el aviso dura como mínimo 0,9 s en Normal, 0,8 en Pesadilla y 0,7 en Infierno;
- cada ataque con aviso trae su sello propio en el piso, su sonido y una postura;
- lo que avisa pega fuerte (30 a 45 % de la vida de un héroe típico del nivel 13 en Normal);
- su golpe básico pega un 30 % menos que hoy y sale cada 1,4 a 2 s, no cada 0,5 a 1,1;
- después de cada ataque grande queda vulnerable un rato.

Los números están en `KIT_JEFE.abadesa` de `juego/jefes.ts`, con `__jefesViejos` para volver a lo de antes.

**Fase 1, "La misa" (100 a 66 %).** Pelea a media distancia y castiga quedarse cerca o quedarse quieto.

- **Rosario de brasas** (cada 6 a 8 s): alza el rosario y las cuentas se encienden de una en una (1,0 s). Aviso: cinco círculos chicos
  en línea quebrada hacia el héroe, que se encienden en orden. Cae cuenta por cuenta, con 0,12 s entre una y otra. Se esquiva de costado,
  no hacia atrás. Cada cuenta 14 % de la vida.
- **Incensario** (si el héroe está a 2,5 casillas o menos): balancea el incensario (0,9 s, el aro se dibuja mientras gira). Barre un
  círculo de radio 2,6 y deja humo 3 s, que ciega: el héroe ve menos y los números se esconden. 30 %. Después 1,2 s vulnerable (x1,5)
  porque el incensario queda en el piso.
- **Llamada de las hermanas**: igual que hoy, una monja hueca cada 12 s, nunca más de 2.

**Transición (66 %).** Grita, la cámara tiembla, se apagan los braseros de la sala (luz a la mitad) y el pozo del centro se abre.
Sale el aviso de fase "El pozo se abre". 2 s sin atacar: la ventana para curarse.

**Fase 2, "El pozo se abre" (66 a 33 %).** La arena cambia.

- **Brasas del techo** (continuo, cada 3 s): tres a cinco sombras que crecen en el piso durante 1,1 s y caen brasas en radio 1,1 (18 %).
  Se ven y se oyen (chispas que caen, siseo). Obliga a moverse aunque se pelee cuerpo a cuerpo.
- **Canto de la brasa** (cada 14 s): se queda quieta en el borde del pozo y canta 2,5 s. Una barra de canto sobre su cabeza se llena.
  - Si en ese tiempo recibe el 8 % de su vida, o la aturden o congelan (se rompe el canto aunque sea jefe), cae de rodillas 2,5 s (x1,5)
    con "¡Callada!", como la llamada de las familias.
  - Si no, nova de fuego en todo el cuarto salvo un sector de 60° detrás de las columnas, marcado en el piso (55 %).
  - Es la decisión táctica: cortar el canto o cubrirse.
- Rosario e incensario siguen, el rosario cada 9 s.

**Transición (33 %).** Mete las manos en el pozo y saca la brasa. Desde aquí ya no invoca.

**Fase 3, "La brasa en las manos" (33 a 0 %).** Más rápida y más peligrosa, pero con ventanas claras.

- **Barrido de la brasa** (cada 7 s): alza la brasa (1,1 s), aviso de un rayo en línea que va a barrer 100° de izquierda a derecha
  (el arco se pinta entero con la dirección del barrido marcada con cheurones). Barre en 0,8 s. Se esquiva yendo detrás de ella o al
  lado de donde termina (40 %). Después la brasa le quema las manos: 2 s de rodillas (x1,5).
- **Salto al rescoldo** (si el héroe se aleja más de 6): se eleva (`alto`) y cae donde estaba el héroe, con aviso de sombra 0,9 s
  (35 %) y deja un charco de fuego 4 s.
- Las brasas del techo siguen, cada 4 s.

**Muerte.** Se arrodilla, la brasa se le escapa de las manos y sube (es la película del acto 1), 0,4 s de cámara lenta si el golpe es
del héroe.

**Metas medibles** (t3500 con la Abadesa, 8 clases x 4 semillas):

- duración mediana 70 a 110 s, la clase más lenta no más de 3 veces la más rápida;
- lo que tiene aviso y la fase 2 hacen ≥ 55 % del daño;
- el jugador que esquiva gasta ≥ 50 % menos pociones que el que no;
- el que no esquiva muere 1 a 3 veces cada 10 peleas.

En el juego: t770 con las tiras de cada fase y una revisión ciega que pregunta "¿qué hace en esta fase y cómo se esquiva?" mirando
solo el video.

**Costo**: 6 a 8 h (incluye la infraestructura de `juego/jefes.ts`: avisos con forma, barra de canto, vulnerable, transición de
fase, luz de la sala) y su bandera. Sin hornear: rosario y barrido con `lanzar`, incensario con `atacar`, de rodillas con `herido`
en bucle o `quieto` con la cabeza baja (`mira`), salto con `alto`. Más adelante (arte A y B) sus acciones propias y la reja del pozo.

### 2. Los otros seis jefes de acto, con el mismo molde (una idea por jefe, cada uno con 3 fases como la Abadesa)

- **Khamer-Ul, el Rey sin Sombra.**
  - Quiere la sombra del héroe: un ataque lo encadena a la del héroe.
  - Si el héroe pisa la luz de los braseros, su sombra se alarga hasta el Rey y lo cura. Pelear en lo oscuro es la mecánica.
  - Fase 3: se divide en tres reyes y solo el que no tiene sombra es el de verdad.
- **Madre Ciénaga.**
  - Pone huevos con aviso (sacos que laten 4 s): si no se rompen, nacen hombres de la ciénaga.
  - El piso se inunda por sectores.
  - Fase 3: se traga al héroe 2 s y lo escupe con veneno si no la golpea desde dentro (se apretan botones).
- **Hjaldur.**
  - Congela columnas de hielo que bloquean el paso: la arena se cierra.
  - Su hacha lanzada vuelve como un bumerán, con aviso de la línea de ida y vuelta.
  - Fase 3: se pone el yelmo y solo el fuego o el golpe al yelmo roto le hace daño entero.
- **Ozmaren.** Ya tiene aliento y núcleo. Le falta:
  - que el aliento importe: 25 % del daño, no 1 %;
  - fase 2 con el piso de lava que se abre por franjas;
  - fase 3 con el pecho abierto que ya no se cierra, pero pegándole quema al héroe (espinas): la carrera de quién se gasta antes.
- **La Campana que Ahoga.**
  - Cada tañido es una onda de anillo con un hueco: hay que estar en el hueco.
  - Fase 2: el agua sube y frena.
  - Fase 3: tres campanas que tañen en orden, y el orden se aprende.
- **Aun-Saar.**
  - Bebe: cada 20 s absorbe la vida de los esbirros vivos y se cura, así que matarlos rápido es la decisión.
  - Fase 2: el héroe pierde la Marca (sin poderes de recurso 6 s con aviso).
  - Fase 3: la sed, el cuarto se encoge de afuera hacia adentro (anillo de daño que se cierra), una cuenta atrás.

Costo: 3 a 4 h cada uno con la infraestructura de la 1. Medida: la misma de la Abadesa. Rick lee los nombres y los avisos de texto.

### 3. Avisar duele, el golpe básico no (balance de todo el combate)

- `golpeManiobra`:
  - pisotón 2,4;
  - golpazo 2,2;
  - salto 2,4;
  - embestida 2,8;
  - charcos de 0,3 a 0,45 por tick, en una mancha más chica.
- El golpe básico de los jefes de acto x0,7 y su `cd` de 0,5 a 1,1 s a 1,4 a 2 s.
- En las élites, la maniobra x1,6 y el golpe básico x0,85.
- El aliento de Ozmaren hace lo que dice: cono a 0,55 por tick, y sale también desde el fondo de la sala (hoy solo a menos de 7,5).
- Todo con `__avisoBarato` para volver.

Se mide con t3500 (quieto y esquivando) y t1010 (8 clases, niveles 5, 13, 35 y 50):

- lo que tiene aviso pasa del 15 a 20 % del daño a ≥ 45 %;
- las muertes por hora del jugador que no esquiva no suben más de 20 %;
- el que esquiva gasta la mitad de pociones.

Costo 2 h más balance (dos corridas de t1010, unas 2 h de máquina).

### 4. Los avisos con jerarquía y que el jefe no tape al héroe

- **Común**: un aro fino de un punto, color hueso, sin relleno que se llena. Solo la línea que se cierra.
- **Élite**: el aro doble del color de su mod (el ardiente naranja, el helado celeste) y su sonido.
- **Jefe**: su sello propio (la Abadesa un rosetón de brasa, Hjaldur runas de hielo) con relleno que se llena, borde grueso con canto
  oscuro (como los avisos de familias), sonido propio y la postura.
- Una regla: lo que pega más del 25 % de la vida del héroe lleva un **borde blanco que late** en los últimos 0,3 s.
- El jefe que queda pegado y delante del héroe se dibuja a media alfa (la regla `tapa` ya existe para los monstruos y en los videos no
  alcanza a Hjaldur ni a la Abadesa).

Archivos: `render/avisos.ts` nuevo, la sección de `escena.ts` 472 a 500 pasa ahí, `audio/sonido.ts`. Costo 4 h. Se mide con una
revisión ciega de 12 capturas en pc y teléfono ("¿cuánto va a doler esto?").

### 5. Las firmas del acto 1 y las élites que se leen

Las siete firmas de "normal" del acto 1 (la tabla de mejoras, 7) y cuatro mods que cambian la pelea:

- **ardiente**: al morir brilla 0,9 s y revienta;
- **eléctrico**: chispas al recibir golpes;
- **teletransporta**;
- **vengativo**.

Archivos: `familias.ts`, `render/familias_mundo.ts`, `aplicarMods` y `morirMonstruo`. Costo 12 h en total, sin hornear (el
necrófago come con `atacar` en el piso, el penitente con `especial` si lo tiene o `atacar` en el lugar).

Se mide con t3200 por escena (cada firma sale en su escena) y t1010 nivel 5:

- vida mínima mediana de 88 % a 70 a 80 %;
- pociones por 100 bajas de 2 a 5 a 8;
- 0 muertes por hora en el nivel 1 a 5 (`--inicio`).

---

## Lo flojo de esta auditoría (dicho)

- El simulador juega mejor y peor que una persona:
  - toma poción instantánea al 45 % sin límite (el juego cura en 4 s y el cinturón tiene 16);
  - no usa un segundo poder;
  - esquiva "perfecto" solo de las marcas, sin moverse por el golpe básico.
  Por eso los números de pociones son una cota, no la experiencia exacta. Lo que no depende de eso es el reparto del daño y la duración.
- En el sim, "golpe del jefe sin aviso" incluye sus proyectiles cuando está pegado (se cuenta por distancia).
- Los videos de t770 son del héroe quieto e invulnerable: sirven para ver el patrón del jefe, no la pelea.
- t3301 corrió con la máquina muy cargada. El nivel 2 a 185 s sin llegar hay que confirmarlo con la nube libre.
- No se jugó en un PC con tarjeta ni en el teléfono de verdad. Nada se oyó.
