let info,q={guests:2},t,maxGuests=2
const plusDay=d=>new Date(Date.parse(d)+86400000).toISOString().slice(0,10)
const labelStay=()=>q.package==='night'?info.n+' night'+(info.n===1?'':'s'):q.package.slice(1)+(q.package==='h1'?' hour':' hours')
const stayTimes=()=>fmt(info.start)+' – '+fmt(info.due,q.from===q.to)+' · Manila'
const breakdown=()=>q.package==='night'?money(t.unit)+' × '+labelStay():labelStay()+' · '+money(t.total)
const shell=(title,body,back)=>{root.innerHTML=bar(info.s)+`<main>${title?`<h1>${btn(icon('chevron')+'<span class="sr">Back</span>',back,'','plain')} ${title}</h1>`:''}${body}</main>`;scrollTo(0,0)}
const samplePhoto=f=>['room103.png','room105.png','queen.jpg','twin.jpg'].includes(f)
const cover=(t,f)=>'<div style="--crop:'+Number(t.crop??50)+'%">'+img(f,t.alt,'cover')+(samplePhoto(f)?'<small class="sample-tag">Sample photo</small>':'')+'</div>'
const roomTitle=t=>(/^\d+$/.test(t.label)?'Room ':'')+esc(t.label)
const details=t=>`<h2>${roomTitle(t)}</h2><b>${esc(t.name)}</b><div>${icon('person')} Up to ${t.capacity} guests</div><div>${icon('bed')} ${esc(t.beds)}</div>`
function innInformation(s){
 const line=(title,value)=>value?`<div><b>${title}</b><p>${esc(value)}</p></div>`:''
 const clock=v=>fmt(Date.parse('2026-01-01T'+v+':00+08:00'),true)
 return `<details class="inn-info"><summary>${icon('home')}<span>Inn information${s.address?'<small class="location-line">'+esc(s.address)+'</small>':''}<small>Overnight · ${clock(s.arrival)} – ${clock(s.departure)}</small></span>${icon('down')}</summary>
 <section><h2>${esc(s.brand)}</h2><p>${esc(s.about||s.intro)}</p><div class="info-grid">${line('Address',s.address)}${line('Contact',s.contact)}${line('Amenities',s.highlights)}${line('Policies',s.policies)}${line('Overnight hours','Check-in '+clock(s.arrival)+' · Check-out '+clock(s.departure)+' (Manila)')}</div></section></details>`
}
function home(){
 const s=info.s
 if(!Array.isArray(s.hours))throw Error('Hourly booking requires a server update. Restart the backend and refresh.')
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
 root.innerHTML=bar(s)+innInformation(s)+`<section class="hero ${s.hero==='hero.jpg'?'original':''}">${img(s.hero,'','scene')}${s.hero==='hero.jpg'?'<div aria-hidden="true" class="room-scene"><i></i><i></i><i></i></div>':''}<div class="landing"><div><h1>${esc(s.title)}</h1><p>${esc(s.intro)}</p></div><form id="find" class="box"><div class="length">${select('Stay duration','package',choices,q.package)}${icon('down')}</div><div class="pair">${picker('from','Check-in',date())}${picker('to','Check-out',q.from)}</div><div class="hour-line">${input('Check-in time','time',q.time,'time')}<div>Check-out<b id="dueTime"></b></div></div><small id="timing" aria-live="polite"></small><label class="party">${icon('people')}<span>Guests<select name="guests" aria-label="Guests">${Array.from({length:count},(_,i)=>`<option value="${i+1}" ${q.guests===i+1?'selected':''}>${i+1} guest${i?'s':''}</option>`).join('')}</select></span>${icon('down')}</label><button class="primary">Check availability</button></form></div></section>`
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
async function action(a,id,updated){
 if(a==='menu'&&$('.inn-info')){const panel=$('.inn-info');panel.open=!panel.open;panel.scrollIntoView({block:'start'});return}
 if(a==='menu')return shell('Inn information',`<section class="box"><h2>${esc(info.s.brand)}</h2><p>${esc(info.s.contact)}</p><p>${esc(info.s.policies)}</p>${btn('Find a stay','home','','primary')}</section>`,'home')
 if(a==='home')return home()
 if(a==='rooms'){
 info=updated||await api('catalog',q)
 if(!Array.isArray(info.rooms))throw Error('Restart the booking server and refresh.')
 shell('Choose a room',`<p>${info.rooms.length} available · ${labelStay()} · ${stayTimes()}</p><div class="cards">${info.rooms.map(r=>`<article class="${r.photos.startsWith('twin.jpg')?'twin':''}"><div class="room-photo">${cover(r,r.photos.split(',')[0])}${btn('Photos & details ›','detail',r.id,'room-info')}</div><div class="inside">${details(r)}<div class="row"><strong>${money(r.total)} <small>/ stay</small></strong>${btn('Select room','review',r.id,'primary compact')}</div></div></article>`).join('')||'No rooms available. Please try different dates.'}</div>`,'home')
 }else if(a==='detail'){
 t=info.rooms.find(r=>r.id===+id)||t
 shell('Room details',`<article>${t.photos.split(',').map(f=>cover(t,f)).join('')}<div class="inside">${details(t)}<p>${esc(t.description)}</p><p>${esc(t.amenities)}</p><p>${stayTimes()}</p><p>${esc(info.s.policies)}</p><p>${breakdown()}</p><h2>${money(t.total)}</h2>${btn('Continue','review','','primary')}</div></article>`,'rooms')
 }else if(a==='review'){
 if(id)t=info.rooms.find(r=>r.id===+id)
 const methods=providers.filter(k=>info.s[k])
 shell('Review request',`<p>${stayTimes()}</p><div class="box summary">${img(t.photos.split(',')[0],t.alt)}<div><h2>${roomTitle(t)}</h2><b>${esc(t.name)}</b><div>${icon('calendar')}<span>${labelStay()}<br>${shortDay(q.from)}</span></div><div>${icon('people')} ${q.guests} guest${q.guests===1?'':'s'}</div></div></div>${info.s.policies?'<p class="policy">'+esc(info.s.policies)+'</p>':''}<form id="request"><h2>Payment details</h2>${info.s.live?paymentPicks(methods):''}${smsField(info.s)}<div class="sand"><div class="row"><h2>Total</h2><strong>${money(t.total)}</strong></div>${breakdown()}</div>${info.s.live?`<small>We’ll hold your room for ${info.s.hold} minutes while staff verify payment.</small><button class="primary">Request to book</button>`:'Preview only · Online bookings are closed.'}</form>`,'rooms')
 }
}
let checking=false
async function refreshRooms(){
 const list=$('.cards'),form=$('#find')
 if((!list&&!form)||busy||checking||document.hidden||!navigator.onLine)return
 checking=true
 try{
  if(form){
   const catalog=await api('catalog')
   if(!form.isConnected||busy)return
   const limit=Math.max(1,...catalog.rooms.map(r=>r.capacity))
   if(limit!==maxGuests||JSON.stringify(info.s.hours)!==JSON.stringify(catalog.s.hours)){
    const chosen=form.elements.package.value
    maxGuests=limit
    const n=form.elements.guests
    n.innerHTML=Array.from({length:limit},(_,i)=>`<option value="${i+1}">${i+1} guest${i?'s':''}</option>`).join('')
    n.value=String(Math.min(q.guests,limit))
    form.elements.package.innerHTML=catalog.s.hours.map(h=>`<option value="h${h}">${h} hour${h===1?'':'s'}</option>`).join('')+'<option value="night">Overnight</option>'
    if(chosen==='night'||catalog.s.hours.some(h=>'h'+h===chosen))form.elements.package.value=chosen
    info.s.hours=catalog.s.hours
    form.onchange()
    warn('Available durations or capacity changed. Check your selection.')
   }
   return
  }
  const fresh=await api('catalog',q)
  if(busy||!list.isConnected)return
  if(JSON.stringify(fresh)!==JSON.stringify(info)||list.dataset.stale){
   const y=scrollY
   await action('rooms',null,fresh)
   scrollTo(0,y)
   if(list.dataset.stale)warn('')
  }
 }catch(e){
  if(list?.isConnected&&!busy){
   list.dataset.stale='1'
   list.inert=true
   warn('Availability could not be refreshed. Go back to check your dates or reconnect.')
  }
 }finally{checking=false}
}
setInterval(refreshRooms,15000)
document.addEventListener('visibilitychange',refreshRooms)
window.addEventListener('online',refreshRooms)
async function submit(a,p){
 if(a==='find'){q={...p,guests:+p.guests};return action('rooms')}
 consent(p);const r=await api('request',{...q,...p,type:t.type,selectedRoom:t.id,selectedLabel:t.label,selectedName:t.name,quote:t.total,expectedDue:info.due})
 location.assign('/track.html#'+r.secret)
}
task(async()=>{info=await api('catalog');maxGuests=Math.max(1,...info.rooms.map(t=>t.capacity));home()})
