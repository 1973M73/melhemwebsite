'use strict';
(()=>{
 const toggle=document.querySelector('.menu-toggle'),nav=document.querySelector('.main-nav');
 const closeMenu=()=>{nav?.classList.remove('open');toggle?.setAttribute('aria-expanded','false');toggle?.setAttribute('aria-label',window.MS_LANG?.()==='ar'?'إغلاق القائمة':'Open navigation')};
 toggle?.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?(window.MS_LANG?.()==='ar'?'إغلاق القائمة':'Close navigation'):(window.MS_LANG?.()==='ar'?'فتح القائمة':'Open navigation'))});
 nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
 document.addEventListener('ms-language-change',()=>{if(!nav?.classList.contains('open'))closeMenu()});
 const year=document.getElementById('year');if(year)year.textContent=new Date().getFullYear();
})();
