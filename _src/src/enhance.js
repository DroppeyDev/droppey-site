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
