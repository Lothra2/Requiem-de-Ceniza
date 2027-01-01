#!/bin/bash
# arma_publicada.sh <sha>: arma en /tmp/w/acto3d/publicada la versión que está hoy en el sitio (para sinred.sh y partida_vieja.cjs) en un árbol aparte, sin tocar lo que sirve el 4196
set -e; S=$1; V=/tmp/w/acto3d/arbol_publicado; P=/tmp/w/acto3d/publicada
if [ ! -d $V ]; then git -C /home/user/requiem-3d worktree add --detach -f $V $S > /dev/null 2>&1; else git -C $V checkout -q --detach $S; fi
ln -sfn /home/user/requiem-3d/node_modules $V/node_modules; cd $V
npx vite build --config juego/acto1.config.ts > /tmp/w/acto3d/arma_publicada.log 2>&1; rm -rf $P; mv juego/dist-acto1 $P; echo "ARMADA $(git rev-parse --short HEAD) $(cat $P/version.json) $(du -sh $P | cut -f1)"
