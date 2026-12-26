(()=>{
 'use strict';
 const storageKey='journal-language-prague';let language='en';
 try{const saved=localStorage.getItem(storageKey);if(saved==='cs'||saved==='en')language=saved;}catch{}
 const stories=JSON.parse(document.querySelector('#kamera-stories').textContent);
 const dialog=document.querySelector('#story-dialog');let activeStory=null,lastTrigger=null;
 const menu=document.querySelector('#kamera-navigation'),menuButton=document.querySelector('.menu-toggle');
 const languageButton=document.querySelector('#language-toggle');
 const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const keepTogether=text=>text.replace(/(?<![\p{L}\p{N}_])(a|i|k|o|s|u|v|z|an|the)[ \t]+(?=\S)/giu,'$1\u00a0');
 const date=value=>new Intl.DateTimeFormat(language==='cs'?'cs-CZ':'en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(value+'T12:00:00Z'));
 function renderStory(){
  if(activeStory===null)return;const story=stories[activeStory];
  document.querySelector('#story-content').innerHTML=`<h2 id="story-title">${esc(language==='cs'?story.cs:story.title)}</h2><time datetime="${story.date}">${esc(date(story.date))}</time><img src="${esc(story.image)}" alt="${esc(language==='cs'?story.cs:story.title)}"/>${(language==='cs'?story.bodyCs:story.body).split('\n\n').map(p=>`<p>${esc(keepTogether(p))}</p>`).join('')}`;
 }
 function translate(){
  document.documentElement.lang=language;
  document.querySelectorAll('[data-en][data-cs]').forEach(e=>e.textContent=keepTogether(e.dataset[language]));
  document.querySelectorAll('[data-date]').forEach(e=>e.textContent=date(e.dataset.date));
  languageButton.textContent=language==='cs'?'EN':'CZ';languageButton.setAttribute('aria-label',language==='cs'?'Switch to English':'Přepnout do češtiny');
  document.querySelector('.skip-link').textContent=language==='cs'?'Přeskočit na obsah':'Skip to content';
  document.title=language==='cs'?'Kamera Praha — Film, laboratoř a boutique':'Kamera Praha — Film, laboratory & boutique';
  renderStory();
 }
 function closeMenu(){menu.classList.remove('is-open');menuButton.setAttribute('aria-expanded','false');}
 menuButton.addEventListener('click',()=>{const open=menuButton.getAttribute('aria-expanded')!=='true';menu.classList.toggle('is-open',open);menuButton.setAttribute('aria-expanded',String(open));});
 menu.querySelectorAll('a').forEach(link=>link.addEventListener('click',closeMenu));
 languageButton.addEventListener('click',()=>{language=language==='cs'?'en':'cs';try{localStorage.setItem(storageKey,language);}catch{}translate();});
 document.querySelectorAll('[data-story]').forEach(button=>button.addEventListener('click',()=>{activeStory=Number(button.dataset.story);lastTrigger=button;renderStory();dialog.showModal();document.querySelector('.story-back').focus();}));
 document.querySelector('.story-back').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>{activeStory=null;lastTrigger?.focus({preventScroll:true});});
 dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});
 document.addEventListener('keydown',event=>{if(event.key==='Escape')closeMenu();});
 const links=[...menu.querySelectorAll('a')];
 if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){links.forEach(link=>{if(link.hash==='#'+entry.target.id)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});}}},{rootMargin:'-10% 0px -65% 0px'});document.querySelectorAll('main>section[id]').forEach(e=>observer.observe(e));}
 translate();
})();
