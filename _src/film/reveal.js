import * as T from "three";
import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";
import {mergeVertices} from "three/addons/utils/BufferGeometryUtils.js";

// Camera bounds for product inspection. Each hull includes a little clearance
// around the feature and excludes the floor and the transparent light flares.
function hull(x, low, high, rear, front) {
  const corners=[];
  for (const dx of [-x,x]) for (const y of [low,high]) for (const z of [rear,front])
    corners.push(new T.Vector3(dx,y,z));
  return corners;
}
// Concept geometry. The compact platform is taller, and the two larger
// payloads share a longer, lower chassis. The display stays at working height.
function proportions(payload){
  const [x,y,z]=payload===150?[.51,1.1,.35]:[.675,.78,.56];
  const nose=.862*z, shaft=nose-.087, offset=shaft-.718;
  const deckHull = hull(.417*x,0,.313*y,-.873*z,.879*z);
  const mastHull = hull(.233,.68,.983,.638+offset,.777+offset);
  const screenHull = hull(.21,1.058,1.302,.659+offset,.766+offset);
  const views={
    whole: {points:[...deckHull,...mastHull,...screenHull],focus:[0,.59,0],pitch:9,fill:.81,limit:180},
    screen:{points:screenHull,focus:[0,1.176,.712+offset],pitch:8,fill:.73,limit:66},
    deck:{points:[...deckHull,...hull(.105,.31*y,.43*y,shaft-.08,shaft+.08)],focus:[0,.22*y,0],pitch:32,fill:.8,limit:180},
    front:{points:hull(.419*x,.034*y,.318*y,.75*z,.883*z),focus:[0,.17*y,.82*z],pitch:7,fill:.76,limit:62}
  };
  return {x,y,z,nose,shaft,offset,views};
}
const wrapAngle = n => T.MathUtils.euclideanModulo(n+180,360)-180;
function inspectionPose(name,angle,aspect,views) {
  const {points,focus,pitch,fill}=views[name];
  const yaw=T.MathUtils.degToRad(angle);
  const tilt=T.MathUtils.degToRad(pitch);
  const zoom=24.2;
  const ky=Math.tan(T.MathUtils.degToRad(zoom*.5))*fill;
  const kx=ky*aspect;
  const c=Math.cos(yaw),s=Math.sin(yaw),ct=Math.cos(tilt),st=Math.sin(tilt);
  const right=new T.Vector3(c,0,-s);
  const up=new T.Vector3(-s*st,ct,-c*st);
  const back=new T.Vector3(s*ct,st,c*ct);
  const center=new T.Vector3(...focus);
  const relative=new T.Vector3();
  let left=-Infinity,rightmost=-Infinity,top=-Infinity,bottom=-Infinity;
  for(const point of points){
    relative.subVectors(point,center);
    const x=relative.dot(right),y=relative.dot(up),z=relative.dot(back);
    // Fit the true perspective frustum, accounting for each corner's depth.
    rightmost=Math.max(rightmost,x+z*kx); left=Math.max(left,-x+z*kx);
    top=Math.max(top,y+z*ky); bottom=Math.max(bottom,-y+z*ky);
  }
  const d=Math.max((rightmost+left)/(2*kx),(top+bottom)/(2*ky));
  center.addScaledVector(right,(rightmost-left)*.5);
  center.addScaledVector(up,(top-bottom)*.5);
  return {lookX:center.x,lookY:center.y,lookZ:center.z,zoom,yaw,dist:d*ct,height:d*st};
}

