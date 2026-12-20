import groups from './vb-spelling-data.mjs';

const normalize = text => text.trim().toLowerCase();
function shuffle(words) {
  const out = [...words];
  for(let i=out.length-1;i>0;i--) {
    const j=Math.floor(Math.random()*(i+1));
    [out[i],out[j]]=[out[j],out[i]];
  }
  return out;
}

export function mountVBSpelling(host,{active=()=>true}={}) {
  const doc=host.ownerDocument;
  let disposed=false, audio=null, queue=[], submitted=[], group=null, index=0;
  const root=doc.createElement('section');root.className='lp-k3-vb';root.setAttribute('aria-label','K3 VB 聽寫練習');host.replaceChildren(root);
  const working=()=>!disposed&&active();
  const make=(tag,value,parent=root,cls='')=>{const e=doc.createElement(tag);if(value)e.textContent=value;if(cls)e.className=cls;parent.append(e);return e;};
  const btn=(text,parent,fn,cls='')=>{const b=make('button',text,parent,cls);b.type='button';b.addEventListener('click',()=>{if(working())fn();});return b;};
  let status;
  function say(message=''){if(status)status.textContent=message;}
  function stop(){
    if(audio){const player=audio;audio=null;player.onerror=null;player.pause();player.removeAttribute('src');player.load();}
  }
  function play(word) {
    if(!working())return;
    stop();say();
    let url;try{url=new URL(word.clip,import.meta.url);}catch{say('音檔無法載入，請再點一次重聽。');return;}
    if(url.origin!==new URL(import.meta.url).origin||!url.pathname.includes('/vb-voice/')){say('音檔無法載入，請再點一次重聽。');return;}
    const next=doc.createElement('audio');audio=next;next.preload='auto';next.src=url.href;
    const failed=()=>{if(audio===next&&working())say('音檔暫時無法播放，請再點一次重聽。');};
    next.onerror=failed;try{next.play()?.catch(failed);}catch{failed();}
  }
  function base(title='K3｜VB 聽寫拼字'){
    if(!working())return;
    stop();root.replaceChildren();
    make('h2',title);
    status=doc.createElement('p');status.className='lp-k3-vb-status';status.setAttribute('role','status');
  }
  function menu(){
    if(!working())return;
    base();make('p','聽英文，用鍵盤在手寫格裡拼出單字。送出後才改分。',root,'lp-k3-vb-meta');
    const label=make('label','選擇練習範圍');
    const select=make('select','',label);
    for(const g of groups){const op=make('option',g.title,select);op.value=g.id;op.selected=group?.id===g.id;}
    btn('開始聽寫',root,()=>{
      group=groups.find(g=>g.id===select.value);
      if(group?.words?.length){start(shuffle(group.words).slice(0,10));}
    },'lp-k3-vb-primary');
    root.append(status);
  }
  function start(words) {queue=words;submitted=[];index=0;question();}
  function question(){
    if(!working())return;
    base();const q=queue[index];
    const row=make('div','',root,'lp-k3-vb-head');
    make('p',String(index+1)+' / '+queue.length,row,'lp-k3-vb-count');
    const listen=btn('播放英文單字',row,()=>play(q),'lp-k3-vb-listen');
    const form=make('form','',root,'lp-k3-vb-form');form.noValidate=true;
    const label=make('label','把聽到的單字打出來',form);
    const paper=make('span','',label,'lp-k3-vb-paper');
    const input=make('input','',paper);input.type='text';input.spellcheck=false;input.autocomplete='off';input.autocapitalize='none';input.setAttribute('autocorrect','off');input.inputMode='text';input.enterKeyHint='done';input.lang='en';input.maxLength=36;
    const footer=make('div','',form,'lp-k3-vb-foot');
    const send=make('button','送出答案',footer,'lp-k3-vb-primary');send.type='submit';send.disabled=true;
    input.addEventListener('input',()=>{send.disabled=!input.value.trim();say();});
    form.addEventListener('submit',e=>{
      e.preventDefault();if(!working()||q!==queue[index])return;
      const value=input.value.trim();if(!value){say('請先打出你聽到的單字。');return;}
      if(!/^[A-Za-z]+(?:[ -][A-Za-z]+)*$/.test(value)){say('請用英文字母拼字。');return;}
      send.disabled=true;submitted.push({word:q,value,ok:[q.text,...(q.accept??[])].some(answer=>normalize(answer)===normalize(value))});
      index++;if(index===queue.length)result();else question();
    });
    root.append(status);listen.focus({preventScroll:true});
  }
  function result(){
    if(!working())return;
    const wrong=submitted.filter(item=>!item.ok);
    base('這回聽寫完成');root.firstElementChild.tabIndex=-1;
    make('p',(submitted.length-wrong.length)+' / '+submitted.length,root,'lp-k3-vb-score');
    if(wrong.length){
      make('h3','錯字複習');
      const list=make('ol','',root,'lp-k3-vb-review');
      for(const {word,value} of wrong){
        const li=make('li','',list);
        make('span','你寫：'+value,li);
        make('strong','正確：'+word.text,li);
        btn('重聽',li,()=>play(word));
      }
      btn('只重練錯字',root,()=>start(shuffle(wrong.map(x=>x.word))),'lp-k3-vb-primary');
    }else make('p','全部拼對了！');
    btn('再選一週',root,menu);root.append(status);root.firstElementChild.focus({preventScroll:true});
  }
  menu();
  return {stop,dispose(){disposed=true;stop();root.remove();}};
}
