// Life-only handcrafted silhouettes; preserves all lesson IDs and travel coordinates.
// Each compact recipe row: primitive,x,y,z,width,height,depth,palette,roll[,pitch].
const recipes=[
[
"school|b:0,1,0,2.3,2,1.35,1 g:0,2.33,0,2.63,.71,1.61,5 b:0,1.96,0,2.58,.15,1.58,0 b:0,.17,.75,.69,.18,.27,6 b:-.7,1.36,.76,.045,.42,.045,1 b:.7,1.36,.76,.045,.42,.045,1 b:0,2.15,.81,.23,.16,.07,6 b:0,.65,.68,.55,1.3,.08,2 b:-.7,1.36,.69,.4,.4,.1,3 b:.7,1.36,.69,.4,.4,.1,3",
"bell|b:-.87,1.15,0,.18,2.3,.21,0 b:.87,1.15,0,.18,2.3,.21,0 b:0,2.3,0,2.07,.17,.3,0 c:0,1.64,0,.66,1.07,.64,6,3.14 s:0,1.06,0,.13,.14,.13,2",
"slide|b:-.82,1.07,0,.23,2.14,.27,0 b:.5,1.05,0,.24,2.1,.26,0 b:-.1,2.09,0,1.6,.19,1.1,6 b:.44,1.26,.5,.63,2.32,.16,5,-.61 b:-.79,.97,.68,.18,1.9,.19,3,.35",
"windsock|y:-.56,1.45,0,.09,2.9,.09,2 y:.32,2.57,0,.34,1.62,.34,5,-1.45 t:-.39,2.67,0,.35,.35,.35,1,1.55 b:.96,2.5,0,.3,.36,.39,1,-.15",
"gramophone|b:0,.56,0,1.55,1.1,1.14,0 y:0,1.13,0,.54,.07,.54,2 c:.53,1.95,0,.71,1.52,.71,6,2.15 t:1.05,2.42,0,.45,.45,.45,5,0,.45",
"lantern|b:-1,1.23,0,.17,2.46,.23,0 b:1,1.23,0,.17,2.46,.23,0 b:0,2.45,0,2.4,.17,.28,0 s:-.63,1.85,0,.26,.45,.27,5 s:0,1.66,0,.38,.59,.38,5 s:.63,1.84,0,.26,.45,.27,5",
"mirror|b:0,1.24,0,1.58,2.48,.24,6,.13 b:0,1.24,.15,1.34,2.2,.08,3,.13 b:.13,1.42,.2,.11,1.48,.03,1,-.52 b:.76,.45,.48,.21,.88,.23,0",
"flower|y:0,1.24,0,.13,2.48,.13,4 s:0,2.49,0,.41,.41,.23,6 s:0,3,0,.32,.36,.22,5 s:0,1.96,0,.31,.34,.22,5 s:.54,2.49,0,.39,.29,.23,5 s:-.54,2.49,0,.39,.29,.23,5 s:.28,1.19,0,.57,.24,.3,4",
"book|b:-.53,1.35,0,1.08,1.73,.31,5,.26 b:.53,1.35,0,1.08,1.73,.31,3,-.26 b:-.53,1.35,.17,.96,1.52,.10,1,.26 b:.53,1.35,.17,.96,1.52,.10,1,-.26",
"train|b:0,.71,0,2.65,.39,.74,0 y:-.42,1.24,0,.45,1.16,.45,5,1.57 b:.68,1.33,0,.72,1.23,.78,6 y:-.72,1.82,0,.18,.55,.18,2 y:-.78,.44,.37,.29,.14,.29,2,0,1.57 y:0,.44,.37,.29,.14,.29,2,0,1.57 y:.8,.44,.37,.29,.14,.29,2,0,1.57",
"dragonboat|s:0,.66,0,1.55,.39,.58,0 s:-1.06,1.14,0,.43,.54,.34,4 c:-1.09,1.65,0,.21,.45,.2,6 b:-.42,1,-.28,.12,1.42,.14,1,-.43 b:.36,1,-.28,.12,1.42,.14,1,-.43",
"tap|y:-.61,1.16,0,.17,2.33,.17,3 b:-.02,2.22,0,1.34,.27,.34,3 y:.57,1.99,0,.15,.5,.15,3 s:.57,1.29,0,.22,.39,.22,3 y:.35,.37,0,.72,.2,.72,0",
"schoolbag|b:0,1.09,0,1.62,1.75,.84,3 s:0,1.81,0,.82,.42,.43,3 b:0,1.03,.49,1.28,.63,.36,6 b:0,1.12,.70,.96,.08,.06,2 t:0,2.18,0,.35,.24,.28,0 b:-.51,1.13,-.47,.17,1.38,.17,2 b:.51,1.13,-.47,.17,1.38,.17,2",
"compass|y:0,.68,0,.16,1.28,.16,0 y:0,1.74,0,1.09,.25,1.09,1,0,1.57 c:.28,1.94,.16,.28,.91,.14,5,-.8 c:-.25,1.52,.16,.25,.81,.14,2,2.34",
"bento|b:0,.65,0,2.36,.6,1.22,5 b:0,.97,0,2.22,.15,1.08,1 s:-.69,1.22,0,.36,.29,.35,6 s:.06,1.29,0,.38,.35,.34,4 s:.72,1.23,0,.36,.28,.35,5 b:.61,1.69,.27,.08,1.25,.08,0,-.65",
"reading-nook|g:0,2.28,0,2.65,.67,1.45,3 b:-1.06,1,0,.20,2,.28,0 b:1.06,1,0,.20,2,.28,0 b:0,.72,-.14,1.89,1.32,.53,0 b:0,.71,.12,1.77,.11,.59,1 b:-.51,1.04,.11,.21,.5,.47,5,-.13 b:-.20,1.04,.11,.19,.5,.47,6 b:.26,.99,.11,.26,.41,.47,7 b:.61,1.02,.11,.20,.46,.47,4",
"chimes|b:-1,1.36,0,.18,2.72,.28,0 b:1,1.36,0,.18,2.72,.28,0 b:0,2.72,0,2.39,.14,.29,0 y:-.65,1.87,0,.10,1.1,.10,6 y:-.21,1.68,0,.10,1.26,.10,3 y:.22,1.49,0,.10,1.48,.10,7 y:.65,1.31,0,.10,1.62,.10,5",
"fireworks|y:0,.81,0,.13,1.6,.13,2 s:0,2.03,0,.27,.27,.27,1 b:0,2.66,0,.12,.79,.1,5 b:0,1.42,0,.12,.77,.11,6 b:.61,2.03,0,.12,.78,.12,5,1.57 b:-.61,2.03,0,.12,.78,.12,5,1.57 b:.44,2.48,0,.12,.78,.12,6,-.78 b:-.44,2.48,0,.12,.78,.12,6,.78 b:.44,1.59,0,.12,.78,.12,6,.78 b:-.44,1.59,0,.12,.78,.12,6,-.78",
"postbox|y:0,.58,0,.20,1.16,.20,0 b:0,1.44,0,1.42,1.14,.95,5 s:0,1.97,0,.72,.28,.49,5 b:0,1.59,.48,1,.13,.05,2 b:0,1.29,.49,.6,.27,.04,1",
"butterfly|y:0,.71,0,.18,1.42,.18,4 s:-.62,2.06,0,.62,.56,.22,7 s:.62,2.06,0,.62,.56,.22,7 s:-.47,1.47,0,.43,.39,.21,5 s:.47,1.47,0,.43,.39,.21,5 y:0,1.82,.12,.12,1.26,.12,2",
"puppet|b:-1.01,1.24,0,.21,2.48,.35,5 b:1.01,1.24,0,.21,2.48,.35,5 b:0,2.61,0,2.45,.26,.93,0 b:0,1.07,-.3,2.01,.76,.14,5 s:0,1.96,-.04,.37,.4,.3,6 s:-.48,1.61,0,.17,.18,.13,1 s:.48,1.61,0,.17,.18,.13,1",
"phone|b:0,.59,0,1.56,1.13,1.05,0 b:0,1.17,0,1.78,.37,1,7 y:0,1.39,.07,.46,.1,.46,1 b:0,1.77,-.25,1.49,.27,.38,5,-.18 s:-.71,1.65,-.24,.25,.2,.23,5 s:.73,1.88,-.24,.25,.2,.23,5",
"fan|y:0,.78,0,.14,1.56,.14,2 t:0,2.06,0,1.11,1.11,1.11,1 s:0,2.5,.08,.21,.42,.12,3 s:.41,1.88,.07,.40,.2,.12,3 s:-.39,1.87,.07,.41,.20,.12,3 s:0,2.06,.2,.23,.23,.13,5",
"umbrella|y:0,1.21,0,.085,2.41,.085,2 s:0,2.43,0,1.55,.41,1.16,3 s:-.57,.32,.68,.29,.05,.18,3 s:.54,.32,.77,.28,.05,.17,3 s:.84,1.94,.6,.14,.22,.14,3"
],
[
"brace|b:0,.4,0,2.56,.31,1.2,2 b:-.94,1.35,0,.22,2.35,.31,0 b:.94,1.35,0,.22,2.35,.31,0 b:0,2.51,0,2.34,.17,.89,1 b:0,1.45,.4,.15,2.55,.13,6,.72 b:0,1.45,.24,.15,2.55,.13,5,-.72",
"sundial|y:0,.68,0,.51,1.37,.51,0 y:0,1.41,0,1.35,.17,1.31,1 c:0,1.8,0,.49,.81,.33,6,.57 b:.34,1.51,.53,.72,.05,.07,2,-.10",
"bubblewands|y:0,.39,0,.72,.48,.69,0 b:-.51,1.19,0,.1,1.57,.1,6,.18 b:.58,1.01,0,.11,1.3,.1,5,-.2 t:-.66,2.06,0,.47,.47,.47,6 t:.72,1.76,0,.62,.62,.62,5 s:.11,2.77,.02,.25,.25,.25,3",
"storefront|b:0,1.16,0,2.43,2.26,1.19,1 b:0,.6,.61,.72,1.2,.08,2 b:-.79,1.96,.72,.76,.19,.58,5 b:0,1.96,.72,.76,.19,.58,1 b:.79,1.96,.72,.76,.19,.58,5 b:.81,1.09,.62,.5,.58,.08,3",
"gift|b:0,.94,0,1.86,1.7,1.4,5 b:0,1.89,0,2.05,.35,1.48,7 b:0,1.07,.72,.28,2,.07,6 t:-.3,2.25,0,.34,.34,.34,6 t:.34,2.24,0,.34,.34,.34,6",
"rice|c:0,.55,0,.92,.85,.91,0,3.14 s:0,1.04,0,.94,.31,.67,1 s:-.47,1.57,0,.13,.32,.12,6 s:0,1.97,0,.13,.31,.12,6 s:.46,1.63,0,.13,.33,.12,6",
"refill|b:0,1.16,-.26,1.56,2.25,.73,3 b:0,1.94,.15,1.03,.36,.09,1 b:.12,1.49,.18,.27,.18,.18,2 y:.12,.65,.44,.33,.76,.33,4 y:.12,1.07,.44,.15,.22,.15,1",
"seed|s:0,1,0,.76,.89,.52,0 s:-.39,1.67,.1,.31,.78,.28,6 s:.38,1.76,.1,.29,.78,.25,1 y:0,2.03,0,.11,1.34,.11,4 s:.4,2.47,0,.49,.23,.34,4",
"prism|p:-.22,1.21,0,1.56,1.66,1.31,3 b:.61,.56,.65,1.11,.09,.08,5,-.37 b:.62,.81,.65,1.1,.09,.08,6,-.21 b:.64,1.05,.65,1.08,.09,.08,4,0 b:.64,1.32,.65,1.07,.09,.08,7,.26",
"mailbox|y:0,.57,0,.16,1.1,.16,0 b:0,1.38,0,1.86,.78,.89,3 s:0,1.78,0,.92,.41,.46,3 b:0,1.54,.46,1.2,.13,.05,2 b:.79,2.03,.43,.18,.67,.08,5,-.35",
"magnet|a:0,1.49,0,1.16,1.16,1.16,5,3.14 b:-1.13,1.83,0,.32,.65,.35,1 b:1.13,1.83,0,.32,.65,.35,3 b:.6,.42,.33,.18,.45,.18,2,-.67",
"height|b:-.56,1.51,0,.42,2.99,.46,6 b:-.55,.71,.24,.26,.06,.04,2 b:-.55,1.11,.24,.15,.06,.04,2 b:-.55,1.51,.24,.26,.06,.04,2 b:-.55,1.91,.24,.15,.06,.04,2 b:-.03,2.18,0,1.16,.14,.59,5 y:.43,.32,0,.68,.19,.64,0",
"sign|y:0,1.26,0,.09,2.5,.09,2 b:0,2.45,0,2.21,.3,.26,6 c:1.17,2.45,0,.28,.56,.28,6,-1.57 b:-.23,1.78,0,1.73,.34,.29,3 c:-1.14,1.78,0,.28,.52,.27,3,1.57",
"horseshoe|a:0,1.57,0,1,1,1,3 b:-.99,1.23,0,.33,.65,.31,5 b:.99,1.23,0,.33,.65,.31,1 y:-.51,.42,.48,.13,.35,.13,2 y:0,.43,.48,.13,.38,.13,2 y:.51,.43,.48,.13,.43,.13,2",
"bubbles|s:0,1.22,0,.9,.9,.9,3 s:-.84,2.08,0,.43,.43,.43,7 s:.72,2.49,0,.4,.4,.4,6 s:.93,1.8,0,.27,.27,.27,5 s:-.23,1.48,.8,.17,.21,.08,1",
"tree|y:0,1.23,0,.26,2.45,.26,0 s:0,2.42,0,1.2,1.05,1,4 s:-.7,2.05,.01,.7,.58,.63,4 s:.72,2.29,0,.62,.68,.63,4 s:-.54,2.43,.7,.13,.18,.13,5 s:.68,2.24,.74,.14,.2,.15,5",
"pinwheel|y:0,1.25,0,.085,2.5,.085,2 p:.34,2.91,0,.55,.88,.22,5,-.5 p:.49,2.28,0,.55,.88,.22,3,-2.04 p:-.31,2.02,0,.55,.88,.22,6,2.64 p:-.48,2.58,0,.55,.88,.22,7,1.07 s:0,2.45,.16,.19,.19,.13,1",
"snow|s:0,.7,0,.67,.67,.63,1 s:0,1.68,0,.52,.52,.47,1 y:0,2.17,0,.63,.12,.62,2 y:0,2.39,0,.36,.43,.36,2 s:-.18,1.75,.44,.065,.08,.063,2 s:.18,1.75,.44,.065,.08,.063,2 c:0,1.58,.53,.11,.32,.11,5",
"bench|b:0,.76,0,2.56,.18,.7,0 b:0,1.11,-.29,2.56,.39,.12,3 b:-.95,.39,0,.17,.75,.38,2 b:.95,.39,0,.17,.75,.38,2 s:0,1.77,-.18,.27,.34,.16,5 s:-.26,1.91,-.18,.26,.28,.16,5 s:.26,1.91,-.18,.26,.28,.16,5",
"sprout|y:0,.37,0,.91,.49,.89,0 y:0,.58,0,.82,.15,.81,2 y:0,1.49,0,.11,1.9,.11,4 s:-.47,1.92,0,.64,.26,.34,4,.49 s:.47,2.2,0,.63,.25,.32,4,-.55 s:0,2.58,0,.19,.27,.2,6",
"palette|s:0,1.4,0,1.21,1.09,.23,1 s:-.66,1.66,.21,.18,.18,.09,5 s:-.29,2.05,.18,.18,.18,.09,6 s:.21,2.1,.17,.18,.18,.09,4 s:.55,1.83,.18,.18,.18,.09,3 s:.66,1.35,.21,.18,.18,.09,7 b:.69,1.27,.3,.11,2.31,.13,0,-.6",
"recycling|b:-.76,.83,0,.67,1.63,.78,3 b:0,.83,0,.67,1.63,.78,4 b:.76,.83,0,.67,1.63,.78,7 b:-.76,1.66,0,.72,.16,.82,1 b:0,1.66,0,.72,.16,.82,1 b:.76,1.66,0,.72,.16,.82,1 p:0,2.18,0,.58,.55,.36,4",
"shadow|b:-.9,1.15,-.13,.16,2.3,.18,0 b:.90,1.15,-.13,.16,2.3,.18,0 b:0,1.41,-.15,2.08,1.65,.13,1 b:.06,1.5,-.07,.54,1,.04,2,.31 y:-.37,.55,.68,.29,.35,.27,6,0,1.57",
"steps|b:-.98,.28,0,.66,.55,.96,0 b:-.32,.53,0,.66,1.05,.96,3 b:.34,.78,0,.66,1.55,.96,4 b:1,1.03,0,.66,2.05,.96,6 y:.96,2.32,0,.075,.65,.075,2 b:1.18,2.53,0,.45,.23,.05,5"
]
];
const palette=[
 [0xb06b45,0xffe3b8,0x314653,0x75a9bc,0x547d56,0xd56859,0xf8c75f,0xa996be,0x99ad73,0xdba779,0xf1d2a0,0x5d9daa],
 [0x387f80,0xe9efdd,0x2d505e,0x75bec5,0x568e65,0xdf7863,0xffcd69,0x9e90bd,0x82a69b,0xc9bca2,0xd9d6ae,0x5693af]
];
export function lifePlan(grade,stations) {
 if(grade!==1&&grade!==2)return [];
 return stations.map(station=>{
  const hit=/^s-(kh|na)-g([12])-t([12])-u(0[1-6])$/.exec(station.id);
  if(!hit||+hit[2]!==grade)throw Error('Unknown Life lesson '+station.id);
  const row=recipes[grade-1][(hit[1]==='kh'?0:12)+(+hit[3]-1)*6+(+hit[4]-1)];
  const [key,raw]=row.split('|');
  return {key,station,parts:raw.split(' ').map(v=>[v[0],...v.slice(2).split(',').map(Number)])};
 });
}
export function installLifeLandmarks(THREE,terrain,data,toWorld,{landscapeRoot=null,floorAt=null}={}) {
 const plan=lifePlan(data.grade,data.stationsData);if(!plan.length)return null;
 const colors=palette[data.grade-1], group=new THREE.Group();
 group.name='LifeLandmarksGrade'+data.grade;
 const pos=new THREE.Vector3(), locations=plan.map(({station:s})=>toWorld(s.p));
 const cloned=[],recolored=[],removed={},hidden=[];
 const prefix='G'+data.grade+'_landmark_s-';
 landscapeRoot?.traverse(node=>{
  if (node.name.startsWith(prefix)||node.name.startsWith('LandscapeInstanced_'+prefix)){
   hidden.push([node,node.visible]);node.visible=false;
  }
 });
 // Legacy shelter geometries are baked into these material batches. Remove
 // only their local triangles around the station footprints (legacy roofs overhang their collisions).
 const hide=new Set(['Nature_wood','Nature_cream','Nature_leaf','Nature_seed','Nature_deep','Nature_stone',...(landscapeRoot?[]:['entry_lamp'])]);
 terrain.updateMatrixWorld(true);
 terrain.traverse(o=>{
  if(!o.isMesh||!hide.has(o.name)||!o.geometry.index)return;
  const g=o.geometry,ix=g.index,attribute=g.attributes.position,kept=[],which=new Int16Array(attribute.count);
  which.fill(-1);
  for(let i=0;i<attribute.count;i++){
   pos.fromBufferAttribute(attribute,i).applyMatrix4(o.matrixWorld);
   for(let j=0;j<locations.length;j++){const [x,y,z]=locations[j];if(pos.y>=y-.055&&Math.hypot(pos.x-x,pos.z-z)<(o.name==='Nature_leaf'?3.08:2.65)){which[i]=j;break;}}
  }
  let n=0;
  for(let i=0;i<ix.count;i+=3){
    const a=ix.getX(i),b=ix.getX(i+1),c=ix.getX(i+2);
    if(which[a]>=0&&which[a]===which[b]&&which[a]===which[c]){n++;continue;}kept.push(a,b,c);
  }
  if(n){const patch=g.clone();patch.setIndex(kept);o.geometry=patch;cloned.push([o,g]);removed[o.name]=n;}
 });
 for(const [name,i] of [['Walk_Nature_grass',8],['Walk_Nature_path',9],['Nature_sand',10],['Nature_water',11]]){
   const o=terrain.getObjectByName(name);if(o?.material?.color){recolored.push([o.material,o.material.color.clone()]);o.material.color.setHex(colors[i]);}
 }
 const roof=new THREE.Shape();roof.moveTo(-.5,-.5);roof.lineTo(.5,-.5);roof.lineTo(0,.5);roof.closePath();
 const gable=new THREE.ExtrudeGeometry(roof,{depth:1,bevelEnabled:false});gable.translate(0,0,-.5);
 const geo={g:gable,
  b:new THREE.BoxGeometry(),s:new THREE.SphereGeometry(1,14,10),y:new THREE.CylinderGeometry(1,1,1,16),
  t:new THREE.TorusGeometry(1,.12,8,20),c:new THREE.ConeGeometry(1,1,16),a:new THREE.TorusGeometry(1,.16,8,20,Math.PI),
  p:new THREE.CylinderGeometry(.58,.58,1,3)
 };
 const batches={}, stage=data.grade===1?['y',0,.095,0,1.57,.19,1.57,0]:['p',0,.095,0,2.93,.19,2.93,2,0,0,.52];
 for(let i=0;i<plan.length;i++){
   const {station,parts}=plan[i], [x,y,z]=locations[i], [ex,,ez]=toWorld(station.entry);
   const anchor=new THREE.Object3D();
   anchor.position.set(x,floorAt?.(x,z)??y,z);anchor.rotation.y=Math.atan2(ex-x,ez-z);anchor.updateMatrix();
   for(const p of [stage,...parts]) (batches[p[0]]??=[]).push([p,anchor.matrix]);
 }
 const material=new THREE.MeshStandardMaterial({roughness:.72,color:0xffffff}), scratch=new THREE.Object3D(), matrix=new THREE.Matrix4(), color=new THREE.Color();
 for(const [shape,instances] of Object.entries(batches)){
   const mesh=new THREE.InstancedMesh(geo[shape],material,instances.length);
   mesh.name='LifeBatch_'+shape;mesh.castShadow=true;mesh.receiveShadow=true;
   instances.forEach(([p,parent],i)=>{const [,x,y,z,sx,sy,sz,c,rz=0,rx=0,ry=0]=p;scratch.position.set(x,y,z);scratch.rotation.set(rx,ry,rz);scratch.scale.set(sx,sy,sz);scratch.updateMatrix();matrix.multiplyMatrices(parent,scratch.matrix);mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color.setHex(colors[c]));});
   mesh.computeBoundingSphere();group.add(mesh);
 }
 terrain.add(group);
 return {group,report:{stations:plan.length,drawCalls:group.children.length,oldLandmarkMeshes:hidden.length,removed},dispose(){group.removeFromParent();for(const mesh of group.children)mesh.dispose();material.dispose();Object.values(geo).forEach(g=>g.dispose());for(const [mesh,orig] of cloned){mesh.geometry.dispose();mesh.geometry=orig;}for(const [mat,val] of recolored)mat.color.copy(val);for(const [node,value] of hidden)node.visible=value;}};
}
