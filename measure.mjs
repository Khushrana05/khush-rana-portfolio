import {chromium} from 'playwright-core'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage({viewport:{width:1280,height:720}})
const cd=await p.context().newCDPSession(p)
const heap=async()=>{await cd.send('HeapProfiler.collectGarbage');return Math.round((await cd.send('Runtime.getHeapUsage')).usedSize/1048576*10)/10}
await p.goto(new URL('./Khush-Rana.html',import.meta.url).href)
await p.waitForSelector('.ready',{state:'attached'})
console.log(await p.evaluate(()=>{const gl=document.querySelector('canvas').getContext('webgl2');return {ready:Math.round(performance.now()),gpu:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}}))
await p.click('.hero [data-go="7"]');await p.waitForTimeout(850)
await p.keyboard.down('ArrowRight')
console.log('Drive fps',await p.evaluate(()=>new Promise(done=>{let frames=0;const t0=performance.now();function tick(t){frames++;if(t-t0<2600)requestAnimationFrame(tick);else done(+(frames*1000/(t-t0)).toFixed(1))}requestAnimationFrame(tick)})))
await p.keyboard.up('ArrowRight')
await p.emulateMedia({reducedMotion:'reduce'})
for(let j=0;j<3;j++){
 for(const i of [1,2,3,4,5,6,0]){await p.click('nav [data-go="'+i+'"]');await p.waitForSelector(i?'#inside:visible':'body:not(.interior)')}
 await p.waitForTimeout(900);console.log('JS heap MiB',await heap())
}
}finally{await browser.close()}

