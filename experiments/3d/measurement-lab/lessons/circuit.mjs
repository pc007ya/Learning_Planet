// Teaching model: low-voltage battery only. Connectivity reports on/off, not current or brightness.
const BOARD = [540,310];
const LAMPS = { A:['a0','a1'], B:['b0','b1'] };
const layout={
 series:[
  {id:'feed',ends:['p','a0'],label:'電池正極接 A 燈',d:'M94 121 H149 V76 H257',pos:[195,76]},
  {id:'link',ends:['a1','b0'],label:'A 燈接 B 燈',d:'M350 76 H432 V149 H257 V224',pos:[346,149]},
  {id:'return',ends:['b1','n'],label:'B 燈接電池負極',d:'M350 224 H424 V282 H116 V199 H94',pos:[258,282]},
 ],
 parallel:[
  {id:'aFeed',ends:['p','a0'],label:'電池正極接 A 燈',d:'M94 121 H150 V76 H257',pos:[196,76]},
  {id:'aBack',ends:['a1','n'],label:'A 燈接電池負極',d:'M350 76 H434 V282 H116 V199 H94',pos:[391,76]},
  {id:'bFeed',ends:['p','b0'],label:'電池正極接 B 燈',d:'M94 121 H150 V224 H257',pos:[196,224]},
  {id:'bBack',ends:['b1','n'],label:'B 燈接電池負極',d:'M350 224 H434 V282 H116 V199 H94',pos:[391,224]},
 ],
};
const SVG='http://www.w3.org/2000/svg';
function draw(doc,tag,attrs={},parent){
 const node=doc.createElementNS(SVG,tag);
 for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
 parent?.append(node); return node;
}
function svgText(doc,parent,x,y,s,attrs={}){
 const t=draw(doc,'text',{x,y,'text-anchor':'middle','font-size':14,fill:'#eaf0fd','font-family':'system-ui',...attrs},parent);
 t.textContent=s;return t;
}
const add=(g,u,v,lamp=null)=>{g.get(u).push([v,lamp]);g.get(v).push([u,lamp]);};
function graph(){return new Map(['p','n','a0','a1','b0','b1'].map(id=>[id,[]]));}
function walk(g,node,seen,lamps,result){
 if(node==='n'){for(const name of lamps)result.add(name);return true;}
 let found=false;
 for(const [next,lamp] of g.get(node)){
  if(seen.has(next))continue;
  seen.add(next);if(lamp)lamps.push(lamp);
  found=walk(g,next,seen,lamps,result)||found;
  if(lamp)lamps.pop();seen.delete(next);
 }
 return found;
}
export function evaluateCircuit(mode,connected,openA=false){
 const g=graph(),shortGraph=graph(),found=new Set();
 for(const W of layout[mode]||[])if(connected.has(W.id)){
  add(g,...W.ends);add(shortGraph,...W.ends);
 }
 if(walk(shortGraph,'p',new Set(['p']),[],new Set()))return {A:false,B:false,short:true};
 for(const [lamp,[u,v]] of Object.entries(LAMPS))if(lamp!=='A'||!openA)add(g,u,v,lamp);
 walk(g,'p',new Set(['p']),[],found);
 return {A:found.has('A'),B:found.has('B'),short:false};
}
const wirePicture='<svg aria-hidden="true" width="42" height="25" viewBox="0 0 46 28" fill="none"><path d="M5 21h8C24 21 18 7 31 7h8" stroke="#ffd17b" stroke-width="4" stroke-linecap="round"/><path d="M3 21h6m29-14h6" stroke="#f8f5ef" stroke-width="5" stroke-linecap="round"/></svg>';
function miniDiagram(mode,open=false){
 const yesA=!open, yesB=!open||mode==='parallel';
 const bulb=(x,y,on,n)=>`<circle cx="${x}" cy="${y}" r="13" fill="${on?'#ffe29b':'#273752'}" stroke="${on?'#ffeece':'#a3b8d8'}" stroke-width="2"/><text x="${x}" y="${y+5}" text-anchor="middle" font-size="13" font-weight="800" fill="${on?'#57371d':'#d9e6ff'}">${n}</text>`;
 const drawing=mode==='parallel'?`<path d="M22 48H48M48 27V71M48 27H79M48 71H130M105 27H174V71H156M174 49H204" />${open?'':'<path d="M79 27h26"/>'}<path d="M130 71h26"/>${bulb(92,27,yesA,'A')}${bulb(143,71,yesB,'B')}`:`<path d="M22 48H79M105 48h25m26 0h48"/>${bulb(92,48,yesA,'A')}${bulb(143,48,yesB,'B')}`;
 return `<svg viewBox="0 0 226 97" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${mode==='series'?'串聯':'並聯'}電路、${open?'A 燈拔掉':'兩盞燈接上'}"><rect x="1" y="1" width="224" height="95" rx="13" fill="#16243c"/><g stroke="#84d8fd" stroke-width="3" fill="none">${drawing}</g><text x="12" y="52" fill="#ffd17b" font-size="16">+</text><text x="207" y="52" fill="#bfd2ff" font-size="16">−</text>${open?`<path d="M83 ${mode==='series'?39:18}l18 18m0-18l-18 18" stroke="#ffafad" stroke-width="2.5"/>`:''}</svg>`;
}
const lesson={
 title:'停電了！幫教室亮燈',
 intro:'用虛擬電池接亮兩盞燈。拖一條導線到接線點，再拔掉 A 燈，比較另一盞會怎樣。這是低電壓模型，不是插座接線。',
 predict:{prompt:'如果拔掉 A 燈，B 燈一定也會熄嗎？',choices:['一定熄','要看怎麼接','一定不熄'],correct:1},
 questions:[
  {prompt:'串聯只有一條路。拔掉 A 燈，B 燈怎麼了？',choices:['繼續亮','兩盞都熄','只剩 B 燈變亮'],correct:1,explain:'串聯只有同一條回電池的路；A 燈一拔，兩盞燈的路都斷了。',visual:miniDiagram('series')},
  {prompt:'這是並聯。拔掉 A 燈，哪盞燈還有完整的路？',choices:['A 燈','兩盞都沒有','B 燈'],correct:2,explain:'並聯有分開的路。A 燈的路斷了，但 B 燈的路仍然接回電池。',visual:miniDiagram('parallel')},
  {prompt:'燈要亮，導線需要做到什麼？',choices:['從電池一端經過燈，接回另一端','只接住電池正極','兩端都接電池的同一極'],correct:0,explain:'從電池一端經過燈，再回到電池另一端，才是完整回路。',visual:miniDiagram('series')},
 ],
 mount(api){
  const doc=api.stage.ownerDocument;
  const shell=doc.createElement('div');
  shell.className='circuit-board';
  shell.style.cssText='position:relative; width:100%; height:100%; min-height:206px; display:grid; place-items:center; container-type:size; isolation:isolate;';
  api.stage.append(shell);
  const panel=doc.createElement('div');panel.style.cssText='position:relative; width:min(100cqw, 174.19cqh); aspect-ratio:540 / 310; max-width:100%; margin:auto; isolation:isolate;';
  shell.append(panel);
  const svg=draw(doc,'svg',{viewBox:`0 0 ${BOARD.join(' ')}`,role:'img','aria-label':'虛擬電池和 A、B 兩盞教室燈',style:'display:block;width:100%;height:100%;pointer-events:none'},panel);
  const defs=draw(doc,'defs',{},svg);
  const shade=draw(doc,'linearGradient',{id:'lp-circuit-shade',x2:'.9',y2:'1'},defs);
  draw(doc,'stop',{'stop-color':'#203658'},shade);draw(doc,'stop',{offset:'1','stop-color':'#111e37'},shade);
  const glow=draw(doc,'radialGradient',{id:'lp-circuit-glow'},defs);
  draw(doc,'stop',{'stop-color':'#ffd76f','stop-opacity':'.54'},glow);draw(doc,'stop',{offset:'1','stop-color':'#ffd76f','stop-opacity':'0'},glow);
  draw(doc,'rect',{x:4,y:4,width:532,height:302,rx:24,fill:'url(#lp-circuit-shade)','fill-opacity':'.68',stroke:'#6786b66c'},svg);
  for(const x of [29,510])for(const y of [27,283])draw(doc,'circle',{cx:x,cy:y,r:4,fill:'#587496'},svg);
  const traces=draw(doc,'g',{'stroke-linecap':'round','stroke-linejoin':'round',fill:'none'},svg);
  const pieces=draw(doc,'g',{},svg);
  const battery=draw(doc,'g',{},pieces);
  draw(doc,'rect',{x:26,y:113,width:68,height:94,rx:12,fill:'#37526e',stroke:'#93bdd0','stroke-width':2},battery);
  draw(doc,'rect',{x:36,y:128,width:43,height:64,rx:8,fill:'#162b45'},battery);
  draw(doc,'path',{d:'m60 139-12 22h10l-5 20 17-25h-10z',fill:'#ffd17b'},battery);
  svgText(doc,battery,57,226,'低壓電池',{'font-size':15,fill:'#aecaed'});
  for(const [k,y,fill] of [['+',121,'#ffac85'],['−',199,'#b5d7ff']]){
   draw(doc,'circle',{cx:94,cy:y,r:9,fill:'#243858',stroke:fill,'stroke-width':2},battery);
   svgText(doc,battery,94,y+5,k,{'font-size':14,fill});
  }
  const bulbs={};
  for(const [name,y] of [['A',76],['B',224]]){
   const group=draw(doc,'g',{},pieces);
   const radiance=draw(doc,'circle',{cx:303,cy:y-5,r:43,fill:'url(#lp-circuit-glow)',opacity:0},group);
   draw(doc,'path',{d:`M257 ${y}h24m44 0h25`,stroke:'#9bb2ce','stroke-width':4},group);
   draw(doc,'rect',{x:280,y:y+2,width:46,height:11,rx:5,fill:'#5a6f8f',stroke:'#afc3d9'},group);
   const bulb=draw(doc,'path',{d:`M292 ${y+3}v-6a17 17 0 1 1 23 0v6z`,fill:'#2c415f',stroke:'#a2b9d4','stroke-width':2},group);
   const photo=draw(doc,'image',{href:new URL('../art/circuit-prop.webp',import.meta.url).href,x:282,y:y-48,width:42,height:54,'pointer-events':'none'},group);
   const filament=draw(doc,'path',{d:`M298 ${y}v-11l5 4 5-4v11`,fill:'none',stroke:'#90a4bd','stroke-width':1.7,'stroke-linecap':'round'},group);
   for(const x of [257,350])draw(doc,'circle',{cx:x,cy:y,r:4.7,fill:'#14263e',stroke:'#a3c5ec','stroke-width':2},group);
   const status=svgText(doc,group,303,y+32,name+' 燈・熄',{'font-size':17,'font-weight':700});
   bulbs[name]={radiance,bulb,photo,filament,status};
  }
  const cut=draw(doc,'path',{d:'M289 56l28 28m0-28-28 28',stroke:'#ffafad','stroke-width':3.5,visibility:'hidden'},pieces);
  const slotButtons=doc.createElement('div');slotButtons.style.cssText='position:absolute;inset:0;pointer-events:none;';panel.append(slotButtons);
  const placement='position:absolute;z-index:2;transform:translate(-50%,-50%);pointer-events:auto;box-sizing:border-box;display:grid;place-items:center;padding:0;width:44px;height:44px;min-width:44px;min-height:44px;border-radius:50%;border:0;color:#d9edff;background:transparent;touch-action:none;font-weight:800;text-shadow:0 0 4px #0b1b34;cursor:pointer;';
  const modeHost=doc.createElement('div');modeHost.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:6px;';api.controls.append(modeHost);
  const modes={};
  for(const [key,label] of [['series','串聯'],['parallel','並聯']]){
   modes[key]=api.button(label,()=>setMode(key),modeHost);modes[key].dataset.circuitMode=key;modes[key].style.minHeight='44px';
  }

  const controls=doc.createElement('div');controls.style.cssText='display:grid;grid-template-columns:1fr;gap:6px;';api.controls.append(controls);
  const source=api.button('單條導線',()=>{},controls);
  source.classList.add('lab-pieces');source.dataset.circuitWire='single';
  source.setAttribute('aria-label','單條導線，拖到畫面上有編號的接線點');
  source.style.cssText='min-height:44px;display:flex;align-items:center;justify-content:center;gap:5px;touch-action:none;cursor:grab;';
  source.innerHTML=wirePicture+'<span>單條導線</span>';
  const switchA=api.button('拔掉 A 燈',()=>{
   const s=state[mode];if(s.wires.size!==layout[mode].length)return;
   s.openA=!s.openA;if(s.openA)s.tested=true;
   if(!completed&&state.series.tested&&state.parallel.tested){completed=true;api.complete();}
   paint(true);
  },controls);
  switchA.dataset.circuitSwitch='a';
  const help=api.button('聽提示',()=>api.say(promptText()),controls);help.dataset.circuitHelp='true';
  for(const b of [switchA,help])b.style.minHeight='44px';
  const state={series:{wires:new Set(),openA:false,tested:false},parallel:{wires:new Set(),openA:false,tested:false}};
  let mode='series',completed=false;
  const slots=new Map();
  for(const [key,list] of Object.entries(layout))for(const [i,w] of list.entries()){
   const target=doc.createElement('button');target.type='button';target.className='lab-target circuit-slot';
   target.style.cssText=placement+`left:${w.pos[0]/BOARD[0]*100}%;top:${w.pos[1]/BOARD[1]*100}%;`;
   target.dataset.circuitSlot=w.id;target.dataset.layout=key;
   target.setAttribute('aria-label',`接線點 ${i+1}：${w.label}`);
   target.innerHTML=`<span aria-hidden="true" style="display:grid;place-items:center;width:25px;height:25px;border-radius:50%;border:1px dashed #a3c5ec;background:#1c304c;box-shadow:0 0 9px #87caff54;">${i+1}</span>`;
   slotButtons.append(target);slots.set(key+':'+w.id,target);
   api.drag(source,target,()=>{
    if(mode!==key||state[key].wires.has(w.id))return;
    state[key].wires.add(w.id);paint(true);
   });
  }
  function setMode(key){if(mode===key)return;mode=key;paint(false);}
  function promptText(){
   const s=state[mode],w=layout[mode],readout=evaluateCircuit(mode,s.wires,s.openA);
   if(s.wires.size<w.length){
    const next=w.findIndex(x=>!s.wires.has(x.id));
    return `把一條導線拖到接線點 ${next+1}：${w[next].label}。`;
   }
   if(!s.openA)return '兩盞燈已亮。試試拔掉 A 燈，看看 B 燈會不會熄。';
   return readout.B?'B 燈還亮。它有自己的路接回電池。':'B 燈也熄了。兩盞燈共用的路斷了。';
  }
  function paint(announce){
   const s=state[mode],readout=evaluateCircuit(mode,s.wires,s.openA),finished=s.wires.size===layout[mode].length;
   const common=layout[mode];
   traces.replaceChildren();
   for(const w of [...common].sort((a,b)=>Number(s.wires.has(a.id))-Number(s.wires.has(b.id)))){
    const active=s.wires.has(w.id);
    draw(doc,'path',{d:w.d,stroke:active?'#f7cb77':'#8cacd37a','stroke-width':active?5:2,'stroke-dasharray':active?'none':'4 7'},traces);
   }
   cut.setAttribute('visibility',s.openA?'visible':'hidden');
   for(const [key,button] of Object.entries(modes))button.setAttribute('aria-pressed',String(key===mode));
   for(const [key,list] of Object.entries(layout))for(const w of list){
    const el=slots.get(key+':'+w.id);
    const hiding=key!==mode||state[key].wires.has(w.id);
    el.hidden=hiding;el.style.display=hiding?'none':'grid';
   }
   source.disabled=finished;
   switchA.disabled=!finished;
   switchA.textContent=s.openA?'接回 A 燈':'拔掉 A 燈';
   switchA.setAttribute('aria-pressed',String(s.openA));
   for(const [name,b] of Object.entries(bulbs)){
    const on=readout[name];
    b.radiance.setAttribute('opacity',on?1:0);b.bulb.setAttribute('fill',on?'#ffe5a0':'#2c415f');
    b.photo.style.filter=on?'sepia(1) saturate(2) brightness(1.7) drop-shadow(0 0 5px #ffd763)':'';
    b.filament.setAttribute('stroke',on?'#965b36':'#90a4bd');
    b.status.textContent=name+' 燈・'+(on?'亮':'熄');
   }
   const progress=Number(state.series.tested)+Number(state.parallel.tested);
   api.measure(`導線 ${s.wires.size}/${common.length}｜A ${readout.A?'亮':'熄'}・B ${readout.B?'亮':'熄'}｜比較 ${progress}/2`);
   if(announce&&s.openA)api.say(promptText());
  }
  api.onReset(()=>{for(const s of Object.values(state)){s.wires.clear();s.openA=false;s.tested=false;}mode='series';completed=false;paint(false);});
  paint(false);
 },
};
export default lesson;
