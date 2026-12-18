"""Build the living-room set and its baked lighting. Run with Blender in background mode."""
import bpy
import math
import random
import os
from pathlib import Path
from mathutils import Vector, Matrix

random.seed(25)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
folder = Path(__file__).resolve().parents[1] / "public" / "finder"
folder.mkdir(exist_ok=True)
static = []
moving = []
materials = {}

def material(name, color, roughness=.72, metal=0, glow=0):
    rgb = tuple(int(color[i:i+2], 16)/255 for i in (0,2,4))
    linear = tuple(((c+.055)/1.055)**2.4 if c>.04045 else c/12.92 for c in rgb)
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*linear,1)
    mat.use_nodes = True
    bs = mat.node_tree.nodes.get("Principled BSDF")
    bs.inputs['Base Color'].default_value = (*linear,1)
    bs.inputs['Roughness'].default_value = roughness
    bs.inputs['Metallic'].default_value = metal
    if glow:
        bs.inputs['Emission Color'].default_value = (*linear,1)
        bs.inputs['Emission Strength'].default_value = glow
    materials[name]=mat
    return mat

for n,c in {'plinth':'45392f','wall':'c5c4ba','sage':'a8a9a1','trim':'ece0c9','oak':'a7754f','walnut':'70452f','edge':'533626','woodlight':'cf9b6e','sofa':'a75435','seat':'c87448','piping':'d58759','mustard':'c79b48','linen':'e1cba7','forest':'48594a','green':'697b54','leaves':'87915a','rug':'b9b3a4','rugstripe':'716d62','iron':'282b2a','tv':'152529','glass':'83959a','terra':'a3583b','brass':'a67d48','cream':'e7d4b1','paper':'efe6d1','artblue':'687c7c','artred':'b65c3e','city':'5b707a','sky':'9da9af'}.items():material(n,c)
material('lampshade','e5d3ad',.88)
material('metal','4a4036',.45,.4)
material('screen','223336',.20)

def finish(obj, name, mat, dest):
    obj.name=name
    obj.data.materials.append(materials[mat])
    dest.append(obj)
    return obj

def box(name, loc, dims, mat, bevel=.012, dest=static):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc)
    o=bpy.context.object
    o.dimensions=dims
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bevel:
        m=o.modifiers.new('Soft edges','BEVEL');m.width=bevel;m.segments=3
        o.modifiers.new('Normals','WEIGHTED_NORMAL')
    return finish(o,name,mat,dest)

def orb(name,loc,dims,mat,dest=static):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,location=loc)
    o=bpy.context.object;o.dimensions=dims
    for p in o.data.polygons:p.use_smooth=True
    return finish(o,name,mat,dest)

def cylinder(name,loc,r1,r2,h,mat,verts=24,dest=static):
    bpy.ops.mesh.primitive_cone_add(vertices=verts,radius1=r1,radius2=r2,depth=h,location=loc)
    o=bpy.context.object
    for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
    return finish(o,name,mat,dest)

def stem(a,b,r,mat):
    a,b=Vector(a),Vector(b)
    o=cylinder('Stem',(a+b)*.5,r,r,(b-a).length,mat,10)
    o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler()
    return o

def frame(name,x,y,z,w,h,mat='walnut'):
    box(name,(x,y,z),(w,.07,h),mat,.02)
    box('Mat board',(x,y-.043,z),(w-.07,.018,h-.07),'paper',.002)

