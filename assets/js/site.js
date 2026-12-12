'use strict';
const one=s=>document.querySelector(s);
const all=s=>Array.from(document.querySelectorAll(s));
const pl=document.documentElement.lang==='pl';
const header=one('header'),menu=one('.toggle');
function nav(open){
  header.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
}
menu.onclick=()=>nav(!header.classList.contains('open'));
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&header.classList.contains('open')){nav(false);menu.focus()}
});
for(const event of ['focusin','click'])document.addEventListener(event,e=>{
  if(!header.contains(e.target))nav(false);
});
const language=one('[data-language]');
const diagram=one('.scheme');
const url=new URL(language.href);
function syncLanguageLink(){
  url.hash=location.hash;
  language.href=url.href;
}
syncLanguageLink();addEventListener('hashchange',syncLanguageLink);
if(diagram){
 const phases=all('[data-index]'),captions=all('.captions p'),play=one('.play');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let paused=motion.matches,timer,visible=true;
 const requested=new URLSearchParams(location.search).get('step');
 let step=['0','1','2','3'].includes(requested)?Number(requested):0;
 if(requested!==null)paused=true;
 function tick(){
  clearTimeout(timer);
  diagram.dataset.phase=step;
  diagram.classList.toggle('paused',paused||!visible||document.hidden);
  play.setAttribute('aria-pressed',String(paused));
  play.setAttribute('aria-label',paused?(pl?'Odtwórz symulację':'Play simulation'):(pl?'Wstrzymaj symulację':'Pause simulation'));
  phases.forEach((b,i)=>{
    b.setAttribute('aria-pressed',String(i===step));
    captions[i].hidden=i!==step;
  });
  if(paused)url.searchParams.set('step',step);else url.searchParams.delete('step');
  syncLanguageLink();
  if(!paused&&visible&&!document.hidden)timer=setTimeout(()=>{step=(step+1)%phases.length;tick()},5500);
 }
 play.onclick=()=>{paused=!paused;tick()};
 phases.forEach((b,i)=>b.onclick=()=>{paused=true;step=i;tick()});
 document.addEventListener('visibilitychange',tick);
 motion.addEventListener('change',()=>{paused=motion.matches;tick()});
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;tick()}).observe(diagram);
 tick();
}
const form=one('form');
if(form){
 const draft=one('.draft'),msg=one('.draft textarea'),notice=one('[role=status]');
 form.oninput=()=>{draft.hidden=true;notice.textContent=''};
 form.onsubmit=e=>{
   e.preventDefault();
   msg.value=Array.from(new FormData(form),([key,val])=>key+': '+val.trim()).join('\n\n');
   one('.draft a').href='mailto:ayodeji@droppey.com?subject='+encodeURIComponent(form.dataset.enquiry)+'&body='+encodeURIComponent(msg.value);
   draft.hidden=false;msg.focus();draft.scrollIntoView({block:'center'});
 };
 one('[data-copy]').onclick=async()=>{
  try{await navigator.clipboard.writeText(msg.value);notice.textContent=pl?'Skopiowano tekst.':'Text copied.'}
  catch{msg.select();notice.textContent=pl?'Skopiuj zaznaczoną treść.':'Copy the selected text.'}
 };
}
