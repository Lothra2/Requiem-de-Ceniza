# Fase 3: el movimiento del modo B contra Diablo 2 (13 dic 2026)

Rama `fase3-mov` (sale de `movimiento`). Medido en la nube con el reloj controlado a 25 cuadros por segundo (no hay tarjeta gráfica: la fluidez real en el PC de Rick no se midió aquí). Servidor en 5193, `?modo=b`, héroes templario, berserker y arcanista y monstruos zombi, esqueleto y diablillo (acto 1).

## 1. Diablo 2: lo que se pudo verificar

| Dato | Valor | Estado | Fuente |
| - | - | - | - |
| Cuadros por segundo del motor | 25 (una mejora que quita un cuadro acorta 0,04 s; D2R sigue con las animaciones a 25 aunque dibuje a 60) | verificado, 3 fuentes | https://maxroll.gg/d2/resources/breakpoints-animations , https://maxroll.gg/d2/resources/attack-speed , https://www.tweaktown.com/news/77961/diablo-2-remaster-supports-breakpoint-builds-even-with-uncapped-fps/ |
| Direcciones de las animaciones | 8 en el formato DCC de personajes (el tutorial de modding dice "set directions to 8" y lista 8 rumbos). El encabezado guarda cuántas direcciones tiene cada animación, así que puede variar por archivo | parcial: 8 para jugadores confirmado por un solo tutorial. **No encontré fuente que diga 16 direcciones ni cuántas usan los monstruos** | https://d2mods.info/forum/kb/viewarticle?a=171 , https://github.com/gucio321/d2dc6 |
| Cuadros por dirección | no fijo: cada dirección toma 1/8 del total del archivo (ejemplo de 128 cuadros = 16 por dirección) | verificado (solo la regla, no por clase) | https://d2mods.info/forum/kb/viewarticle?a=171 |
| Cuadros base de caminar, correr y atacar por clase | **no verificado**. Las wikis dan la fórmula y los puntos de quiebre, no la tabla de cuadros base. Único dato: ataque base del Amazon sin arma 11 cuadros (12 de longitud), Druida sin transformar 15, lobo 13, oso 12 | parcial | https://maxroll.gg/d2/resources/attack-speed |
| Lanzar (cast) base | Amazon 20, Asesina 17, Bárbaro 14, Druida 16, Nigromante 15, Paladín 16, Hechicera 14 (rayo 19), todos a velocidad de animación 256 | verificado | https://maxroll.gg/d2/resources/breakpoints-animations |
| Hit recovery (cuadros base de la animación) | Amazon 6, Asesina 5, Bárbaro 5, Druida 7, Nigromante 7, Paladín 5, Hechicera 8 | verificado | https://maxroll.gg/d2/resources/breakpoints-animations |
| Hit recovery a 0 % de FHR (cuadros reales, o sea de 0,36 a 0,6 s) | Amazon 11, Asesina 9, Bárbaro 9, Paladín 9, Nigromante 13, Druida 13 o 14, Hechicera 15 | verificado (una tabla) | https://almarsguides.com/Computer/Games/Diablo2/Misc/GameMechanics/Breakpoints/FasterHitRecovery/ |
| Cuándo entra el hit recovery | Umbral = vida máxima / divisor (8, 16, 32 o 64 según la clase de golpe, 16 por omisión). Con menos daño que el umbral, nada. Con menos de 2x, 50 %. Con menos de 4x, 75 %. Con 4x o más, seguro. No entra si el golpe mata, si está congelado o si el daño es solo veneno. Los jugadores siempre pueden entrar | verificado | https://maxroll.gg/d2/resources/breakpoints-animations (otra fuente habla de 1/12 de la vida: contradicción sin resolver) |
| Efecto del hit recovery | Interrumpe el lanzar, el atacar, el caminar y el reposo, sin enfriamiento (se puede encadenar hasta no poder actuar) | verificado | https://maxroll.gg/d2/resources/breakpoints-animations |
| Cuadro de acción del ataque, empuje, congelado de impacto | no verificado. No hay hit-stop de cámara documentado; el "peso" lo da el hit recovery y el sonido | sin fuente | |

Lo que se lleva de esto: D2 a 25 cuadros no es más fluido que nosotros en cuadros por segundo (ver abajo). Lo que sí tiene es que **cada golpe que supera 1/16 de la vida corta la acción de la víctima** (0,36 a 0,6 s de recuperación en el héroe) y eso es el "drama" del combate de cerca.

## 2. Lo nuestro, medido

