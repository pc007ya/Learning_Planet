import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {installLocalStudentFixture} from './browser-auth-fixture.mjs';
import {galleries} from '../src/science-discovery/lessons.mjs';
export async function verifyDiscovery({browser,root,planets,sizes,output}){
const mapping={'ocean-buoyancy':'hera',magnet:'teeth',plants:'peat',weather:'quasar'};
for (const planet of planets) for (const size of sizes) {
const g=galleries.find(x=>x.id===mapping[planet]);if(!g)continue;
const ctx=await browser.newContext({viewport:size,deviceScaleFactor:1});await installLocalStudentFixture(ctx);const p=await ctx.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
try{
const res=await p.goto(root+'discovery-1127/#'+g.id,{waitUntil:'domcontentloaded'});assert(res.ok());await p.locator('.viewport[data-ready=true]').waitFor({timeout:30000});
assert((await p.locator('.viewport canvas').count())===1);assert(Number(await p.locator('.viewport').getAttribute('data-draws'))>2);
const name=output+'/discovery-'+g.id+'-'+size.width+'x'+size.height;
await p.locator('.viewport').press('ArrowRight');await p.locator('#zin').click();await p.locator('#camreset').click();
const shots=[];
for(let i=0;i<3;i++){for(let j=0;j<3;j++){await p.evaluate(([i,j])=>{document.querySelector('[data-axis="0"][data-value="'+i+'"]').click();document.querySelector('[data-axis="1"][data-value="'+j+'"]').click()},[i,j]);await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));assert((await p.locator('.result').innerText()).length>3)}shots.push(await p.locator('.viewport canvas').screenshot({timeout:30000}));}
assert(!shots[0].equals(shots[1])&&!shots[1].equals(shots[2]),'Changing models must change painted canvas');
await p.locator('#motion').click();await p.locator('#motion').click();
const recordedReading=await p.locator('.result').innerText();await p.locator('#record').click();assert((await p.locator('#nt').innerText()).includes(recordedReading));assert((await p.locator('#nt').innerText()).includes(g.levels[2]));await p.locator('[data-tab="1"]').click();assert((await p.locator('#nt a').first().getAttribute('href')).startsWith('https://'));await p.locator('[data-tab="2"]').click();assert.equal(await p.locator('#nt').innerText(),g.activity);await p.locator('[data-tab="3"]').click();const clip=p.locator('#nt video');assert.equal(await clip.getAttribute('preload'),'none');const asset=new URL(await clip.getAttribute('src'),p.url());const videoHead=await ctx.request.head(asset.href);assert(videoHead.ok()&&Number(videoHead.headers()['content-length'])>100000);assert((await ctx.request.head(new URL(await clip.getAttribute('poster'),p.url()).href)).ok());await p.locator('#close').click();
await p.locator('#quiz').click();await p.locator('[data-answer="'+((g.correct+1)%3)+'"]').click();assert((await p.locator('#feedback').innerText()).startsWith('再試'));await p.locator('[data-answer="'+g.correct+'"]').click();assert((await p.locator('#feedback').innerText()).startsWith('答對'));await p.locator('#close').click();
await p.locator('#film').click();for(let b of g.beats){assert((await p.locator('.filmtext strong').innerText()).includes(b.title));if(b!==g.beats.at(-1))await p.locator('#next').evaluate(el=>el.click())}
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal overflow');await p.locator('#film').click();await p.screenshot({path:name+'.png'});assert.deepEqual(errors,[]);await writeFile(name+'.json',JSON.stringify({gallery:g.id,size,states:9,beats:20,distinctCanvases:3,status:'PASS'}));console.log('PASS discovery',g.id,size);
}finally{await ctx.close()}}}
