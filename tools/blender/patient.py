"""blender -b --factory-startup -P tools/blender/patient.py
Author the patient in cm. Web axes are X right, Y up, Z anterior.
The packed meshes are deterministic and can load without a glTF dependency.
"""
import bpy
from math import sin, cos, exp, pi, atan2, sqrt
import base64
import struct
from pathlib import Path

bpy.ops.wm.read_factory_settings(use_empty=True)
out = Path(__file__).resolve().parents[2] / 'site/app/application/patient.js'
assets = {}
def gauss(v,w):
    return exp(-(v/w)**2)

def surface(name, rings, n, sculpt, subdivisions=1, closed=True):
    verts = []
    faces = []
    for j, row in enumerate(rings):
        for i in range(n):
            a = 2*pi*i/n
            x,y,z = sculpt(row,a)
            verts.append((x,-z,y))
            if j:
                k=(j-1)*n+i
                b=(j-1)*n+(i+1)%n
                faces.append((k,b,b+n,k+n))
    if closed:
        faces.append(tuple(reversed(range(n))))
        faces.append(tuple(range(len(verts)-n,len(verts))))
    data=bpy.data.meshes.new(name)
    data.from_pydata(verts,[],faces)
    obj=bpy.data.objects.new(name,data)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active=obj
    mod=obj.modifiers.new('Surface','SUBSURF')
    mod.levels=subdivisions
    bpy.ops.object.modifier_apply(modifier=mod.name)
    mesh=obj.data
    mesh.calc_loop_triangles()
    for poly in mesh.polygons:
        poly.use_smooth=True
    packed=bytearray(struct.pack('<H', len(mesh.vertices)))
    for v in mesh.vertices:
        x,y,z=v.co
        packed.extend(struct.pack('<3h',*(round(c*500) for c in (x,z,-y))))
    for tri in mesh.loop_triangles:
        packed.extend(struct.pack('<3H',*tri.vertices))
    assets[name]=base64.b64encode(packed).decode('ascii')
    print(name,len(mesh.vertices),len(mesh.loop_triangles))

# Jaw, chin, zygomatic arch and forehead profiles. Add the bridge, alae,
# eye sockets, supraorbital ridge, philtrum and lip line before subdivision.
def face(row,a):
    y,w,front,back=row
    x=w*sin(a)
    c=cos(a)
    z=(front+back)/2 + c*(front-back)/2
    if c>0:
        u=abs(x)
        z+=c**2*(
            1.0*gauss(u-4.9,2.5)*gauss(y+.65,2.3)
            -.59*gauss(u-3.55,1.8)*gauss(y-1.45,1.05)
            +.54*gauss(u-3.8,2.25)*gauss(y-3.35,1.1)
            +1.45*gauss(x,1.08)*gauss(y-.85,2.7)
            +2.3*gauss(x,1.25)*gauss(y+1.38,.95)
            +1.0*gauss(u-1.2,.68)*gauss(y+1.9,.66)
            +.33*gauss(u-.55,.37)*gauss(y+3.3,.7)
            +.63*gauss(x,2.15)*gauss(y+4.39,.66)
            +.48*gauss(x,1.9)*gauss(y+5.13,.54)
            +.53*gauss(x,2.7)*gauss(y+7.3,1.5))
    return x,y,z

profile=[(-9.8,.45,6,5),(-9.5,2.8,7.8,1),(-8,5.1,8.9,-2),(-6.5,6.35,9,-4),
    (-5.4,6.92,9.17,-6),(-4.8,7.09,9.28,-6.6),(-4.3,7.2,9.27,-7),(-3.6,7.4,9.28,-7.5),
    (-2.8,7.62,9.43,-8),(-2.25,7.8,9.5,-8.5),(-1.8,8,9.53,-8.7),(-1.3,8.12,9.49,-9),
    (-.6,8.24,9.55,-9.3),(0,8.35,9.53,-9.7),(1.4,8.43,9.55,-10),(2.5,8.5,9.63,-10.3),
    (3.4,8.6,9.66,-10.4),(4.8,8.66,9.57,-10.5),(7,8.3,8.95,-10.15),(9,7.36,7.84,-9.4),
    (11,5.81,5.74,-7.86),(12.8,2.46,1.9,-4),(13,.2,-1,-1.5)]
surface('face',profile,72,face)

def hair(v,a):
    c=cos(a)
    h=sin(a)
    border=-3.95+5.55*(1+c)+1.75*c+0.76*sin(3*a+.8)*max(c,0)
    border+=1.1*gauss(c,.32)
    # swept fringe, clean hairline, a slightly off-centre crown
    u,bulge=v
    y=border+(14.75-border)*u
    width=sqrt(max(0,1-((y-2.3)/12.6)**2))
    r=width*bulge*(1+.016*sin(12*a+u*5)*sin(u*pi))
    z=11.32*c*r-1.04+1.4*max(0,c)*sin(pi*u)
    return 9.74*h*r-1.15*u,y+.85*h*sin(pi*u),z*(.839 if z < 0 else 1)
surface('hair',[(0,.90),(.015,1),(.065,1.035),(.2,1.045),(.36,1.07),(.52,1.08),(.7,1.06),(.84,1.04),(.95,1),(.99,.64),(1,.015)],48,hair,1,False)

def torso(row,a):
    y,w,d,fold=row
    x=w*sin(a)
    c=cos(a)
    z=d*c + fold*(.36*sin(5*a+y*.05)+.24*sin(10*a-y*.08))
    y-=9*max(0,c)**8*max(0,(y-40)/10)
    return x,y,z
surface('scrubs', [(-6,16,10,.3),(-4,17,11,.65),(0,17.5,11,.7),(8,16.8,10,.9),
    (17,16.5,10,.5),(26,17.6,10.8,.35),(35,19.1,11.3,.25),(41,20,10.8,.2),
    (45,19.5,9.8,.15),(47,15,8.9,.1),(49.5,8.1,8.5,0),(50,6.35,7.9,0)],36,torso)
# Wrist to knuckles. The long axis is rotated onto the hand in figure.js.
# Model the thenar pad and the flatter back of the hand separately.
def palm(row,a):
    y,w,d,offset=row
    c=cos(a)
    x=w*sin(a)
    relief=.47*gauss(x+1.8,1.54)*gauss(y-3.9,2.05)*max(c,0)
    return x+offset,y,d*c+relief
surface('palm', [(-1.1,2.27,1.92,0),(0,2.7,2.1,0),(1.7,3.41,2.14,-.25),
    (3.5,4.08,2.04,-.34),(5.9,4.59,1.71,-.21),(7.68,4.46,1.34,.04),
    (8.32,4.03,1.12,.1),(8.52,3.62,.72,.05)],24,palm)

def digit(row,a):
    y,w,d,dy=row
    # Soft volar pad at the tip, a slight flexion at each joint.
    return sin(a)*w,y,d*cos(a)+dy
surface('digit', [(0,.82,.86,0),(.12,.98,1.02,0),(.32,.875,.92,.06),
    (.41,.928,.981,.11),(.48,.849,.867,.15),(.66,.775,.825,.26),
    (.72,.795,.849,.28),(.8,.74,.785,.32),(.91,.73,.805,.36),
    (.968,.625,.67,.35),(.99,.46,.48,.34),(1,.13,.13,.34)],16,digit)

out.write_text('// Generated with tools/blender/patient.py. Coordinates in units of 0.02 mm.\n'+
               ''.join(f'export const {key}="{data}";\n' for key,data in assets.items()))
