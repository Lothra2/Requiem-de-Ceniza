"""Bocetos propios (con volumen) de lo que el dibujo de pixel no le dejaba claro al pintor: la muela de la Madre, la redoma con la sombra del rey, el collar y la barda de Thor."""
import numpy as np, math, sys
from PIL import Image, ImageDraw, ImageFilter
import cv2
S=880; O=sys.argv[1] if len(sys.argv)>1 else '/tmp/sd/objetos/molde'
def masc(f):
    m=Image.new('L',(S,S),0); f(ImageDraw.Draw(m)); return np.asarray(m,np.float32)/255
def vol(cap,m,col,r=60,luz=(-.5,-.68,.55),amb=.34,bri=.35,ex=26,tex=0,sem=1):
    """Pinta la forma `m` con volumen: el alto sale de la distancia al borde (un cuarto de caña de radio `r`), con luz de arriba a la izquierda."""
    d=cv2.distanceTransform((m>.5).astype(np.uint8),cv2.DIST_L2,5); t=np.clip(d/r,0,1); h=np.sqrt(np.clip(1-(1-t)**2,0,1))*r
    if tex: g=np.random.default_rng(sem).normal(0,1,(S//6,S//6)).astype(np.float32); h=h+cv2.resize(cv2.GaussianBlur(g,(0,0),1.2),(S,S),interpolation=cv2.INTER_CUBIC)*tex
    h=cv2.GaussianBlur(h,(0,0),2.2); gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3)/8; gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3)/8; n=np.dstack([-gx,-gy,np.ones_like(h)]); n/=np.linalg.norm(n,axis=2,keepdims=True); L=np.float32(luz); L/=np.linalg.norm(L); k=np.clip(n@L,0,1); H=L+np.float32([0,0,1]); H/=np.linalg.norm(H); e=np.clip(n@H,0,1)**ex*bri
    c=np.float32(col)[None,None]*(amb+(1-amb)*1.25*k[...,None])+255*e[...,None]; a=np.asarray(Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8)),np.float32)[...,None]/255; cap[...,:3]=cap[...,:3]*(1-a)+np.clip(c,0,255)*a; cap[...,3:]=np.maximum(cap[...,3:],a*255); return cap
def sombra(cap,m,k=.55,dx=8,dy=12,b=12):
    q=cv2.GaussianBlur(np.roll(np.roll(m,dy,0),dx,1),(0,0),b)[...,None]*k; cap[...,:3]*=1-q; return cap
