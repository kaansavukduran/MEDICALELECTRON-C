import { respiratory } from "./respiratory.js";
import { cable } from "./cable.js";
import * as T from "three";
import { makeDevice } from "../devices.js";
import { guides } from "./guide.js";
import { person, box, rod, ball, group, line, point, add, teal, steel, navy, white } from "./figure.js";
import { station } from "./station.js";

const half=Math.PI/2;
const smooth=(t,end=.72,start=0)=>T.MathUtils.smoothstep(t,start,end);
const mint=0x35efe0;
export function demonstration(root,id) {
  const [mode]=guides[id];
  const standing=["walk","scale","mammogram"].includes(mode);
  const flat=["bed","head","surgery","overhead","theatre","infant","scan","xray","abdomen","sleep","airway","leg"].includes(mode)
    || ["ekg","monitor","ambu"].includes(id);
  const belted=mode==="sleep"||id==="nst";
  const {body,legs,forearms,digits}=person(root,{flat,belted,finger:mode==="finger",cuff:mode==="cuff",standing,infant:mode==="infant",bike:mode==="bike",
    desk:["bench","lab","tool","finger","cuff","forearm","skin"].includes(mode),
    staff:["tool","lab","bench","wear"].includes(mode),belly:["nst","fetaldoppler"].includes(id)});
  if(flat) body.rotation.x=-half;
  const motions=[];
  function view(center,span,eye=[.82,.36,1]) {
    return {center,span,eye,update(t){for(const move of motions) move(t)}};
  }
  function slide(obj,delta,end=.72,start=0) {
    const to=obj.position.clone(),from=to.clone().add(point(delta));
    motions.push(t=>obj.position.lerpVectors(from,to,smooth(t,end,start)));
    return obj;
  }
  // A physical ring stays on its surface and follows the model when rotated.
  function mark(parent,xyz,r,normal=[0,0,1]) {
    const ring=add(parent,new T.Mesh(new T.TorusGeometry(r,.045*r,8,64),
      new T.MeshBasicMaterial({color:mint,transparent:true})),xyz);
    ring.userData.cue=true;
    ring.quaternion.setFromUnitVectors(point([0,0,1]),point(normal).normalize());
    motions.push(t=>{
      const pulse=Math.sin(Math.PI*t*3)**2;
      ring.scale.setScalar(1+.18*pulse);
      ring.material.opacity=.97-.47*pulse;
    });
    return ring;
  }
  function path(parent,pts,r=.4,color=white,flow=true) {
    const wire=group(parent);
    const tube=line(wire,pts,r,color);
    if(flow) {
      const dot=ball(wire,pts[0],[r*2,r*2,r*2],mint);
      motions.push(t=>tube.geometry.parameters.path.getPointAt(t,dot.position));
    }
    return wire;
  }
  // Original device models are in metres. Either preserve the model's datum
  // or centre it and fit an overview into the available station.
  function device(parent,xyz,size=0,omit=[]) {
    const holder=group(parent,xyz),model=makeDevice(id);
    for(const child of [...model.children]) if(omit.includes(child.userData.part)) model.remove(child);
    const bounds=new T.Box3().setFromObject(model);
    const dims=bounds.getSize(new T.Vector3());
    const scale=size?size/Math.max(...dims.toArray()):100;
    if(size) model.position.sub(bounds.getCenter(new T.Vector3()));
    holder.add(model);
    holder.scale.setScalar(scale);
    holder.userData.dims=dims.multiplyScalar(scale);
    return holder;
  }
  function support() {
    box(body,[32,4.6,35],[34,1.5,57],0xb3ced2,1.2);
    rod(body,[31,-56,39],[31,4,39],3,steel);
    if(mode==="cuff"||mode==="finger"){
      const pad=box(body,[mode==="cuff"?28:24,mode==="cuff"?6.23:5.94,18.5],[10,mode==="cuff"?1.76:1.18,23],0x498b93,.84);
      if(mode==="cuff")pad.rotation.y=-.31;
      box(body,[24,6.24,33.1],[11,1.78,7.6],0x498b93,1);
      rod(body,[0,-57,16],[0,-56.05,16],68,0x29454b);
    }
  }
  function pad(parent,x,y,z) {
    const patch=group(parent,[x,y,z]);
    rod(patch,[0,0,0],[0,0,.65],2.25,white);
    rod(patch,[0,0,.65],[0,0,1.4],1.15,teal);
    return patch;
  }
  if(flat&&!["surgery","infant","scan","leg"].includes(mode)) {
    box(body,[0,0,-17.2],[belted?80:69,196,11],0xbad6de,4);
    box(body,[0,0,-23],[belted?82:71,198,4],navy,2);
    box(body,[0,68,-11.4],[37,36,.66],white,2);
  }
  switch(mode) {
    case "forehead": {
      const meter=device(body,[0,69.5,18],15);
      meter.rotation.set(half,half,0,"YXZ");
      slide(meter,[0,0,12]);
      mark(body,[0,75,9.7],2.4);
      return view([0,68,10],44,[1,.22,.55]);
    }
    case "cuff": {
      support();
      const cuff=group(body,[27.19,23.62,1.86]);
      cuff.quaternion.setFromUnitVectors(point([0,1,0]),point([-13.2,28,-3]).normalize());
      const sleeve=new T.MeshStandardMaterial({color:navy,side:T.DoubleSide});
      add(cuff,new T.Mesh(new T.CylinderGeometry(6.8,6.4,11.75,56,1,true),sleeve),[0,0,0]);
      for(const y of [-5.88,5.88]) {
        const trim=add(cuff,new T.Mesh(new T.TorusGeometry(y>0?6.8:6.4,.32,8,56),
          new T.MeshStandardMaterial({color:teal})),[0,y,0]);
        trim.rotation.x=half;
      }
      box(cuff,[4,0,5.35],[4.8,9,1],0x39627e).rotation.y=.64;
      box(cuff,[4.4,0,5.9],[2.7,4,.35],white).rotation.y=.64;
      motions.push(t=>cuff.scale.x=cuff.scale.z=1+.065*Math.sin(Math.PI*t)**2);
      const meter=device(body,[39,10,34],id==="abpm"?13:17,id==="tansiyon"?["manset","hortum"]:["unit3","unit2"]);
      meter.position.y=5.4+meter.userData.dims.y/2;
      const end=34-meter.userData.dims.z/2;
      rod(body,[39,8,end+.25],[39,8,end-1.2],.93,steel);
      rod(cuff,[5,-3,3.9],[6,-3,4.7],.88,steel);
      cable(body,"Manşet hortumu",.54,navy,t=>{
        const scale=1+.065*Math.sin(Math.PI*t)**2;
        const socket=point([6*scale,-3,4.7*scale]).applyQuaternion(cuff.quaternion).add(cuff.position);
        return [socket.toArray(),[35,18,9],[41.5,7,17],[39,8,end-3.4],[39,8,end-1.2]];
      },motions,{2:[2.8,0,0]});
      mark(cuff,[5,0,6.8],4,[.64,0,.77]);
      return view([17,34,14],95,[1,.52,1]);
    }
    case "finger": {
      support();
      const ox=id==="oksimetre";
      // Joint motion ends before the approaching device reaches the fingertip.
      motions.push(t=>digits[0].rotation.y=.079*(1-smooth(t,.21)));
      const g=group(body,[20.35,9.65,ox?41.4:46.05]);
      if (ox) {
        const clip=device(g,[0,-2.85,0]);
        clip.rotation.y=half;
        // Telescoping guide at the back of the clip, beyond the fingertip.
        box(g,[0,-.75,3.35],[.55,2.25,.43],steel,.13);
        const stem=box(g,[0,1.05,3.35],[.42,2.1,.35],navy,.1);
        motions.push(t=>stem.position.y=.49+1.2*(1-smooth(t,1,.73)));
        const top=clip.children[0].children.filter(o=>["ust_kapak","ust_yastik","led","kart","ekran"].includes(o.userData.part));
        motions.push(t=>{for(const part of top) part.position.y=part.userData.home.y+.0176+.012*(1-smooth(t,1,.73))});
      } else {
        device(g,[0,0,4.86],14).rotation.x=-half;
        // The existing unit2 strip ends at the fingertip. Keep its housing clear.
      }
      slide(g,[0,0,9]);
      mark(g,ox?[0,3.25,0]:[0,.2,-2],ox?2.35:1.8,[0,1,0]);
      return view([21,10,ox?40:46],ox?15:22,[-.85,.88,.55]);
    }
    case "patch":
    case "forearm": {
      const arm=mode==="forearm";
      if(arm) support();
      if(flat) {
        const unit=device(root,[48,9,-34],26,["kol","hasta_kablolari","elektrot_kablolari"]);
        box(root,[48,8-unit.userData.dims.y/2,-34],[30,2,30],steel);
        rod(root,[48,-64,-34],[48,7-unit.userData.dims.y/2,-34],3,steel);
      } else if(arm) {
        device(body,[39,12.15,35],17);
      } else {
        device(body,[32,16,16],13);
        box(body,[34,8.5,16],[11,2,10],steel);
        rod(body,[34,-50,16],[34,8,16],2,steel);
      }
      // Each pad is wired before placement. Preserve lane order through
      // the bend to keep adjacent leads apart, even when the pads move.
      const pads=arm?[[24,14.93,14],[24,14.05,22]]:[[-8,37,10.42],[9,37,10.11],[5,22,10.28]];
      pads.forEach(([x,y,z],i)=>{
        const p=pad(body,x,y,z);
        const lift=t=>6*(1-smooth(t,.36+i*.26,i*.26));
        const color=[0x22586b,0x00a390,0xf0af42][i];
        rod(p,[0,0,1.4],[0,0,1.96],.8,color);
        if(arm) {
          p.rotation.x=-half;
          motions.push(t=>p.position.y=y+lift(t));
          const px=43-i*4.3;
          rod(body,[px,9.5,30.85],[px,9.5,29],.72,color);
          cable(body,"Önkol "+i,.225,color,t=>[
            [x,y+1.96+lift(t),z],[x+1.4,y+3.55+lift(t),z],
            [30,18+lift(t)*.46,z-.5],[px-2,13,z+.8],[px,9.5,27-i],[px,9.5,29]
          ],motions,{2:[1,4,-1],3:[1,1,-3]});
          return;
        }
        p.rotation.y=x*.037;
        const sx=x+Math.sin(p.rotation.y)*1.96;
        const sz=z+Math.cos(p.rotation.y)*1.96;
        motions.push(t=>p.position.z=z+lift(t));
        const port=flat?[33,36-2.2*i,id==="monitor"?10:3.6]:[34.2-2.2*i,24,15.7];
        const [u,v,w]=port;
        rod(body,port,flat?[35.15,v,w]:[u,22.34,w],.63,color);
        const lane=flat?42-i*6:37-i*6;
        cable(body,"Göğüs "+i,.235,color,t=>[
          [sx,y,sz+lift(t)],[sx+1.5,y+(i===0?2:0),sz+lift(t)+2.1],
          [sx+6.2,lane,15.1+lift(t)*.34],[20,lane,14.25],
          flat?[29,v+1,12.5]:[u-1,v+5-i*1.52,16.1],
          flat?[31.3,v,w+.45]:[u,v+1.2,15.7],port
        ],motions,{2:[0,.3,4],3:[0,.35,2]});
      });
      return arm?view([29,14,21],45,[.65,.95,1]):flat?view([15,4,-32],98,[.26,1,.71]):view([5,38,6],93,[.58,.32,1]);
    }
    case "chest": {
      const steth=id==="steteskop";
      const head=group(body,[6,33,10.83]);
      rod(head,[0,0,0],[0,0,1.2],2.7,steel);
      rod(head,[0,0,1.2],[0,0,3.4],2.5,steth?navy:white,1.2);
      head.rotation.y=.23;
      const height=t=>10.83+8*(1-smooth(t));
      motions.push(t=>head.position.z=height(t));
      if(steth) {
        rod(head,[0,0,3],[0,-2,4.8],.68,steel);
        cable(body,"Dinleme tüpü",.49,navy,t=>[
          [7.09,31,height(t)+4.67],[8,26,height(t)+7],[16,21,22],[29,23,21],[38,32,18]
        ],motions,{2:[0,-4,3],3:[0,-2,2]});
        ball(body,[38,32,18],[1,1,1],steel);
        for(const s of [-1,1]){
          cable(body,"Kulaklık "+s,.38,navy,()=>[[38+s*.75,32.72,18],[38+s*5,37,18],[38+s*7,45,18]]);
          line(body,[[38+s*7,45,18],[38+s*7,52,18],[38+s*4.5,53,18]],.38,steel);
          ball(body,[38+s*4.5,53,18],[1.35,.73,.73],navy);
        }
        return view([13,42,9],91,[.54,.42,1]);
      }
      rod(head,[0,0,3.4],[0,0,10],1.6,white);
      device(body,[55,22,13],88);
      rod(body,[37,26,16],[40.8,26,16],1.05,steel);
      cable(body,"Eko probu",.53,white,t=>[[8.28,33,height(t)+9.74],[11,30,height(t)+14],
        [20,21,25],[31,23,18],[37,26,16]],motions,{2:[0,-4,4]});
      return view([20,38,8],102,[.5,.47,1]);
    }
    case "ear":
    case "eye":
    case "jaw":
    case "breath": {
      let aim=[10,69,0], end=[17,63,0], axis=[1,0,0];
      if(mode==="eye") {aim=[3.6,70.4,9.9];end=[3.6,64,19];axis=[0,0,1]}
      if(mode==="jaw"||mode==="breath") {aim=[0,64.2,10];end=[0,64.2,14];axis=[0,0,1]}
      const g=group(body,end);
      if(id==="otoskop") device(g,[0,0,0],16).rotation.y=-half;
      else if(id==="oftalmoskop") device(g,[0,0,0],18).rotation.y=Math.PI;
      else if(id==="dentalrontgen") {
        g.position.set(26,65,3);
        device(g,[-48,-129,0]).rotation.y=half;
        g.rotation.y=Math.PI;
        mark(body,[9,65,2],3,[1,0,0]);
        slide(g,[14,0,0]);
        return view([14,65,1],76,[.15,.43,1]);
      } else if(mode==="breath") {
        rod(g,[0,0,-3.72],[0,0,3],1.21,white);
        rod(g,[0,0,2],[0,0,11],2.65,teal);
        rod(g,[0,0,11],[0,0,14],2.4,navy);
        const arrow=rod(g,[0,4,10],[0,4,13],1.1,mint,0);
        slide(arrow,[0,0,-8],1,.52);
      } else if(mode==="ear") {
        rod(g,[-5,6,0],[5,6,0],.9,white,2);
        rod(g,[5,6,0],[5,-4,0],2,teal);
      } else {
        rod(g,[0,0,1],[7,-5,12],.68,steel,1.2);
        rod(g,[7,-5,12],[12,-8,21],1.25,teal);
      }
      slide(g,axis.map(x=>x*12),.6);
      mark(body,aim,2.5,axis);
      return mode==="ear"?view([9,69,0],42,[.8,.26,1]):view([0,67,10],44,[1,.16,.5]);
    }
    case "skin":
    case "scalp":
    case "sleep":
    case "wear":
    case "phones": {
      if(mode==="skin"){
        support();
        const lamp=id==="woods";
        const g=group(body,[24,lamp?25:15,17]);
        rod(g,[0,0,0],[0,1.5,0],lamp?7:2.5,navy);
        rod(g,[0,1.5,0],[0,2.3,0],lamp?6:2,steel);
        box(g,[0,1,9],[3,2.5,15],teal);
        mark(body,[24,14.6,17],2.8,[0,1,0]);
        slide(g,[0,9,0]);
        return view([24,18,17],41,[1,1,.65]);
      }
      const gear=group(body,[0,69,0]);
      if(mode==="phones") {
        line(gear,[[-12.85,0,0],[-11.94,11,0],[0,16.24,0],[11.94,11,0],[12.85,0,0]],.93,navy);
        for(const s of [-1,1]){
          ball(gear,[s*12.72,0,0],[2.06,5.4,4.6],navy);
          ball(gear,[s*14.55,0,0],[2,4.8,4.2],s===1?0x3896ff:0xe0595a);
        }
      } else if(mode==="wear") {
        const lamp=id==="baslambasi";
        if(lamp) device(gear,[0,3.6,0]).scale.set(138,103,135);
        else {
          device(gear,[0,-1,13.4],0,["unit4"]).scale.setScalar(121);
          for(const s of [-1,1]) line(gear,[[s*7,2.6,13.35],[s*10.8,2.7,11.2],
            [s*10.95,3.2,.13],[s*11.1,1,-2.8]],.33,navy);
        }
      } else if(id==="trikoskop"){
        device(gear,[0,22.96,0],16).rotation.x=half;
        mark(gear,[0,14.7,0],3,[0,1,0]);
      } else {
        for(const s of [-1,1]){
          const pts=[[s*10.21,2.8,4.8],[s*9.67,8.6,4.4],[s*6.7,13.3,2.8],[s*4.3,15.6,-1],
            [s*5.4,13.91,-5.5],[s*8.48,9,-8.26],[s*10.42,3.5,-6.85]];
          cable(gear,"Saçlı deri "+s,.32,white,()=>pts);
          for(const p of pts) ball(gear,p,[.79,.79,.79],teal);
        }
        if(mode==="sleep") for(const y of [15,26]){
          const belt=add(body,new T.Mesh(new T.TorusGeometry(1,.044,12,64),
            new T.MeshStandardMaterial({color:teal})),[0,y,0]);
          belt.rotation.x=half;
          belt.scale.set(y===15?17.5:18.94,y===15?10.93:12.17,37);
          box(body,[0,y,y===15?11.5:12.2],[5,3,1.3],white);
        }
      }
      slide(gear,mode==="wear"&&id==="lup"?[0,0,18]:[0,15,0]);
      return flat?view([0,0,-48],98,[1,1,.55]):view([0,72,0],id==="trikoskop"?55:47,[.85,.52,1]);
    }
    case "mask":
    case "nose":
      return respiratory({id,body,device,motions,view});
    case "abdomen": {
      const us=id==="ultrason";
      const consoleUnit=device(root,[55,7,-21],us?83:31,["prob","prob_kablosu"]);
      if(!us){
        const y=6-consoleUnit.userData.dims.y/2;
        box(root,[id==="nst"?57:55,y,-21],[id==="nst"?33:36,2,35],steel);
        rod(root,[55,-48,-21],[55,y,-21],3,steel);
      }
      if(id==="nst") {
        for(const y of [9,19]){
          const g=group(body,[0,y,20.6]);
          const high=y===19;
          const lift=t=>7*(1-smooth(t,high?1:.5,high?.5:0));
          const port=high?24:17;
          motions.push(t=>g.position.z=20.6+lift(t));
          // A band runs around the abdominal support, not through the model.
          const strap=add(body,new T.Mesh(new T.TorusGeometry(1,.021,8,64),
              new T.MeshStandardMaterial({color:navy})),[0,y,4.13]);
          strap.rotation.x=half;
          strap.scale.set(20.7,16.1,69);
          rod(g,[0,0,0],[0,0,3],4,white);
          rod(g,[0,0,3],[0,0,3.6],2,teal);
          rod(body,[37,port,5],[39.6,port,5],.9,steel);
          cable(body,"Karın bandı "+y,.43,white,t=>[[4,y,22.2+lift(t)],[11,y,21.9+lift(t)],
            [23,port,17],[32,port,10],[37,port,5]],motions,{2:[0,0,8]});
        }
      } else {
        const g=group(body);
        rod(g,[0,0,0],[0,0,1.8],2.6,teal);
        rod(g,[0,0,1.8],[0,0,12],2.5,white,1.65);
        function pose(t) {
          const x=5*Math.sin(t*Math.PI*2)*smooth(t,.7,.35);
          return {x,z:(us?10.46:20.04)+9*(1-smooth(t,.45))-x*x/(us?50:32),angle:x/(us?25:16)};
        }
        motions.push(t=>{
          const {x,z,angle}=pose(t);
          g.position.set(x,15,z); g.rotation.y=angle;
        });
        const outlet=us?[35,18,13]:[40,21,9];
        rod(body,outlet,[outlet[0]+(us?2.2:3),outlet[1],outlet[2]],1,steel);
        cable(body,"Prob kablosu",.53,white,t=>{
          const {x,z,angle}=pose(t);
          return [[x+12*Math.sin(angle),15,z+12*Math.cos(angle)],[x+4,14,z+17],
            [19,14,us?26:33],[30,16,21],[outlet[0]-3,outlet[1],outlet[2]+1.4],outlet];
        },motions,{2:[0,-7,6],3:[0,-4,4]});
      }
      return view([18,10,-18],110,[.5,1,.9]);
    }
    case "knee": {
      const hammer=device(body,[14,-15,52],24);
      hammer.rotation.set(0,half,.5,"ZXY");
      motions.push(t=>hammer.position.z=52+10*(1-smooth(t)));
      mark(body,[9,-6,47.7],4);
      return view([7,-5,43],64,[1,.4,1]);
    }
    default: return station({id,mode,root,body,legs,forearms,motions,view,device,slide,mark,path});
  }
}
