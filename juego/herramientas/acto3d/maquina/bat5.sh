#!/bin/bash
# bat5.sh: la última vuelta sobre la versión que se publica (4196)
cd /home/user/requiem-3d; export URL=http://127.0.0.1:4196/acto1/ URGE=1; O=/tmp/w/acto3d/off; H=juego/herramientas/acto3d; rm -f $O/g_*.log
va() { n=$1; s=$2; shift 2; /tmp/w/acto3d/turno.sh nav timeout $s "$@" > $O/$n.log 2>&1; echo "SALIDA $?" >> $O/$n.log; echo "$(date +%H:%M) $n $(tail -1 $O/$n.log) malos: $(grep -c 'MAL \|NO CABE' $O/$n.log)"; }
( CASOS=hilo ABIERTAS=1 va g_hilo 2400 node $H/yhuantl.cjs movil /tmp/w/acto3d/yhuantl/g_hilo monje ) &
( CASOS=khamer va g_khamer 1500 node $H/yhuantl.cjs movil /tmp/w/acto3d/yhuantl/g_kh cazadora; HEROE=cazadora CASOS=elige,sigue va g_estreno 900 node $H/estreno.cjs movil ) &
wait; echo FIN_BATERIA