// Physical dimensions below are modelling coordinates, not product specifications.
const vertexShader=`
  varying vec3 vP,vN;
  varying vec2 vUV;
  void main(){
    vec4 world=modelMatrix*vec4(position,1.);
    vP=world.xyz; vN=normalize(mat3(modelMatrix)*normal);
    vUV=uv;
    gl_Position=projectionMatrix*viewMatrix*world;
  }
`;
const shared=`
  varying vec3 vP,vN; varying vec2 vUV;
  uniform float t, power, sweep;
  uniform vec2 size;
  float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
  float noise(vec2 p){
    vec2 i=floor(p),a=fract(p);a=a*a*(3.-2.*a);
    return mix(mix(hash(i),hash(i+vec2(1,0)),a.x),
               mix(hash(i+vec2(0,1)),hash(i+1.),a.x),a.y);
  }
  float haze(vec2 p){return noise(p)*.5+noise(p*2.08)*.26+noise(p*4.34)*.14+noise(p*8.93)*.065+noise(p*18.)*.035;}
  float g(float x){return exp(-x*x);}
  float grain(){return hash(gl_FragCoord.xy)-.5;}
`;
const metalShader=shared+`
  uniform float k, shine, screen;
  uniform vec3 light;
  void main(){
    vec3 n=normalize(vN),v=normalize(cameraPosition-vP);
    vec3 r=reflect(-v,n);
    float f=pow(1.-clamp(dot(n,v),0.,1.),4.);
    float x=atan(r.x,r.z)+vP.x*.18;
    float y=r.y+vP.y*.18;
    float strip=g((x+1.32-sweep*.32)*3.9)*g((y-.15)*1.25);
    float fill=g((x+.86)*1.6)*g(y*1.52);
    float top=g((r.z+.75)*3.8)*g((r.x+.43-sweep*.12)*3.4)*smoothstep(.0,.45,r.y);
    float edge=g((x+1.79)*15.)*g(y-.35);
    float spot=g((x-1.11+sweep*.24)*7.)*g((y-.13)*1.58);
    float red=g((x-2.22)*2.1)*g(y-.17)+.52*g((x+2.55)*3.4)*g(y-.12)+.75*g((x-1.73)*12.);
    float redTop=g((r.x-.14)*3.)*g((r.z+.86)*3.2)*smoothstep(.14,.6,r.y);
    vec3 w=vec3(1.,.96,.955);
    float base=.051+.087*max(n.y,0.)+.022*n.z+.015*n.x;
    vec3 p=vec3(base)+vec3(.035,.007,.004)*(.5+.5*n.x);
    float ao=.48+.52*smoothstep(.01,.17,vP.y);
    float beam=.36*strip+.105*fill+.15*spot+.39*edge+.41*top;
    p=p*k*ao+shine*(beam*w+f*(.17+.54*beam)+vec3(.65,.012,.018)*(red*.91+redTop*.52));
    if(n.y>.5 && vP.y>.3 && vP.y<.31){
      p*=vec3(.53,.48,.51)*(.7+.24*(1.-vP.z));
      p*=.55+.45*smoothstep(.07,.36,length(vP.xz-vec2(0.,.72)));
      p+=(noise(vP.xz*920.)-.5)*.032;
    }
    p+=vec3(.9,.008,.016)*g((vP.y-.249)*67.)*max(.12,.25+n.x*.12)*smoothstep(.288,.42,max(abs(vP.x),abs(vP.z)*.5));
    p*=.63+.37*power;
    if(screen>.5){
      float a=dot(vP.xy-vec2(0.,1.18),vec2(.9,-1.2));
      float sheen=1.-smoothstep(.02+.14*sweep,.023+.14*sweep,a);
      p+=vec3(.048)*sheen*g((a+.1)*5.);
    }
    p+=light*power;
    p+=grain()*.018;
    gl_FragColor=vec4(p,1.);
  }`;
const wallShader=shared+`
  void main(){
    vec2 u=gl_FragCoord.xy/size;
    vec2 xy=u-vec2(.82+.07*sweep,.44);
    float fog=haze(u*vec2(6.,4.)+vec2(.043*t,.016*t));
    float l=g(xy.x*2.45)*g((xy.y-xy.x*.37)*2.95);
    vec3 p=vec3(.009,.005,.006)+vec3(.58,.018,.042)*(.26+.74*power)*l*(.55+fog*.95);
    p+=vec3(.087,.009,.012)*g((u.x+.14)*2.)*g((u.y-.38)*2.);
    gl_FragColor=vec4(p+grain()*.012,1.);
  }`;
