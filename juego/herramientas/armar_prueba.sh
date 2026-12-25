#!/bin/bash
# Arma la versión de /prueba sin copiar lo público (4 segundos en vez de 1 GB): sale en /tmp/armado/prueba y la sirve servidor_armado.mjs.
cd "$(dirname "$0")/../.." && mkdir -p /tmp/armado && cat > juego/vite.armado.tmp.ts <<'V'
import base from './vite.config';
import { mergeConfig } from 'vite';
const b = base as any; b.plugins = b.plugins.filter((p: any) => p?.name !== 'version');
export default mergeConfig(b, { publicDir: false, build: { outDir: '/tmp/armado/prueba', emptyOutDir: true }, cacheDir: '/tmp/vite-armado' });
V
PRUEBA=1 npx vite build --config juego/vite.armado.tmp.ts > /tmp/armado/armar.log 2>&1; s=$?; rm -f juego/vite.armado.tmp.ts; tail -1 /tmp/armado/armar.log; exit $s
