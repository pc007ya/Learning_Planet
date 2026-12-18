const E=(t,c='',v)=>{const x=document.createElement(t);if(c)x.className=c;if(v!==undefined)x.textContent=v;return x};
const Z=(t,c,v)=>E(t,c+' magic-zh',v);
const T=(t,c,v)=>{const x=E(t,c,v);x.lang='en';return x};
const B=(v,c,f)=>{const x=E('button',c,v);x.type='button';x.addEventListener('click',f);return x};
const press=(x,on)=>x.setAttribute('aria-pressed',String(on));
const G=(label,c='workday-grid')=>{const x=E('div',c);x.setAttribute('role','group');x.setAttribute('aria-label',label);return x};
const C=(en,cn,icon,f)=>{const x=B('','workday-card',f),i=E('i','workday-icon',icon),l=E('span','workday-label');i.setAttribute('aria-hidden','true');l.append(T('b','',en),Z('small','',cn));x.append(i,l);return x};
const books={
 'snow-before':['下雪前的小鎮','備糧也照顧鄰居','❄'],
 'lost-lighthouse':['迷失方向的燈塔','用安全模型校準','◉'],
 'mixed-up-museum':['混亂博物館','看線索再貼標籤','◇']
};
const supplies=[
 ['Fruit to eat today.','今天要吃的水果','●',0],
 ['Fruit to save for winter.','冬天要留的水果','●',1],
 ['A light jar.','一個輕罐子','▣',1],
 ['Fruit and jars for a neighbor.','給鄰居的水果和罐子','✚',2]
];
const town=[
 ['Today’s basket','今天的籃子','◒'],
 ['Winter storage','冬季儲藏處','▣'],
 ['The neighbor’s shelf','鄰居空著的架子','⌂']
];
const lens=[
 'Make the lamp brighter.','Check the white card.','Turn the model lens left.','Turn the model lens right.','Mark the harbor angle.','The keeper records the angle.'
];
const exhibits=[
 ['A spiral in rough stone.','粗糙的石面上有螺旋。','◉','fossil',0],
 ['A statue with a square base.','雕像有方形底座。','■','statue',1],
 ['A footprint pressed into stone.','足印壓在石頭裡。','◔','print',2],
 ['An object with no matching card.','圓形物件找不到對應的標籤。','●','round',3]
];
const labels=[
 ['Spiral fossil','螺旋化石','◉'],['Square-base statue','方底雕像','■'],['Footprint in stone','石上足印','◔'],['Old drawing of the round object','圓形物件的舊圖','●']
];
const extras=['Set the object aside.','Ask the curator to check.','Return the checked labels.'];
export const batch12Kinds=Object.freeze(Object.keys(books));
export const batch12Audio=Object.freeze({
 'snow-before':[...supplies.map(x=>x[0]),...town.map(x=>x[0]),'Check the food.','Check the door and windows.','Keep the path clear.','No one is forgotten.'],
 'lost-lighthouse':lens,
 'mixed-up-museum':[...exhibits.map(x=>x[0]),...labels.map(x=>x[0]),...extras]
});
function frame(host,kind){
 const root=E('section','workday workday--'+kind),h=E('div','workday-head'),[name,sub,mark]=books[kind],i=E('i','workday-mark',mark);i.setAttribute('aria-hidden','true');
 h.append(i,Z('strong','',name),Z('small','',sub));root.append(h);host.replaceChildren(root);return root;
}
function foot(root,go,reset){
 const row=E('div','workday-footer'),status=Z('span','workday-status','');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const b=B('確認','magic-next workday-go magic-zh',go),r=B('重來','workday-quiet magic-zh',reset);
 row.append(status,r,b);root.append(row);return {b,status};
}
const msg=(ui,s,r)=>{ui.status.textContent=s;r?.();};
function home(root,done,voice,r){
 const slots=[null,null,null,null],checked=new Set();let pick=-1,phase=0;
 const body=E('div','workday-body');root.append(body);
 const ui=foot(root,()=>{
  if(phase===0){
   if(!slots.every((x,i)=>x===supplies[i][3])){msg(ui,'看看今天的水果、冬天的存糧、鄰居缺的物資。可以重新放。',r);return;}
   phase=1;paint();return;
  }
  if(phase===1&&checked.size===3){phase=2;paint();voice?.('No one is forgotten.');return;}
  if(phase===2)done();
 },()=>{slots.fill(null);checked.clear();phase=0;pick=-1;paint();});
 function paint(){
  body.replaceChildren();ui.status.textContent='';
  const art=E('div','workday-town');art.dataset.phase=String(phase);art.setAttribute('aria-hidden','true');
  art.innerHTML='<svg viewBox="0 0 440 91" preserveAspectRatio="xMidYMid meet"><path class="town-road" d="M0 74 Q148 59 236 72 T440 69 V91H0 Z"/><path class="town-house" d="M41 67 V38 L100 13 L156 38 V72Z M269 68 V42 L322 19 L385 40 V74Z"/><path class="town-door" d="M87 67 V49 H109 V70 M315 68 V50 H334 V71"/></svg>';
  if(phase===2)art.append(E('i','workday-flake','❄'));
  body.append(art);
  if(phase===0){
   const items=G('選擇要放的物資','workday-grid workday-two'),places=G('物資放到哪裡');
   const cards=supplies.map(([en,cn,ic],i)=>{
    const x=C(en,cn,ic,()=>{pick=i;cards.forEach((c,j)=>press(c,i===j));bins.forEach(b=>b.disabled=false);voice?.(en);ui.status.textContent='';});press(x,pick===i);
    if(slots[i]!==null)x.append(Z('i','workday-tag',town[slots[i]][1]));items.append(x);return x;
   });
   const bins=town.map(([en,cn,ic],i)=>{
    const x=C(en,cn,ic,()=>{if(pick<0)return;const just=pick;slots[pick]=i;pick=-1;paint();body.querySelectorAll('.workday-inventory .workday-card')[just]?.focus();voice?.(en);});
    x.disabled=pick<0;places.append(x);return x;
   });
   items.classList.add('workday-inventory');body.append(Z('p','workday-tip','挑一份物資，再點放置地點。想更正就重選那一份。'),items,places);ui.b.textContent='檢查準備';ui.b.disabled=slots.some(x=>x===null);
  }else if(phase===1){
   const checks=[['Check the food.','檢查食物','●'],['Check the door and windows.','和大人檢查門窗','⌂'],['Keep the path clear.','確認通道暢通','↔']];
   const list=G('下雪前確認');const tap=checks.map(([en,cn,ic],i)=>{
    const b=C(en,cn,ic,()=>{if(checked.has(i))checked.delete(i);else checked.add(i);tap.forEach((x,j)=>press(x,checked.has(j)));ui.b.disabled=checked.size!==3;voice?.(en);});
    press(b,checked.has(i));list.append(b);return b;
   });
   body.append(Z('p','workday-tip','把三件事都確認好，讓大家準備迎接初雪。'),list);ui.b.textContent='迎接第一片雪';ui.b.disabled=checked.size!==3;
  }else{body.append(Z('p','workday-tip','第一片雪來了。存糧備好，鄰居也沒有被忘記。'));ui.b.textContent='開始小考';ui.b.disabled=false;}
  r?.();
 }
 paint();
}
function harbor(root,done,voice,r){
 let angle=-24,bright=false,card=false,phase=0;const marks=[];
 const body=E('div','workday-body');root.append(body);
 const ui=foot(root,()=>{
  if(phase===0){
   if(angle!==12){msg(ui,angle<12?'光還不到港口。再轉一格，對照白卡。':'光越過港口了。試著往回轉一格。',r);return;}
   if(!marks.includes(-24)||!marks.includes(12)){msg(ui,'把舊角度和港口角度都記在白卡上。',r);return;}
   phase=1;paint();voice?.(lens[5]);return;
  }
  done();
 },()=>{angle=-24;bright=false;card=false;phase=0;marks.length=0;paint();});
 function paint(){
  body.replaceChildren();ui.status.textContent='';
  const sea=E('div','workday-beam');sea.dataset.bright=String(bright);sea.dataset.aim=String(angle);sea.dataset.aligned=String(phase===1);sea.setAttribute('aria-hidden','true');
  sea.innerHTML='<svg viewBox="0 0 440 123" preserveAspectRatio="xMidYMid meet"><path class="sea" d="M153 88 Q255 78 440 72 L440 123 H150 Z"/><path class="hill" d="M214 53 L260 22 L303 71 H214Z"/><path class="beam" d="M83 55 L407 47 L407 63Z" transform="rotate('+(angle<0?angle/2:angle)+' 83 55)"/><path class="tower" d="M60 108 L65 37 H100 L105 108Z M59 44 H105 L94 25 H71Z"/><path class="harbor" d="M308 100 H431 M307 107 H429"/><path class="boat" d="M'+(phase===1?'365':'279')+' 102 h25 l-5 9 h-16Z"/></svg>';
  body.append(sea);
  if(phase===1){body.append(Z('p','workday-tip','白卡上兩條線顯示角度改變。守護員記下新方向，紙船可以入港。'));ui.b.textContent='開始小考';ui.b.disabled=false;r?.();return;}
  const row=G('模型燈塔測試','workday-grid workday-two');
  const strength=C(lens[0],'把模型燈調亮','☀',()=>{bright=!bright;paint();body.querySelector('.workday-bright')?.focus();if(bright){voice?.(lens[0]);msg(ui,'亮度變了，照射方向沒有變。',r);}});
  strength.classList.add('workday-bright');press(strength,bright);
  const trace=C(lens[1],'放上白卡觀察光路','▤',()=>{
   card=!card;if(card&&!marks.includes(-24))marks.push(-24);
   paint();body.querySelector('.workday-white-card')?.focus();if(card)voice?.(lens[1]);
  });
  trace.classList.add('workday-white-card');press(trace,card);row.append(strength,trace);
  if(card){
   const tracebox=E('div','workday-trace');tracebox.setAttribute('role','status');
   const old=Z('span','',marks.includes(-24)?'舊線：山坡':'舊線未記');
   const aim=Z('b','',angle<12?'目前：還沒照到港口':angle===12?'目前：照到港口':'目前：照過港口');
   const record=Z('small','',marks.includes(12)?'新線已記':'新線還沒記');tracebox.append(old,aim,record);
   const scratch=E('div','workday-test-card');scratch.setAttribute('aria-hidden','true');
   scratch.innerHTML='<svg viewBox="0 0 320 36" preserveAspectRatio="none"><path class="workday-old-mark" d="M10 18 L290 4"/><path class="workday-live-mark" d="M10 18 L290 '+String(4+(angle+24)/2)+'"/><path class="workday-harbor-tick" d="M287 20 V24 M293 20 V24"/></svg>';
   tracebox.append(scratch);
   [-1,1].forEach((d,i)=>{const x=C(lens[2+i],d<0?'模型向左一格':'模型向右一格',d<0?'←':'→',()=>{
    angle=Math.max(-24,Math.min(24,angle+d*12));paint();body.querySelector('.workday-turn-'+i)?.focus();voice?.(lens[2+i]);
   });x.classList.add('workday-turn-'+i);x.disabled=d<0?angle===-24:angle===24;row.append(x);});
   const mark=C(lens[4],'把目前方向記到白卡','✎',()=>{
    if(angle===12){if(!marks.includes(angle))marks.push(angle);paint();body.querySelector('.workday-record-angle')?.focus();voice?.(lens[4]);}
    else msg(ui,'先讓測試光照到港口，再記錄。',r);
   });mark.classList.add('workday-record-angle');
   body.append(tracebox,row,mark);
  }else body.append(Z('p','workday-tip','只調亮不會改方向。用安全模型和白卡找出真正光路。'),row);
  ui.b.textContent='請守護員確認';ui.b.disabled=!card||angle!==12||!marks.includes(12);r?.();
 }
 paint();
}
function displays(root,done,voice,r){
 let id=0,pick=-1,inspected=false,setAside=false,curator=false,doneLabels=false;
 const fixed=new Set(),body=E('div','workday-body');root.append(body);
 const ui=foot(root,()=>{
  if(doneLabels){done();return;}
  if(pick!==exhibits[id][4]){msg(ui,'看看形狀或材質，再試另一張。沒有線索就先問。',r);return;}
  fixed.add(id);pick=-1;inspected=false;
  if(fixed.size===exhibits.length){doneLabels=true;paint();voice?.(extras[2]);return;}
  id=exhibits.findIndex((_,i)=>!fixed.has(i));paint();
 },()=>{id=0;pick=-1;inspected=setAside=curator=doneLabels=false;fixed.clear();paint();});
 function paint(){
  body.replaceChildren();ui.status.textContent='';
  const gallery=E('div','workday-gallery');gallery.setAttribute('aria-hidden','true');
  exhibits.forEach(([, ,icon,key],i)=>{const x=E('i','workday-plinth',icon);x.dataset.item=key;x.dataset.selected=String(i===id);x.dataset.fixed=String(fixed.has(i));gallery.append(x);});
  body.append(gallery);
  if(doneLabels){body.append(Z('p','workday-tip','形狀和材質都查過，四件展品的標籤回到正確位置。'));ui.b.textContent='開始小考';ui.b.disabled=false;r?.();return;}
  const [description,cn,ic]=exhibits[id];
  const observe=C('Look closely.',inspected?cn:'先仔細觀察這件展品。',ic,()=>{
   inspected=true;paint();body.querySelector('.workday-inspect')?.focus();voice?.(description);
  });observe.classList.add('workday-inspect');press(observe,inspected);body.append(observe);
  if(inspected&&id===3&&!curator){
   const ask=C(setAside?extras[1]:extras[0],setAside?'請館員一同查閱紀錄。':'沒有符合的卡，先把物件留待確認。','▤',()=>{
    if(setAside){curator=true;voice?.(extras[1]);}else{setAside=true;voice?.(extras[0]);}
    paint();
   });body.append(ask);
  }
  if(inspected&&(id!==3||curator)){
   const list=G('展品標籤'), order=id===3?[2,3,1]:[1,2,0];
   const cards=order.map(i=>{
    const [name,cn,icon]=labels[i],c=C(name,cn,icon,()=>{pick=i;cards.forEach((x,j)=>press(x,i===order[j]));ui.b.disabled=false;ui.status.textContent='';voice?.(name);});
    press(c,pick===i);list.append(c);return c;
   });body.append(list);
  }
  ui.b.textContent='貼上這張標籤';ui.b.disabled=!inspected||pick<0;r?.();
 }
 paint();
}
export function mountBatch12Challenge(host,{kind,onDone,onPreview,onRender}){
 const make={'snow-before':home,'lost-lighthouse':harbor,'mixed-up-museum':displays}[kind];if(!make)throw Error('Unknown workday');
 const root=frame(host,kind);let closed=false;
 make(root,()=>{if(closed)return;closed=true;root.querySelectorAll('button').forEach(b=>b.disabled=true);onDone();},onPreview,onRender);
 return ()=>{closed=true;root.remove();};
}

