"""Continuous garden, glazed threshold, lounge and utility bay.
Reuse the original Blender set and its UVs. No photographic surfaces on the camera.
"""

import sys, math, random
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from assembly import *
import architecture  # noqa: F401  Creates the garden and entrance meshes in this scene.

base = ROOT / "public" / "finder"
entrance = base / "entrance"
scene.name = "After dusk"
rng = random.Random(971)
shell = node("Architecture")
garden = node("Garden")
pivot = node("Hinged_glass_door", at=(1.842, -2.612, 0))
glazing = node("Glazing")


def add_map(mat, source, size):
    tex = texture(mat, source)
    tex.image.scale(*size)
    tex.image.filepath_raw = str(RAW / (source.stem + ".png"))
    tex.image.file_format = "PNG"
    tex.image.save()
    return tex


for ob in list(scene.objects):
    if ob.type != "MESH":
        continue
    m = ob.data.materials[0]
    kind = m.name
    ob.parent = garden if ob.name.startswith("Garden") else glazing if kind == "Glass" else shell
    if ob.name.startswith("Door__"):
        ob.parent = pivot
        ob.data.transform(Matrix.Translation(-Vector(pivot.location)))
    if kind in ("Timber", "Soffit", "Limestone", "Lawn", "Stone", "Sidelight"):
        step = {"Timber": 2.2, "Lawn": 2.95, "Soffit": 1.96}.get(kind, 1.4)
        mesh = ob.data
        uv = mesh.uv_layers.new(name="Architectural")
        for poly in mesh.polygons:
            for li in poly.loop_indices:
                v = mesh.vertices[mesh.loops[li].vertex_index].co
                x = v.y if abs(poly.normal.x) > 0.7 else v.x
                y = v.y if abs(poly.normal.z) > 0.6 else v.z
                uv.data[li].uv = (
                    (x / step, y / step)
                    if kind != "Sidelight"
                    else ((v.x + 6.97) / 2.18, (v.z - 1.185) / 0.67)
                )
        if not any(n.type == "TEX_IMAGE" for n in m.node_tree.nodes):
            src = {
                "Lawn": "grass",
                "Timber": "joinery",
                "Soffit": "joinery",
                "Sidelight": "kitchen-window",
            }.get(kind, "limestone")
            tex = add_map(
                m,
                entrance / (src + ".webp"),
                (252, 84) if kind == "Sidelight" else (512, 512) if kind == "Lawn" else (384, 384),
            )
            if kind == "Sidelight":
                bs = m.node_tree.nodes.get("Principled BSDF")
                m.node_tree.links.new(tex.outputs["Color"], bs.inputs["Emission Color"])
                bs.inputs["Emission Strength"].default_value = 1.18
    if kind == "Glass":
        bs = m.node_tree.nodes.get("Principled BSDF")
        bs.inputs["Alpha"].default_value = 0.085
        m.surface_render_method = "BLENDED"


# Reuse the editable lounge, real furniture geometry and static light transport in
# the same coordinate frame as the new door. The fan and all appliances remain live.
def source_object(blend, name):
    with bpy.data.libraries.load(str(ROOT / "design" / blend), link=False) as (src, dst):
        if name not in src.objects:
            raise RuntimeError((blend, name, src.objects[:8]))
        dst.objects = [name]
    ob = dst.objects[0]
    scene.collection.objects.link(ob)
    bpy.context.view_layer.update()
    return ob


room = node("Lounge")
interior = source_object(RAW / "lounge.blend", "LivingRoom")
interior.parent = room
mesh = interior.data
for layer in list(mesh.uv_layers):
    if layer.name != "BakedUV":
        mesh.uv_layers.remove(layer)
assert len(mesh.uv_layers) == 1
m = material("Lounge_lightfield", "11151a", 0.84)
tex = texture(m, RAW / "lounge-mains.png")
bs = m.node_tree.nodes.get("Principled BSDF")
m.node_tree.links.remove(bs.inputs["Base Color"].links[0])
bs.inputs["Base Color"].default_value = (0.004, 0.004, 0.005, 1)
m.node_tree.links.new(tex.outputs["Color"], bs.inputs["Emission Color"])
bs.inputs["Emission Strength"].default_value = 0.78
mesh.materials.clear()
mesh.materials.append(m)
for p in mesh.polygons:
    p.material_index = 0

