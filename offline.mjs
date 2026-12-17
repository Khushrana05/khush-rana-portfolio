import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
const read=p=>readFileSync('dist/'+p)
const data=(file,type)=>'data:'+type+';base64,'+read(file).toString('base64')
const files=readdirSync('dist/assets')
const asset=re=>'assets/'+files.find(f=>re.test(f))
const css=read(asset(/\.css$/)).toString().replace(/url\(([^)]+)\)/g,(_,p)=>{
 const ext=p.split('.').pop()
 const file=p.startsWith('../')?p.slice(3):'assets/'+p.slice(2)
 return 'url('+data(file,ext==='png'?'image/png':'font/'+ext)+')'
})
const offlineAssets={}
for(let i=0;i<3;i++)offlineAssets['project'+i]=data('project'+i+'.svg','image/svg+xml')
const script=read(asset(/^index-.*js$/)).toString().replace(/\.\/world-[\w-]+\.js/,data(asset(/^world-.*js$/),'text/javascript'))
const html=read('index.html').toString().replace(/<script type="module".*?<\/script>/,'').replace(/<link rel="stylesheet".*?>/,()=>'<style>'+css+'</style>').replace('</body>',()=>'<script type="module">window.offlineAssets='+JSON.stringify(offlineAssets)+';\n'+script+'</script></body>')
writeFileSync('Khush-Rana.html',html)

