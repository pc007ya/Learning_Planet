const E=(t,c='',v)=>{const x=document.createElement(t);if(c)x.className=c;if(v!==undefined)x.textContent=v;return x;};
const Z=(t,c,v)=>E(t,c+' magic-zh',v);
const B=(v,c,f)=>{const x=E('button',c,v);x.type='button';x.addEventListener('click',f);return x;};
const P=(x,p)=>x.setAttribute('aria-pressed',String(p));
const G=(label,c='trailcraft-grid')=>{const x=E('div',c);x.setAttribute('role','group');x.setAttribute('aria-label',label);return x;};
const C=(en,cn,ic,f)=>{const x=B('','trailcraft-card',f),i=E('i','trailcraft-icon',ic),l=E('span','trailcraft-label'),b=E('b','',en);i.setAttribute('aria-hidden','true');b.lang='en';l.append(b,Z('small','',cn));x.append(i,l);return x;};
const names={
 'magic-tree-seasons':['季節魔法樹','看完這座花園的一年','✿'],
 'picnic-counting':['動物野餐去','每個位置都要分到一份','◒'],
 'journey-chances':['危機就是轉機之旅','計畫變了，也能重新安排','↗']
};
const months=[
 ['January','一月','Frost shines on the branches.','枝頭有霜。','❄'],
 ['February','二月','Small buds wait on the branches.','小芽在枝頭等著。','•'],
 ['March','三月','Green buds begin to open.','綠芽開始舒展。','♧'],
 ['April','四月','The tree has blossom.','樹上開滿花。','✿'],
 ['May','五月','Petals fall and little fruit grows.','花瓣落下，小果實長出來。','❧'],
 ['June','六月','Check the soil before watering.','澆水前，園丁先看土壤。','◒'],
 ['July','七月','The leaves make shade.','葉子越長越多，形成樹蔭。','♧'],
 ['August','八月','The fruit is not ready yet.','果實變大，還不能摘。','●'],
 ['September','九月','Some fruit is ready.','有些果實可以採收。','●'],
 ['October','十月','Some leaves turn gold.','有些葉子變成金色。','❧'],
 ['November','十一月','Leaves cover the ground.','落葉蓋住地面。','❧'],
 ['December','十二月','The tree is alive in winter.','樹枝光禿禿，樹還活著。','❄']
];
const basket=[
 {name:'Sandwiches',cn:'三明治',label:'Gail 和朋友共十位。已找到四份三明治。',start:4,color:'bread',bins:[['Add five sandwiches.','加五份','▣',5],['Add one sandwich.','加一份','▣',1]]},
 {name:'Drinks',cn:'喝水容器',label:'Squirrel 有六個杯子。還可以用自己的瓶子。',start:6,color:'cups',bins:[['Use four bottles.','使用四個瓶子','▯',4]]},
 {name:'Napkins',cn:'餐巾',label:'Rabbit 擺了七張餐巾，還有位置沒有。',start:7,color:'napkin',bins:[['Add three napkins.','加三張餐巾','▤',3]]},
 {name:'Apple slices',cn:'蘋果片',label:'Fox 帶了八片蘋果。Deer 也有多帶。',start:8,color:'apple',bins:[['Add two apple slices.','加兩片蘋果','●',2]]}
];
const packing=[
 ['Pack warm clothes.','收好富士山上要穿的保暖衣物','▣'],
 ['Check with the pilot.','問駕駛是否能出發','◇']
];
const stops=[
 {tip:'下雨了，駕駛說飛船要先等。',choices:[['Wait until the rain stops.','等雨停再飛','☂',1],['Fly in the rain now.','現在就飛進雨裡','↗',0]]},
 {tip:'到日本後，末班公車已經走了。',choices:[['Wait for that bus here.','在這裡繼續等那班公車','▤',0],['Take a taxi with the guide.','跟嚮導搭計程車並繫安全帶','▣',1]]},
 {tip:'到住宿處時很晚，還要爬山。',choices:[['Eat and rest before climbing.','先吃點東西、睡一晚，再和嚮導出發','⌂',1],['Start climbing right now.','立刻開始爬山','▲',0]]},
 {tip:'到了山屋，休息。隔天天氣晴朗。Mira 有點累。',choices:[['Put on warm coats and headlamps.','先穿好保暖衣，戴好頭燈','✦',1],['Leave the headlamps behind.','把頭燈留在山屋','○',0]]},
 {tip:'Mira 要休息一下。接下來怎麼走？',choices:[['Climb ahead without Mira.','先丟下 Mira 繼續走','↗',0],['Take a break and climb together.','先停下休息，再一起走','◎',1]]}
];
export const batch17Kinds=Object.freeze(Object.keys(names));
export const batch17Audio=Object.freeze({
 'magic-tree-seasons':[...months.flatMap(([en,,phrase])=>[en,phrase]),'December leads back to January.'],
 'picnic-counting':[...basket.flatMap(a=>[a.name,...a.bins.map(x=>x[0])]),'Each friend has one.','Pack up and leave the meadow clean.'],
 'journey-chances':[...packing.map(x=>x[0]),...stops.flatMap(x=>x.choices.map(y=>y[0])),'The dawn is pink and gold.']
});
function frame(host,kind){
 const root=E('section','trailcraft trailcraft--'+kind),head=E('div','trailcraft-head'),[a,b,c]=names[kind],i=E('i','trailcraft-mark',c);i.setAttribute('aria-hidden','true');head.append(i,Z('strong','',a),Z('small','',b));root.append(head);host.replaceChildren(root);return root;
}
function foot(root,go,restart){
 const row=E('div','trailcraft-foot'),status=Z('span','trailcraft-status','');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const b=B('確認','magic-next trailcraft-next magic-zh',go);row.append(status,B('重來','trailcraft-quiet magic-zh',restart),b);root.append(row);return {b,status};
}
const msg=(ui,s,r)=>{ui.status.textContent=s;r?.();};
const playSound=(player,key)=>player?.(key);
function year(root,done,play,r){
 let phase=0,m=0,picked=-1,curr=0;
 const panel=E('div','trailcraft-body');root.append(panel);
 const ui=foot(root,()=>{
  if(phase===0){phase=1;m=0;paint();return;}
  if(phase===1){
   const next=(m+1)%12;
   if(picked!==next){msg(ui,'不是下一個月。可以看看木曆，或重聽月份。',r);return;}
   m++;picked=-1;
   if(m===12){phase=2;paint();playSound(play,'December leads back to January.');return;}
   paint();playSound(play,months[m][2]);return;
  }
  if(phase===2)done();
 },()=>{phase=m=curr=0;picked=-1;paint();});
 function paint(){
  panel.replaceChildren();ui.status.textContent='';
  const marker=phase===0?curr:m%12, data=months[marker];
  const tree=E('div','trailcraft-tree');tree.dataset.season=String(Math.floor((marker+1)%12/3));tree.dataset.month=String(marker);tree.setAttribute('aria-hidden','true');
  tree.innerHTML='<svg viewBox="0 0 440 105"><path class="ground" d="M10 95 H426"/><path class="trunk" d="M213 96 V40 M213 61 L170 40 M213 67 L258 46"/><ellipse class="canopy" cx="215" cy="45" rx="92" ry="34"/><circle class="fruit" cx="176" cy="43" r="9"/><circle class="fruit" cx="252" cy="52" r="9"/></svg>';
  tree.append(Z('i','trailcraft-season-mark',data[4]));panel.append(tree);
  if(phase===0){
   const cue=C(data[0],data[1]+'：'+data[3],data[4],()=>playSound(play,data[2]));cue.disabled=!play;
   const browse=G('看看木曆旁邊的月份','trailcraft-grid trailcraft-two');
   for(const [offset,label,ic] of [[-1,'上個月','←'],[1,'下個月','→']]) browse.append(B(ic+' '+label,'trailcraft-quiet magic-zh',()=>{curr=(curr+12+offset)%12;paint();playSound(play,months[curr][0]);}));
   panel.append(Z('p','trailcraft-tip','走訪這座花園的十二個月。不同地方的天氣不一定一樣。'),cue,browse);
   ui.b.textContent='把木曆從一月排回去';ui.b.disabled=false;
  }else if(phase===1){
   const trace=Z('p','trailcraft-tip',m===11?'木曆已排好十二個月。十二月之後，新的一年從哪個月開始？':'木曆已放 '+String(m+1)+'／12。現在是'+data[1]+'，下一片放哪個月？');
   const grid=G('選下一個月份');
   const next=(m+1)%12,other1=(next+2)%12,other2=(next+11)%12;
   const pos=m%3,ix=[other1,other2];ix.splice(pos,0,next);
   const buttons=ix.map(i=>{const [en,cn,,,ic]=months[i];const b=C(en,cn,ic,()=>{picked=i;buttons.forEach((x,j)=>P(x,i===ix[j]));ui.b.disabled=false;ui.status.textContent='';playSound(play,en);});P(b,i===picked);grid.append(b);return b;});
   panel.append(trace,grid);ui.b.textContent='放入下一片';ui.b.disabled=picked<0;
  }else{
   panel.append(Z('p','trailcraft-tip','十二月後回到一月。木曆是循環，冬天的魔法樹也還活著。'));ui.b.textContent='開始小考';ui.b.disabled=false;
  }
  r?.();
 }
 paint();
}
function shares(root,done,play,r){
 let phase=0,cleaned=false;const adds=new Set();
 const panel=E('div','trailcraft-body');root.append(panel);
 const ui=foot(root,()=>{
  if(phase<basket.length){const def=basket[phase];if(def.start+[...adds].reduce((total,i)=>total+def.bins[i][3],0)!==10)return;phase++;adds.clear();paint();playSound(play,'Each friend has one.');return;}
  if(cleaned)done();
 },()=>{phase=0;cleaned=false;adds.clear();paint();});
 function paint(){
  panel.replaceChildren();ui.status.textContent='';
  const board=E('div','trailcraft-plates');board.setAttribute('aria-label','十個朋友的位置');board.setAttribute('role','group');
  const data=basket[phase],figs=[];board.dataset.item=data?.color||'done';
  for(let i=0;i<10;i++){const p=E('i','',String(i+1));p.setAttribute('aria-label','位置 '+(i+1));figs.push(p);board.append(p);}
  panel.append(board);
  if(data){
   const text=Z('p','trailcraft-tip',data.label);
   const n=Z('p','trailcraft-meter','');n.setAttribute('role','status');
   const group=G('選擇要加入的份數','trailcraft-grid trailcraft-two');
   const cards=data.bins.map(([en,cn,ic],i)=>{const b=C(en,cn,ic,()=>{if(adds.has(i))adds.delete(i);else adds.add(i);update();playSound(play,en);});P(b,adds.has(i));group.append(b);return b;});
   const caption=C(data.name,data.cn,'◒',()=>playSound(play,data.name));caption.disabled=!play;
   function update(){
    const amount=data.start+[...adds].reduce((sum,i)=>sum+data.bins[i][3],0);n.textContent='已分 '+amount+'／10 份';
    cards.forEach((b,i)=>P(b,adds.has(i)));
    figs.forEach((x,i)=>{x.dataset.filled=String(i<amount);x.setAttribute('aria-label','位置 '+(i+1)+(i<amount?' 已分到':' 尚未分到'));});
    ui.b.disabled=amount!==10;
   }
   panel.append(caption,text,n,group);ui.b.textContent='確認人人有一份';update();
  }else{
   figs.forEach(x=>x.dataset.filled='true');
   const collect=C('Pack up and leave the meadow clean.','野餐後，把東西收好、留下乾淨草地。','✓',()=>{cleaned=true;P(collect,true);ui.b.disabled=false;playSound(play,'Pack up and leave the meadow clean.');});
   P(collect,cleaned);panel.append(collect);ui.b.textContent='開始小考';ui.b.disabled=!cleaned;
  }r?.();
 }
 paint();
}
function trail(root,done,play,r){
 let phase=0,pick=-1;const packed=new Set(), panel=E('div','trailcraft-body');root.append(panel);
 const ui=foot(root,()=>{
  if(phase===0){if(packed.size!==2)return;phase=1;paint();return;}
  if(phase<=stops.length){
   if(!stops[phase-1].choices[pick]?.[3]){msg(ui,'這個計畫現在不合適。看眼前的線索，換個方法。',r);return;}
   phase++;pick=-1;paint();if(phase>stops.length)playSound(play,'The dawn is pink and gold.');return;
  }
  done();
 },()=>{phase=0;pick=-1;packed.clear();paint();});
 function paint(){
  panel.replaceChildren();ui.status.textContent='';
  const map=E('div','trailcraft-route');map.dataset.phase=String(phase);map.dataset.sun=String(phase>stops.length);map.setAttribute('aria-hidden','true');
  map.innerHTML='<svg viewBox="0 0 440 105"><path class="terrain" d="M3 96 L50 77 L151 76 L229 43 L317 40 L397 8 L438 96Z"/><path class="route" d="M21 83 Q97 68 149 75 T272 48 T384 25"/><circle class="dawn" cx="367" cy="16" r="13"/></svg>';
  const marker=E('i','trailcraft-pin',String(Math.min(6,phase+1)));marker.style.left=(8+Math.min(5,phase)*16)+'%';map.append(marker);panel.append(map);
  if(phase===0){
   const list=G('出發前準備','trailcraft-grid trailcraft-two');
   const controls=packing.map(([en,cn,ic],i)=>{
    const b=C(en,cn,ic,()=>{if(packed.has(i))packed.delete(i);else packed.add(i);P(b,packed.has(i));ui.b.disabled=packed.size!==2;playSound(play,en);});P(b,packed.has(i));list.append(b);return b;
   });
   panel.append(Z('p','trailcraft-tip','Mira 和瑜瑜要跟駕駛與嚮導出發，先做兩件準備。'),list);ui.b.textContent='準備出發';ui.b.disabled=packed.size!==2;
  }else if(phase<=stops.length){
   const data=stops[phase-1],list=G('選擇遇到變化後的安排','trailcraft-grid trailcraft-two');
   const cards=data.choices.map(([en,cn,ic],i)=>{
    const b=C(en,cn,ic,()=>{pick=i;cards.forEach((x,j)=>P(x,j===i));ui.b.disabled=false;ui.status.textContent='';playSound(play,en);});P(b,pick===i);list.append(b);return b;
   });
   panel.append(Z('p','trailcraft-tip',data.tip),list);ui.b.textContent='照這個計畫走';ui.b.disabled=pick<0;
  }else{panel.append(Z('p','trailcraft-tip','一起走到日出。因為願意調整計畫，也留了休息時間，旅程才順利。'));ui.b.textContent='開始小考';ui.b.disabled=false;}
  r?.();
 }
 paint();
}
export function mountBatch17Challenge(host,{kind,onDone,onPreview,onRender}){
 const make={'magic-tree-seasons':year,'picnic-counting':shares,'journey-chances':trail}[kind];if(!make)throw new Error('Unknown seasonal story');
 const root=frame(host,kind);let closed=false;make(root,()=>{if(closed)return;closed=true;root.querySelectorAll('button').forEach(x=>x.disabled=true);onDone();},onPreview,onRender);
 return ()=>{closed=true;root.remove();};
}

