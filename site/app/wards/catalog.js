// Eğitim modelleri. En, boy ve derinlik cm, fiziksel değerler şematik.
// Montaj yüzü, 1 tabanlı üst parça numarası ve o yüzdeki iki yerel ofset.
// T üst, F ön, R sağ, L sol, B arka. İlk parça sıfır düzleminde kalır.
const faces = {D:[1,-1,0,2,"alt"], T:[1,1,0,2,"üst"], F:[2,1,0,1,"ön"], R:[0,1,2,1,"sağ"],
  L:[0,-1,2,1,"sol"], B:[2,-1,0,1,"arka"]};
export function instrument(id, ad, contexts, components, situation, review) {
  const parts = [];
  const extent = Math.max(...components.flatMap(c=>c.slice(2,5)));
  for (const [name,shape,w,h,d,mount,plain,task] of components) {
    const size=[w,h,d], position=[0,h/2,0], out=[0,0,0];
    const key="unit"+(parts.length+1);
    let parent, face;
    if (mount) {
      const [side,index,u=0,v=0] = mount.split(" ");
      const [axis,sign,a,b,label] = faces[side];
      parent=parts[Number(index)-1];
      face=label;
      position[axis]=parent.position[axis]+sign*(parent.size[axis]+size[axis])/2;
      position[a]=parent.position[a]+Number(u);
      position[b]=parent.position[b]+Number(v);
      if(side==="D") out[2]=extent*.48; // C kol altındaki kızak zemine paralel ayrılır.
      else out[axis] = sign*(extent*.42+size[axis]*.35);
      for(let i=0;i<3;i++) out[i]+=parent.out[i];
    }
    if (!position.every(Number.isFinite) || position[1]<h/2-.001 || !plain || !task || (!mount && parts.length))
      throw Error(id+" parça yerleşimi: "+name);
    parts.push({key,name,shape,size,position,out,parent:parent?.key,face,plain,task});
  }
  const [index,...first]=situation;
  const question=([question,a,b,correct,why])=>({question,answers:[a,b],correct,why});
  const steps=parts.map(p=>[p.key,p.name,p.task]);
  const lesson={contexts,steps,scenario:{part:parts[index-1].key,...question(first)},...question(review)};
  return {id,ad,parts,lesson,klinikte:contexts[0][1]+" "+contexts[1][1]};
}

export function ward(floor,id,ad,...items) {
  return {id,ad,floor,items,cihazlar:items.map(({id,ad})=>({id,ad}))};
}
