# Encargo: los movimientos que todavía servirían para cualquiera

Lee primero y nada más: `/tmp/w/acto3d/encargos/comun.md`; en `notas/plan_3d.md` «Qué es AAA para Rick» y la tabla «Nadie camina ni corre como otro»; en `notas/acto1_3d_heroes.md` «Los clips», «Cómo se mira y se prueba», «La guardia» con «La nota de los 119 movimientos» (es tu lista), y «Todos sus movimientos» de la cazadora (la vara: los suyos son todos propios). Es animación de personajes de un juego, en pantalla.

Rick juega con **Lavit** y con **Rick el monje**, y fue lo primero que reclamó: «corre como raro», «muy chimbo», «no quiero movimientos iguales». Su andar y su correr ya se rehicieron y le gustan. Lo que falta es lo que se ve entre medio y en lo peor de la pelea, que hoy es prestado:

1. **Lavit**, primero. `quieto` (no es un hombre con una ballesta parada: es uno que no sabe estarse quieto, sopesa un frasco, lo mira contra la luz, oye algo), `quieto_5` y `quieto_6`, `lanzar` y `canalizar`, sus tres golpes (pega como quien no es de pegar: con lo que tiene en la mano, torcido, con el cuerpo entero detrás, y se sorprende de que funcione), `aturdido`, `morir_1` y `morir_2` (trata de taparse la herida, busca un frasco que ya no está), `rodar`, `levantarse`.
2. **La arcanista**: sus tres esperas (que cada una haga algo suyo), la cadena de seis golpes con la vara (como quien nunca quiso pegar: empuja, aparta, la punta que arde), `aturdido`, `morir_1` (la capa la cubre y la luz de la vara se apaga último), `rodar`, `levantarse`.
3. **Rick el monje**: `aturdido`, `morir_1` (se sienta, respira, y cae), `rodar`, `levantarse` (de un solo impulso), `lanzar`. Y los brazos que se meten en el pecho al cargar: `atacar_3` y `codo` 15 cm, `paso_viento` 12, `atacar_1` 10.
4. **La entrada a la guardia desde una carrera**: el latigazo del brazo de la arcanista.

Cada uno a su manera, que tapándole la cara se sepa quién es. La caída y el levantarse son lo que más se queda en la memoria: ahí es donde se juega. El evento `golpe` cae donde manda la lógica, los pies se clavan, la tela llega tarde, nada atraviesa. Los clips aprobados no se tocan.

**Se aprueba** con tiras de doce cuadros de cada uno, antes y ahora, y los tres (con la cazadora al lado) haciendo lo mismo: pegar, aturdirse, morir, levantarse. Filmado en el juego, no solo en el banco. Números: pies clavados, lo que se mete un cuerpo en otro, y 150 acciones al azar por héroe en modo teléfono sin un error. Peso: no más de 250 KB por héroe.

Archivos: `heroe_alquimista_clips.py`, `heroe_monje_clips.py`, `heroe_arcanista.py`, sus `.c3d` y fichas. Láminas en `/tmp/w/acto3d/clips/`. Puerto 5337. Bandera `__clipsViejos` si no obliga a cargar dos cuerpos: si obliga, dilo. Notas: la tabla de la nota, al día. Si llegas al paso 100 con Lavit entero y otro más, cierra ahí.
