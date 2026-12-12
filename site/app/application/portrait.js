import * as T from "three";
import * as data from "./patient.js";

// Decode the indexed Blender surfaces once, lazily when opening a lesson.
const cache=new Map();
export function surface(name) {
  if(cache.has(name)) return cache.get(name);
  const buffer=Uint8Array.from(atob(data[name]),ch=>ch.charCodeAt(0)).buffer;
  const count=new DataView(buffer).getUint16(0,true);
  const vertices=new Int16Array(buffer,2,count*3);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute("position",new T.Float32BufferAttribute(Float32Array.from(vertices,v=>v/500),3));
  geometry.setIndex(new T.BufferAttribute(new Uint16Array(buffer,2+6*count),1));
  geometry.computeVertexNormals();
  cache.set(name,geometry);
  return geometry;
}

export function portrait(head,{mesh,ball,line,skin,cap,infant}) {
  const face=mesh(head,surface("face"),skin,[0,0,0]);
  mesh(head,surface("hair"),cap,[0,0,0]);
  const ray=new T.Raycaster();
  function onFace(x,y,offset=0) {
    ray.set(new T.Vector3(x,y,25),new T.Vector3(0,0,-1));
    return [x,y,ray.intersectObject(face,false)[0].point.z+offset];
  }
  const dark=0x372430;
  for(const s of [-1,1]){
    const cheek=(x,y,z)=>onFace(s*x,y,z);
    ball(head,[s*8.4,-.25,.12],[1.48,2.48,1.52],skin);
    ball(head,[s*9.26,-.22,.68],[.62,1.58,.73],0xb96f58);
    line(head,[[9.4*s,-1,.85],[9.67*s,.65,1.04],[9.02*s,1.44,1],[8.45*s,.9,1.3]],.29,skin);
    ball(head,cheek(1,-2.18,.015),[.31,.13,.1],0x844333);
    line(head,[cheek(1.97,3.48,.12),cheek(3.4,3.91,.09),cheek(4.8,3.74,.1),cheek(5.85,3.09,.05)],.19,dark);
    const eye=cheek(3.53,1.36,-.105);
    if(!infant) {
      const sclera=ball(head,eye,[1.51,.69,.55],0xfff2df);
      sclera.rotation.y=.37*s;
      const iris=[eye[0]-.03*s,eye[1],eye[2]+.49];
      ball(head,iris,[.55,.61,.18],0x364448);
      ball(head,[iris[0],iris[1],iris[2]+.12],[.38,.44,.09],0x171b22);
      ball(head,[iris[0]+.18,iris[1]+.24,iris[2]+.23],[.13,.13,.06],0xfffdfa);
    }
    line(head,[cheek(2.18,1.39,.08),cheek(2.85,infant?1.1:1.9,.21),
      cheek(3.5,infant?1:2,.19),cheek(4.32,infant?1.1:1.94,.166),cheek(5,1.57,.095)],.097,dark);
  }
  const lip=(x,y)=>onFace(x,y,.055);
  line(head,[lip(-2.22,-4.5),lip(-1,-4.62),lip(0,-4.73),lip(1,-4.62),lip(2.22,-4.5)],.095,0x92493d);
  line(head,[lip(-1.45,-4.87),lip(0,-5.11),lip(1.45,-4.87)],.165,0xc07160);
}
