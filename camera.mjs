import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
for(const fallback of [true,false]){
 const b=await chromium.launch({channel:'chrome',args:[fallback?'--disable-webgl':'--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1366,height:768}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,160))})
  await p.goto(new URL('./Khush-Rana.html',import.meta.url).href)
  await p.waitForSelector('.ready',{state:'attached'})
  await p.waitForTimeout(800)
  assert.equal(await p.locator('.fallback').count(),Number(fallback))
  if(!fallback){
   const pin=p.locator('.p1')
   const before=await pin.boundingBox()
   await p.mouse.move(103,402);await p.waitForTimeout(700)
   const after=await pin.boundingBox()
   assert.ok(Math.abs(before.x-after.x)+Math.abs(before.y-after.y)>3)
   await p.mouse.wheel(0,260);await p.waitForTimeout(900)
   assert.equal(await p.locator('body').getAttribute('data-page'),'7')
   await p.keyboard.down('w');await p.waitForTimeout(520);await p.keyboard.up('w')
   assert.ok(await p.locator('#dot').evaluate(el=>parseFloat(el.style.top)<63))
   await p.keyboard.press('r')
  }
  await p.click('nav [data-go="3"]')
  await p.waitForTimeout(1100)
  if(!fallback){
   await p.waitForSelector('#inside:visible');await p.mouse.click(683,352)
   await p.waitForTimeout(700)
   assert.equal(await p.textContent('section h3'),'Multitasking AI Chatbot')
  }else{
   await p.click('[data-step="1"]')
   await p.click('[data-tab="2"]')
   await p.click('[data-check="42,42"]')
   assert.match(await p.textContent('.caseBody output'),/Pass/)
  }
  for(const [width,height] of [[320,568],[390,844],[768,1024],[844,390],[1440,900]]){
   await p.setViewportSize({width,height})
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth===innerWidth))
  }
  assert.deepEqual(errors,[])
  console.log(fallback?'Fallback passed':'Camera, zoom, WASD and 3D selection passed')
 }finally{await b.close()}
}
