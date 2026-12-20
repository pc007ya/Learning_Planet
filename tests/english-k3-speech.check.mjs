import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import bank from '../modules/english-original/k3/bank.mjs';
import recordings from '../modules/english-original/k3/recordings-neural-r01.mjs';
import {questionText,questionAudioKey,optionAudioKey,recordingURL,utteranceByKey} from '../modules/english-original/k3/speech-text.mjs';

test('K3 displays and speaks the identical prompt and options, with blanks left unfilled', () => {
 const keys=new Set();
 assert.equal(bank.length,30);
 for(const q of bank){
  const key=questionAudioKey(q), visible=questionText(q);
  keys.add(key);
  assert.equal(visible.sentence,q.image<0?q.sentence:'');
  assert.equal(utteranceByKey[key], [visible.heading,visible.sentence.replaceAll('___','blank')].filter(Boolean).join(' '));
  for(const option of [q.word,...q.distractors]){
   const id=optionAudioKey(option);
   keys.add(id);
   assert.equal(utteranceByKey[id],option);
  }
 }
 assert.equal(keys.size,50);
 assert.deepEqual(Object.keys(utteranceByKey).sort(),[...keys].sort());
 assert.deepEqual(Object.keys(recordings).sort(),[...keys].sort());
 for(const key of keys)assert.equal(recordings[key].text,utteranceByKey[key]);
 assert.equal(recordingURL('not-a-clip'),null);
});

test('K3 packs a separate complete MP3 for every prompt and choice', () => {
 const dir=new URL('../modules/english-original/k3/voice-neural-r01/',import.meta.url);
 const keys=Object.keys(utteranceByKey);
 assert.deepEqual(readdirSync(dir).sort(),keys.map(k=>k+'.mp3').sort());
 const hashes=new Set();
 for(const id of keys){
  const url=new URL(recordingURL(id));
  assert.equal(url.href,new URL(id+'.mp3',dir).href);
  const data=readFileSync(url);
  assert.ok(data.length>1500);
  assert.ok(data.subarray(0,3).toString('ascii')==='ID3'||data[0]===255&&(data[1]&224)===224);
  const hash=createHash('sha256').update(data).digest('hex');
  assert.equal(hash,recordings[id].sha256,id);
  hashes.add(hash);
 }
 assert.equal(hashes.size,50);
});
