import * as T from 'three'

// One camera and one shared outdoor image for every aperture. Clip coordinates
// give a continuous perspective across the window frames as the viewer moves.
const vertexShader=`
 varying vec4 clipPos;
 varying vec2 glassUv;
 void main(){
  glassUv=uv;
  clipPos=projectionMatrix*modelViewMatrix*vec4(position,1.);
  gl_Position=clipPos;
 }`
const fragmentShader=`
 uniform sampler2D forest;
 uniform float rain,seconds,closed,flash;
 varying vec4 clipPos;
 varying vec2 glassUv;
 float hash(vec2 p){return fract(sin(dot(p,vec2(71.1,93.7)))*4532.13);}
 void main(){
  vec2 uv=clipPos.xy/clipPos.w*.5+.5;
  vec2 offset=vec2(0.);
  float gleam=0.;
  if(closed>0. && rain>.001){
   vec2 q=glassUv*vec2(19.,21.);
   vec2 cell=floor(q);
   float n=hash(cell);
   vec2 d=fract(q)-.22-.55*vec2(n,hash(cell+34.));
   d.x*=1.22;
   float r=.039+.127*hash(cell+9.);
   float mask=(1.-smoothstep(r*.61,r,length(d)))*smoothstep(.1,.52,n);
   offset+=mask*d*.034;
   gleam+=mask*(.19+2.9*d.y);
   vec2 track=glassUv*vec2(16.,3.);
   float lane=floor(track.x);
   float seed=hash(vec2(lane,18.));
   float y=fract(track.y+seed*7.+seconds*(.22+.34*seed)+.055*sin(seconds*2.+seed*11.));
   float x=fract(track.x)-.25-.5*seed+.053*sin(track.y*11.+seed*25.);
   vec2 bulb=vec2(x,(y-.24)*4.);
   float bead=1.-smoothstep(.057,.105,length(bulb));
   float trail=(1.-smoothstep(.004,.039,abs(x)))*smoothstep(.24,.29,y)*(1.-smoothstep(.32,.96,y));
   float weight=smoothstep(.25,.76,seed);
   offset+=weight*(bead*bulb*.067+vec2(x*.11*trail,0.));
   gleam+=weight*(bead*(.33+4.*bulb.y)+trail*.075);
  }
  vec3 c=texture2D(forest,clamp(uv+offset*rain,.001,.999)).rgb;
  float sheen=smoothstep(.83,1.,sin(glassUv.x*8.+glassUv.y*5.));
  c+=closed*vec3(.016,.023,.024)*(.45+sheen+flash)+rain*gleam*vec3(.8,.94,1.);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`

export function openings(scene,quality){
 const target=new T.WebGLRenderTarget(1,1)
 const camera=new T.PerspectiveCamera(65,1,.04,90)
 const frustum=new T.Frustum(),matrix=new T.Matrix4()
 const planes=[],glass={forest:{value:target.texture},rain:{value:0},seconds:{value:0},flash:{value:0}}
 const materials=[0,1].map(closed=>new T.ShaderMaterial({uniforms:{...glass,closed:{value:closed}},vertexShader,fragmentShader}))
 function pane(x,y,z,w,h,angle,closed=true){
  const m=new T.Mesh(new T.PlaneGeometry(w,h),materials[Number(closed)])
  m.position.set(x,y,z);m.rotation.y=angle
  m.name=closed?'Rain glass':'Balcony opening'
  scene.add(m);planes.push(m);m.updateMatrixWorld()
 }
 // The exhibition rooms are larger than their outdoor shells. Map the
 // camera's local displacement into the footprint of the corresponding cabin.
 function render(renderer,world,view,origin,level,t,o,still){
  view.updateMatrixWorld()
  frustum.setFromProjectionMatrix(matrix.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse))
  if(!planes.some(m=>frustum.intersectsObject(m)))return false
  camera.position.set(origin[0]+view.position.x*.302,level+1.01+(view.position.y-1.68)*.37,origin[1]+view.position.z*.30)
  camera.quaternion.copy(view.quaternion);camera.aspect=view.aspect;camera.fov=view.fov;camera.updateProjectionMatrix()
  glass.rain.value=Math.min(1,o.rain*1.42);glass.seconds.value=still?0:t*.001;glass.flash.value=o.flash||0
  const {width,height}=renderer.domElement
  const scale=Math.min(quality==='Low'?.56:.76,(quality==='High'?1280:960)/Math.max(width,height))
  target.setSize(Math.max(1,Math.round(width*scale)),Math.max(1,Math.round(height*scale)))
  const before=renderer.getRenderTarget(),shadow=renderer.shadowMap.needsUpdate,density=world.fog.density
  world.fog.density=o.haze*.132
  renderer.shadowMap.needsUpdate=false
  try{renderer.setRenderTarget(target);renderer.render(world,camera)}
  finally{
   renderer.setRenderTarget(before);renderer.shadowMap.needsUpdate=shadow;world.fog.density=density
  }
  return true
 }
 return {pane,render,dispose(){target.dispose()}}
}
