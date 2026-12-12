# El arte pintado de las ocho clases (la pantalla de crear y la vigilia) con la API de Higgsfield (la clave la pone el proxy).
# Uso: python3 juego/hornear/arte_clases_hf.py [clase,clase,...] [k] [extra]  -> /tmp/requiem-pruebas/clases_hf/<clase>_<k>.png
# Después: python3 juego/hornear/arte_clases.py (las pasa a pixel).
import json, sys, time, urllib.request, os, concurrent.futures as cf
OUT = '/tmp/requiem-pruebas/clases_hf'; os.makedirs(OUT, exist_ok=True)
ESTILO = (" Dark gothic painterly concept art for a grim action RPG class selection card, vertical composition, a single character seen "
 "three-quarter body from head to knees, centered, standing in a heroic but weary pose, facing slightly to the left. A small faint ember-like "
 "glowing scar burns on the chest under the clothes, subtle. The background is pure black empty darkness, and the edges, the corners and "
 "the bottom of the image fade smoothly into black. Dramatic chiaroscuro, warm rim light from the left as from a campfire, muted desaturated "
 "palette with one accent color, oil painting texture, highly detailed, grounded medieval materials, worn and weathered, not sexualized, "
 "no gore, no text, no letters, no logo, no watermark, no border, no frame.")
C = {
 'berserker': "The Berserker, a huge bearded warrior of the northern fjords in his forties, wild braided dark blond hair, a rusted iron "
    "helmet with two curved horns, bare scarred muscular arms with leather bracers, heavy grey and brown fur pelts over the shoulders, a dark "
    "leather harness crossing his bare chest, a fur kilt, holding a huge double-bitted iron war axe in both hands. Fierce eyes. Accent: smouldering red.",
 'templario': "The Templar, a tall knight of a forgotten holy order: a closed great helm of steel with a thin gold trim and a cross-shaped "
    "visor, chainmail under a white surcoat with a red cross, plate pauldrons, gauntlets and greaves, a long red cape with gold trim, a "
    "longsword with a gold crossguard held point down before him, a white kite shield with a red cross on his arm. Worn, dented, dirty. "
    "Accent: pale holy gold light.",
 'arcanista': "The Arcanist, a gaunt young sorceress in her late twenties, pale skin, sharp cheekbones, tired haunted grey eyes, long copper "
    "red hair tied low in a ponytail. A long robe of oxblood red wool torn into ragged tatters at the hem over a dark grey underdress, a "
    "short hooded mantle of charcoal wool over her shoulders with a thin lightning-blue rune stitched on the high collar, a wide leather "
    "belt with pouches and a small chained grimoire at the hip, wrapped fingerless gloves, frost rime on one cuff. She holds a slim staff "
    "of charred black wood topped with a cracked ember-orange crystal that glows. The ember scar on her chest glows clearly through the collar. "
    "Accent: ember orange.",
 'cazadora': "The Huntress, a lean young woman tracker of the dark woods, a deep green hood over her head with strands of dark hair, "
    "a scarred calm face, studded dark leather armor, moss green leggings, leather bracers, a short green cloak, a quiver of arrows on her "
    "back and a leather strap across the chest, holding a long wooden recurve bow with an arrow nocked and lowered. Accent: cold green.",
 'nigromante': "The Necromancer, a gaunt pale man with hollow cheeks and long black hair, a long mourning robe of black and dark grey "
    "cloth with bone trim, shoulder guards made of bones and small skulls, a black cape lined with wine red, black leather gloves, a rosary "
    "of finger bones, holding a bone staff topped with a skull with a ghostly green flame. Accent: sickly green.",
 'monje': "The Monk, a lean shaved-headed fighter from a mountain monastery in his thirties, calm stern face, a saffron orange tunic "
    "with short sleeves over ochre trousers, a red cloth sash, a wooden prayer bead rosary around his neck, forearms and hands wrapped in "
    "linen bandages, in a fighting stance with one open palm forward and the other fist back, faint wind and small sparks of lightning "
    "around his fists. Accent: saffron and pale blue lightning.",
 'druida': "The Druid, an old weathered man of the old forest with a long grey beard braided with beads, a headdress of stag antlers, "
    "a moss green tunic with brown trim, heavy fur pelts and a fur cloak on his shoulders, a rope belt, holding a gnarled old wooden staff "
    "with a glowing green stone caught in its roots, a few leaves and green motes drifting around him. Accent: deep green.",
 'alquimista': "The Alchemist, a sharp-eyed woman in her thirties with dark hair tied up, brass goggles pushed up on her forehead, a "
    "linen shirt with rolled sleeves, a stained dyed leather apron, a leather bandolier across the chest with small glass flasks of "
    "glowing green, orange and blue liquid, leather gloves, a short ochre cloak, holding a heavy iron and wood crossbow. Accent: poison green glow from the flasks.",
}
def pedir(url, data=None, metodo='GET'):
    if metodo == 'GET':
        for i in range(6):
            try: return pedir0(url)
            except Exception as e: print('reintento', e, flush=True); time.sleep(5)
    return pedir0(url, data, metodo)
def pedir0(url, data=None, metodo='GET'):
    r = urllib.request.Request(url, data=json.dumps(data).encode() if data else None, method=metodo, headers={'Content-Type': 'application/json', 'Idempotency-Key': f'clase-{url[-20:]}-{time.time()}'})
    return json.loads(urllib.request.urlopen(r, timeout=90).read())
def uno(c, k=0, extra=''):
    try:
        s = pedir('https://api.higgsfield.ai/xai/grok-imagine-image-2.0', {'prompt': C[c] + extra + ESTILO, 'resolution': '2k', 'aspect_ratio': '2:3', 'quality': 'medium'}, 'POST')
    except Exception as e: return f'{c} fallo al pedir {e}'
    for _ in range(150):
        time.sleep(5); e = pedir(s['status_url'])
        if e.get('status') not in ('queued', 'in_progress'): break
    for im in e.get('images', []): d = f'{OUT}/{c}_{k}.png'; urllib.request.urlretrieve(im['url'], d); return d
    return f'{c} {e.get("status")} {e.get("error","")}'
if __name__ == '__main__':
    cs = (sys.argv[1] if len(sys.argv) > 1 else ','.join(C)).split(','); k = int(sys.argv[2]) if len(sys.argv) > 2 else 0
    extra = sys.argv[3] if len(sys.argv) > 3 else ''
    with cf.ThreadPoolExecutor(8) as ex:
        for r in ex.map(lambda c: uno(c, k, extra), cs): print(r, flush=True)
