"""JIS-proportioned automotive sealed maintenance-free engineering study."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from assembly import *

case = node("SMF_case")
top = node("Double_cover")
cell = node("SMF_cell_bank")
lens = node("Magic_Eye", at=(0.079, -0.038, 0.201))
alloy = node("Cast_On_Strap")
black = material("Polymer • charcoal", "242932", 0.36)
seam = material("Rubber • seal", "101419", 0.63)
lead = material("Lead • terminals", "b0b7c0", 0.33, 0.88)
resin = material("Polymer • top", "303943", 0.27)
red = material("Polymer • positive", "d20724", 0.33)
silver = material("Nickel • contact", "b9c4cf", 0.22, 0.89)
casing = Part(case, black, "Moulding")
casing.box((0, 0, 0.005), (0.257, 0.173, 0.010), 0.004)
for s in [-1, 1]:
    casing.box((0, 0.082 * s, 0.085), (0.25, 0.006, 0.16), 0.0028)
    casing.box((s * 0.122, 0, 0.085), (0.006, 0.166, 0.16), 0.0028)
    for i in range(10):
        casing.box((0.124 * s, -0.069 + i * 0.0154, 0.086), (0.006, 0.005, 0.139), 0.002)
    for i in range(2):
        casing.box((s * (0.112 + 0.006 * i), -0.085, 0.086), (0.004, 0.003, 0.144), 0.001)
    casing.box((0, s * 0.085, 0.021), (0.244, 0.003, 0.006), 0.0009)
    casing.box((0, s * 0.085, 0.156), (0.247, 0.003, 0.006), 0.0009)
for i in range(5):
    casing.box((-0.08 + 0.04 * i, 0, 0.081), (0.003, 0.16, 0.152))
sticker("auto_smf", case, 0.205, 0.106, 0.088, -0.0856)
# Six JIS wells, alternating grids and separate cast straps.
cells = [(6, 0.04, 0, 0)]
plates = Part(
    cell, material("Plate • graphite", "646f7c", 0.63, 0.6), "SMF_grids", [*cells, (9, 0, 0.016, 0)]
)
plates.box((-0.1, -0.064, 0.083), (0.033, 0.002, 0.124), 0.0007, segments=1)
Part(cell, material("PE separator • film", "d4d4ca"), "SMF_separators", [*cells, (8, 0, 0.016, 0)]).box(
    (-0.1, -0.056, 0.082), (0.034, 0.003, 0.129)
)
cast = Part(alloy, lead, "Cast_straps", cells)
for sign in [-1, 1]:
    cast.box((-0.1 + 0.01 * sign, 0, 0.147), (0.008, 0.141, 0.009), 0.0018)
    for i in range(5):
        cast.box((-0.1 + 0.01 * sign, -0.061 + i * 0.03, 0.141), (0.007, 0.005, 0.013))
Part(alloy, silver, "Series_bridges", [(5, 0.04, 0, 0)]).box(
    (-0.08, 0, 0.152), (0.026, 0.012, 0.011), 0.002
)
seals = Part(top, seam, "Labyrinth_cover")
seals.box((0, 0, 0.163), (0.258, 0.174, 0.012), 0.004)
seals.box((0, 0, 0.176), (0.254, 0.17, 0.009), 0.003)
cover = Part(top, resin, "Double_cover_moulding")
cover.box((0, 0, 0.171), (0.256, 0.173, 0.009), 0.004)
cover.box((0, 0, 0.184), (0.25, 0.168, 0.010), 0.003)
cover.box((0, 0.012, 0.193), (0.231, 0.067, 0.015), 0.004)
for side in [-1, 1]:
    for i in range(6):
        cover.box((side * (0.084 + i * 0.005), 0.009, 0.201), (0.0028, 0.051, 0.004), 0.0012)
    cover.box((side * 0.117, 0, 0.179), (0.01, 0.111, 0.02), 0.003)
    for y in [-0.05, 0.05]:
        cover.box((side * 0.114, y, 0.18), (0.012, 0.03, 0.032), 0.0035)
Part(top, black, "Carry_handle").box((0, 0.061, 0.199), (0.206, 0.019, 0.018), 0.005)
Part(top, silver, "Handle_pins", [(2, 0.21, 0, 0)]).cylinder(
    (-0.105, 0.06, 0.197), 0.005, 0.012, 16, "X"
)
for s, col in [(-1, red), (1, seam)]:
    x = s * 0.101
    Part(top, col, "Post_guard").cylinder((x, -0.058, 0.19), 0.016, 0.006, 32)
    Part(top, lead, "Positive_post" if s == -1 else "Negative_post").cylinder(
        (x, -0.058, 0.202), 0.0106, 0.021, 32, top=0.0083
    )
    cover.box((x * 0.69, -0.064, 0.191), (0.013, 0.002, 0.002), 0.0008)
    if s == -1:
        cover.box((x * 0.69, -0.064, 0.191), (0.002, 0.013, 0.002), 0.0008)
# The indicator samples a single well, with a real two-part bezel and recessed dome.
Part(lens, seam, "Eye_mount").cylinder((0, 0, -0.009), 0.016, 0.016, 40)
Part(lens, silver, "Lens_bezel").tube((0, 0, -0.001), 0.013, 0.010, 0.004, 48)
Part(lens, material("Hydrometer_reading", "45ef91", 0.16, 0, 1, 0.46), "Optical_reading").cylinder(
    (0, 0, -0.0007), 0.0097, 0.0026, 48
)
Part(lens, material("Hydrometer_lens", "d9edfc", 0.07, 0.14, 0.16), "Optical_glass").cylinder(
    (0, 0, 0.001), 0.010, 0.0025, 48, top=0.009
)
finish_product("auto_smf", (0.266, -0.514, 0.377), (0, 0, 0.094))
