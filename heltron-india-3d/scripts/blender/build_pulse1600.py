"""Parametric six-bay HADI-style tubular study. Distances from the HTB catalog."""

import sys, os, json
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from assembly import *

sku = os.environ.get("HELTRON_SKU", "HTB-150TT")
record = json.loads((WORK / "labels" / "engineering.json").read_text())[sku]
key = record["model"]
w, d, height = [v * 0.001 for v in (record["dimensionsMm"] or [486, 183, 318])]
h = height - 0.076
pitch = (w - 0.025) / 6
cx = -pitch * 2.5
cell = [(6, pitch, 0, 0)]
groups = [
    node(n)
    for n in (
        "01_PPCP_Container",
        "02_Lid_And_6_Ceramic_Floats",
        "03_Electrolyte_Volume",
        "04_Positive_Spines_And_Gauntlets",
        "05_PE_Envelope_Separators",
        "06_Negative_Flat_Plates",
        "07_Collector_Bars_And_Terminals",
    )
]
case, lid, liquid, pos, sep, neg, bars = groups
case["sku"] = sku
case["heightMm"] = int(round(height * 1000))
case["approximateEnvelope"] = not bool(record["dimensionsMm"])
ivory = material("PPCP • satin shell", "f3f3ef", 0.33)
shadow = material("PPCP • recess", "c8cdcf", 0.39)
graphite = material("Polymer • graphite", "20232a", 0.27)
ebony = material("Rubber • inset", "101215", 0.71)
ring = material("Ceramic • satin", "faf8ee", 0.28)
floatGlass = material("Polymer • clear float", "c9e1e7", 0.19, 0, 0.48)
green = material("Polymer • indicator", "1aab7f", 0.29)
red = material("Polymer • positive", "de1225", 0.32)
iron = material("Lead • spine", "9ba1a4", 0.36, 0.86)
strap = material("Collector alloy", "bbc2c5", 0.29, 0.93)
copper = material("Brass • stud", "c89552", 0.27, 0.86)
# A hollow shell and six genuinely divided fluid bays.
body = Part(case, ivory, "Moulded_vessel")
body.box((0, 0, 0.008), (w - 0.009, d - 0.01, 0.016), 0.005)
for sign in (-1, 1):
    body.box((0, sign * (d / 2 - 0.008), h / 2), (w - 0.009, 0.008, h - 0.003), 0.0028)
    body.box((sign * (w / 2 - 0.008), 0, h / 2), (0.008, d - 0.012, h - 0.002), 0.003)
    for i in range(7):
        y = -0.069 + 0.023 * i
        body.box((sign * (w / 2 - 0.004), y, h / 2 - 0.002), (0.007, 0.008, h - 0.021), 0.0024)
    for i in range(3):
        x = sign * (w / 2 - 0.016 - i * 0.012)
        for k in (-1, 1):
            body.box((x, k * (d / 2 - 0.004), h / 2 - 0.002), (0.007, 0.007, h - 0.025), 0.0023)
    for z in (0.021, h - 0.026):
        body.box((0, sign * (d / 2 - 0.0048), z), (w - 0.008, 0.007, 0.008), 0.0025)
    for a in (-1, 1):
        body.box((sign * (w / 2 - 0.024), a * (d / 2 - 0.004), h * 0.48), (0.042, 0.006, 0.007), 0.002)
for i in range(1, 6):
    body.box(((i - 3) * pitch, 0, h * 0.49), (0.0032, d - 0.019, h - 0.016), 0.001)
for i in (-1, 1):
    body.box((0, i * 0.046, 0.020), (w - 0.017, 0.005, 0.009), 0.001)
