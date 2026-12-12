// Orthographic projection. Coordinates describe a conceptual shared floor.
const proj=(a,b,h=0)=>[420+32*(a-b),346+16*(a+b)-h].map(Math.round).join(',');
const poly=(points,fill)=>`<polygon points="${points.join(' ')}" fill="${fill}"/>`;
function cuboid(a,b,w,d,h,z=0,palette=['#fdfdfa','#e0e0de','#c5c6c5']){
 const p=t=>[proj(a,b,t),proj(a+w,b,t),proj(a+w,b+d,t),proj(a,b+d,t)];
 const [,B,C,D]=p(z),top=p(z+h);
 return poly([D,C,top[2],top[3]],palette[1])+poly([C,B,top[1],top[2]],palette[2])+poly(top,palette[0]);
}
function racks(){
 const stacks=[];
 for(const a of [-5.6,-4.55,-3.5,-2.45,1.5,2.55,3.6,4.65]){
   for(const b of [-5.45,-3.68,-1.91,1.13,2.9,4.67]){
     if((a>0&&b>0)||(a<0&&a>-4&&b<0&&b>-4))continue;
     let item=cuboid(a,b,.99,.8,4);
     for(const z of [4,23]){
       item+=cuboid(a+.05,b+.05,.44,.69,16,z)+cuboid(a+.5,b+.05,.44,.69,16,z);
       item+=cuboid(a,b,.99,.8,3,z+16);
     }
     stacks.push([a+b,item]);
   }
 }
 return stacks.sort((a,b)=>a[0]-b[0]).map(e=>e[1]).join('');
}
const edges=Array.from({length:15},(_,i)=>i-7).map(i=>`M${proj(i,-7)}L${proj(i,7)} M${proj(-7,i)}L${proj(7,i)}`).join(' ');
const nodes=[
 ['MiR250','MiR',161,232,117,129,'M420 346 385 364 143 243 161 232'],
 ['LD-250','OMRON',679,232,727,129,'M420 346 455 364 697 243 679 232'],
 ['OTTO 100','Rockwell Automation',420,512,420,586,'M420 346 516 394 420 442 370 467 420 492 420 512']
];
const node=([model,brand,x,y,u,v,d],i)=>`<g class="branch b${i}">
 <path d="${d}" stroke="#faf9f5" stroke-width="9"/><path class="route" d="${d}" stroke-width="3.5"/>
 <path class="signal" d="${d}" pathLength="100" stroke-width="6" stroke-linecap="round" stroke-dasharray="3 97"/>
 <circle cx="${x}" cy="${y}" r="14" fill="#faf9f6" stroke-width="2"/><circle class="loc" cx="${x}" cy="${y}" r="7"/>
 <path stroke="#343435" stroke-width="1.5" d="M${x} ${y+(i===2?15:-15)} L${u} ${v+(i===2?-29:19)}"/>
 <text x="${u}" y="${v-35}" class="maker" dy="${i===2?72:0}">${brand}</text><text x="${u}" y="${v}" class="model">${model}</text>
</g>`;
export const mapArt=`<svg xmlns="http://www.w3.org/2000/svg" class="blueprint" viewBox="0 0 840 650" aria-hidden="true">
<defs><pattern id="grid" width="32" height="16" patternUnits="userSpaceOnUse"><path d="M0 8 16 0 32 8 16 16Z" fill="none" stroke="#dcdddc" stroke-width=".75"/></pattern></defs>
<path d="M0 346 420 136 840 346 420 556Z" fill="url(#grid)"/>
<path d="${edges}" fill="none" stroke="#bdc0bf" stroke-width="1" stroke-dasharray="3 5"/>
<path d="M420 151 810 346 420 541 30 346Z" fill="none" stroke="#a9adaa" stroke-width="1"/>
<g stroke="#949794" stroke-linejoin="round" stroke-width=".82">${racks()}</g>
<g fill="none" text-anchor="middle">${nodes.map(node).join('')}</g>
<path d="M420 298 514 345 420 392 326 345Z" fill="#ff1925" opacity=".14"/>
<path d="M420 284 520 334 420 384 320 334Z" fill="none" stroke="#eb1120" stroke-width="1.5"/>
<g stroke="#ab0010" stroke-linejoin="round">${cuboid(-1.28,-1.28,2.56,2.56,24,12,['#f20a14','#be000a','#900006'])}</g>
<path transform="matrix(.69 .345 -.69 .345 420 310)" fill="white" fill-rule="evenodd" d="M-39-21H8Q39-21 39 0T8 21H-39ZM-22-8V8H8Q22 8 22 0T8-8Z"/>
<path d="M420 263V205" stroke="#e8000d" stroke-width="1.6"/>
<rect x="290" y="146" width="260" height="60" fill="#131313"/><text text-anchor="middle" x="420" y="186" font-size="30" fill="white" font-weight="600">Droppey Mind</text>
</svg>`;
