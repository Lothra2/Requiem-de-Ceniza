# El acto 3 en 3D (Yhuantl)

Solo se abre con `window.__acto3 = true` puesto **antes** de cargar la página (`BANDERAS=__acto3` en `banco.cjs`, `palanca.cjs` y `acto.cjs`). Sin la bandera el juego no se entera: ni la tierra está en `PLANOS` ni cambia el aviso del río. Las tierras se anotan en `mapas/acto3.ts`.

## El Muelle de Kesh (`a3_muelle`), plano en gris (31 dic 2026)

**La idea: el pueblo respira con el río.** 170 x 160 celdas. Todo se mide como se ve en pantalla, desde el centro de la plaza: `a` celdas a la derecha, `b` celdas hacia abajo (`cel(a, b)` y `pant(x, y)` en `muelle_forma.ts`). El río corre por `a`, de derecha a izquierda.

| archivo | qué tiene |
|---|---|
| `mundo3d/muelle_forma.ts` | **todas** las medidas: niveles, tablas (`TABLAS`), tierra (`suelo`), lecho, bultos, faroles, canoas. Mover algo es tocar acá |
| `mundo3d/mapas/a3_muelle.ts` | el plano: celdas, salida, lugares, gente, cofres |
| `mundo3d/guion_muelle.ts` | el agua, lo que flota, las canoas, y la obra en bultos grises (`obra`) |
| `mundo3d/nivel_agua.ts` | pieza común: `Asoma` (la del Pozo de los Nombres) y `Crecida` (sube y baja sin dejar a nadie encerrado). Sirve para las Inundadas y la Ciudad Hundida |

**El nivel.** Alto 0,45 (al llegar), medio −1,5 (`m3_ixel` entregada), bajo −3,4 (`m3_madre` entregada). Se pisa con hasta 0,5 de agua encima, al 60 % del paso. Para probar: `__rio = 'alto' | 'medio' | 'bajo'`, o `__muelle3.nivel('medio', true)` (sin el `true` corre el agua de verdad, 6 a 12 s). A quien se
queda donde ya no se puede estar el río lo levanta y lo deja en lo firme más cercano. La campana se entrega a Ixel, que está arriba de todo: el agua baja delante de ti y la vista va a mirarla.

| sitio | centro (a, b) | alto | qué hay |
|---|---|---|---|
| Barco de Oyá | −65, 4 (cubierta), −78, 4 (castillo) | 2,2 y 4,4 | entrada `barco`, marinero, palo de 22 con farol. Baja hasta 1,2 y toca fondo |
| Muelle largo | de −52, 4 a −10, 0 (46 de largo, 8 de ancho, cuatro quiebres) | 1,5, 0 y 1,6 | Oyá en −17, 1. De −21 a −41 está a la altura 0: es lo que se tapa |
| Plaza del Pulso | 0, 0 (radio 10,5) | 1,6 | tambor, baúl, Hald, Ysolde, piedra de viaje, entradas `centro` y `portal` |
| Terraza de Tlalli | 9, −19 | 2,4 | su casa y el jardín, la vieja que lee el agua en la punta izquierda |
| Ceiba | tronco −11, −39 | 3 a 10 | la subida lo rodea por delante, descanso a la izquierda (6,5), Ixel arriba en −8, −29 |
| El peñón | −51, −21 | 5,5 | entre los dos puentes de sogas (ceiba, peñón, castillo del barco) |
| Fragua flotante | 24, −7 | 0,95 | Jorun. Baja hasta 2,4 y toca fondo. Es el camino a la selva |
| Islote | 35, 8 (radio 6,5) | 1,4 | pescador, y las dos canoas |
| Orilla baja | 0, 23 | 1,2 | dos casas, la redera, la pescadora, el niño |
| Puerta de la selva | 74, −13 | 3,9 | la salida, dos raíces, los últimos faroles cada vez más separados |
| Bajos (medio) | −29, −10 | −1,2 | barro, amarras, nasas, un cofre en −41, −10, y la raíz que sube derecho al descanso |
| Rincón (bajo) | −23, 8 | −3 | cofre escondido. Hueco reservado en `p.extra.reservado` |

**Distancias** (celdas): del centro a la salida 71, de la plaza a los vecinos con encargo 5 a 21 menos Ixel (66), del barco a la plaza 68. De Oyá a Ixel 82 con el agua alta y 57 con la media: ese es el atajo.

**Probarlo.**
```
node juego/herramientas/acto3d/muelle_plano.mjs /tmp/x.json                    # sin navegador: qué se pisa en cada nivel, distancias, y que nadie quede encerrado (todas las celdas)
URL=http://127.0.0.1:<puerto>/ node juego/herramientas/acto3d/muelle_bot.cjs <alto|medio|bajo> /tmp/x.json     # camina de verdad: ida y vuelta a cada quien, las dos vueltas, las canoas, el agua que cambia con él encima
```

**Lo que le toca al que lo decore.**
- No tocar `TABLAS` ni `suelo` sin volver a correr las dos pruebas. Lo que se ponga encima de las tablas toma su altura solo (`p.extra.sobre`), pero **lo que va sobre la balsa y el barco se cuelga de su `Movil`** (en `obra`), porque sube y baja.
- `obra` se cambia entera, pieza por pieza, por lo tallado. Los `BULTOS` son lo que no se atraviesa. Al quitar los grises, bajar `A.sat` y `p.extra.gris` de `a3_muelle.ts` (sin `gris` planta el monte de siempre: antes hay que hacer la vegetación de la Selva).
- El agua ya es la viva (abajo, «El agua viva»). Sus colores están en `RIO` (`guion_muelle.ts`): hoy se ven apagados porque el tema en gris baja el color a un tercio (`A.sat`). Las casas de la orilla baja y los puestos están contra el agua para no tapar el camino: no moverlos al frente.
- Luz de amanecer con niebla, y que el farol del barco se lea desde la plaza (hoy no se ve: queda a 65 celdas).
- Cuerpos prestados: Oyá (yusra), Tlalli (lys), Jorun (brannoc), Ixel (odran), en `SUPLENTE` de `actores.ts`. Los nueve vecinos llevan en `de` quién es cada uno.
- Lo que dice `m3s_idolo` («el río cerrado», «el río está abierto») habla de cruzar el río: hoy no mueve el nivel. Decidirlo antes de escribir más.
- La llegada desde el Oasis tiene que usar la entrada `barco`. El viaje, la muerte y el portal, `centro` y `portal`.