cache = Path(os.environ.get("HELTRON_ART_CACHE", Path.home()/".cache"/"heltron-art"))
def furniture(asset, center, width, yaw=0):
    bpy.ops.import_scene.gltf(filepath=str(cache/asset/(asset+'.gltf')))
    imported = list(bpy.context.selected_objects)
    meshes = [o for o in imported if o.type=='MESH']
    coords = [o.matrix_world @ Vector(p) for o in meshes for p in o.bound_box]
    lo = Vector([min(p[i] for p in coords) for i in range(3)])
    hi = Vector([max(p[i] for p in coords) for i in range(3)])
    scale = width/(hi.x-lo.x)
    offset = Vector(((lo.x+hi.x)/2,(lo.y+hi.y)/2,lo.z))
    transform = Matrix.Translation(Vector(center)) @ Matrix.Rotation(yaw,4,'Z') @ Matrix.Scale(scale,4) @ Matrix.Translation(-offset)
    for obj in meshes:
        original = obj.matrix_world.copy()
        obj.parent = None
        obj.matrix_world = transform @ original
        static.append(obj)
        # Lock the imported image maps to their original UVs before creating a second baking UV set.
        if obj.data.uv_layers:
            original_uv = obj.data.uv_layers.active
            uv_name = 'SurfaceUV'
            original_uv.name = uv_name
            for mat in obj.data.materials:
                if not mat or not mat.use_nodes: continue
                nodes=mat.node_tree.nodes
                uv=nodes.get('Scanned UV') or nodes.new('ShaderNodeUVMap');uv.name='Scanned UV';uv.uv_map=uv_name
                for tex in nodes:
                    if tex.type=='TEX_IMAGE' and not tex.inputs['Vector'].is_linked:
                        mat.node_tree.links.new(uv.outputs['UV'],tex.inputs['Vector'])
    for obj in imported:
        if obj.type=='EMPTY': bpy.data.objects.remove(obj,do_unlink=True)

def surface_texture(mat, asset, scale, axes):
    nodes=mat.node_tree.nodes
    links=mat.node_tree.links
    coords=nodes.new('ShaderNodeTexCoord')
    split=nodes.new('ShaderNodeSeparateXYZ');links.new(coords.outputs['Object'],split.inputs[0])
    vec=nodes.new('ShaderNodeCombineXYZ')
    for i,axis in enumerate(axes):links.new(split.outputs[axis],vec.inputs[i])
    mul=nodes.new('ShaderNodeVectorMath');mul.operation='SCALE';mul.inputs['Scale'].default_value=scale
    links.new(vec.outputs[0],mul.inputs[0])
    texture=nodes.new('ShaderNodeTexImage');texture.image=bpy.data.images.load(str(cache/asset/'color.jpg'),check_existing=True);links.new(mul.outputs[0],texture.inputs[0])
    tint=nodes.new('ShaderNodeMixRGB');tint.blend_type='MULTIPLY';tint.inputs[0].default_value=.75;tint.inputs[1].default_value=mat.diffuse_color
    links.new(texture.outputs[0],tint.inputs[2]);bs=nodes.get('Principled BSDF');links.new(tint.outputs[0],bs.inputs['Base Color'])
    bump=nodes.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.0015;bump.inputs['Strength'].default_value=.22
    links.new(texture.outputs[0],bump.inputs['Height']);links.new(bump.outputs[0],bs.inputs['Normal'])

# Open corner and layered floor. Each board has a small change in grain color.
box('Shadow gap',(0,0,-.20),(6.91,4.96,.23),'plinth',.065)
box('Foundation',(0,0,-.065),(7.02,5.05,.145),'edge',.05)
woodcolors=['ac7951','b8885f','bb895e','b2835b','c39467','b07f58']
for idx,c in enumerate(woodcolors):material('floor'+str(idx),c)
for key in ['oak','walnut',*['floor'+str(i) for i in range(6)]]: surface_texture(materials[key],'oak_wood_planks',.72,('X','Y'))
surface_texture(materials['rug'],'rough_linen',5.5,('X','Y'))
for row in range(18):
    x=-3.45
    while x<3.44:
        end=min(3.45,x+random.uniform(.85,1.95))
        box('Floorboard',((x+end)/2,-2.46+(row+.5)*4.92/18,.018),(end-x-.008,4.92/18-.006,.04),'floor'+str(random.randrange(6)),.003)
        x=end
