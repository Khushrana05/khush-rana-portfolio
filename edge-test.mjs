import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:900,height:620}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(new URL('./Khush-Rana.html',import.meta.url).href)
 await p.waitForSelector('#ride:visible')
 const hold=async(key,coord,threshold,sign=1)=>{
  await p.keyboard.down(key)
  await p.waitForFunction(([c,t,s])=>s*(parseFloat(document.querySelector('#dot').style[c])-t)>0,[coord,threshold,sign])
  await p.keyboard.up(key)
 }
 await p.keyboard.down('Shift')
 await hold('ArrowRight','left',89.6)
 await hold('s','top',92.6)
 await p.waitForTimeout(600)
 await p.screenshot({path:'perimeter.jpg'})
 await p.keyboard.down('a')
 await hold('w','top',78,-1)
 await p.keyboard.up('a')
 await p.keyboard.up('Shift')
 await p.click('[data-route="1"]')
 await p.waitForSelector('#near[data-go="1"]:visible')
 assert.deepEqual(errors,[])
 console.log('Perimeter and diagonal return passed')
}finally{await b.close()}
