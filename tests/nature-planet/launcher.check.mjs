import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs/promises';import {registerHooks} from 'node:module';
import {pathToFileURL} from 'node:url';
const {parseHTML}=await import(process.env.LP_LINKEDOM_WORKER?pathToFileURL(process.env.LP_LINKEDOM_WORKER).href:'linkedom/worker');
// Deliberately mocked renderer: these are host-flow tests, not WebGL validation.
registerHooks({load(url,context,next){if(url.split('?')[0].endsWith('/nature-planet/runtime/planet-v11.mjs'))return {format:'module',shortCircuit:true,source:`export const WORLD_VERSION='nature-planet-world-v1';export function createNaturePlanetScene(container,o){let s={worldVersion:WORLD_VERSION,grade:o.grade,position:o.initialState?.position||[0,0,4],ready:true,rocketReady:true,zoom:o.initialFollowZoom||1,landed:o.initialState?.landed||false,moving:false,remainingWaypoints:0,mode:'overview'};let dead=false;globalThis.sceneStats.mounted++;const emit=()=>{if(!dead)o.onState({...s});};const api={ready:Promise.resolve(true),beginLanding(){s.landed=true;s.landingStarted=true;s.mode='follow';emit();return true;},navigate(id){const n=o.sceneData.stationsData.find(n=>n.id===id);if(!n)return false;s.position=[n.entry[0],n.entry[2],-n.entry[1]];emit();return true;},setMode(m){s.mode=m;emit();return true;},setZoom(z){s.zoom=z;emit();return true;},reset(){s.position=[0,0,4];emit();},cancelLanding(){s.landed=false;s.landingStarted=false;emit();},setMovement(){},setDayNightPreview(){},moveTo(){},getState(){return structuredClone(s);},dispose(){if(!dead)globalThis.sceneStats.disposed++;dead=true;}};globalThis.updateNatureState=patch=>{Object.assign(s,patch);emit();};globalThis.emitNatureProjection=(p,actor)=>{o.onProject(p);o.onActorProject(actor);};queueMicrotask(emit);return api;}`};return next(url,context);}});
const {openNaturePlanet,isLocalNatureCandidate}=await import('../../modules/nature-planet/launch.mjs');
function env(){const {window,document}=parseHTML('<html><head></head><body><button id="opener">Open</button></body></html>');Object.assign(globalThis,{window,document,location:new URL('http://localhost:4173/'),sceneStats:{mounted:0,disposed:0}});window.HTMLElement.prototype.showModal=function(){this.open=true};window.HTMLElement.prototype.close=function(){this.open=false};window.HTMLElement.prototype.focus=function(){};const stack=[{}];let index=0;globalThis.history={get state(){return stack[index]},pushState(s){stack.splice(++index);stack.push(s)},replaceState(s){stack[index]=s},back(){if(index>0)index--;queueMicrotask(()=>window.dispatchEvent(new window.Event('popstate')))}};globalThis.fetch=async url=>({ok:true,json:async()=>JSON.parse(await fs.readFile(url))});return {document,window,stack};}
const catalog=JSON.parse(await fs.readFile(new URL('../../data/science-curriculum/catalog.json',import.meta.url)));const tick=()=>new Promise(r=>setTimeout(r,10));const button=text=>[...document.querySelectorAll('button')].find(b=>b.textContent===text);const click=text=>{const b=button(text);assert.ok(b,text);b.click();};
test('local preview detector excludes public and lookalike hosts without gating release',()=>{for(const hostname of ['example.com','localhost.example.com','127.0.0.2'])assert.equal(isLocalNatureCandidate({hostname}),false);for(const hostname of ['localhost','127.0.0.1','::1','[::1]'])assert.equal(isLocalNatureCandidate({hostname}),true)});
test('110 source IDs across 12 grade/term filters; no dropdown; direct courses cannot start before landing/arrival',async()=>{env();let launches=0;const close=await openNaturePlanet({catalog,onEnterUnit:()=>launches++});assert.equal(document.querySelectorAll('select').length,0);assert.equal(button('康軒'),undefined);assert.equal(button('南一'),undefined);assert.equal(button('進入單元練習').disabled,true);click('進入單元練習');assert.equal(launches,0);const seen=new Set();for(let g=1;g<=6;g++){click(g+'年');await tick();for(const semester of ['上學期','下學期']){click(semester);for(const b of document.querySelectorAll('.nature-unit-card'))seen.add(b.dataset.unit);const next=button('下一頁');while(!next.disabled){next.click();for(const b of document.querySelectorAll('.nature-unit-card'))seen.add(b.dataset.unit);}}}assert.equal(seen.size,110);close();await tick();assert.equal(document.querySelectorAll('dialog').length,0);assert.equal(sceneStats.mounted,sceneStats.disposed)});
test('child return preserves position; child history back leaves map open; own back closes',async()=>{env();let returnToMap,received,originalPosition;const close=await openNaturePlanet({catalog,onEnterUnit:(id,{onReturn,exploration})=>{received=id;returnToMap=onReturn;originalPosition=exploration.position;history.pushState({...history.state,scienceCandidateOverlay:'child'},'','');}});click('↓ 降落自然星球');click('前往單元');assert.equal(button('進入單元練習').disabled,false);click('進入單元練習');await tick();assert.equal(received,'s-kh-g1-t1-u01');assert.equal(sceneStats.disposed,1);history.back();await tick();assert.ok(document.querySelector('dialog'));returnToMap();for(let i=0;i<100&&sceneStats.mounted!==2;i++)await tick();assert.equal(sceneStats.mounted,2);assert.equal(button('進入單元練習').disabled,false);assert.ok(originalPosition.every(Number.isFinite));history.back();await tick();assert.equal(document.querySelectorAll('dialog').length,0);assert.equal(sceneStats.mounted,sceneStats.disposed);close();});
test('close during course prevents late resurrection and repeated opens remain singleton',async()=>{env();let returnToMap;const close=await openNaturePlanet({catalog,onEnterUnit:(_,o)=>{returnToMap=o.onReturn}});const again=await openNaturePlanet({catalog});assert.equal(close,again);assert.equal(document.querySelectorAll('dialog').length,1);click('↓ 降落自然星球');click('前往單元');click('進入單元練習');await tick();close();returnToMap();await tick();assert.equal(document.querySelectorAll('dialog').length,0);assert.equal(sceneStats.mounted,sceneStats.disposed)});

