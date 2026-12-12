// 3B hastane binası: 3 x 3 oda, alçak bölme duvarlar (kesit görünümü), mobilya ve cihazlar.
// Birim: metre. y yukarı. Oda 6 m (x) x 5 m (z). Arka duvarlar x = min ve z = min kenarındadır.
import * as THREE from "three";
import { M, box, cyl, makeDevice } from "./devices.js";

export const RW = 6, RD = 5;
export const X0 = -RW * 1.5, Z0 = -RD * 1.5;

// Odalar: ad, açıklama ve cihazlar visuals/src/hastane.mjs ile aynıdır (site üreticisi ROOMS verisini sayfaya gömer).
// place: [cihaz, x, z, dönüş (derece), yükseklik (m)] oda yerel koordinatında (0..RW, 0..RD).
const LAYOUT = {
  goruntuleme: { place: [["mri", 1.9, 2.1, 0, 0], ["bt", 4.6, 1.6, 0, 0], ["ultrason", 5.2, 4.2, -30, 0]] },
  nukleer: { place: [["pet", 2.0, 1.6, 0, 0], ["gamaKamera", 4.6, 2.0, 0, 0]] },
  ameliyathane: { place: [["anestezi", 1.0, 1.4, 20, 0], ["elektrokoter", 4.9, 1.3, -20, 0.78], ["endoskop", 5.0, 3.9, -40, 0]], furniture: ["orTable", "surgicalLamp", "trolley"] },
  laboratuvar: { place: [["numunekabi", 0.55, 3.65, 0, 0.92], ["santrifuj", 0.6, 1.2, 90, 0.92], ["inkubator", 0.6, 2.4, 90, 0.92], ["otoklav", 3.4, 0.6, 0, 0]], furniture: ["labBench"] },
  "yogun-bakim": { place: [["monitor", 1.0, 1.4, 0, 0], ["ventilator", 1.0, 3.5, 40, 0], ["pompa", 4.6, 1.2, 0, 1.25]], furniture: ["bedICU", "ivPole"] },
  acil: { place: [["ekg", 4.4, 1.3, -10, 0.92], ["defibrilator", 4.4, 3.3, -20, 0.92]], furniture: ["stretcher", "crashCart", "erCart"] },
  solunum: { place: [["spirometre", 2.0, 1.8, 0, 0.76]], furniture: ["deskSpiro", "chairA", "chairB"] },
  poliklinik: { place: [["atesolcer", 1.3, 1.1, 30, 0.76], ["oksimetre", 1.7, 1.5, 0, 0.76], ["steteskop", 1.2, 1.9, 0, 0.76], ["tansiyon", 1.8, 2.3, 0, 0.76]], furniture: ["deskPol", "exam", "chairP"] },
  atolye: { place: [["esp32", 1.65, 1.6, 0, 0.924], ["breadboard", 1.7, 1.95, 90, 0.924], ["multimetre", 1.65, 2.55, 10, 0.924], ["havya", 1.6, 3.2, 90, 0.924]], furniture: ["workbench", "chairW", "cabinet"] },
};