# The leather's diffuse transport is already in the lounge atlas. Add just
# the tangent-space scan for view-dependent specular highlights. Explicit UV
# names matter here because the scanned and baked islands are unrelated.
seat = source_object(RAW / "lounge.blend", "Tufted_hide")
seat.parent = room
hide = material("Oiled_leather", "160e0a", 0.46)
seat.data.materials.append(hide)
cover = hide.node_tree
leather_bs = cover.nodes.get("Principled BSDF")
diffuse = cover.nodes.new("ShaderNodeTexImage")
diffuse.image = tex.image
field = cover.nodes.new("ShaderNodeUVMap")
field.uv_map = "BakedUV"
cover.links.new(field.outputs["UV"], diffuse.inputs["Vector"])
cover.links.new(diffuse.outputs["Color"], leather_bs.inputs["Emission Color"])
leather_bs.inputs["Emission Strength"].default_value = 0.79
grain = cover.nodes.new("ShaderNodeTexImage")
grain.image = bpy.data.images.load(str(RAW / "leather-normal.png"), check_existing=True)
grain.image.colorspace_settings.name = "Non-Color"
scanned = cover.nodes.new("ShaderNodeUVMap")
scanned.uv_map = "SurfaceUV"
cover.links.new(scanned.outputs["UV"], grain.inputs["Vector"])
normal = cover.nodes.new("ShaderNodeNormalMap")
normal.uv_map = "SurfaceUV"
normal.inputs["Strength"].default_value = 0.85
cover.links.new(grain.outputs["Color"], normal.inputs["Color"])
cover.links.new(normal.outputs["Normal"], leather_bs.inputs["Normal"])


def simplify(ob, amount):
    select([ob])
    mod = ob.modifiers.new("Streamed detail", "DECIMATE")
    mod.ratio = amount
    mod.use_collapse_triangulate = True
    bpy.ops.object.modifier_apply(modifier=mod.name)


print("Architecture and original furnishings linked", flush=True)

# Use the packed CC0 tree from the previous source. One stem with complete PBR
# bark and masked leaf geometry, reused across the site through EXT instancing.
tree = source_object("nexus-dusk-house.blend", "Mesh_0.001")
tf = tree.matrix_world.copy()
tree.parent = None
tree.matrix_world = Matrix.Identity(4)
tree.data.transform(tf)
pts = [v.co for v in tree.data.vertices]
lo = Vector([min(p[i] for p in pts) for i in range(3)])
hi = Vector([max(p[i] for p in pts) for i in range(3)])
# Keep each instance on its roots. The scan's canopy centre is over two
# metres from the bole at this scale, which can put the bole behind a wall.
foot = [v for v in pts if v.z - lo.z < (hi.z - lo.z) * 0.026]
centre = Vector(
    (
        (min(v.x for v in foot) + max(v.x for v in foot)) * 0.5,
        (min(v.y for v in foot) + max(v.y for v in foot)) * 0.5,
        lo.z,
    )
)
tree.data.transform(Matrix.Scale(1 / (hi.z - lo.z), 4) @ Matrix.Translation(-centre))
tree.name = "Grove"
tree.parent = garden
tree.data.validate(clean_customdata=True)
tree_slots = []
for m in tree.data.materials:
    bs = m.node_tree.nodes.get("Principled BSDF")
    if not bs:
        continue
    bs.inputs["Roughness"].default_value = 0.87
    for tex in m.node_tree.nodes:
        if tex.type != "TEX_IMAGE" or not tex.image:
            continue
        img = tex.image
        if img.name in tree_slots:
            continue
        tree_slots.append(img.name)
        sz = 448 if "leaves" in img.name else 256
        img.scale(sz, sz)
        img.filepath_raw = str(RAW / (img.name + ".png"))
        img.file_format = "PNG"
        img.save()
        if "leaves" in img.name:
            # The old compressed atlas discarded alpha. Restore a cutout
            # using the CC0 scan's black matte, including its fine stems.
            import numpy as np

            rgba_data = np.empty(sz * sz * 4, dtype=np.float32)
            img.pixels.foreach_get(rgba_data)
            data = rgba_data.reshape(-1, 4)
            data[:, 3] = np.clip((data[:, 1] - 0.05) / 0.16, 0, 1)
            cutout = bpy.data.images.new("Garden_leaves", sz, sz, alpha=True)
            cutout.pixels.foreach_set(data.flatten())
            cutout.filepath_raw = str(RAW / "Garden_leaves.png")
            cutout.file_format = "PNG"
            cutout.save()
            tex.image = cutout
            m.node_tree.links.new(tex.outputs["Alpha"], bs.inputs["Alpha"])
            m.surface_render_method = "DITHERED"
