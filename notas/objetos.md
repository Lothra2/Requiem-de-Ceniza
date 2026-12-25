# Objetos, trajes, botín, relicario, armas y armaduras

## Objetos y ambientación

- **Lo que se ve puesto es lo del ícono**: `src/engine/gotico/apariencia.ts` traduce cada casilla al cuerpo. Los escudos y
  los talismanes de mano se arman con el mismo modelo del ícono (`escudoPuesto` en `iconos3d.ts`). Se revisa con
  `juego/herramientas/t720_escudo.cjs <base> <clase>`.
- **Reliquias** (`juego/src/datos/reliquias.ts`): únicos y legendarios en formato de tabla, uno de arranque por clase.
  `req` fija el nivel necesario aunque caigan más adelante. Se agregan filas ahí.
  Cada una lleva su **aspecto propio** en la tabla `ASPECTO` del mismo archivo (línea, grado, color, ribete, gema y
  brillo para armadura, `cara` para escudos, `arma` con metal, gema y nivel de forja): se ve en la casilla y puesto.
  Una reliquia sin fila en `ASPECTO` sale con el aspecto de su base: no entregar reliquias así. Se revisa con
  `juego/herramientas/t740_reliquias.cjs`.
- **Trajes** (`juego/src/datos/trajes.ts`): cada armadura que cae (pecho, casco, guantes, botas, cinto) lleva su traje:
  línea por la base (tela, cuero, tachonado, malla, placas, hueso), color de tela o cuero y metal de la placa o la cota
  según la tierra del acto (por el nivel del objeto; más allá del 64 cualquiera), ribete por rareza (nada o paño en lo
  común, bronce o acero en lo mágico, oro o plata en lo raro, oro entero solo en lo raro), tabardo, y corte (túnica,
  hábito, vestido, camisa, pieles, púas). Sale de `uid` + base + nivel + rareza: no se guarda nada y las piezas viejas
  también lo tienen. `aLoot` lo pone en `design.traje`, el ícono lo lee en `iconoDeLoot`/`estilo` y el cuerpo en
  `trajePecho` (apariencia.ts). Reliquias, conjuntos, míticas, épicas y coronas no pasan por ahí. Antes el 54 % de los
  pechos era la túnica morada (el color de la tela salía solo del escalón) y los cascos de hierro se veían de cuero.
  Diagnóstico: `npx tsx juego/herramientas/t850_trajes.mts 4000 40`. Lámina (héroe e íconos):
  `npx tsx juego/herramientas/t851_lamina_trajes.mts <clase> 24 && python3 juego/herramientas/t851_lamina.py <clase>`.
  En el juego: `t852_traje_vivo.cjs <clase> <semilla>`.
- **Cascos forjados** (`cascoForma` en `iconos3d.ts`): el casco que se lleva puesto se arma con el mismo modelo del
  ícono (`cascoPuesto`, como los escudos), con los materiales del cuerpo (`matCu`, metales y cueros pulidos para que en
  14 puntos de cabeza no se lean como piedra). Cada base tiene su forma en `traje.corte` (dado propio, no mueve nada):
  capucha, turbante, gorro, cofia, nasal, abierto, celada, bacinete, gran_yelmo, astado, mascara, calavera y ciervo; sin
  traje sale por línea y nivel (`formaCasco`). Vistas, ranuras y respiros son piezas oscuras por fuera de la cáscara, nunca
  `resta` (cavaría la cara). Unidades de cabeza: ojos a 0,75 y la nariz llega a 5,3 adelante (lo cerrado va más afuera).
  Las coronas y la capucha también usan su ícono puesto. La capucha cava su abertura con `resta`: por eso `personaje`
  pone al principio lo de la cabeza que cava (así no cava la cara). Los yelmos cerrados tapan la barba. Guantes, vendas
  y botas llevan `ribete` (`ribeteCuerpo`): una banda en el puño y la caña. En la casilla, la cara abierta muestra el
  cuenco forrado oscuro con degradé hacia el fondo, canto acolchado con pespunte y costuras finas
  (`forroInterior`), no un hoyo negro ni bolas.
- **Metales de las piezas que caen** (`tintes.ts`): oro, bronce y acero de trajes y cascos usan `cu_oro_pieza`,
  `cu_bronce_pieza` y `cu_placa_pieza`, con la saturación del ícono (los de siempre salían más naranjas y vivos puestos).
  Los `cu_oro`, `cu_bronce` y `cu_placa` de siempre quedan para lo horneado: no tocarlos sin volver a hornear.
