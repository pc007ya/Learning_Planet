import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from '../../modules/math-knowledge/vendor/three-r187/three.module.js';
import {GLTFLoader} from '../../modules/nature-planet/runtime/vendor/GLTFLoader.js';
import {lifePlan,installLifeLandmarks} from '../../modules/nature-planet/runtime/life-landmarks.mjs';
import {toWorld,dijkstra,circleBlocked} from '../../modules/nature-planet/runtime/nav.mjs';
import {createWalking,isWalkSurface} from '../../modules/nature-planet/runtime/walking.mjs';
import {createHash} from 'node:crypto';
globalThis.ProgressEvent??=class {};
const idset=new Set(), forms=new Set(), point=new T.Vector3(), m=new T.Matrix4(), origin=new T.Vector3();
for(const grade of [1,2]){
 const data=JSON.parse(fs.readFileSync(new URL('../../modules/nature-planet/assets/grade'+grade+'-scene.json',import.meta.url))), plan=lifePlan(grade,data.stationsData);
 assert.equal(plan.length,24);
 const b=fs.readFileSync(new URL('../../modules/nature-planet/assets/grade'+grade+'-terrain.glb',import.meta.url));assert.equal(createHash('sha256').update(b).digest('hex'),data.sha256);
 const terrain=(await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;
 terrain.updateMatrixWorld(true);
 const walk=[],positions=plan.map(({station})=>new T.Vector3(...toWorld(station.p)));
 terrain.traverse(o=>{if(isWalkSurface(o)){o.material.side=T.DoubleSide;walk.push(o)}});
 const w=createWalking(T,()=>data,()=>walk), before=plan.map(({station:s})=>w.floor(...[toWorld(s.entry)[0],toWorld(s.entry)[2]]));
 const mount=installLifeLandmarks(T,terrain,data,toWorld);
 assert.equal(mount.report.stations,24);
 assert.ok(mount.report.drawCalls<=8);
 const paths=[];
 for(const [i,{key,station:s,parts}] of plan.entries()){
  assert.ok(!idset.has(key));idset.add(key);
  const form=JSON.stringify(parts.map(([kind,x,y,z,sx,sy,sz,c,...angle])=>[kind,x,y,z,sx,sy,sz,...angle]));assert.ok(!forms.has(form));forms.add(form);
  const [x,y,z]=toWorld(s.entry);
  assert.ok(before[i]!==null);assert.equal(w.floor(x,z),before[i]);
  assert.ok(!circleBlocked(x,z,data.obstacles));
  assert.ok(w.valid(x,z,y).ok);
  const near=data.nodes.slice().sort((a,b)=>new T.Vector3(...toWorld(a.p)).distanceToSquared(new T.Vector3(...toWorld(data.spawn)))-new T.Vector3(...toWorld(b.p)).distanceToSquared(new T.Vector3(...toWorld(data.spawn))))[0];
  const path=dijkstra(data.nodes,data.edges,near.id,s.navNode);
  assert.ok(path.length>=2);paths.push(path.length);
 }
 let max=0;
 for(const batch of mount.group.children){const pos=batch.geometry.attributes.position;
   for(let i=0;i<batch.count;i++){
    batch.getMatrixAt(i,m);origin.setFromMatrixPosition(m);
    const center=positions.reduce((a,b)=>Math.hypot(a.x-origin.x,a.z-origin.z)<Math.hypot(b.x-origin.x,b.z-origin.z)?a:b);
    for(let k=0;k<pos.count;k++){point.fromBufferAttribute(pos,k).applyMatrix4(m);max=Math.max(max,Math.hypot(point.x-center.x,point.z-center.z));}
   }
 }
 assert.ok(max<2.1, 'visual exceeds original obstacle radius: '+max);
 console.log(JSON.stringify({grade,paths:paths.length,verticesMaxRadius:max,batches:mount.report.drawCalls,trimmed:mout(mount.report.removed)}));
 mount.dispose();assert.equal(mount.group.parent,null);
}
assert.equal(lifePlan(3,[]).length,0);
assert.equal(idset.size,48);
function mout(x){return Object.values(x).reduce((a,b)=>a+b,0);}
