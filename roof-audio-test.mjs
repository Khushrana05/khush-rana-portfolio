import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {readFileSync} from 'node:fs'
const b=await chromium.launch({channel:'chrome'})
try{
 const page=await b.newPage()
 const levels=await page.evaluate(async url=>{
  const {forestSound}=await import(url)
  const data=[]
  for(const [inside,near] of [[1,0],[1,.54],[1,1],[0,0]]){
   let seed=123
   Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
   const ctx=new OfflineAudioContext(1,44100*4,44100)
   const sound=forestSound(ctx)
   sound.set(0,3);sound.zone(inside,near);sound.enable(true)
   const track=(await ctx.startRendering()).getChannelData(0)
   sound.enable(false)
   let power=0
   for(let i=44100;i<track.length;i++)power+=track[i]**2
   data.push(10*Math.log10(power/(track.length-44100)))
  }
  return data
 },'data:text/javascript;base64,'+readFileSync('ambience.js').toString('base64'))
 console.log('Heavy rain dBFS, center/window/balcony/outside:',levels)
 assert(levels.every((v,i)=>Number.isFinite(v)&&(!i||v>levels[i-1])))
}finally{await b.close()}
