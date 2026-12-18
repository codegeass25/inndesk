const secret=location.hash.slice(1)
let current,offset=0
async function refresh(){
 const b=await api('status',{secret}),{s}=await api('catalog')
 current=b;offset=b.now-Date.now()
 const pending=b.status==='Pending'
 const paying=pending&&!b.notified
 const intro=pending?(paying?'Complete payment before your hold expires.':'Payment reported. We’re reviewing your booking request. Please don’t pay twice.'):b.status==='Expired'?'Your hold has ended. If you paid, contact the inn with your reference.':b.status==='Confirmed'?'Show this booking reference at check-in.':'Keep this private link for your records.'
 const dates=period(local(b.start).slice(0,10),local(b.due).slice(0,10))
 root.innerHTML=bar(s)+`<main class="receipt ${paying?'paying':''}"><div class="tick">${icon('check')}</div><h1>${pending?'Request received':esc(b.status)}</h1>${pending?'<b class="chip">Pending confirmation</b>':''}<p>${intro}</p><div class="sand row"><div>Booking reference<strong>${esc(b.id)}</strong></div>${btn(icon('copy')+'<span class="sr">Copy private link</span>','copy','','plain')}</div>${pending?'<div class="deadline">Hold expires in <b id="clock"></b></div>':''}${paying?`<h2>Send ${money(b.quote)} via ${esc(b.method)}</h2>${accountDetails(b.method,b.payee)}<p>Check the recipient. Include your booking reference in the payment note if possible.</p>${btn("I’ve paid",'paid','','primary')}`:''}<div class="staylines"><div>${icon('bed')} ${esc(b.snapshot)}</div><div>${icon('calendar')} ${dates}</div><div>${icon('people')} ${b.guests} guest${b.guests===1?'':'s'}</div></div>${s.contact?'<p>'+esc(s.contact)+'</p>':''}<a class="primary" href="/">Back to rooms</a></main>`
 tick()
}
function tick(){if($('#clock')){const n=Math.max(0,Math.ceil((current.expires-Date.now()-offset)/1000));$('#clock').textContent=Math.floor(n/60)+':'+String(n%60).padStart(2,'0');if(!n){root.innerHTML='Checking hold…';task(refresh)}}}
async function action(a){if(a==='copy'){await navigator.clipboard.writeText(location.href);warn('Private link copied')}else if(a==='paid'){await api('paid',{secret});await refresh()}else location.assign('/')}
setInterval(tick,1000);setInterval(()=>{if(!document.hidden&&current?.status==='Pending')task(refresh)},10000);task(refresh)
