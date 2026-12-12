import { cable } from "./cable.js";
import { mask } from "./respiratory.js";
import { box, rod, ball, group, line, teal, steel, navy, white } from "./figure.js";
const half=Math.PI/2;

export function station({id,mode,root,body,legs,forearms,motions,view,device,slide,mark,path}) {
  switch(mode) {
    case "scan": {
      // Use the scanner's own gantry and a moving tabletop at bore height.
      const gamma=id==="gamaKamera",mr=id==="mri";
      const table=group(root);
      const y={bt:110,mri:115,pet:105,gamaKamera:85}[id];
      device(root,[gamma?-5:0,-y,0],0,["masa"]);
      table.add(body);
      box(table,[0,-14,0],[56,6,206],white,2);
      box(table,[0,-19,0],[36,4,199],teal);
      box(root,[0,(-y-21)/2,mr?146:109],[41,y-21,67],steel,4);
      table.position.z=46;
      slide(table,[0,0,mr?143:92],1);
      return view([0,0,73],mr?343:295,[.73,.54,1]);
    }
    case "walk":
    case "bike":
    case "scale": {
      const walk=mode==="walk", bike=mode==="bike";
      const base=device(root,[0,walk?-107:bike?-97:-100,bike?34:0]);
      if(walk||bike) base.rotation.y=Math.PI;
      if(walk) {
        for(const x of [-9,9]) ball(body,[x,35,10],[2,2,1],white);
        for(const {thigh,knee,shoe,s} of legs) motions.push(t=>{
          const cycle=t*Math.PI*6+s*half;
          thigh.rotation.x=Math.sin(cycle)*.32;
          knee.rotation.x=Math.max(0,Math.cos(cycle))*.52;
          shoe.rotation.x=-thigh.rotation.x-knee.rotation.x;
        });
      } else if(bike) {
        // Two-link inverse kinematics. Each ankle follows its pedal.
        for(const {thigh,knee,shoe,s} of legs) {
          thigh.position.x=s*14;
          const pedal=box(shoe,[0,-10,4],[12,3,15],steel);
          motions.push(t=>{
            const a=t*Math.PI*4+s*half;
            const z=29+13*Math.cos(a),y=54+13*Math.sin(a);
            const flex=Math.acos((y*y+z*z-41**2-40**2)/(2*41*40));
            thigh.rotation.x=-Math.atan2(z,y)-Math.atan2(40*Math.sin(flex),41+40*Math.cos(flex));
            knee.rotation.x=flex;
            shoe.rotation.x=-thigh.rotation.x-flex;
            pedal.rotation.x=.08*Math.cos(a);
          });
        }
      } else {
        for(const s of [-1,1]) mark(body,[s*9,-89.8,4],12,[0,1,0]);
        mark(body,[0,1,-12],10);
      }
      return view([0,-9,bike?22:0],bike?208:228,[1,.26,.76]);
    }
    case "leg": {
      const base=device(root,[9,-44,45],0,["unit2","unit3","unit4"]);
      box(root,[-6,-16,-46],[64,10,104],white,2);
      box(root,[-12,-16,48],[21,10,85],white,2);
      const {thigh,knee,shoe}=legs[1];
      for(const bone of [thigh,knee]) box(bone,[0,-20,-9],[20,33,4],teal);
      box(shoe,[0,-11,3],[16,4,22],steel);
      motions.push(t=>{
        const flex=.13+.43*Math.sin(t*Math.PI)**2;
        thigh.rotation.x=-flex;
        knee.rotation.x=flex*2;
        base.position.z=41*Math.cos(flex);
      });
      mark(knee,[7,0,0],7,[1,0,0]);
      return view([5,0,26],148,[1,.5,.48]);
    }
    case "infant": {
      const light=id==="fototerapi", crib=id==="kuvoz";
      const z=crib?0:13;
      body.scale.setScalar(.29);
      body.position.set(0,3,z);
      if(crib) body.rotation.set(-half,0,half);
      device(root,[0,light?-82:crib?-99:-101,0]);
      if(light) {
        box(root,[0,-7,z],[47,6,66],white);
        rod(root,[0,-80,z],[0,-10,z],6,steel);
        box(body,[0,71,16],[29,9,5],navy,2);
      }
      mark(root,[0,12,z],17,[0,1,0]);
      if(!crib) path(root,[[0,light?41:57,z],[0,32,z],[0,11,z]],.9,light?0x579afa:0xffc35a);
      motions.push(t=>body.scale.z=.29+.014*Math.sin(t*6*Math.PI));
      return view([0,crib?0:20,z],crib?81:119,crib?[.25,1,-.52]:[.77,.66,1]);
    }
    case "viewer":
    case "mammogram": {
      const face=id==="yuztarayici",mam=mode==="mammogram";
      const y=mam?-90:face?21:38, z=mam?41:face?51:31;
      const viewer=device(root,[0,y,z]);
      viewer.rotation.y=Math.PI;
      if(!mam) box(root,[0,y-2,z+6],[56,4,52],steel);
      if(!mam) slide(viewer,[0,0,10]);
      if(mam) {
        const paddle=viewer.children[0].children[3];
        motions.push(t=>paddle.position.y=paddle.userData.home.y+.08*(1-t));
      }
      if(!face&&!mam) {
        box(root,[0,57,6],[12,2,6],teal);
        rod(root,[0,36,8],[0,56,8],1.5,steel);
      }
      mark(body,mam?[0,30,12]:[3.6,70,10],mam?10:3);
      return mam?view([0,37,26],171,[1,.24,.44]):view([0,58,24],face?101:82,[1,.31,.24]);
    }
    case "lab":
    case "bench":
    case "tool": {
      const small=["esp32","breadboard","tens","multimetre","mikropenset","mikroportegu","kumpas"].includes(id);
      const lab=mode==="lab", tool=mode==="tool";
      const size=tool?17:small?24:lab?46:38;
      const model=device(body,[0,0,56],size);
      const {x,y,z}=model.userData.dims;
      model.position.y=5+y/2;
      const top=5+y;
      box(body,[0,3.8,49],[104,1.4,69],0xbad4d9,2);
      box(body,[0,4.6,55],[91,.5,49],0x296b73);
      for(const sx of [-1,1]) rod(body,[sx*43,3.2,73],[sx*43,-51,73],3,steel);
      if(tool){
        if(id==="kumpas") {
          model.rotation.x=half;
          model.position.set(18,6.1,42);
          const item=box(body,[13.3,6,43.4],[5.5,2,2],white);
          mark(item,[0,1.2,0],3.6,[0,1,0]);
          const jaw=model.children[0].children.slice(2);
          motions.push(t=>{ for(const p of jaw) p.position.x=p.userData.home.x+.035*(1-t) });
        } else {
          model.position.set(17,8.6,42);
          model.rotation.set(.24,-.49,0,"YXZ");
          const item=box(body,[13.1,6,49.3],[1.4,2,1.6],white);
          mark(item,[0,1.2,0],2.2,[0,1,0]);
          motions.push(t=>model.rotation.x=.05+.19*t);
          if(id==="mikropenset") {
            const tips=model.children[0].children.slice(1);
            motions.push(t=>tips.forEach((p,i)=>p.position.x=p.userData.home.x+(i?-1:1)*.002*t));
          }
        }
        return view([17,10,42],34,[.52,1,.55]);
      }
      // Operator faces the controls. Trace the route from work surface to readout.
      model.rotation.y=Math.PI;
      // Follow the device from the operator's side, with the hand short of the controls.
      const reach=forearms[0];
      const lift=Math.min(.75,Math.max(.14,(top-12)/50));
      motions.push(t=>{
        const angle=Math.sin(t*Math.PI*.68);
        reach.rotation.set(-lift*angle,(small?.36:.19)*angle,0);
      });
      if(id==="tens"){
        for(const x of [-6,6]) {
          box(body,[x,5.3,38],[7,.65,8],white);
          rod(body,[x*.5,11,53],[x*.5,11,54.5],.56,steel);
          cable(body,"Ped "+x,.24,navy,()=>[[x,5.63,38],[x,6.1,40],[x*1.7,5.3,46],
            [x*1.32,6.3,50],[x*.5,11,51],[x*.5,11,53]]);
        }
      }
      if(id==="numunekabi") {
        model.scale.multiplyScalar(.62);
        model.position.y=5+y*.31;
        model.position.z=49;
        slide(model,[0,0,14]);
        const ring=mark(body,[0,5+y*.29,48-z*.31],7,[0,0,-1]);
        motions.push(()=>ring.position.z=model.position.z-z*.31-1);
        return view([0,31,36],99,[.85,.6,-.7]);
      } else {
        const flat=y<size*.4||id==="santrifuj"||id==="mikroskop";
        const ring=mark(body,flat?[x*.25,top+.6,56]:[0,top-y*.27,55-z/2],size*.15,flat?[0,1,0]:[0,0,-1]);
        slide(ring,flat?[-x*.53,0,0]:[0,-y*.48,0],1);
      }
      return small?view([0,10,49],57,[.82,1,-.54]):view([0,33,32],112,[1,.65,-.45]);
    }
    case "dental": {
      box(body,[0,64,-14],[33,35,8],teal,4);
      box(body,[0,-12,13],[48,9,51],teal,3);
      box(body,[0,26,-16],[46,62,10],teal,3);
      device(body,[-45,-10,30],47,["unit2","unit3"]);
      line(body,[[33,-30,0],[33,88,0],[27,92,30],[0,92,34]],2,white);
      const lamp=box(body,[0,87,34],[27,8,14],white,3);
      lamp.rotation.x=.8;
      slide(lamp,[9,5,2]);
      mark(body,[0,64,10],4);
      return view([0,39,9],145,[.95,.42,1]);
    }
    case "surgery":
    case "overhead":
    case "xray": {
      // The C-arm opening must run along the table rather than across the patient.
      const placements={
        ameliyatmasasi:[0,-102,0], ameliyatlambasi:[-47,-97,-29],cerrahimikroskop:[-20,-79,-9],
        anjiyo:[-40,-110,-28],floroskopi:[-59,-110,-28],
        rontgen:[-14,-105,-24],mobilrontgen:[-87,-105,-24]
      };
      const model=device(root,placements[id]);
      if(!["ameliyatmasasi","rontgen"].includes(id)) model.rotation.y=half;
      if(id==="mobilrontgen") slide(model,[-41,0,0]);
      if(mode!=="surgery") {
        // Table supports are outside the imaging area.
        for(const z of [-76,76]) rod(root,[0,-25,z],[0,placements[id][1],z],8,steel);
        mark(root,[0,14,-29],16,[0,1,0]);
        const beam=path(root,[[0,mode==="xray"?33:27,-29],[0,20,-29],[0,13,-29]],1,teal,false);
        motions.push(t=>beam.scale.y=.88+Math.sin(t*Math.PI)*.36);
      } else {
        const ring=mark(root,[0,14,0],21,[0,1,0]);
        slide(ring,[0,0,-72],1);
      }
      return view([0,0,-13],mode==="xray"?276:235,[1,.65,.73]);
    }
    case "airway": {
      const scope=device(root,[0,25,-73],18);
      scope.rotation.x=half;
      slide(scope,[0,6,-15]);
      mark(root,[0,10,-64],3.5,[0,1,0]);
      return view([0,10,-69],58,[1,1,.55]);
    }
    case "bed":
    case "head":
    case "theatre": {
      const small=["pompa","volumetrik","defibrilator","aspirator","peritondiyaliz","elektrokoter"].includes(id);
      const z=mode==="head"?-106:small?-28:-45;
      const unit=device(root,[small?61:77,0,z],small?43:113,id==="ventilator"?["hasta_devresi","test_akcigeri"]:[]);
      const {x,y}=unit.userData.dims;
      unit.position.y=small?y/2: y/2-57;
      if(small) {
        box(unit.parent,[61,-3,z],[50,6,54],white);
        rod(root,[61,-75,z],[61,-5,z],5,steel);
      }
      if(id==="pompa") {
        const parts=unit.children[0].children.filter(o=>["piston","itici_blok","kuvvet_sensoru"].includes(o.userData.part));
        motions.push(t=>{ for(const p of parts) p.position.x=p.userData.home.x+t*.033 });
      }
      if(id==="volumetrik") {
        rod(root,[61,60.5,z],[61,58,z],.78,white);
        rod(root,[61,43.6,z],[61,42,z],.84,steel);
        cable(root,"Torba hattı",.4,teal,()=>[[61,58,z],[63,54,z+1],[62,49,z+1],[61,43.6,z]]);
        rod(root,[61,0,z-17],[61,82,z-17],1,steel);
        rod(root,[61,82,z-17],[61,82,z],1,steel);
        box(root,[61,71,z],[12,21,4],0xa2dfe8,2);
      }
      if(id==="ventilator") {
        const seal=group(body,[0,66,11.8]);
        mask(seal);
        const port=77-unit.userData.dims.x/2+3.6;
        rod(root,[port-3,22,z],[port+.65,22,z],2.26,teal);
        cable(root,"Solunum devresi",1.28,0xa5d8e2,()=>[
          [0,20.4,-66],[1,25,-66],[8,28,-65],[22,24,-59],[38,19,-50],[port-8,22,z],[port-3,22,z]]);
      }
      const marker=mark(root,[unit.position.x,unit.position.y+y*.23,z+unit.userData.dims.z*.51],Math.min(13,x*.32));
      slide(marker,[0,-y*.38,0],1);
      for(const s of [-1,1]) rod(root,[0,-25,s*70],[0,-77,s*70],10,steel);
      if(id==="ventilator") return view([35,14,-56],140,[.23,1,.76]);
      return view([small?29:38,id==="volumetrik"?20:3,z+8],small?139:210,[.4,.8,1]);
    }
    default: throw Error("Uygulama sahnesi eksik: "+id);
  }
}
