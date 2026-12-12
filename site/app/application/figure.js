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
  if (!surfaces.has(color)) surfaces.set(color,new T.MeshStandardMaterial({color,roughness:.66}));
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

export function person(parent,{desk=false,standing=false,flat=false,staff=false,infant=false,bike=false,belly=false}={}) {
  const body=group(parent), skin=0xca8966, hair=0x392a30, shirt=staff?0x107d85:0x79bacd;
  const hand=staff?0x93dbeb:skin;
  const contour=[[0,-5],[14,-5],[17,-2],[16,12],[17,28],[19,39],[18,44],[14,47],[6,50],[0,50]];
  mesh(body,new T.LatheGeometry(contour.map(p=>new T.Vector2(...p)),40),shirt,[0,0,0]).scale.z=.62;
  if (belly) ball(body,[0,14,6],[15,14,14],shirt);
  rod(body,[0,46,0],[0,62,0],5.6,skin,5);
  ball(body,[0,49,0],[7,1.8,7],0x39798a);
  const face=group(body,[0,69,0]);
  if (infant) face.scale.setScalar(1.55);
  ball(face,[0,1,0],[9.5,12,10],skin);
  ball(face,[0,-4,2],[8.3,7.5,7.7],skin);
  ball(face,[0,0,9.4],[1.3,2,1.55],skin);
  line(face,[[-2,-4.5,9.3],[0,-4.9,9.6],[2,-4.5,9.3]],.2,0x854743);
  const cap=staff||infant ? teal:hair;
  ball(face,[0,3,-3],[9.9,11,8.3],cap);
  ball(face,[0,9,-.5],[9.35,5.6,9],cap).rotation.z=staff?0:.16;
  const legs=[],forearms=[];
  const drop=desk?7:0;
  if(desk) rod(body,[0,-9,0],[0,-2,0],16,shirt).scale.z=.62;
  for(const s of [-1,1]) {
    ball(face,[9.2*s,0,0],[1.6,2.8,1.8],skin);
    ball(face,[9.85*s,0,.4],[.98,1.6,1.15],0xaf6650);
    ball(face,[3.6*s,1.4,9.2],[.63,infant?.14:.93,.52],hair);
    line(face,[[2*s,3.7,9.5],[4*s,4,8.9],[5.8*s,3.5,7.7]],.27,hair);
    line(body,[[6*s,49,4],[5*s,47,8.7],[3*s,44,11],[0,41,12.1]],.7,white);
    const shoulder=[s*19,41,0], elbow=[s*24,11,flat?0:3];
    const wrist=flat||standing?[s*25,-14,1]:[s*24,10,28];
    ball(body,shoulder,[7,7,7],shirt);
    rod(body,shoulder,elbow,5.8,skin,4.6);
    rod(body,shoulder,[s*20.5,34,1],7,shirt,7.6);
    ball(body,elbow,[4.6,4.6,4.6],skin);
    const arm=group(body,elbow);
    forearms.push(arm);
    const end=point(wrist).sub(point(elbow)).toArray();
    rod(arm,[0,0,0],end,4.6,skin,2.8);
    const palm=group(arm,end);
    if (flat||standing) palm.rotation.x=Math.PI/2;
    ball(palm,[0,0,4],[4.1,2.35,6],hand);
    for(let i=0;i<4;i++) {
      const x=s*(i-1.5)*1.94, len=[15,16,15,13][i];
      rod(palm,[x,0,6],[x,-.35,len],1.02,hand,.83);
      ball(palm,[x,-.35,len],[.83,.83,.83],hand);
    }
    rod(palm,[-s*2,0,2],[-s*6,0,8],1.5,hand,1.17);
    ball(palm,[-s*6,0,8],[1.17,1.17,1.17],hand);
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
    rod(body,[0,-50,9],[0,-14-drop,9],4,steel);
    rod(body,[0,-51,9],[0,-49,9],22,steel);
  }
  if(infant) {
    ball(body,[0,-12,0],[29,76,22],0xe3edf3);
    line(body,[[-26,14,11],[0,6,22],[25,3,10]],2,teal);
  }
  return {body,legs,forearms};
}