## El agua viva (1 ene 2027)

Una sola agua para todo el juego: `mundo3d/agua3d.ts`. Río, ojo, pozo, laguna o arroyo son `AguaViva` con otros números, y los charcos del suelo leen las mismas ondas. `__aguaVieja = true` antes de cargar deja la de antes en todas partes.

| pieza | qué hace |
|---|---|
| `Corriente` | Por dónde corre, sacado del plano: se resuelve una presión de una punta a la otra (por lo hondo pasa más), cada palo la parte, la arremolina y deja estela, cada casco hace espuma adelante y atrás. Queda en una lámina: rumbo, espuma y lecho. Al cambiar el nivel se rehace sola, de a pedazos |
| `Ondas` | La grilla que anda con el héroe (256 puntos en 40 celdas, 128 en 30 en el teléfono). Dos pasadas: lo que se lleva la corriente y la ola. Rebota en orillas y pilotes. En la misma lámina viajan la sangre y la espuma. **No juntar las dos pasadas**: mezcladas, la ola crece sola hasta llenar la pantalla |
| `AguaViva` | La superficie: dobla y tiñe lo de abajo por metros de agua, redes de sol, reflejo en pantalla más cada fuego uno por uno, espuma, bruma, costra de hielo, rayo, lluvia, y el mismo contorno de todo. También: a quién moja, a quién frena y empuja, y su voz (la grabación `rio` de siempre, más aguda y fuerte donde corre) |
| `Charcos3D` | En cada tierra: cambia la laguna dibujada con celdas de agua por agua viva (si baja de un lado a otro, corre: el arroyo del Páramo) y hace ondas en los charcos que se pisan |
| `materia.ts`, `suelo.ts` | `mojaDe`: lo mojado que se seca de arriba abajo, el verdín hasta donde llega el agua alta, la raya clara, los charcos que quedan al bajar y los hilos que llegan antes al subir. `uMojaY` en los cuerpos: hasta dónde le llegó |

**Ponerle agua a una tierra nueva:**
1. En el guion: `const ag = new AguaViva(M, { x0, z0, x1, z1, nivel, ola, bebe, turbia, espeso })`. El terreno que sube la corta solo. `bebe` es lo que cada celda de agua se come del rojo, verde y azul, `turbia` el color que pone, `espeso` cuánto barro lleva (0,14 clara, 0,62 río).
2. Si corre: `marco` (un rectángulo girado a lo largo del río), `rio: { v, sentido }` y `solidos: () => [...]` con cada palo (`r`) y cada casco (`l`, `r`, `c`, `s`).
3. Para subirla o bajarla: `ag.nivel = y` en cada cuadro. Quien tenga que enterarse, `ag.escucha((y, velocidad) => ...)`. Lo que se pisa lo decide `Crecida` (`nivel_agua.ts`), no el agua.
4. Para preguntarle o tocarla: `ag.hondo(x, z)`, `ag.corre(x, z)`, `ag.anillo(x, z, fuerza)`, `ag.vapor`, `ag.rayo`, y `ag.ondas.tinta(x, z, r, f)` (sangre si `f` es más que 0, espuma si es menos). Los poderes, la sangre y el hielo ya se enteran solos.
5. Un techo de hojas encima: `copas` de 0 a 1 (el cielo se ve por los huecos). Niebla a ras: `bruma`. Un desagüe: `ag.u.uRemo.value.set(x, z, radio, fuerza)`. Y correr `agua.cjs movil` y `agua.cjs pc`.

**Lo que cuesta.** Un iPhone 14 Pro acostado pinta 838 x 392 puntos y una pantalla de 1920, 962 x 502. Por punto de agua, en el teléfono son unas 33 lecturas y 800 cuentas (la de antes, 13 lecturas y 1200 cuentas, casi todo ruido calculado): con la pantalla entera de agua, cerca de 1 ms en un A15, **calculado y no medido en un aparato**. En la tarjeta de mentira da lo mismo que la de antes. La grilla de ondas es nada al lado de eso, y duerme si nadie toca el agua. En PC, tres niveles: el rayo del reflejo da 16 pasos, o 30 con potencia.

**Trampas.** La altura del agua y la del terreno no alcanzan para saber si alguien está mojado: se mira dónde está su cuerpo (el que vuela o va en canoa no la toca). El aire de la tierra hay que quitárselo al fondo y ponérselo al final, si no el agua queda recortada entre la niebla. En tierras cerradas el cielo casi no se ve (`A.espejo`). Lo que se pierde en lo negro se dice con `negro`. Las pruebas que corren sin pintar no mueven las ondas: `__ondas3d = true` si hacen falta.

**Falta.** Verla en un iPhone y en una tarjeta de verdad, y que alguien la oiga. Los objetos que caen del botín todavía no salpican (los cuerpos y los pedazos sí). El techo de hojas (`copas`) está hecho y nadie lo usa aún: es para la Selva. La acequia del Oasis y el agua de las películas (`cine_rio.ts`) siguen con lo suyo.
