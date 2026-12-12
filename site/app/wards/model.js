import * as THREE from "three";
import { M, box, cyl, part } from "../dev/lib.js";
import { fabrication } from "./materials.js";

// Her alt sistemin kendi yerel sınırları var. Bağlantı yüzleri düz kalır.
// Şekil koordinatları cihaz şemasındaki santimetre değerlerine göre ölçeklenir.
function draw({shape,size:[w,h,d],position},id) {
  const g = new THREE.Group();
  function block(mat,W=1,H=1,D=1,x=0,y=0,z=0,r=.07) {
    g.add(box(w*W,h*H,d*D,M[mat],w*x,h*y,d*z,Math.min(w*W,h*H,d*D)*r));
  }
  function drum(mat,W=1,H=1,D=1,x=0,y=0,z=0,axis="y",taper=1) {
    const m=cyl(.5,.5*taper,1,M[mat],0,0,0,32);
    if (axis==="z") m.geometry.rotateX(Math.PI/2);
    if (axis==="x") m.geometry.rotateZ(-Math.PI/2);
    m.scale.set(w*W,h*H,d*D);
    m.position.set(w*x,h*y,d*z);
    g.add(m);
  }
  const bar=(mat,W,H,x,y)=>block(mat,W,H,.02,x,y,.49+.018/d);
  const dial=(mat,W,H,x,y,layer=0)=>drum(mat,W,H,.06,x,y,.47+layer*.006/d,"z");
  const keys=()=>[-.25,0,.25].forEach((x,i)=>dial(i===2?"teal":"grey",.12,.09,x,-.32));
  switch(shape) {
    case "headband": case "ring": case "spectacles": {
      const shape2d=new THREE.Shape();
      shape2d.absarc(0,0,.5,0,2*Math.PI,false);
      const hole=new THREE.Path();
      hole.absarc(0,0,shape==="headband"?.46:.41,0,2*Math.PI,true);
      shape2d.holes.push(hole);
      const rim=new THREE.ExtrudeGeometry(shape2d,{depth:1,bevelEnabled:false,curveSegments:24});
      rim.translate(0,0,-.5);
      if(shape==="headband") rim.rotateX(Math.PI/2);
      const glasses=shape==="spectacles";
      for(const x of glasses ? [-.215,.215] : [0]) {
        const m=new THREE.Mesh(rim,shape==="ring"?M.steel:M.dark);
        m.scale.set(glasses?w*.43:w,h,d);
        m.position.x=w*x; g.add(m);
        if(glasses) drum("glass",.36,.86,.2,x,0,.4,"z");
      }
      if(glasses){
        block("teal",.18,.16,.85,0,.1);
        for(const s of [-1,1])block("dark",.09,.19,.85,s*.455,.04);
      } else if(shape==="headband")block("teal",.23,.8,.09,0,0,-.455);
      break;
    }
    case "loupe":
      drum("dark",1,1,.26,0,0,-.37,"z");
      drum("steel",.77,.77,.5,0,0,.01,"z");
      drum("teal",.81,.81,.07,0,0,.19,"z");
      drum("rubber",.95,.95,.22,0,0,.37,"z");
      drum("lens",.77,.77,.02,0,0,.49,"z");
      break;
    case "polar":
      drum("dark",1,1,.92,0,0,-.04,"z");
      drum("lens",.9,.9,.08,0,0,.46,"z");
      break;
    case "ruler":
      block("steel",1,1,.94,0,0,-.03);
      for(let i=0;i<41;i++)block("dark",.004,i%5?.22:.45,.06,i*.024-.48,.18,.47);
      break;
    case "jaw":
      block("steel",1,.75,1,0,-.125);block("grey",.6,.25,1,0,.375);break;
    case "binocular":
      for(const x of [-.25,.25]){
        drum("steel",.5,1,.78,x,0,-.11,"z");
        drum("rubber",.5,1,.18,x,0,.37,"z");
        drum("lens",.37,.74,.04,x,0,.48,"z");
      }
      break;
    case "spring":
      block("zinc",1,1,.13,0,0,-.435);
      for(const x of [-.4,.4]){
        block("steel",.2,.92,.87,x,0,.065);
        for(let i=0;i<8;i++)block("grey",.2,.08,.018,x,.46,i*.041-.2);
      }
      break;
    case "tip":
      block("steel",1,1,.65,0,0,-.175);
      block("zinc",.55,.66,.35,0,0,.325);
      break;
    case "joint":
      block("steel",1,.88,1);drum("grey",.45,.06,.7,0,.47);break;
    case "clamp":
      for(const x of [-.22,.22]){
        block("steel",.42,1,.66,x,0,-.17);
        block("grey",.27,.76,.34,x*.7,0,.33);
      }
      break;
    case "grip": case "rod": case "bottle": case "tank":
      drum(shape==="grip"?"dark":shape==="rod"?"steel":"clear",.97,1,.97);
      drum("teal",1,.085,1,0,.425);
      drum("zinc",1,.08,1,0,-.44);
      if(shape==="grip") for(let i=0;i<8;i++) drum("rubber",1,.02,1.01,0,i*.07-.28);
      if(shape==="bottle"||shape==="tank") {
        drum("blue",.92,.35,.92,0,-.29);
        for(let i=0;i<6;i++) bar("dark",i%2?.12:.22,.014,0,i*.1-.24);
      }
      break;
    case "lens": case "cone": case "beam": case "probe":
      drum(shape==="cone"?"rubber":shape==="probe"?"teal":"shell",shape==="cone"?.32:1,shape==="cone"?.32:1,1,0,0,0,"z",shape==="cone"?3.125:1);
      drum("black",shape==="cone"?.27:.8,shape==="cone"?.27:.8,.06,0,0,.47+.007/d,"z");
      if(shape!=="cone") drum(shape==="beam"?"lampLight":"lens",.6,.6,.04,0,0,.48+.015/d,"z");
      break;
    case "hammer": case "roller":
      drum(shape==="roller"?"teal":"rubber",1,1,1,0,0,0,"x");
      drum("steel",.2,1.015,1.015,0,0,0,"x");
      break;
    case "bulb": case "ball":
      { const m=new THREE.Mesh(new THREE.SphereGeometry(.5,32,20),M[shape==="bulb"?"teal":"rubber"]);
        m.scale.set(w,h,d);g.add(m); }
      break;
    case "screen": case "wave": case "meter": case "scan":
      block("dark",1,1,.96,0,0,-.02);
      block("black",.91,.86,.02,0,0,.47);
      if(shape==="scan") {
        dial("zinc",.62,.72,0,0);
        dial("dark",.42,.49,0,0,1);
        dial("grey",.2,.26,.05,.04,2);
      } else if(shape==="wave") {
        // Şematik izler, ölçülmüş hasta verisi değildir.
        function trace(samples,y,gain,color="ledGreen"){
          const step=.78/samples.length;
          samples.forEach((v,i)=>{
            const prev=samples[i-1]??v;
            bar(color,step,.027+gain*Math.abs(v-prev),step*(i+.5)-.39,y+(v+prev)*gain/2);
          });
        }
        if(id==="kapnograf") trace([0,0,0,0,3,3.2,3.3,3.4,3.5,0,0,0,0,0,3,3.2,3.3,3.4,3.5,0,0,0],-.19,.11);
        else if(id==="emg") trace([0,.1,-.1,0,1,-2,3,-3,2,-1,0,.1,0,0,1,-3,2,-2,1,0,0,0],0,.091);
        else if(id==="eeg" || id==="uykutesti" || id==="nst"){
          trace(id==="nst" ? [0,1,0,1,0,-1,0,1,2,3,2,1,0,1,0,1,-1,0,1,0] :
            [0,1,-2,1,0,2,-1,0,-2,-1,2,3,1,-1,2,0,1,-2,0,1,0],.14,.048);
          trace(id==="nst" ? [0,0,0,0,0,1,3,4,4,3,1,0,0,0,0] :
            id==="uykutesti" ? [0,1,2,1,0,-1,-2,-1,0,1,2,1,0,-1,-2,-1] :
            [0,-1,1,2,0,1,-1,2,0,-1,-2,1,0,-1,1,0,2,1,0],-.21,.044,"teal");
        } else trace([0,0,1,0,0,-1,4,-2,0,0,1,1,0,0,0,1,0,-1,4,-2,0,0,1,0],-.06,.08);
      } else {
        for(let i=0;i<3;i++) bar(i===1?"ledGreen":"teal",.65-i*.1,.085,-.06-i*.05,.22-i*.21);
        bar("orange",.09,.085,.32,-.2);
      }
      break;
    case "lamp":
      block("dark");block("teal",1.04,.12,.74,0,-.26);
      dial("steel",.72,.72,0,0,1);dial("lampLight",.5,.5,0,0,2);
      for(const sign of [-1,1])drum("zinc",.06,.4,.51,sign*.51,0,0,"x");
      break;
    case "load": block("steel");break;
    case "case": case "console": case "dial": case "pump": case "rack":
      block("shell",1,1,.94,0,0,-.03);
      if(shape==="rack")block("grey",.2,.98,.06,.333,0,.47);
      if(shape==="case") {
        block("white",.95,.94,.06,0,0,.47);
        block("teal",1,.1,.939,0,-.32,-.03);
        for(let i=0;i<4;i++)block("grey",.05,.21,.02,.14+i*.08,.05,.4903);
      } else if(shape==="console") {
        block("dark",.86,.49,.035,0,.14,.455);
        bar("teal",.53,.065,-.06,.22);bar("ledGreen",.38,.055,-.14,.08);
        keys();
      } else if(shape==="rack") {
        for(let i=0;i<3;i++){bar("grey",.88,.025,0,.3*i-.18);bar("teal",.26,.035,0,.3*i-.29);}
      } else {
        dial("dark",.74,.76,0,0);dial("teal",.49,.52,0,0,1);
        if(shape==="pump") for(let i=-1;i<=1;i++)dial("steel",.13,.13,.21*i,i?-.1:.2,2);
        else bar("white",.04,.23,0,.13);
      }
      break;
    case "base": case "cart": case "pad": case "table":
      block(shape==="pad"?"mattress":"shell",1,shape==="cart"?.54:1,1,0,shape==="cart"?.23:0,0,.12);
      block("teal",1+.025/w,.08,1+.025/d,0,.17);
      if (shape==="cart") for(const x of [-.39,.39])for(const z of [-.38,.38])
        drum("rubber",.09,.52,.13,x,-.24,z,"x");
      if (shape==="pad"||shape==="table") block("sheet",.85,.06,.2,0,.49,-.34);
      break;
    case "strip": case "slider": case "button": case "lead":
      block(shape==="slider"?"steel":shape==="button"?"teal":"white",1,1,1,0,0,0,.15);
      if(shape!=="button")for(const x of [-.26,0,.26])bar(shape==="lead"?"gold":"blue",.1,.34,x,0);
      break;
    case "column": case "arm":
      block(shape==="arm"?"white":"grey");
      block("teal",1+.025/w,.075,1+.025/d,0,-.36);
      break;
    case "glass": block("glass");break;
    case "outlet": case "valve":
      drum("steel");drum("teal",1.07,.28,1.07,0,.2);
      drum("dark",.64,.12,.64,0,.45);
      break;
    case "vent":
      block("shell");
      for(let i=0;i<6;i++)block("dark",.75,.035,.035,0,.061*i-.39,.49);
      break;
    case "mask":
      drum("glass",.54,1,.54,0,0,0,"y",1.85);
      drum("teal",1,.1,1,0,-.45);
      break;
    case "blade":
      block("steel",.94,.28,1,0,-.36);
      block("zinc",.12,.75,.95,-.4,.125);
      block("lampLight",.4,.2,.12,0,-.12,.44);
      break;
    case "fan":
      block("grey");drum("dark",.84,.84,.04,0,0,.49,"z");
      for(let i=0;i<5;i++)block("zinc",.62,.035,.035,0,i*.12-.24,.5);
      break;
    case "belt": case "cuff":
      drum("dark");drum("teal",1.008,.16,1.008,0,.29);
      block("grey",.3,.49,.08,0,0,.47);
      break;
    case "cap":
      { const m=new THREE.Mesh(new THREE.SphereGeometry(.5,32,16,0,2*Math.PI,0,Math.PI/2),M.white);
        m.scale.set(w,h*2,d);m.position.y=-h/2;g.add(m);
        for(let i=0;i<10;i++)drum(i%2?"blue":"teal",.1,.08,.1,.438*Math.sin(i*.628),-.09,.438*Math.cos(i*.628)); }
      break;
    case "keyboard":
      block("grey",1,.88,1,0,-.06);
      for(let i=0;i<6;i++)for(let j=0;j<3;j++)block(j===1&&i===4?"teal":"white",.12,.12,.21,.15*i-.375,.44,.28*j-.28);
      break;
    case "ports":
      block("white",1,1,.93,0,0,-.035);
      for(let i=0;i<4;i++)for(let j=0;j<2;j++)dial(["blue","teal","red","dark"][i],.15,.27,.22*i-.33,.39*j-.195);
      break;
    case "tread":
      block("grey",1,.79,1,0,-.105);
      block("rubber",.79,.21,.97,0,.395);
      for(const x of [-.45,.45])block("teal",.083,.2,.98,x,.395);
      break;
    case "stop": block("red",1,1,1,0,0,0,.32);break;
    case "detector":
      block("grey"); block("dark",.92,.92,.03,0,0,.49);
      block("teal",.07,.05,.03,-.37,.38,.51);break;
    case "source": case "tubehead":
      block("shell",1,.74,1,0,.13,0,.22);
      drum("dark",.58,.26,.68,0,-.37);
      block("teal",.78,.055,.04,0,.07,.49);
      break;
    case "bow": {
      // C kolun iki ucundaki kaynak ve alıcı aynı ekseni paylaşır.
      const points=[];
      for(let i=0;i<=36;i++){
        const t=i*Math.PI/36;
        points.push(new THREE.Vector3(0,h*.425*Math.cos(t),d*(.17-.59*Math.sin(t))));
      }
      const arc=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),36,Math.min(w*.34,d*.08,h*.075),16,false),M.grey);
      g.add(arc);
      block("white",1,.26,.11,0,0,-.445);
      for(const y of [-.43,.43])block("white",1,.14,.32,0,y,.24);
      break;
    }
    case "paddle": block("glass",1,1,1,0,0,0,.15);block("teal",1,1,.08,0,0,-.46);break;
    case "eyepiece":
      drum("dark",.84,1,.84);drum("rubber",1,.26,1,0,.36);
      drum("lens",.66,.1,.66,0,.456); break;
    case "objectives":
      drum("grey",1,.28,1,0,.36);
      for(const [x,z,mat] of [[0,.24,"blue"],[-.24,-.16,"red"],[.24,-.16,"yellow"]]){
        drum("steel",.28,.72,.28,x,-.14,z);drum(mat,.29,.08,.29,x,-.32,z);
      }
      break;
    case "door":
      block("steel",1,1,.8,0,0,-.1);
      block("dark",.85,.81,.16,0,0,.38);
      block("glass",.74,.72,.04,0,0,.48);
      block("zinc",.06,.42,.2,.45,0,.4);
      break;
    case "bath":
      block("steel",1,.12,1,0,-.44);
      for(const s of [-1,1]){
        block("steel",1,.88,.06,0,.06,s*.47);
        block("steel",.05,.88,.88,s*.475,.06);
      }
      break;
    case "canopy":
      block("glass",1,.06,1,0,.47);
      for(const s of [-1,1]){
        block("glass",.035,.94,1,.4825*s,-.03);
        block("glass",.93,.94,.03,0,-.03,.485*s);
        drum("grey",.25,.56,.05,.24*s,0,.478,"z");
        drum("glass",.21,.46,.05,.24*s,0,.483,"z");
      }
      break;
    case "bluebar": case "heater":
      block("shell",1,.62,1,0,.19);
      block("dark",.96,.18,.96,0,-.21);
      for(let i=0;i<5;i++)block(shape==="heater"?"orange":"ledBlue",.89,.2,.1,0,-.4,i*.17-.34);
      block(shape==="heater"?"orange":"blue",.72,.2,.04,0,.14,.49);
      break;
    case "disk":
      drum("white");drum("teal",1.01,.22,1.01,0,.24);
      drum("grey",.57,.14,.57,0,.37);
      break;
    case "lighthead":
      drum("shell",1,.55,1,0,.225);
      drum("grey",.95,.18,.95,0,-.14);
      for(let i=0;i<7;i++)drum("lampLight",.22,.12,.22,.32*Math.cos(i*.898),-.29,.32*Math.sin(i*.898));
      drum("teal",.11,.31,.11,0,-.345);
      break;
    case "filter":
      drum("clear",.95,1,.95);
      for(let i=-2;i<=2;i++)drum("white",.15,.89,.15,i*.14,0);
      for(const s of [-1,1])drum(s<0?"blue":"red",1,.085,1,0,s*.4575);
      break;
    case "scope":
      drum("steel",.34,.34,1,0,0,0,"z");
      drum("dark",1,1,.23,0,0,-.385,"z");
      drum("lens",.28,.28,.03,0,0,.486,"z");
      break;
    case "slab":
      block("steel",1,.54,1,0,-.23);
      for(let i=-1;i<=1;i++)block("dark",.98,.46,.315,0,.27,i*.334,.15);
      break;
    case "chair":
      block("mattress",1,.22,.72,0,-.39,.14,.34);
      block("mattress",.93,.78,.2,0,.11,-.22,.28);
      block("white",.41,.9,.18,0,.04,-.41);
      break;
    case "chin":
      block("white",1,.12,1,0,-.44);
      for(const x of [-.45,.45])drum("steel",.085,.88,.21,x,.06);
      block("teal",1,.1,.51,0,.45);block("shell",1,.08,.71,0,-.2);
      break;
    case "phones":
      block("teal",.95,.1,.6,0,.45,0,.35);
      for(const s of [-1,1]){
        block("dark",.1,.73,.24,s*.425,.06);
        drum(s<0?"blue":"red",.27,.45,.98,s*.36,-.275,0,"x");
      }
      break;
    case "pedal":
      drum("dark",.5,1,1,0,0,0,"x");
      for(const s of [-1,1]){
        block("grey",.08,.78,.08,s*.29,0,0);
        block("rubber",.18,.08,.34,s*.41,s*.33,0);
      }
      break;
    case "saddle":
      block("dark",1,.68,1,0,.16,0,.37);
      drum("zinc",.29,.32,.24,0,-.34);
      break;
    default: throw Error("Geometri bulunamadı "+shape);
  }
  if(shape==="source") g.rotation.z=Math.PI;
  g.position.set(...position);
  return g;
}