# Keep the central tree at full silhouette detail. Repeating the same dense
# canopy at nine distances cost 465k triangles before the LOD pass.
from garden import perimeter, crown

distant = perimeter(garden)
simplify(tree, 0.51)
for stem in (tree,):
    bm = bmesh.new()
    bm.from_mesh(stem.data)
    # Collapsing fine twigs can create a triangular spur. Filter those on
    # the branch and foliage primitives, preserving the main fork and roots.
    broken = [
        f
        for f in bm.faces
        if f.material_index in (0, 1)
        and (
            f.calc_area() < 1e-11
            or max(e.calc_length() for e in f.edges) > (0.062 if f.material_index == 0 else 0.051)
            or f.calc_area() > (0.000239 if f.material_index == 0 else 0.00012)
        )
    ]
    bmesh.ops.delete(bm, geom=broken, context="FACES")
    bm.to_mesh(stem.data)
    bm.free()
    stem.data.validate(clean_customdata=True)

trees = [
    (-4.34, 3.49, 8.83, 0.54),
    (5.6, -3.3, 6.33, 2.1),
    (-9.65, -2.7, 8.4, -0.8),
    (-11, -8, 8.2, 1.3),
    (8.6, -6.0, 6.85, -1.2),
    (0.49, -7.42, 8.22, 1.63),
    (3.45, -9.15, 7.49, 0.14),
    (-10.1, 2, 7.3, -0.44),
    (8.93, 4.51, 8.92, 0.51),
    (6.5, -4.7, 8.3, 0.4),
    (-6.0, -6.75, 8.5, 0.2),
]


def tree_scale(stem, h):
    width = 1.28 if stem == tree else 1.12
    return [h * width, h, h * width]


crown(garden, tree, trees[0], tree_scale(tree, trees[0][2]))
for stem, placements in ((tree, trees[:1]), (distant, trees[1:])):
    stem["instances"] = json.dumps(
        {
            "TRANSLATION": [[x, -0.125, z] for x, z, h, a in placements],
            "ROTATION": [[0, sin(a / 2), 0, cos(a / 2)] for x, z, h, a in placements],
            "SCALE": [tree_scale(stem, h) for x, z, h, a in placements],
        }
    )
print("Garden mesh, tree instances", len(trees), flush=True)

graphite = material("Charcoal polymer", "292a29", 0.39)
brass = material("Brushed brass", "b79862", 0.32, 0.72)
brushed = material("Aluminium • satin", "b3b7bd", 0.39, 0.74)
wood = material("Jacaranda", "754630", 0.62)
white = material("Polymer • utility", "e3ded4", 0.38)
on = material("Warm diffuser", "ffeece", 0.74, 0, 1, 0.96)
teal = material("Router_lights", "32dda9", 0.38, 0, 1, 2)
lcd = material("Inverter_status", "50edbc", 0.38, 0, 1, 1.3)
emit = material("Evening_screen", "3d719a", 0.33, 0, 1, 1.15)
lamp = node("Lamp", parent=room, at=(-2.44, 1.48, 1.66))
Part(lamp, on, "Linen_diffuser").cylinder((0, 0, 0), 0.316, 0.406, 60, top=0.206)
trim = Part(lamp, brass, "Pleated_trim")
for z, r in [(-0.202, 0.317), (0.202, 0.207)]:
    trim.tube((0, 0, z), r, r - 0.007, 0.009, 60)
