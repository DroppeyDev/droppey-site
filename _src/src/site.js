(() => {
 'use strict';
 const one = (sel, root = document) => root.querySelector(sel);
 const all = (sel, root = document) => Array.from(root.querySelectorAll(sel));
 const lessen = matchMedia('(prefers-reduced-motion: reduce)');
 const mast = one('.mast'), menu = one('.menu'), hero = one('.hero');
 const sequence = one('.sequence'), stage = one('.stage');
 const tabs = all('.act'), screen = one('.screen');
 let manualPosition = null, activePart = 0, queued = false;
 document.documentElement.classList.add('js');

 const group=one('.fleet-nav',mast), fleetToggle=one('.fleet-toggle',mast), panel=one('#fleet-menu',mast);
 const desktop=matchMedia('(min-width:961px)');
 let closing, byHover=false;
 function showFleets(open,hover=false){
   clearTimeout(closing);
   byHover=hover;
   if(open)all('img[loading="lazy"]',panel).forEach(img=>img.loading='eager');
   panel.hidden=!open;
   fleetToggle.setAttribute('aria-expanded',String(open));
 }
 fleetToggle.addEventListener('click',()=>showFleets(panel.hidden||byHover));
 group.addEventListener('pointerenter',e=>{
   if(desktop.matches&&e.pointerType==='mouse'){
     clearTimeout(closing);
     if(panel.hidden)showFleets(true,true);
   }
 });
 group.addEventListener('pointerleave',()=>{
   if(byHover&&!panel.contains(document.activeElement))closing=setTimeout(()=>showFleets(false),180);
 });
 group.addEventListener('focusout',e=>{if(!group.contains(e.relatedTarget))showFleets(false)});
 document.addEventListener('pointerdown',e=>{if(!group.contains(e.target))showFleets(false)});
 fleetToggle.addEventListener('keydown',e=>{
   if(e.key==='ArrowDown'){e.preventDefault();showFleets(true);one('a',panel).focus()}
 });
 function menuState(open){
   if(!open)showFleets(false);
   mast.classList.toggle('expanded',open);
   document.body.classList.toggle('locked',open);
   menu.setAttribute('aria-expanded',String(open));
   if(open) one('nav a',mast).focus();
 }
 menu.addEventListener('click',()=>menuState(!mast.classList.contains('expanded')));
 mast.addEventListener('click',e=>{if(e.target.closest('a'))menuState(false)});
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&!panel.hidden){showFleets(false);fleetToggle.focus();return}
   if(!mast.classList.contains('expanded'))return;
   if(e.key==='Escape'){menuState(false);menu.focus()}
   if(e.key==='Tab'){
     const first=one('.brand',mast);
     if(e.shiftKey && document.activeElement===first){e.preventDefault();menu.focus()}
     if(!e.shiftKey && document.activeElement===menu){e.preventDefault();first.focus()}
   }
 });
 desktop.addEventListener('change',()=>menuState(false));
 // File URLs work on a local disk. Hosted pages keep directory-based URLs.
 if(location.protocol!=='file:') all('a[href]').forEach(a=>{
   if(a.origin===location.origin && a.pathname.endsWith('/index.html'))a.pathname=a.pathname.slice(0,-10);
 });
 const lang=one('.lang');
 lang.addEventListener('click',()=>{if(location.hash && document.getElementById(location.hash.slice(1)))lang.hash=location.hash});

 if(hero){
   const photos=all('.plate'), copy=all('.hero-title'), dots=all('[data-index]'), label=one('.frame-id b');
   const captions=document.documentElement.lang==='pl'?['PUDU · KEENON · Gausium','Skrzyżowanie','Pack 03']:['PUDU · KEENON · Gausium','Shared crossing','Pack 03'];
   let scene=0,start=null;
   function show(i){
     scene=(i+photos.length)%photos.length;
     hero.dataset.shot=scene;
     photos.forEach((p,n)=>{
       const current=scene===n;
       p.classList.toggle('active',current);
       p.setAttribute('aria-hidden',String(!current));
       copy[n].hidden=!current;
       dots[n].setAttribute('aria-pressed',String(current));
     });
     label.textContent=captions[scene];
   }
   dots.forEach((el,i)=>el.addEventListener('click',()=>show(i)));
   all('[data-jump]').forEach(el=>el.addEventListener('click',()=>show(scene+Number(el.dataset.jump))));
   hero.addEventListener('keydown',e=>{
     if(e.key==='ArrowRight')show(scene+1);
     if(e.key==='ArrowLeft')show(scene-1);
   });
   hero.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
   hero.addEventListener('touchend',e=>{
     if(!start)return;
     const dx=e.changedTouches[0].clientX-start.clientX, dy=e.changedTouches[0].clientY-start.clientY;
     if(Math.abs(dx)>60 && Math.abs(dx)>2*Math.abs(dy))show(scene+(dx<0?1:-1));
     start=null;
   });
   hero.addEventListener('pointermove',e=>{
     if(lessen.matches || e.pointerType!=='mouse')return;
     const light=one('.lighting',hero);
     light.style.setProperty('--x',(62+30*e.clientX/innerWidth)+'%');
     light.style.setProperty('--y',(15+60*e.clientY/innerHeight)+'%');
   });
 }
 function scenePart(idx){
   if(activePart===idx)return;
   activePart=idx;
   all('.shot',screen).forEach((el,i)=>{
     el.classList.toggle('selected',i===idx);
     el.setAttribute('aria-hidden',String(i!==idx));
     tabs[i].setAttribute('aria-pressed',String(i===idx));
   });
 }
 if(sequence){
   tabs.forEach((tab,i)=>tab.addEventListener('click',()=>{
     manualPosition=scrollY;
     scenePart(i);
     if(stage.getBoundingClientRect().bottom<innerHeight*.45 || (innerWidth<=760 && screen.getBoundingClientRect().bottom<100)){
       screen.scrollIntoView({block:'center',behavior:lessen.matches?'instant':'smooth'});
     }
   }));
   one('.vision').addEventListener('click',e=>{
     e.currentTarget.setAttribute('aria-pressed',String(!screen.classList.toggle('muted')));
   });
 }
 function update(){
   queued=false;
   mast.classList.toggle('solid', scrollY>30);
   if(!sequence || getComputedStyle(stage).position!=='sticky')return;
   const box=sequence.getBoundingClientRect();
   if(box.top>innerHeight || box.bottom<0)return;
   const h=box.height-stage.offsetHeight;
   const progress=(parseFloat(getComputedStyle(stage).top)-box.top)/h;
   if(manualPosition!==null && Math.abs(scrollY-manualPosition)<110)return;
   manualPosition=null;
   scenePart(progress<.28?0:progress<.73?1:2);
 }
 function invalidate(){if(!queued){queued=true;requestAnimationFrame(update)}}
 addEventListener('scroll',invalidate,{passive:true});
 addEventListener('resize',invalidate);
 addEventListener('pageshow',invalidate);
 update();
 if('IntersectionObserver' in window && !lessen.matches){
   const watcher = new IntersectionObserver(items=>items.forEach(item=>{
     if(item.isIntersecting){
       item.target.classList.remove('waiting');item.target.classList.add('in');watcher.unobserve(item.target);
     }
   }),{rootMargin:'0px 0px -5% 0px'});
   all('.reveal').forEach(el=>{
     if(el.getBoundingClientRect().top>innerHeight)el.classList.add('waiting');
     watcher.observe(el);
   });
 }

 // Keep the 3D renderer off the critical loading path.
 const dialog=one('.film');
 if(!dialog)return;
 const host=one('.viewer',dialog),toggle=one('.toggle',dialog),seek=one('input',dialog);
 let controller, animation, playing=false, loading;
 function sync(){
   if(!controller)return;
   seek.value=controller.currentTime;
   seek.style.setProperty('--played',100*seek.value/seek.max+'%');
   if(playing)animation=requestAnimationFrame(sync);
 }
 function run(yes){
   playing=yes;
   cancelAnimationFrame(animation);
   if(!controller)return;
   if(yes)controller.play();else controller.pause();
   toggle.classList.toggle('playing',yes);
   toggle.setAttribute('aria-label',yes?toggle.dataset.pause:controller.currentTime>=controller.duration?toggle.dataset.replay:toggle.dataset.play);
   sync();
 }
 function fallback(){
    one('.transport').hidden=true;
    host.replaceChildren(one('.photo picture').cloneNode(true));
    host.classList.add('fallback');
    const text=document.createElement('p');
    text.textContent=document.documentElement.lang==='pl'?'Podgląd 3D wymaga WebGL 2.':'Enable WebGL 2 to view the 3D sequence.';
    host.append(text);
 }
 window.loadDroppeyFilm=()=>{
   if(!loading) loading = new Promise((resolve,reject)=>{
     const script=document.createElement('script');
     script.src=dialog.dataset.src;script.onload=resolve;script.onerror=reject;document.head.append(script);
   });
   return loading;
 };
 async function start(){
   if(dialog.open)return;
   dialog.showModal();
   try{
     await window.loadDroppeyFilm();
     if(!dialog.open)return;
     if(!controller)controller=window.DroppeyFilm(host);
     controller.payload(Number(one('[data-size][aria-pressed=true]')?.dataset.size||150));
     if(controller.currentTime>=controller.duration)controller.seek(0);
     run(true);
   }catch{fallback()}
 }
 all('[data-film]').forEach(btn=>btn.addEventListener('click',start));
 host.addEventListener('ended',()=>run(false));
 toggle.addEventListener('click',()=>run(!playing));
 seek.addEventListener('input',()=>{controller?.seek(+seek.value);if(!playing)run(false)});
 one('.exit').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 dialog.addEventListener('close',()=>{run(false);controller?.seek(0)});
 document.addEventListener('visibilitychange',()=>{if(document.hidden && playing)run(false)});
})();
