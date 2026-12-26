(()=>{
 'use strict';
 const storageKey='journal-language-prague';let language='en';
 try{const saved=localStorage.getItem(storageKey);if(saved==='cs'||saved==='en')language=saved;}catch{}
 const menu=document.querySelector('#kamera-navigation'),menuButton=document.querySelector('.menu-toggle');
 const languageButton=document.querySelector('#language-toggle');
 const groups=[...document.querySelectorAll('.nav-group')];
 const keepTogether=text=>text.replace(/(?<![\p{L}\p{N}_])(a|i|k|o|s|u|v|z|an|the)[ \t]+(?=\S)/giu,'$1\u00a0');
 const date=value=>new Intl.DateTimeFormat(language==='cs'?'cs-CZ':'en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(value+'T12:00:00Z'));
 function translate(){
  document.documentElement.lang=language;
  document.querySelectorAll('[data-en][data-cs]').forEach(e=>e.textContent=keepTogether(e.dataset[language]));
  document.querySelectorAll('[data-date]').forEach(e=>e.textContent=date(e.dataset.date));
  languageButton.textContent=language==='cs'?'EN':'CZ';languageButton.setAttribute('aria-label',language==='cs'?'Switch to English':'Přepnout do češtiny');
  document.querySelector('.skip-link').textContent=language==='cs'?'Přeskočit na obsah':'Skip to content';
  document.title=(language==='cs'?document.body.dataset.titleCs:document.body.dataset.titleEn)+' — Kamera Praha';
  groups.forEach((g,i)=>g.querySelector('button').setAttribute('aria-label',language==='cs'?(i===0?'Otevřít nabídku Laboratoř':'Otevřít nabídku Kamera Praha'):(i===0?'Open Laboratory menu':'Open Kamera Praha menu')));
 }
 function setGroup(group,open){group.querySelector('.submenu-toggle').setAttribute('aria-expanded',String(open));group.querySelector('.kamera-submenu').hidden=!open;if(!open)delete group.dataset.pinned;}
 let closeTimer=null;
 function cancelClose(){clearTimeout(closeTimer);closeTimer=null;}
 function closeGroups(){cancelClose();groups.forEach(g=>setGroup(g,false));}
 function closeMenu(){menu.classList.remove('is-open');menuButton.setAttribute('aria-expanded','false');closeGroups();}
 menuButton.addEventListener('click',()=>{const open=menuButton.getAttribute('aria-expanded')!=='true';menu.classList.toggle('is-open',open);menuButton.setAttribute('aria-expanded',String(open));if(!open)closeGroups();});
 groups.forEach(group=>{
  const button=group.querySelector('.submenu-toggle');
  button.addEventListener('click',()=>{const open=group.dataset.pinned!=='true';closeGroups();setGroup(group,open);if(open)group.dataset.pinned='true';});
  group.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse'&&matchMedia('(min-width:801px)').matches){closeGroups();setGroup(group,true);}});
  
  group.addEventListener('focusout',event=>{if(!group.contains(event.relatedTarget))setGroup(group,false);});
 });
 const header=document.querySelector('.kamera-header');
 header.addEventListener('pointerenter',cancelClose);
 header.addEventListener('pointerleave',()=>{if(matchMedia('(min-width:801px)').matches){cancelClose();closeTimer=setTimeout(()=>{if(!header.contains(document.activeElement))closeGroups();},180);}});
 menu.querySelectorAll(':scope > a').forEach(link=>link.addEventListener('pointerenter',()=>{if(matchMedia('(min-width:801px)').matches)closeGroups();}));
 document.addEventListener('click',event=>{if(!event.target.closest('.kamera-header'))closeMenu();});
 document.addEventListener('keydown',event=>{if(event.key==='Escape'){const active=groups.find(g=>g.contains(document.activeElement));closeMenu();active?.querySelector('.submenu-toggle').focus();}});
 languageButton.addEventListener('click',()=>{language=language==='cs'?'en':'cs';try{localStorage.setItem(storageKey,language);}catch{}translate();});
 const current=location.pathname.replace(/\.html$/,'').split('/').pop();
 menu.querySelectorAll('a').forEach(link=>{if(new URL(link.href).pathname.replace(/\.html$/,'').split('/').pop()===current)link.setAttribute('aria-current','page');});
 translate();
})();
