#!/bin/bash
# vuelve a prender MI servidor de desarrollo (5300): solo los que corren _lab1.config sin PUERTO propio (los de los agentes llevan PUERTO=531x)
for p in $(pgrep -f '_lab1.config.ts'); do if ! tr '\0' '\n' < /proc/$p/environ 2>/dev/null | grep -q '^PUERTO='; then kill $p 2>/dev/null; fi; done; sleep 1.5
cd /home/user/requiem-3d && (setsid nohup npx vite --config juego/_lab1.config.ts > /tmp/w/acto3d/dev.log 2>&1 &)
for i in 1 2 3 4 5 6 7 8 9 10; do sleep 1; c=$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:5300/acto1_banco.html); [ "$c" = 200 ] && break; done; echo "5300 $c"
