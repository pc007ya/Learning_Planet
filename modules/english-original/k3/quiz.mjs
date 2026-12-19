import bank from './bank.mjs';
import questionClips from './question-clips.mjs';
import wordClips from './word-clips.mjs';
export const shuffle=(items,random=Math.random)=>{const x=[...items];for(let i=x.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[x[i],x[j]]=[x[j],x[i]];}return x;};
const byWord=new Map(bank.map(x=>[x.word,x]));
export const chooseRound=items=>items.map(q=>({...q,options:shuffle([q.word,...q.distractors])}));
const node=(tag,text='',className='')=>{const e=document.createElement(tag);e.className=className;e.textContent=text;return e;};
const btn=(text,fn,cls)=>{const e=node('button',text,cls);e.type='button';e.onclick=fn;return e;};
const english=e=>{e.lang='en';return e;};
function pict(q){
 const tile=node('div','','lp-k3-picture');
 tile.setAttribute('role','img');tile.setAttribute('aria-label','Picture clue');
 tile.style.backgroundPosition=(q.image%4)*100/3+'% '+Math.floor(q.image/4)*100/3+'%';
 return tile;
}
export function mountK3(host,{active}){
 const piece=node('section','','lp-k3');piece.setAttribute('aria-label','K3 英文單字小考');host.append(piece);
 let queue=shuffle(bank),rows=[],entries=[],i=0,selected=null,phase='intro',disposed=false,timer,clipId=0,now=null;
 const misses=()=>rows.filter((q,n)=>q.word!==entries[n]);
 const player=kind=>{const p=new Audio();p.preload='none';p.src=new URL('./'+kind+'-audio.mp3',import.meta.url).href;return p;};
 const sounds={q:player('question'),w:player('word')};
 function stop(){clipId++;clearTimeout(timer);if(now){now.pause();now.ontimeupdate=null;now.onloadedmetadata=null;now=null;}}
 function say(type,key){
  stop();if(disposed||!active())return;
  const p=sounds[type],part=(type==='q'?questionClips:wordClips)[key];if(!part)return;
  now=p;const id=clipId;
  const playAtStart=()=>{if(id===clipId&&active())p.currentTime=part[0];};
  if(p.readyState>0)playAtStart();
  else{p.currentTime=part[0];p.onloadedmetadata=playAtStart;}
  p.ontimeupdate=()=>{if(p.currentTime>=part[1])stop();};
  p.play().then(()=>{if(id===clipId)timer=setTimeout(()=>{if(id===clipId)stop();},(part[1]-part[0]+.035)*1000);},err=>{
   if(id===clipId&&err.name!=='AbortError'){const s=piece.querySelector('.lp-k3-status');if(s)s.textContent='語音暫時播不出來，請重聽。';}
  });
 }
 const hear=()=>say('q',rows[i].image<0?'q-'+rows[i].word:'prompt-pic');
 function nextRound(){
  if(queue.length<10)queue=shuffle(bank);
  begin(queue.splice(0,10));
 }
 function begin(items){rows=chooseRound(items.map(q=>byWord.get(q.word)));entries=Array(rows.length).fill(null);i=0;selected=null;phase='question';paint(true);hear();}
 function confirm(){
  if(!selected||disposed||!active())return;
  entries[i]=selected;
  if(i+1===rows.length){stop();phase='results';paint(true);return;}
  i++;selected=entries[i];paint(true);hear();
 }
 function heading(t){const h=node('h2',t,'lp-k3-heading');h.tabIndex=-1;return h;}
 function paint(focus=false){
  if(disposed||!active())return;piece.replaceChildren();
  if(phase==='intro'){
   const cover=node('img','','lp-k3-cover');cover.src='../../images/home/planets/english-planet-v1-card.webp';cover.alt='';
   const actions=node('div','','lp-k3-actions');actions.append(btn('開始小考',nextRound,'lp-k3-primary'));
   piece.append(heading('K3 英文單字小考'),cover,node('p','每回 10 題・看圖與英文填空','lp-k3-meta'),actions);
  }else if(phase==='question'){
   const q=rows[i],head=node('div','','lp-k3-question-head');
   head.append(node('span',(i+1)+' / '+rows.length,'lp-k3-count'),btn('🔊',hear,'lp-k3-sound'));
   head.lastChild.setAttribute('aria-label','重聽英文題目');
   const h=english(heading(q.image<0?'Choose the missing word.':'What is it?'));
   const choiceBox=node('div','','lp-k3-choice');choiceBox.setAttribute('role','group');choiceBox.setAttribute('aria-label','英文選項');
   const submit=btn(i+1===rows.length?'交卷':'送出答案',confirm,'lp-k3-primary');submit.disabled=!selected;
   const options=q.options.map(w=>{
    const item=english(btn(w,()=>{selected=w;options.forEach(b=>b.setAttribute('aria-pressed',String(b===item)));submit.disabled=false;say('w','w-'+w);},'lp-k3-option'));
    item.setAttribute('aria-pressed',String(w===selected));choiceBox.append(item);return item;
   });
   const actions=node('div','','lp-k3-actions');
   if(i>0)actions.append(btn('上一題',()=>{i--;selected=entries[i];paint(true);hear();},'lp-k3-secondary'));
   actions.append(submit);
   piece.append(head,h,q.image<0?english(node('p',q.sentence,'lp-k3-sentence')):pict(q),choiceBox,actions);
  }else{
   const wrong=misses(),result=node('p',(rows.length-wrong.length)+' / '+rows.length,'lp-k3-score');result.dataset.k3Score='';
   piece.append(heading(wrong.length?'錯題訂正':'全答對了'),result);
   if(wrong.length){
    const list=node('ul','','lp-k3-mistakes');
    rows.forEach((q,n)=>{if(q.word===entries[n])return;const item=node('li');const old=english(node('del',entries[n]));const correct=english(btn(q.word,()=>say('w','w-'+q.word),'lp-k3-secondary'));correct.setAttribute('aria-label','正解 '+q.word);item.append(q.image<0?english(node('span',q.sentence)):pict(q),old,correct);list.append(item);});
    piece.append(list);
   }
   const actions=node('div','','lp-k3-actions');if(wrong.length)actions.append(btn('只練錯題',()=>begin(wrong),'lp-k3-secondary'));actions.append(btn('再考一回',nextRound,'lp-k3-primary'));piece.append(actions);
  }
  const status=node('p','','lp-k3-status');status.setAttribute('role','status');piece.append(status);
  if(focus)piece.querySelector('h2')?.focus({preventScroll:true});
 }
 paint(true);
 return {stop,dispose(){disposed=true;stop();for(const p of Object.values(sounds)){p.removeAttribute('src');p.load();}piece.remove();}};
}
