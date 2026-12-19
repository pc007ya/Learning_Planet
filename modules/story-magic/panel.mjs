import {shelf as questShelf} from './quest/shelf.mjs?v=20261218-b19r2';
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
  const l=document.createElement('link');l.rel='stylesheet';l.href=new URL('./panel.css?v=20261218-b19r2',import.meta.url);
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
// Small practice illustrations for authored titles without a verified public cover.
const coverMotifs={
 'snow-after':'<path d="M0 68Q40 54 85 64T190 55V90H0Z" fill="#cbdff0"/><path d="M29 64V36l26-18 26 18v25h-18V46H48v17M117 62V42l22-15 25 15v20" fill="#fae4bb"/><path d="M0 78Q75 52 191 72" fill="none" stroke="#52718f" stroke-width="4"/>',
 'palace-friend':'<path d="M22 79V27q73-34 145 0v52" fill="#a8749a"/><path d="M48 79V38q47-16 94 0v41" fill="#3c3154"/><ellipse cx="96" cy="63" rx="43" ry="11" fill="#f0ca86"/><circle cx="96" cy="60" r="8" fill="#d67873"/>',
 'christmas-gifts':'<path d="M41 29H103V80H41zM112 43h39v37h-39z" fill="#dd8c84"/><path d="M65 30h12v50H65zM41 45h62v8H41zM127 44h8v36h-8z" fill="#f2d996"/><path d="M70 30q-29-19-13-21 13-1 13 21 18-24 24-12 2 7-24 12" fill="none" stroke="#f2d996" stroke-width="5"/>',
 'opera-house':'<path d="M13 4h164v78H13z" fill="#563659"/><path d="M15 4h50q-6 56-49 73m160-73h-50q6 56 50 73" fill="#c38596"/><path d="M86 5h18l23 56h-64Z" fill="#e9c67a" opacity=".7"/><ellipse cx="95" cy="67" rx="40" ry="10" fill="#dcb47a"/>',
 'animal-sports-week':'<path d="M0 55h190v35H0z" fill="#845967"/><path d="M0 63h190M0 76h190" stroke="#f3d587" stroke-width="2"/><path d="M48 57V18l27 8-27 8m87 22V19l28 8-28 8" fill="none" stroke="#f5d590" stroke-width="4"/><circle cx="101" cy="54" r="11" fill="#dc9b79"/>',
 'magic-tree-seasons':'<path d="M93 79V40m0 15-20-15m20 10 23-19" stroke="#f3c989" stroke-width="7"/><circle cx="72" cy="29" r="18" fill="#db97a6"/><circle cx="114" cy="26" r="20" fill="#a5c694"/><circle cx="95" cy="42" r="19" fill="#d6b077"/><path d="M20 81h150" stroke="#b3c6c9" stroke-width="4"/>',
 'picnic-counting':'<path d="M12 66l37-43h102l28 43-87 20Z" fill="#bc7f94"/><path d="M42 32h111M32 45h128M23 59h145M61 24 42 74m44-51-8 57m30-57 6 56m17-55 18 48" stroke="#edc6a3" stroke-width="2"/><circle cx="54" cy="54" r="8" fill="#efcb74"/><circle cx="106" cy="43" r="7" fill="#e7d4ae"/><circle cx="138" cy="60" r="9" fill="#efcb74"/>',
 'journey-chances':'<path d="M15 81l61-65 46 65M77 80l45-61 55 62" fill="#9a8aaa"/><path d="M73 18l-21 23 14-4 12 9 9-11zm49 1-14 20 15 5 12-7z" fill="#e9dde0"/><path d="M32 80q55-19 71-6t47-6" fill="none" stroke="#f2ce8a" stroke-width="4" stroke-dasharray="7 6"/>',
 'forest-firefighters':'<path d="M24 66l17-39 18 39m65-6 20-39 18 39m-65 0 13-31 11 31" fill="#8dac9f"/><path d="M7 80q38-23 78-8t98-14" fill="none" stroke="#f4d487" stroke-width="7"/><path d="M59 45l10 8 11-8" fill="none" stroke="#f8d496" stroke-width="4"/>',
 'cat-detective':'<circle cx="81" cy="42" r="26" fill="none" stroke="#efcd87" stroke-width="7"/><path d="M102 62l22 20" stroke="#efcd87" stroke-width="8" stroke-linecap="round"/><path d="M65 49V32l10 6 13-4 10-5v18q-2 10-15 10t-18-8" fill="#c4b5d2"/><circle cx="76" cy="46" r="2" fill="#392c4d"/><circle cx="88" cy="46" r="2" fill="#392c4d"/>',
 'dragon-boat-festival':'<path d="M0 66q38-12 74 1t116-4v27H0z" fill="#5888a0"/><path d="M32 49q52 11 104-1l14-8 11 5-20 21H59z" fill="#dfa867"/><path d="M50 33l18 36m20-37 17 37m19-40 17 34" stroke="#efd18f" stroke-width="4"/>',
 'substitute-mail':'<path d="M43 29h101v49H43z" fill="#ead0a2"/><path d="M43 29l51 36 50-36" fill="none" stroke="#926773" stroke-width="4"/><circle cx="94" cy="60" r="7" fill="#cf8781"/>'
};
function shelfIllustration(x){
 const scene=coverMotifs[x.id];
 return scene?'<svg class="quest-card-illustration" viewBox="0 0 190 90" aria-hidden="true" focusable="false">'+scene+'</svg>':'<i aria-hidden="true">'+esc(x.icon)+'</i>';
}
// Shelf art recovered for previously illustrated-only cards.
const recoveredCoverIds=new Set('bistro41 zoo51 snow-after palace-friend christmas-gifts opera-house animal-sports-week magic-tree-seasons picnic-counting journey-chances dragon-boat-festival substitute-mail forest-firefighters cat-detective'.split(' '));
function questCard(x){
 const source=x.cover||knownCovers[x.id];
 const abridged=thumbIds.has(x.id);
 const projected=x.thumbFromArchive&&/^[a-f0-9]{40}$/.test(x.audioRef)&&/^[a-z0-9-]+$/.test(x.id)?('https://raw.githubusercontent.com/pc007ya/Learning_Planet/'+x.audioRef+'/modules/story-magic/assets/covers/'+x.id+'.webp'):null;
 const original=source?new URL(source,bookArt).href:null;
 const primary=(recoveredCoverIds.has(x.id)?('https://raw.githubusercontent.com/pc007ya/Learning_Planet/c9b6cb10886358b09592f74a64fbbed3a27ac696/modules/story-magic/assets/covers/'+x.id+'.webp'):null)||projected||(source?(abridged?asset('covers/'+x.id+'.webp'):original):null);
 const backup=projected&&original&&original!==primary?original:null;
 const art=primary?'<img alt="" loading="lazy" decoding="async" src="'+esc(primary)+'"'+(backup?' data-backup="'+esc(backup)+'"':'')+'>':'';
 return '<button class="quest-card" data-cover="'+(x.id==='moonlight'&&!abridged?'tile':'normal')+'" style="--quest-tint:'+esc(x.tint)+'" type="button" data-quest="'+esc(x.id)+'"><span class="quest-card-cover">'+shelfIllustration(x)+art+'</span><span class="quest-card-body"><strong class="magic-zh">'+esc(x.title)+'</strong><small class="magic-zh">'+esc(x.mode)+'</small></span></button>';
}
const sourceNumbers=new Map([[49,'princess-weekend'],[50,'magical-halloween'],[53,'cat-detective']]);
const sourceIds=new Set(sourceNumbers.values());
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
  const exact=term.match(/^(?:第\s*|#\s*)?(\d{1,3})(?:\s*本)?$/);
  const number=exact?Number(exact[1]):null;
  const sourceId=sourceNumbers.get(number);
  let matched=0;
  q('.quest-shelf').querySelectorAll('[data-quest]').forEach((node,i)=>{
   const book=questShelf[i];
   const name=[book.title,book.titleEn,book.num,book.mode].filter(x=>x!=null).join(' ').normalize('NFKC').toLowerCase();
   node.hidden=exact?(sourceId?book.id!==sourceId:sourceIds.has(book.id)||book.num!==number):!!term&&!term.split(/\s+/).every(key=>name.includes(key));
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
  const m=await import('./quest/play.mjs?v=20261218-b19r2');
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


