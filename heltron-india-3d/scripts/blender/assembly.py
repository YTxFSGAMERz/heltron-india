"""Shared physically scaled parametric parts. Blender uses X across, -Y out, Z up.
All public part dimensions are in metres. Instance offsets stay local to their assembly.
"""

from pathlib import Path
from math import sin, cos, pi, radians
import os, json, bpy, bmesh
from mathutils import Matrix, Vector
from collections import defaultdict

ROOT = Path(__file__).resolve().parents[2]
WORK = ROOT / ".work"
RAW = WORK / "raw"
PROOF = ROOT / "artifacts" / "blender"
for folder in (RAW, PROOF):
    folder.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = "METRIC"
scene.render.engine = "CYCLES"
scene.cycles.seed = 71
scene.cycles.samples = 16
scene.render.resolution_percentage = 100
scene.cycles.use_denoising = True
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.render.film_transparent = True
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.world = bpy.data.worlds.new("Studio")
scene.world.use_nodes = True
bg = scene.world.node_tree.nodes["Background"]
bg.inputs[0].default_value = (0.54, 0.61, 0.72, 1)
bg.inputs[1].default_value = 0.52
try:
    dev = bpy.context.preferences.addons["cycles"].preferences
    dev.compute_device_type = "OPTIX"
    dev.get_devices()
    use_gpu = any(d.type == "OPTIX" for d in dev.devices) and not os.environ.get("HELTRON_CPU")
    if use_gpu:
        for d in dev.devices:
            d.use = d.type == "OPTIX"
        scene.cycles.device = "GPU"
except Exception as e:
    print("CPU Cycles", e, flush=True)


