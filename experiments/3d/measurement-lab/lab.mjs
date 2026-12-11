import {plainText,setupReading} from './lab-zhuyin.mjs?v=20261211-r1';
const lessons=[
 {id:'quake',short:'抗震校舍',icon:'<path d="M10 85h160M20 78V23h55v55m30 0V23h55v55M24 49h47m38 0h47m-45-23 42 48m0-48-42 48" fill="none" stroke="#9bf2d2" stroke-width="6"/><path d="M19 95h142" stroke="#ffcf76" stroke-width="8"/>'},
 {id:'wave',short:'聲音波形',icon:'<path d="M10 65h160" stroke="#6690a8" stroke-width="3"/><path d="M10 65q20-60 40 0t40 0t40 0t40 0" fill="none" stroke="#95efd9" stroke-width="7"/><path d="M64 78v27m54-27v27" stroke="#ffd282" stroke-width="7"/>'},
 {id:'circuit',short:'教室電路',icon:'<path d="M34 95h115V35H34zM35 66h113" fill="none" stroke="#99edd4" stroke-width="5"/><rect x="22" y="70" width="23" height="30" rx="4" fill="#81b7fc"/><circle cx="92" cy="35" r="17" fill="#ffdc81"/><circle cx="92" cy="66" r="17" fill="#ffdc81"/>'},
 {id:'filter',short:'濁水過濾',icon:'<path d="M27 22h126l-51 52v19H78V74z" fill="#405b75" stroke="#a7e6ee" stroke-width="5"/><path d="M51 48h78l-24 22H75z" fill="#e9b76e"/><path d="M90 91v10m-19 3v18h38v-18" stroke="#92e4ff" stroke-width="5" fill="none"/>'},
 {id:'suction',short:'吸盤氣壓',icon:'<path d="M12 34h156" stroke="#a7e6ee" stroke-width="9"/><path d="M40 40h100L104 68H76z" fill="#7eb9eb" stroke="#95efd9" stroke-width="3"/><path d="M91 68v17" stroke="#ffdb90" stroke-width="5"/><rect x="68" y="86" width="46" height="27" rx="5" fill="#f0bd6e"/>'}
];
const refs={
 quake:['模型兩棟同質量與阻尼係數，只有剛度不同。量屋頂相對於桌面的單側振幅，不量屋頂相對房間的位置。先用慢速；快慢切換可用於延伸討論，不判定真實建築安全。','UCSB 振動台教案','https://engexp.education.ucsb.edu/curriculum-modules/earthquake-shake-grades-3-4'],
 wave:['第一輪固定張力和弦的材質，只改有效長度；第二輪固定長度，只改撥動幅度。畫面振幅是模型中的弦位移，不是分貝。','OpenStax 聲波與頻率','https://openstax.org/books/physics/pages/14-1-speed-of-sound-frequency-and-wavelength'],
 circuit:['先接好再拔 A 燈，追蹤 B 燈是否仍有到電池兩端的完整路徑。僅為虛擬低壓電池操作，不使用家中插座。','OpenStax 串聯與並聯電路','https://openstax.org/books/college-physics-2e/pages/21-1-resistors-in-series-and-parallel'],
 filter:['比較同一批濁水、同種砂和同一時間。刻度為示意，並非飲用水檢測。透明鹽水的溶解鹽能穿過這類濾層；實驗水不可飲用。','美國 EPA 慢砂過濾','https://www.epa.gov/system/files/documents/2024-04/water-quality-goals-and-slow-sand-filtration.pdf'],
 suction:['相同吸盤、玻璃與砝碼，只改進氣口。垂直向下拉離水平玻璃，不把垂直牆的摩擦混入。模型數值不是產品額定承重。','OpenStax 壓力','https://openstax.org/books/physics/pages/11-3-pressure']
};
const $=(s,root=document)=>root.querySelector(s);
const all=(s,root=document)=>[...root.querySelectorAll(s)];
const el=(tag,cls='',text='')=>{const n=document.createElement(tag);if(cls)n.className=cls;n.textContent=text;return n;};
const btn=(label,fn,host)=>{const b=el('button','',label);b.type='button';b.addEventListener('click',fn);host?.append(b);return b;};
const stage=$('.lab-stage'),controls=$('.lab-controls'),readout=$('.lab-measure'),footer=$('#lab-footnote'),voice=$('#lab-speech'),replay=$('#lab-replay');
const panels={predict:$('#panel-predict'),test:$('#panel-test'),quiz:$('#panel-quiz')};
let current=null,active=null,pane='predict',ticket=0,sound=false,loading=false;
const shell=$('.lab-shell');
const artUrl=(id,type)=>new URL('./art/'+id+'-'+type+'.webp',import.meta.url).href;
const art=(info,visual)=>visual||`<svg viewBox="0 0 180 132" aria-hidden="true">${info.icon}</svg>`;
function say(t){if(!t||!sound||!window.speechSynthesis||document.hidden)return;const u=new SpeechSynthesisUtterance(String(t));u.lang='zh-TW';u.rate=.87;const voice=window.speechSynthesis.getVoices().find(v=>v.lang.toLowerCase()==='zh-tw');if(voice)u.voice=voice;window.speechSynthesis.cancel();window.speechSynthesis.speak(u);}
function quiet(){window.speechSynthesis?.cancel();}
function phases(next,read=true){if(!current||loading)return;if(pane==='test'&&next!=='test')active?.pause();pane=next;quiet();for(const [key,p] of Object.entries(panels))p.hidden=key!==next;all('[data-pane]').forEach(b=>b.setAttribute('aria-current',b.dataset.pane===next?'step':'false'));$('#lab-quiz-toggle').setAttribute('aria-pressed',String(next==='quiz'));active?.drag.cancel();if(next==='predict')prediction();if(next==='quiz')quiz();if(read)say(spoken());}
function spoken(){if(!current)return '';if(pane==='test')return plainText(readout)||current.lesson.intro;if(pane==='quiz'){const q=current.lesson.questions[current.state.q];return current.state.q>=current.lesson.questions.length?'本輪作答完成。':q.prompt+'。'+(q.evidence?q.evidence+'。':'')+q.choices.join('、')+(current.state.answers[current.state.q]!=null?'。'+q.explain:'');}return current.lesson.predict.prompt+'。'+current.lesson.predict.choices.join('、');}
function panelPair(host,kind,visual){const picture=el('div','lab-art');picture.setAttribute('aria-hidden','true');if(kind==='predict'){
  const scene=el('img','lab-scene'), prop=el('img','lab-prop'), caption=el('span','lab-art-caption',current.info.short);
  for(const [img,type] of [[scene,'scene'],[prop,'prop']]){img.alt='';img.decoding='async';img.src=artUrl(current.info.id,type);}
  picture.classList.add('lab-cover');picture.append(scene,prop,caption);
 }else{picture.classList.add('lab-diagram');picture.innerHTML=art(current.info,visual);}const content=el('div','lab-question');host.replaceChildren(picture,content);return content;}
