const e=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x};
const b=(text,cls,fn)=>{const x=e('button',cls,text);x.type='button';if(fn)x.addEventListener('click',fn);return x;};
const zh=(e)=>{e.classList.add('magic-zh');return e};
const pr=(x,on)=>x.setAttribute('aria-pressed',String(on));
const allOff=(root)=>root.querySelectorAll('button').forEach(x=>x.disabled=true);
const titles={moonlight:'月光花園',fairy:'仙女的野餐',knight:'騎士搭帳篷',genie:'神燈的願望廣場',music:'音樂王國',time:'時間城堡',bears:'小熊的房間',mermaid:'珊瑚花園',elf:'季節森林',parrot:'鸚鵡郵局',volcano:'Tobi 的冷靜練習',mirror:'魔法鏡嘉年華','star-library':'星星圖書館',market:'魔法市集','magic-ball':'魔法球球場','snow-before':'小鎮冬季準備','lost-lighthouse':'燈塔光束','mixed-up-museum':'博物館線索','bridge-construction':'模型橋工程','little-robot':'機器人小隊','magic-potion':'魔法燈籠工作桌','science-homework':'蜘蛛觀察室','picky-bear':'Jack 的試吃桌','princess-weekend':'艾拉的週末手帳'};
const captions={moonlight:'追光線索',fairy:'只做一件',knight:'兩人一起',genie:'願望選擇',music:'節奏聽力',time:'時間線索',bears:'夜裡的線索',mermaid:'照顧海底棲地',elf:'長大的線索',parrot:'郵件線索',volcano:'身體與心情',mirror:'合作線索','star-library':'故事線索',market:'買賣核對','magic-ball':'一起玩','snow-before':'入冬線索','lost-lighthouse':'方向練習','mixed-up-museum':'展品查證','bridge-construction':'橋樑模型','little-robot':'找出錯誤指令','magic-potion':'查配方做測試','science-homework':'觀察和記錄','picky-bear':'味道與感受','princess-weekend':'週末旅程'};
const marks={moonlight:'☾',fairy:'❋',knight:'⚑',genie:'✦',music:'♫',time:'◷',bears:'☾',mermaid:'≈',elf:'✿',parrot:'✉',volcano:'▲',mirror:'✦','star-library':'✧',market:'✿','magic-ball':'◉','snow-before':'❄','lost-lighthouse':'✦','mixed-up-museum':'▥','bridge-construction':'⌒','little-robot':'▦','magic-potion':'✦','science-homework':'◎','picky-bear':'✿','princess-weekend':'◷'};
const name=(btn,en,text,mark)=>{
 if(mark){const i=e('i','adv-mark',mark);i.setAttribute('aria-hidden','true');btn.append(i);}
 const split=e('span','adv-label'), main=e('b','',en);main.lang='en';
 split.append(main,zh(e('small','',text)));btn.append(split);return btn;
};
const route=[
 {clue:'Follow the blue lights.',zh:'藍色光點指向霧裡的小橋。',stations:[['Blue-light path','藍光小徑','✦',1],['Closed flowers','合起的花朵','✿'],['The bedroom','房間','▤']]},
 {clue:'Help the frog onto a lily pad.',zh:'小青蛙在池塘旁，先幫牠站穩。',stations:[['Mushroom forest','蘑菇森林','♧'],['A lily pad','一片荷葉','◒',1],['A high branch','高樹枝','♧']]},
 {clue:'Follow the moth and fireflies.',zh:'月亮被雲遮住，找誰照出藏起來的小路？',stations:[['A dark bend','漆黑的彎道','○'],['Closed flowers','合起的花朵','✿'],['Moth and fireflies','飛蛾和螢火蟲','✧',1]]},
 {clue:'Help the frog reach the silver bell.',zh:'月亮樹上的銀鈴太高，大家要一起幫忙。',stations:[['Help the frog jump','幫青蛙跳高','⋇',1],['Walk home alone','自己回家','◇'],['Wait by the bridge','等在橋旁','≋']]}
];
function frame(host,kind,detail,extra={}){
 const root=e('section','adventure adventure--'+kind), head=e('div','adv-head');
 const sig=e('i','adv-sig',marks[kind]??extra.icon??'✦');sig.setAttribute('aria-hidden','true');
 head.append(sig,zh(e('strong','',titles[kind]??extra.title??'故事闖關')),zh(e('small','',detail||captions[kind]||extra.mode||'')));root.append(head);host.replaceChildren(root);return root;
}
function track(count,n){const x=e('div','adv-track');x.setAttribute('aria-hidden','true');for(let i=0;i<count;i++){const t=e('i',i<n?'done':i===n?'current':'');x.append(t);}return x;}
function feedback(root,status,primary,reset){
 const bar=e('div','adv-actions');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 bar.append(status);if(reset)bar.append(reset);bar.append(primary);root.append(bar);
}
function garden(root,done,preview,render){
 let step=0,selected=-1,won=false;
 const panel=e('div','adv-body');
 const status=zh(e('span','adv-status',''));
 const next=zh(b('沿這條路走','magic-next adv-main',()=>{
  if(won){done();return;}
  if(selected<0)return;
  if(!route[step].stations[selected][3]){status.textContent='再看一次線索，這條路還沒到。';render?.();return;}
  step++;selected=-1;
  if(step===route.length){won=true;paint();return;}
  paint();panel.querySelector('.adv-clue')?.focus();
 }));
 const reset=zh(b('重來','adv-reset',()=>{step=0;selected=-1;won=false;paint();}));
 root.append(panel);feedback(root,status,next,reset);
 function paint(){
  panel.replaceChildren();status.textContent='';
  const map=e('div','adv-map');
  map.innerHTML='<svg viewBox="0 0 480 120" preserveAspectRatio="none" aria-hidden="true"><path d="M31 91 Q70 41 150 79 T267 59 T447 30"/><path d="M147 79 Q169 7 205 25 M267 59 Q332 125 362 80"/></svg>';
  const stars=['✦','☽','✧','❀'];for(let i=0;i<4;i++){const star=e('i','adv-star'+(i<step?' unlocked':''),stars[i]);star.style.insetInlineStart=(8+i*25)+'%';map.append(star);}
  const token=e('b','adv-token',won?'❀':'●');token.setAttribute('aria-hidden','true');token.style.insetInlineStart=(8+Math.min(step,3)*25)+'%';map.append(token);
  if(won){
   const text=zh(e('p','adv-clue','銀鈴響了，花朵全打開了。'));text.tabIndex=-1;panel.append(map,track(4,4),text);
   next.disabled=false;next.textContent='開始小考';text.focus();render?.();return;
  }
  next.disabled=selected<0;next.textContent='沿這條路走';
  const data=route[step], clue=e('p','adv-clue');clue.tabIndex=-1;
  const english=e('b','',data.clue);english.lang='en';clue.append(english,zh(e('span','',data.zh)));
  const listen=b('🔊','adv-audio',()=>preview?.(data.clue));listen.setAttribute('aria-label','聽英文線索');listen.hidden=!preview;clue.append(listen);
  const destinations=e('div','adv-choices');destinations.setAttribute('role','group');destinations.setAttribute('aria-label','路線選擇');
  const buttons=data.stations.map(([en,txt,mark],i)=>{
   const item=name(b('','adv-option',()=>{selected=i;buttons.forEach((x,j)=>pr(x,j===i));next.disabled=false;status.textContent='';preview?.(en);}),en,txt,mark);
   pr(item,selected===i);destinations.append(item);return item;
  });
  panel.append(map,track(4,step),clue,destinations);render?.();
 }
 paint();
}
const chores=[['Tie the ribbon','綁緞帶','❋'],['Carry the bucket','提水桶','◕'],['Carry the parcel','拿包裹','▣']];
const dialogs=[['Yes, I can carry it all.','好，我可以全部拿。'],['No, thank you. I cannot carry more.','謝謝，我不能再拿更多了。'],['I will take another parcel.','我還要再拿一個包裹。']];
function fairy(root,done,preview,render){
 let stage=0,dialog=-1,rest=false;const packed=new Set([0,1,2]);
 const panel=e('div','adv-body');root.append(panel);
 const status=zh(e('span','adv-status',''));
 const next=zh(b('確認分工','magic-next adv-main',()=>{
  if(stage===0){
   if(packed.size!==1||!packed.has(0)){status.textContent='今天留一件：仙女自己想綁緞帶。';render?.();return;}
   stage=1;paint();return;
  }
  if(stage===1){
   if(dialog!==1){status.textContent='這句會多答應一件事。試試怎麼有禮貌地婉拒。';render?.();return;}
   stage=2;paint();return;
  }
  if(stage===2&&rest)done();
 }));
 const reset=zh(b('重來','adv-reset',()=>{stage=0;dialog=-1;rest=false;packed.clear();[0,1,2].forEach(i=>packed.add(i));paint();}));
 feedback(root,status,next,reset);
 function paint(){
  panel.replaceChildren();status.textContent='';panel.append(track(3,stage));
  if(stage===0){
   const load=e('div','adv-cart');
   const illustration=e('span','adv-cart-image','🛒');illustration.setAttribute('aria-hidden','true');
   const meter=e('div','adv-meter');meter.setAttribute('role','meter');meter.setAttribute('aria-label','仙女答應的工作');meter.setAttribute('aria-valuemin','0');meter.setAttribute('aria-valuemax','3');
   const summary=zh(e('b','adv-load',''));load.append(illustration,meter,summary);panel.append(load);
   const list=e('div','adv-choices');list.setAttribute('role','group');list.setAttribute('aria-label','保留仙女負責的工作');
   const jobs=chores.map(([en,tx,mark],i)=>{
    const row=name(b('','adv-option',()=>{if(packed.has(i))packed.delete(i);else packed.add(i);update();preview?.(en);}),en,tx,mark);list.append(row);return row;
   });
   function update(){
    meter.replaceChildren();meter.setAttribute('aria-valuenow',String(packed.size));
    for(let j=0;j<3;j++)meter.append(e('i',j<packed.size?'loaded':''));
    summary.textContent=packed.size+'／3 件';summary.dataset.over=String(packed.size>1);
    jobs.forEach((x,i)=>pr(x,packed.has(i)));next.disabled=packed.size!==1;status.textContent='';
   }
   panel.append(zh(e('p','adv-tip','點卡片卸下推車上的工作，只留下仙女想做的一件。')),list);
   next.textContent='確認分工';update();
  }else if(stage===1){
   panel.append(zh(e('p','adv-tip','朋友又請你多拿一些。幫仙女選一句合適的回應。')));
   const list=e('div','adv-choices adv-dialogue');list.setAttribute('role','group');list.setAttribute('aria-label','有禮貌的回答');
   const buttons=dialogs.map(([en,tx],i)=>{
    const row=name(b('','adv-option',()=>{dialog=i;buttons.forEach((x,j)=>pr(x,j===i));preview?.(en);next.disabled=false;status.textContent='';}),en,tx);pr(row,dialog===i);list.append(row);return row;
   });panel.append(list);next.textContent='說這一句';next.disabled=dialog<0;
  }else{
   const responses=e('div','adv-rest-scene');responses.append(zh(e('span','','松鼠提水桶')),zh(e('span','','刺蝟拿包裹')));
   const seat=name(b('','adv-option',()=>{rest=true;pr(seat,true);next.disabled=false;preview?.('Sit down and rest.');}), 'Sit down and rest.','坐下來休息','❋');pr(seat,rest);
   panel.append(responses,seat);next.textContent='開始小考';next.disabled=!rest;
  }
  render?.();
 }
 paint();
}
const firstRoles=[['Hold the left side.','穩住左側'],['Hold the right side.','穩住右側']];
const signals=[['Ready?','準備好了嗎？'],['Wait.','還沒，先等。']];
function knight(root,done,preview,render){
 let phase=0,signal=-1,pegs=false;const hold=new Set();
 const panel=e('div','adv-body');root.append(panel);
 const st=zh(e('span','adv-status',''));
 const go=zh(b('兩邊一起扶穩','magic-next adv-main',()=>{
  if(phase===0&&hold.size===2){phase=1;paint();return;}
  if(phase===1&&pegs){phase=2;paint();return;}
  if(phase===2){
   if(signal!==0){st.textContent='如果夥伴還沒準備好，就先等。兩邊都確認才能一起拉。';render?.();return;}
   phase=3;paint();return;
  }
  if(phase===3)done();
 }));
 const reset=zh(b('重來','adv-reset',()=>{phase=0;signal=-1;pegs=false;hold.clear();paint();}));
 feedback(root,st,go,reset);
 function paint(){
  panel.replaceChildren();st.textContent='';
  const scene=e('div','adv-tent');scene.dataset.phase=String(phase);scene.setAttribute('aria-hidden','true');
  scene.innerHTML='<svg viewBox="0 0 440 120" preserveAspectRatio="xMidYMid meet"><path class="field" d="M10 105 H430"/><path class="cloth cloth-flat" d="M94 103 L142 65 L275 81 L346 103 Z"/><path class="cloth cloth-raised" d="M91 103 L145 40 L284 40 L352 103 Z"/><path class="cloth cloth-left" d="M94 103 L143 43 L277 84 L346 103 Z"/><path class="cloth cloth-right" d="M94 103 L142 82 L278 43 L346 103 Z"/><path class="rope left" d="M70 103 L118 68"/><path class="rope right" d="M369 103 L322 68"/><path class="flag" d="M214 35 V12 H253 L238 23 H214"/></svg>';
  panel.append(scene,track(4,phase));
  if(phase===0){
   const bar=e('div','adv-choices adv-two');bar.setAttribute('role','group');bar.setAttribute('aria-label','一起撐住帳篷兩側');
   const buttons=firstRoles.map(([en,tx],i)=>{
    const row=name(b('','adv-option',()=>{if(hold.has(i))hold.delete(i);else hold.add(i);refresh();preview?.(en);}),en,tx,i?'↗':'↖');bar.append(row);return row;
   });
   function refresh(){buttons.forEach((x,i)=>pr(x,hold.has(i)));scene.dataset.left=String(hold.has(0));scene.dataset.right=String(hold.has(1));go.disabled=hold.size!==2;}
   refresh();panel.append(zh(e('p','adv-tip','不是比快。點左、右兩側，兩人都扶住才往下。')),bar);go.textContent='兩邊一起扶穩';
  }else if(phase===1){
   const row=name(b('','adv-option',()=>{pegs=!pegs;pr(row,pegs);go.disabled=!pegs;preview?.('Ask an adult to set the pegs.');}), 'Ask an adult to set the pegs.','請大人固定營釘','◇');
   pr(row,pegs);panel.append(row);go.disabled=!pegs;go.textContent='好了，孩子退後';
  }else if(phase===2){
   const bar=e('div','adv-choices adv-two');bar.setAttribute('role','group');bar.setAttribute('aria-label','確認夥伴');
   const buttons=signals.map(([en,tx],i)=>{
    const row=name(b('','adv-option',()=>{signal=i;buttons.forEach((x,j)=>pr(x,i===j));go.disabled=false;preview?.(en);st.textContent='';}),en,tx);bar.append(row);pr(row,signal===i);return row;
   });
   panel.append(zh(e('p','adv-tip','兩邊準備好，騎士要先跟隊友說什麼？')),bar);go.textContent='一起拉';go.disabled=signal<0;
  }else{
   panel.append(zh(e('p','adv-tip','大人檢查營釘，大家升起旗子。帳篷可以讓所有人乘涼。')));go.textContent='開始小考';go.disabled=false;
  }
  render?.();
 }
 paint();
}
export function mountAdventureChallenge(host,{kind,onDone,onPreview,onRender}){
 const use={moonlight:garden,fairy,knight}[kind];if(!use)throw new Error('Unknown adventure');
 const root=frame(host,kind);
 let closed=false;use(root,()=>{if(closed)return;closed=true;allOff(root);onDone();},onPreview,onRender);
 return ()=>{closed=true;root.remove();};
}
export const adventureKinds=Object.freeze(['moonlight','fairy','knight']);
export const adventureAudio=Object.freeze({
 moonlight:route.flatMap(({clue,stations})=>[clue,...stations.map(([en])=>en)]).filter((v,i,a)=>a.indexOf(v)===i),
 fairy:[...chores.map(([en])=>en),...dialogs.map(([en])=>en),'Sit down and rest.'],
 knight:[...firstRoles.map(([en])=>en),'Ask an adult to set the pegs.',...signals.map(([en])=>en)],
});

