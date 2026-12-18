const el=(t,c='',v)=>{const x=document.createElement(t);if(c)x.className=c;if(v!==undefined)x.textContent=v;return x};
const zh=(t,c,v)=>el(t,c+' magic-zh',v);
const en=(t,c,v)=>{const x=el(t,c,v);x.lang='en';return x};
const bt=(v,c,fn)=>{const x=el('button',c,v);x.type='button';x.addEventListener('click',fn);return x};
const press=(x,v)=>x.setAttribute('aria-pressed',String(v));
const grp=(label,c='signal-grid')=>{const x=el('div',c);x.setAttribute('role','group');x.setAttribute('aria-label',label);return x};
const card=(enText,cn,act,mark)=>{
 const x=bt('','signal-card',act),t=el('span','signal-label');
 if(mark){const i=el('i','signal-symbol',mark);i.setAttribute('aria-hidden','true');x.append(i);}
 t.append(en('b','',enText),zh('small','',cn));x.append(t);return x;
};
const names={parrot:['鸚鵡送信','等對方說完','◈'],volcano:['小火山怪 Tobi','身體的訊號','▲'],mirror:['魔法鏡嘉年華','每個人的長處','✦']};
const notes=[
 ['Deliver the letter to Rabbit.','把信送給兔子。'],
 ['Look for the blue door with a moon.','找門上有月亮的藍門。'],
 ['Take the path past the flowers.','走過花朵旁的那條小路。']
];
const deliveries=[
 {prompt:['Who is the letter for?','誰要收這封信？'],ops:[['Squirrel','松鼠','♧'],['Rabbit','兔子','♘'],['Hedgehog','刺蝟','❋']],right:1},
 {prompt:['Which door matches the envelope?','哪一扇門和信封的月亮相符？'],ops:[['Brown door','棕色門','▯'],['Green door','綠色門','▯'],['Blue door with a moon','有月亮的藍門','☾']],right:2},
 {prompt:['Which path should Pippa take?','Pippa 要走哪條路？'],ops:[['The path past the flowers','經過花朵的小路','✿'],['The path by the rocks','經過石頭的小路','◩'],['The path into the trees','走進樹林的小路','♧']],right:0},
];
const body=[
 ['Hot cheeks','臉頰發熱','◉'],['Tight fists','緊握拳頭','●'],['Raised shoulders','肩膀聳起','▲']
];
const relax=[
 ['Open your hands.','把手指放鬆、攤開','✋'],['Let your shoulders drop.','放下肩膀','↓']
];
const talk=[
 ['I wanted you to stay.','我希望你留下來。'],
 ['You must play right now.','你現在一定要跟我玩。']
];
const friends=[
 ['Rabbit','兔子','♘'],['Swan','天鵝','❧'],['Owl','貓頭鷹','◉'],['Gail','瑜瑜','✦']
];
const starJobs=[
 ['Bring back the far pieces.','找回掉得遠的碎片','↗',0],
 ['Match similar curves.','比一比相似的曲線','⌒',1],
 ['Check the last corner.','查看最後一個角','◩',2],
 ['Put the pieces in order.','把拼片排好','▥',3]
];
export const batch10Kinds=Object.freeze(Object.keys(names));
export const batch10Audio=Object.freeze({
 parrot:[...notes.map(x=>x[0]),...deliveries.flatMap(x=>[x.prompt[0],...x.ops.map(o=>o[0])]),'Wait and listen to the reply.'],
 volcano:[...body.map(x=>x[0]),'Move to a cool, shady spot.',...relax.map(x=>x[0]),...talk.map(x=>x[0]),'Try again.'],
 mirror:[...friends.map(x=>x[0]),...starJobs.map(x=>x[0]),'Everyone helped in a different way.'],
});
function base(host,kind){
 const root=el('section','signal signal--'+kind),head=el('div','signal-head'),[name,desc,mark]=names[kind];
 const i=el('i','signal-mark',mark);i.setAttribute('aria-hidden','true');head.append(i,zh('strong','',name),zh('small','',desc));
 root.append(head);host.replaceChildren(root);return root;
}
function footer(root,confirm,reset){
 const row=el('div','signal-footer'), status=zh('span','signal-status','');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const c=bt('確認','magic-next signal-confirm magic-zh',confirm),r=bt('重來','signal-quiet magic-zh',reset);
 row.append(status,r,c);root.append(row);return {c,status};
}
function msg(ui,s,render){ui.status.textContent=s;render?.();}
function mail(root,done,preview,render){
 let phase=0,page=0,step=0,pick=-1,wait=false;
 const area=el('div','signal-body');root.append(area);
 const ui=footer(root,()=>{
  if(phase===0){
   if(page<2){page++;draw();preview?.(notes[page][0]);return;}
   phase=1;draw();return;
  }
  if(phase===1){
   if(pick!==deliveries[step].right){msg(ui,'跟完整的地址對不上，可以重聽線索再選。',render);return;}
   step++;pick=-1;if(step===deliveries.length)phase=2;draw();return;
  }
  if(phase===2&&wait)done();
 },()=>{phase=page=step=0;pick=-1;wait=false;draw();});
 function draw(){
  area.replaceChildren();ui.status.textContent='';
  const route=el('div','signal-mail');route.setAttribute('aria-hidden','true');
  route.innerHTML='<svg viewBox="0 0 440 84" preserveAspectRatio="none"><path d="M25 65 Q97 12 169 54 T314 45 T414 23"/><path d="M60 70 L81 51 M263 61 L284 40"/></svg>';
  const token=el('b','signal-letter','✉');token.style.left=(phase===0?10:phase===2?85:27+step*20)+'%';route.append(token);area.append(route);
  if(phase===0){
   const [name,cn]=notes[page],line=el('p','signal-tip');line.append(en('b','',name),zh('span','',cn));
   const hear=bt('🔊 重聽','signal-quiet magic-zh',()=>preview?.(name));hear.hidden=!preview;
   area.append(zh('p','signal-tip','先讓寄件人把地址說完。第 '+String(page+1)+'／3 句'),line,hear);
   ui.c.textContent=page===2?'我聽完了':'繼續聽';ui.c.disabled=false;render?.();return;
  }
  if(phase===1){
   const current=deliveries[step],[question,qZh]=current.prompt;
   const clues=grp('重聽地址線索','signal-grid signal-clues');notes.forEach(([enTxt,cn],i)=>{const replay=card('Clue '+(i+1),cn,()=>preview?.(enTxt));clues.append(replay);});
   const prompt=el('p','signal-tip');prompt.append(en('b','',question),zh('span','',qZh));const hear=bt('🔊','signal-quiet',()=>preview?.(question));hear.hidden=!preview;hear.setAttribute('aria-label','重聽題目');prompt.append(hear);
   const options=grp('選擇正確路線或地址');
   const cards=current.ops.map(([name,cn,icon],i)=>{
    const x=card(name,cn,()=>{pick=i;cards.forEach((z,j)=>press(z,i===j));ui.c.disabled=false;ui.status.textContent='';preview?.(name);},icon);
    if(step===1)x.dataset.door=['brown','green','blue'][i];press(x,pick===i);options.append(x);return x;
   });
   area.append(prompt,options,clues);ui.c.textContent='確認地址';ui.c.disabled=pick<0;
  }else{
   const reply=card('Wait and listen to the reply.','等兔子把回覆說完。',()=>{wait=true;press(reply,true);ui.c.disabled=false;preview?.('Wait and listen to the reply.');},'☾');
   press(reply,wait);area.append(zh('p','signal-tip','信送到有月亮的藍門。收好兔子的回覆，再回郵局。'),reply);
   ui.c.textContent='開始小考';ui.c.disabled=!wait;
  }
  render?.();
 }
 draw();
}
function calm(root,done,preview,render){
 let phase=0,shade=false,pick=-1,retry=false;const spotted=new Set(),loose=new Set();
 const area=el('div','signal-body');root.append(area);
 const ui=footer(root,()=>{
  if(phase===0&&spotted.size===3){phase=1;draw();return;}
  if(phase===1&&shade&&loose.size===2){phase=2;draw();return;}
  if(phase===2){
   if(pick!==0){msg(ui,'說出自己為什麼不舒服，不要求松鼠立刻留下。',render);return;}
   phase=3;draw();return;
  }
  if(phase===3&&retry)done();
 },()=>{phase=0;shade=false;pick=-1;retry=false;spotted.clear();loose.clear();draw();});
 function draw(){
  area.replaceChildren();ui.status.textContent='';
  const topo=el('div','signal-tobi');topo.dataset.quiet=String(loose.size===2);topo.dataset.shade=String(shade);topo.dataset.loose=String(loose.has(0));topo.dataset.shoulders=String(loose.has(1));topo.setAttribute('aria-hidden','true');
  topo.innerHTML='<svg viewBox="0 0 440 105"><path class="sun" d="M72 74 L108 35 L142 73 Z"/><path class="shade" d="M304 34 Q361 1 415 33 Z M360 29 V85"/><path class="monster" d="M172 91 Q164 31 200 25 L214 36 L225 20 L240 32 Q275 40 267 91Z"/><path class="steam" d="M202 18 C197 11 206 8 201 1 M235 15 C230 9 241 6 234 0"/><circle class="cheek" cx="197" cy="64" r="8"/><circle class="cheek" cx="245" cy="64" r="8"/><path class="shoulder-up" d="M173 65 L151 48 L142 62 M266 65 L287 48 L293 62"/><path class="shoulder-down" d="M173 73 L150 76 M266 73 L289 76"/><circle class="fist" cx="143" cy="75" r="10"/><circle class="fist" cx="293" cy="75" r="10"/><path class="open" d="M134 79 L152 79 M285 79 L303 79"/></svg>';
  area.append(topo);
  if(phase===0){
   const list=grp('觀察 Tobi 的身體訊號');
   const tally=zh('p','signal-tip','');const heads=body.map(([en,cn,ic],i)=>{
    const x=card(en,cn,()=>{if(spotted.has(i))spotted.delete(i);else spotted.add(i);refresh();preview?.(en);},ic);list.append(x);return x;
   });
   function refresh(){heads.forEach((x,i)=>press(x,spotted.has(i)));tally.textContent='找出訊號 '+spotted.size+'／3。松鼠還要先送包裹。';ui.c.disabled=spotted.size!==3;topo.dataset.found=String(spotted.size);}
   area.append(tally,list);ui.c.textContent='看看能怎麼做';refresh();
  }else if(phase===1){
   const station=card('Move to a cool, shady spot.','走到陰涼處。',()=>{shade=!shade;if(!shade)loose.clear();draw();area.querySelector('.signal-shadow-action')?.focus();preview?.('Move to a cool, shady spot.');},'◒');
   station.classList.add('signal-shadow-action');press(station,shade);
   const list=grp('鬆開緊繃的身體','signal-grid signal-two');
   relax.forEach(([en,cn,ic],i)=>{const x=card(en,cn,()=>{if(loose.has(i))loose.delete(i);else loose.add(i);draw();area.querySelectorAll('.signal-relax')[i]?.focus();preview?.(en);},ic);x.classList.add('signal-relax');press(x,loose.has(i));x.disabled=!shade;list.append(x);});
   area.append(zh('p','signal-tip','先到陰涼處，再試著鬆開手指、放下肩膀。'),station,list);ui.c.textContent='準備好說了';ui.c.disabled=!(shade&&loose.size===2);
  }else if(phase===2){
   const choices=grp('說出不舒服的原因','signal-grid signal-two');
   const cards=talk.map(([en,cn],i)=>{const x=card(en,cn,()=>{pick=i;cards.forEach((y,j)=>press(y,i===j));ui.c.disabled=false;ui.status.textContent='';preview?.(en);});press(x,pick===i);choices.append(x);return x;});
   area.append(zh('p','signal-tip','肩膀放鬆了。幫 Tobi 選一句話，說說自己的心情。'),choices);ui.c.textContent='說這句話';ui.c.disabled=pick<0;
  }else{
   const again=card('Try again.','球沒進洞，鬆開手，再試一次。',()=>{retry=true;press(again,true);ui.c.disabled=false;preview?.('Try again.');},'●');
   press(again,retry);area.append(zh('p','signal-tip','松鼠送完包裹回來了，他們可以一起玩。'),again);
   ui.c.textContent='開始小考';ui.c.disabled=!retry;
  }
  render?.();
 }
 draw();
}
function reflect(root,done,preview,render){
 let phase=0,chosen=-1;const assignments=[null,null,null,null];
 const area=el('div','signal-body');root.append(area);
 const ui=footer(root,()=>{
  if(phase===0){phase=1;draw();return;}
  if(phase===1){
   if(!assignments.every((x,i)=>x===starJobs[i][3])){msg(ui,'看看每位朋友在故事裡是怎麼幫忙的。可以重新分工。',render);return;}
   phase=2;draw();preview?.('Everyone helped in a different way.');return;
  }
  if(phase===2)done();
 },()=>{phase=0;chosen=-1;assignments.fill(null);draw();});
 function draw(){
  area.replaceChildren();ui.status.textContent='';
  const screen=el('div','signal-reflection');screen.dataset.phase=String(phase);screen.setAttribute('aria-hidden','true');
  if(phase===0){
   screen.innerHTML='<svg viewBox="0 0 440 110"><ellipse class="edge" cx="220" cy="54" rx="155" ry="50"/><path class="rank" d="M151 25 H204 V61 H151 Z M221 18 H275 V60 H221 Z"/><circle class="small" cx="237" cy="78" r="8"/></svg>';
   area.append(screen,zh('p','signal-tip','鏡子只把獎牌放大，忘了每個人學會的事。風把星星拼圖吹散了。'));
   ui.c.textContent='來幫忙找拼片';ui.c.disabled=false;render?.();return;
  }
  screen.innerHTML='<svg viewBox="0 0 440 110"><ellipse class="edge" cx="220" cy="54" rx="155" ry="50"/><g class="star"><path d="M220 14 L230 35 L254 37 L233 53 L220 53Z"/><path d="M254 37 L236 57 L243 83 L221 68 L220 53 L233 53Z"/><path d="M221 68 L198 83 L205 57 L220 53Z"/><path d="M205 57 L186 37 L210 35 L220 14 L220 53Z"/></g></svg>';
  screen.querySelectorAll('.star path').forEach((x,i)=>{if(assignments[i]!==null||phase===2)x.classList.add('set');});
  area.append(screen);
  if(phase===2){const people=el('div','signal-friends');for(const [,cn,icon] of friends)people.append(zh('span','',icon+' '+cn));
   area.append(people,zh('p','signal-tip','星星拼好了。每個人的做法不同，都有幫上忙。'));
   ui.c.textContent='開始小考';ui.c.disabled=false;render?.();return;
  }
  const buddy=grp('選一位朋友','signal-grid signal-four'), jobs=grp('替朋友配一件工作','signal-grid signal-two');
  const people=friends.map(([en,cn,ic],i)=>{const x=card(en,cn,()=>{
   chosen=chosen===i?-1:i;people.forEach((y,j)=>press(y,chosen===j));duties.forEach(y=>y.disabled=chosen<0);preview?.(en);ui.status.textContent='';
  },ic);press(x,chosen===i);buddy.append(x);return x;});
  const duties=starJobs.map(([en,cn,ic],i)=>{const x=card(en,cn,()=>{
   if(chosen<0)return;const old=assignments.indexOf(chosen);if(old>=0)assignments[old]=null;assignments[i]=chosen;chosen=-1;
   draw();area.querySelectorAll('.signal-duty')[i]?.focus();preview?.(en);
  },ic);x.classList.add('signal-duty');x.disabled=chosen<0;
   if(assignments[i]!==null)x.append(zh('i','signal-tag',friends[assignments[i]][1]));
   jobs.append(x);return x;});
  area.append(zh('p','signal-tip','點一位朋友，再選適合的工作。可以重新分派。'),buddy,jobs);
  ui.c.textContent='拼成一顆星';ui.c.disabled=assignments.some(v=>v===null);render?.();
 }
 draw();
}
export function mountBatch10Challenge(host,{kind,onDone,onPreview,onRender}){
 const make={parrot:mail,volcano:calm,mirror:reflect}[kind];if(!make)throw new Error('Unknown signal kind');
 const root=base(host,kind);let dead=false;make(root,()=>{if(dead)return;dead=true;root.querySelectorAll('button').forEach(x=>x.disabled=true);onDone();},onPreview,onRender);
 return ()=>{dead=true;root.remove();};
}