test('projected touch targets keep DOM identity across movement frames',async()=>{env();const close=await openNaturePlanet({catalog,onEnterUnit:()=>{}});click('↓ 降落自然星球');const stage=document.querySelector('.nature-stage');Object.defineProperty(stage,'clientWidth',{value:900});Object.defineProperty(stage,'clientHeight',{value:600});emitNatureProjection([{courseId:'s-kh-g1-t1-u01',x:0.5,y:0.45,visible:true}]);const first=document.querySelector('.math-planet-landmark');assert.ok(first);emitNatureProjection([{courseId:'s-kh-g1-t1-u01',x:0.51,y:0.46,visible:true}]);assert.equal(document.querySelector('.math-planet-landmark'),first);close();await tick();});

test('history API exception still releases map session and allows reopening',async()=>{env();let closed;const close=await openNaturePlanet({catalog,onClose:meta=>closed=meta});history.back=()=>{throw Error('history unavailable')};await close();assert.equal(document.querySelectorAll('dialog').length,0);assert.equal(closed.historyError,true);const again=await openNaturePlanet({catalog});assert.equal(document.querySelectorAll('dialog').length,1);await again(true);});


test('released nature map opens on the public host without a preview query or candidate label',async t=>{env();globalThis.location=new URL('https://learnplanet.win/science/');const close=await openNaturePlanet({catalog});t.after(close);assert.ok(document.querySelector('dialog'));assert.equal(document.querySelector('dialog').getAttribute('aria-label'),'生活與自然星球');assert.equal(sceneStats.mounted,1);assert.equal(location.search,'');});