const groundShader=shared+`
 uniform sampler2D refl;
 uniform vec2 bodyScale;
 void main(){
   vec2 u=gl_FragCoord.xy/size,p=vP.xz;
   vec2 q=p*vec2(18.,24.);
   float wood=haze(q*.45);
   float wx=noise(q*3.1),wz=noise(q*3.1+27.);
   vec2 jitter=vec2(wx-.5,wz-.5);
   vec2 uv=u+jitter*(.004+.028*wood);
   vec3 ref=texture2D(refl,uv).rgb*.25;
   for(int i=0;i<6;i++){
     float ang=float(i)*2.39;
     ref+=texture2D(refl,uv+vec2(cos(ang),sin(ang))*.0045*vec2(.58,1.8)).rgb*.125;
   }
   vec2 scaled=p/bodyScale;
   vec2 corner=max(abs(scaled)-vec2(.3,.75),0.);
   float dd=length(corner);
   float sh=smoothstep(.068,.21,dd)*(.21+.79*smoothstep(.07,.55,dd));
   float rRed=g((p.x-.9+.14*p.y)*2.)*g((p.y+.27)*.62);
   float lWhite=g((p.x+.53+p.y*.23)*2.8)*g((p.y-.85)*.94);
   vec3 col=vec3(.066,.055,.057)+.42*ref+(vec3(.51,.008,.019)*rRed*power+vec3(.163,.132,.133)*lWhite)*(.19+wood*1.8);
   float led=(g((abs(scaled.x)-.375)*14.)*.41+g((abs(scaled.x)-.375)*5.)*.18)*g((scaled.y-1.)*3.)*power;
   col+=vec3(1.,.91,.88)*led*wood;
   col*=mix(.12,1.,sh)*(.68+.56*wood+.12*wx);
   float fade=1.-smoothstep(1.7,5.,length(p));
   gl_FragColor=vec4(col+grain()*.014,fade);
 }`;