def nuevo(): return np.zeros((S,S,4),np.float32)
def guarda(n,cap): im=Image.fromarray(np.clip(cap,0,255).astype(np.uint8),'RGBA'); im=im.crop(im.getbbox()); im=im.resize((im.width//2,im.height//2),Image.LANCZOS); im.save(f'{O}/{n}.png'); print(n,im.size)
# --- la muela: corona ancha con cuatro cúspides, el cuello, dos raíces que se abren y la sangre en las puntas
c=nuevo()
r1=masc(lambda d:d.polygon([(300,430),(430,430),(400,640),(340,800),(300,838),(286,800),(276,640)],fill=255)); r2=masc(lambda d:d.polygon([(450,430),(590,430),(612,640),(612,800),(596,842),(556,800),(486,640)],fill=255))
for r in (r1,r2): c=vol(c,r,(206,184,140),46,tex=5)
san=lambda y0:np.clip((np.mgrid[0:S,0:S][0]-y0)/60,0,1)
for r,y in ((r1,690),(r2,700)): c=vol(c,r*(san(y)>.35),(150,18,20),40,bri=.6,tex=7)
co=masc(lambda d:(d.rounded_rectangle([238,210,650,500],110,fill=255),d.ellipse([226,150,400,330],fill=255),d.ellipse([360,130,520,310],fill=255),d.ellipse([490,150,664,330],fill=255))); c=sombra(c,co,.5,0,16,14); c=vol(c,co,(226,210,170),96,tex=7,bri=.45)
for x,y,rr in ((318,232,70),(440,214,66),(566,234,72)): c=vol(c,masc(lambda d:d.ellipse([x-rr,y-rr*.8,x+rr,y+rr*.8],fill=255)),(236,222,186),52,tex=4,bri=.5)
d=Image.fromarray(np.clip(c,0,255).astype(np.uint8),'RGBA'); dd=ImageDraw.Draw(d); dd.line([(470,150),(452,240),(492,310),(462,390),(484,470)],fill=(38,20,14,255),width=11,joint='curve'); dd.line([(492,310),(540,350)],fill=(38,20,14,255),width=7); c=np.asarray(d,np.float32).copy(); guarda('propio___trofeo_diente_madre____',c)
# --- la redoma: vidrio con luz violeta adentro y la silueta coronada que se apoya en el vidrio
c=nuevo(); vi=masc(lambda d:(d.rounded_rectangle([250,250,630,830],130,fill=255),d.rectangle([360,170,520,300],fill=255))); Y,X=np.mgrid[0:S,0:S]; g=np.exp(-(((X-440)/190)**2+((Y-520)/260)**2)); a=vi[...,None]
c[...,:3]=(np.float32([26,16,44])+g[...,None]*np.float32([120,64,190]))*a; c[...,3:]=a*255
fig=masc(lambda d:(d.ellipse([392,380,488,488],fill=255),d.polygon([(384,392),(376,322),(410,362),(440,306),(470,362),(504,322),(496,392)],fill=255),d.polygon([(340,800),(362,560),(400,496),(480,496),(518,560),(540,800)],fill=255),d.line([(376,560),(318,600),(300,520)],fill=255,width=42),d.line([(504,560),(562,600),(580,520)],fill=255,width=42),d.ellipse([276,476,326,540],fill=255),d.ellipse([554,476,604,540],fill=255))); c[...,:3]=c[...,:3]*(1-.94*cv2.GaussianBlur(fig,(0,0),3)[...,None])
d=Image.fromarray(np.clip(c,0,255).astype(np.uint8),'RGBA'); dd=ImageDraw.Draw(d); 
for x in (420,460): dd.ellipse([x-9,428,x+9,444],fill=(214,150,255,255))
br=Image.new('RGBA',(S,S)); b=ImageDraw.Draw(br); b.rounded_rectangle([272,300,306,760],16,fill=(220,226,255,150)); b.rounded_rectangle([594,360,608,740],7,fill=(200,210,255,90)); b.ellipse([276,776,604,822],outline=(170,150,230,120),width=8); d.alpha_composite(br.filter(ImageFilter.GaussianBlur(4))); c=np.asarray(d,np.float32).copy(); bo=vi-cv2.erode(vi,np.ones((13,13))); c[...,:3]=c[...,:3]*(1-.6*bo[...,None])+np.float32([150,140,210])*.6*bo[...,None]; c[...,3:]=a*255
c=vol(c,masc(lambda d:d.rounded_rectangle([340,206,540,262],22,fill=255)),(196,142,46),26,bri=.6); c=vol(c,masc(lambda d:(d.rounded_rectangle([362,120,518,214],18,fill=255),d.ellipse([350,84,530,150],fill=255))),(214,160,54),34,bri=.65); guarda('propio___trofeo_sombra_rey____',c)
# --- el collar: la banda ancha de cuero en perspectiva, tachas de acero, la hebilla y la medalla
c=nuevo(); fu=masc(lambda d:d.ellipse([110,150,770,560],fill=255)); de=masc(lambda d:d.ellipse([196,196,684,430],fill=255)); at=np.clip(fu-de,0,1)*(Y<330); c=vol(c,np.clip(masc(lambda d:d.ellipse([150,170,730,470],fill=255))-de,0,1),(48,34,26),30,amb=.2,bri=.1)
fr=np.clip(fu-de,0,1); c=vol(c,fr,(96,58,34),58,tex=4,bri=.25)
for k in range(11): t=math.radians(14+k*15.2); x,y=440+math.cos(t)*287,352+math.sin(t)*166; 
for k in range(11):
    t=math.radians(12+k*15.6); x,y=440+math.cos(t)*292,345+math.sin(t)*158
    if abs(x-440)<66: continue
    c=sombra(c,masc(lambda d:d.ellipse([x-26,y-24,x+26,y+24],fill=255)),.6,4,6,5); c=vol(c,masc(lambda d:d.ellipse([x-25,y-23,x+25,y+23],fill=255)),(196,202,212),25,bri=.8)
an=masc(lambda d:d.ellipse([392,470,488,580],fill=255))-masc(lambda d:d.ellipse([416,496,464,556],fill=255)); c=vol(c,np.clip(an,0,1),(170,176,188),12,bri=.7)
me=masc(lambda d:d.ellipse([310,540,570,800],fill=255)); c=vol(c,me,(204,150,52),34,bri=.6,tex=2); c=vol(c,masc(lambda d:d.ellipse([344,574,536,766],fill=255)),(168,116,36),20,bri=.4)
hu=masc(lambda d:(d.ellipse([398,662,482,734],fill=255),d.ellipse([370,628,410,674],fill=255),d.ellipse([404,602,440,650],fill=255),d.ellipse([442,602,478,650],fill=255),d.ellipse([472,628,512,674],fill=255))); c=vol(c,hu,(255,150,50),18,amb=.7,bri=.5); guarda('propio___thor_collar____',c)
# --- la barda: el sabueso de perfil, oscuro, con la gorguera de púas y las láminas del lomo ribeteadas de oro
c=nuevo(); pelo=(158,112,68)
for x in (300,352): c=vol(c,masc(lambda d:d.polygon([(x-34,500),(x+34,500),(x+20,700),(x+26,800),(x+58,822),(x-22,822),(x-18,700)],fill=255)),pelo,24,tex=3)
for x in (590,644): c=vol(c,masc(lambda d:d.polygon([(x-32,470),(x+36,470),(x+16,680),(x+18,800),(x+54,822),(x-24,822),(x-18,680)],fill=255)),pelo,24,tex=3)
c=vol(c,masc(lambda d:d.line([(236,430),(160,380),(120,290)],fill=255,width=34,joint='curve')),pelo,16)
cu=masc(lambda d:(d.ellipse([214,360,420,590],fill=255),d.ellipse([500,330,720,600],fill=255),d.polygon([(290,372),(610,344),(640,560),(500,540),(300,560)],fill=255),d.polygon([(590,350),(700,200),(780,270),(712,470)],fill=255))); c=vol(c,cu,pelo,70,tex=5)
c=vol(c,masc(lambda d:(d.ellipse([672,150,800,270],fill=255),d.polygon([(760,176),(868,214),(866,250),(770,262)],fill=255),d.polygon([(690,170),(668,250),(716,236)],fill=255))),pelo,34,tex=3)
ac=(128,144,170); oro=(214,162,60)
for k in range(5):
    x=272+k*66; p=lambda e:(lambda d:d.polygon([(x-44-e,352-k*3-e),(x+44+e,344-k*3-e),(x+58+e,470),(x+36,540+e),(x-20,540+e),(x-52-e,480)],fill=255)); c=sombra(c,masc(p(6)),.5,-8,6,8); c=vol(c,masc(p(7)),oro,16,bri=.6); c=vol(c,masc(p(-4)),ac,40,bri=.7,tex=1.5)
pe=lambda e:(lambda d:d.polygon([(590-e,330-e),(690,300-e),(748+e,430),(716+e,560+e),(620,592+e),(570-e,470)],fill=255)); c=sombra(c,masc(pe(6)),.5,-8,6,10); c=vol(c,masc(pe(8)),oro,18,bri=.6); c=vol(c,masc(pe(-6)),ac,56,bri=.75,tex=1.5); c=vol(c,masc(lambda d:d.ellipse([632,410,692,470],fill=255)),(220,60,40),26,bri=.8)
go=lambda e:(lambda d:d.polygon([(596-e,330),(680,196-e),(774+e,276),(716+e,372+e)],fill=255)); c=vol(c,masc(go(7)),oro,14,bri=.6); c=vol(c,masc(go(-5)),ac,34,bri=.7)
for x,y,a0 in ((622,268,-2.4),(656,220,-2.2),(692,176,-1.9)): c=vol(c,masc(lambda d:d.polygon([(x-18,y+22),(x+20,y-4),(x+math.cos(a0)*78,y+math.sin(a0)*78)],fill=255)),(206,212,222),12,bri=.8)
guarda('propio___thor_barda____',c)
