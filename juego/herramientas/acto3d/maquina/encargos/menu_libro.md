# Encargo: el Libro de Odrán, el relicario y el Códice

Lee primero y nada más: `/tmp/w/acto3d/encargos/comun.md`; en `notas/plan_3d.md` «Qué es AAA para Rick» (con «Los menús, con la historia»), «La vara de los menús, afuera y adentro» y la fila de Relicario de la sección 2; en `notas/interfaz.md` «El Libro de Odrán»; en `notas/acto1_3d.md` «El inventario (1 de enero)» entera. Mira una vez `/tmp/w/acto3d/inventario/pc.jpg` (la vara).

**Lo que hay**: `ui/libro.ts`, `libro_pixel.ts`, `codice.ts`, `letra_libro.ts`, `forja_reliquia.ts`, `reliquia_pintada.ts`. Nada se pierde, los textos no se tocan.

1. **El Libro** es un libro de verdad sobre la losa, a la luz de una vela que se gasta: tapas de cuero con su broche, lomo que cruje, hojas de pergamino con peso que se dan vuelta con el dedo (se doblan, hacen sombra sobre la otra, se puede volver a mitad de camino), la tinta que se seca en lo recién escrito y la mano de Odrán en los márgenes. Los hilos, con sus cintas. Lo que todavía no sabes es una hoja con la marca de lo que le arrancaron. Se lee cómodo: 13 puntos o más en el teléfono, una página a la vez.
2. **El relicario** es la cajita de plata de los primeros hermanos, abierta y vista desde arriba: lo que pones adentro se funde a la vista, con su color y su humo, y sale lo nuevo. Se entiende qué va a salir antes de gastar.
3. **El Códice** (enemigos, objetos, lugares) como láminas de ese mismo libro, con el bicho o la cosa en 3D que gira con el dedo.

En PC el libro abierto al centro. En iPad y teléfono, a pantalla entera. Menos de dos décimas, 44 puntos, 4,5 a 1. `libro3d.ts` y `relicario3d.ts`, ganchos de una línea. Banderas `__libroViejo`, `__relicarioViejo`. Sonido: papel, broche, cera, metal que se funde.

**Se aprueba** con `juego/herramientas/acto3d/libro.cjs pc|movil|ipad`: abrir cada hilo, pasar todas las páginas para adelante y para atrás, buscar, fundir cada receta que exista y comprobar la partida contra lo de antes, en los dos idiomas. Láminas en `/tmp/w/acto3d/libro/`: el libro abierto, la hoja a medio dar vuelta en cinco cuadros, el relicario fundiendo en cinco, el Códice con un enemigo, en PC y en iPhone. Puerto 5328, página 4211 con tu propia carpeta de armado. Notas: «El Libro y el relicario» en `notas/acto1_3d.md`.
