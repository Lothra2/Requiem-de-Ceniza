#!/bin/bash
# tipos.sh: revisa los tipos de todo el árbol. Una sola a la vez para todos (2 GB cada una): si otra terminó después del último cambio, se usa esa. Deja el resultado en tipos.log (míralo con `tail /tmp/w/acto3d/tipos.log`). Pasa por la fila de `sim` para no quedarse sin memoria.
cd /home/user/requiem-3d; L=/tmp/w/acto3d/tipos.log; I=/tmp/w/acto3d/ts.info; mkdir -p /tmp/w/acto3d/turnos; exec 8>/tmp/w/acto3d/turnos/tipos; flock 8
if [ -s $L ] && grep -q '^FIN' $L && [ -z "$(find juego/src \( -name '*.ts' -o -name '*.json' \) -newer $L -print -quit)" ]; then exit 0; fi
touch /tmp/w/acto3d/ts.antes; /tmp/w/acto3d/turno.sh sim node node_modules/typescript/bin/tsc --noEmit -p juego --incremental --tsBuildInfoFile $I > $L.n 2>&1; r=$?; echo "FIN $r" >> $L.n; mv $L.n $L; touch -r /tmp/w/acto3d/ts.antes $L