- (Cascos, historia) Antes los cascos forjados de `armadura.ts` quedaban hundidos en la cabeza del héroe (que es 1,2 veces más grande)
  y el gran yelmo era el balde viejo de `tocado`. Los monstruos siguen con `armadura.ts`. Láminas:
  `npx tsx juego/herramientas/t853_cascos.mts <clase> [guantes|botas]` + `t853_lamina.py` (cada base con sus trajes) y
  `t854_formas_cascos.mts` + `t854_lamina.py` (cada forma con varios metales, `FORMAS=` y `METALES=`).
- **Dinámica del equipo** (`t855_dinamica.mts <clase> <conjunto> [acciones] [rumbos]` + `t855_lamina.py`): el héroe con
  hábito, vestido, túnica, tabardo, capa, pieles, cada escudo (`escudo_cometa`...) o cada arma (`arma_lanza`...) en cada
  acción, rumbo y cuadro, pintado con el motor (sin servidor). Lo que salió (18 nov 2026): al morir el escudo quedaba
  parado junto al muerto (ahora gira con el cuerpo, `caer` en cuerpo.ts) y la túnica larga del muerto quedaba levantada
  en bultos (el ruedo medía su alto de pie; `faldon`). Esto último cambia el morir de arcanista, nigromante, monje y
  druida: hornear `h,g` de esos héroes (y los monstruos con túnica, si se vuelven a hornear, también mejoran).
- **Tono de los íconos**: la tela y el cuero de la casilla llevan su color alto en la rampa y poca luz blanca
  (`rampaDe` con `centro`), y el latón tiene su material (`ic_laton`, la rampa de `cu_laton_viejo`): antes la casilla
  salía más clara y viva que la prenda puesta.
- **Ambientación** (`ambientarVida` en `juego/src/mundo/zona.ts`): matas, telarañas, cráneos y velas del tema, siempre
  sin tapar el paso y con su propio azar al final de la generación, para no mover nada de una partida guardada.
  `juego/herramientas/t730_ambiente.cjs` genera las 96 zonas y revisa que todo exista horneado.
- **Esquinas de muro** (`muro_esquina` en `src/engine/gotico/catalogo/muros.ts`, `esquinasMuro` en `zona.ts`, Rick,
  19 nov 2026: "plano contra plano, con una rendija"). Donde un muro en x y uno en y se juntan en V hacia la sala, las dos
  puntas quedaban a un grueso de muro: rendija negra y cada cornisa cortada por su lado. La esquina es el muro que sigue
  en cada eje (su paño liso, `ESQUINAS_MURO`), cortado a inglete: hiladas, imposta y cornisa doblan. Va al final de la
  generación, sin azar, sin tocar `bloq` (la celda sigue de piso) y no tapa lo que tiene `tag`. La L del fondo de una sala
  ya cerraba sola. Un muro nuevo en un tema necesita su fila en `ESQUINAS_MURO` y hornear solo eso:
  `RELIEVE=1 GRUPOS=o SOLO=muro_esquina npx tsx juego/hornear/hornear.mts && python3 juego/hornear/atlas_webp.py` (10 s).
  Pruebas: `t911_esquina_lab.mts` (sin servidor, antes y después por variante, `L=1` la L), `t910_esquinas.cjs` +
  `t910_lamina.py` (en el juego, `__sinEsquinas` para comparar) y `t912_esquinas_todas.cjs` (todas las zonas).
- **Adornos con intención** (`curarAdornos` en `zona.ts`, Rick, 19 nov 2026: "dos cofres uno al lado del otro", "no
  quiero adornos por todos lados sin intención"). Los cofres salían de cinco pasos que no se miraban (escenas, los dos
  escondidos, los sueltos de `colocarInteractivos`, el del mini jefe a la fuerza y el de la casa) y los cofres de adorno del
  tema (`hie2_cofre`, `ahg_cofre_barco`, `arc_cofre`, `tum_cofre`) caían pegados a uno de verdad. Va al final de la
  generación, con su propio azar, y cada objeto sabe de qué paso salió (`capa`: riego, vida, macabro, relleno, escena,
  horror, jefe, matanza...). Reglas: ningún cofre a menos de 10 celdas de otro (el que sobra se muda junto a un grupo de
  élite o no sale), sin cofres de adorno cerca, urnas y barriles no pegados al cofre. Nada del riego en pasillos de 6 celdas
  o menos ni junto a entradas y salidas. El gore suelto se junta donde pasó algo (horror, escenas, jefe y las **matanzas**:
  junto a los campeones y únicos sin horror cerca, o a un grupo, una pieza de horror del acto con charcos de
  sangre, de 2 a 5 por zona afuera y de 4 a 9 en las mazmorras, donde pasa lo peor), las velas junto a altares, lápidas y santuarios, las telarañas contra el muro. La misma
  pieza no se repite a menos de 6 celdas (3,5 las matas, 5 en un lugar de gore) y como mucho 2 adornos sueltos por cuadro de 8 x 8 en mazmorras (3 afuera).
  Los escalones del relieve en tramos de menos de 4 piezas se quitan (se leían como ladrillos regados). Lo que se quita solo
  abre paso. Lo que se muda o se agrega con bloqueo va con todo el anillo de alrededor libre y sobre piso que se alcanza.
  De la zona la partida solo guarda el mapa descubierto por baldosa: pisos, tamaño, entradas, salidas y grupos no cambian.
  `__sinCurar` lo apaga. Medida: `node juego/herramientas/t920_adornos.cjs <etiqueta> [semillas]` (`SIN_CURAR=1` el antes,
  y además compara cada zona contra la misma sin curar: tamaño, pisos, entradas, salidas, grupos y lo que se alcanza). Fotos:
  `t921_adornos_fotos.cjs <etiqueta> [zonas]` (héroe de id fijo, mismos puntos en `puntos.json`) y
  `python3 juego/herramientas/t921_lamina.py antes ahora` (láminas en `/tmp/requiem-pruebas/adornos`).
