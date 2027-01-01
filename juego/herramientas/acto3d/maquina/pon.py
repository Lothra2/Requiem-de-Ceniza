# pon.py: cambiar un archivo del juego sin romperlo para los demas. f = P('luz.ts'); f.una(viejo, nuevo); f.guarda()
# guarda() lo arma aparte con esbuild y solo si pasa lo deja en el arbol (una comilla invertida dentro de un texto glsl lo rompe todo)
import subprocess, os
R='/home/user/requiem-3d/'
class P:
    def __init__(s,f): s.p=f if f.startswith('/') else R+(f if '/' in f else 'juego/src/mundo3d/'+f); s.s=open(s.p).read(); s.o=s.s
    def una(s,a,b,n=1):
        c=s.s.count(a); assert c==n,(c,a[:90]); s.s=s.s.replace(a,b); return s
    def guarda(s):
        if s.p.endswith('.ts'):
            r=subprocess.run([R+'node_modules/.bin/esbuild','--loader=ts','--log-level=error'],input=s.s.encode(),capture_output=True)
            if r.returncode: print('NO GUARDADO',s.p,r.stderr.decode()[:900]); raise SystemExit(1)
        assert open(s.p).read()==s.o,'otro lo cambio mientras tanto'
        open(s.p,'w').write(s.s); print('guardado',os.path.basename(s.p))
