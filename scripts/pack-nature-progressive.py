"""Losslessly partition reviewed GLBs by scene-root ownership, not by triangle edits.

The delayed set is bounded exterior decoration. Authoritative paths, bridges' deck
and rails, walk meshes, every collider, landmarks, fauna and the arrival column
remain in the first load. Canonical GLBs/digests stay untouched for audit/fallback.
"""
import argparse
import gzip
import hashlib
import itertools
import json
import math
import re
import struct
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PREFIX = 'nature-progressive-v1'
KINDS = {'v3': 'landscape-v3', 'v4': 'landscape-details-v4'}

def digest(b):
    return hashlib.sha256(b).hexdigest()

def read_glb(path):
    raw = path.read_bytes()
    magic, ver, total, size, kind = struct.unpack_from('<4sIIII', raw)
    assert (magic, ver, total, kind) == (b'glTF', 2, len(raw), 0x4e4f534a)
    doc = json.loads(raw[20:20+size])
    binary_len, binary_kind = struct.unpack_from('<II', raw, 20+size)
    assert binary_kind == 0x004e4942 and (28+size+binary_len) == len(raw)
    assert len(doc['buffers']) == 1 and not doc.get('extensionsUsed')
    assert not (doc.get('animations') or doc.get('images') or doc.get('skins'))
    return raw, doc, memoryview(raw)[28+size:]

def bbox(doc, node):
    if 'mesh' not in node or any(k in node for k in ('children','matrix','skin','extensions')):
        return None
    p = [doc['accessors'][q['attributes']['POSITION']] for q in doc['meshes'][node['mesh']]['primitives']]
    t = node.get('translation',[0,0,0])
    if not p or any('min' not in x or 'max' not in x for x in p):
        return None
    qx,qy,qz,qw=node.get('rotation',[0,0,0,1])
    s=node.get('scale',[1,1,1])
    assert abs(qx*qx+qy*qy+qz*qz+qw*qw-1)<1e-5
    m=((1-2*(qy*qy+qz*qz),2*(qx*qy-qz*qw),2*(qx*qz+qy*qw)),
       (2*(qx*qy+qz*qw),1-2*(qx*qx+qz*qz),2*(qy*qz-qx*qw)),
       (2*(qx*qz-qy*qw),2*(qy*qz+qx*qw),1-2*(qx*qx+qy*qy)))
    points=[tuple(t[i]+sum(m[i][j]*s[j]*v[j] for j in range(3)) for i in range(3))
            for a in p for v in itertools.product(*zip(a['min'],a['max']))]
    return [min(x[i] for x in points)-.001 for i in range(3)], [max(x[i] for x in points)+.001 for i in range(3)]

def is_late(doc, node, kind, anchor, reserved):
    name = node.get('name','')
    if name in reserved or name.startswith(('Walk_', 'FlightPad_')):
        return False
    if kind == 'v3':
        if not re.match(r'^Landscape_G[1-6]_Groundcover_',name):
            return False
    elif not (name.startswith('CoastV4_') or re.fullmatch(r'BridgeV4_habitat-[1-4]_structure_V4_(?:oak_[123]|endgrain|forged_bronze|river_stone)',name)):
        return False
    limits = bbox(doc,node)
    if limits is None:
        return False
    lo,hi=limits
    # More conservative than both production proof envelopes (8.5 horizontal near
    # crew, <=3.2 for the column, minimum 32 for cruise).
    return (all(math.isfinite(v) for v in (*lo,*hi))
            and math.hypot(*(max(lo[i]-anchor[i],anchor[i]-hi[i],0) for i in (0,2)))>=10
            and hi[1]<=23)