Cuadros por acción (manifiesto del B; en el juego el héroe suma los medios cuadros `@k~`):

| Cuerpo | quieto | caminar | correr | atacar | lanzar | herido | morir | rumbos |
| - | - | - | - | - | - | - | - | - |
| Héroes (templario, berserker, arcanista) | 8 | 12, y 24 con medios | 12, y 48 con cuartos | 12 | 12 | 6 | 22 | caminar y correr **16**; el resto **8** |
| Zombi, esqueleto, diablillo | 4 | 16 | zombi no corre; esqueleto 32 y diablillo 32 (B) | 8 | (usa atacar) | 4 | 22 | caminar y correr 16; atacar, quieto, herido y morir 8 |

Velocidad a la que se ven (código en `escena.ts` `fr`, `mundo.ts`, `animacion_heroes.json`; velocidades de paso 3,4 y 5,4 casillas por segundo por la clase):

- Caminar y correr van por distancia (`recorrido / zancada`), no por reloj: templario caminar 24 cuadros en 0,81 s (29,5 por segundo), correr 48 en 0,78 s (61 por segundo); berserker 29,6 y 71; arcanista 26 y 54. Con el reloj a 25 por segundo medí 20 a 22 cambios de cuadro por segundo al caminar y 23 a 25 al correr (el muestreo se come los demás). **Es más cuadros por segundo que los 25 de D2.**
- Quieto: 8 cuadros a 5,4 a 6,6 por segundo (ciclo de 1,2 a 1,5 s). Monstruos 4 cuadros.
- Atacar del héroe: 12 cuadros en 0,62 s base (0,564 medido con el templario nivel 12; unos 19 por segundo). Impacto en el cuadro 5 a 7 de 12. Anticipación 5 a 7 cuadros (0,3 s), impacto sostenido unos 3 muestreos de 40 ms (el "clavo", 0,12 s) y recuperación de 5 cuadros. Se ve en `tira_templario_atacar.jpg`: espada al hombro, bajada, estela, vuelta. Sí hay anticipación, golpe y recuperación.
- Atacar del monstruo: 8 cuadros en 0,6 a 1,05 s (zombi 1,6 s medido en la prueba de velocidad, esqueleto 0,64 s, diablillo 0,6 s). El impacto cae en el cuadro 4 de 8 sin sostenido propio.
- Herido: héroe 6 cuadros en 0,3 s (0,48 s en la tabla de la Forja), monstruo 4 cuadros en 0,3 s (0,2 s con lo nuevo). Morir: 22 cuadros en 0,8 s (1,3 s el jefe).

Los 16 rumbos de verdad: comparé la silueta de cada rumbo con el siguiente en los 16 (`rumbos.py`, IoU alineado por ancla). Entre rumbos contiguos la silueta cambia entre 14 y 39 % en caminar y correr de los tres héroes, **ninguno es copia** (copia daría 0). Los rumbos intermedios `@1, @3...` son 3D pintado a 22,5°. Pero **atacar, lanzar, herido, quieto y morir del héroe solo tienen 8 rumbos**, y lo mismo en los monstruos (solo caminar y correr tienen 16). En un combate, que es donde más se mira, el héroe pega y se queda parado en 8.

Deslizamiento de pies (`pies.py`, sobre los pies horneados del B): el juego mueve el cuadro por distancia con la zancada del pie clavado, así que el pie apoyado no patina en promedio (la zancada de `zb` sale de ahí). El residuo es que el pie apoyado no va a velocidad pareja dentro del ciclo: al caminar la desviación media es 14 a 17 % del ritmo y la peor 42 a 55 % (unos 1,5 a 2 puntos del sprite en el peor cuadro, bajo lo que se nota); al correr hay 8 de 12 cuadros de vuelo sin pie clavado. No es la causa del "no se siente fluido".

Transiciones (`t2300_saltos.py`: cuánto cambia la pose en el corte contra lo que cambia entre cuadros normales; 1 = tan suave como un cuadro más, más de 2 es un tirón). Con los puentes de "Dinámica del golpe" ya activos en el B (192 y 367 cuadros con puente en el video):

| Corte | templario | berserker | arcanista |
| - | - | - | - |
| caminar a quieto | 2,60 | 1,96 | 2,07 |
| correr a quieto | **3,51** | 2,65 | **3,08** |
| quieto a correr | 2,70 | 2,01 | 2,21 |
| quieto a herido | **3,14** | 2,39 | 2,82 |
| quieto a atacar | 1,90 | 1,06 | 2,42 |
| atacar a quieto | 1,56 | 0,92 | 1,92 |
| quieto a caminar | 0,73 | 1,87 | 0,96 |

