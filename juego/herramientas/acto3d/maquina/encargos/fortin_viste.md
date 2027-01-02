# Encargo: vestir el Fortín de Vel (`a4_fortin`)

Lee primero y nada más: `/tmp/w/acto3d/encargos/comun.md` y `ojos.md`; en `notas/plan_3d.md` «Qué es AAA para Rick»; en `notas/acto4_3d.md` «Lo que vale para todo el acto», «El motor del frío» y «El Fortín» entero con «Lo que le toca a quien lo vista» (es un secreto para Rick: las leyes no se nombran en los commits). Mira una vez `/tmp/w/acto3d/fortin/plano.png` y `/tmp/w/acto3d/fortin/seis_sitios.png`: el plano está aprobado y es bueno, se viste sin moverlo (`TIRAS`, `CASAS`, `PUESTOS`, `SUBEN` y `CIERRAN` no se tocan, o se vuelven a correr los bots).

**Qué es**: el pueblo del invierno, el primero que se pisa después de Yhuantl. Tiene que dar ganas de quedarse. En gris ya funciona la idea: las dos calles, las lámparas contra la roca negra, la sala larga con su fuego. Lo que le falta es que cada cosa se vea hecha por alguien.

**Lo que haces**, en este orden:
1. `fortin_obras.ts` en lugar de `fortin_gris.ts` (que queda detrás de una bandera, `__fortinGris`): las casas de turba por capas con pasto seco asomando y tablas negras alquitranadas, cada una de su dueño (se sabe de quién es sin leerlo: la de Halla tiene bloques a medio cortar, la de Asa hilos teñidos colgados tiesos, la de Hakon una herradura de otra medida por cada hijo); la sala larga (postes tallados, los escudos de los siete, el fuego de punta a punta, la mesa con siete platos, la silla tapada); la fragua; los corrales; el muro de hielo cortado bloque por bloque, que se ve por dentro (`hielo3d`, ya hecho) y donde en alguno hay algo; el barco de Oyá apretado; el camposanto de piedras talladas por la nuca; la empalizada; la puerta norte y **el arco de la salida a los Picos**, que hoy no se ve (el propio, no el del catálogo).
2. Los platos, las lámparas y los bancos: son la gramática del pueblo. Desde arriba se tiene que distinguir de un vistazo un plato boca arriba que humea, uno helado y uno boca abajo.
3. La explanada de arriba es la parte con menos adentro: dale motivo (las ideas que quedaron al final de las notas son buenas, sobre todo la pared de hielo donde se leen al revés los nombres que las piedras no muestran de frente).
4. La luz: la hora azul, el fuego de la sala saliendo por el frente abierto sobre la nieve, y la noche de aurora con las ocho lámparas. Nada de luces nuevas en la calle de atrás. El héroe se lee siempre (nunca oscuro).
5. El petirrojo ya tiene cuerpo de verdad (`petirrojo3d.ts`, `petirrojo.c3d`, del cierre del acto 3: es el mismo pájaro). Úsalo.

Los cuerpos de la gente los hace otro después (hoy van prestados): no los toques, pero deja las marcas donde van sus manos y sus rodillas.

**Cuentas**: en modo teléfono, menos triángulos que el Muelle (231 mil en gris, tope 330 mil) y 16 texturas por programa (`limites.cjs movil`). `vivos.cjs a4_fortin,a1_refugio` tiene que dejar viva una sola.
**Entregas**: la tierra vestida y todavía cerrada (`gris = true` sigue puesto: dice que solo se abre con `__acto4`), notas al día en «El Fortín», y seis tomas limpias sin letreros en `/tmp/w/miradas/fo1/` (de PC en Fino, dos de ellas de noche) más dos en modo teléfono. Puerto 5360.
