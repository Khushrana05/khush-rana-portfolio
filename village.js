import {forest} from './forest.js'
import {camper} from './camper.js'
import {columns,rows,strips,width,roadNetwork} from './roads.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// All distances are in village units. Positive Z points down the screen.
export const stops=[null,[-9,-5.5],[9,5.5],[9,-5.5],[-9,5.5],[-9,-16.5],[9,-16.5]]
export function makeVillage(scene,quality){
 const ink=0x353c41,white=0xfff5dc,orange=0xf55425,yellow=0xffb82b,wood=0xa65b34,teal=0x247878,glass=0x385763
 const meshes=[],obstacles=[],staticMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.94,flatShading:true})
 let group=[],seed=238
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 function add(g,c,x,y,z,rz=0,ry=0,rx=0){
  if(g.index){const old=g;g=g.toNonIndexed();old.dispose()}
  g.rotateX(rx);g.rotateZ(rz);g.rotateY(ry);g.translate(x,y,z)
  g.deleteAttribute('uv')
  const a=new Float32Array(g.attributes.position.count*3),col=new T.Color(c)
  if(c===0xffbb52)col.multiplyScalar(2.6)
  for(let i=0;i<a.length;i+=3)col.toArray(a,i)
  g.setAttribute('color',new T.BufferAttribute(a,3));group.push(g)
 }
 function bake(parent=scene){
  const m=new T.Mesh(mergeGeometries(group),staticMat);m.castShadow=m.receiveShadow=true
  group.forEach(g=>g.dispose());group=[];parent.add(m);return m
 }
 const box=(c,x,y,z,w,h,d,r=0,rz=0,ry=0,rx=0)=>add(r>=.04?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),c,x,y,z,rz,ry,rx)
 const cyl=(c,x,y,z,r,h,b=r,rx=0,rz=0,n=12)=>add(new T.CylinderGeometry(r,b,h,n),c,x,y,z,rz,0,rx)
 const bush=(c,x,y,z,r,h=r,d=r)=>add(new T.DodecahedronGeometry(1).scale(r,h,d),c,x,y,z)
 const {sign,animate}=forest({scene,quality,box,cyl,bake,add,rand,meshes,stops,obstacles})
 const surface=document.createElement('canvas')
 surface.width=2048;surface.height=424
 const ctx=surface.getContext('2d')
 ctx.fillStyle='#3d281d';ctx.fillRect(0,0,2048,424)
 for(let i=0;i<3900;i++){
  ctx.fillStyle=i%2?'#ffffff0a':'#001e1309';ctx.fillRect(rand()*2048,rand()*424,rand()*62,1.6)
 }
 ctx.strokeStyle='#f5dfb787';ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(17,16,2014,392,25);ctx.stroke()
 ctx.textAlign='center';ctx.fillStyle='#f4be73';ctx.font='bold 54px Arial';ctx.letterSpacing='12px';ctx.fillText("HELLO, I'M",1024,88)
 ctx.letterSpacing='-10px';ctx.font='bold 318px Georgia,serif'
 ctx.fillStyle='#162e2a';ctx.fillText('KHUSH RANA',1024,362,1880)
 ctx.fillStyle='#ffe2a2';ctx.fillText('KHUSH RANA',1024,350,1880)
 const board=new T.CanvasTexture(surface);board.colorSpace=T.SRGBColorSpace
 const front=new T.Mesh(new T.PlaneGeometry(6.93,1.435),new T.MeshBasicMaterial({map:board}))
 front.rotation.x=-.19;front.position.set(0,3.1,2.84);sign.add(front)
 // Two-tone camper with roof luggage and turning wheels
 const van=new T.Group();scene.add(van)
 box(0x536443,0,.51,0,1.07,.59,1.86,.091)
 box(0x748059,0,.791,.64,1.063,.134,.55,.055)
 for(const a of [-1,1])for(const b of [-1,1])box(ink,.509*a,.513,b*.565,.148,.107,.63,.045)
 box(0xbca57c,0,.964,-.209,1.048,.64,1.31,.086)
 box(glass,0,1.024,.455,.92,.412,.045,.02)
 box(glass,0,1.024,-.877,.92,.412,.045,.02)
 box(white,0,1.29,-.21,1.1,.126,1.44,.06)
 const wheels=[]
 for(const s of [-1,1]){
  for(const a of [-1,1]){
   box(glass,s*.525,1.03,a*.31-.2,.04,.39,.522,.019)
   const hub=new T.Group();van.add(hub);hub.position.set(.503*s,.291,.565*a)
   const wheel=new T.Mesh(new T.CylinderGeometry(.253,.253,.176,20).rotateZ(Math.PI/2),new T.MeshStandardMaterial({color:ink}))
   hub.add(wheel);wheels.push(hub)
   const cap=new T.Mesh(new T.CylinderGeometry(.135,.135,.195,12).rotateZ(Math.PI/2),new T.MeshStandardMaterial({color:white}))
   hub.add(cap)
  }
  box(ink,s*.58,.92,.416,.13,.18,.11,.035)
  cyl(white,s*.337,.61,.937,.117,.048,.117,Math.PI/2)
  box(0x932814,s*.36,.55,-.93,.17,.18,.043)
  box(white,0,.345,s*.937,1.15,.124,.113,.03)
  box(wood,s*.34,1.39,-.22,.065,.082,1.09)
 }
 box(0xb9672c,0,1.51,-.27,.77,.21,.81,.07)
 for(const s of [-1,1])box(wood,s*.236,1.52,-.27,.06,.227,.82)
 // Windshield trim, wipers, slatted radiator, roof rack and plate.
 box(white,0,1.024,.48,.034,.43,.027)
 for(const s of [-1,1]){
  box(ink,s*.217,.868,.483,.258,.018,.016,0,.154)
  box(0xffbb44,s*.451,.445,.942,.09,.047,.027)
  box(0xf8bb47,s*.36,.628,-.954,.144,.034,.014)
  box(0xf5e4c7,s*.36,.483,-.954,.144,.027,.014)
  box(0x5b4e43,0,1.409,s*.464-.158,.86,.044,.052)
  box(0xd4ad71,s*.233,1.575,.148,.065,.069,.02)
  box(0x54707a,s*.525,1.163,-.395,.047,.033,.559)
 }
 for(let j=0;j<3;j++)box(ink,0,.49+j*.048,.947,.344,.026,.035)
 box(ink,0,.491,-.942,.344,.143,.027)
 box(white,0,.491,-.96,.295,.099,.017)
 for(let j=0;j<6;j++)box(ink,-.099+j*.038,.49,-.972,.018,.049,.009)
 const body=bake(van);van.traverse(o=>{o.castShadow=false})
 const bounds=new T.Box3().setFromObject(van,true)
 const radius=Math.hypot(Math.max(-bounds.min.x,bounds.max.x),Math.max(-bounds.min.z,bounds.max.z))
 const roads=roadNetwork(radius)
 const chassis=camper(van,body,wheels)
 // Three small physical exhibits, built only when the gallery is opened.
 function exhibits(){
  return [0,1,2].map(i=>{
   const accent=[0x287260,0x7d6891,0xd66739][i]
   cyl(accent,0,-.21,0,1.28,.22,1.16,0,0,48)
   cyl(white,0,-.072,0,1.34,.09,1.31,0,0,48)
   cyl(i===2?0x51636a:0xf1d7a8,0,-.015,0,1.26,.056,1.26,0,0,48)
   if(i===2){
    for(let j=0;j<4;j++)box(white,-.93+j*.62,.02,0,.025,.018,1.45)
    for(const [x,z,color] of [[-.62,.09,orange],[.62,-.16,0x7eb8c9]]){
     box(color,x,.18,z,.51,.25,1.02,.075)
     box(glass,x,.343,z-.05,.434,.212,.59,.072)
     box(color,x,.454,z-.07,.41,.06,.45,.03)
     for(const a of [-1,1]){
      box(white,x+.15*a,.195,z+.505,.094,.07,.022)
      for(const b of [-1,1])cyl(ink,x+a*.245,.136,z+b*.31,.117,.066,.117,0,Math.PI/2)
     }
    }
    cyl(teal,0,.035,0,.23,.03)
    for(const a of [-1,1])box(white,.061*a,.055,.014*a,.18,.017,.044,0,0,-a*.76)
    cyl(ink,0,.65,-.76,.04,1.26)
    box(teal,0,1.16,-.76,.64,.62,.078,.035)
    box(white,-.115,1.16,-.708,.075,.426,.03)
    for(const y of [1.18,1.34])box(white,0,y,-.708,.25,.07,.032)
    box(white,.109,1.26,-.708,.073,.22,.031)
   }else if(i===0){
    for(let j=0;j<3;j++){
     const a=j*Math.PI*2/3,x=Math.sin(a)*.88,z=Math.cos(a)*.88
     cyl(white,x,.103,z,.31,.17);cyl([teal,orange,accent][j],x,.347,z,.116,.302,.239)
     bush(wood,x,.62,z,.164)
     box(accent,x/2,.08,z/2,.044,.06,.84,0,0,a)
    }
    box(teal,0,.43,0,.79,.83,.61,.035)
    for(const s of [-1,1])box(orange,s*.21,.964,0,.65,.115,.79,0,-s*.61)
    box(white,0,.3,.319,.26,.56,.034)
   }else{
    for(let j=0;j<3;j++)cyl(j===1?teal:accent,0,.157+j*.27,0,.7,.239)
    for(let j=0;j<2;j++){
     const x=j?.29:-.28,y=1.07+j*.49
     box(j?teal:white,x,y,0,1.15,.444,.26,.1)
     for(let k=-1;k<=1;k++)bush(j?white:teal,x+k*.24,y,.14,.064)
     box(j?teal:white,x+(j?.32:-.32),y-.19,0,.19,.19,.15,0,.785)
    }
   }
   const mesh=bake();scene.remove(mesh);mesh.material=staticMat.clone();mesh.material.fog=false;mesh.castShadow=false;mesh.userData.project=i;mesh.scale.setScalar(.01)
   return mesh
  })
 }

 return {van,roads,meshes,obstacles,sign,chassis,animate,exhibits}
}