- **Haces de luz del techo** (`haces` en `render/ambiente.ts`, Rick, 20 nov 2026: "muy geométrica, cortada"). En criptas,
  catacumbas, abadías, templos, tumbas, cuevas y minas. Antes era un trapecio con degradé a lo largo y los cantos a
  cuchillo, y se pintaba también sobre lo no explorado (cuñas en el negro). Ahora es un cono con volumen horneado una vez
  por color en dos texturas (`texturaHaz`): campana de lado a lado con el borde que respira, hebras claras y oscuras que
  no llegan parejas al piso, aire con ruido, nace de a poco arriba y se funde abajo en un charco moteado (`charcoHaz`). Las
  dos texturas se funden despacio y una nube pasa (la fuerza sube y baja). Va en un solo drawImage inclinado (sin
  costuras). Polvo que deriva adentro, más claro en el centro, y alguna mota destella. Solo sobre piso ya explorado, y el
  charco pierde fuerza si delante hay muro (va en la capa del aire). `__hazViejo` vuelve al de antes, `__hazFuerza` ajusta.
  Prueba: `t990_haz.cjs <etiqueta> [zonas]` (`VISTA=movil`, `VIEJO=1`), fotos en `/tmp/requiem-pruebas/haz`.
- El servidor de desarrollo se cae seguido: `sh juego/herramientas/servidor.sh &` lo vuelve a levantar solo.

## Botín en evolución (22 nov 2026, rama `botin`)

Rick: "aparecen armas a medida que avanzo pero difícil encontrar una mejor que una que encontré en el nivel 3, esperaba armas en
evolución". Todo cambia solo lo que cae de ahora en adelante: lo guardado no se toca. `__botinViejo` vuelve a todo lo de antes
(sin una tirada de más: el azar sale igual que antes). Los números viven en `BOTIN` de `juego/objetos.ts` y las pruebas los
cambian con `__botin = { ... }`.

- **Simulador** `npx tsx juego/herramientas/t1300_botin.mts [--semillas 24] [--clases] [--hasta 60] [--hallazgo 30]
  [--banderas __botinViejo] [--detalle] [--md x.md] [--salida x.json]` (`BOTIN='{"clase":0}'` cambia los números, `RAIZ=` otra
  copia). Un héroe recorre la campaña Normal en orden (las zonas de combate de verdad, `entrarZona`), mata todo con la
  experiencia del juego y tira el botín del juego con la clase (`botin`, lo extra del jefe, su talismán y su legendaria). Cada
  clase lleva siempre la mejor arma y la mejor armadura que puede usar (atributos del héroe típico de balance.mts) y guarda lo
  que todavía no puede llevar. Mide mejoras reales (15 % o más sobre la anterior), niveles entre mejoras, tramos de más de 8
  niveles sin mejora, de qué rareza viene cada una, cuánto dura un arma de nivel bajo y la defensa. El arma vale por el daño
  por segundo del héroe (`calcular`) y en arcanista, nigromante y druida por lo que suma a los hechizos. `python3
  juego/herramientas/t1300_comparar.py antes.json ahora.json` compara el arma que lleva cada clase nivel a nivel. Ojo: con
  menos de 20 semillas el máximo de unas pocas legendarias mete un ruido de unos 7 %.