// ---------- mobilya ----------
function table(w, d, h, mat = M.white, legMat = M.zinc) {
  const g = new THREE.Group();
  g.add(box(w, 0.04, d, mat, 0, h - 0.02, 0, 0.01));
  for (const [x, z] of [[-w / 2 + 0.05, -d / 2 + 0.05], [w / 2 - 0.05, -d / 2 + 0.05], [-w / 2 + 0.05, d / 2 - 0.05], [w / 2 - 0.05, d / 2 - 0.05]]) g.add(cyl(0.02, 0.02, h - 0.04, legMat, x, (h - 0.04) / 2, z, 12));
  return g;
}
function chair() {
  const g = new THREE.Group();
  g.add(cyl(0.25, 0.25, 0.03, M.dark, 0, 0.05, 0, 20), cyl(0.025, 0.025, 0.4, M.zinc, 0, 0.25, 0, 12), box(0.45, 0.07, 0.45, M.dark, 0, 0.48, 0, 0.03), box(0.42, 0.4, 0.05, M.dark, 0, 0.75, -0.21, 0.03));
  return g;
}
function bed(w = 1.0, d = 2.1) {
  const g = new THREE.Group();
  for (const [x, z] of [[-w / 2 + 0.06, -d / 2 + 0.08], [w / 2 - 0.06, -d / 2 + 0.08], [-w / 2 + 0.06, d / 2 - 0.08], [w / 2 - 0.06, d / 2 - 0.08]]) g.add(cyl(0.05, 0.05, 0.04, M.rubber, x, 0.05, z, 16), cyl(0.02, 0.02, 0.3, M.zinc, x, 0.25, z, 10));
  g.add(box(w, 0.12, d, M.grey, 0, 0.45, 0, 0.03));
  g.add(box(w - 0.06, 0.14, d - 0.06, M.mattress, 0, 0.58, 0, 0.05));
  g.add(box(w - 0.1, 0.02, d * 0.6, M.sheet, 0, 0.655, d * 0.15, 0.01));
  g.add(box(w * 0.6, 0.1, 0.35, M.sheet, 0, 0.7, -d / 2 + 0.3, 0.05));
  g.add(box(w + 0.04, 0.5, 0.05, M.white, 0, 0.7, -d / 2, 0.02), box(w + 0.04, 0.35, 0.05, M.white, 0, 0.62, d / 2, 0.02));
  g.add(box(0.03, 0.2, d * 0.45, M.zinc, -w / 2 - 0.02, 0.75, -d * 0.12, 0.01), box(0.03, 0.2, d * 0.45, M.zinc, w / 2 + 0.02, 0.75, -d * 0.12, 0.01));
  for (const side of [-1,1]) {
    const x = side * (w/2+.015);
    for (const z of [-.36,.36]) g.add(cyl(.016,.016,.32,M.zinc,x,.63,z,10));
    g.add(box(.052,.074,.82,M.teal,x,.79,0,.022));
  }
  g.add(box(w-.13,.026,.14,M.mattress,0,.672,-d*.11,.01));
  return g;
}
function cart(w, d, h, mat = M.white, drawers = 4) {
  const g = new THREE.Group();
  for (const [x, z] of [[-w / 2 + 0.04, -d / 2 + 0.04], [w / 2 - 0.04, -d / 2 + 0.04], [-w / 2 + 0.04, d / 2 - 0.04], [w / 2 - 0.04, d / 2 - 0.04]]) g.add(cyl(0.035, 0.035, 0.03, M.rubber, x, 0.04, z, 14));
  g.add(box(w, h, d, mat, 0, 0.08 + h / 2, 0, 0.02));
  for (let i = 0; i < drawers; i++) {
    const y = .08+h*(i+.5)/drawers;
    g.add(box(w-.04,h/drawers-.017,.012,mat,0,y,d/2+.006));
    g.add(box(.21,.022,.027,M.steel,0,y+.022,d/2+.023,.006));
  }
  g.add(box(w + 0.04, 0.03, d + 0.04, M.grey, 0, 0.1 + h, 0, 0.01));
  return g;
}
const FURN = {
  orTable: () => { const g = new THREE.Group(); g.add(box(0.6, 0.06, 0.5, M.grey, 0, 0.03, 0, 0.02), cyl(0.12, 0.12, 0.7, M.steel, 0, 0.42, 0, 24), box(0.55, 0.08, 2.0, M.grey, 0, 0.8, 0, 0.03), box(0.5, 0.06, 1.95, M.dark, 0, 0.87, 0, 0.03)); return [g, 2.9, 2.6, 0]; },
  surgicalLamp: () => { const g = new THREE.Group(); g.add(cyl(0.08, 0.08, 0.6, M.white, 0, 2.7, 0, 16), box(0.06, 0.06, 0.9, M.white, 0, 2.4, 0.45, 0.02), cyl(0.03, 0.03, 0.3, M.white, 0, 2.25, 0.9, 12), cyl(0.38, 0.32, 0.12, M.white, 0, 2.05, 0.9, 40), cyl(0.3, 0.3, 0.01, M.lampLight, 0, 1.985, 0.9, 40)); return [g, 2.9, 1.6, 0]; },
  trolley: () => [table(0.7, 0.5, 0.78, M.steel, M.steel), 4.9, 1.3, 0],
  labBench: () => { const g = table(0.8, 3.6, 0.92, M.white); g.add(box(0.75, 0.5, 3.5, M.grey, 0, 0.3, 0, 0.02)); return [g, 0.55, 2.3, 0]; },
  bedICU: () => [bed(), 2.6, 2.3, 0],
  ivPole: () => { const g = new THREE.Group(); g.add(cyl(0.25, 0.25, 0.03, M.zinc, 0, 0.04, 0, 5), cyl(0.015, 0.015, 1.9, M.steel, 0, 1.0, 0, 10), box(0.3, 0.015, 0.015, M.steel, 0, 1.95, 0), box(0.08, 0.16, 0.04, M.clear, 0.12, 1.8, 0, 0.02)); return [g, 4.6, 1.2, 0]; },
  stretcher: () => [bed(0.75, 2.0), 2.4, 2.5, 0],
  crashCart: () => [cart(0.7, 0.5, 0.82, M.teal, 5), 4.4, 1.3, -10],
  erCart: () => [cart(0.6, 0.5, 0.82, M.white, 3), 4.4, 3.3, -20],
  deskSpiro: () => [table(1.4, 0.8, 0.76), 2.0, 1.8, 0],
  chairA: () => [chair(), 2.0, 2.8, 180],
  chairB: () => [chair(), 4.0, 2.2, -90],
  deskPol: () => [table(1.2, 2.0, 0.76), 1.5, 1.7, 0],
  exam: () => { const g = new THREE.Group(); g.add(table(0.7, 1.9, 0.62, M.grey)); g.add(box(0.66, 0.1, 1.86, M.mattress, 0, 0.67, 0, 0.04), box(0.6, 0.08, 0.4, M.mattress, 0, 0.76, -0.72, 0.04)); return [g, 4.6, 2.5, 0]; },
  chairP: () => [chair(), 2.6, 1.7, -90],
  workbench: () => {
    const bench = table(1.0, 2.6, 0.92, M.wood);
    const mat = box(0.86, 0.004, 2.42, M.teal, 0, 0.922, 0);
    bench.add(mat, box(0.95, 0.6, 0.04, M.grey, 0, 1.22, -1.28),
      box(1.0, 0.04, 2.6, M.zinc, 0, 0.15, 0));
    return [bench, 1.6, 2.3, 0];
  },
  chairW: () => [chair(), 2.6, 2.3, -90],
  cabinet: () => { const g = new THREE.Group(); g.add(box(1.0, 1.9, 0.5, M.grey, 0, 0.95, 0, 0.02), box(0.004, 1.8, 0.01, M.dark, 0, 0.95, 0.252), box(0.03, 0.15, 0.02, M.dark, 0.06, 1.0, 0.26), box(0.03, 0.15, 0.02, M.dark, -0.06, 1.0, 0.26)); return [g, 4.8, 0.4, 0]; },
};

