"""The original entrance parametrization, reworked for a swinging glazed front door.
All coordinates are shared with the lounge, measured in metres from its centre.
"""

import bpy, math, random
from collections import defaultdict
from mathutils import Vector
from assembly import scene

rng = random.Random(281)
buckets = defaultdict(lambda: ([], []))
materials = {}


def linear(c):
    c = int(c, 16) / 255
    return ((c + 0.055) / 1.055) ** 2.4 if c > 0.04045 else c / 12.92


def material(name, hexcolor, rough=0.76, metal=0, glow=0):
    c = tuple(linear(hexcolor[i : i + 2]) for i in (0, 2, 4))
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    m.diffuse_color = (*c, 1)
    bs = next(node for node in m.node_tree.nodes if node.type == "BSDF_PRINCIPLED")
    bs.inputs["Base Color"].default_value = (*c, 1)
    bs.inputs["Roughness"].default_value = rough
    bs.inputs["Metallic"].default_value = metal
    if glow:
        bs.inputs["Emission Color"].default_value = (*c, 1)
        bs.inputs["Emission Strength"].default_value = glow
    materials[name] = m


for name, color in {
    "Limewash": "c7c1ae",
    "Edge": "444541",
    "Slate": "54524d",
    "Timber": "675348",
    "Oak": "a47b52",
    "Soffit": "bd9567",
    "Reveal": "292b28",
    "Stone": "928b79",
    "Limestone": "b8ae98",
    "Soil": "322e22",
    "Lawn": "48523a",
    "Bark": "776d59",
    "Foliage": "465035",
    "Leaf underside": "67704a",
    "Groundcover": "515e3f",
    "Curtain": "aa8d64",
    "Interior": "88755b",
}.items():
    material(name, color)
material("Bronze", "333639", 0.35, 0.47)
material("Champagne", "ae9068", 0.35, 0.52)
material("Glass", "b9dcff", 0.12, 0.37)
material("Lit curtain", "ffc483", 0.8, 0, 0.91)
material("Sidelight", "f7dfb7", 0.76, 0, 2.1)
material("Linen light", "ffe3b9", 0.86, 0, 3.2)


def shape(mat, points, faces, group="Bay", shade=1):
    verts, polys = buckets[group, mat]
    base = len(verts)
    for x, y, z in points:
        verts.append((x, -z, y))
    polys.extend(tuple(base + j for j in face) for face in faces)


def box(mat, x, y, z, w, h, d, group="Bay", shade=1):
    pts = [
        (x + i * w / 2, y + j * h / 2, z + k * d / 2)
        for i, j, k in [
            (-1, -1, -1),
            (1, -1, -1),
            (1, 1, -1),
            (-1, 1, -1),
            (-1, -1, 1),
            (1, -1, 1),
            (1, 1, 1),
            (-1, 1, 1),
        ]
    ]
    shape(
        mat,
        pts,
        [(0, 3, 2, 1), (4, 5, 6, 7), (0, 4, 7, 3), (1, 2, 6, 5), (3, 7, 6, 2), (0, 1, 5, 4)],
        group,
        shade,
    )


def rod(mat, start, end, r1, r2, sides=7, group="Garden", shade=1):
    a, b = Vector(start), Vector(end)
    axis = (b - a).normalized()
    side = axis.cross(Vector((1, 0, 0)) if abs(axis.x) < 0.8 else Vector((0, 0, 1))).normalized()
    up = axis.cross(side)
    pts = []
    for center, rad in [(a, r1), (b, r2)]:
        for i in range(sides):
            ang = i * math.tau / sides
            pts.append(center + rad * (math.cos(ang) * side + math.sin(ang) * up))
    shape(
        mat,
        pts,
        [(i, (i + 1) % sides, (i + 1) % sides + sides, i + sides) for i in range(sides)],
        group,
        shade,
    )


# Continuous limestone terrace. The floor, door tracks and lawn share a physical threshold.
box("Soil", -1, -0.255, 0, 70, 0.25, 75, "Garden")
box("Lawn", -1, -0.135, 0, 68, 0.035, 72, "Garden")
box("Slate", -0.1, -0.115, 0.3, 7.8, 0.23, 7.6)
# Backing behind the floorboards and the fine joints under the slats.
# Keep it out of the room's UV atlas.
box("Timber", 0, 0.021, 0, 6.88, 0.010, 4.91)
box("Reveal", -6.02, 1.54, 2.207, 4.68, 3.26, 0.018)
for ix in range(10):
    for iz in range(3):
        box(
            "Limestone",
            -3.6 + ix * 0.8,
            -0.004,
            2.68 + iz * 0.68,
            0.794,
            0.048,
            0.673,
            shade=rng.uniform(0.77, 1),
        )


