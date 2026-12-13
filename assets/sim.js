;(() => {
  // Presentation seconds and record seconds are distinct so each decision can be read.
  const stops = [0, 3.2, 7.6, 14.1, 17.1, 20];
  const record = [0, 14, 38, 106, 117, 117];
  const limit = n => Math.min(1, Math.max(0, n));
  const ease = n => n * n * (3 - 2 * n);
  const two = n => String(n).padStart(2, '0');
  const stamp = seconds => '09:' + two(12 + Math.floor(seconds/60)) + ':' + two(seconds%60);
  const translate = (node,x,y) => node.setAttribute('transform','translate('+x.toFixed(2)+' '+y.toFixed(2)+')');

  document.querySelectorAll('.ds-sim').forEach(root => {
    const get = s => root.querySelector(s);
    const all = s => [...root.querySelectorAll(s)];
    const controls = get('.ds-controls'), slider = get('input'), play = get('.ds-play');
    const cargo = get('.ds-cargo'), fork = get('.ds-fork'), block = get('.ds-block'), ident = get('.ds-ident');
    const clock = get('.ds-clock'), scan = get('.ds-scan'), paths = all('.ds-path');
    const messages = all('.ds-message'), stages = all('.ds-stages button');
    const field = get('.ds-field'), map = get('.ds-map'), readout = get('.ds-readout');
    const hotspot = get('.ds-select'), lens = get('.ds-machine'), inspect = get('.ds-inspect');
    const statuses = all('.ds-state');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let playing = !reduced.matches, inView = false, previous = null, frame = 0;
    let elapsed = playing ? 0 : stops[1], active = -1;
    let crop = 0, scale = 1, machineX = 0, machineY = 0;
    let inspecting = false, pinned = false, byKeyboard = false, startingFromLens = false, leaveTimer;
    // Anchor the lens to the robot's screen coordinates, even on the mobile
    // tracking shot. Prefer a side with free space, then above or below on touch.
    function placeLens() {
      const fieldW = field.clientWidth, fieldH = field.clientHeight;
      const width = lens.offsetWidth, height = lens.offsetHeight;
      const edge = 10, top = get('.ds-caption').offsetTop + get('.ds-caption').offsetHeight + 7;
      const spaceX = Math.max(32, scale * 78) + 15;
      const spaceY = Math.max(24, scale * 56) + 11;
      const keep = (n, lo, hi) => Math.max(lo, Math.min(n, hi));
      const midX = keep(machineX - width/2, edge, fieldW-width-edge);
      const midY = keep(machineY - height*.76, top, fieldH-height-edge);
      const options = [
        [machineX + spaceX, midY],
        [machineX - spaceX - width, midY],
        [midX, machineY - spaceY - height],
        [midX, machineY + spaceY]
      ];
      const protectedX = readout.offsetLeft + readout.offsetWidth + 10;
      const protectedY = readout.offsetTop - 8;
      const [left, y] = options.find(([x,y]) =>
        x >= edge && x + width <= fieldW-edge && y >= top && y+height <= fieldH-edge &&
        (x >= protectedX || y + height <= protectedY)
      ) || [midX, machineY > (fieldH+top)/2 ? top : fieldH-height-edge];
      lens.style.left = Math.round(left)+'px';
      lens.style.top = Math.round(y)+'px';
      lens.style.setProperty('--ds-origin',keep(machineX-left,0,width)+'px '+keep(machineY-y,0,height)+'px');
    }
    function reveal(show,lock=false) {
      clearTimeout(leaveTimer);
      pinned = lock;
      hotspot.classList.toggle('ds-pinned',pinned);
      if (inspecting === show) return;
      inspecting = show;
      lens.hidden = !show;
      hotspot.setAttribute('aria-expanded',String(show));
      root.classList.toggle('ds-inspecting', show);
      if (show) placeLens();
      sync();
    }
    function draw(t) {
      const i = Math.max(0, record.slice(0,-1).findLastIndex((_,k) => t >= stops[k]));
      const f = limit((t - stops[i]) / (stops[i+1] - stops[i]));
      const time = stamp(record[i] + Math.floor(f * (record[i+1] - record[i])));
      if (i !== active) {
        active = i;
        stages.forEach((stage,j) => {
          messages[j].hidden = i !== j;
          statuses[j].hidden = i !== j;
          if (j === i) stage.setAttribute('aria-current','step');
          else stage.removeAttribute('aria-current');
        });
        block.setAttribute('opacity', i === 1 ? 1 : 0);
      }
      if (clock.textContent !== time) {
        clock.textContent = time;
        slider.setAttribute('aria-valuetext',time);
      }
      slider.value = Math.round(t * 100);
      slider.style.setProperty('--ds-percent',(100 * t / 20) + '%');

      // Interlock at the crossing. The robot stays behind the line while the
      // forklift passes, then moves under the next permit.
      const distance = 3.55 * ease(limit(t / stops[1])) + 12.45 * ease(limit((t-stops[2]) / (stops[3]-stops[2])));
      const x = 48 * distance, y = 17 * distance;
      const crossing = 3.7 - t;
      translate(cargo,x,y);
      translate(ident,223+x,157+y);
      ident.setAttribute('opacity',limit((distance-1.6)/1.2));
      translate(fork,336 - 34*crossing,119 + 24*crossing);
      fork.setAttribute('opacity',limit((13-t)*.8));
      scan.setAttribute('opacity',limit((t-16.66)*2.5)*limit((17.8-t)*2));
      // Leave the remaining route dashed until the next movement is cleared.
      const target = t < stops[2] ? 3.55 : 3.55 + 12.45 * ease(limit((t-stops[2]) / 1.15));
      const d = 'M0 0L' + (48 * target).toFixed(2) + ' ' + (17 * target).toFixed(2);
      paths.forEach(p => { if(p.getAttribute('d') !== d) p.setAttribute('d',d) });
      const pan = crop * limit(distance / 16);
      if (crop) map.style.setProperty('--ds-follow',(-100 * pan) + '%');
      machineX = (223 + x - pan * 1280) * scale;
      machineY = (157 + y - 24) * scale;
      hotspot.style.transform = 'translate('+machineX.toFixed(2)+'px,'+machineY.toFixed(2)+'px) translate(-50%,-50%)';
    }

    function tick(now) {
      if (previous != null) elapsed += Math.min(.09,(now-previous)/1000);
      previous = now;
      if (elapsed >= stops[5]) elapsed = 0;
      draw(elapsed);
      frame = requestAnimationFrame(tick);
    }
    function sync(){
      cancelAnimationFrame(frame);
      previous = null;
      const running = playing && !inspecting;
      const label = running ? root.dataset.pause : root.dataset.play;
      play.setAttribute('aria-label', label);
      play.title = label;
      play.classList.toggle('ds-playing', running);
      if (running && inView && !document.hidden) frame = requestAnimationFrame(tick);
    }
    function resize(){
      scale = map.clientWidth / 1280;
      crop = Math.max(0, 1 - field.clientWidth / (map.clientWidth || 1));
      hotspot.style.width = (156*scale)+'px';
      hotspot.style.height = (112*scale)+'px';
      draw(elapsed);
      if (inspecting) placeLens();
    }
    function seek(seconds) {
      playing = false;
      reveal(false);
      sync();
      elapsed = seconds;
      draw(elapsed);
    }
    // A moving robot can pass beneath a stationary cursor. Inspect only after
    // intentional pointer movement so passive viewing never stops the film.
    hotspot.addEventListener('pointermove',e=>{
      if (e.pointerType === 'mouse' && !e.buttons && !inspecting) reveal(true);
    });
    inspect.addEventListener('pointerenter',()=>clearTimeout(leaveTimer));
    inspect.addEventListener('pointerleave',()=>{
      if (!pinned && !byKeyboard) leaveTimer = setTimeout(()=>reveal(false),170);
    });
    hotspot.addEventListener('focus',()=>{
      byKeyboard = hotspot.matches(':focus-visible');
      if (byKeyboard) reveal(true);
    });
    hotspot.addEventListener('blur',()=>{
      byKeyboard = false;
      reveal(false);
    });
    hotspot.addEventListener('click',()=>reveal(!pinned,!pinned));
    document.addEventListener('pointerdown',e=>{
      startingFromLens = inspecting && play.contains(e.target);
      if (inspecting && !inspect.contains(e.target) && !play.contains(e.target)) reveal(false);
    });
    document.addEventListener('keydown',e=>{
      if (inspecting && e.key === 'Escape') reveal(false);
    });
    stages.forEach((button,j) => button.addEventListener('click',()=>seek(stops[j])));
    slider.addEventListener('input',()=>seek(+slider.value / 100));
    slider.addEventListener('pointerdown',()=>{ playing=false; reveal(false); sync(); });
    play.addEventListener('click', event => {
      playing = inspecting || (startingFromLens && event.detail > 0) || !playing;
      startingFromLens = false;
      if (playing && elapsed >= stops[5]) elapsed = 0;
      reveal(false);
      sync();
    });
    reduced.addEventListener('change',ev=>{ if(ev.matches) seek(elapsed) });
    document.addEventListener('visibilitychange',sync);
    controls.hidden = false;
    inspect.hidden = false;
    resize();
    sync();
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(get('.ds-field'));
    else window.addEventListener('resize',resize);
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry])=>{
        inView = entry.intersectionRatio >= .18;
        sync();
      },{threshold:[0,.18]});
      observer.observe(root);
    } else { inView = true; sync(); }
  });
})();
