import {chromium} from 'playwright-core'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const page=await b.newPage({viewport:{width:1440,height:810},reducedMotion:'reduce'})
page.setDefaultTimeout(60000);await page.goto(new URL('./Khush-Rana.html',import.meta.url).href)
await page.waitForSelector('.ready',{state:'attached'})
await page.waitForSelector('body[data-mode]');await page.addStyleTag({content:'body{background:transparent}header,footer,#pins,main,#minimap,#reset,#ride,#intro{display:none!important}canvas{filter:none}'})
await page.waitForTimeout(800)
await page.locator('canvas').screenshot({path:'public/study.png',omitBackground:true})
await b.close()


