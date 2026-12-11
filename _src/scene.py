import bpy, math, sys, os
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
RX = int(argv[0]) if len(argv) > 0 else 640
RY = int(argv[1]) if len(argv) > 1 else 360
SAMPLES = int(argv[2]) if len(argv) > 2 else 16
OUT = argv[3] if len(argv) > 3 else "/home/claude/render/test.png"
MODE = argv[4] if len(argv) > 4 else "hero"
NIGHT = MODE.endswith("_night")
MODE = MODE.replace("_night", "")
HERE = "/home/claude/render/"

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

# ---------- materials ----------
def mat(name, color, rough=0.5, metal=0.0, coat=0.0, emit=None, estr=0.0, transm=0.0, alpha=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    if coat:
        p.inputs["Coat Weight"].default_value = coat
        p.inputs["Coat Roughness"].default_value = 0.08
    if emit:
        p.inputs["Emission Color"].default_value = (*emit, 1)
        p.inputs["Emission Strength"].default_value = estr
    if transm:
        p.inputs["Transmission Weight"].default_value = transm
        p.inputs["IOR"].default_value = 1.45
    return m

def img_mat(name, path, estr=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes.get("Principled BSDF")
    t = nt.nodes.new("ShaderNodeTexImage")
    t.image = bpy.data.images.load(path)
    nt.links.new(t.outputs["Color"], p.inputs["Base Color"])
    nt.links.new(t.outputs["Color"], p.inputs["Emission Color"])
    p.inputs["Emission Strength"].default_value = estr
    p.inputs["Roughness"].default_value = 0.15
    return m

def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)

M = {
    "body": mat("body", srgb("0c0c0e"), 0.32, 0.0, coat=0.6),
    "red": mat("red", srgb("e60008"), 0.35, coat=0.5),
    "redglow": mat("redglow", srgb("e60008"), 0.5, emit=srgb("ff1a1a"), estr=6),
    "chrome": mat("chrome", srgb("b8bcc2"), 0.22, 1.0),
    "rubber": mat("rubber", srgb("141414"), 0.8),
    "led": mat("led", (1, 1, 1), 0.3, emit=(1, 1, 1), estr=25),
    "facade": mat("facade", srgb("d4d6d9"), 0.4, 0.3),
    "facade2": mat("facade2", srgb("e8e6e1"), 0.55),
    "glass": mat("glass", srgb("c9d6df"), 0.03, 0.0, transm=0.85),
    "interior": mat("interior", srgb("e9e0d2"), 0.6, emit=srgb("ffe9c7"), estr=0.6),
    "door": mat("door", srgb("cfd2d6"), 0.5, 0.6),
    "cardboard": mat("cardboard", srgb("b88b5a"), 0.85),
    "tape": mat("tape", srgb("d8c29a"), 0.5),
    "wrap": mat("wrap", srgb("e9e4da"), 0.25, transm=0.0),
    "pallet": mat("pallet", srgb("a07a4e"), 0.9),
    "white": mat("white", srgb("eef0f2"), 0.35, coat=0.4),
    "grey": mat("grey", srgb("8a8f96"), 0.4, 0.5),
    "yellow": mat("yellow", srgb("d9a400"), 0.4, coat=0.3),
    "dark": mat("dark", srgb("24262a"), 0.5),
    "vest": mat("vest", srgb("e9ff3a"), 0.6),
    "skin": mat("skin", srgb("a8774f"), 0.6),
    "steel": mat("steel", srgb("5b6068"), 0.4, 0.7),
    "orange": mat("orange", srgb("e46b16"), 0.45),
    "screen": img_mat("screen", HERE + "screen.png", estr=4.0),
    "badge": img_mat("badge", HERE + "badge.png", estr=0.4),
}

# ---------- helpers ----------
def box(name, size, loc, m, bevel=0.0, seg=3, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        b = o.modifiers.new("bev", "BEVEL")
        b.width = bevel
        b.segments = seg
        b.limit_method = "ANGLE"
    o.data.materials.append(m)
    for p in o.data.polygons:
        p.use_smooth = True
    if parent:
        o.parent = parent
    return o

def cyl(name, r, h, loc, m, rot=(0, 0, 0), verts=48, parent=None, bevel=0.0):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, rotation=rot, vertices=verts)
    o = bpy.context.object
    o.name = name
    o.data.materials.append(m)
    bpy.ops.object.shade_smooth()
    if bevel:
        b = o.modifiers.new("bev", "BEVEL"); b.width = bevel; b.segments = 3; b.limit_method = "ANGLE"
    if parent:
        o.parent = parent
    return o

def empty(name, loc, rz=0.0):
    e = bpy.data.objects.new(name, None)
    sc.collection.objects.link(e)
    e.location = loc
    e.rotation_euler = (0, 0, rz)
    return e

# ---------- Droplet (Droppey cargo unit) ----------
def droplet(loc, rz, cargo=0):
    root = empty("droplet", loc, rz)
    L, Wd, Hd = 1.25, 0.80, 0.30      # deck length (x), width (y), height
    z0 = 0.09
    box("deck", (L, Wd, Hd), (0, 0, z0 + Hd / 2), M["body"], bevel=0.05, parent=root)
    # red stripe band around the deck
    box("stripe", (L + 0.006, Wd + 0.006, 0.035), (0, 0, z0 + Hd * 0.55), M["red"], bevel=0.012, parent=root)
    # top plate
    box("top", (L - 0.06, Wd - 0.06, 0.02), (0, 0, z0 + Hd + 0.005), M["dark"], bevel=0.01, parent=root)
    # skirt / wheels
    box("skirt", (L - 0.12, Wd - 0.1, 0.09), (0, 0, z0 / 2 + 0.01), M["rubber"], bevel=0.02, parent=root)
    for sx in (-0.42, 0.42):
        for sy in (-0.34, 0.34):
            cyl("wheel", 0.1, 0.07, (sx, sy, 0.1), M["rubber"], rot=(math.pi / 2, 0, 0), parent=root)
    # front LEDs (front = +x)
    for sy in (-0.24, 0.24):
        box("led", (0.01, 0.16, 0.025), (L / 2 + 0.002, sy, z0 + Hd * 0.78), M["led"], bevel=0.005, parent=root)
    # "D." badge on the front face, centred
    bpy.ops.mesh.primitive_plane_add(size=0.13, location=(L / 2 + 0.004, 0, z0 + Hd * 0.3), rotation=(math.pi / 2, 0, math.pi / 2))
    bd = bpy.context.object; bd.data.materials.append(M["badge"]); bd.parent = root
    # mast at the FRONT short edge, above the badge
    mx = L / 2 - 0.09
    top = z0 + Hd
    mh = 1.05
    cyl("mast", 0.028, mh, (mx, 0, top + mh / 2), M["chrome"], parent=root)
    cyl("mastbase", 0.06, 0.05, (mx, 0, top + 0.025), M["dark"], parent=root)
    # handles
    for sy in (-0.17, 0.17):
        cyl("hpost", 0.013, 0.16, (mx, sy * 0.55, top + mh - 0.28), M["chrome"], rot=(0, 0, 0), parent=root)
    cyl("handle", 0.016, 0.34, (mx, 0, top + mh - 0.2), M["chrome"], rot=(math.pi / 2, 0, 0), parent=root)
    # face screen housing + screen, facing +x
    box("head", (0.07, 0.42, 0.31), (mx + 0.01, 0, top + mh + 0.1), M["body"], bevel=0.025, parent=root)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(mx + 0.047, 0, top + mh + 0.1), rotation=(math.pi / 2, 0, math.pi / 2))
    s = bpy.context.object; s.scale = (0.37, 0.26, 1); s.data.materials.append(M["screen"]); s.parent = root
    box("headstripe", (0.072, 0.422, 0.014), (mx + 0.01, 0, top + mh - 0.05), M["red"], bevel=0.004, parent=root)
    # cargo cartons
    if cargo:
        cz = top + 0.02
        sizes = [((0.5, 0.36, 0.32), (-0.22, -0.18)), ((0.5, 0.36, 0.32), (-0.22, 0.19)),
                 ((0.42, 0.34, 0.26), (-0.2, 0.0)), ((0.36, 0.3, 0.3), (0.18, -0.15))]
        for i, (sz, (px, py)) in enumerate(sizes[:cargo]):
            zz = cz + sz[2] / 2 + (0.32 if i == 2 else 0)
            box("carton", sz, (px, py, zz), M["cardboard"], bevel=0.01, parent=root)
            box("tape", (sz[0] + 0.002, 0.05, 0.004), (px, py, zz + sz[2] / 2), M["tape"], parent=root)
    return root