fan = node("CeilingFan", parent=room, at=(-0.08, 0.27, 2.565))
blades = Part(fan, wood, "Three_walnut_blades")
hub = Part(fan, brass, "Fan_hub")
hub.cylinder((0, 0, 0.009), 0.124, 0.077, 48, top=0.106)
hub.cylinder((0, 0, -0.042), 0.102, 0.027, 48, top=0.124)
hub.tube((0, 0, -0.057), 0.089, 0.078, 0.009, 48)
hub.cylinder((0, 0, -0.059), 0.017, 0.012, 24)
for i in range(3):
    a = i * math.tau / 3
    # Glued walnut blades widen toward the swept, rounded tip. A slim
    # bronze bracket is bolted onto the underside of each blade.
    for r0, r1, w0, w1 in [
        (0.124, 0.197, 0.034, 0.069),
        (0.197, 0.710, 0.069, 0.085),
        (0.710, 0.749, 0.085, 0.059),
    ]:
        rim = []
        for r, w in ((r0, -w0), (r0, w0), (r1, w1), (r1, -w1)):
            yaw = w + 0.061 * r * r
            rim.append(Vector((r * cos(a) - yaw * sin(a), r * sin(a) + yaw * cos(a), w * 0.15)))
        vv = [blades.bm.verts.new(co + Vector((0, 0, d))) for d in (-0.008, 0.008) for co in rim]
        for face_indices in [
            (0, 1, 2, 3),
            (7, 6, 5, 4),
            (0, 4, 5, 1),
            (1, 5, 6, 2),
            (2, 6, 7, 3),
            (3, 7, 4, 0),
        ]:
            blades.bm.faces.new(tuple(vv[q] for q in face_indices))
    hub.box((0.15 * cos(a), 0.15 * sin(a), -0.014), (0.164, 0.054, 0.011), 0.004, (a, "Z"))
    for r in (0.17, 0.210):
        hub.cylinder((r * cos(a), r * sin(a), -0.021), 0.007, 0.005, 10)
tv = node("Television", parent=room, at=(-3.204, -0.39, 1.51))
face(
    "TV_display",
    emit,
    [(0, -0.782, -0.442), (0, 0.782, -0.442), (0, 0.782, 0.442), (0, -0.782, 0.442)],
    tv,
)
router = node("Router", parent=room, at=(-2.819, 0.4, 0.655))
Part(router, teal, "Network_LEDs").box((0, 0, 0), (0.011, 0.083, 0.009), 0.003)
book = node("Laptop", parent=room, at=(-0.106, -0.63, 0.507))
laptop = Part(book, brushed, "Notebook")
laptop.box((0, 0, 0), (0.34, 0.23, 0.012), 0.005).box(
    (0, 0.12, 0.109), (0.345, 0.012, 0.222), 0.005, (-0.19, "X")
)
keys = Part(book, graphite, "Keyboard")
for i in range(5):
    for j in range(14):
        if i == 0 and 3 < j < 10:
            continue
        keys.box(
            ((j - 6.5) * 0.0205, 0.014 + i * 0.019, 0.009), (0.018, 0.016, 0.004), 0.0007, segments=1
        )
keys.box((-0.001, 0.014, 0.009), (0.121, 0.016, 0.004), 0.001, segments=1)
keys.box((0, -0.068, 0.006), (0.103, 0.058, 0.001), 0.00032)
# The approved dusk reference appears on the physical television screen.
tvTexture = add_map(emit, entrance / "garden-at-dusk.webp", (512, 320))
shader = emit.node_tree.nodes.get("Principled BSDF")
emit.node_tree.links.new(tvTexture.outputs["Color"], shader.inputs["Emission Color"])
shader.inputs["Emission Strength"].default_value = 0.93
art = material("Gallery print", "efe6da", 0.9, 0, 1, 0.66)
painting = add_map(art, entrance / "garden-print.webp", (380, 204))
art.node_tree.links.new(
    painting.outputs["Color"], art.node_tree.nodes.get("Principled BSDF").inputs["Emission Color"]
)
face(
    "Garden_study",
    art,
    [(-1.08, 2.235, 1.56), (0.22, 2.235, 1.56), (0.22, 2.235, 2.26), (-1.08, 2.235, 2.26)],
    room,
)

