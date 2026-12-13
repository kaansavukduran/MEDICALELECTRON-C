// The exploded-part audit runs on the assembly scene. Here we measure the
// swept radii in the separate, animated patient scene. Units are centimetres.
import * as T from "three";
import { MeshBVH, ExtendedTriangle } from "three-mesh-bvh";
import { demonstration } from "../site/app/application/scene.js";

// The device display texture is irrelevant to geometry in a headless run.
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})};
const ids=["konsantrator","kapnograf","yuksekakis","nebulizator","tansiyon","abpm","ekg","monitor","holter",
  "emg","steteskop","eko","ultrason","fetaldoppler","nst","eeg","uykutesti","tens","volumetrik","ventilator"];
const fittings=["oksimetre","glukometre","ambu","lup","baslambasi","spirometre","odyometre","trikoskop","atesolcer","otoskop","timpanometre"];
const cases=process.argv.slice(2);
const line=new T.Line3(),box=new T.Box3(),tri=new ExtendedTriangle(),hit=new T.Vector3();
const v=new T.Vector3();
const frames=120;
let errors=0, count=0;
for(const id of cases.length?cases:[...ids,...fittings]) {
  const scene=new T.Scene();
  const demo=demonstration(scene,id);
  const cables=[],patient=[],attachments=[];
  scene.traverse(o=>{
    if(o.userData.cable) cables.push(o);
    if(o.userData.patient) patient.push(o);
    else if(o.isMesh && !o.userData.cable && !o.material.isMeshBasicMaterial) {
      // Index equipment once, including the mask seal, ear pieces and fittings.
      o.geometry.boundsTree??=new MeshBVH(o.geometry);
      attachments.push(o);
    }
  });
  if((!cables.length&&!fittings.includes(id))||!patient.length||!attachments.length) throw Error(id+" sahne verisi eksik");
  const issues=new Map();
  let drift=0;
  function issue(name,t,p) {
    if(!issues.has(name)) issues.set(name,[t,p.toArray().map(n=>n.toFixed(2)).join(",")]);
  }
  demo.update(0);
  scene.updateMatrixWorld();
  // A single BVH over the actual patient triangles, including clothing.
  const vertices=[],jointRanges=[];
  for(const o of patient) {
    const g=o.geometry,index=g.index;
    if(o.userData.articulated) jointRanges.push({o,start:vertices.length/3,previous:o.matrixWorld.clone()});
    for(let i=0;i<(index||g.attributes.position).count;i++){
      v.fromBufferAttribute(g.attributes.position,index?index.getX(i):i).applyMatrix4(o.matrixWorld);
      vertices.push(v.x,v.y,v.z);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute("position",new T.Float32BufferAttribute(vertices,3));
  const bvh=new MeshBVH(geometry);
  const length0=new Map(),previous=new Map();
  for(let frame=0;frame<=frames;frame++){
    const t=frame/frames;
    demo.update(t);
    scene.updateMatrixWorld();
    // Refit only the moving fingers. Static fittings must also be retested
    // while the patient's hand moves relative to them.
    let moved=false;
    for(const range of jointRanges) {
      const {o,start,previous}=range;
      if(previous.equals(o.matrixWorld)) continue;
      moved=true;
      previous.copy(o.matrixWorld);
      const {index,attributes:{position}}=o.geometry;
      for(let i=0;i<(index||position).count;i++){
        v.fromBufferAttribute(position,index?index.getX(i):i).applyMatrix4(o.matrixWorld);
        geometry.attributes.position.setXYZ(start+i,v.x,v.y,v.z);
      }
    }
    if(moved){bvh.refit();previous.clear();}
    for(const o of attachments) {
      if(previous.get(o)?.equals(o.matrixWorld)) continue;
      previous.set(o,o.matrixWorld.clone());
      if(bvh.intersectsGeometry(o.geometry,o.matrixWorld))
        issue(o.geometry.type+" / insan",t,o.getWorldPosition(v));
    }
    const runs=[];
    for(const o of cables) {
      const {centers,radius}=o.userData.cable;
      const points=centers.map(p=>p.clone().applyMatrix4(o.matrixWorld));
      let length=0;
      for(let j=1;j<points.length;j++){
        const a=points[j-1],b=points[j];
        line.set(a,b);
        length+=line.distance();
        box.setFromPoints([a,b]).expandByScalar(radius);
        bvh.shapecast({
          intersectsBounds:b=>box.intersectsBox(b),
          intersectsTriangle:face=>{
            if(face.closestPointToSegment(line,hit)<radius-.005){
              issue(o.name+" / insan",t,hit);
              return true;
            }
          }
        });
        // A hose may bend back, but two remote sections cannot occupy
        // the same space. Exclude only neighbours on this continuous tube.
        for(const run of runs) {
          if(run.name===o.name && length-line.distance()-run.arc<Math.PI*radius) continue;
          if(!box.intersectsBox(run.box)) continue;
          // Degenerate triangles represent the other centreline segment.
          tri.a.copy(run.a);tri.b.copy(run.b);tri.c.copy(run.a);tri.needsUpdate=true;
          if(tri.closestPointToSegment(line,hit)<radius+run.r-.005)
            issue(o.name+" / "+run.name,t,hit);
        }
        runs.push({name:o.name,arc:length,r:radius,a,b,box:box.clone()});
      }
      if(!frame) length0.set(o,length);
      drift=Math.max(drift,Math.abs(length0.get(o)-length));
      if(!Number.isFinite(length)||length<=0||drift>.03) issue("Uzunluk",t,points[0]);
    }
  }
  errors+=issues.size;
  count+=cables.length;
  console.log(id,cables.length,"hat, sapma",(drift*10).toFixed(3),"mm",...issues);
}
console.log(count+" hat × "+(frames+1)+" kare, "+errors+" hata");
if(errors) process.exitCode=1;
