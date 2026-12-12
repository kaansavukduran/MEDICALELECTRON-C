import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { guides } from "./guide.js";
import { demonstration } from "./scene.js";

// Both views share one WebGL context. Only the visible camera receives input.
export function applicationView({id,renderer,canvas,scene,controls,reduced}) {
  const play=document.querySelector("#playUsage"), timeline=document.querySelector("#timeline");
  const label=canvas.getAttribute("aria-label");
  let demo,orbit,camera,world,active=false,dirty=false,playing=false,time=0;
  function seek(t) {
    time=t;
    timeline.value=Math.round(t*1000);
    timeline.setAttribute("aria-valuetext","%"+Math.round(100*t));
    demo.update(t);
    dirty=true;
  }
  function run(on) {
    playing=on;
    play.textContent=on?"Duraklat":time===1?"Tekrar":"Oynat";
  }
  play.onclick=()=>{
    if(time===1) seek(0);
    run(!playing);
  };
  timeline.oninput=()=>{seek(timeline.valueAsNumber/1000);run(false)};
  function resize() {
    if(!active) return;
    camera.aspect=canvas.clientWidth/Math.max(canvas.clientHeight,1);
    camera.updateProjectionMatrix();
    const distance=demo.span*1.65/Math.min(1,Math.max(.45,camera.aspect));
    orbit.minDistance=distance*.22;
    orbit.maxDistance=distance*4;
    orbit.target.set(...demo.center);
    camera.position.set(...demo.eye).setLength(distance).add(orbit.target);
    orbit.update();
    dirty=true;
  }
  function setActive(on) {
    if(on===active) return;
    active=on;
    controls.enabled=!on;
    document.body.toggleAttribute("data-application",on);
    canvas.setAttribute("aria-label",on?"3B uygulama · "+guides[id][1]+". Döndürmek için sürükle.":label);
    if(!on) {
      orbit.enabled=false;
      run(false);
      return;
    }
    if(!demo) {
      world=new T.Scene();
      world.background=scene.background;
      world.environment=scene.environment;
      world.environmentIntensity=.55;
      const sun=new T.DirectionalLight(0xfff8ef,2.1);
      sun.position.set(4,8,5);
      const rim=new T.DirectionalLight(0xacddff,2);
      rim.position.set(-5,4,-3);
      world.add(sun,rim,new T.HemisphereLight(0xfff8ed,0x344657,.8));
      camera=new T.PerspectiveCamera(38,1,.15,5000);
      orbit=new OrbitControls(camera,canvas);
      orbit.enablePan=false;
      orbit.addEventListener("change",()=>dirty=true);
      demo=demonstration(world,id);
    }
    orbit.enabled=true;
    resize();
    seek(reduced?1:0);
    run(!reduced);
  }
  return {
    setActive,resize,get active(){return active},
    zoom(k) {
      camera.position.sub(orbit.target).multiplyScalar(k).add(orbit.target);
      orbit.update();
    },
    frame(dt) {
      if(playing) {
        seek(Math.min(1,time+dt/5));
        if(time===1) run(false);
      }
      if(!dirty) return;
      renderer.render(world,camera);
      dirty=false;
    }
  };
}
