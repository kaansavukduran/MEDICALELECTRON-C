import * as T from "three";

// Coordinates are in the demonstration's centimetre frame. A range plays only
// that portion of the physical motion. A held pose can still show signal flow.
const overhead=[.22,1,.36], front=[.24,.25,1], hand=[-.56,.84,.5];
const shots={
  oksimetre:[
    [[21,10,40],19,hand,[0,1]],
    [[20,10,44],14,[-.9,.35,.44],[0,.67]],
    [[20,10,41],11,[-1,.13,.35],[.62,1],"light"],
    [[20,11,41],10,[-.36,1,.03],[1,1],"ekran"],
    [[20,10,41],16,hand,[0,1]],
    [[21,10,40],21,hand,[1,1],"ekran"]
  ],
  tansiyon:[
    [[4,15,14],151,[.83,.28,1],[0,0]],
    [[27,24,4],39,[1,.25,1],[0,0],"cuff"],
    [[35,18,20],54,[.78,.93,1],[0,1],"dugme"],
    [[39,10,34],21,overhead,[1,1],"ekran"],
    [[20,26,7],65,[.84,.36,1],[0,1],"cuff"],
    [[13,21,17],91,[.86,.6,1],[1,1],"cuff"]
  ],
  monitor:[
    [[14,5,-34],98,[.3,1,.73],[0,1]],
    [[45,9,-34],43,[.81,.28,1],[1,1],"olcum_modulleri"],
    [[17,10,-33],55,[.24,1,.38],[0,1],"leads"],
    [[46,8,-32],29,front,[1,1],"ekran"],
    [[46,11,-33],35,front,[1,1],"alarm_isigi"],
    [[18,8,-36],91,[.3,.87,1],[1,1],"alarm_isigi"],
    [[46,8,-32],32,front,[1,1],"ekran"]
  ]
};
// Positions for accessories built directly on the patient rather than copied
// from the exploded model. The matching workshop part is shown in the lesson.
const closeups={
  ekg:{elektrot_kablolari:[[16,10,-34],62,[.25,1,.56],[0,1],"leads"]},
  steteskop:{kulaklik:[[37,43,18],33,front],diyafram:[[6,33,13],29,[1,.15,.32]],gogus_basligi:[[6,33,10],47,front]},
  spirometre:{agizlik_filtresi:[[0,65,15],32,[1,.3,.44]],akis_borusu:[[0,65,20],27,[1,.3,.44],[.5,1]]},
  ventilator:{hasta_devresi:[[24,17,-55],80,[.3,1,.4],[1,1],"leads"]},
  ultrason:{prob:[[5,17,-16],45,[.75,.8,1]]},
  ambu:{unit2:[[17,21,-66],34,[.8,1,.74]],unit3:[[5,19,-66],33,[.8,1,.3]],unit4:[[0,14,-66],31,[1,.63,.36]]},
  nebulizator:{unit2:[[0,59,21],29,front,[.55,1]],unit3:[[0,66,13],33,[1,.26,.68]]},
  abpm:{unit2:[[36,17,20],44,[.8,1,.48]],unit3:[[27,24,4],43,[1,.25,1]]},
  uykutesti:{unit2:[[0,9,-23],61,[.4,1,.41]]},
  eeg:{unit3:[[0,77,0],43,[.41,1,.75]]},
  odyometre:{unit2:[[4,73,0],41,[1,.38,.77]]},
  timpanometre:{unit3:[[11,69,1],31,[.54,.26,1]]},
  detartraj:{unit3:[[1,64,13],31,[1,.22,.55]]},
  disuniti:{unit3:[[0,20,10],121,[1,.6,.48]]}
};

function framePart(id,demo,part,key,index) {
  if(!index || !key) return [demo.center,demo.span,demo.eye,[0,1]];
  const detail=closeups[id]?.[key];
  if(detail) return [detail[0],detail[1],detail[2],detail[3]||[0,1],detail[4]];
  if(key==="masa" && ["bt","mri","pet","gamaKamera"].includes(id))
    return [[0,0,91],demo.span*.86,[.66,.8,1],[0,1]];
  if(!part) return [demo.center,demo.span*(index%2?.88:1),demo.eye,[0,1]];
  // Include both ends of a moving part so its approach stays in frame.
  const box=new T.Box3();
  for(const t of [0,.5,1]){
    demo.update(t);
    part.updateWorldMatrix(true,true);
    box.expandByObject(part);
  }
  const center=box.getCenter(new T.Vector3());
  const span=T.MathUtils.clamp(box.getSize(new T.Vector3()).length()*1.4,demo.span*.42,demo.span*1.12);
  center.lerp(new T.Vector3(...demo.center),.12);
  return [center.toArray(),span,demo.eye,[0,1],key];
}


export function sequence(world,id,demo) {
  const parts=new Map(),leads=[],markers=[];
  world.traverse(o=>{
    if(o.userData.part) parts.set(o.userData.part,o);
    if(o.userData.cable) leads.push(o);
    if(o.userData.cue) markers.push(o);
  });
  const overlay=new T.Group();
  world.add(overlay);
  const material=color=>new T.MeshBasicMaterial({color,transparent:true,depthWrite:false});
  const halo=new T.Mesh(new T.RingGeometry(.952,1,64),material(0x39f6da));
  const dot=new T.Mesh(new T.SphereGeometry(1,20,12),material(0xffe68a));
  overlay.add(halo,dot);
  const target=new T.Vector3();
  function step(index,key) {
    const spec=shots[id]?.[index];
    const [center,span,eye,[a,b],cue]=spec||framePart(id,demo,parts.get(key),key,index);
    const part=parts.get(cue);
    markers.forEach(m=>m.visible=!cue||cue==="cuff");
    halo.visible=!!part;
    dot.visible=cue==="light"||cue==="leads";
    dot.material.depthTest=cue!=="light";
    dot.material.color.setHex(cue==="light"?0xff6758:0xffe68a);
    const orient=camera=>{
      if(!part)return;
      halo.quaternion.copy(camera.quaternion);
      halo.position.copy(target).addScaledVector(camera.getWorldDirection(direction),-radius*.54);
    };
    let radius=0;
    const direction=new T.Vector3();
    const update=(t,camera)=>{
      demo.update(a+(b-a)*t);
      if(part){
        part.updateWorldMatrix(true,true);
        const box=new T.Box3().setFromObject(part);
        box.getCenter(target);
        radius=T.MathUtils.clamp(box.getSize(new T.Vector3()).length()*.5,span*.075,span*.41);
        orient(camera);
        halo.scale.setScalar(radius*(.9+.08*Math.sin(t*4*Math.PI)));
        halo.material.opacity=.86-.14*Math.cos(t*4*Math.PI);
      }
      if(cue==="light"){
        // Schematic light ray through the finger, not a solid component.
        dot.scale.setScalar(.22);
        dot.position.set(20.35,10.91-2.34*(t===1 ? 1 : t*3%1),40.9);
      }
      if(cue==="leads"){
        const f=Math.min(.99999,t)*leads.length;
        const wire=leads[Math.floor(f)],points=wire.userData.cable.centers;
        const p=(f%1)*(points.length-1),n=Math.floor(p);
        dot.scale.setScalar(.72);
        dot.position.lerpVectors(points[n],points[n+1],p-n);
        wire.localToWorld(dot.position);
      }
    };
    return {center,span,eye,update,orient};
  }
  return step;
}
