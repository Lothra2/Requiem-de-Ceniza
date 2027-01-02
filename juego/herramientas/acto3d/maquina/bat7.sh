#!/bin/bash
# bat7.sh: los tres actos en modo teléfono, con la prueba que ve una pantalla negra, y los límites del acto 1 (4197)
cd /home/user/requiem-3d; export URL=http://127.0.0.1:4197/acto1/ URGE=1; O=/tmp/w/acto3d/off; H=juego/herramientas/acto3d; rm -f $O/i_*.log
va() { n=$1; s=$2; shift 2; /tmp/w/acto3d/turno.sh nav timeout $s "$@" > $O/$n.log 2>&1; echo "SALIDA $?" >> $O/$n.log; echo "$(date +%H:%M) $n $(tail -1 $O/$n.log) malos: $(grep -c 'MAL \|NO CABE\|negra' $O/$n.log)"; }
( ACTO=3 HEROE=alquimista D=/tmp/w/acto3d/i3 va i_acto3 1500 node $H/acto.cjs movil; ACTO=2 HEROE=cazadora D=/tmp/w/acto3d/i2 va i_acto2 1500 node $H/acto.cjs movil ) &
( ACTO=1 HEROE=monje D=/tmp/w/acto3d/i1 va i_acto1 1500 node $H/acto.cjs movil; va i_lim1 1500 node $H/limites.cjs movil 1 ) &
wait; echo FIN_BATERIA
