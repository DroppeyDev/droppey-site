import { simulation } from './sim.mjs';
import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
const en=simulation(), pl=simulation(true);
for(const value of [en,pl]) {
  const values = [...value.matchAll(/ id="([^"]+)"/g)].map(([,s])=>s);
  assert.equal(new Set(values).size,values.length);
  for(const [,s] of value.matchAll(/xlink:href="#([^"]+)"/g)) assert(values.includes(s));
  assert(!value.includes('undefined'));
}
const map=new Map();
function handler(key){if(!map.has(key))map.set(key,makeElement());return map.get(key)}
function select(key,n=5){let k=key=== '.ds-path' ? 2:n;return Array.from({length:k},(_,i)=>handler(key+i));}
function makeElement(){return {clientWidth:100,textContent:'',hidden:false,attrs:{},events:{},dataset:{play:'Play',pause:'Pause'},setAttribute(k,v){this.attrs[k]=v},getAttribute(k){return this.attrs[k]},removeAttribute(k){delete this.attrs[k]},style:{setProperty(k,v){this[k]=v}},matches(){return true},contains(n){return n===this},classList:{toggle(k,v){this[k]=v}},addEventListener(k,f){this.events[k]=f},querySelector:handler,querySelectorAll:select}}
const root=makeElement();
global.document={...makeElement(),querySelectorAll:()=>[root],hidden:false};
global.window={...makeElement(),matchMedia:()=>({matches:false,addEventListener(){}})};
global.cancelAnimationFrame=()=>{};
let callback;
global.requestAnimationFrame=f=>{callback=f;return 1};
await import('./sim.js');
const stamp=['09:12:00','09:12:14','09:12:38','09:13:46','09:13:57'];
for(let i=0;i<5;i++){
  handler('.ds-stages button'+i).events.click();
  assert.equal(handler('.ds-clock').textContent,stamp[i]);
  assert.equal(handler('.ds-message'+i).hidden,false);
  assert.equal(select('.ds-message').filter(el=>!el.hidden).length,1);
  assert.equal(handler('.ds-play').attrs['aria-label'],'Play');
}
for(let n=0;n<=2000;n++) {
 const slider=handler('input'); slider.value=n; slider.events.input();
 assert(!handler('.ds-cargo').attrs.transform.includes('NaN'));
 assert(!handler('.ds-fork').attrs.transform.includes('NaN'));
}
handler('.ds-play').events.click();
for(let i=0;i<1350;i++)callback(i*16.66);
assert.equal(handler('.ds-play').attrs['aria-label'],'Pause');
console.log('Simulation verified (2 languages, 5 stages, all 2001 seek points, one playback loop).');
const hotspot=handler('.ds-select'),tip=handler('.ds-machine'),play=handler('.ds-play');
const assertOpen = value => {
 assert.equal(tip.hidden,!value);
 assert.equal(hotspot.attrs['aria-expanded'],String(value));
};
hotspot.events.pointermove({pointerType:'mouse'});
assertOpen(true);assert.equal(play.attrs['aria-label'],'Play');
hotspot.events.click();
assertOpen(true); assert(hotspot.classList['ds-pinned']);
document.events.keydown({key:'Escape'});
assertOpen(false);assert.equal(play.attrs['aria-label'],'Pause');
hotspot.events.focus();assertOpen(true);
hotspot.events.blur({});assertOpen(false);
hotspot.events.click();assertOpen(true);
document.events.pointerdown({target:root});assertOpen(false);
hotspot.events.click();assertOpen(true);
play.events.click();assertOpen(false);assert.equal(play.attrs['aria-label'],'Pause');
hotspot.events.focus();assertOpen(true);
hotspot.events.blur({relatedTarget:play});assertOpen(false);
hotspot.events.click();assertOpen(true);
document.events.pointerdown({target:play});
hotspot.events.blur({relatedTarget:play});play.events.click({detail:1});
assertOpen(false);assert.equal(play.attrs['aria-label'],'Pause');
const f=handler('.ds-field'),m=handler('.ds-map'),c=handler('.ds-caption'),r=handler('.ds-readout');
let tested=0;
for (const viewport of [320,360,399,430,480,481,550,650,651,720,780,801,900,901,990,1060,1080,1280,1536,1920]) {
 f.clientWidth=Math.round(viewport*.9)-2;
 m.clientWidth=Math.round(f.clientWidth*(viewport<=365 ? 2.14 : viewport<=480 ? 1.8 : viewport<=650 ? 1.46 : 1));
 f.clientHeight=Math.round(m.clientWidth*560/1280);
 c.offsetTop=viewport<=900 ? 12:Math.round(viewport*.024);
 c.offsetHeight=viewport<=480 ? 12 : 15;
 r.offsetTop=viewport<=900 ? f.clientHeight : f.clientHeight-c.offsetTop-170;
 r.offsetWidth=viewport<=1060 ? 304 : Math.min(406,.32*f.clientWidth);
 r.offsetLeft=viewport<=900 ? 0 : c.offsetTop;
 tip.offsetWidth=viewport<=800 ? 246 : 292;
 tip.offsetHeight=viewport<=800 ? 77 : 99;
 window.events.resize();
 for(let n=0;n<=2000;n+=2){
  handler('input').value=n;
  handler('input').events.input();assertOpen(false);
  hotspot.events.click();assertOpen(true);
  const x=parseInt(tip.style.left), y=parseInt(tip.style.top);
  const [cx,cy]=hotspot.style.transform.match(/[\d.]+px/g).map(parseFloat);
  const rx=Math.max(32,parseFloat(hotspot.style.width)/2),ry=Math.max(24,parseFloat(hotspot.style.height)/2);
  assert(x>=0 && y>=0 && x+tip.offsetWidth<=f.clientWidth && y+tip.offsetHeight<=f.clientHeight, [viewport,n,'outside']);
  assert(y>=c.offsetTop+c.offsetHeight,[viewport,n,'caption']);
  assert(x>=r.offsetLeft+r.offsetWidth || y+tip.offsetHeight<=r.offsetTop,[viewport,n,'readout']);
  assert(x>=cx+rx || x+tip.offsetWidth<=cx-rx || y>=cy+ry || y+tip.offsetHeight<=cy-ry,[viewport,n,'vehicle',cx,cy,x,y,tip.offsetWidth,tip.offsetHeight]);
  assert.equal(select('.ds-state').filter(n=>!n.hidden).length,1);
  tested++;
 }
}
console.log('Verified hover, tap, focus, Escape, playback, dismissal and',tested,'lens positions.');