def make_glb(doc, old_binary, roots):
    nodes,meshes,accessors,views,materials={},{},{},{},{}
    binary=bytearray()
    def add_view(i):
        if i not in views:
            b=dict(doc['bufferViews'][i])
            assert b['buffer']==0 and 'extensions' not in b
            offset=b.get('byteOffset',0)
            while len(binary)%4:binary.append(0)
            b['byteOffset']=len(binary)
            chunk=old_binary[offset:offset+b['byteLength']]
            assert len(chunk)==b['byteLength']
            binary.extend(chunk)
            views[i]=(len(views),b)
        return views[i][0]
    def add_accessor(i):
        if i not in accessors:
            a=dict(doc['accessors'][i])
            assert 'sparse' not in a and 'extensions' not in a
            a['bufferView']=add_view(a['bufferView'])
            accessors[i]=(len(accessors),a)
        return accessors[i][0]
    def add_material(i):
        if i not in materials:
            materials[i]=(len(materials),doc['materials'][i])
        return materials[i][0]
    def add_mesh(i):
        if i not in meshes:
            m=dict(doc['meshes'][i]); pp=[]
            for source in m['primitives']:
                p=dict(source)
                assert not (p.get('targets') or p.get('extensions'))
                p['attributes']={name:add_accessor(a) for name,a in p['attributes'].items()}
                if 'indices' in p:p['indices']=add_accessor(p['indices'])
                if 'material' in p:p['material']=add_material(p['material'])
                pp.append(p)
            m['primitives']=pp
            meshes[i]=(len(meshes),m)
        return meshes[i][0]
    def add_node(i):
        assert i not in nodes, 'GLB scene nodes may not be shared in these reviewed assets'
        a=dict(doc['nodes'][i])
        nodes[i]=(len(nodes),a)
        if 'mesh' in a:a['mesh']=add_mesh(a['mesh'])
        if 'children' in a:a['children']=[add_node(c) for c in a['children']]
        return nodes[i][0]
    selected=[add_node(i) for i in roots]
    b={k:[o[1] for o in v.values()] for k,v in [('nodes',nodes),('meshes',meshes),('accessors',accessors),('bufferViews',views),('materials',materials)]}
    b.update(asset=doc['asset'],scene=0,scenes=[{**doc['scenes'][doc.get('scene',0)],'nodes':selected}],buffers=[{'byteLength':len(binary)}])
    j=json.dumps(b,separators=(',',':'),ensure_ascii=True).encode()
    j+=b' '*(-len(j)%4);binary.extend(b'\0'*(-len(binary)%4))
    return struct.pack('<4sIIII',b'glTF',2,28+len(j)+len(binary),len(j),0x4e4f534a)+j+struct.pack('<II',len(binary),0x004e4942)+binary

def run(root,source,verify):
    root=root.resolve(); source=source.resolve()
    out=root/'assets/models'/PREFIX
    out.mkdir(parents=True,exist_ok=True)
    manifest={}
    for grade in range(1,7):
        scene=json.loads((source/f'modules/nature-planet/assets/grade{grade}-scene.json').read_text())
        x,y,z=scene['landingZone']['rocket']['p']
        anchor=(x,z,-y)
        for kind,stem in KINDS.items():
            f=source/f'assets/models/nature-landscape-{kind}'/f'grade{grade}-{stem}.glb'
            raw,doc,binary=read_glb(f)
            manifest_source=json.loads(f.with_suffix('.json').read_text())
            assert digest(raw)==manifest_source['sha256'] and len(raw)==manifest_source['bytes']
            assert manifest_source['baseTerrainSha256']==scene['sha256']
            roots=doc['scenes'][doc.get('scene',0)]['nodes']
            reserved=set(manifest_source.get('groundNodes',[])+manifest_source.get('walkNodes',[])+manifest_source.get('hiddenRenderNodes',[]))
            late=[i for i in roots if is_late(doc,doc['nodes'][i],kind,anchor,reserved)]
            assert late
            later=set(late); core=[i for i in roots if i not in later]
            assert len(set(core)|later)==len(roots)
            all_names={n.get('name') for n in doc['nodes']}
            assert reserved<=all_names and not {doc['nodes'][i].get('name') for i in late}&reserved
            record={'sourceSha256':digest(raw),'terrainSha256':scene['sha256']}
            for phase,selection in (('core',core),('decor',late)):
                name=f'g{grade}-{kind}-{phase}.glb'
                blob=make_glb(doc,binary,selection);packed=gzip.compress(blob,compresslevel=9,mtime=0)
                (out/(name+'.gzip.bin')).write_bytes(packed)
                record[phase]={'file':name+'.gzip.bin','bytes':len(blob),'packedBytes':len(packed),'sha256':digest(blob),'roots':len(selection)}
            manifest[f'{grade}-{kind}']=record
            print(grade,kind,len(late),record['core']['packedBytes'],record['decor']['packedBytes'])
    p=root/'modules/nature-planet/runtime/progressive-packs.mjs'
    expected='// Generated by scripts/pack-nature-progressive.py from the original reviewed assets.\nexport const progressivePacks=Object.freeze('+json.dumps(manifest,indent=2)+');\n'
    if verify:
        if p.read_text()!=expected:raise SystemExit('Progressive terrain manifests differ from reviewed build')
    else:p.write_text(expected)

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--source',type=Path,default=ROOT);p.add_argument('--verify-manifest',action='store_true');args=p.parse_args()
    run(ROOT,args.source,args.verify_manifest)
