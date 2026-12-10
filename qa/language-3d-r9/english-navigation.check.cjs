'use strict';
const assert=require('node:assert/strict'),test=require('node:test'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../../modules/english-original/index.html'),'utf8');
const launcher=fs.readFileSync(path.join(__dirname,'../../modules/english-original/launch.mjs'),'utf8');
const lines=source.slice(source.indexOf('function gardenProgress'),source.indexOf('function initializeNavigation'));
const defs=lines.replaceAll("import('./english-exploration-r11.mjs?v=20261210-english-unit-r35')","load('map')").replaceAll("import('../math-knowledge/vendor/three-r187/three.module.js')","load('three')");
const runtime=source.match(/<script type="application\/x-lp-deferred" data-auth-script="text\/javascript">([\s\S]*?)<\/script>/)?.[1];
assert.ok(runtime);new vm.Script(runtime);
const unitSet=JSON.parse(runtime.match(/^const MAP_CATALOG=(.*);$/m)[1]);
function harness(){
 const events=[],mounts=[],nodes={},resolvers={},gradeButtons=[1,2,3,4,5,6].map(grade=>({
  grade,
  setAttribute(_,v){this.pressed=v;},
  getAttribute(){return String(this.grade);}
 }));
 const T={marker:'actual source dependency is r187'};
 function element(){
  return {hidden:false,value:null,children:[],attrs:{},dataset:{},parentElement:{},focus(){events.push(['focus',this]);},
  querySelectorAll(){return [];},getAttribute(k){return this.attrs[k]??null;},setAttribute(k,v){this.attrs[k]=v;},
  removeAttribute(k){delete this.attrs[k];if(k==='data-grade')delete this.dataset.grade;},
  toggleAttribute(k,on){if(on)this.setAttribute(k,'');else this.removeAttribute(k);},replaceChildren(){this.children=[];}};
 }
 for(const sel of ['grade','content','returnEnglishMap','navigation','gradeTabs','mapStage','mapNotice','mapBadge','lessonList','mapView','classicView','englishMissionCanvas','englishMissionPanel','englishModes','englishExpand','englishMissionHeading','englishMissionCount','englishMissionCourses','englishMissionCover','englishMissionCode','englishMissionTopic','englishMissionTitle','englishMissionDescription','englishMissionProgress','englishMissionStart'])nodes['#'+sel]=element();
 nodes.main=element();nodes['#mapStage'].hidden=true;
 const api={createExplorer(stage,options){const handle={at(){return true;},setPaused(value){events.push(['pause',value]);return true;},dispose(){events.push('dispose');},updateProgress(...progress){events.push(progress);}};mounts.push({stage,options});return handle;}};
 const ctx=vm.createContext({
  MAP_CATALOG:unitSet,$:sel=>nodes[sel],document:{querySelectorAll:()=>gradeButtons},performance:{mark(){}},
  el(tag,text,parent){const child=element();child.text=text;child.tag=tag;parent.children.push(child);return child;},
  events,mounts,resolvers,api,T,
 });
 vm.runInContext(`
 let unit=MAP_CATALOG[0],learner=true,scopeGeneration=123,viewMode='classic',mapLesson=false,mapHandle=null,mapRequest=0,mapSelected=null,mapArrived=null,mapWalking=false,mapUnavailable=false,lessonRenderGeneration=0,lessonRequest=null,lessonSelected=false;
 const progressStore={summary:id=>id==='en-g1-02'?{completed:true}:{completed:false}};
 const stopEnglishPlayback=()=>events.push('stop-speech');
 const hostActive=()=>learner,progressLabel=id=>id,
 refreshProgress=()=>{},render=()=>events.push(['render',unit.id]);
 const load=kind=>new Promise((resolve,reject)=>{(resolvers[kind]??=[]).push({resolve,reject});});
 ${defs}`,ctx);
 return {
  run:s=>vm.runInContext(s,ctx),events,nodes,mounts,resolvers,api,T,
  resolve(i){resolvers.map[i].resolve(api);resolvers.three[i].resolve(T);},
  async tick(){await new Promise(resolve=>setImmediate(resolve));},
 };
}
test('exact production page remains hosted, gated and speaker/learner progress unchanged',()=>{
 assert.equal(unitSet.length,48);
 assert.deepEqual(new Set(unitSet.map(u=>u.grade)),new Set([1,2,3,4,5,6]));
 assert.match(source,/data-page-access.*page-access.mjs/);
 assert.match(source,/if\(!window.LPEnglishCandidateHost\)throw Error/);
 assert.match(source,/progressStore.answer\(renderedUnit.id/);
 assert.match(source,/speech-r33.js/);
 assert.match(source,/hostContract\?\.signal\?\.addEventListener\?\.\('abort',disposeCandidate/);
 assert.match(launcher,/isActive\(\)/);
 assert.match(launcher,/source!==frame.contentWindow\|\|!active\(\)/);
 assert.match(launcher,/v=20261210-english-unit-r35/);
 assert.doesNotMatch(source,/english-map-r26\.js/);
});
test('3D is lazy; real lessons and same-grade progress reach the explorer; return preserves selection',async()=>{
 const h=harness();
 await h.run('setEnglishContent();renderNavigation()');
 assert.deepEqual(h.resolvers,{});
 assert.equal(h.nodes['#mapStage'].hidden,true);
 h.run("showEnglishMode('map')");h.resolve(0);await h.tick();
 assert.equal(h.mounts.length,1);
 const mount=h.mounts[0];
 assert.equal(mount.options.THREE,h.T);
 assert.equal(mount.options.units.length,8);
 assert.equal(mount.options.progress['en-g1-02'].completed,true);
 assert.equal(h.nodes['#content'].hidden,true);
 mount.options.onSelect('en-g2-01');assert.equal(h.nodes['#content'].hidden,true);
 h.run("focusMapUnit('en-g1-02',false)");mount.options.onSelect('en-g1-02');
 assert.equal(h.nodes['#content'].hidden,false);
 assert.equal(h.nodes['#returnEnglishMap'].hidden,false);
 assert.equal(h.nodes['#navigation'].hidden,true);
 assert.equal(h.events.filter(e=>e==='dispose').length,0);assert.deepEqual(Array.from(h.events.find(e=>e[0]==='pause')),['pause',true]);
 assert.ok(h.events.find(e=>e[0]==='render'&&e[1]==='en-g1-02'));
 h.run('returnToEnglishMap()');await h.tick();
 assert.equal(h.mounts.length,1);
 assert.equal(h.run('mapSelected'),'en-g1-02');
 assert.deepEqual(Array.from(h.events.filter(e=>e[0]==='pause').at(-1)),['pause',false]);
 assert.equal(h.nodes['#content'].hidden,true);
 h.run("showEnglishMode('classic')");
 assert.equal(h.events.filter(e=>e==='dispose').length,1);
 mount.options.onSelect('en-g1-03');assert.equal(h.run('unit.id'),'en-g1-02');
 assert.equal(h.nodes['#content'].hidden,true);
 assert.equal(h.nodes['#returnEnglishMap'].hidden,true);
 assert.equal(h.nodes['#lessonList'].children.length,8);
});
test('grade switch, inactive host, and unavailable WebGL fail closed while list remains usable',async()=>{
 const h=harness();
 h.run("showEnglishMode('map');chooseEnglishGrade(6)");
 h.resolve(0);await h.tick();
 assert.equal(h.mounts.length,0);
 h.resolve(1);await h.tick();
 assert.equal(h.mounts[0].options.units[0].id,'en-g6-01');
 h.mounts[0].options.onError(Error('no WebGL'));
 assert.equal(h.nodes['#mapStage'].dataset.renderer,'unavailable');
 assert.equal(h.nodes['#englishMissionStart'].disabled,false);
 assert.equal(h.nodes['#lessonList'].children.length,8);
 assert.match(h.nodes['#mapNotice'].textContent,/3D 地圖無法開啟/);
 h.run("learner=false;showEnglishMode('map')");
 assert.equal(h.resolvers.map.length,2);
 h.mounts[0].options.onSelect('en-g6-02');
 assert.equal(h.nodes['#returnEnglishMap'].hidden,true);
});
