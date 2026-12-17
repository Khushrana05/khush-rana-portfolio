import {veranda} from './shelter.js'
import {traveler} from './pedestrian.js'
import {levels} from './forest.js'
import * as T from 'three'
import {makeRoom,disposeRoom,names} from './rooms.js'
import {stops} from './village.js'

export function createWalk({canvas,renderer,scene,camera,van,meshes,sign,exhibits,motion,wake,go,inspect,env,zone}){
 const $=s=>document.querySelector(s),clamp=T.MathUtils.clamp
 const cam=new T.PerspectiveCamera(64,1,.035,40),ray=new T.Raycaster(),tmp=new T.Vector3(),floor=new T.Plane(new T.Vector3(0,1,0),0)
 const hud=$('#inside'),pins=$('#objects'),pad=$('#pad'),keys=new Set()
 const eye=new T.Vector3(),start=new T.Vector3(),startQ=new T.Quaternion(),aim=new T.Quaternion()
 const exitFrom=new T.Vector3(),exitRotation=new T.Quaternion(),exitTarget=new T.Quaternion()
 const deck=veranda(),anchor=new T.Vector3(),previousEye=new T.Vector3()
 scene.add(deck);deck.visible=false
 let person,third=false,visibleOutside=false
 const exterior=[van,sign,...meshes.slice(1)]
 const perspective=$('#perspective')
 function togglePerspective(){
  if(!isInside())return
  third=!third;perspective.setAttribute('aria-pressed',third)
  perspective.textContent=third?'First person':'Third person';wake()
 }
 function releaseRoom(){
  room.windows.dispose();disposeRoom(room.scene)
 }
 function paintRoom(t){
  const saved=exterior.map(m=>m.visible)
  const portalVisible=doorway?.visible
  if(doorway)doorway.visible=false
  van.visible=true;sign.visible=true
  for(let j=1;j<=6;j++)meshes[j].visible=j!==id
  deck.visible=true
  try{
   visibleOutside=room.windows.render(renderer,scene,cam,stops[id],levels[id],t,env,motion.matches)
  }finally{
   deck.visible=false
   if(doorway)doorway.visible=portalVisible
   exterior.forEach((m,i)=>m.visible=saved[i])
  }
  renderer.render(room.scene,cam)
 }
 let queued=0,returnYaw=0,returnTilt=0
 let id=0,room,phase='town',since=0,mode='Medium',detail=false,drag,padId,dx=0,dz=0,yaw=0,tilt=0,dest,selected=-1
 let buttons=[],doorway,rt,baseFov=27,entryX=0,entryZ=0,desiredYaw=0,desiredTilt=0,nearest=-1,clickSpot=-1,exitTimer=0
 const ease=v=>v*v*(3-2*v)
 const frac=(t,a,b)=>ease(clamp((t-a)/(b-a),0,1))
 function isInside(){return phase==='walk'&&!detail}
 function pose(){
  cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<.8?84:65;cam.updateProjectionMatrix()
  cam.rotation.order='YXZ';cam.rotation.set(tilt,yaw,0,'YXZ');cam.updateMatrixWorld()
 }
 function clearControls(){
  keys.clear();drag=null;padId=null;dx=dz=0;dest=null
  pad.firstElementChild.style.transform=''
 }
 function door(){
  const [x,z]=stops[id]
  doorway=new T.Group();doorway.position.set(x,1.11+levels[id],z+1.976);scene.add(doorway)
  const w=canvas.width,h=canvas.height
  rt=new T.WebGLRenderTarget(w,h)
  renderer.shadowMap.needsUpdate=true
  renderer.setRenderTarget(rt);paintRoom(performance.now());renderer.setRenderTarget(null)
  const portal=new T.Mesh(new T.PlaneGeometry(1.174,2.063),new T.ShaderMaterial({
   uniforms:{view:{value:rt.texture},size:{value:new T.Vector2(w,h)}},
   vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform sampler2D view;uniform vec2 size;
   void main(){gl_FragColor=texture2D(view,gl_FragCoord.xy/size);
   #include <colorspace_fragment>
   }`
  }))
  doorway.add(portal)
  const pivot=new T.Group();pivot.position.set(-.59,0,.018);doorway.add(pivot)
  for(const [color,a,b,c,W,H,D] of [[0x24473e,.59,0,.028,1.18,2.066,.054],[0xf6d096,.59,.317,.064,.874,.938,.032],[0x4a6966,.59,.317,.092,.778,.832,.03],[0xd59a42,1.031,-.218,.107,.079,.184,.125]]){
   const panel=new T.Mesh(new T.BoxGeometry(W,H,D),new T.MeshLambertMaterial({color}))
   panel.position.set(a,b,c);pivot.add(panel)
  }
  doorway.userData.pivot=pivot
 }
 function destroyDoor(){
  if(!doorway)return
  scene.remove(doorway);disposeRoom(doorway);rt.dispose();doorway=null
 }
 function lock(yes){
  document.body.classList.toggle('crossing',yes)
  hud.hidden=yes||!id
 }
 function open(i,q){
  mode=q
  if(i===id&&phase!=='out')return
  if(room&&!motion.matches&&phase!=='in'){
   close();queued=i;return
  }
  const switching=!!room
  if(switching){destroyDoor();releaseRoom()}
  else {start.copy(camera.position);startQ.copy(camera.quaternion);baseFov=camera.fov}
  clearControls();id=i;detail=false;selected=nearest=-1;exitTimer=0
  document.body.classList.add('interior')
  room=makeRoom(i,exhibits,q)
  person=traveler(room.scene);anchor.cabin=id;anchor.set(stops[i][0],0,stops[i][1]);deck.position.copy(anchor);deck.position.y=levels[i]
  eye.set(0,1.68,4.54);previousEye.copy(eye);yaw=desiredYaw=0;tilt=desiredTilt=-.065
  cam.position.set(0,1.68,5.54);pose()
  buttons=room.spots.map((s,j)=>{
   const b=document.createElement('button');b.className='objectTag';b.dataset.spot=j
   b.innerHTML='<i>+</i>'+s.label;b.onclick=()=>interact(j);return b
  })
  pins.replaceChildren(...buttons)
  $('#roomTitle').textContent=names[i];$('#insideAction').textContent=['','Read profile','Browse skills','View projects','View experience','View education','Contact me'][i]
  const [x,z]=stops[id];entryX=x;entryZ=z+1.976
  if(switching){
   camera.position.set(x,5,z+9);camera.lookAt(x,1.4,z+1.9);camera.updateMatrixWorld()
  }
  approachStart.copy(camera.position);approachQ.copy(camera.quaternion)
  if(!motion.matches)door()
  phase='in';since=performance.now();lock(true);wake()
 }
 const approachStart=new T.Vector3(),approachQ=new T.Quaternion()
 function close(){
  queued=0; if(!id||phase==='out')return
  person.root.visible=false
  exitFrom.copy(cam.position);exitRotation.copy(cam.quaternion)
  clearControls();detail=false;phase='out';since=performance.now();lock(true)
  cam.position.set(0,1.68,5.54);yaw=tilt=0;tilt=-.065;pose()
  exitTarget.copy(cam.quaternion);if(!motion.matches&&!doorway)door()
  wake()
 }
 function finishExit(){
  destroyDoor();releaseRoom();zone(0,0);room=null;id=0;phase='town'
  van.visible=true;camera.position.copy(start);camera.quaternion.copy(startQ);camera.fov=baseFov;camera.updateProjectionMatrix()
  meshes.slice(1).forEach(m=>m.visible=true)
  renderer.shadowMap.needsUpdate=true;document.body.classList.remove('interior');lock(false)
  pins.replaceChildren()
  if(queued){const next=queued;queued=0;open(next,mode)}
  wake()
 }
 function fly(t){
  const entering=phase==='in'
  const duration=entering?1720:1580
  const progress=motion.matches?1:clamp((t-since)/duration,0,1)
  if(!entering&&progress<.36){
   zone(1,frac(progress,0,.36))
   const n=frac(progress,0,.36)
   cam.position.copy(exitFrom).lerp(tmp.set(0,1.68,5.54),n)
   cam.quaternion.slerpQuaternions(exitRotation,exitTarget,n)
   paintRoom(t);wake();return
  }
  const u=entering?progress:(progress-.36)/.64
  const v=entering?u:1-u
  if(u>=1){
   if(!entering){finishExit();return}
   destroyDoor();phase='walk';cam.position.copy(eye);lock(false);renderer.shadowMap.needsUpdate=true
   frame(t,.017);return
  }
  zone(frac(v,.62,.89),1)
  if(v>.818){
   cam.position.set(0,1.68,5.54-(entering?frac(v,.818,1):0));pose()
   paintRoom(t)
  }else{
   if(v>.38&&doorway){renderer.setRenderTarget(rt);paintRoom(t);renderer.setRenderTarget(null)}
   van.visible=false
   const from=entering?approachStart:start
   const f=frac(v,0,.558),push=frac(v,.516,.82)
   const offset=entering?approachQ:startQ
   tmp.set(entryX,1.136+levels[id],entryZ+2.52);camera.position.lerpVectors(from,tmp,f)
   camera.position.y+=Math.sin(Math.PI*f)*Math.min(2.3,from.distanceTo(tmp)*.14)
   camera.position.z-=push*2.451
   camera.quaternion.slerpQuaternions(offset,aim.identity(),f)
   camera.aspect=innerWidth/innerHeight;camera.fov=T.MathUtils.lerp(baseFov,cam.fov,frac(v,.18,.789));camera.near=.022;camera.updateProjectionMatrix()
   doorway.userData.pivot.rotation.y=-1.68*frac(v,.391,.682)
   for(let j=1;j<=6;j++)meshes[j].visible=j===id||v<.34
   renderer.render(scene,camera)
  }
  wake()
 }
 function interact(j){
  if(!isInside())return
  const s=room.spots[j]
  if(!s)return
  if(s.n<0)return go(7)
  if(id===1&&j!==0)return go(j===1?5:2)
  inspect(s.n)
 }
 function show(open,n){
  if(open&&!detail){returnYaw=yaw;returnTilt=tilt}
  if(!open&&detail){desiredYaw=returnYaw;desiredTilt=returnTilt}
  detail=open;clearControls();hud.hidden=open||phase!=='walk'
  selected=open?room?.spots.findIndex(s=>s.n===n):-1
  if(selected>=0){
   const s=room.spots[selected]
   desiredYaw=Math.atan2(eye.x-s.x,eye.z-s.z)
   desiredTilt=-.11
  }
  wake()
 }
 function allowed(x,z){
  return Math.abs(x)<5.55&&Math.abs(z)<5.53&&!room.walls.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)
 }
 function frame(t,dt){
  deck.children[0].material.roughness=.8-.61*env.wet
  if(room&&env){
   room.key.color.copy(env.sun)
   room.key.intensity=.85+.61*env.direct+(env.flash||0)*.68
   room.glow.intensity=3.5*env.cozy
  }
  if(phase!=='walk'){fly(t);return}
  const k=motion.matches?1:1-Math.exp(-dt*9)
  if(!detail){
   const key=(a,b)=>Number(keys.has(a)||keys.has(b))
   const h=key('d','arrowright')-key('a','arrowleft')+dx,v=key('s','arrowdown')-key('w','arrowup')+dz
   const a=Number(keys.has('q'))-Number(keys.has('r'))
   desiredYaw+=a*dt*1.94
   const step=dt*3.42/Math.max(1,Math.hypot(h,v))
   let x=(h*Math.cos(yaw)+v*Math.sin(yaw))*step,z=(-h*Math.sin(yaw)+v*Math.cos(yaw))*step
   if(h||v)dest=null
   if(dest){
    const dist=Math.hypot(dest.x-eye.x,dest.z-eye.z),factor=Math.min(1,step/Math.max(.001,dist))
    x=(dest.x-eye.x)*factor;z=(dest.z-eye.z)*factor
    if(dist<.05)dest=null
   }
   const oldX=eye.x,oldZ=eye.z
   if(allowed(eye.x+x,eye.z))eye.x+=x
   if(allowed(eye.x,eye.z+z))eye.z+=z
   if(oldX===eye.x&&oldZ===eye.z)dest=null
   if(eye.z>5.28&&Math.abs(eye.x)<.94){go(7);return}
  }
  const angle=desiredYaw-yaw;yaw+=Math.atan2(Math.sin(angle),Math.cos(angle))*k;tilt+=(desiredTilt-tilt)*k
  const look=tmp.copy(eye)
  if(detail&&selected>=0){
   const s=room.spots[selected],small=innerWidth<=innerHeight
   look.set(s.x-(small?0:Math.min(1.58,cam.aspect*.82)),2.08,Math.min(5.38,s.z+(small?4.04:3.5)))
   yaw+=(0-yaw)*k;desiredYaw=0;desiredTilt=small?-.56:-.115
  }
  const distance=previousEye.distanceTo(eye)
  previousEye.copy(eye)
  if(third&&!detail){
   // Retract the chase camera near furniture, windows and the ceiling.
   const sx=Math.sin(yaw),sz=Math.cos(yaw)
   let depth=0
   for(let d=.1;d<2.85;d+=.1){
    if(!allowed(eye.x+sx*d,eye.z+sz*d))break
    depth=d
   }
   look.set(eye.x+sx*depth,eye.y+.34*depth,eye.z+sz*depth)
  }
  cam.position.lerp(look,k)
  person.root.visible=third&&!detail&&cam.position.distanceTo(eye)>.72
  if(person.root.visible){
   person.root.position.set(eye.x,0,eye.z);person.root.rotation.y=yaw+Math.PI
   person.step(distance,!motion.matches)
  }
  pose()
  if(person.root.visible){cam.rotation.x-=.31;cam.updateMatrixWorld()}
  const doorDistance=Math.hypot(eye.x,eye.z-5.94)
  const windowDistance=Math.hypot(6-Math.abs(eye.x),Math.min(Math.abs(eye.z+2.76),Math.abs(eye.z-2.27)))
  zone(1,Math.max(1-frac(doorDistance,.4,4),.54*(1-frac(windowDistance,.55,3.6))))
  if(!detail){
   let best=Infinity;nearest=-1
   for(let j=0;j<buttons.length;j++){
    const s=room.spots[j],b=buttons[j],d=Math.hypot(s.x-eye.x,s.z-eye.z)
    tmp.set(s.x,s.y,s.z).project(cam)
    const x=(tmp.x+1)*innerWidth/2,y=(1-tmp.y)*innerHeight/2
    const active=tmp.z<1&&tmp.z>0&&x>55&&x<innerWidth-55&&y>77&&y<innerHeight-132
    b.hidden=!active
    if(active){b.style.left=x+'px';b.style.top=y+'px'}
    const score=d+.007*Math.abs(x-innerWidth/2)
    if((active||(d<1.85&&s.n>=0&&tmp.z>0&&tmp.z<1))&&score<best){nearest=j;best=score}
   }
   $('#roomPrompt').textContent=nearest<0?'Inspect':room.spots[nearest].label
  }
  paintRoom(t)
  if(keys.size||dx||dz||dest||Math.abs(Math.sin((desiredYaw-yaw)/2))>.0001||Math.abs(tilt-desiredTilt)>.0001||cam.position.distanceTo(look)>.0004)wake()
 }
 function key(e){
  if(!isInside()||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,textarea,select'))return
  const code=e.key.toLowerCase()
  if(code==='v'&&!e.repeat){togglePerspective();return}
  if(code==='e'||(code==='enter'&&!e.target.closest('button,a'))){e.preventDefault();interact(nearest)}
  if(['arrowleft','arrowright','arrowup','arrowdown','w','s','a','d','r','q'].includes(code)){e.preventDefault();keys.add(code);wake()}
 }
 function up(e){keys.delete(e.key.toLowerCase())}
 function down(e){if(!isInside()||drag)return;canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:desiredYaw,b:desiredTilt,moved:false}}
 function move(e){
  if(!isInside()||!drag||drag.id!==e.pointerId)return
  const x=e.clientX-drag.x,y=e.clientY-drag.y
  if(Math.hypot(x,y)>5)drag.moved=true
  desiredYaw=drag.a-x*.005;desiredTilt=clamp(drag.b-y*.004,-1.13,.89);wake()
 }
 function lift(e){
  if(!drag||e.pointerId!==drag.id)return
  const tap=!drag.moved;drag=null
  if(!tap||!isInside())return
  ray.setFromCamera(new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),cam)
  const hit=ray.intersectObjects(room.targets,false)[0]
  if(hit)return interact(hit.object.userData.station)
  if(ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,0,-1),5.73),tmp)&&Math.abs(tmp.x)<1&&tmp.y>0&&tmp.y<3&&tmp.distanceTo(eye)<6)return go(7)
  if(ray.ray.intersectPlane(floor,tmp)){
   dest={x:clamp(tmp.x,-5.4,5.4),z:clamp(tmp.z,-5.4,5.4)};wake()
  }
 }
 function joystick(e){
  if(e.type==='pointerdown'){padId=e.pointerId;pad.setPointerCapture(padId)}
  if(e.pointerId!==padId)return
  const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2
  const d=Math.max(33,Math.hypot(x,z));dx=x/d;dz=z/d
  pad.firstElementChild.style.transform='translate('+dx*30+'px,'+dz*30+'px)';wake()
 }
 const events=[[perspective,'click',togglePerspective],[window,'keydown',key],[window,'keyup',up],[window,'blur',clearControls],[canvas,'pointerdown',down],[canvas,'pointermove',move],[canvas,'pointerup',lift],[canvas,'lostpointercapture',()=>{drag=null}],[pad,'pointerdown',joystick],[pad,'pointermove',joystick],[pad,'lostpointercapture',()=>{padId=null;dx=dz=0;pad.firstElementChild.style.transform=''}],[$('#insideAction'),'click',()=>inspect(0)]]
 for(const [el,event,fn] of events)el.addEventListener(event,fn)
 return {open,close,frame,show,anchor,get outdoorVisible(){return visibleOutside},get active(){return phase!=='town'},get walking(){return isInside()},clearControls,
  dispose(){destroyDoor();if(room)releaseRoom();zone(0,0);for(const [el,event,fn] of events)el.removeEventListener(event,fn)}
 }
}
