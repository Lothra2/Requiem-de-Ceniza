# Las láminas pintadas del prólogo de la intro con la API de Higgsfield (la clave la pone el proxy, no va acá).
# Uso: python3 juego/hornear/laminas_intro_hf.py [1,2,...] [k]  -> /tmp/requiem-pruebas/intro_hf/lamina_<n>_<k>.png
# Después: python3 juego/hornear/laminas_intro.py (las pasa a pixel). Canon: CLAUDE.md, "Historia y canon".
import json, sys, time, urllib.request, os, concurrent.futures as cf
OUT = '/tmp/requiem-pruebas/intro_hf'; os.makedirs(OUT, exist_ok=True)
ESTILO = (" Dark gothic painterly concept art for the prologue of a grim action RPG, cinematic wide shot, 16:9, the main subject in the "
 "middle band of the frame with calm dark space above and below, dramatic chiaroscuro, volumetric light and smoke, muted desaturated "
 "palette of cold greys and umber with one strong warm ember-orange accent light, oil painting texture, highly detailed, medieval, "
 "no text, no letters, no logo, no watermark, no border, no frame.")
L = {
 1: "A thousand winters ago: a black winter night over a snowy medieval valley with a tiny wooden chapel among pines; high above, the "
    "overcast sky is split by one thin jagged crack glowing red and gold, and behind the crack, vast and faint in the clouds, the pale "
    "face of a colossal god of white marble streaked with gold, with no eyes at all: smooth blank stone where the eyes should be, crossed "
    "by one thin scar of black void, and dry parched cracked lips half open in thirst; from the crack a single burning ember falls slowly like a comet "
    "with a long trail of sparks toward the hills, lighting the snow orange.",
 2: "Inside a low candlelit crypt cut into rock, early medieval monks in rough dark wool habits and hoods kneel around a stone anvil; "
    "with iron tongs and a heavy hammer they have split a glowing ember-stone into five burning fragments, and each fragment rests in "
    "its own round carved stone seal with runes, five seals laid in a ring on the floor; sparks in the air, the monks' faces lit orange "
    "from below, awe and fear, deep shadow around them.",
 3: "Seven hooded monks standing in a half circle singing in a vast dark stone chapel by candlelight, mouths open in solemn chant, choir "
    "books on wooden lecterns, around a massive round stone well cover bound with iron bands; a faint red-orange glow leaks through a "
    "thin crack in the stone cover and lights their robes from below; cold breath vapor, tall gothic pillars vanishing into darkness, "
    "reverent and ominous.",
 4: "A young pale cantor with dark hair in a long black choir robe stands alone on the roof of a gothic bell tower at night, singing up "
    "to the sky with his head tilted back and one hand raised, an old iron lantern at his feet and loose sheets of music blowing in the "
    "wind; above him the clouds part around a thin red crack in the sky and a second small burning ember is beginning to fall toward the "
    "abbey below, cold violet moonlight, the bell hanging dark beside him.",
 5: "Night in a ruined abbey dormitory with a broken roof: a warrior sleeps on a straw pallet under a dark hooded cloak used as a blanket, "
    "the face hidden in shadow, a sword lying beside the pallet; a single tiny glowing splinter of ember drifts down through the hole in "
    "the roof and sinks into the sleeper's chest, and a faint red-orange glow spreads under the cloak over the heart like a brand; dust "
    "and thin smoke in the shaft of cold moonlight, everything else in deep shadow.",
}
def pedir(url, data=None, metodo='GET'):
    if metodo == 'GET':
        for i in range(6):
            try: return pedir0(url)
            except Exception as e: print('reintento', e, flush=True); time.sleep(5)
    return pedir0(url, data, metodo)
def pedir0(url, data=None, metodo='GET'):
    r = urllib.request.Request(url, data=json.dumps(data).encode() if data else None, method=metodo, headers={'Content-Type': 'application/json', 'Idempotency-Key': f'intro-{url[-20:]}-{time.time()}'})
    return json.loads(urllib.request.urlopen(r, timeout=90).read())
def uno(n, k=0, extra=''):
    s = pedir('https://api.higgsfield.ai/xai/grok-imagine-image-2.0', {'prompt': L[n] + extra + ESTILO, 'resolution': '2k', 'aspect_ratio': '16:9', 'quality': 'medium'}, 'POST')
    for _ in range(150):
        time.sleep(5); e = pedir(s['status_url'])
        if e.get('status') not in ('queued', 'in_progress'): break
    for im in e.get('images', []): d = f'{OUT}/lamina_{n}_{k}.png'; urllib.request.urlretrieve(im['url'], d); return d
    return f'{n} {e.get("status")} {e.get("error","")}'
if __name__ == '__main__':
    ns = [int(x) for x in (sys.argv[1] if len(sys.argv) > 1 else '1,2,3,4,5').split(',')]; k = int(sys.argv[2]) if len(sys.argv) > 2 else 0
    extra = sys.argv[3] if len(sys.argv) > 3 else ''
    with cf.ThreadPoolExecutor(5) as ex:
        for r in ex.map(lambda n: uno(n, k, extra), ns): print(r, flush=True)
