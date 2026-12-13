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

 function menuState(open){
   mast.classList.toggle('expanded',open);
   document.body.classList.toggle('locked',open);
   menu.setAttribute('aria-expanded',String(open));
   if(open) one('nav a',mast).focus();
 }
 menu.addEventListener('click',()=>menuState(!mast.classList.contains('expanded')));
 mast.addEventListener('click',e=>{if(e.target.closest('a'))menuState(false)});
 document.addEventListener('keydown',e=>{
   if(!mast.classList.contains('expanded'))return;
   if(e.key==='Escape'){menuState(false);menu.focus()}
   if(e.key==='Tab'){
     const first=one('.brand',mast);
     if(e.shiftKey && document.activeElement===first){e.preventDefault();menu.focus()}
     if(!e.shiftKey && document.activeElement===menu){e.preventDefault();first.focus()}
   }
 });
 matchMedia('(min-width:961px)').addEventListener('change',()=>menuState(false));
 // File URLs work on a local disk. Hosted pages keep directory-based URLs.
 if(location.protocol!=='file:') all('a[href]').forEach(a=>{
   if(a.origin===location.origin && a.pathname.endsWith('/index.html'))a.pathname=a.pathname.slice(0,-10);
 });
 const lang=one('.lang');
 lang.addEventListener('click',()=>{if(location.hash && document.getElementById(location.hash.slice(1)))lang.hash=location.hash});

 if(hero){
   const photos=all('.plate'), copy=all('.hero-title'), dots=all('[data-index]'), label=one('.frame-id b');
   const captions=document.documentElement.lang==='pl'?['Droplet Cargo · 150 kg','Skrzyżowanie','Pack 03']:['Droplet Cargo · 150 kg','Shared crossing','Pack 03'];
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

(() => {
 const $ = (s,e=document)=>e.querySelector(s);
 const $$ = (s,e=document)=>Array.from(e.querySelectorAll(s));
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const whenClose = (node, fn, margin='0px')=>{
   if(!('IntersectionObserver' in window))return fn();
   const io=new IntersectionObserver(items=>{
     if(!items[0].isIntersecting)return;
     io.disconnect();fn();
   },{rootMargin:margin});
   io.observe(node);
 };
 function point(node,fn,reset){
   let job;
   node.addEventListener('pointermove',e=>{
     if(reduced.matches||e.pointerType!=='mouse')return;
     cancelAnimationFrame(job);
     job=requestAnimationFrame(()=>{
       const b=node.getBoundingClientRect();
       fn(e.clientX-b.left,e.clientY-b.top,b.width,b.height);
     });
   });
   node.addEventListener('pointerleave',()=>{cancelAnimationFrame(job);reset()});
 }
 const spot=$('.spot');
 if(spot){
   const lens=$('span',spot);
   point(spot,(x,y,w,h)=>{lens.style.translate=(x-w/2)+'px '+(y-h/2)+'px'},()=>{});
 }
 $$('.frame-controls button,.film-btn,.back-top').forEach(node=>{
   const target=$('.roundplay',node)||node;
   point(node,(x,y,w,h)=>{target.style.translate=(x/w-.5)*11+'px '+(y/h-.5)*10+'px'},()=>target.style.translate='0 0');
 });
 const core=$('#mind');
 if(core){
   const plates=$$('.wafer'),levels=$$('.level'), boards=$('.boards');
   whenClose(boards,()=>boards.classList.add('lit'), '0px 0px -12%');
   function focusLayer(idx){
     core.dataset.active=idx;
     levels.forEach((el,i)=>{
       el.setAttribute('aria-expanded',i===idx);
       el.setAttribute('aria-disabled',i===idx);
       $('#answer-'+i).setAttribute('aria-hidden',i!==idx);
     });
     plates.forEach(plate=>plate.classList.toggle('chosen',Number(plate.dataset.level)===idx));
     boards.style.setProperty('--rise',(idx-1)*.21+'em');
   }
   function hover(idx){plates.forEach(p=>p.classList.toggle('pre',p.dataset.level===idx))}
   [...levels,...plates].forEach(el=>{
     const index=el.dataset.pick||el.dataset.level;
     el.addEventListener('click',()=>focusLayer(+index));
     el.addEventListener('pointerenter',()=>hover(index));
     el.addEventListener('pointerleave',()=>hover(''));
   });
   levels.forEach((el,i)=>el.addEventListener('keydown',e=>{
     if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
     e.preventDefault();
     const idx=e.key==='Home'?0:e.key==='End'?2:(i+(e.key==='ArrowUp'?2:1))%3;
     levels[idx].focus();focusLayer(idx);
   }));
   focusLayer(0);
   function aim(x,y){
     boards.style.setProperty('--yaw',x+'deg');boards.style.setProperty('--tilt',y+'deg');
   }
   point(boards,(x,y,w,h)=>aim((x/w-.5)*27,(y/h-.5)*15),()=>aim(0,0));
 }
 const room=$('.showroom');
 if(room)whenClose(room,async()=>{
   const host=$('.model',room);
   try{
     await window.loadDroppeyFilm();
     const robot=window.DroppeyFilm(host);
     const setSize=el=>robot.payload(Number(el.dataset.size));
     setSize($('[data-size][aria-pressed=true]'));
     robot.inspect('whole');
     $$('[data-size]').forEach(el=>el.addEventListener('click',()=>setSize(el)));
     room.classList.add('ready');
     $('.orbit-bar',room).hidden=false;
     const parts=$$('[data-part]',room);
     const setPart=el=>{
       robot.inspect(el.dataset.part);
       parts.forEach(b=>b.setAttribute('aria-pressed',el===b));
     };
     parts.forEach(el=>el.addEventListener('click',()=>setPart(el)));
     function orbit(d){robot.inspect({angle:robot.angle+d*30})}
     $$('[data-turn]',room).forEach(el=>el.addEventListener('click',()=>orbit(+el.dataset.turn)));
     room.addEventListener('keydown',e=>{
       if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
         e.preventDefault();orbit(e.key==='ArrowLeft'?-1:1);
       }
     });
     $('canvas',room)?.addEventListener('webglcontextlost',()=>{
       room.classList.remove('ready');
     });
     $('canvas',room)?.addEventListener('webglcontextrestored',()=>{
       robot.inspect(robot.part);room.classList.add('ready');
     });
   }catch{
     host.replaceChildren();room.classList.remove('ready');
   }
 },'380px');
 const cta=$('.closeout');
 if(cta)whenClose(cta,()=>cta.classList.add('open'));
})();

