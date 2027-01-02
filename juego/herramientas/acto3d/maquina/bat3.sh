#!/bin/bash
# bat3.sh: lo último antes de publicar la candidata (4197)
cd /home/user/requiem-3d; export URL=http://127.0.0.1:4197/acto1/ URGE=1; O=/tmp/w/acto3d/off; H=juego/herramientas/acto3d
va() { n=$1; s=$2; shift 2; /tmp/w/acto3d/turno.sh nav timeout $s "$@" > $O/$n.log 2>&1; echo "SALIDA $?" >> $O/$n.log; echo "$n $(tail -1 $O/$n.log) $(grep -c 'MAL\|NO CABE' $O/$n.log)"; }
( HEROE=templario CASOS=elige,sigue va d_estreno 900 node $H/estreno.cjs movil; va d_yhu 1500 node $H/yhuantl.cjs movil ) &
( va d_lim1 1500 node $H/limites.cjs movil 1; va d_lim3 1500 node $H/limites.cjs movil 3 ) &
wait; echo FIN_BATERIA
