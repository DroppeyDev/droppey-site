import {readFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import {runInNewContext} from 'node:vm';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';

// Test camera geometry using the same Three.js projection as the renderer.
// Only browser-facing APIs are stubbed, so this also works in a static build.
let activeCamera,now=0,nextFrame=0,ended=0,removed=false,resize;
const preferences={matches:false},queue=new Map(),window={matchMedia:()=>preferences};
const canvas={style:{},clientWidth:960,addEventListener(key,fn){this[key]=e=>fn({type:key,...e})},
  setPointerCapture(){},remove(){removed=true}};
const host={clientWidth:960,clientHeight:540,append(){},dispatchEvent(){ended++}};
class WebGLRenderer{
  domElement=canvas;
  setSize(w,h){canvas.width=w;canvas.height=h}
  render(scene,camera){camera.updateMatrixWorld();activeCamera=camera}
  setClearColor(){}setRenderTarget(){}dispose(){}forceContextLoss(){}
}
class ResizeObserver{constructor(f){resize=f}observe(){}disconnect(){}}
const context={window,performance:{now:()=>now},Event,ResizeObserver,
  T:{...THREE,WebGLRenderer},RoundedBoxGeometry,mergeVertices,
  requestAnimationFrame(fn){queue.set(++nextFrame,fn);return nextFrame},
  cancelAnimationFrame(n){queue.delete(n)}};
function tick(elapsed){
  now+=elapsed;const tasks=[...queue.values()];queue.clear();
  for(const fn of tasks)fn(now);
}
const source=readFileSync(new URL('reveal.js',import.meta.url),'utf8').replace(/^import .+$/gm,'');
runInNewContext(source+'\nwindow.test={proportions,inspectionPose};',context);
const {proportions,inspectionPose}=window.test;
const camera=new THREE.PerspectiveCamera(24,1,.025,90);
let checks=0;
for (const size of [150,300,500]) {
 const {views}=proportions(size);
 for (const [part,view] of Object.entries(views)) {
  for(const aspect of [1,1.1,4/3,1.5,16/9,1.9]){
    for(let angle=-view.limit;angle<=view.limit;angle+=2){
      const {lookX,lookY,lookZ,dist,height,zoom,yaw}=inspectionPose(part,angle,aspect,views);
      camera.fov=zoom;camera.aspect=aspect;
      camera.position.set(lookX+dist*Math.sin(yaw),lookY+height,lookZ+dist*Math.cos(yaw));
      camera.lookAt(lookX,lookY,lookZ);camera.updateProjectionMatrix();camera.updateMatrixWorld();
      const corners=view.points.map(p=>p.clone().project(camera));
      const bound=Math.max(...corners.map(p=>Math.max(Math.abs(p.x),Math.abs(p.y))));
      assert.ok(corners.every(p=>p.z<1 && p.z>0));
      assert.ok(Math.abs(bound-view.fill)<.00001,part+' at '+angle+' degrees');
      checks++;
    }
  }
}
}
const film=window.DroppeyFilm(host);
film.inspect('whole');assert.equal(film.part,'whole');assert.equal(film.angle,30);
const first=activeCamera.position.clone();
film.inspect('screen');tick(400);
const half=activeCamera.position.clone();
assert.ok(first.distanceTo(half)>0.2);tick(400);
assert.ok(half.distanceTo(activeCamera.position)>0.2);assert.equal(queue.size,0);
assert.equal(film.angle,30);
film.inspect({part:'deck',angle:725});tick(800);assert.equal(film.angle,5);
canvas.pointerdown({pointerId:1,clientX:600,button:0});
canvas.pointermove({pointerId:1,clientX:0});tick(20);
assert.equal(film.angle,-155);canvas.pointerup({pointerId:1});
film.inspect('whole');tick(800);assert.equal(film.angle,-155);
preferences.matches=true;
film.inspect('front');assert.equal(queue.size,0);assert.equal(film.angle,-62);
host.clientHeight=960;resize();assert.equal(activeCamera.aspect,1);
film.seek(6);assert.equal(film.part,null);assert.equal(film.currentTime,6);
film.play();tick(1000);assert.equal(film.currentTime,7);
film.pause();tick(1000);assert.equal(film.currentTime,7);
film.play();tick(3100);assert.equal(film.currentTime,10);assert.equal(ended,1);
film.inspect('deck');film.play();tick(450);assert.equal(film.currentTime,.45);
film.payload(300);film.payload(500);film.payload(150);
film.destroy();assert.ok(removed);assert.equal(queue.size,0);
console.log(checks+' view fits and interactive playback checks passed.');
