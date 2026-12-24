"""Bocetos propios para los poderes que el dibujo de siempre no dejaba entender: los nueve de virotes del alquimista, los dientes de la tumba, el tornado y la ráfaga de golpes. Cada uno es una composición
clara hecha acá, con su volumen y su luz, y el pintor (Dreamshaper LCM, en casa) la viste con fuerza 0,46 a 0,6: con el dibujo de 26 puntos o solo con palabras salían cosas sin sentido.
Uso: python3 bocetos_poderes.py <carpeta de los bocetos> <lista.json para el pintor>"""
import numpy as np, math, json, random, sys, os
from PIL import Image, ImageDraw, ImageFilter, ImageChops
S=1024; O=sys.argv[1]; os.makedirs(O,exist_ok=True)
def lz(): return Image.new('RGB',(S,S),(0,0,0))
def suma(a,b): return ImageChops.add(a,b)
def luz(im,capa,*rs):
    for r,k in rs: im=suma(im,capa.filter(ImageFilter.GaussianBlur(r)).point(lambda v:int(min(255,v*k))))
    return im
def fondo(c,cx=.5,cy=.5,r=.62):
    Y,X=np.mgrid[0:S,0:S]/S; g=np.clip(1-np.hypot(X-cx,Y-cy)/r,0,1)[...,None]**1.6; return Image.fromarray((np.float32([6,6,8])+g*np.float32(c)).clip(0,255).astype(np.uint8))
def flecha(im,a,b,w=26,cab=150,acero=((236,240,248),(150,160,178),(70,76,92)),madera=((150,104,62),(96,62,36),(48,30,18)),pluma=((178,46,38),(110,26,24)),ancha=1.0,plumas=True):
    """Una saeta de `a` (la cola) a `b` (la punta): el astil con su lado de luz y su lado de sombra, la punta en cuatro facetas y las plumas con sus barbas."""
    d=ImageDraw.Draw(im); ax,ay=a; bx,by=b; L=math.hypot(bx-ax,by-ay); ux,uy=(bx-ax)/L,(by-ay)/L; nx,ny=-uy,ux
    P=lambda t,s:(ax+ux*t+nx*s,ay+uy*t+ny*s)
    h=w/2; d.polygon([P(20,-h),P(L-cab*.8,-h),P(L-cab*.8,h),P(20,h)],fill=madera[1]); d.polygon([P(20,-h),P(L-cab*.8,-h),P(L-cab*.8,-h*.3),P(20,-h*.3)],fill=madera[0]); d.polygon([P(20,h*.45),P(L-cab*.8,h*.45),P(L-cab*.8,h),P(20,h)],fill=madera[2])
    for k in range(5): t=L*.42+k*13; d.line([P(t,-h),P(t+6,h)],fill=(38,24,16),width=5)
    q=cab*.30*ancha; c0=L-cab
    d.polygon([P(L,0),P(c0+cab*.28,-q),P(c0,-h*.7),P(c0,0)],fill=acero[0]); d.polygon([P(L,0),P(c0+cab*.28,q),P(c0,h*.7),P(c0,0)],fill=acero[2]); d.polygon([P(L,0),P(c0+cab*.32,-q*.42),P(c0,-h*.2),P(c0,h*.2),P(c0+cab*.32,q*.42)],fill=acero[1]); d.line([P(L,0),P(c0,0)],fill=(255,255,255),width=5)
    d.polygon([P(c0-34,-h*1.25),P(c0+8,-h*1.25),P(c0+8,h*1.25),P(c0-34,h*1.25)],fill=acero[1]); d.line([P(c0-34,-h*1.25),P(c0+8,-h*1.25)],fill=acero[0],width=6)
    if plumas:
        lp=min(230,L*.30)
        for s,c in ((-1,pluma[0]),(1,pluma[1])):
            d.polygon([P(24,s*h*.6),P(-12,s*w*2.1),P(lp*.62,s*w*1.9),P(lp,s*h*.6)],fill=c)
            for k in range(9): t=20+k*lp*.09; d.line([P(t,s*h*.7),P(t-24,s*w*1.85)],fill=tuple(int(v*.55) for v in c),width=4)
        d.polygon([P(16,-5),P(lp,-5),P(lp,6),P(16,6)],fill=tuple(int(min(255,v*1.25)) for v in pluma[0]))
    return im
