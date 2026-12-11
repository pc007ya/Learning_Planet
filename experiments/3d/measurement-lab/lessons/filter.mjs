// Original schematic art and deliberately illustrative data, not water quality measurements.
const values = {
  mud: { thin: { ml: 56, clarity: 2 }, thick: { ml: 32, clarity: 4 } },
  salt: { thin: { ml: 56, clarity: null }, thick: { ml: 32, clarity: null } },
};
const names = { thin: '薄砂層', thick: '厚砂層' };
const swatch = (layers) => `<svg viewBox="0 0 64 38" width="52" height="30" aria-hidden="true"><path d="M6 5h52l-7 27H13z" fill="#263951" stroke="#a9c6d5" stroke-width="2"/><path d="M10 10h44l-5 19H15z" fill="${layers===1?'#354968':'#b78a53'}"/><path d="M13 21h38l-2 8H15z" fill="#dfb675"/><path d="M20 24h3m5 2h3m7-2h3m4 3h3" stroke="#5a3827" stroke-width="1.8" stroke-linecap="round"/><path d="M16 30h32" stroke="#f6f0da" stroke-width="2"/></svg>`;
const beaker = (x,h,fill) => `<g transform="translate(${x} 0)"><path d="M4 20h86l-7 76H11Z" fill="#18334b" stroke="#b5d6ef" stroke-width="2.4"/><path d="M10 ${92-h}h73L80 94H14Z" fill="${fill}" opacity=".9"/><path d="M85 38H65m18 18H65m16 18H65" stroke="#e2f6ff" stroke-width="2"/></g>`;
const quizFrame = (inner) => `<svg viewBox="0 0 248 120" width="100%" height="100%" role="img" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
const quizCompare = `<g transform="translate(16 0)"><path d="M4 20h86l-7 76H11Z" fill="#18334b" stroke="#b5d6ef" stroke-width="2.4"/><path d="M9 52h76l-4 42H13Z" fill="#a3724b"/><path d="M85 38H65m18 18H65m16 18H65" stroke="#e2f6ff" stroke-width="2"/><text x="47" y="114" fill="#fff" font-size="13" text-anchor="middle">56 mL</text></g><g transform="translate(140 0)"><path d="M4 20h86l-7 76H11Z" fill="#18334b" stroke="#b5d6ef" stroke-width="2.4"/><path d="M11 69h73l-3 25H13Z" fill="#b2dfd8"/><path d="M85 38H65m18 18H65m16 18H65" stroke="#e2f6ff" stroke-width="2"/><text x="47" y="114" fill="#fff" font-size="13" text-anchor="middle">32 mL</text></g>`;
const specs = [
  { prompt: '同樣過濾 60 秒，哪一杯收集的水比較多？', evidence: '左杯 56 毫升，右杯 32 毫升', choices: ['左杯：薄砂層', '右杯：厚砂層', '兩杯一樣多'], correct: 0, explain: '56 毫升比 32 毫升多。比較速度時，兩邊一定要計時一樣久。', visual: quizFrame(quizCompare) },
  { prompt: '想公平比較砂層厚度，要讓什麼一樣？', choices: ['只讓杯子顏色一樣', '只讓桌子高度一樣', '原水量、砂粒、濾紙和時間都一樣'], correct: 2, explain: '原水、砂粒、濾紙和時間一樣，只改砂層厚度，才能比較這個改變的影響。', visual: quizFrame('<g fill="none" stroke="#b8e8ef" stroke-width="4" stroke-linecap="round"><path d="M52 25h48l-20 43v23H71V68ZM148 25h48l-20 43v23h-9V68Z"/><circle cx="125" cy="34" r="16"/><path d="M125 26v9l6 3M57 51h37m60-9h36m-39 10h42"/></g><g fill="#e8b976"><path d="M63 51h24l-10 16h-4ZM155 42h35l-13 25h-5Z"/></g>') },
  { prompt: '鹽水過濾後看起來透明。可以只靠眼睛判斷它能喝嗎？', choices: ['可以，透明就是乾淨', '不可以，鹽與其他東西可能仍在水裡', '可以，厚砂層會留下所有東西'], correct: 1, explain: '溶在水裡的鹽會跟著水通過砂和濾紙。透明水仍可能含其他物質或微生物，實驗水不能喝。', visual: quizFrame(`<g transform="translate(30 0)">${beaker(0,27,'#7ed5f0')}${beaker(102,27,'#7ed5f0')}</g><circle cx="123" cy="48" r="15" fill="#27354f" stroke="#eacc90" stroke-width="2"/><text x="123" y="54" text-anchor="middle" fill="#eacc90" font-weight="700" font-size="18">?</text>`) },
];

export default {
  title: '濁水過濾站',
  intro: '把不同厚度的砂拖進濾斗，同時收集兩杯的水。比一比，哪一杯多？哪一杯比較清？',
  predict: { prompt: '同一種砂，只把砂層加厚。你猜，同樣時間會收集到更多還是更少的水？', choices: ['更多', '更少', '一樣多'], visual: specs[1].visual },
  questions: specs,
  mount(api) {
    const doc = api.stage.ownerDocument;
    const stage = doc.createElement('section');
    stage.dataset.filterStation = '';
    stage.style.cssText = 'display:grid;grid-template-rows:minmax(140px,1fr) auto;position:relative;width:100%;height:100%;min-height:180px;box-sizing:border-box;min-width:0';
    stage.innerHTML = `
    <svg viewBox="0 0 640 312" preserveAspectRatio="xMidYMid meet" role="img" aria-label="兩個有濾斗和刻度量杯的過濾裝置" style="display:block;width:100%;height:100%;min-height:0;pointer-events:none">
    <defs>
      <linearGradient id="flt-bg" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#1e314c"/><stop offset="1" stop-color="#0e2236"/></linearGradient>
      <linearGradient id="flt-glass" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#496d8b" stop-opacity=".5"/><stop offset=".42" stop-color="#132c43" stop-opacity=".65"/><stop offset="1" stop-color="#6484aa" stop-opacity=".5"/></linearGradient>
      <pattern id="flt-grains" width="8" height="6" patternUnits="userSpaceOnUse"><rect width="8" height="6" fill="#dcb477"/><circle cx="2" cy="2" r=".85" fill="#7a513f"/><circle cx="6" cy="4" r=".7" fill="#925f42"/></pattern>
    </defs>
    <rect x="8" y="8" width="624" height="292" rx="25" fill="url(#flt-bg)" fill-opacity=".63" stroke="#7cadd0" stroke-opacity=".55" stroke-width="2"/>
    <path d="M320 24V274M25 261H615M25 273H615" stroke="#6f8ba4" stroke-opacity=".4" stroke-width="2"/>
    ${[160,480].map((x,i)=>`<g data-column="${i}" transform="translate(${x} 0)">
      <rect x="-111" y="25" width="222" height="29" rx="14" fill="#2a475f"/>
      <text x="-94" y="44" font-weight="700" font-size="14" fill="#ecf8ff">原水 100 mL</text>
      <text x="97" y="44" data-model-clock text-anchor="end" font-size="14" fill="#ecf8ff">0 秒</text>
      <path d="M-91 63V261m-11 0h108" stroke="#9dbace" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M-94 80h46m-48 89h52" stroke="#7394ac" stroke-width="5" stroke-linecap="round"/>
      <path d="M-61 74H61l-18 44L10 151v19H-10v-19l-33-33Z" fill="url(#flt-glass)" stroke="#c3e5f3" stroke-width="2.5" stroke-linejoin="round"/>
      <path data-feed d="M-55 81H55l-11 28H-44Z" fill="#b4835f" opacity="0"/>
      <path data-sand d="" fill="url(#flt-grains)" stroke="#edd39a" stroke-width="1"/>
      <path d="M-39 126 0 150 39 126" stroke="#fff1cb" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path data-drip d="M0 172c5 10 5 13 0 13s-5-3 0-13Z" fill="#9fe6f1" opacity="0"/>
      <image href="${new URL('../art/filter-prop.webp',import.meta.url).href}" x="-65" y="185" width="131" height="73" preserveAspectRatio="none" opacity=".85"/>
      <rect data-water x="-50" y="253" width="101" height="0" rx="4" opacity=".93"/>
      <g data-motes fill="#4d3224">${Array.from({length:9},(_,j)=>`<circle cx="${-38+(j*37)%78}" cy="${249-(j%4)*4}" r="${j%3===0?2:1.5}" opacity="0"/>`).join('')}</g>
      <path d="M52 203H35m16 13H38m12 13H35m14 12H38" stroke="#ecf8ff" stroke-width="2"/>
      <text x="0" y="289" text-anchor="middle" data-output font-weight="800" font-size="17" fill="#fff">— mL</text>
    </g>`).join('')}
    </svg>`;
    const bins = doc.createElement('div');
    bins.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:2px 6px 6px';
    stage.append(bins);
    api.stage.append(stage);
    const label = (slot) => `${slot ? '右側' : '左側'}濾斗`;
    const selected = [null, null];
    let medium = 'mud', frame = 0, revision = 0, running = false, finished = false, lastResult = '';
    const timer = doc.defaultView;
    const motion = timer.matchMedia?.('(prefers-reduced-motion: reduce)');
    const cols = [...stage.querySelectorAll('[data-column]')];
    const lookup = cols.map(col => Object.fromEntries(['feed','sand','drip','water','motes','output','model-clock'].map(key=>[key,col.querySelector(`[data-${key}]`)])));
    const binsDOM = [0,1].map((i) => {
      const el = api.button(label(i), () => {}, bins);
      el.dataset.filterFunnel = i?'right':'left';
      el.classList.add('target');
      el.style.cssText = 'min-width:0;min-height:44px;padding:5px 4px;font-size:clamp(11px,2.85vw,14px);line-height:1.15;text-wrap:balance';
      return el;
    });
    const tray = doc.createElement('div');
    tray.className = 'lab-pieces';
    tray.style.cssText = 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px';
    api.controls.append(tray);
    const sources = Object.keys(names).map(key => {
      const el = api.button(names[key], () => {}, tray);
      el.dataset.filterPiece = key;
      el.style.cssText = 'display:grid;justify-items:center;align-content:center;min-height:50px;min-width:0;padding:4px 2px;font-size:12px;line-height:1;touch-action:none';
      el.insertAdjacentHTML('afterbegin', swatch(key==='thin'?1:3));
      return el;
    });
    const liquids = doc.createElement('div');
    liquids.style.cssText = 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px';
    api.controls.append(liquids);
    const mediaButtons = ['mud','salt'].map(key=>{
      const b = api.button(key==='mud'?'濁水':'透明鹽水',()=>switchMedium(key),liquids);
      b.dataset.filterMedium = key;
      b.style.cssText = 'min-height:44px;padding:5px 2px;min-width:0;font-size:13px';
      return b;
    });
    const run = api.button('同時過濾 60 秒', runTest);
    run.dataset.filterRun = '';
    run.style.minHeight = '44px';

    function stop() {
      revision++;
      if(frame) timer.cancelAnimationFrame(frame);
      frame = 0;
      running = false;
    }
    function sync() {
      binsDOM.forEach((el,i)=>{
        const assigned=selected[i];
        el.textContent = `${label(i)}・${assigned ? names[assigned] : '放砂層'}`;
        el.setAttribute('aria-label',`${label(i)}，${assigned ? `已放${names[assigned]}` : '拖入砂層'}`);
        el.disabled = running;
      });
      sources.forEach(button=>{button.disabled = running;});
      mediaButtons.forEach((button,i)=>{
        button.disabled = running;
        button.setAttribute('aria-pressed', String(medium===['mud','salt'][i]));
      });
      run.disabled = running || selected.includes(null) || selected[0]===selected[1];
      stage.dataset.filterSample = medium;
      stage.dataset.filterMeasured = String(finished);
    }
    function visual(fraction) {
      lookup.forEach((o,i)=>{
        const kind=selected[i], row=values[medium][kind];
        const ml=row?Math.round(row.ml*fraction):0;
        const height=Math.round(ml*0.57);
        o.sand.setAttribute('d',kind==='thin'?'M-40 121H40L0 151Z':kind==='thick'?'M-51 98H51L42 121 0 151-42 121Z':'');
        const remaining=100-ml;
        const feedTop=83+(100-remaining)*.10;
        o.feed.setAttribute('d',`M-54 ${feedTop}H54l-10 ${109-feedTop}H-44Z`);
        o.feed.setAttribute('opacity', running||finished ? '.92' : '0');
        o.feed.setAttribute('fill', medium==='mud' ? '#a87752' : '#81c8e9');
        o.water.setAttribute('height',String(height));o.water.setAttribute('y',String(253-height));
        o.water.setAttribute('fill',medium==='salt'?'#82d7f0':kind==='thin'?'#a3724b':'#b2dfd8');
        o.drip.setAttribute('opacity',running&&fraction<1&&Math.floor(fraction*19)%2===0?'.96':'0');
        [...o.motes.children].forEach((dot,j)=>dot.setAttribute('opacity',medium==='mud'&&height>20&&j<(kind==='thin'?8:2) ? '.9':'0'));
        o.output.textContent = fraction>0 || finished ? `${ml} mL` : '— mL';
        o['model-clock'].textContent = `${Math.round(60*fraction)} 秒`;
      });
    }
    function configure(nextSlot, kind) {
      if(running) return;
      selected[nextSlot] = kind;
      finished = false;lastResult='';
      visual(0);sync();
      api.measure(selected.includes(null) ? '再替另一個濾斗放砂層。' : selected[0]===selected[1] ? '要比較厚度，兩個濾斗應放不同厚度。' : '兩邊各用 100 mL 原水、相同砂粒與濾紙。');
      api.say?.(`${label(nextSlot)}已放${names[kind]}。`);
    }
    sources.forEach(source=>binsDOM.forEach((bin,i)=>api.drag(source,bin,()=>configure(i,source.dataset.filterPiece))));
    function switchMedium(key) {
      if(running||medium===key) return;
      medium=key;finished=false;lastResult='';
      sync();visual(0);
      api.measure(medium==='mud'?'觀察水量和泥沙多少。':'鹽溶在水裡，眼睛看不到。試試砂和濾紙能不能留住它。');
      api.say?.(medium==='mud'?'兩杯都改用濁水。':'兩杯都改用透明鹽水。');
    }
    function finishTest() {
      frame=0;running=false;finished=true;visual(1);sync();
      const side=selected.map(kind=>{
        const entry=values[medium][kind];
        return `${entry.ml} mL${entry.clarity===null?'':`、清澈 ${entry.clarity}/5`}`;
      });
      const result=medium==='mud'
        ? `左 ${side[0]}｜右 ${side[1]}（示意值）`
        : `左 ${side[0]}｜右 ${side[1]}（示意值）。兩杯仍有溶解的鹽，都不能喝。`;
      lastResult=result;api.measure(result);
      api.say?.(medium==='mud'?'在這個模型中，薄砂層流得較快，厚砂層濾出的水比較清。清澈不等於能喝。':'兩杯都透明，鹽還是跟著水穿過。不能只看透明就喝。');
      api.complete();
    }
    function pauseTest() {
      if(!running) return;
      stop();finished=Boolean(lastResult);visual(finished?1:0);sync();
      api.measure(lastResult||'過濾暫停。砂層已保留，再按「同時過濾 60 秒」就能重試。');
    }
    function runTest() {
      if(running||run.disabled||api.alive?.()===false) return;
      const token=++revision;
      running=true;finished=false;sync();visual(0);
      api.measure('兩杯同時計時；動畫縮時，讀取模擬第 60 秒的結果。');
      if (motion?.matches || !timer.requestAnimationFrame) { finishTest(); return; }
      let first=null;
      const animate = time => {
        if(token!==revision) return;
        if(api.alive?.()===false){pauseTest();return;}
        first ??= time;
        const fraction=Math.min(1,(time-first)/1800);
        if(fraction>=1){finishTest();return;}
        visual(fraction);
        frame=timer.requestAnimationFrame(animate);
      };
      frame=timer.requestAnimationFrame(animate);
    }
    function reset() {
      stop();selected.fill(null);medium='mud';finished=false;lastResult='';
      sync();visual(0);
      api.measure('把薄、厚兩種砂層各放進一個濾斗。');
    }
    api.onReset(reset);
    api.onPause(pauseTest);
    api.onCleanup(stop);
    reset();
  },
};
