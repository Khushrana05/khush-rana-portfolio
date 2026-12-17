import * as T from 'three'

// Footprints include projecting eaves. Short circuit on Z before testing X.
// Rain is slanted, so also test the point where the streak crossed the roof.
export function shelters(stops,levels){
 const roofs=levels.map((h,i)=>{
  const [x,z]=stops[i]||[0,-5.65]
  return {x,z,top:h+(i?3.68:4.19),width:(i===0?3.31:i===3?2.56:2.19)+.53}
 })
 return (x,y,z)=>{
  for(const r of roofs){
   if(Math.abs(z-r.z)>2.37||y>r.top)continue
   const dx=x-r.x
   if(dx<r.width&&dx+.085*(r.top-y)+.03> -r.width)return true
  }
  return false
 }
}

// Lower-detail sky used by the eye-level views. Its palette and wind come
// from the same climate as the hemisphere light and the outdoor fog.
export function canopySky(scene){
 const uniforms={sky:{value:new T.Color()},time:{value:0},cloud:{value:0},flash:{value:0}}
 const mesh=new T.Mesh(new T.SphereGeometry(68,24,12),new T.ShaderMaterial({
  uniforms,side:T.BackSide,depthWrite:false,
  vertexShader:`varying vec3 dir;
   void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 dir;uniform vec3 sky;uniform float time,cloud,flash;
   float hash(vec2 p){return fract(sin(dot(p,vec2(41.7,19.4)))*7241.3);}
   float noise(vec2 p){
    vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);
   }
   void main(){
    vec3 v=normalize(dir);vec2 p=v.xz/(.23+max(0.,v.y))*2.1+time;
    float n=noise(p)*.6+noise(p*2.7)*.27+noise(p*6.)*.13;
    vec3 c=sky*(1.05-.24*max(0.,v.y));
    c=mix(c,vec3(.86,.91,.93)*(.54+n*.57),cloud*smoothstep(.18,.69,n));
    gl_FragColor=vec4(c+flash*.32,1.);
    #include <colorspace_fragment>
   }`
 }))
 mesh.renderOrder=-5;mesh.frustumCulled=false;scene.add(mesh)
 return (o,t,p)=>{
  mesh.position.copy(p)
  uniforms.sky.value.copy(o.sky);uniforms.time.value=t*.029
  uniforms.cloud.value=Math.min(1,Math.max(0,(o.haze-.12)*3+o.rain*.35))
  uniforms.flash.value=o.flash
 }
}

// Replace only the hidden cabin's veranda in the outdoor window pass.
export function veranda(){
 const group=new T.Group()
 const timber=new T.MeshStandardMaterial({color:0x855334,roughness:.54})
 const geometry=new T.BoxGeometry()
 function board(x,y,z,w,h,d){
  const m=new T.Mesh(geometry,timber);m.scale.set(w,h,d);m.position.set(x,y,z);group.add(m)
 }
 for(let j=0;j<10;j++)board(0,-.055,1.76+j*.134,4.85,.1,.128)
 for(const side of [-1,1]){
  board(side*1.58,.83,2.98,1.66,.064,.078)
  for(let j=0;j<5;j++)board(side*(.78+.4*j),.4,2.98,.061,.85,.061)
 }
 return group
}
