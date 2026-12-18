import {mountBatch19Challenge} from './evidence.mjs?v=20261218-b18';
const BOAT="dragon-boat-festival",MAIL="substitute-mail";
export const batch18Kinds=[BOAT,MAIL];
const say={
 [BOAT]:["Follow Rabbit's slow drum beat.","Ready.","Lift together.","Stroke together.","Lift early.","Stroke early."],
 [MAIL]:["Check the address with Pippa.","Rabbit's house.","Squirrel's house.","The bakery.","Stop and wait for the adult's signal.","Ride across now."]
};
export const batch18Audio=Object.fromEntries(batch18Kinds.map(kind=>[kind,say[kind]]));
const ui={
 [BOAT]:["端午・八槳同拍","跟著兔子的鼓拍，讓八支槳一起抬起、一起划下。這是室內練習，不用搶快。"],
 [MAIL]:["暫代郵差・地址路線","刺蝟先休息。跟 Pippa 看信封，踩郵車慢慢送；走到路口先等陪同大人的訊號。"]
};
const doc=(tag,cls,value)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(value)e.textContent=value;return e};
function mountFestival(host,{kind,onDone=()=>{},onPreview=()=>{},onRender=()=>{}}={}){
 if(!batch18Kinds.includes(kind))return false;
 const hero=doc("section","b18 b18-"+kind),head=doc("h3","",ui[kind][0]),intro=doc("p","b18-hint",ui[kind][1]);
 const view=doc("div","b18-view"),controls=doc("div","b18-controls"),status=doc("p","b18-status");
 status.setAttribute("role","status");status.setAttribute("aria-live","polite");
 let finished=false;
 const button=(label,fn,extra="",id="")=>{const e=doc("button","b18-button "+extra,label);e.type="button";if(id)e.dataset.act=id;e.addEventListener("click",fn);return e};
 const group=(label,cols)=>{const g=doc("div","b18-group b18-cols"+cols);g.setAttribute("role","group");g.setAttribute("aria-label",label);controls.append(g);return g};
 const choose=(g,label,id,onClick,selected=false)=>{const b=button(label,onClick,"",id);b.setAttribute("aria-pressed",String(selected));g.append(b);return b};
 const main=(label,id,fn,disabled=false)=>{const b=button(label,fn,"b18-main",id);b.disabled=disabled;controls.append(b);return b};
 const focus=id=>{if(id){const e=hero.querySelector('[data-act="'+id+'"]');if(e&&!e.disabled)e.focus()}};
 const speak=(index)=>onPreview(say[kind][index]);
 const replay=button("聽玩法 🔊",()=>speak(0),"b18-replay","intro");
 hero.append(head,intro,replay,view,controls,status);host.replaceChildren(hero);
 let tick=0,next=null,stop=0,phase="address",delivered=[];
 function render(move){
   view.replaceChildren();controls.replaceChildren();
   if(finished){
     view.append(doc("div","b18-result",kind===BOAT?"八支槳跟上同一拍！":"三封信都送到了，刺蝟可以安心休息。"));
     main("進入故事小考","quiz",()=>{if(hero.dataset.done)return;hero.dataset.done="true";onDone()});focus(move||"quiz");onRender();return;
   }
   if(kind===BOAT){
     const titles=["Ready. · 預備","Lift together. · 一起抬槳","Stroke together. · 一起划槳"], seq=[1,2,0,1,2], want=seq[tick];
     view.append(doc("div","b18-score","第 "+(tick+1)+" / "+seq.length+" 拍"),doc("div","b18-cue",titles[want]));
     const shell=doc("div","b18-boat");shell.setAttribute("aria-label","八支槳的上一步狀態");
     for(let i=0;i<8;i++)shell.append(doc("span","b18-oar b18-oar-"+(tick?seq[tick-1]:0),"▰"));
     view.append(shell);
     const g=group("選動作，聽英文，再一起做",2);
     [0,1,2,3,4].forEach((v)=>choose(g,[...titles,"Lift early. · 提早抬槳","Stroke early. · 提早划槳"][v],"beat"+v,()=>{next=v;speak(v+1);status.textContent="已選動作，按「一起做」送出。";render("beat"+v)},next===v));
     main("一起做","paddle",()=>{if(next!==want){status.textContent="先看鼓拍提示，別提前；再選一次。";return}
       tick++;next=null;status.textContent="八支槳同一拍。";finished=tick===seq.length;render(finished?"quiz":"intro")
     },next===null);
   }
   if(kind===MAIL){
     const names=["Rabbit's house.","Squirrel's house.","The bakery."], zh=["兔子家","松鼠家","麵包店"], icons=["🐇","🐿️","🥖"];
     const street=doc("div","b18-street");zh.forEach((z,i)=>street.append(doc("div","b18-stop"+(delivered.includes(i)?" b18-delivered":""),icons[i]+" "+z+(delivered.includes(i)?" ✓":""))));
     view.append(street,doc("div","b18-cue",phase==="address"?"✉ "+names[stop]+" · "+zh[stop]:"🚸 路口：大人還沒給訊號。"));
     const listen=button(phase==="address"?"聽地址 🔊":"聽路口提示 🔊",()=>speak(phase==="address"?stop+1:4),"b18-replay","mailcue");view.append(listen);
     if(phase==="address"){
       const g=group("選符合信封的門牌",3);
       names.forEach((n,i)=>choose(g,icons[i]+" "+zh[i], "m"+i,()=>{next=i;speak(i+1);render("m"+i)},next===i));
       main("確認路線","route",()=>{if(next!==stop){status.textContent="門牌與信封不同。再聽一次就能重選。";return}
         if(stop===0){phase="crossing";next=null;status.textContent="要先安全通過路口。";render("cross0")}else stamp()
       },next===null);
     } else {
       const g=group("選在路口怎麼做",2);
       ["停下等大人訊號","現在直接騎過去"].forEach((v,i)=>choose(g,v,"cross"+i,()=>{next=i;speak(i+4);render("cross"+i)},next===i));
       main("確認行動","safely",()=>{if(next!==0){status.textContent="沒有訊號先不過；試試另一個行動。";return}stamp()},next===null);
     }
     function stamp(){delivered.push(stop);stop++;phase="address";next=null;status.textContent="信已送到正確的地方。";finished=stop===3;render(finished?"quiz":"mailcue")}
   }
   focus(move);onRender();
 }
 render();return true;
}

export function mountBatch18Challenge(host, options) {
 const mounted = options?.kind === "forest-firefighters" ? mountBatch19Challenge(host, options) : mountFestival(host, options);
 return typeof mounted === "function" ? mounted : () => { if(mounted) host.replaceChildren(); };
}
