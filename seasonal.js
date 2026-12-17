import * as T from 'three'

// Fixed-size batches. Hide inactive effects and reuse their matrices when returning.
export function seasonal(scene,crowns,fern,low,rand,covered){
 const dummy=new T.Object3D(),tint=new T.Color()
 function group(count,shape,color){
  const mesh=new T.InstancedMesh(shape,new T.MeshBasicMaterial({color,side:T.DoubleSide}),count)
  mesh.frustumCulled=false;scene.add(mesh);return mesh
 }
 const fall=group(low?165:420,new T.OctahedronGeometry(1),0xffffff)
 const flowers=group(low?360:950,new T.IcosahedronGeometry(1),0xffffff)
 const wings=group(low?16:38,new T.CircleGeometry(1,6),0xffad34)
 const trees=crowns.instanceMatrix.array,shrubs=fern.instanceMatrix.array
 for(let i=0;i<flowers.count;i++){
  const high=i%3!==0,m=high?trees:shrubs
  const j=Math.floor(rand()*m.length/16)*16,a=rand()*6.28,r=high?m[j+5]*1.36:.18
  dummy.position.set(m[j+12]+r*Math.cos(a),m[j+13]+(high?m[j+5]*.47:m[j+5]*.72),m[j+14]+r*Math.sin(a))
  dummy.scale.setScalar(high?.123:.087)
  dummy.updateMatrix();flowers.setMatrixAt(i,dummy.matrix)
  flowers.setColorAt(i,tint.setHex([0xffd3ce,0xff8c92,0xfff5d1,0xffd663][i%4]))
 }
 const seed=Array.from({length:fall.count},()=>[rand()*30-15,rand()*12,rand()*22-11,rand()])
 function paint(o){
  for(const m of [crowns,fern]){
   for(let i=0;i<m.count;i++){
    tint.copy(o.leaf[i%6])
    if(m===fern)tint.lerp(o.leaf[2],.45)
    m.setColorAt(i,tint)
   }
   m.instanceColor.needsUpdate=true
  }
  fall.material.color.setHex(0xf3fbff).lerp(tint.setHex(0xff9724),o.autumn)
  flowers.visible=o.spring>.01
  flowers.material.opacity=o.spring
 }
 function frame(t,p,o){
  const factor=Math.max(o.snow,o.autumn*.26)
  fall.visible=factor>.005
  if(fall.visible){
   fall.count=Math.floor(seed.length*factor)
   for(let i=0;i<fall.count;i++){
    const [x,y,z,r]=seed[i],a=t*(.7+r)+i
    dummy.position.set(p.x+x+Math.sin(a)*.82,12-(y+t*(1.28+r))%12,p.z+z)
    dummy.rotation.set(a*.9,a*.64,a)
    const s=.027+r*.024
    dummy.scale.set(s*(1+o.autumn*3.1),s*(1+o.autumn*.52),s*(1-o.autumn*.88))
    if(covered(dummy.position.x,dummy.position.y,dummy.position.z))dummy.scale.setScalar(0)
    dummy.updateMatrix();fall.setMatrixAt(i,dummy.matrix)
   }
   fall.instanceMatrix.needsUpdate=true
  }
  wings.visible=o.butterflies>.01
  if(wings.visible){
   for(let i=0;i<wings.count;i++){
    const j=Math.floor(i/2),side=i%2?1:-1,a=t*.91+j*7.3
    const flap=.89+Math.sin(23*t+j)*.79
    dummy.position.set(p.x+Math.sin(j*7)*7+Math.cos(a)+side*.08*Math.cos(flap),1.5+.74*Math.sin(a*1.53),p.z+Math.cos(j*5)*4+Math.sin(a))
    dummy.rotation.set(.68,0,side*flap)
    dummy.scale.set(.099*o.butterflies,.066*o.butterflies,.01)
    dummy.updateMatrix();wings.setMatrixAt(i,dummy.matrix)
   }
   wings.instanceMatrix.needsUpdate=true
  }
 }
 return {paint,frame}
}
