// A routed hose has hard attachment points, guide points, and a free loop.
// Solve the free loop for constant arc length. The result depends only on
// the timeline value, so scrubbing backwards follows the exact same path.
import * as T from "three";
import { add, point } from "./figure.js";

const STEPS=80, SIDES=10;
const sample=new T.Vector3(), prev=new T.Vector3();
function length(curve) {
  let result=0;
  curve.getPoint(0,prev);
  for(let i=1;i<=STEPS;i++){
    curve.getPoint(i/STEPS,sample);
    result+=sample.distanceTo(prev);
    prev.copy(sample);
  }
  return result;
}

export function cable(parent,label,radius,color,route,motions,slack) {
  const curve=new T.CatmullRomCurve3(route(0).map(point));
  const geo=new T.TubeGeometry(curve,STEPS,radius,SIDES,false);
  const mesh=add(parent,new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.42})),[0,0,0]);
  mesh.name=label;
  const centers=Array.from({length:STEPS+1},()=>new T.Vector3());
  mesh.userData.cable={centers,radius};
  const {position,normal}=geo.attributes;
  const tangent=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3(),offset=new T.Vector3();
  function updateSurface(){
    // Parallel transport avoids flips and pinches along nearly straight runs.
    for(let i=0;i<=STEPS;i++) curve.getPoint(i/STEPS,centers[i]);
    for(let i=0;i<=STEPS;i++){
      const p=centers[i];
      tangent.subVectors(centers[Math.min(STEPS,i+1)],centers[Math.max(0,i-1)]).normalize();
      if(!i) u.set(0,Math.abs(tangent.y)<.9?1:0,Math.abs(tangent.y)<.9?0:1);
      v.crossVectors(tangent,u).normalize();
      u.crossVectors(v,tangent).normalize();
      for(let k=0;k<=SIDES;k++) {
        const angle=k*2*Math.PI/SIDES,index=i*(SIDES+1)+k;
        offset.copy(u).multiplyScalar(-Math.cos(angle)).addScaledVector(v,Math.sin(angle));
        normal.setXYZ(index,offset.x,offset.y,offset.z);
        offset.multiplyScalar(radius).add(p);
        position.setXYZ(index,offset.x,offset.y,offset.z);
      }
    }
    position.needsUpdate=normal.needsUpdate=true;
    geo.computeBoundingSphere();
  }
  if(slack) {
    const deflections=Object.entries(slack).map(([index,delta])=>[Number(index),point(delta)]);
    function shape(anchors,amount) {
      anchors.forEach((a,i)=>curve.points[i].set(...a));
      for(const [index,d] of deflections) curve.points[index].addScaledVector(d,amount);
      return length(curve);
    }
    let rest=0;
    for(let n=0;n<=32;n++) rest=Math.max(rest,shape(route(n/32),0));
    rest+=.12;
    motions.push(t=>{
      const anchors=route(t);
      let low=0,high=1;
      while(shape(anchors,high)<rest && high<8) high*=2;
      for(let n=0;n<13;n++){
        const mid=(low+high)/2;
        if(shape(anchors,mid)>rest) high=mid;
        else low=mid;
      }
      updateSurface();
    });
  } else updateSurface();
  return mesh;
}
