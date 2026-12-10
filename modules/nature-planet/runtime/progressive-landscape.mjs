import {progressivePacks} from './progressive-packs.mjs';
import {verifyBotanicalBytes} from './botanical-loader.mjs';
import {disposeTree} from './lifecycle.mjs';

const base=new URL('../../../assets/models/nature-progressive-v1/',import.meta.url);
export function reviewedProgressiveLandscape({grade,kind,sourceSha256,terrainSha256,fetcher,GLTFLoader,signal,disposed,decompress,urgent=true}) {
 const pack=progressivePacks[grade+'-'+kind];
 if(!pack||pack.sourceSha256!==sourceSha256||pack.terrainSha256!==terrainSha256||typeof decompress!=='function')return null;
 const ensureActive=()=>{if(signal.aborted||disposed())throw new DOMException('Scenery cancelled','AbortError');};
 let staged;
 async function transfer(phase){
  ensureActive();
  const {file,packedBytes}=pack[phase], url=new URL(file,base);
  const response=await fetcher(url,{signal,priority:phase==='core'&&urgent?'high':'low'});
  if(!response.ok)throw Error('Scenery '+phase+' HTTP '+response.status);
  const compressed=await response.arrayBuffer();ensureActive();
  if(compressed.byteLength!==packedBytes)throw Error('Scenery '+phase+' transport length mismatch');
  return compressed;
 }
 async function read(phase){
  const {bytes,sha256,roots,file}=pack[phase],url=new URL(file,base);
  const compressed=phase==='core'&&staged?(await staged)||await transfer(phase):await transfer(phase);
  if(phase==='core')staged=null;
  ensureActive();
  const decoded=await new Response(new Blob([compressed]).stream().pipeThrough(new decompress('gzip'))).arrayBuffer();ensureActive();
  if(decoded.byteLength!==bytes)throw Error('Scenery '+phase+' length mismatch');
  await verifyBotanicalBytes(decoded,sha256,'Scenery '+phase);ensureActive();
  const {scene}=await new GLTFLoader().parseAsync(decoded,url.href);
  try {ensureActive();if(scene.children.length!==roots)throw Error('Scenery '+phase+' root count mismatch');}
  catch(e){disposeTree(scene);throw e;}
  return scene;
 }
 return {prime(){staged??=transfer('core').catch(()=>null);},core:()=>read('core'),decor:()=>read('decor')};
}
