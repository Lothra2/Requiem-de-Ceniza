# Los retratos pintados de los siete jefes de acto con la API de Higgsfield (la clave la pone el proxy, no va acá).
# Uso: python3 juego/hornear/retratos_jefes_hf.py [1,2,...] [k]  -> /tmp/requiem-pruebas/jefes_hf/jefe_<n>_<k>.png
# Después: python3 juego/hornear/retratos_jefes.py (los pasa a pixel).
import json, sys, time, urllib.request, os, concurrent.futures as cf
OUT = '/tmp/requiem-pruebas/jefes_hf'; os.makedirs(OUT, exist_ok=True)
ESTILO = (" Dark gothic painterly concept art portrait for a grim action RPG boss introduction, vertical composition, the creature seen "
 "from the waist up, menacing pose, facing slightly to the right, filling the left two thirds of the frame; the right side and the bottom "
 "fade smoothly into pure black empty darkness. Dramatic chiaroscuro, rim light, muted desaturated palette with one strong accent "
 "light, oil painting texture, highly detailed, no text, no letters, no logo, no watermark, no border, no frame.")
J = {
 1: "A corrupted abbess floating above the floor: a burnt black nun habit whose hem is torn into rags with glowing embers in them, a wimple "
    "and veil, her face is a cracked faceless white porcelain mask with warm light leaking through the crack, arms far too long with pale "
    "wax fingers burning at the tips like candles, one hand swinging a bronze censer full of fire, a halo of black candles burning behind her head. "
    "Warm orange ember accent light in a dark stone crypt.",
 2: "Khamer-Ul, the Shadowless King, an ancient mummy king: old linen bandages unwinding and fluttering, dry leathery flesh in the gaps, a "
    "golden funerary mask with lapis lazuli eyes and a small green ember burning in each eye, a fan-shaped golden crest behind his head, a "
    "wide golden pectoral collar with a gemstone scarab, a scepter topped with a green flame, poisonous green mist crawling at his feet. "
    "He casts no shadow. Sickly green accent light in a black basalt tomb.",
 3: "Mother Mire, a monstrous swamp matriarch lying on a mound of mud and roots: a huge swollen toad-like belly covered in warts with "
    "eyes opening in the skin, the hunched torso of an old woman with hair like wet algae, a frog mouth that splits her face from side to side, "
    "bulging glowing green eyes, two thin arms with long claws, thorny vines writhing around her. Murky green accent light in a flooded jungle temple.",
 4: "Hjaldur, the Frost King, a giant northern king: skin of old blue ice, armor of jagged ice crystals growing from his shoulders, chest and "
    "forearms, a crown of icicles, a long frost-white beard braided with ice beads, a heavy fur mantle, gripping a great battle axe made of "
    "living glowing ice. Cold pale blue accent light in a frozen hall of wooden pillars.",
 5: "Ozmaren, the Burning Thirst, a colossal demon lord: cracked obsidian skin with molten lava glowing in the cracks, a crown of twisted horns "
    "with a burning halo, a hollow ribcage with a heart of fire imprisoned inside, four arms, the upper ones ending in blade-like claws, the "
    "lower ones holding a red-hot chain, broken wings burning at the edges, a jaw that splits in two showing rows of teeth. Fiery orange accent light, ash and embers.",
 6: "The Drowning Bell: from the waist down she is a huge verdigris-green bronze church bell crusted with barnacles and faintly glowing sea "
    "anemones, wrapped in chains; from the waist up the swollen pale torso of a drowned priestess in torn habit rags and a stole, eyes closed, "
    "mouth half open singing, a crown of fish bones, long seaweed hair spilling over the bronze, very long arms with iron shackles and dragging "
    "chains, a cold sea light glowing inside the bell. Pale sea-green accent light in a sunken cathedral.",
 7: "Aun-Saar, the Thirsting God, a colossal floating deity: a huge torso of white marble with plates of gold fused into the skin, cracked, "
    "the cracks showing a black void with a purple rim; his arms are broken off at the elbows and six disembodied golden hands float around him; "
    "a long smooth head with no eyes, only a scar of black void where the eyes should be; a vertical mouth in the middle of his chest with golden "
    "lips and teeth; broken golden halos behind him; below the waist a marble robe tapering to a point. Blinding golden accent light against ash.",
}
def pedir(url, data=None, metodo='GET'):
    if metodo == 'GET':  # (un 502 al preguntar el estado no pierde la imagen ya pagada: se vuelve a preguntar)
        for i in range(6):
            try: return pedir0(url)
            except Exception as e: print('reintento', e, flush=True); time.sleep(5)
    return pedir0(url, data, metodo)
def pedir0(url, data=None, metodo='GET'):
    r = urllib.request.Request(url, data=json.dumps(data).encode() if data else None, method=metodo, headers={'Content-Type': 'application/json', 'Idempotency-Key': f'jefe-{url[-20:]}-{time.time()}'})
    return json.loads(urllib.request.urlopen(r, timeout=90).read())
def uno(n, k=0, extra=''):
    s = pedir('https://api.higgsfield.ai/xai/grok-imagine-image-2.0', {'prompt': J[n] + extra + ESTILO, 'resolution': '2k', 'aspect_ratio': '2:3', 'quality': 'medium'}, 'POST')
    for _ in range(150):
        time.sleep(5); e = pedir(s['status_url'])
        if e.get('status') not in ('queued', 'in_progress'): break
    for im in e.get('images', []): d = f'{OUT}/jefe_{n}_{k}.png'; urllib.request.urlretrieve(im['url'], d); return d
    return f'{n} {e.get("status")} {e.get("error","")}'
if __name__ == '__main__':
    ns = [int(x) for x in (sys.argv[1] if len(sys.argv) > 1 else '1,2,3,4,5,6,7').split(',')]; k = int(sys.argv[2]) if len(sys.argv) > 2 else 0
    extra = sys.argv[3] if len(sys.argv) > 3 else ''
    with cf.ThreadPoolExecutor(7) as ex:
        for r in ex.map(lambda n: uno(n, k, extra), ns): print(r, flush=True)
