// Export the same meshes and motion used by the site. Requires Three.js.
// node tools/blender/bake.mjs /tmp/lesson.json
import {writeFileSync} from "node:fs";
import * as T from "three";
import {demonstration} from "../../site/app/application/scene.js";

globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})};
function bake(id){
  const root=new T.Group(),lesson=demonstration(root,id);
  const meshes=[];
  root.traverse(o=>{if(o.isMesh) meshes.push(o)});
  const output=meshes.map(o=>{
    const {position}=o.geometry.attributes;
    const {color,metalness,roughness,opacity}=o.material;
    const screen=o.material.map?.name;
    return {
      screen,uv:screen?Array.from(o.geometry.attributes.uv.array):undefined,
      name:o.name||(o.userData.patient?"Manken":"Cihaz"),
      triangles:o.geometry.index?Array.from(o.geometry.index.array):Array.from({length:position.count},(_,i)=>i),
      vertices:Array.from(position.array),
      color:color.toArray(),metalness,roughness,opacity,
      transforms:[],poses:[]
    };
  });
  for(let frame=0;frame<=120;frame++){
    lesson.update(frame/120);
    root.updateMatrixWorld();
    meshes.forEach((o,i)=>{
      const item=output[i];
      item.transforms.push(o.matrixWorld.toArray());
      if(o.userData.cable) item.poses.push(Array.from(o.geometry.attributes.position.array));
    });
  }
  for(const item of output){
    for(const key of ["transforms","poses"]){
      const values=item[key];
      if(values.length>1 && values.every(row=>row.every((n,i)=>n===values[0][i]))) values.length=1;
    }
  }
  return {id,meshes:output};
}
writeFileSync(process.argv[2],JSON.stringify(["konsantrator","nebulizator","ekg","oksimetre","tansiyon","monitor"].map(bake),
    (_,x)=>typeof x==="number"?Number(x.toFixed(6)):x));