# A curved run of individually cut pavers. Using the tangent at both ends
# instead of rotating a rectangular stone keeps the joints open on both sides.
def tread(t, side):
    theta = math.atan2(-0.045 - 0.068 * t, 0.65)
    return (
        0.94 - 0.045 * t - 0.034 * t * t + side * 0.573 * math.cos(theta),
        4.65 + 0.65 * t - side * 0.573 * math.sin(theta),
    )


for i in range(11):
    edges = [
        tread(i + step, side) for step, side in [(-0.411, -1), (-0.411, 1), (0.411, 1), (0.411, -1)]
    ]
    pts = [(x, y, z) for y in (-0.148, -0.071) for (x, z) in edges]
    shape(
        "Stone",
        pts,
        [(0, 3, 2, 1), (4, 5, 6, 7), (0, 4, 7, 3), (1, 2, 6, 5), (0, 1, 5, 4), (3, 7, 6, 2)],
        "Garden",
    )
# East edge, planted border and a low wall that screens the technical model on the lawn.
box("Timber", 4.17, 0.18, 2.28, 1.52, 0.60, 2.24)
box("Slate", 4.17, 0.50, 2.28, 1.55, 0.054, 2.28)
box("Limewash", 3.66, 1.49, -0.54, 0.24, 3.04, 4.16)
# Deep eave and individual boards, recessed channels and recessed lights in the ceiling.
box("Reveal", -0.04, 3.19, -0.02, 7.94, 0.30, 6.38)
for i in range(60):
    box("Soffit", -3.9 + i * 0.131, 3.002, -0.02, 0.126, 0.07, 6.33, shade=rng.uniform(0.72, 1))
box("Bronze", -0.04, 3.15, 3.185, 7.95, 0.29, 0.075)
box("Champagne", -0.04, 3.022, 3.229, 7.94, 0.025, 0.019)
for x in (-2.85, -0.9, 1.2, 2.85):
    for z in (-1.8, 0.03, 2.45):
        rod("Reveal", (x, 2.95, z), (x, 2.985, z), 0.068, 0.066, 16, "Bay")
        box("Linen light", x, 2.949, z, 0.069, 0.006, 0.061)
# Aluminium framing, fixed panes and a swing door: its edge and pull are real picking targets.
for x in (-3.52, -1.78, 0.045, 1.88, 3.5):
    if x != 1.88:
        box("Bronze", x, 1.49, 2.57, 0.052, 2.99, 0.092)
for z in (2.55, 0.83, -0.88, -2.54):
    box("Bronze", 3.5, 1.49, z, 0.069, 2.99, 0.047)
for x, w in ((-2.65, 1.68), (-0.86, 1.75), (2.71, 1.55)):
    box("Glass", x, 1.49, 2.57, w, 2.92, 0.012, "Fixed glazing")
for z in (1.68, -0.025, -1.72):
    box("Glass", 3.50, 1.49, z, 0.015, 2.92, 1.63, "Fixed glazing")
for y in (0.042, 2.945):
    box("Bronze", 0, y, 2.57, 7.06, 0.041, 0.119)
box("Bronze", 1.88, 1.49, 2.57, 0.052, 2.99, 0.092)
box("Glass", 0.96, 1.49, 2.612, 1.765, 2.86, 0.019, "Door")
for x in (0.078, 1.842):
    box("Bronze", x, 1.49, 2.612, 0.042, 2.89, 0.057, "Door")
for y in (0.071, 2.912):
    box("Bronze", 0.96, y, 2.612, 1.79, 0.036, 0.057, "Door")
box("Champagne", 0.15, 1.17, 2.706, 0.028, 0.38, 0.036, "Door")
for y in (1.00, 1.34):
    box("Bronze", 0.15, y, 2.66, 0.035, 0.033, 0.103, "Door")
# The stepped west wing. Glazing is recessed behind deep fins rather than painted onto a solid box.
box("Limewash", -6.02, 1.55, -0.57, 4.68, 3.32, 5.53)
box("Slate", -6.02, 3.20, -0.57, 4.81, 0.19, 5.67)
for i in range(79):
    x = -8.33 + i * 0.059
    if -7.04 < x < -4.75:
        for yy, hh in ((0.56, 1.15), (2.56, 1.29)):
            box("Timber", x, yy, 2.235, 0.046, hh, 0.092, shade=rng.uniform(0.58, 1))
    else:
        box("Timber", x, 1.55, 2.235, 0.046, 3.23, 0.092, shade=rng.uniform(0.54, 1))
box("Reveal", -5.88, 1.52, 2.267, 2.34, 0.82, 0.16)
box("Sidelight", -5.88, 1.52, 2.39, 2.18, 0.67, 0.028)

for x in (-6.45, -5.67):
    box("Bronze", x, 1.52, 2.42, 0.032, 0.71, 0.05)
