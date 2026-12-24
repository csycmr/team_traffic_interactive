"""Render five clay pedestrians for the crossing story.

Run with Blender 4.x: blender -b --python tools/make_characters.py
The source video is a visual reference for proportions, palette and clay finish.
"""

from pathlib import Path
from mathutils import Vector
import bpy

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / "assets" / "characters"
OUTPUT.mkdir(parents=True, exist_ok=True)

CHARACTERS = {
    "grandfather": dict(kind="man", coat=(.43, .23, .13), hair=(.72, .71, .66), aid=None),
    "grandmother": dict(kind="woman", coat=(.62, .37, .54), hair=(.72, .72, .68), aid=None),
    "adult": dict(kind="adult", coat=(.31, .38, .29), hair=(.16, .12, .10), aid=None),
    "grandmother_walker": dict(kind="woman", coat=(.62, .37, .54), hair=(.72, .72, .68), aid="walker"),
    "grandfather_trolley": dict(kind="man", coat=(.43, .23, .13), hair=(.72, .71, .66), aid="trolley"),
}


def material(name, rgb, roughness=.89):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*rgb, 1)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    surface = nodes.get("Principled BSDF")
    surface.inputs["Base Color"].default_value = (*rgb, 1)
    surface.inputs["Roughness"].default_value = roughness
    noise = nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 90
    noise.inputs["Detail"].default_value = 2
    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = .07
    bump.inputs["Distance"].default_value = .015
    mat.node_tree.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    mat.node_tree.links.new(bump.outputs["Normal"], surface.inputs["Normal"])
    return mat


def clay(name, position, size, mat, segments=32):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=20, location=position)
    obj = bpy.context.object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    return obj


def bar(name, start, end, radius, mat):
    direction = Vector(end) - Vector(start)
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=radius, depth=direction.length,
                                        location=(Vector(start) + Vector(end)) / 2)
    obj = bpy.context.object
    obj.name = name
    obj.rotation_euler = direction.to_track_quat("Z", "Y").to_euler()
    obj.data.materials.append(mat)
    bevel = obj.modifiers.new("pressed clay edge", "BEVEL")
    bevel.width = min(radius * .45, .04)
    bevel.segments = 3
    obj.modifiers.new("smooth normals", "WEIGHTED_NORMAL")
    return obj


