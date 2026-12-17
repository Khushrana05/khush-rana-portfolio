// The examples are local illustrations, independent of the original applications.
const studies=[
 {type:'Cooperative gig services platform',flow:[['Identity review','Review identity documents submitted by a worker.'],['Welfare benefits','Activate benefits for eligible workers.'],['Booking disputes','Review a service booking and resolve the dispute.']],detail:'These are three tasks a cooperative administrator can handle in the portal.'},
 {type:'Legal guidance · Data & testing',flow:[['User','Identify whose chat history to retrieve.'],['Conversation','Find the conversations linked to that user.'],['Messages','Load the messages for the selected conversation.']],detail:'A test case can check that a response contains messages from only the requested conversation.'},
 {type:'Parking · Backend',flow:[['Vehicle identification','Read a number plate using the recognition service.'],['API request','Handle parking requests through Flask endpoints.'],['Availability','Keep the booking and space status in sync in Cloud Firestore.']],detail:'A booked space should no longer appear in the list of available spaces.'}
]
export function caseStudy(project,i,tab,icon,external,git){
 const [title,date,desc,work,tech,url]=project,s=studies[i]
 const tabs=['Overview','System flow','Try it']
 const link=url?external(url,'Smart Parking on GitHub','Repository '+icon('arrow-up-right')):external(git,'Khush Rana’s GitHub profile','GitHub profile '+icon('arrow-up-right'))
 const overview=`<p>${desc}</p><div class="tags">${tech.split('|').map(t=>'<span>'+t+'</span>').join('')}</div><h4>My contribution</h4><p>${work}</p>`
 const layers=[
  ['Workers','Benefits','Bookings'],
  ['Users','Conversations','Messages'],
  ['Plate reader','Flask API','Firestore']
 ][i]
 const diagram='<div class="architecture" aria-label="Simplified architecture">'+layers.map((label,index)=>'<div><small>'+[['Review','Activate','Resolve'],['Account','Thread','History'],['Input','Backend','Data']][i][index]+'</small><strong>'+label+'</strong></div>').join('<b aria-hidden="true">→</b>')+'</div>'
 const flow=diagram+`<ol class="flow">${s.flow.map(([label,info],j)=>`<li><b>0${j+1}</b><div><strong>${label}</strong><p>${info}</p></div></li>`).join('')}</ol><p>${s.detail}</p>`
 const demos=[
 `<p>A worker has submitted an identity document. Choose a review decision.</p><div class="roles"><button data-decision="Approved">Approve</button><button data-decision="Revision requested">Request revision</button></div><output aria-live="polite">Review pending</output>`,
 `<p>Test a sample API response for conversation 42. Every message must belong to that conversation.</p><div class="roles"><button data-check="42,42">Matching IDs</button><button data-check="42,17">Mixed IDs</button></div><output aria-live="polite">Choose a response to test.</output>`,
 `<p>Choose an open space to reserve it. Select it again to release it.</p><div class="lots">${[1,2,3,4,5,6].map(n=>`<button data-lot="${n}" aria-pressed="false" ${n===2||n===4?'disabled':''}>A0${n}</button>`).join('')}</div><output>4 spaces available</output>`]
 return `<div class="selector"><button data-step="-1" aria-label="Previous project">${icon('arrow-left')}</button>0${i+1} / 03<button data-step="1" aria-label="Next project">${icon('arrow-right')}</button></div>
 <div class="eyebrow">${s.type}</div><h3>${title}</h3><small>${date}</small>
 <div class="caseTabs">${tabs.map((label,j)=>`<button data-tab="${j}" aria-pressed="${j===tab}">${label}</button>`).join('')}</div>
 <div class="caseBody">${tab===0?overview:tab===1?flow:'<h4>Interactive example · Sample data</h4>'+demos[i]}</div>
 <div class="caseLink">${link}</div>`
}
export function bindCase(section){
 const output=section.querySelector('output')
 if(!output)return
 section.querySelectorAll('[data-lot]').forEach(b=>b.onclick=()=>{
  b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true')
  const left=section.querySelectorAll('[data-lot]:enabled[aria-pressed=false]').length
  output.textContent=left+' space'+(left===1?'':'s')+' available'
 })
 section.querySelectorAll('[data-decision],[data-check]').forEach(b=>b.onclick=()=>{
  section.querySelectorAll('.roles button').forEach(el=>el.setAttribute('aria-pressed',el===b))
  const ids=b.dataset.check?.split(',')
  output.textContent=ids?(ids.every(id=>id==='42')?'Pass · Both messages belong to conversation 42.':'Fail · The second message belongs to conversation 17.'):b.dataset.decision
 })
}
