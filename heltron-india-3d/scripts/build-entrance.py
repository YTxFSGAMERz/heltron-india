"""Build the glass garden bay in the Blender lounge's coordinate system.

blender -b -P scripts/build-entrance.py
The GLB is assembled with living-room.glb at the same origin in Three.js.
Distances below are metres, in glTF coordinates (up is Y).
"""
import bpy
import math
import random
from collections import defaultdict
from pathlib import Path
from mathutils import Vector

# Use a dedicated scene when invoked from the live Blender MCP session.
scene = bpy.data.scenes.new("Heltron | Dusk entrance")
bpy.context.window.scene = scene
rng = random.Random(281)
folder = Path(__file__).resolve().parents[1] / "public/finder/entrance"
folder.mkdir(exist_ok=True)
buckets = defaultdict(lambda: ([], [], []))
materials = {}

def linear(c):
    c = int(c, 16) / 255
    return ((c + .055) / 1.055) ** 2.4 if c > .04045 else c / 12.92

def material(name, hexcolor, rough=.76, metal=0, glow=0):
    c = tuple(linear(hexcolor[i:i+2]) for i in (0, 2, 4))
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    m.diffuse_color = (*c, 1)
    bs = next(node for node in m.node_tree.nodes if node.type == "BSDF_PRINCIPLED")
    bs.inputs['Base Color'].default_value = (*c, 1)
    bs.inputs['Roughness'].default_value = rough
    bs.inputs['Metallic'].default_value = metal
    if glow:
        bs.inputs['Emission Color'].default_value = (*c, 1)
        bs.inputs['Emission Strength'].default_value = glow
    materials[name] = m

for name, color in {
    'Limewash':'c7c1ae','Edge':'444541','Slate':'54524d','Timber':'675348',
    'Oak':'a47b52','Soffit':'bd9567','Reveal':'292b28','Stone':'928b79',
    'Limestone':'b8ae98','Soil':'322e22','Lawn':'48523a','Bark':'776d59',
    'Foliage':'465035','Leaf underside':'67704a','Groundcover':'515e3f',
    'Curtain':'aa8d64','Interior':'88755b',
}.items(): material(name,color)
material('Bronze','333639',.35,.47)
material('Champagne','ae9068',.35,.52)
material('Glass','a9c3bf',.13,.18)
material('Lit curtain','efc594',.8,0,1.75)
material('Sidelight','f7dfb7',.76,0,2.1)
material('Linen light','ffe2af',.86,0,1.4)

def shape(mat, points, faces, group='Bay', shade=1):
    verts, polys, colors = buckets[group,mat]
    base=len(verts)
    for x,y,z in points:
        verts.append((x,-z,y))
        colors.append((shade,shade,shade,1))
    polys.extend(tuple(base+j for j in face) for face in faces)

