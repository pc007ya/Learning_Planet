import assert from 'node:assert/strict';
import { readFileSync,readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import test from 'node:test';
import groups from '../modules/english-original/k3/vb-spelling-data.mjs';
const root=new URL('../modules/english-original/k3/',import.meta.url);
test('all eight source-based vocabulary groups have uniquely paired local English voice assets',()=>{
 assert.deepEqual(groups.map(g=>g.id),['week1','week2','week3','week4','week5','week6','high','story']);
 assert.deepEqual(groups.map(g=>g.words.length),[10,10,9,11,10,10,19,18]);
 assert.deepEqual(groups[5].words.map(x=>x.text),['cub','cut','hut','nut','bun','run','hug','rug','jump','dump']);
 assert.deepEqual(groups[0].words.find(x=>x.text==='ax').accept,['axe']);
 const words=new Set(groups.flatMap(g=>g.words.map(x=>x.text)));
 assert.equal(words.size,96);
 assert.deepEqual([...words].sort(),readdirSync(new URL('vb-voice/',root)).map(x=>x.replace(/\.mp3$/,'')).sort());
 const distinct=new Set();
 for(const g of groups) for(const q of g.words) {
  assert.equal(q.clip,'./vb-voice/'+q.text+'.mp3');
  const bytes=readFileSync(new URL(q.clip,root));
  assert(bytes.length>2000&&bytes.length<40000);
  distinct.add(createHash('sha256').update(bytes).digest('hex'));
 }
 assert.equal(distinct.size,words.size);
});
test('VB practice has a keyboard input and isolated submit, not choice-driven grading',()=>{
 const s=readFileSync(new URL('vb-spelling.mjs',root),'utf8');
 assert.match(s,/input\.spellcheck=false/);assert.match(s,/autocomplete='off'/);
 assert.match(s,/form\.addEventListener\('submit'/);
 assert.match(s,/submitted\.push/);
 assert.doesNotMatch(s,/speechSynthesis|\.innerHTML|localStorage|fetch\(/);
});
