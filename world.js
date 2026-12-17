import {createClimate} from './climate.js'
import {drive} from './roads.js'
import {createWalk} from './walk.js'
import * as T from 'three'
import {traveler} from './pedestrian.js'
import {makeVillage,stops} from './village.js'

export function createWorld(canvas,quality,motion,artwork,titles,go,inspect,zone=()=>{}){
 const renderer=new T.WebGLRenderer({canvas,antialias:true})
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(27,innerWidth/innerHeight,.1,145)
 scene.background=new T.Color(0xabc8be)
 const haze=new T.FogExp2(0xa3bab2,.009);scene.fog=haze
 const sun=new T.DirectionalLight(0xffe3b8,1.54)
 sun.castShadow=true;sun.position.set(-17,33,13);sun.target.position.z=-5
 Object.assign(sun.shadow.camera,{left:-27,right:27,top:26,bottom:-26,near:1,far:80})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.039;sun.shadow.bias=-.00028
 const climate=createClimate(),env=climate.state
 const sky=new T.HemisphereLight(0xddf2ff,0xa2af91,1.66)
 scene.add(sun,sun.target,sky)
 let repaint=true,wasInside=false
 const {van,roads,meshes,obstacles,sign,chassis,animate,exhibits}=makeVillage(scene,quality)
 const ray=new T.Raycaster()
 const walk=createWalk({canvas,renderer,scene,camera,van,meshes,sign,exhibits,motion,wake,go,inspect,env,zone})
 const $=s=>document.querySelector(s),input=new Set()
 const actor=traveler(scene,van),ride=$('#ride'),parking=$('#parking')
 const axis=new T.Vector3(0,1,0),previous=new T.Vector3()
 let settling=false,position=van.position,foot=false,swap=null,arrival=0,blend=0
 const velocity=new T.Vector2(),focus=new T.Vector3(0,.65,-.68),goal=focus.clone(),tmp=new T.Vector3()
 const home=new T.Vector3(0,0,0),ground=new T.Plane(new T.Vector3(0,1,0),0)
 const clamp=T.MathUtils.clamp,near=$('#near'),dot=$('#dot'),stick=$('#stick')
 let page=0,item=0,disposed=false,raf=0,last=0,drag=null,heading=-.58,range=14,pitch=.69,route=[],loading=false
 let pinList=[],aimX=0,aimY=0,yaw=0,timer=0,hoverPrint=-1,slowFrames=0
 let nearId=0,hover=0,joyX=0,joyZ=0,scale=1,first=true
 van.rotation.y=heading
 const isFree=()=>page===0||page===7
 const mobile=()=>innerWidth<=800||innerWidth<=innerHeight
 const labels=['Home','About','Skills','Projects','Experience','Education','Contact']
 const destination=i=>i?[stops[i][0],stops[i][1]+3.76]:[0,0]
 const marker=new T.Mesh(new T.RingGeometry(.29,.37,32),new T.MeshBasicMaterial({color:0xfff8da,side:T.DoubleSide}))
 marker.rotation.x=-Math.PI/2;scene.add(marker)
 const map=$('#minimap')
 map.querySelectorAll('[data-route]').forEach(el=>{
  const [x,z]=destination(+el.dataset.route)
  el.style.left=(50+x*2.52)+'%';el.style.top=(50+(z+5.5)*2.47)+'%'
 })
 function blockedOnFoot(x,z){
  const margin=.26
  const dx=x-van.position.x,dz=z-van.position.z,c=Math.cos(van.rotation.y),s=Math.sin(van.rotation.y)
  if(Math.abs(dx*c-dz*s)<.84&&Math.abs(dx*s+dz*c)<1.22)return true
  if(Math.abs(x)>16.54||z< -23.52||z>12.54)return true
  return obstacles.some(([u,v,w,h])=>Math.abs(x-u)<w+margin&&Math.abs(z-v)<h+margin)
 }
 // Breadth-first routing on a half-unit grid keeps tap targets reachable around buildings.
 function walkingPath(x,z){
  const start=[Math.round(position.x*2),Math.round(position.z*2)],q=[start],parents=new Map([[start.join(),null]])
  let best=start,score=Infinity
  for(let i=0;i<q.length;i++){
   const [a,b]=q[i],d=(a/2-x)**2+(b/2-z)**2
   if(d<score){score=d;best=q[i]}
   if(score<.126)break
   for(const [u,v] of [[a+1,b],[a-1,b],[a,b+1],[a,b-1]]){
    const key=u+','+v
    if(!parents.has(key)&&!blockedOnFoot(u/2,v/2)){q.push([u,v]);parents.set(key,q[i])}
   }
  }
  const result=[]
  for(let p=best;p&&p!==start;p=parents.get(p.join())){
   const [a,b]=p,prev=parents.get(p.join())
   if(p===best||a-prev[0]!==result.dx||b-prev[1]!==result.dz)result.unshift([a/2,b/2])
   result.dx=a-prev[0];result.dz=b-prev[1]
  }
  return result
 }
 function begin(){
  if(page===0)go(7)
 }
 function driveTo(x,z,target=0){
  if(swap||walk.active)return
  begin();arrival=target;route=foot?walkingPath(x,z):roads.route(position,x,z);velocity.set(0,0);wake()
 }
 function approach(i){
  if(!foot||!i||i>6)return false
  driveTo(stops[i][0],stops[i][1]+2.6,i)
  return true
 }
 function updateRide(){
  const label=swap?(swap.out?'Getting out…':'Getting in…'):!foot?'Get out':arrival===-1?'Cancel return':position.distanceTo(van.position)<2.1?'Get in':'Return to jeep'
  if(ride.lastElementChild.textContent!==label)ride.lastElementChild.textContent=label
  ride.disabled=!!swap
  const mode=swap?'switching':foot?'walking':'driving'
  if(document.body.dataset.mode!==mode)document.body.dataset.mode=mode
  parking.hidden=!foot
 }
 function switchRide(atVan=false){
  if(swap||walk.active||!isFree())return
  begin()
  const cancel=arrival===-1
  stop()
  if(cancel){wake();return}
  const out=!foot
  const local=(x,z)=>new T.Vector3(x,0,z).applyAxisAngle(axis,van.rotation.y).add(van.position)
  let landing=position.clone()
  // Prefer a clear door, with room to walk around a bumper if parked in a corner.
  const choices=[]
  for(const z of [.08,-.52,1.35,-1.4])for(const x of [1.41,-1.41,1,-1,0]){
   const p=local(x,z)
   if(!blockedOnFoot(p.x,p.z))choices.push(p)
  }
  if(foot&&!atVan){
   choices.sort((a,b)=>a.distanceTo(position)-b.distanceTo(position))
   const door=choices.find(p=>{
    const v=p.clone().sub(van.position).applyAxisAngle(axis,-van.rotation.y)
    return Math.abs(v.z)<.6&&Math.abs(v.x)>1.1
   })||choices[0]||van.position
   if(door.distanceTo(position)>.7){driveTo(door.x,door.z,-1);return}
  }
  if(out){
   landing=choices[0]
   if(!landing)return
   parking.style.left=(50+position.x*2.52)+'%'
   parking.style.top=(50+(position.z+5.5)*2.47)+'%'
  }
  const side=landing.clone().sub(van.position).applyAxisAngle(axis,-van.rotation.y).x<0?-1:1
  swap={out,side,landing,seat:local(side*.38,.19),start:performance.now()}
  foot=true;position=actor.root.position;actor.root.visible=true
  heading=van.rotation.y+side*(out?1:-1)*Math.PI/2
  actor.root.rotation.y=heading
  nearId=0;near.hidden=true;updateRide();wake()
 }
 function transfer(t){
  const {out,side,landing,seat,start}=swap
  const u=motion.matches?1:clamp((t-start)/980,0,1)
  const a=out?u:1-u
  blend=T.MathUtils.smoothstep(a,0,1)
  const progress=T.MathUtils.smoothstep(a,.14,.87)
  actor.door(side,Math.sin(a*Math.PI)*1.32)
  actor.root.scale.setScalar(.56+.44*progress)
  position.lerpVectors(seat,landing,progress)
  if(u===1){
   swap=null;foot=out;actor.root.visible=foot
   if(!foot){position=van.position;heading=van.rotation.y}
   $('.driving b').textContent=foot?'Walk':'Drive'
  }
 }
 function proximity(){
  const i=stops.findIndex((s,i)=>s&&Math.hypot(position.x-s[0],position.z-s[1]-3.45)<(foot?2.05:2.9))
  nearId=i>0&&!route.length?i:0
  near.hidden=!nearId||!isFree()
  if(nearId&&+near.dataset.go!==nearId){near.textContent='Enter '+labels[nearId]+'  ↵';near.dataset.go=nearId}
 }
 function move(dt,t){
  previous.copy(position)
  actor.root.visible=foot
  if(swap)transfer(t)
  else travel(dt)
  if(foot)actor.step(!swap&&!velocity.length()&&!route.length?0:position.distanceTo(previous),!motion.matches)
  dot.style.left=(50+position.x*2.52)+'%';dot.style.top=(50+(position.z+5.5)*2.47)+'%'
  if(walk.active)return
  if(!swap)proximity()
  updateRide()
  if(!route.length&&arrival){
   const target=arrival
   arrival=0
   if(target===-1&&position.distanceTo(van.position)<2.1)switchRide(true)
   if(target>0&&nearId===target)go(target)
   updateRide()
  }
 }
 function travel(dt){
  const key=(a,b)=>Number(input.has(a)||input.has(b))
  let x=key('d','arrowright')-key('a','arrowleft')+joyX,z=key('s','arrowdown')-key('w','arrowup')+joyZ
  const speed=foot?(input.has('shift')||arrival===-1?4.8:3.15):input.has('shift')?9:5.9
  if(x||z){route=[];arrival=0}
  if(!foot){
   heading=drive(roads,position,velocity,route,x,z,speed,dt,heading)
  }else if(route.length){
   const [a,b]=route[0],dx=a-position.x,dz=b-position.z,d=Math.hypot(dx,dz)
   const t=Math.min(1,dt*speed/(d||1))
   position.x+=dx*t;position.z+=dz*t
   if(d>.002)heading=Math.atan2(dx,dz)
   if(t===1)route.shift()
  }else{
   const mag=Math.max(1,Math.hypot(x,z)),k=1-Math.exp(-dt*14)
   velocity.x+=(x/mag*speed-velocity.x)*k;velocity.y+=(z/mag*speed-velocity.y)*k
   if(velocity.length()<.025)velocity.set(0,0)
   if(x||z)heading=Math.atan2(x,z)
   const a=position.x+velocity.x*dt,b=position.z+velocity.y*dt
   if(!blockedOnFoot(a,position.z))position.x=a
   if(!blockedOnFoot(position.x,b))position.z=b
  }
  const mover=foot?actor.root:van,turn=heading-mover.rotation.y
  mover.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(motion.matches?1:1-Math.exp(-dt*13))
  if(!foot)settling=chassis.animate(dt,position.distanceTo(previous),Math.atan2(Math.sin(turn),Math.cos(turn)),motion.matches)
  if(foot&&z<0&&nearId){
   const [u,v]=stops[nearId]
   if(Math.abs(position.x-u)<.8&&position.z-v<2.42)go(nearId)
  }
 }
 function wake(){if(!raf&&!disposed&&!document.hidden)raf=requestAnimationFrame(frame)}
 function resize(){
  renderer.setPixelRatio(Math.min(devicePixelRatio,{Low:1,Medium:1.35,High:1.7}[quality]))
  renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)
  const size={Low:1024,Medium:2048,High:3072}[quality]
  if(sun.shadow.mapSize.x!==size){
   sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(size,size)
  }
  renderer.shadowMap.needsUpdate=true;first=true;wake()
 }
 function project(x,y,z){
  tmp.set(x,y,z).project(camera)
  return [(tmp.x+1)*innerWidth/2,(1-tmp.y)*innerHeight/2]
 }
 function pins(){
  for(const el of pinList){
   const i=+el.dataset.go,[x,z]=stops[i],[u,v]=project(x,i===2||i===5?3.62:3.14,z+2.57)
   const visible=!(u>innerWidth-220&&v>innerHeight-196)&&!(u<220&&v>innerHeight-144)&&u>(i===4?69:49)&&u<innerWidth-51&&v>92&&v<innerHeight-85&&!(page===0&&v>innerHeight*.73&&Math.abs(u-innerWidth/2)<300)
   el.hidden=!visible
   if(visible){el.style.left=u+'px';el.style.top=v+'px';el.classList.toggle('over',hover===i||nearId===i)}
  }
 }
 function frame(t){
  raf=0;clearTimeout(timer);if(document.hidden||disposed)return
  const dt=clamp((t-last)/1000,.001,.05),k=first||motion.matches?1:1-Math.exp(-dt*9)
  last=t;first=false
  const changing=climate.tick(t,motion.matches)
  if(changing)repaint=true
  if(repaint){
   scene.background.copy(env.sky);haze.color.copy(env.sky)
   sun.color.copy(env.sun);sun.intensity=env.direct
   sky.color.copy(env.air);sky.intensity=env.diffuse
   if(changing&&!motion.matches)wake()
  }
  if(walk.active){
   animate(t,!motion.matches,walk.anchor,env,repaint)
   repaint=false;wasInside=true
   walk.frame(t,dt)
   if(!raf&&!motion.matches&&walk.active)timer=setTimeout(wake,walk.outdoorVisible?(quality==='Low'?54:32):110)
   return
  }
  if(wasInside){wasInside=false;repaint=true}
  const ar=innerWidth/innerHeight,small=mobile()
  if(isFree())move(dt,t)
  if(walk.active)return
  const exploring=page===7,free=isFree()
  let height=page===0?Math.max(15,12/ar):exploring?Math.max(12,10.6/ar)*scale:Math.max(10,8/ar)
  height=T.MathUtils.lerp(height,Math.max(6.7,5.3/ar)*scale,blend)
  let tilt=page===0?.59:free?.71-blend*.1:.52
  const targetYaw=motion.matches?0:free?aimX*.14:(page===3?(item-1)*.11:Math.sign(stops[page][0])*.28)+aimX*.084
  yaw+=(targetYaw-yaw)*k;tilt+=motion.matches?0:aimY*.07
  if(free){
   goal.set(position.x,page===0?2.55:.65+.22*blend,position.z-(exploring?1-.55*blend:.68))
   if(page===0&&small)goal.z=.12
  }else{
   const [x,z]=stops[page]
   if(page===3){
    height=small?6.4/ar:11.4/ar
    tilt=.55+(motion.matches?0:aimY*.038)
    goal.set(x+(item-1)*.075,3.54,z+3.74)
   }else goal.set(x,1.55,z+.5)
   if(small)goal.z+=height*(page===3?.298:.235)/Math.sin(tilt)
   else {goal.x-=height*ar*.214*Math.cos(yaw);goal.z+=height*ar*.214*Math.sin(yaw)}
  }
  focus.lerp(goal,k);range+=(height-range)*k;pitch+=(tilt-pitch)*k
  const distance=range*2.32
  camera.aspect=ar;camera.fov=T.MathUtils.radToDeg(2*Math.atan(range/(distance*2)))
  camera.position.set(Math.sin(yaw)*Math.cos(pitch)*distance,Math.sin(pitch)*distance,Math.cos(yaw)*Math.cos(pitch)*distance).add(focus)
  haze.density=env.haze/distance
  camera.lookAt(focus);camera.updateProjectionMatrix();camera.updateMatrixWorld()
  let delta=Math.abs(yaw-targetYaw)+focus.distanceTo(goal)+Math.abs(range-height)+Math.abs(pitch-tilt)
  // Fade foreground obstructions while the van passes behind them.
  for(let i=1;i<=6;i++){
   const m=meshes[i],behind=free&&Math.abs(position.x-m.position.x)<3.1&&position.z<m.position.z-1&&position.z>m.position.z-10
   if(!m.material.userData.unique){m.material=m.material.clone();m.material.userData.unique=true;m.material.emissiveIntensity=0}
   const glow=free&&i===hover?.18:0
   m.material.emissive.setHex(0xffb253)
   m.material.emissiveIntensity+=(glow-m.material.emissiveIntensity)*k
   delta+=Math.abs(glow-m.material.emissiveIntensity)
   m.material.transparent=behind;m.material.opacity=behind?.19:1;m.material.depthWrite=!behind
  }
  sign.visible=free&&(position.z> -1.9||Math.abs(position.x)>5.7||position.z< -13)
  marker.visible=free&&route.length>0
  if(marker.visible){const [x,z]=route.at(-1);marker.position.set(x,.08,z)}
  const idle=!motion.matches&&free
  animate(t,idle,position,env,repaint);repaint=false
  if(free)pins()
  renderer.render(scene,camera)
  if(velocity.length()||route.length||idle&&performance.now()-t>80){
   slowFrames=dt>.029?slowFrames+1:Math.max(0,slowFrames-1)
   if(slowFrames>14&&renderer.getPixelRatio()>.78){
    renderer.setPixelRatio(Math.max(.76,renderer.getPixelRatio()*.8));slowFrames=0;wake()
   }
  }
  if(swap||settling||delta>.001||free&&(velocity.length()||route.length||input.size>Number(input.has("shift"))||joyX||joyZ||Math.abs(Math.sin((heading-(foot?actor.root:van).rotation.y)/2))>.002))wake();else if(idle)timer=setTimeout(wake,quality==="Low"?52:28)
 }
 function cast(e){
  ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera)
  const hit=ray.intersectObjects(meshes.slice(1),false)[0]
  if(foot&&(ray.intersectObject(van,true)[0]?.distance??Infinity)<(hit?.distance??Infinity))return {ride:true}
  return hit?.object.userData
 }
 function reset(){
  if(swap)transfer(Infinity)
  foot=false;position=van.position;actor.root.visible=false;blend=0;$('.driving b').textContent='Drive'
  position.copy(home);heading=-.58;van.rotation.y=heading;scale=1;stop();wake()
 }
 function stop(){
  chassis.park();settling=false
  arrival=0;input.clear();velocity.set(0,0);route=[];drag=null;joyX=joyZ=0;stick.hidden=true
 }
 function keydown(e){
  if(swap||walk.active||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('form')||!isFree())return
  const key=e.key.toLowerCase()
  if(['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown','shift'].includes(key)){
   e.preventDefault();if(key!=='shift')begin();input.add(key);wake()
  }else if(key==='f'){e.preventDefault();if(!e.repeat)switchRide()}
  else if(key==='r')reset()
  else if((key==='e'||key==='enter'&&!e.target.closest('button,a'))&&nearId){e.preventDefault();go(nearId)}
 }
 function keyup(e){input.delete(e.key.toLowerCase());wake()}
 function pointerDown(e){
  if(swap||walk.active||!isFree()||e.button!==0||drag)return
  drag={x:e.clientX,y:e.clientY,id:e.pointerId,moved:false};canvas.setPointerCapture(e.pointerId)
 }
 function pointerMove(e){
  if(walk.active)return
  if(!drag&&!motion.matches&&e.pointerType==='mouse'){
   aimX=e.clientX/innerWidth-.5;aimY=e.clientY/innerHeight-.5;wake()
  }
  if(drag&&drag.id===e.pointerId&&isFree()){
   const dx=e.clientX-drag.x,dz=e.clientY-drag.y,d=Math.hypot(dx,dz)
   if(d>6||drag.moved){
    begin();drag.moved=true;joyX=dx/Math.max(48,d);joyZ=dz/Math.max(48,d)
    stick.hidden=false;stick.style.left=drag.x+'px';stick.style.top=drag.y+'px'
    stick.firstElementChild.style.transform='translate('+joyX*31+'px,'+joyZ*31+'px)';wake()
   }
  }else if(!drag&&(isFree()||page===3)){
   const hit=cast(e);hover=hit?.page||0;hoverPrint=hit?.project??-1;canvas.style.cursor=hit?'pointer':isFree()?'crosshair':'auto';wake()
  }
 }
 function leave(){aimX=aimY=hover=0;hoverPrint=-1;wake()}
 function release(){drag=null;joyX=joyZ=0;stick.hidden=true;wake()}
 function pointerUp(e){
  if(!drag||drag.id!==e.pointerId)return
  if(!drag.moved){
   const hit=cast(e)
   if(isFree()){
    if(hit?.ride)switchRide()
    else if(hit?.page){if(!approach(hit.page))go(hit.page)}
    else if(ray.ray.intersectPlane(ground,tmp))driveTo(tmp.x,tmp.z)
   }
  }
  release()
 }
 function mapClick(e){
  const b=e.target.closest('[data-route]')
  if(b)driveTo(...destination(+b.dataset.route))
 }
 function wheel(e){
  if(walk.active||!isFree())return
  e.preventDefault();begin();scale=clamp(scale+e.deltaY*.001,.7,1.75);wake()
 }
 function visibility(){if(document.hidden){cancelAnimationFrame(raf);raf=0;stop();walk.clearControls()}else wake()}
 function pinHover(e){if(isFree()&&e.target.closest('.pin')){hover=+e.target.closest('.pin').dataset.go;wake()}}
 const events=[[ride,"click",()=>switchRide()],[$('#pins'),'pointerover',pinHover],[$('#pins'),'pointerleave',leave],[window,'keydown',keydown],[window,'keyup',keyup],[window,'blur',stop],[document,'visibilitychange',visibility],[window,'resize',resize],[map,'click',mapClick],[canvas,'pointerdown',pointerDown],[canvas,'pointermove',pointerMove],[canvas,'pointerleave',leave],[canvas,'pointerup',pointerUp],[canvas,'pointercancel',release],[canvas,'lostpointercapture',release],[canvas,'wheel',wheel],[$('#reset'),'click',reset]]
 for(const [el,event,fn] of events)el.addEventListener(event,fn)
 resize()
 return {
  environment(a,b){climate.select(a,b);wake()},
  approach,change(i,j,q,detail){
   if(i!==page&&swap)transfer(Infinity)
   if(q!==quality){quality=q;resize()}
   if(i!==page&&i!==7)stop()
   if(i===0&&page!==0)reset()
   if(page!==i){aimX=aimY=hover=0;hoverPrint=-1}page=i;item=j;near.hidden=true;pinList=Array.from(document.querySelectorAll('.pin'))
   if(!isFree()){
    actor.root.visible=false;sign.visible=false;marker.visible=false
    for(const m of meshes.slice(1)){
     m.material.transparent=false;m.material.opacity=1;m.material.depthWrite=true
     m.material.emissiveIntensity=0
    }
    walk.open(i,q);walk.show(detail,j)
   }else if(walk.active)walk.close()
   wake()
  },
  dispose(){
   disposed=true;walk.dispose();clearTimeout(timer);cancelAnimationFrame(raf)
   for(const [el,event,fn] of events)el.removeEventListener(event,fn)
   scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose();if(o.isInstancedMesh)o.dispose()})
   sun.shadow.dispose();renderer.dispose()
  }
 }
}



