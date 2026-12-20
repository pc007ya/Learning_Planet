const chapters=Object.freeze({
 "smile":{
  2:[760,428,"瑜瑜走近窗旁的 Ella。"],
  8:[760,428,"瑜瑜安靜地坐下。"],
  9:[760,428,"瑜瑜坐在 Ella 身邊。"],
  20:[760,428,"桌邊留了一個位子。"],
 },
 "wizard":{
  11:[760,507,"魔法師和瑜瑜看著一堆未完成的工作。"],
  14:[760,507,"兩人先照顧一株花。"],
  15:[760,507,"兩人先收好一本書。"],
  17:[760,507,"魔法師負責照看魔法鍋。"],
 },
 "magical-halloween":{
  3:[760,428,"瑜瑜與 Mira 到了掛滿燈飾的大廳。"],
  5:[760,428,"活著的家人享用菜餚。"],
  9:[760,428,"餐桌邊還有空位。"],
  13:[760,428,"友善的灰色祖先說家族故事。"],
  16:[760,428,"家人與祖先在舞圈相聚。"],
  17:[760,428,"家族與來客在大廳相聚。"],
 },
});
const mediaBase=new URL('https://raw.githubusercontent.com/pc007ya/Learning_Planet/2f4a39de2fc1e812d7bcff876feabafce1858145/story-b16/');
export function setOriginalChapterArt(img,id,scene){
 const entry=chapters[id]?.[scene];if(!entry)throw new Error('Unknown original story frame: '+id+'/'+scene);
 const [width,height,alt]=entry;
 img.width=width;img.height=height;img.alt=alt;img.dataset.storyBook=id;img.dataset.storyScene=String(scene).padStart(2,'0');
 img.src=new URL(id+'-'+img.dataset.storyScene+'.webp',mediaBase).href;
 return img;
}

export function makeOriginalChapterArt(id,scene){
 const img=document.createElement('img');img.className='chapter-original-art';img.decoding='async';
 return setOriginalChapterArt(img,id,scene);
}
