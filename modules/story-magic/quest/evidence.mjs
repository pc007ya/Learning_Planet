const FIRE="forest-firefighters",CAT="cat-detective";
export const batch19Kinds=[FIRE,CAT];
const fire=[
 [["I see smoke above the trees.","看到樹上方有煙。"],["Tell the fire chief.","告訴身旁的消防隊長。"],["Go closer to the smoke.","走近煙霧看看。"]],
 [["Follow the bear officer.","跟著熊警官。"],["Take the wide road.","和大家走寬路。"],["Take the narrow path alone.","自己走小路。"]],
 [["Rabbit asks to go back for his toy.","兔子想回去拿玩具。"],["Stay with the group.","和大家一起走。"],["Go back for the toy.","回去拿玩具。"]],
 [["The flames are out. Firefighters are still checking.","火已熄滅，消防員還在檢查。"],["Wait in the hall.","留在安全的會堂等待。"],["Go home now.","現在就回家。"]],
 [["The chief says the village road is safe.","隊長說村子的道路已安全。"],["Return with the bear officer.","跟熊警官一起返回。"],["Enter the closed forest.","走進封閉的森林。"]]
];
const tabs=[["The recording","錄影"],["The worker’s trail","送貨員線索"],["The paw prints","爪印"]];
const cases=[
 [0,["The yo-yo is still on the bench.","送貨員離開後，溜溜球還在長椅上。"],["The recording does not show him taking it.","錄影沒拍到他拿走。"],["The recording shows him taking it.","錄影拍到他拿走。"]],
 [1,["A key fell from the delivery worker's pocket.","一把鑰匙從送貨員口袋掉出。"],["The delivery worker lost his key.","送貨員掉了鑰匙。"],["The key proves he took the yo-yo.","鑰匙證明他拿了溜溜球。"]],
 [2,["The smaller paw prints lead toward the restaurant.","較小的爪印通往餐廳。"],["Ask the restaurant staff.","跟著偵探去問餐廳店員。"],["Follow the shoeprints instead.","改跟送貨員的鞋印。"]]
];
export const batch19Audio={
 [FIRE]:["Tell an adult. Follow directions. Help in a safe place.",...fire.flat().map(r=>r[0])],
 [CAT]:["Look closely. Ask for help. Check before you decide.",...tabs.map(r=>r[0]),...cases.flatMap(r=>r.slice(1).map(p=>p[0])),"The beagle carried the yo-yo to the restaurant."]
};
const intro={
 [FIRE]:["森林消防隊・安全路線","發現煙霧就告訴大人，不走近、不自己滅火。跟熊警官帶大家走向安全處。"],
 [CAT]:["貓咪偵探・證據筆記本","用錄影、鞋印和爪印找證據，再判斷哪些說法有根據。"]
};
function node(tag,cls="",value=""){const e=document.createElement(tag);e.className=cls;e.textContent=value;return e}
export function mountBatch19Challenge(host,{kind,onDone=()=>{},onPreview=()=>{},onRender=()=>{}}={}){
 if(kind==='magical-halloween')return mountHalloween(host,{kind,onDone,onPreview,onRender});
 if(!batch19Kinds.includes(kind))return false;
 const root=node("section","b19 b19-"+kind),v=node("div","b19-view"),c=node("div","b19-controls"),status=node("p","b19-status");
 const audio=(str)=>onPreview(str);
 const btn=(label,id,cb,cls="")=>{const b=node("button","b19-button "+cls,label);b.type="button";b.dataset.act=id;b.addEventListener("click",cb);return b};
 const heading=node("h3","",intro[kind][0]);
 status.setAttribute("role","status");status.setAttribute("aria-live","polite");
 root.append(heading,node("p","b19-help",intro[kind][1]),btn("聽玩法 🔊","intro",()=>audio(batch19Audio[kind][0]),"b19-replay"),v,c,status);host.replaceChildren(root);
 let step=0, cl=0, picked=null, finished=false, complete=false, usedClue=false;
 const group=(label,where=c,cols=2)=>{const g=node("div","b19-group b19-cols"+cols);g.setAttribute("role","group");g.setAttribute("aria-label",label);where.append(g);return g};
 function select(g,[en,zh],selected,id,fn){const item=btn(zh,id,fn);item.prepend(node("strong","b19-english",en));item.setAttribute("aria-pressed",String(selected));g.append(item);return item}
 function confirm(label,id,cb,disabled=false){const b=btn(label,id,cb,"b19-confirm");b.disabled=disabled;c.append(b)}
 function speakCue(pair){v.append(node("strong","b19-english",pair[0]),node("div","",pair[1]),btn("重聽提示 🔊","cue",()=>audio(pair[0]),"b19-replay"))}
 function render(focus){
   v.replaceChildren();c.replaceChildren();
   if(finished){
     v.append(node("strong","",kind===FIRE?"大家跟著熊警官安全返回。":"找到紅色白螺旋溜溜球了！"));
     if(kind===CAT){const en="The beagle carried the yo-yo to the restaurant.";v.append(node("span","",en),btn("聽案件結果 🔊","answer",()=>audio(en),"b19-replay"))}
     confirm("進入故事小考","quiz",()=>{if(!complete){complete=true;onDone()}});
   }else if(kind===FIRE){
     const stages=["報告","離開","不折返","等待","安全返回"];
     const ribbon=node("ol","b19-ribbon");
     stages.forEach((x,i)=>{const s=node("li",i<step?"b19-past":"",x);if(i===step)s.setAttribute("aria-current","step");ribbon.append(s)});v.append(ribbon);
     const round=fire[step];speakCue(round[0]);
     const g=group("選一個安全的行動");
     // Alternate placement without changing the source-grounded answer.
     const order=step%2?[2,1]:[1,2];
     order.forEach(n=>select(g,round[n],picked===n,"f"+n,()=>{picked=n;audio(round[n][0]);render("f"+n)}));
     confirm("確認行動","commit",()=>{
       if(picked!==1){status.textContent="先停在安全處。聽大人的指示，不靠近、不獨自折返。";return}
       step++;picked=null;status.textContent="已通過安全檢查。";finished=step===fire.length;render(finished?"quiz":"cue")
     },picked===null);
   }else{
     const g=group("翻看偵探證據夾",v,3);
     tabs.forEach((pair,i)=>{const b=btn(pair[1],"tab"+i,()=>{cl=i;picked=null;audio(pair[0]);if(i===cases[step][0])usedClue=true;render("tab"+i)});b.setAttribute("aria-pressed",String(cl===i));g.append(b)});
     v.append(node("span","b19-case-progress","案卷 "+(step+1)+" / "+cases.length));
     const [expected,evidence,yes,no]=cases[step];
     if(cl===expected&&usedClue){
       speakCue(evidence);
       const gs=group("用證據判斷");
       (step%2?[[2,no],[1,yes]]:[[1,yes],[2,no]]).forEach(([n,row])=>select(gs,row,picked===n,"c"+n,()=>{picked=n;audio(row[0]);render("c"+n)}));
     }else v.append(node("div","",["先開錄影，看長椅前後。","打開送貨員資料夾，檢查錄影裡掉落的物件。","比對較小的爪印通往哪裡。"][step]));
     confirm("把結論放進筆記","note",()=>{
       if(picked!==1){status.textContent="這項證據還不支持這個說法；重新確認你看到的線索。";return}
       status.textContent="證據和結論已記下。";step++;picked=null;usedClue=false;finished=step===cases.length;render(finished?"quiz":"tab"+cl)
     },!usedClue||cl!==expected||picked===null);
   }
   if(focus){const b=root.querySelector('[data-act="'+focus+'"]');if(b&&!b.disabled)b.focus()}
   onRender();
 }
 render();return () => root.remove();
}

import { mountHalloween } from './halloween.mjs?v=20261220-b16';
