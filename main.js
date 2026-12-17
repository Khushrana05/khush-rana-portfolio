import {forestSound} from './ambience.js'
import {weatherPanel} from './weather-panel.js'
import './weather.css'
let chosen=[0,2]
let audioZone=[0,0]
function cabinSound(inside,near){audioZone=[inside,near];ambience?.zone(inside,near)}
let ambience
window.addEventListener('distantstorm',()=>ambience?.rumble())
import {caseStudy,bindCase} from './cases.js'
import '@fontsource/ibm-plex-mono/latin-500.css'
import '@fontsource/space-grotesk/latin-500.css'
import '@fontsource/space-grotesk/latin-700.css'
import {createIcons,VolumeX,Volume2,Settings,Mouse,ArrowUpRight,ArrowRight,ArrowLeft,Compass,House,User,CodeXml,Layers,Briefcase,GraduationCap,Mail,X,Send,Check} from 'lucide'
const icons={VolumeX,Volume2,Settings,Mouse,ArrowUpRight,ArrowRight,ArrowLeft,Compass,House,User,CodeXml,Layers,Briefcase,GraduationCap,Mail,X,Send,Check}
const $=s=>document.querySelector(s), icon=s=>`<i data-lucide="${s}"></i>`, draw=()=>createIcons({icons})
const pages=['Home','About','Skills','Projects','Experience','Education','Contact','World']
const symbols=['house','user','code-xml','layers','briefcase','graduation-cap','mail']
const email='khushrana05@gmail.com', git='https://github.com/Khushrana05', linked='https://linkedin.com/in/khush-rana-ab1b1732b'
const external=(url,label,content)=>`<a href="${url}" aria-label="${label}" target="_blank" rel="noopener noreferrer">${content}</a>`
const github='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .7a11.6 11.6 0 0 0-3.7 22.6c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.5-1.3-1.3-1.7-1.3-1.7-1.1-.8.1-.8.1-.8 1.2.1 1.8 1.3 1.8 1.3 1 1.8 2.7 1.3 3.4 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.4-1.3-5.4-5.8 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11 11 0 0 1 6 0C17.3 4.8 18.3 5 18.3 5c.6 1.7.2 3 .1 3.3.8.8 1.2 1.9 1.2 3.2 0 4.5-2.8 5.5-5.4 5.8.5.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6A11.6 11.6 0 0 0 12 .7Z"/></svg>'
$('.social').innerHTML=external(git,'GitHub',github)+external(linked,'LinkedIn','<strong>in</strong>')+`<a aria-label="Email" href="mailto:${email}">${icon('mail')}</a>`
$('nav').innerHTML=symbols.map((s,i)=>`<button aria-label="${pages[i]}" data-go="${i}">${icon(s)}<span>${pages[i]}</span></button>`).join('')
const projects=[
 ['CoopGig','Jul – Dec 2026 · Team lead & cooperative admin portal developer','CoopGig helps people book local household services through a cooperative.','I led a six-person team and built the portal where administrators review worker identity documents, activate welfare benefits and resolve booking disputes.','JavaScript|HTML|CSS'],
 ['Multitasking AI Chatbot','Jan – Jun 2026 · Database management & testing','A legal guidance chatbot that keeps a history of each conversation.','I designed MySQL tables linking users, conversations and messages. I wrote test cases and used Postman to compare API responses with expected results.','MySQL|SQL|Postman'],
 ['AI-Based Smart Parking System','Jul – Dec 2025 · Backend developer','A parking app that recognizes vehicles by their number plates and tracks available spaces.','I built REST endpoints in Flask, integrated a number plate recognition service and connected Cloud Firestore to keep bookings and availability in sync.','Python|Flask|REST APIs|Firebase Cloud Firestore']
]
const skills=[
 ['Programming languages','Python|JavaScript|C++|SQL'],
 ['Web & backend development','Flask|Node.js|Express.js|REST API development & integration|JWT authentication|React.js|HTML|CSS|JSON|Flutter (basic)|OpenCV (basic)'],
 ['Databases','MySQL|SQLite|MongoDB|Firebase Cloud Firestore|Database design|Normalization'],
 ['Core computer science','DBMS|Data structures & algorithms (basic)|Object-oriented programming|Computer networks'],
 ['Developer tools & testing','Git|GitHub|Postman|API testing|Software testing|Test case writing']
]
const artwork=projects.map((_,i)=>window.offlineAssets?.['project'+i] || './project'+i+'.svg')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let detail=false,tab=0,world,page=0,item=0,context,sound=false
const auto=matchMedia('(pointer:coarse)').matches||navigator.hardwareConcurrency<=4?'Low':navigator.hardwareConcurrency>=12?'High':'Medium'
let quality=auto;try{quality=localStorage.getItem('kr-graphics')||auto}catch{}
function levels(){
 $('#levels').innerHTML=['Low','Medium','High'].map(q=>`<button data-level="${q}" aria-pressed="${quality===q}">${q}</button>`).join('')
 $('#mode').textContent=document.body.classList.contains('fallback')?'Forest map · WebGL unavailable':'Device recommendation · '+auto
}
function beep(){
 if(!sound)return
 if(!window.AudioContext)return;context??=new AudioContext()
 context.resume()
 const o=context.createOscillator(),g=context.createGain(),t=context.currentTime
 o.connect(g).connect(context.destination);o.frequency.value=465+page*43
 g.gain.setValueAtTime(.035,t);g.gain.exponentialRampToValueAtTime(.0001,t+.14);o.start();o.stop(t+.15)
}
function toggle(open){
 $('#options').hidden=!open;$('#settings').setAttribute('aria-expanded',open)
}
function tags(list){return '<div class="tags">'+list.split('|').map(t=>`<span>${t}</span>`).join('')+'</div>'}
function rows(data){return data.map(([date,title,detail])=>`<article><small>${date}</small><h3>${title}</h3>${detail?'<p>'+detail+'</p>':''}</article>`).join('')}
$('#minimap').insertAdjacentHTML('beforeend',pages.slice(1,7).map((name,i)=>`<button data-route="${i+1}" title="Go to ${name}" aria-label="Go to ${name}">${icon(symbols[i+1])}</button>`).join(''))
const hero=`<div class="hero"><h1><span class="hello">HELLO, I'M </span>KHUSH <br>RANA<em>.</em></h1>
<h2>SOFTWARE DEVELOPER <b>|</b> ENGINEERING STUDENT</h2>
<p>I build web applications, APIs and databases.</p>
<div class="actions"><button data-go="7" class="primary">${icon('compass')} Explore portfolio</button><button data-go="3">View projects ${icon('arrow-up-right')}</button></div></div>`
function content(){
 switch(page){
 case 1:return `<div class="identity"><b>KR</b><h3>Khush Rana</h3></div><small>Balaghat · Madhya Pradesh, India</small>
 <p>I'm studying Computer Science and Engineering at SISTec in Bhopal. I work with Python, JavaScript and the MERN stack to build full-stack applications.</p>
 <p>I led a team of six on CoopGig, designed chat history storage for a legal guidance chatbot and built APIs for a parking app. I'm looking for software development opportunities.</p>
 <div class="actions"><button data-go="2">My skills ${icon('code-xml')}</button><button data-go="5">Education ${icon('graduation-cap')}</button></div>`
 case 2:return skills.map(([title,list],i)=>`<button class="category" aria-expanded="${item===i}" data-item="${i}"><i>0${i+1}</i>${title}<span>${item===i?'−':'+'}</span></button>${item===i?tags(list):''}`).join('')
 case 3:return caseStudy(projects[item],item,tab,icon,external,git)
 case 4:return rows([['Feb 2026','MERN Stack Training','Sagar Institute of Science & Technology – GN'],['2025','Samadhan 2.0 Hackathon','Volunteer'],['Aug 2024','Web Development Training','Sagar Institute of Science & Technology – GN'],['ISTE SC MANIT','Public Relations Intern','Supported outreach and communication activities.']])
 case 5:return rows([['2023 – 2027 · Expected','B.Tech. in Computer Science and Engineering','Sagar Group of Institutions – SISTec, Bhopal · CGPA 6.74/10'],['2023 · MPBSE','Class XII · 74%','Vaidik Convent Higher Secondary School, Lalbarra'],['2021 · MPBSE','Class X · 73%','Vaidik Convent Higher Secondary School, Lalbarra'],
 ['Certification · Cisco','Python Essentials 1 & 2',''],
 ['Certification · Cisco Networking Academy','CCNA: Introduction to Networks',''],
 ['Certification · Cisco Networking Academy','CCNA: Switching, Routing, and Wireless Essentials',''],
 ['Certification · NPTEL','Database Management System','']])
 case 6:return `<a href="mailto:${email}">${email}</a><div class="links">${external(git,'GitHub','GitHub ↗')}${external(linked,'LinkedIn','LinkedIn ↗')}</div>
 <form><input required maxlength="80" name="sender" aria-label="Your name" placeholder="Your name"><input required type="email" name="reply" aria-label="Your email" placeholder="Your email"><textarea required maxlength="900" name="message" aria-label="Message" placeholder="Your message"></textarea><button class="primary">${icon('send')} Open email draft</button><small>Review and send in your email app.</small></form>`
 }
}
function inspect(n){
 if(page===0||page===7)return
 detail=true;tab=0;item=n;render()
 if(page===4||page===5){
  const row=document.querySelectorAll('article')[n]
  if(row){row.classList.add('chosen');row.scrollIntoView({block:'nearest'})}
 }
 const focus=page===6&&n>0?document.querySelectorAll('.links a')[n-1]:$('#view')
 focus?.focus({preventScroll:true})
}
function dismiss(){
 if(detail){detail=false;render();$('#insideAction').focus({preventScroll:true})}
 else navigate(page===7||page===0?0:7)
}
function render(){
 const indoor=page>0&&page<7&&!document.body.classList.contains('fallback')
 document.body.classList.toggle('reading',indoor&&detail)
 document.body.dataset.page=page
 $('nav').querySelectorAll('button').forEach((el,i)=>el.setAttribute('aria-current',i===page?'page':'false'))
 const pinIds=page===7||page===0?[1,2,3,4,5,6]:[]
 $('#pins').innerHTML=pinIds.map(id=>`<button class="pin p${id}" aria-label="${pages[id]}" data-go="${id}"><i>+</i><span>${pages[id]}</span></button>`).join('')
 if(page===3&&!indoor)$('#pins').innerHTML='<div class="deck">'+projects.map(([name],i)=>`<button data-number="${i+1}" aria-label="Show ${name}" aria-pressed="${i===item}" data-item="${i}" style="--order:${(i-item+4)%3-1}"><img alt="" src="${artwork[i]}"><span>${name}</span></button>`).join('')+'</div>'
 $('#view').innerHTML=page===0?hero:page===7?`<div class="map"><span class="desktopTip">Click a trail to travel or choose a cabin on the map</span><span class="touchTip">Drag to move · Tap a building to enter</span></div>`:`<section><div class="eyebrow district">0${page} / 06 &nbsp; · &nbsp; ${["","Profile","Learning center","Studio","Office","Campus","Post office"][page]}</div><div class="heading"><h1>${page===1?'About me':pages[page]}</h1><button aria-label="Back to village" data-go="7">${icon('x')}</button></div>${content()}</section>`
 $('#help').hidden=page!==0&&page!==7||document.body.classList.contains('fallback')
 if(indoor&&!detail)$('#view').replaceChildren()
 if(indoor&&detail){
  const back=$('.heading button')
  back.removeAttribute('data-go');back.dataset.dismiss='yes';back.setAttribute('aria-label','Resume walking')
 }
 if(page===3&&(!indoor||detail))bindCase($('section'))
 if(page===6&&(!indoor||detail))$('form').onsubmit=e=>{
  e.preventDefault()
  const {sender,reply,message}=e.target.elements
  location.href='mailto:'+email+'?subject='+encodeURIComponent('Portfolio enquiry from '+sender.value)+'&body='+encodeURIComponent(message.value+'\n\n'+sender.value+'\n'+reply.value)
 }
 draw();world?.change(page,item,quality,detail)
}
function navigate(i){
 if(page===i){if(i===0)$('#reset').click();return}
 detail=false;page=i;tab=0;item=0;render();$('#view').focus({preventScroll:true})
}
function select(i,restore){
 item=i;tab=0;render()
 if(restore)$(restore)?.focus({preventScroll:true})
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!e.target.closest('#options,#settings'))toggle(false)
 if(!b)return
 const d=b.dataset
 if(d.dismiss){dismiss()}else if(b.id==='help'){
  const hide=document.body.classList.toggle('noGuide')
  b.setAttribute('aria-expanded',!hide);document.body.classList.toggle('guideOpen',!hide)
 }else if(d.tab!==undefined){
  tab=+d.tab;render();document.querySelector('[data-tab="'+tab+'"]').focus({preventScroll:true})
 }else if(b.id==='audio'){
  sound=!sound
  if(window.AudioContext){
   context??=new AudioContext()
   context.resume()
   ambience??=forestSound(context)
   ambience.set(...chosen);ambience.zone(...audioZone);ambience.enable(sound)
  }
  b.setAttribute('aria-pressed',sound);b.innerHTML=icon(sound?'volume-2':'volume-x');draw()
 }else if(b.id==='settings')toggle($('#options').hidden)
 else if(d.level){quality=d.level;try{localStorage.setItem('kr-graphics',quality)}catch{}levels();world?.change(page,item,quality,detail);toggle(false);$('#settings').focus()}
 else if(d.go!==undefined){if(!b.matches('.pin')||!world?.approach(+d.go))navigate(+d.go)}
 else if(d.item!==undefined)select(+d.item,`[data-item="${d.item}"]`)
 else if(d.step)select((item+Number(d.step)+3)%3,`[data-step="${d.step}"]`)
 beep()
})
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  if(!$('#options').hidden){toggle(false);$('#settings').focus()}else dismiss()
  return
 }
 if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest('form,input,textarea,select'))return
 const dir=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0
 if(world&&!detail)return
 if(page===3&&['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();select((item+(e.key==='ArrowUp'?2:1))%3,'.selector button');beep();return}
 if(dir){navigate(((page%7)+dir+7)%7);beep()}
})
$('#audio').innerHTML=icon('volume-x')
weatherPanel((season,weather)=>{
 chosen=[season,weather]
 world?.environment(...chosen)
 ambience?.set(...chosen)
})
render();levels()
const boot=$('#boot')
let progress=0
const tick=setInterval(()=>{progress+=(96-progress)*.15;$('progress').value=progress;$('#boot output').value=Math.floor(progress)+'%'},45)
function finish(){
 clearInterval(tick);$('progress').value=100;$('#boot output').value='100%';boot.classList.add('ready')
}
function fallback(){
 world?.dispose();world=null;document.body.classList.remove('prints','interior','crossing');$('#inside').hidden=true;document.querySelectorAll('.pin').forEach(p=>p.removeAttribute('style'));document.body.classList.add('fallback');render();levels()
}
$('canvas').addEventListener('webglcontextlost',fallback)
setTimeout(finish,8500)
if(!document.querySelector('canvas').getContext('webgl2',{alpha:true,antialias:true})){fallback();finish()}else import('./world.js').then(m=>m.createWorld($('canvas'),quality,motion,artwork,projects.map(p=>p[0]),navigate,inspect,cabinSound)).then(w=>{
 world=w;world.environment(...chosen);world.change(page,item,quality,detail)
}).catch(err=>{console.warn(err);fallback()}).finally(finish)
window.addEventListener('pagehide',e=>{if(!e.persisted)world?.dispose()})







