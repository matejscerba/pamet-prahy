(() => {
  const root=document.documentElement, intro=document.querySelector('#prague-intro');
  if(!intro)return;
  if(!root.classList.contains('prague-intro-pending')){intro.hidden=true;return;}
  const skyline=intro.querySelector('.prague-intro-skyline'), logo=intro.querySelector('.prague-intro-logo'), date=intro.querySelector('.prague-intro-date'), headline=intro.querySelector('.prague-intro-headline');
  const logoDate=intro.querySelector('.prague-intro-logo-date');
const loadingStyles=['line','segments','dots','rails'];
let previousLoadingStyle;
try { previousLoadingStyle=localStorage.getItem('prague-intro-loading-style'); } catch {}
const availableLoadingStyles=loadingStyles.filter(style=>style!==previousLoadingStyle);
intro.dataset.loadingStyle=availableLoadingStyles[Math.floor(Math.random()*availableLoadingStyles.length)];
try { localStorage.setItem('prague-intro-loading-style',intro.dataset.loadingStyle); } catch {}
  const loading=intro.querySelector('.prague-intro-loading'), progress=intro.querySelector('.prague-intro-progress-fill');
  const parts=[document.querySelector('.topbar'),document.querySelector('#archive-view'),document.querySelector('#news-view'),document.querySelector('#about-view')].filter(Boolean);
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
    if(intro.dataset.phase !== 'reveal') document.dispatchEvent(new Event('prague-intro-finished'));
  }
  const failsafe=setTimeout(finish,12000);
  intro.hidden=false;document.body.style.overflow='hidden';parts.forEach(part=>{part.inert=true;});
  intro.querySelector('.prague-intro-skip')?.addEventListener('click',finish);
  document.addEventListener('keydown',event=>{if(playing&&event.key==='Escape'){event.preventDefault();finish();}});
  window.addEventListener('pagehide',finish,{once:true});
  (async()=>{
    await Promise.race([Promise.all([skyline.decode().catch(()=>{}),logo.decode().catch(()=>{})]),pause(700)]);
    if(!playing)return;
    intro.dataset.phase='skyline';
    animate(loading,[{opacity:0},{opacity:1}],700);
    const loadingAnimation=progress.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:reduced?900:6300,fill:'forwards',easing:'linear'});
    animations.add(loadingAnimation);
    await Promise.all([animate(skyline,[{opacity:0,clipPath:'inset(0 100% 0 0)'},{opacity:1,clipPath:'inset(0 0% 0 0)'}],1400),animate(date,[{opacity:0},{opacity:1}],1000),animate(headline,[{opacity:0},{opacity:1}],1200)]);
    await pause(reduced?150:800);if(!playing)return;
    intro.dataset.phase='logo';
    await Promise.all([animate(skyline,[{opacity:1},{opacity:0}],1000),animate(logo,[{opacity:0},{opacity:1}],1300),animate(logoDate,[{opacity:0},{opacity:1}],1300),animate(date,[{opacity:1},{opacity:0}],900),animate(headline,[{opacity:1},{opacity:0}],900)]);
    await pause(reduced?0:1900);if(!playing)return;
    intro.dataset.phase='reveal';
    root.classList.remove('prague-intro-pending');
    document.dispatchEvent(new Event('prague-intro-revealing'));
    await Promise.all([
      animate(logo,[{opacity:1},{opacity:0}],800),
      animate(logoDate,[{opacity:1},{opacity:0}],800),
      animate(intro.querySelector('.prague-intro-veil'),[{opacity:1},{opacity:0}],900),
      animate(loading,[{opacity:1},{opacity:0}],500),
      ...parts.map(part=>animate(part,[{opacity:0},{opacity:1}],900)),
    ]);
    finish();
  })().catch(finish);
})();
