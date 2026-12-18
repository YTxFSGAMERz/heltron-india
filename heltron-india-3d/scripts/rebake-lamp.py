"""Refresh only the lamp light map from the editable Cycles source."""
import bpy
from pathlib import Path
from mathutils import Vector
root = Path(__file__).resolve().parents[1]
bpy.ops.wm.open_mainfile(filepath=str(root/'design/nexus-room-lighting.blend'))
scene = bpy.context.scene
lamp = bpy.data.objects['Reading lamp']
lamp.location = (-2.44,1.48,1.40)
lamp.rotation_euler = (Vector((-1.0,1.5,.55))-lamp.location).to_track_quat('-Z','Y').to_euler()
lamp.data.energy = 85
bpy.ops.object.select_all(action='DESELECT')
room = bpy.data.objects['LivingRoom']
room.select_set(True)
bpy.context.view_layer.objects.active = room
bpy.ops.object.bake(type='COMBINED')
atlas = bpy.data.images['Room lighting']
atlas.filepath_raw = str(root/'public/finder/room-lamp.jpg')
atlas.file_format = 'JPEG'
atlas.save()
bpy.ops.wm.save_as_mainfile(filepath=str(root/'design/nexus-room-lighting.blend'))
print('Lamp bounce baked below the shade, without a sealed shade occluder.')
