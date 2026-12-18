const E=(t,c='',v)=>{const x=document.createElement(t);if(c)x.className=c;if(v!==undefined)x.textContent=v;return x};
const Z=(t,c,v)=>E(t,c+' magic-zh',v);
const B=(v,c,f)=>{const x=E('button',c,v);x.type='button';x.addEventListener('click',f);return x};
const P=(x,v)=>x.setAttribute('aria-pressed',String(v));
const G=(l,c='stagecraft-grid')=>{const x=E('div',c);x.setAttribute('role','group');x.setAttribute('aria-label',l);return x};
const C=(en,cn,ic,f)=>{const b=B('','stagecraft-card',f),i=E('i','stagecraft-icon',ic),label=E('span','stagecraft-label'),text=E('b','',en);text.lang='en';i.setAttribute('aria-hidden','true');label.append(text,Z('small','',cn));b.append(i,label);return b;};
const names={
 'christmas-gifts':['公主的聖誕禮物','先聽孩子選，再包禮物','✦'],
 'opera-house':['神秘歌劇院','修衣、買票、試一首歌','♫'],
 'animal-sports-week':['動物運動會','五天五個運動，輪流合作','⚑']
};
const dolls=[
 ['Snake','蛇玩偶','⌁'],['Hippo','河馬玩偶','●'],['Koala','無尾熊玩偶','◎'],['Two little mice','一對小老鼠','••']
];
const wishes=[
 ['I would like the snake.','我想選蛇玩偶。',0],
 ['I would like the hippo.','我想選河馬玩偶。',1],
 ['I would like the koala.','我想選無尾熊玩偶。',2],
 ['I would like the two little mice.','我想選那一對小老鼠。',3]
];
const giftExtras=['Ask the child to choose.','Write the child’s name on a card.','Tie a red ribbon.'];
const opera=[
 ['Ask the worker first.','先問工作人員可不可以拿','?'],
 ['Wash the costume.','洗淨並晾乾','≈'],
 ['Mend the torn hem.','請工作人員幫忙補下襬','⌁'],
 ['Choose the dress.','Vivi 選洋裝演她想像的角色','◇'],
 ['One dollar.','一元練習代幣','●'],
 ['A two-dollar balcony ticket.','兩美元的樓座票','▤'],
 ['Start with one song.','從練一首歌開始','♫'],
 ['Join the children’s singing group.','到兒童歌唱小組練習','✦']
];
const schedule=[
 ['Monday','週一','Baseball','棒球','▱'],
 ['Tuesday','週二','Basketball','籃球','◉'],
 ['Wednesday','週三','Soccer','足球','●'],
 ['Thursday','週四','Flag football','拔旗美式足球','⚑'],
 ['Friday','週五','Swimming','游泳','≈']
];
const tactics=[
 ['Pass to Otter.','把球傳給更靠近籃框的 Otter','↗'],
 ['Keep the ball.','自己一直拿著球','●'],
 ['Hold the finish card with the coach.','在淺水區旁和教練一起拿終點卡','▤'],
 ['Swim across before you are ready.','還沒準備好就游過泳池','≈']
];
export const batch16Kinds=Object.freeze(Object.keys(names));
export const batch16Audio=Object.freeze({
 'christmas-gifts':[...dolls.map(x=>x[0]),...wishes.map(x=>x[0]),...giftExtras],
 'opera-house':opera.map(x=>x[0]),
 'animal-sports-week':[...schedule.flatMap(x=>[x[0],x[2]]),...tactics.map(x=>x[0])]
});
function shell(host,kind){
 const root=E('section','stagecraft stagecraft--'+kind),h=E('div','stagecraft-head'),[a,b,c]=names[kind],i=E('i','stagecraft-mark',c);i.setAttribute('aria-hidden','true');h.append(i,Z('strong','',a),Z('small','',b));root.append(h);host.replaceChildren(root);return root;
}
function foot(root,go,reset){
 const row=E('div','stagecraft-foot'),s=Z('span','stagecraft-status','');s.setAttribute('role','status');s.setAttribute('aria-live','polite');
 const b=B('確認','magic-next stagecraft-next magic-zh',go);row.append(s,B('重來','stagecraft-quiet magic-zh',reset),b);root.append(row);return {s,b};
}
const msg=(ui,s,r)=>{ui.s.textContent=s;r?.();};
function gifts(root,done,say,r){
 let phase=0,guest=0,asked=false,doll=-1,name=false,ribbon=false;
 const panel=E('div','stagecraft-body');root.append(panel);
 const ui=foot(root,()=>{
  if(phase===0){phase=1;paint();say?.(giftExtras[0]);return;}
  if(phase===1){
   if(!asked||doll!==wishes[guest][2]){msg(ui,'不要替孩子猜。再聽一次對方自己選的玩偶。',r);return;}
   phase=2;paint();return;
  }
  if(phase===2&&name&&ribbon){
   guest++;asked=name=ribbon=false;doll=-1;phase=guest===wishes.length?3:1;paint();return;
  }
  if(phase===3)done();
 },()=>{phase=0;guest=0;asked=name=ribbon=false;doll=-1;paint();});
 function paint(){
  panel.replaceChildren();ui.s.textContent='';
  const shelf=E('div','stagecraft-gifts');shelf.dataset.phase=String(phase);shelf.dataset.ribbon=String(ribbon);
  shelf.setAttribute('aria-hidden','true');shelf.innerHTML='<svg viewBox="0 0 440 110"><path class="gift-shelf" d="M30 67 H411 M38 71 V103 M403 71 V103"/><path class="gift-box" d="M178 48 H265 V98 H178 Z M170 39 H273 V54 H170 Z"/><path class="gift-ribbon" d="M218 98 V39 M220 40 C195 37 193 12 219 29 C245 10 248 36 220 40 Z"/><path class="gift-cards" d="M50 70 L109 50 L120 69 L57 88 Z M318 74 L376 55 L389 73 L329 94Z"/></svg>';panel.append(shelf);
  if(phase===0){panel.append(Z('p','stagecraft-tip','風把沒有名字的喜好卡吹散了。不要猜，把架子改成讓孩子自己選。'));ui.b.textContent='開放挑禮物';ui.b.disabled=false;r?.();return;}
  if(phase===1){
   const order=wishes[guest],info=Z('p','stagecraft-tip','第 '+String(guest+1)+'／4 位孩子。按鈕可以重聽。');
   const t=C(...[giftExtras[0],'先聽對方想選什麼','◌'],()=>{
    asked=true;P(t,true);choices.forEach(x=>x.disabled=false);info.textContent=order[1];say?.(order[0]);
   });P(t,asked);if(asked)info.textContent=order[1];
   const list=G('把孩子選的玩偶放上包裝桌','stagecraft-grid stagecraft-two');
   const choices=dolls.map(([en,cn,ic],i)=>{const x=C(en,cn,ic,()=>{doll=i;choices.forEach((y,j)=>P(y,i===j));ui.s.textContent='';ui.b.disabled=false;say?.(en);});P(x,doll===i);x.disabled=!asked;list.append(x);return x;});
   panel.append(t,info,list);ui.b.textContent='確認孩子選擇';ui.b.disabled=doll<0;
  }else if(phase===2){
   const list=G('包裝這位孩子選的禮物','stagecraft-grid stagecraft-two');
   const tag=C(giftExtras[1],'選好後才寫上孩子姓名','▤',()=>{name=true;P(tag,true);tie.disabled=false;say?.(giftExtras[1]);});
   const tie=C(giftExtras[2],'綁上包裝紅緞帶','⌁',()=>{ribbon=true;P(tie,true);shelf.dataset.ribbon='true';ui.b.disabled=false;say?.(giftExtras[2]);});
   P(tag,name);P(tie,ribbon);tie.disabled=!name;list.append(tag,tie);panel.append(Z('p','stagecraft-tip',doll===3?'要把兩隻小老鼠包在一起。':'給孩子一份自己選的禮物。'),list);
   ui.b.textContent='交給這位孩子';ui.b.disabled=!(name&&ribbon);
  }else{panel.append(Z('p','stagecraft-tip','大家照自己選的動物收到禮物，名字也一一對上了。'));ui.b.textContent='開始小考';ui.b.disabled=false;}
  r?.();
 }
 paint();
}
function theater(root,done,say,r){
 let phase=0,asks=false,washed=false,mended=false,dress=false,paid=false,practice=false;const coins=new Set();
 const panel=E('div','stagecraft-body');root.append(panel);
 const ui=foot(root,()=>{
  if(phase===0&&asks&&washed&&mended&&dress){phase=1;paint();return;}
  if(phase===1&&paid){phase=2;paint();return;}
  if(phase===2&&practice)done();
 },()=>{phase=0;asks=washed=mended=dress=paid=practice=false;coins.clear();paint();});
 function paint(){
  panel.replaceChildren();ui.s.textContent='';
  const show=E('div','stagecraft-opera');show.dataset.phase=String(phase);show.dataset.mended=String(mended);show.setAttribute('aria-hidden','true');
  show.innerHTML='<svg viewBox="0 0 440 109"><path class="curtain" d="M9 8 H431 V26 H390 Q309 62 341 99 H100 Q137 62 52 26 H9Z"/><path class="dress" d="M202 30 L210 45 L232 45 L242 30 L236 57 L264 95 H183 L208 57Z"/><path class="hem" d="M183 94 H264"/><path class="ticket" d="M153 41 H280 V83 H155 Z M176 62 H252"/><path class="spot" d="M242 11 L290 93 H151 L208 11Z"/></svg>';panel.append(show);
  if(phase===0){
   const list=G('依序整理服裝','stagecraft-grid stagecraft-two');
   const handlers=[()=>{asks=true;},()=>{washed=true;},()=>{mended=true;},()=>{dress=true;}];
   const values=[asks,washed,mended,dress];
   for(let i=0;i<4;i++){
    const b=C(...opera[i],()=>{handlers[i]();paint();panel.querySelectorAll('.stagecraft-fix')[i]?.focus();say?.(opera[i][0]);});
    b.classList.add('stagecraft-fix');P(b,values[i]);b.disabled=i>0&&!values[i-1];list.append(b);
   }
   panel.append(Z('p','stagecraft-tip','先取得同意。和工作人員一起洗淨、修補，再選 Vivi 想穿的洋裝。'),list);ui.b.textContent='走到售票口';ui.b.disabled=!dress;
  }else if(phase===1){
   const till=G('從小錢包選出票價','stagecraft-grid stagecraft-two');
   const total=Z('p','stagecraft-tip','');
   const ticket=C(...opera[5],()=>{if(coins.size!==2)return;paid=true;P(ticket,true);ui.b.disabled=false;say?.(opera[5][0]);});
   const currency=[0,1].map(i=>{const c=C(...opera[4],()=>{
    if(paid)return;if(coins.has(i))coins.delete(i);else coins.add(i);refresh();say?.(opera[4][0]);
   });till.append(c);return c;});
   function refresh(){currency.forEach((x,j)=>{P(x,coins.has(j));x.disabled=paid;});ticket.disabled=coins.size!==2;P(ticket,paid);ui.b.disabled=!paid;total.textContent='折扣樓座票：2 美元。用兩枚練習代幣表示她攢下的兩美元：'+coins.size+'／2。';}
   panel.append(total,till,ticket);ui.b.textContent='進樓座看演出';refresh();
  }else{
   const group=C(...opera[7],()=>{practice=true;P(group,true);ui.b.disabled=false;say?.(opera[7][0]);});
   const first=C(...opera[6],()=>{practice=true;P(first,true);ui.b.disabled=false;say?.(opera[6][0]);});P(group,practice);P(first,practice);
   panel.append(Z('p','stagecraft-tip','散場掌聲響起。工作人員指給 Vivi 看兒童歌唱小組，她可以從一首歌開始。'),group,first);
   ui.b.textContent='開始小考';ui.b.disabled=!practice;
  }
  r?.();
 }
 paint();
}
function sport(root,done,say,r){
 let phase=0,chosen=-1,move=-1;const map=[null,null,null,null,null];
 const panel=E('div','stagecraft-body');root.append(panel);
 const ui=foot(root,()=>{
  if(phase===0){
   if(!map.every((x,i)=>i===x)){msg(ui,'對照故事的五個日子。周二籃球，周三足球，周四是拔旗美式足球。',r);return;}
   phase=1;move=-1;paint();return;
  }
  if(phase===1||phase===2){
   if(move!==(phase===1?0:2)){msg(ui,phase===1?'Otter 更靠近籃框，可以把球傳給她。':'Bear 還不能游過去，可以在教練身邊幫忙。',r);return;}
   phase++;move=-1;paint();return;
  }
  if(phase===3)done();
 },()=>{phase=0;chosen=move=-1;map.fill(null);paint();});
 function paint(){
  panel.replaceChildren();ui.s.textContent='';
  const board=E('div','stagecraft-sport');board.dataset.phase=String(phase);board.setAttribute('aria-hidden','true');
  board.innerHTML='<svg viewBox="0 0 440 110"><path class="sport-field" d="M24 75 Q207 61 418 73 L400 105 H39Z"/><path class="net" d="M287 49 H343 L331 70 H298 Z M358 77 V23 H317 V41H358"/><path class="lanes" d="M100 65 H358 V100 H103 Z M100 74 H357 M100 83 H358 M100 92 H358"/><circle class="ball" cx="90" cy="60" r="14"/><path class="win-flag" d="M235 95 V23 H300 L273 42 H235"/></svg>';
  panel.append(board);
  if(phase===0){
   const days=G('五天的運動會','stagecraft-grid stagecraft-five'),types=G('選擇運動項目','stagecraft-grid stagecraft-five');
   const shuffled=[2,4,1,0,3];
   const d=schedule.map(([day,cn],i)=>{
    const tile=C(day,cn,String(i+1),()=>{
     if(chosen===-1){d.forEach((x,j)=>P(x,j===i));d[i].dataset.last='true';say?.(day);return;}
     const old=map.indexOf(chosen);if(old>=0)map[old]=null;map[i]=chosen;chosen=-1;paint();panel.querySelectorAll('.stagecraft-day')[i]?.focus();say?.(day);
    });
    tile.classList.add('stagecraft-day');if(map[i]!==null)tile.append(Z('i','stagecraft-tag',schedule[map[i]][3]));days.append(tile);return tile;
   });
   const sports=shuffled.map(i=>{const [,,en,cn,ic]=schedule[i],t=C(en,cn,ic,()=>{chosen=chosen===i?-1:i;sports.forEach((x,j)=>P(x,chosen===shuffled[j]));say?.(en);ui.s.textContent='';});P(t,chosen===i);types.append(t);return t;});
   panel.append(Z('p','stagecraft-tip','先選運動，再放進故事裡的那一天。重新配對可改答案。'),types,days);
   ui.b.textContent='確認五天安排';ui.b.disabled=map.some(x=>x===null);
  }else if(phase===1||phase===2){
   const ids=phase===1?[1,0]:[2,3],list=G('選擇隊伍的下一步','stagecraft-grid stagecraft-two');
   const cards=ids.map(i=>{const b=C(...tactics[i],()=>{move=i;cards.forEach((x,j)=>P(x,i===ids[j]));ui.s.textContent='';ui.b.disabled=false;say?.(tactics[i][0]);});P(b,i===move);list.append(b);return b;});
   panel.append(Z('p','stagecraft-tip',phase===1?'籃球：Rabbit 拿球，但 Otter 更靠近籃框。':'游泳：Bear 還不會游過泳池，也能在教練身邊幫忙。'),list);
   ui.b.textContent=phase===1?'傳出這一球':'加入接力隊';ui.b.disabled=move<0;
  }else{panel.append(Z('p','stagecraft-tip','每人都有參與的方式。傳球給隊友，也讓還在練習的人有機會。'));ui.b.textContent='開始小考';ui.b.disabled=false;}
  r?.();
 }
 paint();
}
export function mountBatch16Challenge(host,{kind,onDone,onPreview,onRender}){
 const make={'christmas-gifts':gifts,'opera-house':theater,'animal-sports-week':sport}[kind];if(!make)throw new Error('Unknown sports or arts story');
 const root=shell(host,kind);let closed=false;
 make(root,()=>{if(closed)return;closed=true;root.querySelectorAll('button').forEach(x=>x.disabled=true);onDone();},onPreview,onRender);
 return ()=>{closed=true;root.remove();};
}

