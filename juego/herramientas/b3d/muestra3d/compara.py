import json,sys; from PIL import Image,ImageDraw
S='.'
def fila(D,acc,ds,W,H,b=30,k=0,esc=1):
    import os; D=D if os.path.exists(f'{S}/{D}/alquimista') else D+'_'+acc; m=json.load(open(f'{S}/{D}/alquimista/meta.json')); o=Image.new('RGBA',(W*len(ds),H),(52,50,56,255))
    for i,d in enumerate(ds):
        l=m['acc'][acc]; dd,kk=(d if isinstance(d,tuple) else (d,k)); c=l[dd][kk%len(l[dd])]
        if not c.get('f'): continue
        im=Image.open(f"{S}/{D}/alquimista/{c['f']}").convert('RGBA'); o.alpha_composite(im,(max(0,W//2+i*W-c['ax']),max(0,H-b-c['ay'])))
    return o.resize((o.width*esc,o.height*esc),0)
def apila(fs):
    o=Image.new('RGBA',(max(f.width for f in fs),sum(f.height for f in fs)),(52,50,56,255)); y=0
    for f in fs: o.paste(f,(0,y)); y+=f.height
    return o
if __name__=='__main__':
    z,a=sys.argv[1:3]; ds=['s','so','o','n']
    apila([fila('antes4','quieto',ds,400,430),fila(z,'quieto',ds,400,430)]).save(S+'/cmp_z.png')
    d8=['s','so','o','no','n','ne','e','se']; w=[('so',i) for i in range(0,16,2)]
    fs=[]
    for D in ('antes',a): fs+=[fila(D,'quieto',d8,90,110,14,0,2)]
    for D in ('antes',a): fs+=[fila(D,'caminar',w,90,110,14,0,2)]
    for D in ('antes',a): fs+=[fila(D,'atacar',[('se',i) for i in range(8)],90,110,14,0,2)]
    apila(fs).save(S+'/cmp_a.png')
