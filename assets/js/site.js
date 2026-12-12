'use strict';
const one=(s,root=document)=>root.querySelector(s);
const all=(s,root=document)=>Array.from(root.querySelectorAll(s));
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const topbar=one('header'),menu=one('.toggle'),groups=all('nav details');
function closeMenus(except){
  for(const item of groups) if(item!==except) item.open=false;
  if(!except){
    topbar.classList.remove('expanded');
    menu.setAttribute('aria-expanded','false');
  }
}
groups.forEach(item=>item.addEventListener('toggle',()=>{if(item.open)closeMenus(item)}));
menu.onclick=()=>{if(topbar.classList.contains('expanded'))closeMenus();else{
  topbar.classList.add('expanded');menu.setAttribute('aria-expanded','true');
}};
document.addEventListener('click',e=>{if(!topbar.contains(e.target)||e.target.closest('a'))closeMenus()});
document.addEventListener('focusin',e=>{if(!topbar.contains(e.target))closeMenus()});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(topbar.classList.contains('expanded'))menu.focus();
    else one('nav details[open] summary')?.focus();
    closeMenus();
  }
});
function updateBar(){topbar.classList.toggle('solid',scrollY>35)}
addEventListener('scroll',updateBar,{passive:true});updateBar();
const hero=one('.hero'),slides=all('.slide'),chapters=all('.chapters button');
if(chapters.length){
  let active=0,from;
  function switchSlide(index){
    active=(index+slides.length)%slides.length;
    hero.dataset.slide=active;
    slides.forEach((s,i)=>{s.hidden=i!==active;chapters[i].setAttribute('aria-pressed',String(i===active))});
  }
  chapters.forEach((b,i)=>b.onclick=()=>switchSlide(i));
  all('.arrows button').forEach(b=>b.onclick=()=>switchSlide(active+Number(b.dataset.dir)));
  hero.addEventListener('touchstart',e=>{from=e.touches[0]},{passive:true});
  hero.addEventListener('touchend',e=>{
    if(!from)return;
    const dx=e.changedTouches[0].clientX-from.clientX,dy=e.changedTouches[0].clientY-from.clientY;
    if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5)switchSlide(active-Math.sign(dx));
    from=null;
  });
}
all('[data-context]').forEach((btn,i)=>btn.onclick=()=>{
  all('[data-context]').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  all('.example').forEach((el,j)=>el.hidden=i!==j);
});
const modal=one('dialog');
if(modal){
  const steps=[
    ['09:12:00','Batch ready','A picker releases tote 42 for Pack 03. Mind checks the job and assigns Runner.'],
    ['09:12:14','Waiting at the crossing','A pedestrian enters the shared aisle. The transfer waits until the crossing clears.'],
    ['09:13:46','Arrived at Pack 03','The crossing cleared at 09:12:38. Runner has arrived, but the receiving team still needs to confirm the tote.'],
    ['09:13:57','Receipt confirmed','A packing scan matches tote 42. The record closes after 117 seconds, including a 24-second hold.']
  ];
  let step=0;
  function setStep(i){
    step=i;
    one('.map').dataset.step=i;
    const [time,title,body]=steps[i];
    one('.demoCopy small').textContent='0'+(i+1)+' / 04   ·   '+time;
    one('.demoCopy h3').textContent=title;
    one('.demoCopy p').textContent=body;
    one('[data-prev]').disabled=i===0;
    one('[data-next]').firstChild.textContent=['Start transfer ','Clear crossing ','Confirm receipt ','Replay '][i];
  }
  all('[data-demo]').forEach(button=>button.onclick=()=>{setStep(0);modal.showModal()});
  one('[data-close]').onclick=()=>modal.close();
  one('[data-prev]').onclick=()=>setStep(Math.max(0,step-1));
  one('[data-next]').onclick=()=>setStep((step+1)%steps.length);
  modal.addEventListener('click',e=>{
    const r=modal.getBoundingClientRect();
    if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close();
  });
}
const enquiry=one('[data-enquiry]');
if(enquiry){
  const draft=one('.draft'),msg=one('textarea',draft),status=one('[role=status]',draft);
  enquiry.addEventListener('input',()=>{draft.hidden=true;status.textContent=''});
  enquiry.addEventListener('submit',e=>{
    e.preventDefault();
    msg.value=[...new FormData(enquiry)].map(([key,val])=>key+': '+val.trim()).join('\n\n');
    one('a',draft).href='mailto:ayodeji@droppey.com?subject='+encodeURIComponent(enquiry.dataset.enquiry)+'&body='+encodeURIComponent(msg.value);
    draft.hidden=false;msg.focus();draft.scrollIntoView({block:'center'});
  });
  one('[data-copy]').onclick=async()=>{
    try{await navigator.clipboard.writeText(msg.value);status.textContent='Copied. Send your message to ayodeji@droppey.com.'}
    catch{msg.select();status.textContent='Select Copy, then paste into your email app.'}
  };
}
function estimate(trips,days,minutes,saved,rate,fee){
  const hours=trips*days*minutes*saved/6000,gross=hours*rate,net=gross-fee;
  return {hours,gross,net,roi:100*net/fee};
}
const roi=one('#roi');
if(roi){
  const fmt=(n,places=0)=>n.toLocaleString('en-GB',{maximumFractionDigits:places});
  function calculate(){
    const valid=roi.checkValidity();
    const v=estimate(...all('input',roi).map(el=>el.valueAsNumber));
    for(const [id,value] of Object.entries({net:fmt(v.net,2)+' PLN',hours:fmt(v.hours,1)+' h',gross:fmt(v.gross,2)+' PLN',return:fmt(v.roi,1)+'%'}))one('#'+id).textContent=valid?value:'—';
    one('#warning').textContent=valid?'':'Check the highlighted values. Monthly cost must be greater than zero.';
  }
  roi.oninput=calculate;roi.onsubmit=e=>e.preventDefault();roi.onreset=()=>requestAnimationFrame(calculate);calculate();
}
if(!motion.matches&&'IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){
      entry.target.classList.add('reveal');observer.unobserve(entry.target);
    }
  },{threshold:.08});
  all('.pad h2,.visual,.rows article,.directory a,.close h2,.intro h1').forEach(el=>observer.observe(el));
}
if(matchMedia('(pointer:fine)').matches){
  all('.btn,.arrows button,.visual').forEach(el=>{
    el.addEventListener('pointermove',ev=>{
      if(motion.matches)return;
      const r=el.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width,y=(ev.clientY-r.top)/r.height;
      el.style.setProperty('--x',100*x+'%');el.style.setProperty('--y',100*y+'%');
      if(el.classList.contains('visual'))el.style.transform='perspective(1200px) rotateY('+((x-.5)*7)+'deg) rotateX('+((.5-y)*7)+'deg)';
      else el.style.translate=((x-.5)*9)+'px '+((y-.5)*8)+'px';
    });
    el.onpointerleave=()=>{el.style.translate='';el.style.transform=''};
  });
}
