const n=(t,c='',v)=>{const x=document.createElement(t);if(c)x.className=c;if(v!==undefined)x.textContent=v;return x};
const zh=(t,c,v)=>n(t,c+' magic-zh',v);
const bn=(v,c,f)=>{const x=n('button',c,v);x.type='button';x.addEventListener('click',f);return x};
const press=(x,y)=>x.setAttribute('aria-pressed',String(y));
const grp=(label,c)=>{const g=n('div',c);g.setAttribute('role','group');g.setAttribute('aria-label',label);return g};
const text=(x,en,cn,sign)=>{if(sign){const i=n('i','hab-symbol',sign);i.setAttribute('aria-hidden','true');x.append(i);} const t=n('span','hab-label'),b=n('b','',en);b.lang='en';t.append(b,zh('small','',cn));x.append(t);return x;};
const visual={
 bears:['三隻小熊的夜晚','用手電筒找線索','◑'],
 mermaid:['美人魚的珊瑚花園','清垃圾，留棲地','≈'],
 elf:['小精靈的森林','讓季節轉起來','✿']
};
const stations=[['Find the branch.','照窗外的樹枝','branch',15],['Check the curtain.','照窗簾旁','curtain',48],['Look at the chair.','照會發出聲音的椅子','chair',80],['Light the ball.','照圓球','ball',65]];
const bearQuestions=[
 {q:'What made the shadow on the wall?',cn:'牆上的大影子是什麼造成的？',choices:[['The moving branch.','搖動的樹枝'],['The rocking chair.','搖動的椅子'],['The ball.','圓球']],correct:0},
 {q:'What made the little creak?',cn:'小小的嘎吱聲是哪裡來的？',choices:[['The round ball.','圓球'],['The rocking chair.','搖動的椅子'],['The window.','窗戶']],correct:1}
];
const reefItems=[
 ['Coral','珊瑚','♆','coral',0],['Plastic bottle','塑膠瓶','▯','bottle',1],['Seaweed','海草','≈','weed',0],['Shell','貝殼','◒','shell',0]
];
const seasons=[
 ['Spring','春天','✿',['Buds begin to open.','芽開始綻開。']],
 ['Summer','夏天','☀',['Sit under green trees.','坐在綠樹下。']],
 ['Autumn','秋天','❧',['Leaves turn orange.','葉子變成橘色。']],
 ['Winter','冬天','❄',['The woods have quiet days.','森林迎來安靜的日子。']]
];
const signs=[['The bud opens.','花苞開花。','✿'],['The apple is ripe.','蘋果熟了。','●'],['The bird tries a new flight.','小鳥試著飛翔。','◇']];
export const batch09Kinds=Object.freeze(Object.keys(visual));
export const batch09Audio=Object.freeze({
 bears:[...stations.map(x=>x[0]),...bearQuestions.flatMap(x=>[x.q,...x.choices.map(y=>y[0])])].filter((x,i,a)=>a.indexOf(x)===i),
 mermaid:[...reefItems.map(x=>x[0]),'Keep the habitat.','Remove the litter.','The crab comes back.'],
 elf:[...seasons.map(x=>x[0]),...seasons.map(x=>x[3][0]),...signs.map(x=>x[0])],
});
function frame(host,kind){
 const x=n('section','habitat habitat--'+kind),h=n('div','hab-head'),[title,sub,mark]=visual[kind];
 h.append(n('i','hab-mark',mark),zh('strong','',title),zh('small','',sub));x.append(h);host.replaceChildren(x);return x;
}
function controls(root,onAccept,onClear){
 const bar=n('div','hab-actions'),status=zh('span','hab-status','');
 status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const reset=bn('重來','hab-neutral magic-zh',onClear), accept=bn('繼續','magic-next hab-confirm magic-zh',onAccept);
 bar.append(status,reset,accept);root.append(bar);return {accept,status};
}
const say=(ui,st,render)=>{ui.status.textContent=st;render?.();};
function shadow(root,done,speak,render){
 let axis=-1,qIndex=0,answer=-1,phase=0;const found=new Set(), body=n('div','hab-body');root.append(body);
 const ui=controls(root,()=>{
  if(phase===0&&found.has(0)&&found.has(2)){phase=1;draw();return;}
  if(phase===1){
   if(answer!==bearQuestions[qIndex].correct){say(ui,'再照照看，是哪樣東西動了或發出聲音？',render);return;}
   qIndex++;answer=-1;if(qIndex===bearQuestions.length)phase=2;draw();return;
  }
  if(phase===2)done();
 },()=>{axis=-1;qIndex=0;answer=-1;phase=0;found.clear();draw();});
 function draw(){
  body.replaceChildren();ui.status.textContent='';
  const room=n('div','hab-room');room.setAttribute('aria-hidden','true');
  room.innerHTML='<svg viewBox="0 0 440 120" preserveAspectRatio="xMidYMid meet"><g id="night"><path class="floor" d="M0 98 H440"/><path class="window" d="M35 27 H118 V83 H35 Z M76 27 V83 M35 55 H118"/><path class="branch" d="M42 76 Q75 54 97 42 L110 37 M76 56 L67 40 M90 47 L97 61"/><path class="curtain" d="M182 23 H217 L226 90 Q206 77 172 91Z"/><path class="chair" d="M322 42 V75 H355 V98 M334 75 V99 M351 42 V74 M318 55 H353"/><circle class="ball" cx="260" cy="90" r="9"/></g></svg>';
  const clue=zh('span','hab-wall-result',phase===2?'原來不是怪物。':''), beam=n('span','hab-beam');
  room.append(beam,clue);body.append(room);
  const look=grp('手電筒照射方向','hab-grid hab-four');
  const lights=stations.map(([en,cn,key,x],i)=>{
   const target=text(bn('','hab-choice',()=>{axis=i;found.add(i);light();speak?.(en);}),en,cn);
   look.append(target);return target;
  });
  const names=['樹枝在動，牆上有彎曲的影子。','窗簾在晃，後面沒有怪物。','椅子搖了一下，發出嘎吱聲。','燈照著球，影子是圓的。'];
  const fact=zh('p','hab-tip','');
  function light(){
   lights.forEach((x,i)=>press(x,i===axis));room.dataset.aim=stations[axis]?.[2]??'none';
   room.style.setProperty('--beam',String(stations[axis]?.[3]??50)+'%');
   fact.textContent=axis<0?'先照一照，再猜影子和聲音從哪裡來。':names[axis];
   if(phase===0)ui.accept.disabled=!(found.has(0)&&found.has(2));
   ui.status.textContent='';render?.();
  }
  if(phase<2){body.append(fact,look);light();}
  if(phase===0){ui.accept.textContent='一起說出線索';return;}
  if(phase===1){
   const q=bearQuestions[qIndex], hint=n('p','hab-tip'), en=n('b','',q.q);en.lang='en';hint.append(en,zh('span','',q.cn));
   const listen=bn('🔊','hab-neutral',()=>speak?.(q.q));listen.hidden=!speak;listen.setAttribute('aria-label','重聽題目');hint.append(listen);
   const a=grp('選擇線索來源','hab-grid');
   const choices=q.choices.map(([en,cn],i)=>{const card=text(bn('','hab-choice',()=>{
    answer=i;choices.forEach((x,j)=>press(x,i===j));ui.accept.disabled=false;speak?.(en);ui.status.textContent='';
   }),en,cn);press(card,i===answer);a.append(card);return card;});
   body.append(hint,a);ui.accept.textContent='確認觀察';ui.accept.disabled=answer<0;
  } else {body.append(zh('p','hab-tip','先看清楚再猜，也可以請人陪你查一查。'));ui.accept.textContent='開始小考';ui.accept.disabled=false;}
  render?.();
 }
 draw();
}
function conserve(root,done,speak,render){
 const state=[null,null,null,null];let active=-1,complete=false;
 const body=n('div','hab-body');root.append(body);
 const ui=controls(root,()=>{
  if(complete){done();return;}
  if(!state.every((x,i)=>x===reefItems[i][4])){say(ui,'海草、貝殼和珊瑚是棲地，塑膠瓶才是垃圾。可以放回再選。',render);return;}
  complete=true;draw();speak?.('The crab comes back.');
 },()=>{state.fill(null);active=-1;complete=false;draw();});
 function draw(){
  body.replaceChildren();ui.status.textContent='';
  const strip=n('div','hab-reef');strip.setAttribute('aria-hidden','true');
  strip.innerHTML='<svg viewBox="0 0 440 105"><path class="seabed" d="M0 88 Q70 69 146 90 T306 87 T440 89 V105H0Z"/><path class="current" d="M20 22 Q105 6 210 22 T420 22"/></svg>';
  reefItems.forEach(([en,cn,icon,key],i)=>{
   if(state[i]!==1){const obj=n('i','hab-reef-obj',icon);obj.dataset.item=key;obj.style.left=(13+i*22)+'%';strip.append(obj);}
  });
  if(complete)strip.append(n('i','hab-crab','🦀'));
  body.append(strip);
  if(complete){body.append(zh('p','hab-tip','小螃蟹回家了。留下遮蔽處，珊瑚花園才有生命。'));ui.accept.textContent='開始小考';ui.accept.disabled=false;render?.();return;}
  body.append(zh('p','hab-tip','點一件物品，再選留在海底或送去清掉。想修改就重選那件。'));
  const tray=grp('觀察海底物品','hab-grid hab-four');
  const bins=grp('放到哪裡','hab-grid hab-two');
  const rows=reefItems.map(([en,cn,ic,key],i)=>{
   const card=text(bn('','hab-choice',()=>{
    active=i;rows.forEach((x,j)=>press(x,i===j));targets.forEach(x=>x.disabled=false);speak?.(en);
    ui.status.textContent='';
   }),en,cn,ic);press(card,i===active);card.dataset.key=key;
   if(state[i]!==null)card.append(zh('em','hab-tag',state[i]===0?'已留':'已移'));tray.append(card);return card;
  });
  const targets=[['Keep the habitat.','留在棲地','♆'],['Remove the litter.','清走垃圾','▣']].map(([en,cn,ic],i)=>{
   const dst=text(bn('','hab-choice',()=>{if(active<0)return;const which=active;state[which]=i;active=-1;draw();body.querySelector('[data-key="'+reefItems[which][3]+'"]')?.focus();speak?.(en);}),en,cn,ic);
   dst.disabled=active<0;bins.append(dst);return dst;
  });
  body.append(tray,bins);ui.accept.textContent='檢查海底花園';ui.accept.disabled=state.some(x=>x===null);render?.();
 }
 draw();
}
function grow(root,done,speak,render){
 let rotation=0,progress=0,phase=0;const body=n('div','hab-body');root.append(body);
 const ui=controls(root,()=>{
  if(phase===0){if(rotation%4!==progress){say(ui,'照故事順序轉：春、夏、秋、冬。',render);return;}progress++;if(progress===4)phase=1;draw();return;}
  if(phase===1){phase=2;progress=0;draw();return;}
  if(phase===2&&progress===3)done();
 },()=>{rotation=0;progress=0;phase=0;draw();});
 function draw(){
  body.replaceChildren();ui.status.textContent='';
  const step=rotation%4,[season,cn,sign,[phrase,ex]]=seasons[step];
  const wheel=n('div','hab-seasons');wheel.dataset.step=String(step);wheel.setAttribute('aria-hidden','true');
  wheel.innerHTML='<svg viewBox="0 0 280 140"><circle class="season-dial" cx="140" cy="69" r="52"/><path d="M140 13 L133 24 L147 24Z"/><path d="M140 118 V132 M75 69 H87 M193 69 H205"/></svg>';
  const name=n('b','hab-season-mark',sign);wheel.append(name);body.append(wheel);
  if(phase===0){
   const seasonName=n('p','hab-tip');const en=n('b','',season);en.lang='en';seasonName.append(en,zh('span','',cn+'：'+ex));
   const moves=grp('轉動季節','hab-grid hab-three');
   const turn=(delta,control)=>{rotation=(rotation+4+delta)%4;draw();body.querySelector('.'+control)?.focus();speak?.(seasons[rotation%4][0]);};
   moves.append(bn('← 上一季','hab-neutral hab-prev magic-zh',()=>turn(-1,'hab-prev')),bn('🔊 聽這一季','hab-neutral magic-zh',()=>speak?.(phrase)),bn('下一季 →','hab-neutral hab-next magic-zh',()=>turn(1,'hab-next')));
   moves.children[1].hidden=!speak;
   body.append(zh('p','hab-tip','從春季開始，每次轉到下一季，再按確認。'),seasonName,moves);
   ui.accept.textContent='確認第 '+String(progress+1)+' 季';ui.accept.disabled=false;
  }else if(phase===1){
   body.append(zh('p','hab-tip','雪會融化，春天還會回來。Nori 準備讓森林繼續長大。'));
   ui.accept.textContent='解除凍結';ui.accept.disabled=false;
  }else{
   const garden=grp('森林慢慢長大','hab-grid');
   signs.forEach(([en,cn,ic],i)=>{
    const card=text(bn('','hab-choice',()=>{
     if(i!==progress)return;progress++;draw();
     body.querySelector('.hab-growing:not([disabled])')?.focus();speak?.(en);
    }),en,cn,ic);card.classList.add('hab-growing');prGrow(card,i);card.disabled=i!==progress;garden.append(card);
   });
   body.append(zh('p','hab-tip',progress===3?'小鳥飛起來了。學一件新事，不必一次全部學會。':'前進一天，看看花、蘋果、小鳥怎麼慢慢長大。'),garden);
   ui.accept.textContent='開始小考';ui.accept.disabled=progress!==3;
  }
  render?.();
 }
 function prGrow(card,i){if(i<progress)card.dataset.grown='true';}
 draw();
}
export function mountBatch09Challenge(host,{kind,onDone,onPreview,onRender}){
 const make={bears:shadow,mermaid:conserve,elf:grow}[kind];if(!make)throw new Error('Unknown habitat');
 const root=frame(host,kind);let dead=false;make(root,()=>{if(dead)return;dead=true;root.querySelectorAll('button').forEach(x=>x.disabled=true);onDone();},onPreview,onRender);
 return ()=>{dead=true;root.remove();};
}

