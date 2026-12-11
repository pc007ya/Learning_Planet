import test from 'node:test';
import assert from 'node:assert/strict';
import '../experiments/3d/measurement-lab/lab-zhuyin.mjs';
import {readingTokens} from '../modules/math-foundations/zhuyin.mjs';
import {suctionReading} from '../experiments/3d/measurement-lab/lessons/suction.mjs';

test('normal-pull overload breaks the seal without opening the vent',()=>{
 const steady=suctionReading(1000);
 assert.equal(steady.attached,true);
 assert.equal(steady.seal,'sealed');
 assert.equal(steady.deltaKPa,12);
 assert.ok(Math.abs(steady.holdingN-14.4)<1e-9);
 const overload=suctionReading(1500);
 assert.deepEqual([overload.seal,overload.attached,overload.deltaKPa,overload.holdingN],['broken',false,0,0]);
 assert.equal(overload.loadN.toFixed(1),'14.7');
 assert.equal(suctionReading(500).deltaKPa,12);
 const vented=suctionReading(500,true);
 assert.deepEqual([vented.seal,vented.attached,vented.deltaKPa],['vented',false,0]);
 const reset=suctionReading(0);
 assert.deepEqual([reset.seal,reset.attached,reset.loadN],['sealed',true,0]);
});

test('verb readings are local to their phrase, not global character replacements',()=>{
 const sound=(s,c)=>readingTokens(s).find(t=>t.char===c)?.reading;
 assert.equal(sound('數誰在相同時間內振動較多次','數'),'ㄕㄨˇ');
 assert.equal(sound('量的是屋頂和自己底座之間的左右位移','量'),'ㄌㄧㄤˊ');
 assert.equal(sound('波峰數','數'),'ㄕㄨˋ');
 assert.equal(sound('原水量','量'),'ㄌㄧㄤˋ');
});

test('filter comparison exposes the diagram values without giving away the answer',async()=>{
 const {default:lesson}=await import('../experiments/3d/measurement-lab/lessons/filter.mjs');
 const q=lesson.questions[0];
 assert.equal(q.evidence,'左杯 56 毫升，右杯 32 毫升');
 assert.match(q.visual,/56 mL.*32 mL/);
 assert.doesNotMatch(q.evidence,/較多|比較多|答對/);
});