body.box((0, -d / 2 + 0.003, h * 0.51), (w - 0.096, 0.004, h * 0.755), 0.0018)
width = min(w - 0.112, h * 1.38)
sticker(key, case, width, width * 0.5, h * 0.515, -d / 2 + 0.00025)
rim = Part(case, shadow, "Inset_seam")
rim.box((0, 0, h - 0.001), (w, d, 0.004), 0.0016)
# Raised double lip, vented shoulders, frame, insulating pull grips.
roof = Part(lid, graphite, "Injection_moulded_double_lid")
roof.box((0, 0, h + 0.006), (w, d, 0.013), 0.004)
roof.box((0, 0, h + 0.018), (w - 0.009, d - 0.008, 0.017), 0.006)
roof.box((0, 0, h + 0.029), (w - 0.054, d - 0.031, 0.012), 0.004)
for sign in (-1, 1):
    roof.box((0, sign * (d / 2 - 0.008), h + 0.015), (w - 0.015, 0.009, 0.011), 0.002)
    for a in (-1, 1):
        roof.box((sign * (w / 2 - 0.02), a * 0.044, h + 0.025), (0.024, 0.019, 0.017), 0.004)
    roof.box((sign * (w / 2 - 0.018), 0, h + 0.033), (0.016, 0.101, 0.016), 0.005)
    roof.box((0, sign * 0.051, h + 0.035), (w - 0.069, 0.004, 0.004), 0.0018)
seal = Part(lid, ebony, "Weather_seal")
seal.box((0, 0, h + 0.010), (w - 0.002, d - 0.001, 0.003), 0.001)
for sign in (-1, 1):
    for i in range(35):
        seal.box(
            (-0.188 + 0.011 * i, sign * (d / 2 - 0.013), h + 0.022),
            (0.004, 0.008, 0.003),
            0.0008,
            segments=1,
        )
capY = 0.018
feet = Part(lid, ring, "Six_ceramic_float_seats", cell)
feet.cylinder((cx, capY, h + 0.036), 0.013, 0.004, 32)
feet.cylinder((cx, capY, h + 0.041), 0.0098, 0.007, 32, top=0.0095)
feet.cylinder((cx, capY, h + 0.074), 0.0063, 0.004, 24, top=0.0053)
for i in range(15):
    a = i * pi * 2 / 15
    feet.cylinder((cx + 0.0096 * cos(a), capY + 0.0096 * sin(a), h + 0.041), 0.00071, 0.005, 6)
Part(lid, floatGlass, "Sight_glass", cell).cylinder((cx, capY, h + 0.058), 0.0077, 0.029, 20, top=0.006)
Part(lid, green, "Full_indicator", cell).cylinder((cx, capY, h + 0.068), 0.0068, 0.002, 24).cylinder(
    (cx, capY, h + 0.056), 0.0025, 0.024, 16
)
Part(lid, red, "Minimum_indicator", cell).cylinder((cx, capY, h + 0.045), 0.008, 0.002, 24)
# Plate packs. Broad faces are perpendicular to depth. Interleaved negatives,
# porous envelopes and gauntlets share identical local cell spacing.
water = material("Electrolyte • translucent", "4faebb", 0.2, 0, 0.15)
Part(liquid, water, "Six_liquid_bays", cell).box(
    (cx, 0, (h - 0.012) / 2), (pitch - 0.0055, d - 0.028, h - 0.060), 0.002
)
active = material("Positive • oxide", "9a6045", 0.86)
sleeve = material("Gauntlet • woven PET", "e8d6ad", 0.78)
membrane = material("PE separator • ivory", "e1e5df", 0.78)
paste = material("Negative • lead paste", "66717c", 0.73, 0.24)
grid = material("Negative • grid", "99a8b4", 0.48, 0.7)
zh = (h - 0.022) / 2
length = h - 0.092
gap = (d - 0.054) / 8
pRows = [*cell, (8, 0, gap, 0)]
nRows = [*cell, (9, 0, gap, 0)]
p0 = -gap * 3.5
n0 = -gap * 4
tubes = [*pRows, (8, 0.0085, 0, 0)]
x0 = cx - 0.02975
Part(pos, iron, "HADI_spines", tubes).cylinder((x0, p0, zh + 0.007), 0.00164, length + 0.017, 10)
Part(pos, active, "Oxide_cores", tubes).cylinder((x0, p0, zh), 0.00372, length - 0.005, 12)
Part(pos, sleeve, "Woven_gauntlets", tubes).tube(
    (x0, p0, zh - 0.003), 0.00403, 0.00376, length - 0.012, 12
)
fin = Part(pos, ring, "Insulating_boot", pRows)
fin.box((cx, p0, zh - length / 2), (0.070, 0.009, 0.005), 0.001)
cap = Part(pos, iron, "Spine_heads", pRows)
cap.box((cx, p0, h - 0.047), (0.068, 0.005, 0.008), 0.001)
cap.box((cx - 0.022, p0, h - 0.034), (0.012, 0.005, 0.021), 0.001)
Part(sep, membrane, "Envelope_walls", [*pRows, (2, 0, 0.0106, 0)]).box(
    (cx, p0 - 0.0053, zh), (0.072, 0.00086, length + 0.004), 0.0003, segments=1
)
ps = Part(sep, membrane, "Envelope_fold", pRows)
ps.box((cx, p0, zh - length / 2 - 0.002), (0.072, 0.011, 0.001))
for sign in (-1, 1):
    ps.box((cx + sign * 0.0354, p0, zh), (0.001, 0.0108, length + 0.004))
