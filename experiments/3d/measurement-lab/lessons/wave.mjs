// OpenStax University Physics 16.6: fixed-end string fundamental f = v/(2L).
// https://openstax.org/books/university-physics-volume-1/pages/16-6-standing-waves-and-resonance
// Values are illustrative string displacements; generated sound is not calibrated SPL.
const freqs={40:440,60:220*80/60,80:220};
const measures=(round,length,pluck)=>({
  a:{length:round===0?80:length,frequency:round===0?220:freqs[length],amplitude:2},
  b:{length,frequency:freqs[length],amplitude:round===0?2:pluck},
});
const svg=(content)=>`<svg viewBox="0 0 600 240" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${content}</svg>`;
const stringPicture=(x,y,width,color)=>`<rect x="${x}" y="${y-12}" width="${width}" height="24" rx="12" fill="#233d57"/><path d="M ${x+8},${y} H ${x+width-8}" stroke="${color}" stroke-width="4"/><circle cx="${x+8}" cy="${y}" r="5" fill="#f6f2e4"/><circle cx="${x+width-8}" cy="${y}" r="5" fill="#f6f2e4"/>`;
function trace(f,a,x0,y0,width,height){
 const xy=Array.from({length:241},(_,i)=>{
  const t=i/240;
  return `${(x0+t*width).toFixed(1)},${(y0-Math.sin(2*Math.PI*f*.012*t)*height*a/6).toFixed(1)}`;
 });
 return `M${xy.join(' L')}`;
}
const graphCard=(fA,aA,fB,aB)=>svg(`<rect width="600" height="240" rx="18" fill="#122740"/><path d="M55,70h510M55,168h510" stroke="#7693ac" opacity=".5"/><path d="${trace(fA,aA,55,70,510,40)}" fill="none" stroke="#88e5ff" stroke-width="4"/><path d="${trace(fB,aB,55,168,510,40)}" fill="none" stroke="#ffc88d" stroke-width="4"/><text x="19" y="78" fill="#d8f4ff" font-size="20">A</text><text x="19" y="176" fill="#ffdfbf" font-size="20">B</text></svg>`);

