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
test('both course entry modes preserve the existing access loader and one speaker hook',()=>{
 const original=read('../modules/english-original/index.html');const home=read('../index.html');
 assert.match(original,/data-page-access data-entry="..\/..\/auth-v2\/page-script-loader\.mjs"/);
 const active=[...original.matchAll(/<script\b[^>]*>/g)].map(x=>x[0]).filter(s=>!s.includes('application/x-lp-deferred'));
 assert.equal(active.length,1);
 assert.match(active[0],/data-page-access/);
 assert.match(original,/if\(!candidateDisposed&&hostActive\(\)\)\{\s*const audioScript.*english-en-us-20261128\.js/);
 assert.match(original,/voiceButton\('朗讀整篇'.+unit\.passage\.join/);
 assert.match(original,/voiceButton\('播放題目單字'.+q\.spokenPrompt/);
 assert.match(original,/recordedSpeech\?\.dispose\(\);englishSpeech\?\.dispose\(\)/);
 assert.match(home,/\.\/english-en-us-20261128\.js/);
 assert.match(home,/LPEnglishVocabulary\?\.speak\(word,scope/);
 assert.match(home,/if \(muted\) window\.LPEnglishVocabulary\?\.stopRecording\(\)/);
});
