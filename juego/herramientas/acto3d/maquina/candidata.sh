#!/bin/bash
# candidata.sh <sha>: arma esa versión en un árbol aparte y la sirve en el 4197, sin tocar lo que se está probando en el 4196
set -e; S=$1; V=/tmp/w/acto3d/arbol_publicado; P=/tmp/w/acto3d/candidata; git -C $V checkout -q --detach $S; ln -sfn /home/user/requiem-3d/node_modules $V/node_modules; cd $V
npx vite build --config juego/acto1.config.ts > /tmp/w/acto3d/arma_candidata.log 2>&1; rm -rf $P; mv juego/dist-acto1 $P; echo "ARMADA $(git rev-parse --short HEAD) $(cat $P/version.json) $(du -sh $P | cut -f1)"
curl -s -o /dev/null http://127.0.0.1:4197/acto1/ || (A=$P/ PU=4197 nohup node /tmp/w/acto3d/sitio2.cjs > /dev/null 2>&1 &)
sleep 1; curl -s http://127.0.0.1:4197/acto1/version.json; echo
