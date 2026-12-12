import {setMapTitleReading} from '../planet-controls/map-reading.mjs?v=20261212-world-readings';
import {loadIntegratedCurriculum} from '../science-curriculum/scoped-data.mjs?v=20261115-integrated-v1';
import { createNatureFullscreen } from './fullscreen.mjs';
import {isScienceCurriculumEnabled} from '../science-curriculum/rollout.mjs';
import {leaveOverlayHistory,waitForOverlayHistory} from '../science-curriculum/overlay-history.mjs';
import {createNaturePlanetScene,WORLD_VERSION} from './runtime/planet-v11.mjs?v=20261129-life-handcrafted-v1&labels=20261209-v1&perf=20261210-v1&scene=20261210-v1&camera=20261212-near';
import {createUnitEntryController} from './planet-unit-entry.mjs?v=20261210-entry-only-v1';
import {bindNatureUnitButton,createNatureLabelLayer} from './station-label-layer.mjs?v=20261212-nature-double-entry&unit=20261210-v1';
import {normalizeNatureFilters,natureUnits,restoreNatureState,canEnterNatureUnit,validateNatureMetadata} from './state.mjs?v=20261115-integrated-v1';
const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
const btn=(text,handler,cls)=>{const e=make('button',text,cls);e.type='button';e.onclick=handler;return e;};
export function isLocalNatureCandidate(locationLike=location){return ['localhost','127.0.0.1','[::1]','::1'].includes(locationLike.hostname);}
let opened=null;
/** Course launch owns no grades or mastery. onReturn resumes the identical world position. */
export async function openNaturePlanet({grade=1,publisher='康軒',semester=1,catalog,onEnterUnit,onClose,onOpen,container=null,onClassic,getReadingTokens,initialExploration,onExplorationChange,onFiltersChange,isActive=()=>true,landscapeDetailsV4=true}={}) {
 if(!isScienceCurriculumEnabled())throw Error('自然星球暫時未開放。');
 const inline=!!container, suppliedCatalog=!!catalog;
 const initialFollowZoom=window.matchMedia?.('(max-width: 600px)').matches?1.3:1.15;
 // Pending filters can advance before their catalog loads; compare to the scene, not the last filter.
 let catalogTicket=0,catalogAbort=null,mountedGrade=null;
 if(!inline)await waitForOverlayHistory(window);
 if(opened&&!opened.isActive())await opened.close();
 if(!isActive())return ()=>Promise.resolve();
 if(opened)return opened.close;
 const opener=document.activeElement,dialog=make(inline?'section':'dialog',null,'nature-dialog math-mission-map math-planet-art-review'+(inline?' nature-inline':''));dialog.setAttribute('aria-label','生活與自然星球');
 for(const name of ['style.css','planet-art-v2.css','nature.css'])if(!document.querySelector('link[data-nature-css="'+name+'"]')){const e=make('link');e.rel='stylesheet';const cssUrl=new URL('./'+name,import.meta.url);cssUrl.searchParams.set('v',name==='nature.css'?'20261212-shared-map-panel':'20261210-unit-boundary-v1');e.href=cssUrl;e.dataset.natureCss=name;document.head.append(e);}
 (container||document.body).append(dialog);try{if(!inline)dialog.showModal();}catch(error){dialog.remove();throw error;}
 let filters=normalizeNatureFilters({grade,publisher,semester}),map=null,metadata=null,closed=false,ticket=0,selected=null,state={},page=0,previewHour=null,suspended=false,entering=false,closeCompletion=null;
 const saved=new Map(initialExploration?[[grade,initialExploration]]:[]),abort=new AbortController();let actorProjection=null,projection=[],watch=null,projectionReady=false;
 const entry=createUnitEntryController({getContext:()=>({units:relevant().map(u=>({...u,showStart:true,start:()=>enterUnit()})),landmarks:(metadata?.stationsData||[]).map(s=>({id:s.id,x:s.entry[0],z:-s.entry[1]})),exploration:{grade:filters.grade,mode:state.landed?'surface':'orbit',selectedId:selected,position:state.position?[state.position[0],state.position[2]]:[0,0]},landed:state.landed===true,coursesReady:!!metadata,walking:state.moving===true,canExplore:state.ready===true&&state.landed===true&&!state.contextLost&&!state.flight?.active&&!state.boarding?.active&&!state.boarding?.approaching&&state.boarding?.occupancy!=='aboard'&&!suspended}),onSelect:id=>{selected=id;renderPanel();syncCatalogSelection();paintLabels();},onNavigate:(_,id)=>navigate(id),onBeforeStart:()=>snapshot(),onError:()=>setStatus('課程暫時無法開啟，請再試一次。')});
 const originalHistory=history.state,historyToken='nature-'+Date.now()+'-'+Math.random();try{if(!inline)history.pushState({...originalHistory,natureCandidate:historyToken},'',location.href);}catch(error){entry.dispose();if(!inline)dialog.close();dialog.remove();throw error;}
 const shell=make('div',null,'nature-shell');dialog.append(shell);
 const header=make('header',null,'nature-heading');shell.append(header);
 const back=btn('←',()=>{if(inline)onClassic?.();close();},'nature-back');back.setAttribute('aria-label',inline?'切回傳統':'返回原網站');header.append(back);
 const title=make('div',null,'nature-title');if(!inline)title.append(make('small','LEARNING PLANET · 另一顆星球'));title.append(make('h1','生活與自然星球'));header.append(title);
 const grades=make('div',null,'nature-grade-switch');grades.setAttribute('role','group');grades.setAttribute('aria-label','年級');header.append(grades);if(inline)grades.hidden=true;
 const filtersBar=make('div',null,'nature-filters');(inline?header:shell).append(filtersBar);
 const versionButtons=[];for(const s of [1,2]){const b=btn(s===1?'上學期':'下學期',()=>changeFilters({semester:s}));b.dataset.semester=s;versionButtons.push(b);filtersBar.append(b);}
 const time=make('span',null,'nature-time');filtersBar.append(time);
 const layout=make('div',null,'nature-layout');shell.append(layout);
 const stage=make('section',null,'math-planet-stage nature-stage');stage.setAttribute('aria-label','可走自然星球');layout.append(stage);
 const fullscreenButton=btn('⛶',()=>fullscreen.toggle(),'nature-fullscreen-toggle');fullscreenButton.setAttribute('aria-label','全畫面探索');stage.append(fullscreenButton);
 const fullscreen=createNatureFullscreen({element:dialog,button:fullscreenButton});
 const canvas=make('div',null,'math-planet-canvas');stage.append(canvas);
 const labels=make('div',null,'math-planet-labels');stage.append(labels);
 const badge=make('div',inline?'準備'+(grade<=2?'生活':'自然')+'星球…':'準備自然星球…','math-planet-badge');stage.append(badge);
 const gate=make('div',null,'nature-orbit');const orbitTitle=make('h2','走進大自然');const orbitText=make('p','森林、花田、水岸與山林，每個單元都有自己的入口。');const land=btn('↓ 降落自然星球',()=>{if(map?.beginLanding()){gate.hidden=true;badge.textContent='瑜瑜正乘火箭緩緩降落…';}},'math-mission-primary');const retry=btn('重新載入地表',()=>mount());retry.hidden=true;gate.append(orbitTitle,orbitText,land,retry);stage.append(gate);
 const controls=make('div',null,'nature-controls math-planet-camera-controls');stage.append(controls);
 const closeView=()=>{if(map?.setMode('follow'))map.setZoom?.(initialFollowZoom);};
 const near=btn('瑜瑜附近',closeView),wide=btn('聚落全景',()=>{if(map?.setMode('overview'))map.setZoom?.(1);}),reset=btn('回起點',()=>{map?.reset();closeView();}),orbit=btn('↑ 軌道',()=>{if(map?.cancelLanding()){gate.hidden=false;renderPanel();}});const zoomIn=btn('＋',()=>map?.zoomBy?.(1.2)),zoomOut=btn('−',()=>map?.zoomBy?.(1/1.2)),zoomReset=btn('1:1',()=>map?.setZoom?.(1));zoomIn.setAttribute('aria-label','放大地圖');zoomOut.setAttribute('aria-label','縮小地圖');zoomReset.setAttribute('aria-label','還原地圖縮放');const more=make('details',null,'nature-control-more'),moreToggle=make('summary','⋯');moreToggle.setAttribute('aria-label','更多地圖控制');const morePanel=make('div',null,'nature-control-menu');more.append(moreToggle,morePanel);morePanel.append(near,wide,zoomReset,reset,orbit);controls.append(zoomIn,zoomOut,more);
 const fly=btn('無人火箭巡航',()=>map?.beginFlight?.()),returnShip=btn('火箭返航',()=>map?.returnFlight?.()),cancelShip=btn('取消飛行',()=>map?.cancelFlight?.());if(isLocalNatureCandidate())morePanel.append(fly,returnShip,cancelShip);
 const boardShip=btn('登船候選',()=>map?.beginBoarding?.()),leaveShip=btn('離船候選',()=>map?.disembark?.()),cancelBoard=btn('取消登離',()=>map?.cancelBoarding?.());if(isLocalNatureCandidate())morePanel.append(boardShip,leaveShip,cancelBoard);
 morePanel.addEventListener('click',e=>{if(e.target.closest('button'))more.open=false;});
 const pad=make('div',null,'nature-pad');pad.setAttribute('role','group');pad.setAttribute('aria-label','移動瑜瑜');stage.append(pad);
 for(const [text,key,name]of[['↑','up','向前走'],['←','left','向左走'],['↓','down','向後走'],['→','right','向右走']]){const b=btn(text,null);b.setAttribute('aria-label',name);b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);map?.setMovement(key,true);};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>map?.setMovement(key,false);pad.append(b);}
 const details=make('aside',null,'math-mission-detail nature-detail');details.setAttribute('aria-label','選擇的單元');layout.append(details);
 const cover=make('div',null,'math-mission-cover nature-cover');cover.innerHTML='<svg viewBox="0 0 160 100" role="img" aria-label="原創自然探索圖示"><path d="M0 80 Q35 42 68 70 Q105 36 160 78 V100 H0Z" fill="#548570"/><path d="M80 83 V37" stroke="#c1c99b" stroke-width="6"/><path d="M80 54 Q33 48 48 20 Q83 20 80 54Z" fill="#8dbd7c"/><path d="M80 63 Q125 53 120 28 Q84 29 80 63Z" fill="#b3ca91"/><circle cx="132" cy="18" r="9" fill="#eed29b"/></svg>';
 const info=make('div',null,'math-mission-info');const infoGroup=make('p'),infoTitle=make('h3'),infoStatus=make('p',null,'nature-unit-state');info.append(infoGroup,infoTitle,infoStatus);const actions=make('div',null,'math-mission-actions');const travel=btn('前往單元',()=>navigate(selected)),enter=btn('進入單元練習',()=>entry.start(selected),'math-mission-primary');actions.append(travel,enter);details.append(cover,info,actions,make('p','沿用數學星球的移動與抵達規則。完成練習後回到原位。','math-planet-return-note'));
 const catalogBox=make('section',null,'nature-catalog');shell.append(catalogBox);const catalogHead=make('div',null,'nature-catalog-head');const count=make('span'),prev=btn('上一頁',()=>{page--;renderCatalog();}),pageLabel=make('span'),next=btn('下一頁',()=>{page++;renderCatalog();});catalogHead.append(count,prev,pageLabel,next);catalogBox.append(catalogHead);const cards=make('div',null,'nature-course-grid');catalogBox.append(cards);
 const footer=make('footer',null,'nature-footer');const status=make('span','正在準備…');status.setAttribute('role','status');status.setAttribute('aria-live','polite');footer.append(status);const timeButtons=[];for(const [label,hour]of[['即時',null],['晨',6],['日',12],['夕',18],['夜',0]]){const b=btn(label,()=>{previewHour=hour;map?.setDayNightPreview(hour);timeButtons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));});b.setAttribute('aria-label',hour===null?'真實六小時日夜週期':'預覽'+label+'間');b.setAttribute('aria-pressed',String(hour===null));timeButtons.push(b);if(isLocalNatureCandidate())footer.append(b);}shell.append(footer);
 const labelLayer=createNatureLabelLayer(stage,labels,entry,{overlays:()=>[badge,pad,controls,fullscreenButton,more.open?morePanel:null]});
 const labelResize=typeof ResizeObserver!=='undefined'?new ResizeObserver(paintLabels):null;labelResize?.observe(stage);more.addEventListener('toggle',paintLabels);
 for(let g=1;g<=6;g++){const b=btn(g+'年',()=>changeFilters({grade:g}));b.dataset.grade=g;grades.append(b);}
 function relevant(){return natureUnits(catalog,filters);}
 function snapshot(){if(map){const value=map.getState();saved.set(value.grade,value);try{onExplorationChange?.(value);}catch(_){}}}
 function setStatus(text){status.textContent=text;}
 async function loadCatalog(){
  if(suppliedCatalog)return true;
  const current=++catalogTicket;catalogAbort?.abort();const controller=catalogAbort=new AbortController();
  const cancel=()=>controller.abort();abort.signal.addEventListener('abort',cancel,{once:true});
  try{const loaded=await loadIntegratedCurriculum(filters,{exercises:false,signal:controller.signal});if(closed||current!==catalogTicket)return false;catalog=loaded.catalog;return true;}
  finally{abort.signal.removeEventListener('abort',cancel);}
 }
 async function changeFilters(patch){if(closed||suspended||inline&&patch.grade&&patch.grade!==grade)return;snapshot();filters=normalizeNatureFilters({...filters,...patch});page=0;try{onFiltersChange?.({...filters});}catch(_){}if(!suppliedCatalog){selected=null;renderCatalog();renderPanel();clearLabels();}
  try{if(!suppliedCatalog&&!await loadCatalog())return;selected=relevant()[0]?.id||null;renderCatalog();renderPanel();if(mountedGrade!==filters.grade)mount();else paintLabels();}catch(error){if(error.name!=='AbortError')setStatus('選定教材暫時無法載入，請重新選擇。');}
 }
 function syncCatalogSelection(){for(const card of cards.querySelectorAll('[data-unit]'))card.setAttribute('aria-pressed',String(card.dataset.unit===selected));}
 function renderCatalog(){if(inline){const label=filters.grade<=2?'生活':'自然';title.querySelector('h1').textContent=filters.grade+' 年級 · '+label+'星球';dialog.setAttribute('aria-label',label+'星球3D探索');stage.setAttribute('aria-label','可走'+label+'星球');land.textContent='↓ 降落'+label+'星球';}const units=relevant(),pages=Math.max(1,Math.ceil(units.length/4));page=Math.max(0,Math.min(page,pages-1));cards.replaceChildren();count.textContent=`${filters.grade<3?'生活':'自然'} · ${filters.grade} 年級 · ${units.length} 單元`;pageLabel.textContent=`${page+1} / ${pages}`;prev.disabled=page===0;next.disabled=page===pages-1;
  for(const u of units.slice(page*4,page*4+4)){const b=btn(null,null,'nature-unit-card');bindNatureUnitButton(b,u.id,entry);b.dataset.unit=u.id;b.setAttribute('aria-pressed',String(selected===u.id));const caption=make('b',u.title);setMapTitleReading(caption,u.title,getReadingTokens?.());b.append(make('small',u.id.split('-').at(-1).replace('u','單元 ')),caption);cards.append(b);}
  for(const b of grades.children)b.setAttribute('aria-pressed',String(+b.dataset.grade===filters.grade));for(const b of versionButtons)b.setAttribute('aria-pressed',String(b.dataset.publisher?b.dataset.publisher===filters.publisher:+b.dataset.semester===filters.semester));
 }
 function syncControls(){const surface=state.landed===true&&!state.contextLost,arriving=state.crewedArrival?.active===true&&state.landingStarted===true,aboard=state.boarding?.occupancy==='aboard',locked=!!state.flight?.active||!!state.boarding?.active||!!state.boarding?.approaching||aboard;
  controls.hidden=!state.landed&&!arriving;pad.hidden=!state.landed;near.disabled=wide.disabled=zoomIn.disabled=zoomOut.disabled=zoomReset.disabled=!surface||locked||arriving;reset.disabled=!surface||locked;orbit.disabled=!!state.contextLost||(!arriving&&(!surface||locked));
  boardShip.disabled=!surface||!state.boarding?.available||locked||!!state.boarding?.reducedMotion;leaveShip.disabled=!surface||!!state.flight?.active||!state.boarding?.available||!!state.boarding?.active||!aboard;cancelBoard.disabled=!surface||arriving||(!state.boarding?.active&&!state.boarding?.approaching&&!aboard);
  fly.disabled=!surface||!state.flight?.available||!!state.flight?.active||state.flight?.canStart===false||!state.resourcesReady||state.oceanMotion?.mode==='static'||(state.boarding?.available&&!state.boarding.safeToFly);cancelShip.disabled=!surface||arriving||!state.flight?.active;returnShip.disabled=!surface||arriving||!state.flight?.active||['transfer-in','descent','settle'].includes(state.flight?.phase);for(const b of pad.querySelectorAll('button'))b.disabled=!surface||locked;
 }
 function renderPanel(){const u=relevant().find(x=>x.id===selected)||relevant()[0];if(u&&!selected)selected=u.id;infoGroup.textContent=`${filters.semester===1?'上':'下'}學期`;setMapTitleReading(infoTitle,u?.title||'課程準備中',getReadingTokens?.());const eligible=canEnterNatureUnit(state,selected,metadata);enter.disabled=!eligible||entering||typeof onEnterUnit!=='function';travel.disabled=!state.ready||!state.landed||state.contextLost;infoStatus.textContent=state.moving?'瑜瑜正在走向單元…':eligible?'已抵達，可以開始練習。':state.landed?'先前往這個單元，再開始練習。':'降落後即可探索。';syncControls();if(state.flight?.active||state.boarding?.active||state.boarding?.approaching||state.boarding?.occupancy==='aboard')travel.disabled=true;
 }
 function navigate(id){entry.cancel();if(closed||suspended||!relevant().some(u=>u.id===id))return false;selected=id;renderPanel();syncCatalogSelection();if(!state.landed){setStatus('先降落自然星球，再選單元。');return false;}const ok=map?.navigate(id);if(!ok)setStatus('目前沒有安全路線，請重試或回起點。');else setStatus('沿著林間小徑前往單元。');return ok;}
 function clearLabels(){labelLayer.clear();}
 function paintLabels(){if(!state.landed||!metadata||suspended||state.contextLost){clearLabels();return;}labelLayer.paint({projection,actorProjection,units:relevant(),selected,mode:state.mode,grade:filters.grade});}
 const assetBase=new URL('./assets/',import.meta.url);
 async function fetchSceneData(forGrade,signal){
  const response=await fetch(new URL(`grade${forGrade}-scene.json`,assetBase),{signal,cache:'no-cache'});
  if(!response.ok)throw Error('場景資料暫時無法讀取');
  return response.json();
 }
 async function mount(preparedScene){mountedGrade=filters.grade;const current=++ticket;map?.dispose();map=null;canvas.replaceChildren();clearLabels();projection=[];actorProjection=null;projectionReady=false;state={};metadata=null;renderPanel();land.disabled=true;land.hidden=false;retry.hidden=true;orbitTitle.textContent=filters.grade<=2?'走進生活小鎮':'走進大自然';orbitText.textContent=filters.grade<=2?'在街坊和工坊找到這一課的地標。':'森林、花田、水岸與山林，每個單元都有自己的入口。';gate.hidden=false;setStatus('正在準備這個年級的'+(filters.grade<=2?'生活星球':'自然星球')+'…');badge.textContent=filters.grade+' 年級 · '+(filters.grade<=2?'生活星球':'自然星球');stage.setAttribute('aria-label','可走'+(filters.grade<=2?'生活星球':'自然星球'));
  try{const data=await (preparedScene??fetchSceneData(filters.grade,abort.signal));if(closed||current!==ticket)return;validateNatureMetadata(data,filters.grade,catalog,{scoped:!suppliedCatalog});metadata=data;
   map=createNaturePlanetScene(canvas,{grade:filters.grade,assetBaseUrl:assetBase.href,sceneData:data,manualLanding:true,initialFollowZoom,flightCandidate:true,yuyuRigCandidate:true,crewedCandidate:true,crewedArrivalCandidate:true,skyCruiseCandidate:true,landscapeDetailsV4:landscapeDetailsV4!==false,progressiveLandscape:landscapeDetailsV4!==false,resourcesReady:true,dayNight:{previewHour},initialState:restoreNatureState(saved.get(filters.grade),filters.grade,data),onState:s=>{if(closed||current!==ticket)return;state=s;fly.textContent=s.boarding?.available?'載人飛行待驗證':'無人火箭巡航';stage.dataset.phase=s.flight?.active?'flight':s.landed?'surface':s.landingStarted?'landing':'orbit';stage.dataset.worldVersion=WORLD_VERSION;if(!s.landed||s.contextLost)clearLabels();if(s.dayNight)time.textContent=`${s.dayNight.time} · 一日 6 小時`;land.disabled=!s.ready||!s.rocketReady;gate.hidden=!!s.landed||!!s.landingStarted;renderPanel();if(s.landed){badge.textContent=`${s.grade} 年級 · ${s.grade<=2?'生活星球':'自然星球'}`;setStatus(s.boarding?.blockedReason?'候選通道暫停，請取消後重試。':s.boarding?.active?'候選艙門與斜道動作中，瑜瑜沿實體通道通行。':s.boarding?.approaching?'瑜瑜沿原小徑返回登船起點…':s.boarding?.occupancy==='aboard'?'瑜瑜已在候選艙內；飛行尚未放行。':s.flight?.active?'瑜瑜留在地面觀看，火箭正在'+({takeoff:'起飛','transfer-out':'前往巡航路線',cruise:'巡航','transfer-in':'返航',descent:'下降',settle:'停穩'}[s.flight.phase]||'等待')+'。':s.blocked?'前方沒有可走地面，請沿小徑前進。':s.moving?'瑜瑜前往單元中…':'點地面走動 · 拖曳看地圖 · 滾輪／雙指縮放');}},onProject:p=>{if(current!==ticket)return;projection=p;projectionReady=true;},onActorProject:p=>{if(current!==ticket)return;actorProjection=p;if(projectionReady){projectionReady=false;paintLabels();}},onGround:p=>map?.moveTo(p),onLandingState:s=>{if(current===ticket&&!state.landed){badge.textContent=s.shot==='waiting'?'地表準備中，火箭等待降落…':s.shot==='disembark'?'瑜瑜正在沿斜道離船…':'瑜瑜正乘火箭降落…';stage.style.setProperty('--landing-cut',s.cut||0);}},onError:e=>{if(current!==ticket)return;setStatus('3D 顯示暫時無法啟用；可重試，或返回原網站使用單元練習。');gate.hidden=false;orbitTitle.textContent='3D 暫時無法顯示';orbitText.textContent='練習資料仍保留。可以重新載入，或返回原網站。';land.hidden=true;retry.hidden=false;land.disabled=true;}});
   await map.ready;if(closed||current!==ticket)return;renderPanel();
  }catch(e){if(!closed&&current===ticket&&e.name!=='AbortError'){setStatus(e.message+' 可以重新載入。');gate.hidden=false;orbitTitle.textContent='地表暫時無法載入';orbitText.textContent='練習資料仍保留。可以重新載入，或返回原網站。';land.hidden=true;retry.hidden=false;land.disabled=true;}}
 }
 async function enterUnit(){if(entering||closed||!canEnterNatureUnit(state,selected,metadata)||typeof onEnterUnit!=='function')return false;entering=true;fullscreen.exit();suspended=true;snapshot();if(!map?.setSuspended?.(true)){map?.dispose();map=null;}canvas.inert=true;clearLabels();stage.dataset.suspended='true';renderPanel();let returned=false;const onReturn=()=>{if(returned)return;returned=true;if(closed)return;if(!isActive()){close();return;}entry.cancel();entering=false;suspended=false;canvas.inert=false;delete stage.dataset.suspended;if(map?.setSuspended?.(false)){renderPanel();paintLabels();}else mount();};
  try{const result=await onEnterUnit(selected,{onReturn,exploration:saved.get(filters.grade),readyCatalog:!suppliedCatalog?catalog:null});if(result===false)onReturn();}catch(e){setStatus('課程暫時無法開啟，請再試一次。');onReturn();}return true;
 }
 function hidden(){if(document.hidden)entry.cancel();}
 document.addEventListener('visibilitychange',hidden);
 function popped(){if(inline||history.state?.natureCandidate===historyToken)return;close(true);}
 function notifyClose(meta){try{onClose?.(meta);}catch(_){/* cleanup must survive host callback errors */}}
 function close(fromHistory=false){
  if(closed)return closeCompletion||Promise.resolve();
  snapshot();fullscreen.dispose();catalogAbort?.abort();closed=true;ticket++;entry.dispose();labelResize?.disconnect();clearInterval(watch);abort.abort();document.removeEventListener('visibilitychange',hidden);window.removeEventListener('popstate',popped);window.removeEventListener('pagehide',pageHide);map?.dispose();map=null;if(!inline)dialog.close();dialog.remove();opened=null;opener?.isConnected&&opener.focus();
  if(inline||fromHistory||history.state?.natureCandidate!==historyToken){notifyClose();return closeCompletion=Promise.resolve();}
  return closeCompletion=leaveOverlayHistory({window,history,marker:'natureCandidate',token:historyToken,restoreState:originalHistory}).then(()=>{notifyClose();},()=>{notifyClose({historyError:true,historyBackRequested:false});});
 }
 function pageHide(){close(true);}
 if(!inline)window.addEventListener('popstate',popped);window.addEventListener('pagehide',pageHide,{once:true});dialog.addEventListener('cancel',e=>{e.preventDefault();close();});watch=setInterval(()=>{if(!isActive())close();},300);opened={close,isActive};
 if(inline&&getReadingTokens)container.addEventListener('lp-map-title-readings',()=>{if(!closed){renderCatalog();renderPanel();}},{signal:abort.signal});
 try{onOpen?.(close);}catch(_){await close();return close;}
 if(closed)return close;
 try{
  const initialGrade=filters.grade;
  const sceneRead=fetchSceneData(initialGrade,abort.signal);
  // Both resources are independent; avoid waiting an extra network round trip.
  // The selected catalogue still has to match before the runtime can mount.
  sceneRead.catch(()=>{});
  if(!await loadCatalog()||closed)return close;
  selected=relevant()[0]?.id||null;renderCatalog();renderPanel();
  await mount(filters.grade===initialGrade?sceneRead:undefined);
 }catch(e){if(!closed)setStatus(e.message);}
 return close;
}
