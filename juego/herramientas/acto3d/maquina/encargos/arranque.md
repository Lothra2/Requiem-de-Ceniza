# Encargo: el primer paso (arrancar, parar y girar sin que el pie se arrastre), los seis héroes

Lee primero y nada más: `/tmp/w/acto3d/encargos/comun.md`; en `notas/plan_3d.md` «Qué es AAA para Rick»; en `notas/acto1_3d_heroes.md` «Cómo andan y la tela viva», «Cómo avanza el templario» y «Sentarse» (la clase `Salida` de `sentarse3d.ts` ya resuelve cómo se sale de un banco con el pie clavado); la cabecera de `mundo3d/actores.ts` donde se mezcla de `quieto` a `caminar` y `correr`.

Rick: **«No quiero que los personajes patinen, que si corren sean proporcional a sus zancadas. Por favor quiero perfección.»** Andando ya no patinan: el pie que pisa se corre 0,04 celdas por segundo. Pero **al echar a andar un pie se arrastra de 67 a 85 cm en el primer medio segundo**, porque la mezcla de parado a andando desliza los dos pies mientras el cuerpo ya va a toda velocidad. Se hace cientos de veces por partida, es lo que más se siente en la mano.

**Lo que se hace**, para los seis y con cualquier rumbo:
1. **Arrancar**: el cuerpo se adelanta un poco antes que los pies, un pie queda clavado donde estaba mientras el otro da el primer paso, y recién ahí entra el ciclo, en la fase que toca. El clavado se cuenta en el mundo, no en el cuerpo. Cuál pie sale depende de hacia dónde va.
2. **Parar**: termina el paso que estaba dando (corto), junta el otro pie, el peso sigue un poco y vuelve. La capa y la falda lo cuentan un instante después.
3. **Girar parado** y dar media vuelta corriendo: los pies pivotan o dan dos pasitos, no giran como un trompo.
4. **Lo mismo para Thor** si le pasa, y mide a los enemigos que más se ven (el guardia, el zombi, el bandido, el escarchado): si también arrastran, que les sirva la misma cuenta.

**Con esto no se negocia**: el que juega manda. Del toque al primer movimiento visible, el mismo cuadro; a toda velocidad en el mismo tiempo que hoy; ni un milisegundo de espera. Lo que cambia es dónde van los pies, no dónde está el héroe. En pelea, los toques cortos (un paso, otro para el otro lado, pegar) no pueden tartamudear. Cada héroe a su manera: el templario pesa, la cazadora sale baja, el berserker empuja con los hombros.
**En el teléfono** cuesta lo mismo que hoy (mide con diez enemigos).

**Se aprueba** con números (`pies`, en la herramienta que ya los mide: cuánto se corre el pie que pisa en el primer medio segundo, arrancando en los ocho rumbos, parando, girando: **menos de 6 cm**), con tiras de doce cuadros de cada héroe arrancando y parando con las huellas marcadas en el piso, y con 300 toques cortos al azar en modo teléfono sin un tirón. Bandera `__arranqueViejo`. Puerto 5383, láminas en `/tmp/w/acto3d/arranque/`. Notas: «El primer paso» en `acto1_3d_heroes.md`.