def make(name, spec):
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)

    elder = spec["kind"] != "adult"
    woman = spec["kind"] == "woman"
    aid = spec["aid"]
    skin = material("warm clay skin", (.75, .48, .35))
    coat = material("pressed coat", spec["coat"])
    trim = material("coat collar", tuple(min(c * 1.28, .85) for c in spec["coat"]))
    pants = material("charcoal trousers", (.22, .23, .23))
    shoes = material("brown shoes", (.29, .19, .15))
    hair = material("sculpted hair", spec["hair"])
    pupil = material("eyes", (.10, .08, .075))
    metal = material("blue gray walker metal", (.30, .38, .40), .68)
    wheels = material("rubber wheels", (.13, .15, .15), .79)
    bag = material("market trolley terracotta", (.67, .34, .26))

    # Rounded, slightly compact silhouette like the pedestrians in the reference film.
    clay("coat torso", (-.03, 0, 1.43), (.31, .25, .43), coat)
    clay("coat hem", (-.04, 0, 1.12), (.34, .26, .14), coat)
    clay("scarf collar", (.04, -.015, 1.82), (.18, .22, .075), trim)
    clay("neck", (.05, 0, 1.90), (.11, .10, .12), skin)
    clay("head", (.04, 0, 2.15), (.26, .24, .29), skin)
    clay("nose", (.303, -.025, 2.11), (.075, .08, .065), skin)
    clay("visible ear", (-.12, -.22, 2.14), (.065, .04, .082), skin)
    clay("eye", (.202, -.185, 2.205), (.024, .016, .025), pupil, 20)
    clay("eyebrow", (.185, -.196, 2.29), (.072, .020, .016), hair, 20)

    if woman:
        clay("silver hair cap", (-.04, .025, 2.38), (.27, .25, .14), hair)
        for x, z, r in [(-.18, 2.32, .09), (-.23, 2.21, .10), (-.20, 2.10, .09),
                        (-.02, 2.43, .10), (.12, 2.40, .10)]:
            clay("soft gray curl", (x, -.105, z), (r, r, r), hair, 20)
        clay("hair bun", (-.26, .055, 2.25), (.14, .15, .14), hair)
    elif elder:
        clay("silver hair", (-.04, .02, 2.39), (.26, .24, .12), hair)
        clay("temple curl", (-.14, -.19, 2.30), (.10, .07, .10), hair)
        clay("small moustache", (.255, -.11, 2.05), (.075, .035, .025), hair, 20)
    else:
        clay("short hair", (-.035, .02, 2.40), (.27, .24, .12), hair)
        clay("side hair", (-.15, -.18, 2.32), (.10, .06, .10), hair)

    # Different stride lengths are encoded in the source pose; runtime motion can move each sprite.
    stride = .22 if not elder else (.075 if aid == "walker" else .13)
    for label, hip, knee, ankle in [
        ("front", (.06, -.11, 1.12), (.15 + stride, -.11, .67), (.21 + stride, -.11, .18)),
        ("rear", (-.15, .12, 1.12), (-.23 - stride, .12, .67), (-.24 - stride, .12, .18)),
    ]:
        bar(label + " thigh", hip, knee, .12, pants)
        clay(label + " knee", knee, (.12, .12, .12), pants)
        bar(label + " calf", knee, ankle, .095, pants)
        clay(label + " shoe", (ankle[0] + .07, ankle[1] - .015, .10), (.19, .13, .095), shoes)

    bar("far sleeve", (-.17, .18, 1.72), (-.14, .20, 1.31), .10, coat)
    clay("far hand", (-.14, .20, 1.29), (.09, .075, .085), skin)
    hand = (.46, -.27, 1.27 if aid else 1.24)
    bar("near upper sleeve", (.12, -.18, 1.70), (.28, -.25, 1.49), .105, coat)
    bar("near lower sleeve", (.28, -.25, 1.49), hand, .09, coat)
    clay("near hand", hand, (.095, .08, .088), skin)

    if aid == "walker":
        # Four wheels touch the same virtual ground plane as the shoes.
        for y in (-.48, .17):
            bar("walker front leg", (.92, y, .86), (.92, y, .14), .028, metal)
            bar("walker rear leg", (.50, y, .87), (.50, y, .14), .028, metal)
            bar("walker upper frame", (.50, y, .87), (.92, y, .87), .031, metal)
            for x in (.50, .92):
                clay("walker wheel", (x, y, .105), (.11, .052, .105), wheels, 20)
        bar("walker handle", (.49, -.48, .87), (.49, .17, .87), .037, metal)
        bar("walker front crossbar", (.92, -.48, .53), (.92, .17, .53), .03, metal)
        bar("walker basket rim", (.53, -.28, .52), (.88, -.28, .52), .028, metal)
        clay("walker soft basket", (.70, -.14, .47), (.19, .24, .14), bag)
        bar("hand to walker", hand, (.50, -.34, .89), .035, skin)
    elif aid == "trolley":
        bar("trolley pull handle", hand, (.74, -.28, .86), .03, metal)
        bar("trolley stem", (.74, -.28, .86), (.90, -.28, .50), .027, metal)
        clay("market bag", (1.00, -.17, .48), (.22, .23, .36), bag)
        clay("market bag flap", (1.00, -.17, .77), (.20, .22, .055), trim)
        for y in (-.34, .04):
            clay("trolley wheel", (1.02, y, .105), (.11, .05, .105), wheels, 20)

    world = bpy.data.worlds.new("warm studio")
    bpy.context.scene.world = world
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = (.72, .72, .72, 1)
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = .65
    bpy.ops.object.light_add(type="AREA", location=(1.6, -3.2, 5))
    bpy.context.object.data.energy = 540
    bpy.context.object.data.shape = "DISK"
    bpy.context.object.data.size = 4
    bpy.ops.object.camera_add(location=(4.5, -8.3, 3.25))
    camera = bpy.context.object
    target = Vector((.29, 0, 1.25))
    camera.rotation_euler = (target - camera.location).to_track_quat("-Z", "Y").to_euler()
    camera.data.type = "ORTHO"
    camera.data.ortho_scale = 3.15

    scene = bpy.context.scene
    scene.camera = camera
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 48
    scene.cycles.use_denoising = False
    scene.render.resolution_x = 768
    scene.render.resolution_y = 768
    scene.render.film_transparent = True
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "Medium High Contrast"
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = str(OUTPUT / f"{name}.png")
    bpy.ops.render.render(write_still=True)

    bpy.ops.object.select_all(action="DESELECT")
    for obj in bpy.data.objects:
        if obj.type == "MESH":
            obj.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(OUTPUT / f"{name}.glb"),
                              export_format="GLB", use_selection=True, export_apply=True)


for character, settings in CHARACTERS.items():
    make(character, settings)
