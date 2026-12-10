import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {progressivePacks} from '../../modules/nature-planet/runtime/progressive-packs.mjs';
import {createNatureAssetFetch} from '../../modules/nature-planet/runtime/asset-fetch.mjs';

const models=new URL('../../assets/models/',import.meta.url);
const names={v3:'landscape-v3',v4:'landscape-details-v4'};
const digest=x=>createHash('sha256').update(x).digest('hex');
function glb(bytes){
 assert.equal(bytes.toString('ascii',0,4),'glTF');
 const len=bytes.readUInt32LE(12),doc=JSON.parse(bytes.toString('utf8',20,20+len)),bin=bytes.subarray(28+len);
 return {doc,bin};
}
function rootSignatures({doc,bin}){
 const accessor=i=>{
  const {bufferView,...a}=doc.accessors[i];
  const {byteOffset=0,byteLength,...v}=doc.bufferViews[bufferView];
  return [a,v,digest(bin.subarray(byteOffset,byteOffset+byteLength))];
 };
 const mesh=i=>{
  const {primitives,...m}=doc.meshes[i];
  return [m,primitives.map(({attributes,material,indices,...p})=>[p,Object.fromEntries(Object.entries(attributes).map(([k,v])=>[k,accessor(v)])),doc.materials[material],indices===undefined?null:accessor(indices)])];
 };
 const node=i=>{
  const {children=[],mesh:m,...n}=doc.nodes[i];
  return [n,m===undefined?null:mesh(m),children.map(node)];
 };
 return new Map(doc.scenes[doc.scene??0].nodes.map(i=>[doc.nodes[i].name,digest(JSON.stringify(node(i)))]));
}
for(const grade of [1,2,3,4,5,6])for(const v of ['v3','v4'])test(`${grade} ${v}: split preserves every reviewed render mesh and every walk root`,async()=>{
 const prefix=`nature-landscape-${v}/grade${grade}-${names[v]}`,pack=progressivePacks[grade+'-'+v];
 const expected=await readFile(new URL(prefix+'.glb',models)), meta=JSON.parse(await readFile(new URL(prefix+'.json',models),'utf8'));
 assert.equal(digest(expected),pack.sourceSha256);
 assert.equal(pack.terrainSha256,meta.baseTerrainSha256);
 const full=rootSignatures(glb(expected));
 const split={};
 for(const phase of ['core','decor']){
  const spec=pack[phase],bytes=await readFile(new URL('nature-progressive-v1/'+spec.file,models));
  assert.equal(bytes.length,spec.packedBytes);
  const raw=gunzipSync(bytes);
  assert.equal(raw.length,spec.bytes);assert.equal(digest(raw),spec.sha256);
  split[phase]=rootSignatures(glb(raw));assert.equal(split[phase].size,spec.roots);
 }
 for(const name of [...(meta.groundNodes||[]),...(meta.walkNodes||[]),...(meta.hiddenRenderNodes||[])])assert.ok(split.core.has(name),name);
 for(const name of split.decor.keys())assert.ok(!split.core.has(name)&&!/^Walk_|^FlightPad_/.test(name),name);
 assert.deepEqual(new Map([...split.core,...split.decor]),full);
});
test('de-published monolithic scenery falls back to canonical raw GLB only for scenery',async()=>{
 const root=new URL('https://example.test/'),calls=[];
 const fetcher=createNatureAssetFetch(async url=>{calls.push(new URL(url).pathname);return new Response('',{status:new URL(url).pathname.endsWith('.bin')?404:200});},{base:root});
 const model=new URL('assets/models/nature-landscape-v3/grade1-landscape-v3.glb',root);
 assert.equal((await fetcher(model)).status,200);assert.deepEqual(calls,[model.pathname+'.gzip.bin',model.pathname]);
 await assert.rejects(fetcher(new URL('modules/nature-planet/assets/grade1-terrain.glb',root)),/HTTP 404/);
});