def rayo(d,p,q,c,w,j=60,n=5,r=random):
    pts=[p,q]
    for _ in range(n):
        o=[pts[0]]
        for u,v in zip(pts,pts[1:]): m=((u[0]+v[0])/2+r.uniform(-j,j),(u[1]+v[1])/2+r.uniform(-j,j)); o+=[m,v]
        pts=o; j*=.55
    d.line(pts,fill=c,width=w,joint='curve'); return pts
def estela(im,a,b,c,w0=90,k=1.0):
    e=lz(); d=ImageDraw.Draw(e); ax,ay=a; bx,by=b; L=math.hypot(bx-ax,by-ay); nx,ny=-(by-ay)/L,(bx-ax)/L
    d.polygon([(ax,ay),(bx+nx*w0/2,by+ny*w0/2),(bx-nx*w0/2,by-ny*w0/2)],fill=c); return luz(im,e,(30,k),(10,k*.6))
def chispas(im,c,x,y,n,r0,r1,seed=1,w=(3,8)):
    r=random.Random(seed); e=lz(); d=ImageDraw.Draw(e)
    for _ in range(n): a=r.uniform(0,6.283); s=r.uniform(r0,r1); l=r.uniform(8,46); X=x+math.cos(a)*s; Y=y+math.sin(a)*s; d.line([(X,Y),(X+math.cos(a)*l,Y+math.sin(a)*l)],fill=c,width=r.randint(*w))
    return luz(im,e,(1,1),(12,.8))
def guarda(n,im): im.resize((512,512),Image.LANCZOS).save(f'{O}/{n}.png')
random.seed(4)
# 1 perforante: la saeta que atraviesa tres aros de aire
im=fondo((40,52,74),.6,.4); a,b=(110,914),(934,90)
for t,r in ((.34,150),(.55,190),(.76,150)):
    cx,cy=a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t; e=Image.new('RGB',(S,S)); g=Image.new('RGB',(2*r+60,2*r+60)); dd=ImageDraw.Draw(g); dd.ellipse([20,r*.62+20,2*r+20,2*r-r*.62+20],outline=(150,196,255),width=14); g=g.rotate(-45,expand=False); e.paste(g,(int(cx-r-30),int(cy-r-30))); im=luz(im,e,(1,1),(16,1.1))
im=estela(im,(20,1004),(560,464),(120,160,220),70,.8); im=flecha(im,a,b,34,230,pluma=((60,96,150),(34,56,92))); im=chispas(im,(230,240,255),880,144,26,40,150,2); guarda('virote_perforante',im)
# 2 ráfaga: tres en abanico hacia arriba
im=fondo((56,46,30),.5,.35)
for x,c in ((180,(200,150,80)),(844,(200,150,80)),(512,(240,190,110))): im=estela(im,(512+(512-x)*.12,1010),(512+(x-512)*.62,420),c,70,.75)
for x,y in ((150,190),(874,190),(512,70)): dx=x-512; im=flecha(im,(512+dx*.20,900),(x,y),30,190)
im=chispas(im,(255,220,150),512,900,34,30,170,5); guarda('rafaga_virotes',im)
# 3 lastre: la cabeza maciza que golpea, con su onda y las piedras
im=fondo((70,44,26),.66,.34); e=lz(); d=ImageDraw.Draw(e)
for r,w in ((330,20),(240,14)): d.arc([706-r,318-r,706+r,318+r],150,300+150,fill=(210,140,80),width=w)
im=luz(im,e,(4,.8),(20,.9)); im=flecha(im,(96,930),(800,222),46,330,acero=((196,200,208),(112,116,126),(48,50,60)),ancha=1.35); im=chispas(im,(255,180,90),770,250,44,60,260,7,(4,12)); guarda('virote_lastre',im)
# 4 escarcha: la punta de hielo que revienta en agujas
im=fondo((24,70,110),.66,.34); e=lz(); d=ImageDraw.Draw(e); r=random.Random(8)
for k in range(16): a0=k*6.283/16+r.uniform(-.12,.12); l=r.uniform(150,330); w=r.uniform(16,30); x,y=700,324; d.polygon([(x+math.cos(a0)*l,y+math.sin(a0)*l),(x+math.cos(a0+1.57)*w,y+math.sin(a0+1.57)*w),(x-math.cos(a0+1.57)*w,y-math.sin(a0+1.57)*w)],fill=(130,206,255) if k%2 else (206,240,255))
im=luz(im,e,(1,.85),(26,.8)); im=flecha(im,(90,936),(836,188),34,270,acero=((226,248,255),(120,200,250),(40,110,180)),pluma=((190,222,240),(96,140,176)),ancha=1.2); im=chispas(im,(210,244,255),700,324,40,180,380,3); guarda('virote_escarcha',im)
# 5 explosivo: la punta que revienta en una bola de fuego
im=fondo((120,46,10),.66,.34); e=lz(); d=ImageDraw.Draw(e); r=random.Random(3)
for c,R,m in (((190,50,10),300,22),((255,120,20),225,18),((255,214,110),140,14)):
    for _ in range(m): a0=r.uniform(0,6.283); q=r.uniform(.2,.8)*R; s=r.uniform(.28,.5)*R; x,y=690+math.cos(a0)*q,330+math.sin(a0)*q; d.ellipse([x-s,y-s,x+s,y+s],fill=c)
