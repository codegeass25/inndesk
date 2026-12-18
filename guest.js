let info,q={from:date(1),to:date(2),guests:2},t
const shell=(title,body,back)=>{root.innerHTML=bar(info.s)+`<main>${title?`<h1>${btn(icon('chevron')+'<span class="sr">Back</span>',back,'','plain')} ${title}</h1>`:''}${body}</main>`;scrollTo(0,0)}
const cover=(t,f)=>'<div style="--crop:'+Number(t.crop??50)+'%">'+img(f,t.alt,'cover')+'</div>'
const details=t=>`<h2>${esc(t.name)}</h2><div>${icon('person')} Up to ${t.capacity} guests</div><div>${icon('bed')} ${esc(t.beds)}</div>`
function home(){
 const s=info.s
 const picker=(k,label,min)=>`<label class="picker">${icon('calendar')}<span>${label}<b>${shortDay(q[k])}</b></span><input aria-label="${label}" type="date" name="${k}" value="${q[k]}" min="${min}" required></label>`
 const count=Math.max(2,...info.types.map(t=>t.capacity))
 q.guests=Math.min(q.guests,count)
 root.innerHTML=bar(s)+`<section class="hero ${s.hero==='hero.jpg'?'original':''}">${img(s.hero,'','scene')}${s.hero==='hero.jpg'?'<div aria-hidden="true" class="room-scene"><i></i><i></i><i></i></div>':''}<div class="landing"><div><h1>${esc(s.title)}</h1><p>${esc(s.intro)}</p></div><form id="find" class="box"><div class="pair">${picker('from','Check-in',date())}${picker('to','Check-out',q.from)}</div><label class="party">${icon('people')}<span>Guests<select name="guests" aria-label="Guests">${Array.from({length:count},(_,i)=>`<option value="${i+1}" ${q.guests===i+1?'selected':''}>${i+1} guest${i?'s':''}</option>`).join('')}</select></span>${icon('down')}</label><button class="primary">Check availability</button></form></div></section>`
 const f=$('#find')
 f.onchange=()=>{
  const {from,to}=f.elements
  if(from.value){to.min=new Date(Date.parse(from.value)+86400000).toISOString().slice(0,10);if(to.value<to.min)to.value=to.min}
  for(const x of [from,to])x.closest('label').querySelector('b').textContent=x.value?shortDay(x.value):'Select date'
 }
 f.onchange()
}
async function action(a,id){
 if(a==='menu')return shell('Inn information',`<section class="box"><h2>${esc(info.s.brand)}</h2><p>${esc(info.s.contact)}</p><p>${esc(info.s.policies)}</p>${btn('Find a stay','home','','primary')}</section>`,'home')
 if(a==='home')return home()
 if(a==='rooms'){
 info=await api('catalog',q)
 shell('Choose a room',`<p>Select a room for your stay.</p><div class="cards">${info.types.map(r=>`<article class="${r.photos.startsWith('twin.jpg')?'twin':''}"><div class="room-photo">${cover(r,r.photos.split(',')[0])}${btn('Photos & details ›','detail',r.id,'room-info')}</div><div class="inside">${details(r)}<div class="row"><strong>${money(r.night)} <small>/ night</small></strong>${btn('Select room','review',r.id,'primary compact')}</div></div></article>`).join('')||'No rooms available. Please try different dates.'}</div>`,'home')
 }else if(a==='detail'){
 t=info.types.find(r=>r.id===+id)||t
 shell('Room details',`<article>${t.photos.split(',').map(f=>cover(t,f)).join('')}<div class="inside">${details(t)}<p>${esc(t.description)}</p><p>${esc(t.amenities)}</p><p>Check-in ${info.s.arrival} · Check-out ${info.s.departure}</p><p>${esc(info.s.policies)}</p><p>${money(t.night)} × ${info.n} night${info.n===1?'':'s'}</p><h2>${money(t.night*info.n)}</h2>${btn('Continue','review','','primary')}</div></article>`,'rooms')
 }else if(a==='review'){
 if(id)t=info.types.find(r=>r.id===+id)
 const methods=providers.filter(k=>info.s[k])
 shell('Review request',`<p>Check-in ${esc(info.s.arrival)} · Check-out ${esc(info.s.departure)}</p><div class="box summary">${img(t.photos.split(',')[0],t.alt)}<div><h2>${esc(t.name)}</h2><div>${icon('calendar')}<span>${period(q.from,q.to)}<br>(${info.n} night${info.n===1?'':'s'})</span></div><div>${icon('people')} ${q.guests} guest${q.guests===1?'':'s'}</div></div></div>${info.s.policies?'<p class="policy">'+esc(info.s.policies)+'</p>':''}<form id="request"><h2>Payment details</h2>${info.s.live?paymentPicks(methods):''}${smsField(info.s)}<div class="sand"><div class="row"><h2>Total</h2><strong>${money(t.night*info.n)}</strong></div>${money(t.night)} × ${info.n} night${info.n===1?'':'s'}</div>${info.s.live?`<small>We’ll hold your room for ${info.s.hold} minutes while staff verify payment.</small><button class="primary">Request to book</button>`:'Preview only · Online bookings are closed.'}</form>`,'rooms')
 }
}
async function submit(a,p){
 if(a==='find'){q={...p,guests:+p.guests};return action('rooms')}
 consent(p);const r=await api('request',{...q,...p,type:t.id,quote:t.night*info.n})
 location.assign('/track.html#'+r.secret)
}
task(async()=>{info=await api('catalog');home()})
