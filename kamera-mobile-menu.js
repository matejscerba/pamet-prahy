(()=>{
 const trigger=document.querySelector('.header__icon--menu'),source=document.querySelector('.menu-drawer__navigation>.menu-drawer__menu');if(!trigger||!source)return;
 const mobile=matchMedia('(max-width:749px)'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const dialog=document.createElement('dialog');dialog.id='kamera-mobile-menu';dialog.className='kamera-mobile-menu';dialog.dataset.i18nIgnore='';
 dialog.innerHTML='<div class="kamera-mobile-panel"><button class="kamera-mobile-back" type="button" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 5-7 7 7 7"/></svg></button><button class="kamera-mobile-close" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button><nav class="kamera-mobile-navigation"><ul class="kamera-mobile-list"></ul></nav></div>';
 document.body.append(dialog);
 const list=dialog.querySelector('ul'),back=dialog.querySelector('.kamera-mobile-back'),close=dialog.querySelector('.kamera-mobile-close'),nav=dialog.querySelector('nav');let previousOverflow='',closeTimer=null,focusTimer=null,activeGroup=null;
 const english=()=>document.documentElement.lang.startsWith('en');
 const label=el=>el.querySelector('.menu-drawer__menu-item-text')?.textContent.trim()||el.textContent.trim();
 function records(){return [...source.children].map(li=>{const direct=li.querySelector(':scope>a'),summary=li.querySelector('details>summary');if(direct)return {title:label(direct),href:direct.getAttribute('href')};if(!summary)return null;return {title:label(summary),children:[...li.querySelectorAll('details>ul a')].map(a=>({title:label(a),href:a.getAttribute('href')})),href:summary.id.includes('laborator')?'./kamera-praha-laboratory.html':'./kamera-praha-boutique.html'};}).filter(Boolean)}
 function render(group=null){
  activeGroup=group;list.dataset.level=group?'sub':'main';back.hidden=!group;list.replaceChildren();const items=group?[{title:group.title,href:group.href},...group.children]:records();
  items.forEach((item,index)=>{const li=document.createElement('li');li.style.setProperty('--menu-item-index',index);let control;
   if(item.children){control=document.createElement('button');control.type='button';control.setAttribute('aria-haspopup','true');control.addEventListener('click',()=>{render(item);list.querySelector('a,button')?.focus({preventScroll:true})})}
   else{control=document.createElement('a');control.href=item.href;control.addEventListener('click',()=>hide(true))}
   control.textContent=item.title;li.append(control);list.append(li);
  });
  list.classList.remove('kamera-mobile-list-enter');void list.offsetWidth;list.classList.add('kamera-mobile-list-enter');
 }
 function show(){if(dialog.open)return;clearTimeout(closeTimer);const en=english();dialog.setAttribute('aria-label',en?'Menu':'Nabídka');nav.setAttribute('aria-label',en?'Main navigation':'Hlavní navigace');close.setAttribute('aria-label',en?'Close menu':'Zavřít nabídku');back.setAttribute('aria-label',en?'Main menu':'Hlavní nabídka');render();previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';dialog.classList.remove('is-closing');dialog.showModal();trigger.setAttribute('aria-expanded','true');focusTimer=setTimeout(()=>list.querySelector('a,button')?.focus({preventScroll:true}),reduced.matches?0:400)}
 function hide(immediate=false){if(!dialog.open)return;clearTimeout(focusTimer);clearTimeout(closeTimer);const finish=()=>{dialog.close();dialog.classList.remove('is-closing');document.body.style.overflow=previousOverflow;trigger.setAttribute('aria-expanded','false');trigger.focus({preventScroll:true})};if(immediate||reduced.matches){finish();return}dialog.classList.add('is-closing');closeTimer=setTimeout(finish,300)}
 trigger.setAttribute('aria-controls',dialog.id);trigger.setAttribute('aria-expanded','false');
 trigger.addEventListener('click',event=>{if(!mobile.matches)return;event.preventDefault();event.stopImmediatePropagation();show()},{capture:true});
 close.addEventListener('click',()=>hide());back.addEventListener('click',()=>{render();list.querySelector('button,a')?.focus({preventScroll:true})});dialog.addEventListener('cancel',event=>{event.preventDefault();hide()});
 mobile.addEventListener('change',event=>{if(!event.matches)hide(true)});window.addEventListener('pagehide',()=>hide(true));
})();
