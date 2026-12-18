const E=(t,c='',v)=>{const x=document.createElement(t);if(c)x.className=c;if(v!==undefined)x.textContent=v;return x};
const Z=(t,c,v)=>E(t,c+' magic-zh',v);
const B=(v,c,f)=>{const x=E('button',c,v);x.type='button';x.addEventListener('click',f);return x};
const G=(label,c='outing-grid')=>{const g=E('div',c);g.setAttribute('role','group');g.setAttribute('aria-label',label);return g};
const P=(x,p)=>x.setAttribute('aria-pressed',String(p));
const card=(en,cn,icon,f)=>{
 const button=B('','outing-card',f),group=E('span','outing-label'),label=E('b','',en),mark=E('i','outing-icon',icon);
 label.lang='en';mark.setAttribute('aria-hidden','true');group.append(label,Z('small','',cn));button.append(mark,group);return button;
};
const names={
 'underwater-world':['海底世界','和朋友一起找到安全的繞路','≈'],
 'snow-after':['下雪後的小鎮','標出結冰處，探訪鄰居','❄'],
 'palace-friend':['宮殿裡的新朋友','讓客人自在，給朋友一點時間','✿']
};
const rescue=[
 ['Look at the loose knot.','先看看鬆鬆的舊繩結','⌁'],
 ['Abby unties the old rope.','艾比解開舊繩，龍蝦先保持不動','↔'],
 ['Find the three white stones.','找出三顆白石頭','○'],
 ['Take a detour around the kelp.','沿白石繞過海帶','↷'],
 ['Call for the dolphin’s help.','水流強，先向海豚求助','≈'],
 ['Stay close to the dolphin.','等入口打開，再跟緊海豚','◇'],
 ['Choose a fallen coral piece.','選貝殼碗裡已掉落的魔法珊瑚','✦'],
 ['Break off living coral.','折一塊活珊瑚','✘'],
 ['Swim into the strong current.','各自游進強水流','≈']
];
const snow=[
 ['Mark the icy bridge.','請大人標出結冰的橋入口','⚑'],
 ['Take the cleared stone road.','跟大人走清好的石板路','↷'],
 ['Cross the icy bridge.','直接走結冰的橋','≈'],
 ['Knock and wait.','敲門後等鄰居回應','⌂'],
 ['Bring soup and water.','帶給鄰居熱湯和水','◒'],
 ['Play on the flat field.','去遠離橋和屋頂的平坦雪地','◇'],
 ['Play near the icy bridge.','在結冰的橋旁玩','≈'],
 ['Build a snowman together.','一起堆雪人','❄'],
 ['Slow down on the slush.','遇到融雪泥，就慢慢走','↘'],
];
const palace=[
 ['Welcome. I’m Alice.','歡迎，我是 Alice。','⌂'],
 ['Wait and listen.','等朋友說完、好好聽','◌'],
 ['Help pick up the napkin.','一起撿起掉落的餐巾','▤'],
 ['Tell her she got it wrong.','直接說她做錯了','✕'],
 ['Hello! Let me introduce my friends.','你好！我來介紹我的朋友。','✦'],
 ['You must bow before you come in.','你一定要行禮才能進來。','✕'],
 ['Offer some fruit.','給客人一些水果','●'],
 ['Listen before you answer.','先聽對方說完再回答','◌'],
 ['Thank you for coming.','謝謝你來玩。','✿']
];
export const batch15Kinds=Object.freeze(Object.keys(names));
export const batch15Audio=Object.freeze({
 'underwater-world':rescue.map(x=>x[0]),'snow-after':snow.map(x=>x[0]),'palace-friend':palace.map(x=>x[0])
});
function shell(host,kind){
 const root=E('section','outing outing--'+kind),head=E('div','outing-head'),[a,b,c]=names[kind],badge=E('i','outing-mark',c);badge.setAttribute('aria-hidden','true');
 head.append(badge,Z('strong','',a),Z('small','',b));root.append(head);host.replaceChildren(root);return root;
}
function foot(root,go,restart){
 const row=E('div','outing-foot'),s=Z('span','outing-status','');s.setAttribute('role','status');s.setAttribute('aria-live','polite');
 const b=B('確認','magic-next outing-next magic-zh',go);row.append(s,B('重來','outing-quiet magic-zh',restart),b);root.append(row);return {s,b};
}
const msg=(ui,s,r)=>{ui.s.textContent=s;r?.();};
function reef(root,done,play,r){
 let phase=0,knot=false,unbound=false,asked=false,pick=-1;const stones=new Set();
 const panel=E('div','outing-body');root.append(panel);
 const ui=foot(root,()=>{
  if(phase===0&&unbound){phase=1;paint();return;}
  if(phase===1&&stones.size===3){phase=2;paint();play?.(rescue[3][0]);return;}
  if(phase===2){
   if(pick!==5){msg(ui,'水流很強。先求助、等入口打開，再跟海豚一起走。',r);return;}
   phase=3;pick=-1;paint();return;
  }
  if(phase===3){
   if(pick!==6){msg(ui,'貝殼碗裡有自然掉落的魔法碎片，不必折活珊瑚。',r);return;}
   phase=4;paint();return;
  }
  if(phase===4)done();
 },()=>{phase=0;knot=unbound=asked=false;pick=-1;stones.clear();paint();});
 function paint(){
  panel.replaceChildren();ui.s.textContent='';
  const sea=E('div','outing-sea');sea.dataset.phase=String(phase);sea.dataset.free=String(unbound);sea.setAttribute('aria-hidden','true');
  sea.innerHTML='<svg viewBox="0 0 440 105" preserveAspectRatio="xMidYMid meet"><path class="bed" d="M0 93 Q125 69 245 94 T440 86V105H0Z"/><path class="cape" d="M230 100 Q223 68 250 35 M260 100 Q253 61 267 51 M285 100 Q275 75 310 42"/><path class="ocean-route" d="M37 81 Q148 28 234 76 T411 50"/><path class="claw" d="M51 64 L93 53 L117 35 L115 54 L144 49 L122 71 L89 74Z"/><path class="rope" d="M94 57 Q111 83 128 58 Q128 49 113 55Z"/><path class="whirl" d="M306 50 C355 21 392 64 345 73 C311 76 312 49 350 50 C371 53 358 63 341 62"/><path class="coral" d="M382 91 V61 M382 72 L369 58 M383 78 L406 61"/></svg>';
  panel.append(sea);
  if(phase===0){
   const list=G('解開龍蝦螯上的舊繩','outing-grid outing-two');
   const inspect=card(...rescue[0],()=>{knot=true;P(inspect,true);untie.disabled=false;play?.(rescue[0][0]);});
   const untie=card(...rescue[1],()=>{unbound=true;P(untie,true);ui.b.disabled=false;sea.dataset.free='true';play?.(rescue[1][0]);});
   P(inspect,knot);P(untie,unbound);untie.disabled=!knot;list.append(inspect,untie);
   panel.append(Z('p','outing-tip','故事裡 Abby 先觀察舊繩結，再慢慢解開。不要扯龍蝦的螯。'),list);
   ui.b.textContent='繼續找路';ui.b.disabled=!unbound;
  }else if(phase===1){
   const route=G('在海帶外找三顆白石頭');const tags=[['第一顆白石頭','○'],['第二顆白石頭','○'],['第三顆白石頭','○']];
   const count=Z('p','outing-tip','');
   tags.forEach(([name,sym],i)=>{
    const x=B(sym+' '+String(i+1),'outing-card outing-stone',()=>{
     if(stones.has(i))stones.delete(i);else stones.add(i);P(x,stones.has(i));update();
     if(stones.size===3)play?.(rescue[2][0]);
    });
    x.setAttribute('aria-label',name);P(x,stones.has(i));route.append(x);
   });
   function update(){count.textContent='找到 '+stones.size+'／3 顆白石頭。大家留在一起，海馬也跟上。';ui.b.disabled=stones.size!==3;}
   panel.append(count,route);ui.b.textContent='繞過海帶';update();
  }else if(phase===2){
   const ask=card(...rescue[4],()=>{asked=true;P(ask,true);opts.forEach(x=>x.disabled=false);play?.(rescue[4][0]);});
   P(ask,asked);const list=G('水流很強時怎麼做','outing-grid outing-two');
   const opts=[8,5].map(i=>{const x=card(...rescue[i],()=>{pick=i;opts.forEach((y,j)=>P(y,i===[8,5][j]));ui.b.disabled=false;ui.s.textContent='';play?.(rescue[i][0]);});P(x,pick===i);x.disabled=!asked;list.append(x);return x;});
   panel.append(Z('p','outing-tip','水流推著泡泡。先停在一起，再問海豚。'),ask,list);ui.b.textContent='確認通過方式';ui.b.disabled=pick<0;
  }else if(phase===3){
   const list=G('找哪種魔法珊瑚','outing-grid outing-two');
   const opts=[7,6].map(i=>{const x=card(...rescue[i],()=>{pick=i;opts.forEach((y,j)=>P(y,i===[7,6][j]));ui.b.disabled=false;ui.s.textContent='';play?.(rescue[i][0]);});P(x,pick===i);list.append(x);return x;});
   panel.append(Z('p','outing-tip','海豚帶到海床。貝殼碗裡存放的是已經掉落的魔法珊瑚。'),list);ui.b.textContent='修好項鍊';ui.b.disabled=pick<0;
  }else{panel.append(Z('p','outing-tip','Abby 用海豚照看的舊藏修好項鍊，也把失色的舊碎片包好。'));ui.b.textContent='開始小考';ui.b.disabled=false;}
  r?.();
 }
 paint();
}
function snowTown(root,done,play,r){
 let phase=0,marked=false,path=-1,knocked=false,brought=false,field=-1,rolled=false,slow=false;
 const panel=E('div','outing-body');root.append(panel);
 const ui=foot(root,()=>{
  if(phase===0){
   if(path!==1){msg(ui,'冰橋已標記暫不通行。走清好的石板路，和大人一起。',r);return;}
   phase=1;paint();return;
  }
  if(phase===1&&brought){phase=2;paint();return;}
  if(phase===2){
   if(field!==5){msg(ui,'玩雪地點要平坦，遠離冰橋和屋頂。',r);return;}
   phase=3;paint();return;
  }
  if(phase===3&&rolled&&slow){phase=4;paint();return;}
  if(phase===4)done();
 },()=>{phase=0;marked=knocked=brought=rolled=slow=false;path=field=-1;paint();});
 function paint(){
  panel.replaceChildren();ui.s.textContent='';
  const map=E('div','outing-snow');map.dataset.marked=String(marked);map.dataset.phase=String(phase);map.dataset.rolled=String(rolled);map.setAttribute('aria-hidden','true');
  map.innerHTML='<svg viewBox="0 0 440 105"><path class="long-route" d="M37 85 Q93 108 175 83 T377 80"/><path class="short-route" d="M37 85 Q114 45 192 51 T377 80"/><path class="roof" d="M315 68 V44 L352 20 L394 44 V73Z"/><path class="ice" d="M148 50 L196 39 L246 58 L204 70Z"/><path class="sign" d="M171 61 V36 L191 28 L208 36 L191 45 L171 36"/><circle class="snowman" cx="263" cy="86" r="12"/><circle class="snowman" cx="263" cy="68" r="8"/></svg>';
  panel.append(map);
  if(phase===0){
   const mark=card(...snow[0],()=>{marked=true;map.dataset.marked='true';P(mark,true);routes.forEach(x=>x.disabled=false);play?.(snow[0][0]);});
   P(mark,marked);const grid=G('選擇安全路線','outing-grid outing-two');
   const routes=[2,1].map(i=>{const x=card(...snow[i],()=>{path=i;routes.forEach((y,j)=>P(y,i===[2,1][j]));ui.b.disabled=false;ui.s.textContent='';play?.(snow[i][0]);});P(x,path===i);x.disabled=!marked;grid.append(x);return x;});
   panel.append(Z('p','outing-tip','大人已清理台階。標出冰橋後，再選探訪鄰居的路。'),mark,grid);ui.b.textContent='走這條路';ui.b.disabled=path<0;
  }else if(phase===1){
   const options=G('探訪鄰居','outing-grid outing-two');
   const knock=card(...snow[3],()=>{knocked=true;P(knock,true);share.disabled=false;play?.(snow[3][0]);});
   const share=card(...snow[4],()=>{brought=true;P(share,true);ui.b.disabled=false;play?.(snow[4][0]);});
   P(knock,knocked);P(share,brought);share.disabled=!knocked;options.append(knock,share);panel.append(Z('p','outing-tip','到年長鄰居家，先敲一敲門。'),options);ui.b.textContent='出發玩雪';ui.b.disabled=!brought;
  }else if(phase===2){
   const grid=G('選安全的玩雪區','outing-grid outing-two');
   const routes=[5,6].map(i=>{const x=card(...snow[i],()=>{field=i;routes.forEach((y,j)=>P(y,i===[5,6][j]));ui.b.disabled=false;ui.s.textContent='';play?.(snow[i][0]);});P(x,field===i);grid.append(x);return x;});
   panel.append(Z('p','outing-tip','大人會選一塊安全雪地。哪一塊適合玩？'),grid);ui.b.textContent='選這個遊戲區';ui.b.disabled=field<0;
  }else if(phase===3){
   const grid=G('一起玩雪並注意回程','outing-grid outing-two');
   const make=card(...snow[7],()=>{rolled=true;P(make,true);walk.disabled=false;map.dataset.rolled='true';play?.(snow[7][0]);});
   const walk=card(...snow[8],()=>{slow=true;P(walk,true);ui.b.disabled=false;play?.(snow[8][0]);});
   P(make,rolled);P(walk,slow);walk.disabled=!rolled;grid.append(make,walk);panel.append(Z('p','outing-tip','一起堆雪人。出太陽後，路上有濕濕的融雪。'),grid);ui.b.textContent='和大人回室內';ui.b.disabled=!(rolled&&slow);
  }else{panel.append(Z('p','outing-tip','大家帶食物看鄰居、安心玩雪；路況變了也知道慢下來。'));ui.b.textContent='開始小考';ui.b.disabled=false;}
  r?.();
 }
 paint();
}
function welcome(root,done,play,r){
 let phase=0,wait=false,pick=-1,fruit=false,listen=false;
 const panel=E('div','outing-body');root.append(panel);
 const ui=foot(root,()=>{
  if(phase===0&&wait){phase=1;pick=-1;paint();return;}
  if(phase===1){
   if(pick!==2){msg(ui,'餐巾掉了而已，可以一起撿起來。沒有人生氣。',r);return;}
   phase=2;pick=-1;paint();return;
  }
  if(phase===2){
   if(pick!==4&&pick!==0){msg(ui,'禮貌是讓人自在，不是要求客人先做一個動作。',r);return;}
   phase=3;pick=-1;paint();return;
  }
  if(phase===3&&fruit&&listen){phase=4;paint();play?.(palace[8][0]);return;}
  if(phase===4)done();
 },()=>{phase=0;wait=fruit=listen=false;pick=-1;paint();});
 function paint(){
  panel.replaceChildren();ui.s.textContent='';
  const hall=E('div','outing-palace');hall.dataset.phase=String(phase);hall.dataset.fruit=String(fruit);hall.setAttribute('aria-hidden','true');
  hall.innerHTML='<svg viewBox="0 0 440 105"><path class="arch" d="M30 103 V50 Q85 4 140 50 V103 M300 103 V50 Q355 4 410 50 V103"/><path class="table" d="M152 76 H290 V103H152 Z"/><path class="napkin" d="M191 66 L206 49 L221 66 Z"/><circle class="fruit" cx="255" cy="66" r="10"/><path class="pinwheel" d="M342 78 V42 M342 42 L333 24 Q349 27 342 42 L360 37 Q352 53 342 42 L349 61 Q332 58 342 42"/></svg>';
  panel.append(hall);
  if(phase===0){
   const b=card(...palace[1],()=>{wait=true;P(b,true);ui.b.disabled=false;play?.(palace[1][0]);});P(b,wait);
   panel.append(Z('p','outing-tip','Alice 擔心做錯就停住了。瑜瑜等她一下，Ella 微笑。'),b);ui.b.textContent='陪 Alice 練習';ui.b.disabled=!wait;
  }else if(phase===1||phase===2){
   const ids=phase===1?[3,2]:[4,5,0];const grid=G(phase===1?'餐巾掉了，會怎麼辦？':'選一句歡迎','outing-grid '+(phase===1?'outing-two':''));
   const choices=ids.map(i=>{const x=card(...palace[i],()=>{pick=i;choices.forEach((y,j)=>P(y,i===ids[j]));ui.b.disabled=false;ui.s.textContent='';play?.(palace[i][0]);});P(x,pick===i);grid.append(x);return x;});
   panel.append(Z('p','outing-tip',phase===1?'一起擺桌時，Alice 不小心掉了一張餐巾。':'客人提早到了。試試自然打招呼，也把朋友介紹給客人。'),grid);
   ui.b.textContent='做這一步';ui.b.disabled=pick<0;
  }else if(phase===3){
   const grid=G('照顧真正的客人','outing-grid outing-two');
   const a=card(...palace[6],()=>{fruit=!fruit;P(a,fruit);hall.dataset.fruit=String(fruit);ui.b.disabled=!(fruit&&listen);play?.(palace[6][0]);});
   const b=card(...palace[7],()=>{listen=!listen;P(b,listen);ui.b.disabled=!(fruit&&listen);play?.(palace[7][0]);});
   P(a,fruit);P(b,listen);grid.append(a,b);panel.append(Z('p','outing-tip','用兩個小動作，讓來訪的朋友覺得自在。'),grid);ui.b.textContent='完成招待';ui.b.disabled=!(fruit&&listen);
  }else{panel.append(Z('p','outing-tip','Ella 謝謝 Alice 讓大家覺得受歡迎，拿出以前的風車一起玩。'));ui.b.textContent='開始小考';ui.b.disabled=false;}
  r?.();
 }
 paint();
}
export function mountBatch15Challenge(host,{kind,onDone,onPreview,onRender}){
 const make={'underwater-world':reef,'snow-after':snowTown,'palace-friend':welcome}[kind];if(!make)throw new Error('Unknown outing');
 const root=shell(host,kind);let closed=false;make(root,()=>{if(closed)return;closed=true;root.querySelectorAll('button').forEach(x=>x.disabled=true);onDone();},onPreview,onRender);
 return ()=>{closed=true;root.remove();};
}

