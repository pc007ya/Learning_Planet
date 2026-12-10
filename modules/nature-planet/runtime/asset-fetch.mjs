import {assetPacks} from './asset-packs.mjs';
const root = new URL('../../../', import.meta.url);
const cancelled = () => new DOMException('Asset loading cancelled', 'AbortError');

/** Selected, pinned packs only. Staging holds compressed bytes until their caller
 * needs them; it never installs geometry or starts a GLTF decode. */
export function createNatureAssetFetch(fetcher, {decompress = globalThis.DecompressionStream, base = root} = {}) {
 const staged = new Map();
 const identify = input => {
  const url = new URL(String(input), base);
  const key = url.origin === base.origin && url.pathname.startsWith(base.pathname) ? url.pathname.slice(base.pathname.length) : null;
  const pack = key && Object.hasOwn(assetPacks, key) ? assetPacks[key] : null;
  return {url, pack};
 };
 async function readPacked(url, pack, init) {
  if (init.signal?.aborted) throw cancelled();
  const packedURL = new URL(url); packedURL.pathname += '.gzip.bin';
  const response = await fetcher(packedURL, init);
  if (!response.ok) throw Error(`Compressed asset HTTP ${response.status}`);
  const packed = await response.arrayBuffer();
  if (init.signal?.aborted) throw cancelled();
  if (packed.byteLength !== pack.packedBytes) throw Error('Compressed asset byte size mismatch');
  return packed;
 }
 async function assetFetch(input, init = {}) {
  const {url, pack} = identify(input);
  if (!pack || typeof decompress !== 'function') return fetcher(input, init);
  const stagedEntry = staged.get(url.href);
  let packed;
  if (stagedEntry && stagedEntry.signal === init.signal) {
   staged.delete(url.href);
   // A speculative failure must not replace the ordinary loader's error/retry path.
   packed = await stagedEntry.promise;
  }
  if (!packed) {
   try {packed = await readPacked(url, pack, init);}
   catch(error){
    // Split releases no longer publish both monolithic transport copies.
    // The original GLB stays available and the reviewed loader still checks its digest.
    if (/^Compressed asset HTTP (?:404|410)$/.test(error.message) &&
        /\/nature-landscape-v[34]\//.test(url.pathname)) return fetcher(input,init);
    throw error;
   }
  }
  if (init.signal?.aborted) throw cancelled();
  const decoded = new Response(new Blob([packed]).stream().pipeThrough(new decompress('gzip')));
  const bytes = await decoded.arrayBuffer();
  if (init.signal?.aborted) throw cancelled();
  if (bytes.byteLength !== pack.bytes) throw Error('Decoded asset byte size mismatch');
  const digest = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), b => b.toString(16).padStart(2, '0')).join('');
  if (init.signal?.aborted) throw cancelled();
  if (digest !== pack.sha256) throw Error('Decoded asset SHA-256 mismatch');
  return new Response(bytes, {headers:{'Content-Type':'model/gltf-binary'}});
 }
 assetFetch.stagePacked = (input, signal) => {
  const {url, pack} = identify(input);
  if (!pack || staged.has(url.href) || !signal || signal.aborted || typeof decompress !== 'function') return;
  const controller = new AbortController(), cancel = () => controller.abort();
  signal.addEventListener('abort', cancel, {once:true});
  const promise = readPacked(url, pack, {signal:controller.signal, priority:'low'}).catch(() => null)
    .finally(() => signal.removeEventListener('abort', cancel));
  staged.set(url.href, {promise, signal, cancel});
 };
 assetFetch.clearStaged = () => {
  for (const entry of staged.values()) entry.cancel();
  staged.clear();
 };
 return assetFetch;
}
