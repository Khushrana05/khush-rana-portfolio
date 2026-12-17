import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce',hasTouch:true})
p.setDefaultTimeout(6500)
const errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,200))})
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,160))})
const snap=async name=>{await p.waitForTimeout(550);await p.screenshot({path:name+'.jpg',quality:90})}
await p.goto(new URL('./Khush-Rana.html',import.meta.url).href)
await p.waitForSelector('.ready',{state:'attached'})
await snap('desktop')
assert.equal(await p.locator('.fallback').count(),0)
await p.keyboard.down('d');await p.waitForTimeout(800);await p.keyboard.up('d')
await snap('drive')
console.log(await p.locator('#dot').getAttribute('style'))
await p.click('[data-route="3"]')
await p.waitForSelector('#near')
await p.keyboard.press('e')
await p.waitForSelector('#inside:visible')
await snap('gallery')
await p.keyboard.press('Escape')
await p.click('nav [data-go="0"]')
await p.setViewportSize({width:390,height:844})
await snap('phone')
await p.tap('.hero [data-go="7"]')
await snap('tour')
await p.tap('nav [data-go="3"]')
await snap('mobile-room')
assert.deepEqual(errors,[])
}finally{await b.close()}


