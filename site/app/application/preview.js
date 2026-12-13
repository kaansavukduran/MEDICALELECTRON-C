import * as T from "three";

// Borrow geometry from the assembly without mutating its pose or visibility.
// A single draw to the shared WebGL renderer is copied before the main frame.
export function preview(renderer,source) {
  const tile=document.querySelector("#use .mini");
  if(!source || !tile || !renderer.domElement.width) return;
  const scene=new T.Scene();
  scene.background=new T.Color(0x15292a);
  const light=new T.DirectionalLight(0xfff5e7,2.8);
  light.position.set(1,2,3);
  scene.add(light,new T.HemisphereLight(0xf4ffff,0x6d9697,1.58));
  source.obj.updateWorldMatrix(true,true);
  const shapes=new T.Group();
  scene.add(shapes);
  for(const mesh of source.meshes) {
    const m=mesh.userData.real.clone();
    m.opacity=m.userData.baseOpacity??1;
    m.transparent=m.opacity<1;
    m.depthWrite=true;
    m.emissive?.setHex(0);
    const piece=new T.Mesh(mesh.geometry,m);
    mesh.matrixWorld.decompose(piece.position,piece.quaternion,piece.scale);
    shapes.add(piece);
  }
  const box=new T.Box3().setFromObject(shapes);
  const size=Math.max(.01,box.getSize(new T.Vector3()).length()*.54);
  const camera=new T.OrthographicCamera(-size*1.4,size*1.4,size,-size,.01,10*size);
  const center=box.getCenter(new T.Vector3());
  camera.position.set(.65,.63,1).setLength(size*4).add(center);
  camera.lookAt(center);
  const old=renderer.getViewport(new T.Vector4());
  const ratio=renderer.getPixelRatio();
  const h=Math.min(tile.height,renderer.domElement.height,Math.floor(renderer.domElement.width/1.4));
  if(h>0) {
    renderer.setViewport(0,0,h*1.4/ratio,h/ratio);
    try {
      renderer.render(scene,camera);
      tile.getContext("2d").drawImage(renderer.domElement,0,renderer.domElement.height-h,h*1.4,h,0,0,tile.width,tile.height);
    } finally {
      renderer.setViewport(old);
      shapes.children.forEach(o=>o.material.dispose());
    }
  }
}
