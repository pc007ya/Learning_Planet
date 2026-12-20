import {makeOriginalChapterArt,setOriginalChapterArt} from './chapter-art.mjs';
const rows=[
 ['Pumpkin pie.','南瓜派','🥧',0],
 ['A family story.','家族故事','📖',1],
 ['A slow dance.','慢慢跳圓舞','♪',2],
 ['A place at the table.','桌邊的位子','🪑',3]
];
export const b16HalloweenFrames=Object.freeze([5,13,16,9]);
export const b16HalloweenAudio=Object.freeze(['Make room for every guest.',...rows.map(row=>row[0])]);
const stations=[['餐桌','讓能吃食物的家人享用。'],['故事角','在家族照片旁分享故事。'],['舞圈','和家人、祖先一起跳舞。'],['座位','給每位來客留個位置。']];
const make=(tag,cls,label)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(label)x.textContent=label;return x;};
export function mountHalloween(host,{kind,onDone=()=>{},onPreview=()=>{},onRender=()=>{}}={}){
 if(kind!=='magical-halloween')return false;
 let pick=-1,target=-1,done=false;
 const placed=Array(4).fill(-1);
 const root=make('section','gh-room'),head=make('h3','','南瓜燈宴會'),hint=make('p','gh-hint','先點道具聽英文，再選放置處。灰色祖先來相聚，可以聽故事、跳舞，但不能端餐盤。'),grid=make('div','gh-grid'),tools=make('div','gh-grid gh-tools'),actions=make('div','gh-action'),status=make('p','gh-status');
 const art=makeOriginalChapterArt(kind,3);
 status.setAttribute('role','status');
 const button=(k,label,fn,cls='')=>{const b=make('button',cls,label);b.type='button';b.dataset.gh=k;b.addEventListener('click',fn);return b;};
 root.append(head,hint,art,button('intro','聽任務 🔊',()=>onPreview('Make room for every guest.'),'gh-listen'),tools,grid,actions,status);
 host.replaceChildren(root);
 function paint(focus=''){
   tools.replaceChildren();grid.replaceChildren();actions.replaceChildren();
   if(placed.every(x=>x>=0)){
     status.textContent='每位客人都有位子，故事與圓舞也準備好了。';
     actions.append(button('quiz','進入故事小考',()=>{if(done)return;done=true;onDone();},'gh-main'));
   }else{
     rows.forEach(([en,zh,icon],i)=>{
       const b=button('item'+i,'',()=>{pick=i;target=-1;onPreview(en);status.textContent='選擇放置處，再按確認。';paint('item'+i);});
       const enNode=make('strong','',en);enNode.lang='en';
       b.append(make('span','gh-icon',icon),enNode,make('small','magic-zh',zh));
       b.disabled=placed.includes(i);b.setAttribute('aria-pressed',String(pick===i));tools.append(b);
     });
     stations.forEach(([title,help],j)=>{
       const b=button('zone'+j,'',()=>{target=j;paint('zone'+j);});
       b.append(make('strong','magic-zh',title),make('small','magic-zh',placed[j]<0?help:('✓ '+rows[placed[j]][1])));
       b.disabled=pick<0||placed[j]>=0;b.setAttribute('aria-pressed',String(target===j));grid.append(b);
     });
     const commit=button('confirm','確認放置',()=>{
       if(rows[pick][3]!==target){status.textContent='再想想這樣東西應該放在哪裡。食物留在餐桌，故事和舞蹈可以與祖先分享。';return;}
       placed[target]=pick;const scene=b16HalloweenFrames[target];pick=target=-1;
       setOriginalChapterArt(art,kind,placed.every(x=>x>=0)?17:scene);status.textContent='已放好。';
       const next=rows.findIndex((_,i)=>!placed.includes(i));paint(next<0?'quiz':'item'+next);
     },'gh-main');
     commit.disabled=pick<0||target<0;actions.append(commit);
   }
   if(focus)root.querySelector('[data-gh="'+focus+'"]:not([disabled])')?.focus({preventScroll:true});
   onRender();
 }
 paint();
 return ()=>root.remove();
}
