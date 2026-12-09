/** An ideal normal-pull model: the smooth plate is horizontal, not a wall. */
const STEP_G = 500, LIMIT_G = 2000, AREA_M2 = 0.0012, SEALED_DELTA_KPA = 12, G = 9.81;
export function suctionReading(massG, vented = false) {
  const deltaKPa = vented ? 0 : SEALED_DELTA_KPA;
  const holdingN = deltaKPa * 1000 * AREA_M2;
  const loadN = massG * G / 1000;
  return {deltaKPa, holdingN, loadN, attached: !vented && loadN <= holdingN};
}
const fmt = n => n.toFixed(1);
const add = (doc, parent, tag, text, style) => {
  const el = doc.createElement(tag);
  if(text) el.textContent = text;
  if(style) el.style.cssText = style;
  parent.append(el);
  return el;
};

function cupArt(tag, massG, vented, attached) {
  const y = attached ? 0 : 28;
  const hanging = massG > 0;
  return `<svg viewBox="0 0 210 154" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"
   style="display:block;width:100%;height:auto;max-height:175px;pointer-events:none">
   <defs>
    <linearGradient id="scGlass${tag}" x2="0" y2="1"><stop stop-color="#94f3ff" stop-opacity=".75"/><stop offset="1" stop-color="#337aab" stop-opacity=".75"/></linearGradient>
    <linearGradient id="scCup${tag}" x2="0" y2="1"><stop stop-color="#a2dfeb"/><stop offset="1" stop-color="#786ecb"/></linearGradient>
    <linearGradient id="scMass${tag}" x2="0" y2="1"><stop stop-color="#ffe090"/><stop offset="1" stop-color="#e58e48"/></linearGradient>
    <marker id="scAir${tag}" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0 0l5 2.5L0 5Z" fill="#fff4ad"/></marker>
   </defs>
   <g fill="#a4bdd6" opacity=".33"><circle cx="23" cy="45" r="1.5"/><circle cx="41" cy="65" r="1.5"/><circle cx="164" cy="50" r="1.5"/><circle cx="184" cy="63" r="1.5"/><circle cx="38" cy="121" r="1.5"/><circle cx="178" cy="118" r="1.5"/></g>
   <rect x="13" y="17" width="184" height="14" rx="4" fill="url(#scGlass${tag})" stroke="#b1e7ff"/>
   <path d="M30 21h64m5 0h23" fill="none" stroke="#e0fbff" stroke-linecap="round" opacity=".68"/>
   ${attached ? '<path d="M51 32q20 19 36 22h36q16-3 36-22Z" fill="#30b6d1" opacity=".29"/>' : '<path d="M93 42v9m12-11v12m12-9v9" stroke="#f9d7a2" stroke-dasharray="3 3" stroke-linecap="round" opacity=".8"/>'}
   <g transform="translate(0 ${y})">
    <path d="M50 32h9q16 15 35 17h22q19-2 35-17h9q-19 21-41 24l-4 11H95l-4-11Q69 53 50 32Z" fill="url(#scCup${tag})" stroke="#d4d2ff" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M100 67v11q5 8 10 0V67" fill="none" stroke="#d4d2ff" stroke-width="3" stroke-linecap="round"/>
    ${hanging ? `<path d="M105 83v6" stroke="#ffe5a3" stroke-width="2.5"/>
     <rect x="73" y="89" width="64" height="22" rx="5" fill="url(#scMass${tag})" stroke="#ffedb8"/>
     <text x="105" y="104" fill="#382b21" font-size="12" font-family="system-ui" font-weight="900" text-anchor="middle">${massG} g</text>` : ''}
   </g>
   ${vented ? `<path d="M177 44h-30q-12 0-18 6" stroke="#fff4ad" stroke-width="2" stroke-dasharray="4 3" fill="none" marker-end="url(#scAir${tag})"/>
    <circle cx="151" cy="31" r="4" fill="#ffe596" stroke="#593e6d" stroke-width="1.5"/>` : ''}
   </svg>`;
}

const quizArt = (aVented = false, bVented = true) => `<svg viewBox="0 0 290 96" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="玻璃板下的 A 和 B 吸盤；箭頭表示進氣" style="display:block;width:100%;max-height:115px">
 <rect x="16" y="18" width="258" height="8" rx="3" fill="#8ce3f1"/>
 <g fill="none" stroke="#cdc1ff" stroke-width="4" stroke-linejoin="round">
 <path d="M44 ${aVented?42:28}q27 23 54 0"/><path d="M183 ${bVented?42:28}q27 23 54 0"/>
 </g>
 ${bVented ? '<path d="M270 36h-23m0 0l6-4m-6 4l6 4" stroke="#ffe080" stroke-width="2"/>' : ''}
 <g fill="#f3f6ff" font-family="system-ui" font-size="18" font-weight="bold" text-anchor="middle"><text x="71" y="83">A</text><text x="210" y="83">B</text></g>
 </svg>`;