face(
    "Laptop_display",
    emit,
    [(-0.158, 0.095, 0.016), (0.158, 0.095, 0.016), (0.158, 0.131, 0.202), (-0.158, 0.131, 0.202)],
    book,
)
inverter = node("Inverter", at=(3.21, 0.72, 1.194))
cabinet = Part(inverter, white, "Inverter_cabinet")
cabinet.box((0, 0, 0), (0.214, 0.551, 0.307), 0.031, segments=5)
Part(inverter, graphite, "Control_bezel").box((-0.105, 0, 0.011), (0.024, 0.465, 0.218), 0.011)
Part(inverter, lcd, "Backup_display").box((-0.119, 0.041, 0.03), (0.009, 0.137, 0.071), 0.003)
Part(inverter, brushed, "Power_key").cylinder((-0.122, -0.112, 0.019), 0.033, 0.017, 32, "X")
Part(inverter, graphite, "Cooling_fins", [(13, 0, 0.027, 0)]).box(
    (0, -0.161, 0.154), (0.139, 0.007, 0.004), 0.001
)
bay = node("Utility_bay")
Part(bay, wood, "Utility_panel").box((3.392, 0.72, 1.48), (0.078, 1.43, 2.96), 0.018)
Part(bay, graphite, "Utility_reveals", [(22, 0, 0.063, 0)]).box(
    (3.348, 0.063, 1.52), (0.015, 0.01, 2.86), 0.004
)
shelf = Part(bay, graphite, "Plinth")
shelf.box((3.087, 0.72, 0.245), (0.546, 0.891, 0.432), 0.016)
Part(bay, brushed, "Plinth_cap").box((3.087, 0.72, 0.47), (0.568, 0.927, 0.033), 0.009)
cable = Part(bay, brass, "Wall_conduit")
cable.cylinder((3.325, 0.72, 2.14), 0.012, 1.57, 14)
cable.cylinder((0, 0.72, 2.924), 0.012, 6.64, 16, "X")
cable.cylinder((-3.318, 0.72, 2.38), 0.012, 1.09, 12)
cable.cylinder((-3.318, 0.48, 1.845), 0.012, 0.48, 12, "Y")
# Braided conduits to the terminals are formed in local coordinates in
# the player so their free ends sit on the selected model's terminal height.
ports = Part(inverter, graphite, "Cable_grommets")
for side in (-1, 1):
    ports.cylinder((-0.048, side * 0.158, -0.154), 0.018, 0.013, 20)
for j in range(15):
    for side in (-1, 1):
        ports.box((0.009, side * 0.275, -0.10 + 0.014 * j), (0.12, 0.004, 0.004), 0.0012)
for x in (-0.136, 0.13):
    for z in (-0.065, -0.093):
        ports.box((-0.126, x, z), (0.008, 0.044, 0.01), 0.004)
# Brushed bevels and a flush white maker's mark, sourced from the genuine wordmark.
mark = material("Maker plate", "f1f4f6", 0.38, 0, 1, 0.45)
logo = add_map(mark, base / "heltron-wordmark.png", (212, 40))
mark_bs = mark.node_tree.nodes.get("Principled BSDF")
mark.node_tree.links.new(logo.outputs["Alpha"], mark_bs.inputs["Alpha"])
mark.node_tree.links.new(logo.outputs["Color"], mark_bs.inputs["Emission Color"])
mark.surface_render_method = "DITHERED"
face(
    "Maker_mark",
    mark,
    [(-0.118, 0.180, -0.044), (-0.118, 0.063, -0.044), (-0.118, 0.063, -0.022), (-0.118, 0.18, -0.022)],
    inverter,
)
# A shallow planted bed gives the garden scale. Curved blades are real mesh geometry.
sprigs = Part(garden, material("Dwarf_lily", "486239", 0.87), "Liriope")
for n in range(26):
    a = rng.random() * math.tau
    d = Vector((cos(a), sin(a), 0))
    w = Vector((-sin(a), cos(a), 0)) * 0.017
    v = [
        Vector((0, 0, 0)),
        d * 0.06 + Vector((0, 0, 0.16)),
        d * 0.12 + Vector((0, 0, 0.29)),
        d * 0.22 + Vector((0, 0, rng.uniform(0.18, 0.41))),
    ]
    for j in range(3):
        sprigs.bm.faces.new(
            [
                sprigs.bm.verts.new(p)
                for p in [v[j] - w, v[j] + w, v[j + 1] + w * 0.77, v[j + 1] - w * 0.77]
            ]
        )
