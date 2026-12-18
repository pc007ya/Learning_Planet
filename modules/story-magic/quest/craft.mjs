const E=(t,c='',v)=>{const x=document.createElement(t);if(c)x.className=c;if(v!==undefined)x.textContent=v;return x;};
const Z=(t,c,v)=>E(t,c+' magic-zh',v);
const B=(v,c,fn)=>{const x=E('button',c,v);x.type='button';x.addEventListener('click',fn);return x;};
const G=(title,c='make-grid')=>{const x=E('div',c);x.setAttribute('role','group');x.setAttribute('aria-label',title);return x;};
const P=(x,on)=>x.setAttribute('aria-pressed',String(on));
const card=(en,cn,icon,fn)=>{const x=B('','make-card',fn),m=E('i','make-icon',icon),t=E('span','make-label'),b=E('b','',en);m.setAttribute('aria-hidden','true');b.lang='en';t.append(b,Z('small','',cn));x.append(m,t);return x;};
const text={
 'bridge-construction':['搭建中的橋','先量測、做模型、請大人驗收','⌒'],
 'little-robot':['小機器人','從起點、照順序、檢查結果','▦'],
 'magic-potion':['魔法靈藥','辨認、找出漏掉的步驟、重新測量','✦']
};
const bridge=[
 ['Measure the gap.','量兩個支點之間的距離','↔'],
 ['Measure the plank.','量短木板','—'],
 ['Choose the longer plank.','改用較長的板','⟷'],
 ['Add a strong support.','加入模型支撐','△'],
 ['Check the model with a small weight.','用小砝碼檢查模型','◆'],
 ['Ask the builder to check the bridge.','請工匠檢查真橋','✓']
];
const robot=[
 ['Start at the house.','從房子出發','⌂'],
 ['Stop at twenty steps.','二十步到旗子時停下','⚑'],
 ['Run the code.','執行程式','▶'],
 ['Reset to zero.','回到零步','↺'],
 ['Red lantern','紅燈','●'],
 ['Blue lantern','藍燈','●'],
 ['Yellow lantern','黃燈','●']
];
const herbs=[
 ['Moonmint with silver veins','有銀色葉脈的月薄荷','☾'],
 ['A look-alike leaf','長得很像的葉子','♧'],
 ['Blue sage','藍葉鼠尾草','❧'],
 ['A measured drop of dew','一滴量好的露珠','◈']
];
const potion=[
 ['Find the missing blue sage.','找出漏掉的藍葉鼠尾草','❧'],
 ['Begin a fresh vial.','改用一個新瓶重新做','♙'],
 ['Add one moonmint leaf.','加入一片月薄荷','☾'],
 ['Add one blue sage leaf.','加入一片藍葉鼠尾草','❧'],
 ['Measure one drop of dew.','重新量一滴露珠','◈'],
 ['Check the blue light.','看看靈藥有沒有發出藍光','✦']
];
export const batch13Kinds=Object.freeze(Object.keys(text));
export const batch13Audio=Object.freeze({
 'bridge-construction':bridge.map(x=>x[0]),'little-robot':robot.map(x=>x[0]),'magic-potion':[...herbs,...potion].map(x=>x[0])
});
function frame(host,kind){const x=E('section','making making--'+kind),h=E('div','make-head'),[a,d,i]=text[kind];h.append(E('i','make-mark',i),Z('strong','',a),Z('small','',d));x.append(h);host.replaceChildren(x);return x;}
function foot(root,go,reset){
 const row=E('div','make-actions'),status=Z('span','make-status','');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const b=B('確認','magic-next make-go magic-zh',go),r=B('重來','make-neutral magic-zh',reset);row.append(status,r,b);root.append(row);return {b,status};
}
const say=(ui,s,render)=>{ui.status.textContent=s;render?.();};
function spanSection(root,done,speak,render){
 let phase=0,gap=false,orig=false,long=false,support=false,trial=false;const panel=E('div','make-body');root.append(panel);
 const ui=foot(root,()=>{
  if(phase===0&&gap&&orig){phase=1;paint();return;}
  if(phase===1){
   if(!trial||!long||!support){say(ui,'木板長度要剛好跨到兩端，下方也要有支撐。',render);return;}
   phase=2;paint();speak?.(bridge[5][0]);return;
  }
  if(phase===2)done();
 },()=>{phase=0;gap=orig=long=support=trial=false;paint();});
 function paint(){
  panel.replaceChildren();ui.status.textContent='';
  const svg=E('div','make-bridge');svg.dataset.long=String(long);svg.dataset.support=String(support);svg.dataset.trial=String(trial);
  svg.setAttribute('aria-hidden','true');
  svg.innerHTML='<svg viewBox="0 0 440 115"><path class="water" d="M77 84 Q179 74 254 85 T365 80 L365 112H78Z"/><path class="banks" d="M4 63 H98 V105 H4 Z M338 62 H436 V105 H338Z"/><path class="span-support" d="M188 94 L216 64 L245 94Z"/><path class="plank short" d="M92 64 H291"/><path class="plank long" d="M92 64 H343"/><path class="plank bowed" d="M92 64 Q217 96 343 64"/><path class="load" d="M205 52 L216 41 L227 52 L216 64Z"/></svg>';
  panel.append(svg);
  if(phase===0){
   const row=G('比較兩個長度','make-grid make-two');
   const measurements=Z('p','make-tip','量空間，再量木板。模型格數是遊戲練習。');
   const m=[...bridge.slice(0,2)].map(([en,cn,ic],i)=>{const b=card(en,cn,ic,()=>{if(i===0)gap=true;else orig=true;update();speak?.(en);});row.append(b);return b;});
   function update(){
    P(m[0],gap);P(m[1],orig);
    measurements.textContent=[gap?'兩端間距：6 格':'還沒量間距',orig?'短板：5 格':'還沒量短板'].join('。')+'。';
    ui.b.disabled=!(gap&&orig);
   }
   panel.append(measurements,row);ui.b.textContent='改用桌上模型';update();
  }else if(phase===1){
   const row=G('修改與測試模型');
   const buttons=bridge.slice(2,5).map(([en,cn,ic],i)=>{
    const b=card(en,cn,ic,()=>{
     if(i===0){long=!long;trial=false;}else if(i===1){support=!support;trial=false;}else trial=true;
     paint();panel.querySelectorAll('.make-bridge-action')[i]?.focus();speak?.(en);
    });b.classList.add('make-bridge-action');P(b,[long,support,trial][i]);row.append(b);return b;
   });
   const hint=!trial?'挑一根夠長的板，試著加支撐，再放小砝碼。':!long?'短板沒跨過間隙。':!support?'有跨到兩端，但模型承重時往下彎。':'模型的板跨到兩端，有支撐，承重時彎得較少。';
   panel.append(Z('p','make-tip',hint),row);ui.b.textContent='請工匠確認';ui.b.disabled=!trial;
  }else{
   panel.append(Z('p','make-tip','工匠檢查真橋是否平整、支撐是否穩固，先走過去試。等大人確認再一起過。'));ui.b.textContent='開始小考';ui.b.disabled=false;
  }
  render?.();
 }
 paint();
}
function code(root,done,speak,render){
 let stage=0,start=false,stop=false,at=0,edited=false,reset=true;
 let middle=2;const panel=E('div','make-body');root.append(panel);
 const ui=foot(root,()=>{
  if(stage===0){
   if(!(start&&stop))return;
   at=20;speak?.(robot[2][0]);stage=1;reset=false;paint();return;
  }
  if(stage===1){
   if(!edited||middle!==1||!reset){say(ui,'只修正第二張成藍燈，再讓機器人從零步重跑。',render);return;}
   at=20;speak?.(robot[2][0]);stage=2;paint();return;
  }
  if(stage===2)done();
 },()=>{stage=0;start=stop=edited=false;reset=true;at=0;middle=2;paint();});
 function paint(){
  panel.replaceChildren();ui.status.textContent='';
  const path=E('div','make-robot');path.dataset.stage=String(stage);path.dataset.step=String(at);
  const route=E('span','make-robot-road');route.setAttribute('aria-hidden','true');route.textContent='⌂ ─── ⚑';
  const stepText=Z('b','make-steps',String(at)+'／20 步');
  const codeRun=G('三張燈色指令');
  const line=[0,middle,2];line.forEach((h,i)=>{const c=E('i','make-light',String(i+1));c.dataset.lamp=['red','blue','yellow'][h];c.setAttribute('aria-label',robot[4+h][0]);codeRun.append(c);});
  path.append(route,stepText,codeRun);panel.append(path);
  if(stage===0){
   const g=G('設定起點和終點','make-grid make-two');
   [[0,start],[1,stop]].forEach(([idx,on])=>{const [en,cn,ic]=robot[idx],b=card(en,cn,ic,()=>{
    if(idx===0)start=!start;else stop=!stop;paint();panel.querySelectorAll('.make-code-pin')[idx]?.focus();speak?.(en);
   });b.classList.add('make-code-pin');P(b,on);g.append(b);});
   panel.append(Z('p','make-tip','設好起點與終點，跑一次原來的指令。'),g);ui.b.textContent='執行程式';ui.b.disabled=!(start&&stop);
  }else if(stage===1){
   panel.append(Z('p','make-tip','機器人跑到了旗子，但中間放成黃燈。只更換第二張，先不要動其他兩張。'));
   const options=G('換第二張燈色');
   robot.slice(4,7).forEach(([en,cn,ic],i)=>{const b=card(en,cn,ic,()=>{middle=i;edited=true;reset=false;paint();panel.querySelectorAll('.make-middle')[i]?.focus();speak?.(en);});b.classList.add('make-middle');b.dataset.lamp=['red','blue','yellow'][i];P(b,edited&&i===middle);options.append(b);});
   const z=card(...robot[3],()=>{if(edited){at=0;reset=true;paint();panel.querySelector('.make-reset-robot')?.focus();speak?.(robot[3][0]);}});
   z.classList.add('make-reset-robot');z.disabled=!edited;P(z,reset);panel.append(options,z);ui.b.textContent='從頭重跑';ui.b.disabled=!reset;
  }else{panel.append(Z('p','make-tip','紅色、藍色、黃色燈依序點亮，機器人在第 20 步停好。'));ui.b.textContent='開始小考';ui.b.disabled=false;}
  render?.();
 }
 paint();
}
function concoct(root,done,speak,render){
 const got=new Set(), recipe=[];let phase=0,missing=false,newVial=false;
 const panel=E('div','make-body');root.append(panel);
 const ui=foot(root,()=>{
  if(phase===0&&got.size===3){phase=1;paint();return;}
  if(phase===1&&missing&&newVial){phase=2;paint();return;}
  if(phase===2){
   if(new Set(recipe).size!==3){say(ui,'檢查三個圖卡都齊了：一片月薄荷、一片藍葉鼠尾草和重新量好的一滴露珠。',render);return;}
   phase=3;paint();speak?.(potion[5][0]);return;
  }
  if(phase===3)done();
 },()=>{phase=0;got.clear();recipe.length=0;missing=newVial=false;paint();});
 function paint(){
  panel.replaceChildren();ui.status.textContent='';
  const deco=E('div','make-brew');deco.dataset.phase=String(phase);deco.dataset.fresh=String(newVial);
  deco.setAttribute('aria-hidden','true');deco.innerHTML='<svg viewBox="0 0 440 99"><path class="vial" d="M199 11 H242 V39 L263 85 Q260 94 220 94 Q181 94 177 85 L199 39Z"/><path class="potion" d="M191 61 Q220 53 251 61 L262 85 Q260 94 220 94 Q181 94 178 85Z"/><circle cx="213" cy="55" r="5"/><circle cx="238" cy="45" r="4"/><path class="lantern" d="M323 79 H377 V49 H323 Z M331 49 Q350 22 369 49"/></svg>';
  panel.append(deco);
  if(phase===0){
   const grid=G('辨認老師圖卡上的材料','make-grid make-two');
   herbs.forEach(([en,cn,ic],i)=>{const x=card(en,cn,ic,()=>{
    if(i===1){speak?.(en);say(ui,'這片沒有月薄荷的銀色新月葉脈，先不要採。',render);return;}
    if(got.has(i))got.delete(i);else got.add(i);
    P(x,got.has(i));ui.b.disabled=got.size!==3;ui.status.textContent='';speak?.(en);
   });P(x,got.has(i));grid.append(x);});
   panel.append(Z('p','make-tip','按老師的圖卡認出三樣材料。這是故事裡給溫室燈籠的靈藥，不能喝。'),grid);ui.b.textContent='確認材料';ui.b.disabled=got.size!==3;
  }else if(phase===1){
   const line=G('檢查混濁的樣本','make-grid make-two');
   const a=card(...potion[0],()=>{missing=!missing;if(!missing)newVial=false;paint();panel.querySelectorAll('.make-potion-check')[0]?.focus();speak?.(potion[0][0]);});
   const b=card(...potion[1],()=>{newVial=!newVial;paint();panel.querySelectorAll('.make-potion-check')[1]?.focus();speak?.(potion[1][0]);});
   a.classList.add('make-potion-check');b.classList.add('make-potion-check');P(a,missing);P(b,newVial);b.disabled=!missing;line.append(a,b);
   panel.append(Z('p','make-tip','第一小份變混濁了。比較配方，找到缺的材料，不在舊瓶裡亂加。'),line);ui.b.textContent='準備重做';ui.b.disabled=!(missing&&newVial);
  }else if(phase===2){
   const line=G('核對新靈藥的材料'),timer=Z('p','make-tip','');const cards=[2,0,1].map(i=>{
    const [en,cn,ic]=potion[i+2];const x=card(en,cn,ic,()=>{
     let j=recipe.indexOf(i);if(j>=0)recipe.splice(j,1);else recipe.push(i);update();speak?.(en);
    });line.append(x);return [i,x];
   });
   function update(){
    cards.forEach(([i,x])=>P(x,recipe.includes(i)));
    timer.textContent=recipe.length?'已核對 '+recipe.length+'／3：'+recipe.map(v=>potion[v+2][1]).join('、'):'對照圖卡，逐一核對三樣材料。可重點一張拿回。';
    ui.b.disabled=recipe.length!==3;ui.status.textContent='';
   }
   panel.append(timer,line);ui.b.textContent='請老師檢查';update();
  }else{
   panel.append(Z('p','make-tip','藍光出現了。老師把靈藥倒進有蓋的燈籠，照亮溫室小徑。'));ui.b.textContent='開始小考';ui.b.disabled=false;
  }
  render?.();
 }
 paint();
}
export function mountBatch13Challenge(host,{kind,onDone,onPreview,onRender}){
 const make={'bridge-construction':spanSection,'little-robot':code,'magic-potion':concoct}[kind];if(!make)throw new Error('Unknown making challenge');
 const root=frame(host,kind);let closed=false;make(root,()=>{if(closed)return;closed=true;root.querySelectorAll('button').forEach(x=>x.disabled=true);onDone();},onPreview,onRender);
 return ()=>{closed=true;root.remove();};
}