// Tek doku dokuz katta da kullanılır. Derzler ve bordürler seçim yüzeyini değiştirmez.
function flooring() {
  const tile = document.createElement("canvas");
  tile.width = 768; tile.height = 640;
  const ctx = tile.getContext("2d");
  ctx.fillStyle = "white";
  ctx.fillRect(0,0,768,640);
  ctx.fillStyle = "#e2eaeb";
  for (let i=64;i<768;i+=64) ctx.fillRect(i,0,2,640);
  for (let i=64;i<640;i+=64) ctx.fillRect(0,i,768,2);
  ctx.strokeStyle="#bed7d6";
  ctx.lineWidth=10;
  ctx.strokeRect(23,23,722,594);
  const map = new THREE.CanvasTexture(tile);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

function trim(frame, room, ph, wallMat) {
  // Kesitte kapı açıklığını koru. Oda görünümünde korkuluk ve pencere pervazları.
  for (const side of [-1,1]) {
    const x = RW*(.5+side*.31), z = RD*(.5+side*.31);
    frame.add(box(RW*.38,.055,.145,M.teal,x,ph+.028,0),
      box(.145,.055,RD*.38,M.teal,0,ph+.028,z),
      box(RW*.38,.1,.031,M.grey,x,.19,.065),
      box(.031,.1,RD*.38,M.grey,.065,.19,z));
  }
  if (!room.col) {
    for (const z of [1.3,3.7]) {
      frame.add(box(.075,1.02,1.95,wallMat,0,ph+.51,z),
        box(.025,.86,1.81,M.mattress,.05,ph+.51,z),
        box(.036,.88,.052,M.white,.08,ph+.51,z),
        box(.16,.048,1.96,M.white,.04,ph+.05,z));
    }
  }
  if (room.id==="yogun-bakim" || room.id==="acil") {
    frame.add(box(RW*.24,ph,.1,wallMat,RW/2,ph/2,0),
      box(RW*.24,.055,.145,M.teal,RW/2,ph+.028,0));
    // Yatak başı servis paneli, tıbbi cihazlarla aynı seçim katmanında değildir.
    const x=room.id==="acil" ? 2.4 : 2.6;
    frame.add(box(1.36,.88,.09,wallMat,x,.89,.1,.03),
      box(1.24,.19,.06,M.grey,x,1.09,.166,.015),
      box(1.24,.042,.085,M.lampLight,x,1.24,.17,.015));
    for (let i=0;i<3;i++) {
      const port=cyl(.052,.052,.035,[M.dark,M.blue,M.teal][i],x-.39+i*.17,1.09,.207,16);
      port.rotation.x=Math.PI/2;
      frame.add(port);
    }
  }
}
// Aynı konumdaki odaların zemini bütün katlarda aynı renkte.
const floorColors = [0xcae3e8, 0xe4ddcc, 0xc5e2d7, 0xded7e9];
function roomFloor(row, col, texture, id) {
  const material = std2(floorColors[(row * 3 + col) % floorColors.length]);
  material.map = texture;
  const tile = box(RW - 0.04, 0.02, RD - 0.04, material, RW / 2, 0.01, RD / 2);
  tile.userData.floor = id;
  return tile;
}

export function buildHospital(ROOMS) {
  const root = new THREE.Group();
  const rooms = {};
  const devices = {};
  const W = RW * 3, D = RD * 3;
  const shell = new THREE.Group();
  const wallMat = std2(0xe3eeee);
  // Binanın dışında saydam zemin, içte bölmeler ve taşıyıcı plaka.
  const base = std2(0x476663);
  shell.add(box(W+.34,.32,D+.34,base,0,-.16,0,.07));
  shell.add(box(W+.14,.06,D+.14,M.teal,0,-.31,0,.025));
  shell.add(box(W+.14,2.55,.12,wallMat,0,1.275,Z0-.06));
  shell.add(box(.12,2.55,D,wallMat,X0-.06,1.275,0));
  const windowMat = std2(0x80b2bb);
  for (let n=0;n<3;n++) {
    for (const f of [.3,.7]) {
      shell.add(box(.06,1.13,.04,M.white,X0+(n+f)*RW,1.58,Z0+.047));
      shell.add(box(.04,1.13,.06,M.white,X0+.047,1.58,Z0+(n+f)*RD));
      shell.add(box(1.6,1.12,.04,windowMat,X0+(n+f)*RW,1.58,Z0+.01));
      shell.add(box(.04,1.12,1.4,windowMat,X0+.01,1.58,Z0+(n+f)*RD));
    }
  }
  root.add(shell);
  const floorTexture = flooring();
  // Odalar.
  for (const room of ROOMS) {
    const lay = LAYOUT[room.id];
    const g = new THREE.Group();
    g.position.set(X0 + room.col * RW, 0, Z0 + room.row * RD);
    g.userData.room = room.id;
    const floor = roomFloor(room.row, room.col, floorTexture, room.id);
    g.add(floor);
    // Bölme duvarlar: odanın arka kenarlarında, kapı boşluklu, 1,1 m (kesit görünümü).
    const ph = 1.1, door = [0.38, 0.62];
    if (room.col > 0) for (const [a, b] of [[0, door[0]], [door[1], 1]]) g.add(box(0.1, ph, (b - a) * RD, wallMat, 0, ph / 2, ((a + b) / 2) * RD));
    if (room.row > 0) for (const [a, b] of [[0, door[0]], [door[1], 1]]) g.add(box((b - a) * RW, ph, 0.1, wallMat, ((a + b) / 2) * RW, ph / 2, 0));
    for (const f of lay.furniture || []) {
      const [obj, x, z, ry] = FURN[f]();
      obj.position.set(x, 0, z); obj.rotation.y = (ry * Math.PI) / 180;
      g.add(obj);
    }
    for (const [id, x, z, ry, y] of lay.place) {
      const d = makeDevice(id);
      d.position.set(x, y, z); d.rotation.y = (ry * Math.PI) / 180;
      d.userData.room = room.id;
      g.add(d);
      devices[id] = d;
    }
    // Tek oda görünümü de kendi tabanına ve iki arka duvarına sahip.
    const frame = new THREE.Group();
    frame.add(box(RW+.08,.22,RD+.08,base,RW/2,-.11,RD/2,.035));
    frame.add(box(RW+.04,.04,RD+.04,M.teal,RW/2,-.22,RD/2,.015));
    if (!room.col) frame.add(box(.1,ph,RD,wallMat,0,ph/2,RD/2));
    if (!room.row) frame.add(box(RW,ph,.1,wallMat,RW/2,ph/2,0));
    trim(frame, room, ph, wallMat);
    frame.visible = false;
    g.add(frame);
    root.add(g);
    rooms[room.id] = { group: g, floor, frame, center: new THREE.Vector3(X0 + room.col * RW + RW / 2, 0, Z0 + room.row * RD + RD / 2) };
  }
  root.traverse((o) => { if (o.isMesh) { o.castShadow = o.castShadow ?? true; o.receiveShadow = true; } });
  return { root, rooms, devices, shell };
}
function std2(color, roughness = 0.8) { return new THREE.MeshStandardMaterial({ color, roughness }); }

// Kat değiştirilene kadar diğer katların geometrisini oluşturma.
// Küçük araçlar yalnız oda görünümünde teşhir tablasında büyütülür.
export function buildWardFloor(list) {
  const root=new THREE.Group(),shell=new THREE.Group(),rooms={},devices={};
  root.add(shell);
  const cols=Math.min(3,list.length),rows=Math.ceil(list.length/cols);
  const map=flooring(), walls=std2(0xe3eeee), edge=std2(0x476663);
  list.forEach((room,index)=>{
    const group=new THREE.Group(), frame=new THREE.Group();
    const row=Math.floor(index/cols), count=Math.min(cols,list.length-row*cols);
    const x=(index%cols-(count-1)/2)*RW,z=(row-(rows-1)/2)*RD;
    group.position.set(x-RW/2,0,z-RD/2);
    group.userData.room=room.id;
    const floor=roomFloor(row,index%cols,map,room.id);
    group.add(floor,frame,box(RW-.02,.24,RD-.02,edge,RW/2,-.12,RD/2,.045));
    for(const s of [-1,1]) {
      group.add(box(RW*.38,1.1,.1,walls,RW*(.5+s*.31),.55,0),
        box(.1,1.1,RD*.38,walls,0,.55,RD*(.5+s*.31)));
    }
    trim(frame,{...room,col:1},1.1,walls);
    room.cihazlar.forEach(({id},i)=>{
      const obj=makeDevice(id);
      const bounds=new THREE.Box3().setFromObject(obj),center=bounds.getCenter(new THREE.Vector3());
      const size=bounds.getSize(new THREE.Vector3()),max=Math.max(size.x,size.y,size.z);
      const small=max<.67;
      const scale=small ? .78/max : Math.min(1,1.97/Math.max(size.x,size.z),2.2/size.y);
      const px=room.cihazlar.length===1 || (room.cihazlar.length===3 && i===2) ? 3 : i%2?4.41:1.59;
      const pz=room.cihazlar.length<3?2.5:i<2?1.28:3.65;
      const mount=new THREE.Group();
      mount.position.set(px,.02,pz);
      if(small) {
        mount.add(table(1.5,1.04,.75,M.white),box(1.35,.025,.94,M.teal,0,.7625,0,.009));
      }
      const display=new THREE.Group();
      display.scale.setScalar(scale);
      display.position.set(-scale*center.x,small?.775:0,-scale*center.z);
      display.add(obj);mount.add(display);group.add(mount);
      obj.userData.room=room.id;devices[id]=obj;
    });
    root.add(group);
    rooms[room.id]={group,floor,frame,center:new THREE.Vector3(x,0,z)};
  });
  return {root,shell,rooms,devices};
}