def box(mat, x,y,z, w,h,d, group='Bay', shade=1):
    pts=[(x+i*w/2,y+j*h/2,z+k*d/2) for i,j,k in [
        (-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),
        (-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]]
    shape(mat,pts,[(0,3,2,1),(4,5,6,7),(0,4,7,3),(1,2,6,5),(3,7,6,2),(0,1,5,4)],group,shade)

def rod(mat,start,end,r1,r2,sides=7,group='Garden',shade=1):
    a,b=Vector(start),Vector(end)
    axis=(b-a).normalized()
    side=axis.cross(Vector((1,0,0)) if abs(axis.x)<.8 else Vector((0,0,1))).normalized()
    up=axis.cross(side)
    pts=[]
    for center,rad in [(a,r1),(b,r2)]:
        for i in range(sides):
            ang=i*math.tau/sides
            pts.append(center+rad*(math.cos(ang)*side+math.sin(ang)*up))
    shape(mat,pts,[(i,(i+1)%sides,(i+1)%sides+sides,i+sides) for i in range(sides)],group,shade)

# Continuous limestone terrace. The floor, door tracks and lawn share a physical threshold.
box('Soil',-1,-.255,0,70,.25,75,'Garden')
box('Lawn',-1,-.135,0,68,.035,72,'Garden')
box('Slate',-.1,-.115,.3,7.8,.23,7.6)
for ix in range(10):
    for iz in range(3):
        box('Limestone',-3.6+ix*.8,-.004,2.68+iz*.68,.793,.048,.673,shade=rng.uniform(.77,1))
for i in range(6):
    box('Stone',3.15+.23*i,-.060,4.4+i*.68,1.32,.11,.52,'Garden',rng.uniform(.82,1))
# East edge, planted border and a low wall that screens the technical model on the lawn.
box('Timber',4.17,.18,2.28,1.52,.60,2.24)
box('Slate',4.17,.50,2.28,1.55,.054,2.28)
box('Limewash',3.66,1.49,-.54,.24,3.04,4.16)
# Deep eave and individual boards, recessed channels and recessed lights in the ceiling.
box('Reveal',-.04,3.19,-.02,7.94,.30,6.38)
for i in range(60):
    box('Soffit',-3.9+i*.131,3.002,-.02,.126,.07,6.33,shade=rng.uniform(.72,1))
box('Bronze',-.04,3.15,3.185,7.95,.29,.075)
box('Champagne',-.04,3.022,3.229,7.94,.025,.019)
for x in (-2.85,-.9,1.2,2.85):
    for z in (-1.8,.03,2.45):
        rod('Reveal',(x,2.95,z),(x,2.985,z),.068,.066,16,'Bay')
        box('Linen light',x,2.949,z,.069,.006,.061)
# Aluminium framing, fixed panes and a sliding door: its edge and pull are real picking targets.
for x in (-3.52,-1.78,.045,1.88,3.5):
    if x!=1.88: box('Bronze',x,1.49,2.57,.052,2.99,.092)
for z in (2.55,.83,-.88,-2.54):
    box('Bronze',3.5,1.49,z,.069,2.99,.047)
for x,w in ((-2.65,1.68),(-.86,1.75),(2.71,1.55)):
    box('Glass',x,1.49,2.57,w,2.92,.012,'Fixed glazing')
for z in (1.68,-.025,-1.72):
    box('Glass',3.50,1.49,z,.015,2.92,1.63,'Fixed glazing')
for y in (.042,2.945): box('Bronze',0,y,2.57,7.06,.041,.119)
for z in (2.59,2.63): box('Champagne',.96,.066,z,2.0,.018,.012)
box('Glass',.96,1.49,2.612,1.765,2.86,.019,'Door')
for x in (.078,1.842): box('Bronze',x,1.49,2.612,.042,2.89,.057,'Door')
for y in (.071,2.912): box('Bronze',.96,y,2.612,1.79,.036,.057,'Door')
box('Champagne',1.78,1.17,2.706,.028,.38,.036,'Door')
for y in (1.00,1.34): box('Bronze',1.78,y,2.66,.035,.033,.103,'Door')
# The stepped west wing. Glazing is recessed behind deep fins rather than painted onto a solid box.
box('Limewash',-6.02,1.55,-.57,4.68,3.32,5.53)
box('Slate',-6.02,3.20,-.57,4.81,.19,5.67)
for i in range(79):
    x=-8.33+i*.059
    if -7.04<x<-4.75:
        for yy,hh in ((.56,1.15),(2.56,1.29)):
            box('Timber',x,yy,2.235,.046,hh,.092,shade=rng.uniform(.58,1))
    else: box('Timber',x,1.55,2.235,.046,3.23,.092,shade=rng.uniform(.54,1))
box('Reveal',-5.88,1.52,2.267,2.34,.82,.16)
box('Sidelight',-5.88,1.52,2.363,2.18,.67,.028)
for i in range(18):
    box('Lit curtain',-6.91+i*.121,1.52,2.38,.107,.66,.018,shade=.32+.45*abs(math.sin(i*.37)))
for x in (-6.45,-5.67): box('Bronze',x,1.52,2.39,.032,.71,.05)
box('Limewash',-3.82,4.51,-2.44,6.20,2.66,3.74)
box('Bronze',-3.82,5.87,-2.16,6.43,.17,4.52)
box('Slate',-3.82,3.29,-.39,6.33,.19,1.11)
box('Interior',-3.82,4.56,-.54,5.88,2.15,.028)
for i in range(74):
    x=-6.7+i*.08
    box('Lit curtain',x,4.55,-.50,.077,2.12,.027,shade=.28+.68*(.5+.5*math.cos(i*.61)))
for x in (-6.80,-.87):
    box('Limewash',x,4.55,-.17,.27,2.73,.83)
box('Reveal',-3.82,5.68,-.03,6.14,.29,.86)
for x in (-6.3,-4.75,-3.2,-1.65):
    box('Linen light',x,5.525,.22,.11,.013,.045)
for i in range(11):
    x=-6.78+i*.585
    box('Bronze',x,4.53,-.215,.071,2.47,.54)
box('Glass',-3.84,4.54,-.39,5.91,2.32,.018,'Fixed glazing')

# The timber fence breaks the edge of the lawn against the distant photographic trees.
for x,z,length in [(-10,-6.1,14),(3,-6.6,12),(12,-7.2,6)]:
    box('Timber',x,.63,z,length,1.55,.14,'Garden')
    box('Edge',x,1.40,z,length+.05,.075,.21,'Garden')
    for j in range(int(length/.19)):
        box('Reveal',x-length/2+j*.19,.63,z+.075,.012,1.49,.012,'Garden')
# Low shielded path lights give the entrance a scale cue as the camera approaches.
for x,z in [(-.02,5.2),(2.25,6.8),(.08,8.15)]:
    box('Bronze',x,.155,z,.054,.52,.078,'Garden')
    box('Bronze',x+.037,.397,z,.13,.046,.078,'Garden')
    box('Linen light',x+.062,.372,z,.064,.009,.055,'Garden')
# Slender weather seals, a recessed sill and a two-sided pull read at eye height.
for z in (2.51, 2.67):
    box('Reveal', .02,.024,z,6.95,.015,.024)
for x in (.11,1.812):
    box('Reveal',x,1.49,2.632,.012,2.81,.011,'Door')
rod('Champagne',(1.78,.98,2.53),(1.78,1.36,2.53),.016,.016,16,'Door')
for y in (1.03,1.31):
    rod('Bronze',(1.78,y,2.53),(1.78,y,2.61),.013,.013,14,'Door')
# Reveal beneath the projecting stone tread, with a warm recessed strip.
box('Reveal',-.05,-.062,4.29,7.74,.072,.055)
box('Linen light',-.05,-.076,4.32,7.53,.009,.008)
for x in (-2.85,-.9,1.2,2.85):
    rod('Champagne',(x,2.944,2.45),(x,2.951,2.45),.048,.048,24,'Bay')
    rod('Linen light',(x,2.940,2.45),(x,2.945,2.45),.036,.036,24,'Bay')
for (group,mat),(verts,faces,colors) in buckets.items():
    me=bpy.data.meshes.new(group+' '+mat)
    me.from_pydata(verts,[],faces);me.update()
    me.materials.append(materials[mat])
    attr=me.color_attributes.new(name='COLOR_0',type='FLOAT_COLOR',domain='POINT')
    attr.data.foreach_set('color',[v for c in colors for v in c])
    obj=bpy.data.objects.new(group+'__'+mat,me);scene.collection.objects.link(obj)
    if mat in ('Bronze','Champagne','Limestone','Oak','Soffit','Timber') and group!='Garden':
        bevel=obj.modifiers.new('Machined edge','BEVEL')
        bevel.width=.0025 if mat in ('Bronze','Champagne') else .003
        bevel.segments=2
        normals=obj.modifiers.new('Face normals','WEIGHTED_NORMAL')
        normals.keep_sharp=True

asset_objects=list(scene.objects)
for obj in asset_objects: obj.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(folder/'garden-bay.glb'),use_active_scene=True,use_selection=True,export_apply=True,export_format='GLB',export_vertex_color='ACTIVE')

