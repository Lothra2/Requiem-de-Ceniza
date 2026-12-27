import json,sys,re
for f in sys.argv[1:]:
    t=open(f).read()
    try: d=json.loads(t[t.index('{'):t.rindex('}')+1])
    except Exception as e: print(f,'ilegible',t[-300:]); continue
    h={x.split(' ocupado')[0].split('/')[-1]:re.search(r'cpu ([\d.]+)',x).group(1) for x in d['hilos'] if 'Main' in x}
    cal=d.get('cal'); print(f.split('/')[-1], 'cal', cal, {k: round(float(v)*6/cal,1) for k,v in h.items()} if cal else '', d['zona'], d['esc'], 'cuadros', d['cuadros'], 'fps', d['fps'], '| cpu/cuadro', h, '| jsCPU', d.get('jsCPU'), '| anduvo', d['anduvo'], 'pelea', d.get('pelea'), '| fases', {k:v for k,v in d['fases'].items() if v>=0.6}, '|', d.get('basura'))
