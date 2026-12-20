import {makeWorksheetRound,worksheetGroups,worksheetAssetURL,worksheetVersionedVoice} from './worksheet-v10.mjs?v=20261220-worksheet10';
import {passageVoice,matchVoice} from './extra-audio.mjs';
import bank from './bank.mjs?v=20261220-worksheet9';
import {makeWeeklyRound,weekChoices} from './scope-extras.mjs';

const baseURL = new URL('./', import.meta.url);

const letters = ['A','B','C','D','E','F'];
const norm = x => String(x ?? '').normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();
const asPlain = value => Array.isArray(value) ? value.map(String) : [String(value)];
const familyKey = item => JSON.stringify([String(item.skill ?? ''), String(item.family ?? item.id)]);
const targetedIds=Object.freeze(['AD-vet','AD-vest','C7','C8']);
const weekLabel=week=>'第 '+week+' 週'+(week===6?' · Short u':'');
export const makeWeeklyStorageKey=(key,week)=>typeof key==='string'&&key.trim()&&key.length<=200&&weekChoices.includes(week)?key+':weekly:w'+week:null;
export function makeTargetedReview(source=bank){
 const selected=new Map((source.sections??[]).flatMap(section=>(section.items??[]).filter(item=>targetedIds.includes(item.id)&&item.audio).map(item=>[item.id,{...item,sectionId:section.id,sectionTitle:section.title}])));
 return targetedIds.every(id=>selected.has(id))?targetedIds.map(id=>selected.get(id)):[];
}
const countLimit = n => Number.isInteger(n) && n >= 0 && n < 100000;

export function shuffle(values, rand = Math.random) {
 const a = [...values];
 for(let i=a.length-1;i>0;i--){
  const j=Math.min(i,Math.max(0, Math.floor(rand()*(i+1))));
  [a[i],a[j]]=[a[j],a[i]];
 }
 return a;
}

export function makeMockRound(source=bank, rand=Math.random) {
 const seen=new Set(), coveredFamilies=new Set();
 const round=[];
 for(const section of source.sections ?? []){
  const available=shuffle((section.items ?? []).filter(q=>q?.id && q.stem && !seen.has(q.id)),rand);
  const quotas=Object.entries(section.quotas??{}).filter(([k,n])=>k&&Number.isInteger(n)&&n>0);
  const defaultCount=quotas.length?quotas.reduce((sum,[,n])=>sum+n,0):available.length;
  const count=Math.max(0,Number.isInteger(section.count)?section.count:defaultCount);
  const chosen=[];
  function add(rows,limit){
   let added=0;
   for(const allowRepeat of [false,true])for(const item of rows){
    if(chosen.length>=count||added>=limit)break;
    const family=familyKey(item);
    if(seen.has(item.id)||(!allowRepeat&&coveredFamilies.has(family)))continue;
    seen.add(item.id);coveredFamilies.add(family);added++;
    chosen.push({...item, sectionId:section.id, sectionTitle:section.title});
   }
  }
  for(const [bucket,n] of quotas)add(available.filter(q=>q.bucket===bucket),n);
  add(available,count-chosen.length);
  round.push(...shuffle(chosen,rand));
 }
 return round;
}

export function scoreMockItem(item, value) {
 if(item.kind==='match'){
  const pairs=item.matchPairs ?? [];
  return pairs.length>0 && Array.isArray(value) && value.length===pairs.length && pairs.every((pair,i)=>norm(pair[1])===norm(value[i]));
 }
 if(item.kind==='choice')return typeof value==='string'&&value===item.answer;
 return [item.answer,...(Array.isArray(item.accept)?item.accept:[])].some(x=>norm(x)===norm(value));
}

function groupReadingQuestions(items){
 const order=new Map();
 for(const item of items)if(item.sectionId==='E'&&!order.has(item.bucket))order.set(item.bucket,order.size);
 const plain=items.filter(q=>q.sectionId!=='E'&&!q.comparePassages);
 const comparisons=items.filter(q=>q.comparePassages);
 const reading=items.filter(q=>q.sectionId==='E').sort((a,b)=>order.get(a.bucket)-order.get(b.bucket));
 return [...plain,...reading,...comparisons];
}