# Key a camera and target in the same coordinate system as the sliding panel.
def bcoords(p): return (p[0],-p[2],p[1])
def browser(p): return [round(p[0],5),round(p[2],5),round(-p[1],5)]
def place(name,data=None):
    obj=bpy.data.objects.new(name,data)
    scene.collection.objects.link(obj)
    return obj
camera=place('Garden to lounge',bpy.data.cameras.new('Standing eye'))
target=place('Look target')
track=camera.constraints.new('TRACK_TO')
track.target=target
track.track_axis='TRACK_NEGATIVE_Z'
track.up_axis='UP_Y'
scene.camera=camera
scene.frame_end=121
keys=[
    (1,(-3.86,1.53,11.75),(-1.95,2.24,.25),0),
    (31,(-2.23,1.57,9.50),(-.80,1.92,.12),0),
    (58,(-.32,1.60,7.05),(.48,1.62,.32),-.64),
    (84,(.76,1.62,4.78),(.81,1.55,1.35),-1.81),
    (104,(1.01,1.62,3.04),(.10,1.60,.70),-1.81),
    (121,(.96,1.62,2.06),(-1.43,1.69,-1.1),-1.81)
]
slide=place('Glass panel travel')
for obj in asset_objects:
    if obj.name.startswith('Door__'):obj.parent=slide
for frame,eye,aim,offset in keys:
    camera.location=bcoords(eye);target.location=bcoords(aim);slide.location.x=offset
    for obj in (camera,target,slide):obj.keyframe_insert(data_path="location",frame=frame)
