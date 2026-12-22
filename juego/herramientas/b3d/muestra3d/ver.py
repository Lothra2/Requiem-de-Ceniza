import bpy,math,mathutils
def foto(path,vistas=((0,-1,0),(1,0,0),(0,1,0)),centro=(0,0,.92),alto=2.0,W=500,H=700,s=12,luz=True):
    sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=s; sc.cycles.use_denoising=False; sc.cycles.max_bounces=2
    sc.view_settings.view_transform='Standard'; sc.render.resolution_x=W; sc.render.resolution_y=H; sc.render.film_transparent=False
    w=sc.world or bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.10,.10,.12,1); w.node_tree.nodes['Background'].inputs[1].default_value=2
    cd=bpy.data.cameras.new('c'); cd.type='ORTHO'; cd.ortho_scale=alto*max(1,W/H) if W>H else alto; co=bpy.data.objects.new('c',cd); sc.collection.objects.link(co); sc.camera=co
    ld=bpy.data.lights.new('l','SUN'); ld.energy=3; ld.angle=.15; lo=bpy.data.objects.new('l',ld); sc.collection.objects.link(lo)
    fs=[]
    for i,v in enumerate(vistas):
        v=mathutils.Vector(v).normalized(); co.location=mathutils.Vector(centro)+v*5; co.rotation_euler=(-v).to_track_quat('-Z','Y').to_euler()
        r=(-v).to_track_quat('-Z','Y'); lo.rotation_euler=(r@mathutils.Vector((.6,-.7,-1)).normalized()).to_track_quat('-Z','Y').to_euler()
        sc.render.filepath=f'{path}_{i}.png'; bpy.ops.render.render(write_still=True); fs.append(sc.render.filepath)
    bpy.data.objects.remove(co); bpy.data.objects.remove(lo)
    from PIL import Image
    ims=[Image.open(f) for f in fs]; o=Image.new('RGB',(W*len(ims),H))
    for i,m in enumerate(ims): o.paste(m,(i*W,0))
    o.save(path+'.png'); import os; [os.remove(f) for f in fs]
