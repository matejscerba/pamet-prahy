(() => {
  const root=document.documentElement, intro=document.querySelector('#prague-intro');
  if(!intro)return;
  if(!root.classList.contains('prague-intro-pending')){intro.hidden=true;return;}
  const skyline=intro.querySelector('.prague-intro-skyline'), logo=intro.querySelector('.prague-intro-logo'), date=intro.querySelector('.prague-intro-date'), headline=intro.querySelector('.prague-intro-headline');
  const parts=[document.querySelector('.topbar'),document.querySelector('#archive-view'),document.querySelector('#news-view')].filter(Boolean);
  const animations=new Set();let playing=true;
  const oldOverflow=document.body.style.overflow;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const animate=(element,frames,duration)=>{
    const animation=element.animate(frames,{duration:reduced?Math.min(duration,180):duration,fill:'forwards',easing:'cubic-bezier(.16,1,.3,1)'});
    animations.add(animation);return animation.finished.catch(()=>{});
  };
  function finish(){
    if(!playing)return;playing=false;
    for(const animation of animations)animation.cancel();
    root.classList.remove('prague-intro-pending');intro.hidden=true;
    parts.forEach(part=>{part.inert=false;});document.body.style.overflow=oldOverflow;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content','#ffffff');
    clearTimeout(window.pragueIntroFailsafe);clearTimeout(failsafe);
  }
  const failsafe=setTimeout(finish,6500);
  intro.hidden=false;document.body.style.overflow='hidden';parts.forEach(part=>{part.inert=true;});
  intro.querySelector('button').addEventListener('click',finish);
  document.addEventListener('keydown',event=>{if(playing&&event.key==='Escape'){event.preventDefault();finish();}});
  window.addEventListener('pagehide',finish,{once:true});
  (async()=>{
    await Promise.race([Promise.all([skyline.decode().catch(()=>{}),logo.decode().catch(()=>{})]),pause(700)]);
    if(!playing)return;
    intro.dataset.phase='skyline';
    await Promise.all([animate(skyline,[{opacity:0,clipPath:'inset(0 100% 0 0)'},{opacity:1,clipPath:'inset(0 0% 0 0)'}],700),animate(date,[{opacity:0},{opacity:1}],600),animate(headline,[{opacity:0},{opacity:1}],700)]);
    await pause(reduced?150:750);if(!playing)return;
    intro.dataset.phase='logo';
    await Promise.all([animate(skyline,[{opacity:1},{opacity:0}],500),animate(logo,[{opacity:0},{opacity:1}],650),animate(date,[{opacity:1},{opacity:0}],450),animate(headline,[{opacity:1},{opacity:0}],450)]);
    await pause(reduced?0:180);if(!playing)return;
    intro.dataset.phase='reveal';
    const destination=document.querySelector('.archive-home img').getBoundingClientRect(),origin=logo.getBoundingClientRect();
    const dx=destination.left+destination.width/2-origin.left-origin.width/2,dy=destination.top+destination.height/2-origin.top-origin.height/2;
    root.classList.remove('prague-intro-pending');
    await Promise.all([
      animate(logo,reduced?[{opacity:1},{opacity:0}]:[{transform:'translate(-50%,-50%) scale(1)',filter:'invert(1)'},{transform:`translate(-50%,-50%) translate(${dx}px,${dy}px) scale(${destination.width/origin.width})`,filter:'invert(0)'}],950),
      animate(intro.querySelector('.prague-intro-veil'),[{opacity:1},{opacity:0}],900),
      ...parts.map(part=>animate(part,[{opacity:0},{opacity:1}],950)),
    ]);
    finish();
  })().catch(finish);
})();
