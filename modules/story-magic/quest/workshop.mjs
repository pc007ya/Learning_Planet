const N=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
const labels={rabbit:['小兔育苗園','種好向日葵'],bear:['小熊陶藝屋','拼好馬賽克'],cloud:['小雲朵山丘','排回葉子螺旋']};
const button=(name,cls,fn)=>{const b=N('button',cls,name);b.type='button';if(fn)b.addEventListener('click',fn);return b};
const lang=(e,l='en')=>(e.lang=l,e);
const press=(el,b)=>el.setAttribute('aria-pressed',String(b));
const live=(e)=>{e.setAttribute('role','status');e.setAttribute('aria-live','polite');return e};
const tone={rabbit:'🌻',bear:'✿',cloud:'☁'};
function create(host,kind,detail){
 if(!labels[kind])throw new Error('Unknown workshop');
 const root=N('section','workshop workshop--'+kind);
 const head=N('div','workshop-head'), icon=N('span','workshop-icon',tone[kind]);icon.setAttribute('aria-hidden','true');
 head.append(icon,N('strong','magic-zh',labels[kind][0]),N('small','magic-zh',detail||labels[kind][1]));
 root.append(head);host.replaceChildren(root);return root;
}
const taskList=[
 ['dig','Dig a little hole','鏟一個小洞','▰'],
 ['seed','Put the seed in','把種子放進去','♦'],
 ['soil','Cover it with soil','蓋上一點土','●'],
 ['water','Sprinkle a little water','灑一點水','◒']
];
const tileSet=[
 ['amber','Amber diamond','琥珀菱形','◆'],['azure','Blue circle','藍色圓形','●'],
 ['rose','Pink triangle','粉色三角','▲'],['jade','Green square','綠色方形','■']
];
const choicesRow=(choices,onChoose)=>{
 const list=N('div','workshop-choices');list.setAttribute('role','group');list.setAttribute('aria-label','選擇答案');
 const buttons=choices.map((choice,i)=>{
  const b=button('', 'workshop-choice',()=>onChoose(i));press(b,false);
  b.append(N('b','',String(i+1)),lang(N('span','',choice.text)));list.append(b);return b;
 });
 return {list,buttons};
};
export function mountWorkshop(host,{kind,choices,onSelect,onConfirm,stage,stageData}){
 const root=create(host,kind,stageData?.station);
 const current=Number.isInteger(stage)?stage:0;
 const graphic=N('div','workshop-scenery');graphic.setAttribute('aria-hidden','true');
 if(kind==='rabbit'){
  const soil=N('span','ws-soil'),shoot=N('span','ws-shoot');for(let i=0;i<4;i++)shoot.append(N('i',''));
  graphic.append(soil,shoot,N('span','ws-ruler','1 2 3 4 5'));graphic.style.setProperty('--growth',String(Math.min(1.3,.4+current*.11)));
 }else if(kind==='bear'){
  const tiles=N('span','ws-mosaic');for(let i=0;i<12;i++){const t=N('i','');if(i<current+1)t.classList.add('placed');t.dataset.color=tileSet[i%4][0];tiles.append(t);}
  graphic.append(tiles);
 }else{
  graphic.append(N('span','ws-cloud','☁'),N('span','ws-wind',''),N('span','ws-leaves',current%2?'❧ ❧ ❧':'❧ ❧'));
 }
 root.append(graphic);
 let selected=-1,dead=false;
 const {list,buttons}=choicesRow(choices,i=>{
  if(dead||i===selected)return;
  selected=i;buttons.forEach((b,j)=>press(b,i===j));submit.disabled=false;onSelect(choices[i].id);
 });
 const submit=button('送出答案','magic-next workshop-confirm magic-zh',()=>{
  if(dead||selected<0)return;
  const accepted=onConfirm()===true;
  if(accepted){dead=true;root.classList.add('workshop-win');root.querySelectorAll('button').forEach(b=>b.disabled=true);}
 });
 submit.disabled=true;root.append(list,submit);
 return ()=>{dead=true;root.remove()};
}
function actions(root,label,confirm,clear){
 const bar=N('div','workshop-actions'), status=live(N('span','workshop-status magic-zh'));
 const reset=button('重來','workshop-reset magic-zh',clear);
 const submit=button(label,'magic-next workshop-confirm magic-zh',confirm);
 submit.disabled=true;bar.append(status,reset,submit);root.append(bar);
 return {status,submit};
}
function withCue(b,en,zh){
 const box=N('span','workshop-label');box.append(lang(N('strong','',en)),N('small','magic-zh',zh));b.append(box);return b;
}
function nursery(root,done,onPreview,onRender){
 const intro=N('p','workshop-tip magic-zh','點兩張卡可交換順序，也可以用箭頭移動。四步排好，再種下去。');
 const sketch=N('div','workshop-scenery ws-nursery-intro');sketch.setAttribute('aria-hidden','true');
 sketch.append(N('span','ws-soil'),N('span','ws-seed','♦'),N('span','ws-sun','☀'));
 const board=N('ol','workshop-order');root.append(intro,sketch,board);
 const initial=[taskList[2],taskList[0],taskList[3],taskList[1]];
 let order=[...initial],selected=null,tries=0;
 const say=(id)=>{const row=taskList.find(x=>x[0]===id);if(row)onPreview?.(row[1]);};
 function focusCard(id){const i=order.findIndex(row=>row[0]===id);board.children[i]?.querySelector('.workshop-order-card')?.focus();}
 function swap(i,j,focusId){
  [order[i],order[j]]=[order[j],order[i]];selected=null;ui.submit.disabled=false;
  ui.status.textContent='已調整順序。';draw();focusCard(focusId);
 }
 function draw(){
  board.replaceChildren();
  order.forEach(([id,en,zh,symbol],i)=>{
   const row=N('li','workshop-order-row');
   const marker=N('i','workshop-number',String(i+1));marker.setAttribute('aria-hidden','true');
   const card=withCue(button('','workshop-order-card',()=>{
    if(selected===null){selected=i;draw();focusCard(id);say(id);return;}
    if(selected===i){selected=null;draw();focusCard(id);return;}
    swap(selected,i,id);say(id);
   }),en,zh);
   const sign=N('i','workshop-task-symbol',symbol);sign.setAttribute('aria-hidden','true');card.prepend(sign);
   press(card,selected===i);row.append(marker,card);
   if(selected===i){
    for(const [delta,caption,spoken] of [[-1,'↑','往上移'],[1,'↓','往下移']]){
     const push=button(caption,'workshop-arrow',()=>swap(i,i+delta,id));push.setAttribute('aria-label',spoken);push.disabled=i+delta<0||i+delta>=order.length;row.append(push);
    }
   }
   board.append(row);
  });
  onRender?.();
 }
 const ui=actions(root,'種下去',()=>{
  const wrong=order.findIndex((row,i)=>row[0]!==taskList[i][0]);
  if(wrong>=0){
   tries++;ui.status.textContent=tries===1?'還沒排好，想想哪一步要先。':'提示：先挖小洞，再把種子放進去。';return;
  }
  done();
 },()=>{order=[...initial];selected=null;tries=0;ui.submit.disabled=true;ui.status.textContent='已回到起點。';draw();});
 draw();
}
function pottery(root,done,onPreview,onRender){
 root.append(N('p','workshop-tip magic-zh','尖銳碎片請大人清理。用準備好的平滑色塊拼圖：先選色塊，再點格子。'));
 const target=[tileSet[0],tileSet[1],tileSet[3],tileSet[2]], grid=N('div','workshop-slots'), bank=N('div','workshop-tilebank');
 grid.setAttribute('role','group');grid.setAttribute('aria-label','馬賽克圖案');
 bank.setAttribute('role','group');bank.setAttribute('aria-label','平滑色塊');
 root.append(grid,bank);
 let picked=null,slots=[null,null,null,null];let tries=0;
 const match=()=>slots.every((t,i)=>t===target[i][0]);
 function place(i){
  if(picked!==null){const previous=slots.indexOf(picked);if(previous>=0)slots[previous]=null;slots[i]=picked;picked=null;}
  else if(slots[i]){picked=slots[i];slots[i]=null;}
  else {ui.status.textContent='先在下方選一塊。';return;}
  ui.submit.disabled=slots.some(x=>x===null);draw();grid.children[i]?.focus();ui.status.textContent='';
 }
 function draw(){
  grid.replaceChildren();bank.replaceChildren();
  target.forEach(([key,en,zh,symbol],i)=>{
   const placed=tileSet.find(t=>t[0]===slots[i]);
   const b=button('','workshop-slot',()=>place(i));b.setAttribute('aria-label',String(i+1)+'，'+zh+(placed?'，已放入'+placed[2]:'，空格'));
   b.title=zh;b.dataset.color=placed?.[0]||key;
   const mark=N('span',placed?'':'workshop-ghost',placed?.[3]||symbol);mark.setAttribute('aria-hidden','true');b.append(mark);grid.append(b);
  });
  for(const [key,en,zh,symbol] of [tileSet[3],tileSet[0],tileSet[2],tileSet[1]]){
   const b=button('','workshop-tile',()=>{picked=picked===key?null:key;draw();bank.querySelector('[data-color="'+key+'"]')?.focus();if(picked)onPreview?.(en);});
   b.dataset.color=key;press(b,picked===key);const mark=N('b','',symbol);mark.setAttribute('aria-hidden','true');
   b.append(mark,lang(N('small','',en))); b.setAttribute('aria-label',en+'，'+zh);bank.append(b);
  }
  onRender?.();
 }
 const ui=actions(root,'檢查拼圖',()=>{
  if(match())done();else{tries++;ui.status.textContent=tries===1?'有色塊和底紋不同，可以點格子拿回來。':'看形狀：上排是菱形、圓形，下排是方形、三角。';}
 },()=>{picked=null;slots=[null,null,null,null];tries=0;draw();ui.status.textContent='色塊已收回。';ui.submit.disabled=true;});
 draw();
}
function hill(root,done,onPreview){
 const tip=N('p','workshop-tip magic-zh','先說出小雲朵的感受，再停一下，沿虛線把葉子放回去。');
 const feel=N('div','workshop-feel');feel.setAttribute('role','group');feel.setAttribute('aria-label','小雲朵的感受');
 const breath=withCue(button('','workshop-breath',()=>{
  if(!feeling){ui.status.textContent='先選一個感受。';return;}
  if(feeling!=='Angry and upset'){ui.status.textContent='想想葉子吹走後，小雲朵怎麼說。';return;}
  if(paused)return;
  paused=true;onPreview?.('Pause and breathe');map.classList.add('is-calm');leafButtons.forEach(x=>x.disabled=false);breath.disabled=true;
  ui.status.textContent='吸氣、吐氣。現在可以把葉子排回去。';leafButtons[0]?.focus();
 }), 'Pause and breathe','停一下、深呼吸');
 const map=N('div','workshop-spiral');const leafButtons=[];
 map.innerHTML='<svg viewBox="0 0 400 128" preserveAspectRatio="none" aria-hidden="true"><path d="M51 44 C138 -8 333 5 343 59 C354 120 168 125 140 81 C105 30 216 29 245 62 Q253 85 201 80" /></svg>';
 const locations=[[13,34],[49,16],[86,45],[66,78],[36,66],[51,62]];
 const words=[['Upset and hungry','難過又餓'],['Angry and upset','生氣又難過'],['Happy and calm','高興又平靜']];
 let feeling=null,paused=false;const placed=new Set();
 const feelButtons=words.map(([en,zh])=>{
  const b=withCue(button('','workshop-feeling',()=>{
   if(paused)return;feeling=en;feelButtons.forEach((t,i)=>press(t,words[i][0]===en));breath.disabled=false;onPreview?.(en);ui.status.textContent='';
  }),en,zh);press(b,false);feel.append(b);return b;
 });
 breath.disabled=true;
 for(const [i,point] of locations.entries()){
  const leaf=button('❧','workshop-leaf',()=>{
   if(!paused)return;
   if(placed.has(i)){placed.delete(i);press(leaf,false);}else{placed.add(i);press(leaf,true);}
   ui.submit.disabled=placed.size!==locations.length;
   ui.status.textContent='已放回 '+placed.size+'／'+locations.length+' 片。';
  });
  leaf.style.left=point[0]+'%';leaf.style.top=point[1]+'%';leaf.setAttribute('aria-label','葉子 '+String(i+1));leaf.disabled=true;press(leaf,false);
  map.append(leaf);leafButtons.push(leaf);
 }
 root.append(tip,feel,breath,map);
 const ui=actions(root,'留住螺旋',()=>{if(placed.size===locations.length&&paused)done();},()=>{
  feeling=null;paused=false;placed.clear();feelButtons.forEach(b=>press(b,false));breath.disabled=true;map.classList.remove('is-calm');
  leafButtons.forEach(b=>{b.disabled=true;press(b,false);});ui.status.textContent='再從感受開始。';ui.submit.disabled=true;
 });
}
export function mountWorkshopChallenge(host,{kind,onDone,onPreview,onRender}){
 const root=create(host,kind);
 let dead=false;
 const begin=()=>{if(dead)return;dead=true;root.querySelectorAll('button').forEach(b=>b.disabled=true);onDone();};
 ({rabbit:nursery,bear:pottery,cloud:hill}[kind])(root,begin,onPreview,onRender);
 return ()=>{dead=true;root.remove()};
}

