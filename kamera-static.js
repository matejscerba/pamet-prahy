(()=>{
 'use strict';
 // The theme's menu, drawer, carousel and accordions are presentation-only modules.
 // Page search stays local; the original commerce/search backend is not loaded.
 const pages=[['CLUB','kamera-praha-club.html'],['Laboratoř · LAB 60','kamera-praha-laboratory.html'],['Leica','kamera-praha-leica.html'],['Leica restorations','kamera-praha-leica-restorations.html'],['Boutique Praha','kamera-praha-boutique.html'],['Artists Program','kamera-praha-artists.html'],['Memorandum','kamera-praha-memorandum.html'],['ReFilms · Analogová udržitelnost','kamera-praha-refilms.html']];
 const normalize=s=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
 document.querySelectorAll('form[role="search"]').forEach(form=>{
  form.addEventListener('submit',e=>e.preventDefault());
  const input=form.querySelector('input[type="search"]');if(!input)return;
  const results=document.createElement('div');results.className='static-page-results';results.setAttribute('aria-live','polite');form.append(results);
  input.addEventListener('input',event=>{event.stopPropagation();results.replaceChildren();const q=normalize(input.value.trim());if(!q)return;for(const [title,file] of pages){if(!normalize(title).includes(q))continue;const a=document.createElement('a');a.href='./'+file;a.textContent=title;results.append(a);}if(!results.children.length)results.textContent='Nebyly nalezeny žádné stránky.';});
 });
})();
// Preserve the draft's menu appearance while keeping hover travel stable.
(()=>{
 const header=document.querySelector('header-component');
 const menu=header?.querySelector('header-menu');if(!header||!menu)return;
 menu.querySelectorAll('[ref="menuitem"]').forEach(link=>{
  const item=link.parentElement;item?.removeAttribute('on:pointerleave');item?.removeAttribute('on:blur');
 });
 let timer=null;
 header.addEventListener('pointerenter',()=>clearTimeout(timer));
 header.addEventListener('pointerleave',event=>{
  if(event.pointerType!=='mouse')return;clearTimeout(timer);
  timer=setTimeout(()=>{if(!header.contains(document.activeElement))menu.deactivate?.({target:menu,type:'pointerleave',relatedTarget:null});},180);
 });
 header.addEventListener('focusout',event=>{if(!header.contains(event.relatedTarget))menu.deactivate?.({target:menu,type:'blur',relatedTarget:event.relatedTarget});});
})();
