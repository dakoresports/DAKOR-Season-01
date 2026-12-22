(() => {
  const deadline = new Date('2027-01-15T00:00:00+05:30').getTime();
  const fields = ['days','hours','minutes','seconds'];
  function tick(){
    let remaining = Math.max(0, deadline - Date.now());
    const values = [Math.floor(remaining/86400000),Math.floor((remaining%86400000)/3600000),Math.floor((remaining%3600000)/60000),Math.floor((remaining%60000)/1000)];
    fields.forEach((id,i)=>{const el=document.getElementById(id);if(el)el.textContent=String(values[i]).padStart(2,'0');});
    if(remaining===0){document.querySelectorAll('a[href*="forms.gle"]').forEach(a=>{a.classList.add('closed');a.setAttribute('aria-disabled','true');a.addEventListener('click',e=>{e.preventDefault();alert('Registration is closed.');});});}
  }
  tick();setInterval(tick,1000);
  const menu=document.getElementById('menuBtn'),nav=document.getElementById('nav');
  menu?.addEventListener('click',()=>nav.classList.toggle('open'));
  nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')));
  const pop=document.getElementById('posterPop'),close=document.getElementById('closePoster');
  function hidePoster(){pop?.classList.remove('show');pop?.setAttribute('aria-hidden','true');}
  if(pop){setTimeout(()=>{pop.classList.add('show');pop.setAttribute('aria-hidden','false');setTimeout(hidePoster,2000);},700);}
  close?.addEventListener('click',hidePoster);
})();
