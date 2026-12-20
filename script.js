const playerHost=document.getElementById('players');
for(let i=1;i<=4;i++){playerHost.insertAdjacentHTML('beforeend',`<div class="player-row"><div class="player-index">0${i}</div><label>In-game name<input name="player${i}Name" maxlength="40" required></label><label>Player UID<input name="player${i}Uid" inputmode="numeric" maxlength="24" required></label></div>`)}
const overlay=document.getElementById('posterOverlay');
function closePoster(){overlay.classList.remove('show');overlay.setAttribute('aria-hidden','true')}
document.getElementById('closePoster').addEventListener('click',closePoster);
if(!sessionStorage.getItem('dakorPosterSeen')){setTimeout(()=>{overlay.classList.add('show');overlay.setAttribute('aria-hidden','false');sessionStorage.setItem('dakorPosterSeen','1');setTimeout(closePoster,4000)},450)}
document.getElementById('registrationForm').addEventListener('submit',async e=>{
 e.preventDefault();const form=e.currentTarget;const msg=document.getElementById('formMessage');const btn=form.querySelector('button[type=submit]');
 const fd=new FormData(form);const payload={squadName:fd.get('squadName').trim(),captainName:fd.get('captainName').trim(),phone:fd.get('phone').trim(),email:fd.get('email').trim(),consent:fd.get('consent')==='on',players:[]};
 for(let i=1;i<=4;i++)payload.players.push({ign:String(fd.get(`player${i}Name`)||'').trim(),uid:String(fd.get(`player${i}Uid`)||'').trim()});
 btn.disabled=true;btn.textContent='SUBMITTING...';msg.textContent='';
 try{
  const endpoint=window.DAKOR_CONFIG.REGISTRATION_API_URL;
  if(!endpoint)throw new Error('Registration service is not configured.');
  // Apps Script accepts the JSON body. text/plain avoids a browser CORS preflight.
  await fetch(endpoint,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify(payload)});
  // no-cors responses are opaque, so the browser cannot verify the sheet write or read its ID.
  form.reset();
  msg.textContent='Registration request sent. Please contact the DAKOR admin to confirm your Registration ID.';
 }catch(err){msg.textContent='Could not send registration. Please try again or contact the DAKOR admin.'}
 finally{btn.disabled=false;btn.innerHTML='SUBMIT REGISTRATION <span>↗</span>'}
});