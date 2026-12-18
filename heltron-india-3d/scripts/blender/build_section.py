"""Build the orbit geometry from the same meshes as the locked Cycles shot.

Only the first cell of each moving part is exported. glTF instance matrices
trim the plate heights in the browser without stretching the grid pitch.
"""

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import render_section as shot
from assembly import bpy, export, hygiene, node, occlusion, parts

key = "section_" + shot.pack.key
sheet, border, panel, rails, horizontal, sill = shot.layers[0]
rung = horizontal[0][0]
dynamic = {
    sheet: "membrane",
    border: "lip",
    panel: "negative",
    rails: "uprights",
    rung: "rungs",
    sill: "edge",
}
all_plates = set()
for paper, cap, plate, ribs, rows, rim in shot.layers:
    all_plates.update([paper, cap, plate, ribs, rim, *(r for r, _ in rows)])
objects = list(shot.pack.groups)
objects.append(bpy.data.objects["Original wordmark"])
for part in parts:
    ob = part.ob
    if part in all_plates and part not in dynamic:
        continue
    # The renderer uses Array modifiers. Ship the templates and glTF
    # EXT_mesh_gpu_instancing transforms instead of duplicate triangles.
    ob.modifiers.clear()
    if part in dynamic:
        move = dynamic[part]
        ob.name = "Step_" + move
        ob["step"] = move
        arrays = [[6, shot.pitch, 0, 0]]
        if part is rung:
            arrays.append([13, 0, shot.length / 12, 0])
        ob["arrays"] = json.dumps(arrays)
        # Isolate the moving parts from the other objects during AO.
        carrier = node("Section_" + move, parent=ob.parent)
        ob.parent = carrier
        objects.append(carrier)
    objects.append(ob)

# Do not export a Cycles-only procedural bump as a glTF normal texture.
for mat in (shot.oxide, shot.boots, shot.lead):
    links = mat.node_tree.links
    for wire in list(mat.node_tree.nodes["Principled BSDF"].inputs["Normal"].links):
        links.remove(wire)
shot.ink.surface_render_method = "BLENDED"
hygiene(objects)
occlusion(key, objects, size=384)
export(key, objects)