test('six inline grades render on-page with grade-correct labels and no map history layer',async t=>{for(let grade=1;grade<=6;grade++){const f=env(),host=document.createElement('div');document.body.append(host);let classic=0;const close=await openNaturePlanet({grade,container:host,catalog,onEnterUnit:()=>false,onClassic:()=>classic++});t.after(close);const label=grade<=2?'生活':'自然';assert.equal(document.querySelectorAll('dialog').length,0);assert.ok(host.querySelector('.nature-inline'));assert.equal(host.querySelector('.nature-inline').getAttribute('aria-label'),label+'星球3D探索');assert.equal(host.querySelector('h1').textContent,grade+' 年級 · '+label+'星球');assert.equal(host.querySelector('.nature-grade-switch').hidden,true);assert.ok(button('↓ 降落'+label+'星球'));assert.equal(f.stack.length,1);click('↓ 降落'+label+'星球');click('前往單元');assert.equal(button('進入單元練習').disabled,false);host.querySelector('[aria-label="切回傳統"]').click();await close();assert.equal(classic,1);assert.equal(f.stack.length,1);assert.equal(host.children.length,0);assert.equal(sceneStats.mounted,sceneStats.disposed);}});

test('inline exploration survives traditional/3D remount without creating history entries',async t=>{const f=env(),host=document.createElement('div');document.body.append(host);let saved;const close=await openNaturePlanet({catalog,grade:2,container:host,onExplorationChange:value=>saved=value});t.after(close);click('↓ 降落生活星球');click('前往單元');await close();assert.equal(saved.grade,2);assert.equal(saved.landed,true);const before=[...saved.position],again=await openNaturePlanet({catalog,grade:2,container:host,initialExploration:saved,onExplorationChange:value=>saved=value});t.after(again);assert.equal(host.querySelector('.nature-orbit').hidden,true);await again();assert.deepEqual(saved.position,before);assert.equal(f.stack.length,1);});


test('camera buttons stay locked through transport and recover after exit or cancellation',async t=>{
 env();const close=await openNaturePlanet({catalog});t.after(close);click('↓ 降落自然星球');
 const near=button('瑜瑜附近'),wide=button('聚落全景');
 for(const patch of [
  {boarding:{approaching:true}},
  {boarding:{active:true}},
  {boarding:{occupancy:'aboard'}},
  {boarding:{},flight:{active:true}},
  {flight:{},crewedArrival:{active:true}}
 ]){
  updateNatureState({boarding:{},flight:{},crewedArrival:{},...patch});
  assert.equal(near.disabled,true);assert.equal(wide.disabled,true);
  updateNatureState({boarding:{active:false,approaching:false,occupancy:'outside'},flight:{active:false},crewedArrival:{active:false}});
  assert.equal(near.disabled,false);assert.equal(wide.disabled,false);
 }
 updateNatureState({contextLost:true});assert.equal(near.disabled,true);
 updateNatureState({contextLost:false});assert.equal(near.disabled,false);
});


test('day-night preview controls stay local while public time display remains',async()=>{
 for(const origin of ['https://learnplanet.win/science/','https://learnplanet-cce52.web.app/science/','http://localhost:4173/']){
  env();globalThis.location=new URL(origin);const close=await openNaturePlanet({catalog});
  const local=location.hostname==='localhost';
  assert.equal(Boolean(button('晨')),local);assert.equal(Boolean(button('夜')),local);
  assert.equal(Boolean(button('即時')),local);assert.ok(document.querySelector('.nature-time'));
  await close();
 }
});

