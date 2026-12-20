import bank from './bank.mjs';
import recordings from './recordings-neural-r01.mjs';

const PICTURE_PROMPT='What is it?';
const BLANK_PROMPT='Choose the missing word.';
export const questionText=q=>q.image<0
  ? {heading:BLANK_PROMPT,sentence:q.sentence}
  : {heading:PICTURE_PROMPT,sentence:''};
export const questionAudioKey=q=>q.image<0?'q-'+q.word:'q-picture';
export const optionAudioKey=word=>'w-'+word;

const byKey=new Map();
for(const q of bank){
  const {heading,sentence}=questionText(q);
  const speech=sentence?heading+' '+sentence.replaceAll('___','blank'):heading;
  byKey.set(questionAudioKey(q),speech);
  for(const word of [q.word,...q.distractors])byKey.set(optionAudioKey(word),word);
}
export const utteranceByKey=Object.freeze(Object.fromEntries(byKey));
export function recordingURL(key){
  return Object.hasOwn(utteranceByKey,key) && recordings[key]?.text===utteranceByKey[key]
    ? new URL('./voice-neural-r01/'+key+'.mp3',import.meta.url).href
    : null;
}
