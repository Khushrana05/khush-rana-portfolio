import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,120))})
 p.on('requestfailed',r=>errors.push(r.url().slice(0,80)))
 p.setDefaultTimeout(12000)
 await p.goto(new URL('./Khush-Rana.html',import.meta.url).href)
 await p.waitForSelector('.ready',{state:'attached'})
 await p.click('#help')
 assert.equal(await p.isVisible('footer'),false)
 await p.click('#help')
 for(const q of ['High','Medium','Low']){
  await p.click('#settings');await p.click('[data-level="'+q+'"]')
 }
 for(const i of [1,2,3,4,5,6]){
  await p.click('[data-route="'+i+'"]')
  await p.waitForSelector('#near[data-go="'+i+'"]:visible')
  const rect=await p.locator('.p'+i).boundingBox()
  assert.ok(rect,'missing pin '+i)
  await p.mouse.click(rect.x+rect.width/2,rect.y-45)
  await p.waitForSelector('body[data-page="'+i+'"] #inside:visible')
  console.log('3D hit',i)
  await p.keyboard.press('Escape')
 }
 await p.click('nav [data-go="3"]')
 for(let i=0;i<3;i++){
  await p.click('[data-spot="'+i+'"]')
  await p.click('[data-tab="1"]')
  assert.equal(await p.locator('.flow li').count(),3);assert.equal(await p.locator('.architecture div').count(),3);if(i===1)await p.screenshot({path:'architecture.jpg'})
  await p.click('[data-tab="2"]')
  if(i===0)await p.click('[data-decision="Approved"]')
  if(i===1)await p.click('[data-check="42,42"]')
  if(i===2)await p.click('[data-lot="1"]')
  const out=await p.locator('.caseBody output').textContent()
  console.log(out)
  assert.ok(out.includes(['Approved','Pass','3 spaces'][i]));await p.click('[data-dismiss]')
 }
 await p.click('nav [data-go="2"]')
 await p.click('#insideAction')
 for(let i=0;i<5;i++){
  await p.click('.category[data-item="'+i+'"]')
  assert.ok(await p.locator('.tags span').count())
 }
 await p.click('nav [data-go="6"]')
 await p.click('#insideAction');assert.equal(await p.locator('form').evaluate(f=>f.checkValidity()),false)
 await p.fill('[name=sender]','Sample visitor')
 await p.fill('[name=reply]','sample@example.org')
 await p.fill('textarea','Portfolio enquiry')
 assert.equal(await p.locator('form').evaluate(f=>f.checkValidity()),true)
 assert.deepEqual(errors,[])
 console.log('QA passed')
}finally{await b.close()}

