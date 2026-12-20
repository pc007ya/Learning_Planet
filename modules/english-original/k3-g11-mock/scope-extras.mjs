// Targeted K3 practice generated from the supplied source skills.
export const extraItems = [{"id":"WK6-CUB","bucket":"week6","skill":"VB Short u 補練","kind":"type","stem":"Listen. Type the word.","family":"WK6-CUB","label":"Listen. Type the word.","answer":"cub","audio":"./voice/vcc8d8f27308e845.mp3"},{"id":"WK6-RUG","bucket":"week6","skill":"VB Short u 補練","kind":"type","stem":"Listen. Type the word.","family":"WK6-RUG","label":"Listen. Type the word.","answer":"rug","audio":"./voice/v3bab3fa411818e7.mp3"},{"id":"WK2-COMP","bucket":"compare","skill":"課文比較","kind":"choice","stem":"How do the two endings differ?","family":"WK2-COMP","label":"How do the two endings differ?","answer":"Red Fox eats one runner, but the other gets away.","options":["Red Fox eats one runner, but the other gets away.","Both runners get away.","Coyote eats both runners.","Both runners go home with Barkley."],"optionAudio":["./voice/vfed994b9eaaeb06.mp3","./voice/vbbeff52d016fa5c.mp3","./voice/v605f648b2042ece.mp3","./voice/v3e22f74ba6c8b54.mp3"],"audio":"./voice/v2198b4933e82a64.mp3"}];
export const provenance = {"B18":"VB p.17; K3 Week 6 weekly word bank","D12":"VB p.14; SI pp.190, 200; K3 Week 5","WK2-COMP":"SI pp.71–85; new comparison based on the two contrasting endings","WK6-CUB":"VB p.16, supplemental","WK6-RUG":"VB p.16, supplemental"};

const weeks = {
 1: {phonics:'jx', dict:['fox','box','ax','jam'], high:['was','said','where'], grammar:'subject', vocab:['DM3']},
 2: {phonics:'uv', dict:['vet','vest'], high:['any','come','play'], grammar:'object', vocab:['D6','DM1'], stories:['ginger','corn'], compare:true},
 3: {phonics:'zq', dict:['quilt','zero','zebra'], high:['her','down','how'], grammar:'possessive', vocab:['D2','DM0']},
 4: {phonics:'a', dict:['flag','grade'], high:['away','give','little'], grammar:'place', vocab:['D9','DM2'], stories:['best']},
 5: {phonics:'i', dict:['kite','bike','gift','line','hide'], high:['were','some','funny'], grammar:'relation', vocab:['D10','D12','D11']},
 6: {phonics:'ai', supplied:true, high:['go','going','live','know'], grammar:'place', vocab:[]},
};
const normalize = text => String(text).trim().toLowerCase();
export const weekChoices = Object.freeze(Object.keys(weeks).map(Number));
export function makeWeeklyRound(bank, week, randomize = x => x) {
 const plan=weeks[week];
 if(!plan)return [];
 const [A,B,C,D,E]=bank.sections;
 const fmt=(items,section)=>items.map(q=>({...q,sectionId:section.id,sectionTitle:section.title}));
 const extras=new Map(extraItems.map(x=>[x.id,x]));
 const dict=plan.supplied
  ? [extras.get('WK6-CUB'),extras.get('WK6-RUG')]
  : randomize(A.items.filter(x=>x.kind==='type'&&plan.dict.includes(normalize(x.answer)))).slice(0,2);
 const ordering=[
  ...fmt(randomize(A.items.filter(q=>q.bucket===plan.phonics)).slice(0,1),A),
  ...fmt(dict,A),
  ...fmt(randomize(B.items.filter(q=>plan.high.includes(normalize(q.answer)))),B),
  ...fmt(randomize(C.items.filter(q=>q.bucket===plan.grammar)).slice(0,2),C),
  ...fmt(D.items.filter(q=>plan.vocab.includes(q.id)),D),
 ];
 for(const story of plan.stories??[])ordering.push(...fmt(randomize(E.items.filter(q=>q.bucket===story)).slice(0,2),E));
 if(plan.compare)ordering.push({...extras.get('WK2-COMP'),sectionId:'F',sectionTitle:'課文閱讀｜比較兩篇結局', comparePassages:['ginger','corn']});
 return ordering;
}
