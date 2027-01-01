'use strict';
(()=>{
 const toggle=document.querySelector('.menu-toggle'),nav=document.querySelector('.main-nav');
 const closeMenu=()=>{nav?.classList.remove('open');toggle?.setAttribute('aria-expanded','false');toggle?.setAttribute('aria-label',window.MS_LANG?.()==='ar'?'إغلاق القائمة':'Open navigation')};
 toggle?.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?(window.MS_LANG?.()==='ar'?'إغلاق القائمة':'Close navigation'):(window.MS_LANG?.()==='ar'?'فتح القائمة':'Open navigation'))});
 nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
 document.addEventListener('ms-language-change',()=>{if(!nav?.classList.contains('open'))closeMenu()});
 const year=document.getElementById('year');if(year)year.textContent=new Date().getFullYear();
 // Live Asia/Beirut date and time; daylight saving is handled by the time-zone database
 const dateNode=document.getElementById('clock-date'),timeNode=document.getElementById('clock-time');
 if(dateNode&&timeNode){
  const formats={};
  const format=(locale)=>formats[locale]??={date:new Intl.DateTimeFormat(locale,{timeZone:'Asia/Beirut',day:'2-digit',month:'long',year:'numeric'}),time:new Intl.DateTimeFormat(locale,{timeZone:'Asia/Beirut',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'})};
  const tick=()=>{const now=new Date(),f=format(window.MS_LANG?.()==='ar'?'ar-LB':'en-GB');dateNode.textContent=f.date.format(now);timeNode.textContent=f.time.format(now);setTimeout(tick,1000-Date.now()%1000)};
  tick();
  document.addEventListener('ms-language-change',()=>{const now=new Date(),f=format(window.MS_LANG?.()==='ar'?'ar-LB':'en-GB');dateNode.textContent=f.date.format(now);timeNode.textContent=f.time.format(now)});
 }
})();
