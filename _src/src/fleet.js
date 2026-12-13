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
