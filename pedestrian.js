import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// A jointed miniature traveler at the same scale as the village doors.
export function traveler(scene,van){
 const root=new T.Group(),body=new T.Group(),limbs=[],doors=[]
 scene.add(root);root.add(body);root.visible=false
 const navy=0x263e48,cream=0xfff1cd,hair=0x3b241c,skin=0xc38152,orange=0xe86025,gold=0xe5a137
 function part(parent,c,x,y,z,w,h,d,r=.035){
  const obj=new T.Mesh(new RoundedBoxGeometry(w,h,d,1,r),new T.MeshStandardMaterial({color:c,roughness:.86}))
  obj.position.set(x,y,z);parent.add(obj);return obj
 }
 part(body,0x247967,0,.688,0,.434,.51,.289,.092)
 part(body,cream,0,.913,.014,.375,.086,.274)
 part(body,skin,0,1.138,.028,.469,.426,.409,.119)
 part(body,hair,0,1.179,-.088,.492,.376,.26,.099)
 part(body,hair,0,1.304,.107,.465,.101,.21)
 part(body,orange,0,1.405,-.009,.55,.222,.497,.107)
 part(body,orange,0,1.359,.228,.538,.064,.235)
 part(body,cream,0,1.422,.229,.118,.082,.027)
 part(body,gold,0,.696,-.201,.39,.446,.204,.08)
 part(body,0xb4622a,0,.65,-.303,.294,.182,.044)
 part(body,cream,0,.717,-.331,.065,.075,.013)
 for(const s of [-1,1]){
  part(body,navy,.099*s,1.145,.233,.039,.063,.019)
  part(body,skin,.234*s,1.119,.015,.071,.103,.105)
  part(body,gold,.148*s,.768,.139,.054,.309,.033)
  const leg=new T.Group(),arm=new T.Group()
  body.add(leg,arm);leg.position.set(.112*s,.489,0);arm.position.set(.263*s,.873,0)
  part(leg,navy,0,-.179,0,.18,.387,.218)
  part(leg,cream,0,-.389,.046,.194,.137,.292)
  part(leg,0x804b2e,0,-.446,.046,.196,.041,.303)
  part(arm,0x247967,0,-.116,0,.133,.291,.192)
  part(arm,skin,0,-.299,0,.118,.141,.143)
  limbs.push({s,leg,arm})
  if(!van)continue
  const hinge=new T.Group()
  hinge.position.set(s*.545,0,.457);van.add(hinge);doors.push(hinge)
  part(hinge,0x536443,0,.567,-.361,.041,.494,.709,.015)
  part(hinge,0xbca57c,0,1.023,-.361,.04,.463,.709,.015)
  part(hinge,0x385763,s*.021,.987,-.361,.035,.385,.631,.01)
  part(hinge,navy,s*.04,.758,-.603,.039,.037,.139,.01)
 }
 const shadow=new T.Mesh(new T.CircleGeometry(.33,20),new T.MeshBasicMaterial({color:0x543219,opacity:.26,transparent:true,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2;shadow.position.set(.066,.068,-.036);root.add(shadow)
 let phase=0
 function step(distance,animate){
  phase+=distance*6.2
  const swing=animate&&distance>.0002?Math.sin(phase):0
  for(const {s,leg,arm} of limbs){
   leg.rotation.x=s*swing*.64;arm.rotation.x=-s*swing*.55
  }
  body.position.y=.052+Math.abs(swing)*.048
 }
 function door(side,angle){
  doors[0].rotation.y=side<0?angle:0
  doors[1].rotation.y=side>0?-angle:0
 }
 return {root,step,door}
}
