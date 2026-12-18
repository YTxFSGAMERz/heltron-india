"""Render the scrollable teaching section. Each frame is a real Cycles exposure.

The front of the vessel is opened and the first negative grid and PE sleeve
are cut at successively lower levels across the six bays. The stepped cut
shows all three layers together, without flashing between 17 parallel sheets.
An actual parallel section, at the same percentage, is available in live orbit.
Run from the project root after rendering the engineering labels.
"""

import json
import os
import sys
from math import sqrt, tan
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import build_pulse1600 as pack
from assembly import (
    ROOT,
    WORK,
    Part,
    Vector,
    area,
    bg,
    bpy,
    cos,
    face,
    material,
    node,
    parts,
    radians,
    scene,
    sin,
    texture,
)
from bpy_extras.object_utils import world_to_camera_view

out = WORK / "sequence" / pack.key
out.mkdir(parents=True, exist_ok=True)
w, d, h, height, pitch = pack.w, pack.d, pack.h, pack.height, pack.pitch
front = -d / 2
# Share the production moulds, floats, cast-on straps and terminals. No GLB
# export, no changes to the browser assemblies or their occlusion.
bpy.data.objects["Front_Decal"].hide_render = True
for part in list(parts):
    if part.ob.parent not in (pack.lid, pack.bars):
        part.bm.free()
        parts.remove(part)

porcelain = material("Cut PPCP", "e6e9e7", 0.32)
alloy = material("Silver cut edge", "c6d2db", 0.25, 0.78)
lead = material("Negative active mass", "33404a", 0.58, 0.24)
lattice = material("Cast lead alloy", "8296a6", 0.38, 0.67)
oxide = material("Positive material section", "a45424", 0.49)
lining = material("PE envelope", "8ba4ac", 0.54)
boots = material("Woven gauntlet seam", "ded0ac", 0.64)
for textured, strength, scale in (
    (oxide, 0.24, 850),
    (boots, 0.12, 1600),
    (lead, 0.26, 1300),
):
    nodes = textured.node_tree.nodes
    links = textured.node_tree.links
    tex = nodes.new("ShaderNodeTexNoise")
    tex.inputs["Scale"].default_value = scale
    tex.inputs["Detail"].default_value = 1.5
    links.new(
        nodes.new("ShaderNodeNewGeometry").outputs["Position"], tex.inputs["Vector"]
    )
    relief = nodes.new("ShaderNodeBump")
    relief.inputs["Distance"].default_value = 0.00045
    relief.inputs["Strength"].default_value = strength
    links.new(tex.outputs["Fac"], relief.inputs["Height"])
    links.new(relief.outputs["Normal"], nodes["Principled BSDF"].inputs["Normal"])
blue = material("Refracted electrolyte", "00667b", 0.26, 0.05, emission=0.18)
aqua = material("Electrolyte meniscus", "55ddea", 0.15, 0.14, emission=0.22)
shell = Part(pack.case, porcelain, "Section rim")
shell.box((0, 0, 0.009), (w - 0.009, d - 0.01, 0.018), 0.005, segments=6)
shell.box((0, -front - 0.008, h / 2), (w - 0.009, 0.008, h - 0.003), 0.0028)
shell.box((0, front + 0.009, 0.018), (w - 0.010, 0.012, 0.018), 0.002)
ink = material("Pad print", "b90017", 0.4)
print_map = texture(ink, ROOT / "public/finder/heltron-wordmark.png")
ink.node_tree.links.new(
    print_map.outputs["Alpha"], ink.node_tree.nodes["Principled BSDF"].inputs["Alpha"]
)
py = front + 0.0029
face(
    "Original wordmark",
    ink,
    [
        (-0.033, py, 0.0118),
        (0.033, py, 0.0118),
        (0.033, py, 0.0242),
        (-0.033, py, 0.0242),
    ],
    pack.case,
)
shell.box((0, front + 0.006, h - 0.0045), (w - 0.011, 0.006, 0.009), 0.0015)
for sign in (-1, 1):
    shell.box((sign * (w / 2 - 0.008), 0, h / 2), (0.008, d - 0.012, h - 0.002), 0.003)
    for i in range(7):
        shell.box(
            (sign * (w / 2 - 0.004), -0.069 + 0.023 * i, h / 2 - 0.002),
            (0.007, 0.008, h - 0.021),
            0.0024,
        )
    for z in (0.021, h - 0.026):
        shell.box((sign * (w / 2 - 0.005), 0, z), (0.007, d - 0.014, 0.007), 0.002)
for j in range(1, 6):
    shell.box(((j - 3) * pitch, 0, h * 0.50), (0.0036, d - 0.016, h - 0.011), 0.001)
