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
  const {body,legs,forearms}=person(root,{flat,standing,infant:mode==="infant",bike:mode==="bike",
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
    box(body,[30,4.6,35],[38,1.5,57],0xb3ced2,1.2);
    rod(body,[31,-51,39],[31,3,39],3,steel);
  }
  function pad(parent,x,y,z) {
    const patch=group(parent,[x,y,z]);
    rod(patch,[0,0,0],[0,0,.65],2.25,white);
    rod(patch,[0,0,.65],[0,0,1.4],1.15,teal);
    return patch;
  }
  if(flat&&!["surgery","infant","scan","leg"].includes(mode)) {
    box(body,[0,0,-16],[69,196,11],0xbad6de,4);
    box(body,[0,0,-23],[71,198,4],navy,2);
    box(body,[0,68,-12],[37,36,4],white,2);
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
      const cuff=group(body,[21.8,25,1.7]);
      cuff.rotation.z=.16;
      rod(cuff,[0,-7,0],[0,7,0],6.5,navy,6.9);
      for(const y of [-6.65,6.65]) rod(cuff,[0,y-.32,0],[0,y+.32,0],7,teal);
      box(cuff,[4,0,5.35],[4.8,11,1],0x39627e).rotation.y=.64;
      box(cuff,[4.4,0,5.9],[2.7,4,.35],white).rotation.y=.64;
      motions.push(t=>cuff.scale.y=.07+.93*smooth(t));
      const meter=device(body,[39,10,34],id==="abpm"?13:17,id==="tansiyon"?["manset","hortum"]:["unit3","unit2"]);
      meter.position.y=5.4+meter.userData.dims.y/2;
      path(body,[[27,23,6],[35,18,9],[42,7,17],[39,8,29]],.54,navy);
      mark(cuff,[5,0,6.8],4,[.64,0,.77]);
      return view([17,34,14],95,[1,.52,1]);
    }
    case "finger": {
      support();
      const ox=id==="oksimetre";
      const g=group(body,[21.1,9.7,ox?41:46]);
      if (ox) {
        const clip=device(g,[0,-1.8,0]);
        clip.rotation.y=half;
        const top=clip.children[0].children.filter(o=>["ust_kapak","ust_yastik","led","kart","ekran"].includes(o.userData.part));
        motions.push(t=>{for(const part of top) part.position.y=part.userData.home.y+.014+.012*(1-smooth(t,1,.68))});
      } else {
        device(g,[0,0,7],14).rotation.x=-half;
        box(g,[0,0,-1.3],[1,.17,3.3],white);
      }
      slide(g,[0,0,9]);
      mark(g,ox?[0,3.9,0]:[0,.2,-2],ox?2.35:1.8,[0,1,0]);
      return view([23,10,ox?39:45],ox?22:32,[-.85,.88,.55]);
    }
    case "patch":
    case "forearm":
    case "chest": {
      if(mode==="forearm") support();
      if(mode==="chest") {
        const steth=id==="steteskop";
        const head=group(body,[6,33,10.7]);
        rod(head,[0,0,0],[0,0,1.2],2.7,steel);
        rod(head,[0,0,1.2],[0,0,3.4],2.5,steth?navy:white,1.2);
        if(!steth) rod(head,[0,0,3],[0,0,10],1.6,white);
        path(head,[[0,0,steth?3:10],[2,-7,14],[16,-13,18],[34,-4,16]],.55,steth?navy:white);
        slide(head,[0,0,13]);
        mark(body,[6,33,11.6],4.7);
        if(!steth) {
          device(body,[55,22,13],88);
          return view([20,38,8],102,[.5,.47,1]);
        }
        return view([5,44,8],83);
      }
      const arm=mode==="forearm";
      if(flat) {
        const unit=device(root,[48,9,-34],26,["kol","hasta_kablolari","elektrot_kablolari"]);
        box(root,[48,8-unit.userData.dims.y/2,-34],[30,2,30],steel);
        rod(root,[48,-64,-34],[48,7-unit.userData.dims.y/2,-34],3,steel);
      }
      const pads=arm?[[24,14,14],[24,13.6,22]]:[[-9,38,10],[9,38,10],[7,23,9.5]];
      pads.forEach(([x,y,z],i)=>{
        const p=pad(body,x,y,z);
        if(arm) p.rotation.x=-half;
        slide(p,arm?[0,8,0]:[0,0,9],.32+i*.23,i*.21);
        const wire=path(body,arm?[[x,y+1,z],[x+5,y+1,z+4],[33,10,29],[39,12,33]]
          :[[x,y,z+1.35],[x,y-4,z+5],[17,24+i,z+6],flat?[43,32,13]:[30,15,17]],.27,i===1?teal:white);
        motions.push(t=>wire.visible=t>=.32+i*.23);
      });
      if(id==="holter") device(body,[30,13,16],13);
      if(arm) device(body,[39,13,35],17);
      return arm?view([27,14,20],46,[.6,1,1]):flat?view([13,5,-32],94,[.44,1,.73]):view([5,40,6],86);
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
        rod(g,[0,0,-4.6],[0,0,3],1.35,white);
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
        line(gear,[[-11,0,0],[-11,11,0],[0,16,0],[11,11,0],[11,0,0]],1.2,navy);
        for(const s of [-1,1]){
          ball(gear,[s*11,0,0],[2.6,5.4,4.6],navy);
          ball(gear,[s*13,0,0],[2,4.8,4.2],s===1?0x3896ff:0xe0595a);
        }
      } else if(mode==="wear") {
        const lamp=id==="baslambasi";
        device(gear,[0,lamp?4:-1,lamp?0:11]).scale.setScalar(lamp?110:120);
      } else if(id==="trikoskop"){
        device(gear,[0,22,0],16).rotation.x=half;
        mark(gear,[0,14.7,0],3,[0,1,0]);
      } else {
        for(const s of [-1,1]){
          const pts=[[s*10,0,3],[s*9,10,4],[s*5,14,0],[s*5,12,-6],[s*9,5,-8]];
          line(gear,pts,.48,white);
          for(const p of pts) ball(gear,p,[1.6,1.5,1.55],teal);
        }
        if(mode==="sleep") for(const y of [15,32]) box(body,[0,y,0],[35,4,23],teal,2);
      }
      slide(gear,mode==="wear"&&id==="lup"?[0,0,18]:[0,15,0]);
      return flat?view([0,0,-48],98,[1,1,.55]):view([0,72,0],id==="trikoskop"?55:47,[.85,.52,1]);
    }
    case "mask":
    case "nose": {
      const g=group(body,[0,66,10]);
      if(mode==="mask"){
        ball(g,[0,0,1],[5,6.3,3.8],teal);
        ball(g,[0,0,2.4],[4.6,5.7,3.4],0xb6dce7);
        rod(g,[0,0,4],[0,0,9],1.9,white);
        if(id==="ambu"){
          rod(g,[0,0,9],[12,0,10],2.3,navy);
          ball(g,[19,0,10],[9,5,5],teal);
        } else {
          rod(g,[0,0,9],[0,-10,9],2.3,white);

        }
      } else {
        rod(g,[-2.2,1,1],[2.2,1,1],.63,teal);
        for(const s of [-1,1]) path(g,[[s*2,1,1],[s*8,1,-2],[s*10,5,-10],[s*11,-5,-12],[s*6,-19,-1],[0,-23,4]],.33);
      }
      slide(g,[0,0,12]);
      if(!flat) {
        const unit=device(body,[39,34,15],31);
        box(body,[39,33-unit.userData.dims.y/2,15],[34,2,35],steel);
        rod(body,[39,-56,15],[39,32-unit.userData.dims.y/2,15],3,steel);
        const hose=path(body,mode==="mask"?[[0,56,19],[0,40,19],[18,25,16],[35,35,18]]
          :[[0,43,14],[4,25,20],[18,21,19],[35,35,18]],.48,teal);
        motions.push(t=>hose.visible=t>=.72);
      }
      return flat?view([7,9,-66],54,[1,1,.7]):view([16,50,9],80,[.4,.25,1]);
    }
    case "abdomen": {
      const depth=id==="ultrason"?10:20;
      if(id==="nst") {
        for(const y of [9,19]){
          const g=group(body,[0,y,depth]);
          box(g,[0,0,-8],[33,3,17],navy,1.5);
          rod(g,[0,0,0],[0,0,3],4,white);
          rod(g,[0,0,3],[0,0,3.6],2,teal);
          slide(g,[0,0,9],y===9?.5:1,y===9?0:.5);
          path(g,[[3,0,2],[13,0,6],[27,0,4],[32,15-y,2]],.5,white);
        }
      } else {
        const g=group(body,[0,15,depth]);
        rod(g,[0,0,0],[0,0,1.8],2.6,teal);
        rod(g,[0,0,1.8],[0,0,12],2.5,white,1.65);
        path(g,[[0,0,12],[3,2,20],[20,1,14],[35,0,1]],.5);
        motions.push(t=>{
          const x=5*Math.sin(t*Math.PI*2)*smooth(t,.7,.35);
          g.position.set(x,15,depth+10*(1-smooth(t,.45))-x*x/36);
          g.rotation.y=x/21;
        });
      }
      const consoleUnit=device(root,[55,7,-21],id==="ultrason"?83:31,["prob","prob_kablosu"]);
      if(id!=="ultrason"){
        const y=6-consoleUnit.userData.dims.y/2;
        box(root,[55,y,-21],[36,2,35],steel);
        rod(root,[55,-48,-21],[55,y,-21],3,steel);
      }
      path(root,[[32,depth+2,-15],[37,9,-15],[44,10,-15],[52,10,-17]],.5,white);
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
