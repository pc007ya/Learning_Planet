const calc=(f,n,z)=>{const r=f/n;return {a:10*r*r/Math.hypot(1-r*r,2*z*r),lag:Math.atan2(2*z*r,1-r*r)}};
const pic=(inner)=>'<svg aria-hidden="true" viewBox="0 0 210 45" width="160" height="37" fill="none" stroke="currentColor" stroke-width="3">'+inner+'</svg>';
export default {
 title:'抗震校舍',intro:'把斜撐裝進模型，再用同一張振動臺比較兩棟校舍。',
 predict:{prompt:'慢速搖晃時，哪一棟屋頂相對底座會擺得更遠？',choices:['沒有斜撐的 A 棟','有斜撐的 B 棟','兩棟一樣遠'],correct:0},
 questions:[
 {prompt:'要知道斜撐有沒有影響，哪種比較最公平？',choices:['同一張振動臺，只改斜撐','讓其中一棟搖得更快','讓其中一棟加重'],correct:0,explain:'兩棟一起搖，只改有沒有斜撐，才知道差別從哪裡來。',visual:pic('<path d="M12 39h186M38 36V9h37v27m48 0V9h37v27m-36-1 35-24M124 11l35 24"/>')},
 {prompt:'慢速測試：A 棟 16 mm，B 棟 2 mm。哪棟屋頂相對底座擺得較遠？',choices:['B 棟','A 棟','一樣遠'],correct:1,explain:'16 mm 比 2 mm 大；量的是屋頂和自己底座之間的左右位移。',visual:pic('<path stroke="#ffbd71" d="M44 12h120"/><path stroke="#60dcc5" d="M44 30h15"/>')},
 {prompt:'把振動臺改成快速，B 棟反而擺得較遠。這說明什麼？',choices:['有斜撐永遠不會搖','真實校舍都和模型一樣','搖動快慢也會影響結果'],correct:2,explain:'搖動節奏接近模型本身容易搖動的節奏時，擺幅可以變大。這不是校舍安全鑑定。',visual:pic('<path d="M5 22q15-30 30 0t30 0t30 0m12 0q6-22 12 0t12 0t12 0t12 0t12 0t12 0t12 0"/>')}
 ],
 mount(api){
 const {stage,controls}=api; let braced=false,f=.8,raf=0,token=0,running=false,result='';
 const frame=(id,x,color)=>'<g transform="translate('+x+' 0)"><rect x="-60" y="159" width="120" height="9" rx="3" fill="'+color+'"/><g class="qframe'+id+'"><image href="'+new URL('../art/quake-prop.webp',import.meta.url).href+'" x="-52" y="55" width="104" height="105" preserveAspectRatio="none"/>'+(id==='B'?'<path class="qbrace" visibility="hidden" d="m-46 155 92-80m-92 0 92 80" stroke="#ffdf86" stroke-width="6" fill="none"/>':'')+'</g></g>';
 stage.innerHTML='<div style="position:relative"><svg style="display:block;width:100%;max-height:43vh" viewBox="0 0 460 217" role="img" aria-label="A、B 兩棟校舍並排在同一張可左右移動的振動臺上"><rect width="460" height="217" rx="16" fill="#111c29" fill-opacity=".34"/><g fill="#fff" text-anchor="middle" font-size="16" font-family="sans-serif"><text x="127" y="30">A 棟 · 無斜撐</text><text x="332" y="30" class="qlabel">B 棟 · 待安裝</text></g><g class="qtable">'+frame('A',127,'#ffc383')+frame('B',332,'#71e5d0')+'<rect x="24" y="170" width="412" height="13" rx="6" fill="#9bb7d3"/></g><g fill="#728da7"><circle cx="75" cy="190" r="7"/><circle cx="385" cy="190" r="7"/></g><path d="M38 198H422" stroke="#91acc1" stroke-width="3"/></svg></div>';
 const group=document.createElement('div');group.className='lab-pieces';controls.append(group);
 const src=api.button('╳ 交叉斜撐',()=>{},group);src.dataset.quake='brace';
 const placement=document.createElement('div');placement.style.cssText='display:grid;grid-template-columns:1fr 1fr;justify-items:center;min-width:0';stage.firstElementChild.append(placement);const dst=api.button('放入 B 棟',()=>{},placement);dst.style.gridColumn='2';dst.dataset.quake='target';
 const label=stage.querySelector('.qlabel'), brace=stage.querySelector('.qbrace'), table=stage.querySelector('.qtable'), bodies=['A','B'].map(k=>stage.querySelector('.qframe'+k));
 const clear=()=>{token++;cancelAnimationFrame(raf);raf=0;running=false;table.removeAttribute('transform');bodies.forEach(e=>e.removeAttribute('transform'))};
 const pause=()=>{if(!running)return;clear();api.measure(result||(f===.8?'慢速':'快速')+'測試暫停。再按「一起搖」就能重試。');};
 const update=()=>{slow.setAttribute('aria-pressed',String(f===.8));fast.setAttribute('aria-pressed',String(f===1.8));start.disabled=!braced;brace.setAttribute('visibility',braced?'visible':'hidden');label.textContent=braced?'B 棟 · 已加斜撐':'B 棟 · 待安裝';};
 api.drag(src,dst,()=>{if(braced)return;braced=true;update();api.measure('斜撐裝好了！選擇速度，再啟動振動臺。')});
 const speeds=document.createElement('div');controls.append(speeds);
 const choose=n=>{clear();if(f!==n)result='';f=n;update();api.measure(braced?'速度已選好。按「一起搖」比較兩棟。':'先把交叉斜撐放進 B 棟。')};
 const slow=api.button('慢速 0.8 Hz',()=>choose(.8),speeds),fast=api.button('快速 1.8 Hz',()=>choose(1.8),speeds);
 const start=api.button('一起搖',()=>{if(!braced||!api.alive())return;clear();running=true;const t=token,fa=calc(f,1,.12),fb=calc(f,2,.06),now=performance.now(), freq=f;
 const finish=()=>{clear();result=(freq===.8?'慢速':'快速')+'｜屋頂相對底座的單側最大擺幅：A '+Math.round(fa.a)+' mm，B '+Math.round(fb.a)+' mm。';api.measure(result);api.complete()};
 if(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches){finish();return}
 api.measure('同一張臺面，向左右各移 10 mm。觀察屋頂和底座的相對移動。');
 function step(ts){if(t!==token)return;if(!api.alive()||document.hidden){pause();return}const secs=(ts-now)/1000;if(secs>=3.8){finish();return}const w=2*Math.PI*freq*secs;table.setAttribute('transform','translate('+10*Math.sin(w)+' 0)');[fa,fb].forEach(({a,lag},i)=>{const dx=a*Math.sin(w-lag);bodies[i].setAttribute('transform','matrix(1 0 '+(-dx/85)+' 1 '+(158*dx/85)+' 0)')});raf=requestAnimationFrame(step)}raf=requestAnimationFrame(step)});
 start.dataset.quake='run';
 const reset=()=>{clear();braced=false;f=.8;result='';update();api.measure('把交叉斜撐拖到 B 棟，或先點斜撐再點 B 棟。')};api.onReset(reset);api.onPause(pause);api.onCleanup(clear);reset();
 }
};
