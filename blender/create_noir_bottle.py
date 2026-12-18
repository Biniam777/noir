import bpy
import math
import bmesh
from mathutils import Vector
from pathlib import Path

# --------------------------------------------------
# NOIR — Luxury Perfume Bottle
# Blender 5.x modeling and GLB export
# --------------------------------------------------

ROOT = Path.cwd()
BLEND_DIR = ROOT / "blender"
MODEL_DIR = ROOT / "public" / "models"
BLEND_DIR.mkdir(exist_ok=True)
MODEL_DIR.mkdir(parents=True, exist_ok=True)

# Clear the scene
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)

for datablocks in (
    bpy.data.meshes,
    bpy.data.curves,
    bpy.data.materials,
    bpy.data.cameras,
    bpy.data.lights,
):
    for block in list(datablocks):
        if block.users == 0:
            datablocks.remove(block)

# --------------------------------------------------
# Materials
# --------------------------------------------------

def make_material(name, color, metallic=0.0, roughness=0.3,
                  transmission=0.0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True

    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness

    if "Transmission Weight" in bsdf.inputs:
        bsdf.inputs["Transmission Weight"].default_value = transmission

    return mat

glass = make_material(
    "Crystal Glass | Clear",
    (0.92, 0.96, 1.0),
    roughness=0.025,
    transmission=1.0,
)

amber = make_material(
    "NOIR | Amber Eau de Parfum",
    (0.68, 0.25, 0.055),
    roughness=0.085,
)

gold = make_material(
    "Champagne Gold | Polished",
    (0.72, 0.49, 0.20),
    metallic=0.88,
    roughness=0.19,
)

dark_gold = make_material(
    "Brushed Dark Gold",
    (0.30, 0.19, 0.075),
    metallic=0.8,
    roughness=0.28,
)

label_mat = make_material(
    "NOIR | Obsidian Label",
    (0.012, 0.010, 0.009),
    metallic=0.12,
    roughness=0.3,
)

ivory = make_material(
    "Warm Ivory Typography",
    (0.91, 0.80, 0.62),
    metallic=0.25,
    roughness=0.25,
)

# --------------------------------------------------
# Rounded rectangular geometry
# --------------------------------------------------

def rounded_rect_points(hw, hd, count=96, exponent=4.5):
    points = []

    for i in range(count):
        angle = 2 * math.pi * i / count
        c = math.cos(angle)
        s = math.sin(angle)

        x = hw * math.copysign(abs(c) ** (2 / exponent), c)
        y = hd * math.copysign(abs(s) ** (2 / exponent), s)

        points.append((x, y))

    return points


def create_hollow_bottle():
    # Each profile entry: height, half-width, half-depth
    outer_profile = [
        (0.20, 0.61, 0.34),
        (0.24, 0.67, 0.38),
        (0.32, 0.70, 0.40),
        (0.42, 0.71, 0.405),
        (1.68, 0.71, 0.405),
        (1.82, 0.69, 0.40),
        (1.94, 0.62, 0.37),
        (2.12, 0.39, 0.25),
        (2.22, 0.22, 0.17),
        (2.48, 0.22, 0.17),
    ]

    wall = 0.045
    count = 96
    vertices = []
    faces = []

    # Outer surface, from bottom to neck
    for z, hw, hd in outer_profile:
        for x, y in rounded_rect_points(hw, hd, count):
            vertices.append((x, y, z))

    # Inner surface, from neck back down to bottom
    for z, hw, hd in reversed(outer_profile):
        for x, y in rounded_rect_points(
            max(hw - wall, 0.05),
            max(hd - wall, 0.05),
            count,
        ):
            vertices.append((x, y, z))

    ring_count = len(outer_profile) * 2

    # Connect all adjacent rings
    for ring in range(ring_count):
        next_ring = (ring + 1) % ring_count

        for i in range(count):
            j = (i + 1) % count

            a = ring * count + i
            b = ring * count + j
            c = next_ring * count + j
            d = next_ring * count + i

            faces.append((a, b, c, d))

    mesh = bpy.data.meshes.new("Hollow Crystal Glass Geometry")
    mesh.from_pydata(vertices, [], faces)
    mesh.update()

    # Recalculate normals
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new("NOIR | Hollow Glass Bottle", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(glass)

    for polygon in mesh.polygons:
        polygon.use_smooth = True

    bevel = obj.modifiers.new("Precision Glass Edge Bevel", "BEVEL")
    bevel.width = 0.012
    bevel.segments = 3

    obj.modifiers.new("Weighted Glass Normals", "WEIGHTED_NORMAL")

    return obj


bottle = create_hollow_bottle()

# --------------------------------------------------
# Amber liquid — separate internal volume
# --------------------------------------------------

def create_liquid():
    count = 96
    vertices = []
    faces = []

    profiles = [
        (0.34, 0.595, 0.275),
        (0.39, 0.610, 0.285),
        (1.50, 0.610, 0.285),
    ]

    for z, hw, hd in profiles:
        for x, y in rounded_rect_points(hw, hd, count):
            vertices.append((x, y, z))

    # Side faces
    for ring in range(len(profiles) - 1):
        for i in range(count):
            j = (i + 1) % count
            a = ring * count + i
            b = ring * count + j
            c = (ring + 1) * count + j
            d = (ring + 1) * count + i
            faces.append((a, b, c, d))

    # Bottom and top faces
    faces.append(tuple(reversed(range(count))))
    top_start = (len(profiles) - 1) * count
    faces.append(tuple(range(top_start, top_start + count)))

    mesh = bpy.data.meshes.new("Amber Liquid Geometry")
    mesh.from_pydata(vertices, [], faces)
    mesh.update()

    obj = bpy.data.objects.new("NOIR | Amber Perfume Liquid", mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(amber)

    for polygon in mesh.polygons:
        polygon.use_smooth = len(polygon.vertices) == 4

    bevel = obj.modifiers.new("Soft Liquid Edges", "BEVEL")
    bevel.width = 0.012
    bevel.segments = 3

    # Move the origin to the liquid's center.
    # This allows independent animation around its own center.
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.origin_set(
        type="ORIGIN_GEOMETRY",
        center="BOUNDS",
    )
    obj.select_set(False)

    return obj


liquid = create_liquid()

# --------------------------------------------------
# Neck, collar and cap
# --------------------------------------------------

def cylinder(name, radius, depth, z, material, vertices=96):
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=vertices,
        radius=radius,
        depth=depth,
        location=(0, 0, z),
    )

    obj = bpy.context.object
    obj.name = name
    obj.data.materials.append(material)

    bevel = obj.modifiers.new("Precision Edge Bevel", "BEVEL")
    bevel.width = 0.018
    bevel.segments = 3

    obj.modifiers.new("Weighted Normals", "WEIGHTED_NORMAL")
    return obj


# Glass neck reinforcement
neck = cylinder(
    "NOIR | Glass Neck",
    0.205,
    0.20,
    2.48,
    glass,
)
neck.scale.y = 0.78

collar = cylinder(
    "NOIR | Gold Collar",
    0.245,
    0.105,
    2.60,
    gold,
)

collar_band = cylinder(
    "NOIR | Collar Detail",
    0.248,
    0.018,
    2.655,
    dark_gold,
)

cap = cylinder(
    "NOIR | Sculpted Gold Cap",
    0.255,
    0.47,
    2.94,
    gold,
)

cap_top = cylinder(
    "NOIR | Cap Top Detail",
    0.235,
    0.025,
    3.182,
    ivory,
)

# --------------------------------------------------
# Front label
# --------------------------------------------------

def make_cube(name, location, dimensions, material, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = dimensions
    bpy.ops.object.transform_apply(
        location=False,
        rotation=False,
        scale=True,
    )
    obj.data.materials.append(material)

    if bevel:
        modifier = obj.modifiers.new("Soft Label Corners", "BEVEL")
        modifier.width = bevel
        modifier.segments = 4

        obj.modifiers.new("Weighted Normals", "WEIGHTED_NORMAL")

    return obj


# Front of bottle faces negative Y
label_y = -0.417

make_cube(
    "NOIR | Centered Obsidian Label",
    (0, label_y, 1.27),
    (1.04, 0.018, 0.57),
    label_mat,
    bevel=0.025,
)

# Fine gold label border
make_cube(
    "Label | Top Gold Rule",
    (0, label_y - 0.011, 1.535),
    (0.88, 0.004, 0.006),
    gold,
)

make_cube(
    "Label | Bottom Gold Rule",
    (0, label_y - 0.011, 1.005),
    (0.88, 0.004, 0.006),
    gold,
)

font_path = Path("/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf")
font = bpy.data.fonts.load(str(font_path)) if font_path.exists() else None

def add_label_text(name, body, size, z, material, spacing=1.0):
    curve = bpy.data.curves.new(name, type="FONT")
    curve.body = body
    curve.size = size
    curve.resolution_u = 32
    curve.render_resolution_u = 32
    curve.bevel_depth = 0.0005
    curve.bevel_resolution = 2
    curve.align_x = "CENTER"
    curve.align_y = "CENTER"
    curve.space_character = spacing
    curve.extrude = 0.0008

    if font:
        curve.font = font

    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    obj.location = (0, label_y - 0.024, z)
    obj.rotation_euler = (math.pi / 2, 0, 0)
    obj.data.materials.append(material)

    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    obj.select_set(False)

    return obj


add_label_text(
    "NOIR | Brand Typography",
    "NOIR",
    0.235,
    1.345,
    ivory,
    1.15,
)

add_label_text(
    "NOIR | Fragrance Descriptor",
    "EAU DE PARFUM",
    0.062,
    1.17,
    ivory,
    1.25,
)

# --------------------------------------------------
# Studio presentation
# --------------------------------------------------

floor_mat = make_material(
    "Studio | Deep Charcoal",
    (0.018, 0.015, 0.012),
    metallic=0.15,
    roughness=0.3,
)

bpy.ops.mesh.primitive_plane_add(
    size=200,
    location=(0, 0, 0.08),
)
floor = bpy.context.object
floor.name = "Studio Floor"
floor.data.materials.append(floor_mat)

def aim_at(obj, target):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


bpy.ops.object.camera_add(location=(3.6, -7.5, 3.1))
camera = bpy.context.object
camera.name = "NOIR | Product Camera"
camera.data.lens = 58
aim_at(camera, (0, 0, 1.65))

scene = bpy.context.scene
scene.camera = camera

def area_light(name, location, power, color, size, target):
    bpy.ops.object.light_add(type="AREA", location=location)
    light = bpy.context.object
    light.name = name
    light.data.energy = power
    light.data.color = color
    light.data.shape = "RECTANGLE"
    light.data.size = size
    light.data.size_y = size * 1.8
    aim_at(light, target)
    return light


area_light(
    "Studio | Left Crystal Strip",
    (-3, -3, 3.5),
    650,
    (1.0, 0.83, 0.62),
    2.0,
    (0, 0, 1.5),
)

area_light(
    "Studio | Right White Strip",
    (3, -2, 2.8),
    850,
    (0.85, 0.91, 1.0),
    1.5,
    (0, 0, 1.5),
)

area_light(
    "Studio | Rear Gold Rim",
    (0, 2, 3.8),
    1100,
    (1.0, 0.67, 0.32),
    2.0,
    (0, 0, 1.7),
)

area_light(
    "Studio | Front Softbox",
    (0, -4, 1.9),
    180,
    (1.0, 0.94, 0.82),
    2.5,
    (0, 0, 1.4),
)

scene.world.color = (0.045, 0.045, 0.045)

# Render configuration
scene.render.engine = "CYCLES"
scene.cycles.samples = 256
scene.cycles.use_denoising = False
scene.cycles.use_adaptive_sampling = True
scene.cycles.adaptive_threshold = 0.01
scene.render.resolution_x = 1000
scene.render.resolution_y = 1000
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.filepath = str(BLEND_DIR / "noir-bottle-preview.png")

scene.view_settings.view_transform = "AgX"
scene.render.image_settings.color_mode = "RGBA"

# Save complete editable Blender scene
blend_path = BLEND_DIR / "noir-bottle.blend"
bpy.ops.wm.save_as_mainfile(filepath=str(blend_path))

# Render a preview
print("Rendering NOIR bottle preview...")
bpy.ops.render.render(write_still=True)

# Export only product objects, not camera, lights or floor
product_objects = [
    obj for obj in scene.objects
    if obj.type in {"MESH"}
    and obj.name != "Studio Floor"
]

bpy.ops.object.select_all(action="DESELECT")
for obj in product_objects:
    obj.select_set(True)

bpy.context.view_layer.objects.active = bottle

glb_path = MODEL_DIR / "noir-perfume-bottle.glb"

bpy.ops.export_scene.gltf(
    filepath=str(glb_path),
    export_format="GLB",
    use_selection=True,
    export_apply=True,
)

print("")
print("==========================================")
print("NOIR BOTTLE ASSET CREATED")
print(f"Blender project: {blend_path}")
print(f"GLB model:       {glb_path}")
print(f"Preview image:   {scene.render.filepath}")
print("==========================================")
