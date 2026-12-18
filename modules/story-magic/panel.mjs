import {shelf as questShelf} from './quest/shelf.mjs?v=20261218-b15';
const base = new URL('./assets/',import.meta.url);
const books = [
 {id:'mira',title:'瑜瑜與小魔女 Mira',cover:'mira-cover.webp'},
 {id:'princess',title:'公主的週末',cover:'princess-cover.webp'},
 {id:'lumi',title:'瑜瑜與迷路的獨角獸',cover:'lumi-cover.webp'}
];
const esc = x => String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const asset = x => esc(new URL(x,base).href);
const dasset = x => asset('dialog/'+x);
const key = 'lp-story-magic-bopomofo';
let phonetics = false;
try { phonetics=localStorage.getItem(key)==='1'; } catch {}
let panel, player, view, sr, launcher, session=0, clip=0, book, cast, round, pick, committed, passed, styles, ruby, firstTry, attempt, dropQuest;
function q(sel){return panel.querySelector(sel);}
function focus(sel){q(sel)?.focus({preventScroll:true});}
function loadStyles(){
 if(styles)return styles;
 styles=new Promise((ok,fail)=>{
  const l=document.createElement('link');l.rel='stylesheet';l.href=new URL('./panel.css?v=20261218-b15',import.meta.url);
  l.onload=ok;l.onerror=()=>{l.remove();styles=null;fail(Error('panel stylesheet'));};document.head.append(l);
 });
 return styles;
}
function stop(){
 clip++;if(!player)return;player.pause();player.onended=player.onerror=player.ontimeupdate=null;
 player.removeAttribute('src');player.load();
 panel.querySelectorAll('[data-role].speaking').forEach(n=>n.classList.remove('speaking'));
}
function sound(file, first, second, split){
 if(!file)return;stop();
 const active=clip;let role=first;
 const mark=(r,on)=>q('[data-role="'+r+'"]')?.classList.toggle('speaking',on);
 mark(role,true);sr.textContent='';
 const done=(fail=false)=>{if(active!==clip)return;mark(role,false);player.ontimeupdate=null;if(fail)sr.textContent='暫時播不出來，請按喇叭重聽。';};
 player.onended=()=>done();
 player.onerror=()=>done(true);
 if(second&&Number.isFinite(split))player.ontimeupdate=()=>{if(active!==clip)return;const next=player.currentTime>=split?second:first;if(next!==role){mark(role,false);role=next;mark(role,true);}};
 const voiceBase=import.meta.url.startsWith('http://127.0.0.1')?base:new URL('https://raw.githubusercontent.com/pc007ya/Learning_Planet/c0d4ba94b30f8a1b570ef52b9f6fe3e2eee9efbf/modules/story-magic/assets/');
 player.src=new URL('dialog/'+file,voiceBase).href;
 player.play().catch(()=>done(true));
}
function annotations(){
 q('[data-do="phonetics"]').setAttribute('aria-pressed',String(phonetics));
 q('[data-do="phonetics"]').setAttribute('aria-label',phonetics?'關閉注音':'開啟注音');
 panel.classList.toggle('magic-ruby-on',phonetics);
 if(!phonetics){panel.querySelectorAll('ruby[data-magic-ruby]').forEach(n=>n.replaceWith(n.firstChild));return;}
 if(!ruby)ruby=import('../english-original/english-zhuyin.js').then(()=>globalThis.LPEnglishZhuyin).catch(()=>{ruby=null;sr.textContent='注音暫時無法載入，請重試。';return null;});
 ruby.then(api=>{
  if(!api||!phonetics||!panel.open)return;
  for(const target of panel.querySelectorAll('.magic-zh:not(:has(ruby))')){
   const f=document.createDocumentFragment();
   for(const {char,reading} of tokenize(api,target.textContent)){
    if(!reading){f.append(char);continue;}
    const r=document.createElement('ruby'),rt=document.createElement('rt');
    rt.textContent=reading;rt.setAttribute('aria-hidden','true');
    r.dataset.magicRuby='';r.append(char,rt);f.append(r);
   }
   target.replaceChildren(f);
  }
 });
}
const storyReadings={落:'ㄌㄨㄛˋ',妳:'ㄋㄧˇ',耶:'ㄧㄝ',帚:'ㄓㄡˇ',呀:'ㄧㄚ',願:'ㄩㄢˋ',市:'ㄕˋ',吧:'˙ㄅㄚ',淇:'ㄑㄧˊ',檸:'ㄋㄧㄥˊ',檬:'ㄇㄥˊ',岔:'ㄔㄚˋ',便:'ㄅㄧㄢˋ',承:'ㄔㄥˊ',謝:'ㄒㄧㄝˋ'};
function tokenize(api,text){
 return api.tokens(text).map((t,i,tokens)=>({char:t.char,reading:t.char==='得'&&tokens[i-1]?.char==='我'&&tokens[i+1]?.char==='先'?'ㄉㄟˇ':t.reading||storyReadings[t.char]}));
}
const bookArt=new URL('https://pc007ya.github.io/Learning_Planet_Assets/images/story/');
const knownCovers={star:'little-star-v1/cover-portrait.png',wolf:'red-hood-v1/cover-v2.png',cake:'birthday-v1/cover.png',dragon:'dragon-v1/cover.png',smile:'princess-v1/cover-composition-v1.png',wizard:'wizard-v1/cover-v2.png',lumi:'unicorn-v1/cover.png',giant:'giant-v1/cover-v3.png',fox:'fox-v1/cover.png',pirate:'pirate-v1/cover.png',mira:'witch-v1/cover.png',moonlight:'moonlight-garden-v2/backgrounds-01-04.webp',fairy:'fairy-v1/cover.png',knight:'knight-v1/cover.png'};
const chapterIcon='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true"><path d="M5 4h6l1 1 1-1h6v15h-6l-1 1-1-1H5zM12 5v14m-5-8h3m4 0h3"/></svg>';
const thumbIds=new Set('star wolf cake dragon smile wizard lumi giant fox pirate mira moonlight fairy knight park55 rabbit bear cloud genie music time bears mermaid elf parrot volcano mirror star-library market magic-ball snow-before lost-lighthouse mixed-up-museum bridge-construction little-robot magic-potion'.split(' '));
function questCard(x){
 const source=x.cover||knownCovers[x.id];
 const abridged=thumbIds.has(x.id);
 const projected=x.thumbFromArchive&&/^[a-f0-9]{40}$/.test(x.audioRef)&&/^[a-z0-9-]+$/.test(x.id)?('https://raw.githubusercontent.com/pc007ya/Learning_Planet/'+x.audioRef+'/modules/story-magic/assets/covers/'+x.id+'.webp'):null;
 const art=source?'<img alt="" loading="lazy" decoding="async" src="'+esc(projected||(abridged?asset('covers/'+x.id+'.webp'):new URL(source,bookArt).href))+'"'+(projected?' data-backup="'+esc(new URL(source,bookArt).href)+'"':'')+'>':'';
 return '<button class="quest-card" data-cover="'+(x.id==='moonlight'&&!abridged?'tile':'normal')+'" style="--quest-tint:'+esc(x.tint)+'" type="button" data-quest="'+esc(x.id)+'"><span class="quest-card-cover"><i aria-hidden="true">'+esc(x.icon)+'</i>'+art+'</span><span class="quest-card-body"><strong class="magic-zh">'+esc(x.title)+'</strong><small class="magic-zh">'+esc(x.mode)+'</small></span></button>';
}
let pickedCard;
function setMode(mode){
 panel.dataset.mode=mode;q('.magic-back').hidden=mode==='shelf';
}
function selector(){
 dropQuest?.();dropQuest=null;
 session++;stop();book=null;setMode('shelf');
 view.innerHTML='<div class="quest-shelf-head"><h3 class="quest-section magic-zh">'+chapterIcon+'<span>故事闖關</span></h3><input type="search" class="quest-shelf-search" aria-label="搜尋故事遊戲" placeholder="搜尋故事" autocomplete="off"></div><div class="quest-shelf">'+questShelf.map(questCard).join('')+'</div><p class="quest-no-result magic-zh" hidden role="status">沒有符合的故事。</p><h3 class="quest-section magic-zh">和故事角色對話</h3><div class="magic-books">'+books.map(x=>'<button type="button" data-book="'+x.id+'"><img src="'+asset(x.cover)+'" width="74" height="55" alt=""><strong class="magic-zh">'+esc(x.title)+'</strong></button>').join('')+'</div>';
 for(const img of view.querySelectorAll('.quest-card img'))img.addEventListener('error',()=>{
  const url=img.dataset.backup;if(url){delete img.dataset.backup;img.src=url;}else img.remove();
 });
 const search=q('.quest-shelf-search');
 search.addEventListener('input',()=>{
  const term=search.value.normalize('NFKC').trim().toLowerCase();
  let matched=0;
  q('.quest-shelf').querySelectorAll('[data-quest]').forEach((node,i)=>{
   const book=questShelf[i];
   const name=[book.title,book.titleEn,book.num,book.mode].filter(x=>x!=null).join(' ').normalize('NFKC').toLowerCase();
   node.hidden=!!term&&!term.split(/\s+/).every(key=>name.includes(key));
   if(!node.hidden)matched++;
  });
  q('.quest-no-result').hidden=matched>0;
 });
 annotations();
}
function castButton(id,t){
 const c=cast[id];const pose=id===book.character&&t.pose?t.pose:c.asset;
 return '<button type="button" class="magic-actor" data-role="'+id+'" aria-label="聽'+esc(c.name)+'說話"><img alt="" src="'+dasset(pose)+'" width="126" height="142"><span class="magic-zh">'+esc(c.name)+'</span></button>';
}
const speaker='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/><path d="M16 9a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10"/></svg>';
function audioButton(action,label,aria){
 return '<button class="magic-sound" type="button" data-do="'+action+'" aria-label="'+aria+'">'+speaker+'<span class="magic-zh">'+label+'</span></button>';
}
function showRound(){
 const t=book.turns[round];setMode('dialogue');const o=t?.options[committed];
 if(!t){
  view.innerHTML='<div class="magic-end"><span aria-hidden="true">✦</span><h3 class="magic-zh" tabindex="-1">故事闖關完成</h3><p class="magic-zh">已完成 '+book.turns.length+' 回合，首次答對 '+firstTry+' / '+book.turns.length+' 題。</p></div><div class="magic-actions"><button data-do="again" type="button" class="magic-next magic-zh">再玩一次</button></div>';
  annotations();focus('h3');return;
 }
 const scene='<div class="magic-scene"><div class="magic-meta"><span class="magic-zh">'+esc(book.title)+'</span><span>'+(round+1)+' / '+book.turns.length+'</span></div><div class="magic-stage" aria-label="角色舞臺"><img class="magic-stage-bg" src="'+dasset(t.background)+'" alt="">'+castButton('gail',t)+castButton(book.character,t)+'</div></div>';
 const options=t.options.map((x,i)=>'<button type="button" data-option="'+i+'" aria-pressed="'+(i===pick)+'"><b class="magic-mark" aria-hidden="true">'+(i+1)+'</b><span><span lang="en">'+esc(x.en)+'</span><small class="magic-zh">'+esc(x.zh)+'</small></span></button>').join('');
 const question='<section class="magic-question"><h3 class="magic-zh" tabindex="-1">'+esc(t.label)+'</h3><div class="magic-line"><div><p lang="en">'+esc(t.line)+'</p><p class="magic-zh magic-translation">'+esc(t.zh)+'</p></div>'+audioButton('intro','聽開場','聽角色開場')+'</div><p class="magic-zh">你來替瑜瑜回答：</p><div class="magic-options" role="group" aria-label="選擇英文回答">'+options+'</div></section>';
 const reply=o?'<section class="magic-reply" tabindex="-1"><div><p class="magic-reply-title"><b class="magic-zh '+(o.good?'magic-good':'magic-retry')+'">'+(o.good?'答對了':'再試一次')+'</b> · <span class="magic-zh">'+esc(cast[book.character].name)+'回覆</span></p><p lang="en">'+esc(o.reply)+'</p><p class="magic-zh magic-translation">'+esc(o.rzh)+'</p></div>'+audioButton('reply','重聽','重聽角色回覆')+'</section>':'';
 const go=passed?'<button type="button" class="magic-next magic-zh" data-do="next">'+(round+1===book.turns.length?'完成對話':'下一回合')+'</button>':'<button type="button" class="magic-next magic-zh" data-do="submit" '+(pick===null||pick===committed?'disabled':'')+'>送出答案</button>';
 const actions='<div class="magic-actions">'+go+'</div>';
 view.innerHTML='<div class="magic-dialog-grid">'+scene+question+reply+actions+'</div>';

 annotations();
}
async function openBook(id){
 if(!books.some(x=>x.id===id))return;
 const job=++session;
 stop();book=null;pickedCard='[data-book="'+id+'"]';setMode('loading');
 view.innerHTML='<p class="magic-zh" role="status">正在打開故事…</p>';
 annotations();
 const get=async name=>{const r=await fetch(new URL('dialog/'+name+'.json',base));if(!r.ok)throw Error('story data');return r.json();};
 try {
  const [actors,data]=await Promise.all([cast||get('cast'),get(id)]);
  if(job!==session||!panel.open)return;
  cast=actors;book=data;round=0;firstTry=0;resetTurn();showRound();focus('h3');
 } catch {
  if(job!==session||!panel.open)return;
  view.innerHTML='<p class="magic-zh" role="alert">故事暫時讀不到。</p><button class="magic-zh" type="button" data-book="'+id+'">重試</button>';
  annotations();
 }
}
async function startQuest(id){
 dropQuest?.();dropQuest=null;stop();book=null;const job=++session;
 pickedCard='[data-quest="'+id+'"]';setMode('quest');
 view.innerHTML='<p class="magic-zh" role="status">正在開啟關卡…</p>';annotations();
 try{
  const m=await import('./quest/play.mjs?v=20261218-b15');
  if(job!==session||!panel.open)return;
  dropQuest=m.mountQuest(view,id,{decorate:annotations,onExit:()=>{selector();focus('[data-quest="'+id+'"]');}});
 }catch{
  if(job!==session||!panel.open)return;
  view.innerHTML='<p class="magic-zh" role="alert">關卡暫時讀不到。</p><button type="button" class="magic-zh" data-quest="'+id+'">重試</button>';annotations();
 }
}
function resetTurn(){pick=null;committed=null;passed=false;attempt=0;}
function act(e){
 const t=e.target.closest('button');
 if(!t)return;
 if(t.dataset.quest){void startQuest(t.dataset.quest);return;}
 if(t.dataset.book){void openBook(t.dataset.book);return;}
 const action=t.dataset.do;
 if(action==='close'){panel.close();return;}
 if(action==='phonetics'){
  phonetics=!phonetics;try{localStorage.setItem(key,phonetics?'1':'0');}catch{}
  annotations();return;
 }
 if(action==='shelf'){selector();focus(pickedCard||'.quest-shelf-search');return;}
 if(!book)return;
 if(action==='again'){stop();round=0;firstTry=0;resetTurn();showRound();focus('h3');return;}
 const scene=book.turns[round];if(!scene)return;
 if(action==='next'&&passed){stop();round++;resetTurn();showRound();focus('h3');if(book.turns[round])sound(book.turns[round].audio,book.character);return;}
 const active=scene.options[committed], chosen=scene.options[pick];
 if(action==='intro'||t.dataset.role===book.character){if(t.dataset.role&&active)sound(active.replyAudio,book.character);else sound(scene.audio,book.character);return;}
 if(action==='reply'&&active){sound(active.replyAudio,book.character);return;}
 if(t.dataset.role==='gail'){if(chosen)sound(chosen.audio,'gail');else focus('[data-option]');return;}
 if(t.dataset.option!==undefined){
  const choice=Number(t.dataset.option), opt=scene.options[choice];if(!opt)return;
  if(!passed){
   pick=choice;
   for(const button of panel.querySelectorAll('[data-option]'))button.setAttribute('aria-pressed',String(button===t));
   q('[data-do="submit"]').disabled=pick===committed;
  }
  sound(opt.audio,'gail');return;
 }
 if(action==='submit'&&!passed&&chosen&&pick!==committed){
  committed=pick;passed=!!chosen.good;if(passed&&attempt===0)firstTry++;attempt++;
  showRound();
  const result=q('.magic-reply');result.focus();
  result.scrollIntoView({block:'nearest',behavior:'instant'});
  sound(chosen.combined,'gail',book.character,chosen.replyAt);
 }

}
export async function openMagic(trigger){
 await loadStyles();
 if(!trigger.isConnected)return;
 if(!panel){
  panel=document.createElement('dialog');panel.className='lp-story-magic';panel.setAttribute('aria-labelledby','lp-story-magic-title');
  panel.innerHTML='<div class="magic-head"><div class="magic-title-bar"><button hidden class="magic-back" type="button" data-do="shelf" aria-label="返回書架" title="返回書架">←</button><h2 id="lp-story-magic-title" class="magic-zh">魔法書</h2></div><div><button type="button" data-do="phonetics" aria-label="開啟注音" aria-pressed="false">ㄅ</button><button type="button" data-do="close" aria-label="關閉魔法書" autofocus>×</button></div></div><div class="magic-body"></div><p role="status" class="magic-status"></p><audio preload="none"></audio>';
  document.body.append(panel);player=q('audio');view=q('.magic-body');sr=q('.magic-status');
  panel.addEventListener('click',act);
  panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();panel.close();}});
  panel.addEventListener('close',()=>{session++;dropQuest?.();dropQuest=null;stop();view.replaceChildren();sr.textContent='';launcher?.focus({preventScroll:true});});
  window.addEventListener('pagehide',()=>{session++;dropQuest?.();dropQuest=null;stop();});
 }
 if(panel.open)return;
 launcher=trigger;panel.showModal();selector();
}

