import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:900,height:600},reducedMotion:'reduce'})
 p.setDefaultTimeout(35000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(new URL('./Khush-Rana.html',import.meta.url).href)
 await p.waitForSelector('#ride:visible')
 await p.keyboard.press('f')
 const outside='body[data-mode="walking"]:not(.interior,.crossing)'
 await p.waitForSelector(outside)
 const parked=await p.locator('#parking').getAttribute('style')
 for(const i of [2,3,6,5,1,4]){
  await p.click('[data-route="'+i+'"]')
  await p.waitForSelector('#near[data-go="'+i+'"]:visible')
  if(i%2)await p.click('.p'+i)
  else await p.keyboard.down('w')
  await p.waitForSelector('#inside:visible')
  await p.keyboard.up('w')
  console.log(i,await p.locator('#roomTitle').innerText())
  await p.keyboard.press('Escape')
  await p.waitForSelector(outside)
  assert.equal(parked,await p.locator('#parking').getAttribute('style'))
 }
 await p.keyboard.press('f')
 await p.waitForSelector('body[data-mode="driving"]')
 assert.deepEqual(errors,[])
}finally{await b.close()}
