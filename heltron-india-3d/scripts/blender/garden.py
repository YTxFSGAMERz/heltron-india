"""Garden tree construction. Curved limbs and folded leaf blades cast real
silhouettes at each camera angle. The outer grove shares one normalized mesh.
"""

import math
import random
from assembly import bpy, Vector, Matrix, material, node, RAW
from mathutils.bvhtree import BVHTree
import numpy as np


def blade_texture():
    """Tiny leaf mask shared by every folded blade, including the paired
    secondary veins. Coordinates are local to the procedural leaf surface."""
    existing = bpy.data.materials.get("tree_canopy_leaves")
    if existing:
        return existing
    side = 96
    y, x = np.mgrid[-1 : 1 : complex(0, side), 0 : 1 : complex(0, side)]
    y = y + 0.045 * np.sin(7 * x)
    edge = np.sin(np.pi * x) ** 0.82 * (0.98 - 0.18 * x) + 0.031 * np.cos(x * 36 * np.pi)
    rib = 0.145 * np.exp(-y * y * 290.0)
    veins = 0.037 * np.cos(59 * x - 14 * np.abs(y))
    tint = 0.56 + 0.22 * x + 0.06 * y + rib + veins
    data = np.stack(
        [tint * 0.493, tint * 0.642, tint * 0.256, np.clip((edge - np.abs(y)) * 39.0, 0.0, 1.0)],
        axis=-1,
    )
    img = bpy.data.images.new("Blade", side, side, alpha=True)
    img.pixels.foreach_set(data.astype("float32").flatten())
    img.file_format = "PNG"
    img.filepath_raw = str(RAW / "blade.png")
    img.save()
    leaf = material("tree_canopy_leaves", "597239", 0.92)
    leaf.use_backface_culling = False
    leaf.surface_render_method = "DITHERED"
    tex = leaf.node_tree.nodes.new("ShaderNodeTexImage")
    tex.image = img
    shader = leaf.node_tree.nodes.get("Principled BSDF")
    leaf.node_tree.links.new(tex.outputs["Color"], shader.inputs["Base Color"])
    leaf.node_tree.links.new(tex.outputs["Alpha"], shader.inputs["Alpha"])
    return leaf


class Canopy:
    def __init__(self, seed):
        self.rng = random.Random(seed)
        self.vertices = []
        self.faces = []
        self.color = []

    def put(self, p):
        self.vertices.append(tuple(p))
        return len(self.vertices) - 1

    def face(self, ids, leaf=False):
        self.faces.append(ids)
        self.color.append(1 if leaf else 0)

    def limb(self, points, widths, sides):
        coords = [Vector(p) for p in points]
        old = None
        axis = Vector((1, 0, 0))
        for i, (center, r) in enumerate(zip(coords, widths)):
            vec = (coords[min(i + 1, len(coords) - 1)] - coords[max(0, i - 1)]).normalized()
            if abs(axis.dot(vec)) > 0.98:
                axis = Vector((0, 1, 0))
            cross = vec.cross(axis).normalized()
            axis = cross.cross(vec).normalized()
            ring = []
            for j in range(sides):
                a = math.tau * j / sides
                ring.append(self.put(center + r * (axis * math.cos(a) + cross * math.sin(a))))
            if old:
                for j in range(sides):
                    self.face((old[j - 1], old[j], ring[j], ring[j - 1]))
            old = ring

    def leaves(self, tip, radius, count, scale):
        # Fibonacci placement along each terminal spray. Elliptic leaves have
        # different twist and elevation and remain visible from below the crown.
        rng = self.rng
        for i in range(count):
            a = i * 2.399963 + rng.uniform(-0.33, 0.33)
            r = radius * math.sqrt(rng.random())
            z = rng.uniform(-0.58, 0.7) * radius + (radius - r) * 0.26
            stem = tip + Vector((r * math.cos(a), r * math.sin(a), z))
            yaw = a + rng.uniform(-1.05, 1.05)
            length = scale * rng.uniform(0.71, 1.4)
            reach = Vector((math.cos(yaw), math.sin(yaw), rng.uniform(-1.02, 0.41))) * length
            across = (
                Vector((-math.sin(yaw), math.cos(yaw), rng.uniform(-0.65, 0.65)))
                * length
                * rng.uniform(0.25, 0.53)
            )
            bend = Vector((0, 0, length * rng.uniform(-0.14, 0.12)))
            a, b, c, d = (
                self.put(q)
                for q in (
                    stem - across,
                    stem + reach - across + bend,
                    stem + reach + across - bend,
                    stem + across,
                )
            )
            self.face((a, b, c, d), True)

    def fork(self, start, tip, thickness, scale, density=1):
        rng = self.rng
        delta = tip - start
        across = Vector((delta.y, -delta.x, 0)).normalized()
        elbow = start + delta * 0.5 + across * rng.uniform(-0.09, 0.16) * delta.length
        elbow.z -= 0.06 * delta.length
        self.limb([start, elbow, tip], [thickness, 0.63 * thickness, 0.002 * scale], 5)
        a0 = math.atan2(delta.y, delta.x)
        for k in range(6):
            a = a0 + ((-1) ** k) * rng.uniform(0.38, 1.41)
            root = elbow.lerp(tip, k / 7)
            dist = scale * rng.uniform(0.55, 1.3)
            end = root + Vector((math.cos(a), math.sin(a), rng.uniform(-0.41, 0.97))) * dist
            mid = root.lerp(end, 0.43)
            mid.z += 0.092 * scale
            self.limb([root, mid, end], [0.0125 * scale, 0.007 * scale, 0.0017 * scale], 3)
            self.leaves(end, 0.425 * scale, round(29 * density), 0.167 * scale)
            self.leaves(mid, 0.272 * scale, round(13 * density), 0.138 * scale)
        self.leaves(tip, 0.64 * scale, round(42 * density), 0.207 * scale)

    def build(self, name, garden, unit=1):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata([(x / unit, y / unit, z / unit) for x, y, z in self.vertices], [], self.faces)
        mesh.materials.append(material("tree_umber", "705140", 0.82))
        mesh.materials.append(blade_texture())
        uv = mesh.uv_layers.new(name="Veins")
        for p, shade in zip(mesh.polygons, self.color):
            p.use_smooth = not shade
            if shade:
                for li, coords in zip(p.loop_indices, [(0, 0), (1, 0), (1, 1), (0, 1)]):
                    uv.data[li].uv = coords
            p.material_index = shade
        mesh.update()
        mesh.validate(clean_customdata=True)
        return node(name, mesh, parent=garden)