# ---------- generic AMR (another brand, neutral) ----------
def amr(loc, rz):
    root = empty("amr", loc, rz)
    cyl("base", 0.38, 0.34, (0, 0, 0.21), M["white"], parent=root, bevel=0.03)
    cyl("bumper", 0.385, 0.06, (0, 0, 0.08), M["dark"], parent=root)
    cyl("lidar", 0.08, 0.07, (0.18, 0, 0.42), M["dark"], parent=root)
    for z in (0.75, 1.05):
        cyl("shelf", 0.34, 0.03, (0, 0, z), M["white"], parent=root, bevel=0.01)
    for a in range(3):
        t = a * 2 * math.pi / 3
        cyl("post", 0.015, 0.7, (0.27 * math.cos(t), 0.27 * math.sin(t), 0.73), M["grey"], parent=root)
    box("shelfbox", (0.3, 0.24, 0.2), (0, 0, 0.87), M["cardboard"], bevel=0.01, parent=root)
    return root

# ---------- generic electric forklift ----------
def forklift(loc, rz):
    root = empty("forklift", loc, rz)
    box("chassis", (1.7, 1.0, 0.55), (0, 0, 0.45), M["white"], bevel=0.06, parent=root)
    box("counter", (0.5, 1.0, 0.75), (-0.65, 0, 0.75), M["white"], bevel=0.08, parent=root)
    box("seat", (0.45, 0.5, 0.12), (-0.25, 0, 0.82), M["dark"], bevel=0.04, parent=root)
    for sx in (0.55, -0.55):
        for sy in (-0.45, 0.45):
            cyl("tyre", 0.22, 0.2, (sx, sy, 0.22), M["rubber"], rot=(math.pi / 2, 0, 0), parent=root)
    # overhead guard
    for sx in (0.35, -0.45):
        for sy in (-0.45, 0.45):
            box("guardpost", (0.05, 0.05, 1.3), (sx, sy, 1.35), M["dark"], parent=root)
    box("roof", (0.9, 1.0, 0.05), (-0.05, 0, 2.0), M["dark"], parent=root)
    # mast + forks
    for sy in (-0.3, 0.3):
        box("mastrail", (0.08, 0.08, 2.2), (0.92, sy, 1.2), M["grey"], parent=root)
    box("carriage", (0.06, 0.8, 0.4), (0.98, 0, 0.45), M["grey"], parent=root)
    for sy in (-0.22, 0.22):
        box("fork", (1.0, 0.1, 0.04), (1.5, sy, 0.12), M["grey"], parent=root)
    # load: pallet + wrapped cartons
    box("pallet", (1.0, 0.9, 0.12), (1.55, 0, 0.2), M["pallet"], bevel=0.005, parent=root)
    box("load", (0.95, 0.85, 0.75), (1.55, 0, 0.64), M["wrap"], bevel=0.03, parent=root)
    box("strip", (0.97, 0.87, 0.06), (1.55, 0, 0.5), M["yellow"], parent=root)
    return root

