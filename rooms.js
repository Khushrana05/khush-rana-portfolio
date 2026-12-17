import {openings} from './windows.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export const names=['','The Study','Learning Lab','Project Gallery','The Workshop','Reading Hall','Post Office']
const palettes=[null,[0x386558,0xd58d4b],[0x305e68,0xedaa42],[0x204b47,0xd6713f],[0x96533b,0xf0b950],[0x30495b,0xd4a763],[0x984537,0x368579]]
export function disposeRoom(scene){
 const resources=new Set()
 scene.traverse(o=>{
  if(o.isInstancedMesh)resources.add(o)
  if(o.geometry)resources.add(o.geometry)
  if(o.material){resources.add(o.material);if(o.material.map)resources.add(o.material.map)}
  if(o.shadow)o.shadow.dispose()
 })
 resources.forEach(o=>o.dispose())
}
export function makeRoom(id,exhibits,quality){
 const scene=new T.Scene(),spots=[],walls=[],targets=[]
 const windows=openings(scene,quality)
 const [paint,accent]=palettes[id],paper=0xffefd1,oak=0xb47746,dark=0x503124,black=0x202f34,brass=0xe6a946,leaf=0x428457
 const colors=[accent,0x50767c,0xc05a38,0xebbe6a,0x688955,0xf0dab9]
 let seed=83+id
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 let batch=[]
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.89})
 function put(g,c,x,y,z,ry=0,rz=0,rx=0){
  if(g.index){const indexed=g;g=g.toNonIndexed();indexed.dispose()}
  g.deleteAttribute('uv');g.rotateX(rx);g.rotateZ(rz);g.rotateY(ry);g.translate(x,y,z)
  const a=new Float32Array(g.attributes.position.count*3),color=new T.Color(c)
  for(let j=0;j<a.length;j+=3)color.toArray(a,j)
  g.setAttribute('color',new T.BufferAttribute(a,3));batch.push(g)
 }
 function flush(){
  const mesh=new T.Mesh(mergeGeometries(batch),material)
  batch.forEach(g=>g.dispose());batch=[]
  mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);return mesh
 }
 const box=(c,x,y,z,w,h,d,r=0,ry=0,rz=0,rx=0)=>put(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),c,x,y,z,ry,rz,rx)
 const cyl=(c,x,y,z,r,h,b=r,rx=0,n=24)=>put(new T.CylinderGeometry(r,b,h,n),c,x,y,z,0,0,rx)
 const orb=(c,x,y,z,w,h=w,d=w,rz=0,ry=0)=>put(new T.SphereGeometry(1,12,8).scale(w,h,d),c,x,y,z,ry,rz)
 const block=(x,z,w,d)=>walls.push([x,z,w/2+.24,d/2+.24])
 function picture(w,h,x,y,z,angle,draw,lit=false){
  const sheet=document.createElement('canvas');sheet.width=768;sheet.height=Math.round(768*h/w)
  const ctx=sheet.getContext('2d');draw(ctx,sheet.width,sheet.height)
  const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace
  const m=lit?new T.MeshBasicMaterial({map}):new T.MeshLambertMaterial({map})
  const plane=new T.Mesh(new T.PlaneGeometry(w,h),m)
  plane.position.set(x,y,z);plane.rotation.y=angle;scene.add(plane)
  return plane
 }
 function plaque(text,sub,w,h,x,y,z,angle=0){
  return picture(w,h,x,y,z,angle,(c,W,H)=>{
   c.fillStyle='#203a34';c.fillRect(0,0,W,H);c.strokeStyle='#dbb377';c.lineWidth=3;c.strokeRect(9,9,W-18,H-18)
   c.textAlign='center';c.fillStyle='#facb88';c.font='bold '+H*.14+'px Arial';c.fillText(sub,W/2,H*.29,W*.92)
   c.fillStyle='#fff2d5';c.font=H*.5+'px Georgia';c.fillText(text,W/2,H*.806,W*.89)
  },true)
 }
 function view(x,z,side){
  const angle=-side*Math.PI/2
  windows.pane(x,2.39,z,2.47,2.72,angle)
  for(const a of [-1,0,1]){
   box(paper,x-side*.05,2.39,z+a*1.23,.12,2.83,a?.105:.05)
   box(paper,x-side*.05,2.39+a*1.36,z,.13,a?.115:.052,2.55)
  }
  box(oak,x-side*.12,1,z,.46,.135,2.85)
 }
 function plant(x,y,z,s=1){
  cyl(paper,x,y+.305*s,z,.38*s,.61*s,.26*s)
  cyl(accent,x,y+.56*s,z,.395*s,.102*s)
  cyl(dark,x,y+.622*s,z,.342*s,.03*s)
  for(let i=0;i<11;i++){
   const a=i*2.4,r=.22+.14*Math.cos(i)
   orb([leaf,0x5b933e,0x2f684d][i%3],x+Math.sin(a)*r*s,y+(1.31-r+rnd()*.4)*s,z+Math.cos(a)*r*s,.147*s,.52*s,.096*s,-r*2.33,a-Math.PI/2)
  }
 }
 function shelf(x,z,w,levels){
  const h=levels*.52+.25
  block(x,z,w,.57);box(dark,x,h/2,z,w,h,.51)
  for(let k=0;k<levels;k++){
   const y=.16+k*.52;box(oak,x,y,z+.06,w+.04,.075,.57)
   for(let a=-w/2+.16;a<w/2-.09;a+=.136){
    const h=.26+rnd()*.205
    box(colors[Math.floor(rnd()*colors.length)],x+a,y+.04+h/2,z+.23,.125,h,.212)
    box(paper,x+a,y+.119,z+.339,.11,.025,.015)
   }
  }
  box(oak,x,h,z,w+.13,.11,.65)
 }
 function table(x,z,w=2.45,d=1.12){
  block(x,z,w,d)
  for(const a of [-1,1])for(const b of [-1,1])box(dark,x+a*(w/2-.16),.497,z+b*(d/2-.135),.114,.98,.114)
  box(oak,x,1,z,w,.14,d,.043)
  box(dark,x,.878,z,w-.25,.145,d-.19)
 }
 function books(x,y,z,n=3){
  for(let j=0;j<n;j++){
   const a=.12*Math.sin(j*4)
   box(colors[(j+id)%6],x,y+j*.14+.066,z,.765,.137,.536,.015,a)
   box(paper,x,y+j*.14+.067,z+.027,.74,.084,.54,0,a)
  }
 }
 function lamp(x,y,z){
  cyl(brass,x,y+.046,z,.186,.082)
  cyl(dark,x,y+.42,z,.03,.78)
  cyl(accent,x,y+.83,z,.204,.38,.336)
  orb(0xffe5a5,x,y+.659,z,.119)
 }
 function monitor(x,z){
  box(black,x,1.108,z,.58,.068,.32)
  box(black,x,1.35,z,.095,.53,.115)
  box(black,x,1.714,z,1.37,.797,.085,.04)
  box(0x214443,x,1.71,z+.044,1.293,.709,.026)
  for(let j=0;j<7;j++)for(let k=0;k<2;k++)box(k?0xf8bd6f:0x88c9bb,x-.44+k*.434+(j%3)*.07,1.964-j*.083,z+.065,.175+rnd()*.197,.034,.012)
  box(black,x,1.117,z+.52,.89,.07,.28,.032)
  for(let j=0;j<10;j++)for(let a=0;a<3;a++)box(paper,x-.366+j*.081,1.164,z+.434+a*.079,.069,.024,.065)
 }
 function frame(x,y,z,w,h,j){
  box(dark,x,y,z,w+.17,h+.17,.083)
  box(paper,x,y,z+.06,w,h,.054)
  box(colors[j%6],x,y,z+.101,w*.84,h*.86,.02)
  cyl(j%2?0xffdc91:0xffeed8,x,y+.13*h,z+.128,.21*w,.026,.21*w,Math.PI/2,36)
  for(let a=0;a<3;a++)box([0xbc723c,0x4a755a,0x234c4e][a],x,y-h*(.11+a*.112),z+.152+a*.025,w*.81,h*.15,.02,0,0,a%2?.1:-.11)
 }
 function station(label,x,y,z,n,w=2,d=1){
  const mesh=flush();mesh.userData.station=spots.length
  spots.push({label,x,y,z,n,w,d});targets.push(mesh)
 }
 // Continuous oak parquet, coffered ceiling, painted walls and mouldings.
 box(oak,0,-.127,0,12.1,.2,12.1)
 for(let j=0;j<31;j++){
  const offset=j%3
  for(let k=-1;k<=4;k++){
   const a=Math.max(-6,-6+3*k+offset),b=Math.min(6,-3+3*k+offset)
   if(b>a)box([0xcf9563,0xc28a5b,0xd9a470,0xd19b68][Math.floor(rnd()*4)],(a+b)/2,-.044,-6+(j+.5)*12/31,b-a-.009,.081,12/31-.01)
  }
 }
 box(paper,0,4.91,0,12.2,.2,12.2)
 for(let k=-2;k<=2;k++)box(dark,0,4.68,k*2.45,12,.26,.19)
 for(const a of [-1,1]){
  if(a<0)box(paint,0,2.4,-6.07,12.3,5,.15)
  else{
   for(const s of [-1,1])box(paper,s*3.57,2.4,6.07,5.17,5,.15)
   box(paper,0,3.98,6.07,2,1.86,.15)
  }
  // Pier, lintel and sill sections leave four actual openings.
  for(const [lo,hi] of [[-6,-3.98],[-1.54,1.05],[3.49,6]])box(0xf2dfbe,6.07*a,2.4,(lo+hi)/2,.15,5,hi-lo)
  for(const y of [.49,4.29])box(0xf2dfbe,6.07*a,y,0,.15,1.14,12)
  for(const [y,h,c] of [[.43,.88,paint],[.09,.151,dark],[.9,.105,oak],[4.51,.21,dark]]){
   if(a<0||y>3)box(c,0,y,5.94*a,12,h,.138)
   else for(const s of [-1,1])box(c,s*3.5,y,5.94,5,h,.138)
   box(c,5.94*a,y,0,.138,h,12)
  }
  for(const z of [-2.76,2.27])view(5.955*a,z,a)
  for(let k=-5;k<=5;k++)if(a<0||Math.abs(k)>1)box(dark,k,.42,5.84*a,.052,.82,.05)
  for(const z of [-4.84,-.25,4.37])box(dark,5.86*a,2.27,z,.23,4.51,.22)
  for(const z of [-2.63,2.14]){
   cyl(black,2.6*a,4.23,z,.019,.93)
   cyl(brass,2.6*a,3.744,z,.14,.233,.46)
   orb(0xfff2c1,2.6*a,3.59,z,.178,.136,.178)
  }
  plant(5.03*a,0,4.91,1.135);block(5.03*a,4.91,1,1)
  plant(5.16*a,0,-4.74,1.19);block(5.16*a,-4.74,1,1)
  for(const z of [-2.48,2.42])plant(a*5.69,1.076,z,.425)
  frame(a*3.55,2.66,5.82,1.17,1.55,id+a+2)
 }
 // Open balcony doors with the original walk-out threshold.
 windows.pane(0,1.52,5.94,2.02,3.07,Math.PI,false)
 box(dark,0,3.09,5.87,2.27,.16,.24)
 for(const a of [-1,1]){
  box(dark,a*1.03,1.53,5.87,.165,3.13,.24)
  box(paint,a*1.57,1.49,5.79,.93,2.96,.13)
  for(const h of [.7,2.17])box(dark,a*1.57,h,5.713,.71,1.14,.052)
  box(brass,a*1.91,1.26,5.609,.064,.41,.087)
 }
 plaque('Forest trail','EXIT',2.12,.666,0,3.633,5.85,Math.PI)
 plaque(names[id],'KHUSH RANA   /   0'+id,4.6,1.156,0,3.513,-5.863)
 for(const a of [-1,1]){
  for(let j=0;j<7;j++)box(oak,a*(2.61+j*.13),3.477,-5.917,.075,1.71,.115)
 }
 // Distinct circulation paths and furniture for the six destinations.
 if(id===3||id===1){
  for(const [j,r] of [3.51,3.35,3.27,3.1,3.03].entries())cyl([paint,paper,paint,accent,paint][j],0,.003+j*.004,-.48,r,.008,r,0,64)
 }else{
  for(const [j,w] of [4.9,4.64,4.58].entries())box(j===1?paper:paint,0,.006+j*.005,-.38,w,.009,8.34-j*.29)
  for(let k=-3;k<=3;k++)for(const a of [-1,1])box(accent,a*2.12,.029,k-.42,.163,.009,.163,0,.785)
 }
 if(id===5){
  shelf(-3.66,-5.53,2.13,7);shelf(3.66,-5.53,2.13,7)
  for(const a of [-1,1]){shelf(4.51*a,2.94,1.89,4);table(3.67*a,.23,2.35);lamp(3.67*a,1.075,.23)}
 }else{
  for(const a of [-1,1]){
   frame(a*4.19,2.9,-5.882,1.28,1.67,id+(a>0?1:0))
   if(id!==6)shelf(a*4.07,-5.5,1.65,id===1?4:2)
  }
 }
 if(id===1){
  for(const a of [-1,1]){
   box(paint,a*4.82,.491,.7,1.31,.66,2.84,.16)
   box(paint,a*5.37,1,.7,.325,1.25,2.84,.14)
   for(const z of [-.58,1.98])box(accent,a*4.84,.768,z,1.36,.68,.25,.103)
   block(a*4.82,.7,1.4,2.84)
  }
 }else if(id===4){
  for(const a of [-1,1]){table(a*4.24,1.27);monitor(a*4.24,1.05);plant(a*5.02,1.076,1.41,.44)}
 }else if(id===6){
  for(const a of [-1,1])for(let j=0;j<3;j++)for(let k=0;k<4;k++){
   const x=a*(3.3+j*.58),y=.43+k*.408
   box(oak,x,y,-5.38,.556,.385,.94)
   box(brass,x,y,-4.899,.201,.083,.044)
  }
 }
 const shell=flush();shell.castShadow=false
 // Shadow-only shutters block the directional light except at the windows.
 const blocker=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false})
 for(const [a,b] of [[-6,-3.98],[-1.54,1.05],[3.49,6]]){
  const m=new T.Mesh(new T.BoxGeometry(.12,5,b-a),blocker)
  m.position.set(-6,2.4,(a+b)/2);m.castShadow=true;scene.add(m)
 }
 for(const y of [.49,4.29]){
  const m=new T.Mesh(new T.BoxGeometry(.12,1.14,12),blocker)
  m.position.set(-6,y,0);m.castShadow=true;scene.add(m)
 }
 if(id===1){
  table(0,-3.81,3.55,1.29);monitor(0,-4.04);lamp(-1.279,1.076,-3.89);books(1.121,1.08,-3.71)
  station('My profile',0,2.38,-3.8,0)
  table(-2.73,-1.44,1.53);books(-2.73,1.071,-1.44,5)
  station('Education',-2.73,2.07,-1.44,0)
  table(2.73,-1.44,1.53);plant(2.73,1.071,-1.44,.62)
  station('My skills',2.73,2.34,-1.44,0)
 }else if(id===3){
  const models=exhibits()
  for(let i=0;i<3;i++){
   const x=(i-1)*3.575,z=i===1?-3.48:-1.02
   cyl(dark,x,.5,z,.869,.99,.957)
   cyl(brass,x,.91,z,.926,.107)
   cyl(paper,x,1.04,z,1.032,.14)
   block(x,z,2.18,2.18)
   const model=models[i];model.scale.setScalar(.85);model.position.set(x,1.37,z)
   model.rotation.y=.24-(i-1)*.56;scene.add(model)
   station(['CoopGig','AI Chatbot','Smart Parking'][i],x,i===1?.815:3.04,z,i)
   model.userData.station=i;targets.push(model)
  }
 }else if(id===2){
  for(let i=0;i<5;i++){
   const x=[-3.38,0,3.38,-4.08,4.08][i],z=i<3?-3.65:.36
   table(x,z,2.32)
   if(i<2)monitor(x,z-.16)
   if(i===2)for(let k=0;k<3;k++)cyl([accent,paint,0x4d9981][k],x,1.24+k*.308,z,.545,.264)
   if(i===3)books(x,1.075,z,5)
   if(i===4){lamp(x-.48,1.076,z);books(x+.32,1.076,z)}
   station(['Languages','Web & backend','Databases','Core CS','Tools & testing'][i],x,2.44,z,i)
  }
 }else if(id===4){
  for(let i=0;i<4;i++){
   const x=(i%2?1:-1)*(i<2?1.87:3.84),z=i<2?-4.06:-1.36
   table(x,z,i<2?2.91:2.31)
   if(i===0||i===2)monitor(x,z-.17)
   else {books(x+.346,1.07,z,4);lamp(x-.57,1.075,z)}
   station(['MERN training','Hackathon','Web training','Public relations'][i],x,2.45,z,i)
  }
 }else if(id===5){
  for(let i=0;i<3;i++){
   const x=[0,-2.94,2.94][i],z=i===0?-4.09:-2.22
   table(x,z,2.16)
   books(x,1.073,z,4-i);lamp(x-.76,1.075,z)
   station(['B.Tech.','Class XII','Class X'][i],x,2.27,z,i)
  }
  table(0,.35,2.2)
  books(-.44,1.07,.33,3)
  lamp(.59,1.07,.35)
  plaque('Certificates','CISCO  /  NPTEL',1.45,.47,0,.75,.94)
  station('Certifications',0,2.14,.35,3)
 }else{
  table(0,-3.83,3.61);monitor(0,-4.04);lamp(1.26,1.076,-3.73)
  for(let j=0;j<4;j++)box(paper,-1.19,1.096+j*.056,-3.77,.57,.05,.4,.013,j*.14)
  station('Write an email',0,2.44,-3.83,0)
  for(const a of [-1,1]){
   const x=a*3.11
   box(a<0?paint:0x28576b,x,1.04,-1.1,1.21,2.081,.946,.134)
   box(black,x,1.52,-.615,.878,.13,.045)
   box(brass,x,.45,-.608,.672,.106,.021)
   block(x,-1.1,1.24,1)
   const label=a<0?'GitHub':'LinkedIn'
   plaque(label,'PROFILE',1,.48,x,1.01,-.6)
   station(label,x,2.429,-1.1,a<0?1:2)
  }
 }
 flushExit()
 function flushExit(){
  box(brass,0,3.213,5.75,2.076,.056,.071)
  station('Exit to forest',0,2.69,5.6,-1)
  const m=targets.at(-1);m.userData.exit=true
  return m
 }
 const key=new T.DirectionalLight(0xffebcb,2.04);key.position.set(-9,4.7,2.5)
 key.castShadow=true;key.shadow.mapSize.setScalar(quality==='Low'?768:1536)
 Object.assign(key.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:.02,far:23});key.shadow.camera.updateProjectionMatrix()
 key.shadow.normalBias=.013;key.shadow.bias=-.00023
 scene.add(key,new T.HemisphereLight(0xfff6e8,0xffdbbc,1.57))
 const glow=new T.PointLight(0xffd198,3.5,9);glow.position.set(0,3.82,-1.32);scene.add(glow)
 return {scene,spots,walls,targets,key,glow,windows}
}

