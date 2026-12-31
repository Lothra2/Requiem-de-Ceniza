#!/bin/bash
# cong.sh: arma el acto y lo deja congelado en dist_a, servido en 4191 (las pruebas largas van contra esto: editar no las recarga)
cd /home/user/requiem-3d && t=$(date +%s) && npm run build:acto1 > /tmp/w/acto3d/build.log 2>&1; r=$?; if [ $r -ne 0 ] || [ ! -f juego/dist-acto1/index.html ]; then echo "FALLA build $r"; tail -5 /tmp/w/acto3d/build.log | cut -c1-300; exit 1; fi
mkdir -p /tmp/w/acto3d/dist_a && rm -rf /tmp/w/acto3d/dist_a/assets && cp -r juego/dist-acto1/. /tmp/w/acto3d/dist_a/
c=$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:4191/acto1/); if [ "$c" != 200 ]; then (A=/tmp/w/acto3d/dist_a/ PU=4191 setsid nohup node /tmp/w/acto3d/sitio2.cjs > /tmp/w/acto3d/sitio2.log 2>&1 &); sleep 2; c=$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:4191/acto1/); fi
echo "congelado en $(( $(date +%s) - t )) s, 4191 $c, $(cat /tmp/w/acto3d/dist_a/version.json | cut -c1-80)"