box('TV wall',(-3.42,0,1.46),(.15,5.02,2.93),'wall',.022)
box('Back wall',(-1.18,2.43,1.48),(4.56,.16,2.98),'sage',.018)
# Window pier, sill and lintel leave an opening onto an illustrated city at dusk.
box('Window sill',(2.22,2.43,.39),(2.32,.16,.8),'sage')
box('Window lintel',(2.22,2.43,2.79),(2.32,.16,.36),'sage')
box('Window end',(3.37,2.43,1.50),(.18,.16,2.98),'sage')
box('Sky',(2.20,2.50,1.72),(2.16,.018,1.78),'sky',0)
for i in range(14):
    ht=random.uniform(.16,.65)
    box('Distant roof',(1.16+i*.154,2.476,.81+ht/2),(.153,.013,ht),'city',0)
for x in [1.14,1.84,2.56,3.28]:box('Window mullion',(x,2.35,1.72),(.043,.10,1.82),'forest',.004)
for z in [.82,1.63,2.60]:box('Window transom',(2.21,2.35,z),(2.19,.10,.045),'forest',.004)
box('Window ledge',(2.21,2.29,.78),(2.30,.30,.073),'oak')
for i in range(10):
    x=1.08+i*.026 if i<5 else 3.10+(i-5)*.03
    orb('Linen curtain',(x,2.24,1.67),(.085,.13,1.99),'linen')
box('Skirting back',(0,2.31,.12),(6.78,.047,.16),'trim')
box('Skirting side',(-3.31,0,.12),(.05,4.88,.16),'trim')
# A real tufted settee keeps the lamp and sight lines at their original positions.
furniture('sofa_02',(-.44,1.55,.045),2.69)
# Tufted woven rug, stripes and tassels.
box('Rug',(-.18,-.53,.058),(3.56,2.15,.045),'rug',.035)
for y in [-1.53,-1.46,.39,.46]:
    box('Rug border',(-.18,y,.084),(3.48,.018,.006),'rugstripe',0)
for i in range(24):
    for x in [-1.99,1.62]:box('Rug tassel',(x,-1.47+i*.081,.049),(.10,.018,.012),'linen',0)
def ellipse(name,x,y,z,dx,dy,h,mat):
    o=cylinder(name,(x,y,z),1,1,h,mat,48);o.scale.x=dx/2;o.scale.y=dy/2;return o
for x,y in [(-.67,-.39),(.29,-.39),(.03,-.85)]:cylinder('Table leg',(x,y,.255),.055,.08,.33,'walnut')
ellipse('Coffee table',-.18,-.55,.445,1.60,.82,.105,'oak')
for i,mat in enumerate(['artred','paper','forest']):
    o=box('Coffee table book',(-.48,-.56,.52+i*.029),(.36,.24,.028),mat,.008);o.rotation_euler.z=-.15+i*.07
ellipse('Bowl',.22,-.54,.55,.26,.26,.07,'cream')
# Low credenza and wall TV face the open corner.
box('TV console',(-3.01,-.48,.38),(.59,2.35,.46),'oak',.045)
for y in [-1.43,.45]:
    for x in [-3.19,-2.84]:cylinder('Console foot',(x,y,.15),.033,.044,.19,'walnut')
