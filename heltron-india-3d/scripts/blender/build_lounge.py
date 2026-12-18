"""Build an offline static light field for the same room seen from the garden.
The shell lives in design/nexus-room-lighting.blend. Do not overwrite that source.
Store the first lamp's share of incident light in a separate scalar for packing.
"""

import sys, math
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from assembly import *
from lounge_details import fit_boards, furnish
import numpy as np

design = ROOT / "design"
with bpy.data.libraries.load(str(design / "nexus-room-lighting.blend"), link=False) as (_, data):
    data.objects = ["LivingRoom"]
room = data.objects[0]
scene.collection.objects.link(room)
bpy.context.view_layer.update()
mesh = room.data
# Restore the linked maps from the project's own CC0 texture directory.
for image in bpy.data.images:
    if image.packed_file:
        continue
    source = {
        "color.jpg": design / "surfaces/oak_wood_planks.jpg",
        "color.jpg.001": design / "surfaces/rough_linen.jpg",
        "garden-print.webp": ROOT / "public/finder/entrance/garden-print.webp",
    }.get(image.name)
    if source:
        image.filepath = str(source)
        image.reload()
        assert image.size[0] > 0, source
for mat in mesh.materials:
    for tex in list(mat.node_tree.nodes):
        if tex.type == "TEX_IMAGE" and tex.image and tex.image.name == "Room lighting":
            mat.node_tree.nodes.remove(tex)
    # The old orange floor bounced colour through the entire light field.
    # Give the oak a more neutral oil finish before computing indirect light.
    if mat.name.startswith("floor") or mat.name == "oak":
        bs = mat.node_tree.nodes.get("Principled BSDF")
        tint = mat.node_tree.nodes.new("ShaderNodeMixRGB")
        tint.blend_type = "MULTIPLY"
        tint.inputs[0].default_value = 1.0
        tint.inputs[2].default_value = (0.70, 0.84, 0.98, 1)
        colour = bs.inputs["Base Color"]
        mat.node_tree.links.new(colour.links[0].from_socket, tint.inputs[1])
        mat.node_tree.links.new(tint.outputs[0], colour)
        bs.inputs["Roughness"].default_value = 0.42
# The source scans devote 118,228 faces to two flowerpots. Turn two ceramic
# vessels around their centres instead. The leaves keep their original scans.
bm = bmesh.new()
bm.from_mesh(mesh)
remove = []
for f in bm.faces:
    name = mesh.materials[f.material_index].name
    if "potted_plant_02_pot" in name or name in ("lampshade", "cream"):
        remove.append(f)
    elif name == "linen":
        c = room.matrix_world @ f.calc_center_median()
        if c.x < -2.05 and c.y > 1.03 and c.z > 1.38:
            remove.append(f)
bmesh.ops.delete(bm, geom=remove, context="FACES")
fit_boards(room, bm)
furnish(room, bm)
clay = material("Turned earthenware", "744531", 0.52)
mesh.materials.append(clay)
for x, y, z, r, h in [(2.698, 1.339, 0.044, 0.271, 0.398), (-2.966, -1.3475, 0.622, 0.073, 0.107)]:
    profile = [
        (0.05, 0),
        (0.59, 0),
        (0.64, 0.022),
        (0.64, 0.065),
        (0.74, 0.115),
        (0.92, 0.34),
        (0.98, 0.50),
        (0.97, 0.65),
        (0.86, 0.90),
        (0.85, 0.942),
        (0.91, 0.952),
        (0.91, 0.99),
        (0.89, 1),
        (0.81, 1),
        (0.78, 0.967),
        (0.78, 0.91),
        (0.72, 0.86),
        (0.06, 0.86),
    ]
    last = None
    for rad, up in profile:
        ring = []
        for i in range(28):
            a = (i / 28) * math.tau
            p = Vector((x + r * rad * math.cos(a), y + r * rad * math.sin(a), z + up * h))
            ring.append(bm.verts.new(room.matrix_world.inverted() @ p))
        if last:
            for i in range(28):
                f = bm.faces.new((last[i - 1], last[i], ring[i], ring[i - 1]))
                f.material_index = len(mesh.materials) - 1
                f.smooth = True
        last = ring
bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
bm.to_mesh(mesh)
bm.free()
mesh.update()
# All stationary materials share one light atlas. New charts use the space
# saved on the flowerpots for the walls, rug and seating.
select([room])
mesh.uv_layers.active = mesh.uv_layers["BakedUV"]
mesh.uv_layers.active.active_render = True
bpy.ops.object.mode_set(mode="EDIT")
bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.0012, area_weight=0.12)
bpy.ops.object.mode_set(mode="OBJECT")
print("New lightfield topology", len(mesh.polygons), "faces", flush=True)
# The ceiling is a separate live mesh. This matte bounce surface is only used
# for indirect transport and isn't part of any exported moving layer.
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 3.04))
ceiling = bpy.context.object
ceiling.dimensions = (7.45, 5.7, 0.1)
ceiling.data.materials.append(material("Oak bounce", "725644", 0.82))


def soft(key, pos, aim, size, watts, color):
    area(key, watts, pos, aim, size, color)
    return bpy.data.lights[key]


