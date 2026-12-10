import {test} from 'node:test';
import assert from 'node:assert/strict';
import api from '../english-en-us-20261128.js';
import fs from 'node:fs';
const read=(relative)=>fs.readFileSync(new URL(relative, import.meta.url),'utf8');
class FakeAudio {
 static last;
 constructor(){FakeAudio.last=this;}
 play(){return this.promise??Promise.resolve();}
 pause(){this.paused=true;}
 removeAttribute(){delete this.src;}
 load(){}
}
test('US audio routes are versioned and ambiguous words use the exact context',()=>{
 assert.match(api.source('book'),/^https:\/\/pc007ya\.github\.io\/Learning_Planet_Audio\/20261128-en-us-v1\/audio\/1cefc5bd6069d4610f89\.mp3$/);
 assert.equal(api.source('lead'),'');
 assert.notEqual(api.source('lead','legacy-g1'),api.source('lead','story-52'));
 assert.notEqual(api.source('record','legacy-g2'),api.source('record','legacy-g3'));
 assert.equal(api.source('record','story-23'),api.source('record','legacy-g3'));
 assert.equal(api.source('constructor'),'');
 assert.equal(api.source('  book  '),api.source('book'));
});
test('stops stale audio, supports slow mode, falls back only when current, and cannot play after disposal',()=>{
 let current=true,fallbacks=0,cancels=0;
 const p=api.create({AudioCtor:FakeAudio,isActive:()=>current,cancelSpeech:()=>cancels++});
 const fallback=()=>{fallbacks++;return true;};
 assert.equal(p.play('book','',fallback,.74),true);
 const first=FakeAudio.last;const oldError=first.onerror;assert.equal(first.playbackRate,.74);
 p.play('bag','',fallback);oldError();assert.equal(first.paused,true);assert.equal(fallbacks,0);assert.equal(cancels,2);
 FakeAudio.last.onerror();assert.equal(fallbacks,1);
 assert.equal(p.play('not-a-recorded-asset-xyz','',fallback),true);assert.equal(fallbacks,2);
 current=false;assert.equal(p.play('book','',fallback),false);
 current=true;p.dispose();assert.equal(p.play('book','',fallback),false);
});
test('both course entry modes preserve access authorization, lazy audio and one speaker hook',()=>{
 const original=read('../modules/english-original/index.html');const home=read('../index.html');
 assert.match(original,/data-page-access data-entry="\.\/page-start-r34\.mjs"[^>]+src="..\/..\/auth-v2\/page-access\.mjs"/);
 const active=[...original.matchAll(/<script\b[^>]*>/g)].map(x=>x[0]).filter(s=>!s.includes('application/x-lp-deferred'));
 assert.equal(active.length,1);
 assert.match(active[0],/data-page-access/);
 const loader=read('../modules/english-original/page-start-r34.mjs');
 assert.match(loader,/await external\(bootstrap\);[\s\S]*LPEnglishCandidateHost\?\.isActive\(\)!==true/);
 assert.match(original,/function loadRecordedSpeech\(\)\{[\s\S]*?createElement\('script'\);script\.src='..\/..\/english-en-us-20261128\.js'/);
 assert.match(original,/loadRecordedSpeech\(\)\.then\(api=>\{if\(request!==speechTicket\|\|!hostActive\(\)\|\|\$\('#content'\)\.hidden\|\|unit\.id!==id\)return/);
 assert.match(original,/voiceButton\('朗讀整篇'.+unit\.passage\.join/);
 assert.match(original,/voiceButton\('播放題目單字'.+q\.spokenPrompt/);
 assert.match(original,/recordedSpeech\?\.dispose\(\);englishSpeech\?\.dispose\(\)/);
 assert.doesNotMatch(home,/<script[^>]+src="[^"]*english-en-us-20261128\.js/);
 assert.match(read('../english-vocabulary-tools.js'),/function prepareRecording\(\)/);
 assert.match(home,/LPEnglishVocabulary\?\.speak\(word,scope/);
 assert.match(home,/if \(muted\) window\.LPEnglishVocabulary\?\.stopRecording\(\)/);
});

for(const [viewMode,mapLesson,action] of [['map',true,'returnToEnglishMap()'],['classic',false,"showEnglishMode('map')"]]){
 test(action+' stops a playing recording and cancels late fallback',async()=>{
 const {runInNewContext}=await import('node:vm');
 const original=read('../modules/english-original/index.html');
 const fn=(name)=>{
   const match=original.match(new RegExp('^function '+name+'[(][^\\n]*\\{(?:[^\\n]*\\}\\n|\\n[\\s\\S]*?^\\}\\n)','m'));
   assert.ok(match,'missing navigation function '+name);return match[0];
 };
   let fallbackCount=0,deviceStops=0,navRenders=0;
   const recordedSpeech=api.create({AudioCtor:FakeAudio,isActive:()=>true});
   assert.equal(recordedSpeech.play('Hello! I am Yuyu. This is a book. This is a pen. This is a bag. This is a desk.','en-g1-01',()=>{fallbackCount++;return true;}),true);
   const active=FakeAudio.last;assert.ok(active.src.endsWith('.mp3'));
   const queuedMediaError=active.onerror;assert.equal(typeof queuedMediaError,'function');
   const context={viewMode,mapLesson,speechTicket:0,lessonRenderGeneration:0,lessonRequest:null,lessonSelected:true,mapHandle:null,hostActive:()=>true,recordedSpeech,englishSpeech:{stop:()=>deviceStops++},setEnglishContent:()=>{},renderNavigation:()=>navRenders++,$:()=>({focus(){},replaceChildren(){}})};
   runInNewContext(fn('stopEnglishPlayback')+fn('clearLesson')+fn('returnToEnglishMap')+fn('showEnglishMode')+action,context);
   assert.equal(context.viewMode,'map');
   assert.equal(context.mapLesson,false);
   assert.equal(navRenders,1);
   assert.equal(deviceStops,1);
   assert.equal(active.paused,true,action+' leaves the recording playing');
   assert.equal(active.src,undefined);
   queuedMediaError();
   assert.equal(fallbackCount,0,action+' permits delayed device speech');
 });
}

test('the main English vocabulary loads the recording index after entry and preserves first-tap speech',async()=>{
 const {runInNewContext}=await import('node:vm');
 const scripts=[],spoken=[],played=[];let stop=0;
 const window={
  document:{baseURI:'https://learnplanet.win/',head:{append:n=>scripts.push(n)},createElement:()=>({remove(){}}),addEventListener(){}},
  speechSynthesis:{getVoices:()=>[],speak:u=>spoken.push(u.text),cancel(){},addEventListener(){}},
  SpeechSynthesisUtterance:function(value){this.text=value;},addEventListener(){},dispatchEvent(){}
 };
 runInNewContext(read('../english-vocabulary-tools.js'),{window,URL,Event});
 assert.equal(scripts.length,0,'no recording manifest before entry');
 const w=window.LPEnglishVocabulary,p=w.prepareRecording(),q=w.prepareRecording();
 assert.equal(p,q);assert.equal(scripts.length,1);
 assert.match(scripts[0].src,/english-en-us-20261128\.js$/);
 assert.equal(w.speak('book','legacy-g1'),true);assert.deepEqual(spoken,['book']);
 window.LPRecordedEnglish={create:()=>({play:(...args)=>{played.push(args.slice(0,2));return true;},stop:()=>++stop})};
 scripts[0].onload();await p;
 assert.equal(w.speak('book','legacy-g1'),true);assert.deepEqual(played,[['book','legacy-g1']]);
 w.stopRecording();assert.equal(stop,1);
});
