# Hoja de diseño de la arcanista con la API de Higgsfield (la clave la pone el proxy). Uso: python3 hoja_arcanista.py <modelo> [n]
import json, sys, time, urllib.request, os
M = sys.argv[1]; N = int(sys.argv[2]) if len(sys.argv) > 2 else 1
OUT = '/tmp/requiem-pruebas/arcanista_hoja'; os.makedirs(OUT, exist_ok=True)
P = ("Character model sheet for a dark gothic action RPG, painted concept art, full body turnaround of the same woman in three views "
 "side by side on a plain dark warm grey background: front view, side profile view, back view, neutral standing pose, arms slightly away from body, "
 "same height and scale in every view, feet visible, even soft studio light from upper left. "
 "She is the Arcanist: a gaunt young sorceress in her late twenties, pale skin, sharp cheekbones, tired haunted eyes, long straight copper red hair "
 "tied low with a black leather cord. A long high-collared robe of deep plum and oxblood wool, worn and singed at the hem, layered over a dark grey "
 "linen underdress; a short hooded mantle of charcoal wool over the shoulders; a wide leather belt with a small brass clasp, a pouch and a chained "
 "grimoire at the hip; fingerless wrapped gloves; soft knee boots. In her right hand a slim black wand of charred wood with a cracked ember-orange "
 "crystal at the tip. Subtle motifs of her three elements: a faint ember glow inside the wand crystal, frost rime on the left cuff, a thin "
 "lightning-blue rune stitched on the collar. A dark glowing scar shaped like a small burning ember on her chest under the collar. "
 "Muted desaturated palette, readable silhouette, grounded medieval materials, no armor plates, no fantasy bikini, no anime, no text, no labels.")
BODY = {
 'grok': ('xai/grok-imagine-image-2.0', {'prompt': P, 'resolution': '2k', 'aspect_ratio': '16:9', 'quality': 'medium'}),
 'recraft': ('recraft/v4.1/pro/text-to-image', {'prompt': P, 'resolution': '2k', 'aspect_ratio': '16:9', 'output_format': 'png'}),
 'ideogram': ('ideogram/v4.0', {'prompt': P, 'aspect_ratio': '16:9', 'rendering_speed': 'QUALITY'}),
 'qwen': ('alibaba/qwen-image-3/text-to-image', {'prompt': P, 'resolution': '2k', 'aspect_ratio': '16:9', 'prompt_extend': False, 'negative_prompt': 'anime, text, labels, armor bikini, cartoon'}),
}
ruta, body = BODY[M]
def pedir(url, data=None, metodo='GET'):
    r = urllib.request.Request(url, data=json.dumps(data).encode() if data else None, method=metodo, headers={'Content-Type': 'application/json', 'Idempotency-Key': f'arca-{M}-{time.time()}'})
    return json.loads(urllib.request.urlopen(r, timeout=60).read())
for k in range(N):
    s = pedir('https://api.higgsfield.ai/' + ruta, body, 'POST'); print('pedido', s.get('request_id'), s.get('status'), flush=True)
    for _ in range(120):
        time.sleep(5); e = pedir(s['status_url'])
        if e.get('status') not in ('queued', 'in_progress'): break
    print('estado', e.get('status'), e.get('error', ''))
    for i, im in enumerate(e.get('images', [])):
        dest = f'{OUT}/{M}_{k}_{i}.png'; urllib.request.urlretrieve(im['url'], dest); print('guardada', dest)