im=luz(im,e,(9,.95),(46,.5)); im=flecha(im,(84,944),(716,308),36,170); im=chispas(im,(255,190,90),690,330,60,250,480,6,(4,11)); guarda('virote_explosivo',im)
# 6 tormenta: envuelta en rayo violeta
im=fondo((70,34,120),.55,.45); im=flecha(im,(110,914),(914,110),34,230,acero=((240,226,255),(176,150,220),(92,70,140)),madera=((190,120,70),(130,76,44),(70,38,24)),pluma=((110,70,170),(64,40,110))); e=lz(); d=ImageDraw.Draw(e); r=random.Random(12)
for k in range(5): s=(-1)**k; t0,t1=.1+k*.15,.36+k*.15; p=(110+804*t0+s*50,914-804*t0+s*50); q=(110+804*t1-s*56,914-804*t1-s*56); rayo(d,p,q,(214,170,255),12,70,4,r)
for a0 in (-.2,-.9,-1.6,-2.3,.6): rayo(d,(880,144),(880+math.cos(a0)*230,144-math.sin(a0)*230),(190,140,255),9,60,4,r)
im=luz(im,e,(1,1),(8,.9),(34,.9)); guarda('virote_tormenta',im)
# 7 tormenta de virotes: siete en abanico ancho, con su estela
im=fondo((80,56,24),.5,.55)
for k in range(7): a0=math.radians(-90+(k-3)*24); c=(226,170,90); b=(512+math.cos(a0)*470,960+math.sin(a0)*(800 if k==3 else 760)); im=estela(im,(512,1000),((512+b[0])/2,(960+b[1])/2),c,46,.6)
for k in (0,6,1,5,2,4,3): a0=math.radians(-90+(k-3)*24); u=(math.cos(a0),math.sin(a0)); im=flecha(im,(512+u[0]*330,960+u[1]*330),(512+u[0]*(860 if abs(k-3)<2 else 720),960+u[1]*(860 if abs(k-3)<2 else 720)),24,140)
im=chispas(im,(255,220,150),512,930,46,40,260,5); guarda('tormenta_virotes',im)
# 8 veneno: la punta chorreando verde
im=fondo((22,84,24),.6,.42); im=flecha(im,(96,900),(880,190),36,260,acero=((214,255,190),(110,210,80),(34,110,34)),pluma=((60,110,50),(34,66,32))); e=lz(); d=ImageDraw.Draw(e); r=random.Random(5)
for x,y,l in ((700,372,150),(752,322,210),(800,276,110),(646,420,90),(846,232,170)): d.line([(x,y),(x,y+l)],fill=(120,240,70),width=22); d.ellipse([x-24,y+l-14,x+24,y+l+44],fill=(160,255,96))
im=luz(im,e,(2,1),(26,.8)); im=chispas(im,(170,255,120),760,560,22,60,260,4); guarda('virote_veneno',im)
def mez(a,b,k): return tuple(int(u+(v-u)*k) for u,v in zip(a,b))
# --- el resorte: seis vueltas de acero al rojo, cada punto con su hondura
im=fondo((96,40,14),.5,.5); P=[]; N=1500; vueltas=6.0
for i in range(N):
    t=i/N*vueltas*2*math.pi; x=512+math.cos(t)*236; y=232+i/N*560+math.sin(t)*58; z=math.sin(t); P.append((z,x,y,i/N))
