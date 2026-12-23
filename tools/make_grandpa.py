import bpy, math, sys
from mathutils import Vector
from pathlib import Path
out=Path(__file__).resolve().parent.parent/'assets'
out.mkdir(exist_ok=True)
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)

def mat(name,color,rough=.84):
 m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=rough
 noise=m.node_tree.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=120;noise.inputs['Detail'].default_value=2
 bump=m.node_tree.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.09;bump.inputs['Distance'].default_value=.013
 m.node_tree.links.new(noise.outputs['Fac'],bump.inputs['Height']);m.node_tree.links.new(bump.outputs['Normal'],p.inputs['Normal'])
 return m
skin=mat('warm clay skin',(.75,.45,.30));coat=mat('golden mustard coat',(.91,.65,.16));dark=mat('charcoal trousers',(.20,.23,.25));shoe=mat('brown shoes',(.24,.14,.10));hair=mat('soft silver hair',(.69,.68,.62));eye=mat('dark eyes',(.10,.08,.07));wood=mat('walnut cane',(.29,.15,.08));cartmat=mat('deep teal market trolley',(.16,.38,.37));wheel=mat('rubber wheels',(.13,.13,.12));shirt=mat('cream scarf',(.91,.82,.62))
def ball(name,loc,scale,material,segments=24,rings=16):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=segments,ring_count=rings,location=loc);o=bpy.context.object;o.name=name
 o.scale=scale; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 bpy.ops.object.shade_smooth();o.data.materials.append(material);return o

def rod(name,a,b,r,material):
 mid=(Vector(a)+Vector(b))/2;direction=Vector(b)-Vector(a)
 bpy.ops.mesh.primitive_cylinder_add(vertices=16,radius=r,depth=direction.length,location=mid)
 o=bpy.context.object;o.name=name;o.rotation_euler=direction.to_track_quat('Z','Y').to_euler();o.data.materials.append(material)
 bevel=o.modifiers.new('soft clay end','BEVEL');bevel.width=min(r*.38,.035);bevel.segments=2
 o.modifiers.new('weighted normals','WEIGHTED_NORMAL');return o

# Side-facing walk toward +X. The body remains a single, readable silhouette at icon size.
ball('coat torso',(-.02,0,1.50),(.32,.24,.47),coat)
ball('coat lower hem',(-.07,0,1.17),(.34,.25,.18),coat)
ball('neck',(.04,0,1.97),(.10,.09,.12),skin)
ball('head',(.04,0,2.22),(.255,.22,.29),skin)
ball('short gray hair crown',(-.015,.015,2.445),(.255,.225,.11),hair)
for y in (-.17,.17): ball('silver hair at temple',(-.12,y,2.36),(.105,.055,.10),hair)
ball('nose',(.285,-.03,2.20),(.07,.075,.06),skin)
ball('near ear',(-.13,-.218,2.19),(.055,.028,.083),skin)
ball('far ear',(-.13,.218,2.19),(.055,.028,.083),skin)
ball('near eye',(.185,-.187,2.265),(.025,.018,.022),eye,16,10)
ball('near brow',(.185,-.19,2.33),(.07,.022,.018),hair,16,10)
ball('gray mustache',(.243,-.125,2.11),(.075,.028,.027),hair,16,10)
ball('scarf collar',(.005,-.02,1.94),(.18,.20,.07),shirt)
for z in (1.68,1.49,1.30):ball('coat button',(.255,-.10,z),(.018,.014,.018),wood,12,8)
# One foot steps forward, the other bears weight.
for label,hip,knee,ankle in [('front',(.04,-.12,1.18),(.18,-.13,.72),(.31,-.13,.20)),('rear',(-.16,.12,1.18),(-.30,.12,.68),(-.35,.12,.19))]:
 rod(label+' upper leg',hip,knee,.115,dark);ball(label+' knee',knee,(.12,.12,.12),dark)
 rod(label+' lower leg',knee,ankle,.09,dark);ball(label+' shoe',(ankle[0]+.08,ankle[1]-.01,.11),(.20,.12,.095),shoe)
# Left arm hangs close to body, right arm holds cane or trolley handle.
rod('far sleeve',(-.19,.18,1.79),(-.16,.21,1.35),.10,coat)
ball('far hand',(-.16,.21,1.31),(.095,.073,.09),skin)
rod('near upper sleeve',(.10,-.18,1.80),(.28,-.26,1.55),.11,coat)
rod('near lower sleeve',(.28,-.26,1.55),(.43,-.29,1.36),.09,coat)
ball('near hand',(.43,-.29,1.34),(.09,.075,.09),skin)

variant='cart' if '--cart' in sys.argv else 'cane'
if variant=='cane':
 rod('wooden walking cane',(.46,-.30,1.34),(.54,-.30,.12),.025,wood)
 rod('curved handle',(.46,-.30,1.35),(.57,-.30,1.36),.026,wood)
else:
 rod('trolley pull handle',(.49,-.28,1.35),(.79,-.28,.92),.028,wood)
 rod('trolley stem',(.79,-.28,.92),(.92,-.28,.66),.025,wood)
 ball('market trolley body',(1.02,-.14,.53),(.20,.25,.38),cartmat)
 for y in (-.30,.03):ball('trolley wheel',(1.02,y,.12),(.11,.047,.11),wheel,20,12)

# Transparent orthographic studio render and exportable source model.
world=bpy.context.scene.world or bpy.data.worlds.new('World');bpy.context.scene.world=world;world.use_nodes=True
world.node_tree.nodes['Background'].inputs['Color'].default_value=(.7,.7,.7,1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value=.7
bpy.ops.object.light_add(type='AREA',location=(1.5,-3,5));bpy.context.object.data.energy=500;bpy.context.object.data.shape='DISK';bpy.context.object.data.size=4
bpy.ops.object.camera_add(location=(4.5,-8.5,3.2));cam=bpy.context.object
center=Vector((.31,0,1.31));cam.rotation_euler=(center-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=3.2 if variant=='cart' else 2.95
scene=bpy.context.scene;scene.camera=cam;scene.render.engine='CYCLES';scene.cycles.samples=48;scene.cycles.use_denoising=False
scene.render.resolution_x=768;scene.render.resolution_y=768;scene.render.resolution_percentage=100
scene.render.film_transparent=True;scene.view_settings.view_transform='Standard';scene.view_settings.look='Medium High Contrast'
scene.render.image_settings.file_format='PNG';scene.render.filepath=str(out/f'grandpa_{variant}.png')
bpy.ops.render.render(write_still=True)
# Only character geometry is exported.
bpy.ops.object.select_all(action='DESELECT')
for o in bpy.data.objects:
 if o.type=='MESH':o.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(out/f'grandpa_{variant}.glb'),export_format='GLB',use_selection=True,export_apply=True)
