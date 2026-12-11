"""Build the meshes used for instanced garden foliage. Run after fetch-lookdev.py."""
import bpy
import os
from pathlib import Path

cache=Path(os.environ.get("HELTRON_ART_CACHE",Path.home()/".cache"/"heltron-art"))
folder=Path(__file__).resolve().parents[1]/'public/finder/entrance'
bpy.ops.wm.read_factory_settings(use_empty=True)
for name,keep in [('shrub_02',{'shrub_02_a','shrub_02_c'}),('grass_bermuda_01',{'grass_bermuda_01_medium_c'})]:
    bpy.ops.import_scene.gltf(filepath=str(cache/name/(name+'.gltf')))
    for ob in list(bpy.context.selected_objects):
        if ob.type!='MESH' or ob.name not in keep: bpy.data.objects.remove(ob,do_unlink=True);continue
        ob.location=(0,0,0)
        for mat in ob.data.materials:
            bs=mat.node_tree.nodes.get('Principled BSDF')
            for socket in ['Normal','Metallic','Roughness']:
                for link in list(bs.inputs[socket].links):mat.node_tree.links.remove(link)
            bs.inputs['Metallic'].default_value=0;bs.inputs['Roughness'].default_value=.92
        if name=='shrub_02':
            mod=ob.modifiers.new('Outdoor LOD','DECIMATE');mod.ratio=.25
bpy.ops.export_scene.gltf(filepath=str(folder/'border-plants.glb'),export_format='GLB',export_apply=True)