function localAsset(name, type) {
 if(typeof name!=='string' || !name || /^(?:[a-z][a-z0-9+.\-]*:|\/)/i.test(name) || /[\\?#]/.test(name))return null;
 let url;try{url=new URL(name,baseURL);}catch{return null;}
 if(url.origin!==baseURL.origin || !url.pathname.startsWith(baseURL.pathname) || url.username || url.password)return null;
 const ok = type==='media' ? /\.(mp3|m4a|ogg|wav)$/i : /\.(webp|png|jpg|jpeg|avif)$/i;
 return ok.test(url.pathname)?url.href:null;
}

function readHistory(storage,key){
 let raw;
 if(storage && key)try{const s=storage.getItem(key);if(typeof s==='string'&&s.length<200000)raw=JSON.parse(s);}catch{}
 const stats=new Map();
 if(!raw || raw.version!==1 || !Array.isArray(raw.rows))return stats;
 for(const row of raw.rows.slice(0,600)){
  if(Array.isArray(row)&&row.length===3&&typeof row[0]==='string'&&row[0].length<260&&countLimit(row[1])&&countLimit(row[2])&&row[1]>=row[2])stats.set(row[0],[row[1],row[2]]);
 }
 return stats;
}

function writeHistory(storage,key, stats){
 if(!storage || !key)return false;
 try{storage.setItem(key,JSON.stringify({version:1,rows:[...stats].map(([k,val])=>[k,...val])}));return true;}
 catch{return false;}
}

export function mountG11Mock(host,{active=()=>true,storage=null,storageKey='',canWrite=()=>Boolean(storage),initialView='menu'}={}) {
 const doc=host.ownerDocument, root=doc.createElement('section');
 const win=doc.defaultView;
 root.className='lp-g11-mock';
 root.setAttribute('aria-label','K3 期末模擬考練習版');
 const cssPath=new URL('./quiz.css?v=20261220-worksheet10',baseURL);
 if(![...doc.querySelectorAll('link[rel=stylesheet]')].some(link=>{
  try{const href=new URL(link.href);return href.origin===cssPath.origin&&href.pathname===cssPath.pathname;}catch{return false;}
 })){
  const css=doc.createElement('link');css.rel='stylesheet';css.dataset.lpG11QuizCss='';
  css.href=cssPath.href;doc.head.append(css);
 }
 host.replaceChildren(root);
 let disposed=false, audio=null, status=null, round=[], answers=[], index=0, reviewing=false, originalResult=null, view='menu',weekly=null,focusedPractice=false,worksheetGroup=null;
 let selection=[], matchRight=[], priorSignature='', autoSpeak=true, matchObserver=null, readingPage=0;
 const key=typeof storageKey==='string'&&storageKey.trim()&&storageKey.length<=200?storageKey:null;
 const stats=readHistory(storage,key);
 const weeklyStats=new Map();
 const knownItems=new Map((bank.sections ?? []).flatMap(s=>(s.items ?? []).map(item=>[familyKey(item),item])));
 const weeklyItems=new Map(weekChoices.map(w=>[w,new Map([...knownItems,...makeWeeklyRound(bank,w,items=>items).map(q=>[familyKey(q),q])])]));
 function getWeeklyStats(week){
  if(!weeklyStats.has(week))weeklyStats.set(week,readHistory(storage,makeWeeklyStorageKey(key,week)));
  return weeklyStats.get(week);
 }
 const working=()=>{try{return !disposed&&active()===true;}catch{return false;}};
 const el=(tag,txt,parent=root,cls='')=>{const e=doc.createElement(tag);if(cls)e.className=cls;if(txt!==''&&txt!==undefined&&txt!==null)e.textContent=txt;parent.append(e);return e;};
 function button(label,parent,fn,cls=''){
  const b=el('button',label,parent,cls);b.type='button';
  b.addEventListener('click', e=>{if(working())fn(e);});return b;
 }
 function speak(src,worksheetClip=null){
  if(!working())return;
  const remote=worksheetGroup?worksheetVersionedVoice(src):null;
  const link=remote ?? (worksheetClip&&worksheetGroup?worksheetAssetURL(baseURL,worksheetClip.kind,worksheetClip.file):localAsset(src,'media'));
  if(!link){announce('這段音檔暫時無法播放。');return;}
  stop();announce('');
  const element=doc.createElement('audio');audio=element;element.preload='auto';if(remote)element.crossOrigin='anonymous';element.src=link;
  const fail=()=>{if(working()&&audio===element)announce('音檔暫時無法播放，可以再點一次。');};
  element.onerror=fail;try{element.play()?.catch(fail);}catch{fail();}
 }
 function stop(){if(audio){
  const a=audio;audio=null;a.onerror=null;
  try{a.pause();}catch{}
  a.removeAttribute('src');
  try{a.load();}catch{}
 }}
 function announce(txt){if(status)status.textContent=txt;}
 function startScreen(title){
  if(!working())return null;
  stop();matchObserver?.disconnect();matchObserver=null;root.classList.remove('g11-reading-mode');root.replaceChildren();
  const h=el('h2',title);h.tabIndex=-1;
  status=doc.createElement('p');status.className='g11-status';status.setAttribute('role','status');
  return h;
 }
 function focus(h){try{h?.focus({preventScroll:true});}catch{}}
 // Only scroll the quiz's own document (the live web lesson sits in a fixed iframe).
 function revealReadingTarget(target,{force=false}={}){
  if(!target||!win)return;
  focus(target);
  const scroll=doc.scrollingElement;
  if(!scroll)return;
  const topBar=doc.getElementById('englishTools');
  const stickyBottom=topBar&&win.getComputedStyle(topBar).position==='sticky'
    ? Math.max(0,topBar.getBoundingClientRect().bottom) : 0;
  const rect=target.getBoundingClientRect(), inset=stickyBottom+12;
  const usableHeight=win.visualViewport?.height||win.innerHeight;
  if(force||rect.top<inset||rect.bottom>usableHeight-64)
   scroll.scrollTop=Math.max(0,scroll.scrollTop+rect.top-inset);
 }
 function placeStatus(){if(status)root.append(status);}
 function reviewHistory(parent,history=stats,known=knownItems,weeklyMode=false){
  const bySkill=new Map(), repeats=[];
  for(const [key,[tries,misses]] of history){
   const q=known.get(key);
   if(!q||!misses)continue;
   const skill=q.skill ?? '其他';
   const row=bySkill.get(skill) ?? {items:0,misses:0,tries:0};
   row.items++;row.misses+=misses;row.tries+=tries;bySkill.set(skill,row);
   if(misses>=2)repeats.push({title:String(q.label ?? q.family ?? String(q.stem).slice(0,60)),skill,tries,misses});
  }
  if(!bySkill.size)return;
  el('h3',weeklyMode?'本週累積易錯技能':'累積易錯技能',parent);
  const list=el('ul','',parent,'g11-skills');
  for(const [skill,row] of [...bySkill].sort((a,b)=>b[1].misses-a[1].misses)){
   el('li',skill+'：'+row.misses+' 次答錯',list);
  }
  if(!repeats.length){el('p',weeklyMode?'同一類題在本週兩回小考都答錯，才列為反覆錯題。':'同一類題在兩回模擬考都答錯，才會列為反覆錯題。',parent,'g11-muted');return;}
  el('h3',weeklyMode?'本週反覆錯題':'反覆錯題',parent);
  const detailed=el('ul','',parent,'g11-skills');
  for(const item of repeats.sort((a,b)=>b.misses-a.misses).slice(0,15))el('li',item.title+'（'+item.skill+'） · '+item.misses+' 次',detailed);
 }
 function examTitle(){return worksheetGroup?'K3 延伸學習單':focusedPractice?'K3 重點補練':weekly?'K3 小考 · '+weekLabel(weekly):'K3 期末模擬考';}
 function menu(activate=false){
  if(!working())return;
  view='menu';weekly=null;focusedPractice=false;worksheetGroup=null;
  const h=startScreen('K3 期末模擬考');
  el('p','練習版｜依範圍隨機配題，送出本題才計入，整回完成看結果。',root,'g11-meta');
  const list=el('ul','',root,'g11-blueprint');
  for(const section of bank.sections ?? []){
   const expected=Math.min(section.count ?? section.items?.length ?? 0, section.items?.length ?? 0);
   el('li',section.title+' · '+expected+' 題',list);
  }
  const voiceRow=el('label','',root,'g11-voice-pref');
  const check=el('input','',voiceRow);check.type='checkbox';check.checked=autoSpeak;
  el('span','每題自動念英文',voiceRow);
  check.addEventListener('change',()=>{autoSpeak=check.checked;if(!autoSpeak)stop();});
  const primary=button('開始模擬考',root,()=>{
   let set=makeMockRound();let sig=set.map(i=>i.id).join('|');
   for(let attempt=0;attempt<3&&sig===priorSignature;attempt++){set=makeMockRound();sig=set.map(i=>i.id).join('|');}
   if(!set.length){announce('題庫尚未準備好。');return;}
   priorSignature=sig;originalResult=null;begin(set,false);
  },'g11-primary');if(!(bank.sections??[]).length)primary.disabled=true;
  const weeklyMenu=el('details','',root,'g11-weekly-menu');
  el('summary','每週小考（第 1–6 週）',weeklyMenu);
  el('p','依教材與課堂題型練習；跟期末模擬考分開計分。',weeklyMenu,'g11-muted');
  const weekGrid=el('div','',weeklyMenu,'g11-weekly-grid');
  for(const week of weekChoices)button(weekLabel(week),weekGrid,()=>{
   const set=makeWeeklyRound(bank,week,items=>shuffle(items));
   if(!set.length)return;
   weekly=week;originalResult=null;begin(set,false);
  });
  el('p','第 6 週保留 Short u 聽寫，與期末自然發音抽題分開。',weeklyMenu,'g11-muted');
  for(const week of weekChoices){
   const history=getWeeklyStats(week);
   if(![...history.values()].some(([,misses])=>misses>0))continue;
   const details=el('details','',weeklyMenu,'g11-weekly-history');
   el('summary',weekLabel(week)+'・累積錯題',details);
   reviewHistory(details,history,weeklyItems.get(week),true);
  }
  const practice=el('details','',root,'g11-weekly-menu g11-focused-menu');
  el('summary','重點補練（不計分）',practice);
  el('p','比較 vet／vest 與 him／her：聽寫 2 題、句子填空 2 題，不計入小考或期末。',practice,'g11-muted');
  button('開始重點補練',practice,()=>{
   const set=makeTargetedReview();
   if(!set.length){announce('補練題庫暫時無法開啟。');return;}
   weekly=null;focusedPractice=true;originalResult=null;begin(set,false);
  },'g11-primary');
  const worksheets=el('details','',root,'g11-weekly-menu g11-worksheet-menu');
  el('summary','K3 延伸學習單（不計分）',worksheets);
  el('p','看圖聽單字再拼字，或練習句子裡的代名詞。和小考、期末分開。',worksheets,'g11-muted');
  for(const [kind,name] of [['spelling','看圖聽寫 · 30 題'],['grammar','情境文法 · 18 題']]){
   el('h3',name,worksheets,'g11-worksheet-subhead');
   const grid=el('div','',worksheets,'g11-worksheet-grid');
   for(const group of worksheetGroups.filter(g=>g.kind===kind)){
    const caption=group.kind==='spelling'?'第 '+group.id.at(-1)+' 組 · 10 題':group.title;
    const launch=button(caption,grid,()=>{
     const set=makeWorksheetRound(group.id);if(!set.length)return;
     weekly=null;focusedPractice=true;worksheetGroup=group;originalResult=null;begin(set,false);
    });
    launch.dataset.worksheet=group.id;
    if(group.kind==='grammar')launch.lang='en';
   }
  }
  reviewHistory(root);
  el('p',writeAllowed()?'錯題統計只留在這個裝置。':'錯題統計只保留在本次練習。',root,'g11-muted');
  placeStatus();if(activate)focus(h);
 }
 function begin(set,isReview){
  if(!working()||!set.length)return;
  round=isReview?groupReadingQuestions(set):groupReadingQuestions(set).map((q,i)=>({...q,examNumber:i+1}));answers=[];index=0;readingPage=0;reviewing=isReview;showQuestion();
 }
 function playChoice(q,i){if(Array.isArray(q.optionAudio))speak(q.optionAudio[i]);}
 function speaker(parent, label, play){
  const control=button('',parent,play,'g11-speaker');
  control.setAttribute('aria-label',label);control.title=label;
  const svg=doc.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
  const path=doc.createElementNS(svg.namespaceURI,'path');
  path.setAttribute('d','M11 5 6 9H3v6h3l5 4V5Z M15 9a4 4 0 0 1 0 6m2.5-8.5a7.5 7.5 0 0 1 0 11');
  path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','1.8');
  path.setAttribute('stroke-linejoin','round');path.setAttribute('stroke-linecap','round');
  svg.append(path);control.append(svg);return control;
 }
 function readingSheet(passage){
  const first=index, topic=round[first], page=++readingPage;
  const items=[];
  for(let k=first;k<round.length&&round[k].sectionId==='E'&&round[k].bucket===topic.bucket;k++)items.push(round[k]);
  view='question';const h=startScreen(reviewing?'錯題重練':examTitle());
  root.classList.add('g11-reading-mode');
  const top=el('div','',root,'g11-top');
  const range=items.length===1?String(items[0].examNumber):items[0].examNumber+'–'+items.at(-1).examNumber;
  el('p','第 '+range+' 題',top,'g11-count');
  el('p',topic.sectionTitle,top,'g11-topic');
  const sheet=el('div','',root,'g11-reading-sheet');
  const article=el('article','',sheet,'g11-passage');article.lang='en';article.setAttribute('aria-label','Reading passage');
  const passageHeading=el('div','',article,'g11-passage-heading');
  el('h3',topic.context,passageHeading);
  const narration=passageVoice(topic.bucket,passage);
  if(narration)speaker(passageHeading,'播放英文短文',()=>speak(narration));
  for(const text of passage)el('p',text,article);
  const questions=el('div','',sheet,'g11-reading-questions');
  const rightTitle=el('h3','Read and choose.',questions);rightTitle.lang='en';
  const commits=[];
  const refresh=()=>{for(const card of commits)card.refresh();};
  for(const [offset,q] of items.entries()){
   const form=el('form','',questions,'g11-form g11-reading-card');form.dataset.examNumber=String(q.examNumber);
   const title=el('p','',form,'g11-prompt');title.tabIndex=-1;
   el('span','第 '+q.examNumber+' 題',title,'g11-original-number');
   const stem=el('span',q.stem,title,'g11-reading-stem');stem.lang='en';
   const choices=el('div','',form,'g11-options');choices.setAttribute('role','group');choices.setAttribute('aria-label','Answer options');
   let value='',done=false,readyToAdvance=false;
   const buttons=[];
   shuffle((q.options??[]).map((choice,i)=>({choice:String(choice),i}))).forEach(({choice,i},slot)=>{
    const opt=button('',choices,()=>{value=choice;buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===opt)));if(q.optionAudio?.[i])playChoice(q,i);refresh();});
    opt.setAttribute('aria-pressed','false');opt.lang='en';
    const marker=el('span',letters[slot],opt,'g11-choice-marker');marker.setAttribute('aria-hidden','true');
    el('span',choice,opt);buttons.push(opt);
   });
   const footer=el('div','',form,'g11-footer');
   if(q.audio)speaker(footer,'播放第 '+q.examNumber+' 題英文題目',()=>speak(q.audio));
   const submit=el('button','送出本題',footer,'g11-primary');submit.type='submit';
   const update=()=>{const active=index===first+offset&&!done;submit.disabled=!readyToAdvance&&(!active||!value);
    if(active)form.dataset.active='true';else delete form.dataset.active;
    for(const b of buttons)b.disabled=done||!active;
   };
   commits.push({refresh:update,title,q});
   submit.addEventListener('click',e=>{
    if(!readyToAdvance)return;
    e.preventDefault();
    if(!working()||page!==readingPage||!form.isConnected)return;
    readyToAdvance=false;submit.disabled=true;
    if(index===round.length)showResults(false,true);
    else showQuestion();
   });
   form.addEventListener('submit',e=>{
    e.preventDefault();if(!working()||index!==first+offset||!value||done)return;
    done=true;answers.push({q,value,ok:scoreMockItem(q,value)});index++;stop();announce('');
    if(index===first+items.length){
     // Keep the completed passage in place. A new explicit tap moves on,
     // preventing a page swap under a finger and exposing the next action.
     readyToAdvance=true;
     submit.type='button';
     submit.textContent=index===round.length?'看成績':round[index]?.comparePassages?'做比較題':'下一篇';
     form.dataset.groupComplete='true';
     refresh();
     announce('本篇已完成。');
     revealReadingTarget(submit);
     return;
    }
    submit.textContent='已送出';refresh();const next=commits[offset+1];
    revealReadingTarget(next.title);
    if(autoSpeak&&next.q.audio)speak(next.q.audio);
   });
  }
  placeStatus();refresh();revealReadingTarget(h,{force:true});
  if(autoSpeak&&topic.audio)speak(topic.audio);
 }
 function showQuestion(){
  if(!working())return;
  const q=round[index];if(!q)return;
  if(q.sectionId==='E'&&bank.readingPassages?.[q.bucket])return readingSheet(bank.readingPassages[q.bucket]);
  view='question';selection=q.kind==='match'?Array((q.matchPairs??[]).length).fill(''):[];matchRight=q.kind==='match'?shuffle((q.matchPairs??[]).map(p=>String(p[1]))):[];
  const h=startScreen(reviewing?'錯題重練':examTitle());
  const top=el('div','',root,'g11-top');
  el('p',String(index+1)+' / '+round.length,top,'g11-count');
  el('p',worksheetGroup?worksheetGroup.title+' · 不計分':focusedPractice?'不計分':q.sectionTitle ?? q.skill ?? '',top,'g11-topic');
  if(reviewing&&!focusedPractice)el('p','原考卷第 '+q.examNumber+' 題',root,'g11-original-number');
  if(q.comparePassages){
   const titles={ginger:'The Gingerbread Man',corn:'The Story of Cornbread Man'};
   for(const code of q.comparePassages){
    const passages=bank.readingPassages[code];
    const article=el('article','',root,'g11-passage g11-comparison');article.lang='en';
    const heading=el('div','',article,'g11-passage-heading');
    el('h3',titles[code],heading);
    const narration=passageVoice(code,passages);
    if(narration)speaker(heading,'播放 '+titles[code]+' 英文短文',()=>speak(narration));
    for(const text of passages)el('p',text,article);
   }
  }
  if(q.passage){
   const block=el('div','',root,'g11-passage');
   block.lang='en';block.setAttribute('aria-label','Reading passage');
   for(const p of asPlain(q.passage).flatMap(s=>s.split('\n\n')))el('p',p,block);
  }
  if(q.image){const u=localAsset(q.image,'picture');if(u){const img=el('img','',root,'g11-image');img.src=u;img.alt=q.imageAlt ?? 'Question illustration';img.decoding='async';}}
  if(worksheetGroup&&q.picture){
   if(q.picture.kind==='atlas'){
    const n=q.picture.n, url=worksheetAssetURL(baseURL,'atlas');
    if(url&&Number.isInteger(n)&&n>=0&&n<16){
     const tile=el('div','',root,'g11-image g11-worksheet-atlas');
     tile.setAttribute('role','img');tile.setAttribute('aria-label','題目提示圖');
     tile.style.backgroundImage='url("'+url+'")';
     tile.style.backgroundPosition=(n%4)*100/3+'% '+Math.floor(n/4)*100/3+'%';
    }
   }else if(q.picture.kind==='raster'){
    const path=localAsset(q.picture.path,'picture');
    if(path){
     const img=el('img','',root,'g11-image g11-worksheet-image');img.src=path;img.alt='題目提示圖';img.decoding='async';
    }
   }
  }
  const prompt=el('p',q.stem,root,'g11-prompt');prompt.lang='en';prompt.tabIndex=-1;
  if(q.context){
   const row=el('div','',root,q.contextAudio&&worksheetGroup?'g11-worksheet-context':'');
   const ctx=el('p',q.context,row,'g11-context');ctx.lang='en';
   if(q.contextAudio&&worksheetGroup)speaker(row,'播放英文情境句',()=>speak(q.contextAudio));
  }
  const form=el('form','',root,'g11-form');form.noValidate=true;
  let typed=null, ownChoice=null, optionBtns=[];
  if(q.kind==='type'){
   const label=el('label','把答案打在手寫格',form,'g11-label');
   const rule=el('span','',label,'g11-paper');
   typed=el('input','',rule);typed.setAttribute('type','text');
   typed.autocomplete='off';typed.autocapitalize='none';typed.setAttribute('autocorrect','off');
   typed.inputMode='text';typed.lang='en';typed.enterKeyHint='done';typed.spellcheck=false;typed.maxLength=90;
   typed.addEventListener('input',()=>{announce('');sync();});
   typed.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.isComposing)e.preventDefault();});
  }else if(q.kind==='choice'){
   const opts=shuffle((q.options??[]).map((choice,i)=>({choice:String(choice),i})));
   const options=el('div','',form,'g11-options');options.setAttribute('role','group');options.setAttribute('aria-label','Answer options');
   opts.forEach(({choice,i},slot)=>{
    const opt=button('',options,()=>{
     ownChoice=choice;
     optionBtns.forEach(b=>b.setAttribute('aria-pressed',String(b===opt)));
     if(Array.isArray(q.optionAudio)&&q.optionAudio[i])playChoice(q,i);
     sync();
    });
    opt.setAttribute('aria-pressed','false');opt.lang='en';
    const idx=el('span',letters[slot] ?? String(slot+1),opt,'g11-choice-marker');idx.setAttribute('aria-hidden','true');
    el('span',choice,opt);
    optionBtns.push(opt);
   });
  }else if(q.kind==='match'){
   el('p','先點左邊，再點右邊。點同一組可以取消或重新連線。',form,'g11-match-help');
   const stage=el('div','',form,'g11-match-board');stage.setAttribute('role','group');stage.setAttribute('aria-label','連連看');
   const lhs=el('div','',stage,'g11-match-left');lhs.setAttribute('aria-label','單字');
   const rhs=el('div','',stage,'g11-match-right');rhs.setAttribute('aria-label','意思');
   let picked=-1;
   const ns='http://www.w3.org/2000/svg';
   const lines=doc.createElementNS(ns,'svg');lines.classList.add('g11-match-lines');
   lines.setAttribute('aria-hidden','true');lines.setAttribute('focusable','false');
   stage.append(lines);
   const lefts=[],rights=[];
   function redraw(){
    if(!working()||!stage.isConnected)return;
    const box=stage.getBoundingClientRect();
    if(!(box.width>0&&box.height>0))return;
    lines.setAttribute('viewBox','0 0 '+box.width+' '+box.height);
    lines.replaceChildren();
    for(let i=0;i<selection.length;i++){
     const j=matchRight.indexOf(selection[i]);if(j<0)continue;
     const u=lefts[i].dot.getBoundingClientRect(),v=rights[j].dot.getBoundingClientRect();
     const path=doc.createElementNS(ns,'line');
     for(const [attr,value] of Object.entries({x1:u.left+u.width/2-box.left,y1:u.top+u.height/2-box.top,x2:v.left+v.width/2-box.left,y2:v.top+v.height/2-box.top}))path.setAttribute(attr,String(value));
     path.classList.add('g11-match-link');lines.append(path);
    }
   }
   function paint(){
    lefts.forEach(({b,dot},i)=>{b.setAttribute('aria-pressed',String(i===picked));dot.classList.toggle('g11-matched-dot',Boolean(selection[i]));});
    rights.forEach(({b,dot},i)=>{const matched=selection.includes(matchRight[i]);dot.classList.toggle('g11-matched-dot',matched);b.classList.toggle('g11-linked-node',matched);});
    redraw();
   }
   for(const [i,[word]] of q.matchPairs.entries()){
    const b=button('',lhs,()=>{
     speak(matchVoice(String(word)));
     if(picked===i){selection[i]='';picked=-1;announce('');}
     else {picked=i;announce('已選左邊單字，再點右邊的意思。');}
     paint();sync();
    },'g11-match-node');
    b.lang='en';b.dataset.matchLeft=String(i);
    el('span',String(word),b,'g11-match-text');
    const dot=el('span','',b,'g11-match-dot');dot.setAttribute('aria-hidden','true');
    lefts.push({b,dot});
   }
   matchRight.forEach((meaning,j)=>{
    const b=button('',rhs,()=>{
     speak(matchVoice(meaning));
     if(picked<0){announce('請先點左邊的單字。');return;}
     const same=selection[picked]===meaning;
     for(let i=0;i<selection.length;i++)if(selection[i]===meaning)selection[i]='';
     selection[picked]=same?'':meaning;picked=-1;announce('');paint();sync();
    },'g11-match-node');
    b.lang='en';b.dataset.matchRight=String(j);
    const dot=el('span','',b,'g11-match-dot');dot.setAttribute('aria-hidden','true');
    el('span',meaning,b,'g11-match-text');rights.push({b,dot});
   });
   if(typeof win?.ResizeObserver==='function'){matchObserver=new win.ResizeObserver(redraw);matchObserver.observe(stage);}
   paint();
  }

  const footer=el('div','',form,'g11-footer');
  if(q.targetAudio&&worksheetGroup)speaker(footer,'播放英文單字',()=>speak(null,q.targetAudio));
  else if(q.audio)speaker(footer,'播放英文題目',()=>speak(q.audio));
  const submit=el('button','送出本題',footer,'g11-primary');submit.type='submit';
  function read(){return q.kind==='type'?typed.value.trim():q.kind==='choice'?ownChoice:[...selection];}
  function ready(value){return Array.isArray(value)?value.length>0&&value.every(Boolean):Boolean(value);}
  function sync(){submit.disabled=!ready(read());}
  form.addEventListener('submit',e=>{
   e.preventDefault();if(!working()||q!==round[index]||submit.disabled)return;
   const value=read();
   if(!ready(value))return;
   if(Array.isArray(value)&&new Set(value).size!==value.length){announce('每個配對答案只能使用一次。');return;}
   submit.disabled=true;answers.push({q,value,ok:scoreMockItem(q,value)});
   index++;if(index===round.length)showResults(false,Boolean(q.comparePassages));else showQuestion();
  });
  sync();placeStatus();if(q.comparePassages)revealReadingTarget(h,{force:true});else focus(prompt||h);
  if(autoSpeak&&q.audio&&!q.targetAudio)speak(q.audio);
 }
 function writeAllowed(){
  try{return working()&&Boolean(storage&&key)&&canWrite()===true;}catch{return false;}
 }
 function recordRound(history=stats,destination=key){
  const oneRound=new Map();
  for(const result of answers){
   const key=familyKey(result.q);
   oneRound.set(key,Boolean(oneRound.get(key))||!result.ok);
  }
  function tally(target){
   for(const [family,wrong] of oneRound){
    const [attempts,misses]=target.get(family)??[0,0];
    target.set(family,[Math.min(99999,attempts+1),Math.min(99999,misses+(wrong?1:0))]);
   }
  }
  tally(history);
  if(!writeAllowed()||!destination)return false;
  // Never flush answers from rounds where the scoped write permission was denied.
  const persisted=readHistory(storage,destination);
  tally(persisted);
  return writeHistory(storage,destination,persisted);
 }
 function expected({q,value}){
  if(q.kind!=='match')return [String(q.answer)];
  return (q.matchPairs??[]).map(([left,right],i)=>[left,right,value[i]]);
 }
 function showResults(fromReview=false,fromReading=false){
  if(!working())return;
  const rview=reviewing&&!fromReview;
  view='result';
  if(!rview&&!fromReview){
   originalResult=answers;
   if(!focusedPractice){
    if(weekly)recordRound(getWeeklyStats(weekly),makeWeeklyStorageKey(key,weekly));
    else recordRound();
   }
  }
  if(fromReview&&originalResult){answers=originalResult;reviewing=false;}
  const h=startScreen(worksheetGroup?'延伸學習單完成（不計分）':focusedPractice?'重點補練完成（不計分）':rview?'錯題重練完成':weekly?'小考完成 · '+weekLabel(weekly):'模擬考完成');
  const snapshot=[...answers], wrong=snapshot.filter(r=>!r.ok);
  if(focusedPractice)el('p','已練習 '+snapshot.length+' 題，不列入任何成績或錯題統計。',root,'g11-muted');
  else el('p',(snapshot.length-wrong.length)+' / '+snapshot.length,root,'g11-score');
  const groups=new Map();
  for(const r of snapshot){
   const skill=r.q.skill ?? r.q.sectionTitle;
   const row=groups.get(skill)??[0,0];row[1]++;if(r.ok)row[0]++;groups.set(skill,row);
  }
  if(!focusedPractice){
   const list=el('ul','',root,'g11-skills');
   for(const [skill,[right,n]] of groups)el('li',skill+' · '+right+' / '+n,list);
  }
  if(wrong.length){
   el('h3','錯題複習');
   const items=el('ol','',root,'g11-mistakes');
   for(const r of wrong){
    const entry=el('li','',items);
    entry.value=r.q.examNumber;
    const heading=el('div','',entry,'g11-mistake-heading');
    el('span','第 '+r.q.examNumber+' 題',heading,'g11-original-number');
    const title=el('p',r.q.stem,heading);title.lang='en';
    if(r.q.kind==='match'){
     for(const [left,right,own] of expected(r).filter(([,right,own])=>norm(right)!==norm(own))){
      const pair=el('p',left+' → '+right+'（你選：'+own+'）',entry);pair.lang='en';
     }
    }else{
     const typed=el('p','你答：',entry), own=el('span',String(r.value),typed);own.lang='en';
     const answer=el('p','正確：',entry), word=el('strong',expected(r)[0],answer);word.lang='en';
    }
    if(r.q.targetAudio&&worksheetGroup)button('重聽單字',entry,()=>speak(null,r.q.targetAudio));
    else if(r.q.audio)button('重聽',entry,()=>speak(r.q.audio));
   }
  }else el('p','這回全部答對。');
  const next=el('div','',root,'g11-footer');
  if(wrong.length)button('只重練錯題',next,()=>begin(wrong.map(x=>x.q),true),'g11-primary');
  if(rview&&originalResult)button(worksheetGroup?'回學習單結果':focusedPractice?'回補練結果':weekly?'回小考結果':'回模擬考結果',next,()=>showResults(true));
  button(focusedPractice?'回練習選單':weekly?'回小考選單':'再考一回',next,()=>menu(true));
  if(!focusedPractice){
   if(weekly)reviewHistory(root,getWeeklyStats(weekly),weeklyItems.get(weekly),true);
   else reviewHistory(root);
  }
  placeStatus();
  if(fromReading)revealReadingTarget(h,{force:true});else focus(h);
 }
 menu(initialView==='review');
 const gone=()=>stop();
 win?.addEventListener('pagehide',gone);
 return {
  stop,
  dispose(){disposed=true;stop();matchObserver?.disconnect();matchObserver=null;win?.removeEventListener('pagehide',gone);root.remove();},
 };
}
