function bookingForm(){
 const walk=page==='walk',list=rooms().filter(r=>!type(r.type).archived&&(!walk||state(r)==='Ready'))
 if(!list.length)return shell('New stay','No rooms ready. Check housekeeping and maintenance.','rooms')
 const r=list.find(x=>x.id===+item)||list[0]
 shell(walk?'New walk-in':'New reservation',`<form id="${page}"><div class="room-select">${icon('bed')}${select('<span class="sr">Room</span>','room',list.map(x=>[x.id,'Room '+x.label+(D.s.roomProfiles?.[x.id]?.name?' · '+D.s.roomProfiles[x.id].name:'')]),r.id)}<span id="operating"></span></div><b>Stay duration</b><div class="picks" id="packages"></div>${walk?'':input('Check-in','start',(day<=date()?date(1):day)+'T'+D.s.arrival,'datetime-local')}<div id="night">${input('Check-out date','to',page==='walk'?date(1):date(2),'date')}</div><div id="times"></div><details class="options"><summary>Guests &amp; options</summary>${input('Guests','guests',1,'number','min="1" required')}${smsField(D.s,true)}</details><div class="sand" id="total"></div>${walk?paymentPicks(['Cash',...providers.filter(k=>D.s[k])])+'<div id="walkAccount"></div>'+btn('Check in','paidWalk','','primary')+'<button class="later">Check in · Pay later or split</button>':'<button class="primary">Confirm reservation</button>'}</form>`,'rooms')
 quote()
}
function quote(){
 const f=$('form'),r=room(f.elements.room.value),t={...type(r.type),...D.s.roomProfiles?.[r.id]},old=f.elements.package?.value
 const packages=[...(t.durations||[3,6,9,12]).map(h=>['h'+h,h+' hr']),['night','Overnight']]
 const pkg=packages.some(([k])=>k===old)?old:packages.some(([k])=>k==='h6')?'h6':packages[0][0]
 const price=t.pricing==='package'?t[pkg]:(t.flatRate||t.night)
 $('#packages').innerHTML=packages.map(([k,v])=>`<label class="pick ${k===pkg?'active':''}"><input type="radio" name="package" value="${k}" ${k===pkg?'checked':''}>${v}</label>`).join('')
 const start=page==='walk'?Date.now():Date.parse(f.elements.start.value+':00+08:00')
 $('#night').hidden=pkg!=='night';f.elements.to.required=pkg==='night'
 const due=pkg==='night'?Date.parse(f.elements.to.value+'T'+D.s.departure+':00+08:00'):start+Number(pkg.slice(1))*3600000
 if(!Number.isFinite(start+due))return
 const n=pkg==='night'?Math.max(1,(Date.parse(local(due).slice(0,10))-Date.parse(local(start).slice(0,10)))/86400000):1
 $('#operating').innerHTML=chip(state(r))
 const clock=(label,v)=>`<div>${icon('calendar')} ${label}<b>${fmt(v,true)}${local(v).slice(0,10)!==date()?'<small>'+local(v).slice(0,10)+'</small>':''}</b></div>`
 $('#times').innerHTML=`<div class="pair">${clock('Check-in',start)}${clock('Due out',due)}</div><div class="buffer">${icon('clean')} <strong>Cleaning time</strong> (after check-out)<details><summary>${D.s.buffer} min</summary>Next slot · ${fmt(due+D.s.buffer*60000)}</details></div>`
 if(page==='walk'){
  const method=f.elements.method.value
  f.dataset.amount=String(n*price)
  f.querySelector('[data-a=paidWalk]').textContent=(method==='Cash'?'Cash received':'Verified '+method)+' · '+money(n*price)+' · Check in'
  $('#walkAccount').innerHTML=method==='Cash'?'':accountDetails(method,D.s[method])+'Verify the transfer in your account first.'
 }
 $('#total').innerHTML=`<div class="row">Total <strong>${money(n*price)}</strong></div>${packages.find(x=>x[0]===pkg)[1]} stay · Room ${esc(r.label)}`
}
const amount=(v='')=>input('Amount (₱)','amount',v,'number','min=".01" step=".01" required')
function folio(){
 const b=book(item),t=JSON.parse(b.snapshot),entries=D.ledger.filter(e=>e.booking===item),sum=k=>entries.filter(e=>e.kind===k).reduce((v,e)=>v+e.amount,0),charges=sum('Charge'),paid=sum('Payment'),balance=charges-paid,open=['Occupied','Confirmed'].includes(b.status)
 shell('Stay & folio',`<div class="split"><section><div class="row"><h2>${icon('bed')} Room ${esc(room(b.room)?.label)}</h2>${chip(b.status)}</div><div class="folio-times"><div class="row"><span class="arr">Arr: ${fmt(b.start,true)}</span><span class="dep">Dep: ${fmt(b.due,true)}</span></div><details><summary>Stay: ${b.package==='night'?'Overnight':esc(b.package.slice(1))+' hr'}</summary>${esc(t.name)} · ${b.guests} guests<br>${esc(b.id)}<br>${fmt(b.start)} – ${fmt(b.due)}</details></div>${b.departure?'Checked out '+fmt(b.departure):''}
 ${b.method?`<div class="box">${esc(b.method)} · ${money(b.quote)}<br>${b.notified?'Reported paid '+fmt(b.notified):'Online request'}${b.status==='Pending'?`<p>Hold expires ${fmt(b.expires)}</p>${btn('Verify payment & confirm','confirm','','primary')}${btn('Decline','decline','','plain')}`:''}${b.status==='Expired'?' · Released. Reconcile any late payment manually.':''}</div>`:''}
 ${b.status==='Pending'?'':`<div class="sand">Amount due<div class="amount"><b>${money(balance)}</b></div></div><h2>Payments</h2><details class="ledger"><summary>${icon('cash')} Paid <b>${money(paid)}</b></summary>${entries.map(e=>`<div class="box"><div class="row"><b>${e.kind} · ${esc(e.note)}</b>${money(e.amount)}</div><small>${esc(e.actor)} · ${fmt(e.time)}</small>${owner()&&e.amount>0&&!entries.some(x=>x.reversal===e.id)?btn('Reverse','reverse',e.id,'plain'):''}</div>`).join('')}</details><div class="row totals">Total charges <b>${money(charges)}</b></div><div class="row">Total payments <b>${money(paid)}</b></div><div class="sand row">Balance due <b>${money(balance)}</b></div>`}</section>
 <section class="stack action-panel">${open?`${btn(icon('card')+' Record payment','payment','','primary')}<dialog id="paymentDrawer"><div class="row"><h2>Record payment</h2>${btn('Close','dismiss','','plain')}</div><form id="pay">${amount(balance>0?balance/100:'')}${select('Payment method','method',['Cash',...providers.filter(k=>D.s[k])])}<div id="paymentDetails"></div><button class="primary">Save payment</button></form></dialog>
 ${b.status==='Occupied'?btn(icon('exit')+' Check out','checkout'):`<div class="stack">${btn('Check in','arrive','','primary')}${btn('Cancel booking','cancel')}${btn('No-show','noshow')}</div>`}
 <details><summary>Add charge</summary><form id="charge">${amount()}${input('Description','reason')}<button>Add charge</button></form></details>
 ${b.status==='Occupied'&&t.hour?`<details><summary>Extend stay</summary><form id="extend">${input('Hours','hours',1,'number','min="1" max="48" required')}<b id="extra"></b><button>Confirm extension</button></form></details>`:''}
 <details><summary>Move room</summary><form id="move">${select('Same room type','room',rooms().filter(r=>r.id!==b.room&&r.type===b.type&&(D.s.roomProfiles?.[r.id]?.capacity??type(r.type).capacity)>=b.guests).map(r=>[r.id,r.label]))}<button>Move</button></form></details>`:''}
 ${owner()&&paid>0?`<details><summary>Record manual refund</summary><form id="refund">${amount()}${input('Reason','reason')}<button>Record refund</button></form></details>`:''}<div class="printnote"><small>Payment acknowledgment · Not a tax invoice</small>${btn('Print / Save PDF','print','','plain')}</div></section></div>`,'bookings')
 updateFolio()
}
function updateFolio(){
 if($('#paymentDetails')){const k=$('#pay').elements.method.value;$('#paymentDetails').innerHTML=k==='Cash'?'':accountDetails(k,D.s[k])+'Check your account before recording payment.'}
 if($('#extra')){const b=book(item),n=+$('#extend').elements.hours.value;$('#extra').textContent=money(n*JSON.parse(b.snapshot).hour)+' · Due '+fmt(b.due+n*3600000)}
}
async function checkInPaid(){
 const f=$('#walk')
 if(!f.reportValidity())return
 const p=Object.fromEntries(new FormData(f))
 consent(p)
 const r=await api('walkPaid',{...p,verified:true,amount:+f.dataset.amount,room:+p.room,guests:+p.guests})
 await go('folio',r.id)
}
async function stayAction(a,id){
 if(a==='print')return printFolio()
 const p={id:item},b=book(item)
 if(a==='reverse'){p.entry=+id;p.reason=prompt('Reason for reversal');if(!p.reason)return}
 if(a==='confirm'){if(!confirm('Have you verified '+money(b.quote)+' in your '+b.method+' account for '+b.id+'?'))return;p.verified=true}
 else if(!confirm('Proceed with '+a+'?'))return
 if(a==='checkout'&&owner()&&D.ledger.filter(e=>e.booking===item).reduce((n,e)=>n+(e.kind==='Charge'?e.amount:-e.amount),0)!==0){p.reason=prompt('Outstanding balance. Enter the owner override reason to check out.');if(!p.reason?.trim())return}
 await api(a,p);return go(a==='checkout'?'rooms':'folio',item)
}
async function staySubmit(a,p){
 if(['reserve','walk'].includes(a)){consent(p);let r=await api(a,{...p,room:+p.room,guests:+p.guests});return go('folio',r.id)}
 if(a==='pay'){if(!confirm('Confirm receipt of ₱'+p.amount+' via '+p.method+'?'))return;p.verified=true}
 if(p.amount)p.amount=Math.round(+p.amount*100)
 if(p.hours)p.hours=+p.hours
 if(p.room)p.room=+p.room
 try{await api(a,{...p,id:item})}catch(err){if(a==='pay')$('#paymentDrawer')?.close();throw err}return go('folio',item)
}
