# Hojas de referencia de las 7 clases para el plan de pulido del 3D (Grok Imagine por la API de Higgsfield; la clave la pone el proxy).
# Uso: python3 hojas_clases_hf.py <clase|todas> [n]   ->  /tmp/requiem-pruebas/hojas/<clase>_<k>.png
import json, sys, time, urllib.request, os, concurrent.futures as cf
OUT = '/tmp/requiem-pruebas/hojas'; os.makedirs(OUT, exist_ok=True)
BASE = ("Character model sheet for a dark gothic action RPG, painted concept art, full body turnaround of the same {quien} in three views "
 "side by side on a plain dark warm grey background: front view, side profile view, back view, neutral standing pose, arms slightly away from body, "
 "same height and scale in every view, feet visible, even soft studio light from upper left. {desc} "
 "Muted desaturated palette, readable silhouette from far away, grounded medieval materials with wear, dirt and dried blood, "
 "no anime, no cartoon, no text, no labels, no logos.")
CLASES = {
 'templario': ('man', "He is the Templar: a broad-shouldered veteran crusader knight in his forties, scarred stern face visible under an open "
   "visored great helm with a narrow brass trim, worn steel plate harness over chain mail, a long off-white surcoat stained with ash and dried blood "
   "with a big faded blood-red cross on the chest, a dark red wool cape torn at the hem, steel gauntlets and sabatons, a wide leather sword belt. "
   "In his right hand a long straight arming sword held point down; on his left arm a tall heater shield painted white with the red cross, dented and chipped."),
 'berserker': ('man', "He is the Berserker: a huge northern warrior in his thirties, bare muscular arms covered in ritual scars and blue woad marks, "
   "a tangled dark blond beard with iron rings, an iron spangenhelm with two short curved horns, a thick grey wolf pelt over the shoulders, a "
   "battered leather jerkin with iron studs, crossed leather straps with bone trophies, fur-wrapped boots, leather bracers. In his right hand a "
   "heavy bearded two-handed war axe with a long ash haft, the blade notched and dark with old blood."),
 'nigromante': ('man', "He is the Necromancer: a tall gaunt pale man in his thirties, long lank black hair, hollow cheeks, sunken grey eyes, "
   "a long black layered robe with a high spiked bone collar of small vertebrae and ribs, a ragged dark cloak, a belt hung with finger bones, a small "
   "skull and a ritual dagger, bone bracers. In his right hand a tall gnarled staff of black wood topped with a human skull that glows with a faint "
   "sickly green light in its eye sockets."),
 'cazadora': ('woman', "She is the Huntress: a lean wiry woman in her late twenties, weathered face with a thin scar across the cheek, dark brown "
   "hair in a tight braid, a deep green hooded cloak with a ragged hem, a dark leather and quilted brigandine with small rivets, a leather quiver "
   "full of grey-fletched arrows on her back, bracer on the left forearm, a hunting knife on the belt, soft leather boots laced to the knee. "
   "In her left hand a long dark recurve longbow of horn and yew."),
 'monje': ('man', "He is the Monk: a lean athletic bald man in his thirties with dark skin, calm hard eyes, a simple burnt-orange linen robe "
   "tied with a dark red sash, the right shoulder bare, wooden prayer beads around the neck, cloth hand wraps and forearm wraps stained with "
   "blood, loose dark trousers wrapped at the calves, bare feet with ankle wraps. Empty hands in fists, ready to fight. Tattooed prayer lines on the forearms."),
 'druida': ('man', "He is the Druid: an old tall man in his sixties with a long grey beard braided with twigs and beads, a headdress of real stag "
   "antlers and moss, a heavy cloak of grey fur and bark-like leather covered in lichen, leaf and feather trinkets, a woven belt with bone charms "
   "and herb pouches, wrapped legs and fur boots. In his right hand a tall twisted staff of living wood with a glowing green crystal caught in its roots."),
 'alquimista': ('woman', "She is the Alchemist: a sharp-eyed woman in her thirties, auburn hair tied back under brass goggles pushed up on the "
   "forehead, a scorched brown leather coat with rolled sleeves over a stained grey shirt, a heavy leather apron, a bandolier of small glass vials "
   "with glowing green, orange and blue liquids across the chest, belt pouches, thick work gloves, sturdy boots. In her right hand a compact "
   "crossbow; a burning flask hangs from her belt."),
}
def pedir(url, data=None, metodo='GET', clave=''):
    r = urllib.request.Request(url, data=json.dumps(data).encode() if data else None, method=metodo,
        headers={'Content-Type': 'application/json', 'Idempotency-Key': f'hoja-{clave}-{time.time()}'})
    return json.loads(urllib.request.urlopen(r, timeout=60).read())
def una(clase, k):
    quien, desc = CLASES[clase]
    body = {'prompt': BASE.format(quien=quien, desc=desc), 'resolution': '2k', 'aspect_ratio': '16:9', 'quality': 'medium'}
    s = pedir('https://api.higgsfield.ai/xai/grok-imagine-image-2.0', body, 'POST', f'{clase}{k}')
    for _ in range(120):
        time.sleep(5); e = pedir(s['status_url'])
        if e.get('status') not in ('queued', 'in_progress'): break
    if not e.get('images'): return f'{clase}_{k} {e.get("status")} {e.get("error", "")}'
    dest = f'{OUT}/{clase}_{k}.png'; urllib.request.urlretrieve(e['images'][0]['url'], dest); return 'guardada ' + dest
if __name__ == '__main__':
    qs = list(CLASES) if sys.argv[1] == 'todas' else sys.argv[1].split(',')
    n = int(sys.argv[2]) if len(sys.argv) > 2 else 2
    with cf.ThreadPoolExecutor(6) as ex:
        for r in ex.map(lambda t: una(*t), [(c, k) for c in qs for k in range(n)]): print(r, flush=True)
