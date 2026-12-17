import {createIcons,CloudSun,Sun,Cloud,CloudRain,CloudRainWind,CloudLightning,CloudFog,Sunrise,RotateCcw,X} from 'lucide'
const seasons=['Monsoon','Summer','Winter','Autumn','Spring']
const skies=['Clear sky','Cloudy','Light rain','Heavy rain','Thunderstorm','Foggy','Misty morning']
const symbols=['sun','cloud','cloud-rain','cloud-rain-wind','cloud-lightning','cloud-fog','sunrise']
const colors=[
 ['#aac6bd','#326e58','#134b40','#95ba78'],
 ['#a7d7e3','#6b9d40','#276345','#e7cc66'],
 ['#c2d7df','#91acbc','#537888','#f8ffff'],
 ['#ffe0ae','#ce652d','#953f24','#efa52a'],
 ['#c1e5dc','#86b54d','#317859','#f7a5af']
]
function landscape(i){
 const [sky,mid,deep,light]=colors[i]
 return `<svg viewBox="0 0 84 62" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
 <rect width="84" height="62" fill="${sky}"/><circle cx="55" cy="16" r="9" fill="#fff2bf"/>
 <path d="M0 32 Q20 12 39 32 T84 22 V64 H0" fill="${mid}"/>
 <path d="M0 39 L84 32 V62 H0" fill="${i===2?light:deep}"/>
 <path d="M40 39 Q72 48 27 62 H54 Q77 50 43 39" fill="${sky}"/>
 <rect x="31" y="30" width="21" height="12" fill="#945731"/><path d="M26 32L41 20 57 32Z" fill="${i===2?light:'#55372a'}"/>
 <path d="M34 35h5v5h-5zm10 0h4v7h-4z" fill="#ffe38d"/>
 ${[9,21,64,79].map((x,j)=>`<g transform="translate(${x} ${j%2?7:0})"><path d="M0 23V48" stroke="#583628" stroke-width="3"/><ellipse cy="23" rx="${j%2?10:13}" ry="${j%2?14:19}" fill="${j%2?deep:mid}"/><circle cy="18" cx="-4" r="8" fill="${light}" opacity=".87"/></g>`).join('')}
 ${i===0?'<path d="M13 4l-4 9M26 12l-4 9M42 5l-4 9M65 10l-4 9M49 34l-4 9M27 39l-4 9M72 37l-4 9" stroke="white"/>':''}</svg>`
}
export function weatherPanel(change){
 const trigger=document.createElement('button'),panel=document.createElement('div')
 trigger.id='weather';trigger.setAttribute('aria-label','Season and weather');trigger.setAttribute('aria-expanded','false')
 trigger.setAttribute('aria-controls','climate');trigger.innerHTML='<i data-lucide="cloud-sun"></i>'
 document.querySelector('.utilities').prepend(trigger)
 panel.id='climate';panel.hidden=true;panel.setAttribute('role','region');panel.setAttribute('aria-label','Environment')
 document.querySelector('header').append(panel)
 panel.innerHTML=`<div class="weatherHead"><div><strong>Forest weather</strong><output aria-live="polite"></output></div><button aria-label="Close environment"><i data-lucide="x"></i></button></div>
 <h3>Season</h3><div class="seasons">${seasons.map((s,i)=>`<button data-season="${i}">${landscape(i)}${s}</button>`).join('')}</div>
 <h3>Weather</h3><div class="skies">${skies.map((s,i)=>`<button data-sky="${i}"><i data-lucide="${symbols[i]}"></i>${s}</button>`).join('')}</div>
 <button id="resetEnvironment"><i data-lucide="rotate-ccw"></i>Reset Environment</button>`
 createIcons({icons:{CloudSun,Sun,Cloud,CloudRain,CloudRainWind,CloudLightning,CloudFog,Sunrise,RotateCcw,X}})
 let season=0,weather=2
 function sync(){
  for(const b of panel.querySelectorAll('[data-season],[data-sky]'))b.setAttribute('aria-pressed',b.dataset.season!==undefined?Number(b.dataset.season)===season:Number(b.dataset.sky)===weather)
  trigger.title=panel.querySelector('output').textContent=seasons[season]+' · '+skies[weather]+(season===2&&(weather===2||weather===3)?' · Snowfall':'')
  trigger.setAttribute('aria-description',trigger.title)
  change(season,weather)
 }
 function open(value){
  panel.hidden=!value
  trigger.setAttribute('aria-expanded',value)
 }
 trigger.onclick=()=>open(panel.hidden)
 panel.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.id==='resetEnvironment'){season=0;weather=2}
  else if(b.dataset.season!==undefined)season=Number(b.dataset.season)
  else if(b.dataset.sky!==undefined)weather=Number(b.dataset.sky)
  else{open(false);trigger.focus();return}
  sync()
 }
 document.addEventListener('click',e=>{if(!panel.contains(e.target)&&!trigger.contains(e.target))open(false)})
 window.addEventListener('keydown',e=>{
  if(!panel.hidden&&e.key==='Escape'){e.stopImmediatePropagation();open(false);trigger.focus()}
 },true)
 sync()
}
