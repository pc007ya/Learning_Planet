// Render only readings already verified by the host. No guesses or dictionary loading here.
const previous = new WeakMap();
export function setMapTitleReading(element, text, tokenize) {
  const label=String(text);
  const cached=previous.get(element);
  if(cached?.label===label && cached?.tokenize===tokenize)return;
  previous.set(element,{label,tokenize});
  const doc=element.ownerDocument;
  if(typeof tokenize!=='function') { element.textContent=label; return; }
  const nodes=tokenize(label).map(({char,reading})=>{
    if(!reading)return doc.createTextNode(char);
    const ruby=doc.createElement('ruby'), rt=doc.createElement('rt');
    ruby.setAttribute('aria-label',char);
    ruby.className='map-title-reading';
    rt.setAttribute('aria-hidden','true');
    ruby.append(char,rt);
    rt.textContent=reading;
    return ruby;
  });
  element.replaceChildren(...nodes);
}
