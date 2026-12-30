(()=>{
 const root=document.documentElement,overlay=document.querySelector('#club-entry');if(!overlay)return;
 const phoneHeader=matchMedia('(max-width:749px)');const syncHeaderColor=()=>root.classList.toggle('club-header-at-top',phoneHeader.matches&&window.scrollY<=8);syncHeaderColor();window.addEventListener('scroll',syncHeaderColor,{passive:true});phoneHeader.addEventListener('change',syncHeaderColor);
 const pageLogo=document.querySelector('.club-page-logo'),entryLogo=overlay.querySelector('.club-entry-logo');
 function alignLogo(){if(!entryLogo)return;entryLogo.style.left='50%';entryLogo.style.top=(innerHeight/2)+'px';entryLogo.style.width='81px'}
 alignLogo();window.addEventListener('resize',alignLogo);
 const cards=[...document.querySelectorAll('[data-club-benefit]')],reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;let revealStarted=0;
 if(!reduceMotion){document.querySelector('header-component')?.classList.add('club-header-enter');document.querySelector('.club-community-title')?.classList.add('club-title-enter');document.querySelector('.club-benefits-title')?.classList.add('club-benefits-title-enter')}
 function waitForFilm(){const image=cards[0]?.querySelector('img');if(!image)return Promise.resolve();const loaded=image.complete?(image.decode?.().catch(()=>{})||Promise.resolve()):new Promise(resolve=>{image.addEventListener('load',resolve,{once:true});image.addEventListener('error',resolve,{once:true})});return Promise.race([loaded,new Promise(resolve=>setTimeout(resolve,4000))])}
 function revealBenefits(){if(root.classList.contains('club-entry-pending'))return;cards.forEach(card=>{const rect=card.getBoundingClientRect();if(rect.top<innerHeight&&rect.bottom>0&&rect.left<innerWidth&&rect.right>0){card.style.setProperty('--club-benefit-delay',((revealStarted?Math.max(0,2100-(performance.now()-revealStarted)):0)+(cards.indexOf(card)%3)*90)+'ms');card.classList.add('club-benefit-visible')}})}
 if(!reduceMotion){cards.forEach((card,i)=>{card.classList.add('club-benefit-pending');card.style.setProperty('--club-benefit-delay',(i%3)*90+'ms')});const observer=new IntersectionObserver(revealBenefits,{threshold:.05});cards.forEach(card=>observer.observe(card));window.addEventListener('pagehide',()=>observer.disconnect(),{once:true})}
 let finished=false,timer=null,fadeTimer=null;const images=[...overlay.querySelectorAll('.club-entry-photo')],locked=[];
 function finish(){if(finished)return;finished=true;clearTimeout(timer);clearTimeout(fadeTimer);clearTimeout(window.clubEntryFailsafe);overlay.hidden=true;revealStarted=performance.now();root.classList.add('club-entry-complete');root.classList.remove('club-entry-pending');locked.forEach(([el,value])=>el.inert=value);document.removeEventListener('keydown',skip,true);window.removeEventListener('resize',alignLogo);requestAnimationFrame(()=>{revealBenefits();requestAnimationFrame(()=>{Promise.allSettled([waitForFilm(),new Promise(resolve=>setTimeout(resolve,reduceMotion?0:Math.max(0,2180-(performance.now()-revealStarted))))]).then(()=>root.classList.add('club-menu-ready'))})})}
 function skip(event){if(event.key==='Escape')finish()}
 window.finishClubEntry=finish;if(!root.classList.contains('club-entry-pending')){finish();return}
 for(const el of document.body.children)if(el!==overlay&&!['SCRIPT','STYLE','LINK'].includes(el.tagName)){locked.push([el,el.inert]);el.inert=true}
 document.addEventListener('keydown',skip,true);overlay.addEventListener('click',finish);
 const ready=img=>img.complete?(img.decode?.().catch(()=>{})||Promise.resolve()):new Promise(resolve=>{img.addEventListener('load',()=>{(img.decode?.().catch(()=>{})||Promise.resolve()).then(resolve)},{once:true});img.addEventListener('error',resolve,{once:true})});
 Promise.all([...overlay.querySelectorAll('img')].map(ready)).then(()=>{
  if(finished)return;const usable=images.filter(img=>img.naturalWidth);if(usable.length<2){finish();return}
  // Ease the photographic rhythm from fast cuts into longer final holds.
  const sequence=[0,1,2,3,4,1,0,3,2,4,0,2,1,4,3,2,0,4,1,3];
  const duration=2200,weights=sequence.map((_,i)=>45+150*(i/(sequence.length-1))**2),scale=duration/weights.reduce((sum,value)=>sum+value,0);
  let elapsed=0;const boundaries=weights.map(weight=>(elapsed+=weight*scale));const start=performance.now();fadeTimer=setTimeout(()=>overlay.classList.add('club-entry-fading'),duration-200);
  function advance(){if(finished)return;const elapsedTime=performance.now()-start;if(elapsedTime>=duration){finish();return}let frame=boundaries.findIndex(end=>elapsedTime<end);if(frame<0){finish();return}images.forEach(img=>img.classList.remove('is-visible'));usable[sequence[frame]%usable.length].classList.add('is-visible');timer=setTimeout(advance,Math.max(1,start+boundaries[frame]-performance.now()))}advance()
 });
 window.addEventListener('pagehide',finish,{once:true});matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',event=>{if(event.matches)finish()});
})();
