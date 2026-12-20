// Story warmups do not award points; the original quiz begins only after the practice.
import {makeOriginalChapterArt} from './chapter-art.mjs';
export const b16Practice={
 smile:{name:'陪伴公主',intro:'不是每個人都得馬上開心。陪 Ella 停一下、聽一聽，為朋友留一個位子。',done:'故事小考準備好了。沒有催 Ella 笑，你也能陪著她。',frames:[2,8,9,20],tasks:[
  ['先停一下','Ella 看起來想安靜一下。你會怎麼開始？','quiet',['一直催她笑','安靜地等一下'],1],
  ['坐在旁邊','Ella 需要一個人陪。你會先說什麼？','I can sit with you.',['我可以坐在你旁邊','你現在就要笑'],0],
  ['留一個位子','朋友還想說話。留一個位子時，你要做什麼？','Listen quietly.',['替朋友把話說完','留好位子，安靜聽她說'],1]
 ]},
 wizard:{name:'魔法工作臺',intro:'工作堆成山了。幫魔法師從一件小事開始，做完才換下一件。這是故事練習，不使用真火或熱鍋。',done:'三件小事都做好了。下次忙亂時，可以先做好一件。',frames:[11,14,15,17],tasks:[
  ['照顧花朵','花朵垂著頭。先照顧哪一件小事？','flower',['先給一株花澆水','同時亂揮好幾樣工具'],0],
  ['整理工作臺','地上有散亂的書。接著怎麼整理？','shelf',['把書踢到門口','先把一本書放上架'],1],
  ['回頭檢查','鍋子由魔法師照看。你幫忙做什麼？','potion',['提醒魔法師準時檢查','自己伸手去碰魔法鍋'],0]
 ]}
};
export const b16Audio=Object.fromEntries(Object.entries(b16Practice).map(([k,v])=>[k,v.tasks.map(t=>t[2])]));
export function mountStoryPracticeB16(host,{kind,onPreview=()=>{},onRender=()=>{},onDone=()=>{}}={}){
 const p=b16Practice[kind];if(!p)throw Error('Unknown story warmup');
 const d=host.ownerDocument;
 const node=(tag,cls,txt)=>{const e=d.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;};
 const button=(id,txt,fn,cls)=>{const b=node('button',cls,txt);b.type='button';b.dataset.act=id;b.onclick=fn;return b;};
 const root=node('section','b14-practice b16-practice'),head=node('div','b14-head'),title=node('h3','',p.name),play=node('div','b14-play'),status=node('p','b14-status');
 title.tabIndex=-1;head.append(title);status.role='status';
 let step=0,selected=-1,disposed=false,completed=false,art=makeOriginalChapterArt(kind,p.frames[0]);
 root.append(head,node('p','b14-lead',p.intro),art,play,status);host.replaceChildren(root);
 function draw(focus){
  if(disposed)return;
  play.replaceChildren();
  const scene=p.frames[step];
  if(Number(art.dataset.storyScene)!==scene){const img=makeOriginalChapterArt(kind,scene);art.replaceWith(img);art=img;}
  const t=p.tasks[step];
  if(t){
   const [name,hint,voice,choices,correct]=t,r=node('div','b14-head'),h=node('h4','b14-cue',name);
   h.tabIndex=-1;h.dataset.act='cue';r.append(h,node('span','b14-progress',(step+1)+' / '+p.tasks.length));
   const opts=node('div','b14-options');opts.role='group';opts.setAttribute('aria-label',name);
   for(const [i,choice] of choices.entries()){
    const b=button('pick'+i,choice,()=>{selected=i;status.textContent='';draw('pick'+i);});
    b.setAttribute('aria-pressed',String(selected===i));opts.append(b);
   }
   const commit=button('commit','確認這一步',()=>{
    if(selected<0)return;
    if(selected!==correct){status.textContent='再想想，哪一個做法比較合適？';return;}
    step++;selected=-1;status.textContent='這一步完成。';draw(step===p.tasks.length?'quiz':'cue');
   },'b14-confirm');
   commit.disabled=selected<0;play.append(r,node('p','b14-hint',hint),button('audio','聽這一站的英文 🔊',()=>onPreview(voice),'b14-audio'),opts,commit);
  }else{
   play.append(node('p','b14-clear',p.done),button('quiz','進入故事小考',()=>{if(!disposed&&!completed){completed=true;onDone();}},'b14-confirm'));
  }
  const where=focus&&root.querySelector('[data-act="'+focus+'"]');where?.focus({preventScroll:true});if(focus==='cue'||focus==='quiz')where?.scrollIntoView({block:'nearest'});
  onRender();
 }
 draw();return()=>{disposed=true;root.remove();};
}
