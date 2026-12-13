// Verify independent lesson positions, including older deep links and blocked storage.
import assert from "node:assert/strict";
import { lastLesson, remember, resumeAt } from "../site/app/bookmark.js";

const saved = Object.getOwnPropertyDescriptor(globalThis,"localStorage");
const store = new Map();
Object.defineProperty(globalThis,"localStorage",{configurable:true,value:{
  getItem:key=>store.get(key)??null,
  setItem:(key,value)=>store.set(key,value),
  removeItem:key=>store.delete(key)
}});
try {
  const page="cihaz/oksimetre.html#";
  const use=page+"kullanim", build=page+"kur";
  const mark={name:"Oksimetre",path:use+"-kur/3/1",step:3,count:6};
  const placement={...mark,path:build+"/2/0",step:2,count:10};
  remember(mark);
  remember(placement);
  assert.deepEqual(lastLesson(),placement);
  assert.equal(resumeAt(use).path,use+"/3/1");
  assert.deepEqual(resumeAt(build),placement);
  assert.equal(resumeAt("cihaz/ekg.html#kur"),null);
  const kit="yap/m02.html#montaj";
  remember({...placement,path:kit+"/2/0"});
  assert.equal(resumeAt(kit).step,2);
  const next={name:"EKG",path:"cihaz/ekg.html#kullanim/1/0",step:1,count:1,upNext:true};
  remember(next,use);
  assert.deepEqual(lastLesson(),next);
  assert.equal(resumeAt(use),null);
  assert.deepEqual(resumeAt(build),placement);
  for(const path of ["https://example.org/",use+"/7/0",use+"/3/501","../"+use+"/3/0"]){
    store.set("tca-son-ders",JSON.stringify({...mark,path}));
    assert.equal(lastLesson(),null);
  }
  Object.defineProperty(globalThis,"localStorage",{configurable:true,get(){throw Error("blocked")}});
  remember(mark);
  assert.equal(lastLesson(),null);
  assert.equal(resumeAt(build),null);
} finally {
  if(saved) Object.defineProperty(globalThis,"localStorage",saved);
  else delete globalThis.localStorage;
}
