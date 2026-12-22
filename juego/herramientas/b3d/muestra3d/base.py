# guarda el cuerpo en su pose A con sus pesos (por hueso del esqueleto temporal) y las matrices a la T del juego
exec(open('w/ajuste.py').read().split("sub=body.modifiers.new")[0])
import json,os,numpy as np
json.dump({'pose':POSE,'R':{k:[[c*K for c in a],[c*K for c in b]] for k,(a,b) in R.items()}},open('w/pose.json','w'))
for pb in ro.pose.bones: pb.matrix_basis=Matrix()
body.modifiers.clear(); s=body.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=1
bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); ev=body.evaluated_get(dg); me=bpy.data.meshes.new_from_object(ev,preserve_all_data_layers=True,depsgraph=dg)
n=len(me.vertices); W=np.zeros((n,len(gv)),'f')
for v in me.vertices:
    for g in v.groups: W[v.index,g.group]=g.weight
W/=W.sum(1,keepdims=True)
co=np.array([v.co for v in me.vertices]); no=np.array([v.normal for v in me.vertices]); F=[list(p.vertices) for p in me.polygons]
E=[[np.array([v.co for v in o.data.vertices]),np.array([list(p.vertices) for p in o.data.polygons],dtype=object)] for o in eyes]
np.savez('w/base.npz',co=co,no=no,F=np.array(F),W=W,gv=np.array(gv),ojos=np.array([[e[0].min(0),e[0].max(0)] for e in E]))
man=bpy.data.objects['Mannequin']; man.data.transform(man.matrix_world)
G=[g.name for g in man.vertex_groups]; mw=np.zeros((len(man.data.vertices),len(G)),'f')
for v in man.data.vertices:
    for g in v.groups: mw[v.index,g.group]=g.weight
np.savez('w/man.npz',co=np.array([v.co for v in man.data.vertices]),F=np.array([list(p.vertices) for p in man.data.polygons],dtype=object),W=mw,G=np.array(G),h=np.array([[*b.head_local] for b in B]),hn=np.array([b.name for b in B]))
print(n,len(F),gv,W.max(1).min())
