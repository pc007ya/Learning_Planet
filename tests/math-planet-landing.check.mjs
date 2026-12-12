import test from 'node:test';
import assert from 'node:assert/strict';
import {createLandingTimeline} from '../modules/math-mission-map/planet-art-v2-landing.mjs';
const advance=(t,options,n=1000)=>{let state;for(let i=0;i<n;i++)state=t.step(.05,options);return state;};
test('landing never completes without required resources, including slow and failed loads',()=>{
 const t=createLandingTimeline();assert.equal(t.start(),true);assert.equal(t.start(),false);
 assert.equal(advance(t,{}).shot,'loading');assert.equal(advance(t,{rocketReady:true}).shot,'waiting');
 assert.equal(t.complete,false);assert.equal(advance(t,{rocketReady:true,ready:true}).shot,'surface');assert.equal(t.complete,true);
});
test('cinematic includes approach, push-in, cut, descent and settle before surface',()=>{
 const t=createLandingTimeline(),shots=new Set();t.start();for(let i=0;i<250;i++)shots.add(t.step(.05,{rocketReady:true,ready:true}).shot);
 for(const shot of ['approach','push-in','cut','descent','settle','surface'])assert.ok(shots.has(shot),shot);
});
test('cancel clears completed/active state, repeat entry restarts full sequence',()=>{
 const t=createLandingTimeline();t.start();advance(t,{rocketReady:true,ready:true},100);t.cancel();assert.equal(t.step(1,{ready:true}).shot,'orbit');
 t.start();assert.equal(t.step(.05,{rocketReady:true,ready:true}).shot,'approach');assert.equal(t.complete,false);
});
test('reduced motion removes travel but still waits for resources',()=>{
 const t=createLandingTimeline();t.start();assert.equal(advance(t,{reduced:true}).complete,false);assert.equal(t.step(.01,{ready:true,reduced:true}).complete,true);
});

import fs from 'node:fs';
import * as THREE from '../modules/math-knowledge/vendor/three-r187/three.module.js';
import {GLTFLoader} from '../modules/math-knowledge/vendor/three-r187/addons/loaders/GLTFLoader.js';
import {createLandingDirector} from '../modules/math-mission-map/planet-art-v2-landing.mjs';
test('director reuses exact authored rocket, frames approach/descent and restores/disposes only clone',async()=>{
 const bytes=fs.readFileSync(new URL('../assets/models/grade1-space-props/grade1-space-props-v1.glb',import.meta.url));
 const {scene:props}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 const scene=new THREE.Scene();scene.add(props);const director=createLandingDirector(THREE,scene);assert.equal(director.attach(props),true);
 const original=props.getObjectByName('Space_Exploration_Rocket_Runtime'),clone=scene.getObjectByName('grade-one-cinematic-rocket');
 assert.ok(original&&clone);const resources=new Set();original.traverse(o=>{if(o.geometry)resources.add(o.geometry);});
 clone.traverse(o=>{if(o.geometry)assert.ok(resources.has(o.geometry),'no replacement geometry or duplicate upload');});
 for(const aspect of [4/3,16/9,.78])for(const elapsed of [0,.5,2,3.9,8.2,8.8,9.5,10.5,11.39]){
  const camera=new THREE.PerspectiveCamera(28,aspect,.35,7200);director.apply({active:true,shot:elapsed<4?'approach':'descent',elapsed},camera,new THREE.Vector3(-30,47,45),new THREE.Vector3(-5,1,14));camera.updateMatrixWorld(true);scene.updateMatrixWorld(true);
  const box=new THREE.Box3().setFromObject(clone);for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){const p=new THREE.Vector3(x,y,z).project(camera);assert.ok(Math.abs(p.x)<1&&Math.abs(p.y)<1&&p.z<1,`rocket framed ${aspect} / ${elapsed}`);}
 }
 let disposed=0;resources.forEach(g=>g.addEventListener('dispose',()=>disposed++));director.hide();assert.equal(original.visible,false);assert.equal(clone.visible,false);director.dispose();assert.equal(scene.getObjectByName('grade-one-cinematic-rocket'),undefined);assert.equal(disposed,0,'props owner retains shared geometry');
 const cleanup=new Set();props.traverse(o=>{if(o.geometry)cleanup.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])if(m)cleanup.add(m);});cleanup.forEach(r=>r.dispose());
});

