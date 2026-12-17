import * as T from 'three'

// Season controls the landscape. Weather controls precipitation and visibility.
const seasons=[
 {sky:0xabc8be,sun:0xffe3b8,power:1,soil:0xffffff,water:0x458581,flow:1.15,trees:[0x154638,0x286440,0x528049,0x759946,0x2a5841,0x164d41]},
 {sky:0x96d8fc,sun:0xffdb87,power:1.34,soil:0xffebad,water:0x34a298,flow:.64,trees:[0x237745,0x73aa32,0x538130,0x94bd3c,0x386d2a,0x3e8935]},
 {sky:0xdce8fa,sun:0xcfe6ff,power:.91,soil:0xc4dcf5,water:0x659aaf,flow:.55,trees:[0x93aea4,0xd7e4dc,0x9fbdbb,0xbacdc2,0x517b78,0x547472]},
 {sky:0xffd7a6,sun:0xffbf69,power:1.18,soil:0xffd4a4,water:0x50847a,flow:.77,trees:[0xcd5524,0xffb333,0x9c4225,0xefa042,0x954223,0xad6324]},
 {sky:0xbfe6e5,sun:0xffedc3,power:1.12,soil:0xe0ffac,water:0x37988c,flow:.94,trees:[0x438a42,0x94c449,0x91bc6b,0xdf928a,0x66a055,0xb3d966]}
]
// Sun, diffuse sky light, depth fog, drifting mist, rain amount, wetness, sky.
const skies=[
 [2.52,1.62,.115,0,0,0,0x9cdaff],
 [1.03,1.8,.33,.19,0,.13,0xa9b6c0],
 [1.54,1.66,.286,.32,.45,.68,0xa3bab2],
 [.86,1.49,.405,.55,1,.95,0x8c9da5],
 [.47,1.15,.47,.58,1.2,1,0x676e86],
 [.84,1.86,.805,1,0,.29,0xcbd6d4],
 [1.63,1.69,.525,.82,0,.4,0xffdcad]
]
const color=n=>new T.Color(n)
export function climate(season,weather){
 const s=seasons[season], [sun,fill,haze,mist,precip,wet,sky]=skies[weather]
 const frost=Number(season===2),snow=frost&&weather!==4?precip:0
 const skyColor=color(sky).lerp(color(s.sky),weather===0?.65:.27)
 const leaf=s.trees.map(color)
 return {leaf,sky:skyColor,sun:color(s.sun).lerp(color(weather===6?0xffb562:sky),weather===0?.04:weather===6?.58:.22),
  direct:sun*s.power,diffuse:fill,air:color(0xfffaff).lerp(skyColor,.39),
  haze:haze+.075*frost,mist:mist+.09*frost,rain:precip-snow,snow,wet:wet*(snow?.32:1),
  soil:color(s.soil).multiplyScalar(1.24-wet*.34),water:color(s.water).lerp(skyColor,.18+.21*wet),
  flow:s.flow+precip*.64,storm:Number(weather===4),frost,autumn:Number(season===3),spring:Number(season===4),
  butterflies:season===4?Math.max(0,1-precip):0,
  lamp:Math.min(1.52,.46+.41*wet+.32*frost+.25*mist+.25*(weather===4)),
  wind:.45+.68*precip+(weather===4?.6:0),cozy:1+.38*frost+.17*wet}
}
export function createClimate(){
 let season=0,weather=2,from,to=climate(0,2),state=climate(0,2),start=0,active=false
 const keys=Object.keys(state).filter(k=>k!=='leaf')
 function select(a,b){
  if(a===season&&b===weather)return
  season=a;weather=b
  from={leaf:state.leaf.map(c=>c.clone())}
  for(const k of keys)from[k]=state[k].isColor?state[k].clone():state[k]
  to=climate(a,b);start=performance.now();active=true
 }
 function tick(t,reduce){
  if(!active)return false
  const f=reduce?1:T.MathUtils.smoothstep(t-start,0,1250)
  for(const k of keys){
   if(state[k].isColor)state[k].lerpColors(from[k],to[k],f)
   else state[k]=T.MathUtils.lerp(from[k],to[k],f)
  }
  state.leaf.forEach((c,i)=>c.lerpColors(from.leaf[i],to.leaf[i],f))
  active=f<1
  return true
 }
 return {state,select,tick}
}
