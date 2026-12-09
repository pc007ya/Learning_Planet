import {arrangeArtLabels,artActorReserve,measureArtLabel} from './planet-art-v2-labels.mjs';
import {unitArtURL} from './unit-art.mjs?v=20261114-unit-art-v2';

const svgNS='http://www.w3.org/2000/svg';
const node=(doc,tag,cls,text)=>{const el=doc.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el;};

export function stationCardCode(unit){
 const serial=/(?:^|-)u(\d+)$/i.exec(unit.id)?.[1];
 return unit.displayCode|| (serial?`第 ${unit.grade}–${unit.semester}–${serial} 關`:'單元');
}

export function rankedStationCards(projection,units,selected,compact){
 return projection.filter(p=>p.visible&&units.has(p.courseId))
  .sort((a,b)=>Number(!!b.atEntry)-Number(!!a.atEntry)
   ||Number(b.courseId===selected)-Number(a.courseId===selected)
   ||(a.distance??Infinity)-(b.distance??Infinity)||a.courseId.localeCompare(b.courseId))
  .slice(0,compact?3:6);
}

export function createNatureLabelLayer(stage,labels,entry,{overlays=()=>[]}={}){
 const doc=stage.ownerDocument,buttons=new Map();
 const leaders=doc.createElementNS(svgNS,'svg');
 leaders.setAttribute('class','math-planet-art-leaders');
 leaders.setAttribute('aria-hidden','true');
 stage.insertBefore(leaders,labels);

 function clear(){labels.replaceChildren();leaders.replaceChildren();buttons.clear();}

 function card(unit){
  let item=buttons.get(unit.id);
  if(item)return item;
  const button=node(doc,'button','math-planet-landmark nature-station-card');
  button.type='button';button.dataset.unit=unit.id;button.dataset.mastery='unrecorded';
  const code=stationCardCode(unit);
  const text=node(doc,'span','math-planet-unit-label');
  text.append(node(doc,'small',null,code),node(doc,'b',null,unit.title));
  const fallback=node(doc,'span','nature-station-fallback','✦');fallback.setAttribute('aria-hidden','true');
  button.append(fallback,text);
  const src=unitArtURL(unit.id);
  if(src){
   const img=node(doc,'img');img.alt='';img.decoding='async';img.draggable=false;
   img.hidden=true;img.onload=()=>{img.hidden=false;fallback.hidden=true;};img.onerror=()=>img.remove();
   button.insertBefore(img,fallback);img.src=src;
  }
  button.onclick=e=>entry.click(unit.id,e);button.ondblclick=e=>entry.doubleClick(unit.id,e);
  button.onpointerdown=e=>entry.pointerDown(unit.id,e);button.onpointermove=e=>entry.pointerMove(unit.id,e);
  button.onpointerup=e=>entry.pointerUp(unit.id,e);button.onpointercancel=()=>entry.pointerCancel();
  button.onlostpointercapture=e=>entry.lostPointerCapture(unit.id,e);
  item={button,code,nearby:null};buttons.set(unit.id,item);labels.append(button);
  return item;
 }

 function paint({projection,actorProjection,units,selected,mode,grade}){
  const w=stage.clientWidth,h=stage.clientHeight;
  if(!w||!h)return;
  const rect=stage.getBoundingClientRect?.();
  const unitMap=new Map(units.map(u=>[u.id,u])),compact=w<600;
  stage.dataset.compactLabels=String(compact);
  stage.dataset.view=mode==='overview'?'overview':'near';
  stage.dataset.labelRevision='20261209-station-cards-v1';
  stage.style.setProperty('--station-accent',grade===1?'#ffd583':grade===2?'#9be8de':'#bce6aa');
  const points=rankedStationCards(projection,unitMap,selected,compact);
  const active=new Set(points.map(p=>p.courseId));
  for(const [id,{button}]of buttons)if(!active.has(id)){button.remove();buttons.delete(id);}

  const candidates=points.map(p=>{
   const unit=unitMap.get(p.courseId),item=card(unit),{button,code}=item;
   const nearby=!!p.atEntry, isSelected=p.courseId===selected;
   button.setAttribute('aria-pressed',String(isSelected));
   if(item.nearby!==nearby){
    item.nearby=nearby;button.dataset.nearby=String(nearby);
    button.setAttribute('aria-label',`前往 ${code} ${unit.title}${nearby?'；雙點擊進入課程':''}`);
    // Science does not supply authored difficulty. Do not infer stars from quiz scores.
    button.querySelector('.math-planet-near-difficulty')?.remove();
    if(nearby){
     const callout=node(doc,'span','math-planet-near-difficulty');
     callout.append(node(doc,'small',null,'難度尚未設定'));button.append(callout);
    }
   }
   return {p,button,isSelected,nearby};
  });

  const reserved=overlays().flatMap(el=>{
   const r=!el?.hidden&&el?.getBoundingClientRect?.();
   return r&&rect&&r.width>0&&r.height>0?[{left:r.left-rect.left-stage.clientLeft,right:r.right-rect.left-stage.clientLeft,top:r.top-rect.top-stage.clientTop,bottom:r.bottom-rect.top-stage.clientTop}]:[];
  });
  const actor=artActorReserve(actorProjection,w,h);if(actor)reserved.push(actor);
  const settled=arrangeArtLabels(candidates.map(({p,button,isSelected,nearby})=>({
   id:p.courseId,x:p.x*w,y:p.y*h,width:compact?104:134,height:64,extra:nearby?42:0,
   ...measureArtLabel(button),selected:isSelected,nearby
  })),w,h,reserved);

  const lines=[];
  for(const {p,button} of candidates){
   const at=settled.get(p.courseId);
   button.dataset.placed=String(!!at);button.tabIndex=at?0:-1;
   if(!at)continue;
   button.style.left=at.x+'px';button.style.top=at.y+'px';
   const {from,to}=at.leader;
   if(Math.hypot(from[0]-to[0],from[1]-to[1])<=3)continue;
   const line=doc.createElementNS(svgNS,'path');
   line.setAttribute('d',`M ${from[0]} ${from[1]} L ${to[0]} ${to[1]}`);
   lines.push(line);
  }
  leaders.setAttribute('width',String(w));leaders.setAttribute('height',String(h));
  leaders.replaceChildren(...lines);
 }
 return {clear,paint};
}