box("Limewash", -3.82, 4.51, -2.44, 6.20, 2.66, 3.74)
box("Bronze", -3.82, 5.87, -2.16, 6.43, 0.17, 4.52)
box("Slate", -3.82, 3.29, -0.39, 6.33, 0.19, 1.11)
box("Interior", -3.82, 4.56, -0.54, 5.88, 2.15, 0.028)
for i in range(74):
    x = -6.7 + i * 0.08
    box(
        "Lit curtain",
        x,
        4.55,
        -0.50 + 0.03 * math.sin(i * 1.17),
        0.081,
        2.12,
        0.057,
        shade=0.28 + 0.68 * (0.5 + 0.5 * math.cos(i * 0.61)),
    )
for x in (-6.80, -0.87):
    box("Limewash", x, 4.55, -0.17, 0.27, 2.73, 0.83)
box("Reveal", -3.82, 5.68, -0.03, 6.14, 0.29, 0.86)
for x in (-6.3, -4.75, -3.2, -1.65):
    box("Linen light", x, 5.525, 0.22, 0.11, 0.013, 0.045)
for i in range(11):
    x = -6.78 + i * 0.585
    box("Bronze", x, 4.53, -0.215, 0.071, 2.47, 0.54)
box("Glass", -3.84, 4.54, -0.39, 5.91, 2.32, 0.018, "Fixed glazing")

# The timber fence breaks the edge of the lawn against the distant photographic trees.
for x, z, length in [(-10, -6.1, 14), (3, -6.6, 12), (12, -7.2, 6)]:
    box("Timber", x, 0.63, z, length, 1.55, 0.14, "Garden")
    box("Edge", x, 1.40, z, length + 0.05, 0.075, 0.21, "Garden")
    for j in range(int(length / 0.19)):
        box("Reveal", x - length / 2 + j * 0.19, 0.63, z + 0.079, 0.014, 1.49, 0.016, "Garden")
# Low shielded path lights give the entrance a scale cue as the camera approaches.
for x in (-12.9, 8.21):
    box("Timber", x, 0.63, 2.33, 0.145, 1.57, 18.5, "Garden")
    box("Edge", x, 1.412, 2.33, 0.224, 0.065, 18.55, "Garden")
    for j in range(92):
        box("Reveal", x - 0.082, 0.63, -6.61 + j * 0.20, 0.019, 1.51, 0.017, "Garden")
for x, z in [(1.91, 5.2), (-0.61, 6.8), (0.91, 8.15)]:
    box("Bronze", x, -0.108, z, 0.148, 0.028, 0.172, "Garden")
    box("Bronze", x, 0.155, z, 0.054, 0.52, 0.078, "Garden")
    box("Bronze", x + 0.037, 0.397, z, 0.13, 0.046, 0.078, "Garden")
    box("Champagne", x + 0.037, 0.378, z, 0.14, 0.008, 0.086, "Garden")
    box("Linen light", x + 0.062, 0.37, z, 0.064, 0.021, 0.067, "Garden")
# Slender weather seals, a recessed sill and a two-sided pull read at eye height.
for z in (2.51, 2.67):
    box("Reveal", 0.02, 0.024, z, 6.95, 0.015, 0.024)
for x in (0.11, 1.812):
    box("Reveal", x, 1.49, 2.632, 0.012, 2.81, 0.011, "Door")
rod("Champagne", (0.15, 0.98, 2.53), (0.15, 1.36, 2.53), 0.016, 0.016, 16, "Door")
for y in (1.03, 1.31):
    rod("Bronze", (0.15, y, 2.53), (0.15, y, 2.61), 0.013, 0.013, 14, "Door")
# Reveal beneath the projecting stone tread, with a warm recessed strip.
box("Reveal", -0.05, -0.068, 4.29, 7.74, 0.114, 0.055)
box("Linen light", -0.05, -0.076, 4.32, 7.53, 0.009, 0.008)
for x in (-2.85, -0.9, 1.2, 2.85):
    # The porch row sits outside the glass drop rail, separate from the
    # twelve interactive living room lights.
    rod("Champagne", (x, 2.942, 2.894), (x, 2.968, 2.894), 0.056, 0.056, 24, "Bay")
    rod("Linen light", (x, 2.935, 2.894), (x, 2.945, 2.894), 0.044, 0.044, 24, "Bay")
for (group, mat), (verts, faces) in buckets.items():
    me = bpy.data.meshes.new(group + " " + mat)
    me.from_pydata(verts, [], faces)
    me.update()
    me.materials.append(materials[mat])
    obj = bpy.data.objects.new(group + "__" + mat, me)
    scene.collection.objects.link(obj)
    if (
        mat == "Stone"
        or mat in ("Bronze", "Champagne", "Limestone", "Oak", "Soffit", "Timber")
        and group != "Garden"
    ):
        bevel = obj.modifiers.new("Machined edge", "BEVEL")
        bevel.width = 0.006 if mat == "Stone" else 0.0025 if mat in ("Bronze", "Champagne") else 0.003
        bevel.segments = 2
        normals = obj.modifiers.new("Face normals", "WEIGHTED_NORMAL")
        normals.keep_sharp = True
