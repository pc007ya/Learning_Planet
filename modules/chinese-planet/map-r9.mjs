import {bindHanStationGesture} from './station-gesture.mjs?v=20261212-han-near';
import {setMapTitleReading} from '../planet-controls/map-reading.mjs?v=20261212-world-readings';
import {installMathMissionStyles} from '../language-mission-panel.mjs';
import {chineseStations,activateChineseStation} from './chinese-stations.mjs';
import {stationsOnRing} from './paths.mjs';

const html=value=>String(value??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const levels=['一','二','三','四','五','六'];
const kindText={literacy:'生字詞練習',original:'原創閱讀與能力練習',outline:'僅課次索引（無課文或作答）'};
const publishers=['南一','康軒','翰林'];
const loaders={
 outline:()=>fetch(new URL('../../data/kangxuan-midgrade-115-catalog.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('outline');return r.json();}),
 original:()=>fetch(new URL('../chinese-grade6/chinese-grade6-original-skills.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('original');return r.json();})
};
function addStyles(doc){
 installMathMissionStyles(doc);
 if(doc.querySelector('link[data-chinese-planet]'))return;
 const css=doc.createElement('link');css.rel='stylesheet';css.href=new URL('./map.css?v=20261212-han-near',import.meta.url);css.dataset.chinesePlanet='';doc.head.append(css);
}
export function mountChinesePlanet(container,{readingTokens,lessons,lessonDisplayTitle,initialGrade=1,initialPublisher='南一',onClose,openLiteracy,openOriginal,showCatalogDetails,loadMetadata=loaders,loadWorld=()=>import('./world-r9.mjs?v=20261212-han-near')}){
 const doc=container.ownerDocument;addStyles(doc);
 let grade=initialGrade,publisher=publishers.includes(initialPublisher)?initialPublisher:'南一',semester='上';
 let world=null,stations=[],current=null,arrived=null,disposer=0,alive=true,walking=false,loaded={},pending=false,paused=false,ready=false;
 const button=(a,t)=>`<button type="button" data-map-action="${a}">${t}</button>`;
 const symbol={literacy:'字',original:'讀',outline:'目'};
 const emblem=kind=>`<span class="han-unit-art" aria-hidden="true">${symbol[kind]||'字'}</span>`;
 container.classList.add('han-map','math-mission-map','math-planet-map','math-planet-art-review');
 container.dataset.expanded='false';
 container.setAttribute('aria-label','國語星球 3D 探索');
 container.setAttribute('role','region');
 container.innerHTML=`
 <header class="han-top math-mission-heading"><div><p class="han-heading-context">國語星球</p><h2>國語星球 · 字旅島</h2></div>
 <div class="math-planet-heading-actions">${button('expand','展開地表')}${button('close','傳統課程入口')}</div></header>
 <div class="han-regions math-mission-routes" role="group" aria-label="選擇年級">${levels.map((n,i)=>`<button type="button" data-grade="${i+1}">${n}年級</button>`).join('')}</div>
 <div class="han-track math-planet-filters" role="group" aria-label="教材範圍"></div>
 <div class="math-planet-summary"><span class="han-count"></span></div>
 <div class="math-mission-layout math-planet-layout">
 <div class="math-mission-chart"><div class="han-surface math-planet-stage" role="group" aria-label="國語星球地表，點道路移動或選擇課程" data-view="near">
 <div class="han-scene math-planet-canvas"></div><span class="math-planet-badge han-map-badge" aria-hidden="true"></span>
 <div class="han-tools math-planet-camera-controls" role="group" aria-label="地圖視角與課程目錄">${button('zoom','全島')}${button('stations','站點')}</div></div>
 <div class="math-planet-a11y-status"><p class="han-status" role="status" aria-live="polite"></p></div></div>
 <aside class="han-selected math-mission-detail math-planet-detail" aria-label="目前選取課程"></aside>
 </div>
 <section class="math-planet-catalog" aria-label="板塊內的原有課程"><div class="math-planet-catalog-heading">
 <h3>板塊內的原有課程</h3><span>完整單元名稱</span></div><div class="han-stations math-planet-course-grid"></div></section>`;
 const find=selector=>container.querySelector(selector), view=find('.han-scene'),status=find('.han-status'), badge=find('.han-map-badge'), tracks=find('.han-track'), menu=find('.han-stations'), selected=find('.han-selected');
 const tell=t=>{status.textContent=t;badge.textContent=t;};
 function clearSelection(){current=null;arrived=null;walking=false;paintSelection();paintMenu();}
 function paintControls(){
  container.dataset.grade=String(grade);
  find('.han-heading-context').textContent='國語星球 · '+levels[grade-1]+'年級';
  for(const b of container.querySelectorAll('[data-grade]'))b.setAttribute('aria-pressed',String(Number(b.dataset.grade)===grade));
  if(grade===6){tracks.textContent='六年級 · 原創能力練習（非出版社教材）';return;}
  if(!([3,4].includes(grade)&&publisher==='康軒'))semester='上';
  tracks.innerHTML=publishers.map(p=>`<button type="button" data-pub="${p}" aria-pressed="${publisher===p}">${p}</button>`).join('')+
   `<span class="han-term">115學年</span>`+(['上','下'].map(s=>`<button type="button" data-term="${s}" ${s==='下'&&!([3,4].includes(grade)&&publisher==='康軒')?'disabled':''} aria-pressed="${semester===s}">${s}學期</button>`).join(''));
 }
 function bindStation(button,id){
  bindHanStationGesture(button,{
   at:()=>alive&&ready&&!paused&&!!world&&current===id&&arrived===id&&!walking,
   pick:()=>pick(id),open:()=>{if(current===id&&arrived===id)launch();},
  });
 }
 function paintMenu(){
  find('.han-count').textContent=stations.length+' 個原有單元 · 3D 探索地表';
  menu.innerHTML=stations.map((s,i)=>`<button type="button" data-station="${i}" aria-pressed="${s.id===current}" ${ready?'':'disabled'}>${emblem(s.kind)}<span><small>${kindText[s.kind]}</small><b>${html(s.title)}</b></span></button>`).join('');
  for(const b of menu.querySelectorAll('[data-station]')){const station=stations[Number(b.dataset.station)];if(readingTokens)setMapTitleReading(b.querySelector('b'),station.title,readingTokens);bindStation(b,station.id);}
 }
 function paintSelection(){
  const item=stations.find(s=>s.id===current);
  const info=item?(arrived===item.id?kindText[item.kind]:(walking?'到達後就能開啟此單元。':kindText[item.kind])):'先點地圖上的課名、房子或目錄，讓瑜瑜走到入口。';
  selected.innerHTML=`<div class="math-mission-cover" style="--mission-tint:#dcd6ff">${emblem(item?.kind)}</div>
   <div class="math-mission-info"><p>${levels[grade-1]}年級 · ${grade===6?'原創能力練習':publisher+' '+semester+'學期'}</p><h3>${html(item?.title||'尚未選擇課程')}</h3><p>${info}</p></div>`+
   (item?`<div class="math-mission-actions"><button type="button" class="math-mission-primary" data-map-action="enter" ${arrived===item.id?'':'disabled'}>${arrived===item.id?item.kind==='outline'?'查看課次索引':'開啟原有課程':'步行前往…'}</button></div>`:'');
  if(readingTokens) setMapTitleReading(selected.querySelector('h3'),item?.title||'尚未選擇課程',readingTokens);
  for(const b of menu.querySelectorAll('[data-station]'))b.setAttribute('aria-pressed',String(stations[Number(b.dataset.station)]?.id===current));
 }
 function pick(id){
  const item=stations.find(s=>s.id===id);if(!item||!world||paused)return;
  if(current===id&&arrived===id)return;
  if(walking){tell('瑜瑜正在走路，抵達後可再選另一站。');return;}
  if(!world.select(item)){tell('此站的安全路線暫不可用。');return;}
  current=id;arrived=null;walking=true;paintSelection();tell('正在前往「'+item.title+'」。');
 }
 function launch(){
  if(!alive||paused||!arrived||arrived!==current)return false;
  return activateChineseStation(stations,current,{openLiteracy,openOriginal,showCatalogDetails});
 }
 const expandButton=find('[data-map-action=expand]'),zoomButton=find('[data-map-action=zoom]');
 expandButton.setAttribute('aria-pressed','false');zoomButton.setAttribute('aria-pressed','true');zoomButton.disabled=true;
 function expand(value){container.dataset.expanded=String(value);expandButton.setAttribute('aria-pressed',String(value));expandButton.textContent=value?'縮回面板':'展開地表';}
 async function repopulate(){
  const token=++disposer;
  world?.dispose();world=null;pending=true;ready=false;stations=[];zoomButton.disabled=true;find('.han-surface').dataset.view='near';zoomButton.setAttribute('aria-pressed','true');zoomButton.textContent='全島';clearSelection();paintControls();paintMenu();
  tell('正在準備 '+levels[grade-1]+'年級地圖…');
  try {
   const type=grade===6?'original':([3,4].includes(grade)&&publisher==='康軒')?'outline':null;
   const request=type&&!loaded[type]?loadMetadata[type]():Promise.resolve(type?loaded[type]:null);
   const [meta,api]=await Promise.all([request,loadWorld()]);
   if(token!==disposer||!alive)return;
   if(type)loaded[type]=meta;
   stations=stationsOnRing(chineseStations({lessons,lessonDisplayTitle,midgrade:loaded.outline,originalUnits:loaded.original?.units||[]},
   grade===6?{grade,track:'original'}:{grade,year:115,semester,publisher,track:'publisher'}));paintMenu();
   if(!stations.length){tell('這個範圍目前沒有可展示的課程站點。');return;}
   world=api.mountWorld(view,stations,grade,{onPick:pick,bindStation,initialNear:true,onGround:()=>{
    if(!alive||token!==disposer)return;
    clearSelection();
    tell('點道路可步行探索；點房子或課名可前往課程。');
   },onArrive:id=>{
    if(!alive||token!==disposer||current!==id)return;
    const s=stations.find(x=>x.id===id);arrived=id;walking=false;paintSelection();tell('已抵達「'+s.title+'」，'+(s.kind==='outline'?'可查看索引。':'可開啟原有課程。'));
   },onUnavailable:t=>{
    world?.dispose();world=null;ready=false;zoomButton.disabled=true;clearSelection();tell(t);
   },onZoom:near=>{find('.han-surface').dataset.view=near?'near':'overview';zoomButton.textContent=near?'全島':'近景';zoomButton.setAttribute('aria-pressed',String(near));}});
   ready=true;zoomButton.disabled=false;paintMenu();
   if(paused)world.setPaused?.(true);
   tell('點道路可步行；點課名或房子前往。抵達後雙點課名，或按開啟。');
  }catch(e){if(alive&&token===disposer){tell('3D 地圖暫時無法開啟。可切回傳統課程。');view.replaceChildren();console.warn('Chinese 3D map unavailable:',e);}}
  finally{if(alive&&token===disposer)pending=false;}
 }
 function click(e){
  const b=e.target.closest('button');if(!b||!container.contains(b)||b.disabled)return;
  const {mapAction,grade:g,pub,term}=b.dataset;
  if(mapAction==='close'){onClose?.();return;}
  if(g){const n=Number(g);if(grade!==n||!world&&!pending){grade=n;repopulate();}return;}
  if(pub){if(publisher!==pub||!world&&!pending){publisher=pub;repopulate();}return;}
  if(term){if(semester!==term||!world&&!pending){semester=term;repopulate();}return;}
  if(mapAction==='stations'){const first=menu.querySelector('button:not(:disabled)');first?.focus();}
  else if(mapAction==='expand')expand(container.dataset.expanded!=='true');
  else if(mapAction==='zoom')world?.setNear(zoomButton.getAttribute('aria-pressed')!=='true');
  else if(mapAction==='enter')launch();
 }
 function key(e){if(e.key==='Escape'){e.preventDefault();if(container.dataset.expanded==='true'){expand(false);expandButton.focus();}else onClose?.();}}
 container.addEventListener('click',click);container.addEventListener('keydown',key);repopulate();
 find('[data-map-action=close]').focus();
 return {setPaused(value){paused=!!value;world?.setPaused?.(paused);},destroy(){if(!alive)return;alive=false;++disposer;world?.dispose();world=null;container.removeEventListener('click',click);container.removeEventListener('keydown',key);container.replaceChildren();}};
}
