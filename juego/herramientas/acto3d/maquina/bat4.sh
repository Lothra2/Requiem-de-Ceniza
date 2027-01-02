#!/bin/bash
# bat4.sh: la batería entera con el acto 3 abierto, sobre la candidata (4197). Tres carriles.
cd /home/user/requiem-3d; export URL=http://127.0.0.1:4197/acto1/ URGE=1; O=/tmp/w/acto3d/off; H=juego/herramientas/acto3d; rm -f $O/f_*.log
va() { n=$1; s=$2; shift 2; /tmp/w/acto3d/turno.sh nav timeout $s "$@" > $O/$n.log 2>&1; echo "SALIDA $?" >> $O/$n.log; echo "$(date +%H:%M) $n $(tail -1 $O/$n.log) malos: $(grep -c 'MAL\|NO CABE\|NO SE ALCANZA' $O/$n.log)"; }
( CASOS=hilo ABIERTAS=1 va f_hilo 2400 node $H/yhuantl.cjs movil /tmp/w/acto3d/yhuantl/f_hilo arcanista; HEROE=templario CASOS=elige,sigue va f_estreno 900 node $H/estreno.cjs movil; ACTO=2 HEROE=monje va f_acto2 1500 node $H/acto.cjs movil ) &
( va f_lim3 1500 node $H/limites.cjs movil 3; va f_lim1 1500 node $H/limites.cjs movil 1; va f_lim2 1500 node $H/limites.cjs movil 2; va f_limm 900 node $H/limites.cjs movil menus; ACTO=1 HEROE=templario va f_acto1 1500 node $H/acto.cjs movil ) &
( CASOS=empalme ABIERTAS=1 va f_empalme 2400 node $H/yhuantl.cjs movil /tmp/w/acto3d/yhuantl/f_emp; va f_vieja 900 node $H/partida_vieja.cjs movil; ACTO=3 HEROE=alquimista va f_acto3 1500 node $H/acto.cjs movil; BANDERAS= va f_mem 1500 node $H/memoria.cjs movil ) &
wait; echo FIN_BATERIA
