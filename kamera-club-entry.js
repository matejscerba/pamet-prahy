(()=>{
 const root=document.documentElement,overlay=document.querySelector('#club-entry');if(!overlay)return;
 let finished=false,timer=null;const images=[...overlay.querySelectorAll('.club-entry-photo')],locked=[];
 function finish(){if(finished)return;finished=true;clearTimeout(timer);clearTimeout(window.clubEntryFailsafe);overlay.hidden=true;root.classList.remove('club-entry-pending');locked.forEach(([el,value])=>el.inert=value);document.removeEventListener('keydown',skip,true)}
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
  let elapsed=0;const boundaries=weights.map(weight=>(elapsed+=weight*scale));const start=performance.now();
  function advance(){if(finished)return;const elapsedTime=performance.now()-start;if(elapsedTime>=duration){finish();return}let frame=boundaries.findIndex(end=>elapsedTime<end);if(frame<0){finish();return}images.forEach(img=>img.classList.remove('is-visible'));usable[sequence[frame]%usable.length].classList.add('is-visible');timer=setTimeout(advance,Math.max(1,start+boundaries[frame]-performance.now()))}advance()
 });
 window.addEventListener('pagehide',finish,{once:true});matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',event=>{if(event.matches)finish()});
})();
