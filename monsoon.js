import {seasonal} from './seasonal.js'
import {shelters,canopySky} from './shelter.js'
import * as T from 'three'
export function monsoon({scene,quality,lamps,drips,crowns,fern,rand,stream,stops,levels}){
 const covered=shelters(stops,levels),sky=canopySky(scene)
 const low=quality==='Low'
 const rgba=new Uint8Array(64*64*4)
 for(let i=0;i<4096;i++){
  const d=Math.hypot(i%64-31.5,Math.floor(i/64)-31.5)/32
  rgba.set([255,255,255,Math.floor(255*Math.max(0,1-d)**2.6)],i*4)
 }
 const glow=new T.DataTexture(rgba,64,64);glow.magFilter=T.LinearFilter;glow.needsUpdate=true
 const sprite=(x,y,z,w,h,c,opacity,add=false)=>{
  const m=new T.Sprite(new T.SpriteMaterial({color:c,map:glow,opacity,transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending}))
  m.position.set(x,y,z);m.scale.set(w,h,1);scene.add(m);return m
 }
 const lanterns=lamps.map(([x,y,z])=>sprite(x,y,z+.13,1.52,1.52,0xff971f,.85,true))
 const mist=Array.from({length:low?6:14},(_,i)=>sprite(rand()*38-19,1+rand()*4,rand()*31-24,12,4,0xc0ddd4,.22))
 const smoke=Array.from({length:5},()=>sprite(-10.36,5,-6.17,1.5,1.5,0xf2ebe0,.34))
 const light=new T.DirectionalLight(0xc2dafa,0);light.position.set(1,4,-3);scene.add(light)
 const rainCount=low?1250:2860
 const drops=Array.from({length:rainCount},()=>[rand()*36-18,rand()*14,rand()*26-13,8+rand()*6])
 // Keep a small near-field budget for visible eaves and balcony impacts.
 const near=low?74:162
 const lines=new T.BufferGeometry(),arr=new Float32Array((drops.length+drips.length+near*3)*6)
 const points=new T.BufferAttribute(arr,3).setUsage(T.DynamicDrawUsage)
 lines.setAttribute('position',points)
 const rain=new T.LineSegments(lines,new T.LineBasicMaterial({color:0xd0efec,transparent:true,opacity:.29,depthWrite:false}))
 scene.add(rain);rain.frustumCulled=false
 const obj=new T.Object3D()
 const batch=(n,g,c,opacity)=>{
  const m=new T.InstancedMesh(g,new T.MeshBasicMaterial({color:c,transparent:true,opacity,depthWrite:false,side:T.DoubleSide}),n)
  m.frustumCulled=false;scene.add(m);return m
 }
 const rings=batch(85,new T.RingGeometry(.9,1,14),0xe2f4e6,.46)
 const foam=batch(56,new T.IcosahedronGeometry(.044),0xe4fff8,.82)
 const flies=batch(36,new T.IcosahedronGeometry(.028),0xffec7b,.95)
 const wet=new T.InstancedMesh(new T.CircleGeometry(1,13),new T.MeshPhongMaterial({color:0x889b96,specular:0xbad8da,shininess:15,transparent:true,opacity:.48,depthWrite:false}),60)
 scene.add(wet)
 const pools=[]
 for(let j=0;j<60;j++){
  const x=rand()*31-15.5,z=(j%4-2)*11+rand()*2.8-1.4
  obj.position.set(x,.047,z);obj.rotation.set(-Math.PI/2,0,rand()*.5);obj.scale.set(.25+rand()*.57,.09+rand()*.19,1)
  obj.updateMatrix();wet.setMatrixAt(j,obj.matrix);pools.push([x,z])
 }
 function instance(m,j,x,y,z,s,h=s,d=s){
  obj.position.set(x,y,z);obj.scale.set(s,h,d);obj.updateMatrix();m.setMatrixAt(j,obj.matrix)
 }
 const impacts=batch(low?60:144,new T.RingGeometry(.76,1,9),0xe8ffff,.62)
 const hits=Array.from({length:impacts.count},(_,j)=>[j%2?1:-1,rand(),rand(),rand()])
 const effects=seasonal(scene,crowns,fern,low,rand,covered)
 let flashed=false,waterTime=0,lastTime=0
 return (ms,on,p,o,dirty)=>{
  if(dirty){
   effects.paint(o)
   for(const l of lanterns)l.material.opacity=o.lamp
   wet.visible=o.wet>.02;wet.material.opacity=.68*o.wet
   wet.material.color.copy(o.sky);wet.material.shininess=10+28*o.wet
   rings.visible=o.rain>.02;rings.material.opacity=.61*o.rain
   rain.material.opacity=.18+.21*o.rain
   foam.material.opacity=.36+.26*o.flow
   flies.material.opacity=Math.max(.08,.92-.24*o.rain-.63*o.frost)
  }
  const t=on?ms*.001:1
  effects.frame(t,p,o)
  waterTime+=Math.min(.12,Math.max(0,t-lastTime))*o.flow;lastTime=t
  light.intensity=on?o.storm*1.26*Math.max(0,1-Math.abs(t%13-7)*3):0
  o.flash=light.intensity;sky(o,t,p)
  if(light.intensity>0&&!flashed)window.dispatchEvent(new Event('distantstorm'))
  flashed=light.intensity>0
  crowns.position.x=o.wind*.061*Math.sin(t*.94);fern.position.x=o.wind*.031*Math.sin(t*2.3)
  rain.visible=on&&o.rain>.01
  if(rain.visible){
   let k=0
   const count=Math.min(rainCount,Math.ceil(rainCount*o.rain))
   for(let j=0;j<count;j++){
    const [a,b,c,s]=drops[j]
    const y=14-(b+t*s)%14
    const x=a+36*Math.round((p.x-a)/36)+y*.085,z=c+26*Math.round((p.z-c)/26)
    if(covered(x,y,z))continue
    arr[k++]=x;arr[k++]=y;arr[k++]=z;arr[k++]=x+.021;arr[k++]=y+.247;arr[k++]=z
   }
   for(const [x,h,z] of drips){
    const y=h*(1-((t*1.33+Math.abs(x)+z+40)%1)**2)
    if(covered(x,y,z)&&h>5)continue
    arr[k++]=x;arr[k++]=y;arr[k++]=z;arr[k++]=x;arr[k++]=y+.09;arr[k++]=z
   }
   if(p.cabin){
    const h=levels[p.cabin]
    for(let j=0;j<near*Math.min(1,o.rain);j++){
     const [a,b,c,s]=drops[j]
     const front=j%2===0,side=c>0?1:-1
     const x=p.x+(front?a*.126:side*(3.18+b*.11))
     const z=p.z+(front?2.43+Math.abs(c)*.04:a*.16)
     const f=(t*(1.65+s*.046)+b)%1,y=h+.01+(1-f)*3.7
     if(f<.89||!front){
      arr[k++]=x;arr[k++]=y;arr[k++]=z;arr[k++]=x+.012;arr[k++]=y+.15;arr[k++]=z
     }else{
      const u=(f-.89)/.11
      for(const d of [-1,1]){
       const px=x+d*u*.086,py=h+.012+u*(1-u)*.25
       arr[k++]=px;arr[k++]=py;arr[k++]=z;arr[k++]=px+d*.021;arr[k++]=py+.017;arr[k++]=z
      }
     }
    }
   }
   lines.setDrawRange(0,k/3);points.needsUpdate=true
  }
  obj.rotation.set(-Math.PI/2,0,0)
  impacts.visible=rain.visible
  if(impacts.visible){
   impacts.count=Math.floor(hits.length*Math.min(1,o.rain))
   for(let j=0;j<impacts.count;j++){
    const [s,u,v,f]=hits[j],a=(t*2.1+f)%1,r=.085*a
    const id=p.cabin&&j%3===0?p.cabin:j%6+1,[x,z]=stops[id],deck=j%4<2
    instance(impacts,j,x+(deck?(u-.5)*4.3:s*(3.1+u*1.8)),deck?levels[id]+.012:.05,z+(deck?2.41+v*(p.cabin===id?.48:.22):v*6-3),r,r,r)
   }
   impacts.instanceMatrix.needsUpdate=true
  }
  if(rings.visible)for(let j=0;j<85;j++){
   const a=(t*1.58+j*.618)%1,r=.136*a
   const [x,z]=pools[j%60]
   instance(rings,j,x+.13*Math.sin(j),.051,z,r,r,r)
  }
  obj.rotation.set(0,0,0)
  for(let j=0;j<56;j++){
   const a=(waterTime*1.42+j*.618)%1,z=[-8.6,4.05,-19][j%3]
   if(j<33)instance(foam,j,stream(z)+Math.cos(j)*.45,1.15*(1-a*a),z-.17+a*.55,1,1.84,1)
   else{
    const v=(j*2.53+waterTime*1.25)%36-24
    instance(foam,j,stream(v)+Math.sin(j)*.45,.034,v,.46,.34,2.45)
   }
  }
  for(let j=0;j<36;j++)instance(flies,j,(j%2?1:-1)*(2.5+j%7)+Math.sin(t*.68+j),1.16+Math.sin(j+t*.74)*.78,-3.2+Math.cos(j)*1.68,1+Math.sin(t*2+j))
  for(const m of [rings,foam,flies])m.instanceMatrix.needsUpdate=true
  mist.forEach((m,i)=>{m.userData.x??=m.position.x;m.position.x=m.userData.x+1.77*Math.sin(i+t*.143);m.position.y=2.4+Math.sin(i+t*.22)*1.57;m.material.opacity=o.mist*(.66+.22*Math.sin(i+t*.37))})
  smoke.forEach((m,i)=>{const u=(t*.3+i/5)%1;m.position.set(-10.36-u,5.37+u*2.5,-6.17);m.scale.setScalar(1+u*2);m.material.opacity=.46*(1-u)})
 }
}
