// Public HTTPS endpoint only. All provider credentials belong on the server.
(() => {
 'use strict';
 const ENQUIRY_ENDPOINT = 'https://droppey-enquiries.vercel.app/api/enquiry';
 const block=document.querySelector('.sp-formblock');
 if(!block)return;
 const one=s=>block.querySelector(s), form=one('form'), status=one('.sp-status');
 const confirm=one('.sp-confirm'), fallback=one('.sp-fallback'), copy=one('.sp-copy'), retry=one('.sp-retry');
 const notice=one('.sp-notice'), original=notice.textContent, send=one('[type=submit]');
 const {site,robots,manager}=form.elements;
 let busy=false;
 function update(){
   const general=site.value==='general', needed=!general&&robots.value==='yes';
   site.closest('.sp-field').classList.toggle('sp-wide',general);
   robots.disabled=general;
   robots.closest('.sp-field').hidden=general;
   manager.disabled=!needed;
   manager.closest('.sp-field').hidden=!needed;
 }
 async function request(data){
   const controller=new AbortController();
   const timeout=setTimeout(()=>controller.abort(),data?14000:5200);
   try{
     const options={cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal};
     if(data)Object.assign(options,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
     const res=await fetch(ENQUIRY_ENDPOINT,options);
     return {ok:res.ok,status:res.status,json:await res.json().catch(()=>({}))};
   }finally{clearTimeout(timeout)}
 }
 async function check(){
   if(!ENQUIRY_ENDPOINT||busy||location.protocol==='file:')return;
   busy=true;
   status.textContent=status.dataset.checking;
   retry.disabled=true;
   let ready=false;
   try{const r=await request();ready=r.ok&&r.json.ready===true}catch{}
   form.hidden=!ready;fallback.hidden=ready;
   notice.textContent=original;
   retry.hidden=ready;retry.disabled=false;busy=false;
   status.textContent='';
   update();
 }
 site.addEventListener('change',update);
 robots.addEventListener('change',update);
 window.addEventListener('pageshow',update);
 form.addEventListener('input',e=>{e.target.setCustomValidity('');if(!busy)status.textContent=''});
 retry.addEventListener('click',check);
 copy.hidden=false;
 copy.addEventListener('click',async()=>{
   try{await navigator.clipboard.writeText(one('.sp-address').textContent);one('.sp-copy-status').textContent=copy.dataset.copied}
   catch{one('.sp-copy-status').textContent=copy.dataset.manual}
 });
 one('.sp-again').addEventListener('click',()=>{
   confirm.hidden=true;
   form.hidden=false;update();form.elements.namedItem('name').focus();
 });
 form.addEventListener('submit',async e=>{
   e.preventDefault();
   if(busy||form.hidden||!ENQUIRY_ENDPOINT)return;
   update();
   const data={form:form.dataset.form,lang:document.documentElement.lang};
   const fields=Array.from(form.elements).filter(el=>el.name);
   for(const el of fields){
     const text=el.disabled?'':el.value.trim();
     const badMail=el.type==='email'&&!/@[^@\s]+\.[^@\s.]+$/.test(text);
     el.setCustomValidity(el.required&&!text&&!el.disabled?form.dataset.empty:badMail?form.dataset.emailHint:'');
     data[el.name]=text;
   }
   if(!form.reportValidity())return;
   busy=true;
   form.setAttribute('aria-busy','true');
   send.disabled=true;fields.forEach(el=>el.disabled=true);
   status.textContent=form.dataset.sending;fallback.hidden=true;
   let error;
   try{
     const r=await request(data);
     if(r.ok&&r.json.ok===true){
       form.reset();form.hidden=true;confirm.hidden=false;one('.sp-confirm h3').focus();
     }else error=r.status===429?'rateLimit':r.status===400?'rejected':r.status===503?'unavailable':'unresolved';
   }catch(err){error=err.name==='AbortError'?'timedOut':'unresolved'}
   finally{
     busy=false;send.disabled=false;fields.forEach(el=>el.disabled=false);update();
     form.removeAttribute('aria-busy');status.textContent=error?form.dataset[error]:'';
     if(error){fallback.hidden=false;notice.textContent=notice.dataset.alternative;retry.hidden=true;status.scrollIntoView({block:'center'})}
   }
 });
 update();check();
})();

(() => {
  const track = document.querySelector('.exp-window');
  if (!track) return;
  const toggle = document.querySelector('.exp-toggle');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const list = track.querySelector('ul');
  const repeat = list.cloneNode(true);
  repeat.setAttribute('aria-hidden', 'true');
  track.append(repeat);
  track.classList.add('loop');
  let frame, last, position, width, visible = true, hover = false, paused = motion.matches;
  function tick(time) {
    position = (position + Math.min(time - last, 60) * .036) % width;
    last = time;
    track.scrollLeft = position;
    frame = requestAnimationFrame(tick);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    toggle.dataset.paused = String(paused);
    toggle.setAttribute('aria-label', paused ? toggle.dataset.play : toggle.dataset.pause);
    if (paused || hover || !visible || document.hidden || !width) return;
    position = track.scrollLeft;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  function stop() { paused = true; refresh(); }
  function measure() { width = list.getBoundingClientRect().width; refresh(); }
  measure();
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(list);
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting; refresh();
  }).observe(track);
  toggle.addEventListener('click', () => { paused = !paused; refresh(); });
  track.addEventListener('mouseenter', () => { hover = true; refresh(); });
  track.addEventListener('mouseleave', () => { hover = false; refresh(); });
  track.addEventListener('focus', stop);
  track.addEventListener('pointerdown', stop);
  track.addEventListener('wheel', e => { if (e.deltaX) stop(); }, {passive:true});
  document.addEventListener('visibilitychange', refresh);
  motion.addEventListener('change', () => { if (motion.matches) stop(); });
})();