- **Diagnóstico (24 semillas, antes)**: cae un equipo por cada 3 bajas (945 piezas hasta el 64, 553 armas) pero la clase ve
  poco de lo suyo: el monje 40 garras en toda la campaña, la cazadora 63 arcos y ballestas, el arcanista 73 varas. El 35 % de
  las armas que caen tienen la base 15 niveles o más por debajo del objeto (basura en el piso). Mejoras reales del arma en 60
  niveles: berserker 13,7, templario 10,4, cazadora 8,8, monje 8,5, alquimista 7,1 (cada 4,2 a 7,3 niveles, tramos secos de
  hasta 22 a 31) y los lanzadores 1,8 a 2,1 (cada 24 a 26 niveles: una vara de nivel 2 les duraba la mitad del juego). Un
  arma de nivel bajo (la reliquia de arranque, el raro del 8) dura hasta el 13 a 15 en los que pegan.
- **Lo que cambió** (`juego/objetos.ts`):
  - **Bases**: ya no salen parejas en la ventana de 30 niveles: cada base pierde la mitad de su chance cada 9 niveles que
    queda por debajo del objeto (`elegirBase`, `mediaBase`). Armas con la base 15 o más niveles abajo: 35 a 17 %.
  - **Grados de afijo**: Feroz, Cruel, Brutal... se reparten el peso que el grupo tenía y el grado lejos por debajo del nivel
    del objeto pierde la mitad cada 18 niveles (`pesosAfijo`, `mediaAfijo`): el tipo de afijo sale igual de seguido, el grado
    sube con el nivel. `sesgo` (la tirada de un grado viejo tira más alto) y `piso` (el piso de daño contra la curva de la
    familia, `curvaFamilia`) existen pero quedan en 0: subían el daño típico sin dar más mejoras.
  - **Únicos**: el de tu nivel sale más que el de 30 atrás (la mitad cada 10 niveles, `mediaUnico`).
  - **Para la clase** (`sirveA`, `clase`: 0,25): una de cada cuatro piezas comunes, mágicas o raras se tira entre lo que sirve
    a la clase del héroe (arma de familia afín, pieza de su clase o cualquier armadura y joya). Los únicos, legendarios y
    conjuntos siguen siendo suerte pura. `botin` recibe la clase (mundo.ts al morir un monstruo, main.ts en cofres y urnas).
  - **Varas de los lanzadores**: varitas, báculos y cetros traen daño de hechizos propio por el nivel de la base (`2 + nivel x
    0,5`, `hechizo`), fijo, sin tirada.
- **Después (24 semillas)**: mejoras reales berserker 14,3, templario 12,1, cazadora 10,8, monje 11,3, alquimista 9,5 (cada
  4 a 5,6 niveles; tramos secos de más de 8 niveles por campaña 1,6 a 2,3, antes 1,8 a 2,7) y lanzadores 2,9 a 3,5 (cada 16 a
  20). Lo de su tipo que cae por clase: monje 88, cazadora 104, arcanista 131 (antes 40, 63 y 73). Las mejoras vienen más del
  raro (berserker 21 a 32 %, templario 18 a 22, cazadora 23 a 36, monje 26 a 35) y menos del legendario. **El daño del arma
  que lleva sube**: media de las clases nivel a nivel +17 % (templario +3, berserker +15, nigromante +6, arcanista +9, druida
  +13, cazadora +17, alquimista +23 y monje +50: antes casi no veía garras). t1010 (niveles 10, 20, 35 y 50, 3 semillas, contra
  main, el héroe típico con el botín nuevo): bajas por minuto 22,8 a 22,6, 21,2 a 22,2, 21,9 a 22,9 y 21,1 a 23,1; pociones por
  100 bajas 6,4 a 6,2, 11,1 a 7,9, 18,5 a 15,7 y 9,8 a 6,7; muertes por hora 0,5 a 1, 0,8 a 0,9, 8 a 5,6 y 0 a 0. Algo más fácil,
  dentro de lo que ya movían otras entregas.
- **Lo que no quedó**: después de un único o legendario fuerte (+100 a +250 % de golpe) el que sigue tarda 15 a 25 niveles: es
  el salto del único (como en Diablo 2) y bajarlo era quitarle la emoción. Los lanzadores mejoran de vara cada 16 a 20 niveles:
  su poder está en las habilidades, la vara suma poco.
- **Que se note en la interfaz** (`juego/mejora.ts`, `cuantoMejora` y `mejoraCacheada`): prueba el objeto puesto con `calcular`
  y da la diferencia de daño por segundo (o de hechizos), defensa, vida y resistencias con un veredicto. La ficha (tooltip y
  ficha táctil) abre la comparación con "▲ Daño por segundo +147 %" en verde o "▼ ... −52 %" en rojo, defensa y vida, y avisa
  si todavía no se puede llevar (`titularMejora` en `ui/juego_ui.ts`). La flechita de cada casilla de la bolsa sale de ese
  veredicto (antes sumaba los números del objeto) y solo si se puede llevar. En el piso, la etiqueta de lo que es mejora y se
  puede llevar ya lleva una flecha verde de pixel de 9 x 9 que late (`flechaMejora` en main.ts): nada más, no guía.
  `__comparaVieja` vuelve a la comparación de antes, `__sinMarcaMejora` quita la flecha del piso, `__mejora(o)` y
  `__marcasMejora` para las pruebas. Prueba: `t1301_botin_ficha.cjs [pc|pc1080|movil] [clase]` (ficha de un arma mejor y una
  peor y el piso con la que mejora, la que empeora, una de nivel 60 que no puede llevar y oro; falla si la marca no sale
  exactamente una vez), capturas en `/tmp/requiem-pruebas/botin/ficha_*.png`.