bg.inputs[0].default_value = (0.265, 0.38, 0.68, 1)
bg.inputs[1].default_value = 0.14
soft("Window at blue hour", (0.6, -4.9, 2.11), (-0.4, 0.69, 0.64), 4.65, 162, (0.37, 0.55, 1.0))
soft("Window return", (4.75, -1.12, 2.11), (0.12, 0.05, 1.39), 2.70, 62, (0.40, 0.62, 1.0))
warm = (1.0, 0.669, 0.419)
# Main T-shaped pools include specular highlights on the tufted sofa.
circuit = [
    soft("Reading pool", (-0.60, 1.05, 2.86), (-0.52, 1.70, 0.68), 0.76, 81, warm),
    soft("Screen wash", (-2.26, -0.69, 2.89), (-3.31, -0.68, 1.35), 0.76, 41, (1, 0.71, 0.465)),
    soft("Centre pool", (0.77, -1.67, 2.88), (-0.21, -0.35, 0.1), 0.78, 51, (1, 0.676, 0.427)),
    soft("Leather rim", (1.42, 1.86, 2.62), (0.22, 1.38, 0.76), 0.42, 33, (1, 0.715, 0.478)),
    soft("Leaf accent", (2.64, 1.68, 2.91), (2.65, 1.43, 0.3), 0.36, 38, warm),
]
soft("Brass floor lamp", (-2.44, 1.48, 1.435), (-1.12, 1.06, 0.29), 0.26, 38, (1.0, 0.548, 0.217))
soft("Shade bounce", (-2.44, 1.48, 1.80), (-2.77, 2.25, 2.41), 0.40, 18, (1.0, 0.601, 0.279))
soft("Wall spill", (-2.46, 1.48, 1.64), (-3.33, 1.83, 1.57), 0.44, 13, (1.0, 0.525, 0.227))
size = int(os.environ.get("HELTRON_LIGHTFIELD_RES", "2048"))
scene.cycles.samples = int(os.environ.get("HELTRON_LIGHTFIELD_SAMPLES", "128"))
print("Cycles light field", size, scene.cycles.device, flush=True)
scene.cycles.max_bounces = 5
scene.cycles.diffuse_bounces = 3
scene.cycles.glossy_bounces = 2
scene.render.bake.margin = 5
scene.render.bake.use_pass_direct = True
scene.render.bake.use_pass_indirect = True
scene.render.bake.use_clear = True
atlas = bpy.data.images.new("Baked static diffuse", size, size, alpha=False)
for mat in set(mesh.materials):
    n = mat.node_tree.nodes.new("ShaderNodeTexImage")
    n.image = atlas
    mat.node_tree.nodes.active = n
select([room])
results = []
for mode in ["mains", "lamp"]:
    if mode == "lamp":
        for light in circuit:
            light.energy = 0
    print("Light transport", mode, scene.cycles.samples, flush=True)
    bpy.ops.object.bake(type="COMBINED", margin=5)
    atlas.filepath_raw = str(RAW / ("lounge-" + mode + ".png"))
    atlas.file_format = "PNG"
    atlas.save()
    image = np.empty(size * size * 4, dtype=np.float32)
    atlas.pixels.foreach_get(image)
    results.append(image.reshape(-1, 4)[:, :3] @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32))
# A downsampled scalar contribution is sufficient for two independently lit
# circuits. The main colour and this ratio will occupy one RGBA texture.
ratio = np.sqrt(np.clip(results[1] / np.maximum(0.001, results[0]), 0.012, 1))
(RAW / "lounge-lamp.bin").write_bytes((ratio.reshape(size, size)[::-1] * 255).astype("uint8").tobytes())
# Keep the original upholstery scan on its own UV set. Its dimples and
# seams can catch the window as the eye moves. Both objects share the same
# light atlas, so the dynamic lamp and grid cut still match at their seam.
leather = room.copy()
leather.name = "Tufted_hide"
leather.data = mesh.copy()
sofa = mesh.materials.find("sofa_02")
assert sofa >= 0
normal = next(n.image for n in mesh.materials[sofa].node_tree.nodes
              if n.type == "TEX_IMAGE" and n.image and "nor_gl" in n.image.name)
normal.colorspace_settings.name = "Non-Color"
normal.scale(640, 640)
normal.file_format = "PNG"
normal.filepath_raw = str(RAW / "leather-normal.png")
normal.save()
for item in (room, leather):
    data = item.data
    bm = bmesh.new()
    bm.from_mesh(data)
    remove = [f for f in bm.faces if (f.material_index == sofa) != (item == leather)]
    bmesh.ops.delete(bm, geom=remove, context="FACES")
    bm.to_mesh(data)
    bm.free()
    for layer in list(data.uv_layers):
        if layer.name != "BakedUV" and not (item == leather and layer.name == "SurfaceUV"):
            data.uv_layers.remove(layer)
    data.uv_layers.active = data.uv_layers["BakedUV"]
    data.uv_layers.active.active_render = True
    data.materials.clear()
    for f in data.polygons:
        f.material_index = 0
    data.update()
bpy.data.libraries.write(str(RAW / "lounge.blend"), {room, leather}, compress=True)
print("Wrote lounge lightfield and relative lamp transfer", size, flush=True)
