import { portrait, surface } from "./portrait.js";
import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// Local coordinates in cm. The pelvis is the origin, the face looks towards +Z.
export const teal=0x009e99, white=0xeaf5f7, navy=0x213949, steel=0x8da9b5;
export const point = xyz => new T.Vector3(...xyz);
export function add(parent,obj,xyz) {
  parent.add(obj);
  obj.position.set(...xyz);
  return obj;
}
export const group = (parent,xyz=[0,0,0]) => add(parent,new T.Group(),xyz);
const surfaces=new Map();
function mesh(parent,geometry,color,xyz) {
  if (!surfaces.has(color)) surfaces.set(color,new T.MeshStandardMaterial({color,roughness:color===steel?.36:.68,metalness:color===steel?.7:0}));
  return add(parent,new T.Mesh(geometry,surfaces.get(color)),xyz);
}
const sphere=new T.SphereGeometry(1,28,18);
export function ball(parent,xyz,size,color) {
  const obj=mesh(parent,sphere,color,xyz);
  obj.scale.set(...size);
  return obj;
}
export function box(parent,xyz,size,color,r=.6) {
  return mesh(parent,new RoundedBoxGeometry(...size,2,r),color,xyz);
}
const up=new T.Vector3(0,1,0);
export function rod(parent,a,b,r,color,r2=r) {
  const dir=point(b).sub(point(a));
  const obj=mesh(parent,new T.CylinderGeometry(r2,r,dir.length(),32),color,a);
  obj.position.addScaledVector(dir,.5);
  obj.quaternion.setFromUnitVectors(up,dir.normalize());
  return obj;
}
export function line(parent,path,r,color) {
  const curve=new T.CatmullRomCurve3(path.map(point));
  return mesh(parent,new T.TubeGeometry(curve,32,r,8),color,[0,0,0]);
}

export function person(parent,{belted=false,finger=false,cuff=false,desk=false,standing=false,flat=false,staff=false,infant=false,bike=false,belly=false}={}) {
  const body=group(parent), skin=0xd09474, hair=0x332734, shirt=staff?0x14757d:0x5599b0;
  const hand=staff?0x93dbeb:skin;
  mesh(body,surface("scrubs"),shirt,[0,0,0]);
  if (belly) ball(body,[0,14,6],[15,14,14],shirt);
  const neck=[[0,39],[8.41,40],[8.41,43],[8,46],[6.55,49],[5.51,52],[4.92,56],[5.3,61],[6.12,66],[0,67]];
  const throat=mesh(body,new T.LatheGeometry(neck.map(v=>new T.Vector2(...v)),48),skin,[0,0,0]);
  throat.scale.z=.96;
  const face=group(body,[0,69,0]);
  if (infant) face.scale.setScalar(1.55);
  portrait(face,{mesh,ball,line,skin,cap:staff||infant ? teal:hair,infant});
  const legs=[],forearms=[],digits=[];
  const drop=desk?7:0;
  if(desk) rod(body,[0,-9,0],[0,-2,0],16,shirt).scale.z=.62;
  for(const s of [-1,1]) {
    const trim=[[6.2*s,49.35,-1.9],[7.66*s,48.65,4.47],[6.52*s,46.54,8.02],
      [5.05*s,43.94,9.85],[2.6*s,42.18,10.78],[0,40.9,11.22]];
    line(body,trim,.96,0x286378);
    line(body,trim.map(([x,y,z])=>[x,y+.2,z+.86]),.136,0xa3d7db);
    const raised=cuff&&s===1;
    const shoulder=[s*(belted?21:19),41,0], elbow=[s*(raised?32.2:belted?33:24),raised?13:11,flat?0:3];
    const wrist=flat||standing?[s*(belted?32:25),-14,1]:[s*24,10,28];
    ball(body,shoulder,[7,7,7],shirt);
    rod(body,shoulder,elbow,5.8,skin,4.6);
    const seam=point(shoulder).lerp(point(elbow),belted?.16:.222);
    const trimEnd=point(shoulder).lerp(point(elbow),belted?.18:.24);
    rod(body,shoulder,seam.toArray(),7,shirt,7.4);
    rod(body,seam.toArray(),trimEnd.toArray(),7.45,0x316d80,7.38);
    ball(body,elbow,[4.6,4.6,4.6],skin);
    const arm=group(body,elbow);
    forearms.push(arm);
    const end=point(wrist).sub(point(elbow)).toArray();
    rod(arm,[0,0,0],end,4.6,skin,2.8);
    const palm=group(arm,end);
    if (flat||standing) palm.rotation.x=Math.PI/2;
    const base=mesh(palm,surface("palm"),hand,[0,0,0]);
    base.rotation.x=Math.PI/2;
    base.scale.x=s;
    for(let i=0;i<4;i++) {
      const measuring=finger && s===1;
      const x=measuring ? [-3.65,-.44,1.55,3.54][i] : s*(i-1.5)*1.98;
      const length=[8.82,9.81,8.86,6.98][i];
      const joint=group(palm,[x,0,7]);
      const digit=mesh(joint,surface("digit"),hand,[0,0,0]);
      digit.rotation.x=Math.PI/2;
      digit.scale.set(i===3?.89:1,length,i===3?.9:1);
      if(!staff) ball(joint,[0,.414,length*.87],[.51,.09,length*.085],0xe5b89f);
      if(measuring && !i) {
        joint.traverse(o=>{if(o.isMesh)o.userData.articulated=true;});
        digits.push(joint);
      }
    }
    const thumb=group(palm,[-s*2.27,0,2]);
    thumb.rotation.y=-s*.56;
    const tip=mesh(thumb,surface("digit"),hand,[0,0,0]);
    tip.rotation.x=Math.PI/2;
    tip.scale.set(1.31,7.55,1.22);
    if(!staff) ball(thumb,[0,.53,6.51],[.68,.105,.68],0xe5b89f);
    const thigh=group(body,[s*9,-1-drop,0]);
    const down=flat||standing||bike;
    const knee=group(thigh,down?[0,-41,0]:[0,0,41]);
    rod(thigh,[0,0,0],knee.position.toArray(),9,navy,6.6);
    ball(thigh,[0,0,0],[9,9,9],navy);
    ball(knee,[0,0,0],[6.6,6.6,6.6],navy);
    rod(knee,[0,0,0],[0,-40,0],6.5,navy,4);
    const shoe=group(knee,[0,-40,0]);
    box(shoe,[0,-3,5],[9,10,22],white,4);
    box(shoe,[0,-7,5],[9.4,2,22.4],teal);
    legs.push({thigh,knee,shoe,s});
  }
  if (!flat&&!standing&&!bike) {
    box(body,[0,-12-drop,12],[44,6,43],navy,2);
    box(body,[0,14,-14],[42,55,6],navy,3);
    rod(body,[0,-47-drop,9],[0,-14-drop,9],4,steel);
    rod(body,[0,-49-drop,9],[0,-47-drop,9],22,steel);
  }
  if(infant) {
    ball(body,[0,-12,0],[29,76,22],0xe3edf3);
    line(body,[[-26,14,11],[0,6,22],[25,3,10]],2,teal);
  }
  body.traverse(obj=>{ if(obj.isMesh) obj.userData.patient=true; });
  return {body,legs,forearms,digits};
}
