import * as T from "three";
import {add,point,group,rod,box,ball,steel,teal,navy,white} from "./figure.js";
import {cable} from "./cable.js";

// Concave, open face seal. The inner volume stays clear of the nose.
export function mask(parent) {
  const rim=[];
  for(let i=0;i<56;i++){
    const a=i*Math.PI/28, h=Math.cos(a);
    rim.push(point([Math.sin(a)*(4.6-h),h*5.57,h>0?-.75+.74*h**7:-1.5+h*.6]));
  }
  const border=new T.CatmullRomCurve3(rim,true);
  add(parent,new T.Mesh(new T.TubeGeometry(border,96,.48,12,true),
    new T.MeshStandardMaterial({color:0x429ca3,roughness:.35})),[0,0,0]);
  const positions=[],triangles=[];
  const sections=[[1,0],[1,.6],[.95,1.85],[.8,3.7],[.64,4.9],[.39,5.55]];
  for(const [j,[scale,z]] of sections.entries()){
    rim.forEach((p,i)=>{
      positions.push(p.x*scale,p.y*scale,p.z*scale+z);
      if(!j) return;
      const a=(j-1)*rim.length+i,b=(j-1)*rim.length+(i+1)%rim.length;
      triangles.push(a,a+rim.length,b,b,a+rim.length,b+rim.length);
    });
  }
  const shell=new T.BufferGeometry();
  shell.setAttribute("position",new T.Float32BufferAttribute(positions,3));
  shell.setIndex(triangles); shell.computeVertexNormals();
  add(parent,new T.Mesh(shell,new T.MeshPhysicalMaterial({color:0xa4e7ee,roughness:.21,
    transparent:true,opacity:.55,depthWrite:false,side:T.DoubleSide})),[0,0,0]);
  rod(parent,[0,0,4.6],[0,0,6],2.24,white);
  rod(parent,[0,0,6],[0,0,8.6],1.85,teal);
  rod(parent,[0,0,7.1],[0,0,7.46],1.94,steel);
}

export function respiratory({id,body,device,motions,view}) {
  const nasal=["yuksekakis","kapnograf","konsantrator"].includes(id);
  const bag=id==="ambu";
  const interfacePart=group(body);
  const approach=t=>1-T.MathUtils.smoothstep(t,.05,.78);
  if(nasal) {
    const z=t=>11.42+2.75*approach(t);
    motions.push(t=>interfacePart.position.set(0,66.24,z(t)));
    rod(interfacePart,[-2.1,0,0],[2.1,0,0],.49,teal);
    const split=group(body,[0,54.06,11.35]);
    for(const s of [-1,1]) {
      rod(interfacePart,[s*.84,.15,0],[s*.84,.55,-.025],.26,teal);
      rod(interfacePart,[s*1.82,0,0],[s*2.36,0,0],.47,white);
      rod(split,[0,-.34,0],[s*.93,1.34,0],.53,teal);
      ball(split,[s*.93,1.34,0],[.52,.52,.52],teal);
      cable(body,"Kulak hattı "+s,.265,0xc2edf1,t=>{
        const a=approach(t);
        return [[s*2.36,66.24,z(t)],[s*4.85,66.32,8.61+2.44*a],[s*7.3,67.62,6.05+1.86*a],
          [s*8.75,69.55,3.9+1.12*a],[s*9.42,71.31,2.24+.38*a],[s*10,71.83,.3],
          [s*10.48,71.1,-1.75],[s*10.22,68,-2.1],[s*9.46,64,.11],[s*8.4,61.2,4.9],
          [s*5.45,58.4,9],[s*2.8,56.9,10.6],[s*.93,55.4,11.35]];
      },motions,{8:[s*.42,-1,0],9:[s*1.34,-2.65,-.3],10:[s*1.5,-2.85,1],11:[s*.66,-1.25,1.55]});
    }
    rod(split,[0,-1.33,0],[0,.21,0],.76,teal);
    rod(split,[0,-1.62,0],[0,-1,0],.68,white);
  } else {
    mask(interfacePart);
    motions.push(t=>interfacePart.position.set(0,66,11.8+10*approach(t)));
    if(bag){
      rod(interfacePart,[0,0,8.6],[12,0,9],2.3,navy);
      ball(interfacePart,[19,0,9],[9,5,5],teal);
      return view([7,9,-66],54,[1,1,.7]);
    }
    rod(interfacePart,[0,0,8.6],[0,-4,8.6],1.65,white);
    rod(interfacePart,[0,-4,8.6],[0,-9,8.6],2.64,0x8abacc,2.15);
    rod(interfacePart,[0,-4,8.6],[0,-4.63,8.6],2.71,teal);
    rod(interfacePart,[0,-9,8.6],[0,-10.7,8.6],.88,white);
  }
  const unit=device(body,[46,35,18],nasal?31:24,nasal?[]:["unit2","unit3"]);
  const dim=unit.userData.dims;
  const y=35-dim.y/2;
  box(body,[46,y-1.2,18],[36,2.4,36],steel);
  rod(body,[46,-56,18],[46,y-2.4,18],3,steel);
  // A port on the near side of the chassis, with a separate compression fitting.
  const x=46-dim.x/2,py=y+(id==="konsantrator"?11:7);
  rod(body,[x+.8,py,18],[x-1.4,py,18],1.38,navy);
  rod(body,[x-1.4,py,18],[x-2.36,py,18],1.13,steel);
  rod(body,[x-2.36,py,18],[x-3.5,py,18],.77,teal);
  const dock=[[x-5,py-.5,18],[x-3.5,py,18]];
  if(nasal) {
    cable(body,"Ana hat",.49,teal,()=>[[0,52.44,11.35],[0,40,14.2],[2,29,15.5],
      [11,21,17.4],[21,21,18],...dock]);
  } else {
    cable(body,"Hazne hortumu",.52,teal,t=>[[0,55.3,20.4+10*approach(t)],
      [0,43,21+8*approach(t)],[2,29,21],[12,19,20],[24,22,19],...dock],motions,
      {2:[0,-1,4],3:[0,-3,6],4:[0,-1,2]});
  }
  return view([18,46,10],86,[.46,.27,1]);
}
