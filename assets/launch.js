const dialog = document.querySelector('dialog'), film = dialog.querySelector('video');
const motion = document.querySelector('#motion'), canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let paused = reduce.matches, phase = 0, last = 0, tilt = 0, target = 0, frame;
const tau = Math.PI * 2, {sin,cos} = Math;
// Sweep a corrugated tube around a three-lobed loop. Depth controls ink density.
function draw(){
  const scale = canvas.width / 875;
  ctx.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2);
  ctx.clearRect(-400,-400,800,800);
  const rows = canvas.width < 600 ? 112 : 164;
  const cols = rows*3;
  const ink = ['#fa382776','#fa221188','#ed100c99','#de0011bb','#ac000fda','#8b000ae6'];
  const dots = ink.map(()=>[]);
  for(let i=0;i<cols;i++){
    const u=tau*i/cols, a=u-.44, wave=3*u+phase;
    const ring=214+26*cos(wave), z0=100*sin(wave);
    const twist=2*u+phase*.6, ct=cos(twist), st=sin(twist);
    const cu=cos(a),su=sin(a);
    for(let j=0;j<rows;j++){
      const v=tau*j/rows+.24*sin(u*3+phase)+u*60/rows;
      const r=1+.088*cos(v*5-3*u+phase);
      const h=140*r*cos(v), k=92*r*sin(v);
      const rad=ring+h*ct-k*st;
      const x=rad*cu,y=rad*su,z=z0+h*st+k*ct;
      const angle=.53+tilt;
      const depth=z*cos(angle)+y*sin(angle);
      const p=1+depth*.00039;
      const level=Math.min(5,Math.max(0,Math.floor(2.4-depth/117+su*.78+.6*cos(v))));
      dots[level].push((x+.15*y)*p,(y*cos(angle)-z*sin(angle))*p, (1.84+depth*.0023)*164/rows);
    }
  }
  dots.forEach((list,index)=>{
    ctx.fillStyle=ink[index];
    for(let i=0;i<list.length;i+=3)ctx.fillRect(list[i],list[i+1],list[i+2],list[i+2]);
  });
}
function tick(now){
  if(now-last>40){
    phase+=Math.min(now-last,80)*.00029;
    last=now;tilt+=(target-tilt)*.08;draw();
  }
  frame=requestAnimationFrame(tick);
}
function refresh(){
  cancelAnimationFrame(frame);
  motion.classList.toggle('paused',paused);
  motion.setAttribute('aria-label',paused?motion.dataset.play:motion.dataset.pause);
  if(!paused&&!dialog.open&&!document.hidden)frame=requestAnimationFrame(tick);
}
new ResizeObserver(()=>{
  canvas.height=canvas.width=Math.min(1500,Math.round(canvas.clientWidth*devicePixelRatio));
  draw();
}).observe(canvas);
window.addEventListener('pointermove',e=>target=(e.clientY/innerHeight-.5)*.4);
motion.onclick=()=>{paused=!paused;refresh()};
reduce.onchange=()=>{paused=reduce.matches;refresh()};
document.onvisibilitychange=refresh;
document.querySelector('#watch').onclick=()=>{
  dialog.showModal();refresh();film.play().catch(()=>{});
};
document.querySelector('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
dialog.onclose=()=>{film.pause();refresh()};
refresh();
