# Encargo: el Palacio Ahogado, segunda mano (de 7 a 8,5)

Lee primero y nada más: `/tmp/w/acto3d/encargos/comun.md` y `ojos.md`; en `notas/plan_3d.md` «Qué es AAA para Rick»; en `notas/acto3_3d.md` «El Palacio Ahogado» con «Vestido» y «El espejismo». Las tomas de ahora: `/tmp/w/miradas/h2/1.jpg` a `10.jpg`.

Alguien que no sabe nada miró las diez. La idea pasa de sobra: «en el reflejo, justo ahí, hay una puerta abierta. Yo caminaría hacia esa puerta». «La idea del palacio vivo en el reflejo no la he visto en ningún ARPG.» Ganas, 8. De visual, 7 de media (7, 8, 8, 7, 6, 7, 6, 8, 7 y 5). **Meta: 8,5 las tres mejores y ninguna debajo de 7,5.** Lo que lo abarata, en orden:

1. **«El reflejo tiene el pixel mucho más gordo que el héroe y los muros: dos juegos distintos pegados.»** Va a media talla. En PC, a talla entera; en el teléfono, a dos tercios si el tiempo alcanza (mídelo con `ms.cjs` y `MIDE=1`), y en los dos casos con el mismo grano del cuadro, no agrandado de a cuadrados: muestrea entre punto y punto y vuelve a pixelar a la medida del cuadro.
2. **«La gente reflejada no se lee, y es justo lo que cuenta la historia.»** Menos gente y mejor puesta: en cada sala, tres o cuatro que se entiendan de un vistazo (silueta clara contra un fondo liso, luz propia en la cara, un gesto grande), los demás al fondo y apagados. Nadie medio tapado por su mantel.
3. **La onda «es ruido de manchas negras y naranjas. Parece lava o un fallo gráfico».** Es lo peor (5) y pasa a cada paso. Agua de verdad: anillos que salen del pie y se abren, el reflejo que se estira y se dobla con ellos y nunca se corta en pedazos, y en el centro, donde más se mueve, se aclara y se ve el fondo de piedra. Cuando se calma, la fiesta se junta de afuera hacia adentro.
4. **«Los mismos muros con la misma grulla, los mismos medallones y las mismas raíces negras en casi todas las salas.»** Cada sala con lo suyo en la pared (caza, baile, la ciudad vista del río, la crecida, los once, el rey), y las raíces en tres salas y no en doce.
5. **«Muebles negros sin volumen, como fichas de dominó»**: madera mojada con canto que agarra la luz, tapa hinchada, una pata rota. «Nueve tinajas calcadas en fila»: ninguna igual.
6. **«Bordes de sala cortados contra negro puro, como una maqueta»**: lo de afuera es agua honda y piedra, no nada. Mira `Ambiente.macizo`, `barranco` y `adentroDe(..., { obra: true, roca })` en `temas3d.ts` y `luz.ts`, que ya lo resuelven en las criptas; si falta algo del motor, pídelo en tu informe.
7. Sueltos: en la 2 el cofre y el palo negro «parecen pegados encima»; en la 4 «los aros del piso no se sabe qué son»; en la 6 el espejo «es un rectángulo azul vacío» y el cajón flota; en la 7 el farol sale mordido; en la 8 la luna quemada pegada al héroe le roba el bastón; en la 9 la figura roja «parece una antorcha al revés».
8. El que se levanta a pelear cambia de cuerpo de golpe: que se vuelva agua mientras se para (`cuerpo_agua.ts` ya sabe).
9. El revoque que se cae es barro blando, no losas.

**No se toca**: la ley, las medidas, las puertas, la pelea ni los números; la Novia (la hace otro). **Se aprueba** con las mismas diez tomas en `/tmp/w/miradas/h3/`, `limites.cjs movil 3`, el coste en el teléfono, los bots de siempre, y la página en modo teléfono hasta el final de ella (quedó sin correr). Bandera `__palacioPrimero`. Puerto 5340, láminas en `/tmp/w/acto3d/palacio2/`.