window.DroppeyFilm=function(host){
 const R=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
 const canvas=R.domElement;
 canvas.style.cssText='display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab';
 host.append(canvas);
 const scene=new T.Scene(),group=new T.Group(),camera=new T.PerspectiveCamera(26,16/9,.025,90);
 const reflection=new T.WebGLRenderTarget(640,360);
 const deck=new T.Group(),upright=new T.Group();
 group.add(deck,upright);
 let section=deck;
 let dims=proportions(150),views=dims.views;
 const vars={bodyScale:{value:new T.Vector2()},t:{value:0},sweep:{value:0},power:{value:1},size:{value:new T.Vector2()}};
 const materials=new Set(),geometries=new Set();
 function shade(k=1,shine=1,light=[0,0,0],screen=0){
  return new T.ShaderMaterial({vertexShader,fragmentShader:metalShader,
    uniforms:{...vars,k:{value:k},shine:{value:shine},screen:{value:screen},light:{value:new T.Vector3(...light)}}});
 }
 const paint=shade(.9,.85),alloy=shade(1.28,1.12),lightAlloy=shade(2.2,1.35),rubber=shade(.37,.16),coal=shade(.35,.52),steel=shade(.92,1.34),glass=shade(.17,.21,[0,0,0],1),lens=shade(.32,.44,[.0,.019,.04]);
 const silver=shade(1.6,.6,[.58,.57,.53]),red=shade(.35,.35,[.93,.01,.024]), led=shade(0,0,[1.15,1.14,1.12]);
 function put(geo,mat,x=0,y=0,z=0,parent=section){
   const m=new T.Mesh(geo,mat);
   m.position.set(x,y,z);parent.add(m);materials.add(mat);geometries.add(geo);
   return m;
 }
 const box=(x,y,z,w,h,d,r,m,parent)=>put(new RoundedBoxGeometry(w,h,d,4,r),m,x,y,z,parent);
 function cyl(x,y,z,r,h,m,axis='y',s=24,parent){
   const o=put(new T.CylinderGeometry(r,r,h,s),m,x,y,z,parent);
   if(axis==='x')o.rotation.z=Math.PI/2;if(axis==='z')o.rotation.x=Math.PI/2;return o;
 }
 function rounded(w,d,r) {
  const sh=new T.Shape(),a=w/2,b=d/2;
  sh.moveTo(-a+r,-b);sh.lineTo(a-r,-b);sh.absarc(a-r,-b+r,r,-Math.PI/2,0);
  sh.lineTo(a,b-r);sh.absarc(a-r,b-r,r,0,Math.PI/2);
  sh.lineTo(-a+r,b);sh.absarc(-a+r,b-r,r,Math.PI/2,Math.PI);
  sh.lineTo(-a,-b+r);sh.absarc(-a+r,-b+r,r,Math.PI,1.5*Math.PI);return sh;
 }
 function foot(w,h,d,y,r,b,mat,z=0){
   const g=new T.ExtrudeGeometry(rounded(w-b*2,d-b*2,r-b),{depth:h-2*b,bevelThickness:b,bevelSize:b,bevelSegments:5,curveSegments:18});
   g.deleteAttribute('normal');g.deleteAttribute('uv');
   const smooth=mergeVertices(g,.00001);smooth.computeVertexNormals();g.dispose();
   const o=put(smooth,mat,0,y-h*.5+b,z);o.rotation.x=-Math.PI*.5;return o;
 }
 function tube(points,r,m){
   const path=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z)));
   return put(new T.TubeGeometry(path,Math.max(28,points.length*3),r,16,false),m);
 }
 // Mechanical assembly, bottom up. Each level keeps its own reveal highlights.
 foot(.745,.079,1.63,.081,.088,.009,coal);
 foot(.818,.192,1.724,.144,.116,.005,paint);
 foot(.819,.004,1.724,.237,.116,.0012,steel);
 foot(.795,.018,1.699,.247,.111,.003,rubber);
 foot(.791,.007,1.697,.252,.108,.001,red);
 foot(.774,.024,1.687,.267,.098,.002,rubber);
 foot(.823,.034,1.734,.289,.115,.0035,paint);
 foot(.817,.0025,1.728,.305,.114,.00075,lightAlloy);
 foot(.803,.0025,1.713,.306,.11,.00075,rubber);
 foot(.79,.002,1.701,.307,.106,.0006,alloy);
 foot(.706,.002,1.587,.308,.085,.0005,paint,-.006);
 function flare(x,y,z,w,h,color,amount=1,parent=section){
   const mat=new T.ShaderMaterial({
     transparent:true,blending:T.AdditiveBlending,depthWrite:false,
     uniforms:{...vars,fl:{value:new T.Vector3(...color)},level:{value:amount}},
     vertexShader:`varying vec2 vUV;void main(){vUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
     fragmentShader:`varying vec2 vUV;uniform vec3 fl;uniform float power,level;
       void main(){vec2 p=vUV*2.-1.;float d=dot(p,p);float a=exp(-d*4.)*.52+exp(-d*14.)*.48;
       gl_FragColor=vec4(fl*power*level,a);}`
   });
   return put(new T.PlaneGeometry(w,h),mat,x,y,z,parent);
 }
 const whiteLight=[.72,.87,1];
 for(const s of [-1,1]){
   for(const z of [-.67,.67]){
     cyl(.29*s,.055,z,.055,.076,rubber,'x',40);
     cyl(.329*s,.055,z,.041,.002,coal,'x',40);
     cyl(.332*s,.055,z,.015,.006,steel,'x');
   }
   cyl(s*.32,.076,-.084,.076,.067,rubber,'x',40);
   cyl(s*.355,.076,-.084,.05,.004,paint,'x');
   cyl(s*.358,.076,-.084,.03,.004,coal,'x');
   // Recessed service hatch, quarter-turn fasteners and power sockets.
   box(s*.4092,.144,-.304,.002,.147,.471,.001,rubber);
   box(s*.41025,.144,-.304,.002,.142,.462,.001,paint);
   for(const z of [-.513,-.095])for(const y of [.088,.2]){
     cyl(.4115*s,y,z,.005,.002,steel,'x');
     cyl(.4128*s,y,z,.0037,.001,rubber,'x',6);
   }
   for(const z of [-.634,.465]){
     cyl(s*.4098,.115,z,.014,.002,lightAlloy,'x',30);
     cyl(s*.411,.115,z,.012,.002,coal,'x',30);
     cyl(s*.4125,.115,z,.008,.0013,rubber,'x',30);
     cyl(s*.4136,.115,z,.0025,.0014,steel,'x',12);
   }
   for(let i=0;i<11;i++){
     const x=s*.375,z=(i-5)*.136;
     cyl(x,.308,z,.009,.001,rubber,'y',18);
     cyl(x,.3086,z,.007,.0008,steel,'y',18);
     cyl(x,.3091,z,.004,.0005,rubber,'y',6);
   }
   for(const x of [.05,.166,.28]){
     cyl(x*s,.308,-.817,.007,.0012,steel,'y',16);
     cyl(x*s,.3088,-.817,.004,.0008,rubber,'y',6);
   }
   const headlight=(shift,scale=0)=> {
     const pts=[[s*(.213-scale),.172,.862+shift],[s*.251,.172,.862+shift],[s*.293,.172,.862+shift]];
     for(let i=1;i<=16;i++){
       const a=i/16*(1.31+scale*10);
       pts.push([s*(.293+(.116+shift)*Math.sin(a)),.172,.746+(.116+shift)*Math.cos(a)]);
     }return pts;
   };
   tube(headlight(-.004,.003),.011,rubber);
   tube(headlight(-.0008,.001),.0088,lightAlloy);
   tube(headlight(.0049),.0067,led);
   put(new T.SphereGeometry(.0067,16,12),led,s*.213,.172,.8669);
   flare(s*.304,.172,.877,.37,.11,whiteLight,.38);
   flare(s*.239,.172,.876,.154,.235,whiteLight,.115);
   const corner=flare(s*.393,.172,.819,.141,.113,whiteLight,.45);
   corner.rotation.y=s*.75;
   flare(s*.24,.252,.876,.43,.075,[.71,.003,.008],.47);
   const redSide=flare(s*.415,.252,.07,2.4,.046,[.88,.006,.02],.64);
   redSide.rotation.y=s*Math.PI/2;
   section=upright;
   // Narrow extrusion, handle cutouts and accessory hardware.
   const grip=[[.076,.705],[.135,.705],[.172,.705]];
   for(let j=1;j<=9;j++){
     let a=j*Math.PI/18;grip.push([.172+.038*Math.sin(a),.743-.038*Math.cos(a)]);
   }
   grip.push([.21,.793],[.21,.867],[.21,.918]);
   for(let j=1;j<=9;j++){
     let a=j*Math.PI/18;grip.push([.172+.038*Math.cos(a),.918+.038*Math.sin(a)]);
   }
   grip.push([.12,.956],[.076,.956]);
   tube(grip.map(([x,y])=>[x*s,y,.74]),.0165,steel);
   for(let y of [.705,.956]){
     cyl(s*.099,y,.74,.021,.014,coal,'x');
     cyl(s*.109,y,.74,.018,.006,alloy,'x');
   }
   box(s*.098,.831,.719,.007,.312,.084,.003,paint);
   for(let y of [.75,.91])for(let z of [.698,.739]){
     cyl(s*.103,.001+y,z,.008,.002,alloy,'x',18);
     cyl(s*.1045,.001+y,z,.005,.002,rubber,'x',6);
   }
   section=deck;
 }
 section=upright;
 const collar=foot(.209,.007,.16,.312,.04,.002,coal,.718);
 const post=foot(.192,.72,.141,.672,.035,.0055,alloy,.718);
 foot(.19,.012,.134,1.027,.035,.003,steel,.716);
 cyl(0,1.045,.716,.058,.039,coal,'y',48);
 cyl(0,1.06,.716,.062,.015,steel,'y',48);
 section=deck;
 // Front stereo camera, range sensor and inlaid badge.
 box(0,.202,.861,.151,.056,.008,.004,rubber);
 box(0,.202,.865,.147,.052,.003,.0015,coal);
 box(0,.202,.866,.138,.047,.003,.0015,rubber);
 for(const x of [-.043,0,.043]){
   cyl(x,.202,.868,.015,.003,alloy,'z',32);
   cyl(x,.202,.87,.013,.003,rubber,'z',32);
   cyl(x,.202,.872,.0083,.002,lens,'z',28);
   cyl(x,.202,.873,.005,.001,coal,'z',24);
   cyl(x-.003,.205,.874,.001,.001,lightAlloy,'z',10);
 }
 const badge=new T.Shape();
 badge.moveTo(-.019,-.018);badge.lineTo(-.019,.018);badge.lineTo(-.004,.018);
 badge.bezierCurveTo(.019,.018,.019,-.018,-.004,-.018);badge.closePath();
 const hole=new T.Path();hole.moveTo(-.012,-.0117);hole.lineTo(-.005,-.0117);
 hole.bezierCurveTo(.010,-.0117,.010,.0117,-.005,.0117);hole.lineTo(-.012,.0117);hole.closePath();
 badge.holes.push(hole);
 put(new T.ExtrudeGeometry(badge,{depth:.0008,bevelEnabled:true,bevelThickness:.0001,bevelSize:.0001}),silver,0,.118,.8624);
 cyl(.019,.104,.863,.0038,.001,silver,'z');
 // Circular inset indicator and the front panel display.
 section=upright;
 const halo = (r,d=0.003)=>new T.TorusGeometry(r,d,14,72);
 cyl(0,.622,.789,.045,.009,steel,'z',56);
 cyl(0,.622,.794,.038,.004,coal,'z',56);
 put(halo(.034,.0035),led,0,.622,.797);
 flare(0,.622,.799,.15,.15,whiteLight,.35);
 const head=new T.Group();head.position.set(0,1.179,.712);head.rotation.x=-.19;upright.add(head);
 function panel(w,h,r,d,z,mat){
   const g=new T.ExtrudeGeometry(rounded(w,h,r),{depth:d,bevelEnabled:true,bevelThickness:.00012,bevelSize:.0001,curveSegments:18});
   put(g,mat,0,0,z,head);
 }
 panel(.412,.229,.024,.035,-.019,paint);
 panel(.413,.23,.024,.003,.016,lightAlloy);
 panel(.409,.226,.022,.002,.019,coal);
 panel(.403,.22,.022,.001,.021,glass);
 // Back of the display and rear access bay become visible as the viewer turns.
 box(0,-.056,-.025,.126,.105,.013,.006,coal,head);
 box(0,-.056,-.033,.108,.09,.005,.002,paint,head);
 for(const side of [-1,1]){
   for(const y of [-.087,.087]){
     cyl(side*.178,y,-.0195,.0051,.0019,steel,'z',16,head);
     cyl(side*.178,y,-.0207,.0029,.001,rubber,'z',6,head);
   }
   for(const y of [-.083,-.031]){
     cyl(side*.041,y,-.036,.0045,.0017,steel,'z',16,head);
     cyl(side*.041,y,-.0371,.0027,.001,rubber,'z',6,head);
   }
   section=deck;
   for(const y of [.097,.197]){
     cyl(side*.291,y,-.862,.008,.002,steel,'z',18);
     cyl(side*.291,y,-.8633,.005,.001,rubber,'z',6);
   }
 }
 box(0,.143,-.862,.386,.121,.003,.001,rubber);
 box(0,.143,-.864,.377,.113,.003,.001,paint);
 for(let i=-6;i<=6;i++)box(i*.022,.142,-.866,.008,.055,.002,.001,coal);
 for(const x of [-.046,0,.046]){
   cyl(x,.097,.0226,.0055,.001,coal,'z',20,head);
   cyl(x,.097,.0232,.0038,.0006,lens,'z',20,head);
 }
 function smilePart(coords,radius){
   const curve = new T.CatmullRomCurve3(coords.map(([x,y])=>new T.Vector3(x,y,.0245)));
   put(new T.TubeGeometry(curve,24,radius,10,false),led,0,0,0,head);
   for(const p of [coords[0],coords[coords.length-1]])put(new T.SphereGeometry(radius,12,8),led,p[0],p[1],.0245,head);
 }
 const eyes=[];
 for(const s of [-1,1]){
   eyes.push(put(halo(.038,.0023),led,s*.082,0,.024,head));
   put(new T.SphereGeometry(.005,16,12),led,s*.082,.063,.0245,head);
   put(new T.SphereGeometry(.008,16,12),led,s*.082+.022,.025,.0245,head);
   flare(s*.082,0,.029,.151,.146,whiteLight,.13,head);
 }
 smilePart([[-.018,-.032],[-.012,-.039],[0,-.042],[.012,-.039],[.018,-.032]],.0026);
 const wall=put(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   uniforms:vars,vertexShader:'void main(){gl_Position=vec4(position.xy,.99999,1.);}',fragmentShader:wallShader,
   depthTest:false,depthWrite:false}),0,0,0,scene);
 wall.frustumCulled=false; wall.renderOrder=-2;
 const floor=put(new T.PlaneGeometry(32,32),new T.ShaderMaterial({
    uniforms:{...vars,refl:{value:reflection.texture}},vertexShader,fragmentShader:groundShader,
    transparent:true,depthWrite:false
 }),0,0,0,scene);
 floor.rotation.x=-Math.PI*.5;floor.renderOrder=-1;
 function applySize(kg){
   dims=proportions(kg);views=dims.views;
   deck.scale.set(dims.x,dims.y,dims.z);
   vars.bodyScale.value.set(dims.x,dims.z);
   upright.position.z=dims.offset;
   collar.position.y=.312*dims.y-.0015;
   const lower=.31*dims.y;
   post.scale.z=(1.03-lower)/.72;
   post.position.y=lower+.004;
 }
 applySize(150);
 scene.add(group);
 R.setClearColor(0x000000,1);
 let seconds=0,last=0,frame=0,playing=false,disposed=false,offset=0,origin;
 let inspecting=null,transition=null,pose=null,inspectionFrame=0;
 const motionPreference=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 const fit=()=> {
   if(disposed)return;
   const w=Math.max(host.clientWidth,1),h=Math.max(host.clientHeight,1);
   const ratio=Math.min(1.7,window.devicePixelRatio||1,1920/w);
   const px=Math.round(w*ratio),py=Math.round(h*ratio);
   R.setSize(px,py,false);camera.aspect=px/py;vars.size.value.set(px,py);
   reflection.setSize(Math.ceil(px/2),Math.ceil(py/2));
   if(!playing)render();
 };
 function filmPose(t){
   let yaw,dist,lookX,lookY,lookZ,height,zoom;
   if(t<2.34){
     const u=t/2.34;
     yaw=-.62+.42*u;dist=.87+.22*u;lookX=-.243+.174*u;
     lookY=.174-.016*u;lookZ=.832;height=.1-.037*u;zoom=19.5;
   } else if(t<4.32){
     const u=(t-2.34)/1.98;
     yaw=.22+.58*u;dist=.93+.21*u;lookX=.26-.1*u;
     lookY=.255+.103*u;lookZ=.71-.066*u;height=.127+.074*u;zoom=20;
   } else if(t<6.55){
     const u=(t-4.32)/2.23;
     yaw=-.59+.69*u;dist=.897+.37*u;lookX=-.036+.059*u;
     lookY=1.177-.083*u;lookZ=.712;height=.055+.129*u;zoom=21.5;
   } else {
     const u=1-Math.pow(1-(t-6.55)/3.45,1.65);
     yaw=1.03-.59*u;dist=3.82+.66*u;lookX=.043+.084*u;
     lookY=.62-.029*u;lookZ=.22+.012*u;height=1.035-.46*u;zoom=24.2;
   }
   if(t<4.32){
     lookX*=dims.x;lookZ*=dims.z;lookY*=dims.y;
     dist*=.79;
   }else if(t<6.55)lookZ+=dims.offset;
   else{
     dist*=.89;lookX*=dims.x;lookZ*=dims.z;
   }
   yaw+=offset;
   if(camera.aspect<1.6)dist*=1.6/camera.aspect;
   return {yaw,dist,lookX,lookY,lookZ,height,zoom};
 }
 function inspectionView(now){
   const target=inspectionPose(inspecting.part,inspecting.angle,camera.aspect,views);
   if(!transition)return target;
   const u=T.MathUtils.clamp((now-transition.start)/800,0,1);
   if(u>=1 || motionPreference?.matches){transition=null;return target;}
   const from=transition.from;
   const k=u*u*u*(u*(u*6-15)+10);
   for(const key of ['lookX','lookY','lookZ','dist','height','zoom'])
     target[key]=T.MathUtils.lerp(from[key],target[key],k);
   const delta=target.yaw-from.yaw;
   target.yaw=from.yaw+Math.atan2(Math.sin(delta),Math.cos(delta))*k;
   return target;
 }
 function render(now=performance.now()){
   if(disposed)return;
   const t=inspecting?9:seconds;
   vars.t.value=t;
   const blink=inspecting?1:1-.92*Math.exp(-Math.pow((t-5.59)/.074,2));
   for(const eye of eyes)eye.scale.y=blink;
   vars.power.value=T.MathUtils.smoothstep(t,.25,1.05)*.94+.06;
   vars.sweep.value=Math.sin((t-.97)*1.3);
   pose=inspecting?inspectionView(now):filmPose(t);
   const {yaw,dist,lookX,lookY,lookZ,height,zoom}=pose;
   camera.position.set(lookX+Math.sin(yaw)*dist,lookY+height,lookZ+Math.cos(yaw)*dist);
   camera.lookAt(lookX,lookY,lookZ);camera.fov=zoom;camera.updateProjectionMatrix();
   floor.visible=wall.visible=false;
   group.scale.y=-1;
   R.setRenderTarget(reflection);
   vars.size.value.set(reflection.width,reflection.height);
   R.render(scene,camera);
   floor.visible=wall.visible=true;
   group.scale.y=1;
   R.setRenderTarget(null);
   vars.size.value.set(canvas.width,canvas.height);
   R.render(scene,camera);
 }
 function drawInspection(now){
   inspectionFrame=0;
   if(!inspecting || disposed)return;
   render(now);
   if(transition)inspectionFrame=requestAnimationFrame(drawInspection);
 }
 function requestInspection(){
   if(!inspectionFrame)inspectionFrame=requestAnimationFrame(drawInspection);
 }
 function leaveInspection(){
   if(!inspecting)return;
   if(inspectionFrame)cancelAnimationFrame(inspectionFrame);
   inspectionFrame=0;
   transition=inspecting=origin=null;
   canvas.style.cursor='grab';
 }
 function inspect(options='whole'){
   if(disposed)return;
   const config=typeof options==='string'?{part:options}:options||{};
   const part=config.part??inspecting?.part??'whole';
   if(!Object.hasOwn(views,part))return;
   const prev=inspecting;
   const limit=views[part].limit;
   const requested=Number.isFinite(config.angle)?config.angle:(prev?.angle??30);
   const angle=T.MathUtils.clamp(wrapAngle(requested),-limit,limit);
   pause();
   if(inspectionFrame)cancelAnimationFrame(inspectionFrame);
   inspectionFrame=0;
   const now=performance.now();
   origin=null;
   canvas.style.cursor='grab';
   inspecting={part,angle};
   transition=prev && pose && !motionPreference?.matches ? {from:pose,start:now}:null;
   drawInspection(now);
 }
 const onPointer=e=>{
   if(e.type==='pointerdown'){
     if(origin || e.button!==0)return;
     origin=[e.pointerId,e.clientX,inspecting?inspecting.angle:offset];
     canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';
   } else if(e.type==='pointermove'){
     if(origin && origin[0]===e.pointerId){
       const drag=(origin[1]-e.clientX)/Math.max(1,canvas.clientWidth);
       if(inspecting){
         const limit=views[inspecting.part].limit;
         inspecting.angle=limit===180 ? wrapAngle(origin[2]+drag*320) :
           T.MathUtils.clamp(origin[2]+drag*135,-limit,limit);
         requestInspection();
       } else {
         offset=T.MathUtils.clamp(origin[2]+drag*2,-.74,.61);
         if(!playing)render();
       }
     }
   } else if(origin?.[0]===e.pointerId){
     origin=null;canvas.style.cursor='grab';
   }
 };
 for(const ev of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,onPointer);
 const observer=new ResizeObserver(fit);observer.observe(host);fit();
 function tick(now){
   if(!playing || disposed) return;
   seconds=Math.min(10,seconds+Math.max(0,now-last)/1000);last=now;
   if(!origin)offset*=.965;
   render();
   if(seconds>=10){playing=false;host.dispatchEvent(new Event('ended'));}
   else frame=requestAnimationFrame(tick);
 }
 function pause(){playing=false;cancelAnimationFrame(frame)}
 return {
   play(){if(!playing && !disposed){leaveInspection();if(seconds>=10)seconds=0;last=performance.now();playing=true;frame=requestAnimationFrame(tick)}},
   pause,inspect,
   payload(kg){if(disposed||![150,300,500].includes(kg))return;applySize(kg);if(inspecting)inspect({part:inspecting.part,angle:inspecting.angle});else render()},
   get angle(){return inspecting?.angle??T.MathUtils.radToDeg(pose?.yaw??0)},
   get part(){return inspecting?.part??null},
   seek(x){if(disposed)return;leaveInspection();seconds=T.MathUtils.clamp(Number(x)||0,0,10);last=performance.now();render()},
   destroy(){
     if(disposed) return;
     disposed=true;pause();leaveInspection();observer.disconnect();
     geometries.forEach(m=>m.dispose());materials.forEach(m=>m.dispose());reflection.dispose();R.dispose();R.forceContextLoss();canvas.remove();
   },
   get currentTime(){return seconds},duration:10
 };
};