- Pruebas: tsc, t1300 antes y después, t1010 contra main, t1301 pc y movil, t810, t740, t500, t1001, t440, t450, t830.

## Objetos de Diablo 2 (29 nov 2026, rama `objetos-d2`)

Rick: sumar las mecánicas de objetos que Diablo 2 tiene y este juego no, con nombres y estética propios. Todo lo nuevo vive en
módulos propios y los archivos grandes solo llevan ganchos chicos: `juego/identificar.ts` (puro: lo usa heroe.ts),
`juego/objetos_d2.ts` (objetos nuevos, recetas, favores, lo que cae de más, tienda), `juego/objetos_d2_mundo.ts` (beber y tirar,
cofres con llave, la herida roja), `ui/objetos_d2_ui.ts` (paneles, identificar, momentos, mira, fichas), `ui/iconos_d2.ts` (los
íconos de pixel), `mundo/zona_secreta.ts` y `mundo/misiones_objetos.ts`. En la partida solo hay campos opcionales nuevos:
`identificado` (ya existía en el tipo), `contenido`, `cargas` y `forja` en el objeto, `favores` y `relicarioDado` en el héroe.

- **Sin identificar** (`__sinIdViejo`): lo raro, único, legendario y de conjunto que cae al mundo (todo pasa por `soltar`) cae
  con `identificado: false`; los premios de misión, la vidente y la tienda no. Un objeto guardado sin el campo está identificado.
  Se lee la base en el color de su rareza y "Sin identificar" en rojo, no se leen propiedades, puesto da solo la base (`efectivo`
  en `calcular`: el daño y la defensa de la base, sin propiedades, conjunto, elemento vivo ni efecto de legendaria), la etiqueta
  del piso dice la base (`nombreVisto`), se vende por la base (`precioVisto`), la ficha no compara y `cuantoMejora` da null (la
  casilla lleva un "?" de pixel en el lugar de la flecha). Se identifica con el **pergamino de identificar** (cae en la franja del
  pergamino de regreso y lo vende la curandera) o con el **tomo** (hasta 20 cargas, se carga soltándole pergaminos encima): clic
  derecho y clic en el objeto de la bolsa o del equipo, como en Diablo 2 (en el táctil, "Identificar" en la ficha y toque). El
  **sabio** de cada acto identifica todo gratis (`SABIO`: Odrán, el cartógrafo, Ixel, Hakon, Odrán, Sor Salitre, Mira). El
  momento: la casilla se enciende, se abre un aro con rayos de pixel, suena `identificar` (y la campana del único o el trueno del
  legendario) y el nombre sube en su color. `__momentoFijo` congela el momento para las capturas.
- **El Relicario de Santa Oria** (el cubo, `__relicarioViejo`): la cajita de plata donde los primeros hermanos guardaron las
  tenazas con que partieron la brasa. Lo da el encargo de Tomás (`m1_reliquia`, las dos opciones; `premio.relicario`) y, a una
  partida que ya lo había hecho, Tomás al hablarle. Objeto de bolsa 2 x 2 con `contenido`; clic derecho lo abre (rejilla de
  3 x 4 con la misma rejilla del baúl; clic derecho en la bolsa mete, en el relicario saca), "Fundir" y la lista de recetas con su
  ayuda al pasar el ratón. Al fundir, lo de adentro se achica al medio encendiéndose (0,7 s), fogonazo y sale lo nuevo; lo que no
  es receta sacude y no gasta nada. No se vende. Recetas (`transmutar`, solo con lo justo adentro; las pilas cuentan por su
  cantidad): 3 gemas iguales la calidad siguiente, 3 runas iguales la que sigue, un raro y 6 gemas otro raro de la misma base y
  nivel, un común sin huecos y 3 calaveras le abre 1 a lo que admita su base, 3 pociones de vida una de rejuvenecer (plena si las
  tres son mayores), 2 mágicos uno mágico nuevo, y la artesanía (común o mágico + gema + runa: `FORJAS`) con nombre propio y
  color cobre (`forja`, `COLOR_FORJA`): **Sangría del Penitente** (arma, rubí, Dra), **Vela de Santa Oria** (casco, zafiro, Esk),
  **Cilicio de los Cenicientos** (armadura, esmeralda, Quel) y **Muro del Claustro** (escudo, amatista, Hirn), con propiedades
  que crecen con el nivel y la calidad de la gema.
