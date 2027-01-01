# Encargo: los poderes de la cazadora, el arco

Lee primero y nada más: `/tmp/w/acto3d/encargos/comun.md`; en `notas/plan_3d.md` «Qué es AAA para Rick»; en `notas/acto1_3d_heroes.md` «Cómo quedaron los dos» (cómo se hicieron los poderes del monje y de Lavit, y qué errores no repetir) y «La cazadora»; y la cabecera de `mundo3d/poderes_clase.ts`, `poderes3d.ts` y `poderes_alquimista3d.ts` (el molde). Son efectos de un juego, en pantalla.

Rick: «el fuego sea fuego imponente, rayos sean rayos increíbles», «sonidos de poderes que no se corten de golpe», «los poderes deben ser consistentes con los escenarios». No quiere aros en el piso ni cosas que no se entiendan.

**Archivo tuyo**: `juego/src/mundo3d/poderes_cazadora3d.ts`. La lógica (daño, tiempos, a quién) no se toca. Todo detrás de lo que ya hay (`window.__cazadora3d`).

1. **La flecha de verdad**, que es la base de todo: sale del arco de donde dice su hueso, vuela con su caída, gira sobre sí, silba al pasar cerca, y **se queda clavada donde pegó**: en el muro, en el tronco, en el escudo, en el enemigo (y se va con él al caer), en el piso inclinada. Duran un rato, son pocas y se pueden ver al volver. La que pega en piedra chispea y se parte. Al muerto de un tiro fuerte lo empuja y lo clava.
2. `flecha_certera` (limpia, rápida, el aire que se corta), `flecha_rastro` (plumas de halcón, deja un hilo de brasa que sale de la presa marcada), `flecha_ignea` (prende en el cuerno, estalla en llama que camina por el pasto y se apaga en el agua), `flecha_helada` (escarcha que crece desde la punta y lo deja hecho estatua), `andanada` (el abanico, cada una con su blanco), `flecha_racimo` (esquirlas que rebotan en las paredes), `lluvia_flechas` (suben, hay un segundo de silencio con sus sombras en el piso, y caen cien, cada una se clava), `flecha_cometa` (la definitiva: el arco cruje, el mundo se oscurece un punto, y sale un cometa que deja el suelo ardiendo).
3. Con las pasivas `pulso_firme` y `aljaba_viva` se ve más: más flechas que atraviesan, el carcaj que se llena solo.
4. **Al subir de nivel el poder se ve crecer**, como en los otros.
5. Con el agua viva (`agua3d.ts`), la lluvia, el viento y el hielo responden. Nada tapa la pelea ni quema de blanco: se mide como los otros (bajo 10 % de blanco, de día y de noche).
6. **Suena**: la cuerda que se tensa, el golpe seco al soltar, el silbido, el clavarse distinto en madera, piedra, carne y agua. Con lo que trae el juego y lo que se haga por código.

**Se aprueba** con láminas de cada uno en seis momentos, en el Páramo de noche, en las Dunas de día y en una cripta con muros, en PC y en iPhone. 150 poderes al azar en modo teléfono sin un error, lo que cuesta por cuadro en el peor, y ninguno arma programas de la tarjeta la primera vez que se usa (se arman al cargar).

Láminas en `/tmp/w/acto3d/cazadora_a/`. Puerto 5325. Notas: «Los poderes de la cazadora» en `acto1_3d_heroes.md`. Los de lanza y trampas, y los del halcón, son de otros dos encargos: deja la flecha y lo clavado en funciones que ellos puedan usar.
