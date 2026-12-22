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
 const video=fleet.querySelector('video');
 video.controls=false;
 const cue=fleet.querySelector('.film-cue');
 const watch=fleet.querySelector('.watch'), scrub=fleet.querySelector('input[type=range]');
 const time=fleet.querySelector('output'),tag=fleet.querySelector('.tracked');
 const units=[...fleet.querySelectorAll('.unit')], map=fleet.querySelector('.lineup');
 const details=[...fleet.querySelectorAll('.unit-detail span')];
 // Model positions projected through the film camera every quarter second.
 const track=[[[30.02,36.51],[43.88,33.42],[42.33,54.95],[70.61,61.21]],[[30.06,36.37],[43.94,33.25],[42.35,54.99],[70.55,61.25]],[[30.1,36.21],[44.09,33.17],[42.34,55.04],[70.57,61.39]],[[30.13,36.06],[44.31,33.17],[42.32,55.09],[70.64,61.61]],[[30.16,35.92],[44.58,33.24],[42.43,55.11],[70.77,61.92]],[[30.19,35.8],[44.88,33.35],[42.93,55.02],[70.94,62.31]],[[30.22,35.71],[45.2,33.47],[43.8,54.82],[71.15,62.78]],[[30.26,35.66],[45.5,33.59],[44.99,54.54],[71.38,63.33]],[[30.31,35.66],[45.78,33.64],[46.45,54.18],[71.63,63.97]],[[30.38,35.73],[46,33.57],[48.14,53.77],[71.89,64.68]],[[30.45,35.87],[46.17,33.31],[50.01,53.32],[72.15,65.46]],[[30.54,36.09],[46.3,32.94],[52.01,52.85],[72.4,66.31]],[[30.65,36.41],[46.44,32.6],[54.08,52.39],[72.62,67.21]],[[30.77,36.83],[46.61,32.3],[56.18,51.95],[72.82,68.15]],[[30.91,37.35],[46.78,32.05],[58.25,51.57],[72.97,69.12]],[[31.07,37.98],[46.98,31.86],[60.23,51.25],[73.07,70.09]],[[31.26,38.7],[47.18,31.75],[62.06,51.02],[73.1,71.05]],[[31.43,39.5],[47.4,31.67],[63.71,50.88],[73.1,72]],[[31.58,40.35],[47.62,31.61],[65.15,50.83],[73.08,72.99]],[[31.68,41.24],[47.84,31.55],[66.33,50.87],[73.05,74]],[[31.75,42.17],[48.07,31.5],[67.19,51],[73,75.04]],[[31.78,43.14],[48.3,31.46],[67.7,51.21],[72.93,76.09]],[[31.76,44.13],[48.53,31.42],[67.82,51.48],[72.85,77.16]],[[31.69,45.15],[48.76,31.4],[67.87,51.77],[72.75,78.22]],[[31.58,46.16],[49,31.51],[67.92,52.03],[72.64,79.25]],[[31.4,47.08],[49.26,31.99],[67.97,52.19],[72.49,80.16]],[[31.18,47.92],[49.52,32.83],[68.02,52.27],[72.33,80.97]],[[30.92,48.68],[49.75,34],[68.07,52.28],[72.16,81.67]],[[30.61,49.36],[49.95,35.5],[68.14,52.22],[71.97,82.27]],[[30.29,49.96],[50.08,37.32],[68.2,52.11],[71.76,82.72]],[[29.98,50.46],[50.14,39.44],[68.24,51.96],[71.49,82.96]],[[29.69,50.87],[50.11,41.81],[68.25,51.78],[71.19,83.02]],[[29.42,51.19],[49.98,44.36],[68.26,51.59],[70.86,82.91]],[[29.16,51.43],[49.75,46.99],[68.25,51.39],[70.51,82.63]],[[28.93,51.58],[49.43,49.61],[68.23,51.2],[70.15,82.23]],[[28.72,51.67],[49.02,52.11],[68.2,51.04],[69.78,81.71]],[[28.53,51.7],[48.55,54.37],[68.16,50.91],[69.41,81.1]],[[28.37,51.69],[48.05,56.26],[68.11,50.82],[69.05,80.45]],[[28.23,51.64],[47.57,57.64],[68.05,50.78],[68.7,79.83]],[[28.12,51.58],[47.15,58.43],[67.99,50.79],[68.38,79.26]],[[28.03,51.5],[46.85,58.52],[67.92,50.87],[68.07,78.75]],[[27.96,51.42],[46.69,58.03],[67.84,51],[67.78,78.3]],[[27.92,51.26],[46.56,57.5],[67.76,51.11],[67.53,77.86]],[[27.92,51.03],[46.45,57],[67.7,51.2],[67.32,77.43]],[[27.96,50.72],[46.35,56.53],[67.65,51.27],[67.15,77.02]],[[28,50.4],[46.28,56.09],[67.62,51.33],[67.04,76.64]],[[28,50.12],[46.22,55.7],[67.62,51.36],[66.98,76.31]],[[27.97,49.88],[46.17,55.35],[67.64,51.38],[66.98,76.03]]];
 const cuts=[0,1.3,5.8,10.1];
 let active=-1,phase=-1,frame=0,hasStarted=false;
 function locate(t){
   tag.hidden=active===-1||!hasStarted;
   if(tag.hidden)return;
   const f=Math.min(t*4,track.length-1),a=Math.floor(f),b=Math.ceil(f);
   const coords=track[a][active].map((p,i)=>p+(track[b][active][i]-p)*(f-a));
   tag.style.left=coords[0]+'%';tag.style.top=coords[1]+'%';
 }
 function showPhase(n){
   if(phase===n)return;
   phase=n;fleet.dataset.phase=n;
   [...cue.children].forEach((el,i)=>el.hidden=i!==n);
   scenes.forEach((s,i)=>s.hidden=i!==n);
   choices.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
   const terms=scenes[n].dataset.states.split('|');
   states.forEach((s,i)=>s.textContent=terms[i]);
 }
 function sync(){
   const t=video.currentTime;
   scrub.value=t;
   scrub.style.setProperty('--played',(100*t/12)+'%');
   cue.hidden=!hasStarted;
   time.value='0:'+String(Math.floor(t)).padStart(2,'0')+' / 0:12';
   locate(t);
   showPhase(t<cuts[1]?0:t<cuts[2]?1:t<cuts[3]?2:3);
   cancelAnimationFrame(frame);
   if(!video.paused&&!video.ended)frame=requestAnimationFrame(sync);
 }
 function controls(){
   const playing=!video.paused&&!video.ended;
   watch.hidden=playing||hasStarted;
   button.classList.toggle('running',playing);
   label.textContent=playing?button.dataset.pause:video.ended?button.dataset.again:video.currentTime>.05?button.dataset.resume:button.dataset.start;
   sync();
 }
 function seek(t){
   video.pause();
   if(video.networkState===0)video.load();
   hasStarted=true;video.currentTime=t;controls();
 }
 function play(){
   if(video.ended)video.currentTime=0;
   video.play().catch(err=>{if(err.name!=='AbortError')video.controls=true});
 }
 function toggle(){if(video.paused)play();else video.pause()}
 video.addEventListener('playing',()=>{hasStarted=true;controls()});
 for(const type of ['pause','ended','seeked','loadedmetadata'])video.addEventListener(type,controls);
 scrub.addEventListener('input',()=>seek(+scrub.value));
 choices.forEach((b,i)=>b.addEventListener('click',()=>seek(cuts[i])));
 [watch,button,video].forEach(el=>el.addEventListener('click',toggle));
 document.querySelectorAll('[data-watch-mind]').forEach(btn=>btn.addEventListener('click',()=>{
   map.scrollIntoView({block:'start',behavior:'instant'});
   play();
 }));
 document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause()});
 if('IntersectionObserver' in window)new IntersectionObserver(items=>{
   if(!items[0].isIntersecting&&!video.paused)video.pause();
 }).observe(video);
 function inspect(i) {
   units.forEach((unit,j)=>unit.setAttribute('aria-pressed',String(i===j)));
   details.forEach((el,j)=>el.hidden=j!==i+1);
   active=i;
   tag.textContent=i<0?'':units[i].querySelector('strong').textContent;
   if(i===-1)delete map.dataset.selected;
   else map.dataset.selected=i;
   if(i>=0&&!hasStarted){watch.hidden=true;hasStarted=true;controls()}
   locate(video.currentTime);
 }
 function fromLink(hash) {
   if(hash==='#fleet')inspect(-1);
   const i=units.findIndex(unit=>hash==='#fleet-'+unit.dataset.model);
   if(i!==-1)inspect(i);
 }
 units.forEach((unit,i)=>unit.addEventListener('click',()=>inspect(i===active?-1:i)));
 window.addEventListener('hashchange',()=>fromLink(location.hash));
 document.querySelectorAll('#fleet-menu a').forEach(a=>a.addEventListener('click',()=>fromLink(a.hash)));
 fromLink(location.hash);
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
