# capa_extra.py: lo horneado en esta rama que el juego publicado (main) todavía no tiene, para la prueba de movimiento.
# La prueba (/prueba/) lee los atlas de siempre del juego publicado (../assets/). Lo que cambió aquí (piezas nuevas de las
# películas, pisos, muros) se copia a juego/public_prueba/mov/extra/ con un manifiesto que trae solo lo distinto; el juego de
# la prueba lo pone encima (capaExtra en motor/assets.ts). Correrlo después de hornear y antes de subir la rama.
#   python3 juego/herramientas/capa_extra.py [publicación base (6881650)]
# (27 dic 2026: la base es la publicación completa de los atlas de siempre, la que quedó en gh-pages/assets, y NO origin/main: desde el 26 dic main lleva
#  lo mismo que esta rama, la diferencia daba 0 y el guion se llevaba las 654 láminas de la capa. Además, si la capa nueva perdiera más de una de cada diez
#  láminas de las que hay, avisa y no escribe nada: FORZAR=1 si es a propósito)
import json, os, shutil, subprocess, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ASSETS = os.path.join(RAIZ, 'juego/public/assets')
SALIDA = os.path.join(RAIZ, 'juego/public_prueba/mov/extra')
rama = sys.argv[1] if len(sys.argv) > 1 else '6881650'

pub = json.loads(subprocess.check_output(['git', '-C', RAIZ, 'show', f'{rama}:juego/public/assets/manifiesto.json']))
aqui = json.load(open(os.path.join(ASSETS, 'manifiesto.json')))

def archivo_publicado(nombre):
    try:
        return subprocess.check_output(['git', '-C', RAIZ, 'rev-parse', f'{rama}:juego/public/assets/{nombre}'], stderr=subprocess.DEVNULL).decode().strip()
    except subprocess.CalledProcessError:
        return None

def huella(nombre):
    return subprocess.check_output(['git', '-C', RAIZ, 'hash-object', os.path.join(ASSETS, nombre)]).decode().strip()

# atlas (y relieves) cuyo archivo no está publicado o cambió
atlas_nuevos = {}
for k in ('atlas', 'rel'):
    for n, v in aqui.get(k, {}).items():
        f = v[0]
        if not os.path.exists(os.path.join(ASSETS, f)):
            continue
        if pub.get(k, {}).get(n) != v or archivo_publicado(f) != huella(f):
            atlas_nuevos.setdefault(k, {})[n] = v

def usa_nuevo(x):
    if isinstance(x, str):
        return x in atlas_nuevos.get('atlas', {})
    if isinstance(x, list):
        return any(usa_nuevo(y) for y in x)
    if isinstance(x, dict):
        return any(usa_nuevo(y) for y in x.values())
    return False

capa = {k: v for k, v in atlas_nuevos.items()}
for k, v in aqui.items():
    if k in ('atlas', 'rel', 'v') or not isinstance(v, dict):
        continue
    d = {n: e for n, e in v.items() if pub.get(k, {}).get(n) != e or usa_nuevo(e)}
    if d:
        capa[k] = d

# los relieves de un atlas nuevo viajan con él
for n in list(capa.get('atlas', {})):
    for s in ('_n', '_h'):
        r = aqui.get('rel', {}).get(n + s)
        # (23 dic 2026: si solo cambió el color, la piel de los objetos, el relieve publicado sirve igual: no se copian 70 MB repetidos)
        if r and (pub.get('rel', {}).get(n + s) != r or archivo_publicado(r[0]) != huella(r[0])):
            capa.setdefault('rel', {})[n + s] = r

# (solo se borra lo que escribe este guion: los atlas sueltos, el manifiesto y las carpetas de portada que se copian. El audio, los suelos, los discos, los
#  portales y las pinturas vivas de la portada y del prólogo los hornean otros guiones y viven nada más que acá: antes se los llevaba)
PORTADA = ('carga', 'jefes', 'clases', 'intro', 'pixel2', 'pixel3', 'ilustrada')  # (pixel2 y pixel3: la portada de pixel y la AAA; ilustrada: la de dic 2026)
os.makedirs(SALIDA, exist_ok=True)
habia = {f for f in os.listdir(SALIDA) if os.path.isfile(os.path.join(SALIDA, f)) and f != 'manifiesto.json'}
van = {v[0] for k in ('atlas', 'rel') for v in capa.get(k, {}).values()}
if len(habia - van) > max(20, len(habia) // 10) and not os.environ.get('FORZAR'):
    sys.exit(f'NO ESCRIBO NADA: la capa nueva perdería {len(habia - van)} de las {len(habia)} láminas que hay (irían {len(van)}). ¿La base {rama} es la buena? FORZAR=1 si es a propósito.')
for f in os.listdir(SALIDA):
    if os.path.isfile(os.path.join(SALIDA, f)): os.remove(os.path.join(SALIDA, f))
for sub in PORTADA: shutil.rmtree(os.path.join(SALIDA, 'portada', sub), ignore_errors=True)
peso = 0
for k in ('atlas', 'rel'):
    for v in capa.get(k, {}).values():
        shutil.copy2(os.path.join(ASSETS, v[0]), os.path.join(SALIDA, v[0]))
        peso += os.path.getsize(os.path.join(SALIDA, v[0]))
# (los que solo cambiaron la piel: el publicado tiene el mismo recorte; `__pielVieja` los deja lisos)
try: vestidos = json.load(open(os.path.join(RAIZ, 'juego/hornear/textura/hechos.json')))
except FileNotFoundError: vestidos = {}
capa['piel'] = [n for n, v in capa.get('atlas', {}).items() if n in vestidos and pub.get('atlas', {}).get(n) == v]
json.dump(capa, open(os.path.join(SALIDA, 'manifiesto.json'), 'w'), separators=(',', ':'))
print('capa extra:', {k: len(v) for k, v in capa.items()}, f'{peso / 1e6:.1f} MB')
# las cartas de los viajes entre zonas (portada/carga) rehechas en esta rama: el juego de la prueba las pide en mov/extra/portada
# (y los retratos de los jefes, el arte de las clases y las láminas del prólogo de la intro: raizDe de ui/portada.ts)
for sub in PORTADA:
    if not os.path.isdir(os.path.join(ASSETS, 'portada', sub)): continue
    os.makedirs(os.path.join(SALIDA, 'portada', sub))
    for f in sorted(os.listdir(os.path.join(ASSETS, 'portada', sub))):
        shutil.copy2(os.path.join(ASSETS, 'portada', sub, f), os.path.join(SALIDA, 'portada', sub, f))
