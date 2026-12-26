(()=>{
 'use strict';
 const root=document.documentElement,intro=document.querySelector('#kamera-intro');
 if(!root.classList.contains('kamera-intro-pending')||!intro)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const started=performance.now(),fill=intro.querySelector('.kamera-intro-fill'),bar=intro.querySelector('[role="progressbar"]');
 let finished=false,progress=10;
 const locked=[...document.body.children].filter(e=>e!==intro&&!['SCRIPT','STYLE','LINK','NOSCRIPT'].includes(e.tagName)).map(e=>[e,e.inert]);
 function finish(){
  if(finished)return;finished=true;
  root.classList.add('kamera-intro-complete');root.classList.remove('kamera-intro-pending','kamera-intro-revealing');intro.hidden=true;
  locked.forEach(([e,previous])=>e.inert=previous);
  clearTimeout(window.kameraIntroFailsafe);document.removeEventListener('keydown',onKey,true);
 }
 function onKey(event){if(event.key==='Escape')finish();}
 window.finishKameraIntro=finish;
 locked.forEach(([e])=>e.inert=true);
 document.addEventListener('keydown',onKey,true);
 let english=false;try{english=localStorage.getItem('journal-language-prague')==='en';}catch{}
 const label=english?'Loading Kamera Praha':'Načítání Kamera Praha';intro.setAttribute('aria-label',label);bar.setAttribute('aria-label',label);
 function update(weight){progress=Math.min(100,progress+weight);fill.style.transform=`scaleX(${progress/100})`;bar.setAttribute('aria-valuenow',String(progress));}
 function readyImage(image){
  if(!image)return Promise.resolve();
  const decode=()=>image.naturalWidth&&image.decode?image.decode().catch(()=>{}):Promise.resolve();
  if(image.complete)return decode();
  return new Promise(resolve=>{image.addEventListener('load',()=>decode().then(resolve),{once:true});image.addEventListener('error',resolve,{once:true});});
 }
 requestAnimationFrame(()=>update(0));
 const hero=document.querySelector('#MainContent img[fetchpriority="high"]')||document.querySelector('#MainContent img');
 const tasks=[readyImage(hero).then(()=>update(60)),Promise.all([...intro.querySelectorAll('img')].map(readyImage)).then(()=>update(10)),(document.fonts?.ready||Promise.resolve()).then(()=>update(20))];
 Promise.allSettled(tasks).then(()=>{
  const hold=reduced?0:Math.max(0,1800-(performance.now()-started));
  setTimeout(()=>{
   if(finished)return;fill.style.transform='scaleX(1)';bar.setAttribute('aria-valuenow','100');
   root.classList.add('kamera-intro-revealing');
   setTimeout(finish,reduced?0:950);
  },hold);
 });
 window.addEventListener('pagehide',finish,{once:true});
})();
