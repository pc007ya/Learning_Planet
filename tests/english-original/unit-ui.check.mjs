import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const page=fs.readFileSync(new URL('../../modules/english-original/index.html',import.meta.url),'utf8');const main=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
test('original English is a peer subject unit with the existing world palette and artwork',()=>{assert.doesNotMatch(main,/english-original-unit/);assert.match(main,/if \(showEnglishOriginal\) gradeUnits\.unshift\(/);assert.match(main,/const worldUnits = gradeUnits\.map/);assert.match(main,/id === "e-original-g"[^\n]+return this\.openEnglishOriginal\(\)/);assert.match(page,/#56d7ff/);assert.match(page,/english-background-r34\.webp/);assert.match(page,/@media\(max-width:600px\)[^\n]*english-background-mobile-r34\.webp/);for(const name of ['english-background-r34.webp','english-background-mobile-r34.webp']){const bytes=fs.readFileSync(new URL('../../modules/english-original/'+name,import.meta.url));assert.equal(bytes.toString('ascii',8,12),'WEBP');}assert.match(page,/id="gradeTabs"/);assert.match(page,/@media\(max-width:480px\)/);});
test('traditional and 3D entry both remain with shared lesson selection',()=>{assert.match(page,/map.id='mapView'/);assert.match(page,/import\('\.\/english-exploration-r11\.mjs\?v=20261210-english-unit-r35'\)/);assert.match(page,/api\.createExplorer\(/);assert.match(page,/onSelect:id=>\{if\(stillActive\(\)\)selectLesson\(id,true\);/);assert.match(page,/id="returnEnglishMap"/);assert.match(page,/\$\('#returnEnglishMap'\)\.onclick=returnToEnglishMap/);assert.match(page,/classic.id='classicView'/);assert.match(page,/selectLesson\(u.id\)/);});
test('Chinese reading support covers dynamic content without changing English lessons or storage',()=>{assert.match(page,/english-zhuyin\.js/);assert.match(page,/id="zhuyinToggle"[^>]*aria-pressed="false"/);assert.match(page,/disposeZhuyin=api\.install\(main\)/);assert.match(page,/hostContract\.learnerId/);assert.match(page,/data-auth-content hidden inert/);assert.match(page,/data-page-access/);assert.match(main,/s.currentId==="demo-local"/);});

test('English map loads the unchanged Math V11 CSS with stage, sidebar and catalog classes',()=>{assert.match(page,/math-mission-map math-planet-map math-planet-art-review/);assert.match(page,/math-mission-layout math-planet-layout/);assert.match(page,/math-mission-detail math-planet-detail/);assert.match(page,/math-planet-course-grid/);assert.match(page,/math-mission-map\/style\.css\?v=20261115-walk-zoom-v1/);assert.match(page,/planet-art-v2\.css\?v=20261108-expanded-layout-v1/);assert.match(page,/mathMissionPanel:true/);assert.match(page,/onArrival:/);assert.doesNotMatch(page,/可從地圖或下方|點擊前往／拖曳探索/);});

test('all four world map selectors share the Math controls and keep reading outside the mode group',()=>{
 const controls=main.slice(main.indexOf('<div class="subject-world-toolbar">'),main.indexOf('<div class="subject-world-content"'));
 assert.equal([...controls.matchAll(/class="math-mission-switch world-map-switch"/g)].length,1);
 assert.match(controls,/worldShowClassic[^\n]*>傳統<\/button>/);
 assert.match(controls,/worldShowExplore[^\n]*>3D 探索<\/button>/);
 assert.doesNotMatch(controls,/toggleQuizZhuyin/);
 assert.match(main,/class="world-reading-tool"[^\n]*toggleQuizZhuyin[^\n]*>ㄅ<\/button>/);
 assert.match(page,/class="math-mission-switch english-map-modes"/);
 assert.match(page,/<div class="course-tools"><button[^>]+id="zhuyinToggle"/);
});

test('rapid explicit OFF wins even if the English host dictionary is still loading',async()=>{
 const vm=await import('node:vm');
 const methods=main.slice(main.indexOf('  toggleQuizZhuyin() {'),main.indexOf('  seconds() {',main.indexOf('  toggleQuizZhuyin() {')));
 const ctx={window:{}};
 const testHost=vm.runInNewContext('({'+methods.replace(/\n  }(\n)/g,'\n  },$1')+'})',ctx);
 testHost.state={quizZhuyin:false,quizZhuyinLoading:false};
 testHost.setState=patch=>Object.assign(testHost.state,patch);
 let resolve;
 testHost.loadQuizZhuyin=()=>Promise.resolve({load:()=>new Promise(r=>{resolve=r;})});
 const on=testHost.setQuizZhuyin(true);
 await Promise.resolve();
 assert.equal(testHost.state.quizZhuyinLoading,true);
 await testHost.setQuizZhuyin(false);
 resolve();
 await on;
 assert.equal(testHost.state.quizZhuyin,false);
 assert.equal(testHost.state.quizZhuyinLoading,false);
 assert.equal(ctx.window.LPQuizReadings,undefined);
 testHost.loadQuizZhuyin=async()=>({load:async()=>{}});
 await testHost.setQuizZhuyin(true);
 assert.equal(testHost.state.quizZhuyin,true);
});

test('shared map title paints only approved ruby and restores plain text when off',async()=>{
 const {parseHTML}=await import('linkedom');
 const {setMapTitleReading}=await import('../../modules/planet-controls/map-reading.mjs');
 const {document}=parseHTML('<h3 id="title">自然</h3>');
 const title=document.getElementById('title'),tokens=()=>[{char:'自',reading:'ㄗˋ'},{char:'然'}];
 setMapTitleReading(title,'自然',tokens);
 assert.equal(title.querySelector('rt').textContent,'ㄗˋ');
 assert.equal(title.querySelector('rt').getAttribute('aria-hidden'),'true');
 assert.equal(title.querySelectorAll('ruby').length,1);
 setMapTitleReading(title,'自然',undefined);
 assert.equal(title.textContent,'自然');
 assert.equal(title.querySelector('rt'),null);
});