test('fullscreen fallback restores inline host, preserves exploration, and cleans on close',async()=>{env();const host=document.createElement('div');document.body.append(host);const close=await openNaturePlanet({grade:1,container:host,catalog});const panel=host.querySelector('.nature-inline');assert.ok(panel.querySelector('.nature-heading .nature-filters'));const toggle=panel.querySelector('.nature-fullscreen-toggle');click('↓ 降落生活星球');toggle.click();await tick();assert.ok(panel.classList.contains('nature-fullscreen'));assert.equal(panel.parentNode,document.body);assert.equal(document.body.style.overflow,'hidden');assert.equal(toggle.getAttribute('aria-label'),'離開全畫面');toggle.click();await tick();assert.equal(panel.parentNode,host);assert.equal(panel.querySelector('.nature-orbit').hidden,true);assert.equal(sceneStats.mounted,1);toggle.click();await tick();await close();assert.equal(document.querySelector('.nature-fullscreen'),null);assert.notEqual(document.body.style.overflow,'hidden');assert.equal(host.childNodes.length,0);});

test('overlapping grade and semester loads mount the latest grade rather than reuse old geometry',async t=>{
 env();const close=await openNaturePlanet({grade:1});t.after(()=>close(true));
 const original=globalThis.fetch,pending=[];
 globalThis.fetch=async(url,options)=>{
  if(String(url).includes('/scoped/all-g2-'))return new Promise(resolve=>pending.push(()=>original(url,options).then(resolve)));
  return original(url,options);
 };
 click('2年');click('下學期');assert.equal(pending.length,2);
 await pending[1]();for(let i=0;i<100&&sceneStats.mounted<2;i++)await tick();
 assert.equal(sceneStats.mounted,2,'latest grade must mount after its second filter load');
 await pending[0]();await tick();
 assert.equal(sceneStats.mounted,2,'stale first filter must not mount');
 assert.ok([...document.querySelectorAll('.nature-unit-card')].every(b=>b.dataset.unit.includes('-g2-t2-')));
});

test('pending filters do not overwrite another grade exploration snapshot',async t=>{
 env();const close=await openNaturePlanet({grade:2});t.after(()=>close(true));
 click('↓ 降落自然星球');click('前往單元');
 click('1年');await tick();await tick();
 const original=globalThis.fetch,pending=[];
 globalThis.fetch=async(url,options)=>{
  if(String(url).includes('/scoped/all-g2-'))return new Promise(resolve=>pending.push(()=>original(url,options).then(resolve)));
  return original(url,options);
 };
 click('2年');click('下學期');await pending[1]();for(let i=0;i<100&&!document.querySelector('.nature-orbit').hidden;i++)await tick();
 assert.equal(document.querySelector('.nature-orbit').hidden,true,'grade 2 landed state survives overlapping filter requests');
 await pending[0]();await tick();
});

test('math-style stage cards represent each visible course for all grades and terms',async()=>{
 env();const close=await openNaturePlanet({catalog,onEnterUnit:()=>false});
 try{
  const stage=document.querySelector('.nature-stage');
  Object.defineProperties(stage,{clientWidth:{value:900},clientHeight:{value:600}});
  for(let grade=1;grade<=6;grade++){
   if(grade>1){click(grade+'年');for(let i=0;i<100&&sceneStats.mounted<grade;i++)await tick();assert.equal(sceneStats.mounted,grade);}
   click('↓ 降落自然星球');
   for(const semester of [1,2]){
    click(semester===1?'上學期':'下學期');
    for(const u of catalog.units.filter(u=>u.grade===grade&&u.semester===semester)){
     const p={courseId:u.id,x:.48,y:.55,visible:true};
     emitNatureProjection([p]);
     const b=document.querySelector('.nature-station-card');
     assert.equal(b.dataset.unit,u.id);
     assert.equal(b.dataset.placed,'true');
     assert.equal(b.querySelector('.math-planet-unit-label b').textContent,u.title);
     assert.match(b.querySelector('.math-planet-unit-label small').textContent,/關$/);
     assert.equal(b.dataset.mastery,'unrecorded');
     assert.equal(b.querySelector('.math-planet-near-difficulty'),null);
     emitNatureProjection([{...p,atEntry:true}]);
     assert.equal(document.querySelector('.nature-station-card'),b);
     assert.equal(b.querySelector('.math-planet-near-difficulty small').textContent,'難度尚未設定');
    }
   }
  }
 } finally{await close();}
});