const colors=["#529aab","#d88959","#6699db","#46b894","#b97ab8","#c9a445"];
export function model(item) {
  const {id,ad,klinikte,parts}=item;
  const info={ad,klinikte,parts:{}}, q={};
  for (const [i,p] of parts.entries()) {
    const parent=parts.find(a=>a.key===p.parent);
    const material=fabrication(p.shape);
    info.parts[p.key]=[p.name,p.plain];
    const joins=parent ? "“"+parent.name+"” parçasının "+p.face+" yüzünü bul. “"+p.name+"” parçasını işaretle hizala ve yerine oturt." :
      "Modeli bu parçadan başlat. Tabanı çalışma düzlemine oturt ve yönünü kontrol et.";
    q[p.key]={group:material.family,order:i+1,color:colors[i],stage:0,action:p.name,
      make:{mode:"buy",qty:1,joins,connects:parent?[parent.key]:[],why:material.note,
        check:material.check,safety:i===0?"Şematik maket. Gerçek cihazı bu adımlarla kurma veya hastaya bağlama.":undefined,
        source:{names:[ad+" · "+p.name],where:["Üreticinin yetkili teknik servisi"],search:[ad+" "+p.name],spec:material.family+" · "+material.spec}}};
  }
  function build(){
    const root=new THREE.Group();
    for(const p of parts){
      const group=draw(p,id);
      group.scale.setScalar(.01);group.position.multiplyScalar(.01);
      part(root,p.key,group,p.out.map(v=>v*.01));
    }
    return root;
  }
  return {info,q,build};
}
