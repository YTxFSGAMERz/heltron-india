"""Vision 2027. Four 3.2 V prismatic cells in series, isolated case and FR-4 BMS."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from assembly import *

stack = node("Prismatic_cells")
frame = node("Compression_frame")
bus = node("Copper_busbars")
electronics = node("Smart_BMS")
aluminium = material("Aluminium • bead blasted", "b3b9c0", 0.37, 0.82)
nickel = material("Nickel • fastener", "c3ccd1", 0.28, 0.92)
rubber = material("Insulating polymer", "212b36", 0.48)
copper = material("Copper • strap", "db8950", 0.27, 0.93)
film = material("Insulated cell wrap", "197f9b", 0.32)
red = material("Polymer • positive", "e33d39", 0.43)
count = [(4, 0.064, 0, 0)]
x = -0.096
Part(stack, film, "Insulated_cell_cases", count).box(
    (x, 0, 0.095), (0.062, 0.16, 0.177), 0.005, segments=5
)
Part(stack, aluminium, "Aluminum_cells", count).box((x, 0, 0.184), (0.060, 0.157, 0.006), 0.002)
Part(stack, rubber, "Compression_pads", [(3, 0.064, 0, 0)]).box(
    (-0.064, 0, 0.095), (0.0015, 0.151, 0.17)
)
vent = Part(stack, rubber, "Pressure_relief_vents", count)
vent.box((x, 0, 0.187), (0.018, 0.034, 0.003), 0.0012)
metal = Part(stack, nickel, "Rupture_discs", count)
metal.box((x, 0, 0.1885), (0.015, 0.030, 0.0025), 0.001)
Part(stack, rubber, "Vent_score", count).box((x, 0, 0.18985), (0.001, 0.024, 0.00055))
for s in [-1, 1]:
    for n in range(2):
        color = red if (-1) ** n == s else rubber
        Part(stack, color, "Terminal_insulator", [(2, 0.128, 0, 0)]).box(
            (x + n * 0.064, 0.052 * s, 0.191), (0.026, 0.034, 0.009), 0.003
        )
    metal.cylinder((x, s * 0.052, 0.197), 0.009, 0.008, 24)
    metal.cylinder((x, s * 0.052, 0.205), 0.0062, 0.008, 6)
for i in range(3):
    strip = Part(bus, copper, "Busbar_" + str(i + 1))
    strip.box((x + 0.032 + i * 0.064, (-1) ** i * 0.052, 0.201), (0.085, 0.019, 0.004), 0.0017)
    for p in [-1, 1]:
        strip.box((x + 0.032 + i * 0.064 + 0.006 * p, (-1) ** i * 0.052, 0.203), (0.002, 0.019, 0.001))
# Insulated bottom tray, thick end plates and mechanical tension rods.
body = Part(frame, rubber, "Insulated_base")
body.box((0, 0, 0.006), (0.29, 0.183, 0.012), 0.004)
end = Part(frame, aluminium, "Rigid_endplates", [(2, 0.271, 0, 0)])
end.box((-0.1355, 0, 0.101), (0.014, 0.184, 0.2), 0.005)
for i in range(6):
    end.box((-0.144, -0.055 + i * 0.022, 0.103), (0.005, 0.009, 0.128), 0.002)
for s in [-1, 1]:
    rods = Part(frame, nickel, "Tie_rods", [(2, 0, 0, 0.137)])
    rods.cylinder((0, s * 0.087, 0.03), 0.0031, 0.309, 16, "X")
    for t in [-1, 1]:
        rods.cylinder((t * 0.147, s * 0.087, 0.03), 0.0064, 0.009, 6, "X")
body.box((0, -0.083, 0.094), (0.205, 0.005, 0.112), 0.002)
sticker("smart_lifepo4", frame, 0.195, 0.101, 0.094, -0.0857)
# FR-4 / 4S educational controller. Isolating pillars hold the entire board
# outside the metal tension rods. The shunts remain separately addressable.
electronics.location.y = 0.011
pcb = Part(electronics, material("FR-4 • solder mask", "175348", 0.52), "FR4_controller")
pcb.box((0, 0.087, 0.145), (0.235, 0.004, 0.096), 0.0016)
chip = Part(electronics, rubber, "BMS_processor")
chip.box((-0.035, 0.092, 0.151), (0.027, 0.005, 0.028), 0.0012)
power = Part(electronics, rubber, "MOSFET_banks", [(4, 0.015, 0, 0)])
power.box((-0.102, 0.092, 0.128), (0.0108, 0.0055, 0.014), 0.0007)
power.box((-0.102, 0.092, 0.168), (0.0108, 0.0055, 0.014), 0.0007)
fin = Part(electronics, aluminium, "Power_stage_heatsink")
fin.box((0.061, 0.094, 0.145), (0.075, 0.006, 0.061), 0.002)
for i in range(11):
    fin.box((0.03 + i * 0.006, 0.1, 0.145), (0.003, 0.013, 0.057), 0.0012)
gold = material("Immersion gold", "c6a363", 0.36, 0.73)
pins = Part(electronics, gold, "Balance_header", [(12, 0.004, 0, 0)])
pins.box((-0.02, 0.093, 0.183), (0.0013, 0.014, 0.005))
# Separated solder joints, silk mask, vias and test pads. The copper tracks
# illustrate sensor paths only. They are not a circuit design.
joints = Part(electronics, nickel, "SMT_pads")
screen = Part(electronics, material("Screen • white", "b9ded3", 0.69), "Board_silk")
vias = Part(electronics, gold, "Gold_test_points")
tracks = Part(electronics, material("Covered copper", "357153", 0.51, 0.13), "Balance_tracks")
for sign in [-1, 1]:
    for n in range(12):
        u = (n - 5.5) * 0.00192
        joints.box((-0.035 + u, 0.09, 0.151 + sign * 0.0146), (0.0008, 0.0018, 0.0028))
        joints.box((-0.035 + sign * 0.014, 0.09, 0.151 + u), (0.0027, 0.0018, 0.00082))
    for i in range(4):
        xx = -0.102 + 0.015 * i
        for j in range(3):
            joints.box((xx + (j - 1) * 0.003, 0.0904, 0.148 + sign * 0.011), (0.00145, 0.002, 0.005))
        tracks.box((xx - 0.0069, 0.0893, 0.148 + sign * 0.011), (0.00055, 0.00035, 0.041))
        joints.box((xx, 0.0906, 0.148 + sign * 0.029), (0.0091, 0.0022, 0.003))
    for k in range(4):
        xpos = -0.017 + k * 0.010
        for j in range(4):
            z = 0.152 + sign * (0.0034 + 0.006 * j)
            chip.box((xpos, 0.0904, z), (0.005, 0.002, 0.0025))
            for end in (-1, 1):
                joints.box((xpos + end * 0.003, 0.0903, z), (0.0015, 0.0019, 0.0026))
        tracks.box((xpos + 0.004, 0.0893, 0.152), (0.00054, 0.0003, 0.052))
    screen.box((0, 0.08934, 0.145 + sign * 0.044), (0.211, 0.00036, 0.0007))
    for i in range(10):
        trackZ = 0.113 + sign * 0.002 + i * 0.00099
        tracks.box((0.022, 0.08932, trackZ), (0.132, 0.00037, 0.00048))
        vias.cylinder((-0.046, 0.0898, trackZ), 0.00052, 0.00055, 8, "Y")
    for z in (0.105, 0.185):
        xx = sign * 0.109
        chip.cylinder((xx, 0.080, z), 0.0056, 0.013, 16, "Y")
        joints.cylinder((xx, 0.0903, z), 0.0039, 0.003, 16, "Y")
        chip.box((xx, 0.092, z), (0.0043, 0.0005, 0.00085))
for i in range(4):
    xx = x + 0.064 * i
    for k in range(4):
        vias.cylinder((xx + (k - 1.5) * 0.004, 0.08962, 0.1025), 0.00101, 0.0009, 10, "Y")
    screen.box((xx, 0.08964, 0.116), (0.012, 0.0003, 0.00061))
for j in range(9):
    tracks.box((-0.081, 0.08926, 0.144 + j * 0.00092), (0.061, 0.00037, 0.00042))
    tracks.box((0.03, 0.08926, 0.18 + j * 0.00084), (0.14, 0.00037, 0.00047))
    vias.cylinder((-0.109, 0.08967, 0.141 + j * 0.00171), 0.00059, 0.0007, 10, "Y")
trace = Part(electronics, material("Balance trace", "66eec5", 0.43, 0, 1, 0.5), "Shunts", count)
trace.box((x, 0.09, 0.112), (0.011, 0.003, 0.005), 0.001)
# Four separate sense leads follow the back edge, independent of the copper power path.
sense = Part(electronics, red, "Cell_sense_harness", count)
sense.cylinder((x, 0.064, 0.204), 0.0011, 0.046, 10, "Y")
sense.cylinder((x, 0.087, 0.199), 0.0011, 0.013, 10)
finish_product("smart_lifepo4", (0.34, -0.514, 0.48), (0, 0, 0.1))
