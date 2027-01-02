# Encargo: los poderes del berserker, la rama de la sangre

Lee primero y nada más: `/tmp/w/acto3d/encargos/comun.md` y `ojos.md`; en `notas/plan_3d.md` «Qué es AAA para Rick»; en `notas/acto1_3d_heroes.md` «Los poderes del berserker» (la rama de la furia, con las funciones que te dejó) y «El berserker»; la cabecera de `mundo3d/poderes_clase.ts`, `sangre3d.ts` y `estado.ts`. Son efectos de un juego de rol gótico, en pantalla.

**Su lenguaje: la sangre es una cosa, no una luz.** Pesa, moja, brilla por lo que refleja y nunca por su cuenta, sigue la pendiente, se mete entre las piedras, se seca y se pone parda. Y **la que ya está en el piso sirve**: él es el único que la usa. Peleando mucho en un sitio, los poderes de sangre se ven más grandes ahí. Nada de luz roja, nada de niebla roja, nada de aros.

**Archivo tuyo**: `juego/src/mundo3d/poderes_berserker3d_c.ts`. La lógica no se toca. Detrás de `window.__berserker3d`.

1. `desgarro`: el corte se abre después, no en el golpe. El herido va dejando un rastro, y se puede seguir.
2. `sangria`: lo que sale no cae: un hilo cruza el aire hasta el hacha y corre por el mango hasta la mano. La mano se le pone roja, y el color le vuelve a la cara.
3. `marea_roja`: sacude el arma como una red y lo que hay en el piso se levanta en una ola baja, con su espesor, que rompe contra las piernas de los de alrededor y los salpica. Sobre piedra seca es chica, sobre un campo de muertos es una ola.
4. `pacto_herida`: se abre la palma y cierra el puño. Tres gotas, y antes de tocar el piso se paran y le vuelven. Mientras dura, la herida no cierra y se le ve.
5. `torrente_sangre`: la carga. Los pies mandan (`embestida3d.ts`, lo que se hizo con el templario después de que Rick lo viera patinar), y el que lo espera queda abierto al medio, con lo que eso salpica hacia donde él iba.
6. `rio_carmesi` (la definitiva): primero se oye un latido que no es suyo. Toda la sangre que hay cerca, la del piso y la de los vivos, hierve, se junta en hilos que buscan el camino cuesta abajo **y cuesta arriba hacia él**, le suben por las botas, y en el piso quedan las manchas vacías, con el borde.

Con `sed_sangre`, `maestria_hachas`, `piel_curtida` y `frenesi` se ve más: el golpe que le devuelve vida deja el vapor más claro, y con el arrebato los movimientos se pisan uno al otro.
**Con medida**: nada de tripas porque sí. Lo que da miedo es que la sangre le obedece. La opción de sangre del juego (si está baja) se respeta.
**Al subir de nivel crece.** Nada tapa la pelea (bajo 10 % de la pantalla). Suena mojado y pesado, del código.

**Se aprueba** con láminas de cada uno en seis momentos, en el Páramo de noche, en las Dunas de día (donde la arena la bebe) y en la nieve (donde más se ve), en PC y en iPhone; 150 al azar en modo teléfono sin un error, lo que cuesta en el peor cuadro, y ninguno arma programas la primera vez.
Láminas en `/tmp/w/acto3d/berserker_c/`, seis limpias en `/tmp/w/miradas/bc1/`. Puerto 5373. Notas: su parte en «Los poderes del berserker».
