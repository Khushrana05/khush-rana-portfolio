import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
for(const offline of [true,false]){
const p=await b.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'})
const errors=[]
p.on('pageerror',e=>errors.push(e.message.slice(0,120)))
p.setDefaultTimeout(6000)
if(offline)await p.goto(new URL('./Khush-Rana.html',import.meta.url).href)
else{
await p.route('https://portfolio.test/**',route=>route.fulfill({path:'dist'+(new URL(route.request().url()).pathname==='/'?'/index.html':new URL(route.request().url()).pathname)}))
await p.goto('https://portfolio.test/')
}
await p.waitForSelector('.ready',{state:'attached'})
await p.waitForTimeout(900)
assert.equal(await p.locator('.fallback').count(),0)
await p.screenshot({path:offline?'desktop.jpg':'production.jpg'})
await p.click('#settings');await p.click('[data-level="Low"]')
await p.click('.hero [data-go="7"]')
await p.click('.p3');await p.click('#insideAction')
await p.waitForFunction(()=>[...document.images].every(img=>img.naturalWidth))
await p.click('[data-step="1"]')
assert.equal(await p.textContent('h3'),'Multitasking AI Chatbot')
await p.click('[data-step="1"]')
await p.screenshot({path:'gallery.jpg'})
await p.keyboard.press('Escape');await p.click('nav [data-go="0"]')
for(const [width,height] of [[390,844],[320,568],[768,1024],[844,390]]){
 await p.setViewportSize({width,height})
 await p.waitForTimeout(260);if(width===390)await p.screenshot({path:'phone.jpg'})
 for(const i of [1,2,3,4,5,6,0]){
  await p.click('nav [data-go="'+i+'"]')
  if(i)await p.click('#insideAction')
  if(i===2)await p.click('.category[data-item="3"]')
  if(i===3&&width===390){await p.waitForTimeout(350);await p.screenshot({path:'mobile-project.jpg'})}
  const bad=await p.evaluate(()=>[...document.querySelectorAll('nav button,.hero button,.pin,section')].filter(n=>{let r=n.getBoundingClientRect();return r.left< -1||r.right>innerWidth+1||r.top<0||r.bottom>innerHeight+1}).map(n=>n.textContent))
  assert.deepEqual(bad,[],String(width)+" / "+i)
 }
}
await p.click('nav [data-go="1"]')
await p.click('#insideAction');assert.equal(await p.textContent('main h1'),'About me')
await p.evaluate(()=>document.querySelector('canvas').dispatchEvent(new Event('webglcontextlost')))
await p.click('nav [data-go="6"]')
assert.equal(await p.locator('.fallback form').count(),1)
assert.deepEqual(errors,[])
console.log(offline?'Offline OK':'Production OK')
await p.close()
}
}finally{await b.close()}