def pallet_stack(loc, rz, h=1.1):
    root = empty("pstack", loc, rz)
    box("pallet", (1.2, 1.0, 0.14), (0, 0, 0.07), M["pallet"], bevel=0.005, parent=root)
    box("load", (1.15, 0.95, h), (0, 0, 0.14 + h / 2), M["wrap"], bevel=0.04, parent=root)
    return root

# ---------- environment ----------
bpy.ops.mesh.primitive_plane_add(size=2400, location=(0, 0, 0))
g = bpy.context.object
gm = mat("ground", srgb("e4e1db"), 0.16 if MODE == "hero" else 0.38, coat=0.0)
if NIGHT:
    gm = mat("groundN", srgb("17181b") if MODE == "hero" else srgb("2b2c30"), 0.11 if MODE == "hero" else 0.3, coat=0.0)
if MODE == "droplet":
    g.is_shadow_catcher = True
g.data.materials.append(gm)

# painted lanes + red permit path (dashed)
def lane(x0, y0, x1, y1, w, m, dash=None, z=0.002):
    v = Vector((x1 - x0, y1 - y0, 0)); L = v.length; ang = math.atan2(v.y, v.x)
    if not dash:
        box("lane", (L, w, 0.002), ((x0 + x1) / 2, (y0 + y1) / 2, z), m, rot=(0, 0, ang))
        return
    n = int(L / (dash * 2))
    for i in range(n):
        t = (i * 2 * dash + dash / 2) / L
        box("dash", (dash, w, 0.002), (x0 + v.x * t, y0 + v.y * t, z), m, rot=(0, 0, ang))

