import bpy,glob,sys; sys.path.insert(0,'w'); from ver import foto
import numpy as np
f=glob.glob('dl/hbm/*/human_base_meshes_bundle.blend')[0]
bpy.ops.wm.read_factory_settings(use_empty=True)
N=['GEO-body_male_realistic','GEO-body_male_realistic.eye.R','GEO-body_male_realistic.eye.L']
with bpy.data.libraries.load(f) as (a,b): b.objects=N
for o in b.objects:
    bpy.context.scene.collection.objects.link(o); print(o.name,len(o.data.vertices),o.location[:],o.scale[:],o.parent,[m.type for m in o.modifiers],[ (a.name,a.domain,a.data_type) for a in o.data.attributes][:12],o.data.shape_keys)
bpy.context.view_layer.update()
o=b.objects[0]; co=np.array([o.matrix_world@v.co for v in o.data.vertices]); print(co.min(0),co.max(0)); np.save('w/cuerpo.npy',co)
for z in (.05,.1,.3,.5,.55,.8,.9,1.0,1.1,1.3,1.4,1.5,1.6):
    s=co[abs(co[:,2]-z)<.012]; print(z,s.min(0).round(3),s.max(0).round(3))
foto('w/cuerpo')
bpy.ops.wm.save_as_mainfile(filepath='/'.join([bpy.path.abspath('//') or '','w/cuerpo.blend']).lstrip('/') if 0 else __import__('os').getcwd()+'/w/cuerpo.blend')
