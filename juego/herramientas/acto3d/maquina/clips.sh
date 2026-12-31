cd /home/user/requiem-3d
for c in quieto quieto_3 quieto_4; do sed "s#__banco.fin())#(window.__clipMarca='$c', __banco.fin()))#" juego/herramientas/acto3d/cierre.cjs > juego/herramientas/acto3d/_cierre_tmp.cjs; timeout 100 node juego/herramientas/acto3d/_cierre_tmp.cjs /tmp/w/acto3d/clip_$c.png marca 1.4,3.2,4.95 480 360 3 | tail -1; done; rm -f juego/herramientas/acto3d/_cierre_tmp.cjs
