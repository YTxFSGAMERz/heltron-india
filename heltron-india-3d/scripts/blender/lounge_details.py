"""Small permanent lounge details. Share the room's Cycles bake and draw."""
from math import cos, sin, pi, tau
import bmesh
from mathutils import Vector, Matrix
from assembly import material


def fit_boards(room, bm):
    """Keep the source oak pattern and UVs with a 1.4 mm shadow joint.

    Old boards have 6–8 mm gaps and a curved 3 mm edge, so the opening
    between their flat faces can exceed a centimetre. It breaks into moving
    dark dashes at the doorway. A single 0.8 mm chamfer catches the light
    while eliminating the hidden underside bevels on every plank.
    """
    world = room.matrix_world
    inverse = world.inverted()
    uv = bm.loops.layers.uv["SurfaceUV"]
    boards = []
    remove = set()
    for face in bm.faces:
        if not room.data.materials[face.material_index].name.startswith("floor"):
            continue
        remove.update(face.verts)
        if face.normal.z > .99 and face.calc_area() > .045:
            assert len(face.loops) == 4
            boards.append((face.material_index, world @ face.calc_center_median(),
                           [(world @ loop.vert.co, loop[uv].uv.copy()) for loop in face.loops]))
    assert len(boards) == 94, "Check the floor pattern against the source room"
    bmesh.ops.delete(bm, geom=list(remove), context="VERTS")

    def panel(corners, slot):
        poly = bm.faces.new([v for v, _ in corners])
        poly.material_index = slot
        for loop, (_, coord) in zip(poly.loops, corners):
            loop[uv].uv = coord

    for slot, centre, corners in boards:
        upper = None
        for rim, height in ((0., .038), (.0008, .0372), (.0008, -.002)):
            ring = []
            for point, coord in corners:
                sx = 1 if point.x > centre.x else -1
                sy = 1 if point.y > centre.y else -1
                x = point.x + sx * (.0055 + rim)
                y = point.y + sy * (.0045 + rim)
                ring.append((bm.verts.new(inverse @ Vector((x, y, height))), coord))
            if upper is None:
                panel(ring, slot)
            else:
                for i in range(4):
                    panel([upper[i], upper[i-1], ring[i-1], ring[i]], slot)
            upper = ring
        panel(upper[::-1], slot)
    print("Refitted", len(boards), "floorboards at 12 vertices each", flush=True)


def furnish(room, bm):
    mesh = room.data
    inverse = room.matrix_world.inverted()

    def surface(name, colour, roughness):
        mesh.materials.append(material(name, colour, roughness))
        return len(mesh.materials) - 1

    def vertex(point):
        return bm.verts.new(inverse @ Vector(point))

    def face(corners, mat, smooth=True):
        f = bm.faces.new(corners)
        f.material_index = mat
        f.smooth = smooth

    terracotta = surface("Terracotta cotton", "985640", 0.89)
    linen = surface("Flax piping", "b49a74", 0.84)
    indigo = surface("Indigo handloom", "37505b", 0.93)
    ceramic = surface("Ivory stoneware", "e5dac1", 0.23)
    tea = surface("Masala chai", "a55824", 0.14)
    glaze = surface("Cobalt rim", "274250", 0.31)

    # Sewn square cushions with relaxed centre, compressed lower seam,
    # folded corners and woven stripes. Z is vertical in Blender.
    def cushion(origin, size, yaw, lean, twist, mat):
        basis = Matrix.Rotation(yaw, 3, "Z") @ Matrix.Rotation(lean, 3, "X") @ Matrix.Rotation(twist, 3, "Y")
        rows = 24
        seam = {}
        for sign in [-1, 1]:
            prev = None
            for row in range(rows + 1):
                v = 2 * row / rows - 1
                strip = []
                for col in range(rows + 1):
                    u = 2 * col / rows - 1
                    if (row, col) in seam:
                        strip.append(seam[row, col])
                        continue
                    # Folds originate at the seam, becoming smoother towards the centre.
                    a = max(0.0, 1 - u * u)
                    b = max(0.0, 1 - v * v)
                    volume = (a * b) ** 0.43
                    tuck = ((1 - a) ** 4 * sin(21 * v + u * v * 5)
                            + (1 - b) ** 4 * sin(16 * u - v * u * 6))
                    x = u * size * (0.965 - 0.055 * b + 0.018 * sin(5 * v + u))
                    z = v * size * (0.955 - 0.04 * a + 0.012 * cos(8 * u - v))
                    y = sign * volume * (size * 0.42 + 0.027 * tuck) + 0.012 * sin(2.8 * u + v)
                    y += 0.055 * a * (v - 0.2) * (v + 0.52)
                    q = vertex(Vector(origin) + basis @ Vector((x, y, z)))
                    if min(a, b) == 0:
                        seam[row, col] = q
                    strip.append(q)
                if prev:
                    for j in range(rows):
                        textile = mat
                        if mat == indigo and j in (4, 6, 17, 19):
                            textile = linen
                        face([prev[j], prev[j+1], strip[j+1], strip[j]], textile)
                prev = strip

    cushion((-1.213, 1.475, 0.827), 0.248, 0.235, -0.32, -0.12, terracotta)
    cushion((0.276, 1.412, 0.825), 0.239, -0.32, -0.28, 0.19, indigo)

    # A turned saucer, foot, tapered cup, handle and recessed tea surface
    # sit beside the computer. The laptop and its lead remain separate.
    cx, cy = 0.218, -0.52

    def lathe(profile, mat, rim=-1):
        prev = None
        n = 40
        for j, (radius, height) in enumerate(profile):
            ring = [vertex((cx + radius * cos(i * tau / n), cy + radius * sin(i * tau / n), height))
                    for i in range(n)]
            if prev:
                for i in range(n):
                    face([prev[i-1], prev[i], ring[i], ring[i-1]], glaze if j == rim else mat)
            else:
                face(list(reversed(ring)), mat, False)
            prev = ring
        face(prev, mat, False)

    lathe([(0.039, .497), (.046, .497), (.077, .505), (.083, .51), (.083, .512), (.081, .514),
           (.078, .514), (.067, .509), (.047, .503)], ceramic, 6)
    lathe([(.028, .503), (.033, .504), (.033, .51), (.037, .514), (.045, .532),
           (.05, .576), (.051, .584), (.05, .588), (.047, .588), (.046, .584),
           (.045, .571), (.041, .54), (.032, .522), (.028, .519)], ceramic, 7)
    lathe([(.044, .569), (.0455, .572), (.043, .571)], tea)
    prev = None
    n = 8
    for j in range(21):
        angle = -pi * .63 + j * pi * 1.26 / 20
        ring = []
        for i in range(n):
            a = tau * i / n
            radius = .021 + .005 * sin(a)
            x = .047 + radius * cos(angle)
            y = .005 * cos(a)
            ring.append(vertex((cx + .891 * x - .454 * y, cy + .454 * x + .891 * y,
                                .549 + radius * sin(angle))))
        if prev:
            for i in range(n):
                face([prev[i-1], prev[i], ring[i], ring[i-1]], ceramic)
        prev = ring
