const root = document.getElementById('story-app');
if (root) {
 const launcher = document.createElement('button');
 launcher.className = 'story-magic-trigger';
 launcher.type = 'button';
 launcher.title = '魔法書';
 launcher.setAttribute('aria-label', '打開魔法書：角色對話');
 launcher.setAttribute('aria-haspopup', 'dialog');
 const icon = new Image(48,48);
 icon.src = new URL('./assets/magic-book.svg', import.meta.url).href;
 icon.alt = '';
 launcher.append(icon);
 // Style only the tiny shelf launcher; all panel code and assets wait until tap.
 const style = document.createElement('style');
 style.textContent = '.story-magic-trigger{position:absolute;z-index:10;right:max(12px,env(safe-area-inset-right));bottom:max(9px,env(safe-area-inset-bottom));display:grid;place-items:center;width:52px;height:52px;padding:0;border:0;border-radius:15px;background:#15172d99;cursor:pointer}.story-magic-trigger:focus-visible,.story-magic-trigger:hover{outline:2px solid #f4d88d;outline-offset:2px}.story-magic-trigger img{filter:drop-shadow(0 3px 4px #19112f);animation:lp-magic-float .72s ease-out both}@keyframes lp-magic-float{0%{transform:translateY(3px) rotate(-5deg)}45%{transform:translateY(-4px) rotate(3deg)}100%{transform:none}}@media(min-width:800px) and (min-height:500px){.story-magic-trigger{--magic-size:clamp(76px,min(7.4vw,12vh),120px);width:var(--magic-size);height:var(--magic-size);right:max(clamp(16px,2vw,34px),env(safe-area-inset-right));bottom:max(clamp(14px,2.4vh,26px),env(safe-area-inset-bottom));border-radius:22%;background:#251639cf}.story-magic-trigger img{width:88%;height:88%;object-fit:contain}}@media(prefers-reduced-motion:reduce){.story-magic-trigger img{animation:none}}';
 document.head.append(style);
 let pending = false;
 launcher.addEventListener('click',async () => {
  if (pending) return;
  pending = true;
  launcher.setAttribute('aria-busy','true');
  launcher.setAttribute('aria-label','正在開啟魔法書');
  try { const m = await import('./panel.mjs?v=20261219-covers1'); if (launcher.isConnected) await m.openMagic(launcher); }
  catch (error) { console.warn('Story Magic could not open',error); launcher.setAttribute('aria-label','魔法書暫時無法載入，請再點一次'); return; }
  finally { pending = false; launcher.removeAttribute('aria-busy'); if (launcher.getAttribute('aria-label')==='正在開啟魔法書') launcher.setAttribute('aria-label','打開魔法書：角色對話'); }
 });
 const sync = () => {
  if (root.classList.contains('is-library')) {
   if (!launcher.isConnected) root.append(launcher);
  } else if(launcher.isConnected) launcher.remove();
 };
 new MutationObserver(sync).observe(root,{childList:true,attributes:true,attributeFilter:['class']});
 sync();
}