import {createUnitEntryController as createUnitEntry} from '../../modules/nature-planet/planet-unit-entry.mjs';
test('nearby station repeated mouse and touch only select; the explicit start still works',()=>{
 let launches=0,clock=1000;
 const unit={id:'demo',showStart:true,start:()=>launches++};
 const context={landed:true,coursesReady:true,canExplore:true,walking:false,units:[unit],landmarks:[{id:'demo',x:4,z:4}],exploration:{grade:3,mode:'surface',selectedId:'demo',position:[4,4]}};
 const input=createUnitEntry({allowShortcutStart:false,now:()=>clock,getContext:()=>context});
 const mouse=()=>({timeStamp:clock,button:0,detail:1,pointerType:'mouse'});
 assert.equal(input.click(unit.id,mouse()).kind,'selected');clock+=50;
 input.click(unit.id,mouse());input.doubleClick(unit.id,mouse());assert.equal(launches,0);
 const touch=()=>({timeStamp:clock,button:0,detail:1,pointerType:'touch',isPrimary:true,pointerId:1,clientX:5,clientY:7});
 for(let i=0;i<2;i++){clock+=10;input.pointerDown(unit.id,touch());clock+=10;input.pointerUp(unit.id,touch());}
 assert.equal(launches,0);assert.equal(input.start(unit.id).kind,'started');assert.equal(launches,1);
});

test('catalog keeps the same button through clicks; only a fresh double-click after arrival opens',async()=>{
 env();let visits=0;
 const close=await openNaturePlanet({catalog,onEnterUnit:()=>{visits++;return true;}});
 try{
  const card=document.querySelector('.nature-unit-card'),ev={pointerType:'mouse',button:0,detail:1};
  card.onpointerdown(ev);card.onclick(ev);card.onpointerdown(ev);card.onclick(ev);card.ondblclick(ev);
  assert.equal(visits,0,'cannot enter before landing');
  click('↓ 降落自然星球');
  card.onpointerdown(ev);card.onclick(ev);
  assert.equal(visits,0,'one click navigates but never starts a lesson');
  assert.equal(document.querySelector('.nature-unit-card'),card);
  card.onpointerdown(ev);card.onclick(ev);card.onpointerdown(ev);card.onclick(ev);card.ondblclick(ev);
  assert.equal(visits,1);
 }finally{await close(true);}
});

test('mobile switches to tighter follow after landing, projects at most two cards, and double-tap opens the reached station',async()=>{
 env();window.matchMedia=q=>({matches:q==='(max-width: 600px)'});
 let visits=0,snapshot;
 const close=await openNaturePlanet({catalog,onEnterUnit:()=>{visits++;return true;},onExplorationChange:s=>{snapshot=s;}});
 try{
  click('↓ 降落自然星球');click('前往單元');
  const stage=document.querySelector('.nature-stage');
  Object.defineProperties(stage,{clientWidth:{value:390},clientHeight:{value:560}});
  const ids=[...document.querySelectorAll('.nature-unit-card')].map(x=>x.dataset.unit);
  emitNatureProjection(ids.map((courseId,i)=>({courseId,x:.17+i*.2,y:.43,visible:true,atEntry:i===0})));
  assert.equal(stage.dataset.view,'near');
  assert.ok([...document.querySelectorAll('.nature-station-card')].length<=2);
  const pin=stage.querySelector('[data-nearby=true]');
  const ev={pointerType:'touch',pointerId:1,isPrimary:true,button:0,clientX:22,clientY:34};
  pin.onpointerdown(ev);pin.onpointerup(ev);assert.equal(visits,0);
  pin.onpointerdown(ev);pin.onpointerup(ev);assert.equal(visits,1);assert.equal(snapshot.zoom,1.3);
 }finally{await close(true);}
});
