// Synthesized locally. No downloads, and no context or timers until Sound is pressed.
export function forestSound(ctx){
 const master=ctx.createGain()
 master.gain.value=0;master.connect(ctx.destination)
 const buffer=ctx.createBuffer(1,ctx.sampleRate*6,ctx.sampleRate)
 const samples=buffer.getChannelData(0)
 for(let j=0;j<samples.length;j++)samples[j]=Math.random()*2-1
 function noise(hz,kind,level){
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
  source.buffer=buffer;source.loop=true;filter.type=kind;filter.frequency.value=hz;filter.Q.value=.63
  gain.gain.value=level;source.connect(filter).connect(gain).connect(master)
  source.start(0,Math.random()*5)
  return gain
 }
 const rain=noise(5100,'lowpass',.072),wind=noise(850,'bandpass',.17)
 const water=noise(1850,'bandpass',.085),thunder=noise(126,'lowpass',0)
 const pulse=ctx.createOscillator(),depth=ctx.createGain()
 pulse.frequency.value=.34;depth.gain.value=.029;pulse.connect(depth).connect(water.gain);pulse.start()
 function note(t,f,end,len,volume,type){
  const osc=ctx.createOscillator(),gain=ctx.createGain()
  osc.type=type;osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(end,t+len)
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(volume,t+len*.21);gain.gain.exponentialRampToValueAtTime(.00001,t+len)
  osc.connect(gain).connect(master);osc.start(t);osc.stop(t+len+.01)
 }
 // Impulses filtered at two frequencies simulate drops hitting planks.
 const roofBuffer=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate)
 const track=roofBuffer.getChannelData(0)
 for(let j=0;j<440;j++){
  const start=Math.floor(Math.random()*(track.length-ctx.sampleRate*.065))
  const hz=190+Math.random()*310,strength=.16+Math.random()*.37
  for(let n=0;n<ctx.sampleRate*.054;n++){
   const t=n/ctx.sampleRate
   track[start+n]+=strength*(Math.sin(t*hz*6.283)*Math.exp(-t*147)+(.5-Math.random())*Math.exp(-t*380))
  }
 }
 const roof=ctx.createBufferSource(),ceiling=ctx.createGain()
 roof.buffer=roofBuffer;roof.loop=true;ceiling.gain.value=0;roof.connect(ceiling).connect(master);roof.start()
 let inside=0,near=0,rainLevel=0,windLevel=0
 function mix(){
  const now=ctx.currentTime
  rain.gain.setTargetAtTime(rainLevel*(1-inside*(.72-.55*near)),now,.23)
  wind.gain.setTargetAtTime(windLevel*(1-inside*(.64-.41*near)),now,.28)
  ceiling.gain.setTargetAtTime(rainLevel*inside*(.68+.25*near),now,.26)
 }
 let timer,on=false,storm=false,birds=.72
 function forest(){
  const t=ctx.currentTime+.06
  if(Math.random()<birds){
   const f=1450+Math.random()*520
   for(let i=0;i<3;i++)note(t+i*.21,f+i*130,i===2?f*.77:f*1.35,.19,.018,'sine')
  }else{
   for(let i=0;i<9;i++)note(t+i*.058,176+i*6,197+i*6,.15,.012,'triangle')
  }
  timer=setTimeout(forest,4300+Math.random()*6700)
 }
 function update(){
  clearTimeout(timer)
  const active=on&&!document.hidden
  master.gain.setTargetAtTime(active?1:0,ctx.currentTime,.044)
  if(active)timer=setTimeout(forest,2500)
 }
 document.addEventListener('visibilitychange',update)
 return {zone(amount,proximity){
  if(inside===amount&&Math.abs(near-proximity)<.012)return
  inside=amount;near=proximity;mix()
 },set(season,weather){
  storm=weather===4
  const level=[0,0,.072,.135,.16,0,0][weather]
  const now=ctx.currentTime
  birds=storm?.06:season===4?.95:weather===0?.9:season===2?.3:.65
  rainLevel=season===2&&!storm?0:level
  windLevel=[.024,.082,.17,.22,.31,.058,.038][weather];mix()
  water.gain.setTargetAtTime((season===0?.069:.032)+level*.26,now,.38)
  if(!storm){thunder.gain.cancelScheduledValues(now);thunder.gain.setTargetAtTime(0,now,.12)}
 },enable(value){on=value;update()},rumble(){
  if(!on||!storm)return
  const t=ctx.currentTime+1.6,g=thunder.gain
  g.setValueAtTime(0,t);g.linearRampToValueAtTime(.53,t+.61);g.exponentialRampToValueAtTime(.0001,t+5)
 }}
}
