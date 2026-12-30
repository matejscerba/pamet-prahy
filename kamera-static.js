(()=>{
 'use strict';
 const dictionary=window.kameraTranslations||{},index=window.kameraSearchIndex||[];
 const normalize=s=>String(s||'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
 const key=s=>String(s).trim().replace(/\s+/g,' ');
 const storageKey='journal-language-prague';let language='cs';
 try{const saved=localStorage.getItem(storageKey);if(saved==='cs'||saved==='en')language=saved;}catch{}
 const originals=new WeakMap(),originalAttrs=new WeakMap();let renderSearch=()=>{};
 const keepTogether=s=>String(s)
  .replace(/(?<![\p{L}\p{N}_])((?:a|i|k|o|s|u|v|z|ke|ku|ve|ze|se|si|na|do|od|po|za|pro|při|bez|nad|pod|před|přes|an|the|of|to|in|on|at|by|for|from|with|as|and|or)|(?:např|tj|tzn|tzv|Ing|Mgr|Bc|Dr|prof|doc|Mr|Mrs|Ms|e\.g|i\.e)\.)[ \t]+(?=\S)/giu,'$1\u00a0')
  .replace(/(\d)[ \t]+(?=(?:Kč|CZK|EUR|USD|GBP|€|%|mm|cm|km|kg|ml|min)(?![\p{L}\p{N}]))/gu,'$1\u00a0');
 const translateValue=s=>dictionary[key(s)]?.[language]||s;
 const searchTools=document.querySelector('.header__column--right search-button');
 const toggle=document.createElement('button');toggle.type='button';toggle.className='static-language-switch';toggle.dataset.i18nIgnore='';
 searchTools?.insertAdjacentElement('afterend',toggle);
 function applyLanguage(){
  document.documentElement.lang=language;
  const roots=[document.body,...[...document.querySelectorAll('overflow-list')].map(e=>e.shadowRoot).filter(Boolean)];
  for(const root of roots){
   const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
   while(walker.nextNode()){
    const node=walker.currentNode,parent=node.parentElement;
    if(!parent||parent.closest('script,style,svg,.static-page-results,[data-i18n-ignore]'))continue;
    if(!originals.has(node))originals.set(node,node.nodeValue);
    const original=originals.get(node),entry=dictionary[key(original)];
    const prefix=original.match(/^\s*/)[0],suffix=original.match(/\s*$/)[0];const value=entry?prefix+keepTogether(entry[language])+suffix:keepTogether(original);if(node.nodeValue!==value)node.nodeValue=value;
   }
   root.querySelectorAll('[aria-label],[placeholder],[alt]').forEach(el=>{
    if(el.closest('[data-i18n-ignore],.static-page-results'))return;
    let saved=originalAttrs.get(el);if(!saved){saved={};for(const attr of ['aria-label','placeholder','alt'])if(el.hasAttribute(attr))saved[attr]=el.getAttribute(attr);originalAttrs.set(el,saved);}
    for(const [attr,value] of Object.entries(saved)){const translated=translateValue(value);if(el.getAttribute(attr)!==translated)el.setAttribute(attr,translated);}
   });
  }
  toggle.textContent=language==='cs'?'EN':'CZ';toggle.setAttribute('aria-label',language==='cs'?'Switch to English':'Přepnout do češtiny');
  const page=index.find(r=>new URL(r.url,location.href).pathname.replace(/\.html$/,'')===location.pathname.replace(/\.html$/,''));
  if(page)document.title=page.title[language]+(page.title[language]==='Kamera Praha'?'':' — Kamera Praha');
  renderSearch();
 }
 toggle.addEventListener('click',()=>{language=language==='cs'?'en':'cs';try{localStorage.setItem(storageKey,language);}catch{}applyLanguage();});
 const form=document.querySelector('#search-modal form[role="search"]'),input=form?.querySelector('input[type="search"]');
 if(form&&input){
  const results=document.createElement('div');results.id='static-site-results';results.className='static-page-results';results.setAttribute('aria-live','polite');
  for(const child of [...form.children])if(!child.contains(input))child.hidden=true;
  form.append(results);form.removeAttribute('on:keydown');input.removeAttribute('on:input');input.removeAttribute('on:keydown');input.setAttribute('role','searchbox');input.setAttribute('aria-controls',results.id);input.removeAttribute('aria-owns');input.removeAttribute('aria-autocomplete');input.removeAttribute('aria-expanded');
  form.addEventListener('submit',e=>e.preventDefault());
  const clear=form.querySelector('[ref="resetButton"]');clear?.removeAttribute('on:click');
  const typeNames={cs:{page:'Stránka',project:'Projekt',article:'Článek'},en:{page:'Page',project:'Project',article:'Article'}};
  renderSearch=()=>{
   results.replaceChildren();if(clear)clear.hidden=!input.value;
   const q=normalize(input.value.trim()),tokens=q.split(/\s+/).filter(Boolean);if(!tokens.length)return;
   const scored=index.map(record=>{const title=normalize(record.title[language]),body=normalize(record.text[language]),other=normalize(record.title.cs+' '+record.title.en+' '+record.text.cs+' '+record.text.en);if(!tokens.every(t=>other.includes(t)))return null;return {record,score:(title===q?100:0)+tokens.reduce((n,t)=>n+(title.includes(t)?15:0)+(body.includes(t)?1:0),0)};}).filter(Boolean).sort((a,b)=>b.score-a.score);
   const count=document.createElement('p');count.className='static-search-count';count.textContent=language==='cs'?`Nalezeno: ${scored.length}`:`Results: ${scored.length}`;results.append(count);
   if(!scored.length){const empty=document.createElement('p');empty.textContent=language==='cs'?'Žádné stránky, projekty ani články neodpovídají hledání.':'No pages, projects or articles match your search.';results.append(empty);return;}
   for(const {record} of scored){
    const link=document.createElement('a');link.className='static-search-result';link.href=record.url;
    const title=document.createElement('strong');title.textContent=record.title[language];
    const meta=document.createElement('small');meta.textContent=record.site+' · '+typeNames[language][record.type];
    const snippet=document.createElement('p');let body=record.text[language];let position=normalize(body).indexOf(tokens[0]);let start=Math.max(0,position-65);if(start){const boundary=body.indexOf(' ',start);if(boundary>=0)start=boundary+1;}snippet.textContent=(start?'…':'')+body.slice(start,start+190)+(body.length>start+190?'…':'');
    link.append(title,meta,snippet);results.append(link);
   }
  };
  input.addEventListener('input',event=>{event.stopPropagation();renderSearch();});
  input.addEventListener('keydown',event=>{if(event.key==='ArrowDown'){event.preventDefault();results.querySelector('a')?.focus();}});
  clear?.addEventListener('click',event=>{event.stopPropagation();input.value='';renderSearch();input.focus();});
 }
 applyLanguage();window.addEventListener('load',applyLanguage,{once:true});
 let queued=false;new MutationObserver(records=>{if(queued||!records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&!n.closest?.('.static-page-results,[data-i18n-ignore]'))))return;queued=true;requestAnimationFrame(()=>{queued=false;applyLanguage();});}).observe(document.body,{childList:true,subtree:true});
 window.addEventListener('storage',e=>{if(e.key===storageKey&&(e.newValue==='cs'||e.newValue==='en')){language=e.newValue;applyLanguage();}});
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
// Match the archive's slow fades without moving or pinning the content.
(()=>{
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
 const main=document.querySelector('#MainContent');if(!main)return;
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('kamera-reveal-visible');observer.unobserve(entry.target);}
 },{threshold:.04,rootMargin:'0px 0px -24px 0px'});
 for(const section of main.querySelectorAll(':scope>.shopify-section')){
  if(section.getBoundingClientRect().top<innerHeight*.95)continue;
  section.classList.add('kamera-reveal-pending');observer.observe(section);
 }
 window.addEventListener('pagehide',()=>observer.disconnect(),{once:true});
 window.addEventListener('pageshow',event=>{if(event.persisted)main.querySelectorAll('.kamera-reveal-pending').forEach(section=>section.classList.add('kamera-reveal-visible'));});
})();

// Start the subpage entrance once its first photograph is ready.
(()=>{
 const root=document.documentElement;if(!root.classList.contains('kamera-subpage-enter'))return;
 const main=document.querySelector('#MainContent');if(!main){root.classList.add('kamera-subpage-ready');return;}
 const hero=main.querySelector(':scope>.hero-wrapper:first-child .hero__content-wrapper');
 if(hero){
  const candidates=[...hero.querySelectorAll('.text-block,a.button,a.link,.icon-block')];
  const layers=candidates.filter(el=>!candidates.some(parent=>parent!==el&&parent.contains(el)));
  (layers.length?layers:[...hero.children].filter(el=>!['STYLE','SCRIPT'].includes(el.tagName))).forEach((el,i)=>{el.classList.add('kamera-hero-layer');el.style.setProperty('--kamera-layer-delay',(.45+i*.24)+'s')});
 }
 const img=main.querySelector('img');
 const ready=img?(img.decode?img.decode().catch(()=>{}):Promise.resolve()):Promise.resolve();
 Promise.race([ready,new Promise(resolve=>setTimeout(resolve,3000))]).then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>root.classList.add('kamera-subpage-ready'))));
})();
