// Real launcher and page-access code; only the Firebase transport and speech are synthetic.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../..');
const fixture=`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
<style>body{margin:0}.app-header{height:78px;background:#123}.app-home-btn{width:52px;height:52px}@media(max-width:700px){.app-header{height:122px}}</style>
<header class="app-header"><button class="app-home-btn" aria-label="回到學習星球首頁">🪐</button></header>
<button id="open">開課</button><output id="screen">英文星球</output><script type="module">
import {openEnglishOriginal} from '/modules/english-original/launch.mjs';
let active=true;document.querySelector('#open').onclick=()=>openEnglishOriginal({learnerId:'layout-fixture-only',grade:1,isActive:()=>active});
document.querySelector('.app-home-btn').onclick=()=>{active=false;document.querySelector('#screen').textContent='首頁';};
</script>`;
const server=http.createServer((q,r)=>{
 const pathname=decodeURIComponent(new URL(q.url,'http://127.0.0.1').pathname);
 if(pathname==='/fixture'){r.setHeader('Content-Type','text/html; charset=utf-8');r.end(fixture);return;}
 if(pathname==='/auth-v2/firebase-client.js'){
  r.setHeader('Content-Type','application/javascript');
  r.end('export const auth={}; export const onAuthStateChanged=(_,success)=>success({uid:"layout-fixture-only",getIdTokenResult:async()=>({claims:{role:"student"}})});');return;
 }
 const file=path.resolve(root,'.'+pathname);
 if(!file.startsWith(root+path.sep)){r.writeHead(403).end();return;}
 try{
  r.setHeader('Content-Type',/\.m?js$/.test(file)?'application/javascript':file.endsWith('.html')?'text/html; charset=utf-8':file.endsWith('.css')?'text/css':file.endsWith('.jpg')?'image/jpeg':file.endsWith('.webp')?'image/webp':file.endsWith('.json')?'application/json':'text/plain');
  r.end(fs.readFileSync(file));
 }catch{r.writeHead(404).end();}
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:process.env.LP_TEST_CHROME||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  fs.mkdirSync('qa/english-original-ui',{recursive:true});
  for(const [name,width,height]of[['compact',375,667],['phone',390,844],['tablet',768,1024],['desktop',1165,800]]){
   const page=await browser.newPage({viewport:{width,height},hasTouch:name!=='desktop'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(()=>{
    Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[],cancel(){},speak(u){u.onstart?.();u.onend?.();}}});
   });
   await page.goto(`http://127.0.0.1:${server.address().port}/fixture`);
   await page.locator('#open').click();
   const course=page.frameLocator('dialog iframe');
   await course.locator('#lessonList .card').first().waitFor();
   const mode=course.locator('#englishModes');
   assert.equal(await mode.getByRole('button',{name:'傳統',exact:true}).count(),1);
   assert.equal(await mode.getByRole('button',{name:'3D 探索',exact:true}).count(),1);
   assert.equal(await mode.locator('#zhuyinToggle').count(),0);
   assert.equal(await course.locator('.course-tools #zhuyinToggle').count(),1);

   assert.equal(await course.locator('#content').isHidden(),true);
   assert(await course.locator('#lessonList .card button').first().evaluate(button=>button.getBoundingClientRect().bottom<=innerHeight));
   assert(await course.locator('html').evaluate(e=>e.scrollWidth<=innerWidth));
   await course.locator('#lessonList .card button').first().click();
   await course.locator('#content>h2').first().waitFor();
   const ruby=course.locator('ruby.english-zhuyin'),
         toggle=course.locator('#zhuyinToggle');
   assert.equal(await ruby.count(),0);
   assert.equal(await toggle.getAttribute('aria-pressed'),'false');
   assert.equal(await page.locator('dialog').getByText('返回英文星球').count(),0);
   assert.equal(await page.locator('dialog').getByText('英文星球・原創延伸').count(),0);
   assert.equal(await page.locator('dialog').evaluate(d=>d.matches(':modal')),false);
   assert.equal(await course.getByText(/選一課，開始練習|本機進度說明|本輪 0\/10|點地面可走動|已停止朗讀/).count(),0);
   assert.equal(await course.locator('#lessonList .card').count(),8);
   await course.locator('#stop').click();
   assert.equal(await course.locator('#voiceStatus').textContent(),'');
   assert.equal(await course.locator('#voiceStatus').evaluate(n=>n.getBoundingClientRect().height),0);
   await toggle.click();
   assert.equal(await toggle.getAttribute('aria-pressed'),'true');
   assert(await ruby.count()>100);
   assert.equal(await toggle.locator('ruby').count(),0);
   const lesson=course.locator('#content>h2');
   assert.equal(await lesson.textContent(),'Hello, My Classroom');
   assert(await course.locator('#navigation').isHidden());
   assert(await course.locator('#gradeTabs').isHidden());
   assert(await course.locator('#returnEnglishMap').evaluate(button=>button.getBoundingClientRect().bottom<=innerHeight));
   await course.locator('#returnEnglishMap').click();
   await course.locator('#gradeTabs [data-grade="6"]').click();
   await course.locator('#gradeTabs [data-grade="6"][aria-pressed="true"]').waitFor();
   assert.equal(await course.locator('#content').isHidden(),true);
   await course.locator('#lessonList .card button').first().click();
   await course.locator('#content>h2').waitFor();
   assert(await ruby.count()>100);
   await toggle.click();
   assert.equal(await ruby.count(),0);
   await course.locator('#returnEnglishMap').click();
   await course.locator('#mapView').click();
   await course.locator('#mapStage[data-renderer=webgl] canvas').waitFor({timeout:20000});
   const camera=course.locator('#englishMissionCanvas[data-camera="near"]');
   await camera.waitFor();
   if(width<480)assert(Number(await camera.getAttribute('data-visible-stations'))<=2);
   async function enterWithPair(button){
    await button.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
    if(name==='desktop'){await button.dblclick();return;}
    // Synthetic mobile input in a single browser task. This models a ~180 ms
    // gesture while keeping software-WebGL tool-call delays out of the timing.
    await button.evaluate(e=>{
     const b=e.getBoundingClientRect(),base=performance.now()-180;
     for(const [type,delta] of [['pointerdown',0],['pointerup',41],['pointerdown',130],['pointerup',178]]){
      const event=new PointerEvent(type,{pointerType:'touch',pointerId:10,isPrimary:true,button:0,clientX:b.x+b.width/2,clientY:b.y+b.height/2,bubbles:true,cancelable:true});
      Object.defineProperty(event,'timeStamp',{value:base+delta});e.dispatchEvent(event);
     }
    });
   }
   await enterWithPair(course.locator('#englishMissionCourses button[aria-pressed="true"]'));
   await course.locator('#content>h2').waitFor();
   assert.equal(await course.locator('#content>h2').textContent(),'Our Park Plan');
   await course.locator('#returnEnglishMap').click();
   await page.waitForTimeout(850);
   const far=course.locator('#englishMissionCourses button').nth(1);
   await enterWithPair(far);
   assert(await course.locator('#content').isHidden(),'double gesture before arrival must not open');
   await far.locator('xpath=self::*[@aria-pressed="true"]').waitFor();
   await course.locator('#englishMissionStart').getByText('進入原有課程',{exact:true}).waitFor({timeout:45000});
   await enterWithPair(far);
   await course.locator('#content>h2').waitFor();
   assert.equal(await course.locator('#content>h2').textContent(),'A Surprise at the Beach');
   await course.locator('#returnEnglishMap').click();

   assert.equal(await course.locator('#mapNotice').textContent(),'');
   assert.equal(await course.locator('#englishMissionPanel .math-mission-detail').count(),1);
   assert.equal(await course.locator('#englishMissionPanel .math-planet-course-grid button').count(),8);
   assert.equal(await course.locator('#englishMissionPanel').getAttribute('data-grade'),'6');
   assert.equal(await course.getByText(/點地面走動|方向鍵 \/ WASD 移動/).count(),0);
   await course.locator('#classicView').click();
   assert.equal(await course.locator('#mapStage canvas').count(),0);
   assert.equal(await course.locator('html').evaluate(n=>n.scrollWidth>innerWidth),false);
   await page.screenshot({path:`qa/english-original-ui/${name}.png`});
   const logo=page.locator('.app-home-btn');
   assert(await logo.evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}));
   await logo.click();
   await page.locator('dialog').waitFor({state:'detached'});
   assert.equal(await page.locator('#screen').textContent(),'首頁');
   assert.deepEqual(errors,[]);
   await page.close();
  }
  console.log('PASS actual launcher + guarded course, synthetic auth: four sizes, default off, live toggle, compact 3D and actual outer logo hit.');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
