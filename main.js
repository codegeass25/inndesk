function login(){
 D=null;root.innerHTML=`<form id="login" class="box login"><h1>${brandMark(identity,'bed')} ${esc(identity.brand)}</h1><p>Staff sign in</p>${input('Username','name')}${input('Password','password','','password')}<button class="primary">Sign in</button></form>`
}
task(async()=>{try{await go('rooms')}catch(e){login();if(e.code!==401)throw e}})
setInterval(()=>{if(D&&!document.hidden&&['rooms','bookings','clean'].includes(page)&&!busy)task(async()=>{D=await api('state');render()})},15000)
