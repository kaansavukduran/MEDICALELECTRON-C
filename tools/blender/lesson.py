"""blender -b -t 4 --factory-startup -P tools/blender/lesson.py -- /tmp/lesson.json /tmp/lesson.blend"""
import bpy
import json
import sys
from mathutils import Vector, Matrix
from pathlib import Path

source, target = sys.argv[sys.argv.index('--')+1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
axes=Matrix.Rotation(1.57079632679,4,'X')
names={'konsantrator':'01 • Burun kanülü','nebulizator':'02 • Nebulizatör','ekg':'03 • EKG','oksimetre':'04 • Oksimetre',
       'tansiyon':'05 • Tansiyon','monitor':'06 • Hasta başı monitörü'}
# Focus, viewing direction, horizontal field width at focus (cm).
views={'konsantrator':((0,63,4),(.67,.22,1),69),
       'nebulizator':((9,55,8),(.85,.28,1),94),
       'ekg':((17,6,-36),(.21,1,.5),116),
       'oksimetre':((21,10,43),(.94,1,-.25),27),
       'tansiyon':((27,22,16),(.82,.62,1),92),
       'monitor':((19,9,-34),(.33,1,.82),106)}
materials={}

def material(data):
    key=(*data['color'],data.get('roughness',.52),data.get('metalness',0),data['opacity'],data.get('screen'))
    if key not in materials:
        mat=bpy.data.materials.new(data['name'])
        mat.diffuse_color=(*data['color'],data['opacity'])
        mat.use_nodes=True
        shader=mat.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Base Color'].default_value=(*data['color'],1)
        shader.inputs['Roughness'].default_value=key[3]
        shader.inputs['Metallic'].default_value=key[4]
        shader.inputs['Alpha'].default_value=data['opacity']
        if data.get('screen'):
            path=Path(__file__).parent/'screens'/(data['screen']+'.png')
            texture=mat.node_tree.nodes.new('ShaderNodeTexImage')
            texture.image=bpy.data.images.load(str(path))
            texture.image.pack()
            mat.node_tree.links.new(texture.outputs['Color'],shader.inputs['Emission Color'])
            shader.inputs['Emission Strength'].default_value=1.5
            shader.inputs['Base Color'].default_value=(0,0,0,1)
        materials[key]=mat
    return materials[key]

def make_object(data,collection):
    mesh=bpy.data.meshes.new(data['name'])
    flat=data['vertices']
    faces=data['triangles']
    mesh.from_pydata(list(zip(*[iter(flat)]*3)),[],list(zip(*[iter(faces)]*3)))
    if data.get('uv'):
        uv=mesh.uv_layers.new(name="UVMap")
        for loop in mesh.loops:
            i=loop.vertex_index*2
            uv.data[loop.index].uv=data['uv'][i:i+2]
    mesh.materials.append(material(data))
    for face in mesh.polygons:
        face.use_smooth=True
    obj=bpy.data.objects.new(data['name'],mesh)
    collection.objects.link(obj)
    for f,mat in enumerate(data['transforms']):
        obj.matrix_world=axes @ Matrix(list(zip(*[iter(mat)]*4))).transposed()
        if len(data['transforms'])>1:
            obj.keyframe_insert(data_path='location',frame=f+1)
            obj.keyframe_insert(data_path='rotation_euler',frame=f+1)
            obj.keyframe_insert(data_path='scale',frame=f+1)
    if len(data['poses'])>1:
        obj.shape_key_add(name="Başlangıç")
        for n,points in enumerate(data['poses']):
            key=obj.shape_key_add(name=f"Kare {n+1:03d}",from_mix=False)
            key.data.foreach_set("co",points)
            for frame,value in [(n,0),(n+1,1),(n+2,0)]:
                key.value=value
                key.keyframe_insert(data_path='value',frame=frame)
    return obj

def build(scene,part):
    ident=part['id']
    scene.name=names[ident]
    scene.unit_settings.system='METRIC'
    scene.unit_settings.scale_length=.01
    scene.render.engine='CYCLES'
    scene.cycles.samples=24
    scene.cycles.max_bounces=4
    scene.cycles.use_denoising=False
    scene.render.resolution_x=1152
    scene.render.resolution_y=768
    scene.render.resolution_percentage=100
    scene.render.fps=24
    scene.frame_start=1
    scene.frame_end=121
    scene.world=bpy.data.worlds.new('Stüdyo')
    scene.world.color=(.027,.052,.064)
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    groups={}
    for data in part['meshes']:
        name='Hortumlar ve kablolar' if data['poses'] else data['name']
        if name not in groups:
            groups[name]=bpy.data.collections.new(name)
            scene.collection.children.link(groups[name])
        make_object(data,groups[name])
    centre,eye,width=views[ident]
    focus=axes @ Vector(centre)
    camera=bpy.data.cameras.new("Kamera")
    cam=bpy.data.objects.new("Kamera",camera)
    scene.collection.objects.link(cam)
    scene.camera=cam
    camera.lens=61
    cam.location=focus+(axes @ Vector(eye)).normalized()*(width*camera.lens/36)
    cam.rotation_euler=(focus-cam.location).to_track_quat('-Z','Y').to_euler()
    for pos,power,color,size in [((-45,90,100),230000,(1,.9,.81),80),((90,38,65),112000,(.83,.95,1),87),((-40,78,-68),250000,(.61,.9,1),55)]:
        lamp=bpy.data.lights.new('Yumuşak ışık','AREA')
        lamp.color=color
        lamp.energy=power
        lamp.shape='DISK'
        lamp.size=size
        light=bpy.data.objects.new(lamp.name,lamp)
        scene.collection.objects.link(light)
        light.location=focus+axes @ Vector(pos)
        light.rotation_euler=(focus-light.location).to_track_quat('-Z','Y').to_euler()
    scene.frame_set(121)

for i,part in enumerate(json.loads(Path(source).read_text())):
    build(bpy.context.scene if not i else bpy.data.scenes.new("Ders"),part)
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        area.spaces.active.region_3d.view_perspective='CAMERA'
        area.spaces.active.clip_end=2000
        area.spaces.active.shading.color_type='MATERIAL'
        area.spaces.active.overlay.show_overlays=False
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=target,compress=True)
