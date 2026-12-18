const h=(tag,cl='',tx)=>{const x=document.createElement(tag);if(cl)x.className=cl;if(tx!==undefined)x.textContent=tx;return x;};
const z=(tag,cl,v)=>h(tag,cl+' magic-zh',v);
const btn=(tx,cl,fn)=>{const b=h('button',cl,tx);b.type='button';b.addEventListener('click',fn);return b;};
const pressed=(b,on)=>b.setAttribute('aria-pressed',String(on));
const group=(label,cl='week-grid')=>{const x=h('div',cl);x.setAttribute('role','group');x.setAttribute('aria-label',label);return x;};
const cmd=(en,cn,ic,act)=>{const b=btn('','week-card',act),mark=h('i','week-symbol',ic),label=h('span','week-label'),v=h('b','',en);mark.setAttribute('aria-hidden','true');v.lang='en';label.append(v,z('small','',cn));b.append(mark,label);return b;};
const titles={
 'science-homework':['Mira 的科學作業','自己觀察，寫自己的發現','⌕'],
 'picky-bear':['挑食熊 Jack','看一看、聞一聞，自己選','❋'],
 'princess-weekend':['公主喘息的假日','Ella 和瑜瑜的倫敦週末','◷']
};
const observations=[
 ['Look at the black dot.','看清楚桌面上的小黑點。','●','八隻腳會走：那是一隻蜘蛛。'],
 ['Watch the first thread.','看棚架旁拉起的第一條絲。','╱','細絲碰到架子，蜘蛛走到另一邊。'],
 ['Watch the web grow.','看看蜘蛛怎麼織網。','✳','交叉的線越來越多，蜘蛛從中央走到邊緣再回來。']
];
const record=[
 ['A little spider moves.','小蜘蛛在移動。','●'],
 ['A thin thread touches the shelf.','一條細絲碰到書架。','╱'],
 ['More threads make a web.','更多細絲交叉織成一張網。','✳']
];
const food=[
 ['Berries','莓果','●','Red and purple.','紅色和紫色。','They smell sweet.','有香甜的味道。','One small berry bite.','試吃一小顆莓果。','Jack 覺得莓果好像會酸，但聞起來甜甜的。'],
 ['Carrot','紅蘿蔔','◆','Fresh carrot.','新鮮的紅蘿蔔。','Smell the carrot.','聞聞紅蘿蔔。','One small carrot bite.','試吃一小片紅蘿蔔。','Jack 試了薄薄一片，咬下去喀滋響。'],
 ['Green sandwich','綠色三明治','▰','Lettuce and cucumber.','有生菜和小黃瓜。','Smell the sandwich.','聞聞三明治。','One small sandwich bite.','試吃一小口三明治。','三明治很新鮮。Jack 不喜歡小黃瓜也沒關係。']
];
const optout='No bite today.';
const plans=[
 ['Go to the movie theater.','去電影院','▣',0],
 ['Eat at a restaurant.','到餐廳用餐','◒',0],
 ['Take the London Underground.','搭倫敦地鐵','▰',1],
 ['Go to the department store.','去百貨公司','▤',1]
];
const treats=[['Lemon ice cream','檸檬冰淇淋','●'],['Banana ice cream','香蕉冰淇淋','◆']];
export const batch14Kinds=Object.freeze(Object.keys(titles));
export const batch14Audio=Object.freeze({
 'science-homework':[...observations.map(x=>x[0]),...record.map(x=>x[0]),'Compare the book with what you saw.'],
 'picky-bear':[...food.flatMap(x=>[x[0],x[3],x[5],x[7]]),optout,'You do not have to like every food.'],
 'princess-weekend':[...plans.map(x=>x[0]),...treats.map(x=>x[0]),'Saturday','Sunday','Open the golden watch.']
});
function start(host,kind){
 const box=h('section','week-game week--'+kind),head=h('div','week-head'),[n,d,i]=titles[kind];
 head.append(h('i','week-mark',i),z('strong','',n),z('small','',d));box.append(head);host.replaceChildren(box);return box;
}
function foot(root,go,reset){
 const row=h('div','week-foot'),st=z('span','week-status','');st.setAttribute('role','status');st.setAttribute('aria-live','polite');
 const next=btn('確認','magic-next week-next magic-zh',go);row.append(st,btn('重來','week-quiet magic-zh',reset),next);root.append(row);return {next,st};
}
function show(ui,tx,r){ui.st.textContent=tx;r?.();}
function science(root,done,v,r){
 let phase=0,scene=-1;const inspected=new Set(),order=[];let compared=false;
 const panel=h('div','week-body');root.append(panel);
 const ui=foot(root,()=>{
  if(phase===0&&inspected.size===3){phase=1;paint();return;}
  if(phase===1){
   if(order.join(',')!=='0,1,2'){show(ui,'先看見移動的小蜘蛛，再看到第一條絲，最後成了一張網。',r);return;}
   phase=2;paint();return;
  }
  if(phase===2&&compared)done();
 },()=>{phase=0;scene=-1;inspected.clear();order.length=0;compared=false;paint();});
 function paint(){
  panel.replaceChildren();ui.st.textContent='';
  const lens=h('div','week-science');lens.dataset.scene=String(scene);lens.dataset.done=String(phase===2);lens.setAttribute('aria-hidden','true');
  lens.innerHTML='<svg viewBox="0 0 440 112"><path class="shelf" d="M28 60 H217 M245 27 H410 M245 62 H410"/><path class="book" d="M259 25 V5 H277 V25 M283 25 V8 H307 V25 M316 25 V5 H329 V25 M341 25 V10 H358 V25"/><path class="web-thread" d="M278 60 L402 103"/><path class="web" d="M280 42 L401 104 M316 109 L379 45 M336 43 L349 109 M293 78 L402 67 M313 61 L354 50 L380 75 L365 99 L326 98 L302 80Z"/><circle class="spider" cx="115" cy="56" r="6"/><path class="legs" d="M112 53 L102 44 M112 56 L100 53 M112 59 L100 62 M113 60 L103 69 M118 53 L128 44 M118 56 L130 53 M118 59 L130 62 M117 60 L127 69"/></svg>';
  panel.append(lens);
  if(phase===0){
   const info=z('p','week-tip','不碰蜘蛛，點一個地方放大觀察。');
   const list=group('觀察線索');
   const cards=observations.map(([en,cn,ic,evidence],i)=>{
    const b=cmd(en,cn,ic,()=>{scene=i;inspected.add(i);lens.dataset.scene=String(i);cards.forEach((x,j)=>pressed(x,i===j));info.textContent=evidence+'（已記 '+inspected.size+'／3）';ui.next.disabled=inspected.size!==3;v?.(en);r?.();});
    pressed(b,i===scene);list.append(b);return b;
   });
   panel.append(info,list);ui.next.textContent='把線索記進本子';ui.next.disabled=inspected.size!==3;
  }else if(phase===1){
   const notebook=group('筆記的排列','week-notebook'),list=group('排序觀察記錄');
   const notes=[2,0,1].map(i=>{const [en,cn,ic]=record[i],b=cmd(en,cn,ic,()=>{const j=order.indexOf(i);if(j>=0)order.splice(j,1);else order.push(i);refresh();v?.(en);});list.append(b);return [i,b];});
   function refresh(){notebook.replaceChildren();for(let i=0;i<3;i++)notebook.append(z('i','',order[i]===undefined?String(i+1):(i+1)+' '+record[order[i]][1]));notes.forEach(([i,b])=>pressed(b,order.includes(i)));ui.next.disabled=order.length!==3;ui.st.textContent='';r?.();}
   panel.append(z('p','week-tip','點三張筆記卡，按蜘蛛織網的先後排列。可重點拿回。'),notebook,list);
   ui.next.textContent='確認觀察順序';refresh();
  }else{
   const q=cmd('Compare the book with what you saw.','讀書查證剛才看到的事，不抄現成答案。','▤',()=>{compared=true;pressed(q,true);ui.next.disabled=false;v?.('Compare the book with what you saw.');});pressed(q,compared);
   panel.append(z('p','week-tip','有了自己的記錄，圖書才能幫 Mira 理解觀察。'),q);ui.next.textContent='開始小考';ui.next.disabled=!compared;
  }
  r?.();
 }
 paint();
}
function picnic(root,done,v,r){
 let phase=0,which=-1,looked=false,smelled=false,decision='';const panel=h('div','week-body');root.append(panel);
 const ui=foot(root,()=>{
  if(phase===0&&looked&&smelled&&decision){phase=1;paint();v?.('You do not have to like every food.');return;}
  if(phase===1)done();
 },()=>{phase=0;which=-1;looked=smelled=false;decision='';paint();});
 function paint(){
  panel.replaceChildren();ui.st.textContent='';
  const art=h('div','week-picnic');art.dataset.food=String(which);art.setAttribute('aria-hidden','true');
  art.innerHTML='<svg viewBox="0 0 430 105"><path class="cloth" d="M42 48 H372 L397 97 H23Z"/><circle class="berry" cx="106" cy="74" r="8"/><circle class="berry" cx="123" cy="68" r="8"/><circle class="berry" cx="118" cy="82" r="7"/><path class="carrot" d="M192 74 L230 63 L206 91 Z"/><path class="sandwich" d="M295 80 L315 59 L343 80 Z"/><path class="greens" d="M298 77 H340"/><path class="scarf" d="M52 29 Q130 1 184 27 L201 25 L185 45 Q112 29 55 49Z"/></svg>';
  panel.append(art);
  if(phase===1){panel.append(z('p','week-tip',decision==='pass'?'Jack 可以先不試，仍然能和朋友野餐。下次想試，再試一小口。':food[which][9]));ui.next.textContent='開始小考';ui.next.disabled=false;r?.();return;}
  const choices=group('選一件食物');
  food.forEach(([en,cn,ic],i)=>{const tile=cmd(en,cn,ic,()=>{which=i;looked=smelled=false;decision='';paint();panel.querySelectorAll('.week-food')[i]?.focus();v?.(en);});tile.classList.add('week-food');pressed(tile,i===which);choices.append(tile);});
  panel.append(z('p','week-tip','Jack 自己選，先看看、聞聞；可以只吃一小口，也可以先不吃。'),choices);
  if(which>=0){
   const entry=food[which], testers=group('用感官觀察','week-grid week-two');
   const see=cmd('Look','看看顏色和形狀','◎',()=>{looked=true;paint();panel.querySelector('.week-see')?.focus();v?.(entry[3]);});
   const smell=cmd('Smell','聞聞看','◇',()=>{smelled=true;paint();panel.querySelector('.week-smell')?.focus();v?.(entry[5]);});
   see.classList.add('week-see');smell.classList.add('week-smell');pressed(see,looked);pressed(smell,smelled);
   testers.append(see,smell);panel.append(testers);
   const words=z('p','week-tip',[looked?entry[4]:'',smelled?entry[6]:''].filter(Boolean).join(' '));panel.append(words);
   const choice=group('由 Jack 自己決定','week-grid week-two');
   const yes=cmd(entry[7],entry[8],'✓',()=>{decision='try';update();v?.(entry[7]);}),no=cmd(optout,'今天先不試','○',()=>{decision='pass';update();v?.(optout);});
   yes.disabled=no.disabled=!(looked&&smelled);choice.append(yes,no);panel.append(choice);
   function update(){pressed(yes,decision==='try');pressed(no,decision==='pass');ui.next.disabled=!(looked&&smelled&&decision);}
   update();
  }else ui.next.disabled=true;
  ui.next.textContent='一起野餐';r?.();
 }
 paint();
}
function london(root,done,v,r){
 let phase=0,pick=-1,guest=-1,portal=false,ice=[null,null];
 const marks=[null,null,null,null],panel=h('div','week-body');root.append(panel);
 const ui=foot(root,()=>{
  if(phase===0){
   if(!marks.every((m,i)=>m===plans[i][3])){show(ui,'電影和餐廳在星期六；星期日搭倫敦地鐵去百貨公司。',r);return;}
   phase=1;paint();return;
  }
  if(phase===1){
   if(ice[0]!==0||ice[1]!==1){show(ui,'瑜瑜點檸檬口味，Ella 點香蕉口味。',r);return;}
   phase=2;paint();return;
  }
  if(phase===2&&portal)done();
 },()=>{phase=0;pick=guest=-1;portal=false;marks.fill(null);ice=[null,null];paint();});
 function paint(){
  panel.replaceChildren();ui.st.textContent='';
  const train=h('div','week-london');train.dataset.phase=String(phase);train.dataset.portal=String(portal);train.setAttribute('aria-hidden','true');
  train.innerHTML='<svg viewBox="0 0 440 105"><path class="skyline" d="M6 83 H37 V47 H51 V83 H71 V30 H91 V83 H137 V52 H159 V83 H282 V60 H307 V83 H333 V22 H346 V83 H434"/><path class="track" d="M23 91 H419"/><path class="underground" d="M157 76 H273 V51 H157 Z M148 80 H285"/><circle class="watch" cx="219" cy="45" r="25"/><path class="clock" d="M219 45 V29 M219 45 H231"/></svg>';
  panel.append(train);
  if(phase===0){
   const grid=group('安排週末行程','week-grid week-two'), days=group('行程放進哪一天','week-grid week-two');
   const choices=plans.map(([en,cn,ic],i)=>{const c=cmd(en,cn,ic,()=>{pick=i;choices.forEach((x,j)=>pressed(x,i===j));tickets.forEach(x=>x.disabled=false);v?.(en);ui.st.textContent='';});
    c.classList.add('week-plan');pressed(c,pick===i);
    if(marks[i]!==null)c.append(z('i','week-tag',marks[i]===0?'週六':'週日'));grid.append(c);return c;});
   const tickets=[['Saturday','星期六'],['Sunday','星期日']].map(([en,cn],i)=>{
    const card=cmd(en,cn,i===0?'◆':'✦',()=>{if(pick<0)return;const j=pick;marks[j]=i;pick=-1;paint();panel.querySelectorAll('.week-plan')[j]?.focus();v?.(en);});card.disabled=pick<0;days.append(card);return card;
   });
   panel.append(z('p','week-tip','先點一個行程，再放到星期六或星期日。放錯可以改。'),grid,days);
   ui.next.textContent='確認週末行程';ui.next.disabled=marks.some(x=>x===null);
  }else if(phase===1){
   const kids=group('點甜點的人','week-grid week-two'), flavors=group('點的口味','week-grid week-two');
   const who=[['Gail','瑜瑜','✦'],['Ella','公主 Ella','♛']].map(([en,cn,ic],i)=>{const c=cmd(en,cn,ic,()=>{guest=i;who.forEach((x,j)=>pressed(x,i===j));scoop.forEach(x=>x.disabled=false);});pressed(c,guest===i);
    if(ice[i]!==null)c.append(z('i','week-tag',treats[ice[i]][1]));kids.append(c);return c;});
   const scoop=treats.map(([en,cn,ic],i)=>{const x=cmd(en,cn,ic,()=>{if(guest<0)return;ice[guest]=i;guest=-1;paint();v?.(en);});x.disabled=guest<0;flavors.append(x);return x;});
   panel.append(z('p','week-tip','故事裡，兩人選了不同口味。點人名，再配給她的冰淇淋。'),kids,flavors);
   ui.next.textContent='確認冰淇淋';ui.next.disabled=ice.some(x=>x===null);
  }else{
   const watch=cmd('Open the golden watch.','週末要結束了，打開金色懷錶。','◷',()=>{portal=true;pressed(watch,true);train.dataset.portal='true';ui.next.disabled=false;v?.('Open the golden watch.');});
   pressed(watch,portal);panel.append(watch);ui.next.textContent='開始小考';ui.next.disabled=!portal;
  }
  r?.();
 }
 paint();
}
export function mountBatch14Challenge(host,{kind,onDone,onPreview,onRender}){
 const use={'science-homework':science,'picky-bear':picnic,'princess-weekend':london}[kind];if(!use)throw new Error('Unknown story');
 const root=start(host,kind);let closed=false;
 use(root,()=>{if(closed)return;closed=true;root.querySelectorAll('button').forEach(x=>x.disabled=true);onDone();},onPreview,onRender);
 return ()=>{closed=true;root.remove();};
}

