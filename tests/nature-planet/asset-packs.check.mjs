import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs/promises';import {gunzipSync} from 'node:zlib';import {assetPacks} from '../../modules/nature-planet/runtime/asset-packs.mjs';import {createNatureAssetFetch} from '../../modules/nature-planet/runtime/asset-fetch.mjs';
const base=new URL('../../',import.meta.url);
test('all transport packs restore exact original bytes and reduce per-grade geometry transfer',async()=>{
 for(const [path,p] of Object.entries(assetPacks)){const original=await fs.readFile(new URL(path,base)),packed=await fs.readFile(new URL(path+'.gzip.bin',base));assert.equal(original.length,p.bytes);assert.equal(packed.length,p.packedBytes);assert.deepEqual(gunzipSync(packed),original);assert.ok(packed.length<original.length);}
});
test('only requested pack downloads; unsupported decompression uses original and abort remains abort',async()=>{
 const path='modules/nature-planet/assets/grade1-terrain.glb',calls=[];
 const fetcher=async (url)=>{calls.push(String(url));return new Response(await fs.readFile(url));};
 const loader=createNatureAssetFetch(fetcher,{base});const result=await loader(new URL(path,base));assert.deepEqual(Buffer.from(await result.arrayBuffer()),await fs.readFile(new URL(path,base)));assert.equal(calls.length,1);assert.ok(calls[0].endsWith('grade1-terrain.glb.gzip.bin'));
 calls.length=0;await createNatureAssetFetch(fetcher,{base,decompress:null})(new URL(path,base));assert.ok(calls[0].endsWith('grade1-terrain.glb'));const controller=new AbortController();controller.abort();await assert.rejects(loader(new URL(path,base),{signal:controller.signal}),{name:'AbortError'});
});
test('staged transport overlaps only explicitly selected pack, while decode remains at consume',async()=>{
 const path='modules/nature-planet/assets/grade1-terrain.glb',url=new URL(path,base),calls=[];
 let decoded=0,complete;
 class Stream extends DecompressionStream {constructor(...args){super(...args);decoded++;}}
 const fetcher=(url,init)=>{calls.push({url:String(url),init});return new Promise(resolve=>{complete=async()=>resolve(new Response(await fs.readFile(url)));});};
 const assets=createNatureAssetFetch(fetcher,{base,decompress:Stream}),ctl=new AbortController();
 assets.stagePacked(url,ctl.signal);assets.stagePacked(url,ctl.signal);
 assert.equal(calls.length,1);assert.equal(calls[0].init.priority,'low');assert.equal(decoded,0);
 const request=assets(url,{signal:ctl.signal});
 await complete();const model=await request;
 assert.equal(calls.length,1);assert.equal(decoded,1);
 assert.deepEqual(Buffer.from(await model.arrayBuffer()),await fs.readFile(url));
});
test('clearing staging cancels unused speculative fetch and never stages unknown assets',()=>{
 const path='modules/nature-planet/assets/grade1-terrain.glb',calls=[],ctl=new AbortController();
 const assets=createNatureAssetFetch((_url,init)=>{calls.push(init);return new Promise((_resolve,reject)=>init.signal.addEventListener('abort',()=>reject(new DOMException('unused','AbortError')),{once:true}));},{base});
 assets.stagePacked(new URL('not-release.glb',base),ctl.signal);assert.equal(calls.length,0);
 assets.stagePacked(new URL(path,base),ctl.signal);assert.equal(calls.length,1);
 assets.clearStaged();assert.equal(calls[0].signal.aborted,true);assert.equal(ctl.signal.aborted,false);
});