P.sort()
d=ImageDraw.Draw(im); brillo=lz(); db=ImageDraw.Draw(brillo)
for z,x,y,f in P:
    cal=1-abs(f-.42)*1.5; cal=max(0,min(1,cal)); fr=(z+1)/2; base=mez((58,62,74),(255,132,34),cal); osc=mez(base,(10,8,10),.72*(1-fr)); r=27
    d.ellipse([x-r,y-r,x+r,y+r],fill=mez(osc,(0,0,0),.45)); d.ellipse([x-r+5,y-r+2,x+r-5,y+r-9],fill=osc)
    if fr>.6 and cal>.2: db.ellipse([x-r,y-r,x+r,y+r],fill=mez((0,0,0),(255,120,30),cal*.8))
brl=lz(); dr=ImageDraw.Draw(brl)
for z,x,y,f in P:
    if z>.05: cal=max(0,min(1,1-abs(f-.42)*1.5)); q=min(1,z*1.3); dr.ellipse([x-7,y-19,x+7,y-8],fill=mez((0,0,0),mez((190,200,220),(255,226,140),cal),q))
im=luz(im,brl,(4,1.1)); im=luz(im,brillo,(40,.55)); im=chispas(im,(255,200,110),512,470,60,300,470,9,(3,9)); guarda('resorte_templado',im)
# --- los dientes de la tumba: siete colmillos de hueso en abanico, cada uno con su estela morada
def colmillo(im,x0,y0,ang,L,w,curva,tono=1.0):
    d=ImageDraw.Draw(im); N=60; izq=[]; der=[]; cen=[]
    for i in range(N+1):
        t=i/N; a=ang+curva*(t-.5)*1.1; 
        if i==0: x,y=x0,y0
        else: x+=math.cos(a)*L/N; y+=math.sin(a)*L/N
        q=w*(1-t)**.72*(1 if t>.08 else .8+.2*t/.08); nx,ny=-math.sin(a),math.cos(a); izq.append((x-nx*q,y-ny*q)); der.append((x+nx*q,y+ny*q)); cen.append((x,y,q,nx,ny))
    T=lambda c: tuple(int(v*tono) for v in c)
    d.polygon(izq+der[::-1],fill=T((150,126,92)))
    for k,c in ((.55,(196,172,130)),(.2,(232,214,176))): d.polygon([(x-nx*q,y-ny*q) for x,y,q,nx,ny in cen]+[(x+nx*q*(k*2-1),y+ny*q*(k*2-1)) for x,y,q,nx,ny in cen][::-1],fill=T(c))
    d.polygon([(x+nx*q*.62,y+ny*q*.62) for x,y,q,nx,ny in cen]+der[::-1],fill=T((84,62,58)))
    d.line([(x-nx*q*.55,y-ny*q*.55) for x,y,q,nx,ny in cen[4:50]],fill=T((255,246,222)),width=7)
    x,y,q,nx,ny=cen[0]; d.ellipse([x-q*1.08,y-q*1.08,x+q*1.08,y+q*1.08],fill=T((98,70,58)))
    for i in range(3,16,4): x,y,q,nx,ny=cen[i]; d.line([(x-nx*q*.9,y-ny*q*.9),(x+nx*q*.9,y+ny*q*.9)],fill=T((110,84,64)),width=5)
im=fondo((54,18,96),.5,.62,.75); r=random.Random(3)
for k in range(7):
    a=math.radians(-90+(k-3)*24); x0,y0=512+math.cos(a)*170,880+math.sin(a)*170; im=estela(im,(512,960),(x0+math.cos(a)*330,y0+math.sin(a)*330),(132,48,220),190,.9)
for k in (0,6,1,5,2,4,3):
    a=math.radians(-90+(k-3)*24); L=560-abs(k-3)*34; colmillo(im,512+math.cos(a)*190,900+math.sin(a)*190,a,L,54-abs(k-3)*3,.5*(k-3)/3 if k!=3 else .12,1-.07*abs(k-3))