`tira_templario_correr_quieto.jpg`: del esprint agachado se pasa en un cuadro al reposo erguido y de frente (y el rumbo del reposo no sigue al de la carrera). Es el corte más feo.

Congelado, retroceso y empuje del golpe (`fase3_golpes.cjs`, héroe nivel 12 pegando 9 golpes a un monstruo y al revés):

- Congelado del héroe al conectar: 0,055 s (templario), 0,065 (berserker), 0,03 (arcanista), el mundo a 6 % de velocidad. A 25 por segundo son 1,4 cuadros; a 60 son 3. Solo cuando pega el héroe; cuando el monstruo pega no hay congelado (0 de 4 golpes).
- Retroceso y empuje del que recibe: solo visual (`dinamica.ts`, la inclinación de 2 a 5 puntos); **x e y no cambian salvo si muere** (desplazamiento 0,00 casillas en todas las corridas).
- **Reacción de la víctima: casi nunca.** El común solo entra en `herido` si el golpe pasa del 12 % de su vida (regla de `danar`, mundo.ts): el zombi no reaccionó a ninguno de 9 golpes del templario, el esqueleto a 2 de 9. El héroe tampoco: 0 `herido` en 4 golpes del zombi. Mientras tanto D2 hace entrar el hit recovery desde 1/16 de la vida (6 %) con probabilidad. En la práctica el combate de cerca no tiene reacciones, y eso se parece a lo que Rick describe ("no veo el drama").

## 3. Diferencias concretas contra D2

1. D2 corta la acción de quien recibe desde 1/16 de la vida; aquí el común reacciona desde 12 % y el héroe desde 8 % y ninguno de los dos si está atacando o lanzando. (D2 también interrumpe el ataque; aquí es otra decisión de juego, ver propuesta 6.)
2. D2 recuperación del héroe 0,36 a 0,6 s; aquí 0,3 s.
3. Atacar, quieto, lanzar y herido en 8 rumbos contra 16 al caminar y correr (D2 verificado: 8 direcciones para jugadores; no verificado para monstruos: **la idea de 16 rumbos como vara de D2 no tiene fuente**, la ventaja del B sobre D2 es justo caminar en 16).
4. El corte de correr a quieto y de quieto a herido supera 3x el cambio normal entre cuadros.
5. Sin hit-stop de D2 (no se documenta uno); el nuestro es corto (1,4 cuadros a 25 por segundo) y solo a favor del héroe.
6. "No siento ningún salto": ningún cuerpo del B sube ni baja (la raíz va sin desplazamiento vertical en el caminar y el correr; solo el cuerpo se agacha en la carrera). Si Rick habla de un rebote vertical al pisar, no existe; si habla de la habilidad de salto, es otra cosa y habría que preguntar.

## 4. Lo que se implementó (chico, seguro, sin hornear)

**Los golpes leves se notan** (`juego/src/juego/mundo.ts`, en `danar`; bandera `__golpeLeveViejo`): el monstruo común (calidad 0, no jefe) que no está atacando, lanzando ni ya herido, y recibe un golpe entre 1/16 y 12 % de su vida, entra en `herido` 0,2 s (antes ninguno). Los campeones, únicos y jefes no. No cambia daño, vida ni botín.

- Medido (`fase3_golpes.cjs`, templario nivel 12 contra zombi, 9 golpes seguidos): reacciones `herido` de 0 a 6 (duran 6 a 7 muestreos de 40 ms). Tira `tira_golpe_leve_antes_ahora.jpg` (el zombi queda tapado por el héroe en ese encuadre: los cuadros `heri0 a heri3` están rotulados arriba, los datos están en `golpes/`).
- Pruebas: tsc, t440, t450, t500 y t223 templario (24, 0 malos): todas pasan.
- Costo en el combate: cada golpe leve frena al común 0,2 s, así que se ve algo más fácil contra los comunes de a uno. No se corrió t1010 (balance): **hay que correrlo antes de publicar**.

## 5. Lista priorizada de cambios