export function mountAdventureQuiz(host,{kind,choices,onSelect,onConfirm,stage,bookTitle,bookMode,bookIcon}){
 const root=frame(host,kind,['月光觀察筆記','野餐對話練習','騎士隊合作手冊'][adventureKinds.indexOf(kind)],{title:bookTitle,mode:bookMode,icon:bookIcon});
 const routeMap=e('div','adv-quiz-map');routeMap.setAttribute('aria-hidden','true');
 const markers={moonlight:['✦','☾','✧','❀'],fairy:['❋','◕','▣','✿'],knight:['↖','↗','◇','⚑'],genie:['✦','▣','⌒','═'],music:['✣','◉','◉','♫'],time:['◷','▣','🚃','✎'],bears:['☾','◍','▧','✦'],mermaid:['≈','♆','◒','🦀'],elf:['✿','☀','❧','❄'],parrot:['✉','♘','☾','✿'],volcano:['◉','●','↓','☀'],mirror:['↗','⌒','◩','✦'],'star-library':['✧','📖','⌒','✦'],market:['🍎','🧺','▧','✿'],'magic-ball':['◉','↗','✓','✦'],'snow-before':['🍎','▣','☷','❄'],'lost-lighthouse':['✦','◯','↗','⚓'],'mixed-up-museum':['▥','◌','▪','✓'],'bridge-construction':['⌒','↔','▥','✓'],'little-robot':['▦','●','④','⚑'],'magic-potion':['✦','❦','◉','🏮'],'science-homework':['◎','◈','✎','✓'],'picky-bear':['✿','◌','◒','☀'],'princess-weekend':['◷','🚃','🎭','✦']}[kind]??[bookIcon||'✦','◇','✦','✓'];
 const progress=e('div','adv-quiz-track');
 for(let i=0;i<markers.length;i++){const pin=e('span',i<=Math.floor(stage/3)?'is-lit':'',markers[i]);progress.append(pin);}
 routeMap.append(progress);root.append(routeMap);
 const cards=e('div','adv-choices');cards.setAttribute('role','group');cards.setAttribute('aria-label','選擇答案');
 const status=zh(e('span','adv-status',''));
 let selected=-1,closed=false;
 const submit=zh(b('送出答案','magic-next adv-main',()=>{
  if(closed||selected<0)return;
  if(onConfirm()===true){closed=true;root.classList.add('adv-quiz-win');allOff(root);}
 }));
 submit.disabled=true;
 const buttons=choices.map((item,i)=>{
  const select=()=>{
   if(closed||selected===i)return;
   selected=i;buttons.forEach((x,j)=>pr(x,i===j));submit.disabled=false;onSelect(item.id);
  };
  const btn=b('','adv-option');let touch=null;
  btn.addEventListener('pointerdown',ev=>{if(ev.pointerType==='touch')touch=[ev.pointerId,ev.clientX,ev.clientY];});
  btn.addEventListener('pointercancel',()=>{touch=null;});
  btn.addEventListener('pointerup',ev=>{if(touch&&touch[0]===ev.pointerId&&Math.hypot(ev.clientX-touch[1],ev.clientY-touch[2])<12)select();touch=null;});
  btn.addEventListener('click',select);const icon=e('i','adv-mark',String(i+1));icon.setAttribute('aria-hidden','true');
  const label=e('span','adv-label',item.text);label.lang='en';btn.append(icon,label);pr(btn,false);cards.append(btn);return btn;
 });
 root.append(cards);feedback(root,status,submit);
 return ()=>{closed=true;root.remove();};
}
