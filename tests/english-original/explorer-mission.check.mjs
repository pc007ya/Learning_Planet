import test from 'node:test';import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from '../../modules/math-knowledge/vendor/three-r187/three.module.js';
import {createExplorer} from '../../modules/english-original/english-exploration-r11.mjs';

class Element extends EventTarget{
 constructor(doc){super();this.ownerDocument=doc;this.children=[];this.style={};this.dataset={};this.hidden=false;this.clientWidth=1000;this.clientHeight=560;}
 append(node){node.parentNode=this;this.children.push(node);}
 prepend(node){node.parentNode=this;this.children.unshift(node);}
 remove(){if(this.parentNode)this.parentNode.children=this.parentNode.children.filter(x=>x!==this);}
 setAttribute(k,v){this[k]=v;}
 removeAttribute(k){if(k==='style')this.style={};else delete this[k];}
}
const units=JSON.parse(fs.readFileSync(new URL('../../modules/english-original/curriculum.json',import.meta.url))).units;
function explorer(grade,mission=true){
 const doc=new EventTarget(),win=new EventTarget();
 doc.createElement=doc.createElementNS=()=>new Element(doc);doc.hidden=false;doc.defaultView=win;
 win.matchMedia=()=>({matches:true});win.ResizeObserver=class{observe(){}disconnect(){}};
 let frame=0,time=0,count=0;const q=new Map();
 win.requestAnimationFrame=cb=>{q.set(++frame,cb);return frame;};win.cancelAnimationFrame=id=>q.delete(id);
 const mount=new Element(doc),events=[];
 const selectedUnits=units.filter(u=>u.grade===grade);
 const renderer=class{constructor(){this.domElement=new Element(doc);this.shadowMap={};}setSize(){}setPixelRatio(){}dispose(){}render(){count++;}};
 const handle=createExplorer(mount,{THREE:{...THREE,WebGLRenderer:renderer},mathMissionPanel:mission,units:selectedUnits,selectedId:selectedUnits[0].id,
  onFocusUnit:(id,walking)=>events.push(['focus',id,walking]),onArrival:id=>events.push(['arrive',id]),onSelect:id=>events.push(['open',id]),onError:e=>{throw e;}});
 function advance(delta=17){const [id,cb]=q.entries().next().value;q.delete(id);cb(time+=delta);}
 return {handle,selectedUnits,events,mount,advance,count:()=>count,pendingFrames:()=>q.size,doc};
}
for(const grade of [1,6])test('Math panel app on grade '+grade+' uses genuine English 3D route before direct opening',()=>{
 const {handle,selectedUnits,events,mount,advance,count}=explorer(grade),from=selectedUnits[0].id,to=selectedUnits[4].id;
 assert.ok(handle.at(from));assert.ok(!handle.at(to));assert.ok(!handle.goTo('invalid'));
 assert.ok(handle.goTo(to));assert.deepEqual(events,[['focus',to,true]]);assert.ok(!handle.at(to));
 for(let i=0;i<900&&!handle.at(to);i++)advance();
 assert.ok(handle.at(to));assert.deepEqual(events,[['focus',to,true],['arrive',to]]);
 assert.ok(count()>100);
 const pins=mount.children.find(n=>n.className==='english-map-labels').children.filter(n=>n.dataset.englishUnit);
 pins.find(n=>n.dataset.englishUnit===to).onclick();
 assert.deepEqual(events.at(-1),['open',to]);
 handle.dispose();
});
test('legacy r10 class API retains original immediate post-walk selection behavior',()=>{
 const {handle,selectedUnits,events,advance}=explorer(1,false);
 const to=selectedUnits[1].id;
 assert.ok(handle.goTo(to));for(let i=0;i<900&&!handle.at(to);i++)advance();
 assert.ok(handle.at(to));assert.deepEqual(events.at(-1),['open',to]);handle.dispose();
});

test('lesson pause cancels frames and navigation; resumption reuses the scene with one animation loop',()=>{
 const {handle,selectedUnits,events,mount,advance,count,pendingFrames,doc}=explorer(1);
 const to=selectedUnits[4].id,canvas=mount.children[0];
 assert.equal(pendingFrames(),1);assert.ok(handle.goTo(to));advance();
 assert.equal(handle.setPaused(true),true);
 assert.equal(pendingFrames(),0);assert.equal(handle.goTo(to),false);
 const rendered=count();assert.equal(count(),rendered);
 assert.equal(handle.setPaused(false),true);assert.equal(handle.setPaused(false),true);
 assert.equal(pendingFrames(),1);advance(10_000);assert.equal(mount.children[0],canvas);
 assert.equal(count(),rendered+1);assert.ok(!handle.at(to));assert.equal(events.filter(e=>e[0]==='arrive').length,0);
 doc.hidden=true;doc.dispatchEvent(new Event('visibilitychange'));assert.equal(pendingFrames(),0);
 doc.hidden=false;doc.dispatchEvent(new Event('visibilitychange'));assert.equal(pendingFrames(),1);
 handle.dispose();assert.equal(pendingFrames(),0);assert.equal(handle.setPaused(false),false);
});

test('opening camera follows the learner and portrait cards stay below the label cap',()=>{
 const h=explorer(1);
 h.mount.clientWidth=390;h.mount.clientHeight=490;
 // Desktop fixture opens near too. The projected signs must not cover the entire map.
 h.advance();assert.equal(h.mount.dataset.camera,'near');
 assert.ok(Number(h.mount.dataset.visibleStations)<=4);
 h.handle.dispose();
});
