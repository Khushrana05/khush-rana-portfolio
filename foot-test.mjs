import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 for(const touch of [false,true]){
 const p=await b.newPage({viewport:touch?{width:390,height:844}:{width:1120,height:720},hasTouch:touch,isMobile:touch})
 const errors=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 p.setDefaultTimeout(40000)
 const snap=name=>p.screenshot({path:name+(touch?'Mobile':'Desktop')+'.jpg',quality:84})
 const mode=m=>p.waitForSelector('body[data-mode="'+m+'"]:not(.interior,.crossing)')
 const tap=s=>touch?p.tap(s):p.click(s)
 const F=()=>touch?tap('#ride'):p.keyboard.press('f')
 const pos=s=>p.locator(s).getAttribute('style')
 await p.goto(new URL('./Khush-Rana.html',import.meta.url).href)
 await mode('driving');await p.waitForSelector('.ready',{state:'attached'})
 await snap('startFoot')
 const park=await pos('#dot')
 await F();await mode('walking')
 await p.waitForTimeout(540);await snap('foot')
 assert.equal(park,await pos('#parking'))
 assert.notEqual(park,await pos('#dot'))
 console.log('exited',touch)
 if(!touch){
 const before=await pos('#dot')
 await p.keyboard.down('d');await p.waitForTimeout(800);await p.keyboard.up('d')
 assert.notEqual(before,await pos('#dot'))
 await tap('[data-route="3"]')
 await p.waitForSelector('#near:visible')
 await snap('atDoor')
 await p.keyboard.press('e')
 await p.waitForSelector('#inside:visible')
 console.log('inside')
 await p.keyboard.press('Escape');await mode('walking')
 assert.equal(park,await pos('#parking'))
 }
 await F();await mode('driving')
 assert.equal(park,await pos('#dot'))
 if(!touch){
 await p.keyboard.down('s');await p.waitForTimeout(800);await p.keyboard.up('s')
 assert.notEqual(park,await pos('#dot'))
 }
 assert.deepEqual(errors,[])
 console.log('boarded',touch)
 await p.close()
 }
}finally{await b.close()}