| # | Cambio | Archivos | Hornear | Cómo se mide |
| - | - | - | - | - |
| 1 | **Hecho.** Reacción del común a golpes leves (arriba) | `juego/src/juego/mundo.ts` | No | `fase3_golpes.cjs` (cuenta `herido`); t1010 por el balance |
| 2 | Bajar el umbral de `herido` del héroe de 8 % a 6,25 % y alargar su recuperación a 0,36 s (el mínimo de D2) con la `vel_recuperar` de siempre; no interrumpir lo que está en el aire | `mundo.ts` línea 860 (`danar`, héroe) | No | `fase3_golpes.cjs` fase `monstruo_pega` (hoy 0 de 4); t1411 el clic al golpe no empeora |
| 3 | Probabilidad como D2 (50 % hasta 2x el umbral, 75 % hasta 4x, seguro después) en vez del escalón fijo | `mundo.ts` (misma zona) | No | Distribución de reacciones en 200 golpes con la semilla del reloj |
| 4 | **Correr a quieto**: extender el paso que termina (hoy a lo sumo un cuarto de ciclo, no llega a una pose de reposo) a media zancada con el rumbo del reposo igual al de la marcha | `render/dinamica.ts` (`puente`), `escena.ts` | No | `t2300_saltos.py` correr a quieto de 3,1 a 3,5 a menos de 2; `t3103_heroe_cortes.cjs` |
| 5 | **Quieto a herido**: que el primer cuadro del herido sea el del reposo de ese momento (corte de 2,4 a 3,1) usando el puente de entrada que ya existe para atacar | `render/dinamica.ts` | No | `t2300_saltos.py` quieto a herido |
| 6 | Que el golpe recibido interrumpa el atacar antes del cuadro de acción (como D2). Es decisión de diseño: cambia el combate (stun-lock). Probar solo contra comunes y con tope de 1 interrupción por 1,5 s | `mundo.ts` (`danar`, `pelear`) | No | t1010 muertes por hora y bajas por minuto |
| 7 | Congelado también cuando el golpe lo recibe el héroe (hoy solo si pasa del 10 % de la vida: 0,045 s) y subir el del arcanista (0,03 s es menos de un cuadro a 25) | `mundo.ts` líneas 859 y 904, `sensacion.ts` | No | `fase3_golpes.cjs` (`congelado` por golpe) |
| 8 | Rumbos intermedios (16) de atacar, quieto, lanzar y herido del héroe: 8 rumbos a 16 | `hornear_b.cjs` (`dirs` con `@k` para esas acciones), `empacar_b.py`, `escena.ts` (`framesHeroe` mira solo caminar y correr) | **Sí**: unos 8 a 10 min por clase por acción con 4 hilos (4 acciones x 8 héroes, 2 a 3 h en total); suma unos 8 MB de atlas por héroe | Silueta contigua (`rumbos.py`, adaptar) y que `__rumbosHeroe('atacar')` dé 16 |
| 9 | Rumbos intermedios de atacar y quieto de los monstruos comunes | `hornear_b.cjs`, `escena.ts` (`framesMonstruo`) | Sí, unos 40 min para los comunes del acto 1 a 3 | Lo mismo |
| 10 | Cuadros de transición horneados (de correr a quieto, de quieto a atacar): 3 a 4 cuadros por acción y héroe, ver "Lo flojo" de la Dinámica del golpe | `hornear_b.cjs`, `dinamica.ts` | Sí, 20 a 30 min por clase | `t2300_saltos.py`: todos los cortes menores que 1,5 |
| 11 | Reposo de monstruos de 4 a 8 cuadros (hoy el idle del monstruo es el menos vivo) | `hornear_b.cjs` (`quieto` de monstruos) | Sí, unos 25 min `m` | `t770_tiras.py` (cuánto cambia la imagen en reposo) |

## 6. Lo que no se puede medir aquí

- La fluidez real en el PC de Rick (cuadros por segundo del dibujo, tirones de la tarjeta). Hace falta su "Enviar informe" jugando el B.
- La sensación de peso y el sonido del golpe (nadie los oyó).
- Si "salto" significa el rebote al pisar o la habilidad: preguntar a Rick.

## Archivos

- `juego/herramientas/b3d/fase3_golpes.cjs`: el golpe cuadro a cuadro (héroe pega, monstruo pega). Uso en el encabezado.
- `juego/herramientas/b3d/fase3/tira.py`: tira de cuadros de un clip (`W=230 H=300` para el héroe).
- `juego/herramientas/b3d/fase3/{pies.py,rumbos.py,analiza_golpes.py,analiza_heroe.py}`: las medidas de pies, rumbos y cortes.
- Tiras: `tira_templario_atacar.jpg`, `tira_templario_correr_quieto.jpg`, `tira_golpe_leve_antes_ahora.jpg`.
