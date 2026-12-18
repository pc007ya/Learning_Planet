const $=(n,q)=>n.querySelector(q);
const el=(tag,cls,content)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(content!==undefined)e.textContent=content;return e};
export const worlds={
 park:{icon:'🎡',act:'搭乘',tag:'設施入口',person:'🎟️',icons:['🎡','🎠','🎢'],stripe:'sky',arrival:'搭乘成功！'},
 tavern:{icon:'🍲',act:'送上這桌',tag:'送餐餐桌',person:'🍽️',icons:['🟣','🟡','🟢'],stripe:'oak',arrival:'送餐成功！'},
 zoo:{icon:'🐾',act:'確認觀察',tag:'動物觀察牌',person:'🔎',icons:['🌿','🐾','💧'],stripe:'leaf',arrival:'觀察完成！'},
};
export function mountField(host,{kind,choices,onSelect,onConfirm,station,marks,highlight,verb}) {
 const world=worlds[kind]||worlds.park;
 const root=el('section','field field--'+world.stripe);
 const banner=el('div','field-map');
 banner.setAttribute('aria-hidden','true');
 banner.append(el('i','field-marker',world.icon),el('b','field-location',station||world.tag));
 const actor=el('i','field-pawn',highlight||world.person); banner.append(actor);root.append(banner);
 const list=el('div','field-stops');list.setAttribute('role','group');list.setAttribute('aria-label',world.tag);
 root.append(list);
 const submit=el('button','magic-next field-submit magic-zh',verb||world.act); submit.type='button';submit.disabled=true;root.append(submit);
 host.replaceChildren(root);
 let active=-1,dead=false,pointer;
 const change=(i)=>{
  if(dead||active===i)return;
  active=i;root.dataset.destination=String(i+1);
  if(kind==='park')actor.textContent=marks?.[choices[i].id]||world.person;
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  submit.disabled=false;onSelect(choices[i].id);
 };
 const buttons=choices.map((choice,i)=>{
  const b=el('button','field-stop'); b.type='button';b.setAttribute('aria-pressed','false');
  const icon=el('i','',marks?.[choice.id]||world.icons[i%world.icons.length]);icon.setAttribute('aria-hidden','true');
  const label=el('span',choice.table?'field-order-ticket':'',choice.text);label.lang='en';
  if(choice.table){b.dataset.tableId=choice.id;const num=el('b','field-table-num','第 '+choice.table+' 桌');b.append(num,label);b.setAttribute('aria-label','第 '+choice.table+' 桌，'+choice.text);}
  else b.append(icon,label);
  list.append(b);
  let touch=null;
  b.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')touch=[e.pointerId,e.clientX,e.clientY];});
  b.addEventListener('pointercancel',()=>{touch=null;});
  b.addEventListener('pointerup',e=>{
   if(touch&&e.pointerId===touch[0]&&Math.hypot(e.clientX-touch[1],e.clientY-touch[2])<12)change(i);
   touch=null;
  });
  b.addEventListener('click',()=>change(i));return b;
 });
 // A tray can be dragged to a table. Dropping selects and reads it; pressing
 // 「送上這桌」 is the separate answer submission, also available by keyboard.
 if(kind==='tavern'){
  banner.removeAttribute('aria-hidden'); const hot=Boolean(verb?.startsWith('請大人'));const tray=el('button','field-tray',hot?'🧾':highlight||world.person);
  tray.type='button';tray.setAttribute('aria-label',hot?'熱飲訂單，拖到餐桌請大人送':'餐盤，拖往餐桌或點選餐桌');
  actor.replaceWith(tray);
  tray.addEventListener('pointerdown',e=>{
   if(dead||!e.isPrimary||e.button!==0)return;
   pointer=e.pointerId;tray.setPointerCapture(pointer);root.classList.add('is-carrying');
  });
  const end=(e,drop)=>{
   if(e.pointerId!==pointer)return;pointer=undefined;root.classList.remove('is-carrying');tray.style.transform='';
   if(drop){const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('.field-stop');const target=buttons.indexOf(b);if(target>=0)change(target);}
  };
  tray.addEventListener('pointermove',e=>{
   if(e.pointerId!==pointer)return;tray.style.transform='translate('+Math.round(e.clientX-tray.offsetParent.getBoundingClientRect().left-tray.offsetLeft-tray.offsetWidth/2)+'px,'+Math.round(e.clientY-tray.offsetParent.getBoundingClientRect().top-tray.offsetTop-tray.offsetHeight/2)+'px)';
  });
  tray.addEventListener('pointerup',e=>end(e,true));tray.addEventListener('pointercancel',e=>end(e,false));tray.addEventListener('lostpointercapture',e=>end(e,false));
 }
 submit.onclick=()=>{
  if(dead||active<0)return;
  // Parent redraws on wrong answers; no stale UI can submit afterward.
  const accepted=onConfirm()===true;
  if(!accepted)return;
  dead=true;if(kind==='park'){const key=choices[active].id.toLowerCase();root.dataset.ride=key.includes('coaster')?'coaster':key.includes('ship')?'ship':key.includes('carousel')||key.includes('teacups')?'spin':key.includes('ferris')?'wheel':'stamp';}
  root.classList.add('field-won');banner.classList.add('field-arrived');
  $(banner,'.field-location').textContent=verb&&kind==='park'?'取得印章！':choices[active].table?('第 '+choices[active].table+' 桌 · '+(verb?.startsWith('請大人')?'交給大人送':'已送達')):world.arrival;
  root.querySelectorAll('button').forEach(b=>b.disabled=true);
 };
 return ()=>{dead=true;root.remove()};
}
