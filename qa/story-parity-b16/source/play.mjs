import {shelf} from './shelf.mjs?v=20261218-b19';
import {mountMira} from './mira.mjs?v=20261218-quest-r4';
import {mountAdventureChallenge, mountAdventureQuiz} from './adventure.mjs?v=20261218-b19';
import {mountLumi} from './lumi.mjs';
import {mountField,worlds} from './field.mjs?v=20261218-b19';
import {mountWorkshop,mountWorkshopChallenge} from './workshop.mjs?v=20261218-b19';

const introModules=[
 [['smile','wizard'],()=>import('./story-practice-b16.mjs'),'mountStoryPracticeB16'],
 ['cat-detective magical-halloween'.split(' '),()=>import('./evidence.mjs?v=20261220-b16'),'mountBatch19Challenge'],
 ['dragon-boat-festival substitute-mail forest-firefighters'.split(' '),()=>import('./festival.mjs?v=20261218-b19'),'mountBatch18Challenge'],
 ['magic-tree-seasons picnic-counting journey-chances'.split(' '),()=>import('./season.mjs?v=20261218-b19'),'mountBatch17Challenge'],
 ['christmas-gifts opera-house animal-sports-week'.split(' '),()=>import('./stage.mjs?v=20261218-b19'),'mountBatch16Challenge'],
 ['underwater-world snow-after palace-friend'.split(' '),()=>import('./voyage.mjs?v=20261218-b19'),'mountBatch15Challenge'],
 ['genie music time'.split(' '),()=>import('./atelier.mjs?v=20261218-b19'),'mountBatch08Challenge'],
 ['bears mermaid elf'.split(' '),()=>import('./gateway.mjs?v=20261218-b19'),'mountBatch09Challenge'],
 ['parrot volcano mirror'.split(' '),()=>import('./post.mjs?v=20261218-b19'),'mountBatch10Challenge'],
 ['star-library market magic-ball'.split(' '),()=>import('./explore.mjs?v=20261218-b19'),'mountBatch11Challenge'],
 ['snow-before lost-lighthouse mixed-up-museum'.split(' '),()=>import('./keep.mjs?v=20261218-b19'),'mountBatch12Challenge'],
 ['bridge-construction little-robot magic-potion'.split(' '),()=>import('./craft.mjs?v=20261218-b19'),'mountBatch13Challenge'],
 ['science-homework picky-bear princess-weekend'.split(' '),()=>import('./week.mjs?v=20261218-b19'),'mountBatch14Challenge']
];
const base=new URL('./',import.meta.url);
const storyImages=new URL('https://pc007ya.github.io/Learning_Planet_Assets/images/story/');
// Keep immutable recordings out of the nearly full Pages app bundle.
const audioBase=import.meta.url.startsWith('http://127.0.0.1')?base:new URL('https://raw.githubusercontent.com/pc007ya/Learning_Planet/42a07d6cfb17d0f8b4f72407703509f5fa8c2e0c/modules/story-magic/quest/');
const covers=['little-star-v1/cover-portrait.png','red-hood-v1/cover-v2.png','birthday-v1/cover.png','dragon-v1/cover.png','princess-v1/cover-composition-v1.png','wizard-v1/cover-v2.png','unicorn-v1/cover.png','giant-v1/cover-v3.png','fox-v1/cover.png','pirate-v1/cover.png','witch-v1/cover.png'];
const themed={
 star:['🔭','星星地圖','○','✧','☽'],wolf:['🐾','森林路線','🌲','🐾','🧺'],cake:['🎂','配料盤','🥣','🥄','🧁'],dragon:['◆','起飛練習','☁','◆','✦'],
 smile:['♛','城堡劇場','♛','✿','♬'],wizard:['⚗','工作順序','⚗','✦','✎'],giant:['☂','傘面拼裝','☂','☂','☂'],
 fox:['✿','調色盤','●','●','●'],pirate:['⚓','甲板航線','⚑','⚓','✧'],mira:['☾','掃帚訓練','✦','☾','✦']
};
const esc = x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=xs=>{const out=[...xs];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;};
export const library=shelf;
export function mountQuest(host,id,{decorate}){
 const info=shelf.find(x=>x.id===id);
 const coverPath=info.cover||covers[shelf.indexOf(info)];
 const cover=coverPath?new URL(coverPath,storyImages).href:null;
 const mediaBase=info.audioRef&&!import.meta.url.startsWith('http://127.0.0.1')?new URL('https://raw.githubusercontent.com/pc007ya/Learning_Planet/'+info.audioRef+'/modules/story-magic/quest/'):audioBase;
 const player=new Audio();
 player.preload='none';
 let clipToken=0, destroyGame, bank, index=0, first=0, selected=null, tried=false, passed=false, pick=[], disposed=false, stopping, metadata, rounds, wins=0;
 const req=new AbortController();
 const clean=()=>{destroyGame?.();destroyGame=null;};
 function cancelAudio(){
  clipToken++; clearTimeout(stopping);
  if(metadata)player.removeEventListener('loadedmetadata',metadata);
  player.pause();player.ontimeupdate=null;player.onerror=null;
 }
 function play(key){
  const part=bank.clips[key]; if(!part)return;
  cancelAudio(); const token=clipToken;
  const [start,end]=part;
  const startSegment=()=>{
   if(token!==clipToken||disposed)return;
   player.currentTime=start;
   player.ontimeupdate=()=>{if(player.currentTime>=end)cancelAudio();};
   player.play().then(()=>{if(clipToken===token)stopping=setTimeout(()=>{if(clipToken===token)cancelAudio();},(end-start+.11)*1000);})
     .catch(()=>{if(token===clipToken)showAudioError();});
  };
  player.onerror=()=>{if(token===clipToken)showAudioError();};
  if(!player.src)player.src=new URL(id+'.mp3',mediaBase).href;
  if(player.readyState>0)startSegment();
  else {
    // Set the initial seek while the element is still loading; play in the tap
    // gesture itself so WebKit does not discard transient activation.
    player.currentTime=start;
    player.ontimeupdate=()=>{if(player.currentTime>=end)cancelAudio();};
    player.play().then(()=>{if(token===clipToken)stopping=setTimeout(()=>{if(token===clipToken)cancelAudio();},(end-start+.11)*1000);})
      .catch(()=>{if(token===clipToken)showAudioError();});
  }
 }
 function showAudioError(){ const e=host.querySelector('.quest-audio-status');if(e)e.textContent='音訊暫時播不出來，請點題目喇叭重試。'; }
 function next(){cancelAudio();index++;if(index>=rounds.length){finish();return;}begin(true);}
 function begin(auto=false){
  clean();selected=null;passed=false;tried=false;pick=shuffle(rounds[index].choices);draw();
  host.querySelector('h3')?.focus({preventScroll:true});
  if(auto)play(rounds[index].audio);
 }
 const tableMode=row=>info.field==='tavern'&&/^Which table\b/.test(row.en);
 const tableId=i=>'table-'+String(i+1);
 const tablePick=value=>{if(passed)return;const i=pick.findIndex((_,j)=>tableId(j)===value);if(i<0)return;selected=value;play(pick[i]);};
 function select(value){if(passed)return;selected=value;play(value);}
 function submit(){
  if(passed||selected===null)return;
  const row=rounds[index], orderTable=tableMode(row)?tableId(pick.indexOf(row.answer)):null, correct=selected===(orderTable??row.answer);
  if(correct){first+=Number(!tried);wins++;passed=true;}
  tried=true;
  const result=host.querySelector('.quest-result');
  result.hidden=false;
  result.dataset.good=String(correct);
  result.innerHTML='<b class="magic-zh">'+(correct?'答對了！':'再試一次')+'</b>'+(correct?'<span lang="en">'+esc(row.answer)+'</span>'+(orderTable?'<span class="magic-zh">第 '+esc(orderTable.slice(6))+' 桌</span>':''):'<span class="magic-zh">重聽題目，再換一個答案就好。</span>');
  if(correct&&row.explain)result.insertAdjacentHTML('beforeend','<small class="magic-zh">'+esc(row.explain)+'</small>');
  if(correct){
    host.querySelectorAll('.quest-play button').forEach(b=>b.disabled=true);
    host.querySelector('.quest-next').hidden=false;
  }else {
    selected=null;
    if(!pick.includes(row.answer))throw Error('bad question');
    if(id==='mira'||id==='lumi'||info.field||info.workshop||info.adventure)mountControls(row);
    else {host.querySelectorAll('.quest-answer').forEach(b=>b.setAttribute('aria-pressed','false'));host.querySelector('.quest-submit').disabled=true;}
  }
  decorate();
  result.focus({preventScroll:true});
  result.scrollIntoView({block:'nearest',behavior:'instant'});
  return correct;
 }
 function actions(){
  return '<div class="magic-actions quest-advance"><button type="button" hidden class="magic-next magic-zh quest-next">下一題 →</button></div>';
 }
 function bind(){host.querySelector('.quest-next').onclick=next;}
 function mountControls(row){
  clean();
  const control=host.querySelector('.quest-play');
  control.replaceChildren();
  const delivery=tableMode(row);
  const cfg={choices:pick.map((value,i)=>delivery?{id:tableId(i),text:value,table:i+1}:{id:value,text:value}),onSelect:delivery?tablePick:select,onConfirm:submit};
  if(info.adventure){destroyGame=mountAdventureQuiz(control,{...cfg,kind:info.adventure,stage:index,bookTitle:info.title,bookMode:info.mode,bookIcon:info.icon});return;}
  if(info.workshop){destroyGame=mountWorkshop(control,{...cfg,kind:info.workshop,stage:index,stageData:row});return;}
  if(info.field&&worlds[info.field]){destroyGame=mountField(control,{...cfg,kind:info.field,station:row.station,marks:row.marks,highlight:row.highlight,verb:row.verb});return;}
  if(id==='mira'&&row.vocab){
    const artUrl=new URL('../assets/dialog/bg-rooftop.webp',base).href;
    destroyGame=mountMira(control,{...cfg,artUrl});
    return;
  }
  if(id==='lumi'&&!row.vocab){destroyGame=mountLumi(control,cfg);return;}
  const stage=themed[id]||['✧','森林字卡','◇','✧','○'];
  const [mark,label,...icons]=stage;
  control.innerHTML='<div aria-hidden="true" class="quest-stage" data-stage="'+id+'"><i>'+mark+'</i><strong>'+esc(label)+'</strong><div>'+icons.map((x,i)=>'<b data-station="'+i+'">'+x+'</b>').join('')+'</div></div>'
    +'<div class="quest-answer-grid" role="group" aria-label="選擇答案">'+pick.map((value,i)=>'<button type="button" class="quest-answer" data-choice="'+i+'" aria-pressed="false"><b>'+String(i+1)+'</b><span lang="en">'+esc(value)+'</span></button>').join('')+'</div>'
    +'<button type="button" class="magic-next quest-submit magic-zh" disabled>送出答案</button>';
  const choices=[...control.querySelectorAll('[data-choice]')];
  choices.forEach((b,i)=>b.onclick=()=>{
    choices.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    [...control.querySelectorAll('[data-station]')].forEach((x,j)=>x.classList.toggle('quest-lit',i===j));
    select(pick[i]);control.querySelector('.quest-submit').disabled=false;
  });
  control.querySelector('.quest-submit').onclick=submit;
 }
 function draw(){
  const row=rounds[index];
  host.innerHTML='<div class="quest" style="--quest-tint:'+info.tint+'"><div class="quest-eyebrow"><span class="magic-zh">'+esc(info.mode)+'</span><strong>'+(index+1)+' / '+rounds.length+'</strong></div><div class="quest-track" aria-hidden="true">'+rounds.map((_,i)=>'<i data-step="'+(i<index?'done':i===index?'now':'later')+'"></i>').join('')+'</div><div class="quest-prompt"><div><h3 lang="en" tabindex="-1">'+esc(row.en)+'</h3><span class="magic-zh">'+esc(row.zh)+'</span></div><button type="button" class="quest-listen" aria-label="聽英文題目">🔊</button></div><p class="quest-audio-status" role="status"></p><div class="quest-play"></div><section hidden class="quest-result" role="status" tabindex="-1"></section>'+actions()+'</div>';
  host.querySelector('.quest-listen').onclick=()=>play(row.audio);mountControls(row);bind();decorate();
 }
 function finish(){
  clean();
  host.innerHTML='<div class="quest-end">'+(cover?'<img alt="" src="'+esc(cover)+'">':'<i aria-hidden="true">'+esc(info.icon)+'</i>')+'<div><h3 tabindex="-1" class="magic-zh">故事闖關完成</h3><p class="magic-zh">完成 '+wins+' 題，首次答對 '+first+' / '+rounds.length+' 題。</p></div></div><div class="magic-actions"><button type="button" class="quest-again magic-next magic-zh">再玩一次</button></div>';
  
  host.querySelector('.quest-again').onclick=()=>{index=first=wins=0;begin(true);};
  host.querySelector('h3').focus({preventScroll:true});decorate();
 }
 async function load(){
  host.innerHTML='<p class="magic-zh" role="status">正在開啟關卡…</p>';
  try{
   const res=await fetch(new URL(id+'.json',mediaBase),{signal:req.signal});if(!res.ok)throw Error('story quest data');
   bank=await res.json();if(disposed)return;rounds=bank.rounds;
   const ext=introModules.find(([ids])=>ids.includes(info.adventure||id));
   if(ext||info.workshop||info.adventure){
    host.innerHTML='<div class="quest-workshop-intro"></div><p class="quest-audio-status" role="status"></p>'+actions();
    bind();
    const mountIntro=ext?(await ext[1]())[ext[2]]:info.adventure?mountAdventureChallenge:mountWorkshopChallenge;
    if(disposed)return;
    destroyGame=mountIntro(host.querySelector('.quest-workshop-intro'),{kind:info.adventure||info.workshop||id,onPreview:play,onRender:decorate,onDone:()=>{cancelAudio();begin(false);}});
    decorate();
   }else begin(false);
  }catch{
   if(disposed)return;
   host.innerHTML='<p class="magic-zh" role="alert">關卡暫時讀不到。</p><button class="quest-retry magic-zh" type="button">重試</button>';
   host.querySelector('.quest-retry').onclick=load;decorate();
  }
 }
 load();
 return ()=>{disposed=true;req.abort();cancelAudio();clean();player.removeAttribute('src');player.load();};
}