for i in range(37): box('Slatted doors',(-2.703,-1.59+i*.061,.38),(.033,.025,.36),'walnut',.003)
box('Television',(-3.278,-.39,1.51),(.095,1.65,.99),'iron',.032)
box('Screen',(-3.217,-.39,1.51),(.018,1.568,.899),'screen',.012)
for z in [.715,.755]:box('Book',(-3.03,-1.18,z),(.28,.36,.04),'paper' if z>.75 else 'forest')
box('Router',(-2.99,.40,.654),(.32,.26,.074),'iron')
for y in [.32,.48]:stem((-3.10,y,.66),(-3.14,y,.94),.009,'iron')
# A matted monochrome landscape print uses the same CC0 arboretum as the garden study.
frame('Ebonised frame',-.43,2.30,1.91,1.53,.91,'iron')
art=box('Photographic print',(-.43,2.242,1.91),(1.30,.008,.70),'paper',0)
photo=material('Garden print','dedacc');art.data.materials[0]=photo
nodes=photo.node_tree.nodes;links=photo.node_tree.links
uv=nodes.new('ShaderNodeTexCoord');split=nodes.new('ShaderNodeSeparateXYZ');links.new(uv.outputs['Generated'],split.inputs[0])
vec=nodes.new('ShaderNodeCombineXYZ');links.new(split.outputs['X'],vec.inputs['X']);links.new(split.outputs['Z'],vec.inputs['Y'])
tex=nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(folder/'entrance'/'garden-print.webp'));links.new(vec.outputs[0],tex.inputs[0]);links.new(tex.outputs[0],nodes.get('Principled BSDF').inputs['Base Color'])
# Floor lamp with a pleated shade next to the sofa.
cylinder('Lamp base',(-2.44,1.48,.09),.20,.19,.08,'brass')
cylinder('Lamp stand',(-2.44,1.48,.84),.022,.022,1.48,'brass')
cylinder('Floor shade',(-2.44,1.48,1.66),.31,.20,.40,'lampshade',40)
for i in range(32):
    ang=i*2*math.pi/32
    stem((-2.44+.31*math.cos(ang),1.48+.31*math.sin(ang),1.46),(-2.44+.20*math.cos(ang),1.48+.20*math.sin(ang),1.86),.004,'linen')
furniture('potted_plant_02',(2.61,1.42,.044),.82,.36)
furniture('potted_plant_02',(-2.99,-1.37,.622),.22,1.87)
furniture('modern_arm_chair_01',(2.04,-1.33,.045),.84,math.radians(159))
# Fan has a short cantilever mounting beam, separate blades have a real axis.
box('Fan bracket',(-.08,1.36,2.96),(.12,2.27,.115),'walnut',.013)
cylinder('Downrod',(-.08,.27,2.79),.028,.028,.29,'iron')
cylinder('Fan motor',(-.08,.27,2.62),.115,.132,.15,'brass')
bpy.ops.object.empty_add(type='PLAIN_AXES',location=(-.08,.27,2.57))
fan=bpy.context.object;fan.name='CeilingFan'
for i in range(3):
    a=i*2*math.pi/3
    blade=orb('Fan blade',(.46*math.cos(a),.46*math.sin(a),0),(.86,.16,.035),'walnut',moving)
    blade.rotation_euler.z=a+.10;blade.parent=fan

def area(name,loc,energy,color,size,aim):
    light=bpy.data.lights.new(name,'AREA');light.energy=energy;light.color=color;light.shape='DISK';light.size=size
    obj=bpy.data.objects.new(name,light);scene.collection.objects.link(obj);obj.location=loc;obj.rotation_euler=(Vector(aim)-obj.location).to_track_quat('-Z','Y').to_euler()
area('Exterior blue light',(1,-4.8,2.65),145,(.48,.62,1),4.8,(-1,.7,.6))
area('Sofa ceiling pool',(-.30,1.05,2.88),140,(1,.68,.42),.48,(-.65,2.35,.71))
area('Console ceiling pool',(-2.47,-.92,2.89),76,(1,.67,.40),.35,(-3.28,-.66,1.42))
area('Window light',(3.9,3.5,5.6),215,(.70,.81,1),3.0,(-1,0,.1))
area('Softbox',(2,-5,7),80,(1,.88,.74),5,(0,0,.5))
area('Skylight',(-4,-1,6),55,(.73,.85,1),4,(0,0,.4))
scene.world=bpy.data.worlds.new('Studio');scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.36,.39,.45,1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value=.17
scene.render.engine='CYCLES';scene.cycles.samples=24;scene.cycles.use_denoising=True
try:
    devices = bpy.context.preferences.addons['cycles'].preferences
    devices.compute_device_type='OPTIX';devices.get_devices()
    if any(d.type=='OPTIX' for d in devices.devices):
        for device in devices.devices: device.use=device.type=='OPTIX'
        scene.cycles.device='GPU'