Part(pack.case, pack.shadow, "Lid rebate").box((0, 0, h - 0.001), (w, d, 0.004), 0.0016)
Part(pack.case, pack.graphite, "Mounting foot").box(
    (0, 0, 0.002), (w - 0.020, d - 0.022, 0.004), 0.0018
)

cell = pack.cell
cx = pack.cx
low = 0.031
high = h - 0.058
length = high - low
cy = front + 0.032
mid = (low + high) / 2
# The first layer in each group is exposed. Model the receding row ends
# and both sets of lugs under the collector so the side view reads in depth.
heads = Part(pack.pos, pack.iron, "Plate bridges", cell)
backs = Part(pack.neg, lead, "Plate edges", cell)
for j in range(8):
    y = cy + j * pack.gap
    heads.box((cx, y, h - 0.048), (0.068, 0.005, 0.008), 0.001)
    heads.box((cx - 0.022, y, h - 0.034), (0.012, 0.005, 0.023), 0.001)
    backs.box((cx + 0.022, y + 0.009, h - 0.039), (0.012, 0.0038, 0.034), 0.001)
    backs.box((cx, y + 0.009, mid), (0.067, 0.0034, length), 0.001)
pool = Part(pack.liquid, blue, "Immersed background", cell)
pool.box((cx, 0.009, (h - 0.034) / 2), (pitch - 0.004, d - 0.092, h - 0.072), 0.002)
pool.box((cx, cy + 0.010, mid - 0.004), (pitch - 0.004, 0.010, length + 0.012), 0.001)
Part(pack.liquid, aqua, "Meniscus", cell).box(
    (cx, cy + 0.004, high + 0.001), (pitch - 0.005, 0.002, 0.0025), 0.0009
)
block = Part(pack.pos, porcelain, "Boot rail", cell)
block.box((cx, cy, low + 0.0018), (0.070, 0.010, 0.005), 0.001)
tubes = [*cell, (8, 0.0085, 0, 0)]
x0 = cx - 0.02975
Part(pack.pos, alloy, "Spine tips", tubes).cylinder((x0, cy, high), 0.0018, 0.016, 24)
Part(pack.pos, oxide, "Oxide section", tubes).cylinder(
    (x0, cy, mid - 0.002), 0.00336, length - 0.006, 32
)
collar = Part(pack.pos, boots, "Weave crowns", tubes)
collar.cylinder((x0, cy, high - 0.010), 0.00402, 0.014, 32)
collar.cylinder((x0, cy, low + 0.013), 0.00402, 0.018, 32)

# Do not scale the grid squares, bevels or pitch with the exposure. Only
# vertical rails and the membrane are trimmed. The top sill travels with them.
layers = []
for j in range(6):
    x = cx + j * pitch
    gy = front + 0.014
    sy = front + 0.021
    sheet = Part(pack.sep, lining, f"PE membrane {j}")
    sheet.box((x, sy, length / 2), (0.070, 0.002, length), 0.0004)
    for i in range(10):
        sheet.box(
            (x + (i - 4.5) * 0.0074, sy - 0.001, length / 2),
            (0.0013, 0.0014, length),
            0.00053,
        )
    border = Part(pack.sep, porcelain, f"PE shoulder {j}")
    border.box((x, sy, 0), (0.070, 0.0036, 0.0026), 0.0007)
    panel = Part(pack.neg, lead, f"Active plate {j}")
    panel.box((x, gy, length / 2), (0.067, 0.003, length), 0.0004)
    rails = Part(pack.neg, lattice, f"Vertical ribs {j}")
    for col in range(8):
        rails.box(
            (x - 0.033 + 0.00943 * col, gy - 0.0015, length / 2),
            (0.0014, 0.0015, length),
            0.0005,
        )
    horizontals = []
    for k in range(13):
        z = low + k * length / 12
        rail = Part(pack.neg, lattice, f"Rung {j}-{k}")
        rail.box((x, gy - 0.0014, z), (0.067, 0.0015, 0.00135), 0.00045)
        horizontals.append((rail, z))
    sill = Part(pack.neg, alloy, f"Plate section edge {j}")
    sill.box((x, gy, 0), (0.068, 0.005, 0.0032), 0.0008)
    layers.append((sheet, border, panel, rails, horizontals, sill))

for part in parts:
    ob = part.finish()
    for count, x, y, z in part.repeat:
        mod = ob.modifiers.new("Instances", "ARRAY")
        mod.use_relative_offset = False
        mod.use_constant_offset = True
        mod.constant_offset_displace = (x, y, z)
        mod.count = count