- **El Sueño de Vesperio** (nivel secreto, zona `zs_sueno`): la receta "La herida roja" (Ceniza del Pozo de la Abadesa, la
  Sombra seca del Rey de Khamer-Ul y el Diente de la Madre Ciénaga, más un pergamino de regreso) solo se funde en el Refugio y
  abre una herida roja que respira (una salida que se suma en la sesión a `j.zona.salidas`, se ve con el umbral carmesí de las
  guaridas; no se guarda: como en Diablo 2, dura la partida). Los trofeos los sueltan siempre esos tres jefes (`TROFEOS`). Adentro,
  la abadía que cae para siempre: el tema `abismo` (islas sobre la nada) con el damero de la nave, bancos, estatuas, campanas y la
  torre invertida (`VARIANTE_ZONA`), oscuridad roja y brasas, gente de la abadía (monjas huecas, penitentes, sin rostro, aparecidas,
  ahogados, cultistas) con densidad 2,2 (unos 50 cuerpos) y el que dirige el coro (`sacerdote_caido`) con la cara de Auren. Cada
  muerte tira un 40 % de botín de más. **Hay 98 zonas**: t370 y conectividad suman una (esperado).
- **Llaves y cofres con llave** (`__llavesViejas`): el cofre noble y los escondidos piden llave al abrirlos (se decide al abrir,
  `cofrePideLlave`: la generación no cambia, t1014 98 iguales). Sin llave avisa, suena `cerrado` y no se abre; con llave la gasta
  (`llave`). Las llaves se apilan de a 12, las vende la curandera y caen poco (1,2 % común, 5 campeón, 12 único, 35 % jefe).
- **Pociones especiales** (`__pocionesViejas`): antídoto (cura el veneno y da resistencia), deshielo (saca el frío y da
  resistencia), aguante (llama a `window.__aguanteSube?.(n)`, lo hace otra sesión) y dos frascos que se tiran: fuego (revienta y
  deja el piso ardiendo, el poder `bomba_ignea` del alquimista solo para el dibujo) y veneno (nube, `frasco_peste`). Tres tamaños
  por nivel. En la tienda y una de cada catorce pociones del botín (del mismo dado). Los frascos se tiran desde el cinturón con su
  tecla (al cursor, hasta 9 casillas) o con clic derecho en la bolsa: la bolsa se cierra y una mira de pixel espera el clic en el
  mundo (Esc la guarda). Las columnas del cinturón también pueden ser de estas pociones. Íconos: el motor 3D ya tenía antídoto,
  deshielo y aguante; los frascos, el relicario y los trofeos son pixel con el pintor de los íconos de habilidad
  (`iconos_d2.ts`), se ven encima de la casilla como el equipo de Thor.
- **Favores** (`__favoresViejos`): dos premios nuevos (`huecos` y `forjar`) que quedan guardados en `favores` y se cobran hablando
  con quien los dio (panel con lo que sirve de la bolsa y confirmación). Dos encargos cortos nuevos: **El yunque frío**
  (`m1o_yunque`, Brannoc, cazar a Gorm en las Galerías de la mina: forja una pieza común en rara) y **El taladro de Hassur**
  (`m2o_taladro`, Barzin, cazar a Hassur en las Ruinas del Sol: abre en una pieza todos los huecos que admite su base).
- Sonidos nuevos (síntesis en `audio/sonido.ts`): `identificar`, `transmutar`, `llave`, `cerrado`.
- Pruebas: `t1500_identificar.cjs` (soltar, no suma, mejora, precio, pergamino y tomo con el ratón de verdad, el sabio, el piso),
  `t1501_relicario.cjs` (cada receta, lo que no es receta, la herida, el Sueño, el trofeo, Tomás y los favores),
  `t1502_llaves_pociones.cjs` (tienda, pila de llaves, un cofre noble de la Cripta sin y con llave, las tres especiales, el frasco
  del cinturón y la mira contra zombis) y `npx tsx juego/herramientas/t1503_iconos_lab.mts && python3
  juego/herramientas/t1503_lamina.py` (los íconos sin servidor). Capturas y láminas en `/tmp/requiem-pruebas/objetos`.
- **Flojo**: los textos nuevos (nombres, lore, encargos, el Sueño y las frases de los sabios) esperan que Rick los lea. El Sueño
  ya tiene piezas propias y su población pareja con el coro junto a los bancos (ver "Flojo de contenido"). La herida ya se
  guarda en el héroe (campo opcional `herida`). El momento de identificar con el sabio va en fila sobre el centro (no sobre
  cada casilla). Nada se oyó con oídos humanos. (El frasco del cinturón en el táctil y los íconos 3D que tardaban: cerrado en
  «Lo flojo del táctil y la voz».)

