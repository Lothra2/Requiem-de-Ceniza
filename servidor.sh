#!/bin/bash
# levanta (o reinicia) el servidor de esta copia en el puerto 5193: hay que reiniciarlo después de editar (no recarga solo)
pkill -f "requiem-piedra/node_modules/.bin/vite" 2>/dev/null; pkill -f "juego/vite.agente.ts --port 5193" 2>/dev/null; sleep 0.5
cd /home/user/requiem-piedra && (nohup setsid npx vite --config juego/vite.agente.ts --port 5193 >/tmp/vite_piedra.log 2>&1 &); for i in $(seq 1 60); do sleep 0.5; [ "$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:5193/ --max-time 2)" = 200 ] && break; done; curl -s -o /dev/null -w 'servidor %{http_code}\n' http://127.0.0.1:5193/
