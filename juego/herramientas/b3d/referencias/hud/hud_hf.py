import json, time, urllib.request, concurrent.futures as cf
OUT='/tmp/requiem-pruebas/hud_hf'
BASE=("Game UI concept art for a dark gothic isometric action RPG, 16:9 screenshot mockup, the bottom heads-up display panel only matters, "
 "the game world above is a dim ruined crypt in shadow. Hand-crafted carved stone and dark wrought iron HUD across the bottom edge, worn and ancient, "
 "readable at a glance, no modern UI, no flat icons, no text, no letters, no numbers, no logos. {v}")
VAR=[
 "Left corner: a large glass orb of dark red blood (life) cradled in a gothic pointed-arch stone niche, a weathered gargoyle clinging behind it. Right corner: a matching orb of deep blue (mana) in its niche guarded by a hooded weeping stone statue holding a candle. Between them a low stone console with two rows of square skill slots framed in iron, four potion slots split in two pairs, and at the very center a small altar holding a glowing ember-red rosette sigil. A thin gold experience channel carved along the top edge.",
 "Bone and iron ossuary style: life and mana orbs set inside rib-cage cradles at each corner, skulls and vertebrae worked into the stone console, iron skill slots like reliquary windows, a central ember brand burning in a black iron reliquary, candles dripping wax on the ledge.",
 "Cathedral style: the HUD is a fragment of a ruined cathedral wall, flying buttresses framing the two orbs, small stained glass panes as skill slots dimly lit from behind, a cracked rose window in the center holding the ember sigil, moss and soot on the stone.",
 "Forge and blood style: blackened iron plates riveted together, the orbs are crucibles of molten blood and cold blue fire held by iron claws, chains hanging along the console, glowing cracks of ember running through the iron, potion slots as small iron cages.",
]
def pedir(url,data=None,m='GET'):
    r=urllib.request.Request(url,data=json.dumps(data).encode() if data else None,method=m,headers={'Content-Type':'application/json','Idempotency-Key':f'hud{time.time()}'})
    return json.loads(urllib.request.urlopen(r,timeout=60).read())
def una(i):
    s=pedir('https://api.higgsfield.ai/xai/grok-imagine-image-2.0',{'prompt':BASE.format(v=VAR[i]),'resolution':'2k','aspect_ratio':'16:9','quality':'medium'},'POST')
    for _ in range(200):
        time.sleep(5); e=pedir(s['status_url'])
        if e.get('status') not in ('queued','in_progress'): break
    if not e.get('images'): return f'{i} {e.get("status")}'
    urllib.request.urlretrieve(e['images'][0]['url'],f'{OUT}/hud_{i}.png'); return f'ok {i}'
with cf.ThreadPoolExecutor(4) as ex:
    for r in ex.map(una,range(4)): print(r,flush=True)
