const el=(tag,cls='',content)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(content!==undefined)n.textContent=content;return n};
const b=(label,cls,act)=>{const n=el('button',cls,label);n.type='button';n.addEventListener('click',act);return n};
const z=(tag,cls,value)=>el(tag,cls+' magic-zh',value);
const p=(btn,isset)=>btn.setAttribute('aria-pressed',String(isset));
const en=(tag,cls,value)=>{const n=el(tag,cls,value);n.lang='en';return n};
const title={genie:['神燈的願望廣場','留一個值得分享的願望','✦'],music:['音樂王國','聽了再合奏','♫'],time:['時間城堡','照顧今天的行程','◷']};
const info=(btn,name,desc,icon)=>{
 const box=el('span','atelier-label');box.append(en('b','',name),z('small','',desc));
 if(icon){const mark=el('i','atelier-symbol',icon);mark.setAttribute('aria-hidden','true');btn.append(mark);}
 btn.append(box);return btn;
};
const group=(label,cls='atelier-grid')=>{const g=el('div',cls);g.setAttribute('role','group');g.setAttribute('aria-label',label);return g};
const phrases={
 genie:{items:[['Keep the train.','留下小火車','▣',2],['Keep the balloon.','留下氣球','●',1],['Keep the gold crown.','留下金冠','♛',1],['Keep the silver crown.','留下銀冠','♕',1],['Keep the huge castle.','留下大城堡','▥',4]],tracks:[['Build a small bridge.','搭一座小橋','⌒'],['Add a piece of track.','接一段軌道','═']]},
 music:{prompt:'Clap, tap, tap.',pads:[['Clap.','拍手','✣'],['Tap.','敲鼓','◉']]},
 time:{clock:[['Morning','早上','☀',8],['Noon','中午','◉',12],['Evening','傍晚','☾',6]],jobs:[['Pack a suitcase.','整理行李','▣'],['Get the ticket.','拿好火車票','▤'],['Eat lunch on the train.','在火車上吃午餐','◒']]}
};
export const batch08Kinds=Object.freeze(Object.keys(title));
export const batch08Audio=Object.freeze({
 genie:[...phrases.genie.items,...phrases.genie.tracks].map(x=>x[0]),
 music:[phrases.music.prompt,...phrases.music.pads.map(x=>x[0])],
 time:[...phrases.time.clock,...phrases.time.jobs].map(x=>x[0]),
});
function base(host,kind){const root=el('section','atelier atelier--'+kind),hdr=el('header','atelier-head'),[t,d,i]=title[kind];const seal=el('span','atelier-seal',i);seal.setAttribute('aria-hidden','true');hdr.append(seal,z('strong','',t),z('small','',d));root.append(hdr);host.replaceChildren(root);return root;}
function nav(root,go,reset){
 const bar=el('div','atelier-actions'), note=z('span','atelier-note','');note.setAttribute('role','status');note.setAttribute('aria-live','polite');
 const r=b('重來','atelier-reset magic-zh',reset), c=b('繼續','magic-next atelier-go magic-zh',go);
 bar.append(note,r,c);root.append(bar);return {c,note};
}
const msg=(ui,value,render)=>{ui.note.textContent=value;render?.();};
function wishes(root,finish,preview,render){
 let stage=0;const retained=new Set([0,1,2,3,4]), track=new Set(), panel=el('div','atelier-body');root.append(panel);
 const ui=nav(root,()=>{
  if(stage===0){
   if(retained.size!==1||!retained.has(0)){msg(ui,'故事裡，留下小火車就有空間和朋友一起玩。',render);return;}
   stage=1;draw();return;
  }
  if(stage===1&&track.size===2){stage=2;draw();return;}
  if(stage===2)finish();
 },()=>{retained.clear();for(let i=0;i<5;i++)retained.add(i);track.clear();stage=0;draw();});
 function draw(){
  panel.replaceChildren();ui.note.textContent='';
  const slots=el('div','atelier-capacity'), board=el('div','atelier-board');
  slots.setAttribute('role','meter');slots.setAttribute('aria-label','廣場占用格數');slots.setAttribute('aria-valuemin','0');slots.setAttribute('aria-valuemax','9');
  if(stage===0){
   const hint=z('p','atelier-tip','點卡片收回願望，按故事選一件能跟朋友分享的玩具。色格越多，佔的地方越大。');
   const list=group('願望箱');
   const cards=phrases.genie.items.map(([name,zh,ic,size],i)=>{
    const card=info(b('','atelier-card',()=>{if(retained.has(i))retained.delete(i);else retained.add(i);update();preview?.(name);}),name,zh+' · '+size+' 格',ic);
    list.append(card);return card;
   });
   const status=z('b','atelier-cap-label','');board.append(slots,status);panel.append(board,hint,list);
   function update(){
    const using=cards.reduce((sum,_,i)=>sum+(retained.has(i)?phrases.genie.items[i][3]:0),0);slots.replaceChildren();
    for(let i=0;i<9;i++)slots.append(el('i',i<using?(i<4?'used':'overflow'):i<4?'free':''));
    slots.setAttribute('aria-valuenow',String(using));status.textContent='用掉 '+using+' 格／可玩空間 4 格';cards.forEach((card,i)=>p(card,retained.has(i)));
    ui.note.textContent='';ui.c.disabled=retained.size!==1;
   }
   ui.c.textContent='確定這個願望';update();
  }else{
   const line=group('火車軌道','atelier-track');line.dataset.finished=String(stage===2);
   const signal=el('span','atelier-train','▣');signal.setAttribute('aria-hidden','true');line.append(signal);
   const parts=phrases.genie.tracks.map(([name,zh,ic],i)=>{
    const card=info(b('','atelier-card',()=>{if(stage!==1)return;if(track.has(i))track.delete(i);else track.add(i);p(card,track.has(i));ui.c.disabled=track.size!==2;preview?.(name);}),name,zh,ic);
    p(card,track.has(i));card.disabled=stage===2;line.append(card);return card;
   });
   panel.append(line,z('p','atelier-tip',stage===2?'軌道接通了，小火車可以讓大家輪流玩。':'接上小橋和一段軌道，讓朋友也能一起玩。'));
   ui.c.textContent=stage===2?'開始小考':'開動小火車';ui.c.disabled=stage===1&&track.size!==2;
  }
  render?.();
 }
 draw();
}
function playBeats(root,finish,preview,render){
 const expected=[0,1,1], recorded=[], pending=new Set(), sounds=new Set();let stage=0,token=0,ac;
 const panel=el('div','atelier-body');root.append(panel);
 const stageArt=el('div','atelier-stage');stageArt.innerHTML='<svg viewBox="0 0 440 90" aria-hidden="true"><path d="M25 73 Q117 14 220 66 T415 73" /><path d="M25 79 H415"/></svg>';
 const boxes=el('div','atelier-beat');boxes.setAttribute('aria-label','已選節奏順序');boxes.setAttribute('role','status');stageArt.append(boxes);
 const top=el('div','atelier-rhythm-top');
 const hear=b('▶ 聽節奏','atelier-reset magic-zh',()=>{if(stage===0)listen();});hear.setAttribute('aria-label','重聽節奏');
 const speak=b('🔊 聽英文','atelier-reset magic-zh',()=>{if(stage===0){clearReplay();preview?.(phrases.music.prompt);}});speak.hidden=!preview;
 const undo=b('↶ 上一拍','atelier-reset magic-zh',()=>{if(stage!==0)return;clearReplay();recorded.pop();refresh();});
 top.append(hear,speak,undo);
 const pads=group('打節奏','atelier-grid atelier-two');
 const buttons=phrases.music.pads.map(([name,zh,ic],i)=>info(b('','atelier-card',()=>{
  if(stage!==0||recorded.length>=3)return;
  clearReplay();recorded.push(i);sound(i);refresh();
 }),name,zh,ic));
 pads.append(...buttons);
 panel.append(stageArt,top,z('p','atelier-tip','先聽拍子，再慢慢按三下。可以重聽，也能刪掉上一拍，不限時間。'),pads);
 const ui=nav(root,()=>{
  if(stage===1){finish();return;}
  if(recorded.length!==3)return;
  if(!recorded.every((x,i)=>x===expected[i])){msg(ui,'還不是這個節奏。可以重聽，或用「上一拍」修改。',render);return;}
  stage=1;clearReplay();refresh();msg(ui,'你帶回了拍手、敲鼓、敲鼓的節奏。',render);
 },()=>{stage=0;clearReplay();recorded.length=0;refresh();});
 function clearReplay(){token++;for(const t of pending)clearTimeout(t);pending.clear();delete stageArt.dataset.beat;for(const n of sounds){try{n.stop();}catch{}}sounds.clear();}
 function sound(index){
  try {
   const C=globalThis.AudioContext??globalThis.webkitAudioContext;if(!C)return;ac??=new C();
   if(ac.state==='suspended')Promise.resolve(ac.resume()).catch(()=>{});
   const wave=ac.createOscillator(),gain=ac.createGain(),now=ac.currentTime;
   wave.type=index===0?'triangle':'sine';wave.frequency.setValueAtTime(index===0?650:170,now);wave.frequency.exponentialRampToValueAtTime(index===0?400:85,now+.11);
   gain.gain.setValueAtTime(.075,now);gain.gain.exponentialRampToValueAtTime(.0005,now+.16);
   wave.connect(gain);gain.connect(ac.destination);sounds.add(wave);wave.onended=()=>{sounds.delete(wave);wave.disconnect();gain.disconnect();};wave.start(now);wave.stop(now+.17);
  } catch {}
 }
 function delayed(fn,ms){const id=setTimeout(()=>{pending.delete(id);fn();},ms);pending.add(id);}
 function listen(){
  clearReplay();const my=token;
  expected.forEach((v,i)=>{
   const run=()=>{if(my!==token)return;stageArt.dataset.beat=String(v);sound(v);};
   if(i===0)run();else delayed(run,420*i);
  });
  delayed(()=>{if(my===token)delete stageArt.dataset.beat;},3*420);
 }
 function refresh(){
  boxes.replaceChildren();for(let i=0;i<3;i++){
   const v=recorded[i], cell=el('i',v===undefined?'':'has',v===undefined?String(i+1):v===0?'✣':'◉');
   cell.setAttribute('aria-label',v===undefined?'空拍':phrases.music.pads[v][0]);boxes.append(cell);
  }
  hear.disabled=stage!==0;speak.disabled=stage!==0;undo.disabled=stage!==0||!recorded.length;
  buttons.forEach(x=>x.disabled=stage!==0||recorded.length>=3);
  ui.c.textContent=stage===0?'確認節奏':'開始小考';ui.c.disabled=stage===0&&recorded.length!==3;
  ui.note.textContent='';render?.();
 }
 refresh();return ()=>{clearReplay();if(ac)Promise.resolve(ac.close()).catch(()=>{});};
}
function journey(root,finish,preview,render){
 let phase=0,slot=0,chosen=-1;const routine=[], panel=el('div','atelier-body');root.append(panel);
 const ui=nav(root,()=>{
  if(phase===0){
   if(chosen!==slot){msg(ui,'再看看鐘面和一天的順序。',render);return;}
   slot++;chosen=-1;if(slot===3)phase=1;draw();panel.querySelector('.atelier-tip')?.focus();return;
  }
  if(phase===1){
   if(routine.join(',')!=='0,1,2'){msg(ui,'上火車前先準備行李、拿好票；午餐在車上。',render);return;}
   phase=2;draw();return;
  }
  if(phase===2)finish();
 },()=>{phase=0;slot=0;chosen=-1;routine.length=0;draw();});
 function draw(){
  panel.replaceChildren();ui.note.textContent='';
  if(phase===0){
   const watch=el('div','atelier-clock');const [,,mark,hour]=phrases.time.clock[slot];
   watch.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" /><text x="50" y="20">12</text><text x="82" y="54">3</text><text x="50" y="87">6</text><text x="17" y="54">9</text><path class="minute" d="M50 50 V23"/><path class="hour" d="M50 50 V33" transform="rotate('+String(hour%12*30)+' 50 50)"/><circle class="pin" cx="50" cy="50" r="3" /></svg>';
   const face=z('b','atelier-clock-label',slot===0?'08:00':slot===1?'12:00':'18:00');
   watch.setAttribute('role','img');watch.setAttribute('aria-label',face.textContent+'，時鐘練習');watch.append(face);
   const list=group('辨認時段'), order=[[1,0,2],[0,2,1],[2,0,1]][slot];
   const options=order.map(i=>{const [name,zh,ic]=phrases.time.clock[i];return info(b('','atelier-card',()=>{chosen=i;options.forEach((x,j)=>p(x,i===order[j]));ui.c.disabled=false;preview?.(name);ui.note.textContent='';}),name,zh,ic)});
   options.forEach((x,j)=>p(x,chosen===order[j]));list.append(...options);
   const hint=z('p','atelier-tip','看鐘面，選對時段。這是練習時間，不是故事裡的指定鐘點。');hint.tabIndex=-1;
   panel.append(watch,hint,list);ui.c.textContent='確認時段';ui.c.disabled=chosen<0;
  } else if(phase===1){
   const choices=group('把旅程排成時間線'), placed=group('已排順序','atelier-timeline');
   const cards=[2,0,1].map(i=>{const [name,zh,ic]=phrases.time.jobs[i];const card=info(b('','atelier-card',()=>{
    const previous=routine.indexOf(i);if(previous>=0)routine.splice(previous,1);else routine.push(i);update();preview?.(name);
   }),name,zh,ic);choices.append(card);return [card,i];});
   function update(){
    placed.replaceChildren();for(let j=0;j<3;j++){const i=routine[j], tag=z('i','',i===undefined?String(j+1):String(j+1)+' '+phrases.time.jobs[i][1]);placed.append(tag);}
    cards.forEach(([x,i])=>p(x,routine.includes(i)));ui.c.disabled=routine.length!==3;ui.note.textContent='';render?.();
   }
   panel.append(placed,z('p','atelier-tip','照故事先後點三張卡，再點同一張可收回重排。'),choices);ui.c.textContent='確認行程';update();
  }else{
   const banner=el('div','atelier-trip','🚃　✎');banner.setAttribute('aria-hidden','true');
   panel.append(banner,z('p','atelier-tip','準時搭車，在車上吃午餐，慢慢享受旅程。'));ui.c.textContent='開始小考';ui.c.disabled=false;
  }
  render?.();
 }
 draw();
}
export function mountBatch08Challenge(host,{kind,onDone,onPreview,onRender}){
 const make={genie:wishes,music:playBeats,time:journey}[kind];if(!make)throw new Error('Unknown workshop');
 const root=base(host,kind);let closed=false,cleanup;
 cleanup=make(root,()=>{if(closed)return;closed=true;cleanup?.();root.querySelectorAll('button').forEach(x=>x.disabled=true);onDone();},onPreview,onRender);
 return ()=>{if(!closed){closed=true;cleanup?.();}root.remove();};
}