BY = 66.0
white_paint = mat("paint", srgb("f7f6f3") if not NIGHT else srgb("6d6f75"), 0.4)
if MODE == "hero":
  lane(-40, BY-10.5, 40, BY-10.5, 0.12, white_paint)
  lane(-40, -6.8, 40, -6.8, 0.12, white_paint)
  for x in (-16.5, -11.5, -6.5, -1.5, 3.5, 8.5, 13.5, 18.5, 23.5, 28.5, 33.5):
    lane(x, BY-10.5, x, BY-0.3, 0.1, white_paint)

# ---------- building ----------
def build_building():
    global BY
    BY = 66.0
    BW, BD, BH = 74.0, 30.0, 12.0
    box("bldg", (BW, BD, BH), (0, BY + BD / 2, BH / 2), M["facade"], bevel=0.15)
    # light upper cladding band
    box("band", (BW + 0.05, BD + 0.05, 2.2), (0, BY + BD / 2, BH - 1.1), M["facade2"], bevel=0.05)
    # red accent line under the band
    box("redline", (BW + 0.08, BD + 0.08, 0.16), (0, BY + BD / 2, BH - 2.28), M["red"])
    # vertical cladding ribs on facade
    for i in range(-36, 37, 2):
        box("rib", (0.08, 0.06, BH - 2.4), (i, BY - 0.03, (BH - 2.4) / 2), M["dark"])
    # glass office block (left) with warm interior
    OX = -27.0
    box("office", (12.0, 4.0, 8.2), (OX, BY - 1.8, 4.1), M["glass"], bevel=0.05)
    box("officein", (11.6, 3.4, 7.8), (OX, BY - 1.7, 4.1), M["interior"])
    for z in (2.7, 5.4):
        box("slab", (12.05, 4.05, 0.18), (OX, BY - 1.8, z), M["facade2"])
    for x in range(-5, 6, 2):
        box("mullion", (0.06, 0.06, 8.2), (OX + x, BY - 3.82, 4.1), M["dark"])
    box("officeroof", (12.3, 4.3, 0.35), (OX, BY - 1.8, 8.35), M["facade2"])
    # loading docks with doors (right part)
    for i, x in enumerate((-14.0, -9.0, -4.0, 1.0, 6.0, 11.0, 16.0, 21.0, 26.0, 31.0)):
        box("dockframe", (3.6, 0.3, 4.3), (x, BY - 0.12, 2.15), M["dark"])
        door = box("door", (3.2, 0.2, 3.9), (x, BY - 0.2, 1.95 + (1.4 if i == 1 else 0)), M["door"])
        if i == 1:
            box("dockin", (3.2, 0.1, 1.4), (x, BY - 0.02, 0.7), M["interior"])
        for zz in range(0, 8):
            box("doorline", (3.2, 0.21, 0.02), (x, BY - 0.21, 0.4 + zz * 0.48 + (1.4 if i == 1 else 0)), M["grey"]) if zz * 0.48 + 0.4 < 3.9 else None
        box("canopy", (3.9, 1.3, 0.12), (x, BY - 0.65, 4.55), M["dark"])
        box("bumperL", (0.2, 0.25, 0.5), (x - 1.5, BY - 0.35, 0.95), M["rubber"])
        box("bumperR", (0.2, 0.25, 0.5), (x + 1.5, BY - 0.35, 0.95), M["rubber"])


if MODE == "hero":
    build_building()

# distant hills (hero only)
if MODE == "hero":
    hill = mat("hill", srgb("c3cdd8"), 1.0)
    hill2 = mat("hill2", srgb("d2d9e1"), 1.0)
    for (x, y, sx, sy, sz, m) in [(-260, 420, 260, 80, 46, hill), (-40, 470, 220, 90, 58, hill2), (190, 430, 240, 70, 40, hill),
                                  (380, 480, 220, 80, 52, hill2), (-430, 470, 200, 80, 50, hill2)]:
        bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(x, y, 0), segments=48, ring_count=24)
        h = bpy.context.object; h.scale = (sx, sy, sz); h.data.materials.append(m); bpy.ops.object.shade_smooth()