test('compact Math arrival preserves all shots and waits for the same safe terrain gate',()=>{
 const fast=createLandingTimeline({playbackRate:3}), shots=new Set();
 assert.equal(fast.start(),true);
 let frames=0;
 while(!fast.complete&&frames<300){
  shots.add(fast.step(1/60,{rocketReady:true,ready:true}).shot);frames++;
 }
 assert.ok(frames>=239&&frames<=241, 'approximately 4 seconds at 60 fps');
 for(const shot of ['approach','push-in','cut','descent','settle','surface'])assert.ok(shots.has(shot),shot);
 const loading=createLandingTimeline({playbackRate:3});loading.start();
 const pending=advance(loading,{rocketReady:true});
 assert.equal(pending.complete,false);assert.equal(pending.shot,'waiting');
 assert.equal(pending.elapsed,7.5);
 const unavailable=createLandingTimeline({playbackRate:3});unavailable.start();
 assert.equal(advance(unavailable,{ready:true}).complete,false);
});

test('compact cinematic does not stretch with low FPS or complete before assets',()=>{
 const t=createLandingTimeline({playbackRate:3});t.start();
 for(let i=0;i<10;i++)t.step(.4,{rocketReady:true,ready:false});
 assert.equal(t.step(.4,{rocketReady:true,ready:false}).shot,'waiting');
 assert.equal(t.step(30,{rocketReady:true,ready:true}).complete,false);
 for(let i=0;i<3;i++)t.step(.4,{rocketReady:true,ready:true});
 assert.equal(t.complete,true);
 const lowFps=createLandingTimeline({playbackRate:3});lowFps.start();
 for(let i=0;i<10;i++)lowFps.step(.4,{rocketReady:true,ready:true});
 assert.equal(lowFps.complete,true);
});

import {toWorld} from '../modules/math-mission-map/v11/nav.mjs';
import {createWalking,isWalkSurface} from '../modules/math-mission-map/v11/walking.mjs';
test('authored disembarkation is walkable and separated from one parked rocket in grades 1–3',async()=>{
 const read=path=>fs.readFileSync(new URL(path,import.meta.url));
 const model=async path=>{const b=read(path);return (await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;};
 for(const grade of [1,2,3]){
  const prefix='../modules/math-mission-map/v11/assets/grade'+grade;
  const data=JSON.parse(read(prefix+'-scene.json')),zone=data.landingZone;
  const terrain=await model(prefix+'-terrain.glb'),props=await model('../assets/models/grade1-space-props/grade1-space-props-v1.glb');
  const scene=new THREE.Scene();scene.add(props,terrain);scene.updateMatrixWorld(true);
  const parked=terrain.getObjectByName(zone.rocket.root),anchor=toWorld(zone.rocket.p);
  assert.ok(parked.getWorldPosition(new THREE.Vector3()).distanceTo(new THREE.Vector3(...anchor))<1e-4);
  const floors=[];terrain.traverse(o=>{if(isWalkSurface(o)){floors.push(o);for(const m of [o.material].flat())m.side=THREE.DoubleSide;}});
  const walk=createWalking(THREE,()=>data,()=>floors);
  const [x,y,z]=toWorld(data.spawn);assert.ok(walk.valid(x,z,y).ok);
  assert.ok(Math.hypot(x-anchor[0],z-anchor[2])>zone.rocket.radius+.48);
  const director=createLandingDirector(THREE,scene);assert.ok(director.attach(props));director.setLanding(anchor,parked);
  const original=props.getObjectByName('Space_Exploration_Rocket_Runtime'),ship=scene.getObjectByName('grade-one-cinematic-rocket');
  const camera=new THREE.PerspectiveCamera(43,332/586,.1,600),check=(active,arrived=false)=>assert.deepEqual([parked.visible,original.visible,ship.visible],[false,arrived,active]);
  check(false);
  director.apply({active:true,shot:'loading',elapsed:0},camera);check(false);
  director.apply({active:true,shot:'descent',elapsed:10},camera);check(true);
  director.apply({active:true,shot:'settle',elapsed:11.95},camera,new THREE.Vector3(20,20,40),new THREE.Vector3(0,1,0));check(true);
  scene.updateMatrixWorld(true);
  const flyBox=new THREE.Box3().setFromObject(ship);
  director.apply({active:false,shot:'surface',elapsed:12,complete:true},camera);check(false,true);
  scene.updateMatrixWorld(true);
  const landedBox=new THREE.Box3().setFromObject(original);
  assert.ok(flyBox.min.distanceTo(landedBox.min)<1e-4 && flyBox.max.distanceTo(landedBox.max)<1e-4,'same rocket geometry and touchdown pose');
  director.apply({active:true,shot:'approach',elapsed:1},camera);check(true);
  director.hide();check(false);director.setSettled(true);check(false,true);director.dispose();assert.ok(parked.visible);
 }
});
