// World-space pavement. Each strip runs through the full width of its end junctions.
export const columns=[-15,0,15],rows=[-22,-11,0,11]
export const width=4.04
export function strips(w=width){
 const a=columns[0],b=columns.at(-1),c=rows[0],d=rows.at(-1)
 return [
  ...columns.map(x=>[x,(c+d)/2,w,d-c+w]),
  ...rows.map(z=>[(a+b)/2,z,b-a+w,w])
 ]
}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const eps=1e-8
const distance=([x,z],[u,v])=>Math.hypot(u-x,v-z)
export const junctions=columns.flatMap(x=>rows.map(z=>[x,z]))

// Shrink each strip by the van's turning envelope. The whole vehicle fits
// even during a stationary U-turn, including mirrors, wheels and bumpers.
export function roadNetwork(radius){
 const clearance=radius+.045
 if(clearance>=width/2)throw Error('Van too large for road')
 const lanes=strips().map(([x,z,w,d])=>[x-w/2+clearance,x+w/2-clearance,z-d/2+clearance,z+d/2-clearance])
 const contains=([l,r,t,b],x,z)=>x>=l-eps&&x<=r+eps&&z>=t-eps&&z<=b+eps
 const legal=(x,z)=>lanes.some(rect=>contains(rect,x,z))
 function nearest(x,z){
  let best,score=Infinity
  for(const [l,r,t,b] of lanes){
   const u=clamp(x,l,r),v=clamp(z,t,b),d=(x-u)**2+(z-v)**2
   if(d<score){score=d;best=[u,v]}
  }
  return best
 }

 // Advance along a continuous segment, extending the reachable interval at
 // overlapping strips. A legal endpoint alone could cut across a garden.
 function sweep(x,z,dx,dz){
  let fraction=0
  for(let pass=0;pass<lanes.length;pass++){
   const before=fraction
   for(const rect of lanes){
    if(!contains(rect,x+dx*fraction,z+dz*fraction))continue
    const [l,r,t,b]=rect
    const tx=dx===0?Infinity:((dx>0?r:l)-x)/dx
    const tz=dz===0?Infinity:((dz>0?b:t)-z)/dz
    fraction=Math.max(fraction,Math.min(tx,tz))
    if(fraction>=1)return 1
   }
   if(fraction===before)break
  }
  return fraction
 }
 function advance(p,dx,dz,slide=true){
  const f=sweep(p.x,p.z,dx,dz)
  p.x+=dx*f;p.z+=dz*f
  if(f===1||!slide)return f
  // Keep tangential motion. At a concave corner take only one legal axis.
  const x=dx*(1-f),z=dz*(1-f)
  const sx=x*sweep(p.x,p.z,x,0),sz=z*sweep(p.x,p.z,0,z)
  if(Math.abs(sx)>Math.abs(sz))p.x+=sx
  else p.z+=sz
  return f
 }

 // Shortest path over junctions sharing a strip. Start and destination can
 // lie anywhere on a lane. Round off turns inside the shared pavement.
 const linked=(a,b)=>lanes.some(r=>contains(r,...a)&&contains(r,...b))
 function route(p,x,z){
  const points=[[p.x,p.z],...junctions,nearest(x,z)]
  const last=points.length-1,cost=points.map(()=>Infinity),prev=[],done=new Set()
  cost[0]=0
  while(!done.has(last)){
   let i=-1
   for(let j=0;j<=last;j++)if(!done.has(j)&&(i<0||cost[j]<cost[i]))i=j
   if(!Number.isFinite(cost[i]))throw Error('Disconnected road network')
   done.add(i)
   for(let j=1;j<=last;j++){
    if(done.has(j)||!linked(points[i],points[j]))continue
    const d=cost[i]+distance(points[i],points[j])
    if(d<cost[j]){cost[j]=d;prev[j]=i}
   }
  }
  const path=[]
  for(let i=last;i!==undefined;i=prev[i])path.unshift(points[i])
  const result=[]
  for(let i=1;i<path.length-1;i++){
   const [u,v]=path[i]
   const inset=q=>{
    const f=Math.min(.45,(width/2-clearance)*.94/distance(path[i],q))
    return [u+(q[0]-u)*f,v+(q[1]-v)*f]
   }
   const a=inset(path[i-1]),b=inset(path[i+1])
   result.push(a)
   for(let j=1;j<=4;j++){
    const t=j/4,s=1-t
    result.push([s*s*a[0]+2*s*t*u+t*t*b[0],s*s*a[1]+2*s*t*v+t*t*b[1]])
   }
  }
  result.push(points[last])
  return result
 }
 return {legal,nearest,sweep,advance,route}
}

// Shared by keyboard, touch and auto-drive. Velocity is in village units/s.
export function drive(network,p,v,route,x,z,speed,dt,heading){
 const startX=p.x,startZ=p.z
 if(route.length){
  // Preview the next bend and stop. Limit speed by the distance available
  // to brake, then ramp up again once the van clears the bend.
  let target=speed,length=0,u=p.x,w=p.z
  for(let i=0;i<route.length;i++){
   const [a,b]=route[i]
   length+=Math.hypot(a-u,b-w)
   const corner=i===route.length-1?0:3.2
   target=Math.min(target,Math.sqrt(corner**2+2*15*length))
   u=a;w=b
  }
  const rate=Math.min(target,Math.hypot(v.x,v.y)+dt*18)
  let remaining=dt*rate
  while(remaining>1e-8&&route.length){
   const [a,b]=route[0],dx=a-p.x,dz=b-p.z,d=Math.hypot(dx,dz)
   if(d<1e-7){route.shift();continue}
   const t=Math.min(1,remaining/d)
   const f=network.advance(p,dx*t,dz*t,false)
   if(f<1-1e-7){route.length=0;break}
   remaining-=d
   if(t===1)route.shift()
  }
  v.x=route.length?(p.x-startX)/dt:0
  v.y=route.length?(p.z-startZ)/dt:0
 }else{
  const mag=Math.max(1,Math.hypot(x,z))
  const response=x*v.x+z*v.y<0?15:!x&&!z?10:9
  const k=1-Math.exp(-dt*response)
  v.x+=(x/mag*speed-v.x)*k;v.y+=(z/mag*speed-v.y)*k
  if(Math.hypot(v.x,v.y)<.025)v.x=v.y=0
  const dx=v.x*dt,dz=v.y*dt
  network.advance(p,dx,dz)
  if(Math.abs(p.x-startX-dx)>1e-7)v.x=0
  if(Math.abs(p.z-startZ-dz)>1e-7)v.y=0
 }
 const dx=p.x-startX,dz=p.z-startZ
 return Math.hypot(dx,dz)>.00001?Math.atan2(dx,dz):heading
}

