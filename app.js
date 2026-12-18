let D,page='rooms',item='',filter='',day=date(),sort='start',endDay=date(),view='day'
const owner=()=>D.u.role==='Owner',hk=()=>D.u.role==='Housekeeping',room=id=>D.rooms.find(r=>r.id===+id),type=id=>D.types.find(r=>r.id===+id),book=id=>D.bookings.find(b=>b.id===id)
const rooms=()=>D.rooms.filter(r=>!r.archived)
const active=id=>D.bookings.find(b=>b.room===id&&b.status==='Occupied')
const future=id=>D.bookings.filter(b=>b.room===id&&['Confirmed','Pending'].includes(b.status))
const blocked=id=>D.blocks.find(b=>b.room===id&&b.start<=Date.now()&&b.due>Date.now())
const state=r=>active(r.id)?'Occupied':blocked(r.id)?'Maintenance':r.state
const next=id=>future(id)[0]
const labels=['Ready','Occupied','For Cleaning','Maintenance'],colors=['ready','occupied','cleaning','maintenance']
const chip=x=>`<span class="chip ${colors[labels.indexOf(x)]||''}">${esc(x)}</span>`
function shell(title,body,back){
 const links=hk()?[['clean','Clean','clean'],['more','More','more']]:[['rooms','Rooms','bed'],['bookings','Bookings','calendar'],['clean','Clean','clean'],['more','More','more']]
 const sub=back||page==='clean',pending=D.bookings.filter(b=>b.status==='Pending').length
 syncBrand(D.s)
 root.dataset.page=page
 root.classList.toggle('immersive',page==='clean'||page==='walk'||page==='reserve'||page==='folio'&&book(item)?.status==='Occupied')
 root.innerHTML=`<header class="${sub?'subhead':''}"><div class="row"><div>${sub?btn(icon('back')+'<span class="sr">Back</span>',back||(hk()?'more':'rooms'),'','plain'):'<h1>'+brandMark(D.s,'bed')+' '+esc(D.s.brand)+'</h1>'}${esc(title)}</div>${hk()||sub?'':btn(icon('bell')+'<span class="sr">Pending requests</span>'+(pending?'<i>'+pending+'</i>':''),'pending','','plain')}</div></header><nav>${links.map(([a,l,i])=>btn(icon(i)+l,a,'',a===page?'active':'')).join('')}</nav><main>${body}</main>`
}
function row(r){
 const b=active(r.id),n=next(r.id),s=state(r)
 return btn(`<strong>${esc(r.label)}</strong><span>${D.s.roomProfiles?.[r.id]?.name?esc(D.s.roomProfiles[r.id].name)+' · ':''}${s}<small>${b?`<span class="arr">Arr: ${fmt(b.arrival,true)}</span> <span class="dep">Dep: ${fmt(b.due,true)}</span> ${b.due<Date.now()?'<b class="warning">Overdue</b>':''}`:s==='Ready'?'Available':blocked(r.id)?esc(blocked(r.id).reason):'<span class="dep">Ready by '+fmt(r.ready,true)+'</span>'}${n?'<br>Next: '+fmt(n.start)+(b&&b.due<Date.now()||r.state!=='Ready'&&n.start<=Date.now()? ' · At risk':''):''}</small></span>`,b?'folio':'room',b?.id||r.id,'room '+(b?'occ':r.state!=='Ready'?'dirty':''))
}
function board(){
 const list=rooms().filter(r=>!filter||state(r)===filter||filter==='For Cleaning'&&r.state==='In Progress')
 const reported=D.bookings.filter(b=>b.status==='Pending'&&b.notified).sort((a,b)=>a.expires-b.expires)
 shell('Room Board',`${reported.length?'<section class="priority"><b>Payment to verify · '+reported.length+'</b>'+card(reported[0])+'</section>':''}<div class="numbers">${labels.map((s,i)=>btn(icon(['bed','bed','clean','tool'][i])+`<span>${s}<strong>${rooms().filter(r=>state(r)===s||i===2&&r.state==='In Progress').length}</strong></span>`,'filter',s,colors[i])).join('')}</div><div class="split"><section><div class="row"><h2>Rooms (${list.length})</h2>${btn('All rooms ›','rooms','','plain')}</div><div class="stack">${list.map(row).join('')||'No rooms'}</div><div class="walk-start">${btn('＋ New walk-in','walk','','primary')}</div></section><section><div class="row"><h2>Today</h2>${btn('Sort by '+(sort==='start'?'due':'arrival'),'sort','','plain')}</div>${D.bookings.filter(b=>b.status==='Pending'&&b!==reported[0]||b.status==='Occupied'&&local(b.due).slice(0,10)<=date()||b.status==='Confirmed'&&local(b.start).slice(0,10)<=date()).sort((a,b)=>a[sort]-b[sort]).map(card).join('')||'No arrivals or departures due today.'}</section></div>`)
}
function card(b){
 return `<div class="box"><div class="row"><b>Room ${esc(room(b.room)?.label)} · ${b.guests} guest${b.guests===1?'':'s'}</b>${chip(b.status)}</div><small>${fmt(b.start)} – ${fmt(b.due)}<br>${esc(b.id)} · ${money(b.quote)}</small>${b.method?`<p>${esc(b.method)} · ${b.notified?'Payment reported':'Online'} ${b.status==='Pending'?'· Hold until '+fmt(b.expires,true):''}</p>`:''}${b.status==='Occupied'&&b.due<Date.now()?'<p class="warning">Overdue</p>':''}<div class="row card-actions">${btn('View ›','folio',b.id,'plain')}${b.status==='Pending'&&b.notified?btn('Verify '+money(b.quote),'quickConfirm',b.id,'primary compact'):b.status==='Confirmed'&&local(b.start).slice(0,10)<=date()?btn('Check in','quickArrive',b.id,'primary compact'):b.status==='Occupied'&&D.ledger.filter(e=>e.booking===b.id).reduce((v,e)=>v+(e.kind==='Charge'?e.amount:-e.amount),0)===0?btn('Check out','quickOut',b.id,'primary compact'):''}</div></div>`
}
function bookings(){
 shell('Bookings',`<div class="actions">${btn('New reservation','reserve','','primary')}${btn('Calendar','calendar')}</div><div class="section">${select('Status','status',['All','Pending','Confirmed','Occupied','Completed','Cancelled','No-show','Declined','Expired'],filter)}</div><div class="list">${D.bookings.filter(b=>!filter||filter==='All'||b.status===filter).map(card).join('')||'No bookings'}</div>`)
}
function housekeeping(){
 const list=rooms().filter(r=>r.state===filter&&state(r)!=='Occupied'&&!blocked(r.id)).sort((a,b)=>(next(a.id)?.start||Infinity)-(next(b.id)?.start||Infinity))
 shell('Housekeeping',`<div class="picks section">${['For Cleaning','In Progress','Ready'].map((s,i)=>btn((i?s:'To Clean')+' ('+rooms().filter(r=>state(r)===s).length+')','queue',s,filter===s?'active':'')).join('')}</div><div class="list">${list.map(r=>`<div class="box"><div class="row"><h2>${icon('bed')} Room ${esc(r.label)}</h2>${chip(r.state)}</div>${next(r.id)?'<p>Next arrival: '+fmt(next(r.id).start)+'</p>':''}${r.state==='Ready'?'':`<p><span class="dep">${r.ready<Date.now()?'Delayed · ':''}Ready by: ${fmt(r.ready,true)}</span></p><p>${icon('clean')} Status: ${esc(r.state)}</p>${btn(r.state==='In Progress'?'✓ Mark ready':'Start cleaning','sweep',r.id,r.state==='In Progress'?'secondary':'primary')}`}</div>`).join('')||'No rooms in this queue.'}</div>`)
}
function calendar(){
 const r=room(item)||rooms()[0];if(!r)return shell('Calendar','Add rooms in settings','bookings')
 item=r.id
 const start=Date.parse(day+'T00:00+08:00'),end=start+86400000
 const events=[...D.bookings.filter(b=>b.room===r.id&&['Confirmed','Occupied','Pending'].includes(b.status)).flatMap(b=>[b,{start:b.due,due:b.due+b.buffer*60000,status:'Cleaning buffer'}]),...D.blocks.filter(b=>b.room===r.id)]
 if(r.state!=='Ready')events.push({start:Date.now(),due:Math.max(Date.now()+60000,r.ready),status:r.state})
 const slots=events.filter(b=>b.start<end&&b.due>start).sort((a,b)=>a.start-b.start)
 shell('Room calendar',`<div class="pair">${select('Room','calendarRoom',rooms().map(x=>[x.id,x.label]),item)}${input('Manila date','day',day,'date')}</div><div class="actions section">${btn('‹ Previous','shift',-1)}${btn(view==='day'?'Hourly':'Agenda','view')}${btn('Next ›','shift',1)}</div>${view==='day'?slots.map(b=>`<div class="sand section">${fmt(b.start)} – ${fmt(b.due)} · ${esc(b.status||b.reason)} ${b.id&&b.package?btn(esc(b.id),'folio',b.id,'plain'):''}</div>`).join('')||'No scheduled blocks':Array.from({length:24},(_,i)=>`<div class="box">${i}:00 · ${slots.filter(b=>b.start<start+(i+1)*3600000&&b.due>start+i*3600000).map(b=>esc(b.status||b.reason)).join(', ')||'Open'}</div>`).join('')}`,'bookings')
}
function detail(){
 const r=room(item)
 shell('Room details',`<h1>Room ${esc(r.label)} ${chip(state(r))}</h1><p>${esc(D.s.roomProfiles?.[r.id]?.name||type(r.type).name)}</p><div class="actions">${btn('Walk-in','walk',item,'primary')}${btn('Reserve','reserve',item)}${btn('Calendar','calendar',item)}</div>${future(r.id).map(card).join('')}<h2>Maintenance</h2>${D.blocks.filter(b=>b.room===r.id&&b.due>Date.now()).map(b=>`<p>${esc(b.reason)} · ${fmt(b.start)} – ${fmt(b.due)} ${owner()?btn('Remove','unblock',b.id):''}</p>`).join('')}<form id="block">${input('From','start',local(Date.now()),'datetime-local')}${input('Until','due',local(Date.now()+3600000),'datetime-local')}${input('Reason','reason')}<button>Block room</button></form>`,'rooms')
}
function render(){
 if(hk()&&page!=='more')page='clean'
 ;({rooms:board,room:detail,bookings,clean:housekeeping,calendar,walk:bookingForm,reserve:bookingForm,folio,more,settings:settingsPage,reports})[page]()
}
async function go(a,id='',f=''){
 D=await api('state');page=a;item=id;filter=f||(a==='clean'?'For Cleaning':'');render();scrollTo(0,0)
}
async function action(a,id){
 if(a==='paidWalk')return checkInPaid()
 if(['quickConfirm','quickArrive','quickOut'].includes(a)){
  const b=book(id),op={quickConfirm:'confirm',quickArrive:'arrive',quickOut:'checkout'}[a]
  const ask=op==='confirm'?'Have you verified '+money(b.quote)+' in your '+b.method+' account?':op==='arrive'?'Check in now?':'Check out and send to cleaning?'
  if(!confirm('Room '+room(b.room).label+' · '+b.id+'\n'+ask))return
  await api(op,{id,verified:op==='confirm'})
  return go(page,item,filter)
 }
 if(a==='logout'){await api(a);return login()}
 if(a==='filter')return go('rooms','',id)
 if(a==='pending')return go('bookings','','Pending')
 if(a==='payment'){const box=$('#paymentDrawer');box.showModal();requestAnimationFrame(()=>box.querySelector('input')?.focus());return}
 if(a==='dismiss')return $('#paymentDrawer').close()
 if(a==='queue')return go('clean','',id)
 if(a==='sort'){sort=sort==='start'?'due':'start';return board()}
 if(a==='shift'){day=local(Date.parse(day+'T00:00+08:00')+Number(id)*86400000).slice(0,10);return calendar()}
 if(a==='view'){view=view==='day'?'hour':'day';return calendar()}
 if(a==='sweep'){await api('clean',{room:+id});return go('clean','',room(id).state==='For Cleaning'?'In Progress':'Ready')}
 if(a==='unblock'){if(confirm('Remove maintenance block?'))await api(a,{id:+id});return go('room',item)}
 if(['confirm','decline','arrive','cancel','noshow','checkout','reverse','print'].includes(a))return stayAction(a,id)
 if(['backup','remove','csv','photoUp','photoDelete'].includes(a))return manageAction(a,id)
 return go(a,id)
}
async function submit(a,p){
 if(a==='login'){await api(a,p);return go('rooms')}
 if(a==='block'){await api(a,{...p,room:+item});return go('room',item)}
 if(['walk','reserve','charge','refund','pay','move','extend'].includes(a))return staySubmit(a,p)
 return manageSubmit(a,p)
}
document.addEventListener('change',e=>{
 const {name,value}=e.target
 if(name==='status'){filter=value;bookings()}
 if(name==='calendarRoom'){item=value;calendar()}
 if(name==='day'&&value){day=value;render()}
 if(name==='endDay'&&value){endDay=value;reports()}
 if(['walk','reserve'].includes(page))quote()
 if(page==='folio')updateFolio()
 if(page==='settings'&&e.target.type==='file')task(()=>uploadPhoto(e.target))
})
