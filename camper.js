import * as T from 'three'

// Soft tire contact and chassis occlusion, independent of the static village shadow map.
function contactShadow(){
 const size=96,rgba=new Uint8Array(size*size*4)
 for(let i=0;i<size*size;i++){
  const x=Math.abs(((i%size+.5)/size-.5)*2.34),z=Math.abs(((Math.floor(i/size)+.5)/size-.5)*3.1)
  const body=(Math.max(0,x-.38)/.36)**2+(Math.max(0,z-.66)/.43)**2
  const tyre=((x-.51)/.16)**2+((z-.565)/.2)**2
  rgba.set([255,255,255,Math.min(238,Math.round(98*Math.exp(-body)+135*Math.exp(-tyre)))],i*4)
 }
 const map=new T.DataTexture(rgba,size,size)
 map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true
 const shadow=new T.Mesh(new T.PlaneGeometry(2.34,3.1),new T.MeshBasicMaterial({map,color:0x351e16,transparent:true,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.056;shadow.raycast=()=>{}
 return shadow
}

export function camper(van,body,wheels){
 van.add(contactShadow())
 const lamps=new T.MeshStandardMaterial({color:0xa42b19,emissive:0xff2106,emissiveIntensity:0,roughness:.3})
 for(const s of [-1,1]){
  const light=new T.Mesh(new T.BoxGeometry(.15,.115,.024),lamps)
  light.position.set(s*.36,.56,-.953);body.add(light)
 }
 const rim=new T.MeshStandardMaterial({color:0x687470,roughness:.37,metalness:.24})
 const studs=[]
 for(let i=0;i<5;i++){
  const a=i*Math.PI*.4
  studs.push(Math.cos(a)*.092,Math.sin(a)*.092)
 }
 const geometry=new T.BufferGeometry(),vertices=[]
 for(let i=0;i<studs.length;i+=2){
  for(let j=0;j<8;j++){
   for(const k of [-1,j,j+1])vertices.push(0,studs[i]+(k<0?0:.021*Math.cos(k*Math.PI/4)),studs[i+1]+(k<0?0:.021*Math.sin(k*Math.PI/4)))
  }
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geometry.computeVertexNormals()
 for(const hub of wheels){
  hub.rotation.order='YXZ'
  const bolts=new T.Mesh(geometry,rim)
  bolts.position.x=.1*Math.sign(hub.position.x)
  if(hub.position.x<0)bolts.rotation.y=Math.PI
  hub.add(bolts)
 }
 let lastSpeed=0,brake=0,steer=0
 function park(){
  lastSpeed=steer=brake=lamps.emissiveIntensity=0
  body.rotation.set(0,0,0)
  for(const wheel of wheels)wheel.rotation.y=0
 }
 function animate(dt,distance,error,reduced){
  const speed=distance/dt,accel=(speed-lastSpeed)/dt
  const follow=1-Math.exp(-dt*11)
  const constrain=T.MathUtils.clamp
  const turning=constrain(error*1.18,-.53,.53)*Math.min(1,speed/1.2)
  steer+=(turning-steer)*follow
  const pitch=reduced?0:constrain(-accel*.0015,-.039,.047)
  const roll=reduced?0:constrain(steer*speed*.019,-.05,.05)
  body.rotation.x+=(pitch-body.rotation.x)*follow
  body.rotation.z+=(roll-body.rotation.z)*follow
  // Inside wheels follow the shorter arc. Wheelbase 1.13, tire radius .253.
  const curvature=Math.tan(steer)/1.13
  for(const wheel of wheels){
   const ratio=1-wheel.position.x*curvature
   wheel.rotation.y=wheel.position.z>0?Math.atan2(1.13*curvature,ratio):0
   wheel.rotation.x+=distance*ratio/(.253*Math.cos(wheel.rotation.y))
  }
  brake=accel< -3&&lastSpeed>.6?.27:Math.max(0,brake-dt)
  lamps.emissiveIntensity+=((brake>0?1.65:0)-lamps.emissiveIntensity)*follow
  lastSpeed=speed
  return brake>0||lamps.emissiveIntensity>.005||Math.abs(steer)+Math.abs(body.rotation.x)+Math.abs(body.rotation.z)>.0008
 }
 return {animate,park}
}