def worker(loc, rz):
    root = empty("worker", loc, rz)
    cyl("legs", 0.16, 0.85, (0, 0, 0.43), M["dark"], parent=root)
    cyl("torso", 0.21, 0.6, (0, 0, 1.15), M["vest"], parent=root)
    cyl("arms", 0.075, 0.55, (0, 0.27, 1.12), M["dark"], parent=root)
    cyl("arms2", 0.075, 0.55, (0, -0.27, 1.12), M["dark"], parent=root)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.12, location=(0, 0, 1.6)); hd = bpy.context.object
    hd.data.materials.append(M["skin"]); hd.parent = root; bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.135, location=(0, 0, 1.66)); hh = bpy.context.object
    hh.scale = (1, 1, 0.7); hh.data.materials.append(M["white"]); hh.parent = root; bpy.ops.object.shade_smooth()
    return root

def rack_row(x0, y, n, rz=0.0):
    # n bays of 2.7 m, depth 1.1, height 4 levels
    for i in range(n):
        x = x0 + i * 2.7
        for dx in (-1.35, 1.35):
            for dy in (-0.55, 0.55):
                box("upright", (0.08, 0.08, 4.0), (x + dx, y + dy, 2.0), M["steel"])
        for lv in range(3):
            z = 0.15 + lv * 1.3
            for dy in (-0.55, 0.55):
                box("beam", (2.7, 0.06, 0.12), (x, y + dy, z + 0.1), M["orange"])
            box("palletR", (2.5, 1.0, 0.12), (x, y, z + 0.22), M["pallet"])
            for k, ox in enumerate((-0.65, 0.65)):
                hgt = 0.8 + ((i * 7 + lv * 3 + k) % 4) * 0.12
                box("goods", (1.15, 0.95, hgt), (x + ox, y, z + 0.28 + hgt / 2), M["cardboard"] if (i + lv + k) % 3 else M["wrap"], bevel=0.02)

# ---------- actors ----------
if MODE == "hero":
    amr((-5.4, -3.6, 0), math.radians(-70))
    droplet((-2.3, -5.4, 0), math.radians(-55), cargo=4)
    droplet((1.0, -6.6, 0), math.radians(-102), cargo=0)
    droplet((4.2, -4.4, 0), math.radians(-132), cargo=2)
    forklift((7.6, -2.2, 0), math.radians(-152))
    pallet_stack((-19.5, BY-5.5, 0), 0.05, 1.2)
    pallet_stack((-17.9, BY-5.2, 0), -0.04, 0.9)
    pallet_stack((24.2, BY-5.0, 0), 0.1, 1.3)
    # cleared route (permit) from the Droplet on the right toward the docks
    lane(3.8, -3.6, 2.6, 2.0, 0.07, M["redglow"], dash=0.3, z=0.004)
    lane(2.6, 2.0, 3.5, BY-11.5, 0.07, M["redglow"], dash=0.3, z=0.004)
    # permit zone around the centre Droplet
    for (a, b, c, d) in [(-0.1, -7.7, 2.1, -7.7), (2.1, -7.7, 2.1, -5.5), (2.1, -5.5, -0.1, -5.5), (-0.1, -5.5, -0.1, -7.7)]:
        lane(a, b, c, d, 0.05, M["redglow"], dash=0.16, z=0.004)
elif MODE == "topdown":
    for ry in (-8.0, -3.2, 1.6, 6.4):
        rack_row(-8.0, ry, 6)
    for ry in (-5.6, -0.8, 4.0):
        lane(-10, ry - 1.75, 9, ry - 1.75, 0.08, white_paint) if False else None
    lane(9.6, -11, 9.6, 10, 0.1, white_paint)
    lane(16.0, -11, 16.0, 10, 0.1, white_paint)
    droplet((-4.0, -5.6, 0), 0.0, cargo=2)
    droplet((3.2, -0.8, 0), math.pi, cargo=0)
    droplet((12.0, 1.8, 0), math.pi / 2, cargo=4)
    droplet((13.8, -4.5, 0), -math.pi / 2, cargo=2)
    forklift((12.4, -8.4, 0), math.pi * 0.98)
    amr((0.5, 4.0, 0), 0.3)
    worker((-6.2, -0.7, 0), 0.4)
    worker((14.6, 5.6, 0), 2.6)
    worker((-3.0, 4.0, 0), 1.2)
    # cleared routes
    lane(-3.2, -5.6, 8.4, -5.6, 0.09, M["redglow"], dash=0.32, z=0.004)
    lane(8.4, -5.6, 11.6, -2.0, 0.09, M["redglow"], dash=0.32, z=0.004)
    lane(12.0, 2.8, 12.0, 8.0, 0.09, M["redglow"], dash=0.32, z=0.004)
    # hold zone around the worker in the aisle (machines yield)
    for (a, b, c, d) in [(-7.4, -1.9, -5.0, -1.9), (-5.0, -1.9, -5.0, 0.5), (-5.0, 0.5, -7.4, 0.5), (-7.4, 0.5, -7.4, -1.9)]:
        lane(a, b, c, d, 0.06, M["redglow"], dash=0.18, z=0.004)
