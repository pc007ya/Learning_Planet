// Selecting a station is not the same as launching it. The arrival gate is
// sampled at both presses, so a gesture begun on the path cannot open later.
export function bindHanStationGesture(button,{at,pick,open,now=()=>performance.now()}){
 let first=null,down=null,suppressClick=-Infinity;
 const clear=()=>{first=null;down=null;};
 button.addEventListener('pointerdown',e=>{
  if(e.button!==0||e.isPrimary===false){clear();return;}
  down={id:e.pointerId,x:e.clientX,y:e.clientY,kind:e.pointerType,ready:at(),time:now()};
 });
 button.addEventListener('pointermove',e=>{
  if(down?.id===e.pointerId&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>11)clear();
 });
 button.addEventListener('pointerup',e=>{
  const last=down;
  if(e.pointerType==='touch'||e.pointerType==='pen')suppressClick=now()+700;
  down=null;
  if(!last||last.id!==e.pointerId||last.kind!==e.pointerType||now()-last.time>450||
     Math.hypot(e.clientX-last.x,e.clientY-last.y)>11){first=null;return;}
  if(!last.ready||!at()){first=null;pick();return;}
  if(first&&first.kind===last.kind&&now()-first.time<=500&&Math.hypot(e.clientX-first.x,e.clientY-first.y)<=27){
   first=null;e.preventDefault();open();return;
  }
  first={kind:last.kind,x:e.clientX,y:e.clientY,time:now()};
 });
 button.addEventListener('pointercancel',clear);
 button.addEventListener('lostpointercapture',e=>{if(down?.id===e.pointerId)clear();});
 button.addEventListener('click',e=>{
  // Native pointer clicks are already handled above; keyboard still selects.
  if(e.detail!==0||now()<suppressClick)return;
  pick();
 });
}
