import {waitForOverlayHistory,leaveOverlayHistory} from '../science-curriculum/overlay-history.mjs';
let session=null,openingGeneration=0;
export async function openEnglishOriginal({learnerId,grade=1,initialView='classic',initialZhuyin=false,onZhuyinChange=()=>{},isActive=()=>false,onClose=()=>{}}={}){
 if(typeof learnerId!=='string'||!learnerId.trim()||learnerId.length>160||!isActive())throw Error('Active learner required');
 const request=++openingGeneration;if(session)await session();await waitForOverlayHistory();if(request!==openingGeneration||!isActive())return()=>{};
 const controller=new AbortController(),token=crypto.randomUUID(),marker='lpEnglishOriginal',priorState=history.state,previousFocus=document.activeElement;
 let closed=false,closing=null,pushed=false,timer=null;
 const dialog=document.createElement('dialog'),frame=document.createElement('iframe'),scrim=document.createElement('div');
 const header=document.querySelector('.app-header');
 if(header?.getBoundingClientRect().top<0)header.scrollIntoView({block:'start',behavior:'instant'});
 const rect=header?.getBoundingClientRect();
 const startTop=rect&&rect.height>0?Math.max(0,Math.ceil(rect.bottom)):0;
 function layout(){
  const r=header?.getBoundingClientRect(),top=r&&r.height>0?Math.max(0,Math.ceil(r.bottom)):startTop;
  dialog.style.top=scrim.style.top=top+'px';
  dialog.style.height='calc(100dvh - '+top+'px)';
 }
 const observer=typeof ResizeObserver==='function'&&header?new ResizeObserver(layout):null;
 dialog.setAttribute('aria-label','英文課程延伸');
 dialog.style.cssText='position:fixed;z-index:2001;inset:auto 0 0;margin:0 auto;width:min(1120px,100%);max-width:100%;max-height:none;padding:0;border:1px solid #56d7ff66;border-radius:16px 16px 0 0;background:#080b28;color:#eff9ff;overflow:hidden';
 scrim.setAttribute('aria-hidden','true');scrim.style.cssText='position:fixed;z-index:2000;inset:auto 0 0;background:#050719;touch-action:none';
 scrim.addEventListener('wheel',e=>e.preventDefault(),{passive:false});
 frame.title='英文課程延伸子單元';frame.style.cssText='display:block;width:100%;height:100%;border:0';frame.name=token;frame.src=new URL('./index.html?v=20261212-shared-map-panel',import.meta.url).href;
 const active=()=>{try{return !closed&&!controller.signal.aborted&&isActive()===true;}catch(_){return false;}};
 const registry=window.__LPEnglishOriginalHosts ||= new Map();registry.set(token,source=>{if(source!==frame.contentWindow||!active())return null;registry.delete(token);return{learnerId,grade,initialZhuyin,onZhuyinChange:enabled=>{if(active())onZhuyinChange(enabled);},initialView:initialView==='map'?'map':'classic',isActive:active,signal:controller.signal,onEscape:()=>void close()};});
 async function close(fromHistory=false){if(closing)return closing;if(closed)return;closed=true;registry.delete(token);controller.abort();try{frame.contentWindow?.LPEnglishCandidate?.dispose();}catch(_){}clearInterval(timer);window.removeEventListener('popstate',pop);window.removeEventListener('pagehide',pagehide);window.removeEventListener('keydown',escape);window.removeEventListener('resize',layout);observer?.disconnect();scrim.remove();dialog.removeEventListener('cancel',cancel);try{dialog.close();}catch(_){}dialog.remove();if(session===close)session=null;
 closing=(async()=>{try{if(!fromHistory&&pushed)await leaveOverlayHistory({marker,token,restoreState:priorState});}finally{if(previousFocus?.isConnected)previousFocus.focus?.();onClose();}})();return closing;}
 function pop(){if(history.state?.[marker]!==token)void close(true);}function cancel(e){e.preventDefault();void close();}function pagehide(){void close(true);}
 function escape(e){if(e.key==='Escape'&&!e.defaultPrevented)void close();}
 dialog.addEventListener('cancel',cancel);window.addEventListener('popstate',pop);window.addEventListener('pagehide',pagehide);window.addEventListener('keydown',escape);window.addEventListener('resize',layout);observer?.observe(header);dialog.append(frame);document.body.append(scrim,dialog);layout();session=close;
 try{dialog.show();if(!active()){await close(true);return close;}history.pushState({...priorState,[marker]:token},'');pushed=true;timer=setInterval(()=>{if(!active())void close();},200);frame.focus();}catch(e){await close();throw e;}return close;
}
