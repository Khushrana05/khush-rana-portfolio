import * as T from 'three'
import {columns,rows,width} from './roads.js'

// One shared, mipmapped surface for the entire town. World UVs keep the
// aggregate and wheel tracks continuous where the road meshes overlap.
export function finishTerrain(mesh,quality){
 const n=quality==='Low'?512:1024,span=42
 const data=new Uint8Array(n*n*4)
 let seed=1234567
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const profile=(lines,origin)=>Array.from({length:n},(_,i)=>{
  const p=((i+.5)/n-.5)*span+origin
  const d=Math.min(...lines.map(a=>Math.abs(p-a)))
  return {d,worn:Math.exp(-(((d-.56)/.24)**2)),wave:Math.sin(1.32*p)+.48*Math.sin(5.7*p)}
 })
 const east=profile(columns,0),south=profile(rows,-5.5)
 for(let j=0;j<n;j++){
  const z=south[j]
  for(let i=0;i<n;i++){
   const x=east[i],d=Math.min(x.d,z.d),k=(j*n+i)*4
   const speck=rand()+rand()-1
   const mottling=(x.wave+z.wave+x.wave*z.wave)*3.5
   let shade=241+mottling+speck*18
   if(d<width/2){
    const wear=x.worn*Math.min(1,z.d*.54)+z.worn*Math.min(1,x.d*.54)
    const edge=Math.max(0,(d-width/2+.38)/.38)
    shade=247+speck*24+mottling*.48-17*wear-49*edge*edge
    if(rand()<.017)shade-=24
   }else if(d<2.25)shade=232+speck*12
   data[k]=data[k+1]=data[k+2]=Math.min(255,shade)
   data[k+3]=255
  }
 }
 const map=new T.DataTexture(data,n,n)
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.wrapS=map.wrapT=T.MirroredRepeatWrapping;map.needsUpdate=true
 const p=mesh.geometry.attributes.position,uv=new T.BufferAttribute(new Float32Array(p.count*2),2)
 for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/span,.5+(p.getZ(i)+5.5)/span)
 mesh.geometry.setAttribute('uv',uv)
 mesh.material=mesh.material.clone();mesh.material.map=map
}
