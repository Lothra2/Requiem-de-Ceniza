# Encargo: el estreno de la cazadora (que se pueda elegir y jugar en los actos 1 y 2)

Lee primero y nada más: `/tmp/w/acto3d/encargos/comun.md`; en `notas/plan_3d.md` «Qué es AAA para Rick»; en `notas/acto1_3d_heroes.md` todo lo de «La cazadora» (cuerpo, movimientos, ropero, poderes) y «Cómo quedaron los dos» (cómo se sumaron el monje y Lavit: es el camino que repites); en `notas/acto1_3d.md` lo de la pantalla de elegir héroe y «Jugar sin internet» (`grep -n`).

Está completa y aprobada, pero todo vive detrás de `window.__cazadora3d`. Rick tiene que poder elegirla junto al fuego y jugar los dos actos enteros, como con los otros tres.

1. **La bandera se da vuelta**: está por omisión, y `__sinCazadora3d` la quita (con eso todo queda como hoy, incluida una partida guardada con ella: no se pierde ni se rompe, lo dice y ofrece a los otros).
2. **Junto al fuego son cuatro.** Su sitio, que respire la escena (no apretados: mira cómo quedan en PC, iPad y teléfono, y la cámara que se arrima a cada uno), lo suyo mientras nadie la mira (empluma flechas, el halcón en una rama cerca), al elegirla se cuelga el arco. Su cartel con su frase, en español e inglés, a la altura de las de los otros. Thor sigue con Rick el monje.
3. **Su partida nueva** arranca como la de los otros en esta página (nivel 30, su equipo, sus poderes puestos en los botones con criterio: que los primeros cinco minutos muestren lo mejor de ella). Una partida vieja de cazadora, si alguien la trae, abre.
4. **En todo lo demás también**: la llegada, las películas de los dos actos con su cuerpo (míralas: que el arco no atraviese nada y que no salga sin su capa), la muerte, subir de nivel, el inventario con su hueco, las habilidades con su ciervo, el retrato del HUD, la voz (ya grabada: que suene y que no diga cosas de otro), la frase de la gente cuando le habla (en femenino), el que te mata y te recuerda, los enemigos que la aprenden.
5. **Sin internet**: corre `compartido.mjs` y comprueba que no falte nada de ella (`sin_red.cjs`). Cuánto suma a la bajada.
6. **El balance**: con el simulador (`sim.mjs`), los cuatro héroes en seis tierras de los dos actos. Que no muera ni gaste el doble ni la mitad que los otros. Si hay que tocar números, los mínimos, y anótalos.
7. **El halcón** al dar vueltas cruza muros y copas de más de cinco celdas: en lo cerrado que vuele más corto o se pose.

**Se aprueba** con: el bot jugando con ella el Páramo, la Cripta, la pelea de la Abadesa, las Dunas y la pelea de Khamer-Ul (hay bots de cada cosa en `juego/herramientas/acto3d/`), 200 acciones al azar en modo teléfono, `limites.cjs movil 1` y `2` con `HEROE=cazadora`, la memoria en el teléfono comparada con Lavit, y que **los otros tres no cambiaron** (una prueba de cada uno). Láminas en `/tmp/w/acto3d/estreno/`: la pantalla de elegir en los tres aparatos, ella en seis momentos de los dos actos, y un cuadro de cada película. Puerto 5325, página 4208 con tu propia carpeta de armado. Pon al día las notas.