## La ficha larga del objeto (6 dic 2026, rama `movimiento`)

Rick (iPhone acostado y PC): con un raro, único, legendario o de conjunto lleno de afijos, huecos, bonos y la comparación, la ficha
crecía más que la pantalla y los botones (Equipar, Vender, Mover...) quedaban fuera: no se podía equipar ni vender. Nada se guarda.
`__fichaSinScroll` vuelve a todo lo de antes.

- **Táctil** (`armarFicha`, `entradaFicha`, `dibujarFicha` en `ui/juego_ui.ts`): si entra, sale igual que antes. Si no, la ficha mide
  lo que da la pantalla (8 de margen), los botones quedan fijos (en columna abajo a la derecha si la pantalla es apaisada, en filas
  abajo si no) y siempre de 44 pt, la comparación va en una segunda columna si hay ancho, y el texto se desliza con el dedo (con
  inercia) o la rueda, con barra de latón y velo en los cantos (`ui/ficha_scroll.ts`: `deslizar`, `marcoDesliz`; el estado vive en
  `window.__deslizEstados`). Nuevo: tocar lo puesto con la mano vacía abre su ficha (Quitar, Mover; antes lo levantaba sin poder
  leerlo), tocar algo del baúl abre la suya (A la bolsa, Mover) y con el baúl abierto la ficha de la bolsa trae «Al baúl».
- **PC** (`tooltip` y `tooltipLargo` en `ui/comun.ts`): si no entra, la comparación va al lado, lo que hace el clic (precio, vender,
  equipar) va en un pie fijo abajo y lo demás se desliza con la rueda con el puntero sobre el objeto (dice «Rueda del ratón: ver
  más»). Va al costado del objeto. Ojo, de antes: `ui.encima` guarda la posición en puntos del panel, no de la pantalla, así que el
  tooltip de lo del panel derecho sale del lado izquierdo de la pantalla (así era también el corto).
- Ganchos: `__fichaGeo()`, `__ficha()`, `__desliz(id)` ('ficha' o 'tooltip'), `__tooltipGeo`. Prueba: `t3030_ficha_larga.cjs
  [movil|ipad|pc|pc1080]` (`ANTES=1` las fotos de antes), capturas en `/tmp/requiem-pruebas/ficha_larga/<vista>/{antes,ahora}`.

## Revisión de armas y armaduras en el B (6 dic 2026, rama `movimiento`)

- Armas vivas: en reposo la escarcha, el rayo y la luz eran finos y casi no se veían. Ahora resplandor más ancho, cristales más
  largos, más arcos que saltan y runas siempre encendidas (`mas` en `armaViva`, `__armaVivaSuave` lo de antes). Mirado con
  `t870_armas_vivas.cjs templario espada,maza` y `cazadora arco` (láminas con `t870_lamina.py hoja`).
- Las seis armas del templario (`t2951_templario_armas.cjs`) y el equipo por nivel de las ocho clases (`t2951_equipo_niveles.cjs`)
  se ven puestos en el mundo y en el muñeco. Ojo: esa última prueba marca FALLA "mundo: muneco:" en todos porque espera
  `muneco21` y lee los ganchos antes de tiempo: es de la prueba (las capturas salen bien). Falta arreglarla.
- Flojo sin tocar: los números de daño se enciman sobre el héroe en peleas grandes, las Dunas van muy cargadas y la nube de la
  Tempestad llueve bajo techo. Nadie lo probó en un iPhone ni en un PC con tarjeta de verdad, ni oyó los sonidos.

## Matriz del equipo en el modo B (13 dic 2026, rama `matriz-equipo-b`)

Rick: que todas las armas y armaduras se vean bien en el modo B, en todas las clases. `t3300_matriz_b.cjs <etiqueta> [grupos] [solo]` pone
cada base que cae (armas, izquierda, pecho, casco, guantes, botas, cinto y los únicos) en varias clases y la pinta con el mismo camino del
juego (`equipoParaB` + `cuerpoDe` + `pintarSueltoB`): quieto de frente, el golpe y quieto de espaldas. 2.104 celdas en unos 14 min (la página
se reabre cada 200 por memoria). El uid de cada pieza es fijo por celda (el traje sale del uid). Láminas: `t3300_matriz_lamina.py <et>
[grupos] [antes]` (una celda por equipo distinto) y `t3300_matriz_catalogo.py <et> [clase] [tipos] [antes]` (las 469 armas distintas que
pinta el 3D). Salida en `/tmp/requiem-pruebas/matriz_b`.
- Arreglado: el acero elemental del arsenal de fuego, sangre y veneno se leía como un palo pardo de madera en el golpe (`b_ar_*` en
  materiales.json y datos_b.mts, `__arsenalBViejo`); las calzas de cuero de un traje se confundían con la piel (`b_cuero_calzas`,
  `__calzasPiel`); las garras no se veían (tres hojas del puño, `__garrasDedos` en la página); la hoz era el garfio de abordaje de asta larga
  (`__hozGarfio`); el talismán y el casco de calavera eran un disco y un gorro lisos (`__calaveraLisa`). `REV_B` pasó a r4.
