#!/bin/bash
# control.sh [sha]: arma en el árbol limpio (/tmp/w/acto3d/limpio) lo que está en commit, revisa los tipos y lo sirve en el 4196. Así se prueba lo que se publica y no el trabajo a medias de los ayudantes.
set -e; L=/tmp/w/acto3d/limpio; S=${1:-$(git -C /home/user/requiem-3d rev-parse HEAD)}
git -C $L checkout -q --detach $S; ln -sfn /home/user/requiem-3d/node_modules $L/node_modules; cd $L
(nice -n 5 flock /tmp/w/acto3d/turnos/tipos1 node node_modules/typescript/bin/tsc --noEmit -p juego --incremental --tsBuildInfoFile /tmp/w/acto3d/ts_limpio.info > /tmp/w/acto3d/tipos_limpio.log 2>&1; echo "TIPOS $?" >> /tmp/w/acto3d/tipos_limpio.log) &
npx vite build --config juego/acto1.config.ts > /tmp/w/acto3d/arma_limpio.log 2>&1; echo "ARMADO $(git rev-parse --short HEAD)"; du -sh juego/dist-acto1 | cut -f1
wait; tail -1 /tmp/w/acto3d/tipos_limpio.log