const lesson = {
  title: '吸盤為什麼掉下來？',
  intro: '在同一塊水平玻璃板下，給兩個一樣的吸盤掛相同的重量。只放空氣進 B，猜猜看會怎樣？',
  predict: {
    prompt: 'A、B 都掛 500 公克。只讓空氣進 B，哪一個先掉？',
    choices: ['A 先掉', 'B 先掉', '兩個一起掉'],
    correct: 1
  },
  questions: [
    {prompt:'A、B 一開始都掛 500 公克。只打開 B 的進氣孔，結果是？', choices:['只有 B 掉下來','只有 A 掉下來','兩個都掉下來'], correct:0,
      explain:'B 進氣後，內外氣壓變得一樣，吸盤就失去了原本的支持。A 仍然密封。', visual:quizArt()},
    {prompt:'想知道是不是「進氣」造成差別，哪一組比法最公平？', choices:['A 掛 500 g，B 掛 1000 g','同重且都不進氣','掛同樣重量，只讓 B 進氣'], correct:2,
      explain:'只改一個條件。吸盤、玻璃與重量都相同，只有 B 的進氣孔打開。', visual:quizArt(false,false)},
    {prompt:'吸盤留在玻璃板上，主要是靠什麼？', choices:['玻璃上有看不見的黏膠','吸盤內外的氣壓差','砝碼把吸盤往上拉'], correct:1,
      explain:'密封吸盤內的氣壓比外面低，外面的空氣把吸盤壓向玻璃。砝碼則一直往下拉。', visual:quizArt(false,false)}
  ],
  mount(api) {
    const doc = api.stage.ownerDocument;
    let mass = [0,0], open = false, fallen = [false,false], compared = false;
    const stage = add(doc,api.stage,'div',null,'display:grid;gap:6px;min-width:0;width:100%;padding:2px 0;color:#eef7ff');
    add(doc,stage,'div','水平玻璃板下｜向下拉的模型','font-weight:750;font-size:.83rem;text-align:center;color:#c4e8ff');
    const grid = add(doc,stage,'div',null,'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;min-width:0');
    const cards = ['A','B'].map((key,i)=>{
      const cell = add(doc,grid,'section',null,'min-width:0;display:grid;align-content:start;gap:4px;border:1px solid #9cd6f660;border-radius:13px;padding:5px;background:linear-gradient(165deg,#153857,#242146)');
      add(doc,cell,'strong',key+' 吸盤','text-align:center;font-size:.94rem');
      const visual = add(doc,cell,'div',null,'min-width:0'); visual.dataset.suctionArt=key;
      const label = add(doc,cell,'div',null,'text-align:center;font-weight:700;font-size:.78rem'); label.dataset.suctionState=key;
      const target = api.button('掛到 '+key,()=>{},cell);
      target.dataset.suctionTarget=key;
      target.setAttribute('aria-label','掛到 '+key+' 吸盤');
      target.style.cssText += ';width:100%;min-width:0;min-height:44px;white-space:normal;padding:4px';
      return {cell,label,visual,target};
    });
    const tray = add(doc,api.controls,'div',null,'display:grid;gap:7px;max-width:100%;min-width:0');
    const weight = api.button('500 g 砝碼',()=>{},tray);
    weight.dataset.suctionWeight='500';
    weight.setAttribute('aria-label','選取 500 公克砝碼');
    weight.style.cssText += ';min-height:44px';
    weight.innerHTML=`<svg aria-hidden="true" viewBox="0 0 36 28" width="29" height="23" style="vertical-align:middle;pointer-events:none"><path d="M14 8c0-5 8-5 8 0v2h-8Z" fill="none" stroke="#ffd998" stroke-width="2"/><path d="M8 10h20l4 15H4Z" fill="#e6a657" stroke="#ffdfa3" stroke-width="1.5" stroke-linejoin="round"/></svg> <span>500 g 砝碼</span>`;
    const vent = api.button('打開 B 的進氣孔',()=>{
      if(open) return;
      open=true; fallen[1]=true; render();
      if(compared) api.complete();
      api.say?.(compared?'空氣進入 B。內外氣壓差消失，只有 B 掉了。':'B 已經進氣並掉下來。可重新貼好，先給兩個吸盤掛相同重量再比一次。');
    },tray);
    vent.dataset.suctionVent='B';
    const again = api.button('重新貼好吸盤',()=>reset(),tray);
    again.dataset.suctionReplay='true';
    add(doc,tray,'small','拖曳砝碼，或選砝碼再點 A／B；每次加 500 g。','line-height:1.4;color:#cee5f8');
    function render(){
      cards.forEach(({label,visual,target},i)=>{
        const vented= i===1 && open;
        const reading=suctionReading(mass[i],vented);
        const attached= !fallen[i]&&reading.attached;
        visual.innerHTML = cupArt(i===0?'A':'B',mass[i],vented,attached);
        label.textContent = `${vented?'已進氣':'密封'} · ${attached?'吸牢':'已掉落'}`;
        target.disabled = !attached || mass[i]>=LIMIT_G;
      });
      vent.disabled = open || fallen[1];
      const a = suctionReading(mass[0],false);
      const b = suctionReading(mass[1],open);
      api.measure(`模型｜A 拉力 ${fmt(a.loadN)} N（氣壓差 ${a.deltaKPa} kPa）；B 拉力 ${fmt(b.loadN)} N（氣壓差 ${b.deltaKPa} kPa）`);
    }
    function drop(i){
      if (cards[i].target.disabled) return;
      mass[i] = Math.min(LIMIT_G,mass[i]+STEP_G);
      if(!suctionReading(mass[i],i===1&&open).attached) fallen[i]=true;
      compared = !open && mass[0]>0 && mass[0]===mass[1] && !fallen.some(Boolean);
      render();
    }
    function reset(){mass=[0,0];open=false;fallen=[false,false];compared=false;render();}
    cards.forEach(({target},i)=>api.drag(weight,target,()=>drop(i)));
    api.onReset(reset);
    render();
  }
};
export default lesson;