e=lz(); d=ImageDraw.Draw(e); d.ellipse([372,820,652,1000],fill=(170,70,255)); im=luz(im,e,(60,.9),(16,.5)); im=chispas(im,(190,110,255),512,900,70,200,760,5,(3,8)); guarda('dientes_tumba',im)
# --- el tornado: un embudo de bandas de viento que se abre hacia arriba, con polvo al pie y ramas y piedras que giran
im=fondo((26,58,52),.5,.35,.8); P=[]; r=random.Random(8)
for h in range(9):
    f0=h/9*2*math.pi
    for i in range(900):
        t=i/900; y=930-t*860; R=46+330*t**1.45; a=f0+t*9.5; cx=512+math.sin(t*4.2)*46; P.append((math.sin(a),cx+math.cos(a)*R,y+math.sin(a)*R*.23,t,R))
P.sort(key=lambda p:p[0]); d=ImageDraw.Draw(im); br=lz(); db=ImageDraw.Draw(br)
for z,x,y,t,R in P:
    k=(z+1)/2; g=17+30*t; base=mez((22,40,40),(168,206,186),k*.9*(.55+.45*(1-t))); lx=max(0,1-abs((x-512)/max(60,R)+.35)); base=mez(base,(236,250,232),max(0,lx-.55)*1.2*k); d.ellipse([x-g*1.5,y-g*.5,x+g*1.5,y+g*.5],fill=base)
    if k>.8 and lx>.7: db.ellipse([x-g,y-g*.3,x+g,y+g*.3],fill=(60,110,84))
im=im.filter(ImageFilter.GaussianBlur(3)); im=luz(im,br,(26,.6)); d=ImageDraw.Draw(im)
for k in range(34):
    t=r.random(); y=930-t*860; R=(46+330*t**1.45)*r.uniform(1.0,1.35); a=r.uniform(0,6.28); x=512+math.sin(t*4.2)*46+math.cos(a)*R; y+=math.sin(a)*R*.23; l=r.uniform(18,62); b=r.uniform(-.7,.7)
    if k%3: d.line([(x-l*math.cos(b),y-l*math.sin(b)),(x+l*math.cos(b),y+l*math.sin(b))],fill=(44,32,22),width=r.randint(7,14)); d.line([(x,y),(x+l*.5*math.cos(b+.8),y+l*.5*math.sin(b+.8))],fill=(52,38,26),width=6)
    else: q=l*.42; d.polygon([(x-q,y),(x-q*.3,y-q*.8),(x+q*.8,y-q*.5),(x+q,y+q*.4),(x,y+q*.8)],fill=(70,72,66)); d.polygon([(x-q*.3,y-q*.8),(x+q*.8,y-q*.5),(x,y)],fill=(128,132,118))
e=lz(); d=ImageDraw.Draw(e)
for k in range(60): a=r.uniform(0,6.28); s=r.uniform(30,300); d.ellipse([512+math.cos(a)*s-60,930+math.sin(a)*s*.2-34,512+math.cos(a)*s+60,930+math.sin(a)*s*.2+34],fill=(70,86,66))
im=luz(im,e,(34,.8)); e=lz(); de=ImageDraw.Draw(e); 
for q in ((180,60,300,420),(860,40,760,460)): rayo(de,(q[0],q[1]),(q[2],q[3]),(190,255,210),7,60,5,r)
im=luz(im,e,(22,.9),(3,1)); guarda('tornado',im)
# --- la ráfaga de golpes: tres puños que salen hacia uno, el de adelante enorme, con sus estelas
def puno(im,cx,cy,s,ang,tono,gl):
    q=Image.new('RGBA',(700,700),(0,0,0,0)); d=ImageDraw.Draw(q); T=lambda c:tuple(int(v*tono) for v in c)+(255,)
    piel,claro,osc=(186,122,86),(236,180,136),(92,50,38)
    d.polygon([(250,420),(450,420),(500,700),(200,700)],fill=T((120,74,54))); d.polygon([(250,420),(340,420),(330,700),(200,700)],fill=T((160,102,74)))
    for k in range(5): d.polygon([(214+k*4,470+k*46),(486-k*4+k*8,470+k*46),(490,500+k*46),(208,500+k*46)],fill=T((206,196,176) if k%2 else (150,138,120)))
    d.rounded_rectangle([170,190,530,470],70,fill=T(piel)); d.rounded_rectangle([170,190,530,290],60,fill=T(claro))
    for k in range(4):
        x=178+k*88; d.rounded_rectangle([x,232,x+84,408],34,fill=T(osc)); d.rounded_rectangle([x+5,228,x+78,392],32,fill=T(piel)); d.ellipse([x+8,214,x+76,276],fill=T(claro)); d.ellipse([x+20,220,x+58,246],fill=T((255,222,184))); d.line([(x+10,322),(x+74,322)],fill=T(osc),width=7)
    d.rounded_rectangle([196,384,430,452],32,fill=T(osc)); d.rounded_rectangle([190,372,424,438],32,fill=T((206,142,104))); d.ellipse([384,376,440,434],fill=T(claro))
    q=q.resize((int(700*s),int(700*s)),Image.LANCZOS).rotate(ang,expand=True,resample=Image.BICUBIC); b=lz(); b.paste((60,150,255),(int(cx-q.width/2),int(cy-q.height/2)),q.split()[3]); im=luz(im,b,(46,gl)); im.paste(q.convert('RGB'),(int(cx-q.width/2),int(cy-q.height/2)),q.split()[3]); return im
