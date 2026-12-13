// Run from tools/physics.mjs in its isolated Three.js installation or with
// node tools/check-sequences.mjs after installing Three.js in the project.
import * as T from "three";
import { strict as assert } from "node:assert";
import { demonstration } from "../site/app/application/scene.js";
import { sequence } from "../site/app/application/sequence.js";
import { clinical, workshop } from "./lessons.mjs";

globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})};
const lessons={...clinical,...workshop};
let count=0;
for(const [id,lesson] of Object.entries(lessons)){
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(38,1,.15,5000);
  const demo=demonstration(scene,id);
  const build=sequence(scene,id,demo);
  const keys=[null,...lesson.steps.map(([part])=>part),lesson.example.part,null];
  const poses=new Set();
  for(const [index,key] of keys.entries()){
    const shot=build(index,key);
    const tag=id+" / "+(index+1);
    assert(shot.span>0 && [...shot.center,...shot.eye,shot.span].every(Number.isFinite),tag);
    poses.add(JSON.stringify([shot.center,shot.eye,shot.span]));
    camera.position.set(...shot.eye).setLength(shot.span*1.65).add(new T.Vector3(...shot.center));
    camera.lookAt(...shot.center);
    for(const t of [0,.5,1,.25,0]){
      shot.update(t,camera);
      scene.updateMatrixWorld(true);
      scene.traverseVisible(o=>assert(o.matrixWorld.elements.every(Number.isFinite),tag));
    }
    count++;
  }
  assert(poses.size>=2,id+" tek planda kaldı");
}
console.log(Object.keys(lessons).length+" ders · "+count+" sahne · ileri ve geri hareket geçti");
