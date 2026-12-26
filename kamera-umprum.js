(()=>{
 const links=[...document.querySelectorAll('.umprum-photo a')];if(!links.length)return;
 const gallery=document.createElement('dialog');gallery.className='umprum-gallery';gallery.dataset.i18nIgnore='';
 gallery.innerHTML='<button class="umprum-gallery-close" type="button">×</button><button class="umprum-gallery-prev" type="button">‹</button><figure><img alt=""></figure><button class="umprum-gallery-next" type="button">›</button><p class="umprum-gallery-count" aria-live="polite" aria-atomic="true"></p>';
 document.body.append(gallery);
 const image=gallery.querySelector('img'),count=gallery.querySelector('p'),close=gallery.querySelector('.umprum-gallery-close'),prev=gallery.querySelector('.umprum-gallery-prev'),next=gallery.querySelector('.umprum-gallery-next');
 let current=0,opener=null,overflow='',touchStart=null;
 const english=()=>document.documentElement.lang.startsWith('en');
 function show(index){
  current=(index+links.length)%links.length;const source=links[current].querySelector('img');image.src=links[current].href;image.alt=source.alt;count.textContent=`${current+1} / ${links.length}`;
  for(const offset of [-1,1]){const preload=new Image();preload.src=links[(current+offset+links.length)%links.length].href;}
 }
 function open(index){
  opener=links[index];const en=english();gallery.setAttribute('aria-label',en?'Photo gallery':'Fotogalerie');close.setAttribute('aria-label',en?'Close gallery':'Zavřít galerii');prev.setAttribute('aria-label',en?'Previous photo':'Předchozí fotografie');next.setAttribute('aria-label',en?'Next photo':'Další fotografie');show(index);overflow=document.body.style.overflow;document.body.style.overflow='hidden';gallery.showModal();close.focus();
 }
 links.forEach((link,index)=>link.addEventListener('click',event=>{if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();open(index);}));
 close.addEventListener('click',()=>gallery.close());prev.addEventListener('click',()=>show(current-1));next.addEventListener('click',()=>show(current+1));
 gallery.addEventListener('keydown',event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();show(current+(event.key==='ArrowRight'?1:-1));}});
 gallery.addEventListener('click',event=>{if(event.target===gallery||event.target===gallery.querySelector('figure'))gallery.close();});
 gallery.addEventListener('close',()=>{document.body.style.overflow=overflow;opener?.focus({preventScroll:true});image.removeAttribute('src');});
 gallery.addEventListener('touchstart',event=>{const t=event.touches[0];touchStart={x:t.clientX,y:t.clientY};},{passive:true});
 gallery.addEventListener('touchend',event=>{if(!touchStart)return;const t=event.changedTouches[0],dx=t.clientX-touchStart.x,dy=t.clientY-touchStart.y;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)show(current+(dx<0?1:-1));touchStart=null;},{passive:true});
 window.addEventListener('pagehide',()=>{if(gallery.open)gallery.close();});
})();
