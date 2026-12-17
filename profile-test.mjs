import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce',hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(new URL('./Khush-Rana.html',import.meta.url).href)
 const nav=i=>p.click('nav [data-go="'+i+'"]')
 await p.waitForSelector('body[data-mode]')
 await nav(3)
 for(const [i,name] of ['CoopGig','Multitasking AI Chatbot','AI-Based Smart Parking System'].entries()){
  await p.click('[data-spot="'+i+'"]')
  assert.equal(await p.textContent('section h3'),name)
  await p.click('[data-tab="1"]')
  assert.equal(await p.locator('.flow li').count(),3)
  await p.click('[data-tab="2"]')
  await p.click(['[data-decision="Approved"]','[data-check="42,17"]','[data-lot="1"]'][i])
  assert((await p.textContent('.caseBody output')).includes(['Approved','Fail','3 spaces'][i]))
  await p.click('[data-dismiss]')
 }
 await nav(5)
 await p.click('[data-spot="3"]')
 assert.equal(await p.locator('article').count(),7)
 assert.match(await p.textContent('article.chosen'),/Python Essentials/)
 await p.setViewportSize({width:390,height:844})
 await nav(2)
 await p.tap('#insideAction')
 await p.tap('[data-item="1"]')
 assert.match(await p.textContent('.tags'),/Flask/)
 await nav(3)
 await p.tap('#insideAction')
 await p.tap('[data-step="-1"]')
 assert.match(await p.textContent('section h3'),/AI-Based/)
 assert(await p.locator('section').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
 assert.deepEqual(errors,[])
 console.log('Project exhibits, three demos, certifications, mobile skills and gallery passed')
}finally{await browser.close()}