Part(neg, paste, "Sponge_lead_plates", nRows).box((cx, n0, zh), (0.067, 0.0034, length), 0.001)
lattice = Part(neg, grid, "Cast_plate_lattice", nRows)
for i in range(8):
    lattice.box((cx - 0.033 + 0.00943 * i, n0, zh), (0.0016, 0.0039, length))
for i in range(13):
    lattice.box((cx, n0, zh - length / 2 + i * length / 12), (0.067, 0.00394, 0.0016))
lattice.box((cx + 0.022, n0, h - 0.039), (0.012, 0.0038, 0.034), 0.001)
# Series links, insulated end terminals, ring bosses, tapped brass studs, raised polarity.
links = Part(bars, strap, "Cast_on_straps", cell)
for s in (-1, 1):
    links.box((cx + s * 0.022, 0, h - 0.021), (0.016, d - 0.042, 0.011), 0.0024)
Part(bars, strap, "Intercell_links", [(5, pitch, 0, 0)]).box(
    (cx + pitch / 2, 0.009, h - 0.012), (pitch - 0.032, 0.016, 0.014), 0.0026
)
posts = Part(bars, strap, "Terminal_castings")
stud = Part(bars, copper, "Threaded_brass")
marks = Part(lid, ring, "Polarity_marks")
for s, m in ((-1, red), (1, ebony)):
    x = s * (pitch * 2.5 + 0.018)
    y = -0.047
    posts.cylinder((x, y, h + 0.009), 0.0094, 0.059)
    posts.cylinder((x, y, h + 0.047), 0.014, 0.022, 32, top=0.012)
    posts.tube((x, y, h + 0.058), 0.013, 0.006, 0.006, 24)
    stud.cylinder((x, y, h + 0.061), 0.0053, 0.008, 20)
    stud.cylinder((x, y, h + 0.066), 0.0081, 0.0045, 6)
    Part(lid, m, "Positive_terminal_boot" if s < 0 else "Negative_terminal_boot").cylinder(
        (x, y, h + 0.032), 0.020, 0.012, 32, top=0.018
    )
    marks.box((s * 0.18, y, h + 0.037), (0.021, 0.004, 0.002), 0.00065)
    if s < 0:
        marks.box((s * 0.18, y, h + 0.037), (0.004, 0.021, 0.002), 0.00065)
if __name__ == "__main__":
    finish_product(key, (0.535, -1.02, 0.585), (0, 0, height * 0.51), groups)
