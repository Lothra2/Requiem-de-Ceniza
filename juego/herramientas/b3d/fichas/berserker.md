# Ficha de lectura: berserker, el novato de la hoja (`referencias/berserker_hoja.jpg`)

Cambio de rumbo (Rick, 13 dic): el héroe empieza con algo simple y la armadura se ve a medida que la equipa, como en Diablo 2. El diseño base del B
es el **novato** de la hoja: lo que ya es suyo (cuerpo, pelo, barba, woad, piel de lobo, falda, botas) y el arma de salida. El yelmo de cuernos, los
brazales, las garras y lo demás de la hoja completa llegan con el equipo que cae (el diseño con yelmo, completo, quedó en el commit anterior, 6c10e93,
con `__berserkerB13`).

## Silueta
Un guerrero del norte enorme y ancho de hombros, cabeza descubierta con la melena rubia oscura y una barba larga en cuña con anillos que le llega al
pecho, una piel de lobo gris sobre los hombros y la espalda, brazos gruesos y desnudos con woad y cicatrices, un jubón de cuero con una correa cruzada,
falda de jirones hasta la rodilla, botas de cuero con tiras y el hacha barbuda colgando de la diestra con la cabeza casi al piso.

## Proporciones
- Adulto de unas 7 cabezas (no muñeco), pesado: más ancho y de más masa que las otras clases (`ancho` 1,25, brazos x1,2, vientre apenas).
- Hombros con la piel (más chica que la de la hoja completa, `escalaK` 0,85): unas 2,4 cabezas de ancho. Cabeza con la melena y la barba: un triángulo.
- La falda llega a la rodilla; las botas sin puño de piel (el puño de piel es de las botas que caen).
- El hacha mide casi lo que el héroe hasta la cadera: mango de unos 1,1 y cabeza de media cabeza de ancho.

## Paleta (vuelta 2: más apagada y en valores separados, para que no se funda con los enemigos pardos)
- piel de lobo gris frío `#616468` a `#b1b2b3` (`b_piel_lobo`): el valor más claro del cuerpo después del filo del hacha
- pelo de la cabeza pardo hondo `#473828` (`b_pelo_cabeza`) con mechones claros `#5e4b36` (`b_pelo_claro`) y cortes `#231a12` (`b_pelo_hondo`)
- barba un punto más clara que el pelo, rubio oscuro apagado `#645036` (`b_pelo_rubio`, `b_barba_clara`, `b_barba_honda`)
- tres cueros: jubón gris pardo `#433935` (`b_jubon`), falda casi negra `#332b29` (`b_falda`), botas pardas tibias `#4e3a29` (`b_bota`)
- woad azul `#3768b4` (`b_woad`); el hacha de hierro: cara `#373c42` (`b_hoja_hierro`), bisel `#646d76` (`b_hacha_bisel`), filo `#adb3b8` (`b_filo_claro`)

## Los 3 rasgos que tienen que leerse a escala de juego (unos 90 puntos de alto)
1. **La piel de lobo en los hombros**: una masa gris áspera, de mechones, que ensancha el torso y cae en V por la espalda; el contraste con el cuero
   pardo y la piel es lo que lo identifica.
2. **La cara con la barba clara y grande**: ceja gruesa, ojos hundidos, nariz fuerte y la barba dorada en cuña que baja al pecho entre el pelo largo.
   Sin yelmo, la cara es lo que lo distingue de las demás clases.
3. **Los brazos desnudos con woad y el hacha grande**: bíceps y antebrazos de piel a la vista (el azul del woad en el brazo de arriba y las cicatrices
   claras) y el hacha barbuda de hoja ancha que baja en barba, colgando de la mano hasta casi el piso.

## El arma y cómo se agarra
Hacha barbuda de dos manos (el arma de salida), mango largo con vueltas de cuero y pomo, cabeza con tacón de martillo atrás y hoja con sangre seca.
- Quieto y caminar: la diestra la lleva por el mango, la cabeza cuelga adelante y abajo cerca del pie; la izquierda libre al costado.
- Correr: el brazo balancea con el paso, el hacha sigue el brazo hacia atrás.
- Atacar: hachazo sobre la cabeza (sube con las dos manos a la altura del hombro) y cae adelante con la hoja de frente.
- Lanzar (gritos y furia): el pecho se abre y los brazos se alzan, el hacha sube con el brazo; sin soltarla.
- Morir: suelta el hacha, cae de espaldas con el hacha al lado en el piso.