const lesson={
 title:'聲音波形工坊',
 intro:'先移動琴橋，改變振動的弦長；再固定弦長，試試輕撥和重撥。聽聲音，或用波形和數字找答案。',
 predict:{prompt:'同一根弦，張力不變。琴橋把弦縮短，音高會怎麼變？',choices:['變高','變低','一樣高'],correct:0},
 questions:[
  {prompt:'兩根圖中的弦材質和張力相同。哪一段弦的音較高？',choices:['A，較長的那段','B，較短的那段','兩段一樣高'],correct:1,explain:'短弦在相同時間內振動比較多次，頻率比較高，聽起來音比較高。',visual:svg(`<rect width="600" height="240" rx="18" fill="#122740"/><text x="27" y="77" fill="#c9f7ff" font-size="26">A</text><text x="27" y="168" fill="#ffdfbf" font-size="26">B</text>${stringPicture(68,68,496,'#88e5ff')}${stringPicture(68,159,256,'#ffc88d')}</svg>`)},
  {prompt:'A、B 用同一段弦。同一小段時間內波峰數一樣，B 的波峰比較高。B 有什麼不同？',choices:['音高變高','音高變低','撥得更大力，聲音較響'],correct:2,explain:'波峰數相同代表頻率一樣；波峰變高代表振幅變大。在本實驗中，重撥會較響，音高不變。',visual:graphCard(220,2,220,6)},
  {prompt:'兩張波形的觀察時間相同。你要從哪個線索判斷誰的音比較高？',choices:['數誰在相同時間內振動較多次','只看哪個波峰比較高','看波形是藍色還是橘色'],correct:0,explain:'每秒振動次數就是頻率。相同時間內，波峰較密、振動次數較多，音高就較高。',visual:graphCard(220,4,440,4)}
 ],
 mount(api){
  const {stage,controls}=api;
  const doc=stage.ownerDocument,win=doc.defaultView;
  let round=0,length=80,pluck=2,measured=new Set(),context=null,soundNodes=[],timers=[],audioToken=0;
  const panel=doc.createElement('div');
  panel.className='wave-board';panel.dataset.waveBoard='';
  panel.innerHTML=`<style>
  .wave-board{position:relative;width:100%;max-width:760px;min-width:0;margin:auto}
  .wave-board svg{display:block;width:100%;max-height:100%;height:auto}
  .wave-board .wave-slider{position:absolute;top:max(22px,9%);transform:translate(-50%,-50%);height:44px;width:44px;min-height:44px;min-width:44px;padding:0;border:1px solid #ffe3ad;border-radius:12px;background:#75422b;color:#fff;touch-action:none;box-shadow:0 3px 12px #060c20c0;font-size:12px;font-weight:800;z-index:2}
  .wave-board .wave-slider[aria-disabled=true]{opacity:.55}
  .wave-board .wave-mark{position:absolute;top:max(68px,31%);transform:translate(-50%,-50%);min-height:44px;min-width:44px;width:clamp(44px,12.5%,78px);padding:2px;border:1px dashed #7591a9;color:#dcf2ff;background:#17293d;border-radius:9px;font-size:clamp(9px,2vw,12px);z-index:1}
  .wave-board .wave-mark[data-set=true]{border:2px solid #ffd799;color:#ffe4b5}
  .wave-board[data-wave-audition=A] [data-wave-a],.wave-board[data-wave-audition=B] [data-wave-b]{stroke-width:5;filter:drop-shadow(0 0 3px currentColor)}
  .wave-board button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}
  .wave-rounds,.wave-powers,.wave-listen{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
  .wave-tools{display:grid;gap:6px}
  .wave-tools button[aria-pressed=true]{border-color:#ffd38f;color:#ffe0b1;background:#344e66}
  .wave-tools .wave-hint{font-size:12px;line-height:1.35;margin:0;color:#e2f4fd}
  .wave-tools [hidden]{display:none!important}
  </style>
  <svg viewBox="0 0 600 304" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
   <defs><linearGradient id="lpWaveBase" x2="0" y2="1"><stop stop-color="#694333"/><stop offset="1" stop-color="#2f283c"/></linearGradient><pattern id="lpWaveGrid" width="20" height="16" patternUnits="userSpaceOnUse"><path d="M20 0H0V16" fill="none" stroke="#4e8f9c" stroke-opacity=".23"/></pattern></defs>
   <rect x="12" y="10" width="576" height="78" rx="22" fill="url(#lpWaveBase)" fill-opacity=".86" stroke="#a46e46"/>
   <path d="M73 46H540" stroke="#a4a5b2" stroke-width="3" stroke-dasharray="7 6"/>
   <path data-wave-string d="M73 46H540" stroke="#ffdc8d" stroke-width="5" stroke-linecap="round"/>
   <path d="M53 23v45M73 26v38" stroke="#b7855a" stroke-width="9" stroke-linecap="round"/>
   <circle cx="73" cy="46" r="6" fill="#fff5ce"/>
   <rect x="12" y="121" width="576" height="172" rx="18" fill="#102d3d" stroke="#488590"/>
   <rect x="65" y="131" width="502" height="148" fill="url(#lpWaveGrid)"/>
   <path d="M65 172h502M65 241h502" stroke="#67949d" stroke-opacity=".7"/>
   <path d="M65 207h502" stroke="#67949d" stroke-opacity=".35"/>
   <text x="25" y="178" fill="#a9edff" font-size="21" font-weight="800">A</text><text x="25" y="247" fill="#ffcc94" font-size="21" font-weight="800">B</text>
   <path data-wave-a fill="none" stroke="#88e5ff" stroke-width="3" stroke-linecap="round"/><path data-wave-b fill="none" stroke="#ffc88d" stroke-width="3" stroke-linecap="round"/>
   <text x="436" y="287" fill="#c8eaf4" font-size="12">模型波形 · 12 毫秒</text>
  </svg>`;
  const bridge=doc.createElement('button');
  bridge.type='button';bridge.className='wave-slider';bridge.innerHTML='<img class="lab-part" alt="" src="'+new URL('../art/wave-prop.webp',import.meta.url).href+'"><span>琴橋</span>';bridge.dataset.waveBridge='';
  bridge.setAttribute('aria-label','琴橋：拖曳或選取後選擇弦長');
  panel.append(bridge);
  const stops={};
  for(const val of [40,60,80]){
   const target=doc.createElement('button');target.type='button';target.className='wave-mark';target.textContent=val+' cm';
   target.dataset.waveLength=String(val);target.style.left=(x(val)/6)+'%';target.setAttribute('aria-label',`弦長 ${val} 公分`);
   panel.append(target);stops[val]=target;
   api.drag(bridge,target,()=>{if(round!==0)return;length=val;render();api.measure(`琴橋移到 ${val} 公分。按播放比較 A、B。`);});
  }
  stage.append(panel);
  const tray=doc.createElement('div');tray.className='wave-tools';controls.append(tray);
  const row=(cls)=>{const el=doc.createElement('div');el.className=cls;tray.append(el);return el;};
  const rounds=row('wave-rounds'),r0=api.button('① 改弦長',()=>setRound(0),rounds),r1=api.button('② 改力道',()=>setRound(1),rounds);
  const hint=doc.createElement('p');hint.className='wave-hint';tray.append(hint);
  const powers=row('wave-powers'),p0=api.button('輕撥',()=>setPluck(2),powers),p1=api.button('重撥',()=>setPluck(6),powers);
  const listen=row('wave-listen');
  const run=api.button('▶ 播放 A → B',compare,listen);run.dataset.waveCompare='';
  const stop=api.button('■ 停止聲音',silence,listen);
  function x(l){return 73+l*(467/80);}
  function silence(){
   audioToken++;
   timers.forEach(clearTimeout);timers=[];delete panel.dataset.waveAudition;
   for(const oscillator of soundNodes){try{oscillator.stop();}catch{}}
   soundNodes=[];
  }
  function setRound(next){
   if(next!==round){round=next;silence();render();api.measure(round===0?'拖琴橋改弦長，A 保持 80 公分。':'弦長固定。A 是輕撥，選 B 的力道。');}
  }
  function setPluck(a){pluck=a;render();api.measure(a===6?'B 改為重撥。按播放比較。':'B 改為輕撥。按播放比較。');}
  function render(){
   const {a,b}=measures(round,length,pluck);panel.dataset.waveRound=String(round+1);panel.dataset.waveFrequency=String(Math.round(b.frequency));panel.dataset.waveAmplitude=String(b.amplitude);
   bridge.style.left=(x(length)/6)+'%';
   bridge.setAttribute('aria-disabled',String(round!==0));bridge.disabled=round!==0;
   panel.querySelector('[data-wave-string]').setAttribute('d',`M73 46H${x(length)}`);
   for(const [key,el] of Object.entries(stops)){el.dataset.set=String(+key===length);el.disabled=round!==0;el.setAttribute('aria-pressed',String(+key===length));}
   for(const [el,cond] of [[r0,round===0],[r1,round===1],[p0,pluck===2],[p1,pluck===6]])el.setAttribute('aria-pressed',String(cond));
   hint.textContent=round===0?'固定張力｜把琴橋拖到長度刻度。':'固定弦長｜只改變撥弦力道。';
   powers.hidden=round===0;
   panel.querySelector('[data-wave-a]').setAttribute('d',trace(a.frequency,a.amplitude,65,172,502,29));
   panel.querySelector('[data-wave-b]').setAttribute('d',trace(b.frequency,b.amplitude,65,241,502,29));
  }
  async function compare(){
   const {a,b}=measures(round,length,pluck);
   const report=round===0?`A ${Math.round(a.frequency)} Hz・B ${Math.round(b.frequency)} Hz｜${a.frequency===b.frequency?'兩段同長，音高相同':'弦縮短，B 的波峰變密'}`:
    `A ${a.amplitude} mm・B ${b.amplitude} mm｜兩段都是 ${Math.round(a.frequency)} Hz，音高相同`;
   api.measure(report);
   if(round===0&&length!==80||round===1&&pluck===6)measured.add(round);
   if(measured.size===2)api.complete();
   silence();const token=audioToken;
   panel.dataset.waveAudition="A";
   timers.push(setTimeout(()=>{if(api.alive()&&token===audioToken)panel.dataset.waveAudition="B";},670),setTimeout(()=>{if(token===audioToken)delete panel.dataset.waveAudition;},1340));
   const Audio=win?.AudioContext||win?.webkitAudioContext;
   if(!Audio){api.measure(report+'（此瀏覽器無聲音；可看波形）');return;}
   try{
    context??=new Audio();
    if(context.state==='suspended')await context.resume();
    if(token!==audioToken||!api.alive()||context.state!=='running')return;
    [a,b].forEach((p,i)=>{
     const start=context.currentTime+.025+i*.67;
     const oscillator=context.createOscillator(),gain=context.createGain();
     oscillator.type='triangle';oscillator.frequency.value=p.frequency;
     gain.gain.setValueAtTime(.0001,start);
     gain.gain.exponentialRampToValueAtTime(p.amplitude===2?.025:.075,start+.016);
     gain.gain.exponentialRampToValueAtTime(.0001,start+.51);
     oscillator.connect(gain).connect(context.destination);
     oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();soundNodes=soundNodes.filter(n=>n!==oscillator);};
     soundNodes.push(oscillator);oscillator.start(start);oscillator.stop(start+.52);
    });
   }catch{
    if(token===audioToken)api.measure(report+'（聲音未啟用；可看波形）');
   }
  }
  const pauseOnHide=()=>{if(doc.hidden)silence();};
  doc.addEventListener('visibilitychange',pauseOnHide);
  api.onPause?.(silence);
  api.onCleanup(()=>{silence();doc.removeEventListener('visibilitychange',pauseOnHide);context?.close().catch(()=>{});context=null;});
  api.onReset(()=>{silence();round=0;length=80;pluck=2;measured.clear();render();api.measure('先把琴橋移到較短的刻度。');});
  render();api.measure('先把琴橋移到較短的刻度。');
 }
};
export {measures as waveModel};
export default lesson;
