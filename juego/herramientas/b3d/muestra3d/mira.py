import bpy,sys,pickle,json,numpy as np; sys.path.insert(0,'w'); from ver import foto
MT=json.load(open('/home/user/requiem-mov/juego/herramientas/b3d/materiales.json')); 
import os
if os.path.exists('w/rampas.json'): MT.update(json.load(open('w/rampas.json')))
def col(m,t):
    r=np.array([[int(h[i:i+2],16) for i in (1,3,5)] for h in MT.get(m,['#202020','#808080'])])/255; k=np.clip((.55+t)*(len(r)-1),0,len(r)-1); i=np.floor(k).astype(int); j=np.minimum(i+1,len(r)-1); return (r[i]*(1-(k-i))[:,None]+r[j]*(k-i)[:,None])**2.2
def escena(ps):
    bpy.ops.wm.read_factory_settings(use_empty=True); mat=bpy.data.materials.new('m'); mat.use_nodes=True; nt=mat.node_tree; b=nt.nodes['Principled BSDF']; a=nt.nodes.new('ShaderNodeVertexColor'); a.layer_name='C'; nt.links.new(a.outputs[0],b.inputs[0]); b.inputs['Roughness'].default_value=.6
    for p in ps:
        me=bpy.data.meshes.new(p['nom']); me.from_pydata(p['P'].tolist(),[],p['F']); me.materials.append(mat); o=bpy.data.objects.new(p['nom'],me); bpy.context.scene.collection.objects.link(o)
        for q in me.polygons: q.use_smooth=True
        ca=me.color_attributes.new('C','FLOAT_COLOR','CORNER'); lv=np.array([l.vertex_index for l in me.loops]); c=col(p['mat'],p['t'])[lv]
        if p['mcara']:
            k=0; cs={m:col(m,p['t']) for m in set(p['mcara'])}
            for f,m in zip(p['F'],p['mcara']): c[k:k+len(f)]=cs[m][lv[k:k+len(f)]]; k+=len(f)
        ca.data.foreach_set('color',np.c_[c,np.ones(len(c))].astype('f').ravel())
if __name__=='__main__':
    escena(pickle.load(open('w/piezas.pkl','rb'))); q=sys.argv[1]
    if q=='todo': foto('w/m_todo',((0,-1,.1),(1,-.6,.2),(0,1,.1)),(0,0,.92),1.95,800,1000,10)
    if q=='cara': foto('w/m_cara',((0,-1,.05),(1,-1,.3),(1,.05,0),(0.3,1,.3)),(0,-.03,1.68),.42,520,560,16)
    if q=='torso': foto('w/m_torso',((0,-1,.15),(1,-1,.4)),(0,-.05,1.2),.8,800,800,12)
