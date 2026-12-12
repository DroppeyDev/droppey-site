/* A projected warehouse model. Progress and the position of each vehicle
   are functions of scroll distance. No timer runs while the view is idle. */
(()=>{
 const root=document.querySelector('.journey'),pin=root.querySelector('.pin');
 const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d');
 if(!ctx)return;
 const clamp=x=>Math.min(1,Math.max(0,x));
 const smooth=x=>clamp(x)**2*(3-2*clamp(x));
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const beats=[...root.querySelectorAll('.beat')],progress=root.querySelector('.track i');
 let frame,last=-1,phase=-1;
 function draw(){
  frame=null;
  const r=root.getBoundingClientRect(),width=pin.clientWidth,height=pin.clientHeight;
  const p=clamp(-r.top/Math.max(1,r.height-height));
  if(p===last)return;
  last=p;
  const step=p<.32?0:p<.58?1:p<.91?2:3;
  if(step!==phase){
   phase=step;beats.forEach((b,i)=>b.hidden=i!==step);
  }
  progress.style.transform='scaleX('+(p*.95+.05)+')';
  const t=reduce.matches?[0,.42,.76,1][step]:p;
  const phone=matchMedia('(max-width:740px),(max-aspect-ratio:9/10)').matches&&height>620;
  const dpr=Math.min(devicePixelRatio||1,2);
  if(canvas.width!==Math.round(width*dpr)||canvas.height!==Math.round(height*dpr)){
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
  }
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
  const a=.39+.46*smooth(t),sin=Math.sin(a),cos=Math.cos(a);
  const scale=(phone?Math.min(width/18.5,height/36):Math.min(width/30,height/19))*(1+.11*Math.sin(t*Math.PI));
  const tilt=.54+.17*Math.sin(Math.PI*t),cx=width*(phone?.5:.709),cy=height*(phone?.435:.562);
  const project=([x,y,z=0])=>[cx+scale*(x*cos-y*sin),cy+scale*((y*cos+x*sin)*tilt-z*.85)];
  function path(vertices,stroke,fill,line=1){
   ctx.beginPath();
   vertices.forEach((v,i)=>{const [x,y]=project(v);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)});
   if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
   if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke()}
  }
  function box(x,y,z,w,d,h,top,front,side,edge='#ffffff24'){
   const A=[x,y,z+h],B=[x+w,y,z+h],C=[x+w,y+d,z+h],D=[x,y+d,z+h];
   path([D,C,[x+w,y+d,z],[x,y+d,z]],edge,front);
   path([B,C,[x+w,y+d,z],[x+w,y,z]],edge,side);
   path([A,B,C,D],edge,top);
  }
  for(let n=-18;n<=18;n++){
   path([[-18,n],[18,n]],'#ffffff0c');path([[n,-18],[n,18]],'#ffffff0c');
  }
  box(-7,-5,-.32,14,10,.32,'#25272b','#151619','#1c1e20','#ffffff4a');
  ctx.setLineDash([6,5]);
  for(const s of [-1,1]){
   path([[-7,s*1.1],[7,s*1.1]],'#ffffff60');
   path([[s*1.25,-5],[s*1.25,5]],'#ffffff60');
  }
  ctx.setLineDash([]);
  const runner=-5.85+4.05*smooth(t/.32)+7.65*smooth((t-.58)/.31);
  const lift=-4+8*smooth((t-.18)/.42);
  path([[-5.85,0],[5.85,0]],'#ff56566b',null,2);
  ctx.shadowColor='#ff142f';ctx.shadowBlur=14;
  path([[-5.85,0],[runner,0]],'#ff253b',null,3);
  ctx.shadowBlur=0;
  for(const x of [-5.85,5.85]){
   const [sx,sy]=project([x,0]);ctx.beginPath();ctx.ellipse(sx,sy,scale*.76,scale*.76*tilt,0,0,7);ctx.lineWidth=2;ctx.strokeStyle=x>0&&t>.91?'#6cfea8':'#fff';ctx.stroke();
  }
  const pieces=[];
  function add(x,y,paint){pieces.push([x*sin+y*cos,paint])}
  for(let i=0;i<8;i++)for(let j=0;j<4;j++){
   const x=-6.66+i*1.19+(i>3?3:0),y=[-4.6,-2.62,1.66,3.55][j];
   add(x+.54,y+.5,()=>{
    box(x,y,0,1.1,1.02,.16,'#685a50','#342d29','#443933');
    const n=(j*31+i*19)%7;
    for(let k=0;k<(n>3?2:1);k++){
     box(x+.03,y+.03,.16+k*.61,1.02,.95,.6,n===1?'#545963':'#85817a','#494848','#5e6062');
     path([[x+.55,y+.03,.77+k*.61],[x+.55,y+.97,.77+k*.61]],'#ffffff50',null,2);
    }
   });
  }
  add(0,lift,()=>{
    box(-.47,lift-.65,0,.94,1.3,.56,'#ffc056','#956321','#d79122');
    box(-.38,lift-.5,.56,.76,.62,.56,'#ffd583','#353634','#505050');
    for(const x of [-.32,.22])box(x,lift+.5,0,.1,.76,.1,'#bbb','#888','#555');
  });
  add(runner,0,()=>{
   box(runner-.58,-.43,0,1.16,.86,.27,'#27272a','#080809','#101012');
   ctx.shadowBlur=13;ctx.shadowColor='#ff0000';
   box(runner-.6,-.45,.27,1.2,.9,.09,'#ff3344','#fe1124','#ff3040','#ff3140');
   ctx.shadowBlur=0;
   box(runner-.57,-.42,.36,1.14,.84,.16,'#303034','#171717','#181818');
   box(runner-.45,-.33,.52,.67,.66,.58,'#ecd2b2','#ab8060','#cead8d');
   box(runner+.39,-.05,.5,.08,.1,1.13,'#fff','#999','#666');
   box(runner+.37,-.3,1.42,.13,.6,.4,'#aaa','#444','#121213');
  });
  pieces.sort((a,b)=>a[0]-b[0]).forEach(([,paint])=>paint());
  const [x,y]=project([runner,0,2.1]);
  ctx.font='650 11px "Syne", sans-serif' ;ctx.textAlign='center';ctx.fillStyle='#fff';
  ctx.fillText(t<.32?'RUNNER 01':t<.58?'HOLD':t<.91?'RELEASED':'VERIFIED',x,y-9);
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
 function reset(){last=-1;schedule()}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',reset);
 reduce.addEventListener('change',reset);
 document.fonts.ready.then(reset);schedule();
})();
