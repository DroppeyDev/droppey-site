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