except TypeError:
    pass
bpy.ops.object.camera_add(location=(8.8,-11.8,8.5))
cam=bpy.context.object;target=Vector((0,0,1.3))
cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO';cam.data.ortho_scale=9.75;scene.camera=cam
scene.render.resolution_x=1024;scene.render.resolution_y=800;scene.render.resolution_percentage=100
scene.render.film_transparent=True;scene.view_settings.view_transform='AgX'
# Flatten the set and bake its indirect light, shadows, materials and highlights.
bpy.ops.object.select_all(action='DESELECT')
for o in static:
    o.select_set(True)
bpy.context.view_layer.objects.active=static[0]
bpy.ops.object.convert(target='MESH');bpy.ops.object.join()
room=bpy.context.object;room.name='LivingRoom'
room.data.uv_layers.new(name='BakedUV')
room.data.uv_layers.active=room.data.uv_layers['BakedUV']
room.data.uv_layers.active.active_render=True
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(65),island_margin=.002)
bpy.ops.object.mode_set(mode='OBJECT')
atlas=bpy.data.images.new('Room lighting',2048,2048,alpha=False)
for mat in set(room.data.materials):
    node=mat.node_tree.nodes.new('ShaderNodeTexImage');node.image=atlas;mat.node_tree.nodes.active=node
scene.cycles.samples=48;scene.render.bake.margin=6;scene.render.bake.use_pass_direct=True;scene.render.bake.use_pass_indirect=True
# The three maps share exactly the same geometry and UVs. The browser blends
# real light transport, including reflected light, rather than dimming a lit photo.
ceiling = [(bpy.data.lights[n], bpy.data.lights[n].energy) for n in ['Sofa ceiling pool','Console ceiling pool']]
area('Reading lamp',(-2.44,1.48,1.40),85,(1,.55,.22),.28,(-1.0,1.5,.55))
lamp = bpy.data.lights['Reading lamp']
for mode in ['mains','lamp','dusk']:
    for light, power in ceiling: light.energy = power if mode == 'mains' else 0
    lamp.energy = 85 if mode == 'lamp' else 0
    bpy.ops.object.bake(type='COMBINED')
    atlas.filepath_raw=str(folder/('room-'+mode+'.jpg'));atlas.file_format='JPEG';atlas.save()
    print('Baked lighting:', mode, flush=True)
# Preserve an editable source with the original furniture maps, not just the bake.
source = folder.parents[1]/'design'/'nexus-room-lighting.blend'
bpy.ops.wm.save_as_mainfile(filepath=str(source))
unlit=bpy.data.materials.new('Baked interior');unlit.use_nodes=True
nodes=unlit.node_tree.nodes;nodes.clear()
tex=nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(folder/'room-dusk.jpg'));emit=nodes.new('ShaderNodeEmission');out=nodes.new('ShaderNodeOutputMaterial')
unlit.node_tree.links.new(tex.outputs['Color'],emit.inputs['Color']);unlit.node_tree.links.new(emit.outputs[0],out.inputs['Surface'])
for layer in list(room.data.uv_layers):
    if layer.name!='BakedUV': room.data.uv_layers.remove(layer)
room.data.materials.clear();room.data.materials.append(unlit)
for poly in room.data.polygons:poly.material_index=0
bpy.ops.object.select_all(action='DESELECT')
for obj in [room,fan,*moving]:obj.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(folder/'living-room.glb'),export_format='GLB',use_selection=True,export_materials='EXPORT',export_texcoords=True,export_normals=True,export_animations=False)
