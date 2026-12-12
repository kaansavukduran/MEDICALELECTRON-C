// Hastane cihazlarının exploded-3d-q parça listesi. Geometri ve q verisi: site/app/dev/<id>.js (metre).
// Sayfa birimi cm: her parça 100 kat büyütülür. q[parça] alanları exploded-3d-q parça alanlarıdır.
import * as THREE from "three";
import { DEVICES, DEV_Q, makeDevice } from "./devices.js";

const PALETTE = ["#4895ef", "#e76f51", "#2a9d8f", "#e9c46a", "#9b5de5", "#f4a261", "#90e0ef", "#ef476f", "#52b788", "#ffb703", "#adb5bd", "#c77dff"];
const PASS = ["group", "color", "stage", "mass", "like", "without", "detail", "make", "order", "action", "step", "allowOverlap", "floating"];
// Ölçek geometriye gömülür: her mesh'in geometrisi cm biriminde, dönüşümü birim olur.
// Neden: denetim toleransları (eps 0,05 cm, temas 0,12 cm) geometri birimiyle uygulanır. Ölçek nesnede kalırsa
// tolerans 100 kat büyür ve iç içe geçmeler görünmez.
const S = new THREE.Matrix4().makeScale(100, 100, 100);
function bake(g, h) {
  g.updateMatrixWorld(true);
  const out = new THREE.Group(), inv = new THREE.Matrix4().copy(g.matrixWorld).invert();
  h.traverse((o) => {
    if (!o.isMesh) return;
    const m = new THREE.Mesh(o.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(S, inv).multiply(o.matrixWorld)), o.material);
    m.castShadow = o.castShadow; m.receiveShadow = o.receiveShadow; Object.assign(m.userData, o.userData);
    out.add(m);
  });
  return out;
}
export function devicePartsQ(id) {
  const info = DEVICES[id], data = DEV_Q[id] || {};
  const g = makeDevice(id);
  const holders = [...g.children].filter((o) => o.userData.part);
  return holders.map((h, i) => {
    const key = h.userData.part, d = data[key] || {};
    const [name, plain] = info.parts[key] || [key, ""];
    const out = h.userData.out.clone().multiplyScalar(100);
    const def = { id: key, name, plain, group: "Cihaz", color: PALETTE[i % PALETTE.length], explode: out.toArray(), stage: out.lengthSq() ? 1 : 0,
      build: () => bake(g, h) };
    for (const k of PASS) if (d[k] !== undefined) def[k] = d[k];
    return def;
  });
}