## El equipo encima del novato
Un yelmo que cae reemplaza la cabeza descubierta (la barba se queda salvo con yelmo cerrado, y la melena baja o sube según el casco); un pecho que cae
se lleva el jubón y su correa; las botas que caen reemplazan las del novato; unos guantes o brazales se ponen sobre el brazo desnudo. La piel de lobo,
el woad, la falda y la barba se quedan siempre (no son equipo).

## Qué se compara en la revisión
Silueta, color, cara y manos (barba, ceja, brazos desnudos), arma, y los 3 rasgos de arriba; más que el equipo que cae se vea bien sobre el novato.

## Vuelta 3 (revisión ciega)
- La cara despejada: sin flequillo, la melena a los lados y atrás de la cara; frente, ceja gruesa, cuencas hondas en piel (no negras) y la nariz fuerte.
- La barba en cuña (`cuna`) que se angosta hacia abajo, con bigote y boca, en pardo rojizo más cálido y hondo que el pelo.
- La piel de lobo solo en los hombros y una V corta en la espalda, de pelo corto (`corto`, `espalda`, `filas`, `subeV`): los brazos se ven.
- El woad en trazos finos (`trazos`), dos o tres por brazo, con las cicatrices claras.
- Jubón gris pardo medio, correa cruzada de cuero tostado más ancha y adelantada (`b_correa_cruz`), falda casi negra.
- Con casco el pelo va aplastado bajo el cráneo (`bajoCasco`); el casco nasal lleva su cuenco (el cono solo dejaba ver la coronilla).

## Vuelta 4
- Morir: la mano se abre y el hacha queda en el piso de través junto al cuerpo (`soltarLado`); cae de espaldas en diagonal (`morirGiro` 50°), tendido de lado de frente, no sentado.
- Hachazo a dos manos: la izquierda va al mango 0,32 debajo de la derecha por IK (`dosManos`) y el torso gira más al bajar (giro 0,25).
- Barba en cuña rubia dorada con mechones de largo y ancho distintos y la quijada más chica (no bozal); pelo y piel de la espalda con mechones irregulares (`irregular`).

## Vuelta 5 (la hoja manda)
- Barba castaña media (un punto más clara que el pelo), en cuña hasta el pecho, mechones irregulares y trenzas con anillos.
- Cinturón ancho de cuero oscuro a la cadera (`cinturon.y`, `alto`, `b_cinto`) con la hebilla de hierro grande (`hebillaK`).
- Correas en X de cuero tostado sobre el jubón, con colmillos y huesos al cuello y colgantes del cinto (`jubon.simple: false`).
- Faldón hasta la rodilla en jirones (`faldaB13` 0,6 de largo, radio 1,25).
- Brazales de cuero oscuro con tiras (`brazalesB13`, `b_brazal`) y botas con el borde de piel claro (`botasB13`, `b_piel_borde`).
- Piel de lobo gris pardo más oscura, en V por la espalda.
- Woad en dos anillos alrededor del bíceps (`bandas` 2, `ondula` 0).
- El golpe: el cuadro de antes del golpe va a media bajada (`arco` 0,5 en el hachazo), se ve el arco.

## Vuelta 6
- La piel nunca sube por encima de los hombros ni rodea la cabeza: el cuello de la piel cae hundido y corto adelante y a los lados (`sinHalo`) y en cada cuadro no se pinta lo de la piel cuya punta queda más alta que la cabeza (`recorte`, `__pielHalo` lo de antes).
- El pelo castaño oscuro, más oscuro que la barba (`b_pelo_cabeza`, `b_pelo_claro`, `b_pelo_hondo`), con las puntas más desparejas (`jit`).

## Vuelta 7
- Barba castaña apagada (sin amarillo), larga hasta la mitad del pecho (`largoK` 1,4), seis mechones de puntas desparejas y las trenzas finas y largas con anillos (`trenzaK`, `trenzaN`).
- Ceño ancho y duro: cejas gruesas y bajas, pómulos anchos (`caraV7`, `__caraNorteV6` la de antes).
- Piel de los hombros en muchos picos chicos de seis lados con puntas claras (`fino`, `mas`, `lados`, `punta` `b_piel_punta`).
- Faldón con el ruedo en puntas más anchas y hondas (`ns` 30, `jirones` 0,42) y el cuero en tiras de dos tonos (`mat2`, `paneles`, `__faldaLisa` lo de antes).

## Vuelta 8
- Faldón de una pieza de cuero más claro que las botas (`b_falda_cuero`, `b_falda_cuero2`), del cinturón a la rodilla y separado de las piernas (`radio` 1,32), con 5 a 7 puntas rasgadas grandes (`ns` 16, `jirones` 0,55).
- Barba en dos tonos de mechón alternados, claro y hondo (`alterna`, `__barbaV7` lo de antes).
