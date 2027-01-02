# Encargo: que los golpes sean de verdad (la sangre de todos y la segunda mano del berserker)

Lee primero y nada más: `/tmp/w/acto3d/encargos/comun.md` y `ojos.md`; en `notas/plan_3d.md` «Qué es AAA para Rick»; en `notas/acto1_3d_heroes.md` «Los poderes del berserker» (las tres ramas); la cabecera de `mundo3d/sangre3d.ts`, `sangre_viva3d.ts`, `grito3d.ts`, `armas3d_viva.ts` y `poderes_clase.ts`. Son efectos de un juego de rol gótico, en pantalla.

Alguien que no sabe nada miró doce cuadros (`/tmp/w/miradas/ciega7/01.png` a `12.png`) y dijo: **«El ambiente y la luz están muy por encima de los efectos. Lo jugaría por el mundo, todavía no por los poderes. Sangre en astillas, charcos planos, tentáculos brillantes, grietas como ramas y gotas en cuadrícula parecen piezas pegadas encima del mundo. Es lo que más lo abarata. Y el héroe casi no se mueve: no se ve qué hizo ni a quién le dolió.»** El berserker ya está en manos de Rick. Esto es lo primero que va a notar.

**La meta**: 8,5 de cómo se ve y 8,5 de ganas en cada cuadro de poder. El que mejor quedó es la embestida (`07.png`, 7,5 y 8,5): esa es la vara de peso y de pose.

**1. La sangre de todos** (`sangre3d.ts`, sale con cada golpe de cada héroe en todo el juego, así que es lo que más se ve)
- En el aire son **astillas rectas y duras en abanico, púas de madera** (`02.png`). La sangre vuela como líquido: una lámina que se rompe en hilos y los hilos en gotas, cada una con su tamaño, curvadas por el peso, la mayoría chicas, tres o cuatro gordas, y una neblina fina que dura un suspiro. Sale hacia donde iba la hoja y desde donde entró.
- En el cuerpo son **manchas de vaca** parejas. Salpicada desde el golpe, con dirección, chorreando después.
- En el piso son **óvalos de color plano** con borde dentado. Un charco tiene borde grueso y mojado, el medio más oscuro, refleja, corre cuesta abajo, se seca por la orilla. En la nieve se hunde y la tiñe rosada alrededor. Gotas sueltas alrededor, nunca un círculo.
- Nada más grande que antes: con mejor forma hace falta menos.

**2. El berserker**
- **Sangre que vuelve y río carmesí** (`06.png`): los ríos son tubos gordos y brillantes, «tentáculos o salchichas de plástico». Agua de sangre: bajos, anchos, de grueso distinto, que se parten y se juntan, con el brillo roto. Y el final es flojo: cuando termina tiene que verse que ganó algo (abre el pecho, el vapor, el piso vacío alrededor, los enemigos blancos y vencidos, y el primer golpe que da después pega distinto).
- **Torrente** (`07.png`): la alfombra roja aparece antes de tocar a nadie y no se entiende de quién es, y quedan puntas paradas en el aire como banderitas.
- **Bramido y rugido** (`03.png`): en la lluvia, las gotas empujadas forman una **cuadrícula** de rayitas (se ve la siembra). El chorro sale recto de la cabeza como el vapor de una tetera. En la nieve casi no existe.
- **Alarido en el hielo** (`04.png`): las grietas son ramas blancas apoyadas encima. Una rajadura es fina, quebrada, hunde, es oscura adentro y clara en un solo borde, sale para todos lados desde los pies y encierra pedazos que se corren. Las capas de los tres enemigos se inflan iguales. En la iglesia no se ve qué lo causó.
- **Canto del invierno y cuerno** (`05.png`): los que aparecen son **recortes negros sin borde**, «personajes a los que no les cargó la imagen». Son lo más misterioso que tiene y se pierde: luz fría en un costado y en la cabeza, el borde que se deshace en copos, y adentro apenas se adivina la ropa. La escarcha es de un azul de pintura, «coral»: blanca, fina, con cristales que crecen sobre cada hoja. Y a los enemigos no se les nota nada: que se entuman.
- **La pose**: en los gritos y en la mitad de los golpes él casi no cambia. Los movimientos existen (53): que se lean al tamaño del juego. Más anticipación, más recorrido, un cuadro de extremo que se sostiene, y la vuelta. El arma se tiene que ver en cada golpe (en `02.png` es un borrón a la rodilla).
- **A quién le dolió**: el que recibe reacciona hacia donde iba el golpe, distinto según la fuerza, y nunca tres iguales a la vez.

**3. El cono negro de borde morado** (`02.png`, abajo al centro: «lo más barato del cuadro»): es la sombra que deja el arma viva. Fuego de sombra de verdad, que se arrastra por el piso y se apaga, o nada.

**Cómo se trabaja**: cada cosa, antes y después al lado, al tamaño del juego y de cerca, en el Páramo de noche, las Dunas de día y la nieve. Todo detrás de banderas para volver (`__sangreAstilla` la de siempre de todos). **En el teléfono no puede costar más que hoy** (mide), 16 texturas por programa, nada arma programas en mitad de una pelea, nunca un círculo sin motivo, nunca luz roja sin explicación, nunca oscurecer al héroe.
**Cómo se entrega**: la sangre de todos primero (commit y aviso con su lámina), después los poderes en el orden de arriba (commit de cada uno). Doce cuadros nuevos de lo mismo en `/tmp/w/miradas/ef1/01.png` a `12.png` para dárselos a otra persona que no sabe nada. 150 al azar con el berserker y 50 con cada uno de los otros cinco en modo teléfono sin un error. Puerto 5373, láminas en `/tmp/w/acto3d/efectos/`. Notas: «Los golpes de verdad» en `acto1_3d_heroes.md`.
