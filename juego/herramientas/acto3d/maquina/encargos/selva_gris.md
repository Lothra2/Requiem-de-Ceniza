# Encargo: La Selva de Yhuantl (`a3_selva`), el plano en gris

Lee primero y nada más: `/tmp/w/acto3d/encargos/comun.md`; en `notas/plan_3d.md` «Qué es AAA para Rick» (con «Que lo haga pensar» y «Mundos grandes y sin desconexión»), «Cómo tiene que verse» y la fila de la Selva en la Ronda 1; `notas/acto3_3d.md` entero (es el molde: cómo se hizo y se probó el Muelle en gris); y en `notas/acto1_3d_mapas.md` cómo se dibuja un plano. Su definición está en `juego/src/mundo/actos.ts:65` (ids, salidas, entradas y misiones **no se tocan**) y lo suyo del juego de pixel en `mundo/acto3_zonas.ts` y `zona.ts:832` y `:1467`.

**La idea: te cazan a ti.** Media mañana, luz en haces. Los cazacabezas no se ven: se ven las hojas que se mueven. Te siguen por el ruido. Y se hablan con tambores.

**Lo que hace pensar, que es la tierra entera: el idioma de los tambores.** Es la semilla, mejórala:
- Hay cuatro toques, hechos de golpes largos y cortos. Uno quiere decir «está acá», otro «al río», otro «viene el grande, todos arriba» y otro «a dormir». Nunca se explican. Se aprenden mirando: cada vez que te ven suena el mismo, y todos corren hacia ti; cerca de los postes tallados se ve el mismo dibujo de marcas largas y cortas con una figura al lado (un hombre, agua, una fiera, una luna).
- Por la selva hay cuatro o cinco tambores de ellos. El que los entendió **los toca** (pegándoles, con el golpe de siempre, largo y corto según dónde le da) y manda la cacería al río, o a sus propias trampas, o a dormir. El que no, pelea más. Los dos llegan.
- Al final, el gran tambor abre el camino: pide el toque que escuchaste en la plaza del Muelle cuando late (ahí ya está sembrado en el tambor de la plaza: déjalo anotado para quien lo decore).
- Equivocarse trae a los de ese toque, y nunca cierra el paso.

**El mapa**: no más chico que las Dunas (mira cuánto miden y cuántas celdas se pisan). Tres alturas: el suelo de hojas, las raíces y lomas, y las copas bajas con sus pasarelas de ellos, que se suben en dos o tres sitios y desde donde se ve lo que se mueve abajo. Un río chico que lo cruza y se vadea. Un claro enorme con la ceiba madre. El campamento de los cazacabezas, vacío, con lo que se llevaron. Dos bocas: las Inundadas y el Nido. Lugares con nombre en español e inglés, atajos que se abren de un lado, cinco o seis rincones que premian al que mira, y dos secretos (no los anotes en el plan: van en el código, con «no contárselo a Rick»).
Las trampas de ellos (lazo que te cuelga, foso con estacas, tronco que cae) se ven si uno mira, y sirven para los dos bandos.

**La ficha de la tierra**, antes de dibujar, tres respuestas de una línea: qué decide el que juega, qué le cuesta y por qué volvería.

**Lo que entregas**: `mapas/a3_selva.ts`, `guion_selva.ts` (los tambores, las trampas, el ruido que haces y quién te oye, las pasarelas), las medidas en su archivo, todo en gris y detrás de `window.__acto3`, con cuerpos prestados de los que ya hay. Usa lo que existe: los que piensan (`juego/mente3d.ts`, mira cómo avisan y siguen huellas), `separa3d.ts`, `nivel_agua.ts`. Un bot que la camina de punta a punta, toca los tambores, cae en las trampas y manda la cacería al río, como `muelle_bot.cjs`: nadie encerrado, todo se alcanza, y cuánto tarda cruzarla con y sin idioma.
Una lámina del plano visto de arriba con sus nombres y otra con seis momentos, en `/tmp/w/acto3d/selva/`. Puerto 5324. Notas: «La Selva» en `notas/acto3_3d.md`, con lo que le toca al que la decore.