elif MODE == "droplet":
    droplet((0, 0, 0), math.radians(-28), cargo=4)

# ---------- world / sky ----------
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
nt = w.node_tree; nt.nodes.clear()
out = nt.nodes.new("ShaderNodeOutputWorld")
bg = nt.nodes.new("ShaderNodeBackground")
tc = nt.nodes.new("ShaderNodeTexCoord")
sep = nt.nodes.new("ShaderNodeSeparateXYZ")
ramp = nt.nodes.new("ShaderNodeValToRGB")
nt.links.new(tc.outputs["Generated"], sep.inputs[0])
nt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])
cr = ramp.color_ramp
cr.elements[0].position = 0.02; cr.elements[0].color = (*srgb("f4f1ec"), 1)
cr.elements[1].position = 0.32; cr.elements[1].color = (*srgb("8fb0d4"), 1)
# soft clouds: noise in view-direction space, only above the horizon
noise = nt.nodes.new("ShaderNodeTexNoise")
noise.inputs["Scale"].default_value = 2.2
noise.inputs["Detail"].default_value = 9.0
noise.inputs["Roughness"].default_value = 0.62
mapn = nt.nodes.new("ShaderNodeMapping")
mapn.inputs["Scale"].default_value = (1.0, 1.0, 4.0)
nt.links.new(tc.outputs["Generated"], mapn.inputs["Vector"])
nt.links.new(mapn.outputs["Vector"], noise.inputs["Vector"])
cramp = nt.nodes.new("ShaderNodeValToRGB")
cramp.color_ramp.elements[0].position = 0.52; cramp.color_ramp.elements[0].color = (0, 0, 0, 1)
cramp.color_ramp.elements[1].position = 0.75; cramp.color_ramp.elements[1].color = (1, 1, 1, 1)
nt.links.new(noise.outputs["Fac"], cramp.inputs["Fac"])
band = nt.nodes.new("ShaderNodeMapRange")
band.inputs["From Min"].default_value = 0.03; band.inputs["From Max"].default_value = 0.16
nt.links.new(sep.outputs["Z"], band.inputs["Value"])
mul = nt.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"
nt.links.new(cramp.outputs["Color"], mul.inputs[0]); nt.links.new(band.outputs["Result"], mul.inputs[1])
mul2 = nt.nodes.new("ShaderNodeMath"); mul2.operation = "MULTIPLY"; mul2.inputs[1].default_value = 0.55
nt.links.new(mul.outputs[0], mul2.inputs[0])
mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"
nt.links.new(mul2.outputs[0], mix.inputs["Factor"])
nt.links.new(ramp.outputs["Color"], mix.inputs[6])
mix.inputs[7].default_value = (*srgb("f7f8fa"), 1)
nt.links.new(mix.outputs[2], bg.inputs["Color"])
bg.inputs["Strength"].default_value = 1.0
nt.links.new(bg.outputs[0], out.inputs[0])

sun_d = bpy.data.lights.new("sun", "SUN"); sun_d.energy = 3.2; sun_d.angle = math.radians(2.5)
sun_d.color = srgb("fff4e6")
sun = bpy.data.objects.new("sun", sun_d); sc.collection.objects.link(sun)
sun.rotation_euler = (math.radians(52), 0, math.radians(-145)) if MODE != "topdown" else (math.radians(35), 0, math.radians(-120))
if MODE == "droplet":
    sun.rotation_euler = (math.radians(16), 0, math.radians(-120)); sun_d.angle = math.radians(10); sun_d.energy = 2.8


def area(name, loc, target, size, power, color=(1, 1, 1), shape="SQUARE", size_y=None):
    ld = bpy.data.lights.new(name, "AREA"); ld.energy = power; ld.size = size; ld.color = color
    if size_y:
        ld.shape = "RECTANGLE"; ld.size_y = size_y
    o = bpy.data.objects.new(name, ld); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o

