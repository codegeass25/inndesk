let info,q={guests:2},t,maxGuests=2
const plusDay=d=>new Date(Date.parse(d)+86400000).toISOString().slice(0,10)
const labelStay=()=>q.package==='night'?info.n+' night'+(info.n===1?'':'s'):q.package.slice(1)+(q.package==='h1'?' hour':' hours')
const stayTimes=()=>fmt(info.start)+' – '+fmt(info.due,q.from===q.to)+' · Manila'
const breakdown=()=>q.package==='night'?money(t.unit)+' × '+labelStay():labelStay()+' · '+money(t.total)
const shell=(title,body,back)=>{root.innerHTML=bar(info.s)+`<main>${title?`<h1>${btn(icon('chevron')+'<span class="sr">Back</span>',back,'','plain')} ${title}</h1>`:''}${body}</main>`;scrollTo(0,0)}
const cover=(t,f)=>'<div style="--crop:'+Number(t.crop??50)+'%">'+img(f,t.alt,'cover')+'</div>'
const details=t=>`<h2>${esc(t.name)}</h2><div>${icon('person')} Up to ${t.capacity} guests</div><div>${icon('bed')} ${esc(t.beds)}</div>`
function home(){
 const s=info.s
 if(!Array.isArray(s.hours))throw Error('Hourly booking requires the updated InnDesk server. Restart the backend and refresh.')
 const next=local(Math.ceil((Date.now()+15*60000)/900000)*900000)
 if(!q.from){
  q.from=next.slice(0,10);q.to=q.from;q.time=next.slice(11)
  q.package=s.hours.length?'h'+s.hours[0]:'night'
 }
 if(!s.hours.some(h=>'h'+h===q.package)&&q.package!=='night')q.package=s.hours.length?'h'+s.hours[0]:'night'
 const choices=[...s.hours.map(h=>['h'+h,h+' hour'+(h===1?'':'s')]),['night','Overnight']]
 const picker=(k,label,min)=>`<label class="picker">${icon('calendar')}<span>${label}<b>${shortDay(q[k])}</b></span><input aria-label="${label}" type="date" name="${k}" value="${q[k]}" min="${min}" required></label>`
 const count=maxGuests
 q.guests=Math.min(q.guests,count)
 root.innerHTML=bar(s)+`<section class="hero ${s.hero==='hero.jpg'?'original':''}">${img(s.hero,'','scene')}${s.hero==='hero.jpg'?'<div aria-hidden="true" class="room-scene"><i></i><i></i><i></i></div>':''}<div class="landing"><div><h1>${esc(s.title)}</h1><p>${esc(s.intro)}</p></div><form id="find" class="box"><div class="length">${select('Stay duration','package',choices,q.package)}${icon('down')}</div><div class="pair">${picker('from','Check-in',date())}${picker('to','Check-out',q.from)}</div><div class="hour-line">${input('Check-in time','time',q.time,'time')}<div>Check-out<b id="dueTime"></b></div></div><small id="timing" aria-live="polite"></small><label class="party">${icon('people')}<span>Guests<select name="guests" aria-label="Guests">${Array.from({length:count},(_,i)=>`<option value="${i+1}" ${q.guests===i+1?'selected':''}>${i+1} guest${i?'s':''}</option>`).join('')}</select></span>${icon('down')}</label><button class="primary">Check availability</button></form></div></section>`
 const f=$('#find')
 f.onchange=e=>{
  const {from,to,time}=f.elements
  if(!from.value||!time.value)return
  const changed=e?.target.name
  const setPkg=k=>{f.elements.package.value=k}
  to.min=from.value
  if(changed==='to'&&to.value){
   if(to.value===from.value&&f.elements.package.value==='night'&&s.hours.length)setPkg('h'+s.hours[0])
   if(to.value>from.value)setPkg('night')
  }
  const pkg=f.elements.package.value,night=pkg==='night'
  if(night){
   if(!to.value||to.value<=from.value)to.value=plusDay(from.value)
   if(changed==='package'||changed==='to'||changed==='from'){
    const proposed=from.value+'T'+s.arrival
    time.value=proposed>=next?s.arrival:next.slice(11)
   }
  }
  const start=Date.parse(from.value+'T'+time.value+':00+08:00')
  const due=night?Date.parse(to.value+'T'+s.departure+':00+08:00'):start+Number(pkg.slice(1))*3600000
  if(!Number.isFinite(due))return
  if(!night)to.value=local(due).slice(0,10)
  for(const x of [from,to])x.closest('label').querySelector('b').textContent=shortDay(x.value)
  $('#dueTime').textContent=fmt(due,true)
  $('#timing').textContent=(night?'Overnight':from.value===to.value?'Same day':'Ends '+shortDay(to.value))+' · Manila time'
  Object.assign(q,{from:from.value,to:to.value,time:time.value,package:pkg,guests:+f.elements.guests.value})
 }
 f.onchange()
}
async function action(a,id){
 if(a==='menu')return shell('Inn information',`<section class="box"><h2>${esc(info.s.brand)}</h2><p>${esc(info.s.contact)}</p><p>${esc(info.s.policies)}</p>${btn('Find a stay','home','','primary')}</section>`,'home')
 if(a==='home')return home()
 if(a==='rooms'){
 info=await api('catalog',q)
 shell('Choose a room',`<p>${labelStay()} · ${stayTimes()}</p><div class="cards">${info.types.map(r=>`<article class="${r.photos.startsWith('twin.jpg')?'twin':''}"><div class="room-photo">${cover(r,r.photos.split(',')[0])}${btn('Photos & details ›','detail',r.id,'room-info')}</div><div class="inside">${details(r)}<div class="row"><strong>${money(r.total)} <small>/ stay</small></strong>${btn('Select room','review',r.id,'primary compact')}</div></div></article>`).join('')||'No rooms available. Please try different dates.'}</div>`,'home')
 }else if(a==='detail'){
 t=info.types.find(r=>r.id===+id)||t
 shell('Room details',`<article>${t.photos.split(',').map(f=>cover(t,f)).join('')}<div class="inside">${details(t)}<p>${esc(t.description)}</p><p>${esc(t.amenities)}</p><p>${stayTimes()}</p><p>${esc(info.s.policies)}</p><p>${breakdown()}</p><h2>${money(t.total)}</h2>${btn('Continue','review','','primary')}</div></article>`,'rooms')
 }else if(a==='review'){
 if(id)t=info.types.find(r=>r.id===+id)
 const methods=providers.filter(k=>info.s[k])
 shell('Review request',`<p>${stayTimes()}</p><div class="box summary">${img(t.photos.split(',')[0],t.alt)}<div><h2>${esc(t.name)}</h2><div>${icon('calendar')}<span>${labelStay()}<br>${shortDay(q.from)}</span></div><div>${icon('people')} ${q.guests} guest${q.guests===1?'':'s'}</div></div></div>${info.s.policies?'<p class="policy">'+esc(info.s.policies)+'</p>':''}<form id="request"><h2>Payment details</h2>${info.s.live?paymentPicks(methods):''}${smsField(info.s)}<div class="sand"><div class="row"><h2>Total</h2><strong>${money(t.total)}</strong></div>${breakdown()}</div>${info.s.live?`<small>We’ll hold your room for ${info.s.hold} minutes while staff verify payment.</small><button class="primary">Request to book</button>`:'Preview only · Online bookings are closed.'}</form>`,'rooms')
 }
}
async function submit(a,p){
 if(a==='find'){q={...p,guests:+p.guests};return action('rooms')}
 consent(p);const r=await api('request',{...q,...p,type:t.id,quote:t.total,expectedDue:info.due})
 location.assign('/track.html#'+r.secret)
}
task(async()=>{info=await api('catalog');maxGuests=Math.max(1,...info.types.map(t=>t.capacity));home()})
