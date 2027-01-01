# Encargo: el personaje, sus cuatro velas, subir de nivel y la hoja de vida

Lee primero y nada más: `/tmp/w/acto3d/encargos/comun.md`; en `notas/plan_3d.md` «Qué es AAA para Rick» (con «Los menús, con la historia»), «La vara de los menús, afuera y adentro» y las filas de Personaje y de «Muerte y nivel» de la sección 2; en `notas/acto1_3d.md` «El inventario (1 de enero)» entera, con «Cómo se hace otro panel con las mismas piezas». Mira una vez `/tmp/w/acto3d/mesa/A.jpg` (la hornacina: esa composición es para este panel) y `/tmp/w/acto3d/inventario/pc.jpg` (la vara).

**Lo que hay**: `panelPers` en `ui/juego_ui.ts`, `panelHoja`, `botonHoja` y `tituloFicha` en `ui/heroe_propio.ts`, `ui/momento_nivel.ts` y `dibujarMuerte`. Hazte la lista de todo lo que muestran y permiten. Nada se pierde, la lógica no se toca.

**La idea.** El héroe de pie en la hornacina del altar, como el santo que no es. Delante, **cuatro cirios: fuerza, destreza, vitalidad y energía, y su altura es tu número**. Al sumar un punto el cirio crece ese tanto, la cera chorrea y prende más. Con puntos por gastar, la llama de los cuatro se inclina hacia ti. Lo que te da el equipo es cera de otro color encima de la tuya. La luz del cuarto la hacen esos cuatro cirios: un héroe de mucha fuerza está alumbrado distinto que uno de mucha energía.
Lo demás (daño, defensa, resistencias, velocidad, vida, maná, aguante, experiencia) cavado en dos columnas que se leen de un vistazo, con sus palabras. Al pasar por un cirio, qué te da un punto más: el número que cambia, primero.
**Subir de nivel**, en pleno juego y sin abrir nada: las velas del HUD y las que haya cerca se avivan un instante, la Marca susurra, y queda claro que hay puntos. Un segundo y medio, nunca tapa la pelea.
**La hoja de vida**: la misma losa, dada vuelta: lo que hiciste, tus títulos y tus caídas, como lo grabaría un cantero que te conoce.
**La muerte**: se apaga la vela con su humo y la Marca sigue encendida. Las palabras de siempre, con aire. Volver a levantarse es la Marca que prende otra vez la vela.

`personaje3d.ts` nuevo y ganchos de una línea. Bandera `__personajeViejo`. En PC del lado de hoy, con el mundo jugable al lado. En iPad y teléfono, a pantalla entera. Se abre en menos de dos décimas. Letra de 12 puntos o más, dedos de 44, contraste 4,5 a 1. Sonido: cera, mecha, piedra, y lo que dejó el inventario.

**Se aprueba** con `juego/herramientas/acto3d/personaje.cjs pc|movil|ipad` (sumar cada atributo, con puntos y sin puntos, la hoja, subir de nivel de verdad, morir y levantarse, y que en la partida quede lo mismo que con el de antes), y láminas: PC, iPad e iPhone, un héroe de fuerza y otro de energía lado a lado, el cirio que crece en cuatro cuadros, subir de nivel en plena pelea y la muerte en seis. Láminas en `/tmp/w/acto3d/personaje/`. Puerto 5326, página 4209 con tu propia carpeta de armado. Notas: «El personaje» en `notas/acto1_3d.md`.