def linear(s):
    v = int(s, 16) / 255
    return ((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92


def rgba(color, alpha=1):
    return (*[linear(color[i : i + 2]) for i in (0, 2, 4)], alpha)


def material(name, color, rough=0.43, metal=0.0, alpha=1, emission=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bs = m.node_tree.nodes.get("Principled BSDF")
    m.diffuse_color = rgba(color, alpha)
    bs.inputs["Base Color"].default_value = rgba(color)
    bs.inputs["Metallic"].default_value = metal
    bs.inputs["Roughness"].default_value = rough
    bs.inputs["Alpha"].default_value = alpha
    if emission:
        bs.inputs["Emission Color"].default_value = rgba(color)
        bs.inputs["Emission Strength"].default_value = emission
    return m


def texture(m, file, slot="Base Color"):
    n = m.node_tree.nodes.new("ShaderNodeTexImage")
    n.image = bpy.data.images.load(str(file), check_existing=True)
    n.image.colorspace_settings.name = (
        "sRGB" if slot in ("Base Color", "Emission Color") else "Non-Color"
    )
    bs = m.node_tree.nodes.get("Principled BSDF")
    m.node_tree.links.new(n.outputs["Color"], bs.inputs[slot])
    return n


def node(name, data=None, parent=None, at=(0, 0, 0)):
    ob = bpy.data.objects.new(name, data)
    scene.collection.objects.link(ob)
    ob.parent = parent
    ob.location = at
    return ob


def face(name, mat, points, parent=None, uvs=((0, 0), (1, 0), (1, 1), (0, 1))):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(points, [], [tuple(range(len(points)))])
    mesh.materials.append(mat)
    ob = node(name, mesh, parent)
    uv = mesh.uv_layers.new(name="Print")
    for i, p in enumerate(uvs):
        uv.data[i].uv = p
    return ob


def sticker(key, parent, w, h, z, y):
    m = material("Printed_foil", "ffffff", 0.39)
    texture(m, WORK / "labels" / (key + ".png"))
    return face(
        "Front_Decal",
        m,
        [(-w / 2, y, z - h / 2), (w / 2, y, z - h / 2), (w / 2, y, z + h / 2), (-w / 2, y, z + h / 2)],
        parent,
    )


class Part:
    """Batch static shapes per material. Repeating templates keep their own instance tables."""

    def __init__(self, parent, mat, name=None, repeat=()):
        self.ob = node(name or mat.name, None, parent)
        self.mat = mat
        self.bm = bmesh.new()
        self.repeat = repeat
        if repeat:
            # Store dimensions in glTF coordinates, independent of Blender axis conversion.
            self.ob["arrays"] = json.dumps([[n, x, z, -y] for n, x, y, z in repeat])
        parts.append(self)

    def box(self, at, size, r=0.0, turn=None, segments=3):
        bm = self.bm
        pos = Matrix.Translation(at)
        if turn is not None:
            pos = pos @ Matrix.Rotation(turn[0], 4, turn[1])
        verts = bmesh.ops.create_cube(bm, size=1, matrix=pos @ Matrix.Diagonal((*size, 1.0)))["verts"]
        if r > 0:
            edges = list(dict.fromkeys(e for v in verts for e in v.link_edges))
            res = bmesh.ops.bevel(
                bm,
                geom=edges,
                offset=min(r, min(size) * 0.47),
                segments=segments,
                affect="EDGES",
                profile=0.5,
                clamp_overlap=True,
            )
            for f in res["faces"]:
                f.smooth = True
        return self

    def cylinder(self, at, r, h, sides=24, axis="Z", top=None, turn=0):
        tf = Matrix.Translation(at)
        if axis == "Y":
            tf = tf @ Matrix.Rotation(pi * 0.5, 4, "X")
        if axis == "X":
            tf = tf @ Matrix.Rotation(pi * 0.5, 4, "Y")
        if turn:
            tf = tf @ Matrix.Rotation(turn, 4, "Z")
        verts = bmesh.ops.create_cone(
            self.bm,
            cap_ends=True,
            cap_tris=False,
            segments=sides,
            radius1=r,
            radius2=r if top is None else top,
            depth=h,
            matrix=tf,
        )["verts"]
        if sides > 8:
            for v in verts:
                for f in v.link_faces:
                    if len(f.verts) == 4:
                        f.smooth = True
        return self

    def tube(self, at, outer, inner, height, sides=24):
        bm = self.bm
        rings = []
        for radius, z in [
            (outer, -height / 2),
            (outer, height / 2),
            (inner, height / 2),
            (inner, -height / 2),
        ]:
            rings.append(
                [
                    bm.verts.new(
                        (
                            at[0] + radius * cos(2 * pi * i / sides),
                            at[1] + radius * sin(2 * pi * i / sides),
                            at[2] + z,
                        )
                    )
                    for i in range(sides)
                ]
            )
        for j, A in enumerate(rings):
            B = rings[(j + 1) % 4]
            for i in range(sides):
                k = (i + 1) % sides
                f = bm.faces.new((A[i], A[k], B[k], B[i]))
                f.smooth = j % 2 == 0
        return self

    def finish(self):
        bm = self.bm
        if not bm.faces:
            raise ValueError("Empty part " + self.ob.name)
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
        mesh = bpy.data.meshes.new(self.ob.name)
        bm.to_mesh(mesh)
        bm.free()
        mesh.update()
        mesh.materials.append(self.mat)
        # Empty and mesh object data types cannot be interchanged in all Blender versions.
        ob = node(self.ob.name + "_solid", mesh, self.ob.parent)
        for key in self.ob.keys():
            ob[key] = self.ob[key]
        name = self.ob.name
        bpy.data.objects.remove(self.ob, do_unlink=True)
        self.ob = ob
        ob.name = name
        return self.ob


parts = []


def hygiene(objects):
    for ob in objects:
        if ob.type != "MESH":
            continue
        mesh = ob.data
        for attr in list(mesh.color_attributes):
            mesh.color_attributes.remove(attr)
        bm = bmesh.new()
        bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
        bm.to_mesh(mesh)
        bm.free()
        mesh.update()
        for m in mesh.materials:
            if m is None or not m.use_nodes:
                continue
            bs = m.node_tree.nodes.get("Principled BSDF")
            if bs and any(
                k in m.name.lower()
                for k in (
                    "polymer",
                    "ppcp",
                    "gauntlet",
                    "separator",
                    "fr-4",
                    "rubber",
                    "ceramic",
                    "insulat",
                )
            ):
                bs.inputs["Metallic"].default_value = 0
                assert not bs.inputs["Metallic"].is_linked
            for tex in m.node_tree.nodes:
                if tex.type == "TEX_IMAGE" and tex.image:
                    data = any(
                        k in tex.image.name.lower() for k in ("normal", "orm.", "occlusion", "_ao.")
                    )
                    tex.image.colorspace_settings.name = "Non-Color" if data else "sRGB"


def select(objects):
    bpy.ops.object.select_all(action="DESELECT")
    for ob in objects:
        ob.select_set(True)
    if objects:
        bpy.context.view_layer.objects.active = objects[0]


def occlusion(key, objects, size=1024):
    """One atlas, disjoint UVs, each assembly ray traced with all other assemblies hidden."""
    if os.environ.get("HELTRON_DRAFT"):
        return
    layers = defaultdict(list)
    for ob in objects:
        if ob.type != "MESH" or ob.data.uv_layers:
            continue
        ob.data.uv_layers.new(name="PartUV")
        layers[ob.parent].append(ob)
    meshes = [x for layer in layers.values() for x in layer]
    if not meshes:
        return
    select(meshes)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=radians(66), island_margin=0.0015)
    bpy.ops.object.mode_set(mode="OBJECT")
    img = bpy.data.images.new(key + "_ao.png", size, size, alpha=False)
    img.colorspace_settings.name = "Non-Color"
    img.generated_color = (1, 1, 1, 1)
    nodes = {}
    for ob in meshes:
        for m in ob.data.materials:
            if m in nodes:
                continue
            n = m.node_tree.nodes.new("ShaderNodeTexImage")
            n.image = img
            m.node_tree.nodes.active = n
            nodes[m] = n
    scene.cycles.samples = int(os.environ.get("HELTRON_AO_SAMPLES", "56"))
    scene.render.bake.margin = 3
    scene.render.bake.use_clear = False
    for parent, layer in layers.items():
        print("Isolated AO", key, parent.name if parent else "shell", len(layer), flush=True)
        for ob in objects:
            ob.hide_render = ob not in layer
        select(layer)
        bpy.ops.object.bake(type="AO", use_clear=False, margin=3)
    for ob in objects:
        ob.hide_render = False
    img.filepath_raw = str(RAW / (key + "_ao.png"))
    img.file_format = "PNG"
    img.save()
    group = bpy.data.node_groups.get("glTF Material Output") or bpy.data.node_groups.new(
        "glTF Material Output", "ShaderNodeTree"
    )
    if not group.interface.items_tree.get("Occlusion"):
        group.interface.new_socket(name="Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
    for mat, tex in nodes.items():
        slot = mat.node_tree.nodes.new("ShaderNodeGroup")
        slot.node_tree = group
        mat.node_tree.links.new(tex.outputs["Color"], slot.inputs["Occlusion"])
    print("AO atlas saved", key, flush=True)


def export(key, objects):
    select(objects)
    bpy.ops.export_scene.gltf(
        filepath=str(RAW / (key + ".glb")),
        export_format="GLB",
        use_selection=True,
        export_animations=False,
        export_apply=True,
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_extras=True,
        export_vertex_color="NONE",
        export_image_format="AUTO",
    )
    print("Exported", key, len(objects), "nodes", flush=True)


def area(name, power, at, target, size, color):
    d = bpy.data.lights.new(name, "AREA")
    d.energy = power
    d.shape = "DISK"
    d.size = size
    d.color = color
    obj = node(name, d, at=at)
    obj.rotation_euler = (Vector(target) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
    return obj


def render(key, eye, aim, lens=54, res=(1040, 840), samples=20):
    camera = scene.camera or node("Inspection camera", bpy.data.cameras.new("Inspection lens"))
    camera.location = eye
    camera.rotation_euler = (Vector(aim) - Vector(eye)).to_track_quat("-Z", "Y").to_euler()
    camera.data.lens = lens
    camera.data.clip_start = 0.005
    scene.camera = camera
    scene.render.resolution_x, scene.render.resolution_y = res
    scene.cycles.samples = samples
    scene.render.filepath = str(PROOF / (key + ".png"))
    bpy.ops.render.render(write_still=True)


def finish_product(key, eye, aim, groups=None):
    for part in parts:
        part.finish()
    objects = list(scene.objects)
    hygiene(objects)
    occlusion(key, objects)
    export(key, objects)
    if os.environ.get("HELTRON_SKIP_RENDER"):
        return
    for part in parts:
        for count, x, y, z in part.repeat:
            m = part.ob.modifiers.new("Browser instances", "ARRAY")
            m.use_relative_offset = False
            m.use_constant_offset = True
            m.constant_offset_displace = (x, y, z)
            m.count = count
    area("Soft strip", 20, (-0.54, -0.68, 0.95), aim, 0.84, (1, 0.93, 0.85))
    area("Cool rim", 35, (0.3, 0.47, 0.72), aim, 0.6, (0.62, 0.8, 1))
    area("Reflector", 9, (0.73, -0.41, 0.46), aim, 0.48, (1, 0.96, 0.92))
    scene.world.node_tree.nodes["Background"].inputs[0].default_value = (0.14, 0.19, 0.28, 1)
    # Studio products use real cutout alpha so every fallback shares the
    # same backdrop and light falloff as the interactive shot.
    scene.render.film_transparent = True
    scene.render.image_settings.color_mode = "RGBA"
    render(key, eye, aim)
    if groups:
        scale = groups[0]["heightMm"] / 412
        for g, offset, dx in zip(
            groups,
            [0, 1.59, 0.36, 1.365, 1.028, 0.697, 1.444],
            [-0.19, 0.19, -0.11, 0.1, 0.04, -0.04, 0.16],
        ):
            g.location.z = offset * scale
            g.location.x = dx
        render(key + "-separated", (1.31, -2.92, 1.83), (0, 0, 1.0 * scale), 44, (790, 1320), 16)