function choices(content,list,chosen,handler){const wrap=el('div','lab-answers');content.append(wrap);return list.map((label,n)=>{const b=btn('',()=>handler(n),wrap);b.className='lab-answer';b.dataset.choice=String(n);b.setAttribute('aria-pressed',String(chosen===n));b.append(el('span','lab-letter',['A','B','C','D'][n]||String(n+1)),el('span','',label));return b;});}
function prediction(){const {lesson,state}=current;const c=panelPair(panels.predict,'predict',lesson.predict.visual);const heading=el('h2','',lesson.predict.prompt);heading.id='lab-predict-title';c.append(heading,el('p','',lesson.intro));choices(c,lesson.predict.choices,state.prediction,n=>{state.prediction=n;all('button[data-choice]',c).forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.choice===n)));go.disabled=false;say('已記下你的預測。動手試試看！');});const go=btn('去驗證 →',()=>phases('test'),c);go.className='lab-next';go.disabled=state.prediction==null;}
function quiz(focus=false){
 const {lesson,state}=current;const done=state.q>=lesson.questions.length;const q=lesson.questions[state.q];const c=panelPair(panels.quiz,'quiz',q?.visual);
 const h=el('h2','',done?'挑戰完成':q.prompt);h.id='lab-quiz-title';h.tabIndex=-1;if(!done&&q.evidence)h.append(el('span','lab-sr-only',' '+q.evidence));c.append(h);if(focus)h.focus();
 if(done){const score=state.answers.filter((n,i)=>n===lesson.questions[i].correct).length;c.append(el('p','','答對 '+score+'／'+lesson.questions.length+' 題。'+(state.measured?'你已記下實驗結果。':'有空回到實驗台，親手試一次。')));btn('回實驗台',()=>phases('test'),c);return;}
 c.append(el('p','','第 '+(state.q+1)+'／'+lesson.questions.length+' 題'));
 const answered=state.answers[state.q]!=null;
 const options=choices(c,q.choices,state.answers[state.q],n=>{if(state.answers[state.q]!=null)return;state.answers[state.q]=n;quiz();const received=$('[data-choice="'+n+'"]',panels.quiz);received?.focus();say((n===q.correct?'答對了。':'看看正確答案。')+q.explain);});
 if(answered)options.forEach((b,i)=>{b.setAttribute('aria-disabled','true');if(i===q.correct||i===state.answers[state.q])b.dataset.correct=String(i===q.correct);});
 const fb=el('p','lab-quiz-feedback',answered?(state.answers[state.q]===q.correct?'答對了！ ':'正確是 '+['A','B','C','D'][q.correct]+'。 ')+q.explain:'');fb.setAttribute('aria-live','polite');c.append(fb);
 const next=btn(state.q===lesson.questions.length-1?'看結果 →':'下一題 →',()=>{if(state.answers[state.q]==null)return;state.q++;quiz(true);say(spoken());},c);next.className='lab-next';next.setAttribute('aria-disabled',String(!answered));
}
function dragManager(signal){
 const links=new Map(),registered=new WeakSet();let picked=null,gesture=null,suppressUntil=0;
 const points=(s)=>[...(links.get(s)?.keys()||[])].filter(t=>t.isConnected&&!t.disabled);
 function clearStyle(){for(const [s,ts] of links){s.setAttribute('aria-pressed','false');for(const t of ts.keys())t.classList.remove('lab-receives','lab-over');}}
 function select(s){clearStyle();picked=s;if(!s)return;s.setAttribute('aria-pressed','true');for(const t of points(s))t.classList.add('lab-receives');footer.textContent='已選取 '+(s.getAttribute('aria-label')||plainText(s).trim())+'，選擇放置位置。';}
 function pickTarget(s,x,y){return points(s).find(t=>{const r=t.getBoundingClientRect();return r.width&&r.height&&x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom;});}
 function drop(s,t){const fn=links.get(s)?.get(t);if(!fn||s.disabled||t.disabled)return;select(null);footer.textContent='已放置。現在可以操作或量測。';fn();}
 function cancel(){gesture?.ghost?.remove();gesture=null;select(null);}
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(gesture||picked)){cancel();footer.textContent='已取消放置。';}},{signal});
 window.addEventListener('blur',cancel,{signal});
 function bind(source,target,callback){
  if(!links.has(source)){
   links.set(source,new Map());source.classList.add('lab-drop-source');source.setAttribute('aria-pressed','false');
   source.addEventListener('click',e=>{if(e.detail>0&&performance.now()<suppressUntil){e.preventDefault();e.stopImmediatePropagation();return;}if(source.disabled)return;select(picked===source?null:source);},{signal});
   source.addEventListener('pointerdown',e=>{if(source.disabled||!e.isPrimary||e.button!==0)return;suppressUntil=0;gesture={s:source,id:e.pointerId,x:e.clientX,y:e.clientY};source.setPointerCapture?.(e.pointerId);},{signal});
   source.addEventListener('pointermove',e=>{
    if(gesture?.s!==source||gesture.id!==e.pointerId)return;
    if(!gesture.ghost&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>6){select(source);gesture.ghost=el('div','lab-ghost',source.getAttribute('aria-label')||plainText(source).trim());gesture.ghost.setAttribute('aria-hidden','true');const sprite=source.querySelector('img.lab-part');if(sprite)gesture.ghost.prepend(sprite.cloneNode());document.body.append(gesture.ghost);}
    if(!gesture.ghost)return;
    gesture.ghost.style.left=e.clientX+'px';gesture.ghost.style.top=e.clientY+'px';
    const over=pickTarget(source,e.clientX,e.clientY);for(const t of points(source))t.classList.toggle('lab-over',t===over);
   },{signal});
   source.addEventListener('pointerup',e=>{if(gesture?.s!==source||gesture.id!==e.pointerId)return;const moved=!!gesture.ghost, t=moved?pickTarget(source,e.clientX,e.clientY):null;gesture.ghost?.remove();gesture=null;if(!moved)return;suppressUntil=performance.now()+350;if(t)drop(source,t);else{select(null);footer.textContent='沒有放到定位區，請再試一次。';}},{signal});
   source.addEventListener('pointercancel',cancel,{signal});
   source.addEventListener('lostpointercapture',()=>{if(gesture?.s===source)cancel();},{signal});
  }
  links.get(source).set(target,callback);target.classList.add('lab-drop-target');
  if(!registered.has(target)){registered.add(target);target.addEventListener('click',()=>{if(picked)drop(picked,target);},{signal});}
 }
 signal.addEventListener('abort',cancel,{once:true});return {bind,cancel};
}
async function open(id){const info=lessons.find(l=>l.id===id)||lessons[0];if(current?.info===info&&!loading)return;const n=++ticket;loading=true;shell.dataset.skin=info.id;stage.style.setProperty('--scene', 'url('+artUrl(info.id,'scene')+')');quiet();active?.dispose();active=null;current=null;stage.replaceChildren();controls.replaceChildren();readout.textContent='';footer.textContent='準備實驗器材…';$('#lesson-title').textContent=info.short;replay.disabled=!sound;
 try{
  const {default:lesson}=await import(new URL('./lessons/'+info.id+'.mjs?v='+(['quake','filter'].includes(info.id)?'20261211-r2':info.id==='suction'?'20261211-r1':'20261209-r2'),import.meta.url));if(n!==ticket)return;
  const state={prediction:null,measured:false,q:0,answers:[]};current={info,lesson,state};$('#lesson-title').textContent=lesson.title;document.title=lesson.title+'｜學習星球';
  const abort=new AbortController(),resets=[],cleanups=[],pauses=[],drag=dragManager(abort.signal);
  active={drag,pause:()=>pauses.forEach(fn=>fn()),reset:()=>{drag.cancel();resets.forEach(fn=>fn());},dispose:()=>{abort.abort();for(const fn of cleanups){try{fn();}catch(err){console.warn(err);}}}};
  lesson.mount({stage,controls,button:(label,fn,host=controls)=>btn(label,fn,host),drag:drag.bind,measure:t=>{readout.textContent=t||'';},say,complete:()=>{state.measured=true;footer.textContent='已記下觀察結果！可以進入看圖題。';},onReset:fn=>resets.push(fn),onPause:fn=>pauses.push(fn),onCleanup:fn=>cleanups.push(fn),alive:()=>n===ticket&&!abort.signal.aborted&&pane==='test'&&!document.hidden});
  loading=false;footer.textContent='先猜，再動手，最後用觀察到的證據作答。';phases('predict',false);
 }catch(err){if(n!==ticket)return;console.error(err);loading=false;footer.textContent='實驗暫時載不進來，請重新選擇。';stage.replaceChildren();controls.replaceChildren();}
}
all('[data-pane]').forEach(b=>b.onclick=()=>phases(b.dataset.pane));
$('#lab-quiz-toggle').onclick=()=>phases(pane==='quiz'?'test':'quiz');
voice.onclick=()=>{sound=!sound;voice.setAttribute('aria-pressed',String(sound));replay.disabled=!sound;if(sound)say(spoken());else quiet();};
replay.onclick=()=>{
 const feedback=pane==='quiz'&&$('.lab-quiz-feedback',panels.quiz);
 say((feedback&&plainText(feedback).trim())||spoken());
};
$('#lab-reset').onclick=()=>{if(!current)return;quiet();active.reset();Object.assign(current.state,{prediction:null,measured:false,q:0,answers:[]});footer.textContent='已重設。可以再試一次。';phases('predict',false);};
$('#lab-teacher').onclick=()=>{if(!current)return;const [t,label,href]=refs[current.info.id];const box=$('#lab-notes-body');const link=el('a','',label);link.href=href;link.target='_blank';link.rel='noopener';box.replaceChildren(el('p','','建議 10–15 分鐘：先猜 → 只改一項條件 → 寫下讀數 → 看圖題討論。'),el('p','',t),link,el('p','','按語音可用瀏覽器的臺灣華語語音。沒有語音時，畫面仍保留所有題意與回饋。'));$('#lab-notes').showModal();};
$('#lab-notes-close').onclick=()=>$('#lab-notes').close();
document.addEventListener('visibilitychange',()=>{if(document.hidden){quiet();if(pane==='test')active?.pause();active?.drag.cancel();}});
window.addEventListener('pagehide',e=>{quiet();if(e.persisted){if(pane==='test')active?.pause();active?.drag.cancel();}else{ticket++;active?.dispose();}});
setupReading(shell,$('#lab-zhuyin'));
const selected=new URL(location.href).searchParams.get('lab');
if(lessons.some(lesson=>lesson.id===selected))open(selected);
else location.replace(new URL('../#measurement',location.href));
