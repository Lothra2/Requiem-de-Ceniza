import json,sys,os
from PIL import Image
import numpy as np
B=json.load(open('juego/public_prueba/mov/b/manifiesto.json'))
cache={}
def atlas(n):
    if n not in cache:
        f=B['atlas'][n][0]; cache[n]=np.array(Image.open('juego/public_prueba/mov/b/'+f).convert('RGBA'))
    return cache[n]
def cuadro(e):
    a=atlas(e[0]); x,y,w,h=e[1:5]; return a[y:y+h,x:x+w]
def dif(c1,c2):
    # anclas: e[5],e[6]; alinear por ancla
    (A,ea),(Bm,eb)=c1,c2
    ax,ay=ea[5],ea[6]; bx,by=eb[5],eb[6]
    W=80;H=110;ox=40;oy=95
    def lienzo(c,ax,ay):
        L=np.zeros((H,W,4),np.uint8); h,w=c.shape[:2]
        x0=ox-ax; y0=oy-ay
        xs=max(0,x0); ys=max(0,y0); xe=min(W,x0+w); ye=min(H,y0+h)
        if xe>xs and ye>ys: L[ys:ye,xs:xe]=c[ys-y0:ye-y0,xs-x0:xe-x0]
        return L
    a=lienzo(A,ax,ay); b=lienzo(Bm,bx,by)
    ma=a[...,3]>128; mb=b[...,3]>128
    # IoU de silueta
    iou=(ma&mb).sum()/max(1,(ma|mb).sum())
    return 1-iou
def get(id,acc,d,i):
    L=B['h'][f'{id}/{acc}/{d}']; e=L[i]; return cuadro(e),e
def dirs8():
    return ['se','s','so','o','no','n','ne','e']
for id in ['templario','berserker','arcanista']:
    for acc in ['caminar','correr']:
        n=len(B['h'][f'{id}/{acc}/s'])
        i=1
        # 16 rumbos en orden: k par = 8 rumbos 'D8[k/2]'; impar = @k
        D8=['se','s','so','o','no','n','ne','e']
        def r(k): 
            if k%2==0: return B['h'][f'{id}/{acc}/{D8[k//2]}'][i]
            return B['h'][f'{id}/{acc}@{k}'][i]
        res=[]
        for k in range(16):
            a=r(k); b=r((k+1)%16)
            res.append(dif((cuadro(a),a),(cuadro(b),b)))
        # compare par-par (45 deg) vs vecino 22.5
        print(id,acc,'dif silueta entre rumbos contiguos (16): min %.2f med %.2f max %.2f'%(min(res),np.median(res),max(res)), [round(x,2) for x in res])
