// Called only by page-access.mjs after successful authorization. Claim the
// parent iframe session first, then download the remaining classic dependencies
// concurrently, retaining execution order and waiting for every dependency.
const pending=Array.from(document.querySelectorAll('script[data-auth-script]'));
const create=(old)=>{
 const script=document.createElement('script');
 script.type=old.dataset.authScript;
 return script;
};
function external(old){
 return new Promise((resolve,reject)=>{
  const script=create(old);
  script.async=false;
  script.onload=resolve;
  script.onerror=()=>reject(Error('English authorized dependency failed to load'));
  script.src=new URL(old.getAttribute('src'),document.baseURI).href;
  old.replaceWith(script);
 });
}
const bootstrap=pending.find(item=>item.hasAttribute('data-english-bootstrap'));
if(!bootstrap?.hasAttribute('src'))throw Error('Missing authorized English bootstrap');
await external(bootstrap);
if(window.LPEnglishCandidateHost?.isActive()!==true)throw Error('English parent session unavailable');
await Promise.all(pending.filter(item=>item!==bootstrap&&item.hasAttribute('src')).map(external));
if(window.LPEnglishCandidateHost?.isActive()!==true)throw Error('English parent session ended while loading');
for(const old of pending.filter(item=>!item.hasAttribute('src'))){
 const script=create(old);
 script.textContent=old.textContent;old.replaceWith(script);
}
