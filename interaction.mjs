import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:960,height:680},hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,140))})
 p.setDefaultTimeout(17000)
 await p.goto(new URL('./Khush-Rana.html',import.meta.url).href)
 await p.waitForSelector('.ready',{state:'attached'})
 await p.tap('.hero [data-go="7"]')
 for(const i of [3,6,5,1,4,2]){
  await p.tap('[data-route="'+i+'"]')
  await p.waitForSelector('#near[data-go="'+i+'"]:visible')
  await p.tap('#near')
  await p.waitForSelector('body[data-page="'+i+'"] #inside:visible')
  console.log(await p.textContent('#roomTitle'))
  await p.keyboard.press('Escape');await p.waitForSelector('body:not(.interior)')
 }
 await p.setViewportSize({width:390,height:844})
 await p.tap('#reset')
 await p.waitForTimeout(700)
 const session=await p.context().newCDPSession(p)
 for(const [type,x] of [['touchStart',150],['touchMove',210],['touchMove',250],['touchEnd',null]]){
  await session.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:505}]:[]})
  await p.waitForTimeout(330)
 }
 await p.waitForTimeout(600)
 const left=await p.locator('#dot').evaluate(el=>parseFloat(el.style.left))
 assert.ok(left>52)
 await p.keyboard.press('r')
 await p.waitForTimeout(400)
 assert.equal(await p.locator('#dot').evaluate(el=>parseFloat(el.style.left)),50)
 assert.deepEqual(errors,[])
 console.log('Routes, touch driving, reset passed')
}finally{await b.close()}