def perimeter(garden):
    tree = Canopy(51316)
    path = [
        (0, 0, -0.04),
        (-0.068, 0.017, 0.62),
        (0.11, -0.09, 1.83),
        (0.067, 0.12, 2.33),
        (0.18, 0.24, 3.25),
        (0.32, 0.33, 4.36),
        (0.22, 0.58, 5.32),
        (0.1, 0.46, 5.88),
    ]
    tree.limb(path, [0.27, 0.181, 0.157, 0.141, 0.095, 0.078, 0.042, 0.018], 9)
    for k in range(14):
        a = k * 2.399963
        start = Vector(path[3 + (k // 4)])
        radius = tree.rng.uniform(2.05, 3.25) * (1.0 - 0.63 * (k / 14) ** 2)
        tip = Vector(
            (
                math.cos(a) * radius,
                math.sin(a) * radius,
                4.47 + k * 0.164 + tree.rng.uniform(-0.28, 0.49),
            )
        )
        tree.fork(start, tip, 0.077 - 0.0028 * k, 1.07, 0.94)
    return tree.build("Garden_perimeter", garden, 7.5)


def crown(garden, source, placement, scale):
    tree = Canopy(16162)
    x, z, _, a = placement
    sx, sy, sz = scale
    tf = (
        Matrix.Translation(Vector((x, -z, -0.125)))
        @ Matrix.Rotation(a, 4, "Z")
        @ Matrix.Diagonal((sx, sz, sy, 1))
    )
    trunk = BVHTree.FromPolygons(
        [tf @ v.co for v in source.data.vertices],
        [tuple(poly.vertices) for poly in source.data.polygons if poly.material_index == 2],
    )
    # Match the forks of the scanned garden tree, preserving its real roots.
    for start, tip in [
        ((-3.71, -3.46, 2.92), (-1.62, -3.88, 5.45)),
        ((-3.58, -3.44, 3.42), (-1.17, -2.14, 5.94)),
        ((-3.51, -3.64, 4.03), (-5.74, -3.63, 5.91)),
        ((-3.56, -3.61, 4.37), (-6.01, -4.77, 5.73)),
        ((-3.64, -3.39, 4.89), (-3.26, -5.36, 6.06)),
        ((-3.74, -3.53, 4.98), (-5.39, -1.99, 5.86)),
        ((-3.64, -3.42, 4.91), (-0.35, -4.03, 6.08)),
        ((-3.76, -3.31, 5.32), (-3.64, -1.65, 6.21)),
    ]:
        # Weld the start of each limb into the closest point on the actual scan.
        behind = trunk.find_nearest(Vector(start))[0]
        anchor = behind - (Vector(tip) - behind).normalized() * 0.095
        tree.fork(anchor, Vector(tip), 0.048, 0.81, 1.33)
    return tree.build("Garden_boughs", garden)
