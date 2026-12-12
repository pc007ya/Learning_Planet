import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bindHanStationGesture} from '../modules/chinese-planet/station-gesture.mjs';
function harness() {
 const button=new EventTarget();let at=false,clock=0,count=0,picks=0;
 bindHanStationGesture(button,{at:()=>at,pick:()=>picks++,open:()=>count++,now:()=>clock});
 const input=(type,pointerType='touch',x=50)=>button.dispatchEvent(Object.assign(new Event(type,{cancelable:true}),{pointerType,button:0,isPrimary:true,pointerId:1,clientX:x,clientY:50}));
 const tap=(kind='touch')=>{input('pointerdown',kind);clock+=70;input('pointerup',kind);clock+=80;};
 return {input,tap,arrive(){at=true},advance(t){clock+=t},result:()=>[count,picks]};
}
for(const type of ['mouse','touch'])test(type+' opens only after two presses begun at an arrived station',()=>{
 const h=harness();h.tap(type);h.arrive();h.tap(type);assert.deepEqual(h.result(),[0,1]);h.tap(type);assert.deepEqual(h.result(),[1,1]);
});
test('arrival between down and up does not count as first tap; canceled and stale presses do not launch',()=>{
 const h=harness();h.input('pointerdown');h.arrive();h.input('pointerup');h.tap();assert.deepEqual(h.result(),[0,1]);
 h.advance(600);h.input('pointerdown');h.input('pointercancel');h.input('pointerup');h.tap();assert.deepEqual(h.result(),[0,1]);
});