if NIGHT:
    cr.elements[0].color = (*srgb("2a1a1d"), 1); cr.elements[0].position = 0.0
    cr.elements[1].color = (*srgb("050609"), 1); cr.elements[1].position = 0.28
    mul2.inputs[1].default_value = 0.10
    mix.inputs[7].default_value = (*srgb("3a3c44"), 1)
    bg.inputs["Strength"].default_value = 0.55 if MODE != "droplet" else 0.04
    sun_d.energy = 0.25 if MODE == "hero" else 0.0
    sun_d.color = srgb("b9c8ff")
    M["interior"].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 0.9
    M["led"].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 40
    M["screen"].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 6.0
    M["redglow"].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 14
    if MODE == "hero":
        for o in bpy.data.objects:
            if o.name.startswith("redline"):
                o.data.materials[0] = M["redglow"]
        for x in (-14.0, -9.0, -4.0, 1.0, 6.0, 11.0, 16.0, 21.0, 26.0, 31.0):
            area("dock", (x, BY - 1.6, 4.9), (x, BY - 6, 0), 2.2, 900, srgb("ffe6c4"))
        area("key", (1.0, -9.0, 10.0), (1.0, -4.5, 0.4), 14, 9000, srgb("f4f1ff"))
        area("rimL", (-6.0, 2.0, 2.5), (-1.0, -5.0, 0.8), 4, 900, srgb("ff2a2a"))
        area("rimR", (8.0, 2.0, 2.5), (3.0, -5.0, 0.8), 4, 900, srgb("ff2a2a"))
        sc.view_settings.exposure = 0.35
    elif MODE == "topdown":
        for x in range(-9, 20, 6):
            for y in range(-10, 12, 5):
                area("bay", (x, y, 9.0), (x, y, 0), 3.0, 380, srgb("fff4e6"))
    elif MODE == "droplet":
        area("key", (3.2, -3.4, 3.2), (0, 0, 0.7), 2.6, 520, srgb("f6f4ff"))
        area("top", (0.0, 0.0, 4.5), (0, 0, 0), 3.0, 260, srgb("ffffff"))
        area("rim", (-2.6, 2.4, 1.6), (0, 0, 0.8), 1.8, 700, srgb("ff1f2a"))
        area("rim2", (2.6, 2.6, 1.8), (0, 0, 0.9), 1.6, 300, srgb("ff3b44"))

# ---------- camera ----------
cd = bpy.data.cameras.new("cam"); cam = bpy.data.objects.new("cam", cd); sc.collection.objects.link(cam); sc.camera = cam
if MODE == "hero":
    cd.lens = 24
    cam.location = (0.6, -15.5, 1.6)
    target = Vector((0.8, -5.5, 3.29))
elif MODE == "topdown":
    cd.lens = 46
    cam.location = (3.2, -12.0, 40.0)
    target = Vector((3.2, -0.6, 0.0))
else:
    cd.lens = 70
    cam.location = (4.2, -3.6, 1.9)
    target = Vector((0, 0, 0.75))
d = target - cam.location
cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
cd.dof.use_dof = (MODE != "topdown")
cd.dof.focus_distance = (Vector((1.0, -5.5, 0.8)) - cam.location).length if MODE == "hero" else d.length
cd.dof.aperture_fstop = 8 if MODE == "hero" else 4

# ---------- render ----------
r = sc.render
r.engine = "CYCLES"
sc.cycles.device = "CPU"
sc.cycles.samples = SAMPLES
sc.cycles.use_denoising = True
try:
    sc.cycles.denoiser = "OPENIMAGEDENOISE"
except Exception:
    pass
sc.cycles.max_bounces = 6
sc.cycles.diffuse_bounces = 3
sc.cycles.glossy_bounces = 3
sc.cycles.transmission_bounces = 4
r.resolution_x, r.resolution_y = RX, RY
r.resolution_percentage = 100
r.film_transparent = (MODE == "droplet")
r.image_settings.file_format = "PNG"
r.image_settings.color_mode = "RGBA" if MODE == "droplet" else "RGB"
try:
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Medium High Contrast"
except Exception as e:
    print("look err", e)
sc.view_settings.exposure = 0.0 if not NIGHT else (0.35 if MODE == "hero" else 0.0)
r.filepath = OUT
bpy.ops.render.render(write_still=True)
print("RENDERED", OUT)