clusters = [[rng.uniform(-9, -4.55), -0.12, rng.uniform(2.41, 2.96)] for _ in range(18)]
clusters += [[rng.uniform(4.7, 8.1), -0.12, rng.uniform(-4, 1.3)] for _ in range(66)]
clusters += [[rng.uniform(7.17, 8.0), -0.12, rng.uniform(1.2, 9.1)] for _ in range(46)]
spin = [rng.random() * math.tau for _ in clusters]
sprigs.ob["instances"] = json.dumps(
    {
        "TRANSLATION": clusters,
        "ROTATION": [[0, sin(a / 2), 0, cos(a / 2)] for a in spin],
        "SCALE": [
            [1.07, rng.uniform(0.34, 0.66) if x < 0 else rng.uniform(0.85, 2.16), 1.16]
            for x, y, z in clusters
        ],
    }
)
# Low foreground detail at grazing angles. Tilted blades and the curved
# litter are individual silhouettes. The turf below supplies distant detail.
turf = Part(garden, material("Lawn_tips", "5c722b", 0.9), "Fine_grasses")
turf.mat.use_backface_culling = False
for i in range(44):
    a = rng.random() * math.tau
    origin = Vector((rng.uniform(-0.22, 0.22), rng.uniform(-0.22, 0.22), 0))
    reach = Vector((cos(a), sin(a), 0)) * rng.uniform(0.011, 0.035)
    across = Vector((-sin(a), cos(a), 0)) * rng.uniform(0.0015, 0.005)
    tip = origin + reach + Vector((0, 0, rng.uniform(0.019, 0.046)))
    turf.bm.faces.new([turf.bm.verts.new(p) for p in (origin + across, origin - across, tip)])
leaf = Part(garden, material("Fallen_leaves", "996441", 0.78), "Orchard_leaf")
leaf.mat.use_backface_culling = False
prev = None
for x, w, h in [(0, 0.001, 0.013), (0.027, 0.018, 0.003), (0.061, 0.021, 0.004), (0.095, 0.001, 0.011)]:
    row = [leaf.bm.verts.new((x, q * w, h + 0.16 * abs(q * w))) for q in (-1, 0, 1)]
    if prev:
        for j in range(2):
            leaf.bm.faces.new((prev[j], row[j], row[j + 1], prev[j + 1]))
    prev = row
for item in [leaf, turf]:
    entries = []
    for i in range(490 if item == turf else 113):
        if item == turf:
            x, z = rng.uniform(-7, 3.9), rng.uniform(3, 10.25)
            if z < 4.35 and x > -3.89:
                continue
        else:
            a = rng.uniform(0, math.tau)
            distance = rng.uniform(0.24, 3.4)
            x, z = -4.33 + distance * cos(a), 3.73 + distance * sin(a)
            if z < 2.91 or z < 4.37 and x > -3.92:
                continue
        entries.append([x, -0.1186, z])
    spin2 = [rng.random() * math.tau for _ in entries]
    item.ob["instances"] = json.dumps(
        {
            "TRANSLATION": entries,
            "ROTATION": [[0, sin(a / 2), 0, cos(a / 2)] for a in spin2],
            "SCALE": [
                [rng.uniform(0.67, 1.21), rng.uniform(0.57, 1.19), rng.uniform(0.64, 1.16)]
                for _ in entries
            ],
        }
    )
