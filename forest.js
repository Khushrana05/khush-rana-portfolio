import * as T from 'three'
import {rows,columns,strips,width} from './roads.js'
import {finishTerrain} from './surface.js'
import {monsoon} from './monsoon.js'

export const levels=[2.85,1.18,1.85,1.43,1.2,2.05,1.04]
export const stream=z=>4.18+.42*Math.sin(z*1.31)+.26*Math.sin(z*.72)
export function forest({scene,quality,box,cyl,bake,rand,add,meshes,stops,obstacles}){
 const bark=0x422e23,beam=0x5d3925,oak=0x975831,rope=0xc49860,gold=0xffbb52,iron=0x233932
 const leaves=[0x154638,0x286440,0x528049,0x759946,0x2a5841,0x164d41]
 const choose=a=>a[Math.floor(rand()*a.length)]
 const wood=()=>choose([0x945732,0x80452b,0x995f37,0x76432c,0x865336])
 const rock=(x,y,z,r,h=r,d=r,c=0x556259)=>add(new T.IcosahedronGeometry(1).scale(r,h,d),c,x,y,z,0,rand()*3)
 const lamps=[],drips=[],canopy=[],plants=[],bridges=[]
 const stick=(c,x,y,z,a,b,d,r,r2=r)=>{
  const dir=new T.Vector3(a-x,b-y,d-z)
  const g=new T.CylinderGeometry(r2,r,dir.length(),6)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()))
  add(g,c,(x+a)/2,(y+b)/2,(z+d)/2)
 }
 function lamp(x,y,z,origin=[0,0]){
  cyl(iron,x,y+.29,z,.021,.42)
  cyl(iron,x,y+.17,z,.055,.13,.2)
  cyl(gold,x,y,z,.112,.245,.112)
  cyl(iron,x,y-.145,z,.15,.065)
  lamps.push([x+origin[0],y,z+origin[1]])
 }
 box(0x365838,0,-.17,-4,140,.32,140)
 for(const [x,z,w,d] of strips())box(0x9b856e,x,w>d?.022:.019,z,w,.025,d)
 const terrain=bake();terrain.castShadow=false;finishTerrain(terrain,quality)
 // Broken laterite edging and inset stone pavers.
 for(const [x,z,w,d] of strips()){
  const along=w>d,length=Math.max(w,d)
  for(let k=-length/2+.25;k<length/2;k+=.49){
   const u=along?x+k:x,v=along?z:z+k
   if((along?columns:rows).some(a=>Math.abs(a-(along?u:v))<2.18))continue
   if(along&&Math.abs(u-stream(v))<1.65)continue
   for(const side of [-1,1]){
    const a=u+(along?0:side*2.16),b=v+(along?side*2.16:0)
    rock(a,.015,b,along?.3:.19,.09+rand()*.12,along?.19:.3,choose([0x49534a,0x707566,0x485b3a,0x6d6655]))
   }
   if(rand()<.47)rock(u+rand()-.5,.023,v+rand()-.5,.23+rand()*.32,.022,.16+rand()*.17,0x837f70)
  }
 }
 // A stream below each crossing. Board tops sit flush with the road.
 for(let z=-28;z<17;z+=.25){
  const x=stream(z)
  box(0x317470,x,.003,z,1.54,.019,.32)
  if(rows.some(r=>Math.abs(z-r)<2.3))continue
  for(const s of [-1,1]){
   const a=x+s*(.75+rand()*.11)
   rock(a,.04,z,.18+rand()*.18,.1+rand()*.16,.28,choose([0x495c4b,0x466136,0x6e7560]))
  }
  if(rand()<.45)box(0x8fbfb0,x+rand()-.5,.021,z,.026,.008,.14+rand()*.45)
 }
 const creek=bake();creek.material=creek.material.clone()
 creek.material.roughness=.21
 for(const z of rows){
  const x=4.18
  for(let j=-6;j<=6;j++)box(wood(),x+j*.255,.038,z,.248,.024,width)
  for(const s of [-1,1]){
   for(let j=-2;j<=2;j++)cyl(beam,x+j*.79,.36,z+s*2.09,.075,.76)
   for(const h of [.28,.64])box(oak,x,h,z+s*2.09,3.24,.082,.081)
   lamp(x-1.58,1,z+s*2.09)
  }
 }
 for(const z of [-8.6,4.05,-19]){
  const x=stream(z)
  for(let j=0;j<12;j++)rock(x+rand()*1.5-.75,rand()*.73,z-.42-rand()*.8,.66,.64,.54,j%2?0x445140:0x34542e)
  for(let j=0;j<9;j++)box(j%3?0x86c5c0:0xcde4d9,x-.43+j*.1,.56,z,.105,1.15,.12,0,0,0,-.36)
  for(let j=0;j<10;j++)rock(x+rand()-.5,.06,z+.22+rand()*.25,.15,.095,.15,0xc5e1d8)
 }
 bake()
 function tree(x,z,h,r,deep=false){
  const top=h*.85
  stick(bark,x,0,z,x+.14,top,z,r,r*.56)
  if(deep){
   canopy.push([x,top,z,r*4.2,choose(leaves)],[x+.84,top-1.8,z,r*3.3,choose(leaves)])
   return
  }
  for(let i=0;i<6;i++){
   const a=i*1.047,dx=Math.cos(a),dz=Math.sin(a)
   stick(beam,x+dx*r*1.77,.01,z+dz*r*1.77,x+dx*r*.61,h*.34,z+dz*r*.61,r*.34,.055)
   const u=x+dx*r*2.45,v=z+dz*r*2.45,y=top+rand()*h*.19
   stick(bark,x,top*.69,z,u,y,v,r*.4,.105)
   canopy.push([u,y,v,r*(1.85+rand()),choose(leaves)])
   if(!deep&&i%2===0){
    stick(0x514427,u,y,v,u-.07,y*.43,v,.028)
    drips.push([u,y*.43,v])
   }
  }
  if(!deep)obstacles.push([x,z,r*.88,r*.88])
 }
 for(let i=0;i<80;i++){
  const s=i%2?1:-1
  const x=i<48?s*(19.7+rand()*6):rand()*42-21
  const z=i<48?rand()*45-27:s>0?34+rand()*6:-27-rand()*6
  tree(x,z,5+rand()*7,.58+rand()*.55,true)
 }
 for(const z of [-16.5,-5.5,5.5])for(const s of [-1,1]){
  tree(s*10.7,z-1.52,z===5.5?5.42:7.65,.84)
  tree(s*6.55,z-1.94,z===5.5?4.6:6.34,.53)
  for(let j=0;j<7;j++){
   const x=s*12.42+rand()*.3-.15,v=z+.61+rand()*.89,h=2+rand()*2
   stick(0x6b893b,x,0,v,x+s*.24,h,v,.05,.033)
   for(let k=.45;k<h;k+=.61){
    cyl(0xb3a762,x+s*.24*k/h,k,v,.057,.048)
    plants.push([x+s*.24*k/h,k,v,.49,0x709642])
   }
  }
 }
 for(const s of [-1,1])tree(s*3.54,-6.22,8.35,.79)
 for(let i=0;i<(quality==="Low"?920:1340);i++){
  const x=rand()*42-21,z=rand()*41-26
  if(columns.some(u=>Math.abs(x-u)<2.43)||rows.some(v=>Math.abs(z-v)<2.45)||Math.abs(x-stream(z))<.68)continue
  if(stops.some(p=>p&&Math.abs(x-p[0])<1.12&&Math.abs(z-p[1])<3.8))continue
  const r=.16+rand()*.65
  if(i%5===0)rock(x,0,z,r*.7,r*.46,r*.62,choose([0x4e6239,0x394d35,0x5a6555]))
  plants.push([x,.02,z,r,choose(leaves)])
  if(i%15===0)rock(x,r*.62,z,.07,.118,.07,0xf48b45)
 }
 const grove=bake();grove.material=grove.material.clone()
 function foliage(items,g,ferns){
  const m=new T.InstancedMesh(g,new T.MeshStandardMaterial({flatShading:true,side:T.DoubleSide,roughness:.77}),items.length)
  const o=new T.Object3D()
  items.forEach(([x,y,z,s,c],i)=>{
   o.position.set(x,y,z);o.rotation.y=i*2.39;o.scale.set(s,s*(ferns?1:.63),s);o.updateMatrix()
   m.setMatrixAt(i,o.matrix);m.setColorAt(i,new T.Color(c))
  })
  m.castShadow=m.receiveShadow=true;scene.add(m);return m
 }
 const verts=[]
 for(let i=0;i<(quality==="Low"?6:9);i++){
  const a=i*2.4,l=.54+rand()*.46,h=.34+rand()*.56
  const point=(t,w,y)=>[Math.cos(a)*t*l-Math.sin(a)*w,y,Math.sin(a)*t*l+Math.cos(a)*w]
  for(const s of [-1,1])verts.push(0,0,0,...point(.55,s*.106,h*.67),...point(.58,0,h*.84),...point(.55,s*.106,h*.67),...point(.58,0,h*.84),...point(1,0,h*.63))
 }
 const frond=new T.BufferGeometry();frond.setAttribute('position',new T.Float32BufferAttribute(verts,3));frond.computeVertexNormals()
 const fern=foliage(plants,frond,true),crowns=foliage(canopy,new T.IcosahedronGeometry(1),false)


 // Open a sightline through foreground trees without changing their shadows.
 const player=new T.Vector3()
 for(const mesh of [grove,crowns]){
  mesh.material.onBeforeCompile=shader=>{
   shader.uniforms.player={value:player}
   shader.fragmentShader='uniform vec3 player;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',[
    '#include <clipping_planes_fragment>',
    'vec3 aim=(viewMatrix*vec4(player,1.)).xyz;',
    'vec3 rel=-vViewPosition-aim;',
    'if(rel.z>0.6 && length(rel.xy*vec2(1.,1.18))<2.15+min(2.5,rel.z*.24)) discard;'
   ].join('\n'))
  }
 }
 // Raised cabins with overlapping clay shingles and carved gables.
 let sign
 for(let i=0;i<=6;i++){
  const origin=i?stops[i]:[0,-5.65], [x,z]=origin,y=levels[i],home=!i
  const w=home?3.31:i===3?2.56:2.19,front=1.78,top=y+(home?2.39:2.28)
  if(i)obstacles.push([x,z,2.46,1.86])
  for(const s of [-1,1])for(const a of [-1,1]){
   const u=s*(w-.08),v=a*1.82
   cyl(beam,u,y/2,v,.137,y,.19)
   stick(oak,u,y*.47,v,u-s*.69,y,v,.09)
  }
  for(let j=0;j<19;j++)box(wood(),0,y-.082,-1.95+j*.247,2*w+.68,.165,.24)
  box(bark,0,y-.205,2.56,w*2+.66,.24,.18)
  box(beam,0,y+1.095,0,w*2,2.19,3.5)
  for(let j=0;j<14;j++)box(wood(),0,y+.088+j*.166,front,w*2,.154,.084)
  for(const s of [-1,1]){
   for(let j=0;j<4;j++)box(bark,s*(w-.075),y+1.17,-1.68+j*1.16,.16,2.44,.17)
   const u=s*(w*.5+.3),span=home?1.92:1.09
   box(bark,u,y+1.28,1.844,span+.19,1.43,.12)
   box(gold,u,y+1.28,1.917,span,1.24,.042)
   for(let j=-1;j<=1;j++)box(beam,u+j*span*.25,y+1.28,1.95,.048,1.26,.045)
   box(beam,u,y+1.32,1.95,span,.052,.05)
   box(oak,u,y+.61,1.96,span+.26,.105,.22)
   for(let j=0;j<=5;j++){
    box(beam,s*(.88+j*(w-.74)/5),y+.46,2.55,.074,.91,.089)
    if(j%2===0)for(let k=0;k<4;k++)rock(s*(.88+j*(w-.74)/5)+rand()*.14,y+.56-k*.19,2.64,.14,.17,.15,choose(leaves))
   }
   box(oak,s*(w+.99)/2,y+.94,2.55,w-.69,.092,.131)
   lamp(s*(w-.26),y+1.77,2.2,origin)
   const rise=home?1.73:1.31,run=w+.48,slope=Math.atan2(rise,run)
   const roof=[0x954326,0x633c2d,0x486052,0x9a4f33,0x70412c,0x5f4836,0x823925][i]
   for(let j=0;j<10;j++){
    const t=(j+.5)/10
    box(roof,s*run*t,top+rise*(1-t),0,Math.hypot(rise,run)*.116,.139,4.65,0,-s*slope)
    box(beam,s*run*t,top+rise*(1-t)-.092,2.34,Math.hypot(rise,run)*.114,.157,.15,0,-s*slope)
    drips.push([x+s*run,top,z+rand()*4-2])
   }
   for(let j=0;j<24;j++){
    const v=-2.26+j*.195
    box(j%4===0?0x543125:roof,s*run*.5,top+rise*.5+.073,v,Math.hypot(rise,run),.065,.048,0,-s*slope)
   }
   if(s===1)for(let k=0;k<8;k++)box(wood(),0,top-.05+k*rise/8,1.78,run*2*(1-k/8),rise/8,.1)
   stick(bark,0,top+rise,2.44,s*run,top,2.44,.084)
  }
  // The opposite cabin is visible from the balcony, including its back windows.
  for(const s of [-1,1]){
   const u=s*w*.51
   box(bark,u,y+1.27,-1.78,1.16,1.39,.115)
   box(gold,u,y+1.27,-1.852,1,1.21,.043)
   box(beam,u,y+1.27,-1.88,.06,1.21,.048)
   box(beam,u,y+1.33,-1.88,1,.056,.046)
   box(oak,u,y+.61,-1.88,1.31,.098,.28)
   if(i){
    for(const q of [-1,1]){
     box(beam,s*(w+.04),y+1.26,q*.79,.105,1.39,1.13)
     box(gold,s*(w+.103),y+1.26,q*.79,.026,1.19,.98)
     box(beam,s*(w+.128),y+1.26,q*.79,.035,1.21,.057)
     box(beam,s*(w+.128),y+1.31,q*.79,.036,.054,1.01)
    }
   }
  }
  cyl(beam,0,top+.4,1.91,.37,.14,.37,Math.PI/2)
  cyl(gold,0,top+.4,2,.27,.09,.27,Math.PI/2)
  box(bark,0,top+.4,2.07,.047,.54,.05);box(bark,0,top+.4,2.07,.54,.047,.05)
  box(iron,0,y+1.06,1.892,1.19,2.12,.102)
  box(0xb37739,0,y+1.45,1.949,.87,.86,.028)
  box(gold,.436,y+.93,1.957,.083,.083,.032)
  if(i){
   for(let j=0;j<8;j++)box(wood(),0,y*(1-j/8)-.07,2.56+j*.129,1.62,.165,.167)
   for(const s of [-1,1])stick(oak,s*.86,y+.71,2.54,s*.86,.51,3.43,.053)
   if(i===1||i===4)box(0x574639,-1.36,top+.86,-.67,.52,1.89,.61)
   if(i===6)box(0xbc3d28,1.41,y+1,2.43,.5,.48,.34)
   if(i===2||i===5){
    for(const s of [-1,1])stick(oak,-2.24+s*.26,0,3,-2.24+s*.26,y+.36,2.52,.046)
    for(let k=0;k<8;k++)box(rope,-2.24,.19+k*.237,3-k*.057,.58,.054,.07)
   }
  }else{
   for(const s of [-1,1]){
    box(wood(),s*2.25,y+.38,2.19,1.12,.12,.53)
    for(const a of [-1,1])box(beam,s*2.25+a*.43,y+.18,2.19,.089,.37,.32)
    lamp(s*2.81,1.95,2.18,origin)
   }
  }
  const m=bake();m.position.set(x,0,z)
  m.material=m.material.clone()
  m.material.roughness=.61
  m.material.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 timber;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntimber=position;')
   shader.fragmentShader='varying vec3 timber;\n'+shader.fragmentShader.replace('#include <color_fragment>',[
    '#include <color_fragment>',
    'float grain=timber.y*98.+timber.z*4.+3.*sin(timber.x*2.8+timber.y*7.);',
    'diffuseColor.rgb*=.95+.055*sin(grain)+.038*sin(2.63*grain+timber.x*4.);'
   ].join('\n'))
  }
  m.material.userData.unique=true;m.material.emissiveIntensity=0
  if(i){meshes[i]=m;m.userData.page=i}
  else sign=m
 }
 for(const side of [-1,1]){
  const v=-5.48,end=side<0?levels[1]:levels[3]
  const height=t=>2.96+(end-2.96)*t-.48*Math.sin(t*Math.PI)
  for(let j=0;j<22;j++){
   const t=j/21,x=side*(3.39+3.4*t),y=height(t)
   box(wood(),x,y,v,.147,.089,1.04)
   for(const a of [-1,1]){
    if(j%3===0)stick(rope,x,y,v+a*.49,x,y+.87,v+a*.49,.032)
    if(j)stick(rope,x,y+.87,v+a*.49,x-side*3.4/21,height(t-1/21)+.87,v+a*.49,.04)
   }
  }
 }
 bake()
 const update=monsoon({scene,quality,lamps,drips,crowns,fern,rand,stream,stops,levels});return {sign,animate(t,on,p,o,dirty){
  if(dirty){
   terrain.material.color.copy(o.soil)
   terrain.material.roughness=1-.77*o.wet
   terrain.material.emissive.setRGB(.24*o.frost,.31*o.frost,.36*o.frost)
   creek.material.color.copy(o.water).multiplyScalar(2.6)
   creek.material.roughness=.38-.26*o.wet
   for(const cabin of [sign,...meshes.slice(1)]){
    cabin.material.color.setRGB(1+.11*o.lamp,1,1-.11*o.lamp)
    cabin.material.roughness=.81-.47*o.wet
   }
  }
  player.copy(p);player.y=.9;update(t,on,p,o,dirty)
 }}
}

