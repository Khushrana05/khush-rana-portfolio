import assert from 'node:assert/strict'
import * as T from 'three'
import {drive,columns,rows,junctions,strips} from './roads.js'
import {makeVillage,stops} from './village.js'

// Only the welcome sign needs a canvas. Build the actual meshes and controller.
global.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {van,roads,obstacles,chassis}=makeVillage(new T.Scene(),'Low')
let radius=0
van.updateMatrixWorld()
van.traverse(o=>{
 if(!o.geometry||o.material.transparent)return
 const a=o.geometry.attributes.position
 for(let i=0;i<a.count;i++){
  const p=new T.Vector3().fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld)
  radius=Math.max(radius,Math.hypot(p.x,p.z))
 }
})
const pavement=strips()
let frames=0,turns=0,trips=0
function verify(x,z){
 assert(pavement.some(([u,v,w,d])=>Math.abs(x-u)+radius<w/2&&Math.abs(z-v)+radius<d/2),'Off pavement '+[x,z])
 for(const [u,v,w,d] of obstacles){
  const dx=Math.max(0,Math.abs(x-u)-w),dz=Math.max(0,Math.abs(z-v)-d)
  assert(dx*dx+dz*dz>radius*radius,'Obstacle contact '+[u,v])
 }
}
let p,v,h
function reset(x,z){p={x,z};v={x:0,y:0};h=0}
function step(x,z,dt=.05,path=[],speed=9){
 const a=p.x,b=p.z
 h=drive(roads,p,v,path,x,z,speed,dt,h)
 assert(Number.isFinite(h))
 assert(Math.hypot(p.x-a,p.z-b)<=speed*dt+1e-6)
 for(const t of [.25,.5,.75,1])verify(a+(p.x-a)*t,b+(p.z-b)*t)
 frames++
}
const axes=[[0,1],[1,0],[0,-1],[-1,0]]
for(const [x,z] of junctions){
 const exits=axes.filter(([u,v])=>columns.includes(x+15*u)&&rows.includes(z+11*v))
 assert(exits.length>=2)
 for(const [a,b] of exits)for(const [u,w] of exits){
  if(a*u+b*w!==0)continue
  reset(x+4*a,z+4*b)
  for(let i=0;i<10;i++)step(-a,-b)
  for(let i=0;i<10;i++)step(u,w)
  assert((p.x-x)*u+(p.z-z)*w>3.5)
  turns++
 }
 for(const [a,b] of [...axes,[1,1],[1,-1],[-1,1],[-1,-1]]){
  reset(x,z)
  for(let i=0;i<260;i++)step(a,b)
  const end={...p}
  for(let i=0;i<10;i++)step(a,b)
  assert(Math.hypot(p.x-end.x,p.z-end.z)<1e-7)
  if(!a||!b)assert((p.x-x)*a+(p.z-z)*b>=Math.max(...junctions.map(([j,k])=>(j-x)*a+(k-z)*b)))
 }
}
const locations=[...junctions,...stops.slice(1).map(([x,z])=>[x,z+3.76])]
for(const start of locations)for(const goal of locations){
 reset(...roads.nearest(...start))
 const path=roads.route(p,...goal),[x,z]=roads.nearest(...goal)
 for(let j=0;j<500&&path.length;j++)step(0,0,.05,path,5.9)
 assert(Math.hypot(p.x-x,p.z-z)<1e-6,'Missed '+[start,goal,p.x,p.z])
 trips++
}
assert(roads.sweep(0,0,15,11)<.1)
reset(0,0)
let seed=29
const rand=()=> (seed=seed*16807%2147483647)/2147483647
for(let j=0;j<500;j++){
 const a=rand()*Math.PI*2
 for(let i=0;i<30;i++)step(Math.cos(a),Math.sin(a),.008+rand()*.042)
}
reset(0,0)
const trip=roads.route(p,15,-11)
const speeds=[]
while(trip.length&&speeds.length<400){
 const a=p.x,b=p.z
 step(0,0,.025,trip,5.9)
 speeds.push(Math.hypot(p.x-a,p.z-b)/.025)
}
assert.equal(trip.length,0)
assert(speeds[0]<1&&Math.max(...speeds)>5.8&&speeds.at(-1)<1.5)
const hubs=van.children.filter(o=>o.isGroup)
assert.equal(hubs.length,4)
chassis.animate(.025,.12,.4,false)
assert(hubs.every(o=>o.position.z>0?o.rotation.y>0:o.rotation.y===0))
assert(hubs.every(o=>o.rotation.x>0))
assert(chassis.animate(.025,0,0,false))
assert(van.children.some(o=>o.children.some(l=>l.material?.emissiveIntensity>0&&l.material.emissive.getHex()===0xff2106)))
for(let i=0;i<75;i++)chassis.animate(.025,0,0,false)
assert(!chassis.animate(.025,0,0,false))
console.log({radius,turns,trips,frames})