- Sin arreglar (no es del B): los cascos míticos (coloso, máscara de estatua, cornamentas) salen como gorro de cuero teñido porque
  `equipoVisual` les da `linea: 'cuero'`; las diademas y aros salen como corona de oro, los orbes todos `magia` y los libros `madera`. Es lo
  que da el ícono, y la regla es que lo puesto sea lo del ícono. Con arco, ballesta o báculo el berserker golpea con la receta de su clase
  (lo agita como un hacha): las recetas del B son por clase, no por arma.

## La forja del B: el arma con la forma de su nivel (23 dic 2026)

Rick: "¿crees poder mejorar las armas y las habilidades?", vio la muestra y dijo "haz todo". Al 3D del B le llegaban el nivel del arsenal
(`arma.nivel` 1 a 5) y el elemento (`arma.encanto`) y los ignoraba: una común y una mítica eran el mismo palo con otro color.
**`__armasSinForja`** (desde el arranque) vuelve a lo de antes.

- **Dónde**: `forjaB` y `garrasForjaB` en `herramientas/b3d/pintar_b.html` (copiar siempre a `public_prueba/mov/b3d/`, donde solo cambia el
  importmap), que `armaGeo` y `armar` llaman si el arma es de un héroe y trae `nivel`. `EL_B` da el material que alumbra y el segundo metal de
  cada elemento. `cintaB` es la hoja facetada (dos bordes y un lomo), `cantoB` su filo, que lleva el color del elemento desde el nivel 2.
- **Criterio**: cada nivel cambia la SILUETA (se piensa a 96 puntos, nada de menos de 2): 1 tosca, 2 templada, 3 con oro y gema, 4 con el metal
  del elemento, púas y vena encendida, 5 con hueso, cuernos y calavera. Todas las familias: espada, estoque, mandoble, cimitarra, katana, daga, katar, hachas,
  maza, lucero, martillo, mangual, lanza, tridente, jabalina, alabarda, guadaña, hoz, arcos, ballesta, báculos, varita, orbe, cetro,
  frascos, garras y cestos (en las dos manos si la izquierda está libre). La hoja va algo girada en el puño (la tabla junto a la llamada en
  `armaGeo`): de canto a la cámara no se veía en el golpe. El arco pasa siempre por las puntas de la cuerda (`ARCO`), que se tensa por cuadro.
- **En heroe.ts** (`equipoParaB`): `forma` guarda el arma de verdad antes de pasarla a su familia (katana, tridente...) y las bases clásicas,
  que no traen nivel, lo toman de `nivelForja` (por el nivel de la base, y uno más si es única, legendaria o de conjunto). Las 243 armas
  únicas quedan 28, 46, 74 y 95 en los niveles 2 a 5. El arma del diseño de cada clase no pasa por ahí. `REV_B` r6: los héroes con equipo se
  repintan solos una vez.
- **El personaje negro** (la queja de siempre de Rick al cambiarse de ropa): el índice del material va en 8 bits del color del vértice
  (`cod`) y la lista crecía toda la sesión (cada tinte que cae registra el suyo): pasados 255, todo material nuevo caía en el último y
  la prenda o el héroe entero salía gris oscuro. Ahora la lista empieza de cero en cada `__armar`. Prueba: `t4001_tope_materiales.cjs` (con 300
  materiales ya registrados: 3.300 a 3.700 puntos distintos antes, con `BANDERAS=__materialesSinTope`, 0 ahora).
- Pruebas: `t4000_forja_b.cjs <etiqueta> [familias]` + `t4000_lamina.py <antes> <ahora> [familias]` (los cinco niveles de cada familia) y
  `t4002_forja_rumbos.cjs` (8 rumbos quieto, andando y pegando, o `UNICOS=1` las únicas de a 36). Salida en `/tmp/requiem-pruebas/forja`.
- Flojo: el ícono de las bases clásicas sigue siendo el de siempre (el de la bolsa no se tocó); la guadaña y la alabarda se ven de canto en uno
  o dos rumbos; los enemigos con arma no pasan por la forja. Sin mirar en un iPhone de verdad.