scene.render.resolution_x=960;scene.render.resolution_y=600
scene.render.resolution_percentage=100
camera.data.lens=22.5
import json
samples=[]
for frame in range(1,122):
    scene.frame_set(frame)
    samples.append([*browser(camera.location),*browser(target.location),round(slide.location.x,5)])
(folder/'entrance-motion.json').write_text(json.dumps(samples,separators=(',',':')))
scene.frame_set(1)
# Include the lounge for inspection when opening the editable Blender shot.
bpy.ops.import_scene.gltf(filepath=str(folder.parent/'living-room.glb'))
scene.world=bpy.data.worlds.new('Blue hour')
scene.world.color=(.16,.20,.28)
for x,y,z in ((-2.3,2.86,1.4),(1.7,2.86,.7),(-.4,2.9,-1.8)):
    data=bpy.data.lights.new('Warm interior practical','AREA')
    data.energy=125;data.color=(1,.70,.42);data.shape='DISK';data.size=1.4
    place('Ceiling pool',data).location=bcoords((x,y,z))
# Dress the editable camera scene with the same grove, materials and evening sky as the browser.
def packed_image(file):
    im=bpy.data.images.load(str(folder/file),check_existing=True)
    im.pack()
    return im

for obj in asset_objects:
    mat=obj.data.materials[0]
    base=mat.name.split('.')[0]
    if base not in ('Timber','Soffit','Limestone','Lawn','Stone','Limewash'): continue
    uv=obj.data.uv_layers.active or obj.data.uv_layers.new(name='Surface')
    step=2.25 if base=='Lawn' else 2.8 if base in ('Timber','Soffit') else 1.32
    for polygon in obj.data.polygons:
        for index in polygon.loop_indices:
            v=obj.data.vertices[obj.data.loops[index].vertex_index].co
            uv.data[index].uv=(((-v.y if abs(polygon.normal.x)>.78 else v.x)/step),(-v.y if abs(polygon.normal.z)>.6 else v.z)/step)
    if mat.node_tree.nodes.get('Garden surface'):continue
    node=mat.node_tree.nodes.new('ShaderNodeTexImage');node.name='Garden surface'
    node.image=packed_image(('grass' if base=='Lawn' else 'joinery' if base in ('Timber','Soffit') else 'limestone')+'.webp')
    bs=next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    mat.node_tree.links.new(node.outputs['Color'],bs.inputs['Base Color'])
world=scene.world
world.use_nodes=True
env=world.node_tree.nodes.new('ShaderNodeTexEnvironment')
env.image=packed_image('dusk-sky.webp')
bg=next(n for n in world.node_tree.nodes if n.type=='BACKGROUND')
world.node_tree.links.new(env.outputs['Color'],bg.inputs['Color'])
bg.inputs['Strength'].default_value=.48
# Import one photographed tree and share its geometry across grove instances.
bpy.ops.import_scene.gltf(filepath=str(folder/'garden-tree.glb'))
trees=list(bpy.context.selected_objects)
mesh_trees=[o for o in trees if o.type=='MESH']
if mesh_trees:
    corners=[o.matrix_world @ Vector(v) for o in mesh_trees for v in o.bound_box]
    low=min(p.z for p in corners);high=max(p.z for p in corners)
    midx=(min(p.x for p in corners)+max(p.x for p in corners))/2
    midy=(min(p.y for p in corners)+max(p.y for p in corners))/2
    grove=bpy.data.collections.new('Garden tree source')
    for ob in trees:
        for coll in list(ob.users_collection):coll.objects.unlink(ob)
        grove.objects.link(ob)
    grove.instance_offset=(midx,midy,low)
    for x,z,h,rot in [(-3.95,3.96,10.2,.34),(6.3,-3.5,7.35,2.1),(-8.7,-5,8.7,-.8),(-11,-8,8.2,1.3),(9,-9,9,1.2),(4,-12,9,1.63),(-1,-14,7,.64),(-16,1,10,-.44),(10,7,9.2,.84)]:
        ob=place('Canopy')
        ob.instance_type='COLLECTION';ob.instance_collection=grove
        ob.location=bcoords((x,-.125,z));ob.rotation_euler.z=rot
        ob.scale=(h/(high-low),)*3

bpy.data.libraries.write(str(folder.parents[2]/'design'/'garden-to-lounge.blend'),{scene},fake_user=True,compress=True)
print("Heltron entrance exported:",len(asset_objects),"architectural meshes,",len(samples),"camera poses")