def section(depth):
    for index, (sheet, border, panel, rails, rungs, sill) in enumerate(layers):
        level = 1.0 - 1.275 * depth + (index - 2.5) * 0.099
        for ratio, pieces, trim in (
            (level, (panel, rails), sill),
            (level + 0.195, (sheet,), border),
        ):
            ratio = min(1.0, max(0.0, ratio))
            for part in pieces:
                part.ob.hide_render = ratio <= 0
                part.ob.location.z = low
                part.ob.scale.z = max(0.0001, ratio)
            trim.ob.hide_render = ratio <= 0
            trim.ob.location.z = low + length * ratio
        for rail, z in rungs:
            rail.ob.hide_render = z > low + length * level - 0.0008


aim = Vector((0, 0, height / 2))
yaw, tilt = 0.512, 0.282
distance = sqrt(0.2525**2 + 0.095**2 + (height / 2) ** 2) * 1.045 / sin(radians(18))
camera = node("Stationary inspection", bpy.data.cameras.new("Studio lens"))
camera.location = (
    aim + Vector((sin(yaw) * cos(tilt), -cos(yaw) * cos(tilt), sin(tilt))) * distance
)
camera.rotation_euler = (aim - camera.location).to_track_quat("-Z", "Y").to_euler()
camera.data.lens = 36 / (2 * tan(radians(18)))
camera.data.clip_start = 0.005
scene.camera = camera
area("Softbox", 15, (-0.59, -0.64, 0.89), aim, 0.63, (1, 0.94, 0.87))
area("Rim", 27, (0.13, 0.59, 0.94), aim, 0.49, (0.55, 0.77, 1))
area("Edge", 3.8, (0.77, -0.32, 0.64), aim, 0.31, (0.70, 0.87, 1))
strip = area("Strip", 2.9, (-0.23, -0.68, 0.21), aim, 0.49, (1, 0.98, 0.94))
strip.data.shape = "RECTANGLE"
strip.data.size_y = 0.058
bg.inputs[0].default_value = (0.115, 0.18, 0.28, 1)
scene.render.resolution_x = scene.render.resolution_y = int(
    os.getenv("HELTRON_SIZE", "1536")
)
scene.render.use_persistent_data = True
scene.cycles.use_animated_seed = False
scene.cycles.use_adaptive_sampling = False
scene.cycles.samples = int(os.getenv("HELTRON_SAMPLES", "28"))
scene.cycles.max_bounces = 5
scene.cycles.sample_clamp_indirect = 4
scene.render.fps = 30
scene.render.image_settings.compression = 12
scene.render.use_crop_to_border = False
bpy.context.view_layer.update()


# Only the two endpoints need the exterior. The intermediate exposures
# use the same pixel grid and a fixed Cycles render border around the moving
# plate stack, with overscan for contact shadows and filter support.
def screen(x, y, z):
    projected = world_to_camera_view(scene, camera, Vector((x, y, z)))
    return [projected.x, 1 - projected.y]


windows = []
for j in range(6):
    x = cx + j * pitch
    windows.append(
        [
            screen(x + dx, front + 0.015, z)
            for z in (high + 0.010, low - 0.010)
            for dx in (-pitch / 2, pitch / 2)
        ]
    )
xx, yy = zip(*(point for window in windows for point in window))
scene.render.border_min_x = max(0, min(xx) - 0.028)
scene.render.border_max_x = min(1, max(xx) + 0.028)
scene.render.border_min_y = max(0, 1 - max(yy) - 0.028)
scene.render.border_max_y = min(1, 1 - min(yy) + 0.028)
meta = dict(
    sku=pack.sku,
    model=pack.key,
    yaw=yaw,
    tilt=tilt,
    windows=windows,
    size=scene.render.resolution_x,
    samples=scene.cycles.samples,
    blender=bpy.app.version_string,
    device=scene.cycles.device,
)
if __name__ == "__main__":
    (out / "camera.json").write_text(json.dumps(meta, indent=2) + "\n")
    frames = os.getenv("HELTRON_FRAMES")
    frames = (
        [int(f) for f in frames.split(",")]
        if frames
        else [3, 97, 50, *(f for f in range(4, 97) if f != 50)]
    )
    print(
        "Rendering",
        pack.sku,
        pack.key,
        scene.cycles.device,
        scene.cycles.samples,
        "samples",
        flush=True,
    )
    for frame in frames:
        assert 3 <= frame <= 97
        scene.frame_set(frame)
        scene.render.use_border = frame not in (3, 97) and not os.getenv(
            "HELTRON_FULL_FRAME"
        )
        section((frame - 3) / 94)
        scene.render.filepath = str(out / f"{frame:03d}.png")
        bpy.ops.render.render(write_still=True)
