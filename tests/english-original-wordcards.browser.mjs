import { chromium } from 'playwright';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const base='63375eae815133016462b45bfbfce193d4cfe06d',path='modules/english-original/index.html';
const old=execFileSync('git',['show',base+':'+path],{encoding:'utf8'});
const root='http://127.0.0.1:4173',out='qa/b29-wordcards';
fs.mkdirSync(out,{recursive:true});
const curriculum=JSON.parse(fs.readFileSync('modules/english-original/curriculum.json','utf8'));
const lessons=curriculum.units.map(u=>JSON.parse(fs.readFileSync('modules/english-original/lesson-data-r35/'+u.id+'.json','utf8')));
const {createRequire}=await import('node:module');
const speech=createRequire(import.meta.url)('../english-en-us-20261128.js');
assert.equal(lessons.length,48);let mappings=0;
for(const l of lessons)for(const v of l.vocabulary){assert.ok(speech.source(v.word,l.id),l.id+': '+v.word);assert.ok(fs.existsSync('modules/english-original/'+v.previewImage));mappings++;}
const result={lessons:lessons.length,mappings,fixture:'actual page access core + local synthetic student token and parent claim; not real auth',devices:[]};
const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
try{
for(const [name,width,height,touch] of [['phone',390,844,true],['small-phone',375,667,true],['tablet',1024,1366,true],['desktop',1280,800,false]]){
 const row={name,width,height};result.devices.push(row);
 const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:1});
 await context.addInitScript(()=>{window.__b29Audio=[];const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(...args){const item={src:this.src,played:false};window.__b29Audio.push(item);this.addEventListener('playing',()=>{item.played=true;item.duration=this.duration;},{once:true});return play.apply(this,args);};});
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route(root+'/b29-fixture',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body,iframe{margin:0;width:100%;height:100%;border:0}</style><script>window.__LPEnglishOriginalHosts=new Map([["b29",()=>({learnerId:"qa-b29",grade:3,initialView:"classic",isActive:()=>true,onEscape:()=>{}})]]);</script><iframe name="b29" src="/'+path+'"></iframe>'}));
 await page.route('**/auth-v2/firebase-client.js',r=>r.fulfill({contentType:'application/javascript',body:'export const auth={};export const onAuthStateChanged=(auth,fn)=>fn({uid:"qa-b29",getIdTokenResult:async()=>({claims:{role:"student"}})});'}));
 let baseline=true;
 await page.route(root+'/'+path,r=>baseline?r.fulfill({contentType:'text/html',body:old}):r.continue());
 const open=async()=>{await page.goto(root+'/b29-fixture');const f=page.frameLocator('iframe');await f.locator('[data-classic-course="en-g3-01"]').click();await f.locator('#content > h2').filter({hasText:'The Lost Pencil'}).waitFor();return f;};
 const measure=async(f,sel)=>f.locator(sel).evaluateAll(cards=>cards.map(c=>{const b=c.getBoundingClientRect(),im=c.querySelector('img'),r=im.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,end:b.bottom,imgW:r.width,imgH:r.height,fit:getComputedStyle(im).objectFit};}));
 let f=await open();
 await f.locator('#content .grid .card img').first().evaluate(im=>im.decode());
 row.before=await measure(f,'#content .grid .card');
 await page.screenshot({path:out+'/'+name+'-before.png'});
 baseline=false;f=await open();
 const cards=f.locator('.vocab-card');
 assert.equal(await cards.count(),6);
 await cards.evaluateAll(async list=>await Promise.all(list.map(c=>{const im=c.querySelector('img');im.loading='eager';return im.decode();})));
 row.after=await measure(f,'.vocab-card');
 assert.equal(row.after[0].y,row.after[1].y);
 assert.equal(row.after[0].fit,'contain');
 assert.equal(await f.locator('.vocab-card button').count(),0);
 const back=f.locator('#returnEnglishMap');
 const rb=await back.boundingBox(),toolbar=await f.locator('#englishTools').boundingBox();assert.ok(rb.x+rb.width>toolbar.x+toolbar.width-3,JSON.stringify({rb,toolbar}));
 assert.equal(await back.getAttribute('aria-label'),'返回選年級');
 const frame=page.frames()[1];
 row.viewport=await frame.evaluate(()=>({w:document.documentElement.clientWidth,sw:document.documentElement.scrollWidth}));
 assert.equal(row.viewport.w,row.viewport.sw);
 row.visible=row.after.filter(x=>x.end<=height).length;
 if(name==='phone')assert.ok(row.visible>=4,JSON.stringify(row.after));
 await page.screenshot({path:out+'/'+name+'-after.png'});
 const assertPlayed=async(i,action)=>{const word=lessons.find(l=>l.id==='en-g3-01').vocabulary[i].word;const target=speech.source(word,'en-g3-01');const n=await frame.evaluate(()=>window.__b29Audio.length);await action();await frame.waitForFunction(({target,n})=>window.__b29Audio.length>n&&window.__b29Audio[n].src===target&&window.__b29Audio[n].played,{target,n},{timeout:20000});assert.equal(await frame.evaluate(()=>window.__b29Audio.length),n+1);return target;};
 row.audio=[];
 row.audio.push(await assertPlayed(0,()=>touch?cards.nth(0).tap():cards.nth(0).click()));
 row.audio.push(await assertPlayed(1,()=>cards.nth(1).press('Enter')));
 row.audio.push(await assertPlayed(2,()=>cards.nth(2).press('Space')));
 await back.click();await f.locator('[data-classic-course="en-g3-01"]').waitFor();
 assert.equal(await f.locator('.vocab-card').count(),0);
 // Traverse original list in all six grades on the main phone device, checking every card.
 if(name==='phone')for(const l of lessons){await f.locator('#gradeTabs [data-grade="'+l.grade+'"]').click();await f.locator('[data-classic-course="'+l.id+'"]').click();await f.locator('.vocab-card').first().waitFor();const items=await f.locator('.vocab-card').evaluateAll(cards=>cards.map(c=>[c.querySelector('strong').textContent,c.querySelector('img').getAttribute('src'),c.getAttribute('aria-label')]));assert.deepEqual(items,l.vocabulary.map(v=>[v.word,v.previewImage,'播放 '+v.word+'：'+v.meaning]));await back.click();}
 assert.deepEqual(errors,[]);row.status='pass';await context.close();
 fs.writeFileSync(out+'/results.json',JSON.stringify(result,null,2));
}
}finally{fs.writeFileSync(out+'/results.json',JSON.stringify(result,null,2));await browser.close();}
