# el cuerpo realista (CC0 Blender) en la pose y las medidas del esqueleto del juego
import bpy,sys; sys.path.insert(0,'w'); from ver import foto
from mathutils import Vector as V, Matrix
bpy.ops.wm.open_mainfile(filepath='w/cuerpo.blend')
K=1.085; X0=2.2643
bpy.ops.import_scene.gltf(filepath='/home/user/b3d_base/UAL1_Standard_RM.glb')
for a in list(bpy.data.actions): bpy.data.actions.remove(a)
arm=bpy.data.objects['Armature']; arm.animation_data_clear(); B=arm.data.bones
for pb in arm.pose.bones: pb.matrix_basis=Matrix()
bpy.data.objects.remove(bpy.data.objects['Icosphere'])
body=bpy.data.objects['GEO-body_male_realistic']; eyes=[o for o in bpy.data.objects if '.eye.' in o.name]
body.modifiers.clear()
bpy.context.view_layer.update()
for o in [*eyes,body]:
    m=o.matrix_world.copy(); o.parent=None; o.data=o.data.copy(); o.data.transform(Matrix.Scale(K,4)@Matrix.Translation((X0,0,0))@m); o.matrix_world=Matrix()
R={'pelvis':((0,.015,.86),(0,.0,.98)),'spine':((0,.0,.98),(0,.02,1.2)),'chest':((0,.02,1.2),(0,.03,1.40)),'neck':((0,.03,1.40),(0,.0,1.49)),'head':((0,.0,1.49),(0,0,1.68))}
T={}
for s,k in (('l',1),('r',-1)):
    R['ua_'+s]=((k*.178,.014,1.35),(k*.275,.012,1.115)); R['la_'+s]=((k*.275,.012,1.115),(k*.364,-.05,.905)); R['ha_'+s]=((k*.364,-.05,.905),(k*.395,-.09,.80))
    R['th_'+s]=((k*.092,.0,.86),(k*.128,.0,.49)); R['ca_'+s]=((k*.128,.0,.49),(k*.172,.055,.09)); R['fo_'+s]=((k*.172,.055,.09),(k*.205,-.085,.015))
    h=lambda n:B[n+'_'+s].head_local.copy()
    T['ua_'+s]=(h('upperarm'),h('lowerarm')); T['la_'+s]=(h('lowerarm'),h('hand')); T['ha_'+s]=(h('hand'),h('hand')+V((k*.11,0,0)))
    T['th_'+s]=(h('thigh'),h('calf')); T['ca_'+s]=(h('calf'),h('foot')); T['fo_'+s]=(h('foot'),h('ball'))
ad=bpy.data.armatures.new('R'); ro=bpy.data.objects.new('R',ad); bpy.context.scene.collection.objects.link(ro)
bpy.context.view_layer.objects.active=ro; bpy.ops.object.mode_set(mode='EDIT')
for n,(a,b) in R.items():
    e=ad.edit_bones.new(n); e.head=V(a)*K; e.tail=V(b)*K
bpy.ops.object.mode_set(mode='OBJECT')
bpy.ops.object.select_all(action='DESELECT'); body.select_set(True); ro.select_set(True); bpy.context.view_layer.objects.active=ro
bpy.ops.object.parent_set(type='ARMATURE_AUTO')
bpy.context.view_layer.update()
import json,numpy as np
gv=[g.name for g in body.vertex_groups]
POSE={}
for n,(a,b) in T.items():
    pb=ro.pose.bones[n]; r=ad.bones[n]; M0=r.matrix_local
    d0=(r.tail_local-r.head_local); d1=b-a; q=d0.rotation_difference(d1)
    esc=Matrix.Scale(d1.length/d0.length if not n.startswith(('ha','fo')) else 1,4,(0,1,0))
    # las palmas del cuerpo miran al muslo: en la T miran abajo (se gira el antebrazo sobre su eje la mitad)
    pb.matrix=Matrix.Translation(a)@q.to_matrix().to_4x4()@M0.to_3x3().to_4x4()@esc
    bpy.context.view_layer.update()
POSE={n:[list(r) for r in (ro.pose.bones[n].matrix@ad.bones[n].matrix_local.inverted())] for n in R}
for m in body.modifiers: m.use_deform_preserve_volume=True
sub=body.modifiers.new('s','SUBSURF'); sub.levels=sub.render_levels=1
dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(body.evaluated_get(dg))
nb=bpy.data.objects.new('cuerpo',me); bpy.context.scene.collection.objects.link(nb)
for p in me.polygons: p.use_smooth=True
bpy.data.objects.remove(body); bpy.data.objects.remove(ro)
for o in eyes: o.name='ojo_'+o.name[-1]
man=bpy.data.objects['Mannequin']; man.hide_render=True
print(len(me.vertices),nb.dimensions[:],[ (o.name,o.dimensions[:]) for o in eyes])
foto('w/ajuste',centro=(0,0,.92),alto=2.05,W=900,H=900,s=8)
nb.hide_render=True; man.hide_render=False
foto('w/maniqui',centro=(0,0,.92),alto=2.05,W=900,H=900,s=8); nb.hide_render=False
bpy.ops.wm.save_as_mainfile(filepath=__import__('os').getcwd()+'/w/base.blend')