(() => {
 'use strict';
 const fleet=document.querySelector('.fleet');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const mark=document.querySelector('.giant');
 if(mark && !reduced.matches){
   mark.addEventListener('pointermove',ev=>{
     const x=ev.clientX-mark.getBoundingClientRect().left;
     mark.style.setProperty('--glint',x+'px');
   });
 }
 if(!fleet)return;
 const button=fleet.querySelector('.decide'),label=button.querySelector('span');
 const scenes=[...fleet.querySelectorAll('[data-states]')], states=[...fleet.querySelectorAll('.unit-state')];
 const choices=[...fleet.querySelectorAll('.selector button')];
 let step=0,running=false,timer;
 const update=(n,auto)=>{
   clearTimeout(timer);
   step=n;
   running=auto && n<scenes.length-1;
   fleet.dataset.phase=step;
   scenes.forEach((s,i)=>s.hidden=i!==step);
   choices.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===step)));
   const terms=scenes[n].dataset.states.split('|');
   states.forEach((s,i)=>s.textContent=terms[i]);
   label.textContent=running?button.dataset.pause:step===3?button.dataset.again:step===0?button.dataset.start:button.dataset.next;
   button.classList.toggle('running',running);
   if(running)timer=setTimeout(()=>update(step+1,true),4500);
 };
 choices.forEach((b,i)=>b.addEventListener('click',()=>update(i,false)));
 button.addEventListener('click',()=>running?update(step,false):update((step+1)%scenes.length,step===0||step===3));
 function pause(){if(running)update(step,false)}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 if('IntersectionObserver' in window)new IntersectionObserver(items=>{if(!items[0].isIntersecting)pause()}).observe(fleet);
 const sizes=[...document.querySelectorAll('[data-size]')];
 sizes.forEach(b=>b.addEventListener('click',()=>{
   sizes.forEach(size=>size.setAttribute('aria-pressed',String(size===b)));
   const note=document.querySelector('.payload p');
   note.textContent=b.dataset.note;
   if(!reduced.matches)note.animate([{opacity:.2,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:320});
 }));
 function openDetail(hash){
   if(!hash.startsWith('#standard-'))return;
   const node=document.getElementById(hash.slice(1));
   if(node?.tagName==='DETAILS')node.open=true;
 }
 document.querySelectorAll('.dp-refs a').forEach(el=>el.addEventListener('click',()=>openDetail(el.hash)));
 window.addEventListener('hashchange',()=>openDetail(location.hash));
 openDetail(location.hash);
})();
