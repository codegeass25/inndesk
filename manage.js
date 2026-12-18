function more(){
 shell('More',`<p>${esc(D.u.name)} · ${esc(D.u.role)}</p><div class="stack">${owner()?btn('Property & payment settings','settings')+btn('Reports & CSV','reports')+btn('Back up database','backup')+`<details><summary class="warning">Reset operational data</summary><p>For clearing test activity. This includes active and future reservations. Existing private booking links will stop working.</p><form id="resetPreview"><button>Review reset</button></form><div id="resetPanel"></div></details>`:''}${hk()?'':btn('Room calendar','calendar')}<a href="/" target="_blank">Guest website ↗</a>${btn('Sign out','logout')}</div>`)
}
const checkBox=(title,name,v)=>`<label class="check"><input type="checkbox" name="${name}" ${v?'checked':''}> ${title}</label>`
const panel=(title,body)=>`<details><summary>${esc(title)}</summary>${body}</details>`
function photos(title,k,v){
 return `<div class="photos"><b>${title}</b><input type="hidden" name="${k}" value="${esc(v)}"><div class="gallery">${gallery(k,v)}</div><input aria-label="${title}" type="file" accept="image/png,image/jpeg,image/webp"></div>`
}
function gallery(k,v){return v?v.split(',').map((f,i)=>`<div class="row">${img(f,k,'thumb')}${i?btn('Make cover','photoUp',k+':'+i):''}${btn('Remove','photoDelete',k+':'+i,'plain')}</div>`).join(''):''}
async function uploadPhoto(el){
 const file=el.files[0];if(!file)return
 if(file.size>2500000)throw Error('Choose a file under 2.5 MB')
 const image=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result.split(',')[1]);r.onerror=reject;r.readAsDataURL(file)})
 const data=await api('upload',{image}),field=el.closest('.photos').querySelector('input')
 field.value=field.name==='photos'&&field.value?field.value+','+data.file:data.file
 el.previousElementSibling.innerHTML=gallery(field.name,field.value);el.value=''
}
const peso=(title,k,cents)=>input(title,k,(cents||0)/100,'number','step=".01" min="0" max="1000000" required')
function hourRow(h,price){
 return `<div class="hour-row">${input('Hours','duration',h,'number','min="1" max="24" required')}<div class="by-duration">${peso('Price (₱)','durationRate',price)}</div><button type="button" class="remove-hour" aria-label="Remove duration">×</button></div>`
}
function pricing(t){
 const hours=t.durations||[3,6,9,12]
 return `<fieldset class="pricing stack"><legend>Stay pricing</legend>${select('Rate mode','pricing',[['flat','One price for all durations'],['package','Price per package']],t.pricing||'flat')}<div class="flat-only">${peso('Flat rate (₱)', 'flatRate',t.flatRate||t.night)}<small>Same price for any hourly stay or one night. Each additional night is billed at this rate.</small></div><b>Hourly packages</b><div class="hour-rows">${hours.map(h=>hourRow(h,t['h'+h]||t.flatRate||t.night)).join('')}</div><button type="button" class="add-hour">＋ Add duration</button><div class="by-duration">${peso('Overnight (₱ per night)','night',t.night)}</div>${peso('Extension (₱ per extra hour, 0 disables)','hour',t.hour)}</fieldset>`
}
document.addEventListener('click',e=>{
 if(e.target.matches('.add-hour')){
  const box=e.target.closest('.pricing'),rows=box.querySelector('.hour-rows')
  const used=[...rows.querySelectorAll('[name=duration]')].map(x=>+x.value)
  if(used.length>=24)return warn('Up to 24 durations')
  let h=1;while(used.includes(h))h++
  rows.insertAdjacentHTML('beforeend',hourRow(h,Math.round(+box.querySelector('[name=flatRate]').value*100)))
  rows.lastElementChild.querySelector('input').select()
 }
 if(e.target.matches('.remove-hour')){
  const row=e.target.closest('.hour-row')
  if(row.parentNode.children.length===1)return warn('Keep at least one hourly duration.')
  row.remove()
 }
})
function roomFields(r){
 const custom=D.s.roomProfiles?.[r.id]||{}
 const t={...(type(r.type)||D.types[0]||{}),...custom}
 if(r.previewPhotos){t.photos=r.previewPhotos;t.alt=r.previewAlt}
 const group=(key,title,content)=>`<div class="room-custom">${checkBox(title,'use_'+key,custom[key]!==undefined)}<fieldset class="room-fields" ${custom[key]===undefined?'disabled hidden':''}>${content}</fieldset></div>`
 return `<form id="room-${r.id||0}">
  ${input('Room number or label','label',r.label)}
  ${select('Room type','type',D.types.map(t=>[t.id,t.name]),r.type)}
  ${t.photos?img(t.photos.split(',')[0],t.alt,'thumb'):''}<small>Unchecked sections follow the room type. Uncheck and save to restore those defaults.</small>
  ${group('name','Custom room name',input('Public name','publicName',t.name,'text','required maxlength="100"'))}
  ${group('capacity','Custom details',input('Beds','roomBeds',t.beds)+input('Capacity','roomCapacity',t.capacity,'number','required min="1" max="100"')+input('Amenities','roomAmenities',t.amenities,'text','')+input('Description','roomDescription',t.description,'text',''))}
  ${group('photos','Custom photos',photos('Upload room photos','photos',t.photos||'')+input('Photo description','alt',t.alt||t.name)+input('Vertical photo focus (%)','crop',t.crop??50,'number','required min="0" max="100"'))}
  ${group('pricing','Custom rates',pricing(t))}
  ${checkBox('Archive','archived',r.archived)}
  <button class="primary">Save room</button></form>`
}
document.addEventListener('change',e=>{
 const field=e.target
 if(field.matches('.room-custom > label > input[type=checkbox]')){
  const section=field.closest('.room-custom').querySelector('fieldset')
  section.hidden=section.disabled=!field.checked
 }
 if(field.matches('form[id^=room-] select[name=type]')){
  const form=field.form,t=type(field.value)
  const blocks=form.querySelectorAll('.room-custom')
  const template=document.createElement('template')
  template.innerHTML=roomFields({type:t.id})
  template.content.querySelectorAll('.room-custom').forEach((newBlock,i)=>{
   if(!blocks[i].querySelector('input').checked)blocks[i].replaceWith(newBlock)
  })
 }
})
function settingsPage(){
 const s=D.s
 shell('Admin settings',`<div class="split"><section><h2>Property & payments</h2><form id="settings"><h2>Brand &amp; inn information</h2>${input('Brand name','brand',s.brand,'text','required maxlength="80"')}${photos('Brand logo','logo',s.logo||'')}<small>Use a square PNG, JPG or WebP under 2.5 MB. Remove to restore the house icon.</small>${input('Address','address',s.address||'','text','maxlength="300"')}<label>About the inn<textarea name="about" rows="3" maxlength="2000">${esc(s.about)}</textarea></label>${input('Highlights or amenities','highlights',s.highlights||'','text','maxlength="500"')}${input('Headline','title',s.title)}${input('Introduction','intro',s.intro,'text','')}${photos('Hero photo','hero',s.hero)}${input('Contact','contact',s.contact,'text','')}${input('Policies','policies',s.policies,'text','')}<div class="pair">${input('Check-in','arrival',s.arrival,'time')}${input('Check-out','departure',s.departure,'time')}</div>${input('Cleaning minutes','buffer',s.buffer,'number')}${input('Online hold (minutes)','hold',s.hold,'number','min="1" max="1440" required')}<b>SMSGate reminders</b><small>${D.smsReady?'Server credentials configured':'Live sending off · configure Backend/.env'}</small>${checkBox('Enable optional SMS reminders','smsEnabled',s.smsEnabled)}${input('Minutes before check-in','beforeArrival',s.beforeArrival,'number')}${input('Minutes before due-out','beforeDeparture',s.beforeDeparture,'number')}${input('Arrival SMS · {time}','arrivalText',s.arrivalText)}${input('Departure SMS · {time}','departureText',s.departureText)}<b>Official payment accounts</b><small>Enter the public receiving details. Clear both fields to hide a method. Cash is available for walk-ins.</small>${providers.map(k=>'<fieldset class="stack"><legend>'+k+'</legend>'+(k==='Bank'?input('Bank name','bank',s[k]?.bank||'','text',''):'')+input('Account name',k+'Name',s[k]?.name||'','text','maxlength="100"')+input('Account number',k+'Number',s[k]?.number||'','tel','maxlength="32"')+'</fieldset>').join('')}${checkBox('Open online bookings','live',s.live)}<button class="primary">Save property settings</button></form></section><section><h2>Room types & prices</h2>${[...D.types,{}].map(t=>panel(t.name||'＋ New type',`<form id="type-${t.id||0}">${input('Name','name',t.name)}${input('Beds','beds',t.beds)}${input('Capacity','capacity',t.capacity||2,'number','required min="1" max="100"')}${input('Amenities','amenities',t.amenities,'text','')}${input('Description','description',t.description,'text','')}${photos('Photos · first is cover','photos',t.photos||'')}${input('Photo description','alt',t.alt)}${input('Vertical photo focus (%)','crop',t.crop??50,'number','min="0" max="100" required')}${input('Display order','position',t.position||0,'number')}${pricing(t)}${checkBox('Archive','archived',t.archived)}<button>Save room type</button></form>`)).join('')}
 <h2>Physical rooms</h2>${[...D.rooms,{}].map(r=>panel(r.id?[r.label,D.s.roomProfiles?.[r.id]?.name].filter(Boolean).join(' · '):'＋ Add room',roomFields(r))).join('')}
 <h2>Staff access</h2>${D.users.map(u=>`<div class="row">${esc(u.name)} · ${esc(u.role)} ${u.name===D.u.name?'':btn('Remove','remove',u.name,'plain')}</div>`).join('')}${panel('Create or replace user',`<form id="account">${input('Username','name')}${input('Password · 12+ characters','password','','password')}${select('Role','role',['Desk','Housekeeping','Owner'])}<button>Save account</button></form>`)}
 ${panel('SMS reminder log',D.reminders.map(r=>'<p>'+esc(r.booking)+' · '+esc(r.kind)+' · '+fmt(r.target)+' · '+esc(r.state)+'</p>').join('')||'No reminders')}${panel('Recent audit events',D.audit.map(e=>`<p>${fmt(e.time)} · ${esc(e.actor)} · ${esc(e.action)} <small>${esc(e.detail)}</small></p>`).join(''))}</section></div>`,'more')
}
async function manageSubmit(form,p){
 if(form==='resetPreview'){
  const {counts:c,version}=await api('resetPreview')
  $('#resetPanel').innerHTML=`<form id="resetOperations"><div class="sand"><b>${c.bookings} bookings including ${c.active} pending, confirmed or occupied</b><p>${c.entries} financial entries · ${c.blocks} maintenance blocks · ${c.reminders} reminders</p></div><p>These records and operational logs will be cleared. All rooms will be marked Ready. Other staff will be signed out. Payments are not refunded.</p><p>Room names, rates, photos, settings, users and admin history stay. A verified database backup is required and created automatically.</p><input type="hidden" name="version" value="${version}">${input('Owner password','password','','password','required autocomplete="current-password"')}${input('Type RESET DATA','confirmation','','text','required autocomplete="off"')}<button style="background:#8a321e;color:white">Back up and reset operational data</button></form>`
  return
 }
 if(form==='resetOperations'){
  if(!confirm('Remove all the listed records, including active stays and payments?'))return
  const r=await api('resetOperations',p)
  await go('more')
  warn('Reset complete. Backup saved in Backend/backups/'+r.file)
  return
 }
 const [a,id]=form.split('-')
 if(a==='settings'){for(const k of providers){const name=p[k+'Name'].trim(),number=p[k+'Number'].trim();p[k]=name||number?{name,number,...k==='Bank'?{bank:p.bank.trim()}:{}}:null;delete p[k+'Name'];delete p[k+'Number']}delete p.bank;p.smsEnabled=!!p.smsEnabled;p.beforeArrival=+p.beforeArrival;p.beforeDeparture=+p.beforeDeparture;p.live=!!p.live;p.hold=+p.hold;p.buffer=+p.buffer;await api(a,{data:p})}
 const readRates=(formEl,p)=>{
  for(const k of ['night','hour','flatRate'])p[k]=Math.round(+p[k]*100)
  if(p.pricing==='flat')p.night=p.night||p.flatRate
  else p.flatRate=p.flatRate||p.night
  p.durations=[];p.h3=p.h6=p.h12=0
  for(const row of formEl.querySelectorAll('.hour-row')){
   const h=+row.querySelector('[name=duration]').value
   const rate=Math.round(+row.querySelector('[name=durationRate]').value*100)
   if(p.durations.includes(h))throw Error('Each duration must be unique.')
   p.durations.push(h);p['h'+h]=rate
  }
  p.durations.sort((a,b)=>a-b);delete p.duration;delete p.durationRate
  return p
 }
 if(a==='type'){
  p.archived=!!p.archived;p.capacity=+p.capacity;p.crop=+p.crop;p.position=+p.position
  await api(a,{id:+id,data:readRates(document.getElementById(form),p)})
 }
 if(a==='room'){
  const profile={},el=document.getElementById(form)
  if(p.use_name)profile.name=p.publicName
  if(p.use_capacity)Object.assign(profile,{beds:p.roomBeds,capacity:+p.roomCapacity,amenities:p.roomAmenities,description:p.roomDescription})
  if(p.use_photos)Object.assign(profile,{photos:p.photos,alt:p.alt,crop:+p.crop})
  if(p.use_pricing){
   const rates=readRates(el,{pricing:p.pricing,flatRate:p.flatRate,night:p.night,hour:p.hour})
   Object.assign(profile,rates)
  }
  await api('room',{profile,label:p.label.trim(),archived:!!p.archived,type:+p.type,room:+id})
 }
 if(a==='account'){if(!confirm('Save account and revoke previous sessions for this username?'))return;await api(a,p)}
 await go('settings');warn('Saved')
}
let rows=[]
function reports(){
 const start=Date.parse(day+'T00:00+08:00'),end=Date.parse(endDay+'T00:00+08:00')+86400000,within=n=>n>=start&&n<end
 const l=D.ledger.filter(e=>within(e.time)),sum=f=>l.filter(f).reduce((n,e)=>n+e.amount,0)
 const occupied=D.bookings.reduce((n,b)=>n+(b.arrival?Math.max(0,Math.min(end,b.departure||Date.now())-Math.max(start,b.arrival)):0),0)
 rows=[['From',day],['Through',endDay],['Arrivals',D.bookings.filter(b=>within(b.arrival)).length],['Departures',D.bookings.filter(b=>within(b.departure)).length],['Occupancy',((100*occupied/((end-start)*rooms().length))||0).toFixed(1)+'%'],['Net charges PHP',sum(e=>e.kind==='Charge')/100],['Collections PHP',sum(e=>e.kind==='Payment'&&e.amount>0)/100],['Refunds & payment reversals PHP',-sum(e=>e.kind==='Payment'&&e.amount<0)/100],['Net collections PHP',sum(e=>e.kind==='Payment')/100]]
 shell('Owner reports',`<div class="pair">${input('From','day',day,'date')}${input('Through','endDay',endDay,'date')}</div><p>Occupancy = actual stay hours / (${rooms().length} currently listed rooms × full period hours), Manila time.</p>${end>start?rows.map(([k,v])=>`<div class="box row">${k} <b>${v}</b></div>`).join('')+btn('Download CSV','csv','','primary'):'Choose valid dates'}`,'more')
}
async function manageAction(a,id){
 if(a==='csv'){const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([rows.map(r=>r.join(',')).join('\n')],{type:'text/csv'}));link.download='inn-report.csv';link.click();return}
 if(a==='backup'){const r=await api(a);return warn('Database saved in Backend/backups/'+r.file+'. Back up database/photos separately.')}
 if(a==='remove'){if(confirm('Remove '+id+'?'))await api(a,{name:id});return go('settings')}
 const [k,i]=id.split(':'),el=selectedButton.closest('.photos')?.querySelector('input')
 if(!el)return
 const list=el.value.split(','),f=list.splice(+i,1)[0]
 if(a==='photoUp')list.unshift(f)
 el.value=list.join(',');el.nextElementSibling.innerHTML=gallery(k,el.value)
}