for part in parts:
    part.finish()
objects = list(scene.objects)
hygiene(objects)
# These standalone mechanisms use local UV atlases. Architectural maps on the
# stationary set use their source UVs, and carry no moving appliance shadows.
hard = [p.ob for p in parts if p.ob.parent in (lamp, book, inverter, fan, bay)]
for ob in objects:
    ob.hide_render = ob not in hard
occlusion("dusk_home_stage", hard, 320)
for ob in objects:
    ob.hide_render = False
export("dusk_home_stage", objects)
if not os.environ.get("HELTRON_SKIP_RENDER"):
    # Place the offline proof's groundcover at the same transforms used by glTF.
    for i, (x, y, z) in enumerate(json.loads(sprigs.ob["instances"])["TRANSLATION"]):
        inst = sprigs.ob if i == 0 else node("Bed", sprigs.ob.data)
        inst.location = (x, -z, y)
        inst.rotation_euler.z = spin[i]
        sx, sy, sz = json.loads(sprigs.ob["instances"])["SCALE"][i]
        inst.scale = (sx, sz, sy)
    for batch in (turf, leaf):
        specs = json.loads(batch.ob["instances"])
        for i, (x, y, z) in enumerate(specs["TRANSLATION"]):
            inst = batch.ob if i == 0 else node("Plant", batch.ob.data)
            inst.location = (x, -z, y)
            inst.rotation_euler.z = 2 * math.atan2(specs["ROTATION"][i][1], specs["ROTATION"][i][3])
            sx, sy, sz = specs["SCALE"][i]
            inst.scale = (sx, sz, sy)
    for i, (x, z, h, a) in enumerate(trees):
        inst = tree if i == 0 else distant if i == 1 else node("Canopy", distant.data)
        sx, sy, sz = tree_scale(tree if i == 0 else distant, h)
        inst.location = (x, -z, -0.125)
        inst.scale = (sx, sz, sy)
        inst.rotation_euler.z = a
    for part in parts:
        for count, x, y, z in part.repeat:
            mod = part.ob.modifiers.new("Browser instances", "ARRAY")
            mod.use_relative_offset = False
            mod.use_constant_offset = True
            mod.constant_offset_displace = (x, y, z)
            mod.count = count
    sky = scene.world.node_tree.nodes.new("ShaderNodeTexEnvironment")
    sky.image = bpy.data.images.load(str(entrance / "dusk-sky.webp"))
    dusk = scene.world.node_tree.nodes.new("ShaderNodeMixRGB")
    dusk.blend_type = "MULTIPLY"
    dusk.inputs[0].default_value = 1
    dusk.inputs[2].default_value = (0.38, 0.58, 1.15, 1)
    scene.world.node_tree.links.new(sky.outputs["Color"], dusk.inputs[1])
    scene.world.node_tree.links.new(dusk.outputs[0], bg.inputs[0])
    area("Desk lamp", 26, (-2.43, 1.48, 1.42), (-1.75, 1.11, 0.03), 0.4, (1, 0.61, 0.27))
    area("Lounge soffit", 26, (-1.18, 1.42, 2.9), (-0.89, 2.27, 1.04), 0.56, (1, 0.58, 0.2))
    bg.inputs[1].default_value = 0.52
    scene.render.film_transparent = False
    for x in (-2.85, -0.9, 1.2, 2.85):
        area("Pool", 59, (x, -2.45, 2.91), (x, -2.8, 0), 0.45, (1, 0.59, 0.30))
    for x in (-7.65, -4.38):
        area("Sconce", 46, (x, -2.53, 0.03), (x, -2.31, 1.3), 0.43, (1, 0.52, 0.27))
    render("garden", (-3.86, -11.75, 1.53), (-1.95, -0.25, 2.24), 22.5, (1320, 825), 18)
    pivot.rotation_euler.z = 1.47
    render("threshold", (0.96, -3.09, 1.60), (-0.49, 1.34, 1.36), 19, (1152, 720), 14)
    render("lounge", (1.13, -2.23, 1.60), (-1.48, 1.1, 1.31), 16.2, (1152, 720), 14)
