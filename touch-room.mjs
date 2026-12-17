import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,160))})
 await p.goto(new URL('./Khush-Rana.html',import.meta.url).href)
 await p.waitForSelector('.ready',{state:'attached'})
 await p.waitForTimeout(650)
 await p.tap('nav [data-go="3"]')
 await p.waitForSelector('#inside:visible')
 const cd=await p.context().newCDPSession(p)
 async function swipe(x,y,a,b){
  for(const [type,t] of [['touchStart',0],['touchMove',.45],['touchMove',1],['touchEnd',0]]){
   await cd.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+a*t,y:y+b*t}]})
   await p.waitForTimeout(300)
  }
 }
 const pad=await p.locator('#pad').boundingBox()
 const pin=p.locator('[data-spot="1"]')
 const pos=await pin.boundingBox()
 await swipe(pad.x+48,pad.y+48,0,-42)
 assert.ok(Math.abs((await pin.boundingBox()).y-pos.y)>5)
 await swipe(60,502,177,0)
 await p.waitForTimeout(450)
 await p.screenshot({path:'touch-look.jpg'})
 await p.tap('[data-spot="2"]',{timeout:4500})
 assert.equal(await p.textContent('h3'),'AI-Based Smart Parking System')
 await p.tap('[data-dismiss]')
 await p.tap('.roomBar [data-go="7"]')
 await p.waitForSelector('body:not(.interior)')
 await p.tap('nav [data-go="5"]')
 await p.waitForSelector('#inside:visible')
 await p.tap('nav [data-go="6"]')
 await p.waitForSelector('#inside:visible')
 assert.equal(await p.textContent('#roomTitle'),'Post Office')
 await p.keyboard.down('s')
 await p.waitForSelector('body:not(.interior)',{timeout:7000})
 await p.keyboard.up('s')
 assert.deepEqual(errors,[])
 console.log('Joystick, look, object, switch, walking out passed')
}finally{await b.close()}

