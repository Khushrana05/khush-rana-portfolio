import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {shelters} from './shelter.js'
import {stops} from './village.js'
import {levels} from './forest.js'
const roof=shelters(stops,levels)
for(const [i,point] of stops.entries()){
 const [x,z]=point||[0,-5.65]
 for(let u=-2;u<=2;u+=.2)for(let v=-1.82;v<=1.82;v+=.2){
  assert(roof(x+u,levels[i]+1.1,z+v))
  assert(!roof(x+u,levels[i]+6,z+v))
 }
 assert(!roof(x,levels[i],z+3.16))
}
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:960,height:620},hasTouch:true})
 p.setDefaultTimeout(60000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
 await p.goto(new URL('./Khush-Rana.html',import.meta.url).href)
 await p.waitForSelector('body[data-mode]')
 await p.click('#audio')
 await p.click('nav [data-go="3"]')
 await p.waitForSelector('#inside:visible')
 const snap=async n=>{await p.waitForTimeout(1150);await p.screenshot({path:'indoor-'+n+'.jpg',quality:91})}
 async function turn(distance){
  await p.mouse.move(254,322);await p.mouse.down()
  await p.mouse.move(254+distance,322,{steps:4});await p.mouse.up()
 }
 await turn(237)
 await snap('rain')
 await p.keyboard.press('v')
 await snap('third')
 await p.keyboard.press('v')
 await p.click('#weather');await p.click('[data-season="3"]');await p.click('[data-sky="0"]');await p.keyboard.press('Escape')
 await snap('sun')
 await turn(391)
 await snap('deck')
 await p.click('#weather');await p.click('[data-season="0"]');await p.click('[data-sky="3"]');await p.keyboard.press('Escape')
 await snap('storm')
 await p.setViewportSize({width:390,height:844})
 await p.tap('#perspective')
 await snap('phone')
 await p.keyboard.press('Escape')
 await p.waitForSelector('body:not(.interior,.crossing)')
 await p.tap('#weather')
 assert.equal(await p.textContent('#climate output'),'Monsoon · Heavy rain')
 assert.deepEqual(errors,[])
 console.log('Roof exclusion, perspective, seasons, touch and exit passed')
}finally{await browser.close()}
