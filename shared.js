const $=s=>document.querySelector(s),root=$('#root'),notice=$('#notice')
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const money=n=>'₱'+(n/100).toLocaleString('en-PH',{minimumFractionDigits:n%100?2:0,maximumFractionDigits:2})
const local=t=>new Date(t+28800000).toISOString().slice(0,16),date=(n=0)=>local(Date.now()+86400000*n).slice(0,10)
const fmt=(t,time=false)=>new Date(t).toLocaleString('en-US',{timeZone:'Asia/Manila',...time?{}:{month:'short',day:'numeric'},hour:'numeric',minute:'2-digit'})
const smsField=(s,staff=false)=>s.smsEnabled?'<div class="stack">'+input('Mobile for SMS reminders (optional)','phone','','tel','autocomplete="off" placeholder="09XX XXX XXXX"')+'<label class="check"><input type="checkbox" name="smsConsent"> '+(staff?'Guest agreed to SMS reminders':'Send me time reminders by SMS')+'</label><small>Only for this stay. Leave blank to skip.</small></div>':''
function consent(p){if(p.phone&&!p.smsConsent)throw Error('Select SMS reminders or clear the mobile number.');p.smsConsent=!!p.smsConsent}
function paymentPicks(methods){
 return '<fieldset class="pay-picks"><legend>Payment method</legend>'+methods.map((k,i)=>`<label><input type="radio" name="method" value="${esc(k)}" ${i===0?'checked':''} required>${esc(k)}</label>`).join('')+'</fieldset>'
}
const providers=['GCash','Maya','GoTyme','Bank']
const shortDay=v=>new Date(v+'T12:00:00+08:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'Asia/Manila'})
const period=(a,b)=>shortDay(a).replace(', '+a.slice(0,4),'')+' – '+shortDay(b)
const paths={card:'M2 4h20v16H2zM2 10h20M5 15h4',cash:'M5 4h14l3 3v10l-3 3H5l-3-3V7zM12 8a4 4 0 1 0 .1 0',exit:'M11 3H3v18h8M7 12h15m-5-5 5 5-5 5',chevron:'M16 4l-8 8 8 8',down:'M5 9l7 7 7-7',person:'M12 3a4 4 0 1 0 .1 0M4 21q0-7 8-7t8 7z',copy:'M9 9h11v12H9zM5 15H3V3h12v2',bed:'M2 19V6M22 19v-5H2M6 9h3v2H6zM13 10h8v1h-8z',home:'M1 10 12 2l11 8M4 20v-9m16 9v-9M4 18h16M7 14h3m2 0h5',menu:'M4 6h16M4 12h16M4 18h16',calendar:'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4',people:'M9 4a3 3 0 1 0 .1 0M2 20q0-9 7-9t7 9zM16 5q5 3 0 6m2 2q4 1 4 7h-3',clean:'M20 2l-7 10M10 10l6 4-3 7q-7 0-11-5 6-1 8-6zM11 14l-4 4M13 16l-2 4',more:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',back:'M20 12H4m7-7-7 7 7 7',check:'M3 12l6 6L21 5',bell:'M4 18h16l-2-4V9a6 6 0 0 0-12 0v5zM10 21h4M12 1v2',tool:'M21 6a6 6 0 0 1-7 7L6 21a2 2 0 1 1-3-3l8-8a6 6 0 0 1 7-7l-4 4 3 3z'}
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`
const btn=(label,action,id='',cls='')=>`<button type="button" data-a="${action}" data-id="${esc(id)}" class="${cls}">${label}</button>`
const input=(label,k,v='',type='text',attrs='required')=>`<label>${label}<input type="${type}" name="${k}" value="${esc(v)}" ${attrs}></label>`
const select=(label,k,opts,v)=>`<label>${label}<select name="${k}" required>${opts.map(x=>{let [id,title]=Array.isArray(x)?x:[x,x];return `<option value="${esc(id)}" ${String(v)===String(id)?'selected':''}>${esc(title)}</option>`}).join('')}</select></label>`
const img=(f,alt='',cls='')=>`<img class="${cls}" src="/photos/${esc(f)}" alt="${esc(alt)}">`
function accountDetails(k,d){
 if(!d)return ''
 const field=(label,value)=>'<div class="account-row"><div><small>'+label+'</small><b>'+esc(value)+'</b></div><button type="button" class="plain copy-value" aria-label="Copy '+label+'" data-value="'+esc(value)+'">'+icon('copy')+'</button></div>'
 return '<div class="box payee"><h2>'+esc(k==='Bank'?d.bank:k)+'</h2>'+field('Account number',d.number)+field('Account name',d.name)+'</div>'
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('.copy-value');if(!b)return
 try{await navigator.clipboard.writeText(b.dataset.value);b.innerHTML=icon('check');setTimeout(()=>b.innerHTML=icon('copy'),1500)}
 catch{const range=document.createRange();range.selectNodeContents(b.previousElementSibling.querySelector('b'));const s=getSelection();s.removeAllRanges();s.addRange(range);warn('Selected. Use Copy on your device.')}
})
let identity={brand:root.dataset.brand||'Welcome',logo:root.dataset.logo||''}
function brandMark(s,kind='home'){
 return s.logo?img(s.logo,'','property-logo'):icon(kind)
}
function syncBrand(s){
 identity={brand:s.brand,logo:s.logo||''}
 const label=document.body.classList.contains('staff')?'Staff':location.pathname.endsWith('track.html')?'Booking status':'Guest booking'
 document.title=identity.brand+' · '+label
 for(const el of document.querySelectorAll('link[rel=icon],link[rel=apple-touch-icon]'))el.href=s.logo?'/photos/'+s.logo:'/assets/icons/inn-192.png'
}
const welcome=$('#welcome')
const startAssembly=(async()=>{
 if(!welcome)return 0
 const logo=welcome.querySelector('.whole')
 try{await Promise.race([logo.decode(),new Promise(resolve=>setTimeout(resolve,1100))])}
 catch{for(const image of welcome.querySelectorAll('img'))image.src='/assets/icons/inn-192.png'}
 welcome.classList.remove('preparing')
 return performance.now()
})()
let settling=false
async function reveal(){
 if(!welcome||settling)return
 settling=true
 if(!root.childElementCount)root.innerHTML='<div class="box login"><h1>Unable to load</h1><a href="">Try again</a></div>'
 const start=await startAssembly
 const wait=matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.max(0,1950-(performance.now()-start))
 await new Promise(resolve=>setTimeout(resolve,wait))
 welcome.classList.add('leaving')
 setTimeout(()=>welcome.remove(),480)
}
const bar=s=>`<header><div class="row"><a class="brand" href="/">${brandMark(s)} <span>${esc(s.brand)}</span></a>${btn(icon('menu')+'<span class="sr">Menu</span>','menu','','plain')}</div></header>`
function warn(m){notice.textContent=m;notice.hidden=!m}
let retry=new Map()
async function api(a,p={}){
 // The static staff site cannot serve /api. Open the same-origin app before sending any data.
 if(location.hostname==='inndesk.mdmsportal.uk'){
  const page=location.pathname.split('/').pop()
  const route=page==='track.html'?'/track.html'+location.hash:page==='guest.html'?'/':'/staff/'
  location.replace('https://inn.mdmsportal.uk'+route)
  return new Promise(()=>{})
 }
 if(!navigator.onLine)throw Error('Offline · reconnect and retry')
 const signature=a+JSON.stringify(p),key=retry.get(signature)||crypto.randomUUID()
 retry.set(signature,key)
 let r
 try{r=await fetch('/api/'+a,{method:'POST',headers:{'Content-Type':'application/json','X-Inn':'1'},body:JSON.stringify({...p,key}),signal:AbortSignal.timeout(15000)})}catch{throw Error('Connection lost. Retry the same details to check the result.')}
 const responseError=()=>new Error('Booking service unavailable (HTTP '+r.status+'). Check the backend and tunnel, then retry.')
 if(!r.headers.get('content-type')?.toLowerCase().includes('application/json'))throw responseError()
 let data
 try{data=await r.json()}catch{throw responseError()}
 retry.delete(signature)
 if(!r.ok)throw Object.assign(Error(data.error),{code:r.status})
 return data
}
let busy=false,selectedButton
async function task(fn){
 if(busy)return
 busy=true;warn('');root.inert=true
 try{await fn()}catch(e){warn(e.message);if(e.code===401&&location.pathname.startsWith('/staff')&&!$('#login'))login()}finally{await reveal();busy=false;root.inert=false}
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!busy)selectedButton=b;if(b)task(()=>action(b.dataset.a,b.dataset.id))})
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target;task(()=>submit(f.id,Object.fromEntries(new FormData(f))))})
notice.onclick=()=>warn('')
window.addEventListener('offline',()=>warn('Offline · changes paused. Reconnect to continue.'))
window.addEventListener('online',()=>warn('Reconnected · refresh before continuing.'))
