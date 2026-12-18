const E=(t,c='',v)=>{const n=document.createElement(t);if(c)n.className=c;if(v!==undefined)n.textContent=v;return n};
const ch=(t,c,v)=>E(t,c+' magic-zh',v);
const en=(t,c,v)=>{const x=E(t,c,v);x.lang='en';return x};
const B=(label,cls,fn)=>{const x=E('button',cls,label);x.type='button';x.addEventListener('click',fn);return x};
const active=(x,v)=>x.setAttribute('aria-pressed',String(v));
const grouped=(cn,c='folio-grid')=>{const x=E('div',c);x.setAttribute('role','group');x.setAttribute('aria-label',cn);return x};
const tile=(eng,chn,icon,act)=>{
 const x=B('','folio-tile',act),box=E('span','folio-label');
 if(icon){const mark=E('i','folio-glyph',icon);mark.setAttribute('aria-hidden','true');x.append(mark);}
 box.append(en('b','',eng),ch('small','',chn));x.append(box);return x;
};
const title={
 'star-library':['星星圖書館','讀慢一點，才看得見線索','✦'],
 market:['魔法市集','問清楚，再交易','▥'],
 'magic-ball':['魔法球球場','看一看、等一等、再傳球','◉']
};
const pages=[
 ['The fox wants to cross the stream.','狐狸想要過溪。','≋'],
 ['A stone bridge is nearby.','附近有一座石橋。','⌒'],
 ['The fox crosses the bridge.','狐狸走過石橋。','◇']
];
const evidence=[
 ['The stone bridge.','石橋','⌒'],['A turn of the page.','翻了一頁','▥'],['The book cover alone.','只看封面','▣']
];
const fruit=[
 ['Three apples.','三顆蘋果','● ● ●','apple',3],
 ['Two apples.','兩顆蘋果','● ●','apple',2],
 ['Three strawberries.','三顆草莓','♥ ♥ ♥','berry',3]
];
const rules=[
 ['Look, wait, then pass.','先看、等一下、再傳球。','◉',1],
 ['Call to the ball all at once.','大家同時對球喊話。','✦',0],
 ['Pass before your friend is ready.','朋友還沒準備好就先傳。','↗',0]
];
const beats=[['Look at your friend.','先看向夥伴','◎'],['Wait for your friend.','等夥伴準備好','Ⅱ'],['Pass the ball.','傳球','↗']];
export const batch11Kinds=Object.freeze(Object.keys(title));
export const batch11Audio=Object.freeze({
 'star-library':[...pages.map(x=>x[0]),...evidence.map(x=>x[0]),'The bridge was a clue.'],
 market:[...fruit.map(x=>x[0]),'Which basket did you choose?','Please check the old order.','We agree on this price card.','Pay the agreed price.'],
 'magic-ball':[...rules.map(x=>x[0]),...beats.map(x=>x[0]),'Look before passing.','The ball went through the low hoop.'],
});
function rootOf(host,kind){
 const root=E('section','folio folio--'+kind),hdr=E('div','folio-head'),[chapter,story,mark]=title[kind],i=E('i','folio-mark',mark);i.setAttribute('aria-hidden','true');
 hdr.append(i,ch('strong','',chapter),ch('small','',story));root.append(hdr);host.replaceChildren(root);return root;
}
function foot(root,go,restart){
 const row=E('div','folio-foot'),status=ch('span','folio-status','');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const reset=B('重來','folio-soft magic-zh',restart),next=B('確認','magic-next folio-go magic-zh',go);row.append(status,reset,next);root.append(row);return {status,next};
}
const show=(ui,s,render)=>{ui.status.textContent=s;render?.();};
function library(root,done,speak,render){
 let phase=0,index=0,choice=-1,recited=0;const history=[];
 const body=E('div','folio-body');root.append(body);
 const ui=foot(root,()=>{
  if(phase===0){
   if(index<2){index++;paint();return;}
   phase=1;paint();return;
  }
  if(phase===1){
   if(history.join(',')!=='0,1,2'){show(ui,'想想狐狸先想做什麼、接著看到什麼、最後怎麼過去。',render);return;}
   phase=2;paint();return;
  }
  if(phase===2){
   if(choice!==0){show(ui,'選故事裡讓狐狸安全過溪的線索。',render);return;}
   phase=3;paint();speak?.('The bridge was a clue.');return;
  }
  if(phase===3&&recited===3)done();
 },()=>{phase=index=recited=0;choice=-1;history.length=0;paint();});
 function paint(){
  body.replaceChildren();ui.status.textContent='';
  const scene=E('div','folio-book');scene.dataset.phase=String(phase);scene.setAttribute('aria-hidden','true');
  scene.innerHTML='<svg viewBox="0 0 440 96"><path class="river" d="M175 -5 Q142 36 169 100 H300 Q266 47 303 -5 Z"/><path class="bridge" d="M124 63 Q222 6 332 57 L334 76 Q219 32 125 80Z"/><circle class="cross" cx="'+[125,179,317,317][phase]+'" cy="44" r="12"/><path class="spark" d="M379 14 L383 30 L399 34 L383 39 L379 57 L374 39 L358 34 L374 30Z"/></svg>';
  body.append(scene);
  if(phase===0){
   const [name,cn,mark]=pages[index],line=tile(name,cn,mark,()=>speak?.(name));line.setAttribute('aria-label',name+'，點一下重聽。');line.disabled=!speak;
   body.append(ch('p','folio-tip','翻一頁，讀一句。第 '+(index+1)+'／3 張線索。'),line);ui.next.textContent=index<2?'讀下一頁':'把線索排起來';ui.next.disabled=false;
  }else if(phase===1){
   const chain=grouped('目前排列','folio-timeline'),grid=grouped('選擇線索出現順序');
   const cards=[2,0,1].map(i=>{const [name,cn,mark]=pages[i];
    const x=tile(name,cn,mark,()=>{const at=history.indexOf(i);if(at>=0)history.splice(at,1);else history.push(i);refresh();speak?.(name);});grid.append(x);return [i,x];
   });
   function refresh(){
    chain.replaceChildren();for(let i=0;i<3;i++)chain.append(ch('i','',history[i]===undefined?String(i+1):(i+1)+' '+pages[history[i]][1]));
    cards.forEach(([i,x])=>active(x,history.includes(i)));ui.next.disabled=history.length!==3;ui.status.textContent='';render?.();
   }
   body.append(chain,ch('p','folio-tip','照出現的順序點三張，重點一次可拿回。'),grid);ui.next.textContent='確認故事順序';refresh();
  }else if(phase===2){
   const list=grouped('選擇證據'),cards=evidence.map(([name,cn,icon],i)=>{
    const x=tile(name,cn,icon,()=>{choice=i;cards.forEach((z,j)=>active(z,i===j));ui.next.disabled=false;ui.status.textContent='';speak?.(name);});
    active(x,i===choice);list.append(x);return x;
   });
   body.append(ch('p','folio-tip','哪一個線索支持狐狸能安全過溪？'),list);ui.next.textContent='指出證據';ui.next.disabled=choice<0;
  }else{
   const nextLine=tile('Tell the story in your own words.','點下一張，照著三張卡重說一次。','✦',()=>{
    if(recited>=3)return;
    speak?.(pages[recited][0]);recited++;meter.textContent=recited+'／3';ui.next.disabled=recited!==3;
    if(recited===3){nextLine.disabled=true;ui.next.focus();}
   });
   const meter=ch('b','folio-record',recited+'／3');body.append(nextLine,meter);ui.next.textContent='開始小考';ui.next.disabled=recited!==3;
  }
  render?.();
 }
 paint();
}
function bazaar(root,done,speak,render){
 let phase=0,asked=false,reviewed=false,pick=-1,paid=false;const body=E('div','folio-body');root.append(body);
 const ui=foot(root,()=>{
  if(phase===0){if(!(asked&&reviewed))return;phase=1;paint();return;}
  if(phase===1){
   if(pick!==0){show(ui,'先比水果是什麼，再數數量。只有三顆蘋果符合兩張線索。',render);return;}
   phase=2;paint();speak?.('We agree on this price card.');return;
  }
  if(phase===2&&paid)done();
 },()=>{phase=0;asked=reviewed=paid=false;pick=-1;paint();});
 function paint(){
  body.replaceChildren();ui.status.textContent='';
  const hall=E('div','folio-stall');hall.dataset.phase=String(phase);hall.setAttribute('aria-hidden','true');
  hall.innerHTML='<svg viewBox="0 0 440 90"><path class="awning" d="M30 24 L410 24 L384 50 H55Z"/><path class="table" d="M60 60 H378 V90H60 Z"/><circle cx="176" cy="56" r="8"/><circle cx="195" cy="54" r="8"/><circle cx="212" cy="56" r="8"/><path class="card" d="M283 40 H329 V68 H283Z"/></svg>';
  body.append(hall);
  if(phase===0){
   const calls=grouped('詢問顧客和店員','folio-grid folio-two');
   const ask=tile('Which basket did you choose?','先問顧客選的是哪一籃。','◇',()=>{asked=true;refresh();speak?.('Which basket did you choose?');});
   const review=tile('Please check the old order.','再和店員對照舊訂單。','▤',()=>{reviewed=true;refresh();speak?.('Please check the old order.');});
   const notes=ch('p','folio-tip','');
   function refresh(){active(ask,asked);active(review,reviewed);review.disabled=!asked;ui.next.disabled=!(asked&&reviewed);
    notes.textContent=reviewed?'舊訂單：蘋果的圖片，數量是三顆。':asked?'顧客指向蘋果籃；還要向店員核對數量。':'價卡被風吹走了。先別付錢。';render?.();}
   calls.append(ask,review);body.append(calls,notes);ui.next.textContent='比對價卡';refresh();
  } else if(phase===1){
   const list=grouped('選擇價卡'),cards=fruit.map(([name,cn,size,kind],i)=>{
    const x=tile(name,cn,size,()=>{pick=i;cards.forEach((y,j)=>active(y,j===i));ui.next.disabled=false;ui.status.textContent='';speak?.(name);});x.dataset.produce=kind;active(x,pick===i);list.append(x);return x;
   });
   body.append(ch('p','folio-tip','兩種水果都可能是紅色。跟舊訂單比水果種類和數量。這裡的數量是遊戲練習。'),list);
   ui.next.textContent='確認這張價卡';ui.next.disabled=pick<0;
  } else {
   const pay=tile('Pay the agreed price.','顧客與店員都確認同張價卡，再付款。','▣',()=>{paid=true;active(pay,true);ui.next.disabled=false;hall.dataset.paid='true';speak?.('Pay the agreed price.');});
   active(pay,paid);body.append(ch('p','folio-tip','雙方同意同一張卡，還回正確的攤位。'),pay);ui.next.textContent='開始小考';ui.next.disabled=!paid;
  }
  render?.();
 }
 paint();
}
function ball(root,done,speak,render){
 let phase=0,rule=-1,side=0,pass=0,action=0,miss=false;
 const body=E('div','folio-body');root.append(body);
 const ui=foot(root,()=>{
  if(phase===0){if(rule!==0){show(ui,'球要等到大家同意一種簡單的傳法，再開始。',render);return;}phase=1;paint();return;}
  if(phase===1&&pass===3){phase=2;paint();speak?.('The ball went through the low hoop.');return;}
  if(phase===2)done();
 },()=>{phase=side=pass=action=0;rule=-1;miss=false;paint();});
 function paint(){
  body.replaceChildren();ui.status.textContent='';
  const rooftop=E('div','folio-court');rooftop.dataset.side=String(side);rooftop.dataset.miss=String(miss);rooftop.setAttribute('aria-hidden','true');
  rooftop.innerHTML='<svg viewBox="0 0 440 100"><path class="court" d="M18 79 H419 L398 98 H37Z"/><circle cx="66" cy="61" r="14"/><circle cx="210" cy="61" r="14"/><path class="pad" d="M330 82 Q365 69 423 82 V96 H330Z"/><ellipse class="hoop" cx="381" cy="57" rx="19" ry="8"/></svg>';
  const pawn=E('b','folio-ball','●');pawn.style.left=[15,48,31,86][side]+'%';rooftop.append(pawn);body.append(rooftop);
  if(phase===0){
   const list=grouped('選擇共同的遊戲規則'),cards=rules.map(([name,cn,icon],i)=>{
    const x=tile(name,cn,icon,()=>{rule=i;cards.forEach((y,j)=>active(y,i===j));ui.next.disabled=false;ui.status.textContent='';speak?.(name);});
    active(x,rule===i);list.append(x);return x;
   });
   body.append(ch('p','folio-tip','本來大家同時喊，球不知道往哪走。先一起選一條規則。'),list);ui.next.textContent='同意這條規則';ui.next.disabled=rule<0;
  }else if(phase===1){
   const list=grouped('傳球三動作');
   const labels=[['Mira → Gail','第一傳：Mira 傳給瑜瑜'],['Gail → Mira','第二傳：瑜瑜把球傳回 Mira'],['Ball → low hoop','最後一傳：把球傳進低框']];
   const title=ch('p','folio-tip',pass<3?labels[pass][1]:'球進了低框，下面還留著軟墊。');
   const status=ch('p','folio-tip',miss?'太快了。球回到你這邊，先看、等，再傳。':'先看、等，再傳；不計時。');
   beats.forEach(([name,cn,icon],i)=>{
    const x=tile(name,cn,icon,()=>{
     if(pass>=3)return;
     if(i===0){action=1;miss=false;}
     else if(i===1&&action===1){action=2;miss=false;}
     else if(i===2&&action===2){pass++;side=pass;action=0;miss=false;}
     else {miss=true;action=0;speak?.('Look before passing.');paint();return;}
     paint();body.querySelectorAll('.folio-ball-beat')[i]?.focus();speak?.(name);
    });
    x.classList.add('folio-ball-beat');active(x,i<action);x.disabled=pass===3;list.append(x);
   });
   body.append(title,list,status);ui.next.textContent='完成傳球';ui.next.disabled=pass!==3;
  }else{
   body.append(ch('p','folio-tip','大家一起看、等、傳，魔法球才找到低框。'));ui.next.textContent='開始小考';ui.next.disabled=false;
  }
  render?.();
 }
 paint();
}
export function mountBatch11Challenge(host,{kind,onDone,onPreview,onRender}){
 const stage={'star-library':library,market:bazaar,'magic-ball':ball}[kind];if(!stage)throw new Error('Unknown quest game');
 const root=rootOf(host,kind);let closed=false;
 stage(root,()=>{if(closed)return;closed=true;root.querySelectorAll('button').forEach(x=>x.disabled=true);onDone();},onPreview,onRender);
 return ()=>{closed=true;root.remove();};
}