im=fondo((14,52,110),.5,.45,.8); r=random.Random(5)
for (x,y,s,a,t) in ((190,250,.62,38,.5),(840,230,.62,-36,.5),(150,640,.72,62,.62),(880,640,.72,-60,.62),(512,250,.7,0,.72)):
    im=estela(im,(512+(x-512)*.1,1100),(x,y),(40,120,255),230*s,.7); im=puno(im,x,y,s,a,t,.5)
im=puno(im,512,600,1.12,4,1.0,.9); e=lz(); de=ImageDraw.Draw(e)
for q in ((300,560,60,380),(720,560,980,400),(400,420,330,60),(640,420,730,70),(330,760,90,960),(700,760,960,950)): rayo(de,(q[0],q[1]),(q[2],q[3]),(150,215,255),8,60,5,r)
im=luz(im,e,(24,1.0),(3,1.1)); im=chispas(im,(150,210,255),512,520,60,300,480,6,(3,8)); guarda('rafaga_golpes',im)

EST=", filling the frame, black background, dramatic rim light, thick oil paint, vivid glow, high contrast, highly detailed, dark fantasy rpg spell icon"
Q={'virote_perforante':"a sharp steel tipped arrow flying diagonally, piercing through three glowing blue rings of air, bright speed trail",
'rafaga_virotes':"three steel tipped arrows with red feathers shot upward in a fan, golden light trails, sparks",
'virote_lastre':"a heavy arrow with a massive forged iron head striking hard, orange shock wave rings, flying sparks",
'virote_escarcha':"an arrow with a glowing blue ice crystal head bursting into frost needles, icy mist",
'resorte_templado':"a thick coiled steel spring glowing red hot from the forge, orange heat, flying sparks",
'virote_explosivo':"a steel tipped arrow exploding into a huge roaring fireball, embers",
'virote_tormenta':"a copper arrow wrapped in crackling violet lightning bolts, electric storm",
'tormenta_virotes':"seven steel tipped arrows with red feathers bursting outward in a wide fan, golden light rays, sparks",
'virote_veneno':"an arrow with a glowing green poisoned steel head dripping thick green venom, toxic drops",
'dientes_tumba':"a fan of seven huge sharp ivory fangs, long curved bone teeth bursting out of a grave, glowing purple necromancer light",
'tornado':"a huge swirling tornado funnel tearing up branches and rocks, howling wind, green storm light, lightning",
'rafaga_golpes':"a flurry of punches, many clenched fists with wrapped wrists striking forward, crackling blue lightning, speed"}
J=[]
for f,s in ((.46,1),(.5,1),(.55,3),(.57,2),(.6,2)):
    for k,q in Q.items(): J.append(dict(id=f'p_{k}_b_{int(f*100)}{s}',que=q+EST,semilla=s,n=6,guia=8.0,w=512,h=512,de=f'{O}/{k}.png',fuerza=f,sale=f'{O}/{k}_b_{int(f*100)}{s}.png'))
json.dump(J,open(sys.argv[2],'w')); print(len(Q),'bocetos',len(J),'pinturas pedidas')
